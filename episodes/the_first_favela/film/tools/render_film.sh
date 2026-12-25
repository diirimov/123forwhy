#!/bin/bash
# render_film.sh OUTDIR [ONLY="0 3 5"] [WORKERS=4] : the 900 frames in 15 pieces that follow the shots, so that every browser loads one location only
H=$(cd "$(dirname "$0")/.." && pwd); mkdir -p "$1"; O=$(realpath "$1"); ONLY="${2:-}"; W=${3:-4}
P=(0 55 111 166 222 277 332 388 443 499 582 665 720 776 831 900)
for i in $(seq 0 14); do if [ -n "$ONLY" ] && ! echo " $ONLY " | grep -q " $i "; then continue; fi
  a=${P[$i]}; b=${P[$((i+1))]}; echo "RANGE=$(python3 -c "print('%.3f,%.3f'%($a/60+0.12,$b/60-0.12))") node $H/tools/render.js $a $b $O/seg_$i.mp4 $H/film.html"; done | xargs -P $W -I{} sh -c "{}"
for i in $(seq 0 14); do echo "file '$O/seg_$i.mp4'"; done > "$O/list.txt"
