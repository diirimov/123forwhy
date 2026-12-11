# RESUME — THE BLACK DEATH (final production)

**Read this file and PROGRESS.md first, then TASKS.md.** Work continues on branch `claude/wizardly-tesla-govfmk`.
No creative approval is needed: the user approved music concept B (DARK FOLK DANCE) and the full storyboard on
2026-12-11 and asked for production to continue from checkpoints without re-asking. A plain "Continue" means:
resume the first unchecked task in TASKS.md.

## Start a fresh container
```bash
cd /home/user/123forwhy            # or wherever the repo is cloned
git fetch origin claude/wizardly-tesla-govfmk && git checkout claude/wizardly-tesla-govfmk && git pull
bash setup/setup_env.sh && source setup/env.sh      # pip stack, Kokoro, VCSL (sparse), fonts
# extra VCSL folders used by the V3 music (setup's sparse list may lack them):
#   Chordophones/Zithers/Folk Harp, Psaltery*, Strumstick; Aerophones recorders; Idiophones Claves, Shaker Large,
#   Finger Cymbals -> `cd $VCSL_DIR && git sparse-checkout add <folder>` if a render complains about missing samples
```

## Rules that stay in force
- Never overwrite earlier versions (music/, music_v2/, the V3 previews). The final soundtrack, once exported and
  marked LOCKED in PROGRESS.md, is never re-rendered or changed (only the narration duck in the film mix).
- No synthesised voices; narration = Kokoro `bm_george` (the channel narrator), only the opening line.
- Commit source early; MP4 < 100 MB; never commit render segments, CRF-15 masters, caches.
- Commit messages end with the Co-Authored-By / Claude-Session lines used in earlier commits of this branch.

## Exact commands (fill in as stages complete — see PROGRESS.md for which are done)
```bash
# 1 music (DONE once PROGRESS says LOCKED; do not re-run after lock)
cd episodes/black_death_1347/music_v3/source && python3 full_B.py      # -> ../THE_BLACK_DEATH_V3_FINAL.wav + stems + score
python3 beatmap_full.py                                                 # -> ../THE_BLACK_DEATH_V3_BEATMAP.json, film/src/beat_map.js
# 2 film
cd episodes/black_death_1347/film
python3 tools/mix_film.py --music ../music_v3/THE_BLACK_DEATH_V3_FINAL.wav --voice assets/narration.wav --start 0.10 --duck 7 --out FILM_MIX.wav
node tools/contact.js film.html /tmp/st 0.5 2.0 ...       # stills
bash tools/render_segments.sh film.html 5400 /tmp/render 12            # 90 s x 60 = 5400 frames, 12 segments
# re-render only segments that changed: bash tools/render_segments.sh film.html 5400 /tmp/render 12 "3 7"
```
