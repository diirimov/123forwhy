# YELLOW FEVER — THE YELLOW DEATH (1793) · V2 (visual overhaul)

Final film: [`../YELLOW_FEVER_V2_FINAL_1080P60.mp4`](../YELLOW_FEVER_V2_FINAL_1080P60.mp4). It is 1080×1920, 60 fps, 60.0 s, H.264 with AAC 48 kHz.
V1 is untouched in [`../film/`](../film/) and [`../YELLOW_FEVER_FINAL_1080P60.mp4`](../YELLOW_FEVER_FINAL_1080P60.mp4).

## What changed from V1
- **Painted sets.** Every location is built as a 3-D scene with a real camera (perspective-correct walls, floors and ceilings), then baked and passed through a brush-stroke painter (`tools/paintify.py`). The sets are:
  - the street (day, dusk, abandoned);
  - the Wrens' home (day, night, morning, relapse);
  - the wharf and its ship;
  - the High Street market shed;
  - the Bush Hill ward;
  - the potter's field;
  - the river skyline (gold and black).

  Buildings are individually specified: brick bonds, shutters, signs, shops and goods. Actors stand in the same camera space, so they sit on the floor at the right scale.
- **Characters.** A new rig (`src/rig.js`, `head.js`, `hair.js`) with:
  - real proportions, hands with poses, costumes with folds, and hair masses;
  - an expression system with fever channels: jaundice, sweat, heavy lids, tears;
  - breathing, blinking, weight shift, and walk cycles locked to the beat.
- **The mosquito** (`src/mosquito.js`) is an *Aedes aegypti* with:
  - banded legs and a white lyre on the thorax;
  - veined iridescent wings with motion blur;
  - a proboscis that pierces, and an abdomen that fills with blood.

  It is shot as a macro on a sleeping arm.
- **Colour script.** There is no global yellow filter; each section has its own grade (`LOOKS` in `src/stage.js`):

  | Section | Look |
  |---|---|
  | Opening | Gold and dark |
  | Port and market | Warm day |
  | First infection | Sickly yellow-green |
  | Hospital | Cold shadows with candlelight |
  | Recovery | Soft morning light |
  | Relapse | Contrast with yellow highlights |
  | Abandoned city | Blue-green with amber |
  | Finale | Gold and black |

## The story (one family, readable without words)
The Wrens are a **fictional composite family**: Thomas, a cooper; Hannah, his wife; Mary, their daughter. The historical frame is real: the port, the cannons and tar fires, bloodletting, the Bush Hill hospital, the exodus, and the toll of roughly 5,000 dead, about one in ten Philadelphians.

| Time (s) | Shot |
|---|---|
| 0–2.6 | Gold macro: the mosquito lands on Thomas's sleeping arm and bites on the knock-knock (1.50 / 1.61) |
| 2.6–3.4 | It lifts off, heavy with blood |
| 3.4–5.1 | Cannon drop: the city in gold, "PHILADELPHIA · 1793" |
| 5.1–6.9 | The wharf: Thomas rolls a barrel; Mary runs to him |
| 6.9–8.6 | The market: Hannah buys apples, coin on the knock (8.36) |
| 8.6–10.3 | Rain barrel: larvae; an adult hatches on the mosquito motif (9.86) |
| 10.3–12.0 | The swarm; Thomas slaps his neck on the clap |
| 12.0–13.7 | First fever: he wipes his brow, the street swims |
| 13.7–15.4 | Supper; his spoon falls on the knock (15.0); the trembling hand |
| 15.4–17.1 | Yellow eyes; Hannah's hand on his brow |
| 17.1–20.6 | Mary runs for the doctor; the doctor takes his pulse |
| 20.6–22.1 | Tar fires and the cannon |
| 22.1–24.0 | Bloodletting (stylised); Hannah turns away |
| 24.0–27.4 | The doctor's doubt; rack focus to the mosquito on the candlestick |
| 27.4–30.9 | Bush Hill ward; the swarm at the window |
| 30.9–34.3 | The fever breaks, with a freeze on the stop (33.86) |
| 34.3–37.7 | B♭ "false hope": morning sun, Mary hugs him; mosquitoes on the sill, his smile fades |
| 37.7–39.4 | Relapse (cannon): convulsions, Hannah's scream |
| 39.4–41.1 | Neighbours slam their shutters, one per kick |
| 41.1–45.6 | Exodus: "THE CITY WAS TERRIFIED" |
| 45.6–48.9 | The dead cart; Mary at the window |
| 48.9–51.4 | The grave at dusk |
| 51.4–57.6 | "THE KILLER WAS TINY": the mosquito over the black skyline, then resting on the sill |
| 57.6–60 | "1 IN 10 PHILADELPHIANS DIED · 1793" |

## Audio
The approved soundtrack with the spoken intro (`assets/audio/mix_with_narration.wav`, identical to V1's mix) is used unchanged. The narration only ducks the music while it speaks.

## Build
```
bash tools/pp.sh street day      # (etc.) bake + paint a set → assets/baked/*.png; then convert to .webp
bash tools/render_segments.sh index.html 3600 /tmp/render 8
ffmpeg -f concat -safe 0 -i /tmp/render/list.txt -i assets/audio/mix_with_narration.wav -map 0:v -map 1:a -c:v libx264 -preset slower -crf 19 \
  -maxrate 10M -bufsize 20M -pix_fmt yuv420p -profile:v high -r 60 -c:a aac -b:a 320k -ar 48000 -movflags +faststart ../YELLOW_FEVER_V2_FINAL_1080P60.mp4
```
Page contract: `window.ready`, `window.renderFrame(t)` on `<canvas id="c">` (Chromium via Playwright).

## Source
| Path | Contents |
|---|---|
| `src/core.js`, `paint.js` | Clock, textures, cel shading, ink |
| `src/head.js`, `hair.js`, `cast.js`, `rig.js` | Characters |
| `src/mosquito.js` | The mosquito |
| `underpaint/lib.js`, `sets.js`, `sets2.js` | Set construction (camera model, buildings, props) |
| `tools/bake.js`, `pp.sh`, `paintify.py` | Bake and paint the sets |
| `src/stage.js` | Set layers, view and parallax, actors, effects, grading, captions |
| `src/shots.js` | The 31 shots, timed to `src/beat_map.js` |
