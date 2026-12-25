#!/bin/bash
# deliver.sh RENDER_DIR : joins the segments, lays the first 15.000 s of the approved track under them (a plain cut: no fade, no gain, nothing added), prints what came out
set -euo pipefail; H=$(cd "$(dirname "$0")/.." && pwd); O=$(realpath "$1"); F="$H/../MOLASSES_FLOOD_OPENING_PREVIEW_15S_V2_1080P60.mp4"
ffmpeg -loglevel error -y -f concat -safe 0 -i "$O/list.txt" -t 15 -i "$H/../music/TIN_TIDE_FULL_approved.wav" -map 0:v -map 1:a -c:v libx264 -preset slow -crf 17 -maxrate 34M -bufsize 60M -pix_fmt yuv420p -profile:v high -level 4.2 -r 60 -x264-params "keyint=120:ref=4" -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -c:a aac -aac_tns 0 -b:a 320k -ar 48000 -movflags +faststart "$F"
ffprobe -v error -show_entries stream=codec_name,profile,width,height,r_frame_rate,nb_frames,duration,sample_rate,channels -show_entries format=duration,size,bit_rate -of default=nw=1 "$F"
