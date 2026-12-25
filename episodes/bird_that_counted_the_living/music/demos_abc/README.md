# Three 15-second music demos

48 kHz / 24-bit stereo, exactly 15.000 s. Music only: -12.0 LUFS each, so that none wins by being louder. Every demo is a plain cut out of a longer piece (`continuous/`, 27 to 29 s): no ending, no fade.

| Demo | Tempo, key | The idea |
|---|---|---|
| `A_THE_CENSUS` | 134.33, D dorian, swung | **The tune is a tally mark**: four quick strokes on one string, then the one that crosses them. The crossings walk down D C B A. Hammered dulcimer, wooden pipes, organ stabs, hands, tally sticks, round house bass |
| `B_COUNTDOWN_TO_ZERO` (recommended) | 139.70, E phrygian, straight | **The riff counts down**: notes 5 4 3 2 1 of the scale last 5, 4, 3, 2 and 1 sixteenths. That is 15; the sixteenth step is zero, and nobody plays. The bells do the same in two bars, the great drums in four. Hurdy-gurdy, hammered strings, heavy bass, low bells |
| `C_SEVEN_HUNDRED_WINTERS` | 136.12, F minor, disco | **One bar is one winter**: the tune starts one note lower every bar and in the fourth lifts off like a bird. Bass recorder, clarinet and bassoon, strings, cold sequencer, octave-jumping bass guitar |

`*_MUSIC_ONLY.wav` is the song. `*_WITH_NARRATOR.wav` has the locked opening line (Kokoro bm_george, speed 1.1, one take). He speaks from 0.05 to about 5.7 s; "counting" falls on a beat in A and C and on an offbeat in B. Under him the song steps back; about a quarter of a second after his last word it is back in full.

The tempos are odd on purpose: 37.5, 39 and 38 bars fill exactly 67.000 s.

## What happens when (seconds)
| | A | B | C |
|---|---|---|---|
| 0.00 | tally, bass, full drums | riff, bass, full drums | low winds, sequencer, bass, full drums |
| before the drop | 6.70 the band stops, the sticks strike four times | 5.15 six even steps down, **6.44 one beat of nothing** | 5.29 the tune lifts off |
| **drop** | **7.15** pipes sing the crossings | **6.87** three countdowns start together | **7.05** cello an octave below, saws, low strings |
| second idea | 14.29 the strokes a fourth higher | 13.74 the count starts higher | 14.10 a long line in the strings, the winds knock |

## The bird's voice: `COUNTDOWN_VOICE_TEST_ON_B.wav` (13.7 s, a test, not a fourth demo)
Two mouths, as a real bird has two sound sources: a deep one (Kokoro bm_lewis and am_onyx) and a dry one an octave above (af_nicole). Every number is held on one pitch, like a recited psalm. Fourteen to seven on the beats, faster and faster, then six to one on the falling notes of the riff, a beat of nothing, the drop. Nobody says zero.

## Checks (measurements, not a listening test: the machine that made these files cannot hear)
| | A | B | C | approved earlier songs |
|---|---|---|---|---|
| Listener model (MusicCoCa), "makes you dance" minus "background music" | +6.0 | +5.9 | -0.5 | LEPROSY V1 +2.8; most December songs below 0 |
| Written tune found by a transcription network, section by section | 90 to 100 % | 75 to 100 % | 95 to 100 % | 82 to 100 % |
| One-beat pulse | .70 | .73 | .82 | .59 to .90 |
| Low end between the kicks against on them, dB | -5.2 | -4.3 | -4.7 | -1.4 to -4.7 |
| 3-8 kHz against the whole, dB (higher = harsher) | -22.0 | -22.8 | -19.3 | -18.2 to -22.5 |
| Grit, dB (house limit about -21) | -24.9 | -24.0 | -23.4 | |
| Loss on a phone speaker / in mono, LU | 5.7 / 0.2 | 5.2 / 0.3 | 5.9 / 0.2 | 2.5 to 8.4 / 0.1 to 0.5 |
| True peak, WAV / after 128k AAC, dB | -2.2 / -1.3 | -2.5 / -0.6 | -2.9 / -2.5 | |

- The listener model also helped to choose sounds and set faders, so it flatters these three. It is a direction finder, not proof.
- The opening line is understood word for word by a speech recogniser over all three songs. In the countdown test it gets most numbers from twelve down over the music and all of them without it.
- Resemblance to known tunes was checked from memory only, not by a second reader and not against a database.
- LEPROSY V1 was used for its balance and groove only. No LEPROSY WAV was attached to the brief; the file is the approved one in this repository.
- THE BIRD THAT COLLECTED THE DEAD is not in this repository, so these demos could not be compared with it.

## Rebuild
```bash
pip install numpy scipy soundfile numba pyloudnorm
cd source && python3 render.py a b c && python3 narrate.py     # about 45 s, bit-identical, needs only ../samples and ../narration
python3 birdvoice.py                                          # the voice test; also needs praat-parselmouth
```
`song_a.py` `song_b.py` `song_c.py` are the scores and mixes, `flock.py` the players of this episode, the rest a frozen copy of the studio of SCROFULA. `cues/*.json` holds every beat, kick, note and event, `NOTATION.txt` the written parts. To expand the chosen song: raise `NB` to 37.5 bars (A), 39 (B) or 38 (C); bars 1 to 8 stay.
