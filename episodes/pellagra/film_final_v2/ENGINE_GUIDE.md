# ENGINE GUIDE (read `FILM_PLAN.md` first, then `PAINTERS.md`, then this)
HTML5 canvas 2D, 1080x1920, headless Chromium. `window.renderFrame(t)` is a **pure function of t**: no Math.random (use `rngFrom(seed)()`, `hash(n)`, `fbm(x, seed)`, `noise1(x, seed)`), no state between frames, no Date.
All files are plain scripts sharing one global scope: **prefix every global you create** with your prefix. Never edit shared files (core, stage, k2_base, bd5_hands, gz_*, gs_*, jf_*, ds_*, sy_*, bm_*, la_*, film.html, scripts.js). If a shared function is wrong for you, copy it into your file under your prefix and report it.

## Register a shot
```js
sh(bt(9), bt(15), (ctx, t, u, S) => { ... }, { vig: 0.5, grade: 'party', grain: 0.06 });   // u = t - t0. grade: panic party street hush, or [top, mid, bottom] soft-light rgba strings
```
Your shots must tile your time ranges exactly (FILM_PLAN.md). Captions are done elsewhere. Heavy static backgrounds: paint them ONCE in `<prefix>Init()` or lazily (`ihOnce('name', () => haPane(wCm, hCm, pxPerCm, (x, w, h) => {...}))` gives a painting with mip levels for haFace / haCols / haRows). `pooled(key, w, h)` returns a CLEARED reusable canvas for per-frame layers (own keys!).

## Time and music (136 BPM; beat JB = 0.441176 s, bar BAR = 1.764706 s)
`bt(n)` = beat n counted from the DROP at 3.800 s (negative before it); every note is in BEATS.md. bt(28) = 16.153 the shout, bt(30) = 17.035 the dark drop. `LAB_.violin` / `.reeds` ([t, midi, seconds]), `.kicks`, `.claps`, `.words`. `hitEnv(t, times, decay)`; `kickE(t)`, `clapE(t)`, `leadE(t)` (violin), `reedE(t)`, `envE(t)` loudness; `lead(t)` -> [midi, envelope, seconds since]; `snap(t, q, d)` 0->1 in d seconds from q.

## Space
World in centimetres, y up, z toward the camera when yaw = 0. Camera `{x, y, z, f, hy, r}` looks along -z; scale at depth Z = f / (cam.z - Z) px per cm; `hy` = screen y of the camera's height
(default 960). `const pr = camPr(cam); pr(X, Y, Z)` -> [sx, sy, pxPerCm, depth]. Leo is about 178 cm tall, eyes at about 166. Long lens = big f and far z (portraits: z 120-200, f 900-3000).
`headCam(pose, headScale, sx, sy, {d})` frames a head: headScale 1 = face about 440 px high; 1.6 = close-up; 2.5+ = extreme close-up. `track(t, [[t0, v0], [t1, v1, ease], ...])` keys for numbers, arrays, poses
(ease belongs to the segment that ENDS there: smooth, smoother, lin, eO4, eIO, bO ...). `span(t,a,b)`, `lerp`, `clamp`, `easeOut(u,p)`, `easeIn`, `damp(t,t0,amp,freq,decay)`, `tremor(t, amp, seed)`, `shake(t, amp, seed, freq)`.
Clip polygons that pass behind the camera; draw far things first.

