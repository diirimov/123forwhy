# PTSD: What It Feels Like · film (opening preview, 0–15 s)

Status: **opening preview delivered for approval.** The remaining 47.6 s is not built or rendered until the user
approves this opening (the brief's gate).

| Deliverable | File |
|---|---|
| Locked soundtrack | `../music/full/PTSD_FINAL.wav` (62.609 s, 138 BPM, −14.0 LUFS, −1.2 dBTP) |
| Opening preview | `../PTSD_OPENING_PREVIEW_15S_1080P60.mp4` (1080×1920, 60 fps, 900 frames) |
| Contact sheet (from the encoded file) | `../PTSD_OPENING_CONTACT_SHEET.png` |

## What is in it

| Time | Music | Picture | Text |
|---|---|---|---|
| 0.00 | hook, surge 1 | Close on Dad laughing; seven candle flames in his eyes | narration + subtitle "The crash happened five years ago." · title PTSD from 0.32 |
| 0.87 | bar 1 beat 3 | The table: Mia leans in to the cake | |
| 1.74 | bar 2 downbeat | The red balloon bursts (soft pop in the mix); he flinches | |
| 2.07 | top note D# | His smile is gone; headlights grow in his pupils; into the eye | "He's still there." |
| 3.48 | groove, bar 3 | Five years earlier: the road in the rain, wipers one sweep per beat, a finger taps the offbeat | "Five years earlier." |
| 5.22 | bar 4 | The younger man through the wet glass | |
| 6.96 | hook restated | Headlights ahead | "He survived a car crash." |
| 8.70 | bar 6 | He understands; 9.57 the brake on the kick; 10.0 the glare in his lane | |
| 10.43 | climb E–F#–G# | The glass cracks and bursts (no picture of the crash itself) | |
| 11.30 | peak G# | Stillness: hazard light on the beats, hands locked on the wheel | |
| 12.17 | bar 8 | Match cut: the same hands gripping the table edge | |
| 13.04 | heart alone | His face in the present: pale, sweating, not in the room | "His heart starts racing." |

## Code

A fork of the Alzheimer's V3.2 stack (itself Kuru → Tetanus → Black Death → Stroke). The inherited modules are
unchanged; this film's own files are `src/pt_*.js`:
`pt_reset` (clears the inherited shot list), `pt_lib` (eye reflections, title, POV hands, POV table), `pt_cast`
(Dad, Dad five years earlier, Mia: hair, beard, garments, crown), `pt_room` (the birthday dining room, cake,
balloons, guests), `pt_car` (road, glass, cabin, reverse angle, pedal, shatter), `pt_shots_a` (shots 0–15 s),
`pt_caps`, `pt_main`. `src/beat_map.js` comes from `tools/pt_beatmap.py`.

## Rebuild

```bash
python3 tools/mix_film.py --music ../music/full/PTSD_FINAL.wav --voice assets/narration.wav \
  --start 0.05 --duck 8 --release 0.35 --out FILM_MIX.wav       # asserts the music is bit-identical after 3.77 s
python3 tools/pt_sfx.py FILM_MIX.wav 1.7391 FILM_MIX.wav         # the soft balloon pop (inside the narration window)
bash tools/render_segments.sh film.html 900 /tmp/render 12       # window.PT_END = 15.0 in film.html
```
The preview audio is `FILM_MIX.wav` cut at 15.0 s with a 0.45 s fade (the picture fades with it).

## Known limits

Nobody has heard the audio or watched the motion: checks are measurements and stills. Background guests are
pre-painted pose sprites and are meant to stay out of focus. The narration subtitles follow the voice, so they are
faster than the house reading speed.
