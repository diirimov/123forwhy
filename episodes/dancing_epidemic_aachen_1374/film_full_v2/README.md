# THE DANCING EPIDEMIC OF AACHEN, 1374: the full film, V2

`../AACHEN_FULL_V2_1080P60.mp4` (60.000 s, 1080 x 1920, 60 fps). Order: `../BRIEF_FULL_FILM_V2.md`. Plan: `FILM_PLAN.md` (V2), `FILM_PLAN_V1.md` (engine rules). V1 stays as it was: `../film_full/`, `../AACHEN_FULL_V1_1080P60.mp4`.
Not touched: soundtrack (`../music/full/AACHEN_FULL_SOUNDTRACK_V2.wav`), narration, story, captions and their times (`film/src/aa_text.js`), designs of the people, the dance (`film/src/dt_moves.js`).

## What is new
| Seconds | Scene | V1 | V2 | Files |
|---|---|---|---|---|
| all | light of the town | noon, blue sky, orange light, pink stones | storm clouds in three moving banks, a wandering gap of pale sun, cloud shadows, haze between the rows of houses, old dark roofs, dark damp stones of which no two are alike; every colour of the town and of the clothes repainted one by one (`tools/mute.py`), no filter over the picture | `aa_mood.js`, `aa_town.js`, `mk_set.js`, `aa_people.js`, `aa_dance.js` |
| all | faces and bodies | even light, some gloss | painted shade under brows, in the sockets, under nose, lip and chin, of the hair on forehead and temples, of arms and head on the dress; gloss halved | `kp_face.js`, `aa_hero.js`, `aa_head.js`, `dt_body.js`, `gs_hand3.js` |
| 0.0-3.1 | hook | sad face | fear: brows up and together, wide lids, trembling lower lip, short breaths that lift the shoulders, small tears; the others further out of focus | `aa_s1.js` |
| 3.1-8.1 | dance | far camera, rows | nearer and lower camera, people in knots with gaps, of all sizes and ages; feet still land together | `aa_s2.js`, `aa_full.js` (dnKnots) |
| 8.1-13.0 | hours | orange overlay | the shadow of the western houses grows over the square and climbs the far fronts, last light above it, longer shadows of the people, darker sky; she tires | `aa_s3.js`, `aa_mood.js` (mdHour) |
| 13.0-19.3 | inside the body | torn edge of the leg, glowing vessels | cloth, skin, fascia and muscle fade over each other up the limb; the calf shortens and bulges before every landing; atria, apex, wall and base of the heart move one after the other round the drum; the diaphragm flattens, ribs swing out; one light from upper left in dark burgundy | `an_*.js` |
| 19.3-25.1 | collapse | mechanical fall | toe catches, stumbling step, knees, hands, one hand slips, the chest strikes on beat 55, one breath. Solved as a body with weight (MuJoCo, offline, `tools/f5_fall/`); LIESBETH reaches for him and cannot stop dancing | `aa_s5.js`, `f5_*.js` |
| 25.1-30.0 | pain, cloth | stiff arms, hands beside the cloth | one forearm across the belly, the fist twists the shirt; the strip is held at both ends, goes round behind him from hand to hand and is pulled tight on beats 62, 63 and 65 | `aa_s6.js`, `an_belly.js`, `f5_*.js` |
| 30.0-38.1 | sea of blood, back to the stones | dress held up like an apron, looking down at the shoes, jump with a raised skirt | the foot breaks the surface: crown, rings, streams, a soaked hem; she flees to one side, one hand in the cloth, the great wave behind her; on beat 81 the same body lands on dry stones, nine beats after the sea the same foot comes down in the same place and nothing splashes | `sb_*.js` |
| 38.1-43.9 | priests, church | | nearer; every flame flickers on its own and leans when somebody passes, the glass light wanders, the shadows grow horns out of the human shapes and lose them again | `ch_*.js` |
| 43.9-50.2 | map, Cologne | bright paper, cut-off names, a carpet of heads | dark, folded, stained parchment on oak, names on ribbons; a small picture at Cologne grows into the square itself; 24 companies with lanes between them in five depths, onlookers, one kneeling, a mother with her child | `mp_*.js` |
| 50.2-56.0 | flood, brain | bright glowing nerves | rain on water, roofs and people, rain veils between the houses; thin amber fibres that never hide the folds; the profile is LIESBETH's; the end turns to the blue of the night | `fl_s10.js`, `an_brain.js` |
| 56.0-60.0 | night, loop | cut from night to noon | the camera goes to her eyes, the lids fall and a shadow passes over her face on the last stroke; in that dark the film begins again: eyes, head and light come back from the same place in the picture and run into frame 0 | `aa_s11.js`, `aa_s1.js`, `aa_full.js` (s11Pass) |

