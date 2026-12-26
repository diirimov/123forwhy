#!/bin/bash
# deliver.sh RENDER_DIR [OUT.mp4] [MIX.wav] : joins the segments, lays the approved WAV under them (only encoded to AAC, nothing mixed), prints what came out
set -euo pipefail; H=$(cd "$(dirname "$0")/.." && pwd); O=$(realpath "$1"); F="${2:-$H/../WORKING_AFTER_DEATH_15S_DEMO.mp4}"
ffmpeg -loglevel error -y -f concat -safe 0 -i "$O/list.txt" -i "${3:-$H/../WORKING_AFTER_DEATH_15S_AUDIO_DEMO.wav}" -map 0:v -map 1:a -c:v libx264 -preset slow -crf ${CRF:-16} -maxrate ${MAXR:-20M} -bufsize 40M -pix_fmt yuv420p -profile:v high -level 4.2 -r 60 -x264-params "keyint=120:ref=4" -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -c:a aac -aac_tns 0 -b:a 320k -ar 48000 -movflags +faststart "$F"
ffprobe -v error -show_entries stream=codec_name,profile,width,height,r_frame_rate,nb_frames,duration,sample_rate,channels -show_entries format=duration,size,bit_rate -of default=nw=1 "$F"
