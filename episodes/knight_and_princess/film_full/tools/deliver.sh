#!/bin/bash
# deliver.sh PIECES_DIR OUT.mp4 : joins p_0..p_14 in order, encodes once for delivery, lays the untouched excerpt of the supplied recording under it
set -euo pipefail; P=$(realpath "$1"); O=$(realpath -m "$2"); M=$(cd "$(dirname "$0")/../../music" && pwd)/OPENING_EXCERPT_V2_15S.wav; L=$(mktemp); for i in $(seq 0 14); do echo "file '$P/p_$i.mp4'"; done > "$L"
ffmpeg -v error -y -f concat -safe 0 -i "$L" -i "$M" -map 0:v -map 1:a -c:v libx264 -preset ${PRESET:-medium} -crf 15 -maxrate 34M -bufsize 60M -pix_fmt yuv420p -profile:v high -level 4.2 -r 60 -g 120 -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -c:a aac -b:a 320k -movflags +faststart "$O"; rm -f "$L"; ls -la "$O"
