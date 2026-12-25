# Film source: the opening, 0:00-0:15

Strictly 2D: every picture is painted by code on a canvas, one frame at a time, as a pure function of the time.

| File | What |
|---|---|
| `src/cb_rig.js` | the creature: feathers, body, hands, sleeve, and one head that turns to any side. The doctor's mask is the same head with another skin, so the match cut fits on one curve |
| `src/cb_doc.js` | the doctor from the side, from behind, his glove, his lantern |
| `src/cb_yard.js` | the churchyard under the moon: church, wall, stones, open graves, grass, fog |
| `src/cb_shots.js` | the 18 pictures of the opening |
| `src/cb_text.js` | title and captions |
| `src/cb_beats.js` | the notes of the approved song (kicks, claps, flute, beak) |
| `src/cb_base.js` and the other files | engine frozen from THE LEPROSY CURSE, branch `claude/great-ptolemy-o5p0hu`, commit 73cb677; only the light of the new places and the tempo differ |
| `tools/mix.py` | the approved song with the narrator, untouched, plus 21 very quiet sounds of the pictures |

## Picture and music
| Time | Music | Picture |
|---|---|---|
| 0.00 | the call | the creature leans over the grave, taps with its fingers, draws back; a feather falls |
| 1.20 | "Death" | the feather lands on an empty shroud |
| 1.76, 2.20 | kicks | the lantern finds the second and the third open grave |
| 2.42 | "stealing bodies" | two hands draw a shroud over the wall |
| 3.53 | "graves" | the camera rises: every grave is open |
| 4.41 | the beak alone, 13 strokes | its shadow passes behind two villagers; the shadow's beak opens on every stroke; black on the last sixteenth |
| 5.29 | drop | title; the doctor walks in, one step per kick |
| 7.05 | the call | over his shoulder: the white giant. He starts (7.49), his shoulders sink (7.71), he tilts his head (8.15); on the flute (8.60) it tilts its own |
| 9.26, 9.37, 9.48 | hoo-hoo-HOO | he raises his hand; nod at 9.92; no answer |
| 10.58, 11.02, 11.46, 11.90 | four beats | fingers stop, flame leans away, eye behind the glass, the wet black eye with him inside it |
| 12.78-13.44 | flute | it turns its face to us |
| 13.44-13.88 | flute | and goes on turning, too far |
| 14.11, 14.55, 14.66, 14.77 | flute | leather beak, bone beak, leather, bone |
| 15.000 | the song goes on | plain cut, no ending |

## Rebuild
```bash
export NODE_PATH=$(npm root -g)
python3 tools/mix.py
bash tools/render_segments.sh film.html 900 /tmp/bird 12
bash tools/deliver.sh /tmp/bird ../BIRD_OPENING_PREVIEW_15S_1080P60.mp4 audio/film_mix.wav
```
`tools/same.js` proves that a moment is drawn the same cold and after other frames; `tools/look.js` makes contact sheets.
