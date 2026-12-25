# SCURVY · the film, V2

**`../SCURVY_FULL_V2_1080P60.mp4`: 60.000 s. A refinement of V1 (`../film/`, `../SCURVY_FULL_V1_1080P60.mp4`, both untouched) after the client's second brief, `../BRIEF_V2.md`. What changed and what stayed: `FILM_PLAN_V2.md`. New: the hook with a new narration (0-5.5 s), the last market, wind, way home and table (8.8-15.9 s), more life in the four meals, the tooth in the bread (29.1-30.9 s), the collapse (36.2-38.8 s), the physician (38.8-45 s, no fruit tree), three moments on deck and the hold (48.5-51.2 s), captions. Kept from V1: title sequence, storm and night, collagen and vessels, gums, bruises, sea chart, ship, citrus reveal, vitamin C.**

- Briefs: `../BRIEF_ANIMATION.md` (opening), `../BRIEF_FULL.md`. Shot tables: `FILM_PLAN.md` (0-15 s), `FILM_PLAN_FULL.md` (15-60 s). Clock: `BEATMAP.md` (from the locked song `../music/SCURVY_V1_MEDIEVAL_RAVE.wav`, 136 BPM).
- `src/`: `core stage k2_base bd5_hands gz_* gs_hand3 jf_* ds_*` are the engine, copied from JACK THE RIPPER (this copy is separate; the shared engine folders and the earlier episodes are untouched). Changed in this copy: `jf_base.js` (clock, fonts), `jf_body.js` (medieval neckline), `gz_face.js` (teeth colour, a missing tooth). New: `sc_base` (light worlds), `sc_lib`, `sc_cast` (the people), `sc_mat` (snow, candle, fog), `sc_text` (title, captions), `op_*` shots 1-6, `rf_*` shot 7 (the town), `mk_*` shots 8-10 (market, door), `hh_*` shots 11-13b (household). For 15-60 s: `sc_more` (more light worlds, people, helpers, the candle flame), `wn_*` 14-16 the long winter, `mc_*` 17-20 inside the skin and 40-41 vitamin C, `sy_*` 21-23 the symptoms, `vl_*` 24-27 the village, `ph_*` 28-31 the physician, `oc_*` 32-35 the sea, `fr_*` 36-39 the reveal.
- `lab/`: test pages (`all.html` shows any second of the film). `tools/`: look and still (pictures), render, mix, checks.

## Sound
`tools/narration_take.py` (Kokoro bm_george, speed 1.19, "1400s" written "fourteen hundreds") -> `tools/narrator.py` (its two pauses shortened inside the silence; "reopen" stands on beat 11 = 4.853 s) -> `tools/mix.py` (effects: `mix_town.py` 8.8-15.9 s, `mix_rest.py` and `mix_scenes.py` after that) -> `audio/film_mix.wav`, report `audio/mix_report.txt`. The song is the approved WAV at one fixed gain (-1.5 dB). Only while he speaks its speech band (250-5000 Hz) steps back 6.5 dB, 11.5 dB after the drop at 4.41 s, everything else 2-3 dB, so that kick and bass keep driving. From 5.64 s to the end the song is untouched. `tools/heard.py` lets a speech recogniser listen to the finished mix.

## Sync (time -> music -> picture)
| s | music | picture |
|---|---|---|
| 0.04 | first strums | "In the fourteen hundreds": his face, already worried; the tongue works at something in his cheek |
| 1.32 | beat 3 | two fingertips on the lower lip |
| 1.76, 1.99, 2.10 | beat 4, notes | one touch: the tooth gives, then rocks by itself |
| 2.65 | bar line | it lets go and falls |
| 3.09 | beat 7 | it lands in his trembling palm; focus changes to his eyes for "teeth" (3.57) |
| 4.41 | THE DROP | his fist closes, the skin round the old scar tightens |
| 4.85, 5.07, 5.18, 5.29 | beat 11 and three accents | "reopen": the scar parts by itself, section by section |
| 5.74 | clap | the shutters burst open; the candle dies |
| 6.18 | bar line | out of the window, through the snow |
| 7.06 | beat 16 | SCURVY; snow is shaken off, crows go up |
| 8.38 / 8.60 | clap | the V comes loose like a tooth and drops into the snow |
| 8.82 | beat 20 | the last market before the frost |
| 9.71-9.82 | tune returns | four last apples roll on to the board |
| 10.59, 11.03 | beat 24, organ stab | the wind; a second gust |
| 11.95 | beat 27 | his shoulder against the door, warm light |
| 12.43-12.79 | 16ths | three apples and a piece of cabbage fall out of his bag |
| 13.24, 13.68, 14.12 | bar line, beats 31, 32 | the bowl from above: less on every beat; the knife parts the last apple in four |
| 15.22 | note | Elin takes his quarter |
| 15.88, 16.32, 16.77, 17.21 | beat 36, then every beat | four meals, four weeks |
| 16.77-17.54 | every 8th | knife cuts on the door post: the days |
| 18.40 / 18.53 | pipes enter | the axe drops into the block; the gust hits him |
| 20.33 | beat 46 | he cannot get up and falls back on the bed |
| 21.18 | beat 48 | through a hair follicle into the skin |
| 22.06, 22.39, 22.72 | dotted 8ths | small lights tie the collagen strands; the fourth light dies on its way |
| 23.82-25.15 | bar line, then beats | the ropes of collagen tear, the lights go out |
| 25.59 | lute in 16ths | the sleeve round the blood vessel lets go, one turn per 16th |
| 27.35 | bar line | back to him: his wife holds a candle to his mouth |
| 29.12, 29.34 | bar line, note | he bites into hard bread and pulls, twice |
| 29.56 | beat 67 | something gives; he freezes |
| 30.00, 30.22 | beat 68, note | the bread comes down: his tooth stands in it |
| 30.88 | beat 70 | the shirt goes up: bruises come up under the skin |
| 32.65 | acid line enters | his feet in the slush, the village upside down in the water |
| 35.29, 35.74 | beats 80, 81 | the knee turns to glass; bleeding inside the joint |
| 36.62 | beat 83 | a heavy step, the knee shakes |
| 37.06 / 37.28 | beat 84 / note | the staff hits the ice / his hand on the rim of the well |
| 37.94-38.38 | bar line to beat 87 | the fingers slip; hip, shoulder, head |
| 38.70 | note | a woman's hand on his shoulder |
| 38.82, 39.26 | beats 88, 89 | in the dark a candle catches, then a second |
| 41.03 | beat 93 | the gums, by candlelight |
| 41.91 | beat 95 | he presses beside a bruise, then the next |
| 42.79, 43.02, 43.24, 43.46 | 8ths | leaf, leaf, a second book, leaf |
| 44.12 | beat 100 | he takes off his spectacles: he does not know |
| 45.00-45.88 | bar line, tabor roll | the parchment becomes a sea chart |
| 46.77 | THE SECOND DROP | the drawn wave breaks: the ship |
| 48.97, 49.41 | beats 111, 112 | storm -> dead calm -> fog: months on one deck |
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
bash tools/render_segments.sh film.html 3600 /tmp/scurvy_render 48   # 1080x1920, 60 fps; 48 parts of 75 frames
BITRATE=12300k BUFSIZE=30M bash tools/deliver.sh /tmp/scurvy_render ../SCURVY_FULL_V2_1080P60.mp4
python3 tools/qc_film.py ../SCURVY_FULL_V2_1080P60.mp4
node tools/same.js ../film/film.html film.html "1,5,9,14.9"             # proves that approved moments have not changed
```
