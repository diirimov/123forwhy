#!/bin/bash
# Puts each preview under the approved V2 picture without touching a frame (video stream copied) -> video/*.mp4
set -e
HERE=$(cd "$(dirname "$0")" && pwd); EP=$(dirname "$(dirname "$HERE")")
PIC=$EP/POISONED_CANDY_OPENING_PREVIEW_V2_15S_1080P60.mp4
mkdir -p "$HERE/video"
ref=$(ffmpeg -v error -i "$PIC" -map 0:v:0 -c copy -f md5 -)
for n in POISONED_CANDY_V3A_BOUNCY_CARNIVAL POISONED_CANDY_V3B_VICTORIAN_CLUB POISONED_CANDY_V3C_INFECTIOUS_GROOVE; do
  out="$HERE/video/${n}_WITH_ANIMATION_1080P60.mp4"
  ffmpeg -v error -y -i "$PIC" -i "$HERE/$n.wav" -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 320k -ar 48000 -movflags +faststart "$out"
  got=$(ffmpeg -v error -i "$out" -map 0:v:0 -c copy -f md5 -)
  [ "$got" = "$ref" ] && same="picture identical" || same="PICTURE DIFFERS"
  echo "$(basename "$out") | $same | $(ffprobe -v error -count_packets -select_streams v -show_entries stream=nb_read_packets -of csv=p=0 "$out") frames | $(ffmpeg -v info -i "$out" -vn -af ebur128=peak=true -f null - 2>&1 | grep -E "I:|Peak:" | tail -2 | tr -s ' ' | tr '\n' ' ')"
done
