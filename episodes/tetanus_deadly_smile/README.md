# TETANUS — THE DEADLY SMILE

Status: **V4 delivered for review** (V1, V2 and V3 kept as backups) · Created 2026-12-06 · branch `claude/festive-mendel-i3r3yb`.
Story: fiction set in a real historical situation. **Emil**, a village blacksmith in 1880; his wife **Anna**; their
daughter **Lena** (7); the village doctor. A rusty nail, lockjaw, the "sardonic smile", spasms, opisthotonus. In
1880 there was no treatment. The ending is a modern prevention message kept visually separate (cold clinical
grade, "TODAY"). The fictional Emil is **not** cured by it: the film returns to the empty forge and his memory.

## Deliverables and specs
| File | Spec |
|---|---|
| `music/TETANUS_FINAL.wav` | the approved, locked soundtrack: 136 BPM, 65.294 s, sha256 `de601d32…d9fc` (unchanged, verified) |
| `film/FILM_MIX_V2.wav` | the approved track + the narration "He couldn't stop smiling." (voice 0.50–2.11 s, 5 dB duck; bit-identical to the WAV from 2.558 s) |
| `TETANUS_THE_DEADLY_SMILE_FINAL_1080P60.mp4` | see `film/QC_REPORT.md` (1080×1920, 60/1 CFR, 3918 frames, H.264 High, AAC 320k 48 kHz) |
| `STORYBOARD.md`, `film/SHOT_TIMELINE.json` | the 32-shot plan and the shot table of the delivered film |
| `film/src/beat_map.js` | the clock (score events, sections, freezes, envelopes) |
| `film/SUBTITLE_TIMING_REPORT.md` | caption timing check (§5 of CLAUDE.md) |
| `film/contact/` | contact sheets of the encoded film |

## What changed and why
- **Pre-production** (sheets, 6 s opening preview): approved direction; the user asked for better bodies,
  environments and medical scenes, a moving opening, the new narration, the family story and a separate modern ending.
- **V1 film** (this version):
  - **Bodies** (`tt_body.js`): an anatomical torso path (trapezius, shoulder tip, armpit, waist), torso twist and
    foreshortening, deltoid caps, planted feet. The hammer strike swings on an arc around the shoulder, so the
    hammer never crosses the face, and the whole body works (wind-up, the knees give, recoil).
  - **Faces** (`tt_face.js`): an asymmetric risus (one corner higher, irregular teeth, a bite line, nasolabial
    folds); a nightshirt for the sickbed busts. The form shade never makes a hard split down the face.
  - **Environments** (`tt_world.js`): a lived-in forge (day, cold and memory variants), a dusk street with
    villagers, a cart and a well, the family room with supper, and an oppressive sickroom. Each has grime, clutter,
    motivated light and foreground layers.
  - **Medical** (`tt_med.js`): cinematic microscopy. Spores germinate in an airless wound. The toxin silences the
    inhibitory "relax" signal; bacteria are not shown attacking nerves. The breathing scene shows a normal breath,
    then the muscles lock half-way.
  - **Opisthotonus** (`ttArchBody`): a clear side view on the bed with no blanket over him; the doctor holds his
    shoulders while Anna recoils.

## V4 — the doctor in the sickroom tableau (`film_v4/`, `TETANUS_THE_DEADLY_SMILE_V4_FINAL_1080P60.mp4`)
V1–V3 stay as backups; soundtrack and mix unchanged (`FILM_MIX_V2.wav`). The user's screenshot of V3 at 0:39 (2026-12-07):
"доктор странно выглядит ноги вообще отдельной жизни живут" (the doctor looks strange; his legs live a life of their own).

| Time | Complaint | Fix |
|---|---|---|
| 0:38.6–0:42 (opisthotonus) | the doctor's legs and hips showed as a separate block next to the bed | the doctor, Anna and Lena now stand on a ground line hidden behind the bed (y 1800) and are clipped at the bedding line, so no legs show; the doctor stands at the head end of the bed, turned toward Emil, leaning in, with both hands placed on the top contour of Emil's arching body (chest and shoulder, computed from `ttArchBody2Probe` every frame); his coat tails are not drawn here (`noTails`); Lena moved beside her mother so she is not hidden by the arch |
| all full-body doctor shots | coat tails read as a dark box | `ttCoatTails` redrawn as two tapered tails split by the back vent, with folds, a gradient and an inked edge |

