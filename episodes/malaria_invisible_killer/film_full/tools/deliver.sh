#!/bin/bash
# deliver.sh SEGDIR : joins the segments with the first 15 s of the approved song and writes the preview into the episode folder
set -e; H=$(cd "$(dirname "$0")/../.." && pwd); O=$H/MALARIA_OPENING_PREVIEW_V1_15S_1080P60.mp4; A=$(mktemp -d)
ffmpeg -v error -y -i $H/music/full/MALARIA_V2_FULL_60S.wav -t 15 -c:a pcm_s24le $A/a.wav      # cut hard on beat 34: no fade, the music simply goes on in the film
ffmpeg -v error -y -f concat -safe 0 -i $1/list.txt -i $A/a.wav -map 0:v -map 1:a -c:v libx264 -preset slower -crf 15 -maxrate 30M -bufsize 45M -pix_fmt yuv420p -profile:v high -level 4.2 -r 60 -g 60 -color_primaries bt709 -color_trc bt709 -colorspace bt709 -color_range tv -c:a aac -b:a 320k -ar 48000 -movflags +faststart $O
rm -rf $A; ffprobe -v error -count_packets -show_entries stream=codec_name,profile,width,height,r_frame_rate,nb_read_packets,duration,sample_rate -of compact $O; ls -la $O
