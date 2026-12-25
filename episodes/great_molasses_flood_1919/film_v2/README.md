# The film, as code

2D canvas in headless Chromium; every frame is a pure function of time (`window.renderFrame(t)`). Engine from JACK THE RIPPER and LEPROSY V2 (`core`, `stage`, `gz_*`, `gs_*`, `jf_*`, `ds_*`, `jr_*`, `cr_*`); everything else was made for this film.

| File | What |
|---|---|
| `src/mo_beats.js`, `BEATMAP.md` | the beat map, measured from the finished track (`tools/make_beats.py`), with the sliding pitch of the lead 60 times a second |
| `src/mo_base.js` | shot table, light worlds, grade |
| `src/mo_syrup.js` | **molasses**: `syrup(ctx, draw, o)` turns plain white shapes into thick, folded, glossy syrup with an ink line |
| `src/mo_cast.js` | Frank, Nina, Tonio and passers-by; the run (`moRun`) |
| `src/mo_props.js` | the steel of the tank, rivets, railway iron, the sky |
| `src/st_*.js` | Commercial Street: shots 1-3 and 15, the wave from the front (`swWave`) and from the side (`sfNose`) |
| `src/tk_*.js` | the tank and its yard: shots 6, 13, 14 |
| `src/kd_*.js` | the foot of the tank: shots 7, 8, 11 |
| `src/mc_*.js` | the 21 hats, rivets, seams: shots 4, 5, 9, 10, 12 |
| `src/mo_text.js` | title, subtitle of the spoken line, captions |
| `FILM_PLAN.md`, `ENGINE_GUIDE.md`, `PAINTERS.md` | shot plan, engine notes, rules for the painters |

Build: `python3 tools/make_beats.py`, `node tools/audit.js`, `bash tools/render_segments.sh film.html 900 OUT 12`, `bash tools/deliver.sh OUT`, `python3 tools/qc_film.py ../MOLASSES_FLOOD_OPENING_PREVIEW_15S_1080P60.mp4`.
Look at single frames: `node tools/look2.js OUT.jpg "1.5,3.6" 480 4`.
Fonts: Alfa Slab One, Ultra, Bevan, Rye, Abril Fatface, Old Standard TT, Playfair Display SC, Cinzel, Cormorant Garamond, Inter (all SIL Open Font License).
