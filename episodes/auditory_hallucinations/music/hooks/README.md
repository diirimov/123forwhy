# THE VOICES THAT NEVER STOP (auditory hallucinations): three 15 s music previews

**Status (2026-12-23): waiting for the user's selection.** No full soundtrack, narration or animation until then.

| | File | BPM / key | Hook | Bass |
|---|---|---|---|---|
| 1 | `VOICES_MUSIC_V1_WHISPER_BOUNCE.wav` | 134, C minor, swing 0.55 | marimba + kalimba, breathy flute from the payoff; whispers answer every bar | rubber bounce, never on the kick |
| 2 | `VOICES_MUSIC_V2_SOMETHING_IS_WRONG.wav` | 132, A minor / F minor, swing 0.58 | playground taunt on a mistuned harp + harpsichord; bar 2 bends it a semitone | deep funk with octave pops |
| 3 | `VOICES_MUSIC_V3_INSIDE_YOUR_HEAD.wav` | 136, B minor (Phrygian C), straight | xylophone + violins (left) argue with dark synth + cellos (right), bassoon and wood in the gaps | rolling 16ths around the kick |

Shared plan: full beat and hook from sample 0; **bars 1-2 leave room for the spoken opening**; payoff at bar 3
(V1 3.582 s, V2 3.636 s, V3 3.529 s); final hit (14.328 / 14.545 / 14.118 s). `cues/*.json` has beats, kicks, notes.

48 kHz / 24-bit, 15.000 s, -12.5 LUFS, -1.35 dBTP, no clipping. Measured against the KURU V2 and TETANUS masters
(`source/groove.py`). No shared interval+rhythm figure with Kuru, Tetanus or 24 cue sheets of earlier tracks
(`source/av_checks.py`). DEMON FACE SYNDROME is not in this repository under any name, so V2 follows the brief's
description only.

The breaths are shaped noise used as percussion (`av_kit.whisper`): no words, no speech synthesis, no laughter.
Instruments: VCSL and VSCO-2 CE (both CC0) plus the house synths.

Rebuild: clone github.com/sgossner/VCSL (c1ea7bc) and VSCO-2-CE (4403009), set `VCSL_DIR` and `VSCO2_DIR`, then
`python3 source/render_av.py 1 2 3` (needs numpy scipy numba soundfile pyloudnorm librosa). Output is bit-identical.
