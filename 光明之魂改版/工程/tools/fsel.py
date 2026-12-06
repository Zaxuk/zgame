import os, sys
from PIL import Image, ImageDraw, ImageFont
ROM=os.path.join(os.path.dirname(os.path.abspath(__file__)),"..","光明之魂_改版v3.gba"); BASE=0x08000000
PAGES=[0x08469344,0x08472D64,0x0847C784,0x084861A4,0x0848FBC4]
d=open(ROM,"rb").read()
def glyph(page,idx):
    off=PAGES[page]-BASE+0x1820+idx*128
    return d[off:off+128]
def px(b,x,y):
    t=(2 if y>=8 else 0)+(1 if x>=8 else 0); tx,ty=x%8,y%8
    byte=b[t*32+ty*4+tx//2]
    return (byte>>4) if x%2 else (byte&0xF)
page=int(sys.argv[1],16); start=int(sys.argv[2],16); count=int(sys.argv[3],16)
cols=int(sys.argv[4]); cell=int(sys.argv[5])
rows=(count+cols-1)//cols
W,H=cols*cell,rows*cell
img=Image.new("RGB",(W,H),(20,20,20)); dr=ImageDraw.Draw(img)
f=ImageFont.truetype(r"C:\Windows\Fonts\consola.ttf",11)
for n in range(count):
    idx=start+n; gid=idx+1; b=glyph(page,idx)
    cx,cy=(n%cols)*cell,(n//cols)*cell
    for y in range(16):
        for x in range(16):
            v=px(b,x,y)
            if v: img.putpixel((cx+2+x,cy+2+y),(255,255,255) if v==1 else (140,170,255))
    dr.text((cx+2,cy+19),"%03X"%gid,fill=(255,210,0),font=f)
img=img.resize((W*2,H*2),Image.NEAREST); img.save(r"C:\Users\ZhuXu\AppData\Local\Temp\ss_re\fsel.png")
print("ok",W*2,H*2)