## The people of this film: `src/ih_cast.js`, `src/ih_crowd.js` (read both headers)
- **`ihFig(ctx, cam, F, t)`** draws anybody indoors; heads turn all the way round (front, profile, back). ids: `boy` THE BOY, `mum` THE MOTHER, men `fid olaf dom karl jan pete milo opa`, women `anna lena nora kate mary tess`, children `gus ella finn rosie`. Faces: `IHF.calm joy warm laugh awe tender huh alarm fear terror shout press`; mix with `mixP(a, b, k)`; keep them alive with `ihAlive(face, t, seed)` (blinks, small eye movements).
- `F.sway: [x, y]` px-like inertia of hair and scarf; the boy's scarf: `F.scarf = { sw: [x, y] cm the ends are carried, len: 34, side: 1 }`. Skirts: `F.skirtO = { sway: cm, flare: 11, hem: 8 }`.
- `ihAct / ihGo / ihCouple / ihMany / ihRunBy`: cycles, couples, crowds from sprites, silhouettes before the lens.
- Steps that matter (close, turning, stopping): `laWalk` + `laLegs` + `laStepsOn` below.
- Outdoors, with hats and coats: `moFig(ctx, cam, F, t)` with `rosa clem stev frank nina tonio crCos crPor crClk crOldM crNavvy crFlo crOldW crNews` (front, 3/4, back; no profiles of hatted heads: |yaw + head| under 0.8 or over 2.4 look best).
- Hands in close-up: `KH` (`src/ih_hand.js`), the drawn hand the client approved ("anatomically convincing"). `K: 'k'` child, `'f'` woman, `'m'` man. NEVER use the rig's small hand larger than about 250 px.
- Things: `ihGift` (THE present), `ihBauble`, `ihFir`, `ihChair`, `ihSnow` in `src/ih_props.js`; the hall `ihHall ihTree ihHallFront ihHallSoft ihPresents ihFloorShade` in `src/ih_hall.js`.
- Light: `litLayer(ctx, c => { ihFig(c, cam, F, t) }, LIGHT.party(t))`; worlds `party panic street`, and `LIGHT.drain(t, { drain: 0..1 })` between party and panic; pass the matching `Lt: LT.party | LT.panic | LT.street` in F.

## The figure in general: `ihFig` (ctx, cam, F, t) -> {pr, s, head:[x,y], hs, armS, legS}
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
`litLayer(ctx, c => { laMan(c, cam, F, t); ... }, LIGHT.stage(t, { x, y (where the light falls on screen), mul, blur, a }))`. Worlds (la_base.js): `stage house fire pool wings dawn cold bulbs murk`; pass the matching `Lt: LT.stage` ... to the figure. `mul` is the shadow colour, `warm` glows bring light back, `rims` edge light. Several figures can share a layer;
out-of-focus foreground/background layers use `blur`. Add contact shadows (`contactShadow`, `shadowEll`), shadows of people on walls, glow (`glow(ctx,x,y,r,colour,a)`), dust in beams. Each litLayer costs ~60-120 ms: at most 3 per frame. Budget: **under 1200 ms per frame**, ideally 600.
`gzRib(ctx, pts, w0, wm, w1)` tapered ink stroke with current fillStyle; `ink(ctx, w)` strokes the current path;
`lg/rg` gradients; `cm(hexA, hexB, k)` mix; `col(hex, alpha)`; `smoothPath(ctx, pts, closed)`; `liquid`, `burst`, `dust` particles in jf_act.js. Every set needs ink lines, material, wear, a light source you can point at, depth in at least 3 planes, and life in the background.

## What the client has rejected before (do not repeat)
Stiff "puppet" acting (move the whole body: eyes lead, head follows ~0.1 s later, then chest; weight shifts; anticipation, overshoot, settle); frozen shots; empty or blurred-gradient backgrounds; hands that float, bend wrongly at the wrist, or lie as slabs over a face; an arm passing behind its own
head by mistake; props that do not touch the hand; feet that slide; clothes like boxes; repeated framings; cloned crowds; glossy "3D" looks; gore; harsh cuts of light faster than ~3 per second (photosensitivity). Judge hands and faces only at full size.
The dead are shown with restraint. Never comic, no gore.

