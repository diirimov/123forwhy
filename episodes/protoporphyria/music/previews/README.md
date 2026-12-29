# PROTOPORPHYRIA, phase 1: three 15-second openings with the narrator
Status: waiting for the user's choice. No animation before that. 48 kHz / 24-bit stereo, exactly 15.000 s.

| File | Tempo, key | Under the voice | Drop | Floor |
|---|---|---|---|---|
| `PROTOPORPHYRIA_V1_VAMPIRES_DANCE.wav` | 134, G minor | the hook on harpsichord, tiptoeing strings, soft organ; the harpsichord runs up | 3.582 s | skipping bass with octave jumps |
| `PROTOPORPHYRIA_V2_CURSED_SUNLIGHT.wav` | 136, E Phrygian | the hook on the lute, hand drums | 3.529 s | driven bass in 3+3+2 jumps, darbuka, congas, stamping |
| `PROTOPORPHYRIA_V3_BLOOD_MOON.wav` | 130, F minor | the violin tune, a turning string figure, organ, distant women | 3.692 s | rolling sixteenth bass, club kick |

Narrator: Kokoro `bm_george`, natural speed, 0.11 to 3.36 s: "What if vampires were inspired by a real disease?"
The drop is bar 0. Every song is written for 12 bars after it; the preview cut falls in bar 6, inside a phrase and off the home chord.

- `continuous/` narrated, past the cut · `instrumental/` without the voice · `stems/<name>/` groups before the master (-4 dB) and the narrator
- `cues/*_BEATMAP.json` beats, bars, kicks, every tune and bass note, events · `samples/` recordings · `narration/` raw take

## Tunes (16 steps per bar)
    V1  D . D C# D . Bb . G . A Bb A . F# .  |  G . G F# G . Bb . Eb - - D [harpsichord]
    V2  E . B E . B E F G . F E . D B .      |  A . G F . E F . E - - [low strings]
    V3  C - - - - - Db . C - - Ab - - Bb .   |  Ab - - G - - F - - - - - G . Ab .

## Taken from the earlier hits as method, not as notes
Tetanus / Kuru: kick and bass take turns, a hook with a hole for an answer. Scrofula: a melodic bed under the voice, a small gap, then everything at once; the choir's register is kept free of other held sounds (the "Mmmm" fault).

## Measured (models and meters, NOT a listening test: the machine that made this cannot hear)
| | V1 | V2 | V3 |
|---|---|---|---|
| Speech recogniser, plain and phone band | word for word | word for word | word for word |
| Music under the voice / the drop (LUFS) | -17.9 / -11.4 | -17.8 / -11.4 | -17.9 / -11.4 |
| Tune in front of the band, 350-4500 Hz | +4.5 dB | +4.2 dB | +3.2 dB |
| Tune notes that stand out at their pitch | 83/83 | 81/84 | 43/43 |
| Kick / bass overlap | 7 % | 10 % | 11 % |
| Grit (guide about -21) | -21.6 | -21.9 | -21.7 |
| True peak after AAC 128k | -1.1 dB | -1.5 dB | -1.7 dB |

Known limits: a lute recording was not available; V2's lute is a gut-toned guitar and a folk harp. A listening model hears V1's violins as violin 25 / trumpet 16.

## Rebuild and extend
    pip install numpy scipy soundfile numba pyloudnorm
    cd source && python3 render.py            # half a minute, bit-identical, needs only ../samples and ../narration
`song_v*.py` scores and mix, `studio.py` players, mixer, master; `check.py`, `look.py` checks; `bench*.py` instrument tests. To extend: raise the bar count in `Song(...)` and add bars to `A`, `PL` (and `HI`/`LO` in V3). New notes may need the full libraries: see `samp.py` for the paths.
