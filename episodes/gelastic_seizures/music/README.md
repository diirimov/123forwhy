# GELASTIC SEIZURES - Phase 1: three 15 s music previews

Status: **waiting for the user's selection.** No animation and no full soundtrack yet.

| File | Tempo, key | Idea |
|---|---|---|
| `hooks/01_THE_LAUGHING_GROOVE.wav` | 136, G minor | One plucked phrase; it returns with its main note sunk a semitone over E flat minor. Giggle on beat 4 |
| `hooks/02_THE_BROKEN_MUSIC_BOX.wav` | 134, A minor | Five-note nursery cell on an out-of-tune music box; the cylinder sticks in bar 4 and winds down in bar 8 |
| `hooks/03_UNCONTROLLABLE.wav` | 138, F sharp Phrygian | Lead and bass answer each other, first every half bar, then every beat, while the cell climbs F#-G-G#-A |

`hooks/instrumentals/` holds the same previews without laughter; `hooks/cues/` holds beats, notes and laugh times.

**Laughter** is real, never synthesised: `contagious_giggle` (V1), Cataplexy `LAUGH_02_GIGGLE` (V2) and
`uncontrollable_laugh` (V3), all recordings the user supplied for earlier episodes. Syllables are placed on the grid; the
largest pitch change is 1.1 semitones. New recordings can replace them in `hooks/source/gs_laughs.py`.

**References studied** (scores and masters): Kuru V3, Tetanus, Dancing Plague, plus the Cataplexy hook engine reused here.
All previews: 48 kHz / 24-bit / stereo / 15.000 s, -12.0 LUFS, -1.35 dBTP. Melody check: no hook shares more than two
consecutive (interval, rhythm) steps with an earlier channel hook. Open point: V2 and V3 read about -20 dB on
`grit_check.py` against the house limit of -22 dB (bright, very short notes).

Rebuild: `pip install numpy scipy numba soundfile pyloudnorm`, clone the CC0 library github.com/sgossner/VCSL, then
`cd hooks/source && VCSL_DIR=... GS_STEMS=/tmp/stems python3 render_gs.py && GS_STEMS=/tmp/stems python3 qa_gs.py 1`.

## Full soundtrack (Version 1 approved)

`full/GELASTIC_SEIZURES_FULL_SOUNDTRACK.wav`: 60.000 s, 34 bars, 136 BPM, loops. Bars 1-8 are the approved preview. `full/stems/` has the laughter
and the laugh-free instrumental; `full/LAUGH_INSERTION_POINTS.csv` lists every laugh with its attack times; `full/BEATMAP.json` drives the animation.
Rebuild: `VCSL_DIR=... GS_STEMS=<scratch> python3 full/source/render_full.py`, then `qa_full.py`.
