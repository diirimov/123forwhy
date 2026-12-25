#!/bin/bash
# render_all.sh OUTDIR [segments to redo, e.g. "0 3"] : 15 one-second segments, 4 at a time; every segment is counted. Then joins them with the mix.
cd "$(dirname "$0")/.."; export NODE_PATH=$(npm root -g); O=$1; mkdir -p "$O"; L=${2:-$(seq 0 14)}
for i in $L; do echo "$((i*60)) $((i*60+60)) $O/seg_$(printf %02d $i).mp4"; done | xargs -P 4 -L 1 node tools/render.js
bad=""; for i in $(seq 0 14); do f=$O/seg_$(printf %02d $i).mp4; n=$(ffprobe -v error -count_packets -select_streams v -show_entries stream=nb_read_packets -of csv=p=0 $f 2>/dev/null); [ "$n" = 60 ] || bad="$bad $i($n)"; echo "file '$f'"; done > "$O/list.txt"; [ -z "$bad" ] && echo RENDER_OK || echo "INCOMPLETE:$bad"
