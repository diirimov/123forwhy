#!/bin/bash
# deliver.sh SEGDIR [OUT] : joins the 24 native 1080p60 segments with the whole approved song and writes the film into the episode folder
set -e; H=$(cd "$(dirname "$0")/../.." && pwd); O=${2:-$H/MALARIA_FULL_V1_1080P60.mp4}
ffmpeg -v error -y -f concat -safe 0 -i "$1/list.txt" -i "$H/music/full/MALARIA_V2_FULL_60S.wav" -map 0:v -map 1:a -c:v libx264 -preset slow -crf 17 -maxrate 12M -bufsize 24M -pix_fmt yuv420p -profile:v high -level 4.2 -r 60 -g 60 -color_primaries bt709 -color_trc bt709 -colorspace bt709 -color_range tv -c:a aac -b:a 320k -ar 48000 -movflags +faststart "$O"
ffprobe -v error -count_packets -show_entries stream=codec_name,profile,width,height,r_frame_rate,nb_read_packets,duration,bit_rate,sample_rate,channels -of compact "$O"; ls -la "$O"
