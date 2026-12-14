# The Stroke — V1

A 60.0 s vertical medical story (1080×1920, 60 fps, English). One spoken line at 0.03 s ("He was fine a second ago.",
Kokoro `bm_george`, 1.8 s); after that, the captions carry the story. Every cut, freeze and reveal is computed from the
approved soundtrack's timestamps (`film/src/beat_map.js`).

## Deliverables
| File | Spec |
|---|---|
| `music/THE_STROKE_FINAL.wav` / `.mp3` | the approved track (hook A): 128 BPM, F Phrygian, 32 bars = 60.000 s, −14.0 LUFS, −2.3 dBTP |
| `music/source/stroke_track.py` | the generator (`python3 stroke_track.py full A`) |
| `film/FILM_MIX.wav` | track + the opening line, music ducked 5 dB under the voice only; bit-identical to the track from 2.281 s |
| `THE_STROKE_V1_1080P60.mp4` | 1080×1920, 60/1 CFR, 3600 frames, H.264 High, AAC 320k 48 kHz |

## Base implementation (reused, not rebuilt)
The Black Death final-master stack (`claude/wizardly-tesla-govfmk`, `film_v5`), the newest approved build of the Tetanus
V4 face rig: `tt_face` (Kuru V3 lineage, modern clothing), `bd2_look`, Black Death's continuous-sleeve arm (`stArm`),
`k2_base`, `motion`, `stage` and the house toolchain (`render_segments.sh`, `mix_film.py`, `qc.sh`). Episode-only
changes to the copied `tt_face.js`: a one-sided lower-face **droop** channel (`droop`, `dSide`), and softer nostrils.
No other episode was touched.

New: `st_cast.js` (David, his daughter, ER doctor, paramedic, physio), `st_sets.js` (kitchen with the 7:42 clock,
street + ambulance, ER bay, CT room, rehab gym), `st_med.js` (artery tree + clot, neurons, clot/bleed split,
CT slice, anatomical brain, BE FAST icons), `st_shots_a/b/c.js` (25 shots), `st_main.js`, `lab/st_sheet.html`
(model sheets). Shot list and timings: `STORYBOARD.md`.

## Sync highlights
| Time (s) | Music | Picture |
|---|---|---|
| 0.00 | hook from sample 0 | breakfast already in motion; laughs pulse on the hook notes |
| 4.6875 | bar 3 beat 3 | the cup hits the table → freeze held to the 5.625 downbeat |
| 5.625 | downbeat | the face droops |
| 15.000 | the "wrong" section after the snare fill | the clot lodges; flow beyond it stops |
| 16.9–22.5 | 3-against-4 pulse | starved neurons flicker on the pulse and go dark one by one |
| 30.000 | impact | the call |
| 37.03–37.5 | the music's cut | the room goes dark, only the clock (7:42) glows |
| 44.53–45.0 | the music's cut | only the CT scan glows |
| 45.000 | impact, pads | rehab, soft morning |
| 52.5–54.84 | beats | B E F A S T icons, one per beat |
| 58.125 | final hit | all icons and the brain flash |

## Medical notes (checked claims)
- A stroke happens when blood flow to part of the brain is blocked (**ischemic**: a clot) or a vessel bursts
  (**hemorrhagic**: a bleed). They are different and treated differently; the film shows both, never as the same thing.
- Brain cells deprived of blood begin to die, but not all at once (the region around the core can survive for a time),
  hence the gradual dimming.
- Typical sudden signs: one-sided face droop, arm weakness, speech difficulty, loss of balance, vision problems
  (BE FAST: Balance, Eyes, Face, Arms, Speech, Time). Symptoms vary; not every stroke shows all of them.
- Emergency services first; noting the time the symptoms began matters, because treatment options depend on it.
- Brain imaging (CT shown) comes before treatment: it distinguishes a bleed from a clot. The CT slice is drawn
  without an invented lesion (early ischemic strokes can look normal on CT).
- Recovery: rehabilitation helps many people regain some function; the film does not promise full recovery.
- No statistics are quoted.

## Rebuild
```bash
cd episodes/the_stroke/music/source && python3 stroke_track.py full A        # soundtrack (approved; do not change)
cd ../../film && python3 tools/st_beatmap.py                                   # beat map (verifies vs onsets)
python3 tools/narration.py "He was fine a second ago." --music ../music/THE_STROKE_FINAL.wav --out /tmp/n --speed 1.15
python3 tools/mix_film.py --music ../music/THE_STROKE_FINAL.wav --voice assets/narration.wav --start 0.03 --duck 5 --attack 0.12 --release 0.45 --out FILM_MIX.wav
bash tools/render_segments.sh film.html 3600 /tmp/render 8
ffmpeg -f concat -safe 0 -i /tmp/render/list.txt -i FILM_MIX.wav -map 0:v -map 1:a -c:v libx264 -preset slower -crf 19 \
  -maxrate 10M -bufsize 20M -pix_fmt yuv420p -profile:v high -level 4.2 -r 60 -c:a aac -b:a 320k -ar 48000 \
  -movflags +faststart ../THE_STROKE_V1_1080P60.mp4
```
