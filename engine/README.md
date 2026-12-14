# engine/ — the reusable production engine (source of truth)

Everything here was copied **unchanged** from delivered films (provenance: `archive/MANIFEST.json`). Episodes copy
these files in and freeze their own copies; improvements flow back here deliberately (CLAUDE.md §12).

## animation/
| Folder | Contents | From |
|---|---|---|
| `gen2/` | **current engine**: core, stage, motion, fx, rig, props, k2_base, k2_lib, k2_face, k2_village, k2_text, k2_body, mg_lib, mg_body, mg_dance | Dead Queen V2 `film_v2/src/` (k2_body: Kuru V3, identical) |
| `gen2_ref/` | Vampire's driver with musical freezes and stings (`vampire_main.js`), word-by-word captions (`vampire_captions.js`), cast, shot helpers, the 98 KB rig | Vampire `film/src/` |
| `gen1/` | Possessed Nuns V2 engine: core, choreo (hitEnv, walkOnKicks, wave, freeze, EX expressions), rig (CAST, townsperson), sets (9), props, shots (45), main, beat_map | Nuns `animation_v2/src/` |
| `extras/` | `piper_dp.js` (DP staging), `piper_chor.js` (DP dance vocabulary), `geo_europe.js` (Natural Earth map) | Pied Piper V2, Vampire |

Module catalogue and load order: CLAUDE.md §6 and `templates/episode/film/src/README.md`.

## audio/
| Folder | Engine | Use for |
|---|---|---|
| `dp_engine/` | Dancing Plague engine (`engine.py`, `render.py` mix/master, `song.py` DP composition, `qa.py`, `analysis/` EP01 reconstruction, `TRANSCRIPTION.md`) | the house sound: pipe + fiddle hook, hurdy-gurdy, drone, club kick, riq. Dead Queen V2 used it unchanged |
| `vcsl_engine/` | English Sweat shared VCSL engine (`instruments`, `sweat_inst`, `dsp`, `samples`, `qa`, `render`, `song`) | recorders, harpsichord, bells, percussion from VCSL (needs `VCSL_DIR`) |
| `yellow_fever_ext/` | the VCSL engine + `yf_inst.py`, `clicks.py`, `chordcheck.py`, `spec.py`, newest `qa.py` | de-gritted fiddle, marimba, harp, ocarina, slide bass, soft insect motifs |
| `vampire_degrit/` | `render.py` with `degrit()` + `VAMP_*` switches, `vamp_inst.py`, `clean_*_env.sh`, `diagnostics/` | removing grind; reproducing the clean Vampire masters |
| `grit_check.py` | grit measurement + calibration table of all approved masters | every new track (CLAUDE.md §9) |

**Banned calls:** `voice() choir() hum() chant() breath() laugh()` in `instruments.py` (synthesised voices were
rejected: PRODUCTION_MEMORY §3). `instruments.py` is identical (md5 83f4c413…) in vcsl_engine, yellow_fever_ext and
vampire_degrit; `dsp.py` exists in two variants (vcsl/yellow_fever vs vampire). Keep each folder intact: the files
import each other by name.
