# SCURVY · the film (phase 2)

**State: opening preview, 0:00-0:15, `../SCURVY_OPENING_PREVIEW_15S_1080P60.mp4`. The full 60 s is planned (`../STORYBOARD_FULL.md`) and not rendered; it waits for the user's approval of this preview.**

- Brief: `../BRIEF_ANIMATION.md`. Shot table of the preview: `FILM_PLAN.md`. Clock: `BEATMAP.md` (from the locked song `../music/SCURVY_V1_MEDIEVAL_RAVE.wav`, 136 BPM).
- `src/`: `core stage k2_base bd5_hands gz_* gs_hand3 jf_* ds_*` are the engine, copied from JACK THE RIPPER (this copy is separate; the shared engine folders and the earlier episodes are untouched). Changed in this copy: `jf_base.js` (clock, fonts), `jf_body.js` (medieval neckline), `gz_face.js` (teeth colour, a missing tooth). New: `sc_base` (light worlds), `sc_lib`, `sc_cast` (the people), `sc_mat` (snow, candle, fog), `sc_text` (title, captions), `op_*` shots 1-6, `rf_*` shot 7 (the town), `mk_*` shots 8-10 (market, door), `hh_*` shots 11-13 (household).
- `lab/`: test pages (`all.html` shows any second of the preview). `tools/`: look and still (pictures), render, mix, checks.

## Sound
`tools/narration_take.py` -> `tools/narrator.py` -> `tools/mix.py` (effects for shots 8-13 in `tools/mix_town.py`) -> `audio/film_mix.wav`, report in `audio/mix_report.txt`. The song is the first 15.000 s of the approved WAV at one fixed gain (-1.5 dB), ducked 5.5 dB only under the spoken line (0.03-3.36 s, full level again before the drop at 4.41 s). No fade, no ending: at 15.000 s, a bar line, picture and sound are simply cut.

## Sync (time -> music -> picture)
| s | music | picture |
|---|---|---|
| 0.33 | second strum | his tongue stops; he looks straight at us |
| 0.44-0.77 | run of four lute notes | the hand comes up, a finger finds the lower lip |
| 0.88 / 0.99 / 1.10 / 1.21 | tune starts | four pushes, each moves the tooth further |
| 1.32 | kick, beat 3 ("falling ... out") | it is out |
| 1.76 | beat 4 | it lands in his palm |
| 2.65 | bar line | the sleeve is dragged up; the old scar |
| 3.97 | roll of the small drum | his finger leaps away from the scar |
| 4.41 | THE DROP | the scar gives; one stitch per accent until 5.18 |
| 5.74 | clap | the shutters burst open; the candle dies at 6.02 |
| 6.18 | bar line | out of the window, through the snow |
| 7.06 | beat 16 | SCURVY; snow is shaken off, crows go up |
| 8.38 / 8.60 | clap | the V comes loose like a tooth and drops into the snow |
| 8.82 | beat 20 | the market street, morning |
| 9.71 | tune returns | the basket is turned over: only snow |
| 10.15, 10.59 | beats 23, 24 | the scoop scrapes the bottom of the barrel |
| 11.03, 11.25 | organ stabs | the old man coughs, the boy looks up |
| 11.47 | bar line | the door |
| 12.90, 13.12 | organ stabs | his weight on the bench; his wife's look |
| 13.24 | bar line | the table from above: the empty fruit bowl |
| 14.12 | beat 32 | he bites on the crust; it hurts |

## Rebuild
```bash
python3 tools/mix.py                                              # needs numpy scipy soundfile pyloudnorm
bash tools/render_segments.sh film.html 900 /tmp/scurvy_render 8  # 1080x1920, 60 fps
bash tools/deliver.sh /tmp/scurvy_render
python3 tools/qc_film.py ../SCURVY_OPENING_PREVIEW_15S_1080P60.mp4
```
