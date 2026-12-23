# THE DEADLY BLUE GLOW: the full soundtrack

Grown from the approved demo B, "The Counter": 65.000 s, 122 BPM, 4/4, light swing. `THE_DEADLY_BLUE_GLOW_MUSIC.wav` is the music alone; `../../THE_DEADLY_BLUE_GLOW.wav` is the finished soundtrack with the narrator over the opening.
Bars 1 to 8 are the approved demo (residual -45 dB); everything after grows from its own material: the seven-note riff, the counter that plays the hi-hat part, the sax and violin answers, and the glow tune.

| Bar | Time | Section | What happens |
|---|---|---|---|
| 1 | 0.00 | Hook | the riff and the narrator |
| 2 | 2.95 | Counter alone | the band stops for "radioactive" |
| 3 | 3.93 | Full groove | title |
| 5 | 7.87 | Sax | answers the riff |
| 7 | 11.80 | The bass steals the riff | |
| 8 | 13.77 | Everybody | |
| 9 | 15.74 | Riff, new answers | violins run up at 22.62 |
| 13 | 23.61 | Glow tune | D major: the most beautiful part |
| 17 | 31.48 | Break | |
| 19 | 35.41 | Slide | the bass starts to sink |
| 23 | 43.28 | Stop-time | two hits: 43.28 and 44.26 |
| 24 | 45.25 | The counter takes over | |
| 25 | 47.21 | Glow tune, poisoned | the same melody over the wrong chords: the loudest part |
| 29 | 55.08 | Four clicks | four single clicks: 57.05, 57.54, 58.03, 58.52 |
| 31 | 59.02 | Everybody | the riff for the last time |
| 33 | 62.95 | Final | the counter alone; the end runs into the first beat |

**Measured.** Music -12.5 LUFS; with the narrator -12.2 LUFS, true peak -1.5 dBTP, nothing clipped. After 4.7 s the finished soundtrack is the music, sample for sample. The narrator, the text, the placement and the duck (6 dB above 190 Hz, 2 dB below) are those of the approved demo.

**Rebuild** (needs only this folder; the recorded instruments are in `samples/pack/`):
```bash
cd music/full/source && python3 render_full.py && python3 make_beats.py && python3 final_mix.py
```
A rebuild gives the same file (checked by md5). Samples and licences: `../samples/README.md`.
