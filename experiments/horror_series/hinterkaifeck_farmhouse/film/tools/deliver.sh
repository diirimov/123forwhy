#!/bin/bash
# deliver.sh OUTDIR FINAL.mp4 : exactly 900 frames, H.264 High, AAC 320k, cut from the running mix (no fade)
cd "$(dirname "$0")/.."; ffmpeg -v error -y -f concat -safe 0 -i "$1/list.txt" -i ../audio/HINTERKAIFECK_OPENING_V1_MIX_15S.wav -map 0:v -map 1:a -c:v libx264 -preset slow -crf 16 -maxrate 34M -bufsize 60M -tune grain -pix_fmt yuv420p -profile:v high -level 4.2 -r 60 -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -c:a aac -b:a 320k -ar 48000 -movflags +faststart -t 15 "$2" && ls -la "$2"
