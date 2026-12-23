#!/usr/bin/env bash
# review stills: tools/sheet.sh OUTDIR FROM TO STEP  -> OUTDIR/s_<t>.png, four browsers at once
O=$1; mkdir -p "$O"; T=($(python3 -c "import numpy as np;print(*['%.2f'%x for x in np.arange($2,$3,$4)])")); n=${#T[@]}; k=$(( (n+3)/4 )); for i in 0 1 2 3; do L=$(IFS=,; echo "${T[*]:$((i*k)):$k}"); [ -n "$L" ] && node tools/still.js film.html "$O/s.png" "$L" & done; wait
