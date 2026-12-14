# The Stroke — V3

V3 polishes V2. The art direction, the character designs, the soundtrack (`music_v2/THE_STROKE_V2_FINAL.wav`, not
changed), the opening narration and the story are kept. V1 (`film/`) and V2 (`film_v2/`, `THE_STROKE_V2_1080P60.mp4`)
are untouched; V3 lives in `film_v3/` and renders `THE_STROKE_V3_1080P60.mp4` (63.75 s, 1080×1920, 60 fps,
3825 frames).

## Deliverables
| File | Spec |
|---|---|
| `THE_STROKE_V3_1080P60.mp4` | 1080×1920, 60/1 CFR, 3825 frames, 63.75 s, H.264 High, AAC 320k 48 kHz; −14.0 LUFS, −1.4 dBFS after AAC; 67.2 MB |
| `film_v3/FILM_MIX.wav` | music V2 (unchanged) + the opening line (5 dB duck under the voice only) + SFX V3 |
| `film_v3/assets/audio/SFX_V3.wav` | synthesised SFX stem, 15 LU under the music (`film_v3/tools/sfx_v3.py`) |
| `film_v3/SUBTITLE_TIMING_REPORT.md` | caption timing check (16 captions) |

## What changed from V2
**1. Hands and arms (new `src/st3_hands.js`; `st2_body.js` gained explicit elbows and custom hands)**
- Elbows can now be placed explicitly, so forearms can come toward the camera instead of being drawn as straight
  tubes.
- New hand drawings:
  - a back-of-hand view with five jointed fingers, knuckle creases, nails and a separate thumb;
  - a hand wrapped round a mug, with the fingers curving round the front and contact shadows under them;
  - fingers hooked through the handle, with the outer part of the handle drawn over them;
  - a phone held flat against her ear, the bottom of the phone toward her mouth and the elbow tucked in.
- Fixed at 0 s (breakfast: his mug held by the handle, hers cupped in both hands, both mugs at real size), 6 s (the
  weak hand is now seen from above: it lifts, falls on the beat, his other hand catches the forearm and hers covers
  it), 9 s (the phone touches her ear), 42 s (rehab) and 48 s (the final breakfast).

**2. Medical sequence: 4.7 s shorter**
- The second vessel shot is gone. The clot shot runs from 16.875 to 20.625 s and the rupture is now at 22.5 s.
- The freed time is a new ambulance interior, three shots from 25.31 to 30.0 s:
  - AMB1, wide: he is on the stretcher and she holds his hand. Streetlight bands sweep across the cab every 1.15 s
    and blue/red beacon light washes over them.
  - AMB2, ECU: her hand over his on the red blanket. She squeezes on the beat at 27.66 s.
  - AMB3, close-up of her: fear, a tear, a swallow, a small nod.
  - New caption: "SHE NEVER / LET GO."

**3. Rehabilitation, the emotional heart (new `src/st3_rehab.js`)**
- The night ward is shortened to one bar (37.5–39.375 s).
- R1: his affected hand wraps the mug. It rises about a hand's width with a growing tremor, sags, and drops back onto
  the table with a clack on the beat at 40.78 s; coffee slops.
  - His expression: effort, then his head goes down and his jaw sets.
  - Hers: hope, then worry.
- R2, close-up of him: he looks down at the hand, breathes out, and closes his eyes on the beat.
- R3, ECU: her hand slides in from the right and cups the mug under his hand; the trembling eases.
- R4: they lift it together and it stays up. They look at each other; he gives a small smile and her eyes are wet.

**4. Final breakfast (new `src/st3_final.js`)**
- The same kitchen and the same mugs as frame 0, now at full size.
- F2: his hand lies by his mug; she watches, nervous.
- F3: his fingers close round the handle.
- F4: he lifts it alone, and it is up on the F major chord at 50.625 s. She holds her own mug tight.
- F5 (new): a close-up of her, nervous at first, then relieved: a real smile and wet eyes.

