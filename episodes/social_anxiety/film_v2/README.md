# What Social Anxiety Feels Like — film V1: the 15 s opening preview

The opening 15 seconds of the episode at final quality: 1080×1920, 60 fps, 900 frames, on the locked soundtrack
`../music/full/SOCIAL_ANXIETY_B_FINAL.wav` (track B "Overthinking", 138 BPM, bar = 1.739 s). This is the
approval gate before the full 61 s film. `../film/` is the untouched episode template (Dead Queen worked example)
plus `reference_study/` (KURU, TETANUS, ADHD, ALZHEIMER'S, PTSD contact sheets and `STUDY.md`); the real film
lives here.

## Deliverables

| File | What |
|---|---|
| `SOCIAL_ANXIETY_OPENING_PREVIEW_15S_1080P60.mp4` | the preview: H.264 High, yuv420p, 60/1 CFR, AAC 320k 48 kHz (specs from `qc.sh` below) |
| `FILM_MIX_15S.wav` | its audio: the locked track + the narration, ducked 5 dB under the line only, 0.12 s fade at 15.0 s |
| `frames/` | full-resolution frames: protagonist model sheet, corridor cast, classroom, mirror, corridor |
| `SUBTITLE_TIMING_REPORT.md` | caption timing vs CLAUDE.md §5 |

## Verified specs (`tools/qc.sh` on the delivered MP4)

| Check | Result |
|---|---|
| video | H.264 High, 1080×1920, yuv420p, `r_frame_rate = avg_frame_rate = 60/1`, `nb_frames = 900` |
| duration | 15.000000 s (= 900 / 60) |
| size | 15,137,731 bytes (15.1 MB) |
| loudness after AAC | −14.4 LUFS integrated, sample peak −1.9 dBFS |
| `FILM_MIX_15S.wav` | −14.05 LUFS, −1.37 dBTP; music sample-identical to the locked WAV from 2.771 s (`mix_film.py` assert) |
| black frames | none |
| encoded contact sheet | `SOCIAL_ANXIETY_OPENING_PREVIEW_15S_1080P60_qc_sheet.png` matches the review stills (no stale segments) |
| captions | 3 captions, 0 issues (`SUBTITLE_TIMING_REPORT.md`) |
| review | a still every 0.3 s of the whole preview (50 frames) checked on contact sheets before the render |

## Shots (every cut on the music)

| # | Time (s) | Music | Picture |
|---|---|---|---|
| 1 | 0.000–0.870 | the loop from sample 0, kicks | ECU his hand on the classroom door lever; the grip tightens, presses on 0.653 |
| 2 | 0.870–3.043 | bar-2 downbeat 1.739, loop notes 1.739 / 2.070 / 2.392 / 2.608 | POV: the door swings in on a real classroom (24 seeded students, teacher's desk); the class turns to the lens in a wave on the four loop notes |
| 3 | 3.043–3.478 | STOP (the pluck echo) | ECU his eye: the turned faces reflected in the iris (a warped render of the same room); a double blink on the stuttered notes |
| 4 | 3.478–5.217 | title accent | dolly zoom from his POV, every face on him; title **SOCIAL ANXIETY** 3.478–6.05 (2.57 s) |
| 5 | 5.217–6.957 | G♭ bar, fill 6.52 | that morning, warm HOME light: his bedroom (posters, books, clothes on the chair, desk, phone on its charger, curtains, sun); he holds a shirt against himself, looks at it on the lead note, flings it onto the heap on the clap |
| 6 | 6.957–8.696 | the 3-against-4 ticks (6.957 + k·0.326) | mirror match cuts on every tick: rust shirt (collar tug), cream tee (profile check), mustard cardigan (looking down), navy shirt (a half-smile shaken off), the hoodie (a breath out). "What if I look weird?" |
| 7 | 8.696–9.565 | the second thought peaks | closer: he pushes his fringe back; it falls straight back |
| 8 | 9.565–9.996 | DROPOUT | the practised smile, total stillness |
| 9a | 9.996–11.304 | the band slams back | he mouths "hi"; the smile collapses; a swallow; eyes drop. "What if they laugh?" |
| 9b | 11.304–12.174 | clap 11.739 | his real face (3/4, off the mirror axis): both hands find the straps and grip |
| 10 | 12.174–13.478 | B♭7 bar | the corridor (lockers, doors, noticeboard, windows, trophy case, EXIT doors), tracking ahead of him; footfalls on the kicks; students in layers behind him with their own business |
| 11 | 13.478–13.913 | the gated stutter (32nds) | his POV, telephoto: Zoe and Lily burst out laughing, shoulders bouncing on the 16ths; Lily (phone in hand) glances at him at 13.74 |
| 12 | 13.913–15.000 | crash, clap 14.348 | his face 3/4, walking: eyes to them, then down; the strap squeezed on the clap; a swallow; the corridor behind narrows a little and the grade cools (the ANXIETY look begins) |

Colour: HOME warm (shots 5–9), SCHOOL natural (2, 4, 10, 11), ANXIETY colder (shot 3's freeze, shot 12 sliding toward
it). NIGHT and REALITY come later in the film.

## Narration and captions

One spoken line only, the channel narrator (Kokoro `bm_george`, speed 1.1, 0.10–2.69 s): "Ever feel like everyone is
watching you?" Subtitled word by word on the voice (blue key word "watching"). Then two captions in the safe zone
(Inter 800, white with a black outline on a band at y ≈ 1390): "What if I look weird?" 7.07–9.50 and "What if they
laugh?" 10.12–12.42. The music is ducked 5 dB only under the line; from 2.771 s on, the audio is sample-identical to
the approved WAV (`mix_film.py` asserts it), apart from the 0.12 s fade-out at the preview's end.

## Source map (`src/`)

The engine stack is the COVID V5 / ADHD stack (V2 faces `cv_face2`, torsos `cv_torso2`, arms and hands `cv_body2`,
whole figures `cv_fig2`) over the Kuru/Tetanus face code. New for this episode:

| File | What |
|---|---|
| `sa_cast.js` | Noah (identity, eye bags, brows, mole, teen body), the backpack (top, straps), blinks/swallow/gaze helpers, the seeded classmate generator, expressions `SA_EX` |
| `sa_hair.js` | hair styles for the cast (Noah's messy crop, curtains that hug the face) |
| `sa_sets.js` | the 3D camera kit (`saCam`, `saP`, `saFill`, `saBox`, depth blur layers, grades, the corridor narrowing warp) |
| `sa_class.js` | the classroom set and its 24 students (chairs, desks, legs, bags, arms, the teacher's desk) |
| `sa_bedroom.js` | the bedroom set and Noah as bust / whole figure |
| `sa_corridor.js` | the corridor set (lockers, doors, noticeboard, windows, trophy case, both ends), the corridor cast, walk cycle, arm sets, phones |
| `sa_shots_open.js` | shots 1–4 (door ECU, classroom POV, eye ECU, dolly zoom) |
| `sa_shots_home.js` | shots 5–9 (bedroom, mirror match cuts, fringe, smile, "hi", straps) |
| `sa_shots_school.js` | shots 10–12 (corridor walk, the laugh, his face) |
| `sa_main.js` | driver: shot lookup, post, title, captions |
| `lab/lab.js` | model sheets: 0 Noah busts, 1 classmates, 8 Noah model sheet, 9 corridor cast, plus set/close-up tests |

## Rebuild

```bash
cd episodes/social_anxiety/film_v1
export NODE_PATH=$(npm root -g)
python3 tools/mix_film.py --music ../music/full/SOCIAL_ANXIETY_B_FINAL.wav --voice assets/narration.wav \
  --start 0.10 --duck 5 --out /tmp/FILM_MIX_FULL.wav      # then trim to 15.0 s with a 0.12 s fade -> FILM_MIX_15S.wav
node tools/subtitle_report.js film.html
node tools/contact.js film.html /tmp/st 0.5 2.9 3.3 …     # stills
node tools/contact.js lab/lab.html /tmp/lab 8 9            # model sheets
bash tools/render_segments.sh film.html 900 /tmp/render 8
ffmpeg -f concat -safe 0 -i /tmp/render/list.txt -i FILM_MIX_15S.wav -map 0:v -map 1:a -c:v libx264 -preset slower \
  -crf 19 -maxrate 10M -bufsize 20M -pix_fmt yuv420p -profile:v high -level 4.2 -r 60 -c:a aac -b:a 320k -ar 48000 \
  -movflags +faststart SOCIAL_ANXIETY_OPENING_PREVIEW_15S_1080P60.mp4
bash tools/qc.sh SOCIAL_ANXIETY_OPENING_PREVIEW_15S_1080P60.mp4
```
