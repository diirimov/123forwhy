# THE 47 RONIN: three 15 s music previews

**Status (2026-12-23): waiting for the user's selection.** No full soundtrack and no animation until then.

| File | BPM / scale | Hook | Groove |
|---|---|---|---|
| `47_RONIN_V1_SAMURAI_GROOVE.wav` | 134, A miyako-bushi, swing .54 | crooked one-bar shamisen head with two tails (up to A, down to the Bb-A sigh); men or steel answer on beat 4-and | rolling octave-pop bass, shime "ten-teke", tsuzumi |
| `47_RONIN_V2_THE_MARCH_OF_47.wav` | 138, D miyako-bushi, straight | gallop anthem D-Eb-G-Eb / D-Bb-A + HA! HO! | boots + kick + taiko on every beat, bass in unison with the tune |
| `47_RONIN_V3_BLOOD_IN_THE_SNOW.wav` | 132, E hirajoshi, swing .57 | two-bar shakuhachi theme over a shamisen ostinato with a fixed top | melodic bouncing bass, swung hats, mokugyo |

48 kHz / 24-bit stereo, 15.000 s, -12.5 LUFS, -1.35 dBTP. Final hits: 14.328 / 13.913 / 14.545 s. `cues/*.json`: beats, kicks, notes, shouts, blades.

## Sources
- Shamisen: recorded bachi attacks (MuseScore_General / FluidR3 soundfonts, MIT) into a waveguide string with slides, sawari and skin body (`source/ronin_inst.py`). Shakuhachi: modelled tone and breath + recorded chiff (same soundfonts).
- Koto part: recorded Dan Tranh (VCSL, CC0). Percussion: VCSL (CC0), the soundfont taiko (MIT), modelled membranes.
- Shouts: layered recordings of real men, cut from Google Speech Commands v0.02, **CC BY 4.0: credit "Speech Commands dataset, Pete Warden / Google, CC BY 4.0" when publishing.** `samples/voices/voices.json` lists each source take. No synthesised voices (house rule, PRODUCTION_MEMORY section 3).
- Engine (kick, bounce bass, mix, de-grit, master): the house engine from AUDITORY HALLUCINATIONS / KURU V2.

## Reference notes
Measured KURU V3, TETANUS, DANCING PLAGUE, TOXIC LONDON, JAKE LEG. Taken from them: hook and full beat at 0.0 s, bass between the kicks, 63 Hz as the strongest band, short mutating hook with an answer in the gap. DEMON FACE SYNDROME is not in the repository under any name, so it was not studied.

## Rebuild
```bash
pip install numpy scipy numba soundfile pyloudnorm librosa
git clone --depth 1 https://github.com/sgossner/VCSL     # rendered with c1ea7bc
VCSL_DIR=$PWD/VCSL python3 source/render_ronin.py 1 2 3 --stems /tmp/stems
python3 source/qa_ronin.py /tmp/stems
```
Bit-identical on re-render. To extend: each `source/v*.py` is the whole score, one loop pass per bar.
