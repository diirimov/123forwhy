# THE TEN PLAGUES OF EGYPT · V2 FINAL (`film_v5/`)

**Status:** delivered, awaiting approval. This is the full film built on the approved V4 quality-test direction
(painted single-skin people, painted animals, art-directed places, the storm kit, the firstborn room). Earlier
versions are kept untouched: V1 `film/`, V2 `film_v2/`, V3 `film_v3/` (the rejected full film) and V4 `film_v4/`
(the quality test).

## Deliverable

`THE_TEN_PLAGUES_OF_EGYPT_V2_FINAL_1080P60.mp4`

Verified on the encoded file (ffprobe, ebur128, blackdetect):

| | |
|---|---|
| Video | H.264 High, yuv420p, **1080×1920**, `r_frame_rate = avg_frame_rate = 60/1` (native 60 fps CFR), **3900 frames**, 65.000 s, 9.32 Mb/s |
| Audio | AAC LC 320 kb/s, 48 kHz stereo, 65.000 s |
| Loudness after AAC | **−13.0 LUFS** integrated, LRA 1.3 LU, true peak **−1.2 dBFS** |
| Black frames | none ≥ 0.1 s (`blackdetect`) |
| Size | 78.5 MB (78 498 011 bytes) |

Review sheets of the **encoded** file: `review/final_contact_sheet.jpg` (52 frames across the whole film) and
`review/final_qc_sheet.jpg` (from `tools/qc.sh`).

**Audio:** `FILM_MIX.wav` is the locked `music/EGYPT_A_PHARAOHS_CURSE.wav` (sha256 `76b987c3…a48d`, 134 BPM, 65.000 s)
with the opening line ("According to Exodus, ten plagues struck ancient Egypt.", Kokoro `bm_george`) ducked in. It is
the same mix as V3. From 3.68 s on, every sample equals the master's (checked by `tools/mix_film.py`, `FILM_MIX_report.json`).
There are no other voices, no SFX and nothing re-timed.

## What changed from the V4 quality test, and why

The brief approved V4's art but said the animation still looked puppet-like: "Do not rely on moving individual limbs
and zooming the camera. Every character must appear alive." V5 keeps every V4 painting module and changes four
things.

