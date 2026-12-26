# Film sources of the full episode
Strictly 2D: every frame is drawn on an HTML5 canvas and is a pure function of the time. Every bar, picture and caption: `FILM_PLAN_FULL.md`. This folder is a copy of `../film/` (the approved opening, untouched) that goes on to 67.067 s.

| File | What is in it |
|---|---|
| `scripts.js` | which file is needed for which seconds |
| `src/wd_beats.js` | the song's events, written by `tools/make_beats_full.py` |
| `src/wd_shab.js` | the living shabti (body that bends, arms, face), overseer, crowds, the stroke of the hoe |
| `src/wd_fs.js` | last shot of the opening, continued 15.0-15.88 |
| `src/wd_pb.js` 15.88-24.71 (and 42.35-44.12) | the list, water, sand, the wall of days, the wink |
| `src/wd_ws.js` 24.71-35.29 | workshop, mould / sun / fire / blue, the spell, procession, box, eyes in the dark |
| `src/wd_aw.js` 35.29-45.88 | match cuts, "Here I am!", work, doubling, the overseer's face |
| `src/wd_ar.js` 45.88-56.47 | 365 + 36 = 401: `arP(i)`, `arB(j)` give every figure its place; two graves; the call; the army |
| `src/wd_en.js` 56.47-67.07 | rest, the overseer gives up, the shabtis have the same idea |
| `src/wd_text.js` | title, gold numbers, captions |
| `cover.html` | the TikTok cover |

Rebuild (Node with Playwright and Chromium, ffmpeg, Python with numpy, scipy, soundfile): `export NODE_PATH=$(npm root -g)`, then
1. `python3 tools/make_beats_full.py`, `node tools/audit.js` (shots without gaps, reading speed)
2. `bash tools/render_full.sh /tmp/wad` (frames 900-4023, about half an hour on 4 cores; `bash tools/render_full.sh /tmp/wad "3 7"` only the pieces that start at 15 + 3 and 15 + 7 s)
3. `python3 tools/assemble.py /tmp/wad` (copies the approved opening, joins, lays the song under it, checks); it also writes `../WORKING_AFTER_DEATH_FROM_15S.mp4`, the new picture alone, which is not in git because the finished film holds it
4. `python3 tools/check_cuts.py ../WORKING_AFTER_DEATH_FINAL.mp4` (it marks 24.706 s: that cut is the dive from the eye into the glaze and is meant to be invisible); cover: `python3 tools/cover.py /tmp`

Look at single moments: `node tools/look.js "film.html#30,32" sheet.jpg "30.1,30.9" 420` (the numbers after # load only what those seconds need).
Fonts: Inter, Cinzel, Cormorant Garamond, Noto Sans Egyptian Hieroglyphs (all SIL OFL).
