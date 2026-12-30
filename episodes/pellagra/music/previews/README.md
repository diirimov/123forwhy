# Pellagra: three 15-second music previews

48 kHz, 24-bit stereo, exactly 15.000 s, each a plain cut out of a longer piece at full energy (`continuous/`, about 25 s). No fade, no ending. Status: **waiting for the user's choice**.

| File | BPM, key | Idea | Voice | Drop |
|---|---|---|---|---|
| `PELLAGRA_V1_CORNFIELDS.wav` | 132, G minor (mountain mode, stray D flat) | five banjo notes, B flat-G-F-G-D (3+3+2+2); the village answers with its boots; fiddle and banjo reply together | 0.04-3.61 s | 3.636 s |
| `PELLAGRA_V2_DEVILS_BARN_DANCE.wav` | 136, E minor with B flat | two stamps on E, a leap to the tritone, a tumble down; fiddle low for four bars, then an octave up; banjo, growling bass and high fiddle interrupt | 0.05-3.50 s | 3.529 s |
| `PELLAGRA_V3_MISSISSIPPI_FEVER.wav` | 134, F sharp blues, one chord | bottleneck guitar calls for a bar, harmonica cries back for a bar; bass rolls on every sixteenth; feet and drums in 3+3+2 | 0.02-3.55 s | 3.582 s |

Also here: `*_MUSIC_ONLY.wav`, `cues/` (beat maps, JSON and CSV), `narration/`, `samples/` (only the recordings really played), `source/`. `stems/` and `continuous/` are rebuilt by the render and not committed.

## Checks (`source/`)
| | V1 | V2 | V3 |
|---|---|---|---|
| Loudness / true peak | -10.9 LUFS / -2.3 dBTP | -10.6 / -2.3 | -11.0 / -2.3 |
| Voice above the music (`qa.py`) | 4.9 LU | 4.9 LU | 4.7 LU |
| Line recognised, plain and through a phone speaker (`words_heard.py`) | all words | all words | all words |
| Grit, median (`grit_check.py`; warning above about -21) | -22.3 dB | -23.0 | -22.1 |
| Clicks, clipped samples | 0, 0 | 0, 0 | 0, 0 |
| Listener model, dance minus background (`ears.py`; Kuru -7.8, Tetanus -10.9) | +3.5 | +5.6 | +6.2 |

These are measurements and classifier models, not ears; the listener score is only a rough comparison. With loud street noise the recogniser loses the first word "In" and misreads a small word or two in V1 and V3.
Weak spots: in the sound classifier V3's harmonica is as often called a horn as a harmonica, and the slide guitar a banjo as often as a guitar (both are real recordings). V2's bar 4 has one passing semitone rub (C over B), kept.

## Sound sources
Real recordings, CC0 / public domain: banjo (ganjo), archtop and electric guitar, double bass, violin (VSCO 2), Special 20 harmonica (VCSL), body percussion, boots, drums. Kick and bass are synthesised.
Narrator: Kokoro `bm_george`; only the first word is stretched (it lasted 60 ms). The music engine is a frozen copy of the Aachen 1374 one.

## Rebuild
`cd source && python3 render.py v1` (or v2, v3; no argument = all three, two to three minutes).
