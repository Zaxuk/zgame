import struct
import shutil
from keystone import Ks, KS_ARCH_ARM, KS_MODE_THUMB
from capstone import Cs, CS_ARCH_ARM, CS_MODE_THUMB, CS_MODE_LITTLE_ENDIAN
from PIL import Image, ImageFont, ImageDraw

BASE = 0x08000000
CODE = 0x08127000
ITEMTAB = 0x08127700
EMPTYHDR = 0x08127780
COSTTAB = 0x08127A00
AFFIX_FILL = 0x08128000
AFFIX_DRAW = 0x08128100
AFFIX_ROLL = 0x08128200
AFFIX_BAG = 0x08128300
AFFIX_BAG_DATA = bytes([1, 2, 10, 5, 27, 13, 26, 0, 14, 17, 6, 4, 7, 15, 21,
                        24, 23, 19, 3, 8, 28, 18, 9, 22, 12, 11, 20, 16, 25])
AFFIX_COST = 0x08128340
AFFIX_COST_DATA = [0x0F0, 0x0EF, 0x0EF, 0x0EF, 0x0B7, 0x0000]  # "1000G"
ELEM_DRAW = 0x08128180
ELEM_ROLL = 0x08128400
ELEM_GLYPHS = (0x0000, 0x02F2, 0x0378, 0x025B)  # 无 / 火 / 寒 / 雷
HOOK = 0x0801B076
STUB = 0x08127680
HOOK2 = 0x0801B08A
# v3 基线里的商店追加代码（0x080137F8 的 BL 目标），这里重写成只在道具店追加
SHOP_FIX = 0x08075AC8
SHOP_KIND = 0x03000478          # 当前商店类型字节，道具店 = 4
SHOP_IDS = (0x00000410, 0x00000490, 0x00000510, 0x00000590)
import os
HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, "光明之魂_改版v3.gba")
DST = os.path.join(HERE, "..", "成品", "光明之魂_改版v1.0_洗词条.gba")

FONT_PAGES = [0x08469344, 0x08472D64, 0x0847C784, 0x084861A4, 0x0848FBC4]
FONT_SLOTS = {"洗": 0x0FF, "词": 0x101, "条": 0x301}

ITEM_WORDS = [
    0x004C, 0x0115, 0x015D, 0x0000, 0x0000, 0x0000,   # 打造
    0x004C, 0x021D, 0x03FA, 0x0000, 0x0000, 0x0000,   # 强化
    0x004C, 0x00FF, 0x0101, 0x0301, 0x0000, 0x0000,   # 洗词条
    0x004C, 0x00FF, 0x034D, 0x0313, 0x0000, 0x0000,   # 洗属性
    0x004C, 0x0317, 0x0241, 0x0000, 0x0000, 0x0000,   # 取消
]
EMPTY_HDR = [0x005E, 0x0010, 0x0008, 0x0000, 0x0001, 0x0000]

# 强化费用：100 * (lv+1)，显示成 4 位数字
COST_WORDS = []
for lv in range(16):
    s = "%04d" % ((lv + 1) * 100)
    COST_WORDS.extend(int(c) for c in s)


def _font_addr(gid):
    page = (gid - 1) >> 8
    idx = (gid - 1) & 0xFF
    return FONT_PAGES[page] + 0x1820 + idx * 128


