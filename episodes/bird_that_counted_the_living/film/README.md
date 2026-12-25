# The film
Engine: the account's canvas engine as of SCURVY V2 (branch `claude/trusting-bell-bxxqnr`), copied here; its guide is `ENGINE_GUIDE.md` there. Every frame is a function of t.

- `scripts.js` load order · `film.html#a,b` paints only the sets a stretch needs (`need(a, b, 'inits')`)
- Changed copies: `jf_base.js` (39 bars in 67 s: `bt(beat)`, `st(bar, step)`), `sc_base.js` (length), `mk_set.js`, `vl_set.js` (hook `o.far`: draws the bird behind the houses)
- New: `bi_bird.js` the bird (`biPut` whole, `biBust` face, `biSide` profile, `biEye`), `bi_cast.js` villagers, `bi_world.js` light, `biFar`, `biPeople`, what the eye mirrors, numerals, `bi_town.js` the village from the air, `bi_a.js` to `bi_d.js` the 42 shots, `bi_text.js` title, numerals, captions
- `lab/` character and bird sheets, `lab/cover.js` the cover

Rebuild (needs `export NODE_PATH=$(npm root -g)`):
1. `python3 ../music/full/song_full.py` the song (only if it is missing), `python3 tools/make_beats.py` its beats for the pictures
2. `python3 tools/mix.py` song + narrator + bird + effects -> `audio/film_mix.wav`; `python3 tools/heard.py` a speech recogniser listens to every line
3. `node tools/look.js film.html sheet.jpg "1,2,3"` stills; `node tools/audit.js` shot table and captions
4. `bash tools/render_segments.sh film.html 4020 OUT 12`; changed stretches again with `node tools/render.js A B PATCH/A_B.mp4 film.html`; `python3 tools/patch.py OUT PATCH ../NAME.mp4 11000k` joins both and lays the sound under it. A stretch rendered alone only has the sets its `need()` names: compare its first and last frame with the full render
5. `python3 tools/qc_film.py FILM`, `python3 tools/flash.py FILM`
6. `node tools/cover.js cover.png`