**5. B.E. FAST in 6.6 s (new `src/st3_fast.js`)**
- One full-screen card per sign, two beats each (52.5–59.06 s): the word at 170 px, a 60 px description, and a
  progress row of the six letters.
- Each sign has an animated illustration:
  - BALANCE: a figure that sways while the floor tilts;
  - EYES: an eye whose field of view goes dark on one side;
  - FACE: a face whose mouth corner and eyelid droop;
  - ARMS: a figure with both arms raised, one of which drifts down;
  - SPEECH: a speech bubble whose letters smear and wobble;
  - TIME: a clock whose hand races, next to a ringing call button.
- The call card ("SEE A SIGN? / CALL EMERGENCY SERVICES NOW.") and the dissolve back to frame 0 are kept.

**6. Sound (the music itself is unchanged)**
- At 0.94 s, a distinct ceramic impact: the mug's body note plus bright modes and a wood thud. Then the tumbles, the
  splash, coffee trickling off the table edge, and single drips.
- A soft thud as his hand falls (6.56 s).
- The ambulance: the siren swells outside, then inside there is road rumble, the siren muffled through the walls, a
  soft air swell for each passing streetlight, monitor beeps, and a heartbeat on the squeeze.
- Rehab: room tone; the mug lifting off, rattling, the clack, a slosh, and the rattling easing under her hand.
- Final breakfast: a fingertip on the handle, the lift-off clink and a small slosh.
- A soft whoosh as each B.E. FAST card slides in.
- No voices.

## QC
- ffprobe: 3825 frames, 60/1, 63.750 s. Loudness after AAC: −14.0 LUFS, peak −1.4 dBFS.
- blackdetect: one intentional 0.12 s black at 11.20 s, the dive through the pupil (unchanged from V2).
- The contact sheet of the encoded file matches the previews.
- Caption report: the ER captions are short by design (as in V2).

## Sync (time → music → picture)
| t (s) | music | picture |
|---|---|---|
| 0.9375 | accent | the mug hits the table: ceramic impact, splash |
| 6.5625 | beat | his weak hand drops onto the table (overhead) |
| 16.875 | bar 9 | the clot lodges (M3) |
| 22.5 | bar 12 | the vessel ruptures (M4) |
| 25.3125 | beat | cut inside the ambulance |
| 27.656 | beat | she squeezes his hand |
| 40.78 | beat | the mug drops back: the failed lift |
| 41.72 | beat | his eyes close in frustration |
| 42.19 | beat | her hand arrives under his |
| 50.625 | F major chord | the mug is up; he did it alone |
| 51.094 | beat | cut to her relief |
| 52.5–58.6 | every 2 beats | B.E. FAST cards |
| 61.875 | final hit | the call card thumps |

## Rebuild
```bash
cd episodes/the_stroke/film_v3
python3 tools/mix_film.py --music ../music_v2/THE_STROKE_V2_FINAL.wav --voice assets/narration.wav \
  --start 0.03 --duck 5 --attack 0.12 --release 0.45 --out /tmp/MV3.wav
python3 tools/sfx_v3.py && python3 tools/add_sfx.py /tmp/MV3.wav assets/audio/SFX_V3.wav FILM_MIX.wav
bash tools/render_segments.sh film.html 3825 /tmp/render3 8
ffmpeg -f concat -safe 0 -i /tmp/render3/list.txt -i FILM_MIX.wav -map 0:v -map 1:a -c:v libx264 -preset slower -crf 19 \
  -maxrate 10M -bufsize 20M -pix_fmt yuv420p -profile:v high -level 4.2 -r 60 -c:a aac -b:a 320k -ar 48000 \
  -movflags +faststart ../THE_STROKE_V3_1080P60.mp4
bash tools/qc.sh ../THE_STROKE_V3_1080P60.mp4
```
