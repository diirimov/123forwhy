# PTSD: What It Feels Like — film V3 (full production, in progress)

V3 continues the approved V2 ("War Veteran") on the approved V3 soundtrack (`../music/full_v3/PTSD_V3_FINAL.wav`,
"The Haunted Dance", 130 BPM, 64.615 s, locked). V2 (`../film_v2/`) and V1 (`../film/`) are untouched.

## Clock and mix
- `tools/pv3_beatmap.py` writes `src/beat_map.js` from `PTSD_V3_BEATMAP.json` (legacy event/env names mapped onto the
  new instruments).
- `FILM_MIX_NOSFX.wav`: `tools/mix_film.py --start 0.05 --duck 6 --release 0.35` (music identical from 4.837 s).
- `FILM_MIX.wav`: + balloon pop at 1.846 s (`tools/pt_sfx.py`) + the user's "brief auditory disorientation":
  a muffled low-pass crossfade 10.55-11.35 s (`tools/pv3_muffle.py`; untouched outside that window, asserted).

## Built so far (0-22.154 s) — `../PTSD_V3_PROGRESS_0-22S_1080P60.mp4`
| Time (s) | Music | Picture |
|---|---|---|
| 0-3.7 | hook A, narration | birthday room, balloon bursts on 1.846, his eyes |
| 3.69-7.38 | hook A | W1/W2: the young soldier alive in the street: breathing, scanning, far boom at 4.615, flinch, grit |
| 7.38-9.23 | MEMORY | friend steps in, hand on shoulder on 7.846, eye contact, nod, squeezes 8.31/8.54 |
| 9.23-10.50 | IMPACT 3+3+2 hits | flash on the walls; volumetric dust front with debris, swinging cables; flinch, arms up, knees buckle on 10.154, fall |
| 10.50-11.54 | roll / muffle | landing 10.65, slowed dust, focus breathing, eyes open 11.077 |
| 11.54-12.92 | HANDS | organic articulated reaching hands (`src/pv3_hands.js`), tremor on the hits, red wristband |
| 12.92-14.77 | BALLOON | match cut: the father's fist gripping the tablecloth; broken balloon; Mia still on 13.846 |
| 14.77-22.15 | BODY build | `pv3_body.js` + `pv3_anat.js`: gripping hands, sweat, the glass-body anatomy plate (amygdala → spine → adrenals → adrenaline → muscles, ECG), shoulders snap on 20.308, swimming POV of Mia, eye ECU, fall into the pupil on 22.154 |

Captions: the narration (2), "Five years earlier.", "They promised / to go home together.", "Only one came home.",
"His heart / starts racing.", "His body prepares / for danger.", "Even though / he's safe." (`SUBTITLE_TIMING_REPORT.md`).

## Not yet built
22.154 s onwards (main flashback and beyond): the user's brief arrived cut off at "22–38s — THE MAIN FLASHBACK".
`window.PT_END` in `film.html` is 22.154 for now.
