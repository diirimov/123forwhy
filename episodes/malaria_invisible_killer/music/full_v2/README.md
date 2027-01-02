# MALARIA, revised soundtrack for the full film V2 (60 s, 136 BPM, 34 bars)

- `MALARIA_SOUNDTRACK_REVISED_V2.wav`: the master with the narrator (48 kHz, 24 bit). The first 14.985 s are the approved opening, sample for sample. A copy lies in the episode folder as the deliverable.
- `MALARIA_SOUNDTRACK_REVISED_V2_INSTRUMENTAL.wav`: the same without the narrator.
- `stems/`: every layer. `cues/`: beat map (JSON and CSV).
- Build: `python3 ../source/render_revised.py` (score in `../source/v2_revised.py`). Checks: `../source/balance_check.py`, `../source/pitch_revised.py`.

Form:

| time | what happens |
|---|---|
| 0–15 | approved opening, narrator, first drop: unchanged |
| 15–28 | a new melody grows over the core groove (flute, then mallets answer it) |
| 28–30 | two seconds of build-up |
| 30–45 | second drop, exactly at 30.000 s, with theme C, toms, conga, bongo and a chopped stab line |
| 45–55 | the hook of the opening and theme C together |
| 55–60 | last statement of the hook; the last bar leads back to the first frame |

Measured: -10.3 LUFS integrated, -1.6 dBTP, second drop about 1 dB louder than the chapters around it, tempo 136.0 BPM.
