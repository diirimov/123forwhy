#!/bin/bash
# deliver.sh LIST.txt [OUT.mp4] : joins the pieces (3600 frames) and lays the approved song under them: nothing mixed, nothing faded, only encoded to AAC. The file must stay under 100 MB, so the picture gets 12.3 Mbit/s at most
set -euo pipefail; H=$(cd "$(dirname "$0")/.." && pwd); L=$(realpath "$1"); F="${2:-$H/../GALEN_FULL_V2_1080P60.mp4}"
ffmpeg -loglevel error -y -f concat -safe 0 -i "$L" -i "$H/../GALEN_THE_BLACK_FEVER_FULL_60S.wav" -map 0:v -map 1:a -c:v libx264 -preset slow -crf ${CRF:-17} -maxrate ${MAXR:-12300k} -bufsize 24600k -pix_fmt yuv420p -profile:v high -level 4.2 -r 60 -x264-params "keyint=120:ref=4" -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -c:a aac -aac_tns 0 -b:a 320k -ar 48000 -movflags +faststart "$F"
ffprobe -v error -show_entries stream=codec_name,profile,width,height,r_frame_rate,nb_frames,duration,sample_rate,channels -show_entries format=duration,size,bit_rate -of default=nw=1 "$F"
