#!/bin/bash
# final.sh WORKDIR [ONLY="15 16"] : renders the film from a frozen copy (edits made meanwhile cannot leak into it), 60 segments of one second, and delivers the MP4.
# WORKDIR is outside the repository. LOCKED=dir with seg_0..seg_14.mp4 of the approved opening: these are used as they are. ONLY renders just those segments again.
set -euo pipefail; H=$(cd "$(dirname "$0")/.." && pwd); W=$(realpath -m "$1"); ONLY=${2:-$(seq -s' ' 0 59)}; export NODE_PATH=${NODE_PATH:-$(npm root -g)}
mkdir -p "$W/segs"; rm -rf "$W/frozen"; cp -r "$H" "$W/frozen"
if [ -n "${LOCKED:-}" ]; then cp "$LOCKED"/seg_{0,1,2,3,4,5,6,7,8,9,10,11,12,13,14}.mp4 "$W/segs/"; ONLY=$(for i in $ONLY; do [ "$i" -gt 14 ] && echo -n "$i "; done; true); fi
bash "$W/frozen/tools/render_segments.sh" "$W/frozen/film.html" 3600 "$W/segs" 60 "$ONLY"
[ -n "${NOJOIN:-}" ] || CRF=${CRF:-15} MAXR=${MAXR:-12400k} bash "$H/tools/deliver.sh" "$W/segs" "${OUT:-$H/../JIAO_QI_FULL_V1_1080P60.mp4}" "$H/audio/film_mix.wav"
