#!/bin/bash
# deliver_full.sh LIST.txt [OUT.mp4] : joins the 3600 frames and lays the 60 s mix under them; two passes, so that the bits go where the picture moves. Under 100 MB
set -euo pipefail; H=$(cd "$(dirname "$0")/.." && pwd); L=$(realpath "$1"); F="${2:-$H/../PROTOPORPHYRIA_FULL_V1_1080P60.mp4}"; T=$(mktemp -d)
V=(-c:v libx264 -preset slow -b:v ${RATE:-12400k} -maxrate 30M -bufsize 45M -pix_fmt yuv420p -profile:v high -level 4.2 -r 60 -x264-params "keyint=60:ref=4" -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -passlogfile $T/p)
ffmpeg -loglevel error -y -f concat -safe 0 -i "$L" -map 0:v "${V[@]}" -pass 1 -an -f null /dev/null
ffmpeg -loglevel error -y -f concat -safe 0 -i "$L" -i "$H/audio/FULL_MIX_60S.wav" -map 0:v -map 1:a "${V[@]}" -pass 2 -c:a aac -b:a 320k -ar 48000 -t 60 -movflags +faststart "$F"; rm -r "$T"
ffprobe -v error -count_packets -show_entries stream=codec_name,profile,width,height,r_frame_rate,avg_frame_rate,nb_read_packets,duration,sample_rate,channels -show_entries format=duration,size,bit_rate -of default=nw=1 "$F"
