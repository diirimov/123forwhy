# Production pipeline (cloud container)

## Toolchain
- **Drawing.** HTML5 Canvas 2D in headless Chromium through Playwright: `require('playwright')` works and
  Chromium is pre-installed. The alternative is `@napi-rs/canvas` (Skia) in Node, which Pied Piper used. Its
  `drawImage` under `destination-out`/`destination-in` leaks about 8.6 MB per call, so use multiply masks instead.
- **Page contract.** `index.html` loads `src/*.js` and exposes `window.ready` (a promise: fonts and textures) and
  `window.renderFrame(t)`, which draws the frame at time `t` into `<canvas id="c" width=1080 height=1920>`.
- **Python.** numpy, scipy, soundfile, librosa, pyloudnorm, pedalboard, matplotlib (`pip install …`).
- **Fonts.** Download from `raw.githubusercontent.com/google/fonts/main/ofl/<family>/…`. The Google Fonts CSS API
  is blocked. Inter, Cinzel, Cormorant Garamond, IM Fell English, Alfa Slab One and Luckiest Guy have all worked.
  Load them with `FontFace` before rendering.
- **TTS.** Hugging Face is blocked from the container. Kokoro ONNX works from GitHub releases
  (`thewh1teagle/kokoro-onnx` `model-files-v1.0`: `kokoro-v1.0.onnx` about 325 MB, and `voices-v1.0.bin`). Large
  downloads can be cut off by the proxy, so resume with `curl -C -` and check the byte size.

## Workflow details
1. Put the project in its own folder (`<name>_v2/`) with `src/`, `tools/`, `assets/` and `README.md`.
2. Run `beatmap.py`, then `test_cast.html` (model sheets), then the shots.
3. **Contact sheets.** Run `scripts/contact.js index.html OUTDIR t1 t2 …` and then `scripts/montage.sh OUTDIR
   sheet.png 6`. Filenames are zero-padded so they sort by time. Review about 10–18 frames per pass, covering
   every shot, and especially the first 5 s, every caption, every chapter change and the final 6 s.
4. **Debug runtime errors.** NaN in canvas gradients usually means a pose object was built without its defaults
   (wrap it in `P({...})`), or that a history sample (`withSecondary` evaluates t − 1.4 s) went negative and
   indexed an array out of range. Use `((x % 1) + 1) % 1`. A clash of `const` names between scripts silently
   empties the shot list.
5. **Full render.** Run `scripts/render_segments.sh index.html N_FRAMES OUTDIR 8` (4 workers) at about
   0.25–0.5 s per frame per worker, roughly 10–15 minutes for 66 s. Run it in the background and watch with Monitor.
6. **Partial re-render after fixes.** Work out which segments contain the changed times (segment = floor(t × 60 /
   frames_per_segment)) and re-render only those (`ONLY="0 3 5"`). Then re-concatenate.
7. **Encode.** Concatenate the segments, then use x264 `-preset slower -crf 19 -maxrate 10M -bufsize 20M -pix_fmt
   yuv420p -profile:v high -r 60` with audio `-c:a aac -b:a 320k -ar 48000 -movflags +faststart`. The early films
   came to about 55–65 MB for 66 s. The detailed December films are bigger: 75–78 MB for 60–62 s (COVID, ADHD) and
   86.6 MB for 66 s (Christmas Truce). CRF 17 / maxrate 12M gave 96.4 MB for 62 s, too close to GitHub's 100 MB hard
   limit (a warning appears above 50 MB). Keep CRF 19 / 10M and check the headroom. The CRF 15 master is about
   350 MB, so keep it out of git.
8. **Audio after AAC.** AAC can push true peak above 0 dBFS. Measure with ebur128 on the final MP4. If the peak is
   above −1 dBFS, re-mux with `-c:v copy -af volume=-1.6dB`.

## Audio mix
- The soundtrack is locked. Changes are allowed only for the narration duck (inside the mix) and gain.
- **SFX** are optional and must stay subtle: synthesised, high-passed at about 90 Hz so the kick and bass groove
  stays clean, and at least 12 LU under the music in every 0.4 s window (details below, under "SFX as events"). Place each one on a beat-map event: footsteps on kicks, the door
  slam on the downbeat, beads on the beat, fire crackle across the climax. Never use voices, screams or crowd
  murmur.
- Use a lookahead true-peak limiter to −1.2 dBTP; masters are now −14.0 LUFS integrated (earlier tracks −10 to −12),
  and the delivered film measures about −12 to −14 LUFS after AAC.

