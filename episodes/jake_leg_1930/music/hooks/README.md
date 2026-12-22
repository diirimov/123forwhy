# JAKE LEG: three hook previews

48 kHz / 24-bit stereo, −13.0 LUFS, peak ≤ −1.35 dBTP. Eight bars and a final hit. Instrumental, original, no voices.
Shared signature: **the walk**. In 1930 the jake walk was heard as a "tap-click": the sole slaps down first, then the heel.
That two-hit cell (sole on the last 16th, heel on the beat; left, then right) is a percussion part in every version. It is
never played for laughs, and there are no cartoon sounds. Each step's time, foot and kind is in `cues/*_BEATS.json`.

| | A: THE JAKE WALK | B: POISON BOOTLEG | C: THE CROOKED STEP |
|---|---|---|---|
| BPM / key / 16th swing | 130 / G minor blues / 0.61 | 134 / C minor with Phrygian D♭ / 0.53 | 128 / A blues / 0.56 |
| Length | 16.0 s | 15.6 s | 16.2 s |
| Hook (`.` = 16th) | `G . . Bb C . . Db D~` | `Eb . . C . . Db . C . G~` | `A . A C . A . Eb D . C A` |
| Lead | blues harp, + muted trumpet | muted trumpet, answered by harp | archtop guitar, + banjo |
| Bass | walking double bass on 8ths | bass-house synth, never on the beat | round synth + double-bass thump, offbeats |
| Answer | brass stabs, tap-click feet | stomps on 2 and 4, tuned bottles | feet, stomps, claps, banjo |
| Drums | club kick, brushes, claps, hats, tambourine | club kick, clap, hats, shaker, darbuka | club kick, congas, djembe, bongos, woodblock, claps |

## Cues (s)
| | first stop | second half | second stop | final hit |
|---|---|---|---|---|
| A | 6.7 feet alone | 7.38 + muted trumpet | 12.9 stop-time, feet solo | 14.77 |
| B | 6.3 stomps + bottles | 7.16 both leads, brass | 13.4 stomps + bottles | 14.33 |
| C | 6.6 banjo through a radio | 7.50 banjo doubles the riff | 14.1 feet and claps | 15.00 |

## Measured (`jl_qa.py`, `jl_check.py`, `jl_feet.py`, `jl_harm.py`, `grit_check.py`)
| | A | B | C | benchmark |
|---|---|---|---|---|
| Offbeat bass vs kick, bars 1-3 (dB) | −3.0 | −3.0 | −2.9 | Kuru −3.7, Tetanus −4.4 |
| Loss through a 350 Hz-9 kHz phone-speaker proxy (LU) | −4.7 | −4.9 | −5.2 | Kuru −6.6, Tetanus −2.8 |
| Mono fold-down (LU) | −0.15 | −0.09 | −0.15 | |
| Grit, median (dB) | −21.0 | −21.1 | −23.9 | target ≈ −21 or lower |
| Lead tuning, median (cents) | −4 | −3 | +2 | ±5 |

A second render gave bit-identical files. In A, two short low A1 bass notes read 38 and
51 cents sharp in the stem, but the same sample measures +3 cents on a longer note, so this is probably a measuring limit.
**Nobody has listened yet**: these are measurements only.

## Sources (all CC0)
VCSL and VSCO-2 CE (Versilian Studios), double bass (D. Smolken), Shinyguitar and Swirly Drums (Karoryfer), ganjo
(itsclipping), footsteps and bottles (`../samples/README.md`). The basses of B and C and the kick's body are synthesised.

## Rebuild
```bash
mkdir -p ~/.cache/hms/ext
git clone --depth 1 https://github.com/sgossner/VCSL ~/.cache/hms/VCSL
git clone --depth 1 https://github.com/sgossner/VSCO-2-CE ~/.cache/hms/VSCO2
for r in dsmolken.double-bass karoryfer.shinyguitar karoryfer.swirly-drums ganjo; do
  git clone --depth 1 https://github.com/sfzinstruments/$r ~/.cache/hms/ext/$r; done
cd source && python3 render_jl.py a b c [--stems] [--out DIR]
```
`hook_a.py`, `hook_b.py`, `hook_c.py` are the scores; `jl_inst.py` the instruments; `jl_play.py` the notation;
`jl_balance.py` sets track levels relative to the kick (it rewrites the MIX gains).
