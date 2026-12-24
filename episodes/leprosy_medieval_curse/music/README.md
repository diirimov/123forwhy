# LEPROSY: The Medieval Curse. Three soundtracks to choose from

Phase 1, music only (`../BRIEF_MUSIC.md`). Three complete songs of exactly 60.000 s, 48 kHz / 24-bit stereo, all at -12.2 LUFS so that none wins by being louder. No narration is in the files.
**Approved by the owner on 2026-12-24: V1, The Cursed Dance (`LEPROSY_V1_THE_CURSED_DANCE.wav`, md5 5490557f08ac105288986bf46480b046). It is locked.** V2 and V3 stay here as they are.

| File | BPM | Key | The idea |
|---|---|---|---|
| `LEPROSY_V1_THE_CURSED_DANCE.wav` | 134 | F sharp minor | Gothic dance/EDM. Organ, fiddle and saws play an estampie; the note G ("the curse") keeps breaking into it; the leper's bell rings in rhythm |
| `LEPROSY_V2_THE_FORGOTTEN_VILLAGE.wav` | 138 | B minor (phrygian) | Dark medieval techno. The tune is a hocket: one melody cut between a lyre on the left and a psaltery on the right; rubber bass; a real choir in the gaps |
| `LEPROSY_V3_THE_OUTCAST.wav` | 132 | C dorian | Medieval folk house, swung. A wooden pipe that never plays on the first beat; hands, skins, zither, warm house bass; the leper's wooden clapper |

## The tunes (16 steps per bar)
```
V1  F# - - C# - . F# - G# - A - G# - - .  |  E - - B - . E - F# - G# - F# - - .  |  ...  second ending:  A - G# F# - . G - B - E# - F# - - .
V2  B . F# B . E D - B . F# B . D C -     |  B . F# B . E D - C . D C . B A -    |  B . F# B . G F# - B . F# B . E D -  |  C . G C . E D - C . A C . G F# -
V3  . . C D G - Eb D . . Bb C . . G -     |  . . C D G - F Eb . . D Bb - - . .   |  . . Eb F Bb - G F . . D Eb . . C -  |  . . D C Bb - A Bb . . C - - - . .
```
Every written part is in `NOTATION.txt`.

## What happens when
| V1 | | V2 | | V3 | |
|---|---|---|---|---|---|
| 0.00 | plucked tune, kick, bass, claps | 0.00 | hocket, rubber bass, frame drums | 0.00 | zither, lute, harp, hands, skins, bass |
| **5.37** | **drop:** organ, fiddle, saws | **5.22** | **drop:** full drums, choir | **5.45** | **drop:** the pipe |
| 12.54 | violins join | 15.65 | a vielle sings over it | 12.73 | second half of the tune |
| 19.70 | running fiddle, band answers in 3 + 3 + 3, bell line | 22.61 | one player is gone, the bass knocks in his place | 20.00 | drums and hands talk to the pipe |
| 26.87 | dark: low strings call, high violin answers | **29.57** | **drop 2:** bows, ride | 23.64 | second pipe a fourth below (organum) |
| **34.03** | **drop 2:** countermelody, brass | 36.52 | the players change places | 30.91 | a vielle weeps, the dance goes on |
| 48.36 | peak: tune and runs together, a step higher every bar | 43.48 | everything a fourth higher | **41.82** | **drop 2:** fiddles |
| 55.52 | highest note, home | 50.43 | home, new vielle line | 49.09 | peak, three octaves; 56.36 home |
| 59.10 | last chord, the bell twice | 59.13 | last chord, one player alone | 59.09 | last chord, the clapper twice |

The last beat of every file runs straight into its first beat, so a looping video keeps dancing.

**Beat maps:** `beatmaps/*_BEATMAP.json` (every beat, downbeat, section, cue, kick and note with its time) and `*_BEATMAP.csv` (one line per beat with section and event).

## Room for the opening line
"In medieval Europe, one disease could cost you your face, your family, and your home." was tested with the channel's narrator (Kokoro bm_george, speed 1.05 to 1.15): it starts at 0.12 s and ends 0.04 to 0.16 s before
each drop. Until then the tune is only plucked and the pads are silent, while kick, bass and percussion play fully. In V1 two hits sit in the pauses after "your face" (3.58 s) and "your family" (4.48 s). The film mix will want the usual duck of about 4 dB.

## 15 seconds
There is no ending there. 15.0 s falls inside bar 9 of each song, in the middle of a phrase; the loudness of the two seconds before and after differs by 0.4 dB at most.

## Checks (`QC_REPORT.txt`, `source/`)
These are measurements, a classifier, a listener model and score reading. **The machine that made the files cannot hear; the ear test is the owner's.**

| | V1 | V2 | V3 | approved earlier tracks |
|---|---|---|---|---|
| Low end between the kicks against on them, drop 1 / drop 2 | -3.6 / -3.8 dB | -2.4 / -2.4 | -3.9 / -4.6 | -1.4 to -4.0 |
| One-beat pulse | .80 | .80 | .77 | .63 to .90 |
| Quietest bar after the drop against the median bar | -0.7 LU | -0.7 | -0.4 | |
| Loss on a phone speaker / in mono | -4.5 / -0.25 LU | -4.5 / -0.26 | -5.1 / -0.21 | -3.0 to -8.3 / -0.1 to -0.3 |
| True peak, WAV / after 128k AAC | -2.5 / -1.8 dB | -2.5 / -0.5 | -2.9 / -0.4 | |
| Grit, median (house limit about -21) | -23.0 dB | -23.8 | -24.3 | |
| Listener model: "makes you dance" minus "background music", five places | +0.6 to +2.8 | +2.3 to +4.3 | +0.6 to +6.0 | -16.5 to -0.3 |

- The listener model (MusicCoCa) also helped to set the faders, so it flatters these three. It is a direction finder, not proof.
- A transcription network that does not know the score finds 82 to 100 % of the written tune in every section (100 % in V1's peak, where a running fiddle plays against it on purpose).
- An independent reviewer read the scores twice. The first draft of V3 began like "Bella ciao", V2 had a semitone clash and the three basses were too alike: all rewritten. The comparison with known tunes is from memory, not from a database.
- The kick is tuned to the key in all three (F sharp, F sharp, G).
- Renders are repeatable: V2 rendered twice gives the same file, bit for bit.

## Rebuild
```bash
pip install numpy scipy soundfile numba pyloudnorm
cd source && python3 render.py v1 v2 v3        # about 90 s; needs only ../samples
```
`song_v1.py` `song_v2.py` `song_v3.py` are the scores and mixes, `lep.py` the new players, the rest is a frozen copy of the studio of the previous episode (nothing outside this folder was changed). Recordings and licences: `samples/README.md`.
**V2 needs the CC BY credit line given there.**