## Paint box
`sy_hall.js` (prefix ha: the ballroom of our Syphilis film) and `sy_corr.js` (co), `sy_dine.js` (dn) are loaded: gilding and ornament (`haGild haLeaf haShell haRose haSwagG haFrameR haBands haColumn haDamask`), drapery (`haDrape haSwag haTail haTassel`), chandelier, candle and lamp drawing, painted panels in true perspective (`haPane haCols haRows haFace`), read their headers and use them. Fire: `bm_fire.js` (`fiTongues fiFamily fiGlow fiSparks fiSmoke`, demo `lab/bmfire.html`) and `bm_fire2.js` (`f2Tongues f2Smoke f2Embers`), the fire of THE BURNING MEN. Hands in close-up: `sy_hands.js` (`hdHand hdSleeve hdT`) on `gsHand3`. `fogLayer`, `glow`, `dust`, `burst`, `liquid` in stage.js / jf_act.js.

## See your work
First `export NODE_PATH=$(npm root -g)`. `node tools/look.js lab/<prefix>_film.html OUT.jpg "4.6,4.8,5.0" 420` one labelled sheet (prints ms per frame). A single full-size frame: `node tools/still.js lab/<prefix>_film.html OUT.png 8.2`. Look at motion strips (6-8 frames 0.06 s apart) for every important action, not only at poses.

## Changed on the way (shared code)
- `laCaneProp`: the cane runs through the closed fist. `laGlint(ctx, F, k, t)` after litLayer: the glint of his diamonds. `jf_body.js`: the shoulder seam of tailcoats and gowns no longer leaves an arc or a black crescent on the chest.

## Traps found in earlier films (each one was a complaint of the client)
- The body rig decides by depth whether a forearm or its sleeve is drawn on top and can switch in one frame: look at slow arm movements frame by frame.
- Give every arm a sensible elbow: `el` is a DIRECTION VECTOR, not a point: down and slightly out is `[-0.8, -0.55, 0.1]` for the right arm (x < 0) and `[0.8, -0.55, 0.1]` for the left. A positive y lifts the elbow like a marionette.
- Figures seen from above with a high camera look as if they float: keep the camera near eye level.
- A strong coloured light on a face looks demonic on a phone: a face stays skin-coloured, fire only on its edge.
- A bright sweep on every beat comes near three flashes a second: not allowed (at most 2 strong brightness jumps a second over the whole picture).
- Anything switched on by a threshold pops in one frame: fade or move it in.

## New tools of the full film
- `jfFeet(ctx, cam, F, {k, c})`: the contact shadows of both feet; before the lit layer. Men in evening dress now wear real shoes (`jfShoe`: sole, ball, heel, toe cap); `legs[i].pit` > 0 heel up (rolls over the ball), < 0 toe up (on the heel), `legs[i].tr` turn of the foot.
- `laWalk(t, S, o)`: a walk or run made of contacts. `S = [[time, foot 0 right | 1 left, x, z, turn], ...]` in world cm; `laStepsOn(t0, dt, n, x0, z0, dir, len, {w, tr, first})` makes a straight one (dir 0 towards the audience, PI/2 to screen right; dt = JB puts every step on a beat). `const w = laWalk(t, S, { yaw, st: 0.62 walk | 0.38 run, lift, h, sway }); const P = laLegs(PZ({ ...w.pose, R, L }), w); F = { x: w.x, z: w.z, yaw: w.yaw, pose: P }`. `w.u`, `w.side`, `w.v`, `w.down` drive arms (opposite arm swings forward), cape, chest. Turning on the spot, stepping back, standing still: just more contacts. See `lab/walk.html`.
- `laWipe(ctx, t, k)`: his cape sweeps over the lens (0 -> 1 covers, 1 -> 2 uncovers).
- `buLit(ctx, draw, L, buBox(cam, F))` / `auLit`: the lit layer on a part of the picture, about 3 times faster per person: use it for small and single figures.
- Fire of this film: `bu_set.js` (`buFlames buRow buRoots buBurnt buRag buPiece buBurst buFlakes buCurtain buSparks`). Theatre: `th_set.js` (`thHall thFront thSoft`). House and people: `au_set.js` (`auHouse auPerson auSit`). Close hands: `hd_set.js` (`hdBig hdArm hdSpark`). Read their headers; call them instead of drawing the same thing again.
- `lab/<prefix>_film.html` loads all sets and only your shots; `film.html` plays everything with captions.
