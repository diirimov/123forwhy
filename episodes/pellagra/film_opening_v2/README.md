# PELLAGRA · opening preview V1 (15 s)

`../PELLAGRA_OPENING_PREVIEW_V1_15S_1080P60.mp4` · 1080x1920 · 60 fps · 900 frames · audio = the approved V3 WAV, untouched.

| time | music | picture | caption |
|---|---|---|---|
| 0.00 | "In America" | the farmer in the corn, both hands up, the backs already red; he turns them to his face | IN AMERICA |
| 1.34 | "mysterious disease" | what he sees: weeks of sun pass over the backs of his hands | A MYSTERIOUS DISEASE |
| 2.24 | "a hundred" | his eyes; behind him a woman looks at her own hands | KILLED A HUNDRED … |
| 2.69 | "thousand people" | the camera backs out of the corn: everybody holds up the same hands | … THOUSAND PEOPLE |
| 3.58 | **drop** | the farm, the corn sweeps open, he dances forward, the others behind him | THE AMERICAN SOUTH |
| 5.37 | harp answer | boots: heel, toe, stomp | EARLY 1900s |
| 6.27 | second half of the bar | from the knees up: step, cross, clap; the corn closes the picture | |
| 7.16 | slide call | out of the corn into the town: basket, cart, he looks at his hands | A MYSTERIOUS DISEASE |
| 8.96 | harp answer | a man holds on to a post, his knees give way | |
| 9.85 | bar | the doctor; they show him their hands | |
| 10.75 | slide call | the woman comes out of the shadow of the porch | IT ATTACKED THE SKIN |
| 11.64 | half bar | she touches the back of her hand | |
| 12.54 | harp answer | Casal's necklace gets darker day by day; she raises an arm against the sun, cut in the movement | SUNLIGHT MADE IT WORSE |

**The dance (`src/pe_move.js`, `peDance`)**: bar A heel out, toe behind, stomp, other side; bar B step, cross behind, clap, back. Feet are contacts in the world; the hips travel over them; ribs, arms, head answer later. Each dancer has a delay, a size and an arm style of his own.

**The disease**: redness, then darker, dry, scaling skin with a sharp edge, the same on both hands (`src/pe_skin.js`); the band round the neck (`src/pe_neck.js`). Real pellagra takes weeks: the fast changes are time-lapse (moving shadows), not a sudden infection. No gore.

**Files**: `scripts.js` load order · `src/pe_*` this film · the other `src/*` shared figure engine, copied from the Italian Hall film · `lab/` test pages. For the 62 s film add `pe_<part>.js` to `PE_PARTS`.

Rebuild: `bash tools/render_segments.sh film.html 900 OUT 18 && bash tools/deliver.sh OUT FILM.mp4 && python3 tools/qc_film.py FILM.mp4`
