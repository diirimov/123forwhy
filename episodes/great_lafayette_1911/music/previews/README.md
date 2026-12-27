# THE GREAT LAFAYETTE: three music previews (2026-12-27)

| | V1 THE CURSED CIRCUS | V2 THE MAGICIAN'S DANCE | V3 THE FINAL ILLUSION |
|---|---|---|---|
| With narrator (15.000 s, 48 kHz / 24 bit stereo) | `LAFAYETTE_V1_CURSED_CIRCUS.wav` | `LAFAYETTE_V2_MAGICIANS_DANCE.wav` | `LAFAYETTE_V3_FINAL_ILLUSION.wav` |
| Without him, in `instrumental/` | `..._INSTRUMENTAL.wav` | `..._INSTRUMENTAL.wav` | `..._INSTRUMENTAL.wav` |
| Tempo, key, drop | 134 BPM, C minor, 4.030 s | 132 BPM, G minor, swung (.61), 4.091 s | 136 BPM, A minor, 3.971 s |
| The idea | the tune is the crank of a mechanical organ: it climbs in semitones, in threes against the kick, and stops on the wrong note | the piano asks the same question three times, its top note slips down a semitone each time; trumpet and saxophone answer; then the brass asks and the piano answers | the tune does not change, the chords under it do (Am, F#m7b5, Fm, E7): the same notes mean something else every time |
| Bass | rubber ball between the kicks, doubled by a tuba | elastic, swung, a real double bass inside | gallops backwards in sixteenths between the kicks |
| Every 2 to 4 bars | bars 3, 5 and 7: other landing, wound up on F, turned backwards | bar 4 a finger snap, bar 5 the roles change and toms enter | bar 4 climbs, bar 5 a new height with new chords |

- The drop is at about 4.0 s, not 3.58: the line needs 3.92 s to be spoken without rushing. It is one beat later than asked (9 beats of opening instead of 8). "Twice" falls on the beat before the drop, on two knocks (V2: a hit and a finger snap).
- Applause only in V1. It is built from single recorded claps; in the other two it was heard as crackling by a sound classifier and was left out.
- `continuous/`: the pieces go on for 12 bars after the drop (about 25 s); each preview is the first 15.000 s of that file, sample for sample. `cues/`: beats, kicks and word times.

## What was taken from KURU and TETANUS (measured, no melody or sound reused)
Kick and bass take turns with only 2 to 4 dB between them; a kick that blooms instead of clicking; plain drums; one held note in every bar; the tune in front of the band; little above 4 kHz; under the narrator a thin band, then everything at once. "DEMONIC FACES" is on no branch of this repository (all branches searched by file name); the nearest is SLEEP PARALYSIS, "Demonic Dance".

## Measured (the machine that made this cannot hear)
| | V1 | V2 | V3 | reference |
|---|---|---|---|---|
| Low end between the kicks against on them, dB | -2.9 | -3.1 | -3.2 | Kuru -2.1, Tetanus -3.6 |
| Kick bloom in the mix, ms | 71 | 79 | 60 | Kuru 100, Tetanus 92 |
| Listener model (MusicCoCa), "makes you dance" minus "background, game, MIDI", two windows | -6.0 / -2.1 | -5.1 / -2.3 | -1.4 / +0.5 | Kuru -6.8, Tetanus -6.2 |
| Tune over the band, 350 to 4500 Hz, dB | +2.4 | +4.1 | +1.7 | |
| Loudness: drop / music under the narrator / narrator, LUFS | -10.7 / -16.9 / -12.7 | -10.8 / -16.9 / -12.6 | -10.8 / -17.0 / -12.7 | |
| True peak, dBFS | -2.3 | -2.3 | -2.3 | |

A speech recogniser that does not know the line writes it down in all three, plain, through a simulated phone speaker and in street noise (there it hears "he" for "they", and sometimes loses the first "In"). The choir of V3 never loses the ring of an open "Aaah" (`choir_check.py`). A second agent read the scores twice: its findings changed the V3 melody, the V2 call and bass and about fifteen clashes. Resemblance to known tunes was judged from memory, not against a database.

## Rebuild
`cd source && python3 render.py` (needs only `../samples` and `../narration`; `--tmp DIR` for drafts, `LAF_BARS=7` for speed). `laf.py` instruments, `studio.py` desk and notation (frozen copy from JIAO QI), `v1_circus.py`, `v2_magician.py`, `v3_illusion.py` the scores. Checks: `check.py`, `groove_meter.py`, `ears.py`, `hear.py`, `ablate.py`, `choir_check.py`, `phone.py`, `words_heard.py`, `check_music_preview.py`.
