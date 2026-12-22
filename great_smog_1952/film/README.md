# THE GREAT SMOG OF LONDON (1952): film, visual foundation v1

The approved music (`../music/output/full/TOXIC_LONDON_FINAL.wav`, VERSION 2 "TOXIC LONDON") and the story are locked.
The earlier skia prototype (`../anim/`) was rejected; this folder rebuilds the visuals on the house engine.

## Where the engine comes from
This folder began as a copy of `episodes/mad_hatters/film_v5` (branch `claude/gracious-ptolemy-5v3mvt`), the latest
version of the house Canvas2D engine that also drew TETANUS V4 (`tt_face.js`, `tt_body.js`, `tt_expr.js`, `tt_sets.js`)
and KURU (`k2_*`). Mad Hatters added `mh_child.js` (the child rig), `mh_body.js` and `bd5_hands.js`. Those files are
unchanged. `sfx/` is still Mad Hatters' and is not used.

The Great Smog work lives in four new files:
- `src/gs_cast.js`: Harry (the conductor; original identity), Meg, Rosie (on the house child rig), Londoner
  generator, 1952 overcoats, smog masks, `gsCol` (fixes `col(shade())` producing an invalid colour)
- `src/gs_sets.js`: the London street (terraces, pub, shops, K6, RT bus, taxi, zebra and Belisha beacons,
  Big Ben), stratus sky, depth fog and smog banks
- `src/gs_props.js`: handkerchief, conductor's fist, coal fire, parlour set
- `src/gs_stills.js`: the four approval stills

The cap badge is a generic winged wheel, not the London Transport roundel.

## Approval stills (approved)
`stills_v1/01_cough_ecu.png`, `02_family_fireside.png`, `03_street_before.png`, `04_street_smog.png`;
side by side with frames from the KURU V2 and TETANUS V4 final renders in `stills_v1/compare/`.

Render one still (from this folder):
    NODE_PATH=$(npm root -g) node tools/labh.js "stills.html#family" out.png 0.3

## Opening preview, 0-15 s (awaiting approval; the other 45 s are not rendered)
`opening_v1/GREAT_SMOG_OPENING_PREVIEW_15S_1080P60.mp4`, page `film.html`, driver `src/gs_main.js` (title, captions).
Cuts sit on beats of the 134 BPM grid (`GS_T(bar, beat)`, 1-based), except S1 to S2, which is on the half beat.

| Shot | Time (s) | Picture | File |
|---|---|---|---|
| S1 | 0.000-1.567 | the cough, extreme close-up | `gs_shots_a.js` |
| S2 | 1.567-2.239 | the soot on the handkerchief (his view) | `gs_shots_a.js` |
| S2b | 2.239-3.134 | fear | `gs_shots_a.js` |
| S3 | 3.134-6.716 | pull-back from the platform, main title 3.36-6.25 | `gs_shots_a.js`, `gs_bus_rear.js` |
| S4 | 6.716-8.060 | 5 December: the cold street through a frosting window | `gs_shots_b.js` |
| S5a | 8.060-9.403 | warming his hands at the hearth | `gs_shots_b.js` |
| S5b | 9.403-10.746 | Meg tips the coal, Rosie watches | `gs_shots_b.js` |
| S6 | 10.746-11.642 | coal hits the fire, macro | `gs_shots_b.js` |
| S7 | 11.642-12.537 | firelight on his face | `gs_shots_b.js` |
| S8 | 12.537-15.000 | up with the smoke over the rooftops | `gs_shots_b.js` |

The street has a real camera depth (`GSV.camZ`): S3, S4 and S8 are dollies through the set, not zooms.

### Sound
    python3 tools/mix_film.py --music ../music/output/full/TOXIC_LONDON_FINAL.wav --voice assets/narr/narration.wav --start 0.70 --duck 9 --voice-rms -10 --release 0.35 --out assets/narr/FILM_MIX.wav
    python3 tools/gs_sfx.py --cough COUGH.wav --mix assets/narr/FILM_MIX.wav --out assets/narr/FILM_MIX_SFX.wav --stem assets/narr/SFX_STEM.wav
The approved music is ducked 9 dB under the voice, trimmed 1 dB overall for headroom, and otherwise unchanged.

### Render
    bash tools/render_segments.sh film.html 900 OUT 30     # then ffmpeg concat, see the end of that script

### Credits
- Cough: a real recording from the Coswara dataset (Indian Institute of Science), CC BY 4.0, trimmed and filtered.
- Voice: Kokoro TTS `bm_george` (Apache 2.0). Coal, bus, bell, wind and footsteps: synthesised in `tools/gs_sfx.py`.
- Fonts: Cinzel, Inter, Cormorant Garamond (OFL).
