#!/bin/bash
# see.sh PARTS OUT.jpg "t1,t2,..." [cell width 360] [columns]   one labelled sheet of the film; PARTS = part(s) of the film (see scripts.js), comma separated, or ALL
# FULL=1 : no sheet, every time as its own full-size picture OUT_t.png.   CROP="x,y,w,h" with FULL=1: only that part of the picture, at full resolution.   JS='...' : JavaScript run before drawing
# At most 4 browsers at a time on this machine: the script waits for a free place, then runs
H=$(cd "$(dirname "$0")/.." && pwd); export NODE_PATH=${NODE_PATH:-$(npm root -g)}; I=$1; [ "$I" = ALL ] && I=; O=$2; mkdir -p "$(dirname "$O")" /tmp/aa_slots
while :; do for s in 1 2 3 4; do exec 9>/tmp/aa_slots/$s; if flock -n 9; then timeout ${LIMIT:-170} node $H/tools/see.js "$H/lab/see.html#$I" "$O" "$3" "${4:-360}" "${5:-0}"; exit $?; fi; exec 9>&-; done; sleep 1; done
