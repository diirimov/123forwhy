# ENGINE GUIDE (read `FILM_PLAN.md` first, then this, then `PAINTERS.md`)
HTML5 canvas 2D, 1080x1920, headless Chromium. `window.renderFrame(t)` is a **pure function of t**: no Math.random (use `rngFrom(seed)()`, `hash(n)`, `fbm(x, seed)`, `noise1(x, seed)`), no state between frames, no Date.
All files are plain scripts sharing one global scope: **prefix every global you create** with your prefix. Never edit shared files (core, stage, k2_base, bd5_hands, gz_*, gs_*, jf_*, ds_*, sy_*, jr_*, cr_cast, mo_*, fl_*, film.html, scripts.js). If a shared function is wrong for you, copy it into your file under your prefix and report it.

## Register a shot
```js
sh(bt(9), bt(15), (ctx, t, u, S) => { ... }, { vig: 0.5, grade: 'parade', grain: 0.06 });   // u = t - t0. grade: a name from GRADE (fl_base.js: room cold parade sick ward) or [top, mid, bottom] soft-light rgba strings
```
Your shots must tile your time range exactly: use `bt(n)`. Captions, title and sound are done elsewhere. Heavy static backgrounds: paint them ONCE in `<prefix>Init()` onto `mkCanvas(w, h)` (called automatically: brInit clInit paInit crInit ouInit hoInit). `pooled(key, w, h)` returns a CLEARED reusable canvas for per-frame layers (own keys!).

## Time and music (136 BPM, electro swing; beat JB = 0.441176 s, bar BAR = 1.764706 s)
`bt(n)` beat n from 0.000 (n may be a fraction); `kb(b, step 0..15)` bar b of the song (b = 0 is the DROP at 3.970588 s = bt(9)), swung as it is played. `LAB_.kicks`, `.claps`, `.lead`, `.alto`, `.bass` ([t, midi, seconds]), `.brass` [t, seconds], `.hint` (trumpet under the narrator), `.snaps`, `.words` [[word, start, end]], `.env`.
`hitEnv(t, times, decay)` 1 at each time then decays; `kickE(t)`, `clapE(t)`, `leadE(t)`, `brassE(t)`; `envE(t)` loudness 0..1.2; `lead(t)` -> [midi, envelope, seconds since its start]; `snap(t, q, d)` 0->1 in d seconds from q.
Words: In 0.21, nineteen 0.28, eighteen 0.69-1.36, a 1.36, deadly 1.42, flu 1.82-2.34, started 2.34, turning 2.79, people 3.15, BLUE 3.52-3.96.

## Space
World in centimetres, y up, z toward the camera when yaw = 0. Camera `{x, y, z, f, hy, r}` looks along -z; scale at depth Z = f / (cam.z - Z) px per cm; `hy` = screen y of the camera's height
(default 960). `const pr = camPr(cam); pr(X, Y, Z)` -> [sx, sy, pxPerCm, depth]. Leo is about 178 cm tall, eyes at about 166. Long lens = big f and far z (portraits: z 120-200, f 900-3000).
`headCam(pose, headScale, sx, sy, {d})` frames a head: headScale 1 = face about 440 px high; 1.6 = close-up; 2.5+ = extreme close-up. `track(t, [[t0, v0], [t1, v1, ease], ...])` keys for numbers, arrays, poses
(ease belongs to the segment that ENDS there: smooth, smoother, lin, eO4, eIO, bO ...). `span(t,a,b)`, `lerp`, `clamp`, `easeOut(u,p)`, `easeIn`, `damp(t,t0,amp,freq,decay)`, `tremor(t, amp, seed)`, `shake(t, amp, seed, freq)`.
Clip polygons that pass behind the camera; draw far things first.

