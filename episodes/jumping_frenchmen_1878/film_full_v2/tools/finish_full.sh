#!/bin/bash
# finish_full.sh SEGDIR: joins the rendered seconds, two-pass H.264 (the file has to stay under 100 MB for the repository), adds FULL_MIX.wav
# -> ../JUMPING_FRENCHMEN_FULL_V2_1080P60.mp4
set -e; HERE=$(cd "$(dirname "$0")" && pwd); F=$(cd "$HERE/.." && pwd); SEG=$(realpath "$1"); OUT=$(cd "$F/.." && pwd)/JUMPING_FRENCHMEN_FULL_V2_1080P60.mp4; BR=${2:-12350k}
C="-pix_fmt yuv420p -profile:v high -level 4.2 -r 60 -g 120 -bf 3 -color_primaries bt709 -color_trc bt709 -colorspace bt709 -color_range tv -x264-params aq-mode=3:aq-strength=0.9:psy-rd=0.8,0.05:deblock=-1,-1"
cd "$SEG"; ffmpeg -v error -y -f concat -safe 0 -i list.txt -map 0:v -c:v libx264 -preset medium -b:v $BR -maxrate 26M -bufsize 40M $C -pass 1 -passlogfile "$SEG/p" -an -f null /dev/null
ffmpeg -v error -y -f concat -safe 0 -i list.txt -i "$F/assets/voice/FULL_MIX.wav" -map 0:v -map 1:a -c:v libx264 -preset medium -b:v $BR -maxrate 26M -bufsize 40M $C -pass 2 -passlogfile "$SEG/p" -c:a aac -b:a 320k -ar 48000 -t 60 -movflags +faststart "$OUT"
ls -la "$OUT"
