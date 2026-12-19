#!/bin/bash
# tools/grid.sh OUT.jpg COLS a.jpg b.jpg ...  -> grid of 360-wide thumbs
o=$1; c=$2; shift 2; n=$#; r=$(( (n + c - 1) / c )); args=(); f=""; i=0
for x in "$@"; do args+=(-i "$x"); f="$f[$i:v]scale=360:640[v$i];"; i=$((i+1)); done
L=""; for ((k=0;k<n;k++)); do L="$L[v$k]"; done; lay=""; for ((k=0;k<n;k++)); do lay="$lay$(( (k % c) * 360 ))_$(( (k / c) * 640 ))|"; done
ffmpeg -y -loglevel error "${args[@]}" -filter_complex "${f}${L}xstack=inputs=$n:layout=${lay%|}:fill=black" -q:v 3 "$o"