def _render_char(ch, size=14):
    f = ImageFont.truetype(r"C:\Windows\Fonts\simsun.ttc", size)
    img = Image.new("L", (32, 32), 0)
    d = ImageDraw.Draw(img)
    bb = d.textbbox((0, 0), ch, font=f)
    w, h = bb[2] - bb[0], bb[3] - bb[1]
    d.text(((32 - w) // 2 - bb[0], (32 - h) // 2 - bb[1]), ch, fill=255, font=f)
    return img.crop((8, 8, 24, 24))


def _to_glyph(crop, thr=110):
    px = [[1 if crop.getpixel((x, y)) >= thr else 0 for x in range(16)] for y in range(16)]
    for y in range(16):
        for x in range(16):
            if px[y][x]:
                continue
            done = False
            for dy in (-1, 0, 1):
                for dx in (-1, 0, 1):
                    ny, nx = y + dy, x + dx
                    if 0 <= ny < 16 and 0 <= nx < 16 and px[ny][nx] == 1:
                        px[y][x] = 2
                        done = True
                        break
                if done:
                    break
    return px


def _pack_glyph(px):
    d = bytearray(128)
    for t in range(4):
        tx = (t & 1) * 8
        ty = (t >> 1) * 8
        for y in range(8):
            for x in range(0, 8, 2):
                lo = px[ty + y][tx + x] & 0xF
                hi = px[ty + y][tx + x + 1] & 0xF
                d[t * 32 + y * 4 + x // 2] = (hi << 4) | lo
    return bytes(d)


def patch_glyphs(rom):
    for ch, gid in FONT_SLOTS.items():
        blob = _pack_glyph(_to_glyph(_render_char(ch)))
        a = _font_addr(gid) - BASE
        assert rom[a:a + 128] == b"\x00" * 128, "font slot %03X not blank" % gid
        rom[a:a + 128] = blob
        print("glyph %s -> %03X @ %08X" % (ch, gid, _font_addr(gid)))


ASM = f"""
.thumb
menu_entry:
  push {{r4, r5, r6, r7, lr}}
  mov r0, r8
  mov r1, sb
  mov r2, sl
  push {{r0, r1, r2}}
  sub sp, #8

  ldr r4, =0x0203E000

  ldr r1, =0x{EMPTYHDR:08X}
  ldr r0, =0x0203E040
  movs r2, #0
eh_copy:
  ldrh r3, [r1, r2]
  strh r3, [r0, r2]
  adds r2, #2
  cmp r2, #12
  blt eh_copy

  ldr r0, =0x0203E069
  movs r1, #0
  strb r1, [r0]
  ldr r0, =0x0203E068
  strb r1, [r0]
  ldr r0, =0x0203E0B0
  strb r1, [r0]

  movs r0, #1
  movs r1, #14
  movs r2, #0x19
  movs r3, #2
  movs r7, #1
  rsbs r7, r7, #0
  str r7, [sp]
  ldr r7, =0x00090086
  str r7, [sp, #4]
  bl #0x0802165C
  cmp r0, #0
  bne me_ok
  b abort
me_ok:
  mov r6, r0
  ldr r0, =0x0203E040
  str r0, [r6, #0x60]
  movs r5, #0

rel_wait:
  bl #0x080003FC
  ldr r1, =0x04000130
  ldrh r2, [r1]
  movs r0, #1
  tst r2, r0
  beq rel_wait

  ldrh r2, [r1]
  str r2, [sp]

input_loop:
  bl draw_panel
  bl #0x080003FC
  ldr r1, =0x04000130
  ldrh r3, [r1]
  mvns r1, r3
  ldr r2, [sp]
  ands r1, r2
  str r3, [sp]

  ldr r0, =0x0203E069
  ldrb r0, [r0]
  cmp r0, #0
  bne pick_keys

  movs r0, #1
  tst r1, r0
  bne main_ok
  movs r0, #2
  tst r1, r0
  bne main_cancel
  movs r0, #0x40
  tst r1, r0
  bne main_up
  movs r0, #0x80
  tst r1, r0
  bne main_down
  b input_loop

main_cancel:
  b do_cancel

main_up:
  cmp r5, #0
  beq input_loop
  subs r5, #1
  b input_loop

main_down:
  cmp r5, #4
  bge input_loop
  adds r5, #1
  b input_loop
main_ok:
  cmp r5, #0
  beq do_craft
  cmp r5, #1
  beq enter_enh
  cmp r5, #2
  beq enter_affix
  cmp r5, #3
  beq enter_elem
  b do_cancel

enter_enh:
  movs r0, #0
  ldr r1, =0x0203E06A
  strb r0, [r1]
  b enter_pick

enter_affix:
  movs r0, #1
  ldr r1, =0x0203E06A
  strb r0, [r1]
  b enter_pick

enter_elem:
  movs r0, #2
  ldr r1, =0x0203E06A
  strb r0, [r1]
  b enter_pick

enter_pick:
  ldr r0, =0x0203E069
  movs r1, #1
  strb r1, [r0]
  ldr r0, =0x0203E068
  movs r1, #0
  strb r1, [r0]
  b input_loop

pick_keys:
  movs r0, #1
  tst r1, r0
  bne pick_ok
  movs r0, #2
  tst r1, r0
  bne pick_back
  movs r0, #0x40
  tst r1, r0
  bne pick_up
  movs r0, #0x80
  tst r1, r0
  bne pick_down
  b input_loop

pick_up:
  ldr r0, =0x0203E068
  ldrb r1, [r0]
  cmp r1, #0
  beq input_loop
  subs r1, #1
  strb r1, [r0]
  b input_loop

pick_down:
  ldr r0, =0x0203E068
  ldrb r1, [r0]
  ldr r2, =0x0203E066
  ldrb r2, [r2]
  subs r2, #1
  cmp r1, r2
  bge input_loop
  adds r1, #1
  strb r1, [r0]
  b input_loop
pick_ok:
  ldr r0, =0x0203E06A
  ldrb r0, [r0]
  cmp r0, #0
  bne pick_affix
  bl do_enhance
  b input_loop
pick_affix:
  cmp r0, #2
  beq pick_elem
  bl #0x08128200
  b input_loop
pick_elem:
  bl #0x08128400
  b input_loop

pick_back:
  ldr r0, =0x0203E069
  movs r1, #0
  strb r1, [r0]
  b input_loop

do_craft:
  movs r0, #0
  movs r3, #0x74
  str r0, [r6, r3]
  ldr r0, [r6, #0x28]
  cmp r0, #0
  beq dc2_done
  movs r3, #0x31
  ldrb r2, [r0, r3]
  movs r3, #1
  lsls r3, r2
  ldr r1, =0x030066D4
  ldrb r2, [r1]
  bics r2, r3
  strb r2, [r1]
  bl #0x080003B4
  movs r0, #0
  str r0, [r6, #0x28]
dc2_done:
  mov r0, r6
  b epilogue

do_cancel:
  ldr r0, =0x0203E0B0
  movs r1, #1
  strb r1, [r0]
  movs r0, #1
  movs r3, #0x74
  str r0, [r6, r3]
  movs r0, #1
  movs r1, #14
  movs r2, #0x19
  movs r3, #2
  movs r7, #1
  rsbs r7, r7, #0
  str r7, [sp]
  ldr r7, =0x00090086
  str r7, [sp, #4]
  bl #0x0802165C
  cmp r0, #0
  beq abort
  b epilogue
epilogue:
  add sp, #8
  pop {{r1, r2, r3}}
  mov r8, r1
  mov sb, r2
  mov sl, r3
  pop {{r4, r5, r6, r7, pc}}
abort:
  movs r0, #0
  ldr r1, =0x0203E074
  str r0, [r1]
  ldr r0, =0x0203E000
  b epilogue

draw_panel:
  push {{r4, r5, r6, r7, lr}}
  movs r0, #3
  str r0, [r6, #0x74]
  ldr r0, =0x0203E069
  ldrb r0, [r0]
  cmp r0, #0
  bne dp_pick
  bl set_sel
  b dp_draw
dp_pick:
  bl build_pick_lines
dp_draw:
  bl draw_menu
  pop {{r4, r5, r6, r7, pc}}
set_sel:
  push {{r4, r5, r6, r7, lr}}
  movs r7, #0
ss_loop:
  lsls r1, r7, #5
  adds r1, r1, r4
  movs r0, r5
  lsrs r0, r0, #1
  lsls r0, r0, #1
  adds r0, r0, r7
  cmp r0, #5
  bge ss_empty
  movs r2, #12
  muls r0, r2
  ldr r2, =0x{ITEMTAB:08X}
  adds r2, r2, r0
  movs r3, #0
ss_copy:
  ldrh r0, [r2, r3]
  strh r0, [r1, r3]
  adds r3, #2
  cmp r3, #12
  blt ss_copy
  movs r2, #0x4C
  movs r0, r5
  lsrs r0, r0, #1
  lsls r0, r0, #1
  adds r0, r0, r7
  cmp r0, r5
  bne ss_st
  movs r2, #0xCC
ss_st:
  strh r2, [r1]
  b ss_next
ss_empty:
  movs r0, #0
  strh r0, [r1]
ss_next:
  adds r7, #1
  cmp r7, #2
  blt ss_loop
  pop {{r4, r5, r6, r7, pc}}

build_list:
  push {{r4, r5, r6, r7, lr}}
  ldr r4, =0x03003D10
  ldr r5, =0x0203E060
  movs r6, #0
  movs r7, #0
bl_scan:
  lsls r0, r6, #2
  adds r0, r0, r4
  adds r0, #0x60
  ldrh r1, [r0]
  movs r2, #1
  lsls r2, r2, #14
  tst r1, r2
  beq bl_skip
  ldr r2, =0x0203E06A
  ldrb r2, [r2]
  cmp r2, #2
  bne bl_add
  cmp r6, #2
  bhi bl_skip
bl_add:
  strb r6, [r5, r7]
  adds r7, #1
bl_skip:
  adds r6, #1
  cmp r6, #6
  blt bl_scan
  ldr r0, =0x0203E066
  strb r7, [r0]
  ldr r0, =0x0203E068
  ldrb r1, [r0]
  cmp r1, r7
  blt bl_done
  subs r1, r7, #1
  strb r1, [r0]
bl_done:
  pop {{r4, r5, r6, r7, pc}}
  .ltorg
build_pick_lines:
  push {{r4, r5, r6, r7, lr}}
  bl build_list
  ldr r0, =0x0203E068
  ldrb r5, [r0]
  movs r7, r5
  lsrs r7, r7, #1
  lsls r7, r7, #1
  movs r6, #0
bp_loop:
  lsls r1, r6, #5
  adds r1, r1, r4
  movs r0, r7
  adds r0, r0, r6
  ldr r2, =0x0203E066
  ldrb r2, [r2]
  cmp r0, r2
  bge bp_empty
  ldr r2, =0x0203E060
  ldrb r2, [r2, r0]
  movs r3, #0x4C
  cmp r0, r5
  bne bp_c
  movs r3, #0xCC
bp_c:
  strh r3, [r1]
  movs r3, #0
  strh r3, [r1, #2]
  push {{r1, r2}}
  ldr r0, =0x00050000
  cmp r2, #3
  bne bp_n4
  ldr r0, =0x00070000
  b bp_nsub
bp_n4:
  cmp r2, #4
  bne bp_n5
  ldr r0, =0x00060000
  b bp_nsub
bp_n5:
  cmp r2, #5
  bne bp_nsub
  ldr r0, =0x000B0000
bp_nsub:
  lsls r3, r2, #2
  ldr r1, =0x03003D10
  adds r3, r3, r1
  adds r3, #0x60
  ldrh r3, [r3]
  lsls r3, r3, #0x12
  lsrs r3, r3, #0x19
  orrs r0, r3
  bl #0x08002A04
  pop {{r1, r2}}
  str r0, [r1, #16]
  ldr r0, =0x0203E06A
  ldrb r0, [r0]
  cmp r0, #0
  beq bp_enh
  cmp r0, #2
  beq bp_elem
  mov r0, r1
  mov r1, r2
  bl #0x08128000
  b bp_next
bp_elem:
  lsls r3, r2, #2
  ldr r0, =0x03003D10
  adds r3, r3, r0
  adds r3, #0x60
  ldrb r0, [r3, #3]
  strb r0, [r1, #24]
  b bp_next
bp_enh:
  lsls r3, r2, #2
  ldr r0, =0x03003D10
  adds r3, r3, r0
  adds r3, #0x60
  ldrb r3, [r3, #2]
  lsrs r3, r3, #4
  ldr r0, =0x0203E06C
  strb r3, [r0]
  cmp r3, #7
  bge bp_max
  lsls r3, r3, #2
  ldr r0, =0x08127A00
  adds r3, r3, r0
  ldrb r0, [r3]
  adds r0, #0x0EF
  strh r0, [r1, #4]
  ldrb r0, [r3, #1]
  adds r0, #0x0EF
  strh r0, [r1, #6]
  ldrb r0, [r3, #2]
  adds r0, #0x0EF
  strh r0, [r1, #8]
  ldrb r0, [r3, #3]
  adds r0, #0x0EF
  strh r0, [r1, #10]
  movs r2, #0xB7
  strh r2, [r1, #12]
  movs r0, #0
  strh r0, [r1, #14]
  b bp_cost_done
bp_max:
  movs r0, #0xBD
  strh r0, [r1, #4]
  movs r0, #0xB1
  strh r0, [r1, #6]
  movs r0, #0xC8
  strh r0, [r1, #8]
  movs r0, #0
  strh r0, [r1, #10]
  strh r0, [r1, #12]
  strh r0, [r1, #14]
bp_cost_done:
  movs r2, #0xA3
  strh r2, [r1, #20]
bp_level:
  movs r2, #0x0EF
  ldr r0, =0x0203E06C
  ldrb r0, [r0]
  cmp r0, #10
  blt bp_lt
  movs r2, #0x0F0
bp_lt:
  strh r2, [r1, #22]
  movs r2, #0x0EF
  ldr r0, =0x0203E06C
  ldrb r0, [r0]
  cmp r0, #10
  blt bp_lo
  subs r0, #10
bp_lo:
  adds r2, r2, r0
  strh r2, [r1, #24]
  movs r0, #0
  strh r0, [r1, #26]
  b bp_next
bp_empty:
  movs r0, #0
  strh r0, [r1]
  strh r0, [r1, #2]
  strh r0, [r1, #4]
  strh r0, [r1, #20]
  str r0, [r1, #16]
  strb r0, [r1, #24]
bp_next:
  adds r6, #1
  cmp r6, #2
  bge bp_done
  b bp_loop
bp_done:
  pop {{r4, r5, r6, r7, pc}}
draw_menu:
  push {{r4, r5, r6, r7, lr}}
  ldr r0, =0x0203E069
  ldrb r0, [r0]
  cmp r0, #0
  bne dm_pick
  movs r7, #0
dm_loop:
  lsls r0, r7, #5
  adds r0, r0, r4
  movs r1, #12
  lsls r2, r7, #4
  adds r2, #119
  bl #0x0800E8BC
  adds r7, #1
  cmp r7, #2
  blt dm_loop
  b dm_end
dm_pick:
  movs r7, #0
dmp_loop:
  lsls r5, r7, #5
  adds r5, r5, r4
  lsls r6, r7, #4
  adds r6, #119
  mov r0, r5
  movs r1, #10
  mov r2, r6
  bl #0x0800E8BC
  ldr r0, [r5, #16]
  cmp r0, #0
  beq dmp_cost
  movs r1, #23
  mov r2, r6
  bl #0x0800E8BC
dmp_cost:
  ldr r0, =0x0203E06A
  ldrb r0, [r0]
  cmp r0, #0
  beq dmp_enh
  cmp r0, #2
  beq dmp_elem
  mov r0, r5
  mov r1, r6
  bl #0x08128100
  b dmp_next
dmp_elem:
  mov r0, r5
  mov r1, r6
  bl #0x08128180
  b dmp_next
dmp_enh:
  adds r0, r5, #4
  movs r1, #170
  mov r2, r6
  bl #0x0800E8BC
  mov r0, r5
  adds r0, #20
  movs r1, #126
  mov r2, r6
  bl #0x0800E8BC
dmp_next:
  adds r7, #1
  cmp r7, #2
  blt dmp_loop
dm_end:
  pop {{r4, r5, r6, r7, pc}}

do_enhance:
  push {{r4, r5, r6, r7, lr}}
  ldr r0, =0x0203E068
  ldrb r5, [r0]
  ldr r0, =0x0203E066
  ldrb r0, [r0]
  cmp r5, r0
  bge de_ret
  ldr r0, =0x0203E060
  ldrb r0, [r0, r5]
  lsls r0, r0, #2
  ldr r6, =0x03003D10
  adds r6, r6, r0
  adds r6, #0x60
  ldrb r1, [r6, #2]
  lsrs r1, r1, #4
  cmp r1, #7
  bge de_fail
  adds r0, r1, #1
  movs r2, #100
  muls r0, r2
  ldr r2, =0x03003D10
  movs r3, #0x7A
  ldrh r7, [r2, r3]
  cmp r7, r0
  blt de_fail
  subs r7, r7, r0
  strh r7, [r2, r3]
  ldrb r2, [r6, #2]
  movs r3, #0x0F
  ands r2, r3
  adds r1, #1
  lsls r1, r1, #4
  orrs r2, r1
  strb r2, [r6, #2]
  ldr r0, =0x03004570
  bl #0x08015D20
  movs r0, #0x26
  bl #0x0803E2D0
  b de_ret
de_fail:
  movs r0, #0x61
  bl #0x0803E2D0
de_ret:
  pop {{r4, r5, r6, r7, pc}}
"""

# 挂钩 0x0801B08A（原 bl 0x0801496C）：取消后等窗口自然关闭，再结束整段对话
STUB_ASM = """
.thumb
after_wait:
  push {r4, lr}
  ldr r0, =0x0203E0B0
  ldrb r0, [r0]
  cmp r0, #0
  beq aw_normal
aw_rel:
  bl #0x080003FC
  ldr r1, =0x04000130
  ldrh r2, [r1]
  movs r0, #3
  tst r2, r0
  beq aw_rel
  movs r0, #0
  movs r3, #2
  strh r0, [r5, r3]
  movs r3, #4
  strh r0, [r5, r3]
  movs r3, #6
  strh r0, [r5, r3]
  ldr r0, =0x0203E0B0
  movs r1, #0
  strb r1, [r0]
  pop {r4, r3}
  ldr r0, =0x0801B235
  bx r0
aw_normal:
  bl #0x0801496C
  pop {r4, pc}
"""

AFFIX_FILL_ASM = """
.thumb
affix_fill:
  push {r4, lr}
  mov r4, r0
  lsls r1, r1, #2
  ldr r0, =0x03003D10
  adds r1, r1, r0
  adds r1, #0x60
  ldr r0, [r1]
  lsls r0, r0, #0xC
  lsrs r0, r0, #0x1B
  cmp r0, #29
  bls af_ok
  ldrb r2, [r1, #1]
  movs r3, #0x7F
  ands r2, r3
  strb r2, [r1, #1]
  ldrb r2, [r1, #2]
  movs r3, #0xF0
  ands r2, r3
  strb r2, [r1, #2]
  movs r0, #0
af_ok:
  strb r0, [r4, #24]
  pop {r4, pc}
"""

AFFIX_DRAW_ASM = """
.thumb
affix_draw:
  push {r4, r5, r6, lr}
  mov r4, r0
  mov r5, r1
  ldr r0, [r4, #16]
  cmp r0, #0
  beq ad_done
  ldr r0, =0x08128340
  movs r1, #126
  mov r2, r5
  bl #0x0800E8BC
  ldrb r0, [r4, #24]
  cmp r0, #1
  blt ad_done
  cmp r0, #29
  bgt ad_done
  subs r0, #1
  movs r1, #0x50
  muls r0, r1
  ldr r1, =0x084A35E0
  adds r0, r0, r1
  movs r1, #196
  mov r2, r5
  bl #0x0800E8BC
ad_done:
  pop {r4, r5, r6, pc}
"""

AFFIX_ROLL_ASM = """
.thumb
do_affix:
  push {r4, r5, r6, r7, lr}
  ldr r0, =0x0203E068
  ldrb r5, [r0]
  ldr r0, =0x0203E066
  ldrb r0, [r0]
  cmp r5, r0
  bge da_ret
  ldr r0, =0x0203E060
  ldrb r0, [r0, r5]
  mov r5, r0
  lsls r0, r0, #2
  ldr r6, =0x03003D10
  adds r6, r6, r0
  adds r6, #0x60
  ldr r2, =0x03003D10
  movs r3, #0x7A
  ldrh r7, [r2, r3]
  ldr r0, =1000
  cmp r7, r0
  blt da_fail
  subs r7, r7, r0
  strh r7, [r2, r3]
  bl #0x08000830
  lsls r0, r0, #0x10
  lsrs r0, r0, #0x10
  movs r1, #29
  muls r0, r1
  lsrs r4, r0, #16
  ldr r1, =0x08128300
  ldrb r0, [r1, r4]
  adds r0, #1
  lsrs r1, r0, #1
  movs r2, #1
  ands r2, r0
  lsls r2, r2, #7
da_write:
  ldrb r4, [r6, #1]
  movs r3, #0x7F
  ands r4, r3
  orrs r4, r2
  strb r4, [r6, #1]
  ldrb r3, [r6, #2]
  movs r4, #0xF0
  ands r3, r4
  orrs r3, r1
  strb r3, [r6, #2]
  ldr r0, =0x03004570
  bl #0x08015D20
  movs r0, #0x26
  bl #0x0803E2D0
  b da_ret
da_fail:
  movs r0, #0x61
  bl #0x0803E2D0
da_ret:
  pop {r4, r5, r6, r7, pc}
"""


SHOP_FIX_ASM = f"""
.thumb
shop_append:
  push {{r5}}
  ldr r0, =0x{SHOP_KIND:08X}
  ldrb r0, [r0]
  cmp r0, #4
  bne sa_tail
  movs r3, #0
sa_scan:
  lsls r0, r3, #2
  ldr r0, [r4, r0]
  cmp r0, #0
  beq sa_found
  adds r3, #1
  cmp r3, #11
  bls sa_scan
  b sa_tail
sa_found:
  ldr r1, =sa_table
  movs r5, #4
sa_put:
  cmp r3, #11
  bhi sa_tail
  ldmia r1!, {{r2}}
  lsls r0, r3, #2
  str r2, [r4, r0]
  adds r3, #1
  subs r5, #1
  bne sa_put
sa_tail:
  pop {{r5}}
  pop {{r4}}
  pop {{r0}}
  bx r0
  .align 2
sa_table:
  .word 0x{SHOP_IDS[0]:08X}, 0x{SHOP_IDS[1]:08X}, 0x{SHOP_IDS[2]:08X}, 0x{SHOP_IDS[3]:08X}
"""


ELEM_DRAW_ASM = f"""
.thumb
elem_draw:
  push {{r4, lr}}
  mov r4, r0
  mov r2, r1
  ldrb r0, [r4, #24]
  cmp r0, #3
  bhi ed_done
  lsls r0, r0, #2
  ldr r1, =elem_strs
  adds r0, r0, r1
  movs r1, #196
  bl #0x0800E8BC
ed_done:
  pop {{r4, pc}}
  .align 2
elem_strs:
  .word 0x{ELEM_GLYPHS[0]:08X}, 0x{ELEM_GLYPHS[1]:08X}, 0x{ELEM_GLYPHS[2]:08X}, 0x{ELEM_GLYPHS[3]:08X}
"""

ELEM_ROLL_ASM = """
.thumb
do_elem:
  push {r4, r5, r6, r7, lr}
  ldr r0, =0x0203E068
  ldrb r5, [r0]
  ldr r0, =0x0203E066
  ldrb r0, [r0]
  cmp r5, r0
  bge de_ret
  ldr r0, =0x0203E060
  ldrb r0, [r0, r5]
  mov r5, r0
  cmp r5, #2
  bhi de_fail
  lsls r0, r0, #2
  ldr r6, =0x03003D10
  adds r6, r6, r0
  adds r6, #0x60
  ldr r2, =0x03003D10
  movs r3, #0x7A
  ldrh r7, [r2, r3]
  ldr r0, =1000
  cmp r7, r0
  blt de_fail
  subs r7, r7, r0
  strh r7, [r2, r3]
  bl #0x08000830
  lsls r0, r0, #0x10
  lsrs r0, r0, #0x10
  movs r1, #3
  muls r0, r1
  lsrs r0, r0, #16
  adds r0, #1
  strb r0, [r6, #3]
  movs r0, #0x26
  bl #0x0803E2D0
  b de_ret
de_fail:
  movs r0, #0x61
  bl #0x0803E2D0
de_ret:
  pop {r4, r5, r6, r7, pc}
"""


def _bl_patch(rom, at, target):
    off = (target - (at + 4)) >> 1
    rom[at - BASE:at - BASE + 4] = struct.pack("<HH",
                                               0xF000 | ((off >> 11) & 0x7FF),
                                               0xF800 | (off & 0x7FF))


MARK_S = bytes.fromhex("addeefbe")
MARK_E = bytes.fromhex("feca0df0")


def check_code(code, base, md):
    """反汇编校验：跳过 .ltorg 字面量池（由标记包住），只检查真实指令。"""
    bad = []
    i = 0
    while i < len(code):
        if code[i:i + 4] == MARK_S:
            j = code.find(MARK_E, i + 4)
            assert j >= 0, "unclosed literal pool at %08X" % (base + i)
            i = j + 4
            continue
        insns = list(md.disasm(code[i:i + 4], base + i))
        if not insns:
            bad.append((hex(base + i), "??"))
            i += 2
            continue
        ins = insns[0]
        if len(ins.bytes) != 2 and ins.mnemonic != "bl":
            bad.append((hex(ins.address), ins.mnemonic))
        i += len(ins.bytes)
    return bad


def build():
    ks = Ks(KS_ARCH_ARM, KS_MODE_THUMB)
    enc, cnt = ks.asm(ASM, CODE)
    code = bytes(enc)
    md = Cs(CS_ARCH_ARM, CS_MODE_THUMB | CS_MODE_LITTLE_ENDIAN)
    bad = check_code(code, CODE, md)
    assert not bad, "non-16bit instruction: %s" % bad
    print("code %d bytes (%d instrs)" % (len(code), cnt))
    rom = bytearray(open(SRC, "rb").read())
    patch_glyphs(rom)
    area = rom[CODE - BASE:CODE - BASE + 0x700]
    assert area.count(0) == len(area), "code area not blank"
    assert len(code) <= STUB - CODE, "menu code overlaps stub"
    rom[CODE - BASE:CODE - BASE + len(code)] = code

    t = ITEMTAB - BASE
    n = len(ITEM_WORDS) * 2
    assert rom[t:t + n] == b"\x00" * n, "item table area not blank"
    rom[t:t + n] = b"".join(struct.pack("<H", w) for w in ITEM_WORDS)

    h = EMPTYHDR - BASE
    m = len(EMPTY_HDR) * 2
    assert rom[h:h + m] == b"\x00" * m, "empty header area not blank"
    rom[h:h + m] = b"".join(struct.pack("<H", w) for w in EMPTY_HDR)

    c = COSTTAB - BASE
    cm = len(COST_WORDS)
    assert rom[c:c + cm] == b"\x00" * cm, "cost table area not blank"
    rom[c:c + cm] = bytes(COST_WORDS)

    b = AFFIX_BAG - BASE
    bn = len(AFFIX_BAG_DATA)
    assert rom[b:b + bn] == b"\x00" * bn, "affix bag area not blank"
    rom[b:b + bn] = AFFIX_BAG_DATA
    print("affix bag @ %08X" % AFFIX_BAG)

    cst = AFFIX_COST - BASE
    cst_data = b"".join(struct.pack("<H", w) for w in AFFIX_COST_DATA)
    assert rom[cst:cst + len(cst_data)] == b"\x00" * len(cst_data), \
        "affix cost area not blank"
    rom[cst:cst + len(cst_data)] = cst_data
    print("affix cost @ %08X" % AFFIX_COST)

    # 0x90086 文本（取消后的收尾台词）：还需什么？
    tw = [0x005E, 0x0010, 0x0008, 0x0000, 0x0001,
          0x02AD, 0x02F2, 0x02F1, 0x0140, 0x00AE, 0x0103, 0x016A,
          0x0000, 0x0000]
    ta = 0x0849B858 - BASE
    rom[ta:ta + 28] = b"".join(struct.pack("<H", w) for w in tw)

    stub, scnt = ks.asm(STUB_ASM, STUB)
    stub = bytes(stub)
    bad = [(hex(i.address), i.mnemonic) for i in md.disasm(stub, STUB)
           if len(i.bytes) != 2 and i.mnemonic != "bl"]
    assert not bad, "non-16bit stub: %s" % bad
    assert STUB + len(stub) <= ITEMTAB, "stub overlaps item table"
    s = STUB - BASE
    assert rom[s:s + len(stub)] == b"\x00" * len(stub), "stub area not blank"
    rom[s:s + len(stub)] = stub
    print("stub %d bytes @ %08X" % (len(stub), STUB))

    for asm, addr, name in (
            (AFFIX_FILL_ASM, AFFIX_FILL, "affix_fill"),
            (AFFIX_DRAW_ASM, AFFIX_DRAW, "affix_draw"),
            (AFFIX_ROLL_ASM, AFFIX_ROLL, "do_affix"),
            (ELEM_DRAW_ASM, ELEM_DRAW, "elem_draw"),
            (ELEM_ROLL_ASM, ELEM_ROLL, "do_elem")):
        blob, cnt = ks.asm(asm, addr)
        blob = bytes(blob)
        bad = check_code(blob, addr, md)
        assert not bad, "non-16bit %s: %s" % (name, bad)
        o = addr - BASE
        assert rom[o:o + len(blob)] == b"\x00" * len(blob), "%s area not blank" % name
        rom[o:o + len(blob)] = blob
        print("%s %d bytes @ %08X" % (name, len(blob), addr))

    sblob, _ = ks.asm(SHOP_FIX_ASM, SHOP_FIX)
    sblob = bytes(sblob)
    assert not check_code(sblob, SHOP_FIX, md), "non-16bit shop_fix"
    so = SHOP_FIX - BASE
    assert rom[so:so + 4] == bytes.fromhex("20b40023"), "v3 shop stub missing"
    assert len(sblob) <= 0x64, "shop fix overlaps following data"
    rom[so:so + len(sblob)] = sblob
    print("shop_fix %d bytes @ %08X" % (len(sblob), SHOP_FIX))

    _bl_patch(rom, HOOK, CODE)
    _bl_patch(rom, HOOK2, STUB)
    open(DST, "wb").write(rom)
    print("wrote", DST)
    dl = os.path.join(HERE, "..", "..", "downloads")
    os.makedirs(dl, exist_ok=True)
    shutil.copyfile(DST, os.path.join(dl, os.path.basename(DST)))
    print("copied", os.path.join(dl, os.path.basename(DST)))


if __name__ == "__main__":
    build()



