# THE VAMPIRE EPIDEMIC — 1732 (soundtrack)

**`VAMPIRE_EPIDEMIC_FINAL.wav`**: stereo, 48 kHz, 24-bit, 65.33 s, 134 BPM, D minor with the Balkan raised 4th (G#).
Master: -11.0 LUFS integrated, -1.15 dBTP true peak, no clipped samples.

`VAMPIRE_EPIDEMIC_SYNC.json`: sections, every beat, every heartbeat, the hook notes and 83 sound-design
sync points (slams, creaks, bats, shovels, bells, risers) for the animation.

## The hook ("the Bite")
`A4 · D5 · F5 · G#5 A5 · G#5 F5 E5` in a 3+3+2 Balkan accent, answered by `D5 C#5 D5 E5 A4`.

## Structure (bar = 1.791 s)
| time | bars | section |
|---|---|---|
| 0.00 | 0 | Hook: coffin-lid slam + heartbeat kick + the Bite on lute and dulcimer |
| 1.79 | 1-6 | Groove: heartbeat kick, claps, bouncing bass, off-beat chops; sparse melody leaves room for narration |
| 12.54 | 7-13 | Dark verse: the hook inverted on low violins; darbuka, frame drum, shovel strikes |
| 25.07 | 14-20 | Build: gothic pipe organ + strings carry the hook, galloping bass, climb |
| 37.61 | 21 | Turn: stop-time, bats, creak, riser |
| 39.40 | 22-27 | Variation, "the Gravediggers' Dance": a 2-beat tune answered by shovels and bat wings; G minor / D / E-flat |
| 50.15 | 28 | Turn: dominant stop-time, racing heartbeat, creak + riser |
| 51.94 | 29-34 | Finale: the hook in full (organ, violins in octaves, dulcimer, lute, cascades, church bells) |
| 62.69 | 35 | Last call: heartbeat + the hook alone, mirroring the opening |
| 64.48 | 36 | Final coffin-lid slam on D, ring-out |

## Rebuild
Sources in `source/`: the shared engine (`dsp.py`, `samples.py`, `instruments.py`), `vamp_inst.py` (dulcimer, organ,
violins, creak, shovel, bats, wind, bells, risers), `song.py` (composition), `render.py` (mix/master), `qa.py`.
Samples: VCSL (CC0), sparse checkout at `$VCSL_DIR`.

    cd source && python3 render.py ..
