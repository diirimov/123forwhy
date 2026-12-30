# AACHEN 1374 · THE DANCING EPIDEMIC · opening preview V2 (15 s)

`../AACHEN_OPENING_PREVIEW_V2_15S_1080P60.mp4`: 1080 x 1920, 60 fps, 900 frames, 15.000 s, H.264 High + AAC 320k. Sound: `../music/opening_v2/AACHEN_OPENING_V2_15S.wav` (the approved V2 track with a shorter opening and a new narration; from the drop on it is the approved arrangement). Order: `../BRIEF_OPENING_V2.md`. V1 stays as it was in `../film_opening/` and `../AACHEN_OPENING_PREVIEW_15S_1080P60.mp4`; people and history: `../film_opening/FILM_PLAN.md`. **Status: waits for the client's approval; the 60 s film is not started.**

Strictly 2D: everything is drawn on an HTML canvas from code; every frame depends only on its time.

## Why V1 moved like wood, and what replaced it
| V1 | V2 |
|---|---|
| poses came from sine waves: every joint swung at the same even speed | bodies move as real dancers did: directions of the bones, hips and footfalls from motion capture, laid on the beats of this song (as an animator traces filmed movement); the drawing stays ours and 2D |
| one stiff trunk that leaned as a whole | pelvis, ribs, neck and head turn separately; the trunk is drawn between them, bends, twists and folds at the waist |
| arms hung on fixed points | shoulders ride on the ribs, wrists follow the forearm late, fingers open when an arm is thrown and close when it returns |
| skirts were cones drawn over the legs | skirts are nets of threads, solved once: they hang, swing on, are pushed by thigh, knee and shin and lie on the ground |
| feet were placed by formula | a foot that carries weight is fixed to the stones, heel and toe roll, the hips give way when a leg is asked for more than it has |
| faces switched between poses | breath, jaw, lips, brows and eyes each have their own clock (`fcAct`); eyes jump and hold |

Authored on top of the recordings: Liesbeth holds her own wrist, presses her knees down, leans to the fallen man; Agnes' reaching hand; the smith and Ilse meet hand in hand; Bruno's breath, his arm for Liesbeth, his cheek on the stones; every bystander's own reaction. Whoever the camera brushes past in shot 3 clutches both hands to the breast (`hugOv`), so no arm without a body crosses the picture.

## Shots
| Seconds | Music | Picture |
|---|---|---|
| 0.000 | first note, narrator | 1 AGAINST HER WILL: Liesbeth close, weeping; at 0.7 s she catches her own arm, it tears itself up again at 0.95 and 1.22 |
| 1.343 | beat 3 | 2 SHE FIGHTS HER LEGS: bent over, both hands on her thighs; the knees come up all the same, throw her hands off, she loses her balance and is forced into the next step |
| 3.134 | **DROP** (beat 7) | 3 INSIDE: one take. Between two who spin, past Till whose knees fly up, to Agnes who holds out her hand; the camera is lifted away and the whole square dances. AACHEN |
| 8.060 | beat 18 | 4 FOR HOURS: low sun; the smith and Ilse, hand in hand, cannot let go |
| 9.627 | beat 21.5 | 5 Bruno at the end of his breath |
| 11.194 | beat 25 | 6 THE FALL: he reaches for Liesbeth, his hand finds nothing (12.8), a leg gives (13.1), hands and knee on the stones (13.6 to 13.9), he lies (14.3); Liesbeth leans to him with both arms and her legs carry her back |

## Files (`src/`)
| File | What |
|---|---|
| `aa_moves.js` | written by `tools/motion/bake.py`: the movements, 24 samples a beat |
| `aa_move.js` | skeleton at any beat, turning, looking, reaching (`skTurn skLook skHand`), a dancer in one call (`mvMake`), shadows from the body itself |
| `aa_cloth.js` | skirts and hair that lag |
| `aa_cast2.js` | acting (`fcAct`), Agnes, Ilse, Till, Kuno the smith, the couple (`aaPair`) |
| `aa_s1.js` `aa_s2.js` `aa_s3.js` | the shots; `aa_text.js` captions and title; `aa_beats.js` from `tools/make_beats.py` |
| the others | V1's figures, heads, town and light; `aa_fig.js` has the new trunk |

## Build
```bash
export NODE_PATH=$(npm root -g)
python3 -B tools/motion/bake.py        # only to change movements; needs the recordings (see below)
bash tools/see.sh ALL /tmp/sheet.jpg "0,1.2,2.3" 480 3
node tools/measure.js 0 15             # reach of limbs, sliding feet, jumps
bash tools/render_segments.sh film.html 900 /tmp/aa 30
bash tools/deliver.sh /tmp/aa/list.txt && python3 tools/check_opening.py && python3 tools/qc_film.py ../AACHEN_OPENING_PREVIEW_V2_15S_1080P60.mp4
```
Test pages: `lab/move.html` (every movement on a figure), `lab/pair.html`, `lab/hero.html`, `lab/turn.html`, `lab/fig.html`, `lab/town.html`.

## Credits
- Movement: "The data used in this project was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217." (Carnegie Mellon Graphics Lab Motion Capture Database, free to use, also commercially; BVH conversion by B. Hahne, cgspeed; read from the public mirror `una-dinosauria/cmu-mocap`). Which take dances when: `tools/motion/tracks.py`. The recordings themselves are not in this repository.
- Choir in the music: VocalSet (CC BY 4.0), https://doi.org/10.5281/zenodo.1442513
