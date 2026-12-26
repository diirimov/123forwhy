# SCROFULA, ROYAL TOUCH: V2, the new opening (2026-12-26)
- `SCROFULA_ROYAL_TOUCH_V2_FULL.wav` with the narrator, `SCROFULA_ROYAL_TOUCH_V2_INSTRUMENTAL.wav` without him. 60.000 s, 48 kHz / 24 bit.
- From 4.467 s on (the drop is at 4.478 s) both files are the approved song in `../full/`, copied sample for sample. Only the 4.4 s under the narrator are new.
- Asked for: the music under the narrator 5 to 7 dB louder, a melodic harpsichord, a sustained open choir, a pulse, a build into the drop.

| | V1 | V2 |
|---|---|---|
| music under the narrator | -24.6 LUFS | -17.8 LUFS (+6.8) |
| first half second | -26.3 | -18.5 |
| narrator | -13.9 | -13.3 |
| narrator over the music, 300 to 4000 Hz, median | +6.2 dB | +3.1 dB |
| choir heard as an open 'ah' (classifier) | | 100 % of the time |
| a recogniser hears the line | word for word | word for word (through a phone speaker "would" for "could") |

## What plays
Chords as approved: D minor, D minor, G minor, B flat, A. A rolled harpsichord chord and the choir on the first frame; the tune of the song at its own height, with its lower octave; a second harpsichord in broken chords, eighths, then sixteenths; strings off the string; the top of the choir climbs D, D, D, F, E and the drop answers with D; frame drum, timpani, tambourine, a roll; on the last beat both hands run up the keyboard. No kick and no bass before the drop. 55 ms before the drop everything stops.

## How the narrator stays clear
- Every layer steps back only while he sounds, in three bands (300-900, 900-2000, 2000-4000 Hz); the band opens to the sides, he stays in the middle; the harpsichord gets its light above 5 kHz, where he is silent.
- The choir steps back least (3 to 4 dB), so that its vowel does not close to a hum; its lowest note is D4, above his voice.

Rebuild: `cd source && python3 intro.py` (half a minute; instruments from `../full/source`, recordings in `samples/`). Checks: `python3 intro.py --tmp DIR && python3 check_intro.py DIR`.
Credit line for the video: *Choir samples derived from VocalSet (Wilkins, Seetharaman, Wahl, Pardo 2018), CC BY 4.0, https://doi.org/10.5281/zenodo.1442513*
