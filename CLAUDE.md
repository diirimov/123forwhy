# CLAUDE.md — Production bible for the historical animated music shorts

This repository is the production archive of a short-form animation channel. It covers mysterious historical events,
strange diseases, medieval stories and legends. Each episode is a **60–68 s vertical 2D animated film (1080×1920,
60 fps)**. The episode is told **by an original dark dance track**: one short spoken hook at the start, then only
captions, with every cut, step, head turn and light change locked to the music.

Read this file before doing any work here. It records the established pipeline, the reusable components, the
house style and every lesson the user had to teach in earlier sessions. Then read **`PRODUCTION_MEMORY.md`**:
the user's feedback, creative preferences, rejected techniques, successful experiments and the episode ledger.

> **The `production` branch is the self-contained production system.** It carries this file, the memory, the
> skill, the engine (animation and music), the tools, the setup script, the episode template and an archive of
> every episode (all source, approved masters, narration, user-supplied recordings, model sheets and reference
> contact sheets). Nothing on it depends on checking out another branch. Start every session with:
> ```bash
> git fetch origin production && git checkout -b claude/<new-episode> origin/production   # or work on the session branch
> bash setup/setup_env.sh && source setup/env.sh && bash setup/verify_env.sh
> ```
> Layout: `README.md` (map of the system) · `PRODUCTION_MEMORY.md` · `.claude/skills/historical-music-short/` ·
> `engine/animation/{gen2,gen2_ref,gen1,extras}` · `engine/audio/{dp_engine,vcsl_engine,yellow_fever_ext,vampire_degrit,grit_check.py}` ·
> `tools/` (`new_episode.sh`, `new_soundtrack.sh`, `fetch_asset.sh`, `check_memory.sh`, `film/`, `maintenance/`) ·
> `templates/episode/` · `setup/` · `assets/fonts/` · `archive/` (`episodes/<slug>/`, `MANIFEST.json`,
> `ASSET_INDEX.tsv`, `reference_sheets/`) · `episodes/<slug>/` (new work, one branch per episode).

> **The user** usually writes in Russian and reviews on a phone, frame by frame. They notice empty backgrounds,
> strange hands, clipped bodies, missing subtitles, cloned crowds and harsh audio immediately. Reply in the
> user's language. All on-screen text, narration and docs are in **English**.

---

## 0. Ground rules (never break these)

1. **Never delete, overwrite or modify an existing project, render or soundtrack.** Every new version gets its own
   folder (`<project>_v2/`, `film_v3/`, `backup_v1/`). Old finals stay as backups. This rule has been kept in every
   session; keep it.
2. **The approved soundtrack is locked.** Never re-time, re-pitch, re-arrange or replace it once the user approves it.
   The only allowed changes are the narration duck under the opening line and an overall gain trim. Outside the
   narration window, the film audio should be sample-identical to the approved WAV.
3. **Work on the session's branch.** Each project lives on its own `claude/<name>` branch. `main` only holds an
   unrelated placeholder (`index.html`, `style.css`). To reuse code, copy it into a **new** folder on your branch
   (see §6). Don't edit it in place on its original branch.
4. **Deterministic rendering.** Every frame is a pure function of `t`. No state carries between frames, no
   `Math.random()` (use the seeded `rngFrom` and `hash`), and no wall-clock time.
5. **Don't start a new animation until the soundtrack is approved.** When a song is new, send a ~15 s hook preview
   for approval first (Forgotten Gods v4 shows why: three full songs were rejected before that).
6. **Commit source early and the MP4 once it is verified.** Keep every MP4 under 100 MB (GitHub hard limit). Never
   commit render segments, CRF-15 masters, `node_modules/`, model files (`*.onnx`, `voices-*.bin`) or `__pycache__/`.
7. **Update `PRODUCTION_MEMORY.md` after every approved episode** (its §0 lists the steps) and run
   `bash tools/check_memory.sh` before the final push. A lesson that changes the method is also written into this
   file in the same commit.
8. **Never merge episode branches into `main` or wholesale into `production`.** `production` only receives the
   system itself (engine, tools, docs, memory, archive refreshes).

---

## 1. Repository map (episode branches; their content is mirrored in `archive/`)

Every branch below is archived on `production` under `archive/episodes/<slug>/` with its original paths: all text
and source of every version, the approved soundtrack masters, narration WAVs, user-supplied recordings, fonts,
model sheets and other files under 2 MB. Final MP4s, stems and alternate mixes are listed in
`archive/ASSET_INDEX.tsv` (branch, commit, path, blob sha, size). `bash tools/fetch_asset.sh finals` restores the
delivered films bit-exactly, and `--list REGEX` shows the rest. `archive/MANIFEST.json` records provenance (source
commit per episode). `archive/reference_sheets/<slug>.jpg` shows 24 frames of each final film. Slugs:
`dancing_plague_1518 possessed_nuns_1632 vampire_epidemic_1732 dead_queens_dance_1863 kuru_laughing_death
yellow_fever_1793 english_sweat_1528 forgotten_religions pied_piper_1284 danse_macabre brazen_bull weirdest_jobs
scariest_diseases medieval_medicine dark_christmas_legends stockholm_syndrome_1973`. Episodes made from `production`
(the new layout) keep their files under `episodes/<slug>/`, so their archive path is
`archive/episodes/<slug>/episodes/<slug>/…`.

### The channel's historical episodes

