# What Social Anxiety Feels Like — film V3: the complete 60-second film

The whole film (`../BRIEF_FULL_FILM.md`, logged in `../FEEDBACK_LOG.md`): the approved V2 opening polished, then
the rest of the story told as **what he imagines vs what actually happens** in four everyday situations — the
corridor, the classroom, lunch, the night after — ending on the objective truth ("They forgot in seconds. / He
replayed it for hours.") and a loop back to the door. 1080×1920, 60 fps, 3652 frames, on the **locked** track
`../music/full/SOCIAL_ANXIETY_B_FINAL.wav` (track B "Overthinking", 138 BPM, bar = 1.739 s, 60.870 s), unchanged.
`../film_v1/` and `../film_v2/` are kept untouched as the previous versions. Plan and rules: `V3_PLAN.md`.

## Deliverables

| File | What |
|---|---|
| `SOCIAL_ANXIETY_FINAL_1080P60.mp4` | the film: H.264 High, yuv420p, 60/1 CFR, AAC 320k 48 kHz (specs below) |
| `FILM_MIX_FULL.wav` | its audio: the locked track + the narration line (ducked 5 dB under the line only, `FILM_MIX_NARR_FULL.wav`) + the heartbeat stem |
| `assets/sfx_heart_full.wav` | the heartbeat stem alone (`tools/sfx_heart.py`) |
| `SUBTITLE_TIMING_REPORT.md` | caption timing vs CLAUDE.md §5 |
| `frames/` | 16 key stills of every scene, taken from the final MP4 (`v3_<time>_<what>.jpg`) |

## Verified specs

| Check | Result |
|---|---|
| Video | H.264 High, 1080×1920, `r_frame_rate` 60/1, avg 60/1, **3652 frames** (= round(60.870 × 60)) |
| Audio | AAC 320k, 48 kHz stereo |
| Duration | 60.869 s (the locked track is 60.870 s) |
| Loudness after AAC | **−14.0 LUFS** integrated, LRA 1.9 LU, peak **−1.4 dBFS** |
| Black frames (≥ 0.1 s) | none |
| Size | 70.7 MB (70,657,658 bytes), under GitHub's 100 MB |
| Encoded-file contact sheet | one frame per second, matches the source stills (no stale segments) |
| Loop seam | last frame vs frame 0: mean change 3.14/255, the same as frame 0 vs frame 1 (3.23) |
| Audio identity | outside the heartbeat windows, `FILM_MIX_FULL.wav` = locked track + narration, sample for sample; its first 14.8 s = the approved V2 preview's audio |

## The story: imagined vs real

Each situation has the same shape — a relatable moment, the overthinking (SUBJECTIVE look: colder grade, tunnel
vignette, shallow focus, faces turned to camera), then what is really happening (OBJECTIVE look: natural colour,
deep focus, people busy with their own lives). Captions follow the same rule: **his thoughts** in first person with
the key word in cold blue (`#9ab4ff`, the narration's colour), **what was really happening** in third person with
the key word in gold.

| Section | Time (s) | He imagines | What actually happens |
|---|---|---|---|
| Opening (V2, polished) | 0–15.2 | everyone at the door turns to stare; the mirror; the girls laugh at him | they laugh at a cat clip on Lily's phone |
| Corridor | 15.2–22.6 | the hallway whispers about him; Maya waves at him | the wave was for Ethan behind him; nobody noticed his wave |
| Classroom | 22.6–34.8 | every head turns when Ms Hale calls on him; the room swims and stares | half the class was doodling or gazing out; Maya answers x = 5 — his answer, written in his notebook |
| Lunch | 34.8–45.2 | the table falls silent and stares when he arrives | Lily sees him, smiles and lifts her bag off the empty chair for him; he is looking at his tray and misses it, turns away, eats alone |
| Night | 45.2–55.7 | 2:47 AM: every moment replays, worse each time | he types "hey can I sit with you guys tomorrow?" to Lily and deletes it; the phone goes face down |
| Reveal | 55.7–57.4 | — | the same morning door, seen from the class: two or three glance up for a second and go back to their own things |
| End | 57.4–60.9 | — | awake till dawn; the next morning his hand is on the door lever again (the last frame flows into frame 0) |

## Shots (every cut on the music)

| # | Time (s) | Music | Picture |
|---|---|---|---|
| 1 | 0.000–0.870 | the loop from sample 0 | ECU his hand on the door lever: hesitation, re-grip, press |
| 2 | 0.870–3.043 | downbeat 1.739, loop notes | POV: the door swings in on a busy class; the turn spreads; every background student now has their own breathing, weight shifts, eye flicks and business |
| 3 | 3.043–3.478 | STOP, heartbeat | ECU his eye, the class reflected in it |
| 4 | 3.478–5.217 | title accent | dolly-out / zoom-in, the stares harden (independent blinks, a mutter, a phone glance); title SOCIAL ANXIETY |
| 5 | 5.217–6.957 | tom fill 6.522 | bedroom: the shirt thrown; it opens in the air, lands on the heap on the clap, the duvet gives, a sleeve slides over the bed's edge and hangs, it settles by ~6.8 |
| 6 | 6.957–8.261 | the ticks | mirror match cuts through the outfits |
| 7 | 8.261–11.304 | lead, clap, DROPOUT 9.565, band back 10.0 | **one continuous eased take** (V2's three shots and the punch-in merged): the hoodie, string pull, fringe push with follow-through, the hand drops and settles; a held breath through the dropout (alive: breathing, blinks, eye darts, a small head tilt); a hesitant lopsided smile forms, mouths "hi", fades by 11.0; a swallow; sweater paws |
| 8 | 11.304–12.174 | clap 11.739 | his real face, backpack on; the hands go to the straps on the clap |
| 9–13 | 12.174–15.217 | kicks, gated stutter | the hallway walk; the girls laugh at the phone — now smaller, natural, on their own timing, glancing at each other, Zoe's hand to her mouth; his dart; the strap grip |
| b1 | 15.217–17.826 | glock giggle 16.956 | his POV down the corridor: slow push, the corridor narrows; pairs seem to turn and whisper; a giggle; eyes drop |
| b2 | 17.826–18.696 | | long lens: Maya by the window smiles and waves his way |
| b3 | 18.696–19.130 | | reverse: his hopeful lopsided smile, a shy wave rising; Ethan soft behind him |
| b4 | 19.130–20.435 | bar 12 | over Maya's shoulder: Ethan jogs past him into her hug; his smile dies, the wave turns into a hair fix |
| b5 | 20.435–21.739 | giggle 20.435, heartbeat | close: the cringe, a hand to the back of his head, it lifts off and falls to his side |
| b6 | 21.739–22.609 | | OBJECTIVE wide: nobody noticed; he slips into B10 |
| C1 | 22.609–23.043 | HIT | Ms Hale turns from "3x + 6 = 21" and calls on him |
| C2 | 23.043–23.913 | FREEZE (band silent), heartbeat | his POV: the heads turn one after another; push-in on the 23.52 beat |
| C3 | 23.913–24.348 | | his face: eye darts, a swallow |
| C4 | 24.348–26.087 | | notebook from above: x = 5 circled, the pen trembles |
| C5 | 26.087–27.826 | lead | low front: his lips part, nothing comes |
| C6 | 27.826–29.565 | MUFFLE (underwater), heartbeat | push into his eyes past the turned heads |
| C7 | 29.565–31.304 | | stretched, swimming stares on a long lens |
| C8 | 31.304–33.043 | the filter opens | OBJECTIVE, over Ms Hale's shoulder: the class busy with other things; Maya raises her hand and answers |
| C9 | 33.043–33.913 | doubt motif | Ms Hale writes x = 5 ✓ "Correct!"; focus racks to him |
| C10 | 33.913–34.783 | stutter 34.348 | he shuts the notebook |
| D1 | 34.783–36.522 | warm drop | at the mouth of the lunch line, tray in both hands |
| D2 | 36.522–38.261 | bar 22 | his POV: Lily, Zoe, Priya and Marcus, Lily's bag on the empty chair; a walker wipes across |
| D3a | 38.261–39.130 | bar 23, heartbeat | IMAGINED: he arrives, the talk stops, the faces turn in a stagger |
| D3a2 | 39.130–39.565 | | Lily and Zoe stare, cold |
| D3b | 39.565–40.000 | | his face: the swallow |
| D4 | 40.000–41.739 | bar 24 | REAL, high wide over Lily's shoulder: he is still standing there, then steps toward them on the kicks |
| D5 | 41.739–42.609 | bar 25 | Lily notices him, smiles, lifts her bag off the chair and hangs it on her own |
| D6 | 42.609–43.043 | DROPOUT, heartbeat | he stops mid-step, eyes on his tray, the tray trembles |
| D7 | 43.043–43.478 | slam back | he turns away toward the windows |
| D8a–c | 43.478–45.217 | sweep to night | through the window: he eats alone; Lily's smile fades, the bag goes back; blue glass at dusk |
| N1 | 45.217–46.957 | night drop | the bedroom at 2:47 AM, moonlight and the phone's glow, he lies awake |
| N2 | 46.957–48.261 | | top-down: eyes moving on the 16ths, a swallow |
| M1–M4 | 48.261–51.304 | glock memory 48.261, muffle dip 49.565, lunch recall 50.435 | memory fragments, cold and warped (the film's own frames replayed): the cringe, the classroom stare, the turn away, the mirror smile; between them his eye (the phone in it) and a hand dragged over his face |
| N5 | 51.304–52.174 | | from the ceiling by the nightstand, 3:12; he lifts the phone again |
| N6 | 52.174–53.478 | ticks | his view: a chat with Lily, "No messages yet"; "hey can I sit with you guys tomorrow?" typed in bursts |
| N7 | 53.478–54.348 | | doubt: brows, a swallow, a small head shake |
| N8 | 54.348–55.000 | | the thumb hovers over send, then backspace, faster, to empty |
| N9 | 55.000–55.652 | STOP 55.217 | the phone face down; dark; his eyes open in the moonlight |
| R | 55.652–57.391 | the opening texture again | the reveal (see above) |
| E1 | 57.391–59.130 | stutter 58.696 | 4:12; the clock runs to morning, he finally sleeps |
| E2 | 59.130–60.870 | final hit; stutter 60.435 into bar 1 | his hand on the door lever again: the opening shot, flowing into frame 0 |

## Captions (15)

| Time (s) | Caption | Voice |
|---|---|---|
| 0.12–2.94 | Ever feel like everyone / is watching you? (word by word on the narration) | his |
| 7.07–9.44 | What if I look weird? | his |
| 10.12–12.42 | What if they laugh? | his |
| 15.33–17.72 | Are they laughing at me? | his |
| 19.25–21.60 | Oh. That wasn't for me. | his |
| 24.45–26.75 | I knew the answer. | his |
| 28.00–30.35 | Why can't I say it? | his |
| 32.50–34.65 | That was my answer. | his |
| 34.93–37.60 | Just go sit with them. | his |
| 38.40–41.20 | What if they / don't want me? | his |
| 41.87–44.20 | She was saving / him a seat. | reality |
| 45.40–47.95 | Did I look stupid today? | his |
| 51.00–53.60 | Why didn't I just / say something? | his |
| 55.80–57.95 | They forgot in seconds. | reality |
| 58.10–60.75 | He replayed it for hours. | reality |

No caption starts or ends on a cut (`tools/shotlist.js`), every caption is in the band at y ≈ 1300–1420 with the key
faces, hands, phone text and board text above it.

## Audio

`FILM_MIX_FULL.wav` = the locked track, untouched, + the one narration line (ducked 5 dB under the line only) + a
synthesised heartbeat (never a voice): a low lub-dub on the beat grid, 11 LU under the band, 7 LU under the
underwater bars, and alone at −14 dBFS peak inside each musical stop. Heartbeats: the opening classroom (2.17–4.78),
the corridor cringe (20.43, 20.87), the classroom freeze and after (23.10–24.78), the muffle (28.26–30.87), the
imagined lunch stare (38.70–39.57), the lunch dropout (42.66) and the night stop (55.27). The picture pulses on the
same clock (`SA_HEART` in `src/sa2_shared.js`). Checked sample by sample: outside the heartbeat windows the mix is
identical to music + narration, and its first 14.8 s are identical to the approved V2 preview's audio.

## Integration review

A still every 0.3 s of the whole film on contact sheets, dense strips through every action, 100 % crops of hands and
faces, `tools/shotlist.js` (58 shots, no gaps or overlaps, captions vs cuts) and `tools/freeze_scan.js` (the whole
film every 0.1 s with the grain off, 641 samples). The scan found two near-holds, both now alive: the cardigan beat of
the fitting montage (7.70–7.80 s, mean change 0.11/255 → 1.0–4.5 per 0.05 s: a second tighter tug on the fronts, the
shoulders and head with it, the eyes moving over the buttons) and the start of N5 (51.4–51.65 s, 0.03 → 0.66–0.88 per
0.05 s: the camera creeps from the first frame, a breath in before the long breath out, the eyes reading the clock in
small saccades, the phone rocking on the breath). The mirror take 8.26–11.30 s never drops below 1.0 per 0.1 s. The
quietest moments left are deliberate held breaths inside musical stops, still alive (breathing, blinks, a camera
crawl): the classroom freeze 23.7–23.8 s (0.60) and the night stop 55.4–55.6 s (0.39–0.73). The loop seam: the last
frame (60.85 s) differs from frame 0 by 3.14 (mean), the same as frame 0 from frame 1 (3.23). Fixes made at integration: the corridor cringe hand crossed
his throat at 21.3 (now lifts off outward and falls to his side); a lunch walker from D1 had walked into the line of
sight in D4 and hid him (removed); the imagined lunch stare was re-framed tighter (an empty under-table band filled
the bottom third); Lily's elbow cocked above her hand as she lifted the bag (it now follows the reach); heartbeats
added under the cringe and the imagined stare.

## Known weak spots (seen on the review sheets, not fixed)

- Corridor b1 (15.2–17.8 s): the far figures are small and move little (pairs turning and whispering on a long lens).
- b4 (19.1–20.4 s), N1 (45.2 s) and E1 (57.4 s): Noah is small in frame, so his face reads less than in the close shots.
- Night shots from above: his hands on the phone are dark and simple (mitten-like) in the moonlight.
- C7 (29.6–31.3 s): the stretched stares are busts without arms (it is a warped, imagined image, but still visible).
- N6 (52.2–53.5 s): the caption sits over the keyboard (both stay readable).
- The shirt drape (6.5–7.0 s): the hanging cuff comes to a slight point.
- Lily's laugh at ~13.5 s is still a little toothy, though smaller than in V2.
- "I knew the answer." reads at 7.8 chars/s, a little under the house 10–15 (a short line held 2.3 s).

I can't watch the motion in real time or listen to the audio. Motion was judged from stills every 0.3 s, dense strips
and the freeze scan; audio from sample comparisons and loudness measurements.

## Source map (`src/`)

V3 keeps the V1/V2 file set and adds one file per new scene, loaded after them (`saClearShots(a, b)` drops older shots
in a range before a newer file registers its own).

| File | What |
|---|---|
| `sa2_shared.js` | shared toolkit (V2) + V3: the full heartbeat clock `SA_HEART`, `SA_STOPS`, `saShotAt` / `saReplay` (draw the film's own frame at another time: the night memories, the loop) |
| `sa2a.js`, `sa2b.js`, `sa2_noah.js` | the opening (door, classroom cameras, eye, bedroom shirt, mirror take), Noah's torso (V3: shoulder caps clear raised hands) |
| `sa_class.js` | the classroom set and students (V3: independent idles for every background student) |
| `sa2c.js` | the hallway (V3: the natural laugh, background idles) |
| `sa3_corridor.js` | the corridor scene b1–b6 (Maya, Ethan, ten extras) |
| `sa3_class.js` | the classroom scene C1–C10 and the reveal (Ms Hale) |
| `sa3_cafe.js` | the cafeteria set and lunch scene D1–D8 (Priya, Marcus, the line, staff, ~60 diners, walkers, the tray carry rig) |
| `sa3_night.js` | the night and the end: the lying pose, phone light, memories, POV typing, dawn time-lapse, the door loop |
| `sa_main.js` | driver: shot lookup, post, title, the 15 captions |
| `tools/shotlist.js` | the registered shot list: gaps, overlaps, captions vs cuts |
| `tools/freeze_scan.js` | frozen-picture scan (grain off) |
| `tools/sfx_heart.py` | the heartbeat stem from `SA_HEART` / `SA_STOPS`, mixed under the music |

## Rebuild

```bash
cd episodes/social_anxiety/film_v3
export NODE_PATH=$(npm root -g)
python3 tools/mix_film.py --music ../music/full/SOCIAL_ANXIETY_B_FINAL.wav --voice assets/narration.wav --start 0.10 \
  --duck 5 --out FILM_MIX_NARR_FULL.wav
python3 tools/sfx_heart.py --music FILM_MIX_NARR_FULL.wav --out assets/sfx_heart_full.wav --mix FILM_MIX_FULL.wav --stop-peak -14
node tools/subtitle_report.js film.html
node tools/shotlist.js film.html
node tools/freeze_scan.js film_clean.html 0 60.85 0.1 > scan.tsv
bash tools/render_segments.sh film.html 3652 /tmp/render_v3 16
ffmpeg -f concat -safe 0 -i /tmp/render_v3/list.txt -i FILM_MIX_FULL.wav -map 0:v -map 1:a -c:v libx264 -preset slower \
  -crf 19 -maxrate 10M -bufsize 20M -pix_fmt yuv420p -profile:v high -level 4.2 -r 60 -c:a aac -b:a 320k -ar 48000 \
  -movflags +faststart SOCIAL_ANXIETY_FINAL_1080P60.mp4
bash tools/qc.sh SOCIAL_ANXIETY_FINAL_1080P60.mp4
```
