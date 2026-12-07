# PRODUCTION_MEMORY.md — what this channel has learned

Last updated: 2026-12-07 (TETANUS — THE DEADLY SMILE V4 delivered (doctor fix); production system covers all 15 archived episodes)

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
| Medical episode told through a family: genuine smile early (Lena), the same face as an involuntary risus later; a modern prevention message kept visually separate (cold clinical grade, "TODAY") and the fictional patient *not* cured by it | TETANUS V1 | The user asked for exactly this; the contrast of the two smiles is the payoff |
| Stutter notes of the hook drive single facial muscle groups (brow, masseter, cheek, neck cord); the sig hits of the track are the patient's spasms (cup drop, jolt, arch, breath lock, candle) | TETANUS V1 | The sick character never dances, yet everything is locked to the music |
| Lagged-pose body rig (`figF` + pose *functions* sampled in the past per chain: shoulders/torso lead, elbows, wrists and cloth follow; weight shift and anticipation built into the pose function) | TETANUS V2 | Removes the "puppet rotating around fixed joints" look without any state |
| Face two-shot for intimate interaction (nose boop on a beat, the child grabs the father's finger, she laughs first and he follows) instead of two full figures side by side | TETANUS V2 | Interaction reads at phone size; the same staging returns as the memory shot near the end |
| Motivated multi-shot accident (cup: two-shot → ECU cramp on the gasp note → floor impact exactly on the metallic accent → whole-family jolt) | TETANUS V2 | "The sound triggers the spasm" reads as cause and effect, no isolated arm |
| Progressive opisthotonus (`ttArchBody2`, tension parameters neck → shoulders → spine → limbs ramped across the bars) with the doctor's and family's reactions and a wall shadow, non-graphic | TETANUS V2 | Dramatic and medically responsible; replaces a single static arch |
| Match-dissolves between medical inserts and the patient (nerve → back muscles → jaw) | TETANUS V2 | Medical shots stop being a slide show and stay tied to the symptoms |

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
- **TETANUS** (pre-production review, 2026-12-06, user's words): "bodies, environments and medical illustrations look
  less sophisticated" than the faces; the opening was "too static" (the hero must not already smile at frame 0);
  "Do not make the sick character dance"; opisthotonus "not hidden under a blanket"; "Do not portray the bacteria
  as physically attacking every nerve"; "Do not imply that the historical character was suddenly cured by modern
  medicine." Fixed in V1: anatomical torso and hammer arc, lived-in sets, cinematic medical scenes, a side-view arch.
- **TETANUS V2** (2026-12-06, the user's "final quality polish" brief): "remove the dark opening fade"; the hook must
  show an involuntary smile "contrasted with fear in the eyes"; characters looked like puppets ("do not simply rotate
  individual limbs around fixed joints"); Emil and Lena must "interact genuinely"; empty workshop, sickroom and cup
  compositions ("avoid adding random decoration purely to fill space"); the cup's trembling hand and impact on the
  31.323 accent must read; progressive opisthotonus with better reactions; vary the long medical shots; raise the
  modern vaccination scene. Also: the film looked like 512×910/30 fps in the chat (that is the chat preview transcode;
  the file is native 1080×1920/60). Fixed in `film_v2/` (see the README's V2 table).
- **TETANUS V3** (2026-12-07, 6 phone screenshots of V2, in Russian): "тело отца и девочки летают исправь дорисуй им"
  (the bodies float: finish them); "стол будто высоко внизу видно пол и рука женщины сквозь стол проходит" (the table
  floats, the floor shows under it, an arm goes through it); "девочка слишком страшно улыбается, сделай более милую
  улыбку" (the girl's smile is scary: make it sweeter); "доктор часть тела летает по воздуху" (the doctor's body
  floats); "сделай нормальные их полные тела, а не пойми что" (proper full bodies). Fixes: busts run past the frame,
  long tablecloth, arms from the shoulder (`armIK`), a child smile preset, and a full-figure sickroom tableau.
- **TETANUS V4** (2026-12-07, 1 phone screenshot of V3 at 0:39, in Russian): "исправь это, доктор странно выглядит
  ноги вообще отдельной жизни живут" (the doctor looks strange, his legs live a life of their own). V3's full-body
  doctor leaning over the bed showed his hips and legs as a separate block beside it. Fix: see §6 "Figures behind
  furniture".

---

## 6. Technical lessons (cost real time)

- **Render.** Deterministic frames, parallel segments, re-render only changed segments. Never use `-shortest` when
  the mix is a frame longer (it drops the last frame; a Kuru lesson). The comment at the end of
  `render_segments.sh` used to show `-shortest`; it was corrected on 2026-12-06 (comment only, the code is unchanged). Blur expensive
  backgrounds once. Don't let per-frame canvases grow (the Lovestruck recording leak). With `@napi-rs/canvas`,
  `destination-out`/`-in` leaks memory, so use multiply masks. NaN gradients mean a pose was built without
  `P({...})` defaults.
- **check_memory.sh** used `\b` inside awk (not a word boundary there), so it could never find a delivered
  episode's ledger entry; fixed 2026-12-06 (exact heading match).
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
- **Captions, observed vs rule.** Dead Queen V2 (approved) held captions 3.3–5.1 s at 7–12 chars/s. Forgotten
  Religions V3 (after the subtitle overhaul) used ~3–3.5 s at ≤ 14 chars/s. The rule in CLAUDE.md §5 follows the
  overhaul. `subtitle_report.js` flags deviations; long holds on slow passages are acceptable if the user accepted
  them.

- **Colour helpers (TETANUS).** In the gen2 colour helpers `shade()`/`tint()` return `rgba(...)` strings: passing them
  into `col()` or `shade()` again silently renders black. Mix hex colours instead (`mix()`, TETANUS `ttD/ttLt/ttM`).
- **Face form shade.** A shade gradient whose span is proportional to the light direction collapses to a hard
  light/dark split down the face when the key is nearly frontal (lx ≈ 0.15). Always span the whole face and scale
  the alpha instead (`tt_face.js`, 2026-12-06).
- **Hands need sleeves.** A bare forearm tube (`ttHand` arm) reads as a prosthetic on clothed characters; draw the
  sleeve over it (`armHand` in TETANUS `tt_shots_b.js`).
- **Forearm direction (TETANUS V2).** In `ttHand` fingers point up at rot 0 and the forearm runs along
  (−sin rot, cos rot). Arms "poking the wrong way" are almost always a sign error in rot; check one still per arm.
- **Draw order of held props.** Once a cup slips, draw it after the hand, or the hand hides the key action.
- **Captions vs impacts.** Keep a key impact below or above the caption band (y ≈ 1300–1390); V2's cup impact was
  first hidden by the caption.
- **Range deletions.** A bad line-range removal deleted three shots in `tt_shots_c.js`; they were restored from V1 and
  verified identical. Diff a shot file against its previous version before rendering.
- **Opening and loop.** No fade from black on frame 0 (the user rejected it); the loop seam is a dissolve of the last
  shot into the frame-0 shot.
- **No floating bodies (TETANUS V3).** A bust that ends inside the frame reads as a floating torso. Clothes must run
  past the frame edge or behind something (a table, a bed). A table needs a floor-length cloth or legs on a visible
  floor, and a bed needs legs. An arm must start at a shoulder (`armIK`, IK from `ttShoulder`), never as a free tube.
- **Figures behind furniture (TETANUS V4).** A full-body figure standing behind a bed must not show free legs: put its
  ground line below the bedding (hidden), clip the figure at the bedding line, and place its hands on the body's real
  top contour (probe the patient's outline every frame). Don't draw coat tails on a leaning figure whose hips are hidden;
  tails are tapered panels split by a vent, never one trapezoid (it reads as a box).
- **Children's smiles.** An adult laugh (open jaw, teeth, nasolabial folds, crow's feet) on a child reads as scary.
  Use a sweet closed-lip smile (`TT_EX.sweet`/`giggle`) and suppress adult face lines for `P.child`.
- **"Low resolution" reports.** The chat preview is a 512-wide 30 fps transcode; verify the real file with ffprobe and
  say so.

---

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

### tetanus_deadly_smile
- **TETANUS — THE DEADLY SMILE** (V1 delivered 2026-12-06, awaiting the user's verdict), branch
  `claude/festive-mendel-i3r3yb`, 65.294 s. Music: 136 BPM, approved and locked (`music/TETANUS_FINAL.wav`, sha256
  `de601d32…d9fc`). Line: "He couldn't stop smiling." (bm_george, voice 0.50–2.11 s, 5 dB duck).
- Final: `episodes/tetanus_deadly_smile/TETANUS_THE_DEADLY_SMILE_FINAL_1080P60.mp4` (3918 frames, −12.5 LUFS / −1.0 dBFS after AAC,
  60.4 MB; `film/QC_REPORT.md`).
- User feedback, in their words: see §5 TETANUS and `episodes/tetanus_deadly_smile/FEEDBACK_LOG.md`.
- New lessons (also in §4–§6): stutter notes → facial muscle groups; sig hits → spasms; family-story structure for a
  medical episode; separate modern prevention coda; colour-helper trap; face shade split; sleeves over forearms.
- **V2 — final quality polish** (2026-12-06, delivered, awaiting the user's verdict; V1 kept as backup). Folder
  `episodes/tetanus_deadly_smile/film_v2/` (V1 `film/` untouched). Same soundtrack (sha256 verified) and same mix as
  V1's `FILM_MIX_V2.wav`.
- Final V2: `episodes/tetanus_deadly_smile/TETANUS_THE_DEADLY_SMILE_V2_FINAL_1080P60.mp4` (3918 frames, 1080×1920 60/1, −12.5 LUFS / −1.0 dBFS after AAC, 61.2 MB;
  `film_v2/QC_REPORT.md`).
- V2 changes: no opening fade; hook face with per-stutter muscle groups and fear in the eyes; lagged-pose rig
  (`figF`); father–daughter face two-shots (boop, finger grab, shared laugh, memory reprise); cup told in 4 shots
  with the impact on 31.323; progressive opisthotonus (`ttArchBody2`) with doctor and family reactions; split and
  match-dissolved medical inserts; rebuilt modern clinic (nurse in scrubs, vial, counter, mother and child); loop
  dissolve into frame 0.
- **V3 — screenshot fixes** (2026-12-07, delivered, awaiting the user's verdict; V1 and V2 kept). The user sent 6 phone
  screenshots of V2 (see §5). Final V3: `episodes/tetanus_deadly_smile/TETANUS_THE_DEADLY_SMILE_V3_FINAL_1080P60.mp4`
  (1080×1920, 60/1, 3918 frames, −12.5 LUFS / −1.0 dBFS after AAC, 62.6 MB; `film_v3/QC_REPORT.md`).
- **V4 — doctor fix** (2026-12-07, delivered, awaiting the user's verdict; V1–V3 kept). One screenshot of V3 at 0:39
  (see §5). Final V4: `episodes/tetanus_deadly_smile/TETANUS_THE_DEADLY_SMILE_V4_FINAL_1080P60.mp4` (1080×1920, 60/1, 3918 frames, 65.30 s, −12.5 LUFS / −1.0 dBFS after AAC, 62.5 MB;
  `film_v4/QC_REPORT.md`).

<!-- TEMPLATE for new entries (copy above this comment, newest last):
### <slug>
- **<Title>** (<approval date>), branch `claude/<branch>`, <duration> s. Music: <BPM>, <key>, <hook instrument>,
  `<FINAL WAV>`; approved from the hook preview on <date>. Line: "<narration>" (key word at <t> s).
- Final: `<path/NAME_FINAL_1080P60.mp4>` (<frames> frames, <LUFS> LUFS / <peak> dBFS after AAC, <MB> MB).
- User feedback, in their words: "…" → what we changed (commit).
- New lessons (also added to §2–§6 and CLAUDE.md): …
-->
