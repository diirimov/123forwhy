# COVID-19 — The Year the World Stopped · film V5 = "V2 FINAL" (the premium polish pass)

Status: **V2 FINAL delivered for review** (2026-12-18). The user reviewed the full V4 film: "The full film is good, but
it needs one final premium polish pass before publication. Do not rebuild the entire film." (verbatim in
`../BRIEF_V5_POLISH.md`). V5 is a copy of `../film_v4/`. It keeps V4's story, character designs, art style, narration
and captions, and replaces only the shots the brief names, plus one more anatomy fix found in the global QC pass.
`film_v4/` and its MP4 are untouched.

## Deliverables

| File | What |
|---|---|
| `../COVID19_THE_YEAR_THE_WORLD_STOPPED_V2_FINAL_1080P60.mp4` | the film: 3600 frames, 60.000 s, 1080×1920, 60/1 |
| `src/cv_v5.js` | every replaced shot (loaded after `cv_v4_e.js`; `cvReplace(a, b, fn)` swaps a V4 shot for the new one) |
| `../music/full_v2/` | the film's music bed: the locked score with the percussion dipped under the video call |
| `tools/sfx_full.py` | the SFX stem, retimed to the new picture |
| `SUBTITLE_TIMING_REPORT.md` / `.csv` | caption timing against CLAUDE.md §5 |

## What changed, fix by fix (brief → V4 → V5)

