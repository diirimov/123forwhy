# Malaria: three 15-second music previews (waiting for the user's choice)

48 kHz, 24-bit stereo, exactly 15.000 s, cut from a longer piece at full energy. No fade, no ending.

| File | BPM, key | Groove | Hook | Drop |
|---|---|---|---|---|
| `MALARIA_V1_JUNGLE_FEVER.wav` | 134, A minor / Dorian F#, swing .54 | bouncing log-drum bass, congas, darbuka, slit drum, claves | wooden alto recorder in 3+3+2, balafon answers; bars 7-8 lift over F-G with marimba | 3.582 s |
| `MALARIA_V2_BLOOD_PARASITE.wav` | 136, F Phrygian, straight | rolling 16th bass, electronic kick, darbuka, hats, heartbeat | plucked dan tranh motif C-F-Gb, two detuned oboes + bassoon, stabs with a cell "pop" | 3.529 s |
| `MALARIA_V3_SWAMP_CURSE.wav` | 132, D harmonic minor, swing .555 | offbeat bass, frame drums, three shaker layers; Dm Dm Bb A | long flute line; balafon calls, kalimba replies; cello stabs | 3.636 s |

Narrator: Kokoro v1.0 `bm_george`, en-gb, speed 1.34, pauses capped at 0.12 s, KURU V3 chain; 0.04-3.32 s.
Mosquito: synthesised, tuned to the key, about 0.4 s before the drop, own stem (`mosq`), delete it to remove it.

## Also here
`music_only/` (no narrator), `continuous/` (12 bars after the drop), `stems/` (per layer, continuous length, before bus
compressor and limiter), `cues/` (beat maps JSON + CSV with every note, mix parameters, sample lists), `narration/`,
`source/` (the score is code: `v1_jungle.py`, `v2_parasite.py`, `v3_swamp.py`).

## Measured (`source/qa.py`, `grit_check.py`, `pitch_check.py`, `words_check.py`)
| | V1 | V2 | V3 |
|---|---|---|---|
| Loudness / true peak | -11.5 LUFS / -1.6 dBTP | same | same |
| Voice over music | +6.9 LU | +7.0 | +6.8 |
| Drop over intro | +9.0 LU | +9.2 | +9.2 |
| Lead tuning, median error | -1 cent | +2 | -3 |
| Grit median (warning above about -20.5) | -24.9 | -20.6 | -20.8 |
| Whisper transcript, full and phone band | exact | exact | exact |
| Clicks / clipped samples | 0 / 0 | 0 / 0 | 0 / 0 |

These are measurements, not ears: nobody has listened to these renders yet, and danceability is not measured.

## Rebuild
`bash source/fetch_samples.sh && cd source && python3 render.py` (needs numpy, scipy, soundfile, pyloudnorm, numba;
`narrator.py --new` also needs kokoro-onnx and its model). Renders are byte-identical from run to run.
Samples are CC0: VCSL and VSCO 2 Community Edition. Kick, basses, claps' snap, hats, heartbeat, mosquito and air are synthesised.
