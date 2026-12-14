#!/bin/bash
# renders 8 segments, 4 in parallel
cd $(dirname $0)
OUT=${1:-/tmp/claude-0/-home-user-123forwhy/9fc258c2-00f0-5395-9305-98f18d51efc0/scratchpad/seg2}
N=3989; S=8; per=$(( (N + S - 1) / S ))
for i in $(seq 0 $((S-1))); do
  a=$((i*per)); b=$(( (i+1)*per )); [ $b -gt $N ] && b=$N
  echo "node render.js $a $b $OUT/seg_$i.mp4"
done | xargs -P 4 -I{} sh -c "{}"
