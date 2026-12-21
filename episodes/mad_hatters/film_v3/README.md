# The Mad Hatters — film V2 (opening refinement)

**Delivered:** `../MAD_HATTERS_V2_OPENING_PREVIEW_1080P60.mp4`: 0 – 16.367 s, 1080×1920, 60/1 fps (982 frames),
H.264 High, AAC 320k 48 kHz. Same approved music, narration, captions, palette and grade as V1; V1 (`../film/`,
`../MAD_HATTERS_OPENING_PREVIEW_15S_1080P60.mp4`) is kept untouched. The SFX stem was regenerated
(`tools/mh_sfx.py --gain-db -6`) only to follow the new actions.

Note on resolution: V1 was also encoded at 1080×1920 / 60/1 (982 frames); a 512×910 / 30 fps copy is the chat app's
preview transcode, not the file. Download the MP4 itself to review.

## What changed in V2 (from the user's "OPENING V2 REFINEMENT" notes)
| # | Note | Change |
|---|---|---|
| 1 | Opening face looks healthy | `MH_H3X` (heavy, coloured eye bags, gaunt cheeks, hooded lids) + `mhSickEx`: pallor and sweat, knitted raised brows, pressed lips with a trembling lower lip (`lipTrem`, new in `tt_face.js`), involuntary lid twitches on fixed times, darting saccades (fixations 0.16–0.34 s); cool multiply shading on the far side, warm bounce under the chin (`MH_LT_A1`) |
| 2 | Cup grip / slip | one rig: the handle passes through the fist (thumb wrapped, `tang −0.2`); tremor grows 1.8 → 2.7 s; 2.80–3.12 he fights it (squeeze, levels the cup, the left hand lifts the saucer, tremor drops); clap 3.18 spasm, fingers spring open, the cup tips over the saucer edge about its foot, pours tea over the lip, then falls under gravity turning; the camera drops after it; the shatter stays on 3.636 |
| 3 | Street flat | far hazy hills, rooftops and a white church steeple (atmospheric perspective); the mill gets a slate roof with dormers, arched windows with stone heads and sills, pilasters, a receding side wing, a water tower and a swinging hoist bale; blocks get shutters, string courses, rooftop chimneys with smoke and swinging bracket signs; gas lamps, a barrel; two men talking, a woman at a window, a boy sweeping dust |
| 4 | Daughter reads as an adult | new rig `src/mh_child.js` (`mhKidHead`, `mhKidBust`, `mhKidFigure`): round head and cheeks, big eyes with two catchlights, button nose, small soft jaw, freckles, short neck, ~4.6 heads tall, puff sleeves, pinafore, plaits with red bows; same green dress and red-ribbon hat |
| 5 | Hat arm stretching | over-the-shoulder shot: his fists hold the brim edges, open after landing, and withdraw along the forearm direction (whole arms translate; lengths constant) |
| 6 | Spin squashes her into a line | replaced: crouch → joyful hop with a half-turn in the air (body width kept ≥ 78 %), lands on the beat 8.636, then two small hops towards him; skirt flare, plait lag |
| 7 | Hug | she runs in, wraps her arm round his middle and lays her head on his chest; he bends, closes his eyes, hand on her shoulder (two-bone IK); breathing on both, squeezes on downbeats; she looks up at the end |
| 8 | Cloned factory workers | `mhWorkRow2` / `mhCarrier` (`mh_sets.js`): three rows, men and women (dresses and aprons), ages, beards, bowlers, builds, posture; per-worker tempo (½, 1, 1.37, 2, 2.6 beats) and phase, pauses; tasks: brushing pelts, snipping with shears, inspecting felt cones, cranking a machine, stirring a basin, wiping the brow; carriers cross with pelts and cones; an old bearded man stirs the vat |
| 10 | Quality check | stills every 0.1 s over 7.0–10.6 s and every 0.3 s over the whole preview reviewed |

Also: the hatter's balloon upper sleeve over a waistcoat fixed in `tt_body.js` (smaller sleeve/deltoid radii when `O.vest`).


---

## V1 notes (kept for reference)

