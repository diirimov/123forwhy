# THE SLEEPING VILLAGE

An animated vertical short (1080×1920, 60 fps, 64.63 s, 3878 frames) about the 2013 sleeping sickness in Kalachi, Kazakhstan.
It is cut to the approved **DON'T FALL ASLEEP V2** soundtrack (140 BPM). The music is used exactly as approved.

Deliverable: `THE_SLEEPING_VILLAGE_FINAL_1080P60.mp4`. It is not committed, because it is too large for the repo; re-render it with the steps below.

## Structure

| time (s) | shots | beat |
|---|---|---|
| 0 – 3.43 | A–C | Bolat's micro-sleep at the kitchen table; the bowl falls; title hook |
| 3.43 – 8.57 | D–F | Title; the village street (varied houses, parked Lada); Kenzhe sinks against a fence and falls |
| 8.57 – 13.71 | G–I | Viktor's grinder sparks die; Aigerim falls asleep in class; Gulnara's spoon slips at the stove |
| 13.71 – 24.0 | J–N | Ward time-lapse; the clock races; the calendar; Apa waits; he wakes and doesn't know her |
| 24.0 – 32.57 | O1–P3 | Hallucinations: shadows stand up, a ceiling eye, the carpet watches, the reflection wakes, the corridor |
| 32.57 – 37.71 | Q–S | Scientists: EEG, water samples with a dosimeter, the lab |
| 37.71 – 46.29 | T–W | The uranium mine: headframe, crows, the winding house (freezes on the music stop), dust toward Kalachi |
| 46.29 – 52.0 | X1–Y | Pale gas at floor level and over the pillow; the cause is still debated |
| 52.0 – 61.71 | Z1–BB | Families leave: the carpet comes down, the Lada departs, the empty kitchen and street, Apa's bench |
| 61.71 – end | CC | His eyes snap open on the final hit; the film dissolves back into frame 0 so it loops |

Dombra accents, kobyz notes, crashes and the stops in the V2 beat map each drive a visual event (lists in `src/sv_lib.js`, per-shot timing in `src/sv_shots_*.js`).

## Audio

`FILM_MIX.wav` is made by `tools/mix_film.py`:

```
python3 tools/mix_film.py --music "../v2/DON'T_FALL_ASLEEP_V2.wav" --voice assets/narration/narration.wav \
  --start 0.18 --duck 2 --release 0.35 --voice-rms -10 --voice-peak -3.3 --out FILM_MIX.wav
```

- The narrator is +2.5 dB over the preview.
- The music ducks by 2 dB under the spoken hook, then returns over a 0.35 s raised-cosine release.
- From 3.0 s on, the music is bit-identical to V2.
- Loudness −13 LUFS, true peak −1.2 dBTP.

## Render

```
bash tools/render_segments.sh film.html 3878 /tmp/render 8
ffmpeg -f concat -safe 0 -i /tmp/render/list.txt -i FILM_MIX.wav -map 0:v -map 1:a -c:v libx264 -preset slower -crf 19 \
  -maxrate 10M -bufsize 20M -pix_fmt yuv420p -profile:v high -level 4.2 -r 60 -c:a aac -b:a 320k -ar 48000 \
  -movflags +faststart THE_SLEEPING_VILLAGE_FINAL_1080P60.mp4
bash tools/qc.sh THE_SLEEPING_VILLAGE_FINAL_1080P60.mp4
```

Rendering is deterministic: there is no `Math.random`, and every value comes from time `t`. `node tools/stills.js film.html OUT t1 t2 …` renders single frames for review.
