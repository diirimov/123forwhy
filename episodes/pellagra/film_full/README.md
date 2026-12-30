# PELLAGRA · the full film (62 s)

`../PELLAGRA_FULL_V1_1080P60.mp4` · 1080x1920 · 60 fps · 3720 frames · audio = `../music/full/PELLAGRA_MISSISSIPPI_FEVER_FULL.wav`, untouched (its first 15 s are the approved preview V3). The approved opening V2 (`../film_opening_v2/`) and its MP4 are kept as they were. Brief: `../BRIEF_FULL.md`.

Measured on the delivered file: H.264 High, 60/1 fps, 3720 frames, 62.000 s, 81.1 MB, AAC 333 kb/s, -10.9 LUFS, peak -1.5 dBFS after AAC; audio against the approved WAV: correlation 0.9999 and no lag at 0, 15, 30, 45 and 57 s; no black frames; every sudden change outside the 47 cuts was looked at frame by frame and is a drawn action (the flinch, the sign turning over, the jug, the organs going dark).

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
| 53.73-57.76 | hit on 53.73 | the farmer as dark glass in the evening field: skin, gut and mind go out on three beats; then inside the skin: cells as lamps go dark one by one, golden grains (niacin) come with the blood and light them again | IT WAS PELLAGRA · A VITAMIN B3 DEFICIENCY |
| 57.76-62.00 | last hit on 60.90, toms | he walks out of the corn, well again, past the hats of the others; the composition of the first second; he looks at us; the leaves close the picture and open on frame 0 | 1906-1940 • USA · 3 MILLION CASES · 100,000 DEATHS |

## What the film says and what it does not
- Pellagra is a lack of niacin (vitamin B3) and of the amino acid tryptophan from which the body makes it. Corn is not poisonous: the trouble was a diet of almost nothing but corn (untreated corn holds its niacin in a form the body cannot use). So the film shows *what is missing on the plate*, never corn as a poison; the grains in the skin sequence are the vitamin, not corn.
- Mississippi, 1914-15: the U.S. Public Health Service (Joseph Goldberger and colleagues) changed the food of two orphanages in Jackson: more milk, eggs, beans and meat, less corn. Of 172 children (67 + 105) followed past the first anniversary of their attack, one had it again (https://www.jameslindlibrary.org/?p=1170, https://pmc.ncbi.nlm.nih.gov/articles/PMC2586852). The physician in the film has no name and is not a portrait.
- About 3 million cases and 100,000 deaths in the USA between 1906 and 1940 are the usual estimates.
- The disease takes weeks and months: fast changes on the skin are time-lapse. No gore. "It was contagious" is what people thought.

## Files
- `src/pe_open|dance|outbreak|woman.js` the opening; `pe_house.js` 15-27 s; `pe_fear.js` 27-32 s; `pe_orphan.js` 32-39 s; `pe_table.js` 39-47 s; `pe_diet.js` 47-54 s; `pe_reveal.js` 54-58 s; `pe_final.js` 58-62 s and the loop; `pe_text.js` all captions.
- `src/pe_cast2.js` new people (wife, shopkeeper, mother and children, physician, six orphans, staff), `src/pe_inside.js` rooms, tables, dishes. Model sheets: `lab/cast2.html`, `lab/rooms.html`.
- Checks: `tools/audit.js` (shots tile, captions), `tools/stepcheck.js`, `tools/armflips.js T0 T1`, `tools/qc_film.py FILM.mp4`.

Rebuild: `bash tools/render_segments.sh film.html 3720 OUT 31 && bash tools/deliver.sh OUT FILM.mp4 && python3 tools/qc_film.py FILM.mp4`
