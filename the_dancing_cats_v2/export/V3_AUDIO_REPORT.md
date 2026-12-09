# THE DANCING CATS V3 — narration fix: measurements

Mix rebuilt from the separate stems: the approved music WAV (`THE_CATS_NEVER_DANCED_FINAL.wav`, untouched) and the narration WAV (`assets/audio/narration.wav`).
Tool: `film/tools/mix_film.py`. The V2 mix was reproduced bit-exactly with this tool before any change was made.

## Settings (V2 → V3)
| | V2 | V3 |
|---|---|---|
| voice chain | HP 90 Hz, +1.5 dB @230 Hz, +3 dB @3.2 kHz, −2 dB @7.5 kHz, comp 3:1 @ −22 dBFS | same, **plus**: clarity +1.5 dB @3.6 kHz / −0.9 dB @300 Hz; 2nd compressor 3:1 @ −24 dBFS, 1 ms attack, make-up to the same RMS |
| voice gain | 0 (peak-capped at −3.5 dBFS) | **+4.5 dB**, lookahead limiter at −3 dBFS |
| music duck under the hook | 3 dB, release 0.12 s | **4 dB**, attack 0.10 s, raised-cosine release 0.25 s |
| mix-bus safety limiter | none | ceiling −1.3 dBTP, **inside the narration window only** (0–3.405 s) |
| master gain | 0 dB (the V2 MP4 also had a −1.6 dB AAC trim) | **0 dB, no master trim** |

## Narration stem (measured)
| | integrated LUFS | speech RMS | peak |
|---|---|---|---|
| V2 stem | −20.20 | −18.44 dBFS | −3.50 dBFS |
| V3 stem | **−16.03** | −14.95 dBFS | −3.00 dBFS |
| change | **+4.17 dB** | +3.49 dB | |

* Voice limiter: max 2.55 dB gain reduction; above 1 dB for 0.12 s in total.
* Bus limiter: max 0.67 dB; above 0.5 dB for 0.03 s in total.
* Music under the voice: −10.45 LUFS unducked → −14.33 LUFS ducked (V2 ducked: −13.37).
* Voice relative to the music under it: **−6.8 dB (V2) → −1.7 dB (V3)**, an improvement of 5.1 dB.

## Final mix
* Music is bit-identical to the approved soundtrack from 3.405 s to the end (asserted in the tool).
* FILM_MIX.wav: −9.62 LUFS integrated, −1.15 dBTP.
* Hook window 0–3.4 s: −10.71 LUFS, −1.30 dBTP.

## Delivered MP4 (AAC 320 kbps, 48 kHz), measured from the file
| | 0–3.4 s (hook) | 0–7.0 s (opening) | whole film |
|---|---|---|---|
| V2 preview | −13.2 LUFS | −11.0 LUFS | |
| V2 final | −13.5 LUFS | −12.2 LUFS | −11.3 LUFS |
| **V3 final** | **−10.7 LUFS** | **−10.2 LUFS** | **−9.6 LUFS** |

* True peak: −1.3 dBTP in the hook.
* The whole file's maximum is −0.15 dBFS. This is AAC overshoot on the approved music body. No sample reaches 0 dBFS, so there is no clipping.
* V2 had applied a −1.6 dB master trim to hide this overshoot. V3 deliberately does not, so the soundtrack plays at its approved level.
