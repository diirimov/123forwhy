---
name: historical-music-short
description: Produce a premium, music-driven 2D animated vertical short (TikTok / YouTube Shorts, 1080x1920, 60 fps) about a historical event, legend or curiosity, in the studio's "Dancing Plague" style. The soundtrack drives everything; there is one short opening narration line and then only captions; characters are illustrated, choreographed and rendered from code. Use this skill whenever the user asks for an animation, animated short, music video, "edit", reel or V2/V3 of such a video for a historical or legendary story (Loudun nuns, Pied Piper, Danse Macabre, Brazen Bull, Dancing Plague of 1518, medieval diseases/jobs/medicine…). Use it too when they mention syncing animation to a soundtrack or beat map, the Dancing Plague benchmark, or send screenshots of such a video to fix, even if they never say "skill". Also covers the synced SFX/narration mix. Trigger on Russian requests too (анимация, мультик, ролик, клип, эдит, "сделай анимацию под трек", "синхронизируй с музыкой", правки по скриншотам ролика).
---

# Historical music short (Dancing Plague style)

> **Production system.** This skill lives on the repository's `production` branch together with `CLAUDE.md`
> (the rulebook), `PRODUCTION_MEMORY.md` (the user's feedback, preferences, rejections and the episode ledger:
> read it before starting), the engine (`engine/`), tools (`tools/`), the episode template (`templates/episode/`,
> scaffolded by `tools/new_episode.sh`), the environment setup (`setup/setup_env.sh`, `setup/verify_env.sh`) and
> the archive of every episode (`archive/`). Paths below that mention a project folder refer to
> `archive/episodes/<slug>/…`. **After every approved episode, update `PRODUCTION_MEMORY.md` (its §0) and run
> `tools/check_memory.sh`.**

The studio makes 60–90 s vertical animated shorts where a historical story is told **by the music**: an original
dance track, a single spoken line at the start, short captions, and 2D characters whose whole world moves to the
beat. The quality benchmark is the **Dancing Plague (EP01)** render. Every later film studied it (Danse Macabre,
Pied Piper, Possessed Nuns, Medieval Diseases/Medicine, Weirdest Jobs, Brazen Bull), and this skill packs what
those projects learned, including the mistakes the user had to point out.

The user judges the result on a phone, scrubbing frame by frame. They notice empty backgrounds, odd hands,
clipped bodies, missing captions and cloned crowds immediately. Design for that viewer.

## The pipeline at a glance

1. **Lock the audio.** The approved soundtrack is never re-timed, re-pitched or replaced. Copy it, and if it
   came from score code, keep that code next to it.
2. **Beat map from the waveform**: `scripts/beatmap.py`. It finds the tempo, the grid, downbeats, band
   transients (kick / snare-clap / hats), loudness per bar, breaks, energy rises, novelty and sections. If the
   score's symbolic events exist, it matches them to the audio with detector-latency calibration. See
   `references/music_sync.md`. Without score events it fits tempo and phase to the kicks and detects odd-meter
   bars; it is accurate to about 10–30 ms (under 2 frames). Pass `--events` for 3–8 ms. Always sanity-check
   the first bars against your ears' expectation: bar 1 should start near 0 s.
3. **Story → structure**: map the story beats onto the measured sections. The hook is the first frame. Drops
   carry the biggest events, breaks are held breaths, and the final bar pays off and loops. See
   `references/story_and_captions.md`.
4. **Cast & world**: design recognisable lead characters, a varied supporting cast and 5–9 distinct locations.
   Make model sheets and review them **before** writing shots. See `references/style_bible.md` and
   `references/rig.md`.
5. **Choreography & shots**: every action keyed to measured events, with anticipation → hit → follow-through.
   Different characters listen to different instruments. Use `scripts/choreo.js` for the primitives.
6. **Preview, review, fix**: render contact sheets with `scripts/contact.js` and `scripts/montage.sh`. Check
   them against `references/qc_checklist.md` and fix before any full render.
7. **Narration + SFX + mix**: `scripts/narration.py` makes a Kokoro TTS line, splits subtitles at its pauses
   and ducks the music only under the line. SFX are optional, synthesised and subtle.
8. **Render**: deterministic frames → parallel segments → x264 with `scripts/render.js` and
   `scripts/render_segments.sh`, then mux.
9. **Verify** with `scripts/qc.sh`: ffprobe (1080x1920, 60/1, duration, frame count), loudness and true peak
   **after** AAC, black frames, and a contact sheet of the final file. Commit and push; keep the file under
   100 MB for GitHub.

When the user sends screenshots with complaints, fix exactly those shots and then re-render only the affected
segments (see `references/production.md`). A follow-up message is usually a short list in Russian of things like
"no subtitles at the start", "the background is empty", "the hands look strange", "the legs show under the
window", "the black body is missing". Each maps to an entry in the QC checklist; grep the shot by its timestamp.

## Non-negotiables (and why)

- **The music is the director.** Do not just put cuts on beats; make bodies, cameras, lights and props respond
  to specific layers. Kicks are footfalls and impacts, claps are head snaps, hats and shakers are finger taps,
  the melody contour drives arms and sway, bells get reactions, fills become rapid action sequences, and
  silences become total stillness. This is what makes the films replayable.
