# THE SPANISH FLU, round 2: three previews in the direction of the user's reference song (2026-12-27)

| | V1 BOUNCY REED | V2 HYPNOTIC BOUNCE | V3 CROOKED SMILE |
|---|---|---|---|
| File (15.000 s, 48 kHz / 24 bit stereo) | `SPANISH_FLU_V1_BOUNCY_REED.wav` | `SPANISH_FLU_V2_HYPNOTIC_BOUNCE.wav` | `SPANISH_FLU_V3_CROOKED_SMILE.wav` |
| Tempo, key, drop | 136 BPM, F minor, 3.971 s | 134 BPM, F sharp minor, 4.030 s | 138 BPM, G minor with a major third, 3.913 s |
| The tune | a yo-yo: push, long high note, drop; then the string snaps an octave up | waits for the kick, then a pick-up and a long slide up, from the same low note to another height each time (A, C, A, E) | stutters on the fifth, falls through the minor chord, slides up into the major third: a frown that turns into a grin |
| It starts on steps | 0 2 5, 8 10 13 | 2 3 6, 10 11 14 | 0 3 6 8 10 |
| Bass | off-beats, its own octave in the holes (7, 15) | off-beats on one deep note, an octave hop on 13 | off-beats with a gallop (3, 11) |

Five things play: kick, bass, clap on 2 and 4, open hat on the off-beat, one singing reed synthesizer; from bar 5 on a very quiet copy an octave higher (V3: an echo in the holes). No chords, no pads, no orchestra, no voices besides the narrator. What was learned from the reference: `REFERENCE_ANALYSIS.md`.

- `music_only/`: without the narrator. `continuous/`: the pieces go on for 12 bars after the drop; each preview is the first 15.000 s of that file, sample for sample. `cues/`: beats, kicks, word times.
- Under the narrator (Kokoro bm_george, the same take as in round 1, ends 34 ms before the drop) the reed plays alone, slowly, with long slides, over one low note.

## The tunes (16 steps per bar, a dash holds, / = slides up)
```
V1  Ab - C^- - F - - G - Bb^- - E - -  | F - Ab^- - C - - . . F - /F^- - -     (bar 4: F - Ab^- - C - - G - Bb - /E^- - -)
V2  . . F# /A- - G# - . . F# /C- - B - | . . F# /A- - G# - F#- - - - -          (bar 3: /E .. D, /C .. B; bar 4: /A .. G# F /C#)
V3  D - - D - - Bb- G - /B- - - - -    | C - - C - - A - F#- /D- - - - -        (bar 4: C - - Eb- - F#- - - F#- /A- - -)
```

## Measured (the machine that made this cannot hear)
| | V1 | V2 | V3 | the reference |
|---|---|---|---|---|
| Likeness to the reference in the ear of a music network (MusicCoCa; 1 = the same) | .88 | .83 | .84 | round 1: .78, Kuru: .69 |
| Octave bands 31 Hz to 8 kHz, dB | -14 0 -6 -10 -8 -7 -14 -18 -20 | -10 0 -6 -12 -7 -7 -16 -19 -20 | -17 0 -5 -10 -6 -7 -12 -17 -19 | -18 0 -7 -8 -8 -9 -13 -17 -18 |
| Peak over average (dB) | 10.1 | 9.3 | 10.0 | 10.2 |
| Loudness: opening with narrator / drop / music alone in the opening (LUFS) | -12.7 / -11.5 / -19.2 | -12.7 / -11.3 / -19.2 | -12.7 / -11.3 / -19.2 | |
| True peak; after AAC 128k (dBFS) | -2.5; -1.9 | -2.4; -1.8 | -2.5; -1.5 | |
| Written tune found in the finished mix | 36 of 36 | 31 of 31 | 32 of 32 | |
| Longest run of scale steps shared with the reference hook | 2 notes | 2 notes | 2 notes | |

A speech recogniser writes the line down word for word in all three: plain, on a simulated phone speaker and with street noise.

## What was changed on the way
- A second agent read the first scores: V3 had the reference hook's rhythm (seven of eight note starts), V1 only walked down a scale, two openings began with the reference's first gesture (tonic slides to the fifth), one bar of V2 leaned towards Axel F. V1, V3 and the openings were written anew (A B A C, so that the figure comes back after two bars). The final versions were compared with the reference by a script, not read again by the agent. Resemblance to other songs was judged from memory, not against a database.
- With the new tune V1 rose from 22 to 28 for "makes you want to dance" and from 13 to 23 for "catchy viral" in the listener model, "cheap midi" fell from 30 to 21.

## Rebuild
`cd source && python3 render.py` (about 60 s; needs only `../samples` and `../narration`; `--tmp DIR` for drafts, `FLU_BARS=7` for speed). `club.py` the instruments (the reed is `reed()`), `parts.py` drums and phrasing, `v1_reed.py`, `v2_hypno.py`, `v3_smile.py` the scores.
