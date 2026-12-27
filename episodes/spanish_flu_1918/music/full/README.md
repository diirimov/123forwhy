# THE SPANISH FLU: the full soundtrack, DEADLY SWING, 60.000 s
`SPANISH_FLU_FULL_SOUNDTRACK.wav` 48 kHz / 24 bit, with the narrator · `SPANISH_FLU_FULL_MUSIC_ONLY.wav` without him · `cues/…_BEATS.json` beats, kicks, words · `source/` the generator · `samples/` the CC0 recordings it needs
136 BPM, swing .60, C minor. The first 15.000 s are the approved V1.1 sample for sample. 60 s are exactly 136 beats, so the end runs into the upbeat at the start.

| Bars after the drop | Time | What plays |
|---|---|---|
| upbeat, 2 bars | 0.00-3.97 | the narrator over the quiet band (V1.1) |
| 0-7 | 3.97-18.09 | the tune, clarinet joins in bar 4 (V1.1, note for note) |
| 8-11 | 18.09-25.15 | second tune, trumpet, over F minor |
| 12-15 | 25.15-32.21 | the clarinet sings the second tune, a trombone answers; bar 15 leaves out one single kick before the return |
| 16-19 | 32.21-39.26 | first tune, trumpet and clarinet, crash |
| 20-23 | 39.26-46.32 | the old upright piano has the tune, the trumpet takes it back |
| 24-27 | 46.32-53.38 | the players hand it round: trumpet, clarinet, trombone, everybody |
| 28-31 | 53.38-60.00 | everybody; the last bar runs back to the upbeat |

The kick, bass and clap never stop. No other voice, no breakdown, no ending.
Checked: whole -10.6 LUFS, bars between -11.4 and -10.1, true peak -1.87 dB; a transcription network that does not know the score finds 100 % of the written tune in bars 0-30; a speech recogniser hears the line word for word, also through a phone speaker and with street noise; grit -19.3 dB (WARN level, natural trumpet edge; the approved V1.1 reads -19.4).
Rebuild: `cd source && python3 render.py` (needs `../../previews_v1_1`), then `python3 check_full.py`, `python3 tune_heard.py .. v1`, `python3 words_heard.py ../SPANISH_FLU_FULL_SOUNDTRACK.wav`.
