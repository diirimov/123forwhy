# AACHEN 1374 · THE DANCING EPIDEMIC · opening preview (15 s)

`../AACHEN_OPENING_PREVIEW_15S_1080P60.mp4`: 1080 x 1920, 60 fps, 900 frames, 15.000 s, H.264 High + AAC 320k. Sound: the approved `AACHEN_V2_DANCE_OF_POSSESSION.wav`, untouched, nothing added. Order: `../BRIEF_OPENING.md`. Plan, people, history: `FILM_PLAN.md`. Notes of the music: `BEATS.md`. **Status: waits for the client's approval; the 60 s film is not started.**

Strictly 2D: everything is drawn on an HTML canvas from code; every frame depends only on its time.

| Seconds | Music | Picture |
|---|---|---|
| 0.000 | first note | 1 THE IMPOSSIBLE SMILE: close-up of Liesbeth; hair crosses her face, tears run from the first frame |
| 1.791 | beat 4 | 2 SHE CANNOT STOP: fingers close round the post at 2.239, slip at 3.134, she is thrown back into the dance |
| 3.582 | beat 8 | 3 THE REVEAL: she spins into the merchant, the apples go at 4.030; a man tries to hold a dancer; on "until they collapsed" the camera sinks to the stones |
| 5.373 | **DROP** | 4 THE SQUARE: the camera is flung back and up; 66 to 79 people in the picture; AACHEN / 1374 |
| 7.164 | beat 16 | 5 THE CURSED DANCE: tracking with the spinning couple; a dancer crosses the lens at 8.06; Liesbeth behind them |
| 8.955 | beat 20 | 6 feet (strikes 8.955, 9.179, 9.403, 9.627), hand 9.627, Bruno's sweat 10.075, Liesbeth cries 10.746, locked hands 11.418, the flower 11.866 |
| 12.537 | beat 28 | 7 EXHAUSTION: the knees give at 12.985, he catches himself, knee on the stones 13.433, he lies at 13.881; Liesbeth: confusion, terror at 14.328; cut in full motion |

## Files (`src/`)
| File | What |
|---|---|
| `aa_fig.js`, `aa_head.js` | figures and heads that turn all the way round: one drawing from any side, cloth pushed by the legs, skirts that stand out in a turn, sleeves, hands |
| `aa_people.js` | 24 townspeople and two more sets of them in other cloth, hats, hair and builds |
| `aa_hero.js` | LIESBETH: fine face, hair lock by lock, wreath, laced overdress, tears; `HRF` her faces |
| `aa_bruno.js` | BRUNO from close by: beard, coif, sweat |
| `aa_dance.js` | choreography from footfalls: jig, hop, skip, jump, stamp, stagger, sway, whirl, couple, ring, flight, onlookers; a standing foot is fixed to the ground; `aaScene` draws a crowd |
| `aa_town.js` | the market square: St Mary's, houses, stalls, fountain, banners, pigeons, light |
| `aa_close.js` | feet, the reaching hand, locked hands, apples and basket |
| `aa_s1.js`, `aa_s3.js`, `aa_s5.js` | the shots; `aa_text.js` captions and title; `aa_beats.js` the beat map (made by `tools/make_beats.py`) |
| the others | the house engine, copied from earlier films (THE KNIGHT AND THE PRINCESS: face; LEPROSY, SCURVY, ITALIAN HALL: bodies, hands, market brushes). The earlier projects themselves are unchanged |

## Build
```bash
export NODE_PATH=$(npm root -g)
bash tools/see.sh ALL /tmp/sheet.jpg "0,1.2,2.3" 480 3      # stills on one sheet
node tools/measure.js 0 15                                   # reach of limbs, sliding feet, jumps
bash tools/render_segments.sh film.html 900 /tmp/aa 20        # 4 workers, about 6 minutes
bash tools/deliver.sh /tmp/aa/list.txt && python3 tools/check_opening.py && python3 tools/qc_film.py ../AACHEN_OPENING_PREVIEW_15S_1080P60.mp4
```
Test pages: `lab/hero.html`, `lab/turn.html` (heads all round), `lab/fig.html`, `lab/dance.html`, `lab/town.html`, `lab/close.html`.

Credit for the music's choir: VocalSet (CC BY 4.0), https://doi.org/10.5281/zenodo.1442513
