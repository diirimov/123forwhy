# What Social Anxiety Feels Like

Status: **music V2**: the B soundtrack was rejected on 2026-12-20 (it lacked TETANUS's dance groove) and the animation is paused. Three new 15 s demos rebuilt from the TETANUS source are in `music/hooks_v2/` (see its README), awaiting the user's choice; no full soundtrack, narration or animation before that. The rejected track and the 15 s opening preview stay as backups on `claude/upbeat-bell-m2ttp9`. Created 2026-12-19 from the production template. Fill this README in as the episode progresses
(CLAUDE.md §7.10). Keep every earlier version in its own folder (`film_v2/`, `music_v2/`); never overwrite.

## Deliverables and specs
| File | Spec |
|---|---|
| `music/<NAME>_FINAL.wav` | 48 kHz / 24-bit, −14.0 LUFS, ≤ −1.2 dBTP, <BPM> BPM, <duration> s, seamless loop |
| `<NAME>_FINAL_1080P60.mp4` | 1080×1920, 60/1 CFR, H.264 High, AAC 320k 48 kHz, <frames> frames, <MB> MB |

## What changed and why (per version)
- V1: …

## Sync table (time → music → picture)
| Time (s) | Music event | Picture |
|---|---|---|

## Story table
| Time (s) | Scene |
|---|---|

## History notes (facts, dates, sources; legends labelled as legends)
- …

## Rebuild
```bash
source setup/env.sh                                   # from the repository root
cd episodes/social_anxiety/music/source && python3 render.py   # soundtrack (only before approval!)
cd ../../film
python3 tools/make_beatmap.py                          # adapt paths first: it is the Dead Queen version
python3 tools/mix_film.py --music ../music/<NAME>_FINAL.wav --voice assets/narration.wav --start 0.12 --duck 4 --out FILM_MIX.wav
N=$(python3 -c "import math;print(round(<DURATION>*60))"); bash tools/render_segments.sh film.html $N /tmp/render 8
# then the ffmpeg concat + mux command of CLAUDE.md §8, and bash tools/qc.sh
```
