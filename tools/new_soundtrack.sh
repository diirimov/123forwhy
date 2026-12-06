#!/usr/bin/env bash
# tools/new_soundtrack.sh SLUG [ENGINE]
# Copies a frozen music engine into episodes/<SLUG>/music/source/ (each soundtrack keeps its own engine copy,
# exactly as every delivered episode did). ENGINE:
#   dp            Dancing Plague engine (engine.py; pipe+fiddle hook, hurdy-gurdy, drone, club kick, riq). Default.
#                 Also what Dead Queen V2 used unchanged. song.py is the DP composition: rewrite it.
#   vcsl          English Sweat shared VCSL engine (instruments, sweat_inst, dsp, samples): recorders, harpsichord,
#                 bells, percussion. Needs VCSL_DIR (setup/setup_env.sh).
#   yellow_fever  vcsl + yf_inst.py (de-gritted violin, marimba, harp, ocarina, slide bass, soft insect motif),
#                 clicks.py, chordcheck.py, spec.py, the newest qa.py.
#   vampire       vcsl + vamp_inst.py + render.py with degrit() and the VAMP_* switches (+ diagnostics/).
# Whatever the engine: render a 15 s hook preview first and get approval (CLAUDE.md §0.5), and run the grit check.
set -euo pipefail
ROOT="$(git rev-parse --show-toplevel)"; SLUG="${1:?usage: new_soundtrack.sh SLUG [dp|vcsl|yellow_fever|vampire]}"; ENG="${2:-dp}"
D="$ROOT/episodes/$SLUG/music/source"; [ -d "$ROOT/episodes/$SLUG" ] || { echo "run tools/new_episode.sh first"; exit 1; }
case "$ENG" in dp) S=dp_engine;; vcsl) S=vcsl_engine;; yellow_fever) S=yellow_fever_ext;; vampire) S=vampire_degrit;; *) echo "unknown engine $ENG"; exit 1;; esac
[ -n "$(ls -A "$D" 2>/dev/null | grep -v .gitkeep)" ] && { echo "refusing: $D is not empty (never overwrite a soundtrack; use music_v2/)"; exit 1; }
mkdir -p "$D"; cp -r "$ROOT/engine/audio/$S/." "$D/"
# the VCSL-based engines use one QA, and the strongest clean-up checks live in yellow_fever_ext + vampire_degrit
for f in clicks.py chordcheck.py spec.py; do [ -f "$D/$f" ] || cp "$ROOT/engine/audio/yellow_fever_ext/$f" "$D/"; done
cp "$ROOT/engine/audio/grit_check.py" "$D/"
echo "engine '$ENG' copied to $D ($(ls "$D" | wc -l) files). song.py there is the ORIGINAL episode's composition: rewrite it."
