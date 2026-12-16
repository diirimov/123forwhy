# PTSD: What It Feels Like — film V4 (animation polish pass)

V4 is a polish pass on the delivered V3 (`../film_v3/`, `../PTSD_V3_FINAL_1080P60.mp4`, both untouched). Same
soundtrack (locked), narration, cast, story, palette and shot timeline; the work is hands, arms, contact, acting and
the flashback-to-present centrepiece the user asked for after reviewing V3 (brief quoted in `../FEEDBACK_LOG.md`).

## Deliverable
`../PTSD_V4_FINAL_1080P60.mp4`: 1080x1920, H.264 High, yuv420p, 60/1 CFR, 3877 frames, 64.617 s; AAC 320k 48 kHz.
Measured on the encoded file: -14.1 LUFS integrated, peak -1.3 dBFS, no black frames, 80.6 MB. Contact sheet of the
encoded file: `../PTSD_V4_FINAL_CONTACT_SHEET.png`. Frame 3876 matches frame 0 (loop).

## What changed, by the user's note
| Time | Note | Change | Code |
|---|---|---|---|
| 0:01-0:03 | balloon pop, father's reaction | dry pop (peak -6 dBFS, 84 ms to -40 dB, extra 2.5 dB music dip for 150 ms); startle: eyes wide at +0.065 s, shoulders up, head duck, fist to collar (3D fist, cuff, faded band), frozen stare; guests react at staggered times | `src/pv4o_pop.js`, `src/pw_shots.js`, `tools/pv4_sfx.py` |
| 0:06-0:08 | soldiers' hands | chocolate bar re-staged with outside arms; overhand fists with knuckles and thumbs; bar with squares, foil and break face; shoulder hand raised above the caption | `src/pw_shots.js` (`pwW2Grip`, `pwChocHalf`) |
| 0:23-0:25 | laughing together | asynchronous laugh bursts, shoulder shake, head tilts, breaths, eye contact, individual faces | `src/pv3_flash.js` (`pv3fBursts`, `pv3fLaughEx`, `pv3fLaughBody`) |
| 0:26 | floating cake | cake seated on a clothed table with a contact shadow | `pv3fCakeSeated`, `pv3fCakeTable` |
| 0:35-0:37 | new: POV centrepiece | father's POV: the friend reaches toward the lens (35.08-36.0), match cut on the wrist to Mia's hand (36.0-36.92) | `pv3fMiaReachScene` |
| 0:37-0:44 | father's arm, Mia's arms, guests | fist arm rebuilt (`peFistArm`), Mia has connected arms and child hands, she continues from the reach (leaning in, horn down), mouths "Dad?" at 41.0-41.6 (each mouth shape held 5+ frames), guests have independent business; dressed near table | `src/pv4_end_a.js`, `src/pt_room.js` |
| 0:39-0:41 | aunt's entrance | turn-and-lean entrance with weight, not a slide | `src/pv4_end_a.js` |
| 0:50-0:52 | hand on his face | Mia soft in the foreground, bent child-scale arm, hand on his cheek below the cheekbone, contact shadow, he leans in | `src/pv4_end_a.js` (E8) |
| 0:51-0:55 | recognition | pupil fire reflection fades gradually (`peFire`), candle points on the five hits, warmth returns over 51.7-55.4 (`peWarm`), shoulders drop | `src/pv4_end_a.js` |
| 0:57-0:59 | crown teleport | Mia grips the crown with both hands, lifts it, carries it across, sets it crooked, nudges it; he looks up, small tired smile. He keeps it to the end; it leaves only inside the 0.66 s blend back to frame 0 | `src/pv4_end_b.js` (E12, E15) |
| 1:00-1:03 | hug, bracelet | her head on his chest, her hand gathers his shirt (folds), his arm behind her head with his hand cupping her far shoulder; ribbon crossed, pulled snug and bowed by two child hands, her hand rests on his | `src/pv4_end_b.js` (E13, E14) |
| 15-22 | acting (priority 3) | panting, tremor, twitches; Mia given arms; father's cloth-gripping arm rebuilt | `src/pv3_body.js` |
| whole film | continuity | the friend's red band is on his right wrist in every shot | `src/pv3_flash.js`, `src/pw_shots.js` |

