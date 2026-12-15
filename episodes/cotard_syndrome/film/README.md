# COTARD SYNDROME · the film (V1)

A 62.5 s vertical animated short about a young woman who is alive but believes she is dead. The music carries
the story, with English subtitles and one narrated opening line.

| Deliverable | Spec |
|---|---|
| `COTARD_SYNDROME_FINAL_1080P60.mp4` | 1080×1920, 60 fps, 3750 frames, 62.500 s, H.264 High 4.2 (CRF 19, max 10 Mb/s), AAC 320 kb/s 48 kHz |
| `COTARD_SYNDROME_FINAL_qc_sheet.png` | contact sheet of the **encoded** file (12 frames) |
| `assets/audio/FILM_MIX.wav` | the approved-track master + the narration (see below) |
| `assets/audio/NARRATION.wav`, `NARRATION.json` | the voice alone, with line timings |
| `STORYBOARD.md`, `SHOT_TIMELINE.json` | 35 shots: time, frames, bar, section, music cue, picture, caption |
| `BEATMAP.json`, `src/beat_map.js` | the film's clock: sections, stops, tape stop, title hit, final hit, chords, every beat and score event, loudness envelopes of the mix and the stems |

QC numbers for the delivered file are in the last section.

## Story and look

- **Elise** (the lead): chestnut waves with a side part, a gold hair pin, grey-green eyes, freckles and a mole under
  her left eye, a cream roll-neck (a blue-grey coat and scarf outside). **Mom**: a soft middle part into a low bun,
  pearls, a terracotta cardigan, a wedding ring. **The doctor**: salt-and-pepper hair, round glasses, a white coat
  and a navy tie, calm.
- **Warm reality and cold perception.** The real world is lit by warm low sun: shafts, dust, bokeh. Her
  perception is a drain grade (`csDrain`: desaturated, cooled, darkened). It sweeps in from the window (S05),
  splits the table in two (S13), fills the street (S15–S18) and takes over in DISTORT. In RECOVER it is pushed
  back by real light: the curtain (S27), the warmth spreading from Mom's hand (S22) and from the plate (S29).
- **The mirror is the spine.** It opens the film (the reflection lags, then turns lifeless, then cracks on the
  sax stabs). It breaks into shards and an endless corridor in DISTORT, steadies with Mom behind her in RECOVER,
  and in the end her hand meets it and the reflection smiles with her. The last 1.6 s is the opening shot again.
- **The body, with no gore:** a fine anatomical engraving (dotted organ outlines). The organs leave as cold motes
  in S08 and come back as golden light in S32, with the heart beating on the kick.

## Sync (time → music → picture)

| Time (s) | Music | Picture |
|---|---|---|
| 0.000 | the knock (piano) + kick from sample 0 | the warm mirror; the reflection copies her 0.22 s late |
| 1.178 | the A♭ twitch | the reflection twitches on its own |
| 1.791 | bar 2 | blink-cut: the ghost reflection opens its eyes |
| 2.969 / 3.416 | sax "ba" / "DAP" | the glass cracks / the crack bursts (flash) |
| 3.582 | groove in (WRONG) | the morning room |
| 12.98–14.33 | 16ths 4/7/10/13 + downbeat | the organs leave one by one |
| 17.015–17.910 | STOP | everything freezes (dust, blink) |
| 22.670 / 23.118 | sax stabs | her hand pushes the plate, twice, into the cold |
| 28.7–30.4 | beats | passers-by cross through her |
| 33.134–34.030 | STOP | the doctor's pen stops; he looks up |
| 34.030 … 35.655 | TITLE HIT + the six knock notes | C-O-T-A-R-D, one letter per note; then SYNDROME |
| 39.4–41.2 | kicks | the mirror shards drift apart on each kick |
| 41.2–43.0 | beats | the mirror corridor: one frame per beat |
| 46.119–46.567 | TAPE STOP | she dissolves; the picture slows and sinks to black |
| 46.567 | RECOVER downbeat | the curtain opens; warm light crosses her face |
| 50.597 / 51.492 | beats 2 and 4 (claps) | she pulls the plate back; colour returns |
| 55.5–57.3 | 16ths + kicks | the organs return as gold; the heart beats on the kick |
| 60.896 | FINAL HIT (C major) | flash → the opening mirror, which loops into frame 0 |

## Narration and mix

