# PRODUCTION_MEMORY.md — what this channel has learned

Last updated: 2026-12-16 (Ten Plagues of Egypt V2 final delivered, awaiting approval; covers all 15 archived episodes up to Yellow Fever 1793 plus Ten Plagues)

This file is the channel's memory across Claude accounts and conversations. CLAUDE.md is the **rulebook** (how to
make an episode). This file is the **history behind the rules**: what the user asked for, what they rejected, what
worked, and every episode's outcome. Read both before any work. Where they disagree, the newer dated entry wins,
and CLAUDE.md must be corrected in the same commit.

> **Source note (honesty).** The user's own chat messages from earlier sessions were never stored in the repository.
> Everything below marked *(from commits)* or *(from README)* was reconstructed from commit messages, READMEs and
> the skill's QC checklist ("every item was a real complaint"). Each fix commit is the trace of a complaint. From now
> on, write the user's feedback here **in their words** (translated to English, original Russian quoted when short).

---

## 0. The memory rule (mandatory)

**After every approved episode, and before the final push, update this file.** An episode is approved when the user
accepts the final film (or explicitly accepts a soundtrack; record that too, as a soundtrack approval).

1. Add or complete the episode's entry in §8 **Episode ledger** (`### <slug>`), using the template at the end of §8.
   Include the final file name, specs, the soundtrack and BPM, and what the user said.
2. Move each new piece of feedback into the matching section:
   - a new preference goes in §2;
   - a rejection goes in §3, with the reason and evidence;
   - something that worked goes in §4;
   - a complaint and its fix go in §5;
   - a technical lesson goes in §6.
3. If a lesson changes how episodes are made, also edit CLAUDE.md (and the skill reference it belongs to) in the same
   commit. A lesson that lives only here will be missed.
4. Bump `Last updated:` at the top.
5. Set `"status": "approved"` (or `"delivered"`) and `film.final` in `episodes/<slug>/episode.json`.
6. Run `bash tools/check_memory.sh`. It fails if an approved episode has no ledger entry naming its final file, and
   `setup/verify_env.sh` runs it too.
