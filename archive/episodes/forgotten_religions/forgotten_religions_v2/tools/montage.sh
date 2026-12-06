#!/bin/bash
# montage.sh DIR OUT.png [COLS=6]   numbered contact sheet of DIR/f_*.png (360x640 tiles)
d=$1; out=$2; cols=${3:-6}
n=$(ls "$d"/f_*.png | wc -l); rows=$(( (n + cols - 1) / cols ))
ffmpeg -loglevel error -y -pattern_type glob -i "$d/f_*.png" -vf "scale=360:640,drawtext=fontfile=/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf:text='%{n}':x=8:y=8:fontsize=24:fontcolor=yellow,tile=${cols}x${rows}:padding=4" -frames:v 1 "$out"
