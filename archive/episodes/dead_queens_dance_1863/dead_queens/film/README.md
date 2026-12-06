# THE DEAD QUEEN'S DANCE — Madagascar 1863 (animated short)

Final film: [`../THE_DEAD_QUEENS_DANCE_FINAL_1080P60.mp4`](../THE_DEAD_QUEENS_DANCE_FINAL_1080P60.mp4)
1080×1920, 60 fps, 64.962 s (3898 frames), H.264 + AAC 48 kHz. It loops: the last frame returns to the first frame's composition.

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
| 50.5 – 55.9 | The king at the window; officials argue; the crown falls |
| 55.9 – 65.0 | The final dance under the enormous spectral queen; RAMANENJANA · 1863; back to frame 1 |

Historical notes:
- Ranavalona I died in August 1861. Radama II was crowned in 1862. The Ramanenjana dancing spread in early 1863.
- The dancers said they carried the late queen's belongings to the capital.
- The movement was tied to opposition against Radama II's reforms. He was overthrown in May 1863.
- The film does not claim the dancing caused his fall, and it gives no casualty figures.

## Source and rebuilding

- Page: `film.html`. Each frame is a pure function of time: `window.renderFrame(t)`.
- Scripts: `src/mg_*.js` hold the cast, sets, helpers and shots for parts A–D; the other `src/` files are the shared rig and motion library.
- Lab pages: `lab/` (cast line-up, sets, musicians).

```
python3 tools/mix_film.py                                  # narration over the approved track -> DQ_FILM_MIX.wav
bash tools/render_segments.sh film.html 3898 OUT 8          # parallel render (headless Chromium)
ffmpeg -f concat -safe 0 -i OUT/list.txt -i DQ_FILM_MIX.wav -map 0:v -map 1:a -c:v libx264 -preset slower -crf 19 \
  -maxrate 10M -bufsize 20M -pix_fmt yuv420p -profile:v high -level 4.2 -r 60 -c:a aac -b:a 320k -ar 48000 \
  -movflags +faststart THE_DEAD_QUEENS_DANCE_FINAL_1080P60.mp4
```
