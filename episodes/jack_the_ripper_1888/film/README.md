# The film, as code

2D canvas in headless Chromium; every frame is a pure function of time (`window.renderFrame(t)`). Engine carried over from the episode GACY (`core`, `stage`, `gz_*`, `gs_*`, `jf_*`, `ds_*`); everything named `jr_*` and with a two-letter prefix below was made for this film.

| File | What |
|---|---|
| `src/jr_beats.js`, `BEATMAP.md` | the beat map measured from the whole song (`../music/full`) (`tools/make_beats.py`) |
| `src/jr_base.js` | shot table, light worlds, grade, walls and floors in perspective |
| `src/jr_cast.js` | the people: faces, hats, shawls, coats |
| `src/jr_mat.js`, `src/jr_street.js` | brick, setts, doors, lamps, fog, rain; the night street |
| `src/jr_open.js` | shots 1-4 and 14, the figure's walk (`opStride`, `opStalker`, `opShape`) |
| `src/br_*.js` | Buck's Row, shots 5-9 |
| `src/pp_*.js` | printing press, newspaper, clerk, shots 10-12 |
| `src/pn_*.js` | the locked door and the window, shots 13 and 15 |
| `src/fe_*.js` | the city in fear, 15.2-21.5 s |
| `src/wt_*.js` | the pocket watch, the two lamps, the rewind |
| `src/ms_*.js` | Mitre Square and the City constable |
| `src/wi_*.js` | the three friends and what one of them saw |
| `src/iq_*.js` | the inquest |
| `src/fv_*.js` | Miller's Court |
| `src/cr_*.js` | the crowded street, 51.0-56.4 s |
| `src/jr_end.js` | the last question; the final frame runs into the first |
| `src/jr_text.js` | titles and captions |
| `FILM_PLAN.md` (0-15 s), `FULL_PLAN.md` (the whole film), `ENGINE_GUIDE.md`, `PAINTERS.md`, `PAINTERS_2.md` | shot plans, engine notes, rules for the painters |

Build:

```
python3 tools/narration_take.py KOKORO_DIR 1.3   # only for a new take of the spoken line
python3 tools/narrator.py                         # cuts and levels it, word times
python3 tools/mix.py                              # audio/film_mix.wav + audio/mix_report.txt
node tools/audit.js                               # shot table and captions
bash tools/render_segments.sh film.html 3600 OUT 24     # about 25 minutes on 4 cores
bash tools/deliver.sh OUT
python3 tools/qc_film.py ../JACK_THE_RIPPER_FULL_V1_1080P60.mp4
```

Look at single frames: `node tools/still.js film.html out.png 1.5,3.6`; a strip: `node tools/look.js film.html out.jpg "1.5,3.6" 360 6`.
Fonts: Abril Fatface, Playfair Display SC, Old Standard TT, Cinzel, Cormorant Garamond, Inter (all SIL Open Font License).
