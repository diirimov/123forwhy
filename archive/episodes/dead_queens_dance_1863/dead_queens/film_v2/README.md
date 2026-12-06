# THE DEAD QUEEN'S DANCE — Madagascar 1863 (animated short) · V2

Final film: [`../THE_DEAD_QUEENS_DANCE_V2_FINAL_1080P60.mp4`](../THE_DEAD_QUEENS_DANCE_V2_FINAL_1080P60.mp4)
The V1 film and its source stay unchanged in `../backup_film_v1/` and `../film/`.

## What changed in V2

- **New dancer body** (`src/mg_body.js`). The pelvis shifts and tilts. The ribcage counter-shifts and counter-tilts. Everyone has IK knees, and bare feet roll heel to toe. Limbs are tapered and smooth. Women wear calf-length dresses whose hems ride on the knees. The lamba is cloth: worn, held out like wings, or over the head. One spring pass gives follow-through to the skirt, the lamba ends, the hands, the head, beads and earrings.
- **New choreography engine** (`src/mg_dance.js`). Feet are planted and move only in the air. The weight passes over the standing foot after each contact. The knees absorb the landing, and the arms run late (overlapping action).
  - Styles: trance sway, tremble, kitsika stamp, lamba wings with turns, whirl, possessed frenzy, clap step-touch, procession march, exhausted, unison.
- **Emotional arc**. Face presets run confusion → fear → trance → frenzy → exhaustion, with anger, contempt and awe for the court. Rasoa's sister reaches for her. Watchers recoil, point and cover their mouths, then catch the dance one by one on the woodblock hits.
- **The queen**. Hollow, shadowed eyes with cold pinpoints that flare on the bells. No smile. She glitches on the bells. Smoke threads run from her fingers to the dancers (shown as what the believers said).
- **Crowds**. Every crowd row is made of real dancers in depth rows. Far rows are fogged silhouettes, and wall shadows are translucent.
- **Politics without words**:
  - The council turns on the king one clap at a time while he holds the charter he signed with the Europeans.
  - The guards' spears cross in front of him.
  - The crown falls, and his widow's hand takes it (Rasoherina succeeded him in May 1863).
- **Richer sets**. A palace interior with rosewood pillars, rafters, silk drapes and lamps. A dusk village, a fire and a dancing ring behind every musician.
- **New finale**:
  - An overhead spiral of dancers around a bonfire; it reverses on the B7 twist and every arm goes up.
  - The colossal queen behind the Rova, with crowds streaming up the hill.
  - Canon rows at street level.
  - A crane up her body to her eyes under the title.
  - A different freeze-frame on each stop-time hit.
  - On the last E the dancers sink to the ground, spent; her light goes out into dawn grey.
1080×1920, 60 fps, 64.962 s (3898 frames), H.264 + AAC 48 kHz. 

## The music is the approved track, unchanged

The soundtrack is `../THE_DEAD_QUEENS_DANCE_V2.wav`, exactly as approved. Nothing in it was regenerated, rearranged or remixed.
The only addition is the opening narration, laid on top of it by `tools/mix_film.py`:

- The music is dipped by 4 dB only while the voice speaks (0.14–3.52 s).
- From 3.601 s on, the film's audio is sample-identical to the approved WAV.
- Voice: Kokoro TTS, voice **bm_george** (deep, older British male), speed 1.25.
  "In 1863, Madagascar danced for its dead queen." It lasts 3.38 s.
- The word "queen" lands on the fiddles' answer at 3.16 s. The voice ends before the groove kick at 3.61 s.

## How the picture follows the music

`tools/score_events.py` re-runs the composition code and logs every note the score placed (kick, clap, tabor, shaker, woodblock, toms, bells, cymbals, bass, lute, recorder, shawm…).
`tools/make_beatmap.py` turns these into `src/beat_map.js`, adding loudness envelopes measured from the stems. It also checks the events against the audio onsets.
See `BEATMAP.md` for the details.

| Sound | What it drives on screen |
|---|---|
| Kicks | Footfalls and stamps (knee lifts land on the kick), crowd bounce, camera punch |
| Claps | Clapping, elders' reactions, ministers' gestures |
| Woodblock 3-3-2 | Rasoa's first steps; the dancers joining one by one |
| Shaker 16ths | Trembling hands; the kaiamba rattle |
| Recorder notes / "pings" | Arms lifting the lamba like wings; sodina fingers |
| Lute notes | Valiha plucks |
| Bells | The ghost's eyes flare; chapter cuts |
| Drops and impacts | The coronation, DROP 2, the F-minor climax, the FINAL |
| Tom fills / stop-time hits | Quick cuts; the dancers freezing on each hit of the last bar |

## Story (dramatised; the supernatural is shown as what people believed)

| Time (s) | Scene |
|---|---|
| 0 – 3.6 | Hook: a night crowd dances below the ghostly queen; the camera pushes in to her face |
| 3.6 – 7.2 | Ranavalona I on her throne → funeral with the red silk lamba mena → the tomb sealed |
| 7.2 – 12.6 | Radama II crowned; foreign visitors welcomed; the elders troubled |
| 12.6 – 19.8 | Whispers; the smoke takes the queen's shape (their belief); faces look up |
| 19.8 – 25.3 | In the market, Rasoa trembles; her feet catch the rhythm, then her arms; others join |
| 25.3 – 30.7 | The musicians: hazolahy drum, sodina flute, valiha, kaiamba |
| 30.7 – 37.9 | Village to village; DROP 2: a packed street; rings around a fire; the terraces |
| 37.9 – 45.1 | The dancers carry "the queen's belongings" toward the capital |
| 45.1 – 50.5 | Antananarivo under a blood moon; the crowd surrounds the Rova |
| 50.5 – 55.9 | The king at the window; his council turns on him and the guards close in; the crown falls and his widow takes it |
| 55.9 – 65.0 | The finale: overhead spiral → the queen above the Rova → canon rows → crane to her eyes (RAMANENJANA · 1863) → stop-time tableaux → the dancers fall, exhausted |

Historical notes:
- Ranavalona I died in August 1861. Radama II was crowned in 1862. The Ramanenjana dancing spread in early 1863.
- The dancers said they carried the late queen's belongings to the capital.
- The movement was tied to opposition against Radama II's reforms. He was overthrown in May 1863.
- The film does not claim the dancing caused his fall, and it gives no casualty figures.

## Source and rebuilding

- Page: `film.html`. Each frame is a pure function of time: `window.renderFrame(t)`.
- Scripts: `src/mg_*.js` hold the cast, sets, helpers and shots for parts A–D; the other `src/` files are the shared rig and motion library.
- Lab pages: `lab/` (cast line-up, sets, musicians; `dance2.html#stamp,wings|fear` shows the V2 styles). `tools/labseq.js` renders a frame sequence for motion strips.

```
python3 tools/mix_film.py                                  # narration over the approved track -> DQ_FILM_MIX.wav
bash tools/render_segments.sh film.html 3898 OUT 8          # parallel render (headless Chromium)
ffmpeg -f concat -safe 0 -i OUT/list.txt -i DQ_FILM_MIX.wav -map 0:v -map 1:a -c:v libx264 -preset slower -crf 19 \
  -maxrate 10M -bufsize 20M -pix_fmt yuv420p -profile:v high -level 4.2 -r 60 -c:a aac -b:a 320k -ar 48000 \
  -movflags +faststart THE_DEAD_QUEENS_DANCE_V2_FINAL_1080P60.mp4
```
