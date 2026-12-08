# Hantavirus 1993 — film_v2 (rebuild on the Kuru V2 / Tetanus stack)

The first animation (`../film/`) was rejected for its visual direction and is kept untouched as a backup.
This folder rebuilds the picture on the actual **Tetanus film_v4 / Kuru** source architecture:
`core, motion, stage, fx, k2_base, k2_lib, k2_face, tt_face, tt_expr, tt_body, tt_sets, tt_world, tt_med`
are byte-identical copies, except for one local edit in `src/tt_body.js`: the shirt collar is skipped for
`outfit: 'runner'` (a singlet has none).

Unchanged: the approved soundtrack (`../music/HANTAVIRUS_DROWNING_ON_DRY_LAND.wav`), the story, the only spoken
line "In 1993, people started drowning on dry land." (`assets/audio/narration.wav`, Kokoro bm_george), 1080×1920 60 fps.

## New modules
| File | What it is |
|---|---|
| `src/hv2_cast.js` | 1993 Four Corners cast on the Tetanus face/bust rig: runner (red bandana, singlet, race bib), fiancée (denim, turquoise), Navajo elder (velvet blouse, squash-blossom necklace, tsiiyeel), doctor, CDC scientist (Tyvek, respirator), nurse; oxygen mask, glasses, hair systems |
| `src/hv2_desert.js` | Southwest at four times of day: painted sky, eroded two-tier mesas with strata/varnish/talus, Voronoi perspective playa, sage, juniper, dust, rays |
| `src/hv2_hosp.js` | 1993 ICU: tiles, troffers, headwall, blinds, CRT monitor with live ECG/SpO2, IV pole, curtain, bed |
| `src/hv2_med.js` | Anatomy: translucent chest with lungs filling with fluid (meniscus, bubbles, airway tree), alveoli with leaking capillaries, virions |
| `src/hv2_shots_hook.js` | The opening 0–6.62 s (6 shots) |
| `src/hv2_main.js` | Driver (Tetanus `tt_main` structure), dust-built title, captions |
| `lab/tests.html` | Test frames 0–6 (desert, close-ups, cast, ICU, lungs, alveoli) |
| `review/COMPARISON_vs_KURU_TETANUS.jpg` | Our test frames beside real Kuru V2 / Tetanus frames |

## Opening (preview) shot list
| Time | Music | Picture | Caption |
|---|---|---|---|
| 0–1.46 | kicks from bar 1 | runner MCU at dawn, bob on kicks; "1993" (0.43): first bubbles leave his lips | narration line, word by word |
| 1.46–2.21 | kicks | ECU: gasp on "started" (1.86), hand to chest, world turns underwater-blue | |
| 2.21–2.95 | kick at "drowning" | X-ray chest: lungs fill with fluid | |
| 2.95–3.53 | kick 3.088 | wide, backlit: he drops to his knees on the playa, dust burst | |
| 3.53–5.29 | claps 3.971, 4.853 | silhouette against sunrise; title FOUR CORNERS, USA / 1993 assembles from dust | title |
| 5.29–6.62 | clap 5.735, toms 6.618 | backlit MCU: he lifts his head into the lens, tears | |

## Rebuild
```bash
python3 tools/mix_film.py --music ../music/HANTAVIRUS_DROWNING_ON_DRY_LAND.wav --voice assets/audio/narration.wav \
  --start 0.12 --duck 5 --gain -3 --out FILM_MIX.wav
node tools/hv_stills.js hantavirus.html /tmp/st 0.7 2.0 3.3 4.6 6.4
for i in 0 1 2 3; do node tools/render.js $((i*90)) $(((i+1)*90)) /tmp/p/seg$i.mp4 hantavirus.html & done; wait
```


## Full film (V2 final): 44 shots, 0–64.78 s

Later modules (all local to this film): `hv2_land.js` (organic desert terrain: eroded mesas, sage, juniper, ravens,
dust devils, gusts, heat shimmer), `hv2_body.js` (lit full-body rig `hbFig` with planted feet, run/walk cycles and the
physical collapse `hvCollapse`), `hv2_acting.js`, `hv2_sets.js` (road, hogan, bedroom, highway, ICU close, corridor,
X-ray, office map, CDC field, lab, shed, night grass), `hv2_hook.js` (0–7.06, replaces `hv2_shots_hook.js`),
`hv2_story_a/b/c.js`. `hv2_med.js` now shows **oedema, not water**: pale plasma seeps from the capillaries into the
sacs and fills them; no bubbles anywhere. The race headband is only worn while he runs (hook, G1, G2); in hospital
and grief scenes he is recognised by his face. `hv2_body.js` shoulders: screen-horizontal axis when turned (fixed
the far-shoulder hump).

