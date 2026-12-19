#!/bin/bash
# render_chunked.sh PAGE N_FRAMES OUTDIR SEGMENTS K [NCH]
# Re-render segment K of a render_segments.sh layout (SEGMENTS segments over N_FRAMES) as NCH chunks, each in a fresh
# browser page, and join them into OUTDIR/seg_K.mp4 (stream copy). Use it when a long segment's page runs out of memory:
# frames are a pure function of t, so the result equals a whole-segment render.
# From Ten Plagues film_v5/tools/render_chunked.sh; OUTDIR is made absolute so the ffmpeg concat list resolves.
set -e
HERE="$(cd "$(dirname "$0")" && pwd)"
PAGE=$1; N=$2; OUT=$(realpath -m "$3"); SEGS=$4; K=$5; NCH=${6:-3}
mkdir -p "$OUT"
PER=$(( (N + SEGS - 1) / SEGS )); S=$((K * PER)); E=$(( (K + 1) * PER )); [ $E -gt $N ] && E=$N
L="$OUT/chunks_$K.txt"; : > "$L"
for ((i = 0; i < NCH; i++)); do
  a=$((S + (E - S) * i / NCH)); b=$((S + (E - S) * (i + 1) / NCH)); f="$OUT/seg_${K}_c$i.mp4"
  node "$HERE/render.js" $a $b "$f" "$PAGE"; echo "file '$f'" >> "$L"
done
ffmpeg -v error -y -f concat -safe 0 -i "$L" -c copy "$OUT/seg_$K.mp4"
echo "seg_$K: $(ffprobe -v error -count_packets -select_streams v -show_entries stream=nb_read_packets -of csv=p=0 "$OUT/seg_$K.mp4") frames"