**Delivered V4:** 1080×1920, 60/1, 3918 frames, 65.30 s, −12.5 LUFS / −1.0 dBFS after AAC, 62.5 MB

## V3 — screenshot fixes (`film_v3/`, `TETANUS_THE_DEADLY_SMILE_V3_FINAL_1080P60.mp4`)
V1 and V2 stay as backups. The soundtrack and mix are unchanged (same `FILM_MIX_V2.wav`). These fixes answer the user's six phone
screenshots of V2 (2026-12-07):

| Time | Complaint | Fix |
|---|---|---|
| 0:09 (boop) | the father's and daughter's bodies float | `ttBust` clothes now run past the frame edge (to local y 2600) in every bust shot; Emil's and Lena's arms come from their shoulders (`armIK`, 2-bone IK); the dark foreground block was removed |
| 0:21 (supper) | the table is high, the floor shows under it, Anna's arm passes through it | `ttTable` has a long linen cloth to the floor (folds, falloff, embroidered band); Anna's forearm rests on the tabletop back to her shoulder; Emil's elbow rests behind the table edge |
| 0:25 (Lena) | the girl's smile is too scary | new `TT_EX.sweet` / `giggle` (closed or barely open mouth); child faces get no nasolabial folds, crow's feet, cheek creases or forehead lines |
| 0:27 (OTS) | the table floats | the same long tablecloth |
| 0:33 (doctor exam) | the doctor's and Emil's bodies float | extended busts; the doctor stands further right and his arm is bent from his own shoulder to Emil's chin |
| 0:39 (opisthotonus) | proper full bodies | restaged as a grounded tableau: the bed on turned legs on a plank floor; the doctor, Anna and Lena are full-body figures (`figF`) standing behind it; the doctor leans over and his hands rest on Emil's chest and shoulder; Anna has one hand at her mouth and the other on Lena's shoulder; Lena is pressed against her mother's skirt |

**Delivered V3:** 1080×1920, 60/1, 3918 frames, −12.5 LUFS / −1.0 dBFS after AAC, 62.6 MB

## V2 — final quality polish (`film_v2/`, `TETANUS_THE_DEADLY_SMILE_V2_FINAL_1080P60.mp4`)
V1 and its source (`film/`) are untouched. V2 keeps the approved soundtrack (same `FILM_MIX_V2.wav`, sha256
`2320fbc7…`), the story, captions style, the ending and the one narration line; it rebuilds the weakest scenes.

**Delivered V2 (verified, `film_v2/QC_REPORT.md`):** H.264 High 1080×1920, 60/1 CFR, 3918 frames, 65.30 s, AAC 320k 48 kHz,
−12.5 LUFS integrated / −1.0 dBFS peak after AAC, no black frames, 61.2 MB.

