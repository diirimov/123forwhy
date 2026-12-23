# THE WEREWOLF MEDICINE: three disco-horror hook demos

Stage 1, music only (`../../BRIEF_MUSIC.md`). **Waiting for the user's selection.** No full track, narration or animation exists.

| File (48 kHz, 24-bit stereo) | BPM | Key | Length | Vibe |
|---|---|---|---|---|
| `WEREWOLF_V1_LULLABY_GONE_WRONG.wav` | 124 | C minor | 17.0 s | a music-box lullaby on a disco floor that keeps stopping on the wrong note |
| `WEREWOLF_V2_SIDE_EFFECTS.wav` | 132 | F sharp minor | 16.2 s | breaking news on a dance floor: tense strings, a sequencer bass and horns that never sit down |
| `WEREWOLF_V3_MALA_MEDICINA.wav` | 128 | D minor / A Phrygian dominant | 16.6 s | a nylon guitar, flamenco hand claps and a slinky bass: elegant, Spanish, up to no good |

Recommended for virality: **V1**. All three are at -12.5 LUFS through the same master, so they compare fairly. No voices of any kind.

Common plan: tune and groove from the first sample; bars 1-2 leave room for the locked line "In Spain, a medicine made babies grow hair all
over their bodies." (17 syllables, about 3 to 3.8 s at the channel narrator's usual pace); a one-beat stop; the main groove on bar 3.
**The sprout** is the episode's own device: a quick run that grows out of the end of a phrase, made to be synced to growing hair.
Every sprout, stop and hit is in `cues/*_BEATS.json` (`moves`, `cues`, `sections`). `NOTATION.txt` shows all parts.

## V1, Lullaby Gone Wrong
```
Cm  G . . Eb . . G . C' . . B - - - -   |  Fm  F . . Ab . . F .  G7  G - - - [sprout]
Ab  Ab . . Eb . . Ab . Eb' . . D' . . C' .   |  Db  Db' . . Ab . . Db' .  G7  D' . . B - - - -
```
| Time | |
|---|---|
| 0.00 | music box, octave disco bass, open hats, a baby's rattle, patty-cake claps |
| 3.39 | everybody stops and somebody winds the box up |
| 3.87 | **main groove**: soft synth and pizzicato hum the tune along, snare |
| 7.74 | a false smile (A flat major), strings |
| 11.61 | overgrown: a toy piano plucks little hairs around every note, violins sing the plain tune |
| 15.48 | final hit, then the spring runs down on the wrong note |

## V2, Side Effects
```
F#m G F#m  C#C# F# . . E#F# . A . . G . . F# .   |  F#m G  C#C# F# . . E#F# . D' . . B . . [tablets rattle]
```
| Time | |
|---|---|
| 0.00 | string riff, 16th-note sequencer bass, nervous arpeggio (three notes over four beats), teletype |
| 3.18 | the band is cut off: tablets in a bottle, a tremolo, a rip |
| 3.64 | **main groove**: horn section, snare, clavinet, timpani |
| 7.27 | the whole riff jumps up a minor third |
| 10.91 | riff in three octaves, filter wide open |
| 12.73 | a step higher every beat, A B C C# |
| 14.55 | lands on D instead of home; the teletype types a last word |

## V3, Mala Medicina
```
Dm  D . . E F E D .   C  C . . G' E D C .   |  Bb  Bb . . C D F . .   A7  E - - - [low strings: A Bb C# E]
```
| Time | |
|---|---|
| 0.00 | nylon guitar, slow tresillo bass, cajon, muffled palmas |
| 3.28 | rasgueado and castanet roll |
| 3.75 | **main groove**: second guitar, castanets, chops |
| 7.50 | tablao: guitar, bright palmas, cajon, bass and kick alone |
| 11.25 | everything slams back: octave disco bass, trumpet and strings on the tune |
| 15.00 | A major with a B flat in it; two dry claps |

## Measurements (`qa_report.txt`, same meters for all)
| | Low end between the kicks vs on them | Tune clarity | Harsh 3-8 k | Beat strength (mid band) | Speech over the opening, index with a 3 dB duck |
|---|---|---|---|---|---|
| Kuru V3 | -2.1 dB | 15.0 | -21.8 | .74 | |
| Dancing Plague | -3.6 | 15.9 | -19.1 | .59 | |
| Stockholm Criminal Disco | -3.0 | 11.0 | -20.2 | .66 | .71 |
| **V1** | -2.3 | 13.2 | -21.1 | .67 | .69 |
| **V2** | -2.6 | 12.7 | -20.3 | .71 | .64 |
| **V3** | -3.2 | 13.5 | -19.7 | .51 | .66 |

True peak at most -2.36 dBTP, and -1.35 dBFS after 128 kbit AAC. A transcription network that hears only the finished mix finds every written
lead note in all three. Against 84 melodic lines stored on six branches (all of `production`, five December episodes) no hook shares more than 3
consecutive steps; between the three, 1. The speech test used an old episode's narration as a stand-in.

An independent reviewer read the scores twice, without hearing them. The first drafts changed because of it: V1 had the chord loop, key and tempo
of a famous 1983 synth-pop hit and the outline of a famous lullaby; V3's tune was a plain falling sequence; the three shared one form;
several bass notes led to the wrong chord.

**Weak spots, plainly.** Nobody has listened: the machine that made these files cannot hear, so the ear test is the user's. V2 is the least
hummable. V3's beat is the loosest of the three (the bass pulls against the kick on purpose).

## Files and rebuild
`source/wm_v1.py` `wm_v2.py` `wm_v3.py` are the scores and mixes, `wm_inst.py` the instruments, `wm_play.py` the grid, `wm_samp.py` the samples, `gains_*.json`
the balance; the rest is the shared hook engine of the recent episodes. All recordings are CC0 and packed in `../samples/`.
```bash
cd source; python3 render_wm.py 1 2 3 --out ..             # same bytes every time; add --stems for all layers (61 MB)
```
Needs `numpy scipy soundfile pyloudnorm numba mido` (QA also `librosa onnxruntime` and ffmpeg).
