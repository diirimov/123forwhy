#!/bin/bash
# pieces.sh WORKDIR "0 1 2 ..." [workers=1] : renders pieces of 60 frames (piece i = second i) from a frozen copy of this folder; piece files WORKDIR/p_<i>.mp4. Then: tools/list.sh WORKDIR > list.txt, tools/deliver.sh list.txt
set -euo pipefail; H=$(cd "$(dirname "$0")/.." && pwd); W=$(realpath -m "$1"); export NODE_PATH=${NODE_PATH:-$(npm root -g)}; mkdir -p "$W"; Z=$(mktemp -d "$W/frozen.XXXX"); cp -r "$H" "$Z/film"
for i in $2; do echo "node $Z/film/tools/render.js $((i*60)) $((i*60+60)) $W/p_$i.mp4 $Z/film/film.html"; done | xargs -P ${3:-1} -I{} sh -c "{}" || true
for i in $2; do n=$(ffprobe -v error -count_packets -select_streams v -show_entries stream=nb_read_packets -of csv=p=0 "$W/p_$i.mp4" 2>/dev/null || echo 0); [ "$n" = 60 ] || echo "INCOMPLETE $i ($n)"; done; rm -rf "$Z"; echo "PIECES DONE: $2"
