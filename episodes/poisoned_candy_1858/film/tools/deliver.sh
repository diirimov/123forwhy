#!/bin/bash
# deliver.sh [WORKDIR] [ONLY_SEGMENTS]   render the 900 frames in parallel and mux the APPROVED audio untouched (only AAC encoding).
set -e
HERE=$(cd "$(dirname "$0")" && pwd); FILM=$(dirname "$HERE"); EP=$(dirname "$FILM")
OUT=${1:-/tmp/pc_render}; N=900
WAV=$EP/music/previews_v2/POISONED_CANDY_V3_SWEET_LITTLE_DEATH_SET2.wav
FINAL=$EP/POISONED_CANDY_OPENING_PREVIEW_15S_1080P60.mp4
export NODE_PATH=${NODE_PATH:-$(npm root -g)}
bash "$HERE/render_segments.sh" "$FILM/film.html" $N "$OUT" 8 "$2"
ffmpeg -v error -y -f concat -safe 0 -i "$OUT/list.txt" -i "$WAV" -map 0:v -map 1:a -c:v libx264 -preset slower -crf 17 -maxrate 16M -bufsize 32M \
  -pix_fmt yuv420p -profile:v high -level 4.2 -r 60 -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv \
  -c:a aac -b:a 320k -ar 48000 -movflags +faststart "$FINAL"
ffprobe -v error -count_frames -select_streams v -show_entries stream=width,height,r_frame_rate,nb_read_frames -of csv=p=0 "$FINAL"
ffprobe -v error -show_entries format=duration,size -of csv=p=0 "$FINAL"
ffmpeg -v info -i "$FINAL" -vn -af ebur128=peak=true -f null - 2>&1 | grep -E "I:|Peak:" | tail -2
ffmpeg -v info -i "$FINAL" -vf blackdetect=d=0.05:pix_th=0.06 -an -f null - 2>&1 | grep -c blackdetect || true
echo "$FINAL"
