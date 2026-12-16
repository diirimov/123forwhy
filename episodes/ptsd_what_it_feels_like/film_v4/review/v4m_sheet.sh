#!/bin/bash
# v4m_sheet.sh DIR OUT.png [COLS=6] [CROP=w:h:x:y] [TILEW=360]  contact sheet of DIR/t*.png labelled with the time in the file name
d=$1; out=$2; cols=${3:-6}; crop=${4:-}; tw=${5:-360}
tmp=$(mktemp -d); i=0
for f in $(ls "$d"/t*.png | sort -V); do n=$(basename "$f" .png); vf="scale=$tw:-2"; [ -n "$crop" ] && vf="crop=$crop,scale=$tw:-2"
  ffmpeg -loglevel error -y -i "$f" -vf "$vf,drawtext=fontfile=/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf:text='${n#t}':x=6:y=6:fontsize=22:fontcolor=yellow:box=1:boxcolor=black@0.6" "$tmp/$(printf %04d $i).png"; i=$((i+1)); done
rows=$(( (i + cols - 1) / cols ))
ffmpeg -loglevel error -y -pattern_type glob -i "$tmp/*.png" -vf "tile=${cols}x${rows}:padding=4" -frames:v 1 "$out"; rm -rf "$tmp"
