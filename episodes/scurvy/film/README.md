# SCURVY · the film

**`../SCURVY_FULL_V1_1080P60.mp4`: the complete episode, 60.000 s. Its first 900 frames come from the render of the approved opening (`../SCURVY_OPENING_PREVIEW_15S_1080P60.mp4`), its first 15.000 s of sound are the approved mix sample for sample.**

- Briefs: `../BRIEF_ANIMATION.md` (opening), `../BRIEF_FULL.md`. Shot tables: `FILM_PLAN.md` (0-15 s), `FILM_PLAN_FULL.md` (15-60 s). Clock: `BEATMAP.md` (from the locked song `../music/SCURVY_V1_MEDIEVAL_RAVE.wav`, 136 BPM).
- `src/`: `core stage k2_base bd5_hands gz_* gs_hand3 jf_* ds_*` are the engine, copied from JACK THE RIPPER (this copy is separate; the shared engine folders and the earlier episodes are untouched). Changed in this copy: `jf_base.js` (clock, fonts), `jf_body.js` (medieval neckline), `gz_face.js` (teeth colour, a missing tooth). New: `sc_base` (light worlds), `sc_lib`, `sc_cast` (the people), `sc_mat` (snow, candle, fog), `sc_text` (title, captions), `op_*` shots 1-6, `rf_*` shot 7 (the town), `mk_*` shots 8-10 (market, door), `hh_*` shots 11-13b (household). For 15-60 s: `sc_more` (more light worlds, people, helpers, the candle flame), `wn_*` 14-16 the long winter, `mc_*` 17-20 inside the skin and 40-41 vitamin C, `sy_*` 21-23 the symptoms, `vl_*` 24-27 the village, `ph_*` 28-31 the physician, `oc_*` 32-35 the sea, `fr_*` 36-39 the reveal.
- `lab/`: test pages (`all.html` shows any second of the film). `tools/`: look and still (pictures), render, mix, checks.

## Sound
`tools/narration_take.py` -> `tools/narrator.py` -> `tools/mix.py` (effects: `mix_town.py` for shots 8-13, `mix_rest.py` and `mix_scenes.py` for 15-60 s) -> `audio/film_mix.wav`, report in `audio/mix_report.txt`. The song is the approved WAV at one fixed gain (-1.5 dB), ducked 5.5 dB only under the spoken line (0.03-3.36 s). `audio/approved_opening_mix_15s.wav` is copied over the first 15.000 s. No second narration, no voices in the effects, no fade: the song ends as it was approved.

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
| 15.88, 16.32, 16.77, 17.21 | beat 36, then every beat | the same meal, four times poorer; the light of a whole day sweeps through the room |
| 16.77-17.54 | every 8th | knife cuts on the door post: the days |
| 18.40 / 18.53 | pipes enter | the axe drops into the block; the gust hits him |
| 20.33 | beat 46 | he cannot get up and falls back on the bed |
| 21.18 | beat 48 | through a hair follicle into the skin |
| 22.06, 22.39, 22.72 | dotted 8ths | small lights tie the collagen strands; the fourth light dies on its way |
| 23.82-25.15 | bar line, then beats | the ropes of collagen tear, the lights go out |
| 25.59 | lute in 16ths | the sleeve round the blood vessel lets go, one turn per 16th |
| 27.35 | bar line | back to him: his wife holds a candle to his mouth |
| 29.56 | off-beat | hammering shingles, something in his mouth gives |
| 30.00, 30.22, 30.44 | 8ths | two pegs drop into his palm, then a tooth |
| 30.88 | beat 70 | the shirt goes up: bruises come up under the skin |
| 32.65 | acid line enters | his feet in the slush, the village upside down in the water |
| 35.29, 35.74 | beats 80, 81 | the knee turns to glass; bleeding inside the joint |
| 38.08-38.38 | 16ths | knees, hand, head in the snow; the staff falls in front of his face |
| 38.82, 39.26 | beats 88, 89 | in the dark a candle catches, then a second |
| 39.71 | acid line wide open | the physician's study turns round the patient |
| 41.47, 41.91, 42.35, 42.79 | beats 94-97 | flask, forearm, gums, zodiac wheel: four looks, one per beat |
| 44.12 | beat 100 | the fruit tree is mirrored in his spectacles; he turns the page |
| 45.00-45.88 | bar line, tabor roll | the parchment becomes a sea chart |
| 46.77 | THE SECOND DROP | the drawn wave breaks: the ship |
| 49.96 | organ stab | one ship's biscuit in the bowl |
| 51.21 | beat 116 | the last crate lands on deck |
| 52.06 | run in 16ths | the lid flies off: oranges, and colour runs out from them over the grey deck |
| 53.38, 54.26 | beats 121, 123 | he holds one; he bites |
| 55.26, 55.48 | organ stabs | two pulses of light in the cut orange |
| 56.03 | beat 127 | VITAMIN C |
| 56.25-57.24 | 16ths and stabs | the lights are back and tie the strands |
| 57.79 | beat 131 | SCUR Y |
| 58.68 | organ stab | the V of VITAMIN lands in the gap |
| 59.12-60.0 | all on B | a lit seam where the wound was |

## Rebuild
```bash
python3 tools/mix.py                                                 # needs numpy scipy soundfile pyloudnorm
bash tools/render_segments.sh film.html 3600 /tmp/scurvy_render 48   # 1080x1920, 60 fps; 48 parts of 75 frames, parts 0-11 are the opening
BITRATE=12300k BUFSIZE=30M bash tools/deliver.sh /tmp/scurvy_render ../SCURVY_FULL_V1_1080P60.mp4
python3 tools/qc_film.py ../SCURVY_FULL_V1_1080P60.mp4
node tools/same.js OLD/film.html film.html "1,5,9,14.9"             # proves that approved moments have not changed
```