`src/pv3_end.js` was split into `src/pv4_end_a.js` (to 55.385 s) and `src/pv4_end_b.js` (from 55.385 s).

## Sound
`tools/pv4_sfx.py` builds `FILM_MIX_V4.wav` and `SFX_V4_STEM.wav` from `FILM_MIX_NOSFX.wav` (cue table `CUES`; details
in `SFX_V4.md`, measurements in `SFX_V4_report.json`). The music is sample-identical outside 0-4.9 s (narration duck,
pop) and 10.55-11.35 s (muffle). Cues: pop 1.846, flutter 1.905, far boom 4.615, chocolate snap 6.461, blast 9.231 +
debris, thud 10.65, candle whoosh 25.846, fire crackle 26.77 and 31.85, hand on fist 44.5, cheek touch 50.36, crown
lift 56.85, crown set 57.72, shirt clutch 59.52, ribbon pull 61.3. No voices. Mix: -14.10 LUFS, -1.35 dBTP.

## Known weak spots
- Checked on stills and on the encoded file's frames only; motion and sound were not watched or heard.
- Hands in the hug and on the cheek are simpler 2D constructions than the 3D fists elsewhere.
- Subtitle report flags three captions (4.80, 7.00, 11.20 s); all three are unchanged from the approved V3.
- Snap, flutter and the second fire crackle are quiet and may not be audible on a phone speaker.

## Rebuild
```bash
python3 tools/pv4_sfx.py
bash tools/render_segments.sh film.html 3877 /tmp/render_v4 8
ffmpeg -f concat -safe 0 -i /tmp/render_v4/list.txt -i FILM_MIX_V4.wav -map 0:v -map 1:a -c:v libx264 -preset slower \
  -crf 19 -maxrate 10M -bufsize 20M -pix_fmt yuv420p -profile:v high -level 4.2 -r 60 -c:a aac -b:a 320k -ar 48000 \
  -movflags +faststart ../PTSD_V4_FINAL_1080P60.mp4
bash tools/qc.sh ../PTSD_V4_FINAL_1080P60.mp4
```

---
The V3 README follows for the sync table, captions and story notes, which still apply.

# PTSD: What It Feels Like — film V3 (final)

V3 continues the approved V2 ("War Veteran") on the approved V3 soundtrack (`../music/full_v3/PTSD_V3_FINAL.wav`,
"The Haunted Dance", 130 BPM, 64.615 s, locked). V2 (`../film_v2/`) and V1 (`../film/`) are untouched.

## Clock and mix
- `tools/pv3_beatmap.py` writes `src/beat_map.js` from `PTSD_V3_BEATMAP.json` (legacy event/env names mapped onto the
  new instruments).
- `FILM_MIX_NOSFX.wav`: `tools/mix_film.py --start 0.05 --duck 6 --release 0.35` (music identical from 4.837 s).
- `FILM_MIX.wav`: + balloon pop at 1.846 s (`tools/pt_sfx.py`) + the user's "brief auditory disorientation":
  a muffled low-pass crossfade 10.55-11.35 s (`tools/pv3_muffle.py`; untouched outside that window, asserted).

## Deliverable
`../PTSD_V3_FINAL_1080P60.mp4`: 1080x1920, H.264 High, yuv420p, 60/1 CFR, 3877 frames, 64.617 s; AAC 320k 48 kHz.
Measured on the encoded file: -14.1 LUFS integrated, LRA 2.8 LU, true peak -1.3 dBFS, no black frames (blackdetect),
79.2 MB. Contact sheet of the encoded file: `../PTSD_V3_FINAL_CONTACT_SHEET.png` (one frame per second).
The last frame (64.60 s) matches frame 0, so the film loops. The 0-22 s progress render is kept as a backup.

