# RESUME — THE BLACK DEATH (final production)

**Read this file and PROGRESS.md first, then TASKS.md.** Work continues on branch `claude/wizardly-tesla-govfmk`.
No creative approval is needed: the user approved music concept B (DARK FOLK DANCE) and the full storyboard on
2026-12-11 and asked for production to continue from checkpoints without re-asking. A plain "Continue" means:
resume the first unchecked task in TASKS.md.

## >>> CURRENT: Animation Rework V2 (2026-12-12) — work in `film_v2/` (V1 `film/` and its MP4 stay untouched)
- Brief: FEEDBACK_LOG.md (last entry). Diagnosis and rules: `film_v2/REVIEW_V2.md`. Status: PROGRESS.md "Current stage".
- New narration "In 1347, a ship brought death to Europe." -> `film_v2/assets/narration.wav` (+ `narration_mixready.wav`).
- Film mix (bit-identical to the locked WAV after 3.609 s):
  `cd film_v2 && python3 tools/mix_film.py --music ../music_v3/THE_BLACK_DEATH_V3_FINAL.wav --voice assets/narration_mixready.wav --no-voice-chain --start 0.06 --duck 5 --release 0.45 --out FILM_MIX_V2.wav`
- V2 shots are in `src/bd2_*.js` (loaded after the V1 shot files; `bd2_final.js` drops V1 shots before `BD2_COVER`).
  Done: O1 sick-sailor ECU + deck reveal, O2 ghost-ship title, O3 quay rack focus, A1 caravan silhouette, A2 Issyk-Kul graves (0–10.746 s).
- Opening preview delivered: `THE_BLACK_DEATH_V2_OPENING_PREVIEW_10S.mp4` (render: `bash tools/render_segments.sh film.html 600 /tmp/rv2 4`, mux with `-t 10`).
- NEXT: representative frames (market, infected father, family interior, medical, devastated city) vs Kuru V2/Tetanus,
  then the rest of the film in V2 style. Do NOT render the full 90 s until the direction is approved.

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
python3 tools/mix_film.py --music ../music_v3/THE_BLACK_DEATH_V3_FINAL.wav --voice assets/narration.wav --start 0.22 --duck 8 --out FILM_MIX.wav
node tools/contact.js film.html /tmp/st 0.5 2.0 ...       # stills
bash tools/render_segments.sh film.html 5400 /tmp/render 12            # 90 s x 60 = 5400 frames, 12 segments
# re-render only segments that changed: bash tools/render_segments.sh film.html 5400 /tmp/render 12 "3 7"
```

### Full-film stage checkpoints (V2)
- Preview B approved with refinements (done). Building all shots per film_v2/STORYBOARD_V2.md in batch files
  `film_v2/src/bd2_b1.js` (bars 6-16), `bd2_b2.js` (16-30), `bd2_b3.js` (30-42), `bd2_b4.js` (42-50), each loaded in
  film.html before bd2_final.js and setting BD2_COVER. Then full render (5400 frames) -> THE_BLACK_DEATH_V2_FINAL_1080P60.mp4.
- [x] batch 1 (C1 Caffa, C2 hold, M1 flea, M2 bacteria, F1 bakery, F2 doorway, F3 market A, F4 tremble, F5 fever, F6 fall)
- [x] batch 2  - [x] batch 3  - [x] batch 4  - [x] full render + QC + delivery

## V3 high-end polish (started 2026-12-12) — work in `film_v3/` (copy of film_v2; V2 untouched)
Brief: FEEDBACK_LOG.md entry "V2 full film reviewed". Audio = `film_v2/FILM_MIX_V2.wav` (locked, reused as is).
Output: `THE_BLACK_DEATH_V3_FINAL_1080P60.mp4`. Checkpoints (commit after each):
- [x] rig upgrade (arms/hands/breath/blinks)  - [x] 0-18 s  - [x] 18-36 s  - [ ] 36-54 s
- [ ] 54-75 s  - [ ] 75-90 s  - [ ] full render + QC + delivery
