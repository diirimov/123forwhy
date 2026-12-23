#!/usr/bin/env bash
# renders the three previews (at the same time), makes the MP3s, and checks what listeners will really receive
set -euo pipefail
cd "$(dirname "$0")"; O=..; for v in v1 v2 v3; do python3 render.py $O $v --stems & done; wait
for f in $O/GOIANIA_V?_*.wav; do (b=${f%.wav}; ffmpeg -v error -y -i "$f" -c:a libmp3lame -b:a 320k -ar 48000 "$b.mp3"; t=$(mktemp).m4a; ffmpeg -v error -y -i "$f" -c:a aac -b:a 128k "$t"
  p(){ ffmpeg -hide_banner -i "$1" -af ebur128=peak=true -f null - 2>&1 | awk '/I:/{i=$2} /Peak:/{k=$2} END{print i" LUFS, true peak "k" dBTP"}'; }
  echo "$(basename "$b"): WAV $(p "$f") | MP3 320 $(p "$b.mp3") | AAC 128 $(p "$t") | $(ffprobe -v error -show_entries stream=sample_rate,bits_per_raw_sample,channels,duration -of csv=p=0 "$f")"; rm -f "$t") & done; wait
