# THE GREAT SMOG OF LONDON (1952): film, visual foundation v1

The approved music (`../music/output/full/TOXIC_LONDON_FINAL.wav`, VERSION 2 "TOXIC LONDON") and the story are locked.
The earlier skia prototype (`../anim/`) was rejected; this folder rebuilds the visuals on the house engine.

## Where the engine comes from
This folder began as a copy of `episodes/mad_hatters/film_v5` (branch `claude/gracious-ptolemy-5v3mvt`), the latest
version of the house Canvas2D engine that also drew TETANUS V4 (`tt_face.js`, `tt_body.js`, `tt_expr.js`, `tt_sets.js`)
and KURU (`k2_*`). Mad Hatters added `mh_child.js` (the child rig), `mh_body.js` and `bd5_hands.js`. Those files are
unchanged. `film.html` and `sfx/` are still Mad Hatters' and are not used yet.

The Great Smog work lives in four new files:
- `src/gs_cast.js`: Harry (the conductor; original identity), Meg, Rosie (on the house child rig), Londoner
  generator, 1952 overcoats, smog masks, `gsCol` (fixes `col(shade())` producing an invalid colour)
- `src/gs_sets.js`: the London street (terraces, pub, shops, K6, RT bus, taxi, zebra and Belisha beacons,
  Big Ben), stratus sky, depth fog and smog banks
- `src/gs_props.js`: handkerchief, conductor's fist, coal fire, parlour set
- `src/gs_stills.js`: the four approval stills

The cap badge is a generic winged wheel, not the London Transport roundel.

## Approval stills (no animation until these are approved)
`stills_v1/01_cough_ecu.png`, `02_family_fireside.png`, `03_street_before.png`, `04_street_smog.png`;
side by side with frames from the KURU V2 and TETANUS V4 final renders in `stills_v1/compare/`.

Render one still (from this folder):
    NODE_PATH=$(npm root -g) node tools/labh.js "stills.html#family" out.png 0.3
