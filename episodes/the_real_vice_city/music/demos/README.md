# THE REAL VICE CITY: three 15-second music demos

Stage 1, music only (`../../BRIEF_MUSIC.md`). **Waiting for the user's selection.** 48 kHz, 24-bit stereo, 15.8 s with the last ring, all at -12.5 LUFS so that none wins by being louder. No narration in the files.

| File | BPM, key | Drop | The idea |
|---|---|---|---|
| `THE_REAL_VICE_CITY_A.wav` Pink Neon | 134, E minor | 4.48 s | a skyline tune: two windows that never change, a third light that sinks floor by floor and starts to chatter |
| `THE_REAL_VICE_CITY_B.wav` Nobody Saw Nothing | 130 swung, C minor | 4.62 s | a tenor sax asks the same sly question; every time somebody else answers |
| `THE_REAL_VICE_CITY_C.wav` High Noon on Ocean Drive | 138, D minor | 4.35 s | they were called cowboys, so they get their western: it rides into Little Havana and becomes Latin disco |

## The tunes (16 steps per bar)
```
A  E . . B . . F# - - - - E D . B .  |  E . . B . . E . E D E . B . G .  |  A . C E - - D . D C D . B . A .  |  E . . B . . C . C B C# . D# . F# .
B  C . . Eb . D C A - -              |  C . . Eb . F Gb F Eb . C .       (last time: C . . Eb . D C A' - -, a leap up instead of down)
C  D . . A D . C . F - - - - - D C   |  D . . B D . E . G - - - - - F E  |  D . . Bb D . F . A - - - - - G F  |  E . . C# E . G . F . E . A - - -
```
`NOTATION.txt` has every written part, `cues/*_BEATS.json` every beat, kick, note and event with its time.

## What happens when
| | A | B | C |
|---|---|---|---|
| 0.0 | tune, bass, kick, sequencer | the motif in unison, finger snaps | whistle, Gretsch, gallop, whip |
| before the drop | 3.58 electronic toms, the lead climbs | 4.15 bass run, toms | 3.48 timbales, trumpets climb |
| **drop** | **4.48** gated snare, polysynth brass, guitar | **4.62** full band, brass answers 5.9 | **4.35** trumpets in thirds, Cuban piano, congas |
| turn | 9.85 F major, the wrong address | 9.46 wah guitar; 11.3 everybody freezes for a quarter of a second | 11.30 stand-off: whip, silence, spurs |
| climax | 11.64 a third higher, strings join | 12.00 the leap to high A | 12.17 everybody, highest note |
| end | 14.33 the light stays on | 14.77 last hit | 14.78 last chord, then the whip |

## What was kept from the supplied track
Only traits, no notes: the bass that jumps an octave between the kicks and the chord a semitone above home (A, C), the brass attitude (B, C), the chase energy (C).

## Checks (measurements, not a listening test: the machine that made these files cannot hear)
| | A | B | C | supplied track / approved December demos |
|---|---|---|---|---|
| One-beat pulse | .85 | .53 | .80 | .59 / .59 to .64 |
| Low end between the kicks vs on them, dB | -3.2 | -4.8 | -4.0 | -4.0 / -2.7 to -3.4 |
| 3-8 kHz vs whole, dB (higher = harsher) | -21.0 | -17.8 | -18.9 | -15.4 / -19.5 to -21.4 |
| Lift of the drop, LU | 1.9 | 1.8 | 1.9 | |
| Tune found by a transcription network | 100 % | 100 % | 100 % | |
| Listener model (`ears.py`, "makes you dance" minus "background music") | +2.2 | 0.0 | -6.3 | -2.1 / -7.1 to +4.8 |

The locked line takes 4.15 s in the channel narrator's voice (Kokoro bm_george, speed 1.1) and ends at 4.27 s, before every drop (`voicetest.py`). It will need the usual 5 dB duck.

An independent reviewer read the scores twice. The first draft of C contained "Bella ciao" and B opened like Herbie Hancock's "Chameleon"; both were rewritten, with some fifteen clashing notes and A's bass. The second reading found no known
tune close enough to matter; its corrections are in, but were not read a third time. The comparison is from memory, not from a database.

`hear.py` (a sound classifier on every stem) caught three things worth remembering: the Gretsch files had been damaged by git's line-ending conversion and were noise ("explosion"), an alto sax pushed high was heard as a car horn (a tenor in its own
register is heard as a saxophone), and distortion plus short stops turned the guitar into a trombone.

## Rebuild
```bash
pip install numpy scipy soundfile numba pyloudnorm
cd source && python3 render.py a b c        # the same files bit for bit; needs only ../samples and ../parts
```
`song_a.py` `song_b.py` `song_c.py` are the scores and mixes, `vice.py` the players, `band.py` `tiny.py` `samp.py` `studio.py` `surge.py` `dsp.py` `synthcore.py` the studio of the December episodes. For new notes see `../samples/README.md`.
