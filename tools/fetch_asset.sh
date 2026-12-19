#!/usr/bin/env bash
# tools/fetch_asset.sh — restore indexed (not-vendored) episode files bit-exactly from git history.
#
# The production branch vendors every episode's source, approved masters, narration, user-supplied recordings
# and small assets (archive/episodes/). Final MP4s, stems, alternate mixes and FLACs stay in the episode
# branches; archive/ASSET_INDEX.tsv lists each one (branch, commit, path, blob sha, bytes).
#
#   bash tools/fetch_asset.sh --list [REGEX]            # list indexed files (slug, MB, path)
#   bash tools/fetch_asset.sh REGEX [OUTDIR]            # restore every indexed file whose "slug/path" matches
#   bash tools/fetch_asset.sh finals [OUTDIR]           # restore the delivered final film of every episode
#
# Output goes to OUTDIR (default: restored/, which is git-ignored) as OUTDIR/<slug>/<path>.
# Blobs are looked up by sha, so this works even if a branch is later renamed, as long as the objects exist
# in the GitHub repository (fetched with `git fetch origin '+refs/heads/claude/*:refs/remotes/origin/claude/*'`).
set -euo pipefail
ROOT="$(git rev-parse --show-toplevel)"; IDX="$ROOT/archive/ASSET_INDEX.tsv"
[ -f "$IDX" ] || { echo "missing $IDX"; exit 1; }
FINALS='dancing_plague_1518/NONE|possessed_nuns_1632/animation_v2/POSSESSED_NUNS_V2_FINAL_1080P60.mp4|vampire_epidemic_1732/vampire_epidemic/film/THE_VAMPIRE_EPIDEMIC_V1TRACK_1080P60.mp4|dead_queens_dance_1863/dead_queens/THE_DEAD_QUEENS_DANCE_V2_FINAL_1080P60.mp4|kuru_laughing_death/kuru/KURU_THE_LAUGHING_DEATH_V3_FINAL_1080P60.mp4|yellow_fever_1793/yellow_fever/YELLOW_FEVER_FINAL_1080P60.mp4|english_sweat_1528/english_sweat/film/THE_ENGLISH_SWEAT_V3_FINAL_1080P60.mp4|forgotten_religions/forgotten_religions_v2/FORGOTTEN_RELIGIONS_V3_FINAL_1080P60.mp4|pied_piper_1284/pied_piper_v2_film/PIED_PIPER_V2_FINAL_1080P60.mp4|danse_macabre/danse-macabre-v2/DANSE_MACABRE_V2_FINAL_1080P60.mp4|brazen_bull/brazen_bull/animation/BRAZEN_BULL_ANIMATION_V4_1080P60.mp4|weirdest_jobs/weirdest_jobs_v2/WEIRDEST_JOBS_V2_FINAL_1080P60.mp4|scariest_diseases/video/3_Scariest_Diseases_Middle_Ages_1080x1920_60fps.mp4|dark_christmas_legends/christmas_legends_animation/CHRISTMAS_LEGENDS_FINAL_90S.mp4|stockholm_syndrome_1973/episodes/stockholm_syndrome_1973/STOCKHOLM_SYNDROME_V2_FINAL_1080P60.mp4'
if [ "${1:-}" = "--list" ]; then
  awk -F'\t' -v re="${2:-.}" 'NR>1 && ($1"/"$4) ~ re {printf "%-24s %8.1f MB  %s\n", $1, $6/1e6, $4}' "$IDX"; exit 0; fi
PAT="${1:?usage: fetch_asset.sh REGEX|finals|--list [OUTDIR]}"; [ "$PAT" = finals ] && PAT="^($FINALS)\$"
OUT="${2:-$ROOT/restored}"; mkdir -p "$OUT"; n=0; miss=0
while IFS=$'\t' read -r slug branch commit path blob bytes ext; do
  [ "$slug" = slug ] && continue
  echo "$slug/$path" | grep -Eq -- "$PAT" || continue
  dest="$OUT/$slug/$path"; mkdir -p "$(dirname "$dest")"
  if [ -f "$dest" ] && [ "$(stat -c %s "$dest")" = "$bytes" ]; then echo "  have $slug/$path"; n=$((n+1)); continue; fi
  if ! git -C "$ROOT" cat-file -e "$blob" 2>/dev/null; then
    git -C "$ROOT" fetch -q origin "+refs/heads/$branch:refs/remotes/origin/$branch" || true; fi
  if git -C "$ROOT" cat-file blob "$blob" > "$dest.part" 2>/dev/null && [ "$(stat -c %s "$dest.part")" = "$bytes" ]; then
    mv "$dest.part" "$dest"; echo "  ok   $slug/$path ($((bytes/1000000)) MB)"; n=$((n+1))
  else rm -f "$dest.part"; echo "  MISSING blob $blob for $slug/$path (branch $branch)"; miss=$((miss+1)); fi
done < "$IDX"
echo "restored $n file(s) into $OUT; missing $miss"; [ $miss = 0 ]
