# What Social Anxiety Feels Like — film V4: the final polish pass

The polish brief on the delivered V3 film (`../BRIEF_POLISH.md`, logged in `../FEEDBACK_LOG.md`): "The final video is
very good." Keep the visual style, story, characters, lighting and soundtrack; make one targeted animation pass on the
mirror, the hallway, the cafeteria and the unsent message, then a final QC pass for frozen poses, disconnected hands,
joint rotations and abrupt motion. Same story, same 58 shots on the same music, same 15 captions, same audio file,
1080×1920, 60 fps, 3652 frames, the door-handle loop kept. `../film_v3/` (the V3 final) and every earlier version are
kept untouched.

## Deliverables

| File | What |
|---|---|
| `SOCIAL_ANXIETY_V4_FINAL_1080P60.mp4` | the film: H.264 High, yuv420p, 60/1 CFR, AAC 320k 48 kHz (specs below) |
| `FILM_MIX_FULL.wav` | its audio, the V3 mix unchanged (md5 `63f9486ce7656bd8f70cabf56c38c7fc`): the locked track + the narration line + the heartbeat stem |
| `frames/` | key stills of every changed moment, taken from the final MP4 (`v4_<time>_<what>.jpg`) |

## Verified specs

| Check | Result |
|---|---|
| Video | H.264 High, 1080×1920, `r_frame_rate` 60/1, avg 60/1, **3652 frames** (the same as V3) |
| Audio | AAC 320k, 48 kHz stereo |
| Duration | 60.869 s (the same as V3; the locked track is 60.870 s) |
| Loudness after AAC | **−14.0 LUFS** integrated, LRA 1.9 LU, peak **−1.4 dBFS** (the same as V3) |
| Audio identity | the decoded audio stream of the V4 MP4 has the same MD5 as V3's (`06766d71799b29e7ffe9cbb271cb4099`); the mix WAV is V3's file, unchanged |
| Black frames (≥ 0.1 s) | none |
| Size | 71.1 MB (71,058,664 bytes), under GitHub's 100 MB |
| Encoded-file contact sheet | a frame every 2 s and the 16 key stills in `frames/`: they match the source stills (no stale segment) |
| Loop seam | last frame → frame 0 changes 0.59 (mean, 135×240 grey), within the film's own frame-to-frame change there (0.42–1.28) |


## What changed, point by point

### 1. Mirror (8.26–12.17 s, `src/sa2b.js`)

| Time (s) | V3 | V4 |
|---|---|---|
| 7.94–8.26 | the shirt-hem tug in the fitting montage showed round "knuckle" blobs | real hands: fingers curled over the shirt fronts, knuckles and thumb visible, wrists in line |
| 8.50–8.86 | the hand rose to the hair as an open "C" beside the face | thumb tucked, a soft hand |
| 9.13–9.65 | after the fringe push the hand waved down through the air | it smooths the side of his hair edge-on, turns flat at the neck, brushes down the hoodie front (contact shadow) and drops out of frame; the wrist never bends backward |
| 9.45–10.0 | breathing | a held breath: chest and shoulders up, a tremor, then the release |
| 9.74–10.80 | a smile that rose to 0.72 | a lopsided, closed-mouth nervous smile that does not reach the eyes: a first try that slips on the breath out, a small "hi" on the lead, a practised smile held 10.48–10.62, a glance away, one corner fading last, a swallow at 10.80 |
| all through | | eye saccades (his eyes, his mouth, away, back, down to the pack), blinks at 8.48, 9.3, 9.99, 10.76, 10.95, a slow weight shift |
| 10.84–11.30 | the take ended with his hands down; shot 8 began with the backpack on | **the pickup is now visible**: he bends, reaches off-frame, takes the pack by its strap (11.01), lifts it elbow first (the arm keeps its length) and the pack swings under his fist; the camera eases back to keep it in the glass |
| 11.30 | a plain cut | **match on action**: the same forearm, level, continues into shot 8 (mirrored side) and the fist settles on the strap on the 11.739 clap |
| 11.30–12.17 | the frame nearly held still at 11.85–12.03 | the pack top bounces as he shrugs it on, the other hand closes on its strap, a second grip squeeze at 12.0, a breath, a glance away and back, a nod, a slow push-in |

### 2. Hallway (15.22–18.70 s, `src/sa3_corridor.js`)

Every background student in b1/b2 now runs on their own clocks (`s3b4Person`): irregular single and double blinks,
glances and head turns, slow weight shifts from foot to foot, three talking pairs (phrases with mouth movement, nods,
brow lifts, a hand gesture), phones (one student typing, Maya scrolling with thumb flicks) and a new foreground friend
leaning over a classmate's phone. The pairs that seem to turn and whisper in his POV keep their staging. The rest of
the corridor (b3–b6) is pixel-identical to V3 (checked by hash at 7 times from 18.70 to 22.55 s).

### 3. Cafeteria (34.78–45.22 s, `src/sa3_cafe.js`)

