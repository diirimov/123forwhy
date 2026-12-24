#!/bin/bash
# deliver.sh RENDER_DIR OUT.mp4 : joins the segments, lays the mix under them, prints what came out. BITRATE=11600k makes it two-pass at that average (a 60 s film must stay under 100 MB); without it constant quality, as the 15 s opening
set -euo pipefail; H=$(cd "$(dirname "$0")/.." && pwd); O=$(realpath "$1"); F="${2:?give the name of the new file; delivered films are never overwritten}"; [ ! -e "$F" ] || { echo "$F exists"; exit 1; }
V=(-c:v libx264 -preset "${PRESET:-slower}" -maxrate "${MAXRATE:-20M}" -bufsize "${BUFSIZE:-40M}" -pix_fmt yuv420p -profile:v high -level 4.2 -r 60 -x264-params "keyint=120:ref=4" -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv)
A=(-c:a aac -aac_tns 0 -b:a 320k -ar 48000 -movflags +faststart)
if [ -n "${BITRATE:-}" ]; then
  ffmpeg -loglevel error -y -f concat -safe 0 -i "$O/list.txt" -map 0:v "${V[@]}" -b:v "$BITRATE" -pass 1 -passlogfile "$O/x264" -an -f null /dev/null
  ffmpeg -loglevel error -y -f concat -safe 0 -i "$O/list.txt" -i "$H/audio/film_mix.wav" -map 0:v -map 1:a "${V[@]}" -b:v "$BITRATE" -pass 2 -passlogfile "$O/x264" "${A[@]}" "$F"
else ffmpeg -loglevel error -y -f concat -safe 0 -i "$O/list.txt" -i "$H/audio/film_mix.wav" -map 0:v -map 1:a "${V[@]}" -crf 16 "${A[@]}" "$F"; fi
ffprobe -v error -show_entries stream=codec_name,profile,width,height,r_frame_rate,nb_frames,duration,sample_rate,channels -show_entries format=duration,size,bit_rate -of default=nw=1 "$F"
