#!/bin/bash
# final.sh WORKDIR [ONLY="3 7"] : renders the film from a frozen copy (edits made meanwhile cannot leak into it) and delivers the MP4.
# WORKDIR is outside the repository. ONLY renders just those segments again (60 segments of one second) and joins everything anew.
set -euo pipefail; H=$(cd "$(dirname "$0")/.." && pwd); W=$(realpath -m "$1"); ONLY=${2:-}; export NODE_PATH=${NODE_PATH:-$(npm root -g)}
mkdir -p "$W"; rm -rf "$W/frozen"; cp -r "$H" "$W/frozen"
bash "$W/frozen/tools/render_segments.sh" "$W/frozen/film.html" 3600 "$W/segs" 60 "$ONLY"
[ -z "$ONLY" ] || for i in $(seq 0 59); do echo "file '$W/segs/seg_$i.mp4'"; done > "$W/segs/list.txt"
CRF=${CRF:-16} MAXR=${MAXR:-12300k} bash "$H/tools/deliver.sh" "$W/segs" "${OUT:-$H/../SCROFULA_FULL_V2_1080P60.mp4}" "$H/audio/film_mix.wav"
