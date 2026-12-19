---
name: historical-music-short
description: Produce a premium, music-driven 2D animated vertical short (TikTok / YouTube Shorts, 1080x1920, 60 fps) in the studio's style. An original dance track drives everything, with one opening narration line, then captions only, and illustrated characters acted, choreographed and rendered from code. Covers the user's gated workflow (three 15 s music hooks, locked track, 15 s opening preview, full film, polish passes) for historical, legendary, medical and psychological stories (plagues, Tetanus, COVID-19, Stockholm 1973, "What ADHD/PTSD feels like", Alzheimer's), beat-map sync, acting and hand/arm anatomy fixes, narration/SFX mix, render and QC. Use it whenever the user asks for an animation, animated short, music video, edit, reel, hook previews, an opening preview or a V2/V3/polish pass of one, or sends screenshots of such a video to fix, even without saying "skill". Trigger on Russian requests too (анимация, мультик, ролик, клип, эдит, хуки, превью, "сделай анимацию под трек", правки по скриншотам).
---

# Historical music short (Dancing Plague style)

> **Production system.** This skill lives on the repository's `production` branch together with `CLAUDE.md`
> (the rulebook), `PRODUCTION_MEMORY.md` (the user's feedback, preferences, rejections and the episode ledger:
> read it before starting), the engine (`engine/`), tools (`tools/`), the episode template (`templates/episode/`,
> scaffolded by `tools/new_episode.sh`), the environment setup (`setup/setup_env.sh`, `setup/verify_env.sh`) and
> the archive of every episode (`archive/`). Paths below that mention a project folder refer to
> `archive/episodes/<slug>/…`. **After every approved episode, update `PRODUCTION_MEMORY.md` (its §0) and run
> `tools/check_memory.sh`.**
>
> **Updated 2026-12-19** with the lessons of the episodes made after the system was created: Tetanus, Hantavirus,
> Black Death, Hydrophobia, The Family That Couldn't Sleep, The Boy Who Changed Medicine, Christmas Truce 1914,
> Dancing Cats, The Sleeping Village, Yellow Fever V2, The Stroke, Alzheimer's, Cotard, PTSD, Ten Plagues, ADHD,
> Lake Nyos, Medieval Leprosy, COVID-19 and Stockholm 1973. Their feedback (a `FEEDBACK_LOG.md`, or the READMEs),
> the episode tools the references name (`sfx_open.py`, `hands_qc.py`, `paintify.py`, …) and some ledger entries in
> `PRODUCTION_MEMORY.md` are still on their own branches (see "Where the December episodes live" below). Read them with
> `git show origin/claude/<branch>:<path>`.

The studio makes 60–90 s vertical animated shorts where a story is told **by the music**: an original dance track,
a single spoken line at the start, short captions, and 2D characters whose whole world moves to the beat. The
stories began with history and legend (Dancing Plague, Possessed Nuns, Pied Piper). Since December 2026 they include
diseases told through a family (Tetanus, Hantavirus, Black Death, The Stroke), "what it feels like" episodes (ADHD,
PTSD, Alzheimer's, Cotard) and 20th-century events (Christmas Truce 1914, Stockholm 1973, COVID-19).

The benchmark was the **Dancing Plague (EP01)** render. The user's briefs now name **Kuru V2 and Tetanus** as the
quality bar (then Black Death and Hantavirus V2). This skill packs what all those projects learned, including the
mistakes the user had to point out.

The user judges the result on a phone, scrubbing frame by frame. They notice empty backgrounds, odd hands,
clipped bodies, missing captions and cloned crowds immediately. Since December they reject anything that moves
like a puppet ("cardboard puppets", "rigid puppets", "illustrated puppets moving individual body parts"), and they
check hands and arms at full size. Design for that viewer. The user writes in Russian or English, has said "Do not
prioritize speed over quality" and "Do not conserve tokens or creative effort", and asks for dedicated agents with
an independent QC pass.

## The user's gates (every episode since December 2026)
Each delivery ends with a stop: wait for the user's answer before the next step.
1. **Music only.** Three genuinely different hooks, usually 15 s (deliver the length the brief names), at equal
   loudness, with a README. "Stop after delivering the three previews and wait for my selection." See
   `references/music_hooks.md`.
2. **Locked track + opening preview.** Build the full ~60–65 s track from the chosen hook's material only, lock it
   (record its sha256) and make its beat map. Then deliver the first 15 s of animation
   (`<NAME>_OPENING_PREVIEW_15S_1080P60.mp4`) with a contact sheet, full-resolution frames and a side-by-side
   comparison with Kuru V2 / Tetanus frames. The brief's words: "Do not continue to the remaining 45 seconds until I
   approve." The track gets approved here too.
3. **Opening revision.** Usually music, direction and typography are approved and character quality is criticised.
   Make a V2 opening in a new folder, with before/after pairs at the same film times. Stop again.
4. **"V2 APPROVED" → the complete film,** including the asked-for opening fixes. Sometimes the user waives further
   previews, or asks for a mid-way progress render.
5. **A targeted "premium polish pass",** delivered as "V2 FINAL": the named timestamps plus a global sweep. "Do not
   rebuild."
6. **Phone screenshot rounds,** in Russian with timestamps. Fix exactly those shots, plus every other instance of
   the same class of problem, and re-render only the affected segments. Keep the previous final.

Variants on record:
- An animation brief can itself be the music approval: lock the track and record its sha256.
- A 6–10 s look preview comes first for a new visual style.
- After a rejected full film, make a 12–16 s quality test of the hardest scenes and stop (Ten Plagues V4).
- Music can still be rejected after animation has started (PTSD). Keep the shots and re-time them to the new track.

Every version gets a new folder. Save each brief verbatim (`BRIEF_*.md`) and log every reply in `FEEDBACK_LOG.md`.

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
4. **Cast & world**: design recognisable lead characters (a new face every episode), a varied supporting cast
   and 5–9 distinct locations. Start from the right rig lineage (`references/rig.md`, "Which rig to start from").
   Make model sheets and expression tests and review them **before** writing shots. See
   `references/style_bible.md` and `references/rig.md`.
5. **Choreography, acting & shots**: every action keyed to measured events, with anticipation → hit →
   follow-through. Different characters listen to different instruments. Act in sequences (eyes → head → body →
   partner), never move two people in unison, and give every arm a shoulder. Use `scripts/choreo.js` for the
   primitives and `references/acting_and_anatomy.md` for what the user rejects.
6. **Preview, review, fix**: render contact sheets with `scripts/contact.js` and `scripts/montage.sh`, plus motion
   strips (consecutive frames) around every hand and face action. Judge hands at full size. Check against
   `references/qc_checklist.md` and fix before any full render.
7. **Narration + SFX + mix**: `scripts/narration.py` makes a Kokoro TTS line, splits subtitles at its pauses
   and ducks the music only under the line. SFX are optional, synthesised and subtle.
8. **Render**: deterministic frames → parallel segments → x264 with `scripts/render.js` and
   `scripts/render_segments.sh` (`scripts/render_chunked.sh` when a page runs out of memory), then mux.
9. **Verify** with `scripts/qc.sh`: ffprobe (1080x1920, 60/1, duration, frame count), loudness and true peak
   **after** AAC, black frames, and a contact sheet of the final file. Add one PSNR check per render segment and
   motion strips from the encoded file (`references/production.md`). Commit and push; keep the file under 100 MB
   for GitHub (detailed 60–66 s films now come to 75–87 MB).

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
- **One narration line, at the start only.** It runs about 3–4 s (up to about 4.5 s for a two-sentence line),
  fast and clear, and must have matching subtitles. A missing opening subtitle was a user complaint. After it there
  is **no voice at all** (no closing
  narrator, no voiced dialogue), only captions: short, at most two lines, large and high-contrast. The narrator must
  sit clearly above the music: "too quiet" came back on four episodes.
- **Characters must look designed, not like SVG puppets.** That means natural proportions (6.5–7.5 heads,
  unless the project uses the classic DP big-head cast), individual faces, expressive eyes and brows, five-finger
  hands, costume detail, and secondary motion on cloth and hair. No cloned faces in crowds.
- **Never leave an empty frame.** Use the DP staging: a waist-height camera, front characters filling about 45 % of
  the frame height, and two or three staggered rows with a dense wall of buildings behind them. Close the end of
  any street with a building. Empty skies, black gaps and bare floors were repeated complaints.
- **Restraint with violence.** Show executions, torture and disease through silhouettes, fire, smoke and crowd
  reactions, never gore. Treat legends and visions as dramatisation, and say so in the README. Silhouettes are for
  restraint only, never a way to avoid animating the leads. Medical and modern stories never imply a cure and use
  fictional stand-ins. War stories show no flags, insignia, weapons or gore (PTSD); a crime story shows its gunshots
  with restraint (Stockholm).
- **Acting, not puppets.** Bodies are driven by pose functions with per-chain lag. Every face moves through a
  performance curve, reactions are staggered, and zooms or shake never replace acting
  (`references/acting_and_anatomy.md`).
- **Every arm belongs to a shoulder; every object moves in a hand.** No arms from the frame edge, no floating
  hands, no teleporting props. Size hands against their own head, and check them in full-size frames.
- **Faces never come together.** For this user, two faces approaching each other (an embrace, cheek to cheek)
  reads as a kiss, even between mother and daughter. Put tenderness in hands and props; shoot a requested hug over
  the shoulder.
- **Deterministic rendering.** Every frame is a pure function of `t`. Secondary motion samples the pose function
  in the past and keeps no state. That is what makes parallel segment renders and partial re-renders possible.
- **Never overwrite previous versions.** Each version gets its own folder (`<project>_v2/`, `film_v3/`), and the
  soundtrack folder is untouched. A new version is a copy of the previous folder plus an override module loaded
  last, so untouched shots, the sync and the mix stay byte-identical.

## Working with agents
The user asks for dedicated agents and an independent QC pass. The method (one art-direction document and
storyboard, one section file per builder agent, main-session review rounds, a separate read-only QC agent, and a
read-only score reviewer for music) is in `references/production.md`, "Working with agents".

## Where the December episodes live
| Episode | Branch (`origin/claude/…`) | Folder |
|---|---|---|
| Tetanus | `festive-mendel-i3r3yb` | `episodes/tetanus_deadly_smile/` |
| Hantavirus | `hantavirus-dark-dance-track-ovfs4d` | `episodes/hantavirus_1993/` |
| The Sleeping Village (Don't Fall Asleep) | `great-ride-luh0yw` | `dont_fall_asleep/` |
| Yellow Fever V2 (painterly) | `practical-hypatia-ejtk4v` | `yellow_fever/film_v2/` |
| Dancing Cats | `cats-never-danced-soundtrack-vmlbw6` | `the_dancing_cats_v2/` |
| Christmas Truce 1914 | `christmas-truce-1914-music-kwa5ql` | `episodes/christmas_truce_1914/` |
| The Family That Couldn't Sleep | `optimistic-noether-he7npz` (V1), `adoring-thompson-qnrbs9` (V2) | `episodes/family_that_couldnt_sleep/` |
| The Boy Who Changed Medicine | `optimistic-curie-b2y8jf` | `episodes/boy_who_changed_medicine_1922/` |
| Hydrophobia | `hydrophobia-soundtrack-63dhw8` | `episodes/hydrophobia_bali_2008/` |
| Black Death | `wizardly-tesla-govfmk` | `episodes/black_death_1347/` |
| The Stroke | `confident-archimedes-bikam8` | `episodes/the_stroke/` |
| Alzheimer's | `quirky-euler-glxyao` | `episodes/alzheimers_fading_memories/` |
| Cotard Syndrome | `dreamy-planck-rbwp6l` | `episodes/cotard_syndrome/` |
| PTSD | `busy-gates-dmjk5y` | `episodes/ptsd_what_it_feels_like/` |
| Ten Plagues of Egypt | `magical-hawking-m03lab` | `episodes/ten_plagues_egypt/` |
| What ADHD Feels Like | `sweet-galileo-2xqctu` | `episodes/adhd_what_it_feels_like/` |
| Lake Nyos, Medieval Leprosy (music only) | `modest-faraday-byucdv` | `episodes/lake_nyos_1986/`, `episodes/medieval_leprosy/` |
| COVID-19 | `eager-albattani-2xssvb` | `episodes/covid19_2020/` |
| Stockholm Syndrome 1973 | `practical-bohr-emimkx` | `episodes/stockholm_syndrome_1973/` |

## Reference files (read when you reach that step)

| File | Read it for |
|---|---|
| `references/music_hooks.md` | **The music phase:** how the user runs a hook round, what a rejection looks like, the danceability meters that separated approved from rejected tracks, building the locked track from the hook |
| `references/style_bible.md` | The DP look: palette, ink, grade, staging, settings, dance vocabulary, what each later film added, and the December look (painted materials, motivated light, sets in metres, premium medical scenes, effects with physics) |
| `references/music_sync.md` | Beat map method, latency calibration, the sync grammar (which layer drives what), the cut grammar, props as metronomes, gain-only music changes |
| `references/rig.md` | Which rig lineage to start from (gen 2 for crowds; The Stroke V4 / COVID V5 for acted modern stories), skeleton/IK, walks locked to stride, hands, faces and expressions, multi-view heads, secondary motion, model sheets, cast restrictions |
| `references/acting_and_anatomy.md` | **Read before any acted shot:** acting in sequences, arms, hands, children, touch and closeness, nothing floating, gestures that misread |
| `references/story_and_captions.md` | Mapping story to sections, opening hook template, chapter caption rules, endings and loops, history accuracy, medical and modern stories, the no-voice rule, signature transitions |
| `references/production.md` | Toolchain, fonts, TTS without Hugging Face, segment and chunked rendering, encoding, audio mixing, git limits, briefs and versions, working with agents, narration loudness, SFX as events, checking the delivered file |
| `references/qc_checklist.md` | Everything the user has had to point out before; run through it on every contact sheet |

## Scripts

| Script | What it does |
|---|---|
| `scripts/beatmap.py WAV [--events score_events.json] --out DIR` | Writes `beat_map.json`, `beat_map.js` (`const BM = …`), `BEAT_MAP.md` and a plot |
| `scripts/choreo.js` | Browser/Node sync primitives over `BM`: `hitEnv`, `hitPulse`, `layerPulse`, `walkOnKicks`, `fingersOnHats`, `swayToMelody`, `headSnaps`, `wave`, `freeze`, `springLag`/`withSecondary` |
| `scripts/narration.py "text" --voice bm_george --music WAV --out DIR` | Kokoro TTS (downloads the model from GitHub releases), trims, finds pauses, proposes 2-line subtitle splits, ducks the music under the line only, writes the mix |
| `scripts/render.js START END OUT.mp4 [page.html]` | Renders frames [START, END) at 60 fps from a page exposing `window.ready` and `window.renderFrame(t)`, pipes PNGs into x264 |
| `scripts/render_segments.sh PAGE N_FRAMES OUTDIR [SEGMENTS] [ONLY="0 3 5"]` | Parallel segment render (4 workers) and optional partial re-render |
| `scripts/render_chunked.sh PAGE N_FRAMES OUTDIR SEGMENTS K [NCH]` | Re-renders segment K of that layout as NCH chunks, each in a fresh browser page, and joins them by stream copy. Use it when a long segment's page runs out of memory (Ten Plagues) |
| `scripts/contact.js PAGE OUTDIR t1 t2 …` + `scripts/montage.sh DIR OUT.png COLS` | Stills at chosen times and a numbered contact sheet |
| `scripts/qc.sh FINAL.mp4` | ffprobe, EBU R128 loudness and true peak, black-frame detection, a 12-frame contact sheet |

The Possessed Nuns V2 project (`archive/episodes/possessed_nuns_1632/animation_v2/`, also `engine/animation/gen1/`)
is the clearest teaching implementation of this pipeline. It has a full rig with faces, hands and costumes,
nine sets, a 45-shot edit, captions and SFX. Copying and adapting its `src/rig.js`, `src/sets.js` and
`src/shots.js` is usually faster than starting from nothing. Pied Piper V2
(`archive/episodes/pied_piper_1284/pied_piper_v2_film/`) is the best reference for 2.5D yaw rigs, DP staging (`src/dp.js`)
and dance vocabulary (`src/chor.js`).

The engine stack on `production` is generation 2 (Vampire → Kuru → Dead Queen V2): `engine/animation/gen2/`.
`tools/new_episode.sh` scaffolds an episode whose `film/` renders the Dead Queen V2 film out of the box; replace the
example cast, sets and shots. That suits crowd and dance stories. The acted modern and medical episodes since
December forked the bust-rig lineage instead (The Stroke V4, or COVID-19 V5 for 20th-century sets). Those stacks
are only on their episode branches; see `references/rig.md`. Music engines: `engine/audio/` via `tools/new_soundtrack.sh`. Generic tools not listed
above: `tools/film/mix_film.py` (narration duck with a bit-identity assertion), `tools/film/subtitle_report.js`,
`engine/audio/grit_check.py`, `tools/fetch_asset.sh` (restore archived MP4s and stems).

## Delivering

Reply in the user's language (usually Russian). Lead with what was made and the verified specs. Then give the
sync highlights as a short list of time → music event → picture, then honest weak spots and what was not
checked (you cannot watch motion or hear audio; say so). For a revision, list each of the user's notes with what
changed, and attach before/after pairs at the same film times. Send the MP4 with `SendUserFile` (display: render),
state the branch it was pushed to, and stop at the gate: say what you are waiting for.
