# THE 10 PLAGUES OF EGYPT — opening preview V2

**Deliverable:** `THE_TEN_PLAGUES_OF_EGYPT_V2_OPENING_PREVIEW_1080P60.mp4`, the first 10.75 s (645 frames) of the
film, rebuilt per the "OPENING V2 REFINEMENT" brief (`../FEEDBACK_LOG.md`). V1 is untouched in `../film/`. The full
film has **not** been rendered: we stop here for approval, as the brief asked.

The story is the **biblical account (Exodus 7:14–24)**, not verified history. The title card says "According to the
Book of Exodus." and the one spoken line says "According to Exodus, ten plagues struck ancient Egypt."

## Specs

| Item | Value |
|---|---|
| Picture | 1080×1920, 60/1 fps CFR, H.264 High 4.2, yuv420p, CRF 19, maxrate 10M, faststart |
| Audio | AAC 320k, 48 kHz stereo |
| Music | The **locked** `music/EGYPT_A_PHARAOHS_CURSE.wav`, unchanged (sha256 `76b987c3…`) |
| Narration | Kokoro TTS `bm_george`, speed 1.3, the same take as V1 (`assets/narration.wav`), starting at 0.16 s |
| Narration clarity (new) | Duck **9 dB** (V1: 6), 0.12 s attack, 0.45 s release, only under the line. The voice chain has a 4.5 dB presence lift at 3.2 kHz (V1: 3), 4:1 compression from −26 dB and a soft ceiling at −4 dBFS. Voice-to-music ratio in the 1–4 kHz speech band under the line: **13.1 dB** (V1: 5.0 dB). Loudness of the narrated part is −13.3 LUFS against −13.6 LUFS for the groove that follows, so the voice is clearer without jumping out. |
| Identity | The mix is bit-identical to the approved WAV from 3.68 s on (asserted by `tools/mix_film.py`, report in `FILM_MIX_report.json`); the preview fade (10.45–10.746 s) is the same as V1 (`tools/trim_preview.py`) |
| Verified on the delivered MP4 | 1080×1920, `r_frame_rate=60/1`, **645 frames**, 10.750 s, **−13.6 LUFS** integrated, peak **−1.7 dBFS** (after AAC), no black frames, **13.0 MB**; the decoded audio matches `PREVIEW_MIX.wav` at zero lag (correlation 1.0). `qc/QC_V2_OPENING_PREVIEW.txt`, encoded contact sheet `qc/V2_OPENING_PREVIEW_ENCODED_SHEET.jpg` (28 frames) |

## What changed from V1, item by item

