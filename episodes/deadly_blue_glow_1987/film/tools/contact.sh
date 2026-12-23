#!/bin/bash
# tools/contact.sh OUT_PREFIX FROM TO STEP [COLS] [CELL_W]: numbered contact sheets of the film (4 browsers, 24 pictures a sheet)
cd "$(dirname "$0")/.."; O=$1; D=$(mktemp -d); C=${5:-8}; CW=${6:-240}
python3 - $2 $3 $4 > $D/t.txt <<'P'
import sys; a,b,s=map(float,sys.argv[1:]); t=a; L=[]
while t<b-1e-6: L.append(f"{t:.3f}"); t+=s
n=-(-len(L)//4); print("\n".join(",".join(L[i*n:(i+1)*n]) for i in range(4) if L[i*n:(i+1)*n]))
P
k=0; while read -r L; do (timeout 280 node tools/still.js film.html $D/s$k.jpg "$L" 2>&1 | grep -v "Failed to load" | head -5) & k=$((k+1)); done < $D/t.txt; wait
python3 - $D $O $C $CW <<'P'
import sys, glob, re, os
from PIL import Image, ImageDraw, ImageFont
d,o,c,w=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]); F=[]
G=[l.strip().split(",") for l in open(d+"/t.txt")]
for k,g in enumerate(G):
    for t in g:
        q=f"{d}/s{k}_{t}.jpg" if len(g)>1 else f"{d}/s{k}.jpg"
        if not os.path.exists(q): q=f"{d}/s{k}_{float(t):g}.jpg"
        F.append((float(t),q))
h=w*16//9; n=c*3
for i in range(0,len(F),n):
    B=F[i:i+n]; S=Image.new("RGB",(c*w,-(-len(B)//c)*h))
    for j,(t,f) in enumerate(B):
        if not os.path.exists(f): print("missing",t); continue
        im=Image.open(f).resize((w,h),Image.LANCZOS); ImageDraw.Draw(im).text((6,4),f"{t:.2f}",fill="yellow",font=ImageFont.load_default(20)); S.paste(im,((j%c)*w,(j//c)*h))
    S.save(f"{o}_{i//n}.jpg",quality=88); print(f"{o}_{i//n}.jpg")
P
rm -r $D
