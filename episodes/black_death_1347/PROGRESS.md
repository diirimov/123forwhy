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
Stage 3/4 — sets + shots. DONE: cast (bd_garb.js, bd_cast.js), `film/src/bd_sets.js` (sky, sea, stone houses, waterfront,
  cog, rats, gulls, harbour), `film/src/bd_main.js` (driver: freezes from BM.freezes, impact flashes, title 'THE BLACK DEATH /
  1347–1351' at bar 2, all 18 captions + RAGUSA 1377 place card), `film/film.html` (load order), S01–S03 reviewed.
  NEXT: `film/src/bd_sets2.js` (Central Asia, map, Caffa, hold, market, church, bell tower, Ragusa, lab) + `bd_med.js`,
  then shots S04–S48 in bd_shots_b/c/d.js (files exist, empty). Stills: `node tools/contact.js film.html OUTDIR t1 t2 ...`.

## Render status
Nothing rendered yet.

## Log
- 2026-12-11: checkpoint files; music final + locked + beat map (commit f2e7968); narration + film mix; Tetanus V4
  engine copied into film/src; storyboard with 48 shots.
- 2026-12-12: driver + page + opening S01–S03 committed (be339cc); worker restart, resumed from checkpoint.
