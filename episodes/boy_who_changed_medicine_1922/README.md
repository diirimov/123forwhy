# The Boy Who Changed Medicine

Status: **soundtrack V1 awaiting approval** (no animation or narration yet, by the user's instruction) · Created 2026-12-11 from the production template. Fill this README in as the episode progresses
(CLAUDE.md §7.10). Keep every earlier version in its own folder (`film_v2/`, `music_v2/`); never overwrite.

## Deliverables and specs
| File | Spec |
|---|---|
| `music/THE_BOY_WHO_CHANGED_MEDICINE_FINAL.wav` | 48 kHz / 24-bit, −13.0 LUFS, −1.2 dBTP, 134 BPM, 62.687 s (35 bars), seamless loop; stems, beat map, cue sheet, MIDI: see `music/README.md` |
| `<NAME>_FINAL_1080P60.mp4` | 1080×1920, 60/1 CFR, H.264 High, AAC 320k 48 kHz, <frames> frames, <MB> MB |

## What changed and why (per version)
- Soundtrack V1 (2026-12-11): first version, built from the user's brief (134 BPM, 1920s acoustic + modern dance, minor → major, heartbeat percussion). Hook chosen from 7 candidates in `music/hook_lab/`.

## Sync table (time → music → picture)
| Time (s) | Music event | Picture |
|---|---|---|

## Story table
| Time (s) | Scene |
|---|---|

## History notes (facts, dates, sources; legends labelled as legends)
To be verified against sources before captions are written:
- Leonard Thompson (1908–1935), 14 years old, admitted to Toronto General Hospital with type 1 diabetes in late
  1921, severely wasted (about 65 lb).
- 11 January 1922: first injection of the pancreatic extract made by Frederick Banting and Charles Best (in
  J. J. R. Macleod's laboratory, University of Toronto). The extract was impure: little effect, an abscess.
- 23 January 1922: a second injection with extract purified by biochemist James Collip. His blood sugar fell to
  near normal and he recovered: the first successful insulin treatment.
- He lived 13 more years on insulin and died in 1935, aged 27, of pneumonia.
- 1923 Nobel Prize in Physiology or Medicine to Banting and Macleod (Banting shared his half with Best, Macleod
  with Collip). Banting sold the patent to the University of Toronto for $1 each (with Best and Collip).

## Rebuild
```bash
source setup/env.sh                                   # from the repository root
cd episodes/boy_who_changed_medicine_1922/music/source && python3 render.py   # soundtrack (only before approval!)
cd ../../film
python3 tools/make_beatmap.py                          # adapt paths first: it is the Dead Queen version
python3 tools/mix_film.py --music ../music/<NAME>_FINAL.wav --voice assets/narration.wav --start 0.12 --duck 4 --out FILM_MIX.wav
N=$(python3 -c "import math;print(round(<DURATION>*60))"); bash tools/render_segments.sh film.html $N /tmp/render 8
# then the ffmpeg concat + mux command of CLAUDE.md §8, and bash tools/qc.sh
```
