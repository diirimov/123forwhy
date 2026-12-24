# SYPHILIS: THE GREAT IMITATOR, three 15-second music previews

48 kHz, 24-bit stereo, exactly 15.000 s, all at -12.5 LUFS so that none wins by being louder. 320 kbit/s copies are in `mp3/`. No voices, no narration.

| File | BPM, key | Drop | The idea |
|---|---|---|---|
| `SYPHILIS_V1_INFECTED_BALLROOM.wav` | 134, G minor | 3.81 s | violins knock in pairs, harpsichord and champagne glasses fill exactly the holes; one note is infected; a waltz rises through the floor |
| `SYPHILIS_V2_FORBIDDEN_DESIRE.wav` | 132, B minor, swung | 3.86 s | the habanera, a 19th-century ballroom scandal and the ancestor of the reggaeton beat, gets its hips back |
| `SYPHILIS_V3_GREAT_IMITATOR.wav` | 136, A minor with raised 4th and 7th | 3.86 s | a game of copying: the fiddle calls, an elastic bass imitates it, then the copy hides in other instruments |

## The tunes (16 steps per bar)
```
V1  D D . Eb Eb . D D  C# . D . G . Bb .   |  A A . Bb Bb . A A  G . F# . Ab . G .      A flat = the infected note
V2  B . . F# . . G F# . . D . C# - - -     |  B . . F# . . G F# . . D C . . A# .  (B)   C sharp the first time, C natural the second
V3  E A - . G# F E D# .  [the bass copies] |  E C - . B G# - A -  [the bass copies]     call and copy are written to fit on top of each other
```

## What happens when
| | V1 | V2 | V3 |
|---|---|---|---|
| 0.0 | hook, kick, bass, harpsichord | hook, habanera bass, snaps | fiddle calls, elastic bass copies (1.21, 2.98) |
| before the drop | 3.36 a fan snaps open, hands clap the tune's rhythm | 3.41 only fingers | 3.64 the fiddle runs up |
| **drop** | **3.81** | **3.86** | **3.86** |
| variation | 7.39 a waltz in three over a kick in four | 7.50 a violin sings, a cello answers | 7.39 the copy speaks first, in the wrong key; 10.04 it hides in a clarinet |
| climax | 10.97 tune in three octaves | 11.14 everything, tune in two octaves | 11.80 call and copy at the same time |
| end | 14.55 last hit, two glasses | 14.55 the last step | 14.45 last hit, and the bass copies it |

## Three different floors
V1: straight, bass gallops in octaves between the kicks, parade-drum ghost notes. V2: swung, bass and rims on 3-3-2, congas, finger snaps, drops of mercury (the medicine of the century).
V3: root and fifth like a village band, chords on every offbeat, heels and hands on boots.

## What was taken from the earlier tracks
Measured on Kuru V2, Tetanus, Dancing Plague, Jake Leg C, The King's Last Ball and Obey the Rhythm (`qa.py`): kick on every beat, a bass that lives between the kicks, one clear tune between C5 and C6, a short
cell with one "wrong" note, and a second sound that answers it. No melody was reused. **"Demon Faces" is not on any branch of this repository, so it could not be studied.**

## The strings
The first draft sounded like cheap MIDI, and a sound classifier (YAMNet, `hear.py`) said so: it heard a car horn, not violins. Cutting the notes short was the cause. Now every stroke rings out by itself, short
strokes are real short bows, three kinds of players are layered, and each note of a slide is its own recording. The same classifier went from about 0 to 40-60 % "violin" and from 0 to 35-55 % "harpsichord".

## Measurements
| | V1 | V2 | V3 | Kuru V2 / Tetanus |
|---|---|---|---|---|
| Low end between the kicks vs on them, dB | -2.6 | -3.2 | -3.8 | -1.8 / -3.5 |
| One-beat pulse | .78 | .67 | .77 | .82 / .67 |
| Lift of the drop over bars 1-2, LU | 2.3 | 1.7 | 2.3 | |
| 3-8 kHz vs whole, dB (higher = harsher) | -19.6 | -21.3 | -19.1 | -22.5 / -19.9 |
| Grit, dB (house limit about -21) | -23.3 | -24.1 | -21.9 | |
| Loss on a phone speaker (above 350 Hz), LU | -4.2 | -4.5 | -4.0 | -6.5 / -2.9 |
| Loss in mono, LU | 0.3 | 0.3 | 0.3 | 0.1 / 0.5 |
| True peak: WAV / after 128k AAC, dB | -2.4 / -1.4 | -2.2 / -1.1 | -2.2 / -1.3 | |
| Tune found by a transcription network | 99 % | 98 % | 98 % | |

The planned line "In the 1800s, syphilis was spreading across Europe." takes 3.40 s in the channel narrator's voice and ends at 3.52 s, before every drop (`voicetest.py`). It will need the usual 4-5 dB duck.

**Plainly:** these are measurements, not a listening test. The machine that made these files cannot hear, so the ear test is the user's.

An independent reviewer read the scores and found no known tune in any hook (a corpus of about 20,650 classical and folk voices; pop and film from memory). It did find real wrong notes, too similar forms and a weak
second phrase in V3; those were corrected. The corrected scores were checked with `clash.py`, not reviewed a second time.

## Sound sources
Real recordings, all free for commercial use without a credit line: VCSL and VSCO 2 CE (violins, violas, cellos, harpsichords, harp, clarinet, horns, percussion), Karoryfer x bigcat cello, D. Smolken's double bass,
Virtuosity Drums, body percussion, FreePats world percussion, Kenney glass impacts. Synth basses and the synth layer under the tunes: Surge XT, programmed here. Kick body, sub, glass ring, mercury drops, fan: `source/`.
The cimbalom of V3 is an old upright piano and harpsichords struck together: no free recording of a real one was found.

## Rebuild
```bash
pip install numpy scipy soundfile numba pyloudnorm
cd source && python3 render.py v1 v2 v3        # bit-identical; needs only ../samples and ../parts
```
`song_v1.py` `song_v2.py` `song_v3.py` are the scores and mixes, `syph.py` the players, `NOTATION.txt` the written parts, `cues/*.json` every beat, kick, note and event with its time.
To add notes that need new recordings, see `samp.py` for the libraries and `pack.py`.
