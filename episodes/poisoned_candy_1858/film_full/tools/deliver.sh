#!/bin/bash
# deliver.sh [WORKDIR] [ONLY_SEGMENTS]   render the 3600 frames in 24 segments of 150 (segment = floor(t * 60 / 150)), 4 at a time, and mux the master untouched (only AAC encoding).
set -e
HERE=$(cd "$(dirname "$0")" && pwd); FILM=$(dirname "$HERE"); EP=$(dirname "$FILM")
OUT=${1:-/tmp/pc_render_full}; N=3600
WAV=$EP/music/full/POISONED_CANDY_V3A_FULL_MASTER.wav
FINAL=${FINAL:-$EP/POISONED_CANDY_FULL_V1_1080P60.mp4}
export NODE_PATH=${NODE_PATH:-$(npm root -g)}
bash "$HERE/render_segments.sh" "$FILM/film.html" $N "$OUT" 24 "$2"
ffmpeg -v error -y -f concat -safe 0 -i "$OUT/list.txt" -i "$WAV" -map 0:v -map 1:a -c:v libx264 -preset slower -crf 17 -maxrate ${MAXRATE:-12M} -bufsize 24M \
  -pix_fmt yuv420p -profile:v high -level 4.2 -r 60 -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv \
  -c:a aac -b:a 320k -ar 48000 -movflags +faststart "$FINAL"
ffprobe -v error -count_packets -select_streams v -show_entries stream=codec_name,profile,width,height,r_frame_rate,nb_read_packets -of csv=p=0 "$FINAL"
ffprobe -v error -show_entries format=duration,size -of csv=p=0 "$FINAL"
ffmpeg -v info -i "$FINAL" -vn -af ebur128=peak=true -f null - 2>&1 | grep -E "I:|Peak:" | tail -2
echo "$FINAL"
