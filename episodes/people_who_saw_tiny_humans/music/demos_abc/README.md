# THE PEOPLE WHO SAW TINY HUMANS: three music demos (A, B, C)

Stage 1, music only (`../../BRIEF_MUSIC.md`). **Waiting for the user's selection.** No full track and no animation exists.

| File (48 kHz, 24-bit stereo, -12.5 LUFS, loops without a seam) | BPM | Key | Length | Full groove | In one line |
|---|---|---|---|---|---|
| `THE_PEOPLE_WHO_SAW_TINY_HUMANS_A.wav` ONE CLAP TOO MANY | 124 | F sharp minor | 15.48 s | 3.87 s | horror disco: a tune inside three semitones, and a clapping game with something that should not be there |
| `THE_PEOPLE_WHO_SAW_TINY_HUMANS_B.wav` STILL ASLEEP | 120 | A minor, falling | 16.00 s | 4.00 s | night disco: a staircase that only goes down and never gets lower |
| `THE_PEOPLE_WHO_SAW_TINY_HUMANS_C.wav` THE TABLECLOTH TANGO | 128 | C minor | 15.00 s | 3.75 s | tango disco: something grows from a semitone to the size of an octave |

The hook plays from the first sample. Bars 1-2 sit 1.5-2 LU lower for the locked line (channel narrator, Kokoro `bm_george`, en-gb, speed 1.05: 3.56 s); the groove enters
right after it. **The files contain no narration.**

## The size trick
A smaller creature is not a higher note: its whole body shrinks. The tiny ones are the same piano, chimes and strings as the big ones, taken from an octave below and played back twice
as fast (`tiny.py`), so hammer, wood and decay shrink with the pitch. They are dry and close while the band is in a room, and they never answer twice from the same place.

## A, One Clap Too Many (horror disco)
```
D . D C . . C# .  D . D C . . C# .  |  D . D F . . C# .  C - - - [tiny: D D C C#]      F#m | Dm9 | F#m | Dm9 C#7b9
```
The tune lives in three neighbouring semitones and never puts them in the order the ear wants. The C that sounds wrong over F sharp minor is at home in D minor: the chord moves, not the tune.

| Time | |
|---|---|
| 0.00 | tune on an old upright and clavinet, bass, kick |
| 2.90 | the wrong note is held: it stares. 3.39 the band stops, the tiny ones play the tune twice as fast |
| **3.87** | **full groove**: strings, guitar, trombones, live kit |
| 7.74 | clapping game: the bass claps a rhythm, tiny hands clap it back in perfect time |
| 10.65 | everybody freezes; 11.13 in the silence they clap once more, all as one |
| 11.61 | the tune at full size, and now they play it with you |
| 14.52 | final hit; they have the last word |

## B, Still Asleep (surreal night disco)
```
G - - F  D - - E  |  E - - D  B - - C#  |  Db - - Cb  Ab - - Bb  |  Bb - - Ab  F - - G  |  G ...      Am9 | F#m9 | Ebm9 | Cm9 | Am9
```
Every chord is a minor third lower than the last, and the last note of each bar is the first of the next, so after four steps down you stand where you began. The tune sounds in three octaves
whose loudness depends only on height (Shepard's illusion): it falls for ever and never gets lower. The floor counts four, the dream counts six.

| Time | |
|---|---|
| 0.00 | flute and a glass voice, vibraphone drops, finger snaps |
| **4.00** | **full groove**: rolling bass, congas, claps; strings climb while the tune falls |
| 8.00 | the first room again |
| 11.4 | the jerk just before sleep: the whole mix sinks |
| 12.00 | awake? the tiny ones have the tune twice as fast, over the slow one |

## C, The Tablecloth Tango (theatrical tango disco)
```
wedge  Ab g g Bb g g C g  D g g Eb g g F# g  |  cut  G - - Eb - - D -  B . . C  STOP
```
One note, G, never stops. A second voice pulls away from it: a semitone, a third, a fourth, "almost an octave", and then the full octave.

| Time | |
|---|---|
| 0.00 | solo violin and strings, squeeze-box (a real chromatic harmonica), stamping piano |
| 3.16 | dead stop; three fingernails on the table |
| **3.75** | **full groove** |
| 7.50 | violin and harmonica sing a long line together |
| 11.25 | it shrinks to a semitone; 11.9 nothing for half a second; 12.42 it grows again twice as fast |
| 14.06 | two last chords: the tune comes home, the floor does not |

`cues/*_BEATS.json` holds every beat, cue and note with its time for the animation. `NOTATION.txt` shows the written parts (B's triplets are rounded to the 16-step grid).

## Checks (measurements, not a listening test: the machine that made these files cannot hear)
| | A | B | C | approved demos of this week |
|---|---|---|---|---|
| Low end between the kicks vs on them, full-band bars, dB | -3.4 | -2.6 | -3.1 | -1.5 to -3.5 |
| Lift of the full groove over bars 1-2, LU | 1.7 | 1.4 | 1.5 | 1.2 to 1.7 |
| Speech index over the opening, 3 dB duck | .57 | .60 | .57 | .55 |
| Listener model (`ears.py`), from the full groove | -3.4 | -2.6 | -0.2 | -3.6, -2.0, +1.7 |
| Grit, dB | -21.8 | -22.6 | -21.5 | -18 to -28 |
| Loudness lost in mono, LU | 0.2 | 0.3 | 0.2 | |
| Peak after 128k AAC, dBFS | -1.6 | -1.7 | -1.3 | |

A transcription network finds 100 % of each tune in the finished mix. Tone is within about 4 dB of the approved demos in every band.
An independent reviewer read the second draft and changed it: A's bar 2 ended on the last notes of "Funkytown" at nearly the same tempo, C had a G against a G flat on a downbeat, B's bass
blurred against the tune, and several tiny sounds were cartoon-like (tiptoe pizzicato, rising chimes, a circus drum roll, a comic late clap). The revised scores were not sent to a second review.

## Rebuild
```bash
pip install numpy scipy soundfile numba pyloudnorm
cd source && python3 render.py a b c        # about 15 s; every recording needed is in ../samples
```
`song_a.py` `song_b.py` `song_c.py` are the scores and mixes, `tiny.py` the players of this episode, `band.py` `samp.py` `studio.py` `dsp.py` `synthcore.py` the band and the studio
(from THE WEREWOLF MEDICINE). `look.py` `ears.py` `ablate.py` `voice_test.py` `grit_check.py` are the checks. To add notes that need new recordings, delete `../samples/*.flac *.json`
and fetch the libraries listed in `../samples/README.md` first.