| Brief item | V1 | V2 |
|---|---|---|
| 1. Hook | Pharaoh from behind on the terrace | Frame 0 is a **3/4 close-up of Pharaoh's face**: eyes open, looking at us with a faint, sure smile, the sun behind him in god rays. He breathes and blinks. On the hook note 0.448 his eyes go to the river, his head follows, and the camera follows his look (a truck past his shoulder and a rack focus: he blurs into a foreground at the right edge while the city and the reddening Nile come into focus). |
| 2. The Nile | A flat polygon with painted tendrils | A **per-pixel WebGL2 water shader** (`src/eg_water.js`): flowing current, wind chop and ripples, Fresnel reflection of the sky, sun glitter, a mirrored render of the banks (houses, temples, palms, boats). The crimson is a **pigment field**: a tide front of domain-warped filaments stretched by the current, plumes welling up ahead of it, and **ink blooms** that swirl out of clear water on given notes. Close to the camera, the clear water shows a sunlit riverbed with caustics. S2 is a close shot at the water's surface with fish that scatter from the first bloom, lotus pads, and a dead fish surfacing (Exodus 7:21). |
| 3. Characters | Busts on a puppet body | A new **half-figure actor rig** (`src/eg_actor.js`): a turned torso built from cross-sections (chest, waist, the near side growing and the far side receding with body yaw), a trapezius slope, deltoid caps that merge into the chest, tapered arms with biceps and forearm bulges and elbow creases, armlets and bracelets, and a **new hand** (stroke-built fingers with knuckles, nails, creases, a thenar web and a real thumb; front, back and side views; curl per finger). **Life**: deterministic blinks (with doubles), eye saccades, breathing and micro head drift (`egLife`) on every face. Acting presets (`EG_EX`): regal, disdain, hard, fear, concern, gasp, kidCling. Faces are still the episode's own Egyptian cast (`eg_cast.js`), not reused ones. |
| 4. Mother and child | Meryt read as smiling | Meryt's face is fear and concern (brows up and in, a pressed, down-turned mouth; no smile). Kha leans curiously over the edge; on the clap 6.716 she **pulls him back** against her: her forearm across his chest, her other hand on his shoulder. He grips her forearm with both hands, then turns his face into her on 7.612, and she looks down at him on 8.060 and draws him in. The movement is in the characters; the camera only drifts. |
| 5. Pharaoh | A bust that turned | He breathes, blinks and turns his head with his eyes leading; regal in S1. In S7a, from a low angle, he turns from the river to us with disdain; in S7b his chin lifts, he raises a **palm-out refusal** on the clap 10.299, then turns his face away. The torso is the new rig (broad shoulders, a tapering waist, pectoral and usekh collar following the shoulder surface), not a rectangle. |
| 6. City | One kind of white box, repeated | **Districts** with their own palettes (mud-brick ochre, whitewash, rose), **streets** (cross streets down to the quay and an avenue parallel to the river), **villa gardens** with tree rows around blue pools, courtyards with sycamores, beehive **granaries**, painted friezes and porticoes, roof mats and drying linen, a **quay market** with striped awnings and goods, wooden jetties, **townspeople walking** the quays (some carrying jars), **hearth smoke**, drifting **cloud shadows** on the city, god rays and a sun flare. Depth: soft foreground figures and columns, sharp middle ground, hazed background. |
| 7. Pacing | Title held 2.66 s | Title **≈1.3 s** (3.582 → gone by 4.88, before the 4.925 cut; letter drop, winged sun, sweep and typing all sped up, same design). The time went to the new market reaction shot (S5) and a second mother-and-child set-up. 9 shots in 10.75 s; no composition is held for more than 1.8 s. |
| 8. Sync | — | See the sync table. No beat zooms or shakes; one punch on the drop. |

## Sync table (time → music → picture)

| t (s) | Music event (measured) | Picture |
|---|---|---|
| 0.000 | Hook note 1 + impact | Pharaoh's 3/4 close-up, already alive (breath, a slow push) |
| 0.448 | Hook note | His eyes go to the river |
| 0.52–1.42 | Hook notes 0.563, 0.895, 1.119, 1.343 | Head turn, then the truck and rack focus reveal the city; the tide surges on each note |
| 1.791 | Bar 2 downbeat | Cut: at the water's surface |
| 2.015 / 2.239 / 2.354 | Hook notes | Three crimson blooms open in the clear water; the fish scatter from the first |
| 2.687 | High E-flat, on "Egypt" | Cut: Nefret's gasp; her hand rises to her mouth |
| 2.910 | Hook note | Her other hand closes at her collar |
| 3.582 | **Drop** | Flash, the one punch, the aerial; the tide sweeps the Nile; the title drops in |
| 4.925 | Clap | Cut: the market; heads turn to the river in a ripple |
| 5.373 | Bar | A young woman's hand to her mouth |
| 5.821 | Clap | A man points at the river |
| 6.269 | Bar 4, beat 3 | Cut: Meryt and Kha; PLAGUE I · BLOOD; "The Nile turned to blood." |
| 6.716 | Clap | Meryt pulls Kha back |
| 7.164 | Bar-5 downbeat | Cut close; Sahu's net comes out of the river pouring red (background) |
| 7.612 | Clap | Kha turns his face into her |
| 8.060 | Clap | She looks down at him and draws him in |
| 8.507 | Clap | Cut: Pharaoh, low angle, red under-light |
| 8.955 | Bar | He turns his head from the river to us |
| 9.403 | Clap | Cut closer; his chin lifts |
| 10.299 | Clap | Palm-out refusal |
| 10.42–10.72 | — | He turns his face away |

## Files

