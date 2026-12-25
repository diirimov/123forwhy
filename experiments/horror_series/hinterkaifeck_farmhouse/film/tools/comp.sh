#!/bin/bash
# comp.sh OUT.jpg WIDTH a.jpg b.jpg c.jpg : quick look at light plates added together
O=$1; W=$2; shift 2; I=""; F=""; n=0; for f in "$@"; do I="$I -i $f"; F="$F[$n]format=gbrp[p$n];"; n=$((n+1)); done; L="p0"; for ((i=1;i<n;i++)); do F="$F[$L][p$i]blend=all_mode=addition[q$i];"; L="q$i"; done
ffmpeg -v error -y $I -filter_complex "$F[$L]scale=$W:-1:flags=area" -q:v 3 "$O"