| Branch (`claude/…`) | Project and folder | Latest film (use this one) | Notes |
|---|---|---|---|
| `epic-darwin-hshpai` | **Dancing Plague 1518**, `dancing_plague_1518/` | none in repo (EP01 render was only ever uploaded, not committed) | **The benchmark.** Only the music survives here: a reconstruction of the EP01 track (128.5 BPM), an extended 2:45 version, 8 stems, the beat JSON and `TRANSCRIPTION.md`. `source/engine.py` is the DP instrument engine. |
| `possessed-nuns-soundtrack-gvnd6w` | **The Possessed Nuns, 1632**: `soundtrack/`, `animation/` (V1), `animation_v2/` | `animation_v2/POSSESSED_NUNS_V2_FINAL_1080P60.mp4` | **Reference implementation** of the pipeline. Also holds the skill `.claude/skills/historical-music-short/` (see §2). |
| `ecstatic-planck-owitsf` | **The Vampire Epidemic, 1732**, `vampire_epidemic/` (`source/` music, `film/` animation) | `film/THE_VAMPIRE_EPIDEMIC_V1TRACK_1080P60.mp4` (the user preferred the original V1 track); V2 film kept | **Reference for audio cleanliness** (the "grit" diagnosis and de-grit fix) and for freezes and stings. |
| `dead-queens-dance-music-t7449q` | **The Dead Queen's Dance**, Madagascar 1863, `dead_queens/` | `THE_DEAD_QUEENS_DANCE_V2_FINAL_1080P60.mp4` (`film_v2/`) | Most complete engine stack (see §6). Its V2 music uses the DP engine unchanged. |
| `elegant-hopper-5ynx8d` | **Kuru: The Laughing Death**, `kuru/` | `KURU_THE_LAUGHING_DEATH_V3_FINAL_1080P60.mp4` (`film_v3/`) | Best face rig (`k2_face.js`: laughter, gasps, ageing, 3/4 views). The laugh recordings were supplied by the user. |
| `practical-hypatia-ejtk4v` | **Yellow Fever 1793**, `yellow_fever/` | `YELLOW_FEVER_FINAL_1080P60.mp4` | Newest project (2026-12-06). Cleanest current music README and cue sheet. |
| `determined-gates-470nj5` | **The English Sweat**, `english_sweat/` | `film/THE_ENGLISH_SWEAT_V3_FINAL_1080P60.mp4` | Close-up portrait engine (`portrait.js`), acted illness. Rendered with `@napi-rs/canvas` in Node. |
| `beautiful-galileo-n0s3b9` | **Forgotten Religions** (Cybele, Mithras, Mani): `forgotten_gods_v1…v4/` (music), `forgotten_religions_v2/` (film) | `forgotten_religions_v2/FORGOTTEN_RELIGIONS_V3_FINAL_1080P60.mp4` | Origin of `motion.js` (dance library). Has the subtitle timing report and the SFX stem. |
| `follow-piper-medieval-dance-wts8g1` | **The Pied Piper of Hamelin**: `follow_the_piper/`, `pied_piper_soundtrack/`, `pied_piper_v2_film/` | `pied_piper_v2_film/PIED_PIPER_V2_FINAL_1080P60.mp4` | DP staging study (`src/dp.js`), DP dance vocabulary (`src/chor.js`), 2.5D yaw rig. Skia via `@napi-rs/canvas`. |
| `danse-macabre-soundtrack-27blrj` | **Danse Macabre**: `danse-macabre/` (music), `danse-macabre-animation/`, `danse-macabre-v2/` | `danse-macabre-v2/DANSE_MACABRE_V2_FINAL_1080P60.mp4` | Python and skia-python pipeline. Narration key word "DEATH" lands on the drop. |
| `brazen-bull-soundtrack-iti4iq` | **The Brazen Bull**, `brazen_bull/` | `animation/BRAZEN_BULL_ANIMATION_V4_1080P60.mp4` | Legend told as legend. Synthesised screams were replaced by supplied recordings (see §9). |
| `weirdest-jobs-tiktok-music-ge7u9o` | **3 Weirdest Jobs in History**: `medieval_v2/`, `weirdest_jobs_v2/` | `weirdest_jobs_v2/WEIRDEST_JOBS_V2_FINAL_1080P60.mp4` | Four drawn head views with articulated jaws, 18 expressions, ornamental bands, caption pills. |
| `funny-euler-j4pqk3` | **3 Scariest Diseases of the Middle Ages** (90 s), `music/`, `video/` | `video/3_Scariest_Diseases_Middle_Ages_1080x1920_60fps.mp4` | Early canvas renderer. Natural Earth Europe map, medical book. |
| `tender-dirac-c5xgik` | **Medieval Medicine**: `music/` (V3 master), `video/` | no MP4 committed | Music V3 was matched to DP's low-end weight. Word-timed narration caption. |
| `christmas-dance-anthem-7le5k4` | **3 Dark Christmas Legends** (90 s) | `christmas_legends_animation/CHRISTMAS_LEGENDS_FINAL_90S.mp4` | Python and Skia. A seasonal one-off. |
| `practical-bohr-emimkx` | **Stockholm Syndrome — 1973** (60 s), `episodes/stockholm_syndrome_1973/` | `STOCKHOLM_SYNDROME_V2_FINAL_1080P60.mp4` (`film_v4/`); V3 final kept | First modern-history episode: 132 BPM criminal disco (telephone-bell hook). Section-per-file film (`ss_v3_e…j.js`), event-driven SFX stem, the jacket and telephone scenes; the polish pass shows segment reuse with identity checks. |

### Off-genre branches (not part of the channel's identity; do not use as style references)
`animation-soundtrack-pipeline-14turj` (Jackson 5 / Michael Jackson stories, silent masters; copyrighted recordings
are git-ignored), `zen-ramanujan-qsxe0r` (a-ha story edit), `fervent-cray-el9rhs` (*Lovestruck*, a romance short).
They contain useful engineering (renderer memory fixes, Skia pipelines), not house style.

### Reading an original branch without switching (only needed for indexed binaries; `archive/` has the rest)
```bash
git ls-tree -r --name-only origin/claude/<branch>                    # list files
git show origin/claude/<branch>:<path>                               # print a file
git show origin/claude/<branch>:<path/film.mp4> > /tmp/x.mp4         # extract a render to review
git log origin/claude/<branch> --not origin/main --format='%h %ad %s%n%b' --date=short   # history, feedback trail
```

