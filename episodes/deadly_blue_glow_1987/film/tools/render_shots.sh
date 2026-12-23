#!/bin/bash
# render_shots.sh PAGE OUTDIR "sh.. sh.." [WORKERS=4]   one master segment per shot (names as in the shot table; "all" for every shot from 15 s on)
# Fixes then need only the shots they touch. Writes OUTDIR/<name>.mp4; tools/list_shots.sh puts the film together.
HERE=$(cd "$(dirname "$0")" && pwd); PAGE=$(realpath "$1"); OUT=$(realpath -m "$2"); mkdir -p "$OUT"
[ -f "$OUT/table.txt" ] || node "$HERE/shot_table.js" "$PAGE" > "$OUT/table.txt"
while read -r n a b; do if [ "$3" = all ] || echo " $3 " | grep -q " $n "; then echo "node $HERE/render.js $a $b $OUT/$n.mp4 $PAGE"; fi; done < "$OUT/table.txt" | xargs -P "${4:-4}" -I{} sh -c "{}"
