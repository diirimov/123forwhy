#!/bin/bash
# deliver_v2.sh SEGS_DIR [OUT.mp4] : joins seg_0..seg_59 (CRF 14 masters rendered from the scripts), two passes so that the detailed anatomical shots get more bits than the calm ones,
# and takes the finished sound track of V1 over as it is (stream copy, bit for bit).
set -euo pipefail; H=$(cd "$(dirname "$0")/.." && pwd); S=$(realpath "$1"); F="${2:-$H/../JIAO_QI_FULL_V2_1080P60.mp4}"; P=$(mktemp -d); BR=${BR:-13300k}
for i in $(seq 0 59); do [ -f "$S/seg_$i.mp4" ] || { echo "seg $i missing"; exit 1; }; echo "file '$S/seg_$i.mp4'"; done > "$P/list.txt"
V=(-map 0:v -c:v libx264 -preset slower -b:v "$BR" -maxrate 26M -bufsize 30M -pix_fmt yuv420p -profile:v high -level 4.2 -r 60 -x264-params "keyint=120:ref=4" -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -passlogfile "$P/x")
ffmpeg -loglevel error -y -f concat -safe 0 -i "$P/list.txt" "${V[@]}" -pass 1 -an -f mp4 /dev/null
ffmpeg -loglevel error -y -f concat -safe 0 -i "$P/list.txt" -i "$H/../JIAO_QI_FULL_V1_1080P60.mp4" "${V[@]}" -pass 2 -map 1:a -c:a copy -movflags +faststart "$P/out.mp4"
mv "$P/out.mp4" "$F"; rm -r "$P"; ffprobe -v error -show_entries stream=codec_name,profile,width,height,r_frame_rate,nb_frames,duration,bit_rate,sample_rate,channels -show_entries format=duration,size,bit_rate -of default=nw=1 "$F"
