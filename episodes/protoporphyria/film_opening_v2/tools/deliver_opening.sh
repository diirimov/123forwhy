#!/bin/bash
# deliver_opening.sh LIST.txt [OUT.mp4] : joins the pieces (900 frames) and lays the mix under them. Under 100 MB
set -euo pipefail; H=$(cd "$(dirname "$0")/.." && pwd); L=$(realpath "$1"); F="${2:-$H/../PROTOPORPHYRIA_OPENING_PREVIEW_V2_15S_1080P60.mp4}"
ffmpeg -loglevel error -y -f concat -safe 0 -i "$L" -i "$H/audio/OPENING_MIX_15S.wav" -map 0:v -map 1:a -c:v libx264 -preset slow -crf ${CRF:-15} -maxrate ${MAXR:-30M} -bufsize 60M -pix_fmt yuv420p -profile:v high -level 4.2 -r 60 -x264-params "keyint=60:ref=4" -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -c:a aac -b:a 320k -ar 48000 -t 15 -movflags +faststart "$F"
ffprobe -v error -count_packets -show_entries stream=codec_name,profile,width,height,r_frame_rate,avg_frame_rate,nb_read_packets,duration,sample_rate,channels -show_entries format=duration,size,bit_rate -of default=nw=1 "$F"
