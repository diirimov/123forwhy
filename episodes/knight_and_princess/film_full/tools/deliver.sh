#!/bin/bash
# deliver.sh PIECES_DIR MIX.wav OUT.mp4 [SILENT.mp4] : joins p_0..p_59 in order, encodes once in two passes for delivery (under 100 MB), lays the sound under it, and writes the silent master from the same picture
set -euo pipefail; P=$(realpath "$1"); A=$(realpath "$2"); O=$(realpath -m "$3"); L=$(mktemp); D=$(mktemp -d); for i in $(seq 0 59); do echo "file '$P/p_$i.mp4'"; done > "$L"; BR=${BR:-12000k}
V="-c:v libx264 -preset ${PRESET:-medium} -b:v $BR -maxrate 20M -bufsize 30M -pix_fmt yuv420p -profile:v high -level 4.2 -r 60 -g 120 -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv"
ffmpeg -v error -y -f concat -safe 0 -i "$L" -map 0:v $V -pass 1 -passlogfile "$D/x" -an -f null /dev/null
ffmpeg -v error -y -f concat -safe 0 -i "$L" -map 0:v $V -pass 2 -passlogfile "$D/x" -an -movflags +faststart "$D/v.mp4"
ffmpeg -v error -y -i "$D/v.mp4" -i "$A" -map 0:v -map 1:a -c:v copy -c:a aac -b:a 320k -movflags +faststart "$O"; if [ -n "${4:-}" ]; then cp "$D/v.mp4" "$4"; fi; rm -rf "$L" "$D"; ls -la "$O"