## Sync table (time -> music -> picture)
| Time (s) | Music | Picture |
|---|---|---|
| 0-3.7 | hook A, narration | birthday room, balloon bursts on 1.846, his eyes |
| 3.69-7.38 | hook A | the young soldier in the street; his friend steps in, shoulder bump, chocolate snapped on 6.461 and shared |
| 7.38-9.23 | MEMORY | "They promised to go home together"; hand on shoulder, eye contact |
| 9.23-11.08 | IMPACT 3+3+2 hits | independent blast reactions (friend first), volumetric dust, falls at different times; muffled roll |
| 11.08-14.77 | HANDS / BALLOON | the reaching hands, red wristband -> match to the red balloon scrap; the father's fist on the tablecloth |
| 14.77-22.15 | BODY build | gripping hands, sweat, the large glass-body anatomy plate synced to the heartbeat, over-the-shoulder to Mia, eye ECU, fall into the pupil on 22.154 |
| 22.15-25.85 | DROP: hook A, full band | warm memory: the two friends laughing at camp at dusk (mug, shove on the clap) |
| 25.85-27.69 | | birthday candles -> MATCH CUT 26.769 -> distant fires on a ruined skyline (same screen points) |
| 27.69-29.54 | | confetti over the father -> MATCH CUT 28.615 -> ash over the young soldier's face |
| 29.54-31.39 | hook B, full band (peak) | the burst balloon's red ribbon -> MATCH CUT 30.462 -> the friend's red wristband as he walks into the dust |
| 31.39-33.23 | beat-cut run | guests clapping, the burning street, firelight on the father's face, Mia laughing |
| 33.23-36.92 | | MATCH CUT: the friend's face where Mia's was, his last look and raised hand; dust closes; his hand -> MATCH CUT 36.000 -> Mia's hand reaching to her father's fist |
| 36.92-44.31 | call & response | the party goes on around him; Mia notices, walks round the table |
| 44.31-51.69 | hook B develop | her hand on his fist; she breathes with her palm on her chest; grounding: candles, balloons, her touch on his jaw |
| 51.69-53.54 | ACCENT_2 hits | their eyes meet; the grade flips warm, candle reflections in his eyes |
| 53.54-60.92 | WARM | he holds her hand (the friend's wristband still on his wrist), her crown on his head, a soft laugh, his hand still trembles slightly |
| 60.92-62.77 | TAG | she ties the red balloon ribbon beside the wristband |
| 62.77-64.62 | FINAL hit | his face, a small tired smile, candlelight; loops into frame 0 |

## Captions (18; `SUBTITLE_TIMING_REPORT.md`)
Narration (2), "Five years earlier.", "They promised / to go home together.", "Only one came home.",
"His heart / starts racing.", "His body prepares / for danger.", "Even though / he's safe.", "They laughed / like
brothers.", "Now, small things / pull him back.", "Candles. Confetti. / A red balloon.", "The memory feels / like it's
happening now.", "To everyone else, / it's a birthday party.", "She doesn't fix it. / She stays.", "Some days, / the
past is louder.", "Slowly, the room / comes back.", "Healing takes time. / And people who stay.", "Some wounds /
can't be seen."

## Source
`src/pw_*.js`, `pt_*.js` (V2 base), `pv3_hands.js` (opening hands), `pv3_body.js` + `pv3_anat.js` (14.8-22.2 s),
`pv3_flash.js` (22.2-36.9 s), `pv3_end.js` (36.9-64.6 s). `STORYBOARD_V3.md` is the shot plan for 22-64.6 s.
`review/` holds the review contact sheets of every round.

## Rebuild
```bash
python3 tools/pv3_beatmap.py                                  # beat map from the locked soundtrack
python3 tools/mix_film.py --music ../music/full_v3/PTSD_V3_FINAL.wav --voice assets/narration.wav \
  --start 0.05 --duck 6 --release 0.35 --out FILM_MIX_NOSFX.wav
python3 tools/pt_sfx.py && python3 tools/pv3_muffle.py        # balloon pop + 10.55-11.35 s muffle -> FILM_MIX.wav
bash tools/render_segments.sh film.html 3877 /tmp/render 8
ffmpeg -f concat -safe 0 -i /tmp/render/list.txt -i FILM_MIX.wav -map 0:v -map 1:a -c:v libx264 -preset slower \
  -crf 19 -maxrate 10M -bufsize 20M -pix_fmt yuv420p -profile:v high -level 4.2 -r 60 -c:a aac -b:a 320k -ar 48000 \
  -movflags +faststart ../PTSD_V3_FINAL_1080P60.mp4
```
