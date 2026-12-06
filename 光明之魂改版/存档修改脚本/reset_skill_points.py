#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""光明之魂1（Shining Soul, GBA，日版 AGB-AHUJ）存档技能点重置工具。

功能：读取 64KB Flash 存档，把所有已学技能等级清零，并按累加成本
（0->1 花 1 点、1->2 花 2 点、2->3 花 3 点……）把已消耗的技能点
全部退回，最后重算存档校验字节，使游戏能正常读取。

存档结构（由 ROM 反汇编 + 多份真实存档交叉验证）：

    0x24  EXP（u32）
    0x28  等级（u16）
    0x2C  属性点（u16）
    0x30  可用技能点（u16）
    0x34  8 个技能等级（u16，每个占 4 字节）
    0x26C 校验字节 = (~sum(0x00..0x26B)) & 0xFF

只支持位于 0x0000 槽位的角色（槽号见偏移 0x12）。
"""

from __future__ import annotations

import argparse
import shutil
import struct
import sys
from pathlib import Path

OFF_EXP = 0x24
OFF_LEVEL = 0x28
OFF_ATTR_POINTS = 0x2C
OFF_SKILL_POINTS = 0x30
OFF_SKILLS = 0x34
SKILL_COUNT = 8
SKILL_STRIDE = 4
OFF_CHECKSUM = 0x26C
CHECKSUM_LENGTH = 0x26C
SLOT_SIZE = 0x1000
MIN_FILE_SIZE = 0x270


def calc_checksum(data: bytes) -> int:
    """计算存档校验字节：0x00..0x26B 字节和取反。

    Args:
        data: 完整存档数据。

    Returns:
        应为 0x26C 处存储的校验字节。
    """
    return (~sum(data[:CHECKSUM_LENGTH])) & 0xFF


def read_snapshot(data: bytes) -> dict[str, object]:
    """读取存档中的角色关键数据。

    Args:
        data: 完整存档数据。

    Returns:
        包含等级、经验、可用技能点、技能等级等字段的字典。
    """
    exp = struct.unpack_from("<I", data, OFF_EXP)[0]
    level = struct.unpack_from("<H", data, OFF_LEVEL)[0]
    attr_points = struct.unpack_from("<H", data, OFF_ATTR_POINTS)[0]
    skill_points = struct.unpack_from("<H", data, OFF_SKILL_POINTS)[0]
    skills = [
        struct.unpack_from("<H", data, OFF_SKILLS + SKILL_STRIDE * i)[0]
        for i in range(SKILL_COUNT)
    ]
    spent = sum(level_value * (level_value + 1) // 2 for level_value in skills)
    return {
        "exp": exp,
        "level": level,
        "attr_points": attr_points,
        "skill_points": skill_points,
        "skills": skills,
        "spent": spent,
        "total": skill_points + spent,
    }


def reset_skill_points(data: bytes, points: int | None) -> bytes:
    """清空所有技能等级并退回技能点，同时重算校验字节。

    Args:
        data: 原始存档数据。
        points: 期望的可用技能点；为 None 时退回全部已消耗点数。

    Returns:
        修改后的新存档数据。
    """
    snapshot = read_snapshot(data)
    target = int(snapshot["total"]) if points is None else points

    result = bytearray(data)
    struct.pack_into("<H", result, OFF_SKILL_POINTS, target)
    for i in range(SKILL_COUNT):
        struct.pack_into("<H", result, OFF_SKILLS + SKILL_STRIDE * i, 0)
    result[OFF_CHECKSUM] = calc_checksum(bytes(result))
    return bytes(result)


def format_snapshot(snapshot: dict[str, object]) -> str:
    """把角色数据格式化为可读文本。

    Args:
        snapshot: read_snapshot 的返回值。

    Returns:
        多行文本。
    """
    skills = " / ".join(str(value) for value in snapshot["skills"])  # type: ignore[union-attr]
    return (
        f"等级: {snapshot['level']}    经验: {snapshot['exp']}\n"
        f"可用技能点: {snapshot['skill_points']}    已消耗: {snapshot['spent']}"
        f"    应得总量: {snapshot['total']}\n"
        f"技能等级: {skills}"
    )


def has_valid_checksum(data: bytes) -> bool:
    """判断存档校验字节是否正确。

    Args:
        data: 完整存档数据。

    Returns:
        校验通过返回 True。
    """
    return data[OFF_CHECKSUM] == calc_checksum(data)


def parse_args(argv: list[str]) -> argparse.Namespace:
    """解析命令行参数。

    Args:
        argv: 命令行参数列表。

    Returns:
        解析结果。
    """
    parser = argparse.ArgumentParser(
        description="光明之魂1 存档技能点重置工具",
        formatter_class=argparse.ArgumentDefaultsHelpFormatter,
    )
    parser.add_argument("save", type=Path, help="输入 .sav 存档路径")
    parser.add_argument(
        "--points",
        type=int,
        default=None,
        help="指定重置后的可用技能点，默认退回全部已消耗点数",
    )
    parser.add_argument(
        "--out",
        type=Path,
        default=None,
        help="输出路径，默认在输入文件旁生成 <原名>_技能重置.sav",
    )
    parser.add_argument(
        "--in-place",
        action="store_true",
        help="直接覆盖原存档（会先备份为 <原名>.bak）",
    )
    parser.add_argument(
        "--check",
        action="store_true",
        help="只查看存档状态，不修改",
    )
    return parser.parse_args(argv)


def main(argv: list[str] | None = None) -> int:
    """程序入口。

    Args:
        argv: 命令行参数，默认取 sys.argv[1:]。

    Returns:
        进程退出码。
    """
    args = parse_args(sys.argv[1:] if argv is None else argv)

    if not args.save.is_file():
        print(f"找不到存档: {args.save}")
        return 2

    data = args.save.read_bytes()
    if len(data) < MIN_FILE_SIZE:
        print(f"文件过小（{len(data)} 字节），不像是 64KB Flash 存档。")
        return 2

    print(f"文件: {args.save}")
    print(format_snapshot(read_snapshot(data)))
    print(f"校验字节: 0x{data[OFF_CHECKSUM]:02X} -> "
          f"{'正常' if has_valid_checksum(data) else '异常（可能已损坏或被改过）'}")

    if args.check:
        return 0

    if args.points is not None and args.points < 0:
        print("--points 不能为负数。")
        return 2

    if args.in_place:
        backup = args.save.with_name(args.save.name + ".bak")
        shutil.copy2(args.save, backup)
        out_path = args.save
        print(f"已备份原存档: {backup}")
    else:
        out_path = args.out or args.save.with_name(
            f"{args.save.stem}_技能重置{args.save.suffix}"
        )

    new_data = reset_skill_points(data, args.points)
    out_path.write_bytes(new_data)

    print("-" * 40)
    print(f"已生成: {out_path}")
    print(format_snapshot(read_snapshot(new_data)))
    print(f"校验字节: 0x{new_data[OFF_CHECKSUM]:02X} -> "
          f"{'正常' if has_valid_checksum(new_data) else '异常'}")
    print("提示: 把新存档重命名成 ROM 同名的 .sav 再启动模拟器。")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
