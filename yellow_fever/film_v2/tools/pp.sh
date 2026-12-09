#!/bin/bash
# tools/pp.sh SET VARIANT : bake + paintify all layers of a set into assets/baked/
# layers named far/sky* get a soft treatment; others the standard one
set -e
cd "$(dirname "$0")/.."
node tools/bake.js "$1" "$2"
for f in underpaint/out/$1_$2_*.png; do
  b=$(basename "$f" .png); layer=${b##*_}
  case "$layer" in
    far|sky|bg) args="--radius 6 --strokes 0.025 --ink 0.12 --mottle 0.03 --stroke_len 18";;
    near|fg) args="--radius 4 --strokes 0.07 --ink 0.32";;
    *) args="--radius 5 --strokes 0.06 --ink 0.28";;
  esac
  python3 tools/paintify.py "$f" "assets/baked/$b.png" $args >/dev/null &
done
wait
cp underpaint/out/$1_$2.json assets/baked/
echo "baked $1 $2"
