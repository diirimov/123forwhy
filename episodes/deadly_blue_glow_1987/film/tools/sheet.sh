#!/bin/bash
# tools/sheet.sh OUT.jpg WIDTH t1 t2 ...: stills of the film at these times side by side (up to 4 browsers at once)
O=$1; WD=$2; shift 2; D=$(mktemp -d); H=$(cd "$(dirname "$0")/.." && pwd); cd $H; n=$#; i=0
for t in "$@"; do ( timeout 80 node tools/still.js ${PAGE:-film.html} $D/$(printf %02d $i).jpg $t 2>&1 | grep -vE "Failed to load|^$|Node.js|triggerUncaught|process/promises|\^" | head -${LN:-5} ) & i=$((i+1)); while [ $(jobs -rp | wc -l) -ge ${J:-4} ]; do wait -n; done; done; wait
F=$(ls $D/*.jpg); m=$(echo $F | wc -w); [ $m -gt 0 ] && ffmpeg -v error -y $(for f in $F; do echo -i $f; done) -filter_complex "$([ $m -gt 1 ] && echo hstack=$m, )scale=$WD:-1" $O; echo "$m of $n"; rm -r $D
