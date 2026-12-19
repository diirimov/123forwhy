#!/bin/bash
# tools/pair.sh OUT.jpg a.jpg b.jpg [c.jpg ...]  -> side-by-side at 540 wide each
o=$1; shift; args=(); f=""; i=0; for x in "$@"; do args+=(-i "$x"); f="$f[$i:v]scale=540:-1[v$i];"; i=$((i+1)); done
s=""; for ((k=0;k<i;k++)); do s="$s[v$k]"; done
ffmpeg -y -loglevel error "${args[@]}" -filter_complex "${f}${s}hstack=inputs=$i" -q:v 3 "$o"