| Area | What changed in V2 (and where) |
|---|---|
| Delivery check | V1 re-probed: h264 1080×1920, 60/1, 3918 frames. A 512×910 / 30 fps stream is the chat-preview transcode, not the file. V2 rendered natively (Chromium canvas 1080×1920, 60 fps, 3918 frames). |
| Hook (0–3.53) | No black fade: frame 0 is already mid-contraction. Each dulcimer stutter fires one muscle group, hard and one-sided (masseter + one cheek yanked, brow knot + one eye squeezed, a flash grin, neck cords + chin lift), with head jerks and camera punches; the eyes stay wide and wet with fear (pupils contract, white above the iris) throughout. `hookFace`, `tt_face.js` (fear eyes, stronger mouth asymmetry). The end freeze dissolves into the exact frame-0 image, so the loop is seamless. |
| Bodies (`tt_body.js`) | Weight shift and contrapposto (pelvis tilt, free-leg heel lift), shoulder girdle that lifts/reaches with the arm, wrists that drag behind hand motion and bend, finger curl/spread with speed, cloth tension folds from the armpit and spiral folds on twists; `figF` samples the pose function in the past so the head leads the turn, hands follow through, skirts and braids lag (stateless). |
| Father–daughter (7–14, 59.6) | Shot 4 closer, the head leads his turn, he sets the hammer down and opens his arm. Shot 5 is now a two-shot of faces: the sooty finger pulls back, travels, boops her nose on the kick; her nose wrinkles, she grabs his finger, laughs first, his laugh follows 0.12 s later; a soot dot stays on her nose. The same framing returns golden as the memory (shot 30). Shot 7: he looks up from rubbing his boot and waves it off; she frowns and shifts her weight; the fill dives to the boot. |
| Cup (30.0–33.1) | Four motivated shots: (a) Emil propped in bed, Anna steadies the cup and lets go; (b) ECU: the tremor grows, water slops, on the 31.084 gasp the hand cramps and squeezes the cup out, Anna's hand grabs too late; (c) 31.323 impact at floor level with Emil and Anna jolting in the soft background in the same frame; (d) the spasm the sound set off (head driven back, neck cords, Anna's hand over her mouth). Caption: "A sound could / trigger a spasm." |
| Opisthotonus (34.85, 38.8–41.9) | New anatomical side-view rig `ttArchBody2` (skeleton → contour: rib cage, taut belly, pelvis, thigh, knee, calf; nightshirt taut over the ribs, a visible air gap under the arch). Tension travels neck → shoulders → spine → limbs; jolts re-tighten it. The doctor's hands on shoulder and chest, Anna's hand over her mouth while holding Lena, low candle key in the foreground. |
| Medical | Wound: wide channel → tilted macro of the germinating pocket. Nerve: wide (toxin climbs) → close on the jamming synapse → match-dissolve to Emil's locked jaw. Runaway: nerve → his back muscles pulsing on a dutch-angled anatomical body. Breathing: chest lock → his face straining for air. |
| Modern (52.9–58.2) | Nurse in teal scrubs (new modern clothing branch in `tt_face.js`) behind a real counter; her gloved hand picks up the vial and checks it, then she looks up with a reassuring smile. Injection shot: modern sweater/T-shirt for mother and child, the mother's arm round her, the nurse as a soft foreground shape. |

Rebuild V2: same commands as below, from `episodes/tetanus_deadly_smile/film_v2`, output
`../TETANUS_THE_DEADLY_SMILE_V2_FINAL_1080P60.mp4`. QC: `film_v2/QC_REPORT.md`.

## Sync table (time → music → picture)
| Time (s) | Music event | Picture |
|---|---|---|
| 0.00 / 0.32 / 0.67 / 0.88 | dulcimer stutter | each note contracts a muscle group: brow, masseter, cheek, neck cord |
| 1.32–2.64 | descending line | the involuntary grin takes over; every note is a small jolt; tears |
| 2.30–3.26 | roll | he fights the grin and loses (jaw quiver) |
| 3.269 | gasp | the eyes fly open, the nostrils flare |
| 3.529 | first impact + crash | white flash into forge sparks; the title TETANUS is forged out of the burst |
| 3.53–7.06 | kicks | hammer strikes on every other kick; a horseshoe bends under three blows |
| 7.957 | leap | Lena runs in; his **genuine** smile |
| 11.029 | kick | the boot comes down on the rusty nail (no blood) |
| 13.677 | fill | push-in on his boot |
| 17.206 / 20.735 | pings | the first toxin glows / the blocked inhibitory gate |
| 21.2–22.9 | hammer tinks | Anna's spoon on the bowl; he cannot bite the bread |
| 24.375 | click roll | teeth chatter in the lockjaw ECU |
| 27.794 | fill | Anna's hand reaches in; she stands |
| 28.2–30.0 | kicks | Anna runs through the street; villagers turn |
| 31.084 → 31.323 | gasp → SIG | the trembling hand locks; **the cup hits the floor** and bounces twice on the 16ths |
| 33.088 | click roll | teeth chatter while the doctor presses the chin |
| 34.853 | SIG | **the major spasm**; Lena hides behind Anna |
| 36.176–38.382 | fill → snare build | one insert per beat: Lena's eyes, Anna's hands, the watch, his fist, the candle, his eyes |
| 38.382–38.824 | the breath (no kick) | **freeze**: the held frame, push-in, colour drained, heartbeat |
| 38.824 | crash + SIG | **opisthotonus**, side view |
| 41.912 | SIG | ECU tilted 90°; tears, his eyes search for Lena |
| 43.235 / 43.787 | ping / click roll | the runaway nerve fires in volleys |
| 45.441 / 47.647 | SIG / beat | a normal breath, then the inhale locks half-way |
| 48.971 | SIG | Lena in the doorway with a candle; Anna pulls her back |
| 52.5 | SIG | the bedside candle is snuffed |
| 52.941 | crash | **TODAY**: the clinic, the vaccine |
| 59.559 | SIG | the warm memory: laughing together at the anvil |
| 63.529 | final hit | smash cut to the night risus; it freezes, drains and settles into the dark frame 0 rises from |

