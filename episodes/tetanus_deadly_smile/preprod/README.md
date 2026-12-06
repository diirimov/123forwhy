# TETANUS — THE DEADLY SMILE · pre-production package (for approval)

Nothing here is final animation. These sheets fix the **visual direction** before shot production starts.
The approved soundtrack is untouched: `music/TETANUS_*.wav` are byte-identical to `tetanus/exports/` (SHA-256 checked:
FINAL `de601d32…d9fc`, MUSIC_ONLY `53249e75…b2e9`, SFX_STEM `9b03c087…b603`).

| File | What it shows |
|---|---|
| `01_BEATMAP.jpg` | The film clock: 6 sections, 37 bars, kicks/claps, the 10 signature hits (anvil/boom) with their gasps, crashes, teeth chatter, metal pings, fills, melody leaps, both freezes. Full data: `film/src/beat_map.js`, `film/BEATMAP.md`, `film/BEATMAP_AUDIO_CHECK.md`. |
| `02_OPENING_NARRATION_PREVIEW_8S.wav` | bm_george, "This disease can force you to smile.", starts at 0.08 s, music ducked 5 dB only under the line, sample-identical to the master from 2.743 s. |
| `TETANUS_OPENING_PREVIEW_6S.mp4` (`film/preview/`) | The first 6.5 s in motion with the real mix: ECU risus, subtitle, gasp, first impact, title slam. |
| `03_EMIL_BLACKSMITH_MODEL_SHEET.jpg` | Full-body rig (from KURU V3 `k2_body`), 1880 smith costume, the hammer cycle locked to strike times, walk, palette. |
| `04_FAMILY_AND_DOCTOR_SHEET.jpg` | Anna, Lena, the doctor: line-up for scale and costume. |
| `05_EMIL_EXPRESSIONS.jpg` | 12 expressions on the KURU V3 face rig, extended with tetanus channels (lock, strain, clench, risus, neck, veins, flush, pallor, cyan, spasm). |
| `06_LOCKJAW_AND_RISUS.jpg` | The lockjaw animation (intention → effort → a few mm of quivering → fails → panic), risus onset, and the attempt-vs-actual jaw graph. |
| `07_FAMILY_EXPRESSIONS.jpg` | Anna, Lena, the doctor; Emil breathless / exhausted / alive. |
| `08_ENVIRONMENTS_1880.jpg` | Forge, village street, family table, sickroom. |
| `09_INSIDE_THE_BODY_TODAY.jpg` | The wound (C. tetani with terminal spores), nerve signal healthy vs toxin-blocked, breathing muscles in spasm, the modern vaccine. |
| `10_REPRESENTATIVE_PREVIEWS.jpg` + `frames/` | Full 1080×1920 graded frames: the hook, the first impact, the village, the forge strike, opisthotonus. |

## Rebuild
```bash
cd episodes/tetanus_deadly_smile/film
python3 tools/make_beatmap_tetanus.py                         # checks the soundtrack checksums first
node tools/sheet.js lab/tt_faces.html#p1 out.png 1.5          # p1 | p2 | p3
node tools/sheet.js lab/tt_cast.html#smith out.png 1          # smith | fam
node tools/labmulti.js OUTDIR lab/tt_sets.html#forge@12.3 …   # forge street kitchen sickroom micro nerve0 nerve1 chest clinic open bed forge_shot street_shot
node tools/render.js 0 390 open.mp4 lab/tt_open.html          # the moving opening
```

## New modules (tt_ prefix, no clashes with the gen2 engine)
`src/tt_face.js` (KURU V3 face → tetanus channels, period hair, stubble, soot, busts), `src/tt_expr.js` (presets,
`ttLockjaw`, `ttRisusOnset`, `ttParoxysm` driven by `BM.events.sig`), `src/tt_body.js` (full-body figure, outfits,
hammer/tongs, forge/walk/idle poses, patient in bed with a profile head), `src/tt_sets.js` (8 locations, anvil,
sparks, coals, bed, quilt, bacillus, toxin, vial).
