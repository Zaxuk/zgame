#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""光明之魂1 属性点重置工具（带自检）.

用法：
    python attr_tool.py <存档.sav> --check          只读取，不改
    python attr_tool.py <存档.sav> --reset          重置为职业初始属性 + 退还全部点数
    python attr_tool.py <存档.sav> --reset --in-place

重置规则（安全版）：
    - 四项属性写回该职业的初始值；
    - 未分配属性点 = (等级 - 1) * 4；
    - 重算存档校验字节 0x26C；
    - 非 --in-place 时输出新文件，不改原档。
"""

from __future__ import annotations

import argparse
import shutil
import struct
import sys
from pathlib import Path

OFF_CLASS = 0x10
OFF_STATS = (0x14, 0x16, 0x18, 0x1A)
OFF_LEVEL = 0x28
OFF_ATTR_POINTS = 0x2C
OFF_CHECKSUM = 0x26C
CHECKSUM_LENGTH = 0x26C
MIN_SIZE = 0x270

# 职业初始属性（顺序与 ROM 职业表一致：STR, DEX, INT, VIT）
CLASS_BASE = {
    0: (15, 15, 0, 15),   # 战士
    1: (5, 10, 20, 10),   # 魔法师
    2: (13, 20, 0, 12),   # 弓箭手
    3: (16, 12, 0, 17),   # 龙战士
}
CLASS_NAME = {0: "战士", 1: "魔法师", 2: "弓箭手", 3: "龙战士"}


def calc_checksum(data: bytes) -> int:
    """计算存档校验字节。"""
    return (~sum(data[:CHECKSUM_LENGTH])) & 0xFF


def read_state(data: bytes) -> dict:
    """读取职业、等级、四项属性与未分配点数。"""
    class_raw = struct.unpack_from("<H", data, OFF_CLASS)[0]
    class_id = class_raw >> 2
    level = struct.unpack_from("<H", data, OFF_LEVEL)[0]
    stats = [struct.unpack_from("<H", data, off)[0] for off in OFF_STATS]
    attr_points = struct.unpack_from("<H", data, OFF_ATTR_POINTS)[0]
    return {
        "class_raw": class_raw,
        "class_id": class_id,
        "class_name": CLASS_NAME.get(class_id, f"未知({class_id})"),
        "level": level,
        "stats": stats,
        "attr_points": attr_points,
    }


def print_state(state: dict, checksum_ok: bool) -> None:
    """打印存档状态。"""
    print(f"职业: {state['class_name']} (raw=0x{state['class_raw']:04X}, id={state['class_id']})")
    print(f"等级: {state['level']}")
    print(f"四项属性(0x14/16/18/1A): "
          f"{state['stats'][0]} / {state['stats'][1]} / {state['stats'][2]} / {state['stats'][3]}")
    print(f"未分配属性点: {state['attr_points']}")
    print(f"校验字节: {'正常' if checksum_ok else '异常'}")


def reset_attributes(data: bytes) -> bytes:
    """把属性重置为职业初始值，并退还全部属性点。"""
    state = read_state(data)
    class_id = state["class_id"]
    if class_id not in CLASS_BASE:
        raise ValueError(f"未知职业 id={class_id}，拒绝重置")

    base = CLASS_BASE[class_id]
    level = state["level"]
    total_points = max(0, (level - 1) * 4)

    result = bytearray(data)
    for off, value in zip(OFF_STATS, base):
        struct.pack_into("<H", result, off, value)
    struct.pack_into("<H", result, OFF_ATTR_POINTS, total_points)
    result[OFF_CHECKSUM] = calc_checksum(bytes(result))
    return bytes(result)


def set_attributes(data: bytes, overrides: dict[int, int]) -> bytes:
    """按指定值设置四项属性，并自动计算剩余属性点。"""
    state = read_state(data)
    class_id = state["class_id"]
    if class_id not in CLASS_BASE:
        raise ValueError(f"未知职业 id={class_id}，拒绝修改")

    base = CLASS_BASE[class_id]
    stats = list(state["stats"])
    for idx, value in overrides.items():
        if value < base[idx]:
            raise ValueError(f"第 {idx} 项属性不能低于职业初始值 {base[idx]}")
        stats[idx] = value

    spent = sum(max(0, cur - b) for cur, b in zip(stats, base))
    total = max(0, (state["level"] - 1) * 4)
    points = total - spent
    if points < 0:
        raise ValueError(f"点数超支：已用 {spent} > 总点数 {total}")

    result = bytearray(data)
    for off, value in zip(OFF_STATS, stats):
        struct.pack_into("<H", result, off, value)
    struct.pack_into("<H", result, OFF_ATTR_POINTS, points)
    result[OFF_CHECKSUM] = calc_checksum(bytes(result))
    return bytes(result)


def parse_args(argv: list[str]) -> argparse.Namespace:
    """解析命令行参数。"""
    parser = argparse.ArgumentParser(
        description="光明之魂1 属性点重置工具",
        formatter_class=argparse.ArgumentDefaultsHelpFormatter,
    )
    parser.add_argument("save", type=Path, help="输入 .sav 存档路径")
    group = parser.add_mutually_exclusive_group(required=True)
    group.add_argument("--check", action="store_true", help="只读取状态，不修改")
    group.add_argument("--reset", action="store_true", help="重置为职业初始属性并退还点数")
    group.add_argument("--set", action="store_true",
                       help="按 --str/--dex/--int/--vit 设置属性，并自动计算剩余点数")
    parser.add_argument("--str", type=int, default=None, help="设置力量（配合 --set）")
    parser.add_argument("--dex", type=int, default=None, help="设置敏捷（配合 --set）")
    parser.add_argument("--int", type=int, default=None, help="设置智力（配合 --set）")
    parser.add_argument("--vit", type=int, default=None, help="设置体力（配合 --set）")
    parser.add_argument("--out", type=Path, default=None, help="输出路径")
    parser.add_argument("--in-place", action="store_true", help="覆盖原存档（自动备份 .bak）")
    return parser.parse_args(argv)


def main(argv: list[str] | None = None) -> int:
    """程序入口。"""
    args = parse_args(sys.argv[1:] if argv is None else argv)
    if not args.save.is_file():
        print(f"找不到存档: {args.save}")
        return 2

    data = args.save.read_bytes()
    if len(data) < MIN_SIZE:
        print(f"文件过小（{len(data)} 字节），不像是 64KB Flash 存档。")
        return 2

    state = read_state(data)
    checksum_ok = data[OFF_CHECKSUM] == calc_checksum(data)
    print(f"文件: {args.save}")
    print_state(state, checksum_ok)

    if args.check:
        base = CLASS_BASE.get(state["class_id"])
        if base:
            print(f"该职业初始属性: {' / '.join(map(str, base))}")
            print(f"按等级应退还的点数: {(state['level'] - 1) * 4}")
            spent = sum(
                max(0, cur - b) for cur, b in zip(state["stats"], base)
            )
            print(f"按当前数值推算已用点数: {spent}")
            print("提示: 请脱掉所有装备，对照游戏内四项属性；若与上面 0x14 组不一致，先别 --reset。")
        return 0

    try:
        if args.set:
            overrides = {
                idx: value
                for idx, value in enumerate([args.str, args.dex, args.int, args.vit])
                if value is not None
            }
            if not overrides:
                print("--set 需要至少一个 --str / --dex / --int / --vit")
                return 2
            new_data = set_attributes(data, overrides)
        else:
            new_data = reset_attributes(data)
    except ValueError as exc:
        print(f"错误: {exc}")
        return 2

    if args.in_place:
        backup = args.save.with_name(args.save.name + ".bak")
        shutil.copy2(args.save, backup)
        out_path = args.save
        print(f"已备份原存档: {backup}")
    else:
        out_path = args.out or args.save.with_name(f"{args.save.stem}_属性重置{args.save.suffix}")

    out_path.write_bytes(new_data)
    print("-" * 40)
    print(f"已生成: {out_path}")
    print_state(read_state(new_data), new_data[OFF_CHECKSUM] == calc_checksum(new_data))
    print("提示: 进游戏确认四项属性为初始值、未分配点数正确，再加点。")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