- **No slow intro.** Frame 0 is inside the story, with a strong image and motion. The establishing shot can come
  later.
- **One narration line, at the start only.** It runs about 4–5 s, fast and clear, and must have matching
  subtitles. A missing opening subtitle was a user complaint. After that there are only captions: short, at
  most two lines, large and high-contrast.
- **Characters must look designed, not like SVG puppets.** That means natural proportions (6.5–7.5 heads,
  unless the project uses the classic DP big-head cast), individual faces, expressive eyes and brows, five-finger
  hands, costume detail, and secondary motion on cloth and hair. No cloned faces in crowds.
- **Never leave an empty frame.** Use the DP staging: a waist-height camera, front characters filling about 45 % of
  the frame height, and two or three staggered rows with a dense wall of buildings behind them. Close the end of
  any street with a building. Empty skies, black gaps and bare floors were repeated complaints.
- **Restraint with violence.** Show executions, torture and disease through silhouettes, fire, smoke and crowd
  reactions, never gore. Treat legends and visions as dramatisation, and say so in the README.
- **Deterministic rendering.** Every frame is a pure function of `t`. Secondary motion samples the pose function
  in the past and keeps no state. That is what makes parallel segment renders and partial re-renders possible.
- **Never overwrite previous versions.** Each version gets its own folder (`<project>_v2/`), and the soundtrack
  folder is untouched.

## Reference files (read when you reach that step)

| File | Read it for |
|---|---|
| `references/style_bible.md` | The DP look: palette, ink, grade, staging, settings, dance vocabulary, what each later film added |
| `references/music_sync.md` | Beat map method, latency calibration, the sync grammar (which layer drives what), the cut grammar |
| `references/rig.md` | Character system requirements: skeleton/IK, walks locked to stride, hands, faces and expressions, multi-view heads, secondary motion, model sheets |
| `references/story_and_captions.md` | Mapping story to sections, opening hook template, chapter caption rules, endings and loops, history accuracy |
| `references/production.md` | Toolchain (Canvas in headless Chromium or @napi-rs/canvas), fonts, TTS without Hugging Face, segment rendering, encoding, audio mixing, git limits |
| `references/qc_checklist.md` | Everything the user has had to point out before; run through it on every contact sheet |

## Scripts

| Script | What it does |
|---|---|
| `scripts/beatmap.py WAV [--events score_events.json] --out DIR` | Writes `beat_map.json`, `beat_map.js` (`const BM = …`), `BEAT_MAP.md` and a plot |
| `scripts/choreo.js` | Browser/Node sync primitives over `BM`: `hitEnv`, `hitPulse`, `layerPulse`, `walkOnKicks`, `fingersOnHats`, `swayToMelody`, `headSnaps`, `wave`, `freeze`, `springLag`/`withSecondary` |
| `scripts/narration.py "text" --voice bm_george --music WAV --out DIR` | Kokoro TTS (downloads the model from GitHub releases), trims, finds pauses, proposes 2-line subtitle splits, ducks the music under the line only, writes the mix |
| `scripts/render.js START END OUT.mp4 [page.html]` | Renders frames [START, END) at 60 fps from a page exposing `window.ready` and `window.renderFrame(t)`, pipes PNGs into x264 |
| `scripts/render_segments.sh PAGE N_FRAMES OUTDIR [SEGMENTS] [ONLY="0 3 5"]` | Parallel segment render (4 workers) and optional partial re-render |
| `scripts/contact.js PAGE OUTDIR t1 t2 …` + `scripts/montage.sh DIR OUT.png COLS` | Stills at chosen times and a numbered contact sheet |
| `scripts/qc.sh FINAL.mp4` | ffprobe, EBU R128 loudness and true peak, black-frame detection, a 12-frame contact sheet |

The Possessed Nuns V2 project (`archive/episodes/possessed_nuns_1632/animation_v2/`, also `engine/animation/gen1/`)
is the clearest teaching implementation of this pipeline. It has a full rig with faces, hands and costumes,
nine sets, a 45-shot edit, captions and SFX. Copying and adapting its `src/rig.js`, `src/sets.js` and
`src/shots.js` is usually faster than starting from nothing. Pied Piper V2
(`archive/episodes/pied_piper_1284/pied_piper_v2_film/`) is the best reference for 2.5D yaw rigs, DP staging (`src/dp.js`)
and dance vocabulary (`src/chor.js`).

The **current** engine stack is generation 2 (Vampire → Kuru → Dead Queen V2): `engine/animation/gen2/`. A new
episode starts from `tools/new_episode.sh`, whose `film/` renders the Dead Queen V2 film out of the box; replace the
example cast, sets and shots. Music engines: `engine/audio/` via `tools/new_soundtrack.sh`. Generic tools not listed
above: `tools/film/mix_film.py` (narration duck with a bit-identity assertion), `tools/film/subtitle_report.js`,
`engine/audio/grit_check.py`, `tools/fetch_asset.sh` (restore archived MP4s and stems).

## Delivering

Reply in the user's language (usually Russian). Lead with what was made and the verified specs. Then give the
sync highlights as a short list of time → music event → picture, then honest weak spots and what was not
checked (you cannot watch motion or hear audio; say so). Send the MP4 with `SendUserFile` (display: render),
and state the branch it was pushed to.
