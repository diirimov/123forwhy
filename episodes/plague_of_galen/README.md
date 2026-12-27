# THE PLAGUE OF GALEN (166 AD)

A 60 s vertical, strictly 2D animated film (1080x1920, 60 fps) told by an original dance track.

| File | What it is |
|---|---|
| `GALEN_THE_BLACK_FEVER_FULL_60S.wav` | the whole song, exactly 60.000 s, 48 kHz / 24 bit, 136 BPM, with the opening line |
| `GALEN_OPENING_PREVIEW_15S_1080P60.mp4` | the first 15.000 s of the film (900 frames); a plain excerpt, the film goes on after the last frame |
| `BRIEF_MUSIC.md`, `BRIEF_OPENING.md` | the two briefs, word for word |
| `music/previews/` | the three 20 s previews; V2 THE BLACK FEVER was chosen |
| `music/full/` | the whole song: version without narrator, beat map, source |
| `film/` | the animation: `film.html`, `src/`, `tools/`, plan in `FILM_PLAN.md` |

## The song, bar by bar (136 BPM, one bar 1.765 s; the drop is bar 0)
| Time | Bars | What happens |
|---|---|---|
| 0.00 | opening | narrator: "In 166 AD, a terrifying plague struck ancient Rome." |
| 4.41 | 0-3 | drop: the hook on the reed pipe (chromatic scale of ancient Greece on F sharp) |
| 11.47 | 4-7 | the hook upside down, then a fourth higher over B |
| 18.53 | 8-11 | second theme on repeated notes |
| 25.59 | 12-15 | the hook climbs higher, a plucked figure in threes walks across the beat |
| 32.65 | 16-19 | call and answer: half a bar pipe, half a bar hand drums, lute and horns; the bass gallops (B, C sharp) |
| 39.71 | 20-23 | the lift: long notes over F sharp and its dark neighbour G; the kick never stops |
| 46.76 | 24-27 | climax: two pipes, the hook against its own mirror image |
| 53.82 | 28-30 | last round with every layer |
| 59.12 | 31 | one hit, and a pick-up of the pipe that leads back into the first note |

The first 19.99 s are the approved preview, sample for sample. No choir and no other voice; no sound effects.
Rebuild: `cd music/full/source && python3 render_full.py` (samples come from `music/previews/samples`), check with `check_full.py`, `voices.py`, `gaps.py`, `grit_check.py`.

## The first 15 seconds
| Time | Beat | Picture | Text |
|---|---|---|---|
| 0.00 | 0 | Marcus fights for air inside his helmet; first spot at the edge of the cheek piece | In 166 AD, |
| 1.32 | 3 | a trembling hand opens the strap and takes the helmet off: spots on the forehead | a terrifying plague |
| 2.65 | 6 | days and nights run over his face; every note of the pipe wakes a new spot, down to the throat | struck ancient Rome. |
| 4.41 | 10 | DROP: the scream, and the camera tears back: a legion marches behind him, several men are ill | THE PLAGUE / OF GALEN / 166 AD |
| 7.06 | 16 | the army returns through the city gate | ROMAN SOLDIERS RETURNED FROM WAR |
| 8.82 | 20 | in the ranks: one stumbles, one coughs into his hand, one burns with fever | |
| 10.15 | 23 | the market: fruit from hand to hand, a sick soldier in the crowd | THE DISEASE SPREAD ACROSS ROME |
| 11.47 | 26 | a woman sees the dark spots on the arm that hands her the fruit | |
| 12.35 | 28, 29, 29.5 | the same market three times, emptier each time | |
| 13.24 | 30 | Lucius, a young painter of clay figures, shivers at his table | INTENSE FEVER |
| 14.12 | 32 | his sight splits in two | |
| 14.56 | 33 | hand to the forehead, sweat; he goes on sinking after the cut | |

15.000 s is beat 34, the last frame before a new bar: the film and the song simply go on.

## Build
```bash
cd film && export NODE_PATH=$(npm root -g)
node tools/look.js film.html sheet.jpg "0.5,4.6,9.2" 480 3                 # stills on one sheet; film.html#7,10 loads only that stretch
bash tools/render_segments.sh film.html 900 /tmp/render 15                  # 4 workers, 60 frames a piece; "3 4" as a fifth argument renders only those pieces again
bash tools/deliver.sh /tmp/render && python3 tools/check_delivery.py && python3 tools/qc_film.py ../GALEN_OPENING_PREVIEW_15S_1080P60.mp4
```

## History notes
The Antonine Plague (named after the family of the emperors Marcus Aurelius and Lucius Verus; "Plague of Galen" after the physician who described it) came to Rome in 166 with the army that returned from the Parthian war. Galen wrote of fever, cough, inflamed throat and a dark, dry rash over the whole body. Most historians think of smallpox; this is not proven. Marcus the soldier and Lucius the painter are invented. The faces show the rash as a drawing, not as a medical picture.
