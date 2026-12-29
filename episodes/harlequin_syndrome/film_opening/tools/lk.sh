#!/bin/bash
# lk.sh page.html out.jpg "t1,t2;t3,t4" width cols : several browsers at once, one sheet
T=$(mktemp -d); export NODE_PATH=${NODE_PATH:-$(npm root -g)}; i=0; IFS=';' read -ra G <<< "$3"; for g in "${G[@]}"; do (node "$(dirname "$0")/look.js" "$1" $T/$(printf %02d $i).jpg "$g" $4 $(echo "$g" | tr , "\n" | wc -l) > $T/$i.log 2>&1; cat $T/$i.log) & i=$((i+1)); [ $((i%4)) = 0 ] && wait; done; wait; python3 - "$T" "$2" "$4" "$5" <<'P'
import sys,glob; from PIL import Image
d,o,w,c=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]); C=[]
for f in sorted(glob.glob(d+'/*.jpg')):
    m=Image.open(f); n=m.width//w if m.width%w==0 else 1; C+=[m.crop((i*w,0,i*w+w,m.height)) for i in range(n)]
C=[m for m in C if m.getextrema()!=((0,0),(0,0),(0,0))]; h=C[0].height; S=Image.new('RGB',(w*c,h*((len(C)+c-1)//c)))
for i,m in enumerate(C): S.paste(m,(i%c*w,i//c*h))
S.save(o,quality=90)
P
rm -rf $T