## Make it again
```bash
cd film && npm root -g >/dev/null && python3 tools/render_parts.py /tmp/pf 0 60 4      # pieces of about a second, about an hour and a half on 4 cores
python3 tools/render_parts.py /tmp/pf list && bash tools/deliver_full.sh /tmp/pf/list.txt ../../AACHEN_FULL_V2_1080P60.mp4
python3 ../check_full.py ../../AACHEN_FULL_V2_1080P60.mp4
```

## What is documented, what is opinion, what is staging
| In the film | Source |
|---|---|
| Aachen, summer 1374; danced for hours until they fell from exhaustion | Hecker, The Dancing Mania, ch. 1 (transl. Babington) |
| "for half a day" | Limburg Chronicle (Tilemann Elhen von Wolfhagen, ed. Wyss, MGH Deutsche Chroniken 4,1). Caption by the client; the passage itself could not be opened from here, Hecker says "for hours together" |
| pain, a cloth bound tightly round the waist | Hecker: "swathed in cloths bound tightly round their waists". A practice of the time, shown as such |
| visions: a sea of blood, leaping | Hecker: "as if they had been immersed in a stream of blood, which obliged them to leap so high" |
| thought to be possessed; priests, churches | Hecker (Liège, exorcisms) |
| Liège, Trier, Cologne | Hecker; chronicles of the Rhine and Moselle. The map shows places, no route of infection |
| more than 500 dancers in Cologne | Limburg Chronicle and Hecker: "more than five hundred" |
| the flood of the Rhine in 1374 | called the largest on the Lower Rhine in a thousand years (Herget and Meurs 2010; Ngo and others 2023, Journal of Hydrology) |
| extreme stress, mass psychogenic illness | Waller, A Forgotten Plague (a modern explanation; the film says "one theory" and puts a question mark) |
| the exact cause remains unknown | no agreement among historians |

Staging of our own: that all do the same step in time, all named people, the night scene. The views inside the body show normal answers to long effort, no diagnosis of the dancers.

## Credits to put under the video
- Choir: derived from VocalSet (Wilkins, Seetharaman, Wahl, Pardo 2018), CC BY 4.0, https://doi.org/10.5281/zenodo.1442513
- Anatomical drawings: traced from BodyParts3D 4.0, (c) The Database Center for Life Science, CC BY 4.0

## Checked on the delivered file (`check_full.py`)
H.264 High, 1080 x 1920, 60/1, 3600 frames, none equal to the one before; 60.000 s; 93 MB; AAC 48 kHz stereo, -10.8 LUFS, peak -2.2 dBFS, no offset against the master. Every cut falls on a beat (the one at 57.10 s on a half beat) within one frame. Pulse of the silent picture in the dance scenes 132 to 134 BPM (music 134). Last frame to first: an ordinary step of the movement.
Not checked: by ear, at playback speed, or by a physician.

## Build
```bash
export NODE_PATH=$(npm root -g)
python3 make_beats.py                                  # the finished music as numbers for the picture
cd film && python3 tools/render_parts.py /tmp/aa 0 60 4 && python3 tools/render_parts.py /tmp/aa list
bash tools/deliver_full.sh /tmp/aa/list.txt            # joins, lays the music under it, checks the file
```