7. Commit on the episode branch. Then bring the memory into `production`: copy `PRODUCTION_MEMORY.md` and any
   CLAUDE.md or skill edits onto a branch made from `origin/production`, commit and push (see README "Updating
   production"). Never merge an episode branch wholesale into `production`, and never into `main`.

Feedback received mid-production is logged as it arrives, in `episodes/<slug>/FEEDBACK_LOG.md` (dated, verbatim).
At approval it is distilled into this file.

---

## 1. Who we make this for

- The user runs the channel. They write in **Russian** and review on a **phone, frame by frame**: they scrub and
  screenshot. Reply in Russian. Everything on screen and in the repository is in English.
- They notice at once: empty backgrounds, strange hands, clipped or missing bodies, missing subtitles, cloned
  crowds, harsh or robotic audio, and anything that looks unfinished.
- Feedback typically arrives as a short list tied to timestamps or screenshots ("no subtitles at the start", "the
  background is empty", "the hands look strange", "the legs show under the window", "the black body is missing").
  Fix exactly those shots, re-render only the affected segments, and keep the previous final as a backup.
- They approve music **before** animation. Several full songs were thrown away when that order was skipped.
- They value continuity of identity: the Dancing Plague (EP01) look and sound is the benchmark that every film is
  compared to.

---

## 2. Creative preferences (keep doing this)

**Music**
- A dark, catchy, period-flavoured **dance** track; a four-on-the-floor kick with a long sub; offbeat
  riq/tambourine; claps on 2 and 4. 128–140 BPM.
- A singable 2-bar hook from **sample 0**: pipe/recorder doubled by fiddle (the DP colour), usually a 3+3+2
  accent figure, answered call-and-response.
- Minor key with one "wrong" modal note (Phrygian ♭2 is the fingerprint), stop-time freezes paid off on the next
  downbeat, a final hit and a seamless loop.
- The user prefers a groove they already liked over a "more produced" rewrite. On Vampire they went back to the
  **V1** groove and only wanted the grinding removed *(from commits 57cd8d3, ef41e36)*.
- Real recordings beat synthesis for anything vocal or organic. Kuru's laughs and Brazen Bull's roars and wails were
  supplied by the user and used musically (sliced on the grid, tuned with formant preservation).

**Picture**
- Detailed, flat cel-shaded 2D with inked outlines, rim light, individual faces with big expressive eyes, and
  five-finger hands.
- **DP staging:** a waist-height camera, people filling the frame, 2–3 crowd rows, a solid wall of buildings and
  closed streets.
- Constant meaningful motion (a new action every 2–3 s), choreography locked to specific instruments, freezes on
  the stops, the biggest event on each drop and a unison payoff at the end.
- A human lead to follow (Jeanne, Rasoa, Thomas and Anne, Marcus, the Kuru women ageing across decades).
- Restrained violence: silhouettes, fire, smoke and reactions. Legends are labelled as beliefs.

**Text and voice**
- One spoken line at the start, read by Kokoro `bm_george` in the form "In <YEAR>, <shocking claim>.", with the key
  word on a musical hit, then captions only.
- Big, outlined, banded white Inter 800 captions with gold or red key words. Cinzel gold titles. A final
  question held at the end.

---

## 3. Rejected techniques (never again)

| Rejected | Where | Why / evidence |
|---|---|---|
| **Synthesised voices of any kind**: formant chants, choirs, "HA/HEY/HO" shouts, hums, breaths, synthetic laughter, "horror vocals" | Pied Piper V1 → V2 ("no voices: chant/choir/hum/breath/laugh replaced by band answers", 1d71a73); Brazen Bull V1 → V2/V3 (screams, roars, choirs, chops and breaths replaced by supplied recordings, 75f4b5d, 96b619d) | Sounded robotic. **Note:** the shared `engine/audio/*/instruments.py` still contains `voice()`, `choir()`, `hum()`, `chant()`, `breath()` and `laugh()`. Never call them. |
| **Grinding / scraping** (rosin scrape of the bowed-violin physical model, inharmonic dulcimer, lute, psaltery and organ overtones, the anvil + gravel "shovel") | Vampire V2 (db44565) | User complaint about "grinding". Diagnosed per layer and fixed with `degrit()`. The user preferred V1's track, de-gritted (VAMPIRE_EPIDEMIC_V1_CLEAN). |
| Synthetic bat flutters, creaks, cymbal risers, wind | Vampire V3 CLEAN (aebcb68) | Muted at mix level as part of the de-grit. |
| Leaving the house formula: no four-on-the-floor, mbira/log-drum lead, 114 BPM | Forgotten Gods v2 (5ed2eb3) | Rejected. The track was replaced. |
| Dark electro club track (Karplus lead, acid bass, 808 hats) | Forgotten Gods V2 (7153c05) | Rejected: off-identity. |
| Jaw-harp "ritual bounce" at 126 BPM | Forgotten Gods V3 (19c9acf, fe22b09) | Rejected. A film was even made on it before the v4 hook was approved (lesson: approve a 15 s hook first). |
| Aulos maqsum lead; bronze funk with a broken kick | Forgotten Gods v4 groove lab (README) | Too close to "pipe over drone"; the pulse was ambiguous for dancing. |
| Valiha-led track at 142 BPM | Dead Queen V1 (bcceb87) | Replaced by V2: a dark medieval dance at 133 BPM on the DP engine. |
| Full songs before a hook preview | Forgotten Gods v1–v3 | Three songs were wasted, which led to rule CLAUDE.md §0.5. |
| Overused frontal close-ups | Kuru V2 | V3 varied the angles (3/4, low, high, OTS). |
| Blackletter caption fonts, small text, captions without band or outline | early films | Captions are Inter 800 with stroke and band (CLAUDE.md §5). |
| Establishing shots / slow intros | QC checklist | Frame 0 must be inside the story. |
| Red cloth columns standing in for blood | Forgotten Religions V3, Day of Blood (7e38d01) | Rebuilt with torches, a litter, grief and mourners. |

---

## 4. Successful experiments (proven, reuse them)

| Experiment | Episode | Why it worked |
|---|---|---|
| Rebuilding DP EP01's track from the rendered film audio (MDX separation, beat fit, transcription) | Dancing Plague (a11d9a7) | Gave the channel its reference engine (`engine/audio/dp_engine`). |
| Waveform beat map + per-layer choreography (each nun listens to a different layer; waves on harp notes; total freezes on stops; unison turn to camera) | Possessed Nuns V2 | Became the skill and the benchmark implementation. |
| Score-logged events (`score_events.py` → `beat_map.js`) verified against onsets | Dead Queen V2, Vampire, Kuru | Sync to 3–8 ms. Every placed note is available to the picture. |
| Live "stings" instead of frame freezes when the music doesn't stop (`BM.hold = false`) | Vampire on the V1 track (57cd8d3) | The picture keeps moving on a groove that never stops. |
| `degrit()` with STFT median separation of sustained partials and clean transients, attenuating the residual above ~1.6 kHz | Vampire | Removes the scrape without touching notes. Grit went from −15.7 to −21.3 dB. |
| De-gritted fiddle (waveguide, no rosin jitter, top band split and compressed) | Yellow Fever `yf_inst.py` | Keeps the DP fiddle colour without the grind. |
| Soft, low-passed, tempo-locked insect motif | Yellow Fever mosquito | A "buzz" that isn't harsh. |
| Supplied laugh recordings chopped on the grid as call-and-response | Kuru V2/V3 | A unique hook without synthetic voices. |
| Ageing faces across decades (`agedPersona(u)`), laughter coupled into the body | Kuru V3 | Best face rig. |
| `mg_body` / `mg_dance` dancers: pelvis and contrapposto, IK knees, heel-to-toe, planted feet landing on contacts, arms running late | Dead Queen V2 | Best dancing bodies so far. |
| Narration key word on a hit ("vampires" 1.791 s, "queen" 3.16 s, "DEATH" on the drop) | Vampire, Dead Queen, Danse Macabre | The hook lands harder. |
| Word-by-word slam statement for the opening line (`drawStatement`) | Vampire | Solves "no subtitles at the start" with style. |
| Subtitle overhaul: 15 captions, ~3–3.5 s each, ≤ 14 chars/s, plain English, and a timing report | Forgotten Religions V3 (0160ace) | Readable on a phone. Now `tools/film/subtitle_report.js`. |
| A different freeze-frame tableau on each stop-time hit; dancers sinking spent on the last note | Dead Queen V2 | Strong ending that loops. |
| Overhead spiral of dancers that reverses on the twist | Dead Queen V2 | Climax with the most people moving together. |
| Living skylines (sunset cumulus, hills, aqueduct, braziers) instead of empty sky | Forgotten Religions V3 (7e38d01) | Fixed the "empty sky" complaint for good. |
| Close-up portrait engine with acted illness (sweat, tears, a skull transform) | English Sweat V2/V3 | Emotional close-ups. |

---

## 5. Complaints and their fixes, by episode *(from commits unless noted)*

- **Possessed Nuns V2** (c4cdce4): opening narration had **no subtitles**, so they were added. The town street was
  empty, so it was rebuilt with lined houses. **Grief hands** looked wrong; they became hands over the mouth and
  praying hands. **Legs showed under a window**, so figures are clipped to openings. **The body was missing** from
  the stake silhouette, so the figure appears in every fire shot. These became the skill's QC checklist.
- **Vampire Epidemic** (7b5705c): **bell and rope** were separate pieces and became one rig. The cemetery gate had
  no ground, so ground was added. The stake scene was unreadable and was restaged. A hand sat on the report and was
  removed. Audio: the **grinding** was fixed by de-grit (§3). The user then preferred the **V1 track**, so the film
  was re-synced to it (57cd8d3 → 1395748).
- **English Sweat V3** (1031dbc): **profile hoods** were redrawn as full hoods, plus fixes to hands, the sick
  street, the bed (now with a frame), the bells, the court and the timeline.
- **Forgotten Religions V3** (7e38d01, dd1486f, 80b9764): **empty sky** became a living Rome skyline. Day of Blood
  was unclear and was rebuilt. Market street depth was fixed. New staging at 0:13 and 0:16. Clap and sway arms
  were reworked. Ending poses were fixed. **Dancers stood on the painted backdrop**, so the paved square was
  extended to the temple steps.
- **Pied Piper V2** (c6c3bb7, c0c272d, 0769c76): bunting layering, gate silhouettes, brighter mountain shots, a
  shadow sweep, the girl in bed, window glow over the children. **Children popped out** in the opening shot. The
  opening narration was added with synced captions.
- **Kuru** (6299766): the renderer **hung at S25**, fixed by blurring the background set once offscreen. V2 → V3:
  frontal close-ups were overused, so angles were varied. The face rig was upgraded.
- **Brazen Bull V3/V4** (8a73367, c2e1918): the human scale was wrong (the protagonist must fill the bull's
  torso). V4 rebuilt the storytelling into three acts.
- **Lovestruck** (off-genre, but the same user; d0eefef, 069275f): **legs in every shot**, natural arms, cleaner
  hands, prettier faces. Full bodies in the TV and bed shots. Phone insert without hands. Ice cream actually held.
- **Jackson 5 "Evolution"** (off-genre; f072c7d): a duplicated character in a spin was fixed.
- **Ten Plagues of Egypt** (2026-12-15; the user's words in `episodes/ten_plagues_egypt/FEEDBACK_LOG.md`). V1
  opening: "not yet at the quality level of our strongest projects"; the Nile "resembles a flat red polygon";
  characters "rigid and doll-like"; the mother "appears to smile during a frightening disaster" → V2: a per-pixel
  WebGL water shader with a crimson pigment front, a half-figure actor rig with real arm anatomy and hands, a
  3/4 close-up hook. V2 was approved ("significantly better than V1") with polish asks: title readable ≥ 2–2.5 s,
  more crimson screen time, a varied crowd, the mother's arm chain, Pharaoh's eyes and refusal arm, plague titles
  ~25–30 % larger in one system. Self-review fixes before the V3 delivery (not user complaints): carved lion heads
  on armrests read as smiley faces; a giant herdsman blob; a robed silhouette that read as "rabbit ears"; two
  plague names cross-fading into each other (now one plaque that flips); locusts drawn at 2–16× scale looked like
  cartoons; a darkness shot that went fully black in half a second; a palm-out raised hand that read as "stop"
  where grief was meant; a departing column that was off-frame; a kneeling silhouette nobody could read.

---

## 6. Technical lessons (cost real time)

- **Render.** Deterministic frames, parallel segments, re-render only changed segments. Never use `-shortest` when
  the mix is a frame longer (it drops the last frame; a Kuru lesson). The comment at the end of
  `render_segments.sh` used to show `-shortest`; it was corrected on 2026-12-06 (comment only, the code is unchanged). Blur expensive
  backgrounds once. Don't let per-frame canvases grow (the Lovestruck recording leak). With `@napi-rs/canvas`,
  `destination-out`/`-in` leaks memory, so use multiply masks. NaN gradients mean a pose was built without
  `P({...})` defaults.
- **Script loading.** A `const` name clash between scripts silently empties the shot list. Keep the Dead Queen V2
  load order.
- **Audio.** Check loudness **after AAC**. Run the grit check (`engine/audio/grit_check.py`) on every new track and
  compare it with the reference table in that file. It is calibrated (Vampire V2 −17.2 dB, clean −23.1 dB) but
  approved bell- and organ-heavy tracks also read high, so treat it as a warning, not a verdict. VCSL pitched sample
  names are an octave off, so retune at load. Band-limit hats above ~11 kHz. Slow group claps made Kuru's
  backbeat late.
- **TTS.** Hugging Face is blocked. Use GitHub releases of kokoro-onnx and resume with `curl -C -`. Write years in
  words.
- **Git.** Keep every file under 100 MB. Never commit render segments, CRF-15 masters, `node_modules` or model
  files. Identical blobs are stored once, so vendoring approved WAVs costs no repository growth.
- **Canvas fill winding (Ten Plagues).** One `Path2D` built from `rect`/`ellipse` (clockwise on screen) plus a
  hand-drawn polygon traced the other way leaves **holes** where they overlap under the nonzero rule (the Exodus
  silhouettes showed light rectangles). Trace hand-made shapes clockwise too, or fill the parts separately.
- **Darkness and night shots.** Multiply grades stack: an ink gradient times a global darken took a city to ~3 %
  brightness. Keep a floor (about 0.3 of the lit frame) so a phone viewer still sees roofs and faces; step the
  darkening on musical hits instead of one fast ramp.
- **Gestures that misread.** A raised palm facing the camera reads as "stop" or "hello" whatever the intent; for
  grief use a fist or a flat hand on the heart, for a lamp both hands round it. IK front-arm hands on the half-figure
  rig come out large in medium shots: set `handS` 0.6–0.8.
- **Loops.** If frame 0 rises out of a dark overlay, ramp the same overlay in over the last few frames, and send
  expression keys that only the closing face uses back to rest, so the last frame matches frame 0.
- **Captions, observed vs rule.** Dead Queen V2 (approved) held captions 3.3–5.1 s at 7–12 chars/s. Forgotten
  Religions V3 (after the subtitle overhaul) used ~3–3.5 s at ≤ 14 chars/s. The rule in CLAUDE.md §5 follows the
  overhaul. `subtitle_report.js` flags deviations; long holds on slow passages are acceptable if the user accepted
  them.

---

- **`tools/check_memory.sh` and mawk (Ten Plagues).** The container's `awk` is mawk, which reads `\b` as a backspace,
  so the ledger-section match never fired; it went unnoticed until the first `episode.json` set `"delivered"`. Use
  `([^A-Za-z0-9_]|$)` for word boundaries in awk (grep handles `\b`).

## 7. Open questions (not yet confirmed with the user)

- Whether the de-gritted V1 track (`VAMPIRE_EPIDEMIC_V1_CLEAN`) or the clean V2 master is the "official" Vampire
  soundtrack. The delivered film uses V1_CLEAN. Both are vendored.
- Weirdest Jobs and Medieval Medicine (Nov 2026) contain vocal chants or "human reactions" stems from before the
  no-voices rule. Treat them as historical, not as a style reference.
- The original Dancing Plague EP01 film was never committed. Only the reconstructed music survives. If the user can
  supply the EP01 MP4, add it to the archive (it is the visual benchmark).

---

## 8. Episode ledger

One entry per episode, newest last. `tools/check_memory.sh` requires a `### <slug>` heading for every archived or
approved episode. "Final" names the delivered file. Use `bash tools/fetch_asset.sh finals` to restore the MP4s.
Visual reference: `archive/reference_sheets/<slug>.jpg`.

### dark_christmas_legends
- **3 Dark Christmas Legends** (2026-11-24), branch `claude/christmas-dance-anthem-7le5k4`, 90 s. Music:
  128 BPM, 48 bars, `FINAL_CHRISTMAS_DANCE_MASTER.wav`.
- Final: `christmas_legends_animation/CHRISTMAS_LEGENDS_FINAL_90S.mp4`, made with the Python + Skia pipeline. A
  seasonal one-off, not a style reference.

### scariest_diseases
- **3 Scariest Diseases of the Middle Ages** (2026-11-23), branch `claude/funny-euler-j4pqk3`, 90 s. Music:
  128 BPM, `Craziest_Medieval_Diseases_128BPM_48k24.wav`.
- Final: `video/3_Scariest_Diseases_Middle_Ages_1080x1920_60fps.mp4`. Early canvas renderer, with the Natural
  Earth Europe map and a medical book.

### medieval_medicine
- **Medieval Medicine** (2026-11-25), branch `claude/tender-dirac-c5xgik`. Music V3: a tresillo hook, club groove
  and "reactions as percussion", seamless 60 s, `MEDIEVAL_MEDICINE_V3_MASTER.wav`. Low end matched to DP.
- No film MP4 was committed. It has a vocal-reaction stem (see §7).

### brazen_bull
- **The Brazen Bull** (2026-11-25), branch `claude/brazen-bull-soundtrack-iti4iq`, 60 s. Music: 136 BPM,
  E Phrygian. V1's synthetic screams and chants were rejected. In V3 the supplied ElevenLabs recordings were tuned
  with Rubber Band, the bull roar became the motif, and a male vocal hook was used:
  `BRAZEN_BULL_FINAL_V3.wav`.
- Final: `brazen_bull/animation/BRAZEN_BULL_ANIMATION_V4_1080P60.mp4` (a 3-act storytelling rebuild; V1–V3
  are kept).

### dancing_plague_1518
- **The Dancing Plague of 1518, EP01: the benchmark.** The film itself is not in the repo. Branch
  `claude/epic-darwin-hshpai` holds the reconstructed EP01 music (128.5 BPM, D drone with Phrygian E♭/B♭, pipe
  and fiddle hook, riq offbeats, gliding D-F-C bass), extended to 2:45: `DANCING_PLAGUE_1518_EXTENDED.wav` (with
  8 FLAC stems indexed).
- Final: none committed (EP01 MP4 missing, see §7).

### pied_piper_1284
- **The Pied Piper of Hamelin** (2026-11-27), branch `claude/follow-piper-medieval-dance-wts8g1`. Music: V1 had
  formant voices and was rejected. V2 was instrumental. The new soundtrack was a "taunt" hook in B minor at
  136 BPM with DP methods: `PIED_PIPER_NEW_SOUNDTRACK.wav` (65.29 s).
- Final: `pied_piper_v2_film/PIED_PIPER_V2_FINAL_1080P60.mp4`, with the DP staging study (`dp.js`), the dance
  vocabulary (`chor.js`) and a 2.5D yaw rig.

### danse_macabre
- **Danse Macabre** (2026-11-28), branch `claude/danse-macabre-soundtrack-27blrj`, 60 s. Music: 136 BPM,
  D harmonic minor, `DANSE_MACABRE_FINAL.wav`. "DEATH" lands on the drop.
- Final: `danse-macabre-v2/DANSE_MACABRE_V2_FINAL_1080P60.mp4` (Python + Skia).

### possessed_nuns_1632
- **The Possessed Nuns, 1632** (2026-11-28/29), branch `claude/possessed-nuns-soundtrack-gvnd6w`, 66.48 s. Music:
  132 BPM, with a 7/8 bar, `THE_POSSESSED_NUNS_FINAL.wav`. Line: "In 1632, an entire convent of nuns claimed to be
  possessed by demons."
- Final: `animation_v2/POSSESSED_NUNS_V2_FINAL_1080P60.mp4` (−11.8 LUFS, −0.8 dBFS after AAC). The reference
  implementation; the skill was born here. The fixes are in §5.

### weirdest_jobs
- **3 Weirdest Jobs in History** (Nov 2026), branch `claude/weirdest-jobs-tiktok-music-ge7u9o`, 65 s. Music:
  `MEDIEVAL_JOBS_V2_FINAL.wav` (has a vocal-chants stem, §7).
- Final: `weirdest_jobs_v2/WEIRDEST_JOBS_V2_FINAL_1080P60.mp4`. Four drawn head views, articulated jaws,
  18 expressions, caption pills.

### english_sweat_1528
- **The English Sweat** (2026-12-02), branch `claude/determined-gates-470nj5`, 64.0 s. Music: 135 BPM, G minor,
  `THE_ENGLISH_SWEAT_FINAL.wav`. This is the shared VCSL engine's origin. Line: "In 1528, sweating could mean you
  were hours away from death."
- Final: `english_sweat/film/THE_ENGLISH_SWEAT_V3_FINAL_1080P60.mp4`. V3 fixed hoods, hands, the bed and the court.

### forgotten_religions
- **Forgotten Religions: Cybele, Mithras, Mani** (2026-12-02/03), branch `claude/beautiful-galileo-n0s3b9`.
  Music: v1–v3 were rejected (§3). The v4 bronze-bell house track at 128 BPM was approved from a 15 s preview,
  then extended: `FORGOTTEN_GODS_V4_FULL.wav` (61.55 s).
- Final: `forgotten_religions_v2/FORGOTTEN_RELIGIONS_V3_FINAL_1080P60.mp4`, after the art-direction and
  subtitle passes. Origin of `motion.js`.

### vampire_epidemic_1732
- **The Vampire Epidemic, 1732** (2026-12-03/04), branch `claude/ecstatic-planck-owitsf`, 65.33 s. Music:
  134 BPM. V2's grinding was rejected. The user preferred the V1 groove, so the film uses
  `VAMPIRE_EPIDEMIC_V1_CLEAN.wav` (V1 with de-grit only). Line: "In 1732, Europe believed vampires were real."
  ("vampires" lands at 1.791 s.)
- Final: `vampire_epidemic/film/THE_VAMPIRE_EPIDEMIC_V1TRACK_1080P60.mp4` (−12.6 LUFS, −1.5 dBFS). The V2-track
  film is kept. The reference for audio cleanliness, stings and the blood-moon look.

### kuru_laughing_death
- **Kuru: The Laughing Death** (2026-12-03/04), branch `claude/elegant-hopper-5ynx8d`, 67.59 s. Music: 140 BPM,
  D minor. V2/V3 use the user's three laugh recordings as the hook: `KURU_JUNGLE_DANCE_V3.wav`.
- Final: `kuru/KURU_THE_LAUGHING_DEATH_V3_FINAL_1080P60.mp4` (4056 frames). Best faces (`k2_face.js`) and
  ageing across decades.

### dead_queens_dance_1863
- **The Dead Queen's Dance, Madagascar 1863** (2026-12-04), branch `claude/dead-queens-dance-music-t7449q`,
  64.96 s. Music: V1 (valiha, 142 BPM) was replaced. V2 is a dark medieval dance at 133 BPM on the unchanged DP
  engine: `THE_DEAD_QUEENS_DANCE_V2.wav`. Line: "In 1863, Madagascar danced for its dead queen." ("queen" lands at
  3.16 s; the music is ducked 4 dB, bit-identical from 3.601 s.)
- Final: `dead_queens/THE_DEAD_QUEENS_DANCE_V2_FINAL_1080P60.mp4` (3898 frames). **This is the engine stack and
  episode template of the production system** (`templates/episode/`).

### yellow_fever_1793
- **Yellow Fever 1793** (2026-12-06), branch `claude/practical-hypatia-ejtk4v`, 60.0 s. Music: 140 BPM, D minor,
  Caribbean-carnival dance, mosquito motif, de-gritted fiddle, −14.0 LUFS / −1.2 dBTP, `YELLOW_FEVER_FINAL.wav`.
  Line: "1793. A tiny mosquito terrorized an entire city." (music ducked 5 dB under the voice).
- Final: `yellow_fever/YELLOW_FEVER_FINAL_1080P60.mp4`. Newest project; it has the cleanest music README and cue sheet.

### ten_plagues_egypt
- **The Ten Plagues of Egypt** (delivered 2026-12-15, **awaiting approval**), branch `claude/magical-hawking-m03lab`,
  65.000 s. Music: track A of three candidates, 134 BPM, G Hijaz/Kurd, oud + ney "Coil" hook, Maqsum groove,
  `music/EGYPT_A_PHARAOHS_CURSE.wav` (−13.0 LUFS / −1.20 dBTP), approved and locked with the animation brief on
  2026-12-15. Line: "According to Exodus, ten plagues struck ancient Egypt." (`bm_george`, music ducked 9 dB,
  bit-identical from 3.68 s).
- Final: `episodes/ten_plagues_egypt/film_v5/THE_TEN_PLAGUES_OF_EGYPT_V2_FINAL_1080P60.mp4` (delivered 2026-12-16,
  awaiting approval; 3900 frames, −13.0 LUFS / −1.2 dBFS after AAC, LRA 1.3 LU, 78.5 MB). It replaces the rejected V3
  full film (`film_v3/THE_TEN_PLAGUES_OF_EGYPT_FINAL_1080P60.mp4`, kept as a backup) and builds on the V4 quality
  test (`film_v4/`, direction approved 2026-12-16). Opening previews V1 (`film/`) and V2 (`film_v2/`) are kept.
- Render lesson (2026-12-16): a Chromium page's memory grows over a long segment (scratch canvases pooled by size);
  four pages at once hit the container's 16 GB limit and were OOM-killed twice. Render heavy films in chunks of about
  80 frames per fresh page (`film_v5/tools/render_chunked.sh`), at most three or four pages at once, and watch `free -m`.
- User feedback, in their words: see `episodes/ten_plagues_egypt/FEEDBACK_LOG.md` and §5 above (V1 opening "not yet
  at the quality level of our strongest projects"; V2 "significantly better than V1"; final polish brief).
- New lessons (also in §6): canvas fill winding holes; a darkness plague needs a brightness floor and waves on the
  claps; a hand near a light reads as "stop" unless it cups the source; ramp the loop overlay and rest the closing
  face's expression keys before the seam.

<!-- TEMPLATE for new entries (copy above this comment, newest last):
### <slug>
- **<Title>** (<approval date>), branch `claude/<branch>`, <duration> s. Music: <BPM>, <key>, <hook instrument>,
  `<FINAL WAV>`; approved from the hook preview on <date>. Line: "<narration>" (key word at <t> s).
- Final: `<path/NAME_FINAL_1080P60.mp4>` (<frames> frames, <LUFS> LUFS / <peak> dBFS after AAC, <MB> MB).
- User feedback, in their words: "…" → what we changed (commit).
- New lessons (also added to §2–§6 and CLAUDE.md): …
-->
