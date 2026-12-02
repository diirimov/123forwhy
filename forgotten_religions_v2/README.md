# FORGOTTEN RELIGIONS OF HUMANITY (v2, the full animation overhaul)

A 61.5-second vertical animated short about three religions that almost vanished: the **Cult of Cybele**, **Mithraism** and **Manichaeism**. It is cut to the approved soundtrack, *FORGOTTEN GODS v4 "Bronze Bells"* (`../forgotten_gods_v4/`).

The film is built so it can be watched without sound.
- There is one spoken line, in the opening hook.
- Each religion is told as a short story about one person:
  - **Marcus**, a Roman baker's boy, who is swept into Cybele's procession;
  - **Gaius**, a Mithraic initiate, who goes down to the hidden cave;
  - **Shirin**, a Manichaean hearer, who brings fruit to the Elect.
- English captions carry the facts.

## Deliverables

| File | What it is |
|---|---|
| `FORGOTTEN_RELIGIONS_V2.mp4` | 1080×1920, 60 fps, 61.55 s, 3693 frames, H.264 High 4.2 (CRF 19, max 10 Mb/s), AAC 320 kb/s, 48 kHz, faststart. Its audio is the final mix at −2 dB, to keep the peak after AAC encoding at −1.3 dBFS (−12.3 LUFS). |
| `FORGOTTEN_RELIGIONS_V2_FINAL_MIX.wav` | the film mix, 48 kHz / 24-bit: the music untouched, plus the narration and the SFX stem, true peak −1.2 dBTP |
| `FORGOTTEN_RELIGIONS_V2_SFX_STEM.wav` | scene sound effects only (93 cues), about 12 LU under the music, stem ceiling −8 dBFS |
| `FORGOTTEN_RELIGIONS_V2_BEATMAP.json` | the film beat map: music sections and blocks, all 24 shots, captions, titles, the narration line and the SFX cue list |
| `assets/audio/narration.wav` | the opening line, "Three ancient religions, almost lost to history." |

**Narration voice:** Kokoro v1.0 (local ONNX), voice **`bm_george`** (British English male), speed 1.0. It is placed at 0.15 s, and the music is ducked 4.5 dB under the line only.

## Structure

The film follows the song's 4-bar blocks. A bar is 1.875 s.

| Time | Bars | Section | What you see |
|---|---|---|---|
| 0–3.75 | 0–1 | **Hook** | Three glimpses of the film to come: the ecstatic dance, the curtain drawn back in the cave, Light against Darkness. Narration. |
| 3.75–22.5 | 2–11 | **Cybele** | Marcus walks through a Roman market street. He hears the drums, and the Galli procession arrives. He drops his bread. The crane rises to the Great Mother's lion cart. A gallus teaches him to clap, and he joins the ecstatic dance. Then come close-ups of drum, cymbal and aulos. The Day of Blood is shown only through symbols: a red grade, mourning banners, the pine of Attis carried in, kneeling priests. A red cloth wipes the scene away. |
| 22.5–37.5 | 12–19 | **Mithras** | Gaius crosses a night street, avoids the patrol and knocks at a tavern door. The members clasp hands (a handshake close-up). He goes down the stairs into the cave temple, and heads turn. Then the sacred meal and the seven grade symbols. The Pater draws back the curtain on the bull-slaying relief, and the torches go out. |
| 37.5–52.5 | 20–27 | **Mani** | Mani teaches in a Persian courtyard; Shirin arrives with melons. The teaching is framed as a vision "as Mani taught": a hero of Light goes down and is devoured by Darkness, which scatters sparks. The light is hidden in fruit, and the Elect set it free. A caravan carries the faith from Roman Africa to China, then the temple lamps go out. |
| 52.5–61.55 | 28–31 | **Ending** | A museum of fragments. Ghosts of the three dance once more, freeze on the tag, and the stone head cracks on the button. "ONCE WORSHIPPED. NOW ALMOST FORGOTTEN." The last frames dissolve into the first, so the film loops. |

The animation is locked to the music:
- Stop-time darbuka rolls freeze the action or deliver a reveal (heads turn, torches snuffed, the lamps of Cao'an go out).
- Crashes start new scenes.
- The bell accents drive the dancers, banners and light.

### Content notes

The Day of Blood is shown only through symbols, with no injury on screen. Supernatural images (the hero of Light, the Darkness) are framed inside the book as Mani's teaching, not as events. The rituals shown are limited to what the sources support: processions with drums, cymbals and aulos; the pine of Attis; the Mithraic meal, the grades, the handshake and the tauroctony; the Elect eating fruit.

## How it is made

All animation is procedural **Canvas 2D**, rendered deterministically by headless Chromium (Playwright). Each frame is a pure function of time.

| File | Contents |
|---|---|
| `film.html` | the page, which loads `src/` in order |
| `src/core.js`, `rig.js`, `props.js`, `fx.js` | drawing helpers, the character rig with hands and props, effects |
| `src/motion.js` | the motion system: walking with leg IK and weight shift, the dance library (groove, sway, clap, whirl, spin, drum, cymbal, aulos…), blinking and gaze, personalities, and accents driven by music events |
| `src/stage.js`, `cast.js`, `env.js` | shots and parallax layers, captions and titles, characters, painted environments (Roman street, temple, mithraeum, Persian courtyard, museum) |
| `src/sec_*.js` | the five sections |
| `src/beat_map.js` | the song's measured events (`BM`) |

Tools:

| Tool | Purpose |
|---|---|
| `tools/render_segments.sh`, `tools/render.js` | parallel 60 fps render into segments |
| `tools/sfx.py` | synthesised SFX placed on the beat map; writes the stem, the final mix and the cue sheet |
| `tools/export_beatmap.js` | writes `FORGOTTEN_RELIGIONS_V2_BEATMAP.json` |
| `tools/stills.js`, `clip.js`, `sheet.py` | review stills, low-res clips with audio, contact sheets |
| `tools/qc.sh` | stream, loudness, black-frame and contact-sheet checks for the delivered MP4 |

### Rebuild

Run these from `forgotten_religions_v2/`.

1. Make the SFX stem and the final mix:

   ```bash
   python3 tools/sfx.py
   ```

2. Render 3693 frames in 12 segments:

   ```bash
   bash tools/render_segments.sh film.html 3693 out 12
   ```

3. Join the segments and add the mix:

   ```bash
   ffmpeg -f concat -safe 0 -i out/list.txt -i FORGOTTEN_RELIGIONS_V2_FINAL_MIX.wav -map 0:v -map 1:a -c:v libx264 -preset slower -crf 19 -maxrate 10M -bufsize 20M -pix_fmt yuv420p -profile:v high -level 4.2 -r 60 -c:a aac -b:a 320k -ar 48000 -movflags +faststart -shortest FORGOTTEN_RELIGIONS_V2.mp4
   ```

4. Check the delivered file:

   ```bash
   bash tools/qc.sh FORGOTTEN_RELIGIONS_V2.mp4
   ```

There are no human screams, robotic voices or synthetic chanting, and no jump-scare effects.
