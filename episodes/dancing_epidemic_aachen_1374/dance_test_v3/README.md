# AACHEN 1374 · DANCE TEST V3 (6 s): one dance, one rhythm

`../AACHEN_SYNCHRONIZED_DANCE_TEST_V3_6S_1080P60.mp4`: 1080 x 1920, 60 fps, 360 frames, 6.000 s. Order: `../BRIEF_DANCE_TEST_V3.md`. Sound: `music/AACHEN_V2_DROP_6S.wav`, six seconds of the approved V2 without the narrator, from its drop, sample for sample (3 ms ramps at the two cut ends). One take, a frame that does not move, no captions. V1 and V2 of the opening are untouched. **Status: waits for the client's approval; the opening is not rebuilt yet.**

## What made V1 and V2 look like cardboard puppets
1. **Drawing.** A body was a barrel with tubes stuck into it: a hard corner where the sleeve met the chest, arms of one width, box shoulders, one shadow line always at the same place. However good the movement, the parts turned against each other like cut-outs.
2. **Movement.** V1: sine waves. V2: recordings of dozens of different dancers, cut, stretched to the beat and joined; arms bent afterwards to reach a target. No single dance, no reason for the next step, weight lost at every join.
3. **Cloth** was pushed in at the legs and its shading smeared across strips.

## What is new
| File | What |
|---|---|
| `motion/dance.py` | THE DANCE. Authored: where each foot stands on which count, 17 full-body key poses and breakdowns, places the free foot goes through. Computed: the way between them, for a body of 34 weights that must obey what a real one obeys: free fall and no turning out of nothing in the air, pressure inside the standing foot on the ground, little force in arms, neck and back, so that they swing, lag and settle |
| `motion/cast.py` | the same dance solved for five bodies: LIESBETH full, BRUNO heavy, low, bent, TILL thrown about by it, AGNES a little small, ILSE smooth. Same counts, same landings |
| `motion/halts.py` | finds a hand or foot that stops in the middle of its way and starts again (that read as a mechanical jerk in the first render) |
| `motion/export.py`, `view.py` | to `film/src/dt_moves.js`; sheets of stick figures to look at |
| `film/src/dt_body.js` | the body drawn anew: trunk and both shoulders are one outline, melted together for every picture and traced, so a lifted arm pulls the bodice with it; arms and legs swell and taper and bend round; flat shade shapes with a brush edge; new shoes; shade on skirts as clean shapes |
| `film/src/dt_move.js` | the dance at any count, cloth, hair with a delay from root to tip, hands |
| `film/src/dt_shot.js` | the frame, the five people, their faces |
| the rest | V2's town, heads, faces, light |

## The dance (count 1 = 0.000 s, a count = 60/134 s, phrase 3.582 s)
| Count | Feet | Body |
|---|---|---|
| 1 | step to the side | hips go first, ribs and hands still behind, heads turn into the way |
| 2 | the other foot closes | the ribs turn on, one arm arrives across the body, the other opens |
| & | | everything gathers and sinks |
| 3 | spring | push through the back into the elbows, arms open low and wide |
| 4 | land on one foot, the other knee swings in | knees give, hands float down later, the skirt settles last |
| 5, 6 | the same to the other side | upper body turns further |
| 7 | spring | one arm rises in a round bow over the head, the other lies on the air |
| 8 | land on the other foot | and back into the opening pose |

Measured (`node tools/dtcheck.js`): a standing foot moves at most 0.1 cm a picture; all five land within 0.02 of a beat of counts 1, 2, 5, 6 and touch the stones 0.03 to 0.04 s before 4 and 8, so that the weight arrives on the beat; legs never stretched beyond 0.98; no arm changes its place in the drawing order.

## Build
```bash
export NODE_PATH=$(npm root -g); pip install jax
cd motion && OUT=. python3 cast.py && python3 export.py lies=d_lies.npz bruno=d_bruno.npz till=d_till.npz agnes=d_agnes.npz ilse=d_ilse.npz
cd ../film && bash tools/see.sh ALL /tmp/sheet.jpg "0,0.45,1.12" 480 3
node tools/dtcheck.js && bash tools/render_segments.sh film.html 360 /tmp/aa 12 && bash tools/deliver.sh /tmp/aa/list.txt
```
Choir in the music: VocalSet (CC BY 4.0), https://doi.org/10.5281/zenodo.1442513. No recorded movement is used in V3.
