# CATAPLEXY — When Laughter Becomes Dangerous — soundtrack

**Phase 1 (2026-12-19):** three 15 s hook previews in `hooks/` (A LAUGH WITH ME 134 BPM, B DON'T LAUGH 138 BPM, C HAPPY LITTLE NIGHTMARE 132 BPM), built around the user's laugh recordings in `samples/`. Read `hooks/README.md`. The full track comes only from the chosen preview's material. The hook engine lives in `hooks/source/`; `source/` stays empty until a version is chosen.

Approval path (CLAUDE.md §4): 1–4 concepts or a groove lab → **15 s hook preview** → user approval → full track
built **only from the preview's material** → LOCK. After approval, never re-time, re-pitch, re-arrange or
replace it.

- Engine: `bash tools/new_soundtrack.sh cataplexy dp|vcsl|yellow_fever|vampire` copies a frozen engine into `source/`.
- QA before sending anything: `source/qa.py` (DP octave-band balance, mono, phone proxy, pitch, chords),
  `source/clicks.py`, and `python3 source/grit_check.py <WAV>` (compare with the table in that file).
- Never use any `voice/choir/hum/chant/breath/laugh` synthesis from `instruments.py` (PRODUCTION_MEMORY §3).
- Deliverables: `<NAME>_FINAL.wav`, `stems/` (sum to the pre-limiter mix), `<NAME>_BEATMAP.json`, CSV, Audacity
  markers, the cue sheet below, `source/`.

## Cue sheet
| Bar | Time (s) | Section | Event | Picture use |
|---|---|---|---|---|
