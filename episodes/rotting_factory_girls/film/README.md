# The film, as code

2D canvas in headless Chromium; every frame is a pure function of time (`window.renderFrame(t)`). The engine (`core`, `stage`, `gz_*`, `gs_*`, `jf_*`, `ds_*`, `jr_street`, `jr_mat`, `jr_cast`) is carried over from the episode Jack the Ripper, with the later faces of Leprosy V2 (`gz_face`, `jf_head`, `jf_body`). Everything below was made for this film. Load order and sets per stretch: `scripts.js`.

| File | What |
|---|---|
| `src/rf_beats.js`, `BEATMAP.md` | the beat map measured from the whole song (`tools/make_beats.py`) |
| `src/rf_base.js` | shot table, light worlds, grade |
| `src/rf_cast.js`, `src/rf_hair.js` | Nell, Polly, Kate, Bess, Ada, Meg, twelve more girls, the foreman, the dipper, the surgeon, the gentleman; kerchief, bandage, swelling, pallor |
| `src/rf_text.js` | the title, the spoken line word by word, the captions |
| `src/op_*.js` | the match finds a face; the kerchief comes down; the dark (shots 1, 4, 6) |
| `src/ha_*.js` | the packing hall, the matchbox maker's hands, the seasons, the ledger, the refusal (2, 8, 9, 14, 17, 27, 28) |
| `src/ga_*.js` | the gate at night with the title; the strike (7, 29-32) |
| `src/di_*.js` | the dipping room, the drying racks, the meal; the years after the strike; the lid (10-12, 33-35) |
| `src/md_*.js` | the jaw, the tooth, the skull, the bone from inside, the dead piece (5, 13, 18-20) |
| `src/ho_*.js` | the foreman's office, the teeth in the dish, the lecture theatre, the ward, the shadow on the screen (16, 21, 25, 26) |
| `src/dk_*.js` | the attic, the glow, the window, the street without lamps (15, 22-24) |
| `src/mx_*.js` | the pennies; the gentleman, the matchbox, the last match (3, 36-38) |
| `cover.html` | the cover |
| `FILM_PLAN.md`, `ENGINE_GUIDE.md`, `PAINTERS.md` | shot plan, engine notes, rules for the painters |

Build, from this folder:

    export NODE_PATH=$(npm root -g)
    python3 tools/mix.py                                   # song with narrator + quiet effects (tools/effects.py) -> audio/film_mix.wav
    node tools/rev.js OUT.jpg "1.2,16.2,35.4" 420 8        # stills of the film page with captions
    node tools/audit.js                                    # shot table and captions
    bash tools/render_segments.sh film.html 3971 /tmp/render 48
    bash tools/deliver.sh /tmp/render                      # -> ../THE_ROTTING_FACTORY_GIRLS.mp4
    python3 tools/qc_film.py
