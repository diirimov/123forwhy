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
   yuv420p -profile:v high -r 60` with audio `-c:a aac -b:a 320k -ar 48000 -movflags +faststart`. The result is
   about 55–65 MB for 66 s, which is under GitHub's 100 MB hard limit (a warning appears above 50 MB). The CRF 15
   master is about 350 MB, so keep it out of git.
8. **Audio after AAC.** AAC can push true peak above 0 dBFS. Measure with ebur128 on the final MP4. If the peak is
   above −1 dBFS, re-mux with `-c:v copy -af volume=-1.6dB`.

## Audio mix
- The soundtrack is locked. Changes are allowed only for the narration duck (inside the mix) and gain.
- **SFX** are optional and must stay subtle: synthesised, high-passed at about 90 Hz so the kick and bass groove
  stays clean, and about 20 LU under the music. Place each one on a beat-map event: footsteps on kicks, the door
  slam on the downbeat, beads on the beat, fire crackle across the climax. Never use voices, screams or crowd
  murmur.
- Use a lookahead true-peak limiter to −1.2 dBTP; masters are now −14.0 LUFS integrated (earlier tracks −10 to −12),
  and the delivered film measures about −12 to −14 LUFS after AAC.

## Git
- Develop on the session branch, and commit source and final MP4s only (no segments, masters or scratch).
- A stop hook asks for commit and push after each turn, so commit the source early and the video when verified.