| Time (s) | V3 | V4 |
|---|---|---|
| 34.78–45.22 | the ~60 background diners had shared idles | each diner runs on **their own uneven clock**: bites on varied cycles (sometimes skipped to talk), talkers speak in phrases with mouth syllables, brow lifts and hand beats, listeners nod at the end of a phrase, phones with thumb flicks and look-ups (one shows the screen to a friend who leans in), glances at a mate, another table or the windows, slow weight drift, irregular single and double blinks; the lunch line gets the same (menu eyes, phrases, a phone look-up). The girls' table keeps its approved acting |
| D5 41.739–42.826 | over the table: Lily notices him, smiles, lifts the bag off the chair | **his POV on a long lens**, so she looks into the lens: 41.78 her eyes find him, a soft brow lift; 41.88 a warm closed-mouth smile; 41.96 a glance at the bag, she leans to it and takes the handle (the arm keeps its length, the wrist in line); the bag hangs from her fist and swings onto her own chair back (42.08–42.36); the fingers open, and from 42.45 her hand unfolds **palm up toward the empty chair**, a glance at the chair, a small head tilt and a nod (42.5–42.8). On the dropout (42.609) the POV stops while she holds the offer |
| D6 42.826–43.478 | he stops mid-step, eyes on his tray | **his hesitation**, frontal: he holds his breath, eyes on her; on the slam (43.05) a hopeful half step toward her (brows up, almost a smile, a breath in), the tray trembles; it stalls at 43.2: a blink, eyes drop to the tray, a swallow (43.24), the weight rocks back; 43.40 his eyes go to the windows |
| D7 43.478–43.913 | he turns away | the turn starts on the cut; Lily's smile fades from 43.56 and her hand goes back to the table |
| D8 43.913–45.217 | the bag goes back | re-timed to the new cuts; the put-back (44.42–44.72) uses the same grip, the fist on the handle, no jump on landing |

The cuts moved only inside 41.74–43.91 and stay on the 16th grid: D5 41.7391, D6 42.8261, D7 43.4783, D8a 43.9130.
"She was saving / him a seat." (41.87–44.20) still starts and ends away from any cut. The night's lunch memory (M3,
50.435) replays the turn away from its new time (source 43.635 instead of 43.20).

### 4. The unsent message (52.17–55.0 s, `src/sa3_night.js`)

| | V3 | V4 |
|---|---|---|
| the whole message on screen | only briefly: the doubt close-up followed the last typed burst | **0.92 s** (53.000–53.900) whole and still before the thumb moves to delete; N6 now ends on the 53.913 bar |
| text size | 40 px | 52 px (×1.3), two lines, line height 66 |
| hesitation | thumb hovers | the thumb creeps toward Send and twitches back (53.42), then the doubt close-up (N7), then the backspace held, slow then faster (54.55–54.95) |

### 5. Whole-film QC (all files)

A scan of the V3 MP4 for held stretches and in-shot jumps (135×240 grey frames, all 58 cuts excluded), then the
source with `tools/freeze_scan.js` (grain off) on every changed range, stills every 0.3 s with 100 % crops of every
hand in the unchanged ranges.

| Time (s) | Found | Fix |
|---|---|---|
| 7.94–8.26 | blob fists on the shirt hem | real hands (point 1) |
| 11.85–12.03 | shot 8 nearly frozen | alive to the cut (point 1) |
| 32.83–33.03 | C8 (the class answers) nearly held before its cut | the camera keeps a little linear speed into the cut, a second nod from Ms Hale, a small lean |
| 48.07–48.25 | N2 (top-down, awake) nearly held | camera and roll keep a little linear speed |
| 55.47–55.65 | N9, inside the musical stop | kept still on purpose (the stop), his eyes now drift in it |
| 57.42–57.77, 58.20–58.68 | E1 (the clock to morning) held | he turns to the grey window, breathes out, his lids grow heavy before he sleeps |
| 59.77–60.42 | the door hand before the loop held still | the fingers re-settle on the lever and the thumb shifts (t < 0 only: frame 0 is bit-identical to V3, so the loop seam is unchanged) |

Every other in-shot jump the scan found is intentional (the outfit match cuts, the shirt landing, the classroom whip
and slam, the memory flashes, the typing key pops, the stops). Hands checked and left as they were: the classroom
and corridor hands, the tray carry, the phone at night (still simple in the moonlight, see weak spots).

## Render and verification

Only the segments that hold changed pixels were rendered again (32 segments of 115 frames, CLAUDE.md §8 polish
pass): 4–9 (mirror, hallway), 16–31 (C8, cafeteria, the night, the memories that replay the mirror and the lunch,
the message, E1, the door pre-roll). Segments 0–3 and 10–15 were reused from the V3 render after stills from the V3
and V4 code were byte-identical at their first, middle and last frames (30/30), and every one of the 32 assembled
segments was then compared with a still rendered from the final code at its first, middle and last frame
(PSNR 43.7–49.6 dB for all 96; a wrong frame scores about 12 dB). The re-rendered cafeteria segments 18–20 were checked
by hash against the final code because a late fix moved Lily's bag 6.5 cm (19 and 20 were rendered again).

