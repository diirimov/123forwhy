# NODDING SYNDROME · V5 JUNGLE GROOVE · full 60 seconds

`NODDING_SYNDROME_V5_FULL_60S.wav` (with the approved narrator) and `NODDING_SYNDROME_V5_MUSIC_ONLY_60S.wav`: 48 kHz, 24 bit, 60.000 s, 136 BPM, 34 bars.

- **The first 15.000 s are sample-identical** to the approved `previews_3/NODDING_V5_JUNGLE_GROOVE.wav` (largest difference 0).
- Same instruments, groove, tempo and drop (3.529 s). The narrator speaks only in the approved opening line.
- -11.7 LUFS integrated, -1.75 dBTP after AAC 192k. Every section lies between -12.0 and -11.4 LUFS, so there is no breakdown.
- No fade and no ending: the last bar runs into the first one.

| Time | Section | What changes |
|---|---|---|
| 0.00 | under the narrator | approved |
| 3.53 | A, the drop | approved tune (to 15.0 s the approved file; the tune then finishes its eight bars) |
| 17.65 | B, call and answer | balafon, marimba and kalimba call, the flute answers |
| 24.71 | B, two flutes | the tune returns, with a second flute below it |
| 31.76 | C, drums and one cry | two bars of drums, bell, talking drum and one long flute cry; the kick never stops |
| 35.29 | C, the climb | the tune climbs back, two flutes together |
| 38.82 | C, second drop | the tune over a new chord (F minor), busier bass |
| 45.88 | D, everybody | the approved tune with everybody |
| 58.24 | last bar | runs out on the toms, straight into 0.00 |

`cues/NODDING_SYNDROME_V5_FULL_SYNC.json` holds every kick, clap, note, word and section. Rebuild: `source/render_full.py`.

Checks: a sound classifier finds no human voice in the music-only version (highest score 0.001). The longest run of intervals shared with any
melody in this repository is 7, a stepwise figure. The grit warning (-19.4 dB) equals the approved preview's (-19.5 dB).