Kokoro `bm_george` (TTS, British male) reads "She was alive." at 0.10 s (speed 1.2) and "But she believed she was
dead." ending at 3.50 s (speed 1.25). Voice −13.4 LUFS over music ducked 6 dB (one continuous dip, released by the
groove entry at 3.582 s). After that point `FILM_MIX.wav` is bit-identical to the approved
`../music/full/COTARD_SYNDROME_FINAL.wav` (asserted by `tools/voice.py`). Mix: −13.76 LUFS, −1.20 dBTP. The
narration has subtitles (word-timed captions).

## Subtitles

Inter 800 at 70 px, white with a coloured key word (cold blue in the illness, warm gold in the recovery), a black
stroke and a dark band at y ≈ 1390. Each is 2 lines at most and stays 2.9–3.3 s on screen:
"She was alive." · "But she believed / she was dead." · "Something felt wrong." · "She believed her / organs were
gone." · "Why eat if you're / already dead?" · "She felt like she / no longer existed." · **COTARD SYNDROME**
(the title card stands in for the "Cotard Syndrome." subtitle) · "A rare neuropsychiatric / condition." · "But
recovery / is possible." · "She began to believe / she was alive." · "She was always alive."

## Files

`film.html` loads `src/`: `core.js`, `stage.js` (shared engine: camera layers, captions, post), `beat_map.js`,
`narration.js`, `cs_face.js` (the face and hair rig), `cs_body.js` (busts, outfits, hands), `cs_fx.js` (grades,
light, mirror frame, glass, frost, cracks, the engraving, steam, motes), `cs_sets.js` (bedroom, kitchen,
street, clinic), `cs_shots_a.js` (S01–S10), `cs_shots_b.js` (S11–S22), `cs_shots_c.js` (S23–S35 + captions),
`cs_main.js` (the driver: shots, cross-blends, bloom, grade, flashes, captions). Rendering is deterministic: seeded
RNGs, no `Math.random`, no wall clock. `lab/` holds the model-sheet pages (faces, busts and hands, a yaw test).

## Rebuild

```
python3 tools/make_beatmap.py                     # src/beat_map.js + BEATMAP.json from ../music/full
python3 tools/voice.py                            # narration + FILM_MIX.wav (needs kokoro-onnx + the model in ~/.cache/kokoro)
node tools/labnamed.js OUT film.html a=x@12.5     # stills
bash tools/render_segments.sh film.html 3750 /tmp/render 8
ffmpeg -f concat -safe 0 -i /tmp/render/list.txt -i assets/audio/FILM_MIX.wav -map 0:v -map 1:a -c:v libx264 \
  -preset slower -crf 19 -maxrate 10M -bufsize 20M -pix_fmt yuv420p -profile:v high -level 4.2 -r 60 \
  -c:a aac -b:a 320k -ar 48000 -movflags +faststart COTARD_SYNDROME_FINAL_1080P60.mp4
bash tools/qc.sh COTARD_SYNDROME_FINAL_1080P60.mp4
```

## QC of the delivered file (`tools/qc.sh`)

- 1080×1920, `r_frame_rate=60/1`, **3750 frames**, 62.500 s (video and audio). Muxed without `-shortest`.
- **−13.7 LUFS integrated, peak −1.1 dBFS** after AAC. No black frames (blackdetect d ≥ 0.1 s).
- 56.9 MB (7.3 Mb/s).
- The contact sheet of the encoded file (`COTARD_SYNDROME_FINAL_qc_sheet.png`) matches the review stills. After
  the S16 fix, segment 3 was re-rendered and the sheet shows the new frame.
- Loop: the last 1.6 s draws S01 at t − 62.5, so the last frame (62.483 s) has the same composition, camera and
  light as frame 0 (mean absolute difference 3.3/255). What changes across the seam is her small nod on the first knock
  note, which restarts with the music.

## Known weak spots (honest notes)

- The faces are a 2D vector rig. Close-ups hold up, but the doctor's hair still reads a little like a cap, and
  hands are drawn from the back only, so palms are never shown. The mirror touch (S33) hides the reflected palm
  behind her real hand.
- The golden engraving in S32 is subtle on the cream sweater.
- The full soundtrack itself was not separately approved (see `../music/full/README.md`), and its limiter reaches
  3.7 dB of gain reduction (house target ≤ 3 dB).
