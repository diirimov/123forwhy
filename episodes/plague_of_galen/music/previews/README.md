# THE PLAGUE OF GALEN: three music previews (2026-12-27)

| | V1 IMPERIAL GROOVE | V2 THE BLACK FEVER | V3 ROME IS FALLING |
|---|---|---|---|
| File (20.000 s, 48 kHz / 24 bit stereo) | `GALEN_V1_IMPERIAL_GROOVE.wav` | `GALEN_V2_THE_BLACK_FEVER.wav` | `GALEN_V3_ROME_IS_FALLING.wav` |
| Tempo, feel, drop | 134 BPM, strong swing (57.5 %), 4.030 s | 136 BPM, straight, 4.412 s | 132 BPM, light swing (54 %), 4.091 s |
| Scale | D dorian, darkened by B flat | F sharp, chromatic scale of ancient Greece (F# G G# B, C# D D# F#) | C minor with the leading tone |
| Tune | lyre: a gallop (long, short-long) up the chord to a peak off the beat | double pipe (aulos): creeps down in semitones and springs back; on its return the figure is mirrored | Roman lute: jumps from the same low G every bar, one step higher each time, and tumbles down in short-long pairs |
| Bass | rubber bass with swung octave jumps | rolling sixteenths | a real jazz bass that joins the horns for the answers |
| Special | low trombones and tuba, frame drum, hand clappers | darbuka, kick that stumbles in threes at the end of every fourth bar | horns and bassoon answer the lute, wood, congas, off-beat strums |

- `music_only/`: the same without the narrator. `continuous/`: the pieces go on for 13 bars after the drop (about 27 s); each preview is the first 20.000 s of that file, sample for sample. `cues/`: beats, kicks and word times.
- Narrator: Kokoro bm_george, speed 1.18, 3.90 s, "one sixty-six A.D."; he ends 30 ms before the drop.
- There is no voice in the music and nothing that imitates one.

## Measured (the machine that made this cannot hear)
| | V1 | V2 | V3 | Kuru V3 | Tetanus |
|---|---|---|---|---|---|
| Strength of the one-beat pulse (1 = perfect) | 0.86 | 0.78 | 0.72 | 0.75 | 0.73 |
| Loudness of the drop / of the music under the narrator (LUFS) | -10.8 / -16.0 | -10.8 / -16.4 | -10.8 / -16.4 | | |
| True peak; peak after AAC 128k (dBFS) | -2.3; -1.6 | -2.9; -0.3 | -2.3; -1.2 | | |
| Grit (house guide: below -20.5) | -22.4 | -20.6 | -21.7 | -22.5 | |
| Holes in the music | none | none | none | | |
| Voices heard by a listener network | none | none | none | | |
| A speech recogniser writes down the line (plain, phone speaker) | word for word | word for word | word for word | | |

With heavy street noise added, the recogniser loses "ancient Rome" in V3 only.

## Rebuild
`cd source && python3 render.py` (needs only `../samples` and `../narration`; `--tmp DIR` for drafts, `GALEN_BARS=10` for speed; a rebuild of V3 from the pack alone differed by -133 dB). `gal.py` instruments and desk; `v1_imperial.py`, `v2_fever.py`, `v3_falling.py` the scores. Checks: `check.py`, `clash.py`, `gaps.py`, `phone.py`, `words_heard.py`, `ears.py`, `check_music_preview.py`.