| Time | Music | Picture | Caption |
|---|---|---|---|
| 0–1.46 | hook from sample 0, kicks | runner MCU at dawn, the breath catches at 0.43 | narration, word by word |
| 1.46–2.21 | kick | ECU gasp, hand to his throat, air hunger | |
| 2.21–2.95 | kick on "drowning" | lungs flood with pale fluid | |
| 2.95–3.53 | kick 3.088 | wide: he stumbles and drops to his knees, dust bursts on kicks | |
| 3.53–5.29 | claps | kneeling collapse, fist in the clay; title FOUR CORNERS, USA / 1993 from dust | title |
| 5.29–7.06 | clap, toms | he lifts his head, frightened; tom inserts: fist, eye, hand to the sun, crash | |
| 7.06–8.82 | groove | G1 running the dirt road past hogans | He was nineteen, a runner — |
| 8.82–10.59 | | G2 his fiancée wipes his brow at the hogan | |
| 10.59–12.35 | | G3 she lies in fever; his hand on her forehead | Then his fiancée came down with a fever. |
| 12.35–14.12 | | G4 pickup on the night highway, hospital sign | |
| 14.12–17.65 | | G5 her in the ICU; G6 flatline, his grief, the nurse's hand on his shoulder | Within days, she could not breathe. |
| 17.65–21.18 | | G7 dusk drive to the funeral; G8 in the cab he coughs, fights for air, drifts | On the way to her funeral, he collapsed too. |
| 21.18–26.47 | build | A1 lungs with virions; A2 capillaries leak into the alveoli; A3 sacs fill, O2 blocked | A virus made… / Fluid flooded the air sacs. |
| 26.47–28.24 | stop-time freeze 27.79 | A4 him in the ICU, oxygen mask, frozen and desaturated | |
| 28.24–35.29 | **drop** | D1 code run under the red alarm; D2 X-ray white-out; D3 families with a photo; D4 phone, map pins on kicks | He was drowning — on dry land. / Healthy young people… |
| 35.29–42.35 | drop | D5 CDC van and Tyvek team; D6 lab microscope; D7 the Navajo elder and the doctor; D8 piñon nuts | Doctors and the CDC… / Navajo elders already knew… |
| 42.35–49.41 | breakdown | Y1 snow, rain, green; Y2 mice multiply; Y3 deer mouse ECU; Y4 the mouse in the shed | Snow and rain… / The deer mouse… |
| 49.41–56.47 | final drop | F1 sweeping the shed, dust on kicks; F2 breathed in; F3 EM virions, SIN NOMBRE tube; F4 traps at dusk | Sweep a dusty shed… / They named it Sin Nombre… |
| 56.47–61.76 | | F5 roadside memorial with his bib and headband; F6 the elder at her door; F7 wet it down (mask, spray, gloves) | About one in three cases is fatal. |
| 61.76–64.78 | final hook, final hit | F8 the empty playa where he fell: a dust devil passes his headband and bib in the sand; END dust drifts over them, dark to the loop | It never went away. What waits in the dust? |

Render: `bash tools/render_segments.sh hantavirus.html 3887 OUT 16`, concat and mux with `FILM_MIX.wav`
(see the main CLAUDE.md §8). Deliverable: `../HANTAVIRUS_FINAL_1080P60.mp4`.

## History notes
- May 1993, Four Corners (Navajo Nation): a young Navajo runner died on the way to his fiancée's funeral; she had died
  days earlier of the same sudden respiratory illness. The lead in the film is fictionalised and unnamed.
- The CDC, the Indian Health Service, New Mexico health officials and university labs identified a new hantavirus
  within weeks; Navajo traditional knowledge linked wet years and big piñon harvests to more mice.
- El Niño rain and snow in 1992–93 boosted the piñon crop and the deer-mouse population (about tenfold in places).
- The virus was named Sin Nombre ("without a name"). It spreads by breathing dust contaminated by deer-mouse droppings
  and urine; not person to person (in the US). Hantavirus pulmonary syndrome has a case fatality of about 35–38 %.
- Safe cleaning (CDC): ventilate, wear gloves, wet the area with disinfectant, never sweep or vacuum dry droppings.