## Story table
| Time (s) | Scene |
|---|---|
| 0–3.5 | hook: the involuntary grin at night |
| 3.5–14.1 | 1880: Emil at the forge, Lena and his real smile, the rusty nail, "it's nothing" |
| 14.1–21.2 | inside the wound and the spinal cord (the toxin blocks the "relax" signal) |
| 21.2–30.0 | days later: lockjaw at supper, Lena's smile fades, Anna runs for the doctor |
| 30.0–38.8 | the spasms: the cup, the doctor's diagnosis, the major spasm, the inserts, the freeze |
| 38.8–52.9 | opisthotonus, the mind awake, breathing, no cure in 1880, the candle |
| 52.9–58.2 | TODAY: vaccination and urgent care for deep wounds (modern, separate) |
| 58.2–65.3 | back in 1880: the cold forge, the memory, his genuine smile, then the night risus. "The smile was never happiness." |

## History notes
- Tetanus is caused by the toxin (tetanospasmin) of *Clostridium tetani*. Its spores live in soil and dust and
  germinate in deep, airless wounds such as puncture wounds from nails. The toxin blocks the release of
  inhibitory neurotransmitters in the spinal cord, so muscles cannot relax: lockjaw (trismus), the "sardonic
  smile" (risus sardonicus), painful spasms and arching of the back (opisthotonus). Consciousness is usually
  preserved, and spasms of the breathing muscles can be fatal.
- 1880: Nicolaier identified the organism in 1884; Kitasato and von Behring described tetanus antitoxin in 1890; the
  tetanus toxoid vaccine came in the 1920s. There was no effective treatment in 1880.
- Today: vaccination with boosters prevents tetanus. Deep or dirty wounds need prompt medical care. The film
  keeps medical claims general.
- Emil and his family are fictional. They are not a historical case.

## Rebuild
```bash
source setup/env.sh                                     # from the repository root
cd episodes/tetanus_deadly_smile/film
node tools/subtitle_report.js tetanus.html              # caption timing
node tools/labnamed.js /tmp/st tetanus.html a=x@3.6     # stills (name=hash@t)
bash tools/render_segments.sh tetanus.html 3918 /tmp/render 8
ffmpeg -f concat -safe 0 -i /tmp/render/list.txt -i FILM_MIX_V2.wav -map 0:v -map 1:a -c:v libx264 -preset slower \
  -crf 19 -maxrate 10M -bufsize 20M -pix_fmt yuv420p -profile:v high -level 4.2 -r 60 -c:a aac -b:a 320k -ar 48000 \
  -movflags +faststart ../TETANUS_THE_DEADLY_SMILE_FINAL_1080P60.mp4
bash tools/qc.sh ../TETANUS_THE_DEADLY_SMILE_FINAL_1080P60.mp4
```
Script load order (`tetanus.html`): core → beat_map → motion → stage → fx → k2_base → k2_lib → k2_face → tt_face →
tt_expr → tt_body → tt_sets → tt_world → tt_med → tt_shots_a → tt_shots_b → tt_shots_c → tt_main.
