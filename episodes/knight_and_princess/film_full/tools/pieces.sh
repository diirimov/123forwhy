#!/bin/bash
# pieces.sh WORKDIR "0 1 2 ..." [workers=4] : renders pieces of 60 frames (piece i = second i) from a frozen copy of this folder into WORKDIR/p_<i>.mp4
set -euo pipefail; H=$(cd "$(dirname "$0")/.." && pwd); W=$(realpath -m "$1"); export NODE_PATH=${NODE_PATH:-$(npm root -g)}; mkdir -p "$W"; Z=$(mktemp -d "$W/frozen.XXXX"); cp -r "$H" "$Z/film"
for i in $2; do echo "node $Z/film/tools/render.js $((i*60)) $((i*60+60)) $W/p_$i.mp4 $Z/film/film.html"; done | xargs -P ${3:-4} -I{} sh -c "{}" || true
bad=0; for i in $2; do n=$(ffprobe -v error -count_packets -select_streams v -show_entries stream=nb_read_packets -of csv=p=0 "$W/p_$i.mp4" 2>/dev/null || echo 0); [ "$n" = 60 ] || { echo "INCOMPLETE $i ($n)"; bad=1; }; done; rm -rf "$Z"; echo "PIECES DONE: $2"; exit $bad
