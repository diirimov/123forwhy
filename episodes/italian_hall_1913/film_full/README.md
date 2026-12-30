# THE FIRE THAT NEVER EXISTED (1913) · opening preview, film sources

Delivery: `../ITALIAN_HALL_OPENING_PREVIEW_V1_25S_1080P60.mp4` (25.000 s, 1500 frames, 1080x1920, 60 fps, H.264 High, AAC 320k 48 kHz). Sound: the approved V2 song `../music/previews/ITALIAN_HALL_V2_LAST_CHRISTMAS_DANCE.wav`, untouched. Strictly 2D canvas, every frame a pure function of time.

## What the 25 seconds hold
| Time | Music | Picture |
|---|---|---|
| 0.000 | voice "In 1913", low dance | the boy, terror, searching eyes; reaches past the lens |
| 1.374 | "one word" | his hand slips out of his mother's |
| 2.256 | "killed seventy-three people" | the present falls towards wooden stairs |
| 3.359 | last violin note | match cut: the same present settles in his hands, earlier that evening; a gust of snow |
| 3.800 | DROP | Calumet, the Italian Hall in the snow; through the middle window |
| 6.447 | violin theme | the party; the travel ends on boy and mother |
| 9.094 | bar 4 | she kneels and gives the present; his smile; the hug |
| 12.844 | A5 A5 F5 D5 | bow, shoes, spinning couple, ring round the tree, glass ball, the laughing boy |
| 16.153 | the shout | FIRE! the bow leaves the strings, everybody stops; her smile dies |
| 17.035 | dark drop | the wave of panic, the warmth drains; falling chair; she seizes his hand |
| 19.682 | | through the doors; the staircase from above; the crush |
| 23.212 | | forced apart; the hands slip; the present falls; cut in motion |

## Files
`FILM_PLAN.md` shots, beats, continuity · `PAINTERS.md` working rules · `ENGINE_GUIDE.md` the engine · `BEATS.md` the song as a beat table (`tools/make_beats.py`) · `scripts.js` load order.
`src/ih_base.js` clock, light, grades · `ih_cast.js` 20 people indoors (boy, mother, violinist and 17 others) · `ih_crowd.js` cycles, couples, sprites · `ih_hand.js` drawn close-up hands · `ih_props.js` the present, chair, glass ball, snow · `ih_hall.js` the hall · `ih_text.js` captions · one file per group of shots: `op st hl gf mt sc _shots.js`. The rest is the channel's 2D engine (copied from the Lafayette and Spanish Flu films).
Reusable for the full 61 s: hall, street, staircase, cast, crowd, hands, present.

## Rebuild
```bash
python3 tools/make_beats.py                                   # only if the song changes
bash tools/see.sh hl out.jpg "6.7,7.5"                        # look at single times (part names see scripts.js)
bash tools/render_segments.sh film.html 1500 SEGDIR 20        # 4 at a time
bash tools/deliver.sh SEGDIR ../ITALIAN_HALL_OPENING_PREVIEW_V1_25S_1080P60.mp4
python3 tools/qc_film.py ../ITALIAN_HALL_OPENING_PREVIEW_V1_25S_1080P60.mp4
```

## History used
Built 1908, two storeys of brick, row of arched windows upstairs, two shops below, sandstone entrance arch at the side with the stairs behind it; Christmas party of the Women's Auxiliary for the children of striking copper miners on 24 December 1913; somebody shouted "fire", there was none; 73 people died on the stairs, most of them children. Nobody was ever identified as the one who shouted, so the film never shows who it was. The boy, the mother and all others are invented; shop names too. The preview does not reveal that there was no fire.
