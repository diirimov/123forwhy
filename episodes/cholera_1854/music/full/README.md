# THE POISONED WALTZ, full length
`../../CHOLERA_FULL_SOUNDTRACK_V1.wav`: exactly 60.000 s, 48 kHz, 24 bit, with the narrator. `CHOLERA_FULL_SOUNDTRACK_V1_MUSIC.wav`: the same without him.
**The first 15 s are the approved preview, sample for sample** (largest difference 0.0). 134 BPM, G sharp minor, one bar = 1.791 s.

| bars after the drop | time | what happens |
|---|---|---|
| opening | 0.00 | nine beats, the narrator |
| 0-7 | 4.03 | the approved drop, hook, layers, variation |
| 8-11 | 18.36 | the hook again, low strings stab against it |
| 12-15 | 25.52 | the second tune |
| 16 | 32.69 | one bar of run-up; the kick only stops for its last beat |
| 17-24 | 34.48 | **the second drop**: wider bass, tambourine, the hook in octaves |
| 25-30 | 48.81 | variation of the hook |
| 31 | 59.55 | last step of the last bar; the music does not fade |

    cd source && python3 render_full.py --pack      # about 3.5 minutes. --stems writes every bus
    NPZ=/tmp/buses python3 render_full.py && python3 check_full.py /tmp/buses

`cues/`: beats, bars, kicks, words, tune notes for the animation.

Measured: whole -10.4 LUFS, true peak -2.3 dBTP, -1.5 dBFS after AAC. Second drop +0.6 dB over the first and wider in its low end; every section between -11.0 and -9.8 LUFS, no gap or breakdown. Tune over the band +4.7 to +8.0 dB in every section. YAMNet finds nothing voice-like in any section without the narrator. Grit median -18.4 dB (guide -20.5): the approved sound itself measures -19.0 and was not touched.
