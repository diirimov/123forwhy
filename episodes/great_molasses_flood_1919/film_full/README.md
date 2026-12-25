# The film, as code (preview V2)

`../film/` is preview V1 and is not touched. What changed and why: `PLAN_V2.md`; the user's words: `../FEEDBACK_LOG.md`.

**New in V2**

| File | What |
|---|---|
| `src/mo_flood.js` | **the flood**: `flood(ctx, cam, t, S, o)` paints a surface in space (few flat tones, flow lines that run with the current, ink where one sheet lies over another, thin amber only against the sky) and keeps a depth picture; `flPut()` draws a thing that stands or floats in it, cut and coated by the liquid's real surface; surfaces: `flWall` (a front coming at us), `flAlong` (along a street), `flFan` (out of a hole), `flSheet` (pressed out of a slit); `flShadeStreet`, `flShadeOn` the shadow that runs ahead; `flWallWet` what sticks to walls; `flEl` the elevated railway standing in it |
| `src/s1_shots.js` | shot 1: the sheet takes the pail, closes round her boots |
| `src/s2_shots.js` | shot 2: the shadow climbs her face |
| `src/s3_shots.js` | shot 3: wagon, column, shop |
| `src/s12_shots.js` | shot 12: one side of the seam fails, rivet by rivet |
| `src/s14_shots.js` | shots 13 and 14: the tear, nine plates with their own hinge, spin and landing, the mass that collapses |
| `src/s15_shots.js` | shot 15: nine runners; `s15Run` keeps feet planted at any speed |
| `tools/patch.py`, `tools/gloss.py` | exact edits; how much of the flood is highlight, V1 against V2 |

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

Build: `python3 tools/make_beats.py`, `node tools/audit.js`, `bash tools/render_segments.sh film.html 900 OUT 12`, `bash tools/deliver.sh OUT`, `python3 tools/qc_film.py ../MOLASSES_FLOOD_OPENING_PREVIEW_15S_V2_1080P60.mp4`.
Look at single frames: `node tools/look2.js OUT.jpg "1.5,3.6" 480 4`.
Fonts: Alfa Slab One, Ultra, Bevan, Rye, Abril Fatface, Old Standard TT, Playfair Display SC, Cinzel, Cormorant Garamond, Inter (all SIL Open Font License).