Freeze scan with the grain off (`tools/freeze_scan.js`, mean change per 0.05 s on 135×240 grey), V3 → V4:

| Time (s) | Where | V3 | V4 |
|---|---|---|---|
| 11.85–12.15 | shot 8, the strap grip | 1.12–1.52 | 2.71–3.81 |
| 32.85–33.00 | C8 into its cut | 0.33–0.67 | 0.50–0.78 |
| 48.05–48.25 | N2 | 0.39–0.52 | 0.43–0.53 |
| 57.45–57.80 | E1 | 0.45–0.70 | 0.49–0.72 |
| 59.95–60.40 | the door hand before the loop | 0.39–0.71 | 0.53–1.08 |

The night stretches (N2, E1) are slow on purpose (lying awake in the dark): V4 adds his turn to the window, a sigh
and heavy lids, and the eyes keep moving, but they remain the quietest moments of the film after the musical stops.

## Sync (unchanged picture-to-music contract, the V4 moments)

| Time (s) | Music | Picture |
|---|---|---|
| 9.565 | dropout | the held breath, chest up |
| 10.0 | band back | the smile tries again on the lead |
| 11.01 | | he takes the pack by the strap |
| 11.304 | cut | match on action, the forearm continues |
| 11.739 | clap | the fist lands on the strap |
| 16.956 | glock giggle | the corridor pairs whisper; around them the extras keep their own business |
| 41.78 | | Lily's eyes find him (his POV) |
| 42.08–42.36 | | the bag onto her chair |
| 42.45–42.8 | | the palm-up offer, the nod |
| 42.609 | DROPOUT | his POV stops; she holds the offer |
| 42.826 | 16th | cut to his face, breath held |
| 43.043 | slam back | the hopeful half step |
| 43.24 | | the swallow, the weight rocks back |
| 43.478 | 16th | he turns away |
| 53.000–53.900 | the night's ticks | the full message held, readable |
| 53.913 | bar | cut to his doubt |
| 54.55–54.95 | | deleted, slow then faster |
| 60.870 → 0 | the loop | the door hand re-settles and flows into frame 0 |

## Known weak spots (not fixed)

- Mirror: at 9.30–9.35 the hand by his ear is edge-on with the thumb a little out; the backpack is on screen only about
  0.1 s (11.20–11.30) near the frame edge; shot 8 opens with the pack already on both shoulders (the cut hides the
  second strap) and his right fist sits beside the strap until the grip on the 11.739 clap.
- Cafeteria: at the lift (42.08–42.25) Lily's elbow sits low by the table edge with a sharp bend; the lean tilts her
  head at 42.08–42.20; the half step on the slam (43.05) starts quickly; Lily's face in D8b (44.4–44.7) is still the
  weakest frame of the scene; the background diners' new life is small at phone size.
- Hallway: the far figures are small, so their blinks and glances are subtle at phone size.
- Kept from V3 (not part of this brief): C7 (29.6–31.3 s) stretched stares are busts without arms; the night hands
  on the phone are simple in the moonlight; "I knew the answer." reads at 7.8 chars/s.

I can't watch the motion in real time or listen to the audio. Motion was judged from stills, dense frame strips,
100 % crops and the freeze scan; the audio was checked by sample comparison and loudness measurement.

## Source map (changed files)

| File | V4 change |
|---|---|
| `src/sa2a.js` | the door hand's pre-roll before the loop point (t < 0 only) |
| `src/sa2b.js` | the mirror take and shot 8 (S3A_HEMH, S3A_RTRAIL, S3A_RPICK, `s3aPackSwing`; `saMirror2` gained an `o.before` hook) |
| `src/sa3_corridor.js` | `s3b4Person`: independent background life in b1/b2 |
| `src/sa3_class.js` | C8 camera and Ms Hale's second nod |
| `src/sa3_cafe.js` | background diners' clocks, D5–D7 rebuilt, D8 re-timed, D5 culls off-frame tables |
| `src/sa3_night.js` | N2, N9, E1 alive; N6–N8 the readable message; the lunch memory's source moved to 43.635 |

Everything else is V3's (`../film_v3/README.md` has the full shot table, captions, audio and story).

## Rebuild

```bash
cd episodes/social_anxiety/film_v4
export NODE_PATH=$(npm root -g)
node tools/shotlist.js film.html
node tools/freeze_scan.js film_clean.html 0 60.85 0.1 > scan.tsv
bash tools/render_segments.sh film.html 3652 /tmp/render_v4 32      # or only the changed segments, see above
ffmpeg -f concat -safe 0 -i /tmp/render_v4/list.txt -i FILM_MIX_FULL.wav -map 0:v -map 1:a -c:v libx264 -preset slower \
  -crf 19 -maxrate 10M -bufsize 20M -pix_fmt yuv420p -profile:v high -level 4.2 -r 60 -c:a aac -b:a 320k -ar 48000 \
  -movflags +faststart SOCIAL_ANXIETY_V4_FINAL_1080P60.mp4
bash tools/qc.sh SOCIAL_ANXIETY_V4_FINAL_1080P60.mp4
```
