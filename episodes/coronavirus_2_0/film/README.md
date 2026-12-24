# CORONAVIRUS 2.0: the film

1080x1920, 60 fps, 3976 frames = 66.267 s. HTML5 canvas, every frame a pure function of time. Plan: `FILM_PLAN.md`; engine: `ENGINE_GUIDE.md`; briefs for the painters: `PAINTERS.md`.

| files | what |
|---|---|
| `src/core.js` ... `gc_*.js` | the house rig (GACY / THE PEOPLE WHO SAW TINY HUMANS), unchanged but for the clock (`jf_base.js`), the worlds of light (`gc_base.js`) and two fixes named in `jf_body.js`, `gc_cast.js` |
| `src/cv_cast.js` | the people: Dennis, Edna, Marcus, Zoe, Pavel, Dr. Cole and the crowd |
| `src/cv_virus.js`, `src/cv_dance.js` | the virus; THE SNEEZE, a dance on the notes of the tune, in a different version for everybody |
| `src/cv_ui.js`, `src/cv_text.js` | the game interface; labels, title, captions, last card |
| `src/op_* un_*` | Dennis's living room: opening, dance, uninstall |
| `src/mn_* ct_* sh_* no_* dr_* gr_*` | menus, city, supermarket, 2020, doctor, street |
| `cover.html` | the cover |
| `lab/` | one page per set or shot group for review |

```bash
python3 tools/make_beats.py            # song -> src/cv_beats.js
python3 tools/narrator.py              # the spoken line (Kokoro bm_george, en-gb, 1.05, as in THE DEADLY BLUE GLOW)
python3 tools/mix.py                   # song + narrator + small effects -> audio/film_mix.wav, audio/mix_report.txt
node tools/audit.js                    # shots tile the film; caption reading speed
bash tools/render_segments.sh film.html 3976 /tmp/render 8
bash tools/deliver.sh /tmp/render      # -> ../CORONAVIRUS_2_0.mp4 and .wav
python3 tools/qc_film.py ../CORONAVIRUS_2_0.mp4
node tools/handspeed.js                # how far a hand travels in one frame of the dance (now at most 16 cm; it was 60)
node tools/still.js cover.html cover.png 0   # then: ffmpeg -i cover.png -q:v 1 -pix_fmt yuvj444p ../CORONAVIRUS_2_0.jpg
```

## Lessons
- A dance built from pose keys needs two checks: keys in order of time (a hold that ended after the next key had begun made a hand cross 60 cm in one frame) and an acceleration phase in every ease (`dSnap`, `dHit`). `tools/handspeed.js` finds both in seconds; still frames never show them.
- Captions that live for one bar (1.6 s at 134 BPM) carry two to five words.
- Painters worked in parallel, one file prefix each, from `ENGINE_GUIDE.md` and `PAINTERS.md`; every scene came back drawable in any frame order and without name clashes.