# The Mad Hatters — film (opening preview)

**Delivered:** `../MAD_HATTERS_OPENING_PREVIEW_15S_1080P60.mp4`: 0 – 16.364 s (bars 1–9 plus the held MERCURY bar,
so the reveal lands and holds), 1080×1920, 60 fps, H.264 High, AAC 320k 48 kHz. Audio = the approved
`music/full/MAD_HATTERS_FINAL.wav` (bit-identical after 4.01 s) + the narration (Kokoro `bm_george`, speed 1.2,
"In the eighteen hundreds, hat makers were slowly going mad.", ducked 4 dB) + the SFX stem (−6 dB, ~12.6 LU under).
The rest of the film waits for approval.

## Engine
The Tetanus / Black Death stack (`tt_face`, `tt_body`, `bd2_look`, `bd5_hands` …) with the episode's own modules:
`mh_cast.js` (the hatter in four stages, the daughter, townspeople, hats, hair, moustache, tremor), `mh_body.js`
(waistcoat outfit), `mh_props.js` (cup, saucer, shatter, hat blocks, pelts, brush, basin, vapour, the bottle),
`mh_sets.js` (night workshop, street, day workshop, factory), `mh_main.js` (driver, title, MERCURY, captions),
`mh_shots_a.js` / `mh_shots_b.js` (shots). Model-sheet pages in `lab/`. Engine change: `tt_face.js` gained a
`P.smoothFace` switch (a child's face with no adult lines or lash wing).

## Shot / sync table
| Time | Music | Picture |
|---|---|---|
| 0.00 | hook from sample 0 | ECU of the sick hatter (stage 3): eyelid twitch on the claps, cup trembling on its saucer |
| 1.82 | bar 2 | hands ECU: the cup clinks on every watch tick, spasms at 2.727 ("mad") and 3.18; the fingers open |
| 3.64 | bar 3 answer | the cup shatters on the floor; title THE MAD HATTERS / DANBURY, CONNECTICUT slams (held to 6.14) |
| 4.55 | — | warm memory: crane down the Danbury street; the healthy hatter with a hatbox; carriage, townspeople |
| 6.36 | — | insert: his steady hands tie the red bow; stop at 6.82 = still sting, a glint runs along the ribbon |
| 7.27 | DROP | he sets the hat on his daughter's head on the downbeat; she lights up |
| 8.18 | — | wide: she spins, he claps on the claps |
| 9.09 | — | the hug, eyes closed, squeezes on the downbeats |
| 10.91 | SLIP (Neapolitan D♭) | darker: the factory, rows of workers, belts, steam through sun shafts |
| 12.73 | RUN | ECU: brush dipped in the orange solution, strokes on the beats |
| 13.64 | run | he leans into the vapour and breathes it in |
| 14.55 | MERCURY tutti hit | the NITRATE OF MERCURY bottle in a cold key light; "MERCURY." slams; the stop (15.0–15.45) freezes the vapour |

Captions: "In the 1800s," / "hat makers were slowly going mad." / "He made hats for a living." / "He loved his work."
/ "But hat makers used a dangerous chemical." / MERCURY. The father and daughter are fictional.

## Rebuild
```bash
python3 tools/mix_film.py --music ../music/full/MAD_HATTERS_FINAL.wav --voice assets/narration.wav --start 0.10 --duck 4 --release 0.45 --out FILM_MIX.wav
python3 tools/mh_sfx.py --gain-db -6                      # sfx/SFX_STEM.wav, sfx/FILM_MIX_SFX.wav
bash tools/render_segments.sh film.html 982 /tmp/render 8
ffmpeg -f concat -safe 0 -i /tmp/render/list.txt -i sfx/FILM_MIX_SFX.wav -map 0:v -map 1:a -t 16.3667 -c:v libx264 -preset slower -crf 19 -maxrate 10M -bufsize 20M -pix_fmt yuv420p -profile:v high -level 4.2 -r 60 -c:a aac -b:a 320k -ar 48000 -movflags +faststart ../MAD_HATTERS_OPENING_PREVIEW_15S_1080P60.mp4
```
