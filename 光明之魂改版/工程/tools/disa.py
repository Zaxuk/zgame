import os, sys
from capstone import *
rom = open(sys.argv[3] if len(sys.argv) > 3 else os.path.join(os.path.dirname(os.path.abspath(__file__)),"..","..","成品","光明之魂_改版v1.0_洗词条.gba"),"rb").read()
md = Cs(CS_ARCH_ARM, CS_MODE_THUMB); md.detail=False
def dis(start, size, base=0x08000000):
    off = start - base
    for i in md.disasm(rom[off:off+size], start):
        print(f"{i.address:08X}: {i.bytes.hex():<10} {i.mnemonic:<8} {i.op_str}")
if __name__ == "__main__":
    a = int(sys.argv[1],16); n = int(sys.argv[2],16)
    dis(a,n)
