# DEADLY SWING V1.1: the refined V1 (2026-12-27)
`SPANISH_FLU_V1_1_DEADLY_SWING.wav`: 15.000 s, 48 kHz / 24 bit stereo, 136 BPM. Brief: `../../BRIEF_V1_1.md`. The original stays in `../previews/`.

**Unchanged:** every note of the tune, the second voice, the brass hits and the chords, tempo, swing, form, narrator. The first 3.965 s are the original file, bit for bit; the new music starts with the kick of the drop at 3.971 s.

| What | V1 | V1.1 |
|---|---|---|
| First downbeat | kick, low fifth, long boom | the same notes, but the kick has a harder front and one real bass drum under it, the low brass hits harder, the boom is half as long, half a clap on top |
| Kick | soft front | knuckle at 150 Hz, clear click, the body ends sooner; the other parts step back a little deeper on every beat |
| Bass | roots on 2 3, 6, 10 11, 14 15 | the same skeleton; octaves are pulled up from the root like rubber, quiet ghost notes on 5, 9, 13, the last note leans into the next bar; less drive |
| Trumpets | every note a separate staccato | `source/brass.py`: tied notes are slurred, free notes tongued, soft recordings for soft notes, light pick-ups, long notes swell, tone opens with the breath, three players not quite together, a softer top |
| Low brass | one attack for all | each player his own attack and tuning, a tuba under the lowest note |
| Percussion | hats, ride, ghost notes | plus a soft swung shaker, a tambourine on the pushes of the tune, a drag before the backbeat, three soft strokes into every second bar |
| Pushed back | | piano -1.7 dB, chord stab -5 dB, synth under the lead -2 dB, to keep it uncluttered |

## Compared at the same loudness, from the drop on (`source/compare.py`)
| | V1 | V1.1 |
|---|---|---|
| Jump at the first downbeat over the half second before (dB; low end / everything) | +15.0 / +9.5 | +17.0 / +11.1 |
| Front of every kick, 2 to 6 kHz (dB over the moment before) | +3.0 | +5.4 |
| First beat on a phone speaker (LUFS, not matched) | -12.9 | -12.8 |
| Harsh residue ("grit", lower is cleaner) | -17.4 | -19.4 |
| Octave around 4 kHz | -13 | -16 |
| Listener model: "cheap midi" / "video game" / "makes you want to dance" | 19 / 22 / 28 | 16 / 20 / 29 |
| Pulse (repeat after one beat / half a bar) | .50 / .37 | .48 / .36 |
| Likeness of the two in the ear of a music network | | .98 of 1 |

The drop itself is 0.4 dB louder than in V1 (-10.4 against -10.8 LUFS); on a phone speaker the drop as a whole is 0.5 dB softer. True peak -1.9 dB, after AAC 128k -1.0 dB. All 47 notes of the tune are found in the mix; the narrator is written down word for word by a speech recogniser, also on a simulated phone and with street noise. All this is measurement: the machine that made this cannot hear.

## Rebuild
`cd source && python3 render.py` (about 60 s, bit-identical; needs `../samples`, `../narration` and the original in `../../previews`). `v1_1_swing.py` the score, `brass.py` the horns, `flu.py` the rest of the band.
