# Film source: THE BIRD THAT COLLECTED THE DEAD, 67.000 s

Strictly 2D: every picture is painted by code on a canvas, one frame at a time, as a pure function of the time.

| File | What |
|---|---|
| `src/cb_rig.js`, `src/cb_rig2.js` | the creature: feathers, body, hands, sleeve, wing, and one head that turns to any side. The doctor's mask is the same head with another skin, so the match cuts fit on one curve. The glass eye, the carried shroud, the human hand |
| `src/cb_doc.js` | the doctor from the side, from behind, his glove, his lantern |
| `src/cb_yard.js`, `cb_set2.js`, `cb_set3.js` | places: churchyard by night and at dawn, village, library, painted page, the doctor's table; mountains, rings in the ice, the photograph |
| `src/cb_shots.js` | 0:00-0:15, 18 pictures, approved and unchanged |
| `src/cb_shots2.js` | 0:15-0:33, 17 pictures |
| `src/cb_shots3.js` | 0:33-1:07, 23 pictures |
| `src/cb_text.js`, `cb_text2.js` | title and captions |
| `src/cb_beats.js` | the notes of the approved song (kicks, claps, flute, beak) |
| `src/cb_base.js` and the other files | engine frozen from THE LEPROSY CURSE, branch `claude/great-ptolemy-o5p0hu`, commit 73cb677; new lights and grades, a lighter band behind captions on snow |
| `tools/mix.py` | the approved song with the narrator, untouched, plus quiet sounds of the pictures (24 dB under the song on average); `full` makes the 67 s mix |
| `lab/cover.html` | the cover |

## Picture and music
| Time | Music | Picture |
|---|---|---|
| 0.00-15.43 | see the approved opening | grave, thief, shadow, title, the greeting, the turned head, two beaks |
| 15.43 | kick | behind the glass he understands |
| 16.31, 16.43, 16.53 | hoo-hoo-HOO | it bends down to him in three steps |
| 17.63, 18.95 | answer, violins | he falls back, the lantern rolls, a storm of feathers, dark |
| 19.39 | the call, quiet | dawn; one feather still in the air |
| 21.16, 22.04-22.70 | | he lifts it by the quill; the same feather in every pit, one row per note |
| 23.14, 23.26, 23.80, 24.24 | low strings | accusing arms; the gravedigger is taken and pulled down |
| 24.91, 25.02, 25.34 | | the widow is pulled from the grave in three tugs |
| 26.01 | violins fly up | his proof flies away and becomes pages |
| 26.45 | the organ | the book opens and gives light |
| 29.31, 29.43, 29.53 | three knocks | the painted bird turns its head |
| 31.19, 31.74 | | painted doctors bow; painted beak, his own mask, one curve |
| 32.84, 32.96, 33.06 | three knocks | three holes of the strap |
| 33.50-39.45 | flute, half a bar later the low voice | it steps, half a bar later he steps; the same tilt, the same arm, his boot in its print |
| 40.11-40.55 | silence, clack, clack | it has turned round |
| 40.55 | drop 2 | the rings; light runs outwards, one ring per beat |
| 44.96, 45.30 | bell, tapping | something moves in the hand; a feather |
| 45.84-46.72 | the tapping runs | hand after hand; it holds his finger |
| 47.61 | the shell cracks | the empty nest; his shadow fits; the other shadow comes |
| 49.81, 49.93, 50.03 | hoo-hoo-HOO in F major | the creature raises its hand exactly as he did at 9.26, 9.37, 9.48, in the same picture |
| 51.57-52.23 | warm strings | the wing opens |
| 53.34-54.00 | the tender notes | one finger lifts his hat; a tear |
| 54.99-55.76 | major turns into minor | the wing closes in five steps; the lantern falls and is out at 55.98 |
| 56.42-58.63 | six blows | 1348, 1500, 1700, 1900, 2000, 2027 |
| 59.07 | the beak alone | a shut eye in the ice; it opens in the silent sixteenth |
| 59.95 | drop 3 | the photograph |
| 62.15, 62.27, 62.37 | hoo-hoo-HOO | it looks at us |
| 62.59, 63.15 | the man's voice breaks into the bird's | under the feathers: the mask, his eye; a white lid |
| 63.91-65.02 | both call | on every peak another one sits up |
| 65.57-66.56 | the last line | cracks run through the snow as through a shell; still; one feather falls, to frame 0 |

## Rebuild
```bash
export NODE_PATH=$(npm root -g)
python3 tools/mix.py full
bash tools/render_segments.sh film.html 4020 /tmp/bird 54
MAXR=10800k bash tools/deliver.sh /tmp/bird ../THE_BIRD_THAT_COLLECTED_THE_DEAD_1080P60.mp4 audio/film_mix_full.wav
```
`tools/same.js` proves that a moment is drawn the same cold and after other frames; `tools/look.js` makes contact sheets. The opening preview is `python3 tools/mix.py` with 900 frames.
