# JIAO QI V2: what changes, what stays, who paints what
Client's brief, word for word: `../BRIEF_V2.md` (the law; read it completely). V1 (`film_full/`, `../JIAO_QI_FULL_V1_1080P60.mp4`) is approved as a whole and stays untouched. V2 is built in **`film_v2/`** (this folder). "Do not rebuild the entire video. Focus on the following targeted improvements."

## Fixed for everybody
- Cuts, captions, music, narrator, sound: exactly as in V1 (the finished sound track of V1 is used again, bit for bit). **Your shots keep their start, their end and their hits**; the effects that already lie under them (see `tools/mix.py`: footfalls, bowl, thuds) keep fitting your picture.
- Characters, costumes, rooms, light worlds, palette, grading: as in V1. Dark Chinese atmosphere.
- Strictly drawn 2D: ink contours of varying weight, flat painted washes, drawn shadow shapes, hatching. NO 3D look, no plastic highlights, no smooth airbrushed tubes, no simplified diagrams, no distorted proportions, no glowing silhouettes. Light comes from a source and falls on tissue; **nerves are pale ivory-gold cords with an ink contour, not neon**; a glow is small, rare and has a reason (an impulse, the lamp).
- Every shot you do not own stays pixel-identical to V1. Do not change shared functions (or anything other shots use): copy under your prefix.
- `PAINTERS.md` and `ENGINE_GUIDE.md` go on being valid (read them), with `film_v2` in place of `film_full`.

## The anatomical plates (new, the heart of V2)
`src/data/at_*.js` hold flat outlines, drawn shadow shapes, inner contours and muscle fibres of a REAL adult body (reference: BodyParts3D 4.0, (c) The Database Center for Life Science, CC BY 4.0; laid flat by `tools/anatomy`). `src/at_lib.js` inks and paints them in our manner; read its header. Pictures: `SP/bench2/plates_*.jpg`; look at them live with `lab/at_plates.html` (renderFrame(n) = plate n of its LIST).
`const P = atPlate('heart'); atPaint(x, P, { sty: AT_STY.night, lw: 1.5, only: d => /ventricle/.test(d.n), fib: 1, rim: 0.4, seed: 3 })` paints into any context (its transform decides place and size; the plate's own pixels are the coordinates, `P.s` pixels per metre, `P.w`, `P.h`). `P.sil` outline of the body (or of the heart), `P.nerves` [{ n, w, lv 0 cord 1 trunk 2 branch 3 twig, sd side, p, v }] (points as steps: `atDec([o.p])[0]`; `v` = '1' where nothing hides it), `P.cut` cut faces of the opened heart, `lungR/lungL/fisR/fisL` lungs and fissures.
| plates | what |
|---|---|
| `front_mus front_skel front_ves front_org front_brain front_nerv` | standing man from the front, 1720 x 4260, all on the same coordinates: muscles, skeleton, limb vessels, organs with great vessels, brain, nerves |
| `obl_mus obl_deep obl_skel obl_org obl_nerv` | the same man turned 28 degrees, feet to shoulders, 1720 x 3560 |
| `seat_skel seat_mus seat_ves seat_org seat_brain seat_nerv` | Lin on the floor as in I1/I4: back against the bed, hands on the sick shin, from his right side, 2100 x 2300 |
| `calf_mus calf_soleus calf_deep calf_nerv` | right lower leg from behind and inside: surface muscles; calf twins taken off; the deep bed with tibial nerve, posterior tibial artery and its two veins |
| `heart heart_wall hsec` | the heart from the front with great vessels, coronary arteries and veins; the bare walls; the heart cut open through its four chambers (valves with cords, papillary muscles) |
| `chest_ribs chest_air chest_pv chest_org chest_nerv` | the chest from the front, 1500 x 1700, one set of coordinates: ribs and sternum, trachea and segmental bronchi, pulmonary vessels, heart with diaphragm, vagus and phrenic nerves |
Need another view, another cut, a closer scale, other layers? `tools/anatomy/build.py` makes a plate in seconds: add your OWN function in a new file `tools/anatomy/build_<prefix>.py` that imports from `build`, and write `src/data/at_<prefix>_*.js`; never change `atlas.py vector.py body.py build.py`. Load your data files in lab pages through `window.MORE = ['data/at_...', ...]` and tell the director their names for `scripts.js`.
**The plates are the drawing under the painting, not the finished picture.** Paint them ONCE into canvases in your Init, then add what makes a picture: tissue between the things (fat lobules, fascia, small vessel nets, connective threads), wet edges, cast shadows of one organ on the next, colour that turns from warm light to cool dark, second and third tone, hatching, light from the story's own source, depth planes, particles. The coordinates of the plates are your skeleton for movement: warp with meshes or strips, displace outlines, let fibres shorten, let vessels swell. **Everything alive moves by itself**, not only the camera.
Animation of a painted plate: cut it into parts (`only`), paint every part into its own canvas, then draw those with their own transform; for a wringing or bulging surface draw the canvas in 40-80 strips or a triangle mesh (`ctx.transform` + clip; overlap the triangles by 0.7 px). Budget under 1200 ms a frame.

## Who paints what (V2)
| prefix | shots | brief point |
|---|---|---|
| `na` (new) | A1 (3.582-5.373), A2 (12.090-13.881) | nervous system 12-15 s; the climb from the foot to the heart |
| `cu` + `lo` | C1 (0-0.448), C2 (-1.343); L3 (16.567-17.910), L4 (-18.806) | opening 0-2 s; falling physics 17-19 s |
| `sw` | W2 (27.761-29.104), W3 (-30.448) | edema 28-31 s |
| `hb` (new) | I4 (36.269-37.612), I6 (38.508-39.403), H4 (43.433-44.776) | full body 36-39 s; lungs 43-46 s |
| `ht` (new) | H1 (39.403-41.194), H3 (42.090-43.433), H6 (45.672-46.567) | heart 39-43 s |
| `mo` | M2 (53.731-55.522), M3 (-57.313), M4 (-60.0) | final anatomy 54-60 s |
| `hr` | I1 (32.239-33.582), I2 (-35.373), I3 (-36.269), I5 (37.612-38.508), H2 (41.194-42.090), H5 (44.776-45.672) | horror 32-39 s; laboured breathing |
New prefixes write `src/<prefix>_set.js` (with `<prefix>Init()`) and `src/<prefix>_shots.js`; a shot registered with the same start and end as an old one replaces it (na, hb and ht are loaded after an and he). The others change their own files in `film_v2/src/`.
Neighbours must still fit: the first and last frames of your shots against what comes before and after (V1 frames: `SP/v1/f_<seconds>.png`, or cut one out of the MP4).
