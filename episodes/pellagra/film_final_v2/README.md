# PELLAGRA · final V2 (62 s)

`../PELLAGRA_FINAL_V2_1080P60.mp4` · 1080x1920 · 60 fps · 3720 frames · audio = `../music/full/PELLAGRA_MISSISSIPPI_FEVER_FULL.wav`, untouched. A polish pass on `../film_full/` (V1, kept as it was). Brief: `../BRIEF_FINAL_V2.md`.

Delivered file `../PELLAGRA_FINAL_V2_1080P60.mp4`, measured after encoding:

| Check | Result |
|---|---|
| Picture | 1080x1920, H.264 High, 60/1 fps, 3720 frames, 62.000 s, 10.1 Mbit/s, 81.2 MB |
| Frames | every frame rendered from its own time; no identical neighbouring frames, no uneven time steps |
| Audio | AAC 320k 48 kHz; decoded audio is identical to V1 (MD5 `018cc77a585a375426b8be08f4bf8c5b`); -10.9 LUFS, peak -1.5 dBFS |
| Continuity | no one-frame pops, no freezes, no black frames (darkest mean 13/255 at 15.23 s, as in V1) |
| Loop | last frame to first differs by 2.9/255 (V1: 4.1); ordinary steps there are 2.2 and 3.4 |
| Cuts and captions | shot table and caption table identical to V1 (`tools/audit.js`) |

## What changed against V1, and what did not

Not changed: music and narration, story, the 48 shots and their cut times, all captions and their times (`tools/audit.js` prints the same table for both versions), choreography, faces, costumes, rooms.

| time | V1 | final V2 | where |
|---|---|---|---|
| 0.00-2.30 | hands came from the edge of the picture | whole arms: rolled sleeve, elbow, forearm, wrist, hand, one body behind them; the look at his own hands from his own eyes has both forearms and the shirt | `pe_arm.js`, `pe_open.js` |
| 3.58-7.16 | stiff wrists, chest and hips as one block | hips and ribs turn against each other, shoulders go forward with the arm, the elbow never locks, the hand trails and flips over, sleeves, hems and collar come 60 ms after the body. Same step, same beats, same feet | `pe_step.js`, `jf_body.js` |
| 15.22-20.37 | the spoon lay on the hand | the handle in a solved grip: thumb against the side of the index finger, the handle on the middle finger; the tremble goes through wrist and elbow; the spoon dips, stays level, misses, slips out of the opening fingers on the beat | `pe_hold.js`, `pe_house.js` |
| 20.37-26.87 | the step back slid | feet planted (0 cm of slide), the toe lands first, knees and hips take the weight; the hand on the wall is planted too; the wife's hand comes in an arc with a pause before the touch; the lamp swings and its light moves on the floor | `pe_house.js`, `pe_move.js` |
| 44.78-46.57 | plates stuck to flat hands | fingers spread under each plate, the thumb on the rim, elbows at the ribs, the heavier plate sits lower, hips answer | `pe_hold.js`, `pe_table.js` |
| 51.72-53.73 | six children, one movement | everyone has his own timing, depth of knee, size of arms; two begin with the other foot; one is late and catches up; clothes follow | `pe_diet.js`, `pe_step.js` |
| 53.73-55.75 | icons and yellow wires | drawn organs: folded brain with the little brain and stem, liver, stomach with its muscle, small bowel, colon with pouches; arteries that thin out and branch; the glow is a third of what it was | `pe_organ.js` |
| 55.75-57.76 | equal bricks with a flame | a cut through skin as in an atlas: thin scales, flat granular cells, prickle cells with bridges, a tall row with pigment on the wavy border, collagen, capillary loops inside their papillae, vessel walls, discs of red cells and one white cell. Every cell has its own shape and colour; the light in it is its mitochondria. Cells go out and come back at the times of V1 | `pe_derm.js`, `pe_reveal.js` |
| 59.00-62.00 | as the opening | the same corrected arms | `pe_final.js` |
| all outdoor scenes | sky and faces near white-yellow | less bloom and yellow in the brightest tones, clouds and faces have drawing again; mean brightness 3 % lower. Rooms untouched | `pe_land.js`, `pe_base.js` |

**The medical part.** Skin: horny, granular, prickle and basal layer, then dermis; blood stays in the vessels of the dermis, so the vitamin leaves the capillary and wanders up between the cells. Without niacin the cells lack NAD and make too little energy: in the picture their mitochondria go dark. Skin, gut and brain are the three places where pellagra shows (dermatitis, diarrhoea, dementia). The golden grains are a symbol of the vitamin, not its real size.

## Picture, music, captions

