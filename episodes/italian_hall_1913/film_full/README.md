# THE FIRE THAT NEVER EXISTED (1913) · the full film, sources

Delivery: `../ITALIAN_HALL_FULL_V1_1080P60.mp4` (60.883 s, 3653 frames, 1080x1920, native 60 fps, H.264 High, AAC 320k 48 kHz). Sound: `../music/full/ITALIAN_HALL_V2_LAST_CHRISTMAS_DANCE_FULL.wav`, untouched, nothing mixed over it. Its first 25 seconds are the approved V2, sample for sample; the rest continues the same melody, band and tempo, see `../music/full/README.md`. Strictly 2D canvas; every frame is a pure function of time. The approved preview stays frozen in `../film/`.

## What the 61 seconds hold
| Time | Picture | Caption |
|---|---|---|
| 0.0 | the boy's terror; hands slip apart; the present falls towards the stairs | IN 1913 / ONE WORD / KILLED 73 PEOPLE |
| 3.4 | match cut: the present settles in his hands; the snowy street, in through the window | |
| 6.4 | the ballroom in full swing, mother and boy | HUNDREDS GATHERED FOR CHRISTMAS |
| 9.1 | the present is given; the hug (new) | |
| 12.8 | the violinist, the last dance, mother and boy at their happiest | |
| 16.15 | the bow leaves the strings, everybody stops, smiles die, she seizes his hand, a man crashes between them | FIRE! |
| 18.1 | the wave of panic, doors, the staircase from above, the crush | EVERYONE RUSHED FOR THE EXIT |
| 23.2 | forced apart; finger by finger; she fights the stream; he is carried away | THEY LOST EACH OTHER |
| 31.2 | the scale of the crowd; hands on the rail; a child's shoe falls | THE CROWD COULDN'T STOP |
| 36.4 | the collision; the present falls exactly as in the hook, tumbles down the stairs; she searches | |
| 43.5 | the same beautiful street afterwards | 73 PEOPLE DIED |
| 48.8 | the belongings in the snow; she finds the present | 59 WERE CHILDREN |
| 54.1 | the deserted, untouched ballroom; the violin on the floor; the whole building in the snow | THERE WAS NEVER A FIRE. |
| 59.2 | the present and the red ribbon in the snow, back to the first frame | |

## Files
`FILM_PLAN.md` 54 shots with beats and seconds, continuity, the violin · `PAINTERS.md` working rules · `ENGINE_GUIDE.md` the engine · `BEATS.md` the song as a beat table (`tools/make_beats.py`) · `scripts.js` load order and dependencies.
`src/ih_*.js` clock, light, cast, crowd, hands, present, hall, captions · one file per group of shots: `op st hl gf vn dn mt sc cr sr kd rv _shots.js`. `vn` holds the violinist and the violin, `dn` eight dance figures for couples (`dnPair`), `st` the street without people (`stStreet`), `sc` the staircase and people seen from above.
Engine change against the preview: sleeves melt into the garment in every view (`src/jf_body.js`), so no round shoulder or elbow joints are visible.

## Rebuild
```bash
python3 tools/make_beats.py                                   # only if the song changes
bash tools/see.sh hl out.jpg "6.7,7.5"                        # look at single times (part names see scripts.js)
bash tools/render_segments.sh film.html 3653 SEGDIR 50        # 4 at a time
bash tools/deliver.sh SEGDIR ../ITALIAN_HALL_FULL_V1_1080P60.mp4
python3 tools/qc_film.py ../ITALIAN_HALL_FULL_V1_1080P60.mp4
```

## History used
Christmas party of the Women's Auxiliary for the children of striking copper miners, Italian Hall, Calumet, Michigan, 24 December 1913. Somebody shouted "fire"; there was none. 73 people died on the stairs, 59 of them children. The person who shouted was never identified, so the film does not show or suggest who it was; disputed explanations (such as doors that could not be opened) are left out. The building was not damaged. The boy, the mother and all others are invented; shop names too.
