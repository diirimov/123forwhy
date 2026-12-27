#!/bin/bash
# deliver.sh RENDER_DIR [OUT.mp4] [MIX.wav] : joins the segments, lays the mix under them, two passes at BR (default 12.2M: 60 s stay under the 100 MB of GitHub), prints what came out
set -euo pipefail; H=$(cd "$(dirname "$0")/.." && pwd); O=$(realpath "$1"); F="${2:-$H/../LAFAYETTE_FULL_V2_1080P60.mp4}"; B=${BR:-12200k}; L=$(mktemp -d)
V="-c:v libx264 -preset ${PRESET:-slow} -b:v $B -maxrate 20M -bufsize 30M -pix_fmt yuv420p -profile:v high -level 4.2 -r 60 -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv"; X="keyint=120:ref=4:aq-mode=3"
ffmpeg -loglevel error -y -f concat -safe 0 -i "$O/list.txt" -an $V -x264-params "$X" -pass 1 -passlogfile "$L/p" -f null -
ffmpeg -loglevel error -y -f concat -safe 0 -i "$O/list.txt" -i "${3:-$H/audio/film_mix.wav}" -map 0:v -map 1:a $V -x264-params "$X" -pass 2 -passlogfile "$L/p" -c:a aac -aac_tns 0 -b:a 320k -ar 48000 -movflags +faststart "$L/out.mp4"; mv "$L/out.mp4" "$F"; rm -rf "$L"
ffprobe -v error -show_entries stream=codec_name,profile,width,height,r_frame_rate,nb_frames,duration,sample_rate,channels -show_entries format=duration,size,bit_rate -of default=nw=1 "$F"