## Git
- Develop on the session branch, and commit source and final MP4s only (no segments, masters or scratch).
- A stop hook asks for commit and push after each turn, so commit the source early and the video when verified.

## What the December 2026 episodes added

### Briefs, versions and feedback
- **Save every brief verbatim** as `BRIEF_<STEP>.md` (`BRIEF_FILM.md`, `BRIEF_V2_REVIEW.md`, `BRIEF_V5_POLISH.md`),
  and log every reply in `FEEDBACK_LOG.md` as it arrives. Each brief lists what to preserve: obey it ("Do not
  restart", "Do not rebuild", "Preserve V1").
- **A new version is a copy of the previous folder plus one override module, loaded last,** that replaces shots by
  name or time range (`cvReshot`/`cvReplace`, `ssSection()`, `hp5_fix.js`, Alzheimer's `az_v3_*.js`). The shot
  boundaries stay the same, so the edit, the sync and the mix stay byte-identical. Pixel-compare lossless stills of
  the untouched shots against the previous version. Screenshot rounds are V2.1 or V2.2, with the old final kept.
- **Regenerate `STORYBOARD.md` and `SHOT_TIMELINE.json` from the live page** after every revision (a
  `tools/shot_timeline.js` in the film folder, as on The Family That Couldn't Sleep). Diff each shot file against its previous version before rendering: a bad line-range
  deletion once removed three shots (Tetanus).
- **Identical messages are ambiguous.** On COVID the re-sent V1 review was read as a rejection and a V3 was built,
  but the user then approved V2; "V2 APPROVED" also arrived twice. On Ten Plagues a brief re-sent unchanged while
  work was paused was a confirmation. A real rejection has always said so: "completely rejected. Start from
  scratch.", or the user moved to a new episode. With no new words, treat a repeat as a resend: keep the current
  gate and ask one short question in the delivery.
- **A rejection is not an order to rebuild everything.** After Hydrophobia's V1 review called the film
  "disappointing", a full rebuild was thrown away: "Forget the new animation, let's finish the old one." Unless the
  brief says "from scratch", fix within the approved style, and preview any rebuild before committing to it. After a
  rejected full film, make a 12–16 s quality test of the hardest scenes and stop (Ten Plagues V4).
- **After a complaint, fix every instance of that class in the whole film,** not just the screenshotted frame. The
  user had to say "look at every frame and fix it" when one hand was fixed and the others were not (Hydrophobia).
- **Before/after pairs** go with every revision preview: lossless stills of both versions at the same film times,
  side by side at full resolution (COVID `film_v2/tools/before_after.py`). Also deliver comparison frames with
  the quality references (Kuru V2, Tetanus) when the brief asks.

### Working with agents
The user asks for dedicated agents (for music, characters, environments, direction and animation) with an
independent QC pass, and says "Do not prioritize speed over quality". It went well on ADHD, PTSD and Stockholm. On
Ten Plagues the builders were paused once by the account's usage limit, so keep each section resumable. What
worked:
- **One art-direction document and one shared storyboard** are written first (Ten Plagues `ART_DIRECTION.md`, PTSD
  `STORYBOARD_V3.md`).
- **Each builder owns one section file and one name prefix** (`ad_s2_mind.js … ad_s5_mom.js`; `ss_v2_a/b/c/d.js`
  registered through `ssSection()`). Cache keys carry the prefix. Builders don't edit shared modules or reassign
  globals, never run git, and their shots tile their time window exactly.
- **The main session reviews each round** on 0.25 s contact sheets and motion strips, and sends numeric targets
  (for example, a child's hand as a fraction of a face) rather than adjectives (PTSD V4).
- **An independent read-only QC agent checks the full render:** sheets at 4 fps over the whole film, 7.5–30 fps on
  cuts and hand or face actions, and a scan of the page every 0.2 s for errors and IK stretch (ADHD final, PTSD V2).

### Rendering
- **Blur is the usual reason a frame takes seconds.** A canvas `filter` set around many primitives blurs every
  path on its own: up to 37 s per frame (Ten Plagues V4), and seconds per frame on Yellow Fever V2. Draw into a
  bounded offscreen canvas and blur once (`blurDraw`), cache pre-blurred layers (round the radius, LRU limit), and
  draw reflections into a quarter-size canvas. Budget about 1.5 s per frame rendered alone.
- **Memory.** A Chromium page's memory grows over a long segment (scratch canvases pooled by size). Four pages at
  once hit the container's 16 GB and were killed twice. Render heavy films with `scripts/render_chunked.sh`
  (chunks of about 80 frames, each in a fresh page), at most 3–4 pages at once, and watch `free -m`.
- **WebGL2 works** in headless Chromium through SwiftShader (the Ten Plagues water shader).
- **Canvas traps.**
  - The gen-2 colour helpers `shade()` and `tint()` return `rgba()` strings; feeding them back into `col()` or
    `shade()` renders black (Tetanus). `_dk`/`_lt` return "r,g,b" strings, so wrap them in `col()` before a gradient
    (COVID).
  - One `Path2D` built from `rect`/`ellipse` plus a hand-drawn polygon traced the other way leaves holes under the
    nonzero rule (Ten Plagues). Trace every part clockwise, or fill the parts separately.
  - `Object.assign(a, …)` mutates `a`: write `Object.assign({}, preset, …)`.
  - Wrap each shot call in try/finally in the driver, so one shot's leftover canvas state can't leak into the next
    (COVID).
- **Python determinism.** `hash()` is salted per process: seed from `zlib.crc32`, and confirm with an md5 of a
  re-render.
- **Reading other episodes.** The repository is about 13 GB, so the container clones it without blobs. Read another
  branch with `git show origin/claude/<branch>:<path>`, and copy a film stack with `git archive`. Never check out a
  whole episode branch you don't need.

### Checking the delivered file
- **Stale segments.** Compare one encoded frame per render segment with a fresh lossless still. A PSNR of 36–37 dB
  in every segment is normal with grain at CRF 19; an outlier means a stale segment (COVID V5):
  `ffmpeg -ss T -i FINAL.mp4 -frames:v 1 enc.png` then `ffmpeg -i enc.png -i still.png -lavfi psnr -f null -`.
- **Duplicate frames.** A 6 s sample must hold 360 distinct frames (Sleeping Village).
- **Motion strips from the encoded file.** Run consecutive frames at cuts and around every hand or face action
  (`ffmpeg -ss T -i FINAL.mp4 -frames:v 12 -vf "scale=360:-1,tile=6x2" strip.png`). The user asked us to inspect
  motion sequences, not only stills (ADHD). Frame-by-frame strips caught hand problems that the stills missed
  (Cotard V2).
- **"It looks low-resolution."** The chat preview is a 512-wide, 30 fps transcode. Verify the real file with ffprobe
  and say so (Tetanus V2).

### Narration loudness (a complaint on four episodes)
"Too quiet" came back on Sleeping Village (twice), Dancing Cats, Christmas Truce and The Boy Who Changed Medicine.
What fixed it:
- **Set the voice stem by integrated LUFS,** about −16 to −18 LUFS, measured on the **mono** stem. A dual-mono
  stereo copy reads 3 dB louder.
- **Treat the voice:** a second compressor, a clarity EQ and a look-ahead limiter, instead of an RMS gain under a
  −6 dBFS peak cap.
- **Target:** the voice at least 2 LU above the ducked music, about +3 dB over it in the 300 Hz–4 kHz phone band.
- **Duck the music** 3–10 dB (`CLAUDE.md` §5), only under the line. Recent episodes used 4–9 dB. Any bus limiter
  works only inside the narration window.
- **Report the measured result** (`NARRATION_GAIN_REPORT.md`). Sleeping Village V2: stem +5 LU, duck 2 → 4 dB,
  voice over music in the phone band −4.2 → +3.3 dB.

The user asks for a louder voice before a deeper duck.

### SFX as events (COVID, Stockholm, PTSD)
- **The shot code writes the events:** `events.json` entries `{t, kind, desc, x, g, room}`. The SFX tool routes by
  the **kind** tokens, with the description only as a word-bounded fallback (substring matching misfires). Use rooms
  per location and beds per time range.
- **A down-only limiter keeps every 0.4 s window at least 12 LU under the music,** and 3 LU more under the
  narration (COVID `film/tools/sfx_open.py --margin 12`). That is the default. Normalising SFX to an integrated LUFS
  had left a siren only 4–8 LU under the music. Go below 12 LU only for sounds the user asked to be louder, never
  closer than about 8 LU:
  - When the user wants specific sounds louder, those "focus" events get +3 dB and may rise to 9 LU under.
  - Ambience sits 13–30 LU under.
  - A story-trigger impact the user asked to be "more impactful" sat about 8 LU under the music with a 150 ms,
    2.5 dB music dip, checked against the voice in 20 ms frames (PTSD V4).
- **Sound rules:** human reactions are physical sounds only (no breaths, gasps or voices), bells and doorbells are
  tuned to the track's key, and the music is asserted sample-identical outside the SFX and duck windows.
- **A quality-test clip's audio** is a contiguous slice of the locked master, sample-identical between short fades
  (Ten Plagues V4).
