# PELLAGRA · opening preview V2 (15 s)

`../PELLAGRA_OPENING_PREVIEW_V2_15S_1080P60.mp4` · 1080x1920 · 60 fps · 900 frames · audio = the approved V3 WAV, untouched. V1 (`../film_opening/`) is kept as it was. Brief: `../BRIEF_OPENING_V2.md`.

| time | music | picture | caption |
|---|---|---|---|
| 0.00 | "In America" | the farmer looks at one hand, then the other; about 0.6 s he understands: brows up, pupils wide, lips open, he shrinks back, the fingers tremble | IN AMERICA |
| 1.34 | "mysterious disease" | what he sees: the fingers bend one after another, the patches get darker and drier | A MYSTERIOUS DISEASE |
| 2.24 | "a hundred" | his eyes | KILLED A HUNDRED … |
| 2.69 | "thousand people" | the camera backs out of the corn: everybody looks at their hands | … THOUSAND PEOPLE |
| 3.58 | **drop** | the step: stomp right, heel, toe behind, step left, knee up with a slap, breath | THE AMERICAN SOUTH |
| 5.37 | harp answer | boots: heel, toe, stomp; the shoe bends at the ball | EARLY 1900s |
| 6.27 | half bar | from the knees up; the corn closes the picture | |
| 7.16 | slide call | the woman sees her own hand and loses her grip on the basket | THOUSANDS FELL SICK (7.66) |
| 8.28 | beats 10.5-12 | the apple hits the ground on the beat (8.51), rolls to his boot, he reaches down | |
| 8.96 | harp answer | he comes up with it and sees his skin; a passer-by closes the picture | |
| 9.85 | bar | a man sinks at a post, the doctor reaches him | |
| 10.75 | slide call | the woman comes out of the porch | IT ATTACKED THE SKIN |
| 11.64 | half bar | her hand touches the collar bone, it burns, the fingers lift, then settle | |
| 12.54 | harp answer | three days pass, the skin darkens; she squints, turns away, the arm goes up; cut in the movement | SUNLIGHT MADE IT WORSE |

**New in V2**
- `src/pe_step.js` (`peStep`): the dance as key poses for feet, hips, ribs, shoulders, head and arms (bone angles, so limbs keep their length), with a periodic monotone cubic between them. Each dancer has a lag, a size, a look. `lab/step.html` and `tools/stepcheck.js` test it (foot slide, limb reach).
- `src/jf_body.js`: a spine that bends sideways, hips and shoulders that tilt, a shoe that bends, braces that swing.
- `src/pe_skin.js`, `src/pe_neck.js`: patches with healthy islands, brown and red pigment, dry scale; the backs of the hands; a broad uneven collar at the base of the neck (Casal's collar) thinning into the open neckline.
- `peHand(..., { fade })`: a drawn hand melts into the forearm behind the wrist, so no line crosses it like the edge of a glove. `poFing`: single fingers.
- `src/pe_outbreak.js`: the apple chain. `src/pe_woman.js`: touch and sun reaction.

Real pellagra takes weeks: the fast changes are time-lapse, not a sudden infection. No gore.

Rebuild: `bash tools/render_segments.sh film.html 900 OUT 18 && bash tools/deliver.sh OUT FILM.mp4 && python3 tools/qc_film.py FILM.mp4`
