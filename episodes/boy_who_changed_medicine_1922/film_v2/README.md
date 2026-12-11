# THE BOY WHO CHANGED MEDICINE — 1922 · Animation V2

**Deliverable:** `../THE_BOY_WHO_CHANGED_MEDICINE_V2_FINAL_1080P60.mp4`: 1080×1920, 60/1 fps CFR, 3761 frames
(62.687 s), H.264 High (yuv420p), AAC 320k at 48 kHz. Final specs are in the QC section below.
V1 (`../film/`, `../THE_BOY_WHO_CHANGED_MEDICINE_FINAL_1080P60.mp4`) is kept untouched as the backup.

V2 refines V1. The soundtrack (locked), the hook (the narration line, its subtitles and the opening images), the
visual identity, the internal-body sequences and the narrative structure are all unchanged.

## What changed and why

| Request | V2 change | Where |
|---|---|---|
| Wooden faces, unnatural smiles | New natural mouth `ltMouthN` (corner lift, jaw-driven opening, D-shaped cavity, one upper-teeth band, cupid's-bow lip, dimples) replaces the grimace mouth inherited from the TETANUS face for every non-spasm expression. Softer smile lines, larger irises with a lid shadow, less squint. New expressions: tender, relief, sob, effort, proud, wonder, gasp. A "life" layer adds breathing, head sway and saccades to every face (scaled per shot, off where stillness is the point). | `src/tt_face.js`, `src/lt_cast.js`, `src/lt_v2.js` |
| Historical timeline | **January 11, 1922**: a murky extract is injected; the chart barely moves ("11 Jan: little effect"). **J. B. Collip purifies the extract** (murky → clear flask). **January 23, 1922**: the calendar flutters 11 → 23, one page per drum-roll stroke, and the purified insulin is injected. Captions: "January 11: barely any effect." / "January 23: purified insulin worked." | `src/lt_shots_c.js`, `src/lt_main.js` |
| Recovery more powerful | A gradual return: colour returns to his face → his hand reaches for the bed rail and grips it on the clap → bare feet touch the floorboards (first steps, on the kicks) → he stands alone (low angle, effort turning to pride, the nurse smiling) → his mother at the door (worry → gasp → tears of relief, hands to her mouth) → the embrace over his shoulder, her hands on his back squeezing on the clap. **The first steps and the reunion are dramatised**: they are not documented scenes. | `src/lt_shots_c.js` |
| Hospital scenes | The ward: over the nurse's shoulder, she takes his pulse with a fob watch whose second hand ticks on the kicks. The spoonful: a tight 3/4 close-up, his mother feeds him (he is too weak to hold the spoon). The vigil: night, she has fallen asleep at his bedside holding his hand; he watches her, his fingers moving on the heartbeat. The parents' consent: they look at each other, then nod (mother 43.84, father 44.10). | `src/lt_shots_b.js`, `src/lt_shots_c.js` |
| Dynamic title, hook uninterrupted | Letters drop in one by one on the first impact (3.582) with an overshoot, an anamorphic flare on the crash, a light sweep over the gold, "TORONTO · 1922" typed out, then the letters dissolve into gold dust falling toward the needle (5.05). The hook caption stays on screen throughout, below. | `src/lt_main.js` |
| Sync | A musical camera on the finished frame: kick breathing in the groove, insulin and hope sections; the heartbeat in the illness; a punch-in on every crash; stop-times perfectly still. Whip pans (both shots side by side, motion-streaked) at 7.164, 16.119, 21.493, 41.194, 48.358 and 55.522. | `src/lt_main.js` |
| Subtitles readable | One steady band behind captions that holds through gaps under 0.6 s and is drawn above every whip and flash. No caption changes on a cut frame. Timing report: `SUBTITLE_TIMING_REPORT.md`; only the two word-timed hook subtitles (unchanged, approved) are flagged. | `src/lt_main.js`, `src/stage.js` (`noBand`) |
| Narration audible | Music ducked **8.5 dB** under the line (V1: 5 dB), 0.12 s attack, 0.35 s release. Speech RMS −12.5 dBFS vs about −24.7 dB of ducked music. From 8.12 s on, the audio is sample-identical to the approved WAV (`FILM_MIX_report.json`). | `tools/mix_film.py` |

## V2.1 fixes (user screenshots)

- **0:31 the ward**: the nurse now faces the camera from behind the bed, two fingers on his wrist, reading her fob
  watch (its second hand ticks on the kicks); she glances at him on the last beat.
- **0:38 the vigil**: the mother sits on a chair at the bedside, asleep with her head on her folded arms on the bed,
  still holding his hand (she no longer appears to float).
- **0:55 / 1:00 the first steps**: instead of floor-level feet, the whole boy sits on the edge of his bed, hands at
  his sides, and lowers his bare feet to the floor (near foot 55.97, far foot 56.30); his mother watches from behind
  the bed. The same image returns in the stop-time montage.
- The first V2 render is kept in `../backup_v2_0/`.

## V2.2 fix (user screenshot)

- **0:55–0:57 he stands up**: a new full-figure Leonard (`leoFigure`, `src/lt_v2.js`): 6.5-head proportions, IK knees
  and elbows, striped pyjamas, bare feet, no blanket on him. Seen side on, he sits on the edge of his bed, leans
  forward (anticipation), pushes off on the kick (55.97), rises over his feet (cut on the action at 56.418 to a closer
  framing), wobbles once and straightens with a proud smile on the clap (56.87), his mother in the foreground.
  The same action returns in the stop-time montage. V2.1 is kept in `../backup_v2_1/`.

## Sync highlights (time → music → picture)

| t (s) | Music | Picture |
|---|---|---|
| 3.582 | first crash | title letters cascade in, flare streak, camera punch |
| 5.05 | bar | letters dissolve into gold dust as the needle descends |
| 30.448 | drop crash | the nurse takes his pulse; the fob watch ticks on every kick |
| 34.48 | kick | the spoon reaches his lips |
| 37.6–39.4 | heartbeat | his fingers move in his sleeping mother's hand |
| 41.194 | insulin section, glock | whip up into Banting & Best |
| 43.84 / 44.10 | beats | the mother nods, then the father |
| 44.776 | downbeat | January 11: the murky injection |
| 45.672 | crash | Collip: the extract turns clear, god rays |
| 46.57–47.86 | timp + roll | calendar pages flutter 11 → 23, one per stroke |
| 47.910 | stop | January 23: the purified injection |
| 48.358 | hope crash | whip down into the body; insulin opens the cells |
| 55.07 | clap | his hand grips the bed rail |
| 55.522 | crash | whip: he sits on the bed edge, leaning forward |
| 55.97 | kick | he pushes off and rises |
| 56.87 | clap | he stands straight and smiles at his mother |
| 57.62 | beat | his mother's hands rise to her mouth |
| 58.66 | clap | the embrace squeezes |
| 59.105 | unison stop-time | memory montage |
| 60.895 | final hit | the family portrait; the loop seam darkens |

## History notes

Leonard Thompson, 14, was treated at Toronto General Hospital. The first injection on **11 January 1922** (an
impure extract prepared by Banting and Best) had little effect and caused a reaction. Biochemist **James Collip**
purified the extract, and the second treatment on **23 January 1922** brought his blood sugar down dramatically: the
breakthrough. Leonard lived about 13 more years on insulin. His first steps and the reunion with his mother are
dramatised for the film.

## Rebuild

```bash
cd episodes/boy_who_changed_medicine_1922/film_v2
python3 tools/mix_film.py --music ../music/THE_BOY_WHO_CHANGED_MEDICINE_FINAL.wav --voice assets/narration.wav \
  --start 0.10 --duck 8.5 --release 0.35 --out FILM_MIX.wav
node tools/subtitle_report.js film.html
node tools/shot_timeline.js film.html SHOT_TIMELINE.json
bash tools/render_segments.sh film.html 3761 /tmp/render_v2 8
ffmpeg -f concat -safe 0 -i /tmp/render_v2/list.txt -i FILM_MIX.wav -map 0:v -map 1:a -c:v libx264 -preset slower \
  -crf 19 -maxrate 10M -bufsize 20M -pix_fmt yuv420p -profile:v high -level 4.2 -r 60 -c:a aac -b:a 320k -ar 48000 \
  -movflags +faststart ../THE_BOY_WHO_CHANGED_MEDICINE_V2_FINAL_1080P60.mp4
bash tools/qc.sh ../THE_BOY_WHO_CHANGED_MEDICINE_V2_FINAL_1080P60.mp4
```

## QC

Measured on the delivered file (`tools/qc.sh`): 1080×1920, h264, r_frame_rate 60/1, **3761 frames**, duration
62.686 s, **58.1 MB** (7.78 Mb/s; V2.1), AAC 48 kHz stereo; **−13.2 LUFS integrated, −1.1 dBFS peak after AAC**; no black
frames ≥ 0.1 s. The contact sheet of the encoded MP4 (`../THE_BOY_WHO_CHANGED_MEDICINE_V2_FINAL_1080P60_qc_sheet.png`)
matches the previews.
