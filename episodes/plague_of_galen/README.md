# THE PLAGUE OF GALEN (166 AD)

A 60 s vertical, strictly 2D animated film (1080x1920, 60 fps) told by an original dance track.

| File | What it is |
|---|---|
| `GALEN_THE_BLACK_FEVER_FULL_60S.wav` | the whole song, exactly 60.000 s, 48 kHz / 24 bit, 136 BPM, with the opening line |
| `GALEN_FULL_V2_1080P60.mp4` | **the complete film, version 2** (atmosphere and bodies), 60.000 s, 3600 frames, source in `film_full_v2/` |
| `GALEN_FULL_V1_1080P60.mp4` | version 1, kept as it was, source in `film_full/` |
| `GALEN_OPENING_PREVIEW_15S_1080P60.mp4` | the first 15.000 s of the film (900 frames); a plain excerpt, the film goes on after the last frame |
| `BRIEF_MUSIC.md`, `BRIEF_OPENING.md`, `BRIEF_FULL.md`, `BRIEF_V2.md` | the briefs, word for word |
| `music/previews/` | the three 20 s previews; V2 THE BLACK FEVER was chosen |
| `music/full/` | the whole song: version without narrator, beat map, source |
| `film/` | the approved 15 s preview, untouched |
| `film_full/` | the complete film: shot table `FILM_PLAN_FULL.md`, the bedroom set `BEDROOM.md`, rules `PAINTERS_FULL.md` |
| `film_full_v2/` | version 2: what changed and why, shot by shot, in `FILM_PLAN_V2.md`; rules for movement in `PAINTERS_V2.md`; `tools/limbs.js` measures the bodies |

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

## Version 2 against version 1
| Time | Version 2 |
|---|---|
| 0.00 | hands lie on the cheek pieces of the helmet, natural shoulders, blotched skin, the shade of the brim; confusion, pain, terror one after the other |
| 4.41 | one low sun, long shadows, haze, first thin smoke; steps with weight; people who begin to be afraid |
| 15.00 | the collapse built on forces: grip, trembling, palm, knee, forearm, the things fall under gravity, the legs go, the father catches him |
| 17.65 | one hand holds the blanket, pushes it down, drags it up; breath and shivering |
| 19.41 | the father carries his upper body, the sister holds the basin and looks away, the mother gives him to drink |
| 22.94 | he sees his arm, looks away, looks again; hesitates before he pulls the shirt aside; looks at his sleeping mother |
| 27.35 | one lesion from flush to crust; blood, fluid and white cells move in the cut; the bronze mirror obeys the man before it |
| 32.65 | one breath moves everything from the lips to the diaphragm; the windpipe opens and we go in |
| 37.06 | sunset; four different coughs; the father holds, the mother brings a cloth; eyes; an asymmetric group |
| 42.35 | the lamp trembles in every draught, smoke, Galen's eyes work |
| 46.76 | before dawn; fingers, eyes, the clay woman; he sits up over elbow and hand, the feet take weight, he rises over his feet and stays bent |
| 52.06 | evening in the empty street, the market of the beginning from the same place, deserted; mourners by one lamp |

The clay woman with the half painted mantle runs through the film: he paints her (13 s), she falls (16 s), stands beside his bed (from 19 s), is the first thing he sees (49 s).
Bodies, measured with `node tools/limbs.js T0 T1`: version 1 asked an arm to reach 1.34 of its length and let an elbow jump 37 cm in one frame in the collapse; version 2 stays at 1.00 or less.

## The complete film
| Time | Picture | Text |
|---|---|---|
| 0.00 | the hook, the title, the army and the market: see the table above; new disease that grows out of the skin, helmet taken off with both hands, an army of individuals | as above |
| 13.23 | Lucius the painter: headache, the hand over his eyes, he sweeps the table empty, falls into his mother's arms | INTENSE FEVER, THE FEVER GREW WORSE |
| 17.65 | night, from above: he burns and throws the blanket off, he freezes and claws it back | |
| 19.41 | cramps on the edge of the bed, the face over the basin, emptied and limp | VOMITING AND DIARRHEA |
| 22.94 | morning: light falls through the shutters on the rash, hand, chest, face | DAY 9, THE RASH COVERED HIS BODY |
| 27.35 | the skin in close-up: red swellings dry and turn black; a cut through the skin; the bronze mirror; his fingers on the crusts | THE LESIONS TURNED BLACK |
| 32.65 | he coughs, skin turns to glass; one breath down to the lungs; the sore in the windpipe, its crust tears loose | SORES COULD FORM IN THE AIRWAYS |
| 37.06 | the fit of coughing, the cloth, what lies in it, the family | DAY 10, HE COUGHED UP A SCAB |
| 42.35 | Galen with his lamp, at the mouth, at the pulse, at the papyrus | THE PHYSICIAN GALEN RECORDED HIS SYMPTOMS |
| 46.76 | the watch before dawn; the fingers move; the eyes open; he stands, held by father and brother | DAY 12, HE COULD GET OUT OF BED |
| 52.06 | the empty street, the empty market, helmets and torches at dusk, a family in mourning | COUNTLESS OTHERS DIED |
| 56.03 | the last word on the papyrus; the marble bust of a legionary gets the disease, cracks, and is the living face of frame one | WAS IT SMALLPOX?, WE STILL DON'T KNOW FOR SURE. |

All shots with times, beats and captions: `film_full/FILM_PLAN_FULL.md`. Every cut lies on a beat of the song.
```bash
cd film_full && export NODE_PATH=$(npm root -g)
node tools/look.js "film.html#20,24" sheet.jpg "20.5,21.4,22.3" 480 3       # stills on one sheet; #from,to loads only that stretch
bash tools/pieces.sh /tmp/P "0 1 2" 2                                       # renders whole seconds 0, 1, 2 with 2 workers
bash tools/list.sh /tmp/P > /tmp/P/list.txt && bash tools/deliver.sh /tmp/P/list.txt && python3 tools/check_delivery.py
```
The preview is built the same way from `film/` (`tools/render_segments.sh`, `tools/deliver.sh`).

## History notes
The Antonine Plague (named after the family of the emperors Marcus Aurelius and Lucius Verus; "Plague of Galen" after the physician who described it) came to Rome in 166 with the army that returned from the Parthian war. Galen wrote of fever, cough, inflamed throat and a dark, dry rash over the whole body. Most historians think of smallpox; this is not proven. The young man of the film follows a patient whom Galen describes: a rash on the ninth day, on the tenth a cough with which he brought up a scab (Galen concluded an ulcer in the windpipe), on the twelfth he could get out of bed. That is one person's course, not everybody's. His name (Lucius), his trade, his family and Marcus the soldier are invented. The faces show the rash as a drawing, not as a medical picture.

The Greek on Galen's papyrus uses only words of the time for what he describes (plague, fever, thirst, vomiting, ninth day, black rash, ulcer in the windpipe, cough, scab, he got up); it is not a quotation.
Sources for the anatomy: BodyParts3D 4.0, (c) The Database Center for Life Science, licensed CC BY 4.0 (outlines of the section through head, throat and chest; `film_full/tools/anatomy`). This credit line belongs into the video description.
