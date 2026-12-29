# PROTOPORPHYRIA
60 s medical horror film about erythropoietic protoporphyria; medieval Europe. A man of 27 whom the sun hurts, and nobody can see why.

- `music/previews/`: phase 1, three narrated music previews. Version 2, "Cursed Sunlight" (136 BPM), is approved.
- `music/opening_v2/`: the approved instrumental with the new hook, "In medieval Europe, some people feared the sun more than the darkness." 15 s and continuous versions, beat map, sources (`source/build.py`).
- `film_opening/`: the first 15 s of the film, 2D canvas animation, every frame a function of the time.
- `PROTOPORPHYRIA_OPENING_PREVIEW_15S_1080P60.mp4`: the opening preview. It stops in the middle of the medical scene on purpose; the film goes on from there.

Build the preview (from `film_opening/`): `python3 audio/sfx.py`, `tools/render_segments.sh film.html 900 OUT 15`, `tools/deliver_opening.sh OUT/list.txt`, `python3 tools/check_opening.py`. Playwright must be found by node (`NODE_PATH=$(npm root -g)`).
Look at single moments: `node tools/look.js "film.html#4,6" out.jpg "4.5,5.2" 460`.

Shots in `film_opening/src/`: `ey` eye, `vl` village, `rm` room and shutters, `hd` pain (hand, eyes, teeth, recoil), `ru` lane, `co` collapse and the outside view, `mi` hand, skin, vessel. `px_*` is the shared part (cast, movement, light, text). `src/lib/` holds unchanged copies of sets from earlier films.

## Opening V3
- `PROTOPORPHYRIA_OPENING_PREVIEW_V3_15S_1080P60.mp4` and `PROTOPORPHYRIA_OPENING_V3_CONTACT_SHEET.jpg`: animation polish on the unchanged sound. Source `film_opening_v3/`, order `film_opening_v3/BRIEF_V3.md`.
- New in it: proportions of the man (larger head, narrower shoulders, soft cape), the arm in 2.6-4.4 s staged anew, a run whose feet are spots on the ground (`src/wl_run.js`), the collapse 9.7-13.2 s drawn anew (`src/wl_acts.js`), the woman examines his hand.
- `film_opening_v3/tools/foot_slip.js` measures sliding feet, the planted palm and limbs asked beyond their length.

## Opening V2
- `PROTOPORPHYRIA_OPENING_PREVIEW_V2_15S_1080P60.mp4` and `PROTOPORPHYRIA_OPENING_V2_CONTACT_SHEET.jpg`: the rebuilt picture on the unchanged sound (`film_opening_v2/audio/OPENING_MIX_15S.wav`, byte for byte the one of V1).
- `film_opening_v2/`: its own copy of the engine; `film_opening/` (V1) is untouched. Build as above with 30 segments: `tools/render_segments.sh film.html 900 OUT 30`.
- Shots in `film_opening_v2/src/`: `ey` eye, `wv` square, `wr` room and shutters, `wd` hand, eyes, wrist, `ws` run A-E and collapse, `mi` hand, skin, vessel. `wl_*`: the man (skeleton, solved cloth, gaits, acting), `wx_set` town and lane.
