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
