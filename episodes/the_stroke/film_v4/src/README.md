# film/src — engine modules + a worked example

**Engine modules (byte-identical to `engine/animation/gen2/`; don't edit casually):**
core, stage, motion, fx, rig, props, k2_base, k2_lib, k2_face, k2_village, k2_text, mg_lib, mg_body, mg_dance.
`mg_lib.js` is the bridge the dancers need (light rigs `LT`, `person()`, `pers()`, `D()`). Extend `LT` per episode.

**Worked example from The Dead Queen's Dance V2 (replace these for the new episode):**
`beat_map.js` (regenerate from the new soundtrack), `mg_cast.js` (cast), `mg_sets.js` (sets), `mg_shots_a…d.js`
(shots), `mg_main.js` (driver: fonts, post, captions, final title). As shipped, `film.html` renders the Dead Queen
V2 film frame-identically (`setup/verify_env.sh` checks this), so the template is proven to work.

Load order (film.html): core → beat_map → motion → stage → rig → props → fx → k2_base → k2_lib → k2_face →
k2_village → k2_text → cast → sets → mg_lib → mg_body → mg_dance → shots → main. A `const` clash between files
silently empties `SHOTS`, so prefix new globals with the episode's initials.
