# THE DEADLY BLUE POWDER: three 15-second music previews

Stage 1, music only (`../../BRIEF_MUSIC.md`). **Waiting for the user's selection.** No full track and no animation exists.
All three are exactly 15.000 s, 48 kHz / 24-bit stereo, at the same loudness (-12.5 LUFS), so none wins by being louder. MP3 (320 kbit/s) beside each WAV.

| File | Tempo, key | The groove | The hook |
|---|---|---|---|
| `GOIANIA_V1_RADIOACTIVE_FUNK` | 132, A minor + D sharp | tamborzao: kick 0 8 10, "tcha" 3 6 12, bass bouncing on 0 3 6 8 10 14 | a woman's cut-up voice sings the drum's own rhythm: "lha, lha, BRI-LHA, BRI-LHA" (*brilha*, it shines), and answers "a-ZUL!" (blue) |
| `GOIANIA_V2_BLUE_TEMPTATION` | 128, C minor | four on the floor, rolling 16th bass, surdo, pandeiro, congas, tamborim and timbale parts | struck and bowed glass: a reach up, then a swing down, over a floor that sinks C, A, A flat, G |
| `GOIANIA_V3_CESIUM_137` | 136, G sharp minor | baiao kick 0 3 6, 8 11 14, tuned toms, elastic bass | scale degrees **1, 3, 7** on the 1st, 3rd and 7th sixteenth; the seventh resolves only on the last hit |

## The tunes (16 steps per bar)
```
V1  Am  A . . E . . F . D# . E . G - - -   | "a-ZUL ZUL ZUL ZUL"  |  F  A . . E . . F . D# . E . A - - -  |  E  B . . C . . G# [stop: "brilha", the counter runs away]
V2  Cm9 G . . Eb - - - C . . F - - - D .   |  F9/A  G . . Eb - - - C . . Eb - - - C .  |  Abmaj7  G . . Eb - - - C . . G - - - - -  |  G7b9  F . . D - - - B . . Ab . G - - .
V3  G#m G# . B - - - Fx . D# - - . . . . .  |  G# . B - - - D# . C# . . A# [stop: detector]  |  DROP  G# . B - - - Fx . G# . B - - - D# .
```

## What happens when
| | V1 | V2 | V3 |
|---|---|---|---|
| 0.00 | full beat, bass and the voice hook | full groove, bass and the glass tune | full beat, riff, crowd to come |
| Turn | 1.8 the voice answers "a-ZUL" · **6.4 everything stops: "brilha", the counter speeds up** | 7.0 one kick is missing, violins run up, "azul" | **2.65 the band hits twice, only the detector is left** |
| Lift | **7.27 drop**: second voice, chords, open hats, crowd "ZUL!" | **7.50 chorus**: strings, vibraphone, second voice | **3.53 drop 1** · 7.06 the drums take over · **8.82 drop 2** |
| End | 14.55 last hit | 14.4 resolves to C minor and loops without a seam | 14.12 last hit, home on G sharp |

`cues/*_BEATS.json` has every beat, kick, note, word and event; `stems/` has kick, bass, drums, hook, voice, space and the premaster.

## How it was made
- **Rhythm first.** Drums and bass were built and measured alone before any melody was allowed in.
- **Synthesisers:** Surge XT, a studio synthesiser, with sounds programmed for these three tracks (no factory presets), performed with timing, velocity and pitch bends.
- **Real recordings:** congas, bongo, tambourine, agogo, toms, shakers, claps, violins, vibraphone and a real woman's voice (no voice model). Some stand in for instruments that were not in the library: a steel-string guitar pitched up plays the cavaquinho part, a 22-inch tom the surdo, a high bongo the tamborim, a snare drum without its wires the timbales.
- **The low end:** each bass note under a kick starts in the phase that adds to the kick instead of cancelling it.
- **The Geiger counter** plays the ghost notes of the groove and the rolls before the drops.

## Measurements
| | V1 | V2 | V3 | For comparison |
|---|---|---|---|---|
| Low end between the beats vs on them | -1.4 dB | -3.5 dB | -1.1 dB (its kick itself plays off the beat) | Kuru V3 -2.5 to -3.1, Dancing Plague -1.5 |
| One-beat pulse (onset autocorrelation) | 0.52 | 0.68 | 0.74 | earlier notes: approved tracks 0.48 to 0.82 |
| Loudest section | the drop | the chorus | drop 2 | |
| On a small speaker (above 350 Hz) | -4.9 LU | -5.7 LU | -5.7 LU | |
| Mono loss | 0.1 LU | 0.1 LU | 0.1 LU | |
| True peak: WAV / after 128 kbit AAC | -3.1 / -0.1 dBTP | -3.3 / -2.7 | -3.1 / -1.7 | below 0 = no clipping on upload |

Every lead note sounds within a few cents of the written pitch (`pitchcheck.py`); the semitone overlaps left (`clash.py`) are intended chord colours.

MusicCoCa ("ears") compares the audio with descriptions such as "makes you want to dance" and "background music for a video". It helped to pick the lead sounds, so it flatters these three:
it is a direction finder only.

**Plainly:** these are measurements, not a listening test. The machine that made these files cannot hear, so the ear test is the user's.

## The review
An independent reviewer read the scores. The first draft of V2 opened like *Manhã de Carnaval*, the three basses were nearly one riff, V3 had a hollow bar and V1 had wrong notes against its chords. All of
that was rewritten. A second look at the new scores found no known tune in any of the three and no wrong bass notes; its last small corrections are in. The comparison with known tunes is from memory, not from a database.

## Rebuild
```bash
pip install numpy scipy soundfile numba pyloudnorm praat-parselmouth
cd source && ./deliver.sh          # same audio every time; needs ffmpeg for the MP3s
```
`powder_v1.py` `powder_v2.py` `powder_v3.py` are the scores, `rig.py` the desk, `chops.py` the voice, `surge.py` the synthesiser, `samp.py` the recordings. `qa.py`, `pitchcheck.py`, `clash.py`, `taste.py`, `ears.py`
measure. `setup.sh` is needed only to change a synthesiser part.
