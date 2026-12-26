#!/bin/bash
# render_full.sh WORKDIR [ONLY="3 7"] : frames 900-4023 (everything after the locked opening) from a frozen copy, in pieces of 60 frames, 4 at a time. Piece i starts at frame 900 + 60 i (time 15 + i).
# ONLY renders just those pieces again. WORKDIR is outside the repository. Then: tools/assemble.py WORKDIR
set -euo pipefail; H=$(cd "$(dirname "$0")/.." && pwd); W=$(realpath -m "$1"); ONLY=${2:-}; export NODE_PATH=${NODE_PATH:-$(npm root -g)}; A=900; Z=4024; P=60; N=$(( (Z - A + P - 1) / P ))
mkdir -p "$W/segs"; rm -rf "$W/frozen"; mkdir "$W/frozen"; cp -r "$H" "$W/frozen/film_full"
L=${ONLY:-$(seq 0 $((N-1)))}; for i in $L; do a=$((A + i*P)); b=$((a + P)); [ $b -gt $Z ] && b=$Z; echo "node $W/frozen/film_full/tools/render.js $a $b $W/segs/seg_$i.mp4 $W/frozen/film_full/film.html"; done | xargs -P ${WORKERS:-4} -I{} sh -c "{}"
bad=""; for i in $(seq 0 $((N-1))); do a=$((A + i*P)); b=$((a + P)); [ $b -gt $Z ] && b=$Z; n=$(ffprobe -v error -count_packets -select_streams v -show_entries stream=nb_read_packets -of csv=p=0 "$W/segs/seg_$i.mp4" 2>/dev/null || echo 0); [ "${n:-0}" = "$((b-a))" ] || bad="$bad $i(${n:-0}/$((b-a)))"; done
[ -z "$bad" ] || { echo "INCOMPLETE PIECES:$bad"; exit 1; }; for i in $(seq 0 $((N-1))); do echo "file '$W/segs/seg_$i.mp4'"; done > "$W/segs/list.txt"; echo "ALL $N PIECES COMPLETE"
