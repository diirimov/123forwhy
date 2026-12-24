#!/bin/bash
# deliver.sh RENDER_DIR : joins the segments, lays the mix under them, checks the result
set -euo pipefail; H=$(cd "$(dirname "$0")/.." && pwd); O=$(realpath "$1"); F="$H/../CORONAVIRUS_2_0.mp4"; cp "$H/audio/film_mix.wav" "$H/../CORONAVIRUS_2_0.wav"
ffmpeg -loglevel error -y -f concat -safe 0 -i "$O/list.txt" -i "$H/audio/film_mix.wav" -map 0:v -map 1:a -c:v libx264 -preset slow -crf 18 -maxrate 11M -bufsize 22M -pix_fmt yuv420p -profile:v high -level 4.2 -r 60 -x264-params "keyint=120:ref=4" -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -c:a aac -aac_tns 0 -b:a 320k -ar 48000 -movflags +faststart "$F"
ffprobe -v error -show_entries stream=codec_name,profile,width,height,r_frame_rate,nb_frames,duration,sample_rate,channels -show_entries format=duration,size,bit_rate -of default=nw=1 "$F"
