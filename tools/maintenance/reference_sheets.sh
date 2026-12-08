#!/usr/bin/env bash
# Build archive/reference_sheets/<slug>.jpg: a 6x4 grid of 24 evenly spaced frames from each delivered final film,
# so the visual identity can be reviewed without fetching the MP4s. Usage: bash tools/maintenance/reference_sheets.sh [RESTORE_DIR]
set -euo pipefail
ROOT="$(git rev-parse --show-toplevel)"; R="${1:-$ROOT/restored}"; OUT="$ROOT/archive/reference_sheets"; mkdir -p "$OUT"
bash "$ROOT/tools/fetch_asset.sh" finals "$R" >/dev/null || true
find "$R" -name '*.mp4' | while read -r f; do
  slug=$(realpath --relative-to="$R" "$f" | cut -d/ -f1)
  d=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$f")
  fps=$(python3 -c "print(24/$d)")
  ffmpeg -v error -y -i "$f" -vf "fps=$fps,scale=270:480:flags=lanczos,drawtext=text='%{pts\:hms}':x=8:y=8:fontsize=22:fontcolor=white:box=1:boxcolor=black@0.6,tile=6x4:padding=4:color=0x111111" -frames:v 1 -q:v 3 "$OUT/$slug.jpg" </dev/null
  echo "  $slug.jpg  ($(basename "$f"), ${d%.*} s)"
done