| File | What it is |
|---|---|
| `preview.html` | The page: core → beat_map → motion → stage → fx → k2_* → tt_* → `eg_cast` → `eg_body` → **`eg_actor`** → **`eg_water`** → `eg_world` → **`eg_props`** → **`eg_shots`** → `eg_main` |
| `src/eg_shots.js` | **New**: the V2 shots S1–S7b |
| `src/eg_props.js` | V1's painters (terrace, column, jar, lotus pads, rings, fisherman, dead fish, dust), with V1's shots removed. `src/eg_open.js` is V1's shot file, kept for reference and **not loaded** |
| `src/eg_actor.js` | **New**: `egLife`/`egLive` (life), `egHand`, `egLimb`, `egHalf` (the half-figure rig), `EG_EX` acting presets |
| `src/eg_water.js` | **New**: the WebGL2 river (`egWaterGL`) and its mirror texture |
| `src/eg_world.js` | V1's world plus V2 city variety (`egTree`, `egGranary`, `egWall`, `egStall`, `egJetty`, `egWalker`, `egSmoke`, `egCloudShadows`, districts, streets, gardens) |
| `src/eg_main.js` | V1's driver with the 1.3 s title |
| `lab/actor.html`, `lab/actor2.html` | Model sheets: Pharaoh close-up and refusal, the embrace, the hand sheet, citizens, Nefret's gasp, the pull |
| `lab/water.html`, `lab/world2.html` | Water modes (reveal, aerial, close with blooms, quay) and city cameras |
| `tools/mix_film.py` | The house mixer, plus `--voice-peak`, `--presence`, `--comp-thr`, `--comp-ratio` for the clearer voice |

## Rebuild

```bash
cd episodes/ten_plagues_egypt/film_v2
python3 tools/mix_film.py --music ../music/EGYPT_A_PHARAOHS_CURSE.wav --voice assets/narration.wav --start 0.16 \
   --duck 9 --attack 0.12 --release 0.45 --voice-rms -15.5 --voice-peak -4 --presence 4.5 --comp-thr -26 \
   --comp-ratio 4 --out FILM_MIX.wav
python3 tools/trim_preview.py FILM_MIX.wav PREVIEW_MIX.wav
node tools/subtitle_report.js preview.html SUBTITLE_TIMING_REPORT
node tools/contact.js preview.html /tmp/st 0 0.9 1.5 2.3 2.9 4.2 5.9 6.9 7.8 9.0 10.4     # stills
bash tools/render_segments.sh preview.html 645 /tmp/render_v2 8
ffmpeg -f concat -safe 0 -i /tmp/render_v2/list.txt -i PREVIEW_MIX.wav -map 0:v -map 1:a -c:v libx264 -preset slower \
   -crf 19 -maxrate 10M -bufsize 20M -pix_fmt yuv420p -profile:v high -level 4.2 -r 60 -c:a aac -b:a 320k -ar 48000 \
   -movflags +faststart THE_TEN_PLAGUES_OF_EGYPT_V2_OPENING_PREVIEW_1080P60.mp4
bash tools/qc.sh THE_TEN_PLAGUES_OF_EGYPT_V2_OPENING_PREVIEW_1080P60.mp4
```
The water needs WebGL2 (headless Chromium provides it through SwiftShader). Without it, `egWorld` falls back to V1's 2D river.

## Known weak spots (honest)

- **The rig is a half figure.** Every character is framed from the thighs up; no full-body walk or dance appears in
  the opening. The walkers on the quays are small background figures.
- **The embrace is layered 2D.** Meryt's arm around Kha is solved by draw order (her arms over his body, his hands
  over her forearm). In the close shot, her upper arm passes close to the top of his head, and his two hands cover
  most of her forearm.
- **Hands in fast moves are interpolated** between posed keys (`armMix`), so a hand travelling to the mouth passes in
  front of the body on a straight path.
- **Townspeople** come from the seeded generator, so their faces and builds all differ, but the women share the same
  family of bob wigs and white sheaths.
- **Captions.** The two narration pages run at the voice's speed (19.6 and 12 chars/s), and the two story captions
  are 2.05 s and 2.04 s, a hair under the 2.1 s minimum. They are kept as V1 so they fade out fully before the next
  cut (`SUBTITLE_TIMING_REPORT.md`).
- **Nobody watched or listened.** The film was reviewed through still frames and contact sheets, at the shots, the
  cuts, every action and the captions. Motion and sound were not watched or heard. The audio checks are numerical
  (identity assertion, speech-band voice-to-music ratio, loudness, true peak).