## People of 1918 (what exists already; everything can be restyled in your own file under new ids)
- Bodies and heads: `syFig(ctx, cam, F, t)` (men gm1..gm6, women gw1..gw6, adele: heads turn all the way round) and `jfFig` / `dsFig` for the working people of 1919 from THE GREAT MOLASSES FLOOD and JACK THE RIPPER: ids `frank clem stev rosa nina tonio` and `crCos crPor crClk crOldM crNavvy crFlo crOldW crNews` (caps, bowlers, overcoats, shawls, kerchiefs; clothes are built with `jrC(shirt, trousers, crCoatO(coat, hem, waistcoat, {shirt}))` in `src/cr_cast.js`, `src/jr_cast.js`, `src/mo_cast.js`; hats are rings in `HATS`, neckwear `CRNK`, shawls `CRSH`, skirts `CRSK` and `jrSkirt`). Look at pictures of them: `/tmp/claude-0/s/381702386776/scratchpad/h1.png`, and write yourself a lab page (copy `lab/heads.html`).
- A new person = `JF.myId = SP({...}, {...})` or `moP({...})` (face: copy a neighbour and change age, skin, hair, eyes, nose, jaw), `JO.myId` (clothes), `DSK.myId` (size). Prefix your ids too.
- Our earlier films (read, copy into your file under your prefix): SP/ref/rotsrc/episodes/rotting_factory_girls/film/src (factory hall `ha_set`, workshop `di_set`, hospital WARD and screens `ho_set`, bed at night `dk_set`, street march with banners `ga_set`), SP/ref/mol/episodes/great_molasses_flood_1919/film_full/src (Boston street, shops, brick houses `st_set`, crowd shots `f*_shots`), SP/ref/gal/episodes/plague_of_galen/film/src (army marching toward us in rows `mk_set mk_shots dr_set`, crowd `gt_set`), SP/ref/laf/episodes/great_lafayette_1911/film/src (audience `au_set`, stage). Finished films as mp4 lie beside them.
- The march: `fl_march.js` (from GALEN): `fmMarch(t, o)` pose of a marching man, one step on every kick, planted feet stay planted; `fmZ` where he is; `fmCrowdBake / fmCrowdDraw` sprites in 12 phases for far rows. It calls `fmFig`, `fmScutum`, `fmPilum` of the Romans: give it a drawing function of your own instead (copy and adapt under your prefix).

## The figure in general: `syFig` (ctx, cam, F, t) -> {pr, s, head:[x,y], hs, armS, legS}
F = `{ id, out, x, y, z, yaw, pose, face, Lt: LT.studio, sway:[dx,dy] (hair), wind, bulk, noLegs, armOnly, lod, behind(ctx,info), mid(ctx,info) }`. ids: see below.
Outfits (`out`) default to the id; also `leoGown` (hospital pyjamas). Child and women's scale is automatic (`DSK`). yaw > 0 turns the figure to ITS left (screen right). |yaw + cyaw| near PI shows the back of the head.
Pose `PZ({ ... })`: `pel:[x, 93, z]` pelvis; `lean:[forward, side]` rad; `bend` forward curve of the spine; `cmp` 0..0.2 compress; `cyaw` chest, `hyaw` head turn; `hpit` nod, `hrol` tilt; `nk` neck; `shr:[R, L]` shoulders up (0..8 cm);
`br` breath; `fr`/`fl:[x, y, z]` feet; legs[i].kp knee direction; `R` / `L`: `{ h:[x,y,z] hand target in figure space, el:[x,y,z] elbow direction (a vector, e.g. [-0.8,-0.55,0.1]), pose:'relax|open|flat|feel|cup|rest|grip|fist|pinch' or gsPoseMix(a,b,k), ang (screen angle of the fingers), roll (0 back of
hand to us, PI palm), pitch, size, top:1 (drawn over the face/chest), behind:true/false, prop:(ctx, info)=>{} (something held: info.Wp wrist on screen, info.s scale) }`. R is the figure's right (screen left when it faces us, x < 0). Arm lengths 29.5 + 26.5 cm.
`walkPose(phase, stride)`, `headW(F, p)` head in the world, `toWorld(F, q)`, `reachTo(F, p, i, worldPoint)`. A chair/bed: set pel lower, feet, knees forward.
Face (independent controls, all animatable): `smile open wide sad press tremble upper cheek nose` mouth/cheeks; `browIn browOut browPinch browInL/R browOutL/R`; `lidU` (1 normal, 1.4 terror) `lidL blink`; `lookX lookY` (-1..1) `pupil` (0.6 fear); `wet tearL tearR dropL dropR` (0..1 falling tear);
`yaw pitch roll jawX swallow flush skew`; **`ris` 0..1.1 the locked grin, `rL rR` extra pull of one corner, `mass massL massR` jaw muscle, `sweat`, `fas` flickering fibres, `crow`** (only Leo). `LEO_RISUS` is the full face of the film. Life: `gzBlink(t, seed)`, `gzSacc(t, seed, amp)` -> [x,y].
A real smile: smile .8, open .25, cheek .8, lidL .4, lidU .85 (eyes join in). The risus: never use `smile` or `open` with it; the eyes contradict it.
`dsHead(ctx, id, x, y, scale, face, LT.x, t)` a head alone. `eyeGlints(ctx, id, R.head[0], R.head[1], R.hs, face, a, colour)` wet highlights after lighting.

