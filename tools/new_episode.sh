#!/usr/bin/env bash
# tools/new_episode.sh SLUG "TITLE" [YEAR]
# Creates episodes/<SLUG>/ from templates/episode/ on the CURRENT branch (make an episode branch first:
#   git checkout -b claude/<slug>-<id> origin/production).
# The film/ folder is a complete, working copy of the newest engine stack (Dead Queen V2: generation-2 engine
# + mg_body/mg_dance dancers + k2 faces) including Dead Queen's cast/sets/shots as a WORKED EXAMPLE, so the page
# renders from minute one. Replace the example files (mg_cast, mg_sets, mg_shots_*, mg_main, beat_map) with the
# episode's own; keep the engine modules byte-identical unless a change is deliberate and documented.
# Nothing existing is ever overwritten: the script refuses if episodes/<SLUG> exists.
set -euo pipefail
ROOT="$(git rev-parse --show-toplevel)"; SLUG="${1:?usage: new_episode.sh SLUG \"TITLE\" [YEAR]}"; TITLE="${2:?title}"; YEAR="${3:-}"
[[ "$SLUG" =~ ^[a-z0-9_]+$ ]] || { echo "SLUG must be lower_snake_case"; exit 1; }
DEST="$ROOT/episodes/$SLUG"; [ -e "$DEST" ] && { echo "refusing: $DEST exists (never overwrite an episode; use ${SLUG}_v2)"; exit 1; }
mkdir -p "$ROOT/episodes"; cp -r "$ROOT/templates/episode" "$DEST"
# engine modules: always from engine/animation/gen2 (the single source of truth)
for f in "$ROOT"/engine/animation/gen2/*.js; do b=$(basename "$f"); [ "$b" = k2_body.js ] && continue; cp "$f" "$DEST/film/src/$b"; done
# toolchain: always from the skill (byte-identical in every delivered film since Possessed Nuns)
for f in render.js render_segments.sh render_chunked.sh qc.sh contact.js montage.sh narration.py beatmap.py; do cp "$ROOT/.claude/skills/historical-music-short/scripts/$f" "$DEST/film/tools/$f"; done
cp "$ROOT/tools/film/mix_film.py" "$ROOT/tools/film/subtitle_report.js" "$DEST/film/tools/"
# the music engines are copied in per episode by tools/new_soundtrack.sh (each soundtrack freezes its own engine copy)
DATE=$(date -u +%F)
python3 - "$DEST" "$SLUG" "$TITLE" "$YEAR" "$DATE" "$(git -C "$ROOT" rev-parse --short HEAD)" <<'PY'
import json, sys, os
dest, slug, title, year, date, rev = sys.argv[1:]
json.dump(dict(slug=slug, title=title, year=year, created=date, production_rev=rev, status='research',
               soundtrack=dict(approved=False, file=None, bpm=None, preview=None),
               film=dict(final=None, frames=None, duration_s=None),
               engine='gen2 (Dead Queen V2 stack)', narration_voice='bm_george'),
          open(os.path.join(dest, 'episode.json'), 'w'), indent=1)
for name in ('README.md', 'STORYBOARD.md', 'FEEDBACK_LOG.md', 'music/README.md'):
    p = os.path.join(dest, name)
    if os.path.exists(p):
        s = open(p).read().replace('{{TITLE}}', title).replace('{{SLUG}}', slug).replace('{{YEAR}}', year or 'YEAR').replace('{{DATE}}', date)
        open(p, 'w').write(s)
PY
echo "created $DEST"
echo "next: read CLAUDE.md §7 and PRODUCTION_MEMORY.md, then compose the soundtrack:  bash tools/new_soundtrack.sh $SLUG [dp|vcsl|yellow_fever|vampire]"