1. **The LIVE acting layer (`src/eg5_live.js`).** A shot now gives the rig a *pose function of time*, keyed to the
   beat map, instead of a pose. LIVE samples that function around `t`. It is still a pure function of `t`, so parallel
   segment renders match. From those samples it adds what an animator adds by hand:
   - anticipation before each keyed change;
   - a damped overshoot and settle after it;
   - overlapping action down the chain (hips → chest → shoulders → head; upper arm → hand → wrist), with the eyes
     leading the head;
   - breathing, weight drift between the feet, saccades and blinks (including a blink on every fast head turn);
   - finger poses that blend joint by joint;
   - hems that swing against the body's motion.

   Feet and pinned hands (a hand on a shoulder, on an ox's neck, on a lamp) are never lagged, so contacts hold.
2. **People touch each other.** Hands that hold, shield, pull or cradle are aimed at the other figure's computed
   skeleton (`HU.skel`), not at a guessed screen point. Examples: a mother's arm round her daughter's far shoulder in
   the market, Meryt's hand on Kha's shoulder, Nakht's hands on the ox's neck, the queen's arm round the prince,
   Pharaoh's hands round his son's.
3. **Every plague is its own sequence of 3–9 shots, cut on the measured bars and beats.** The film has 53 shots in
   nine sequence files, all built to one art direction (`ART_DIRECTION.md`). Each sequence has wide, medium, close
   and insert set-ups, foreground framing and one memorable moment. Every shot was reviewed on contact sheets against
   frames from Kuru V2 and Tetanus V4.
4. **Hail and fire was rebuilt from scratch** (the brief's highest priority). The stones are big and fast, crack on
   rock, burst on the ground and bounce. The lightning lights the whole land and throws column shadows. Fire runs
   through the barley downwind: stalks catch, glow, char and fall. The wind is strong, smoke has depth, and the
   people react to all of it.

Specific fixes the brief asked for:
- **Frogs:**
  - every frog has a contact shadow and the shot's light and rim;
  - ten painted palettes, each frog with its own size, hop cycle (crouch, launch, flight, landing squash, settle)
    and timing;
  - frogs land in the dough, in a sandal and on the throne's arm, climb the bed's leg and the dais;
  - Hemet swats with a broom, jumps back and climbs onto a stool.
- **Livestock:**
  - the V4 animal art is kept;
  - Nakht's knees buckle with the ox's, and his hands grip its neck;
  - his daughter clings to the family goat with her mother's arm round her;
  - the idle plough lies with an empty yoke, a neighbour holds an empty halter, and a scribe counts the fallen herd
    (the economic loss);
  - nothing graphic.
- **Firstborn:** the V4 room and lighting are kept, re-acted:
  - Pharaoh's hands close round his son's hand, and a tear falls on it;
  - the queen's arm goes round the boy's shoulders and her cheek rests on his head;
  - Pharaoh folds down over the joined hands;
  - the death is shown only through the light going out and the people's grief.

## The film (master time; plaque and caption timings in `src/eg5_main.js`)

| t (s) | music | shot | picture |
|---|---|---|---|
| 0.000 | hook, narration | hook | Pharaoh's 3/4 close-up with the crook, eyes to camera; subtitles word by word under the narration |
| 1.791 | melody enters | water | crimson currents bloom through the blue Nile |
| 2.687 | | S3 | Nefret leans to look at the water, recoils, a hand to her mouth |
| 3.582 | **drop** | title | aerial over the reddening river under "THE 10 PLAGUES OF EGYPT / According to the Book of Exodus." |
| 5.373 | bar | S5 market | seven people at four depths, each with a reaction of their own; a mother draws her daughter in |
| 7.164 | bar | S6 | Meryt pulls Kha back from the red water, then holds him |
| 9.403 | | S7 | Pharaoh on his terrace: his eyes come to us, then the refusal |
| 12.537 | bar | F1 quay | **FROGS.** Frogs pour up the steps; a man snatches his foot up on the clap, then covers his mouth in disgust |
| 13.881 | clap | F2 house | Hemet: a frog by her hands, one in the dough, one in a sandal; a broom swat (14.776), a second (15.224), then she climbs the stool |
| 15.672 / 16.119 | clap / bar | F3 inserts | the kneading trough; the bed (a climber on the leg, a frog on the headrest) |
| 16.567 | clap | F4 throne | a frog lands on the throne's arm under Pharaoh's hand; he recoils; frogs climb the dais on the glissando |
| 17.910 | bar | G1 | **GNATS.** Aaron smites the dust on the clap (18.358); a gold dust wave rolls out |
| 19.254 | clap | G2 macro | the motes unfold wings; the hero gnat opens on the doum (19.701) |
| 20.149 | | G3 | Djedi's dust only falls; he scratches; Rensi points up: "the finger of God" |
| 21.493 | bar | FL1 roofs | **FLIES.** A black swarm rolls over the roofs while Goshen stays sunlit; a mother whips the swarm with a sheet |
| 23.284 | bar | FL2 meal | flies on the bread; the father's whisk swing lands on the **stop (24.627)**, which freezes and drains to sepia |
| 25.075 | **boom** | LB1 | **LIVESTOCK.** Nakht's ox buckles; his staff falls on the clap; he drops to his knees beside it |
| 26.418 | | LB2 | Nakht cradles the ox's head; Tiy clings to the goat; the ox's eye closes on the clap (27.313) |
| 27.761 | | LB3 | the idle plough and empty yoke; a neighbour's shoulders sink; a scribe counts the herd |
| 28.657 | bar | LB4 kiln | **BOILS.** Moses throws the soot toward heaven; the black cloud rolls out over the brickyard |
| 30.448 | bar | LB5 | ash falls on a street; a mother rubs her forearm and cups her son's head; a goat shudders |
| 31.343 | | LB6 | Djedi cannot stand before Moses; his knee gives way |
| 32.239 | **boom** | H1 | **HAIL AND FIRE.** Moses on the rock raises the staff; the first bolt lands on the boom and lights the land; a second strike (33.134) sets the barley alight |
| 34.030 | bar | H2a | fire runs through the fields downwind; palms lose their fronds; a farmer drives his ox for the byre |
| 34.925 | | H2b | down in the barley: the fire front comes toward us; stones burst and bounce; a jar bursts (35.373) |
| 35.821 | bar | H3 | Ipy runs his son home under a basket; a jar shatters on the step; Nebet pulls the boy in |
| 37.612 | bar | H4 | Pharaoh lit only by lightning; the close strike (38.508) throws the column shadows across him; he recoils, hand to his chest |
| 39.403 | **build** | LC1a/b | **LOCUSTS.** The east wind arrives in gusts on the stop-time hits; Nakht shades his eyes and the horizon turns brown |
| 41.194 | bar | LC2 | neighbours on a roof turn east one after another; the girl points |
| 42.090 | glissando | LC3 | the swarm wall rolls over the town |
| 42.985 | **peak** | LC4a/b | the street engulfed; macro of locusts eating the fig leaves |
| 44.776 | bar | LC5 | Nakht throws his cloth over his wife and daughter |
| 46.567 | **boom** | LC6 | the same field, stripped bare; Nakht alone |
| 47.463 | | LC7 | Pharaoh, defeated, calls for Moses (47.687) |
| 48.358 | bar | D1 | **DARKNESS.** A billowing dark pours down and swallows the street surge by surge; lamps answer in the doorways |
| 50.149 | bar | D2 | Meryt's family round one lamp; mother and son grope for each other's hands, which meet over the flame on the clap |
| 51.045 | | D3 Goshen | the Hebrew village in clear light against a black wall over Egypt |
| 52.836 | | D4 | Pharaoh's hands cupped round a guttering lamp; the flame shrinks to a bead on the boom |
| 53.731 | **boom** | X1a/b | **FIRSTBORN.** Eli marks the lintel with hyssop; the door shuts on the clap (55.075) |
| 55.522 | bar | X2a/b | an Egyptian street at midnight: the lit windows die one by one; a mother shields her lamp and turns to her child's room (the child is never seen) |
| 57.313 | **boom** | X3 | the royal bedchamber: Pharaoh, the queen and the prince |
| 58.209 | | X3h | insert: the boy's still hand in his father's; a tear falls on it |
| 59.105 | bar | X4 | the queen presses her cheek to her son's head |
| 60.000 | | X4p | Pharaoh's face breaks; he folds down over the joined hands |
| 60.896 | **last call** | E1 | **THE EXODUS.** Dawn: Moses strides out at the head of the people; everyone steps on the beat |
| 62.687 | bar | E2 | the column winds across the desert toward the sunrise and the pillar of cloud |
| 64.478 | **final boom** | E3 | Moses thrusts the staff at the sun; the frame settles into the dawn of frame 0 (the loop) |

**Captions** (Inter 800, banded, safe zone; report in `SUBTITLE_TIMING_REPORT.md`): 19 captions, from the two
narration captions to "Pharaoh finally / let them go." The three flagged ones are intentional:
- the two narration captions follow the voice's speed;
- the last caption is held 3.96 s.

**Restraint:**
- No dancing in tragic scenes. The only unison is the Exodus walk.
- No beat-shake. Small jolts appear only on real impacts: the staff strike, the close lightning.
- Nothing graphic. Boils are shown as itching and grief; the death of the firstborn as light going out and the
  people's grief.

## Files

- `src/eg5_main.js`: the driver: title, plaques, caption band, narration subtitles, freeze and loop.
- `src/eg5_live.js`: the LIVE acting layer.
- `src/eg5_cast.js`: the V5 cast (Moses, Aaron, the Hebrew family, Nefret, Meryt's family, the magicians, crowd
  generator) and the shot registry `F5`.
- Sequence files `src/eg5_s01_blood.js` … `src/eg5_s11_exodus.js`, one per plague, plus the Exodus.
- `ART_DIRECTION.md`: the one direction every sequence follows.
- `notes/`: per-sequence notes.
- `lab/`: test pages.
- `BEATMAP.md`: the music clock.
- `SUBTITLE_TIMING_REPORT.md/.csv`.
- `FILM_MIX_report.json`.

V4 modules carried over: `eg4_paint.js`, `eg4_human.js`, `eg4_beasts.js`, `eg4_frogs.js`, `eg4_storm.js`,
`eg4_world.js`, `eg4_qt*.js`. The opening's water and the V3 Nile world come from `eg_water.js`, `eg_world.js` and
`eg_props.js`.

## Honest weak spots

- I cannot watch the motion or hear the mix. The review was done on stills, contact sheets and the encoded file's
  contact sheet.
- Hands cannot interlock: fingers are drawn one hand over the other. This shows in the darkness shot where the hands
  meet over the lamp and in the firstborn hand insert.
- Some large figures are painted at reduced internal resolution to keep frames under about 2 s:
  - Aaron and Moses in G1;
  - the sheltering family in LC5;
  - the hail doorway family in H3.

  They are slightly softer than the close-ups.
- The ash in LB4 reads a little "furry" up close.
- Crowd extras in the widest shots are smaller and simpler than the leads.

## Final review (on the encoded segments) and what it changed

I pulled frames from every rendered segment, then from the encoded film, and compared them with the previews.
Five shots were fixed and re-rendered:

| t (s) | shot | problem | fix |
|---|---|---|---|
| 21.6–23.3 | FL1 roofs | the sheet corners stood up from the mother's fists like ears; when she ducked, her sheath dress spread into a bell and her squint read as laughing | the corners droop out of the fists; she dips only slightly, with open, frightened eyes |
| 43.0–43.9 | LC4a street | the flinch (a forearm across the face, the other hand on the hip) read as a dance pose | everyone ducks with both hands over the head on the peak; the mother then bends over her son, her hands on his head and back |
| 60.9–62.7 | E1 Exodus walk | the robes bulged into vase shapes at the striding knees | walking robes hang straight from hip to hem (an opt-in `robeHang` in `eg5_cast.js`; other scenes are unchanged) |
| 64.5–65.0 | E3 last shot | the far column of people read as a dark streak on the horizon | it fades into a sunlit dust haze |

**Render note:** Chromium's memory grows over a long segment, from scratch canvases pooled by size. Four pages at
once reached the container's 16 GB limit twice, and the browser was killed. The affected segments were rendered again
in chunks, with fresh pages and fewer at a time, then joined with `-c copy`. Frames are a pure function of `t`, so
chunked and whole-segment renders give the same picture.

## Rebuild

```bash
cd episodes/ten_plagues_egypt/film_v5
python3 tools/mix_film.py --music ../music/EGYPT_A_PHARAOHS_CURSE.wav --voice assets/narration.wav \
  --start 0.16 --duck 9 --out FILM_MIX.wav        # = the V3 mix (FILM_MIX_report.json)
node tools/subtitle_report.js film.html
bash tools/render_segments.sh film.html 3900 /tmp/render 16          # 16 segments of 244 frames, 4 workers
ffmpeg -f concat -safe 0 -i /tmp/render/list.txt -i FILM_MIX.wav -map 0:v -map 1:a \
  -c:v libx264 -preset slower -crf 19 -maxrate 10M -bufsize 20M -pix_fmt yuv420p -profile:v high -level 4.2 -r 60 \
  -c:a aac -b:a 320k -ar 48000 -movflags +faststart THE_TEN_PLAGUES_OF_EGYPT_V2_FINAL_1080P60.mp4
bash tools/qc.sh THE_TEN_PLAGUES_OF_EGYPT_V2_FINAL_1080P60.mp4
```
If a segment's browser page is killed for memory, render it in chunks: `bash tools/render_chunked.sh film.html 3900
/tmp/render 16 k 3` (three fresh pages, joined with stream copy). Do not run more than about three pages at once on a
16 GB machine.
Stills: `node tools/contact.js film.html OUTDIR 0.5 13.2 …` (master time). Frame cost:
`node tools/time_frames.js film.html t1 t2 …`. Segment k covers `t ∈ [k·4.0667, (k+1)·4.0667)`; re-render only the
changed ones with `render_segments.sh film.html 3900 /tmp/render 16 "k …"`.
