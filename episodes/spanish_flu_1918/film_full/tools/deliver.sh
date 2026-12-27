#!/bin/bash
# deliver.sh RENDER_DIR [OUT.mp4] [SOUND.wav] : joins the segments and lays the approved soundtrack under them, untouched. Two passes at the highest rate that stays under 100 MB (GitHub's limit)
set -euo pipefail; H=$(cd "$(dirname "$0")/.." && pwd); O=$(realpath "$1"); F="${2:-$H/../SPANISH_FLU_FULL_V1_1080P60.mp4}"; A="${3:-$H/../music/full/SPANISH_FLU_FULL_SOUNDTRACK.wav}"; L=$O/2pass
V="-c:v libx264 -preset ${PRE:-slow} -b:v ${RATE:-12400k} -maxrate 24M -bufsize 36M -pix_fmt yuv420p -profile:v high -level 4.2 -r 60 -x264-params keyint=120:ref=4 -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv"
ffmpeg -loglevel error -y -f concat -safe 0 -i "$O/list.txt" -an $V -pass 1 -passlogfile "$L" -f mp4 /dev/null
ffmpeg -loglevel error -y -f concat -safe 0 -i "$O/list.txt" -i "$A" -map 0:v -map 1:a $V -pass 2 -passlogfile "$L" -c:a aac -aac_tns 0 -b:a 320k -ar 48000 -movflags +faststart "$F"
ffprobe -v error -show_entries stream=codec_name,profile,width,height,r_frame_rate,nb_frames,duration,sample_rate,channels -show_entries format=duration,size,bit_rate -of default=nw=1 "$F"
