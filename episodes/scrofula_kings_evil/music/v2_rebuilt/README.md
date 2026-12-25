# SCROFULA V2 REBUILT

Brief: `../../BRIEF_V2_REBUILD.md`. A new production of V1B: same score (tune, chords, bass line, choir hook, usher's staff, 134 BPM, drop at 4.478 s, checked note by note in `source/score.py`), same narrator; every instrument, the choir's performance and layout, effects, side-chain, mix and master are new. Older versions are untouched.

| File (15.000 s, 48 kHz / 24 bit, sample-synchronous, one master for all three) | |
|---|---|
| `SCROFULA_V2_REBUILT_NARRATED.wav` | everything |
| `SCROFULA_V2_REBUILT_INSTRUMENTAL.wav` | without the narrator, with the choir |
| `SCROFULA_V2_REBUILT_NO_CHOIR.wav` | with the narrator, without any singing (also not on the word "king") |

`full_length/`: the piece goes on for 12 bars after the drop. `stems/`: eight groups before the master.

## Where the "Mmmm" came from (`source/investigate_v1b.py`, `source/hearing.py`)
Not from the choir recordings, and not from the master (its by-products lie 22 to 30 dB under the choir), nor from phase (0.0 to -0.1 dB) or mono (no difference). It is made in the ear, by the arrangement:
1. **Other instruments hummed in the singers' register.** The harpsichord also played the tune on its strings an octave below, ringing, and a smooth, dull synthesiser with vibrato doubled it there. Between the strokes they and their hall held 8 dB more sound at 200 to 520 Hz than the choir did. Dull, held, moving with the choir: the ear takes them for its closed mouth.
2. **The violins covered what makes an "Aaah" an "Aaah".** Of the bright part of the choir's vowel (1.5 to 5 kHz) 8 % was still audible in the mix.
3. **Why 5.5 s and 9.1 s:** there the choir leaps up while the tune strikes its top note (B flat 932 Hz, D 1175 Hz), exactly on the formants of "Aaah".

Counter-test on V1B: muting harpsichord, low synth, their hall and the violins brings the vowel back (8 -> 27 %) and the held sound down (+8 -> +1 dB); muting bass or drums does neither. The "open vowel" fix of the round before treated the wrong layer, and its filter cost the voices some of their nature (a listener network's "Singing": 18 -> 5 on the dry choir), so it is not used here.

## What is built differently
- Between 200 and 900 Hz only the choir holds notes. The tune is played at its written pitch only. No synthesiser on the tune, no filter that opens and closes.
- Bass: added sine by sine with fixed overtones (nothing above 550 Hz), a real bass guitar plucked with it; kick and bass take turns (their sum loses 0.02 dB).
- Violins and harpsichords at the written pitch, undamped (faded by an envelope they were heard as a car horn and a cowbell); between 1.7 and 4.3 kHz they step back while the choir sings; the tune's note on the choir's leap is 2 dB softer.
- Choir: the hook in tenors and altos, where a voice says "Aaah" best, sopranos an octave above, a middle part, basses; natural takes, slides of a whole tone at most, its own cathedral. The kick moves mainly its lower half.
- One master with 0.6 dB of glue and no limiting to speak of.

## Measured (the machine that made this cannot hear)
| | V1B | rebuilt |
|---|---|---|
| Loudest layer that holds sound in the humming range, against the choir | +3 dB (harpsichord) | -14 dB (harpsichord) |
| Bright part of the choir's vowel still audible in the mix | 8 to 10 % | 19 % |
| Choir audible in the mix (share of its loudness alone) | 16 % | 29 % |
| Listener network on the choir layer: Choir / Vocal music / Singing | 49 / 14 / 17 | 43 / 22 / 19 |
| Notes of the tune found by a transcription network | 98 % | 98 % |
| Loudness of the drop / crest | -10.7 LUFS / 10.3 dB | -11.0 / 11.3 |
| Mix grit (house guide about -21) | -21.4 | -21.7 |

A vowel classifier calls the audible remainder of the choir "ah" in 98 % of the moments (V1B: 96 %, so this one hardly tells them apart). Peak after AAC 128k -1.2 dBFS at most; the narrator's line is recognised word for word; the excerpt rule passes; rebuild bit-identical. Whether the "Mmmm" is gone is for ears to decide.

## Rebuild
`cd source && python3 track.py` (25 s; needs `../samples`, `../../previews_v2/narration`). `score.py` notes, `sound.py` instruments and singers, `track.py` arrangement, mix, master; checks: `hearing.py`, `groove.py`, `bench.py` with `track.py --tmp DIR`.

Recordings: VCSL, VSCO-2-CE, Karoryfer, Virtuosity Drums and others (CC0; table in `../previews_v2/samples/README.md`). Credit line that must go with the video: *Choir samples derived from VocalSet (Wilkins, Seetharaman, Wahl, Pardo 2018), CC BY 4.0, https://doi.org/10.5281/zenodo.1442513*
