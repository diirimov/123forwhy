# LAFAYETTE V2 — THE MAGICIAN'S DANCE, the full song (60.000 s)
132 BPM, G minor -> A flat minor for the last chorus, 48 kHz / 24 bit, -10.7 LUFS (the approved preview: -10.95), true peak under -1.9 dBFS.

| File | What it is |
|---|---|
| `../../LAFAYETTE_V2_FULL_60S.wav` | The deliverable: the song with the opening line of the narrator |
| `LAFAYETTE_V2_FULL_60S_INSTRUMENTAL.wav` | The same without the narrator |
| `cues/LAFAYETTE_V2_FULL_60S_BEATMAP.json` | The clock of the film: beats, claps, every note, the narrator's words |
| `source/` | The generator (its own frozen copy of the engine); `samples/` the instrument notes it needs |

**The first 15 seconds are the approved preview, sample for sample** (`../approved/`, locked).

| Bars | Time | Part |
|---|---|---|
| up-beat | 0.00-4.09 | The approved opening with the spoken line; drop at 4.09 |
| 0-7 | 4.09-18.64 | The dance (A, B), the first 6 bars are the approved preview |
| 8-11 | 18.64-25.91 | The dance again, fuller |
| 12-15 | 25.91-33.18 | The vanishing: pizzicato, a line sinking by semitones; the beat goes on |
| 16-19 | 33.18-40.45 | The reveal: the bass climbs under the tune |
| 20-23 | 40.45-47.73 | The fire: stops and toms, the tune in the low brass |
| 24-29 | 47.73-58.64 | Last chorus, a semitone higher |
| 30 | 58.64-60.00 | One hit, a wink of the piano, a finger snap; joins the first note of the song |

Rebuild: `cd source && python3 render.py --pack` (about 4.5 minutes; reads `samples/` when the sample banks are missing).
