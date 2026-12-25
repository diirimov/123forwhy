#!/bin/bash
# deliver.sh RENDER_DIR [OUT.mp4] : joins the segments and lays the approved song with the narrator under them, untouched (only encoded to AAC), then checks the result
set -euo pipefail; H=$(cd "$(dirname "$0")/.." && pwd); O=$(realpath "$1"); F="${2:-$H/../THE_FIRST_FAVELA_OPENING_PREVIEW_15S_1080P60.mp4}"; A="$H/../music/demos_abc/THE_FIRST_FAVELA_B_WITH_NARRATOR.wav"
echo "44768ca1612d26e76b9d4a85b118d20b  $A" | md5sum -c - >/dev/null && echo "audio: the approved file, unchanged"
ffmpeg -loglevel error -y -f concat -safe 0 -i "$O/list.txt" -i "$A" -map 0:v -map 1:a -frames:v 900 -c:v libx264 -preset slow -crf 15 -maxrate 34M -bufsize 60M -pix_fmt yuv420p -profile:v high -level 4.2 -r 60 -x264-params "keyint=120:ref=4" -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -c:a aac -aac_tns 0 -b:a 320k -ar 48000 -movflags +faststart "$F"
ffprobe -v error -show_entries stream=codec_name,profile,width,height,r_frame_rate,nb_frames,duration,sample_rate,channels -show_entries format=duration,size,bit_rate -of default=nw=1 "$F"
