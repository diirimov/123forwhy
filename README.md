# Production system — historical animated music shorts

This branch (`production`) is the channel's permanent, self-contained production system. Any Claude account or
person can clone it and make an episode in the house style without access to earlier conversations.

**Read in this order:** `CLAUDE.md` (rules and pipeline) → `PRODUCTION_MEMORY.md` (feedback, preferences,
rejections, episode ledger) → `.claude/skills/historical-music-short/SKILL.md` (the condensed workflow; Claude Code
loads it automatically).

## Quick start
```bash
git clone <this repo> && cd <repo> && git checkout production
bash setup/setup_env.sh          # Python audio stack, Kokoro TTS model (bm_george), VCSL samples, @napi-rs/canvas
source setup/env.sh
bash setup/verify_env.sh         # proves the whole chain works (template renders Dead Queen V2 frame-identically, TTS, engines, encode, QC)
git checkout -b claude/<slug>-<id>
bash tools/new_episode.sh <slug> "<Title>" <year>
bash tools/new_soundtrack.sh <slug> dp          # then: 15 s hook preview -> approval -> full track -> lock
```

## Map
| Path | What |
|---|---|
| `CLAUDE.md` | production bible: ground rules, visual and musical identity, story and captions, components, pipeline, rendering, audio lessons, QC, delivery, memory rule |
| `PRODUCTION_MEMORY.md` | the user's feedback and preferences, rejected techniques, successful experiments, technical lessons, episode ledger; updated after every approved episode |
| `.claude/skills/historical-music-short/` | the skill: SKILL.md, 6 references, 8 tested scripts (beatmap, choreo, narration, render, render_segments, contact, montage, qc) |
| `engine/animation/` | gen-2 engine (current), gen-2 reference modules, gen-1 engine, extras (see `engine/README.md`) |
| `engine/audio/` | DP engine, shared VCSL engine, Yellow Fever extensions, Vampire de-grit, `grit_check.py` |
| `templates/episode/` | episode scaffold: README, STORYBOARD, FEEDBACK_LOG, music cue sheet, and a working `film/` (Dead Queen V2 stack + worked example) |
| `tools/` | `new_episode.sh`, `new_soundtrack.sh`, `fetch_asset.sh`, `check_memory.sh`; `film/` (generic `mix_film.py`, `subtitle_report.js`, reference SFX/beat-map scripts); `maintenance/` (archive builder, reference sheets) |
| `setup/` | `setup_env.sh` (idempotent installer), `verify_env.sh` (end-to-end check), requirements, `checks/` |
| `assets/fonts/` | Inter, Cinzel and Cormorant Garamond variable fonts (OFL) used by every film |
| `archive/episodes/<slug>/` | all 16 archived episodes (the 15 up to Yellow Fever 1793, then Stockholm Syndrome 1973): every source file of every version, approved masters, narration, user-supplied recordings, model sheets, small assets (original paths kept) |
| `archive/ASSET_INDEX.tsv` | the 171 large files left on the episode branches (final MP4s, stems, alternate mixes), restorable with `tools/fetch_asset.sh` |
| `archive/MANIFEST.json` | provenance: source branch and commit per episode, every vendored file with blob sha and size |
| `archive/reference_sheets/` | 24-frame contact sheet of each delivered final film (the visual identity at a glance) |
| `episodes/` | new episodes (one branch each) |

## Rules that protect the work
- Never delete, overwrite or modify an existing episode, render or soundtrack. New versions get new folders.
- Approved soundtracks are locked. Only the narration duck and an overall gain trim are allowed.
- Episode work happens on its own branch. Only system changes go to `production`. Nothing is merged into `main`.
- After every approved episode: update `PRODUCTION_MEMORY.md` (§0) and run `bash tools/check_memory.sh`.

## Licences of bundled third-party material
VCSL samples (CC0) are downloaded by the setup script, not stored here. The Kokoro TTS model (Apache-2.0) is
downloaded from the kokoro-onnx GitHub release. The fonts are under the SIL Open Font License. The map data is
Natural Earth (public domain). The user-supplied recordings (Kuru laughs, Brazen Bull ElevenLabs samples) belong to
the user and are kept for their episodes only.
