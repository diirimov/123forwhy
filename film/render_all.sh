#!/bin/bash
# Renders all 3600 frames in parallel segments, then concatenates and muxes audio.
set -e
cd "$(dirname "$0")"
N=${WORKERS:-4}; TOTAL=3600; STEP=$(( (TOTAL + N - 1) / N ))
rm -f build/seg_*.mp4 build/segs.txt
for i in $(seq 0 $((N-1))); do
  a=$((i*STEP)); b=$(( (i+1)*STEP )); [ $b -gt $TOTAL ] && b=$TOTAL
  node src/render.js range $a $b build/seg_$i.mp4 2> build/log_$i.txt &
done
wait
for i in $(seq 0 $((N-1))); do echo "file 'seg_$i.mp4'" >> build/segs.txt; done
ffmpeg -y -loglevel error -f concat -safe 0 -i build/segs.txt -c copy build/video_noaudio.mp4
echo done
