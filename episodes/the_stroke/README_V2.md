# The Stroke — V2

V2 is a quality upgrade of V1. It keeps the same 2D identity, characters, medical style and core music; V1 (`film/`,
`music/`, `THE_STROKE_V1_1080P60.mp4`) is untouched. The film is a 63.75 s vertical film (1080×1920, 60 fps,
3825 frames). The one spoken line is at 0.03 s ("He was fine a second ago.", Kokoro `bm_george`). After that the
story is told by the captions, the picture and the music.

## Deliverables
| File | Spec |
|---|---|
| `THE_STROKE_V2_1080P60.mp4` | 1080×1920, 60/1 CFR, 3825 frames, H.264 High, AAC 320k 48 kHz |
| `music_v2/THE_STROKE_V2_FINAL.wav` / `.mp3`, `stems/` | V2 arrangement of the approved track: 34 bars, 63.75 s, −14.00 LUFS, −1.60 dBTP (see `music_v2/README.md`) |
| `film_v2/FILM_MIX.wav` | music V2 + the opening line (5 dB duck under the voice only) + the SFX stem; −14.0 LUFS, −1.23 dBTP |
| `film_v2/assets/audio/SFX_V2.wav` | synthesised SFX, about 14 LU under the music (`tools/sfx_v2.py`) |
| `film_v2/SUBTITLE_TIMING_REPORT.md` | caption timing check (15 captions) |

## What changed from V1
- **Opening, rebuilt:**
  - Breakfast laughter, then his grip fails at 0.5 s.
  - The mug hits on the strong accent at 0.9375 s: ceramic knock, coffee splash and puddle, then the toppled mug on
    the table.
  - 1.9 s: ECU of his half smile; the drop is on his right side (screen left), and every later shot uses the same side.
  - 2.8 s: her confusion turns to fear.
  - Then the over-the-shoulder struggle to speak, a table-level ECU of his weak hand falling, and she calls at once,
    with the phone held at her ear.
- **Characters:**
  - A new body layer (`st2_body.js`) with anatomical arms, five-finger hands with per-finger curl, grips, breathing,
    gaze and brows.
  - The couple look at each other.
  - Her arc: confusion → fear → urgency (the call, "7:42") → exhaustion (night ward) → support (rehab) → being moved
    (the lift).
  - The table and mug are drawn in correct layers, with contact shadows.
- **Story and medicine:**
  - A push into his eye becomes the artery.
  - A clot lodges at 15.0 s and starved neurons dim.
  - Full-screen ISCHEMIC (a clot) and then full-screen HEMORRHAGIC (a bleed: the vessel ruptures at 26.25 s). There
    are no split screens.
  - A clean anatomical brain (no scratchy strokes).
- **Environments:**
  - The ambulance has a parallax road, rotating wheels, a light bar, beacon pools and sliding reflections.
  - The ER has walking staff behind the doctor.
  - "When did it start?" / "7:42." cuts to the same kitchen clock (in V1 it read 7:42; here it runs 7:42 → 7:51).
  - Then a CT scan, a night ward and rehab.
- **Ending:**
  - Rehab: his trembling hand on the mug, her hand sliding under his and steadying it.
  - "MONTHS LATER.", then the same kitchen. His fingers close round the handle one by one and he lifts the mug
    himself on the Picardy F-major chord (50.625 s). She covers her mouth, moved. Caption: "HE HELD HIS COFFEE AGAIN."
  - "RECOVERY IS DIFFERENT FOR EVERYONE." (no promise that everyone recovers).
  - A large, readable B.E. FAST list (letter, word, sign; one row per beat). Then "SEE A SIGN? CALL EMERGENCY SERVICES
    NOW." with a green handset, and a dissolve into frame 0 for the loop.
- **Music (V2 arrangement):**
  - The hook and groove are kept and developed: a counter-melody, a half-time "tender" section, a plucked hope
    variation and a Picardy lift.
  - The hard stops at 37 s and 45 s are now a downlifter with a low-pass sweep, and a riser with a reverse swell.
- **SFX:** mug knock and tumble, splash, phone taps, distant siren, heartbeat (eye push), a doppler ambulance, ER room
  tone and monitor beeps, the night-ward monitor, the rehab mug rattle, and a gentle ceramic clink on the lift. No
  voices.

## Sync highlights
| Time (s) | Music | Picture |
|---|---|---|
| 0.00 | hook from sample 0 | breakfast in motion, laughing |
| 0.9375 | mug-hit accent | the mug hits the floor, splash |
| 1.875 | bar 2 | ECU half smile; caption "HE WAS HAVING A STROKE." |
| 9.45–11.1 | heartbeat SFX | push into his eye → vessel |
| 15.000 | "wrong" section | the clot lodges, flow stops |
| 26.25 | bar 15 | the vessel ruptures (bleed) |
| 30.000 | climax impact | the ambulance tears into frame |
| 37.03–37.5 | downlifter / sweep | the CT fades to the night ward |
| 44.06–45.0 | riser | the trembling hand steadies; "MONTHS LATER." on 45.0 |
| 50.625 | F-major (Picardy) chord | the mug reaches its highest point; her hand to her mouth |
| 52.5 | return impact | B.E. FAST header slam, rows on the beats |
| 61.875 | final hit | flash on the call-now card → loop |

## Medical notes
These are the same checked claims as in V1 (see `README.md`):
- A clot (ischemic) and a bleed (hemorrhagic) are shown as different things, and the scan tells them apart.
- Time of onset matters ("7:42").
- Signs vary from person to person.
- Recovery is not promised.
- No statistics are quoted.

## Rebuild
```bash
cd episodes/the_stroke/music_v2/source && python3 stroke_track_v2.py full     # soundtrack V2
cd ../../film_v2 && python3 tools/st2_beatmap.py                               # beat map -> src/beat_map.js
python3 tools/mix_film.py --music ../music_v2/THE_STROKE_V2_FINAL.wav --voice assets/narration.wav \
  --start 0.03 --duck 5 --attack 0.12 --release 0.45 --out /tmp/MV.wav
python3 tools/sfx_v2.py && python3 tools/add_sfx.py /tmp/MV.wav assets/audio/SFX_V2.wav FILM_MIX.wav
bash tools/render_segments.sh film.html 3825 /tmp/render 8
ffmpeg -f concat -safe 0 -i /tmp/render/list.txt -i FILM_MIX.wav -map 0:v -map 1:a -c:v libx264 -preset slower -crf 19 \
  -maxrate 10M -bufsize 20M -pix_fmt yuv420p -profile:v high -level 4.2 -r 60 -c:a aac -b:a 320k -ar 48000 \
  -movflags +faststart ../THE_STROKE_V2_1080P60.mp4
```
