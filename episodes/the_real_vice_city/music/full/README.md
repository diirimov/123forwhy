# HIGH NOON ON OCEAN DRIVE: the song of THE REAL VICE CITY

The approved demo C grown into a whole song. They were called cowboys, so they get their western: it rides into Little Havana and becomes Latin disco. 138 BPM, D minor, 68.000 s, 48 kHz / 24-bit, -12.5 LUFS, true peak -2.47 dBTP. Original composition, no voices, no borrowed recordings of music.

`THE_REAL_VICE_CITY_MUSIC.wav` is the song alone. `../../THE_REAL_VICE_CITY.wav` is the film's sound: this song, the one spoken line, quiet effects.

## Form (bars numbered from 0; bars 2, 7, 24, 31 are half bars)
| Time | Bars | Section | What happens |
|---|---|---|---|
| 0.00 | 0-2 | OPEN | whistle, Gretsch, the gallop (long-short-short), whip; quiet enough for the spoken line; timbales and trumpets climb from 3.48 |
| **4.35** | 3-6 | **HAVANA, the drop** | the tune in trumpets, Cuban piano, congas |
| 11.30 | 7 | STAND-OFF | whip, silence, one low guitar |
| 12.17 | 8-11 | THE RACE | the tune a third higher, everybody |
| 19.13 | 12-15 | NIGHT | tenor saxophone, Rhodes, a rolling bass; at the end the strings run down |
| 26.09 | 16-19 | THE BILL | whistle and strings, no drums |
| 33.04 | 20-23 | THE NET | a bass figure that gets tighter, stabs, a riff nobody can shake off |
| 40.00 | 24 | ARREST | whip, silence, two metal clicks (40.33, 40.54) |
| 40.87 | 25-28 | THE TRIAL | the tune on tiptoe; snare roll, and from 47.61 nothing |
| **47.83** | 29-30 | **VERDICT** | D major for the first and only time; the band falls away at 50.87 |
| 51.30 | 31 | THE WRONG CHORD | B flat minor |
| 52.17 | 32-35 | THE FALL | last chorus, one tone higher (E minor) |
| 59.13 | 36-37 | TWO DOORS | two sentences, two iron doors (59.78, 61.52) |
| 62.61 | 38-39 | HOME | the first theme comes back; last chord 66.96, whip 67.39 |

`NOTATION.txt` has every written part, `cues/THE_REAL_VICE_CITY_MUSIC_BEATS.json` every beat, kick, note and event with its time (the film reads it).

## Checks (measurements, not a listening test: the machine that made this cannot hear)
- The tune is found by a transcription network in 84-100 % of its notes in every section.
- Section loudness -13.7 to -11.5 LUFS, the last chorus is the loudest place; mono loss 0.21 LU.
- Listener model (`ears.py`, "makes you dance" minus "background music"): -1.5 (theme), +2.5 (race), -5.1 (night), -4.9 (bill), -2.0 (net). Approved December tracks lie between -7.1 and +4.8. It was run on the last version but one of the score.
- An independent reviewer read the score. "Autumn Leaves" was recognised in the night section and an echo of "Bella ciao" in the verdict; both were rewritten, and eight more corrections adopted. The comparison is from memory, not from a database.
- Two renders from the packed samples are the same file bit for bit.

## Rebuild
```bash
pip install numpy scipy soundfile numba pyloudnorm
cd source && python3 render.py full         # needs only ../samples and ../parts
python3 qa_full.py
```
`song_full.py` is the score and the mix; the players and the studio are those of the demos (`../demos/README.md`).
