#!/bin/bash
# deliver.sh SEGDIR OUT.mp4 : joins the rendered segments with the approved V2 song (the WAV itself, untouched) and encodes the delivery file
set -e; HERE=$(cd "$(dirname "$0")/.." && pwd); SEG=$1; OUT=$2; WAV=$HERE/../music/previews/ITALIAN_HALL_V2_LAST_CHRISTMAS_DANCE.wav
[ "$(md5sum < "$WAV" | cut -d' ' -f1)" = e370a398f7bd3cdfe1ace4a6b77dc29a ] || { echo "the approved song has changed"; exit 1; }
ffmpeg -v error -y -f concat -safe 0 -i "$SEG/list.txt" -i "$WAV" -map 0:v -map 1:a -c:v libx264 -preset slower -crf 16 -maxrate 24M -bufsize 48M -pix_fmt yuv420p -profile:v high -level 4.2 -r 60 \
  -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -c:a aac -b:a 320k -ar 48000 -movflags +faststart "$OUT"
ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,nb_frames,sample_rate,duration,bit_rate -of compact "$OUT"; ls -la "$OUT" | awk '{print $5/1e6 " MB"}'
ffmpeg -hide_banner -i "$OUT" -af ebur128=peak=true -f null - 2>&1 | grep -E "I:|Peak:" | tail -2