---

## 2. The skill (read it; it is the condensed pipeline)

`claude/possessed-nuns-soundtrack-gvnd6w:.claude/skills/historical-music-short/` contains `SKILL.md`, six
references (`style_bible.md`, `music_sync.md`, `rig.md`, `story_and_captions.md`, `production.md`,
`qc_checklist.md`) and tested scripts (`beatmap.py`, `choreo.js`, `narration.py`, `render.js`,
`render_segments.sh`, `contact.js`, `montage.sh`, `qc.sh`). Later projects (Vampire, Kuru, Dead Queen, Yellow
Fever, Forgotten Religions) use **byte-identical copies** of `render.js`, `render_segments.sh` and `qc.sh`, so the
toolchain is stable. This CLAUDE.md adds what was learned **after** the skill was written: the audio lessons, the
engine generation 2 modules and the newer projects.

It is vendored on `production` at `.claude/skills/historical-music-short/` (byte-identical scripts; SKILL.md and
two references updated to point at the production layout and the current loudness standard), so Claude Code loads it
automatically in any session on this branch or a branch made from it.

---

## 3. Visual identity (verified on the delivered films)

**Benchmark lineage:** Dancing Plague EP01 (studied frame by frame in Pied Piper V2), then Possessed Nuns V2, then
Vampire Epidemic. Contact sheets of the delivered MP4s confirm the following.

- **Characters:** flat cel-shaded 2D figures with inked outlines in dark brown or near-black (`#120b10`–`#28170c`,
  never pure black), a soft linear form shade on the far side, and a **rim light** on the side facing the key light.
  Proportions are about 6.5–7.5 heads. Faces are individual (about 20 identity parameters per character), with large
  expressive almond eyes, irises, lids, brows and blush. Hands have five fingers at about 0.75 of the head length.
  Costumes are layered and period-correct, and cloth, hair, veils and hems have secondary motion. Never use a hard
  light/dark split down the middle of a face.
- **Staging (the DP rule, the most important one):** a waist-height camera, front characters filling about
  **45 % of frame height**, crowds staggered in **2–3 rows**, and a **solid wall of buildings** (stacked timber
  gables or gothic stone) behind them in 3 depth layers. Close every street with a building, and give every sky
  clouds, a moon or spires. Never show a tiny figure in an empty one-point street.
