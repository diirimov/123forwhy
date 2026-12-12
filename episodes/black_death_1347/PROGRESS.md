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
**V2 REWORK (user brief 2026-12-12, see FEEDBACK_LOG.md).** V1 film + final MP4 stay untouched (film/, THE_BLACK_DEATH_FINAL_1080P60.mp4).
Work in `film_v2/` (copy of film/ + new files):
- `film_v2/assets/narration.wav` new line "In 1347, a ship brought death to Europe." (Kokoro bm_george 1.2, start 0.06 s;
  "death" 2.25 s = beat 2.239); `narration_mixready.wav` (compressed, -15 LUFS); `film_v2/FILM_MIX_V2.wav`: duck only 5 dB,
  voice ≈ 6.5 LU above the ducked music, music bit-identical from 3.61 s, TP -1.15 dBTP.
- `film_v2/review/`: contact sheets of Kuru V2, Tetanus V4 and BD V1 (diagnosis in film_v2/REVIEW_V2.md).
- `src/bd2_look.js`: light map (bd2Light), DOF (bd2Dof), haze/fog/specks, night town/sea, deck, wood texture, lantern.
- `src/bd2_open.js`: O1 ECU sailor -> deck reveal (0–3.58), O2 title cog in fog (3.58–5.37), O3 quay rack focus (5.37–7.16).
- `src/bd2_final.js` removes V1 shots replaced by V2 (BD2_COVER). film.html loads bd2_* after bd_shots_d.
- bd_garb.js (V2 copy): medieval busts — men keyhole tunic + hood roll; women chemise square neckline (no crew neck).
NEXT: Central Asia (7.16–10.75: caravan at dawn + Issyk-Kul gravestones), render 10 s opening preview, then the five
representative frames (market, infected father, family interior, medical, devastated city), compare, then the rest.

## Render status
V1 final delivered. V2: nothing rendered yet.

## Log
- 2026-12-11: checkpoint files; music final + locked + beat map (commit f2e7968); narration + film mix; Tetanus V4
  engine copied into film/src; storyboard with 48 shots.
- 2026-12-12: driver + page + opening S01–S03 committed (be339cc); worker restart, resumed from checkpoint.
- 2026-12-12: shots S04–S48, sets2, med, captions; commit 8f340d1; men bare-headed (user feedback).
- 2026-12-12: full render (22.6 min), mux, QC, preview, README; delivered.
- 2026-12-12: V2 rework started (opening O1–O3, look module, new narration + mix).

- 2026-12-12: V2 opening 0–10.75 s rebuilt (O1–O3, A1 silhouette caravan, A2 graves); 10 s preview rendered + verified (600 fr, 60/1, 1080x1920, −12.3 LUFS, −1.3 dBFS). Next: representative frames.
- 2026-12-12 V2 batch 1 shots (bars 6-16) written and reviewed on stills.

- V2 batch 2 (bars 16-30, bd2_b2.js): sickroom, lymph, bloodstream, hand, fingertips, lungs, night lane cough, shutters, physician, apothecary, verdict, vigil -> freeze 53.284. Reviewed with stills.
- V2 batch 3 (bars 30-42, bd2_b3.js): belfry, procession, church, shroud, the loaf on the shroud, the cart goes, market after, cemetery, rooftops, a third/half, map -> freeze 74.776. Reviewed with stills.
- V2 batch 4 (bars 42-50, bd2_b4.js): Ragusa, officer, 30 days, gate, lab match cut, petri, clinic, lantern out on the final hit -> loop. Reviewed with stills. Next: full render.
- V2 final rendered + QC: THE_BLACK_DEATH_V2_FINAL_1080P60.mp4 (5400 frames, 80.3 MB, -12.9 LUFS, TP -1.3). Waiting for review.
