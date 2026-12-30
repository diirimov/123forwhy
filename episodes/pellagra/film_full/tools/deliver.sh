#!/bin/bash
# deliver.sh SEGDIR OUT.mp4 : joins the rendered segments with the full song (the WAV itself, untouched) and encodes the delivery file
set -e; HERE=$(cd "$(dirname "$0")/.." && pwd); SEG=$1; OUT=$2; WAV=$HERE/../music/full/PELLAGRA_MISSISSIPPI_FEVER_FULL.wav
[ "$(md5sum < "$WAV" | cut -d' ' -f1)" = 8248fe8b3f1cbd194ad2a03eb74e7a6a ] || { echo "the song has changed"; exit 1; }
ffmpeg -v error -y -f concat -safe 0 -i "$SEG/list.txt" -i "$WAV" -map 0:v -map 1:a -c:v libx264 -preset slower -crf ${CRF:-16} -maxrate ${RATE:-10M} -bufsize ${BUF:-20M} -pix_fmt yuv420p -profile:v high -level 4.2 -r 60 \
  -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -c:a aac -b:a 320k -ar 48000 -movflags +faststart "$OUT"
ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,nb_frames,sample_rate,duration,bit_rate -of compact "$OUT"; B=$(stat -c %s "$OUT"); [ $B -lt 99000000 ] || echo "TOO BIG FOR GITHUB: lower RATE"; ls -la "$OUT" | awk '{print $5/1e6 " MB"}'
ffmpeg -hide_banner -i "$OUT" -af ebur128=peak=true -f null - 2>&1 | grep -E "I:|Peak:" | tail -2