| Time | Brief | V4 | V5 |
|---|---|---|---|
| 9.1–10.9 s (S08b) | "Improve the mother's wrist and fingers. Make her gently stroke her daughter's hair." | a paddle-like hand on a squared cuff | her cardigan sleeve is pushed up past the elbow (she has been cooking), so the bare forearm runs smoothly into the wrist with no cuff corner. The hand comes over the crown from behind Lily's head (no straight wrist edge in view) and lies in a soft drape, fingers curving down with the head. It strokes in long slow passes, the fingers rippling one after another, the hair pushed along under them, a soft palm shadow on the hair |
| 12 s (globe) | "GLOBAL SPREAD" | "CASES REPORTED ON EVERY CONTINENT" | "GLOBAL SPREAD" |
| 19.5–21.4 s (S19) | "Fix the disappearing hand and disconnected sleeve during the thermometer scene." | a hand near the lens on a sleeve stub; a second arm appeared from nowhere as it dropped away | one arm, shoulder → elbow → hand. The camera starts close on the thermometer in her right hand (38.9, flashing on the two beeps, a fever tremor in the hand) while she reads it, eyes down. It pulls back to her as she looks up, then swallows, and her head falls back against the cushion. The same hand lowers to the duvet still holding the thermometer, and her fingers let go of it there |
| 32.7–34.5 s (S26) | "Animate chest expansion, shoulder movement, trembling arms, facial tension and exhausted breathing." | upright at the table, hands hanging over its edge | a medium close-up with her right hand pressed flat to her breastbone. Two shallow, useless breaths, then a gasp on each pair of monitor blips (33.41, 34.32): shoulders heave up to her ears, the chest and the hand on it rise, the chin lifts, mouth wide, brows knitted, neck cords tight, nostrils flared, and the fingers clutch at the cardigan. Then the collapse: head down, eyes squeezed shut, mouth slack. The hand and the hanging arm tremble throughout, more after each gasp. Lily in the doorway flinches on each gasp |
| 40.0–41.8 s (S31) | "Improve the doctor's anatomy, elbow bending, hand placement and interaction with the patient." | a straight, unbending arm; the glove hung beside her | the nurse's arm starts at her side, rises with the elbow swinging out, and comes down bent, the glove settling over the top of Maya's shoulder with the fingers curved over it. Maya's eyes go up to her; she lifts her own hand across her chest and lays it over the glove; then her eyes find Lily's drawing and the tears come |
| 43.6–47.3 s (S33–S35) | "Redraw the hands completely … gently touch their palms through the phone screen. Add subtle finger movement, screen reflections and natural emotional expressions." | hands far too big, fingers too long | hands at true size: an adult hand is as long as the face at the same scale, a 6-year-old's 0.8 of that, and a palm on glass 1.2× (nearer the lens). The palm lies flat with the pads blanching only where they touch. The fingers move a little, one after another, as if stroking. A slow diagonal glare, a faint room reflection and fingerprint smudges sit on the glass. Faces: brave, wet-eyed smiles and a trembling chin |
| 49.1–56.4 s (S37–S41) | "Fix the mother's scale in the doorway … recognize her mother, run toward her, and embrace her naturally. Extend the actual embrace to at least 2.5 seconds … body weight, hair movement, gentle squeezing, closed eyes and tears of relief." | Maya too large in the door; a 1.8 s embrace | the hall is built in metres (camera at a child's eye height, f = 1000 px), so Maya (1.66 m) stands in the door with her head well below its top. 37a: she pushes the door open with her key, her hand goes to her heart. 37b: closer, crying and smiling, the bag drops, her hand to her lips, she sinks to her daughter's height. 38a: Lily's disbelief (wide eyes, a double blink), then joy and tears, "Mom!"; the bunny falls from her arm. 38b: the run, feet on the 8ths, the head bobbing, arms pumping; she slows and lifts her palm. 39 (the stop): their real palms meet, everything still. **40a + 40b: the embrace, 2.73 s, from two angles**: Lily lands with her weight in her mother's arms, eyes shut, tears, cheek squashed on the shoulder; they rock together (about one bar per sway); her hands squeeze the coat on the claps; Maya's cheek on Lily's hair, eyes shut, her hand stroking the back of Lily's head, the bunches swinging with the rock. 41: the coffee callback, retimed to fit |
| 21.4–23.2 s (S20) | (global QC: "missing hands, disconnected limbs … unnatural anatomy") | coughing into her elbow, the hand dangled out over Lily's head | the arm folds: the point of the elbow in front of her mouth, the loosely closed hand back toward her other shoulder |

## The film, shot by shot (time → music → picture → caption)

Shots not listed here are V4's, unchanged (see `../film_v4/README.md` for their descriptions).

| # | Time (s) | Music | Picture | Caption |
|---|---|---|---|---|
| S08b | 9.091–10.909 | hook | the hug: Maya's hand strokes Lily's hair (V5 hand) | — |
| S19 | 19.545–21.364 | thermometer blips 19.55/19.77 | close on 38.9 in her hand → pull back to her face; she reads, swallows, sinks back; the hand lowers to the duvet | "A fever that / wouldn't break." |
| S20 | 21.364–23.182 | accent 21.82, clap 22.27 | the cough into the folded elbow (V5 arm) | (same) |
| S26 | 32.727–34.545 | monitor pairs 33.41/33.53, 34.32/34.44 | hand on her chest; two shallow breaths, two gasps, the collapse; Lily flinches | "Every breath was a fight." |
| S31 | 40.0–41.818 | ISOLATION | the nurse's bent arm, the glove on her shoulder (41.02), Maya's hand over it (41.12–41.48), her eyes to the drawing | "Families stayed apart / to keep each other safe." |
| S33 | 43.636–45.0 | glass melody; **percussion dipped** | Maya's phone: Lily's palm arrives on the screen | — |
| S34 | 45.0–46.364 | monitor answers 45.12 | Lily's tablet: her mother's palm meets hers | "Only a screen between them." |
| S35 | 46.364–47.273 | groove swells back | the two hands through the glass, the light gathers | (same) |
| S37a | 49.091–50.0 | full groove back | the door opens (49.12 + 0.46 s); Maya in it, at her true size; her hand to her heart | — |
| S37b | 50.0–50.909 | | closer: tears and a smile; the bag drops (50.3); her hand to her lips; she sinks down | — |
| S38a | 50.909–51.591 | | Lily: disbelief → joy; "Mom!"; the bunny falls | "Mom!" |
| S38b | 51.591–52.273 | 8ths | the run, slowing, her palm comes up | (same) |
| S39 | 52.273–52.727 | **one-beat stop** | their real palms meet; everything holds | (same) |
| S40a | 52.727–54.091 | **UPLIFT**; clap 53.18 | over Maya's shoulder: Lily's face, eyes shut, tears; her hands squeeze the coat on the claps; they rock | — |
| S40b | 54.091–55.455 | clap 54.09 | over Lily's shoulder: Maya's cheek on her hair, eyes shut, tears; one hand on her back, one stroking her head | — |
| S41 | 55.455–56.364 | the smell returns | the coffee callback (S21's framing in sunlight): she breathes in, her eyes open, she laughs and turns to Lily, the cup goes down | "She could smell again." |

From 56.364 s on (life returns, the end title "We all remember / 2020.", the loop) the film is V4's.

## Captions

The same 17 captions as V4, at y 1390, Inter 800. One was moved: "She could smell again." now starts after the coffee
cut (55.58–57.2 s, 1.62 s, 13.6 chars/s), because the embrace now runs to 55.455. It ends before the end title
appears (57.32 s). Deliberate exceptions in `SUBTITLE_TIMING_REPORT.md`: "Mom!" (1.4 s, one word on the run), "She
could smell again." (1.62 s), and the fast-cut captions V4 already had.

## Audio

- **Music:** `../music/full_v2/COVID19_LOCKDOWN_GROOVE_V2_FILM.wav`: the locked score with the percussion turned down
  under the video call (43.45–47.26 s) and the full groove back for "Weeks later" and the reunion. Everywhere else it
  is identical to the locked WAV (difference −138.5 dB). See `../music/full_v2/README.md`.
- **Narration:** unchanged (`assets/audio/narration.wav`, "In 2020, a deadly virus swept across the world."), duck
  5 dB under the line only. `mix_film.py` checks that the music is bit-identical to the V2 bed from 3.39 s on.
- **SFX** (`tools/sfx_full.py`, all synthesised; no voices, coughs or breaths). It is V4's stem with these retimings:
  a soft pat as the glove settles (41.04 s); the holdall dropping (50.43 s); Lily's footsteps on the new run (51.60,
  51.82, 52.05, 52.20 s, the last softer, all before the stop); the cup going back down in the coffee callback
  (56.33 s). The old cup tap at 54.62 s, which now fell in the middle of the embrace, was removed. Every 0.4 s window
  sits at least 11.8 LU under the music (median 21.7 LU); nothing sounds inside the stops.
- **Film mix:** −14.10 LUFS integrated, true peak −1.45 dBTP before AAC; grit median −25.8 dB (ok).

## QC

Measured on the delivered file `../COVID19_THE_YEAR_THE_WORLD_STOPPED_V2_FINAL_1080P60.mp4` (2026-12-18):

| Check | Result |
|---|---|
| Video | H.264 High, 1080×1920, yuv420p, `r_frame_rate` 60/1, **3600 frames counted** (`-count_frames`), 9.8 Mb/s |
| Duration | 60.000 s (= the soundtrack, 3600 / 60) |
| Audio | AAC 48 kHz stereo, 321 kb/s |
| Loudness after AAC | **−14.1 LUFS** integrated, true peak **−1.4 dBFS**, LRA 1.1 LU |
| Size | 75,972,706 bytes (76.0 MB, under the 100 MB limit) |
| `blackdetect` (0.1 s, pix_th 0.05) | no black segments |
| Stale segments | one encoded frame per render segment (3.0, 10.0, 18.0, 25.5, 33.5, 41.0, 46.0, 53.5 s) compared with a fresh lossless still: PSNR 36.2–37.2 dB in all eight, the same in every segment (film grain + CRF 19), so every segment is the current source |
| Encoded contact sheet | 240 frames from the MP4 (every 0.25 s) reviewed: every V5 shot is present at its time, captions in place, no missing hands, no disconnected limbs, no layer errors |
| Picture QC before render | 120 captioned stills (every 0.5 s) + close stills of every changed shot; one extra fix found and made (S20 cough, 21.6–23.0 s) |
| Music | `music/full_v2/` = the locked V1 master with the percussion dip 43.45–47.26 s only; identical to V1 outside it (see its README) |
| Film mix | bit-identical to the V2 music WAV from 3.389 s on (outside the narration duck); grit median −25.8 dB |
| Captions | 17 captions; `subtitle_report.js` flags the same short ones as V4 ("Mom!" 1.4 s by design) plus "She could smell again." at 1.62 s (13.6 chars/s) |
| Comparison | `../comparison_v5/` (13 V4 → V5 pairs at the fixed moments) and `../COMPARISON_V5.jpg` (overview) |

## Known weak spots (honest list)

- **What I checked, and what I can't:** single frames and contact sheets only. I cannot watch the motion in real time
  or hear the mix. The feel of the breathing rhythm, the run and the rocking embrace, and the SFX level on a phone
  speaker, are untested by eye and ear.
- **S26 (breathlessness):** the rig is frontal, so the chest expansion reads through the rising shoulders, the hand on
  the chest moving up, and the torso's breath swell. There is no true side-on view of the ribcage.
- **S31:** the nurse's forearm comes toward the camera, so it is drawn short (foreshortened) and fairly thick in the
  PPE sleeve. Once Maya's hand lies over the glove, only the glove's edge shows.
- **S19:** the camera's pull-back happens during the shot (a zoom from about 1.9× to 1.05×). It reads as a camera
  move, not a cut.
- **The embrace (S40a/b)** is drawn as two over-the-shoulder angles with a cut on 54.091. Each angle keeps the bodies
  locked together with a gentle rock and squeeze. It is not a single continuous 3D move.
- **Caption lengths** as listed above.

## Rebuild

```bash
cd episodes/covid19_2020/music/full/source && python3 render_full.py --stems /tmp/fullstems     # the locked stems (reference)
cd ../../full_v2/source && python3 render_v2.py --stems /tmp/stems_v2 && cd ../../../film_v5      # the V2 bed + its stems
python3 tools/make_beatmap.py --master ../music/full_v2/COVID19_LOCKDOWN_GROOVE_V2_FILM.wav \
  --stems /tmp/stems_v2 --ref-stems /tmp/fullstems          # src/beat_map.js: same events, envelopes of the V2 bed
python3 tools/mix_film.py --music ../music/full_v2/COVID19_LOCKDOWN_GROOVE_V2_FILM.wav --voice assets/audio/narration.wav \
  --start 0.05 --duck 5 --out /tmp/FILM_MIX_NOSFX.wav
python3 tools/sfx_full.py --music /tmp/FILM_MIX_NOSFX.wav --out /tmp/sfx_full.wav --margin 12
python3 tools/add_sfx.py --mix /tmp/FILM_MIX_NOSFX.wav --sfx /tmp/sfx_full.wav --out /tmp/FILM_MIX.wav
node tools/subtitle_report.js covid.html
bash tools/render_segments.sh covid.html 3600 /tmp/render 8
ffmpeg -f concat -safe 0 -i /tmp/render/list.txt -i /tmp/FILM_MIX.wav -map 0:v -map 1:a -c:v libx264 -preset slower \
  -crf 19 -maxrate 10M -bufsize 20M -pix_fmt yuv420p -profile:v high -level 4.2 -r 60 -c:a aac -b:a 320k -ar 48000 \
  -movflags +faststart ../COVID19_THE_YEAR_THE_WORLD_STOPPED_V2_FINAL_1080P60.mp4
bash tools/qc.sh ../COVID19_THE_YEAR_THE_WORLD_STOPPED_V2_FINAL_1080P60.mp4
```
