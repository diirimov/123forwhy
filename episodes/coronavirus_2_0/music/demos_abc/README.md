# CORONAVIRUS 2.0: three music demos

48 kHz, 24-bit stereo, 15.000 s each, all at -12.5 LUFS so that none wins by being louder. **Instrumental: no narration in the files, no voices anywhere.**

| File | BPM, key | Lead | Accent after the hook | The idea |
|---|---|---|---|---|
| `CORONAVIRUS_2_0_A.wav` THE SNEEZE | 134, D minor | clarinet | 4.25 s | the tune is a sneeze: "ah, ah, CHOO", bigger every time, and the fourth one is tiny |
| `CORONAVIRUS_2_0_B.wav` AGAIN | 140, E minor / D major | alto sax fused with a gliding synth | 3.43 s | "here we go a-GAIN" over four chords that never come to rest |
| `CORONAVIRUS_2_0_C.wav` THE HEADLINE | 132, F minor, swung | trumpet and trombone with a plunger mute | 3.64 s | the horns read the headline aloud, one note per syllable |

## The tunes (16 steps per bar)
```
A  upbeat  A . . A . .   |  F . . E . . D . C# . A . . A . .  |  G . . F . . E . D . A . . A . .  |  Bb . . A . . G . F . G . . G . .  |  (nothing) F E D C# . D
B  . . B . D E . . E . F# - - -  |  . . B . D E . . D . C# - - -  |  . . B . D E . . G . A - - - - -  |  - - . F# . . E . D# . . B - - -
C  CHI  na  just DROPPED          co-  |  RO . . na VI . rus . TWO . POINT . OH
   F .  Eb . F . f(octave down) - Ab   |  Bb . . Bb B . C .   Eb . C .     F - -             (B part a third higher, ending E C G)
```

## What happens when
| | A | B | C |
|---|---|---|---|
| 0.00 | "ah ... ah", then two sneezes (0.67, 2.46) | chord, and the singer comes in late | the horns read the headline, quietly |
| before the accent | 3.48 the band holds its breath: "ah ... ah" | 3.00 toms | 2.73 / 2.95 / 3.18 TWO - POINT - OH |
| **accent, full groove** | **4.25, the big sneeze** | **3.43** | **3.64** |
| later | 6.04 everybody ducks, a tiny one; 7.84 the tune again with full band | 7.95 the leap to A, a second voice joins | 7.27 B part; 10.91 headline again, everybody |
| final hit | 14.10 | 13.71 | 14.09 |

The three floors: A gallops in octaves with wooden blocks in threes; B is a 16th-note sequencer bass between machine kicks; C is a swung slap-style bass that drops an octave together with the tune.

## Measurements
| | A | B | C | four demos approved this month |
|---|---|---|---|---|
| Low end between the kicks vs on them, dB | -3.7 | -3.7 | -3.0 | -2.8 to -4.0 |
| Lead over the rest of the band on a phone speaker (400-4000 Hz), dB | +2.7 | +4.2 | +3.1 | |
| Tune notes that are the strongest pitch above B3 in the finished mix / among the top three | 84 / 100 % | 95 / 100 % | 81 / 96 % | |
| Lift of the full groove over the first bars, LU | 1.4 | 1.2 | 1.4 | |
| 3-8 kHz vs whole, dB (higher = harsher) | -19.6 | -21.0 | -19.8 | -15.7 to -21.4 |
| Grit, dB (house limit about -21) | -23.2 | -23.4 | -21.7 | |
| Listener model (`ears.py`), whole file | +0.5 | +2.5 | -2.6 | -7.1 to +4.8 |
| True peak: WAV / after 128k AAC, dB | -2.7 / -2.3 | -2.6 / -2.2 | -2.8 / -2.4 | |

**Plainly:** these are measurements, not a listening test. The machine that made these files cannot hear, so the ear test is the user's.

C first read -19.8 dB on the grit meter (the muted trumpet). The house `degrit()` on that one track and a rounder top fixed it.

An independent reviewer read the scores twice. First reading: a semitone clash on B's title accent, a weak dominant in C, a drum fill over A's joke, weak endings in A and B; all changed. It also noticed that B's first contour
moved like "Never Gonna Give You Up" (other intervals and rhythm), so B's phrase was rewritten. Second reading: two held chord notes corrected (not read a third time), and no known tune it could name in any of the three. That is from memory, not a database search.
It advised one comparison by ear before release: C against "Pick Up the Pieces", also funk brass in F minor, whose notes it could not verify.

## Sources
Real recordings, all CC0: VSCO 2 CE (clarinet, trumpets, trombones, bassoon, strings), Karoryfer weresax (alto sax), growlybass, black-and-blue-basses, emilyguitar, bigcat cello, Virtuosity Drums, VCSL (harmonica as squeeze-box, clavinet,
percussion), body percussion, FreePats world percussion. Synthesised: kick body, sub, claps and hats of B, and B's bass, synth lead, stabs and string machine (Surge XT, stored in `parts/`).

## Rebuild
```bash
pip install numpy scipy soundfile numba pyloudnorm
cd source && python3 render.py a b c        # bit-identical; needs only ../samples and ../parts
```
`song_a.py` `song_b.py` `song_c.py` are the scores and mixes, `corona.py` the players of this episode, the rest is the house band (from SYPHILIS - THE GREAT IMITATOR). `check.sh` runs every meter; `NOTATION.txt` shows the written parts;
`cues/*.json` holds every beat, kick, note and event with its time.
