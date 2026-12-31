#!/bin/bash
# deliver.sh SEGDIR OUT.mp4 : joins the rendered segments with audio/FILM_MIX.wav (approved instrumental + narrator)
set -e; HERE=$(cd "$(dirname "$0")/.." && pwd)
ffmpeg -v error -y -f concat -safe 0 -i "$1/list.txt" -i "$HERE/audio/FILM_MIX.wav" -map 0:v -map 1:a -c:v libx264 -preset slower -crf ${CRF:-16} -maxrate ${RATE:-24M} -bufsize 40M -pix_fmt yuv420p -profile:v high -level 4.2 -r 60 -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -af volume=${GAIN:-0}dB -c:a aac -b:a 320k -ar 48000 -movflags +faststart "$2"
