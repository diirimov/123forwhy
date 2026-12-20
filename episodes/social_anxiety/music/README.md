# What Social Anxiety Feels Like — soundtrack

## Versions (newest first)
| Folder | What | Status | Where the audio is |
|---|---|---|---|
| `hooks_v2/` | **Music V2: three 15 s demos rebuilt from TETANUS** (1 TETANUS GROOVE 136 BPM, 2 DARK DANCE 132 BPM, 3 VIRAL DANCE 134 BPM), with the TETANUS groove analysis in its README | delivered 2026-12-20, **awaiting the user's choice** | this branch (`claude/relaxed-meitner-v704r9`) |
| `full/` | full track "OVERTHINKING" (`SOCIAL_ANXIETY_B_FINAL.wav`, 60.870 s), extended from hook B | **rejected** 2026-12-20 ("missing the addictive dance groove…"); kept as a backup | branch `claude/upbeat-bell-m2ttp9` (only the README is copied here) |
| `hooks/` | phase 1: hooks A, B, C | B was chosen, then the full B track was rejected | branch `claude/upbeat-bell-m2ttp9` (only the README is copied here) |

Approval path (CLAUDE.md §4): 1–4 concepts or a groove lab → **15 s hook preview** → user approval → full track
built **only from the preview's material** → LOCK. After approval, never re-time, re-pitch, re-arrange or
replace it.

- Engine: `bash tools/new_soundtrack.sh social_anxiety dp|vcsl|yellow_fever|vampire` copies a frozen engine into `source/`.
- QA before sending anything: `source/qa.py` (DP octave-band balance, mono, phone proxy, pitch, chords),
  `source/clicks.py`, and `python3 source/grit_check.py <WAV>` (compare with the table in that file).
- Never use any `voice/choir/hum/chant/breath/laugh` synthesis from `instruments.py` (PRODUCTION_MEMORY §3).
- Deliverables: `<NAME>_FINAL.wav`, `stems/` (sum to the pre-limiter mix), `<NAME>_BEATMAP.json`, CSV, Audacity
  markers, the cue sheet below, `source/`.

## Cue sheet
| Bar | Time (s) | Section | Event | Picture use |
|---|---|---|---|---|
