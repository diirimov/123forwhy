# THE WEREWOLF MEDICINE: three music demos, second round (A, B, C)

Stage 1, music only (`../../BRIEF_MUSIC_V2.md`). **Waiting for the user's selection.** No full track, animation or film exists.
The first round (`../hooks/`, V1 to V3) was not approved and nothing of it is reused.

| File (48 kHz, 24-bit stereo, 15.000 s, -12.5 LUFS) | BPM | Key | In one line |
|---|---|---|---|
| `THE_WEREWOLF_MEDICINE_A.wav` | 126 | E minor | **Nightmare disco.** A ghostly gliding lead climbs, holds, shudders and sags; every bar the peak is a semitone lower |
| `THE_WEREWOLF_MEDICINE_B.wav` | 112, swung | B flat blues | **Werewolf funk.** A real alto sax howls, the whole pack answers |
| `THE_WEREWOLF_MEDICINE_C.wav` | 130 | G major to G minor | **Sunny Latin disco that gets poisoned.** Piano and trumpets; the last time, two notes of the tune are flattened |

In all three the tune, kick and bass start on the first sample, bars 1-2 sit about 1.5 LU lower for the locked line, and the full groove enters just after it:
the line by the channel's narrator (Kokoro `bm_george`, en-gb, speed 1.1) lasts 4.1 s, the groove enters at 4.29 / 4.29 / 4.15 s. The demos contain no narration.

## A, nightmare disco
```
G B | E - - - F E D# -  (band: E . D# E)  G C | Eb - - - E Eb D -  ...  G Bb | D - - - Eb D C# -  ...  F# A | C - - - Db C B - - -
```
Em, Cm, Gm, F#dim: chords that share a note but no key, over the first note of the tune, G, that refuses to move. Rock-solid octave bass, disco guitar, organ and trombones.

| Time | |
|---|---|
| 0.00 | tune, kick, octave bass |
| 3.81 | stop: string run, toms |
| 4.29 | **full groove** |
| 10.95 | short break: claps, one long sagging note, strings crawl upwards (made for growing hair) |
| 11.90 | the whole tune squeezed into one bar of 16ths |
| 13.81 | last hit, the ghost falls away |

## B, werewolf funk
```
HOWL (Bb) . . . Bb . Bb' Ab . E F -   |   HOWL (Db) . . . F . Eb Db . B Bb -
```
| Time | |
|---|---|
| 0.00 | first howl; 1.07 the pack asks, the bass climbs to meet it |
| 2.14 | second howl, higher; 3.21 the reply |
| 4.29 | **full groove**, the howl gets company |
| 8.57 | three short howls, each higher; 10.2 everything stops and the third one is alone |
| 10.71 | the longest howl, then a bass solo over the drums |
| 12.86 | question and answer back to back, everybody |

Seven bars, exactly 15.000 s: it loops without a seam.

## C, sunny Latin disco
```
G  D . . D . . G - . . E . B -  | Cm Eb . . Eb . . G - . . F . C - | A7 E . . E . . A - . . G . E - | D7 Eb . . Eb . . A - . . F# . D - | Gm D . . D . . G - . . Eb . Bb -
```
| Time | |
|---|---|
| 0.00 | piano plays the hook at double speed, congas; a bass that leaves the downbeat to the kick |
| 4.15 | **full groove**, trumpets on the clave |
| 7.85 | A7, violins join |
| 9.69 | D7 flat nine, the tritone leap |
| 11.54 | the sun goes out: the same tune in G minor |
| 13.38 | three hits and a last chord |

`cues/*_BEATS.json` has every beat, cue and note with its time for the animation; `NOTATION.txt` shows all written parts.

## Checks (measurements, not a listening test: the machine that made these files cannot hear)
| | A | B | C | approved tracks |
|---|---|---|---|---|
| Low end between the kicks vs on them, dB | -3.8 | -3.5 (without the break bar) | -3.5 | -1.5 to -3.5 |
| Lift of the full groove over bars 1-2, LU | 1.2 | 1.3 | 1.7 | |
| Speech index over the opening, 3 dB duck | .54 | .53 | .57 | .50 (King's Last Ball) |
| Grit, dB | -21.2 | -19.6 (sax slides) | -20.1 (trumpets) | -18 to -28 |
| Loudness lost in mono, dB | 0.2 | 0.1 | 0.1 | |

Every written note of lead and bass is within 45 cents on its own track; a note-recognition network finds 100 % of each tune in the finished mix.
No run of more than 3 notes (interval and rhythm) is shared between the three or with round 1.
An independent reviewer read the scores twice. The first draft of C had the chords of a famous 1990s rock ballad and the first notes of a birthday song, and all three
shared one form: C's harmony and hook were replaced, A and B got new bass lines, hooks and breaks.

## Rebuild
```bash
pip install numpy scipy soundfile numba pyloudnorm
cd source && python3 render.py a b c        # about 30 s each; every recording needed is in samples/
```
`song_a.py` `song_b.py` `song_c.py` are the scores and mixes, `band.py` the players, `samp.py` the recordings, `studio.py` `dsp.py` `synthcore.py` the studio.
`look.py` `ears.py` `ablate.py` `voice_test.py` `grit_check.py` are the checks.

## Recordings (all CC0 1.0, no credit needed; no voices of any kind)
| Library | Used for |
|---|---|
| `sfzinstruments/karoryfer.weresax` | alto saxophone |
| `sfzinstruments/karoryfer.growlybass`, `karoryfer.black-and-blue-basses`, `dsmolken.double-bass` | the three basses |
| `sfzinstruments/karoryfer.emilyguitar` | electric guitar |
| `sfzinstruments/virtuosity_drums`, `body_percussion`, `freepats/world-percussion` | drum kit, congas, timbales, cowbell, claps, snaps, maracas |
| `sgossner/VSCO-2-CE` | violins, violas, cellos, solo violin, trumpets, trombones, flute, guiro |
| `sgossner/VCSL` | Steinway piano, pipe organ, tambourine |

Synthesised in `source/`: the ghost voice of A, the kick circuit, the clean sine under each bass, part of the clap.
