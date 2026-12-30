#!/bin/bash
# deliver.sh LIST.txt : joins the rendered pieces (360 frames) and lays the six seconds of the approved music under them, then checks the file
set -euo pipefail; H=$(cd "$(dirname "$0")/../.." && pwd); L=$(realpath "$1"); F="$H/../AACHEN_SYNCHRONIZED_DANCE_TEST_V4_6S_1080P60.mp4"
ffmpeg -loglevel error -y -f concat -safe 0 -i "$L" -i "$H/music/AACHEN_V2_DROP_6S.wav" -map 0:v -map 1:a -c:v libx264 -preset slow -crf 14 -maxrate 60M -bufsize 120M -pix_fmt yuv420p -profile:v high -level 4.2 -r 60 -x264-params "keyint=60:ref=4" -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -c:a aac -b:a 320k -ar 48000 -t 6 -movflags +faststart "$F"
ffprobe -v error -count_packets -show_entries stream=codec_name,profile,width,height,r_frame_rate,avg_frame_rate,nb_read_packets,duration,sample_rate,channels -show_entries format=duration,size -of default=nw=1 "$F"; python3 -B "$H/film/tools/qc_film.py" "$F"
