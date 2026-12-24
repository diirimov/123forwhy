# The film, as code

2D canvas in headless Chromium; every frame is a pure function of time (`window.renderFrame(t)`). Engine carried over from the episode GACY (`core`, `stage`, `gz_*`, `gs_*`, `jf_*`, `ds_*`); everything named `jr_*`, `br_*`, `pp_*`, `pn_*` is new.

| File | What |
|---|---|
| `src/jr_beats.js`, `BEATMAP.md` | the beat map measured from the approved V1 track (`tools/make_beats.py`) |
| `src/jr_base.js` | shot table, light worlds, grade, walls and floors in perspective |
| `src/jr_cast.js` | the people: faces, hats, shawls, coats |
| `src/jr_mat.js`, `src/jr_street.js` | brick, setts, doors, lamps, fog, rain; the night street |
| `src/jr_open.js` | shots 1-4 and 14 |
| `src/br_*.js` | Buck's Row, shots 5-9 |
| `src/pp_*.js` | printing press, newspaper, clerk, shots 10-12 |
| `src/pn_*.js` | the locked door and the window, shots 13 and 15 |
| `src/jr_text.js` | title and captions |
| `FILM_PLAN.md`, `ENGINE_GUIDE.md`, `PAINTERS.md` | shot plan, engine notes, rules for the painters |

Build:

```
python3 tools/narration_take.py KOKORO_DIR 1.3   # only for a new take of the spoken line
python3 tools/narrator.py                         # cuts and levels it, word times
python3 tools/mix.py                              # audio/film_mix.wav + audio/mix_report.txt
node tools/audit.js                               # shot table and captions
bash tools/render_segments.sh film.html 900 OUT 12
bash tools/deliver.sh OUT
python3 tools/qc_film.py ../JACK_THE_RIPPER_OPENING_PREVIEW_15S_1080P60.mp4
```

Look at single frames: `node tools/still.js film.html out.png 1.5,3.6`; a strip: `node tools/look.js film.html out.jpg "1.5,3.6" 360 6`.
Fonts: Abril Fatface, Playfair Display SC, Old Standard TT, Cinzel, Cormorant Garamond, Inter (all SIL Open Font License).
