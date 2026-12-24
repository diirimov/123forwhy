# THE REAL VICE CITY: the film

1080x1920, 60 fps, 68.000 s = 4080 frames. HTML canvas in headless Chromium; every frame is a function of its time (`window.renderFrame(t)`), so any part can be rendered again alone.

| Where | What |
|---|---|
| `FILM_PLAN.md` | the idea, the visual threads, the 35 shots with their times and captions |
| `film.html`, `scripts.js` | the page and the load order |
| `src/rv_beats.js` | the score as times (from `../music/full/cues`, by `tools/make_beats.py`) |
| `src/rv_base.js`, `src/rv_cast.js`, `src/rv_text.js` | light and grade of the fourteen worlds, the cast and wardrobe, title, names, numbers and captions |
| `src/op_*` | shot 1 (the game, through the glass, the quay), 34 (try again), 35 (the cell) |
| `src/mi_*` `bt_*` `nt_*` `co_*` `fb_*` `ct_*` | Ocean Drive, Little Havana, the photograph / the boats / the night / the cost and the two sentences / the investigation, the arrest, the bought jury / the trial |
| `src/core stage k2_* bd5_* gz_* gs_* jf_* ds_* gc_cast` | the studio's figure and face engine (ENGINE_GUIDE.md) |
| `cover.html`, `tools/cover.js` | the cover; the tool measures the 3:4 crop before it writes the JPG |
| `tools/narrator.py`, `tools/mix.py` | the one spoken line; song + line + effects = `audio/film_mix.wav` |

## Rebuild
```bash
python3 tools/make_beats.py
python3 tools/mix.py                                   # audio/film_mix.wav, audio/mix_report.txt
node tools/audit.js                                    # shots tile 0-68 s, captions readable
bash tools/render_segments.sh film.html 4080 OUT 12    # four workers
bash tools/deliver.sh OUT                              # ../THE_REAL_VICE_CITY.mp4
python3 tools/qc_film.py ../THE_REAL_VICE_CITY.mp4      # jumps, freezes, black frames
python3 tools/flash_check.py ../THE_REAL_VICE_CITY.mp4   # photosensitivity
node tools/cover.js                                    # ../THE_REAL_VICE_CITY.jpg
```
Fonts (SIL Open Font License): Limelight for the title and the numbers, Inter for captions, Cinzel, Cormorant Garamond.
