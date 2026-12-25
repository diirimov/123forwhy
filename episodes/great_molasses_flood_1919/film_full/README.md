# film_full: THE GREAT MOLASSES FLOOD, the whole film (0:00-1:07)

Made from `film_v2` (the approved preview). Frames 0-899 are the approved preview's own frames; from frame 900 on everything is new.
Every frame is a pure function of `t`; the soundtrack `../music/TIN_TIDE_FULL_approved.wav` is the clock and is laid under the picture unchanged.

- `FILM_PLAN_FULL.md` shot table with times, music cues and captions. `BEATMAP.md` the measured music.
- `scripts.js` which files and painted sets belong to which seconds (`film.html#a,b` loads only what it needs).
- `src/fc_cast.js` the new people (sailors, policeman, firemen, nurse, lawyer, auditor, engineer, a girl of today, children), syrup on people (`fcCoat`), strings (`fcStr`), a hand and its sleeve (`fcArm` in `f32_shots.js`).
- `src/fl_pool.js` the flood lying down (`flPool`) and going over an edge (`flSpill`), both for `flood()` in `mo_flood.js`.
- `src/af_set.js` the street afterwards: high-water mark, brown glass with its mirror, wreckage.
- `src/f16 f18 f21 f23 f26 f32 f37 f40 f43 f47 _shots.js` shots 16-50.
- `lab/thumb.html` the cover, `lab/cast2.html` the new cast.

Rebuild: `node tools/render.js A B OUT.mp4 film.html` per shot (frames), then `tools/deliver_full.sh LIST.txt`.
