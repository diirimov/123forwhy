#!/bin/bash
# deliver.sh LIST.txt [OUT.mp4] : joins the rendered pieces (900 frames) and lays the approved music (V2, untouched) under them
set -euo pipefail; H=$(cd "$(dirname "$0")/.." && pwd); L=$(realpath "$1"); F="${2:-$H/../AACHEN_OPENING_PREVIEW_15S_1080P60.mp4}"; M="$H/../music/previews/AACHEN_V2_DANCE_OF_POSSESSION.wav"
echo "e295466ce49b5a58ce7d2fe3e0a590fc  $M" | md5sum -c --quiet || { echo "this is not the approved music"; exit 1; }
ffmpeg -loglevel error -y -f concat -safe 0 -i "$L" -i "$M" -map 0:v -map 1:a -c:v libx264 -preset slow -crf ${CRF:-15} -maxrate ${MAXR:-40M} -bufsize 80M -pix_fmt yuv420p -profile:v high -level 4.2 -r 60 -x264-params "keyint=60:ref=4" -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -c:a aac -b:a 320k -ar 48000 -t 15 -movflags +faststart "$F"
ffprobe -v error -count_packets -show_entries stream=codec_name,profile,width,height,r_frame_rate,avg_frame_rate,nb_read_packets,duration,sample_rate,channels -show_entries format=duration,size,bit_rate -of default=nw=1 "$F"