- **Light and grade (per act):** candle warm `#ffc27a` / rim `#ffd8a0`; moon cool `#a9bcff`; shadows
  `#0b1230`; fire key `#ff8a3a`, rim `#ffb060`, shadow `#1a0508`; day `#fff0dc`. Colour-code the acts: blue for
  night and visions, red/orange for fire, judgement and blood moons (Vampire's whole look), pale for false relief,
  sickly yellow for fever (`YEL(t)` grade in Yellow Fever). Every frame gets a soft-light grade, a vignette, rotating
  film-grain tiles (about 0.075–0.085) and optionally a paper texture.
- **Constant motion:** something meaningful happens every **2–3 s** (an action, reveal, reaction or new framing).
  Camera movement alone does not count. Use parallax layers (`layer(ctx, cam, depth, fn)`: depth < 1 far, > 1
  foreground), fog, dust motes, embers, ash, birds, candle flicker and beat-driven wind.
- **Camera vocabulary:** wide, medium, ECU, overhead (spirals, circles), low angle, over-the-shoulder, silhouette
  against fire or moon, inserts (hands, documents, seals), rack focus, foreground layers, match cuts, whip pans and
  crane moves. Don't repeat a set-up within about 10 s. Frontal close-ups were overused in Kuru V2; vary angles
  with 3/4, low, high and OTS.
- **Violence and disease:** restrained. Use silhouettes, fire, smoke, symbols and crowd reactions; never gore.
  Present legends and beliefs as such ("as Mani taught", "what the believers said"). Keep medical claims general.
- **Endings:** a payoff image on the final hit (a unison turn to camera, candles snuffed on the last bell, a lone
  object), then a final question or title, and **a last frame that loops into frame 0**.

---

## 4. Musical identity

Every episode has an **original** instrumental dance track, composed and rendered as code (Python and numpy) and
mastered to 48 kHz / 24-bit. The house sound is a **dark, catchy, period-flavoured dance track**:

| Element | House standard (from DP, Possessed Nuns, Vampire, Dead Queen V2, English Sweat, Yellow Fever, Pied Piper) |
|---|---|
| Tempo / metre | **128–140 BPM**, 4/4, light 16th swing (0.52–0.57). DP 128.5, Nuns 132, Dead Queen 133, Vampire 134, Sweat 135, Piper/Danse/Bull 136, Yellow Fever/Kuru 140 |
| Groove | **Four-on-the-floor kick with a long sub bloom**, offbeat riq/tambourine, clap on 2 and 4, bouncing or gliding bass sidechained to the kick, mono below 120 Hz |
| Hook | **Starts at sample 0**, 2 bars, singable, usually a **3+3+2** accent figure, on pipe/recorder **doubled in unison by fiddle** (the DP colour), answered by the band or an effect (call and response) |
| Harmony | Minor with a **"wrong" modal note** as the fingerprint: Phrygian ♭2 (E♭ in D), harmonic minor, a tritone, a false relation, a Picardy or deceptive major turn for "false relief" |
| Form | Hook → groove → build → **drop** → breakdown or variation → **stop-time freezes** (0.4–0.9 s) each paid off on the next downbeat → climax (loudest, around −12.6 to −13 LUFS short-term) → final hook → final hit → **seamless loop** to bar 1 |
| Sync density | A sync accent at most about 2.8 s apart, a new cue every 1.7–3.5 s. Export them all in the beat map |
| Instruments | VCSL (CC0) recorders, harpsichord, percussion and bells; the DP engine (pipe, fiddle, hurdy-gurdy, lute, drone, deep/growl bass, club kick, riq, frame drum, woodblock); additive church bells and organ (Nuns); de-gritted fiddle (Yellow Fever) |
| Never | **Voices of any kind** (chants, choirs, screams, laughter, breaths), robotic or formant-synthesised vocals, metallic grinding or scraping, harsh distortion, horror drones, jump-scare stingers. Exception: sounds the user supplies (Kuru laughs, Brazen Bull recordings) |
| Master | Current standard **−14.0 LUFS integrated, ≤ −1.2 dBTP**, LRA 1.5–3.5 LU, intro about 2 LU quieter to leave room for the voice. Earlier tracks were −10 to −11 LUFS. Chain: EQ → glue comp → 4× oversampled look-ahead true-peak limiter (≤ 3 dB GR) → TPDF dither. Run it circularly so the loop seam is click-free |
| Deliverables | `<NAME>_FINAL.wav`, stems (they sum to the pre-limiter mix), `<NAME>_BEATMAP.json` / `SYNC.json` (bpm, beats with energy, downbeats, sections, cues, ranked accents, freezes, per-layer event times, every melody note), a CSV, Audacity markers, a README cue sheet and the `source/` generator |
| QA (`source/qa.py`) | Octave-band balance within about 1–3 dB of the DP master from 40 Hz to 5 kHz; mono fold-down about −0.4 LU; phone-speaker proxy; lead pitch vs score (median within ±5 cents); chord check vs chroma; **grit check** (§9); transient/click scan (`clicks.py`) |

**Music engine lineage** (reuse; don't reinvent). Vendored in `engine/audio/`; `tools/new_soundtrack.sh SLUG ENGINE`
copies one into `episodes/<slug>/music/source/` (each soundtrack freezes its own copy):
- `engine/audio/dp_engine/` (from `dancing_plague_1518/source/`): the DP engine `engine.py`, also used unchanged by
  `dead_queens/source_v2/engine.py`. Mix and master in `render.py`; `song.py` is the DP composition; `analysis/` is
  the EP01 reconstruction pipeline; `TRANSCRIPTION.md`.
- `engine/audio/vcsl_engine/` (from `english_sweat/source/`): the shared VCSL-based engine
  (`instruments`, `sweat_inst`, `dsp`, `samples`, `qa`), reused by Yellow Fever, Vampire and Pied Piper.
- `engine/audio/yellow_fever_ext/`: the same engine plus `yf_inst.py` (de-gritted violin, marimba, harp, ocarina,
  slide bass, soft mosquito motif), `clicks.py`, `chordcheck.py`, `spec.py` and the newest `qa.py`.
- `engine/audio/vampire_degrit/`: `render.py` with `degrit()` and the `VAMP_*` switches, `vamp_inst.py`,
  `clean_*_env.sh` (the exact switch sets of the approved clean masters) and `diagnostics/` (grit tables).
- `engine/audio/grit_check.py`: the grit measurement with a calibration table of every approved master (§9).
- **Never call** `voice() choir() hum() chant() breath() laugh()` in `instruments.py`: they are the rejected
  synthesised voices.
- VCSL samples: `setup/setup_env.sh` shallow-clones the whole library (the
  engines' glob patterns reach most of it) and writes `VCSL_DIR` into `setup/env.sh`. VCSL recorder, harpsichord,
  marimba, harp, ocarina and balafon files are labelled an **octave off** their sounding pitch: measure and retune
  every zone at load.

**How a soundtrack gets approved:** propose 1–4 concepts (or a "groove lab"), render a **15 s hook preview**, get
approval, then extend to full length **using only the preview's material**. Rejections on record: Forgotten Gods v1
(mbira, no four-on-the-floor), v2 and v3; Dead Queen V1 (valiha, 142 BPM); Pied Piper V1 (synth voices); Brazen
Bull V1 (synth screams and chants); Vampire V2's grinding (the user went back to V1's groove, cleaned).

---

## 5. Story, hook, narration and captions

**Structure:** map one story beat to each measured section. The hook is the most intriguing image, **in motion
from frame 0** (no establishing shot first). The first groove introduces the protagonist and the inciting event.
The build spreads the phenomenon. The drop brings the institution or the peak. Breaks are held breaths. The climax
is the consequence, with restraint. A major-key "false relief" is followed by a minor-key twist. The outro has the
strongest unison choreography, then the payoff and the loop. Give the story a human face: a named or fictional lead
(Jeanne des Anges, Thomas and Anne, Rasoa, Marcus) whom we follow.

**Opening narration (the only spoken line):** Kokoro TTS voice **`bm_george`**, the channel's narrator (DP, Nuns,
Vampire, Sweat, Kuru, Dead Queen, Yellow Fever, Forgotten Religions, Medicine). Speed 1.25–1.35, about 3–4 s,
starting at 0.04–0.15 s. Place the key word on a musical hit ("vampires" on 1.791 s, "death" on the 3.11 s rattle,
"queen" on the fiddle answer). Proven formula: **"In <YEAR>, <shocking one-line claim>."**
- "In 1632, an entire convent of nuns claimed to be possessed by demons."
- "In 1732, Europe believed vampires were real."
- "1793. A tiny mosquito terrorized an entire city."
- "In 1528, sweating could mean you were hours away from death."
- "In 1863, Madagascar danced for its dead queen."

Duck the music **3–10 dB only under the line** (ease the duck in over about 0.12 s so the first hit still lands;
release over about 0.45 s), then return to unity. Outside that window the audio is the approved WAV. TTS:
`thewh1teagle/kokoro-onnx` release `model-files-v1.0` from GitHub (Hugging Face is blocked); resume large
downloads with `curl -C -` and check byte sizes. Write years in words for TTS ("seventeen thirty-two");
`narration.py` does this.

**The narration must have subtitles.** A missing opening subtitle was a user complaint. Either the word-by-word
statement (Vampire's `drawStatement`) or a 2-line caption split at the voice's measured pauses.

**Captions (clear, readable English):**
- **Font:** Inter 800 at 70–74 px (never blackletter for captions); titles in Cinzel 700, gold gradient.
- **Look:** white fill; key words in an accent colour (gold `#f2c063` by default, blood red `#ff5a46` for
  horror); 12 px black round-join stroke; drop shadow (blur 16, offset 4); a dark gradient band behind the block.
- **Position:** centred at **y ≈ 1300–1390** of 1920, max line width about 860 px (auto-shrink above W−230), clear
  of the TikTok/Shorts UI. Compose faces above that line.
- **Content:** one idea per caption, **4–9 plain words, at most 2 lines**, no sentence split across captions,
  12–16 captions per film.
- **Timing:** on screen 2.5–3.6 s (at least 2.1 s), **10–15 chars/s**. Enter 0.1–0.25 s after a cut, with short
  fades (90 ms in, 100 ms out) and a small pop (scale 1.035–1.08 → 1). Never let two texts overlap. Never change a
  caption on a cut frame. Generate a subtitle timing report (`forgotten_religions_v2/tools/subtitle_report.js`).
- **Title card:** place and year on the first impact (for example "LOUDUN, FRANCE / 1632", Inter 800 64 px over
  Cinzel 150 px gold). End with a large final question or statement held for at least 2.5 s ("Demons… / or mass
  hysteria?", "What if it came back?").

---

## 6. Reusable components (the animation engine)

The engine is **HTML5 Canvas 2D in headless Chromium (Playwright)**. Page contract: `film.html` / `index.html` has
`<canvas id="c" width=1080 height=1920>`, loads `src/*.js` in order, and exposes `window.ready` (a promise: fonts
via `FontFace`, textures, post) and `window.renderFrame(t)`.

### Engine generation 2 (current; shared byte-identical by Vampire, Kuru V1–V3 and Dead Queen V1–V2)

All modules live in `engine/animation/gen2/` (taken from the delivered Dead Queen V2 film, plus `k2_body.js` from
Kuru V3); Vampire's driver, captions, cast, shot helpers and older rig are in `engine/animation/gen2_ref/vampire_*.js`.
The "origin" column says where each module was born (the archive path is `archive/episodes/<slug>/…`).

| Module | Origin | What it gives you |
|---|---|---|
| `core.js` | Vampire `film/src/core.js` (identical in Kuru, Dead Queen) | math and easing (`clamp lerp span smooth easeOut backOut elastic`), seeded `hash`/`rngFrom`/`noise1`/`fbm`, `pooled` canvases, `glow` sprites, `fogLayer`, `applyCam`/`shake`, `initPost`/`post` (grade, vignette, grain), `smear` (whips), `ik` |
| `stage.js` | Vampire `film/src/stage.js` | `shot(a,b,fn,o)` / `SHOTS`, `fig()` (draw with secondary motion), `camAt(t, keys)` keyed camera, `layer()` parallax, `flash`, `vignette`, `grade`, **captions** `cap()`/`drawCaption` (`CAP_Y = 1390`), **titles** `title()`/`drawTitle` |
| `motion.js` | Forgotten Religions V2 `src/motion.js` (same in all later films) | music-event access (`EVT`, `lastEv`, `decayFrom`, `accent`, swung `ST(bar, step)`), hand poses (`H_OPEN H_FIST H_POINT H_GRIP H_CUP H_REL`), `persona(seed)` (energy, timing offset, move set, blink rhythm), `groove`, move library `MOVES` (clap, V-arms, pump, whirl, spin, hop, shimmy, drummer, cymbal, aulos, spectator), `dancer`, `respond`, planted-feet `walk`/`walker`, `idle`, `life` (blinks, saccades, breathing) |
| `fx.js` | Vampire `film/src/fx.js` | `flame`, `brazier`, `godRays`, `lightMotes`, `cloth`, `cracks`, `debris`, `dustBeat`, `stars`, `whipAmount` |
| `rig.js` | Dead Queen V2 (117 KB; descendant of Vampire's 98 KB rig in `gen2_ref/vampire_rig.js`, itself evolved from Nuns V2) | full-body FK/IK figure, faces, hands, costumes, rim and cel shading; `P({...})` pose defaults, `withSecondary(poseFn, t)` stateless spring follow-through (veil, hem, hair, beads) |
| `k2_face.js` (+ `k2_base.js`, `k2_lib.js` it depends on), `k2_village.js`, `k2_text.js`, `k2_body.js` | Kuru V3 `film_v3/src/` (identical copies in Dead Queen V2) | best faces: cheeks, squeezing lids, gasps, asymmetric mouth, 3/4 views, **ageing** (`agedPersona(u)`); `k2_body.js` couples laughter into the body |
| `mg_body.js`, `mg_dance.js` (+ `mg_lib.js`: light rigs `LT`, `person`, `pers`, `D`, which they need) | Dead Queen V2 `film_v2/src/` | best dancing bodies (they replace `k2_body.js` there): pelvis shift and tilt, contrapposto ribcage, IK knees, heel-to-toe feet, a stepping engine with planted feet landing on contact times, styles (sway, tremble, stamp, wings, whirl, possessed, clap, march, exhausted, unison) |
| `main.js` | Vampire `film/src/main.js` → `gen2_ref/vampire_main.js` (Dead Queen's simpler driver is `mg_main.js` in the template) | frame driver: shot lookup, **musical freezes** (hold the last frame, punch in, desaturate, heartbeat pulse, red grade, reveal painted into the frozen frame) or live "stings" (`BM.hold = false`), post, flashes on cuts, titles, captions |
| `captions.js` | Vampire `film/src/captions.js` → `gen2_ref/vampire_captions.js` | the whole text timeline in one file; `drawStatement` (word-by-word slam titles synced to the voice and hook notes) |

### Engine generation 1 (Possessed Nuns V2) — the clearest teaching reference
`engine/animation/gen1/` (= `archive/episodes/possessed_nuns_1632/animation_v2/src/`; the model-sheet pages are in
that archive folder): `core.js`, `choreo.js` (`hitEnv`, `hitPulse`,
`layerPulse`, `contour`, `walkOnKicks`, `fingersOnHats`, `swayToMelody`, `headSnaps`, `wave`, `freeze`, expression
presets `EX`/`ex()`: calm, prayer, fear, terror, trance, confused, disbelief, anger, stern, grief), `rig.js`
(`CAST` identities, `townsperson(seed)` crowd generator, `P()`, `drawChar`), `sets.js` (nine sets: dormitory,
corridor, chapel, exorcism hall, street, court, prison, square), `props.js` (candles, gothic windows, light shafts,
dust, fire, embers, smoke, ash, stake, pact, rosary), `shots.js` (45 shots, `caption2`, `titles2`), and
`test_cast.html` / `test_faces.html` (model sheets).

### Other components worth lifting (in `archive/episodes/<slug>/…`; the most reused are copied to `engine/animation/extras/`)
- Pied Piper V2 `src/dp.js` (DP staging helper; `extras/piper_dp.js`) and `src/chor.js` (`extras/piper_chor.js`) (DP dance vocabulary: knees-out squat, jig,
  knee-lift stomp, spin, clap, sway, lockstep procession); a 2.5D yaw rig.
- English Sweat `src/portrait.js` and `src/head.js` (detailed close-up faces and hands, sweat, tears, a skull
  transform; drawn front, 3/4, profile and back views).
- Weirdest Jobs V2 `src/rig2.js`, `src/cast2.js` (view switching instead of stretching, articulated jaws, 18
  expressions), `src/style2.js` (ornamental bands, caption pills).
- Yellow Fever `src/bugs.js` (macro insects, swarms), `world.js` / `world2.js` (18th-century city, ships, carts).
- Vampire `src/geo_europe.js` (`extras/geo_europe.js`) and Scariest Diseases' map (`video/assets/data/europe.json`) (Natural Earth, public domain; no modern borders).
- SFX: `tools/film/reference/sfx_possessed_nuns.py`, `tools/film/reference/sfx_forgotten_religions.py` (synthesised,
  beat-placed, high-passed at 90 Hz, about 12–21 LU under the music).

### Starting a new episode
```bash
git fetch origin production && git checkout -b claude/<slug>-<id> origin/production
bash tools/new_episode.sh <slug> "<Title>" <year>       # episodes/<slug>/: README, STORYBOARD, FEEDBACK_LOG, music/, film/
bash tools/new_soundtrack.sh <slug> dp                  # or vcsl | yellow_fever | vampire -> music/source/
```
`episodes/<slug>/film/` is a complete, working copy of the Dead Queen V2 stack: the engine modules (byte-identical
to `engine/animation/gen2/`), the skill's toolchain, `tools/mix_film.py` (generic, parameterised),
`tools/subtitle_report.js`, `make_beatmap.py`/`score_events.py` (Dead Queen versions: adapt their paths and
constants), still/lab renderers, fonts and lab pages, **plus Dead Queen's cast, sets, shots, driver and beat map as
a worked example** that renders frame-identically to the delivered film (`setup/verify_env.sh` proves it). Replace
the example files with the episode's own cast, sets, `shots_*.js`, captions, `main.js` and `beat_map.js`; see
`film/src/README.md`.

**Script load order** (Dead Queen V2 `film.html`, which works): `core` → `beat_map` → `motion` → `stage` → `rig` →
`props` → `fx` → `k2_base` → `k2_lib` → `k2_face` → (sets, text) → cast → `mg_body` → `mg_dance` → shots → `main`.
Watch for `const` name clashes between scripts: a clash silently empties the shot list.

---

## 7. The production pipeline, step by step

1. **Research the story.** Real names, dates and places; legends labelled as legends. Write the history notes for
   the README first.
2. **Soundtrack** (§4): concepts → 15 s hook preview → approval → full track + stems + beat map + cue sheet.
   Lock it.
3. **Beat map, the film's clock.** Two proven routes:
   - The score is code (normal case): re-run the composition to log every placed note (`tools/score_events.py`), and
     `tools/make_beatmap.py` writes `src/beat_map.js` (`const BM = {bpm, beat, bar, s16, swing, duration, bars[],
     sections[], freezes[], events{layer:[t|{t,p,d,v}]}, accents[], env{mix, stem…}}` with 60 fps loudness envelopes
     of the mix and every stem). Verify the events against audio onsets (match within 30 ms; report the rates in
     `BEATMAP.md`).
   - Audio only: the skill's `beatmap.py WAV [--events score_events.json] --out DIR` (band transients, detector
     latency calibrated out, odd-meter bars, breaks, energy rises, novelty). Fix the grid phase from the **kicks**
     (trackers lock onto offbeat riqs), and lead picture impacts by about 10–15 ms.
4. **Storyboard and shot timeline** (`STORYBOARD.md`, `SHOT_TIMELINE.json`): about 35–48 shots, each with
   frame range, bar, music cue, picture and caption. Cut on bars in calm passages, beats in hooks and fills, and
   16ths only in rolls.
5. **Cast and sets first.** Build `lab/` pages (cast line-up, expression matrix, sets, dance styles) and review the
   model sheets **before** writing shots. Each lead needs a silhouette marker, eye colour and posture trait. Crowds
   come from a seeded generator; check both genders appear and that clothes, builds and ages vary. Use 5–9
   distinct locations.
6. **Choreography: who listens to what.** Kicks drive footfalls, stamps, doors and camera punches. Claps drive
   head snaps, gestures and recoils. Hats and shakers drive finger taps and trembling. The melody contour drives arms
   and sway, and musicians finger the real notes. Bells drive reactions and eyes flaring. Fills drive accelerating
   cut runs. Drops carry the biggest event and the crowd moving as one. Stops are **total stillness** (or a frozen
   frame with a reveal). Major turns bring false relief. The final note is the payoff. Use anticipation, hit and
   follow-through (`hitEnv`), walks locked to stride (feet never slide), and canons and waves across groups
   (`wave`, per-dancer `delay`). Avoid pulsing everything on every kick, and save shake for impacts.
7. **Review loop.** Render stills at every shot, every caption, the first 5 s, every section change and the final
   6 s; build contact sheets; go through the QC list in §10; fix; repeat. Do this before any full render.
8. **Narration mix** (§5): `narration.py` (or the project's `tools/mix_film.py`) → `FILM_MIX.wav`, true peak
   ≤ −1 dBTP. Optional SFX stem: synthesised, subtle, never voices.
9. **Render** (§8), then **QC the delivered file** (`qc.sh`), then commit and push, then send with
   `SendUserFile` (display: render).
10. **README per version:** deliverables and specs, what changed and why, the sync table (time → music → picture),
    the story table, history notes and the rebuild commands.

---

## 8. Rendering instructions

```bash
# one-time setup in a fresh container (Playwright + Chromium + ffmpeg are preinstalled in Claude cloud containers)
bash setup/setup_env.sh && source setup/env.sh      # pip stack, Kokoro model (~/.cache/kokoro), VCSL, @napi-rs/canvas
bash setup/verify_env.sh                            # end-to-end smoke test (QUICK=1 for the fast subset)

cd episodes/<slug>/film
python3 tools/make_beatmap.py                                   # music -> src/beat_map.js (adapt the DQ version)
python3 tools/mix_film.py --music ../music/<NAME>_FINAL.wav --voice assets/narration.wav \
  --start 0.12 --duck 4 --out FILM_MIX.wav                      # approved WAV + opening line; asserts bit-identity
node tools/subtitle_report.js film.html                         # caption timing vs §5
node tools/contact.js film.html /tmp/st 0.5 2.0 3.6 …            # review stills (zero-padded names)
bash tools/montage.sh /tmp/st /tmp/sheet.png 6                   # numbered contact sheet

N=$(python3 -c "import math;print(round(DURATION*60))")          # e.g. 65.328 s -> 3920 frames
bash tools/render_segments.sh film.html $N /tmp/render 8         # 4 parallel workers, CRF-15 segments (~10–15 min)
bash tools/render_segments.sh film.html $N /tmp/render 8 "2 5"   # re-render only changed segments: seg = floor(t*60/ceil(N/8))

ffmpeg -f concat -safe 0 -i /tmp/render/list.txt -i FILM_MIX.wav -map 0:v -map 1:a \
  -c:v libx264 -preset slower -crf 19 -maxrate 10M -bufsize 20M -pix_fmt yuv420p -profile:v high -level 4.2 -r 60 \
  -c:a aac -b:a 320k -ar 48000 -movflags +faststart ../<NAME>_FINAL_1080P60.mp4
bash tools/qc.sh ../<NAME>_FINAL_1080P60.mp4
```
- Run long renders in the background and watch them with Monitor. Don't sleep-poll.
- Don't use `-shortest` when the mix is longer than the picture by a frame: it drops the last frame (a Kuru lesson).
  Make the frame count `round(duration × 60)` and check `nb_frames`.
- If the true peak after AAC is above −1 dBFS, re-mux with `-c:v copy -af volume=-1.6dB` (Forgotten Religions muxed
  at `-2dB`).
- A 60–68 s film at CRF 19 / maxrate 10M is 55–90 MB. If it's above about 95 MB, lower the maxrate; never deliver over 100 MB.
- Performance traps: blur expensive backgrounds once into an offscreen canvas (the Kuru S25 hang); don't let
  per-frame canvases grow (Lovestruck recording leak); with `@napi-rs/canvas`, `destination-out`/`-in` leaks
  about 8.6 MB per call, so use multiply masks; NaN in gradients means a pose was built without `P({...})` defaults
  or a history sample went negative.
- Deliver as `<NAME>_FINAL_1080P60.mp4` (or `_V2_FINAL_1080P60.mp4`), H.264 High, yuv420p, 60/1 CFR, AAC 320k 48 kHz.
- **Polish passes** (Stockholm V4): copy the film folder, change only the shot files, re-render the segments that
  hold a changed shot (or a flashback of one), and reuse the previous render's other segments only after stills from
  both code versions are pixel-identical in those ranges. framemd5-compare re-rendered segments that should not have
  changed (a shared helper ripples into other shots), and check that the decoded audio MD5 equals the previous master's.

---

## 9. Audio quality: the lessons that cost the most

- **No robotic screams and no synthesised voices.** Formant or glottal "chants", "HA/HEY" shouts, choirs, breaths
  and laughter synthesised from code sound robotic. They were removed from Pied Piper V2 and replaced with supplied
  recordings in Brazen Bull V2/V3. Only use real recordings the user supplies, and treat them musically (sliced on
  the grid, tuned with formant preservation).
- **No grinding.** Vampire Epidemic's "grinding" did not come from the sound effects. It came from the **bowed-violin
  physical model's rosin scrape** (about 46 % of all grit) and the **inharmonic overtones** of the dulcimer, lute,
  psaltery and organ lead. The fix was `degrit()`: STFT median separation (sustained partials vs clean transients),
  with the residual above about 1.6 kHz attenuated by 8–18 dB per layer (`VAMP_DEGRIT=vln:18x2,…`). Also replace
  the anvil/gravel shovel with a clean earth thump, reduce the bass `tanh` growl to ×0.3, and mute synthetic bats,
  creaks, cymbal risers and wind. Measure **grit** = non-tonal 1.5–10 kHz residual relative to the musical body, per
  layer and per 1 s window. Target a median of about −21 dB or lower (V2 was −15.7). Run this check on every new track:
  `python3 engine/audio/grit_check.py MIX.wav` (and `--stems DIR` to find the culprit layer). On mastered mixes it
  reads about 1.5 dB lower than the Vampire README's stem-sum figures; its docstring lists every approved master. It
  is a warning, not a verdict: bell- and organ-heavy approved tracks (Nuns −18.0) also read high.
- Synthetic "buzz" motifs (an insect, for example) must be soft, low-passed reed tones with tempo-locked flutter,
  almost no energy above 4 kHz and 3–5 dB under the lead (Yellow Fever's mosquito).
- Band-limit hats and shakers (nothing harsh above about 11 kHz). Check that clap samples attack tightly: slow group
  claps made Kuru's backbeat late.
- Check the loudness **after AAC**. Delivered films measured −11.8 LUFS / −0.8 dBFS (Nuns V2), −12.6 / −1.5
  (Vampire V1-track) and −13.6 / −2.4 (Vampire V2). Target about −12 to −14 LUFS integrated and a peak ≤ −1 dBFS.

---

## 10. QC checklist (every item was a real user complaint)

**Opening (0–5 s):** frame 0 is inside the story, moving and strong; the narration is subtitled; the title card
doesn't collide with captions; something changes on almost every beat.

**Frames and backgrounds:** no empty sky, black gap, bare floor or abstract diagonal; streets lined to the vanishing
point and closed by a building; architecture reads as real (a spire is not a black obelisk); dancers stand on a floor
that reaches the set, not on a painted backdrop (Forgotten Religions' square); curtains and niches never reveal
black voids; each location is distinct.

**Characters:** natural hands (no splayed fans near the face, no claws, no blobs; for fear and grief use hands over
the mouth with the fingers together, a clutched collar, praying hands or a hand on the heart); nothing shows where it
shouldn't (legs under windowsills, bodies through walls; clip to openings); legs in every full-body shot; props
actually held; bodies present where the story needs them (the figure on the stake in every fire shot); a rope and
bell are one rig; no cloned crowds and no rows of identical folded hands; both genders; leads recognisable in every
shot; expressions match the beat; plausible lying, kneeling and sitting poses and furniture (beds have frames,
chairs match the seated pose); full heads in back views; hoods drawn as full hoods in profile; clergy silhouettes
that don't read as horned.

**Arms and hands** (Stockholm V4): both arms always drawn from their sockets (a hand helper with nothing to hold must
not skip the arm: that was the "disappearing arm"); a folded forearm drawn again over the upper arm; a grip with the
handle or knob inside the fist, not under it; a figure's layer box wide enough for everything it holds (no hand cut by
a straight edge); no one-frame pop when a hand changes layers. Before the final render, review a still every 0.3 s of
the whole film with zoomed crops of every hand.

**Captions:** large, outlined, banded, at most 2 lines, in the safe zone, never over a key face, never overlapping
another text, held long enough (§5).

**Sync:** walks plant on kicks; heads snap on claps; freezes on stops; the biggest event on each drop; the climax has
the most characters moving together; the ending pays off, holds the final question for at least 2.5 s and loops.

**Final file:** 1080×1920, `r_frame_rate=60/1`, `nb_frames ≈ duration × 60`, duration matches the soundtrack;
loudness and peak after AAC (§9); `blackdetect` clean except intentional black; a contact sheet of the **encoded**
MP4 matches the previews (it catches stale segments); under 100 MB; committed, pushed and sent.

---

## 11. Delivering to the user

Reply in the user's language (usually Russian). Lead with what was made and the verified specs (from ffprobe and
ebur128). Then list the sync highlights as time → music event → picture. Be honest about weak spots and what you
could not check (you cannot watch motion or hear audio, so say so). Send the MP4 with `SendUserFile` and name the
branch it was pushed to. When the user sends screenshots with complaints, find each shot by its timestamp, fix
exactly those, re-render only the affected segments, and keep the previous final as a backup.

---

## 12. Production memory and maintaining the system

- `PRODUCTION_MEMORY.md` is the channel's memory: the user's feedback (verbatim from now on), preferences,
  rejections, successful experiments, technical lessons and the **episode ledger**. Its §0 is the mandatory
  update procedure after every approved episode. `tools/check_memory.sh` enforces it (it fails when an archived or
  approved episode has no `### <slug>` entry naming its final file), and `setup/verify_env.sh` runs it.
- During production, log feedback as it arrives in `episodes/<slug>/FEEDBACK_LOG.md`.
- **Updating `production`** (only system changes: engine, tools, docs, memory, archive):
  ```bash
  git fetch origin production && git checkout -b claude/production-update-<id> origin/production
  git checkout <episode-branch> -- PRODUCTION_MEMORY.md CLAUDE.md .claude/skills   # only what changed
  # optionally archive the new episode: add it to EPISODES/APPROVED in tools/maintenance/build_archive.py (a branch
  # made from production needs the 4th field 'episodes/<slug>/', or the whole system is archived again), then
  python3 tools/maintenance/build_archive.py --only <slug>    # or no flag: rebuild every episode (fetch all branches)
  bash tools/maintenance/reference_sheets.sh                 # restores every final; for one film run its ffmpeg line
  # and add the final to FINALS in tools/fetch_asset.sh
  bash setup/verify_env.sh && git add -A && git add -f archive && git commit -m "…" && git push origin HEAD:production
  ```
  If the push to `production` is refused (protected branch or no permission), push the update branch and ask the
  user to fast-forward `production`. Never force-push `production`.
- Engine changes are deliberate. If an episode improves an engine module (a better face, a fixed leak), copy the
  module back into `engine/animation/gen2/` (or `engine/audio/...`) and `templates/episode/film/src/`, note it in
  `engine/README.md`, re-run `setup/verify_env.sh` (the template-equals-Dead-Queen check will then report the
  intended difference: update that check's reference in the same commit), and record the lesson in the memory.