## Light: always light people in image space
`litLayer(ctx, c => { syFig(c, cam, F, t); ... }, LIGHT.parade(t, { x, y (where the light falls on screen), mul, blur, a }))`. Worlds (fl_base.js): `room parade sick ward`; pass the matching `Lt: LT.parade` ... to the figure. `mul` is the shadow colour, `warm` glows bring light back, `rims` edge light. Several figures can share a layer;
out-of-focus foreground/background layers use `blur`. Add contact shadows (`contactShadow`, `shadowEll`), shadows of people on walls, glow (`glow(ctx,x,y,r,colour,a)`), dust in beams. Each litLayer costs ~60-120 ms: at most 3 per frame. Budget: **under 1200 ms per frame**, ideally 600.
`gzRib(ctx, pts, w0, wm, w1)` tapered ink stroke with current fillStyle; `ink(ctx, w)` strokes the current path;
`lg/rg` gradients; `cm(hexA, hexB, k)` mix; `col(hex, alpha)`; `smoothPath(ctx, pts, closed)`; `liquid`, `burst`, `dust` particles in jf_act.js. Every set needs ink lines, material, wear, a light source you can point at, depth in at least 3 planes, and life in the background.

## What the client has rejected before (do not repeat)
Stiff "puppet" acting (move the whole body: eyes lead, head follows ~0.1 s later, then chest; weight shifts; anticipation, overshoot, settle); frozen shots; empty or blurred-gradient backgrounds; hands that float, bend wrongly at the wrist, or lie as slabs over a face; an arm passing behind its own
head by mistake; props that do not touch the hand; feet that slide; clothes like boxes; repeated framings; cloned crowds; glossy "3D" looks; gore; harsh cuts of light faster than ~3 per second (photosensitivity). Judge hands and faces only at full size.
The dead are shown with restraint. Never comic, no gore.

## Paint box
`sy_hall.js` (prefix ha) and `sy_corr.js` (co) are loaded: ornament, mouldings, drapery (`haDrape haSwag haTail`), wood panels, lamps, painted planes in perspective (`haPane haCols haRows haFace`): read their headers. `jr_mat.js`: brick, cobbles, wood of JACK THE RIPPER. `planeRows` / `wallCols` (fl_base.js) floors and side walls in true perspective. Hands in close-up: `sy_hands.js` (`hdHand hdSleeve hdT`) on `gsHand3`. `fogLayer`, `glow`, `dust`, `burst` in stage.js / jf_act.js.

## See your work
First `export NODE_PATH=$(npm root -g)`. `node tools/look.js lab/<prefix>_film.html OUT.jpg "4.6,4.8,5.0" 420` one labelled sheet (prints ms per frame). A single full-size frame: `node tools/still.js lab/<prefix>_film.html OUT.png 8.2`. Look at motion strips (6-8 frames 0.06 s apart) for every important action, not only at poses.

## Traps found in earlier films (each one was a complaint of the client)
- The body rig decides by depth whether a forearm or its sleeve is drawn on top and can switch in one frame: look at slow arm movements frame by frame.
- Give every arm a sensible elbow: `el` is a DIRECTION VECTOR, not a point: down and slightly out is `[-0.8, -0.55, 0.1]` for the right arm (x < 0) and `[0.8, -0.55, 0.1]` for the left. A positive y lifts the elbow like a marionette.
- Figures seen from above with a high camera look as if they float: keep the camera near eye level.
- A strong coloured light on a face looks demonic on a phone: a face stays skin-coloured, fire only on its edge.
- A bright sweep on every beat comes near three flashes a second: not allowed (at most 2 strong brightness jumps a second over the whole picture).
- Anything switched on by a threshold pops in one frame: fade or move it in.
