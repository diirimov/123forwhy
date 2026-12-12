# PROGRESS — THE BLACK DEATH

## Approved creative decisions (2026-12-11, user)
- Music: **concept B — DARK FOLK DANCE**, extended to 90 s → `music_v3/THE_BLACK_DEATH_V3_FINAL.wav`
  (**LOCKED** 2026-12-11; sha256 in music_v3/README.md; never re-render). Beat map: `music_v3/THE_BLACK_DEATH_V3_BEATMAP.json`,
  film clock `film/src/beat_map.js` (stops 34.925–35.821, 53.284–53.731, 74.776–75.224; final hit 87.761).
- Film: 90 s, 1080×1920, 60 fps (5400 frames), storyboard `STORYBOARD.md` / `film/SHOT_TIMELINE.json` (48 shots, one per bar).
  Narration only the opening line; fictional family; no beaked masks; no dancing in tragic scenes.
- Engine choice: the film is built on the **Tetanus V4 stack** (copied from branch `claude/festive-mendel-i3r3yb`,
  commit 215471d1, `episodes/tetanus_deadly_smile/film_v4/src`): `tt_face` (faces, busts, hands), `tt_expr`,
  `tt_body` (`ttFigure`, `figF`, walk/idle poses), `tt_sets` / `tt_world` (half-timbered street, room, sickroom, bed,
  textures, lanterns, props), `tt_med` (microscopy, chest/lungs), plus core/motion/stage/fx/k2_*. New episode code goes
  in `film/src/bd_*.js`.

## Assets done
- `film/assets/narration.wav` — Kokoro bm_george, speed 1.2, "In 1347, death arrived in Europe on a ship." (3.25 s)
- `film/FILM_MIX.wav` — the locked WAV + narration at 0.22 s ("death" ≈ 1.74 s, on the bar-2 downbeat), music −8 dB
  only under the line; bit-identical to the WAV from 3.87 s; −13.1 LUFS, −1.33 dBTP.

## Current stage
Stage 5 — render + QC. DONE: all sets (bd_sets.js, bd_sets2.js), bd_med.js, shots S01–S48 (bd_shots_a/b/c/d.js),
  18 captions + SUBTITLE_TIMING_REPORT, contact sheets 0–90 s reviewed and fixed (hands, cameras, church clock,
  modern patient's head). User feedback 2026-12-12: no caps/hats on men → all men bare-headed (bd_cast.js).
  NEXT: full render (`bash tools/render_segments.sh film.html 5400 /tmp/render 12`), mux with FILM_MIX.wav (no -shortest),
  QC, 6 s opening preview, QC frames in film/qc/, README, push, send.

## Render status
Full render started 2026-12-12 (segments in /tmp/render, not committed). If the container restarted, re-run it.

## Log
- 2026-12-11: checkpoint files; music final + locked + beat map (commit f2e7968); narration + film mix; Tetanus V4
  engine copied into film/src; storyboard with 48 shots.
- 2026-12-12: driver + page + opening S01–S03 committed (be339cc); worker restart, resumed from checkpoint.
- 2026-12-12: shots S04–S48, sets2, med, captions; commit 8f340d1; men bare-headed (user feedback).
