# THE DEADLY BLUE GLOW: three disco demos

Stage 1, music only (`../../BRIEF_MUSIC.md`). **Waiting for the user's selection.** No full track and no animation exists.

| File (48 kHz, 24-bit stereo) | BPM | Key | Length | In one line |
|---|---|---|---|---|
| `THE_DEADLY_BLUE_GLOW_A.wav` BEAUTIFUL NIGHTMARE DISCO | 126 | E minor, sinking | 16.2 s | a gliding ondes and violins over chords that only ever go down, while one three-note light never changes |
| `THE_DEADLY_BLUE_GLOW_B.wav` THE COUNTER | 122 | B minor | 16.5 s | 1987 dance floor: grand-piano riff, FM bass, sax, and a Geiger counter as the drummer's partner |
| `THE_DEADLY_BLUE_GLOW_C.wav` CARNIVAL OF LIGHT | 130 | B flat major | 15.5 s | samba-disco with trumpets, flutes and a whistle; the sunniest version, with the wrong last note |

The three files carry the narrator: "People found a beautiful glowing powder. It was radioactive." (exact text). `music_only/` has the same music without the voice, plus
`*_BEATS.json` (every beat, kick, note, chord and section). After the line (4.7 s) both are sample-identical.

## The tunes (16 steps per bar)
```
A  Em   B . . E . . D# - - - - - B . G .   |  Cm   C . . Eb . . D - - - - [violins G Eb' D' G]
   Abm  Cb . . Eb . . Db - - - - - Bb . Ab .  |  Em B7  B . . E . . C - - - - - B . F# .
B  Bm A G Em C   F# . . F# . F# E . D . G . C - - -   |  C  [the counter: gaps 2 1 1 1/2 1/2 1/4 ...]  sax C - B - - - F# . B .
C  Bb6  D F Bb - - G . F - - [flutes D F G F]  |  Cm9 F13  Bb A G - - Eb . D - - [C Eb F D]  |  Bb6 Gbmaj7  D F Bb - - C . Bb - - - Ab F . Db .
```
- **A, why it is unsettling:** Em, Cm and A flat minor lie a major third apart. Each contains two of the three "glow" notes (D#, G, B) and has the third as its major seventh, so one
  unchanging figure is innocent over one chord and poisonous over the next. The long notes of the tune sink D#, D, D flat, C. The last hit expects E minor and gets C minor.
- **B, the device:** the clicks sit in the holes of the riff (steps 2 4 7 9 11), and their gaps halve like a half-life. The riff always stops on a bright C major that does not belong; it gets home to B minor only on the last hit.
- **C, why a carnival:** people in Goiania put the powder on their skin like carnival glitter. The last three notes climb A, B flat, C, and the expected D is a D flat.

## What happens when
| | A | B | C |
|---|---|---|---|
| Opening | 0.00 tune, glow, rolling bass, kick | 0.00 piano riff, bass, kit, clicks | 0.00 trumpets, bass, samba drums |
| "radioactive" | 2.71; chord has turned to C minor; one beat of held breath at 3.33 | 2.90; band out at 2.95, the counter alone | 2.68; the tune vanishes at 2.77, the samba goes on |
| **Full groove** | **3.81** | **3.93** | **3.69** |
| Change | 7.62 A flat minor | 7.87 off-beat piano, sax lines | 8.31 G flat major under the same high note |
| Late surprise | 11.43 chords fall twice as fast, tune in octaves | 11.80 the bass steals the riff; 13.77 everybody | 11.08 trumpets over bare drums; 12.92 everybody |
| Final hit | 15.24 | 15.74, the counter runs down | 14.77 |

## Measurements (`qa_report.txt`; music without the voice)
| | Low end between the kicks vs on them | Tune clarity | Harsh 3-8 k | Listener model* |
|---|---|---|---|---|
| Kuru V3 (approved) | -2.1 dB | 15.2 | -21.8 | |
| Stockholm Criminal Disco (approved) | -3.0 | 11.3 | -20.2 | |
| The King's Last Ball hook (approved) | -2.1 | 13.2 | -18.4 | 2 |
| **A** | -2.5 | 11.6 | -19.1 | 61 |
| **B** | -2.8 | 12.0 | -20.7 | 70 |
| **C** | -3.1 | 11.3 | -18.9 | 54 |

*`taste.py`: MusicCoCa similarity to "makes you want to dance", "club", "viral", "disco record" minus "background music", "game", "cinematic", "cheap midi". The faders were set with its help,
so it flatters these three, and it ranks the approved Last Ball hook lowest: a direction finder only.

Music at -12.5 LUFS, true peak at most -2.0 dBTP. Demos -11.3 to -11.4 LUFS because of the voice, true peak -1.5 dBTP, no clipping, below 0 dBFS after 128 kbit AAC. Mono loses at most 0.2 LU.
A transcription network that hears only the finished mix finds every written tune note in all three. Voice 7 to 10 dB over the music (300-3400 Hz); the music dips 6 dB there and only 2 dB below 190 Hz.

An independent reviewer read the scores once and changed them: A's last chord was the James Bond closing chord, B's riff held a nursery-rhyme cell, C's last bar had real clashes, and B and C shared one form.
The revised scores were not sent to a second review.

**Plainly:** these are measurements, not a listening test. The machine that made these files cannot hear, so the ear test is the user's.

## Rebuild
```bash
cd source && pip install numpy scipy soundfile numba pyloudnorm pedalboard
python3 render.py a b c && python3 demo.py a b c        # the samples are in ../../samples/pack; same audio every time
```
`glow_a.py` `glow_b.py` `glow_c.py` are the scores, `band.py` the instruments, `floor.py` the grid and desk, `samp.py` the samples, `demo.py` the narrator. `check.py`, `stranger.py`, `lead_level.py`, `taste.py` measure.
