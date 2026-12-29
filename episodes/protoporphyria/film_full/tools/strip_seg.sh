#!/bin/bash
# strip_seg.sh SEGDIR FROM_FRAME STEP COUNT COLS CELLW OUT.jpg : a dense strip out of rendered segments of 150 frames, to look at movement
D=$1; A=$2; S=$3; N=$4; C=$5; W=$6; O=$7; T=$(mktemp -d); for ((i=0;i<N;i++)); do f=$((A+i*S)); k=$((f/150)); echo "$k $((f%150)) $i"; done | sort -n > $T/l
for k in $(cut -d' ' -f1 $T/l | uniq); do ffmpeg -v error -i $D/seg_$k.mp4 -vf "select='$(awk -v k=$k '$1==k{printf "%seq(n\\,%d)",(c++?"+":""),$2}' $T/l)',scale=$W:-1" -vsync 0 -q:v 3 $T/${k}_%03d.jpg; done
python3 - $T $C $O <<'P'
import sys,glob,re
from PIL import Image
T,C,O=sys.argv[1],int(sys.argv[2]),sys.argv[3]; F=sorted(glob.glob(T+'/*_*.jpg'),key=lambda p:[int(v) for v in re.findall(r'(\d+)_(\d+)\.jpg',p)[0]]); I=[Image.open(f) for f in F]; w,h=I[0].size
c=Image.new('RGB',(w*C,h*((len(I)+C-1)//C)))
for i,m in enumerate(I): c.paste(m,(i%C*w,i//C*h))
c.save(O,quality=88)
P
rm -r $T