| time | music | picture | caption |
|---|---|---|---|
| 0.00-15.22 | the approved 15 s | the opening V2 with the asked corrections: the finger work of the hands, arms and weight in the step, the apple held in the hand and dropped as he sees his skin, the sun from one side, the shadow on her face, the hand at her forehead | as in V2 |
| 15.22 | verse | a farmhouse by lamplight. He folds over a cramp; his wife turns round | THEN CAME DIARRHEA |
| 16.57-19.53 | hit on 17.91 | the spoon shakes, misses his mouth; the picture doubles; the spoon falls on the beat | AND CONFUSION |
| 20.37-26.86 | half time, stop at 25.07 | he feels his way along his own wall; the corridor stretches; a hand touches him: he does not know her and backs away; her face | SOME LOST THEIR MINDS |
| 26.86-32.24 | drums back, toms at 30.7-31.8 | the street opens round him; the shop door shuts on the beat; a mother pulls her children away; shutter after shutter closes with the toms; he stands alone | PEOPLE THOUGHT · IT WAS CONTAGIOUS |
| 32.24-39.40 | new section on 32.24 | the orphans' home; a physician with a magnifying glass at a child's hand; the list with crosses; from the pale children the camera walks through the wall to the healthy staff | MISSISSIPPI, 1914 · THE CHILDREN GOT SICK · THE STAFF DIDN'T |
| 39.40-46.57 | one bowl per beat; roll at 44.8-46.5 | from above: mush, mush, mush, mush; one bowl for four days; **match cut** to the staff's plate; the physician weighs both dishes, faster and faster, until he sees it | THE DIFFERENCE? · WHAT THEY ATE |
| 46.57-53.73 | second peak | milk, eggs, beans; the children eat; a year at one window (four seasons on four beats, twelve calendar pages) while a girl's hands heal; they run out and dance the step of the opening | THEY CHANGED THE DIET · ONE YEAR LATER · ONLY 1 OF 172 RELAPSED |
| 53.73-57.76 | hit on 53.73 | the farmer as dark glass in the evening field: skin, gut and mind go out on three beats; then inside the skin: the living cells go dark one by one, golden grains (niacin) come with the blood and bring the light back | IT WAS PELLAGRA · A VITAMIN B3 DEFICIENCY |
| 57.76-62.00 | last hit on 60.90, toms | he walks out of the corn, well again, past the hats of the others; the composition of the first second; he looks at us; the leaves close the picture and open on frame 0 | 1906-1940 • USA · 3 MILLION CASES · 100,000 DEATHS |

## What the film says and what it does not
- Pellagra is a lack of niacin (vitamin B3) and of the amino acid tryptophan from which the body makes it. Corn is not poisonous: the trouble was a diet of almost nothing but corn (untreated corn holds its niacin in a form the body cannot use). So the film shows *what is missing on the plate*, never corn as a poison; the grains in the skin sequence are the vitamin, not corn.
- Mississippi, 1914-15: the U.S. Public Health Service (Joseph Goldberger and colleagues) changed the food of two orphanages in Jackson: more milk, eggs, beans and meat, less corn. Of 172 children (67 + 105) followed past the first anniversary of their attack, one had it again (https://www.jameslindlibrary.org/?p=1170, https://pmc.ncbi.nlm.nih.gov/articles/PMC2586852). The physician in the film has no name and is not a portrait.
- About 3 million cases and 100,000 deaths in the USA between 1906 and 1940 are the usual estimates.
- The disease takes weeks and months: fast changes on the skin are time-lapse. No gore. "It was contagious" is what people thought.

## Files
- `src/pe_open|dance|outbreak|woman.js` the opening; `pe_house.js` 15-27 s; `pe_fear.js` 27-32 s; `pe_orphan.js` 32-39 s; `pe_table.js` 39-47 s; `pe_diet.js` 47-54 s; `pe_reveal.js` 54-58 s; `pe_final.js` 58-62 s and the loop; `pe_text.js` all captions.
- `src/pe_cast2.js` new people (wife, shopkeeper, mother and children, physician, six orphans, staff), `src/pe_inside.js` rooms, tables, dishes. Model sheets: `lab/cast2.html`, `lab/rooms.html`.
- New in V2: `pe_arm.js`, `pe_hold.js`, `pe_derm.js`, `pe_organ.js`; labs `lab/grip.html`, `lab/plate.html`.
- Checks: `tools/audit.js` (shots tile, captions), `tools/stepcheck.js`, `tools/slide.js T0 T1` (planted feet), `tools/jump.js T0 T1` (one-frame twitches of any joint), `tools/armflips.js T0 T1`, `tools/qc_film.py FILM.mp4`.

Rebuild: `bash tools/render_segments.sh film.html 3720 OUT 31 && bash tools/deliver.sh OUT FILM.mp4 && python3 tools/qc_film.py FILM.mp4`
