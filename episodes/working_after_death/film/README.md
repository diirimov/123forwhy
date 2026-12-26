# Film sources of the 15-second demo
Strictly 2D: every frame is drawn on an HTML5 canvas and is a pure function of the time. Plan and timing: `FILM_PLAN.md`. Delivered file: `../WORKING_AFTER_DEATH_15S_DEMO.mp4`.

| File | What is in it |
|---|---|
| `src/wd_beats.js` | the song's events, written by `tools/make_beats.py` |
| `src/wd_base.js` | clock, light of each world, grade, frame driver |
| `src/wd_body.js`, `wd_cast.js` | the Egyptian body (bare chest, arms, legs, feet, kilt, linen strips) and the cast with hair, wigs, faces |
| `src/wd_props.js`, `wd_world.js` | hoe and its swing, writing, coffin, lid, shabti; palms, clouds, crops, temple, dust |
| `src/wd_lf.js` 0-1.985, `wd_tb.js` 1.985-5.294, `wd_fd.js` + `wd_fs.js` 5.294-15 | the shots |
| `src/wd_text.js` | title and captions |

The other files in `src/` are the channel's engine, copied from JIAO QI; only the tempo in `jf_base.js` was changed.

Rebuild (Node with Playwright and Chromium, ffmpeg): `export NODE_PATH=$(npm root -g)`, then `python3 tools/make_beats.py`, `node tools/audit.js`, `bash tools/final.sh /tmp/wad` (about 6 minutes on 4 cores; `bash tools/final.sh /tmp/wad "3 7"` renders only those seconds again), `python3 tools/check_delivery.py`, `python3 tools/qc_film.py ../WORKING_AFTER_DEATH_15S_DEMO.mp4`.
Look at single moments: `node tools/look.js film.html sheet.jpg "5.3,7.9,14.6" 420`.
Fonts: Inter, Cinzel, Cormorant Garamond, Noto Sans Egyptian Hieroglyphs (all SIL OFL).
