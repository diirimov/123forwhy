# The Werewolf Medicine: the film

One HTML page draws every frame as a pure function of time (`film.html`, `window.renderFrame(t)`); the script order is in `scripts.js`.

- House modules, copied and extended: `core stage fx k2_base` (engine), `gz_face gz_hair gz_body gs_hand3 gz_acting gz_set0` (Gelastic Seizures V2: faces, hands,
  acting), `bm_ink bm_cast` (The King's Last Ball: marks, beards). Added here: gums and a round skull for babies, bare arms with fur, short sleeves,
  `fo: 1` on an arm (upper arm behind, forearm in front), `front` on a hand (which fingers lie over the thing it holds).
- `wm_base` clock of the score, `hit / act / ghowl`, light rigs, the moon through a Spanish blind. `wm_beats` note times from the score (generated).
- `wm_cast` people, garments, the down on the skin (`wmFur`, `wmArmFur`, growth 0..1). `wm_props` label, bottle, syringe, drop. `wm_text` title and captions.
- Scenes: `wm_home` 1-10, `wm_town` 3, `wm_clinic` 11-15, `wm_skin` 16-19, `wm_map` 20-22, `wm_cause` 23-27, `wm_end` 28-32. `wm_table` is the shot table, `wm_main` captions, grades, driver.
- `tools/mix_full.py`: locked track + the line + a thin effects layer; outside the line's window the music is untouched.
