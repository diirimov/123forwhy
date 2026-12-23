# Working rules for the four set painters

Film folder: `/home/user/123forwhy/episodes/deadly_blue_glow_1987/film`. Read `ART_DIRECTION.md` and `STORYBOARD.md` first, then `src/db_kit.js` (palette and helpers), `src/bm_ink.js` (ink, poly, line, camPr, planeRows, wallCols, litLayer), `src/k2_base.js` (lg, rg, shade, tint, smoothPath, soft).

**The benchmark you must match** (same studio, same hand): `/tmp/claude-0/s/283491871227/scratchpad/ref/bmf/`. LOOK at the pictures with the Read tool before you write a line: `preview/frames/06_the_chamber.jpg`, `07_colin_and_the_mirror.jpg`, `04_court_dress.jpg`, and the stills in `/tmp/claude-0/s/283491871227/scratchpad/bmst/`
(`s_46.3.jpg`, `s_47.5.jpg`, `s_20.5.jpg`, `s_54.6.jpg`, `s_22.6.jpg`). Then read how they were painted: `film/src/bm_chamber.js` (a room), `film/src/bm_sets2.js` (buttery, ruined hall, floor debris, table), `film/src/bm_hall.js`, `film/src/bm_macro2.js` (macro shots), `film/src/bm_water.js`.
You may copy helper functions from there into your file under your own prefix. Your work has to stand beside those frames: the same density of detail, ink joints, hatching, stains, layered depth, light pools. A flat gradient box with a few rectangles is a failure.

- Write ONLY your own file(s) in `src/` and your own lab page(s) in `lab/` (see `lab/kit.html` for the pattern: `data-mods="db_street"` loads the engine, the kit and your file). Never touch other files. Do not use git.
- Every global in your file starts with your prefix. Give an `xxInit()` that paints the cached textures (called once before the first frame).
- Pure functions of `t`. Draw the whole 1080 x 1920 frame, also where the camera overscans by 5 % (the director adds small camera moves: x, y, z, f, r may all vary a little around the values you recommend, so nothing may break when the camera shifts by +-40 cm or 6 % zoom).
- Near-plane safety: clip or skip anything that comes closer than about 20 cm to the camera.
- Things that live: leaves, wires, curtain, dust, fan, light flicker, passing shadows: small, slow, driven by t. Expose anything the music should trigger as a number in `o` (for example `o.win[3] = 0..1`).
- Characters are drawn by the director between your back and front layers: leave clear standing room where the brief says, put the floor contact zone in a readable light, and return anchors (screen or world positions) the director needs.
- Check your work by eye, many times: `node tools/still.js lab/yourpage.html /tmp/claude-0/s/283491871227/scratchpad/st/<prefix>_x.jpg "0.5,1.5"` then Read the picture. Judge it against the benchmark: composition, perspective, ink weight, richness, no empty areas, no floating things, no wrong scale (a door is 210 cm, a table 76, a chair seat 45, a grown-up 170).
  Draw a rough 170 cm test figure in the lab page (not in your file) to check the scale. Iterate until it is beautiful. `MS=1` prints the milliseconds per frame.
- The machine has 4 cores shared by five people: one browser at a time, no videos, keep each still run under a minute.
- When done, reply with: the function list with exact signatures and options, recommended camera(s) per shot, the world position of the clear standing room and of anchors, ms per frame, what you are not happy with. Under 500 words.
