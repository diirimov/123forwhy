# AACHEN 1374, opening V2: the approved track with the short opening line

Order: `../../BRIEF_OPENING_V2.md`, section 1. Made from `../previews/AACHEN_V2_DANCE_OF_POSSESSION.wav` (approved, untouched).
134 BPM as before, nothing sped up. **The drop is at 3.1343 s** (was 5.3731 s): 7 beats of opening in place of 12.

| File | What |
|---|---|
| `AACHEN_OPENING_V2_15S.wav` | the opening with the narrator, 48 kHz / 24 bit, exactly 15.000 s, a plain cut |
| `AACHEN_OPENING_V2_15S_MUSIC_ONLY.wav` | the same without him |
| `continuous/` | the piece going on to 24.6 s (12 bars after the drop), with and without him |
| `stems/` | FLAC, whole continuous piece; they add up to the mix before the master, as in the previews |
| `cues/AACHEN_OPENING_V2_BEATMAP.json`, `.csv` | same format as the approved one, times of the new file. New: `intro_voice`, `intro_bells`, `intro_drums`, `intro_kicks`, `intro_breaths`, `intro_run`. `bars` begins with bar -1 (1.3433 s), because the file starts on beat 2 of bar -2. `shift_from_approved_s` = 2.238812: approved time minus this = new time, for everything after the drop |
| `narration/` | the dry line, the raw take, `words_in_film.json` (start and end of every word in film time) |

## The new opening
- The women sing the hook of the drop exactly twice as slowly: E5 (0.00), F5 (0.67), E5 (1.34), B4 (2.24), D5 (2.69). That takes 7 beats, so the last note of the slow figure is the first note of the drop.
- Bell, drums and voices are there at 0.00. Heartbeat drums, drone and breathing as in the approved opening; its last beat (drum fill and rising run of the bows) is kept note for note.
- The women stop a sixteenth before the drop (a breath), the drone a beat before it.
- Narrator: Kokoro bm_george, same processing, one take at speed 1.16 (the approved take is close to 1.24). "In thirteen seventy-four, people couldn't stop dancing.", 0.096 to 3.054 s; the drop answers 0.08 s later.
- Narrator 1.5 dB and band 1.6 dB lower than in the approved opening, so that the drop is felt as a step up.

## Checks
| | New | Approved |
|---|---|---|
| Kick of the drop, against 7 beats of 134 BPM | +0.005 ms | |
| Difference from the approved mix, lined up at the drops | 0-0.25 s -22.6 dB, 0.25-1 s -31.5, 1-3 s -63.8, after 3 s -83.1 (the ring of the opening) | |
| Recogniser, plain and phone speaker | word for word | word for word |
| With street noise added | "In" lost | "In" lost |
| Loudness, true peak (15 s) | -11.2 LUFS, -2.3 dB | -11.1, -2.3 |
| Bar before the drop to first bar after, whole mix | +1.1 LU | 0.0 |
| Band alone, opening to drop | +6.1 LU | +5.8 |
| Last 100 ms before the drop (no hole) | -14.1 dB | -14.1 |
| Tail at 15 s (`check_music_preview.py`) | plain excerpt, full energy | |
| Grit, median / worst second | -23.5 / -17.1 dB | -21.6 / -17.4 |
| Clashes in the opening (`clash.py`) | none; the F over E of the mode stays, as in the approved opening | |
| Closed "Mmm" in the women's voices | none (0 of 448 moments) | |

Nobody has listened to it: the machine measures, the ear test is still open.

## Rebuild
`cd source && python3 render.py`, then `compare.py`, `clash.py`, `words_heard.py`, `check_music_preview.py`. Recordings are read from `../previews/samples`;
`samples_extra/` holds two of the same choir notes (Bb4, D5 recordings, two voice groups) kept longer, for the slow figure (`longer.py`). Score: `possession_opening.py`, only `intro()` is new.
Credit line for the choir: see `../previews/README.md`.
