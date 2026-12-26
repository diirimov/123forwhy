#!/bin/bash
# final.sh WORKDIR [ONLY="3 7"] : renders the film from a frozen copy (edits made meanwhile cannot leak into it) and delivers the MP4.
# WORKDIR is outside the repository. ONLY renders just those segments again (15 segments of one second) and joins everything anew.
set -euo pipefail; H=$(cd "$(dirname "$0")/.." && pwd); W=$(realpath -m "$1"); ONLY=${2:-}; export NODE_PATH=${NODE_PATH:-$(npm root -g)}
mkdir -p "$W"; rm -rf "$W/frozen"; cp -r "$H" "$W/frozen"
bash "$W/frozen/tools/render_segments.sh" "$W/frozen/film.html" 900 "$W/segs" 15 "$ONLY"
[ -z "$ONLY" ] || for i in $(seq 0 14); do echo "file '$W/segs/seg_$i.mp4'"; done > "$W/segs/list.txt"
CRF=${CRF:-14} MAXR=${MAXR:-24M} bash "$H/tools/deliver.sh" "$W/segs" "${OUT:-$H/../WORKING_AFTER_DEATH_15S_DEMO.mp4}" "$H/../WORKING_AFTER_DEATH_15S_AUDIO_DEMO.wav"
