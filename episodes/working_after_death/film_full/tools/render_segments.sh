#!/bin/bash
# render_segments.sh PAGE N_FRAMES OUTDIR [SEGMENTS=8] [ONLY="0 3 5"]
# Parallel (4 workers) deterministic render into OUTDIR/seg_<i>.mp4, then writes OUTDIR/list.txt for ffmpeg concat.
# ONLY re-renders just those segments (after fixes). Segment of time t = floor(t*60 / ceil(N/SEGMENTS)).
HERE=$(cd "$(dirname "$0")" && pwd); PAGE=$(realpath "$1"); N=$2; OUT=$(realpath -m "$3"); S=${4:-8}; ONLY=${5:-}
mkdir -p "$OUT"; per=$(( (N + S - 1) / S ))
for i in $(seq 0 $((S-1))); do
  if [ -n "$ONLY" ] && ! echo " $ONLY " | grep -q " $i "; then continue; fi
  a=$((i*per)); b=$(( (i+1)*per )); [ $b -gt $N ] && b=$N
  echo "node $HERE/render.js $a $b $OUT/seg_$i.mp4 $PAGE"
done | xargs -P ${WORKERS:-4} -I{} sh -c "{}"
# every segment must be complete: a page that crashed leaves a short file behind and xargs would not say so
bad=""; for i in $(seq 0 $((S-1))); do
  a=$((i*per)); b=$(( (i+1)*per )); [ $b -gt $N ] && b=$N
  if [ -n "$ONLY" ] && ! echo " $ONLY " | grep -q " $i "; then continue; fi
  n=$(ffprobe -v error -count_packets -select_streams v -show_entries stream=nb_read_packets -of csv=p=0 "$OUT/seg_$i.mp4" 2>/dev/null || echo 0); [ "${n:-0}" = "$((b-a))" ] || bad="$bad $i(${n:-0}/$((b-a)))"
done
if [ -n "$bad" ]; then echo "INCOMPLETE SEGMENTS:$bad"; rm -f "$OUT/list.txt"; exit 1; fi
for i in $(seq 0 $((S-1))); do echo "file '$OUT/seg_$i.mp4'"; done > "$OUT/list.txt"
echo "segments per $per frames; concat list: $OUT/list.txt"
# deliver:  ffmpeg -f concat -safe 0 -i OUT/list.txt -i mix.wav -map 0:v -map 1:a -c:v libx264 -preset slower -crf 19 \
#   -maxrate 10M -bufsize 20M -pix_fmt yuv420p -profile:v high -level 4.2 -r 60 -c:a aac -b:a 320k -ar 48000 -movflags +faststart FINAL.mp4
# (no -shortest: it drops the last frame when the mix is a frame longer — Kuru lesson)
