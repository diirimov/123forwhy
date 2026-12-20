# KONZO — soundtrack

**Phase 1 (2026-12-20, REJECTED):** three ~20 s hook previews in `hooks/` (A THE BOUNCE, B DANCE ADDICTION, C THE
UNEXPECTED HIT); kept as backups. The user: "I did not like the previous three music previews. Discard their musical
direction" (brief V2 in `../BRIEF_MUSIC_V2.md`).

**Phase 2 / V2 (2026-12-20):** three new ~20 s previews in `hooks_v2/` (A VILLAGE DANCE 134, B THE CURSED HARVEST
136, C MOZAMBIQUE GROOVE 132), an African dance hit in the spirit of Kuru V2, each with its score, stems, beat JSON
and QA; see `hooks_v2/README.md`. The full track is built from the winner only after the user chooses.

Approval path (CLAUDE.md §4): 1–4 concepts or a groove lab → **15 s hook preview** → user approval → full track
built **only from the preview's material** → LOCK. After approval, never re-time, re-pitch, re-arrange or
replace it.

- Engine: `bash tools/new_soundtrack.sh konzo dp|vcsl|yellow_fever|vampire` copies a frozen engine into `source/`.
- QA before sending anything: `source/qa.py` (DP octave-band balance, mono, phone proxy, pitch, chords),
  `source/clicks.py`, and `python3 source/grit_check.py <WAV>` (compare with the table in that file).
- Never use any `voice/choir/hum/chant/breath/laugh` synthesis from `instruments.py` (PRODUCTION_MEMORY §3).
- Deliverables: `<NAME>_FINAL.wav`, `stems/` (sum to the pre-limiter mix), `<NAME>_BEATMAP.json`, CSV, Audacity
  markers, the cue sheet below, `source/`.

## Cue sheet
| Bar | Time (s) | Section | Event | Picture use |
|---|---|---|---|---|
