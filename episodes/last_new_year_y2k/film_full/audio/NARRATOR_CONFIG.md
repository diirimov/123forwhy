# The channel's original narrator: recovered configuration

| Setting | Value | Where it was found |
|---|---|---|
| Engine | Kokoro TTS v1.0, ONNX (`thewh1teagle/kokoro-onnx`, release `model-files-v1.0`) | KURU V3 `tools/mix_film.py`, CLAUDE.md §5 |
| Voice ID | **`bm_george`**, language `en-gb` | KURU, and eleven other recent episodes record the same ID |
| Speed in KURU | 1.20 | KURU V3 |
| Processing | HP 90 Hz; EQ 230 Hz +1.5 dB (Q 1), 3200 Hz +3 dB (Q 0.9), 7500 Hz -2 dB (Q 1); compressor -22 dB 3:1, 4/80 ms; limiter -9 dB | KURU V3 |

- TETANUS uses the same voice. Its speed was never written down; matching the audio gives about 1.05.
- No project, branch or file called "Demonic Faces" exists in this repository, so nothing could be compared with it.
- The rejected previews used `am_onyx`, which was never the channel's voice.

**This episode:** `bm_george`, `en-gb`, speed 1.30 (the line has to end on the drop), the KURU processing chain, no time-stretching,
voice 0.060-3.506 s, first kick 3.556 s. Music under the voice is untouched (no duck). Rebuild: `tools/narration_george.py`.

Checks: pitch 143 Hz (KURU: 144); timbre distance to KURU 4.1 (rejected voice: 83.9); mix minus voice minus music = -240 dB.
