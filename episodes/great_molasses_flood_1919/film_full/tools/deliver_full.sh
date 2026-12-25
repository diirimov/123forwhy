#!/bin/bash
# deliver_full.sh LIST.txt : joins the segments, lays the whole approved track under them (no fade, no gain, nothing added). Two passes, so that the file stays under 100 MB (GitHub) with the bits where the picture moves
set -euo pipefail; H=$(cd "$(dirname "$0")/.." && pwd); L=$(realpath "$1"); F="$H/../THE_GREAT_MOLASSES_FLOOD_1080P60.mp4"; P=$(mktemp -d); BR=${BR:-10900k}
V=(-c:v libx264 -preset slow -b:v $BR -maxrate 22M -bufsize 40M -pix_fmt yuv420p -profile:v high -level 4.2 -r 60 -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv)
ffmpeg -loglevel error -y -f concat -safe 0 -i "$L" -map 0:v "${V[@]}" -x264-params "keyint=120:ref=4" -pass 1 -passlogfile "$P/p" -f null /dev/null
ffmpeg -loglevel error -y -f concat -safe 0 -i "$L" -i "$H/../music/TIN_TIDE_FULL_approved.wav" -map 0:v -map 1:a "${V[@]}" -x264-params "keyint=120:ref=4" -pass 2 -passlogfile "$P/p" -c:a aac -aac_tns 0 -b:a 320k -ar 48000 -movflags +faststart "$F"
ffprobe -v error -show_entries stream=codec_name,profile,width,height,r_frame_rate,nb_frames,duration,sample_rate,channels -show_entries format=duration,size,bit_rate -of default=nw=1 "$F"
