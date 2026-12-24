# ENGINE GUIDE (read `FILM_PLAN.md` first, then this, then `PAINTERS.md`)

HTML5 canvas 2D, 1080x1920, headless Chromium. `window.renderFrame(t)` is a **pure function of t**: no Math.random (use `rngFrom(seed)()`, `hash(n)`, `fbm(x, seed)`), no state between frames, no Date.
All files are plain scripts sharing one global scope: **prefix every global you create** with your prefix. Never edit shared files (core, stage, k2_base, bd5_hands, gz_*, gs_*, jf_*, ds_*, jr_*, film.html, scripts.js). If a shared function is wrong for you, copy it into your file under your prefix and report it.

## Register a shot
```js
sh(t0, t1, (ctx, t, u, S) => { ... }, { vig: 0.5, grade: 'dawn', grain: 0.065 });   // u = t - t0. grade: a name from GRADE (jr_base.js) or [top, mid, bottom] soft-light rgba strings
```
Your shots must tile your time range exactly (the times in `FILM_PLAN.md`). Captions, title and sound are done elsewhere: keep faces, hands and the action clear of the caption band (y 1290-1490) and leave the top 200 px free of anything important. Heavy static backgrounds: paint them ONCE in `<prefix>Init()` onto `mkCanvas(w, h)` (it is called automatically). `pooled(key, w, h)` returns a CLEARED reusable canvas for per-frame layers (own keys!).

## Time and music (134 BPM; beat 0.44776 s, bar 1.79104 s)
`st(bar 1.., step 0..15)` seconds; `JB` one beat, `BAR` one bar; `LEAD` the violin's note times; `GB.kicks`, `GB.snares`, `GB.brass`, `GB.lead` [[t, midi, length]], `GB.trills`, `GB.stop`; `hitEnv(t, times, decay)` is 1 at each time then decays; `kickE(t)`, `snareE(t)`, `noteE(t)`, `brassE(t)`; `stepAt(t, times)` counts how many have passed; `snap(t, q, d)` 0->1 in d seconds from q; `snaps(t, [[t0, v0], [t1, v1], ...], d)`.
Violin notes: eyes, head turns, light changes, reveals. Kicks and claps: feet, hands, impacts, cuts. Something meaningful must happen every ~0.4-0.8 s here; nothing may freeze.

## Space
World in centimetres, y up, z toward the camera when yaw = 0. Camera `{x, y, z, f, hy, r}` looks along -z; scale at depth Z = f / (cam.z - Z) px per cm; `hy` = screen y of the camera's height
(default 960). `const pr = camPr(cam); pr(X, Y, Z)` -> [sx, sy, pxPerCm, depth]. A man stands about 175 cm tall, eyes at about 163. Long lens = big f and far z (portraits: z 120-200, f 900-3000).
`headCam(F, headScale, sx, sy, {d, r})` (F = the figure object with id, x, z, yaw, pose) gives the camera that frames a head at (sx, sy): headScale 1 = face about 440 px high; 1.6 = close-up; 2.5+ = extreme close-up. `track(t, [[t0, v0], [t1, v1, ease], ...])` keys for numbers, arrays, poses
(ease belongs to the segment that ENDS there: smooth, smoother, lin, eO4, eIO, bO ...). `span(t,a,b)`, `lerp`, `clamp`, `easeOut(u,p)`, `easeIn`, `damp(t,t0,amp,freq,decay)`, `tremor(t, amp, seed)`, `shake(t, amp, seed, freq)`.
Clip polygons that pass behind the camera; draw far things first.

## People: `jrFig(ctx, cam, F, t)` -> {pr, s, head:[x,y], hs, armS, legS}
ids: `rose` (33, copper hair, black bonnet, green shawl), `carman` (44, flat cap, whiskers, brown coat), `pc` (constable, 39, helmet, ginger moustache, navy tunic; F.pose arms[1] `over: jrArmlet` gives him the striped duty cuff), `clerk` (27, bowler, spectacles, dark suit), `wife` (52, night-cap, cream nightgown, crimson shawl), passers-by `walkA` (bearded man), `walkB` (man in a bowler), `walkC` (woman in a bonnet). F: `{ id, x, z, yaw, pose, face, Lt: LT.dawn }`. Shawls and skirts come by themselves (`shawl: null` leaves one out).
F also takes: `sway: [dx, dy]` (hair, ribbons, shawl; head units, +-60 is strong), `noHat`, `noLegs`, `armOnly`, `lod`, `skirt`, `behind/mid/preHead/preTop/front(ctx, info)` hooks. yaw > 0 turns the figure to ITS left (screen right). |yaw + cyaw| near PI shows the back (women's bonnets have no back view: avoid; men are fine). A head alone: `jrHead(ctx, id, x, y, scale, face, LT.dawn, t)` (scale 1 = face about 420 px high, eyes at (x, y)). Face extra: `mess` 0..1 loose hair (rose), `hatTilt`, `sway`.
Pose `PZ({ ... })`: `pel:[x, 93, z]` pelvis; `lean:[forward, side]` rad; `bend` forward curve of the spine; `cmp` 0..0.2 compress; `cyaw` chest, `hyaw` head turn; `hpit` nod, `hrol` tilt; `nk` neck; `shr:[R, L]` shoulders up (0..8 cm);
`br` breath; `fr`/`fl:[x, y, z]` feet; legs[i].kp knee direction; `R` / `L`: `{ h:[x,y,z] hand target in figure space, el:[x,y,z] elbow direction, pose:'relax|open|flat|feel|cup|rest|grip|fist|pinch' or gsPoseMix(a,b,k), ang (screen angle of the fingers), roll (0 back of
hand to us, PI palm), pitch, size, top:1 (drawn over the face/chest), behind:true/false, prop:(ctx, info)=>{} (something held: info.Wp wrist on screen, info.s scale) }`. R is the figure's right (screen left when it faces us, x < 0). Arm lengths 29.5 + 26.5 cm.
`walkPose(phase, stride)`, `headW(F, p)` head in the world, `toWorld(F, q)`, `reachTo(F, p, i, worldPoint)`. A chair/bed: set pel lower, feet, knees forward.
Kneeling on one knee: pel [0, 52, 0], one leg f [12, 0, 26] kp [0, 0.4, 1], the other f [-10, 6, -34] with its knee near the ground (kp [0, -0.6, 1]).
**Faces.** `PF.calm tiredJ puzzled alert fear dread shock horror worried watchful grief disgust uneasy`. Mix with `mixP(a, b, k)`, add life with `jrAlive(face, t, seed, { sacc: 0.1 })` (blinks, small eye movements). Single controls on top: `smile open wide sad press tremble upper cheek nose` mouth and cheeks; `browIn browOut browPinch` (+ `browInL` ...); `lidU` (1 normal, 1.4 terror) `lidL blink`; `lookX lookY` (-1..1) `pupil`; `wet tearL tearR`; `yaw pitch roll jawX`; `sweat`.

## Light: always light people in image space
`litLayer(ctx, c => { jrFig(c, cam, F, t); ... }, LIGHT.dawn(t, { x, y (where the light falls on screen), r, k, mul, blur, a, warm: [[x, y, r, colour, alpha], ...] }))`. Worlds (LIGHT, LT and mostly GRADE too): `gas` (street at night) `moon dawn lantern` (light from below) `press hall` (one candle) `grey` (wet morning). `mul` is the shadow colour, `warm` glows bring light back, `rims` edge light. Several figures can share a layer; out-of-focus foreground or background layers use `blur`. Pin the light side (`Lt.x`) per shot; it must not flip. Add contact shadows (`shadowEll`), shadows of people on walls and floor, glow (`glow(ctx,x,y,r,colour,a)`), dust in beams. Each litLayer costs ~40-100 ms: at most 3 per frame. Budget: **under 1200 ms per frame**, ideally 600.
`gzRib(ctx, pts, w0, wm, w1)` tapered ink stroke with the current fillStyle; `ink(ctx, w)` strokes the current path; `line(ctx, pts, w, c)`; `poly(ctx, pts)`; `lg/rg` gradients `[[stop, colour], ...]`; `cm(hexA, hexB, k)` mix; `col(hex, alpha)`; `smoothPath(ctx, pts, closed)`; `vapour`, `breath(ctx, x, y, s, u, seed, dir, a)` for steam and breath; `planeRows` / `wallCols` (jr_base.js) draw a painted canvas as floor or side wall in true perspective. Fonts: `Inter`, `Cinzel`, `Cormorant Garamond`. Every set needs ink lines, material, wear, a light source you can point at, depth in at least 3 planes, and life in the background.

## Materials and weather (`jr_mat.js`; look at `lab/mat.html`)
Painted once onto a canvas `x` (S = px per cm, y down): `mtBrick(x, X, Y, w, h, S, { kind: 'stock' | 'red' | 'soot', seed, damp })`, `mtSetts(w, h, S, seed)` -> { c, wet } a tile of granite setts seen from above and its wetness mask, `mtSash(x, X, Y, w, h, S, { lit 0..1, curtain: 'lace' | 'drawn' | 'rag', broken, nx, ny })`, `mtDoor(x, X, groundY, w, h, S, { kind: 'panel' | 'plank', c, fan, num, step })`, `mtShop(...)`, `mtPipe`, `mtSign(x, X, Y, S, line1, line2)`, `mtBill`. Put a floor in perspective with `planeRows`, a side wall with `wallCols` (jr_base.js).
Live: `gasLamp(ctx, pr, X, Z, t, { h, k, arm })`, `lampPool`, `fogBank(ctx, t, y, alpha, { n, w, h, speed, seed, c })`, `rainFall(ctx, t, { n, a, lights })`, `rainRings`, `breath(...)`, `bullsEye(ctx, x, y, s, { rot, dir, k, glow })` the policeman's lantern hanging from his fist (returns the lens), `beam(ctx, x, y, angle, length, halfWidth, k)`.

## What the client has rejected before (do not repeat)
Stiff "puppet" acting (move the whole body: eyes lead, head follows ~0.1 s later, then chest; weight shifts; anticipation, overshoot, settle); frozen shots; empty or blurred-gradient backgrounds; hands that float, bend wrongly at the wrist, or lie as slabs over a face; an arm passing behind its own
head by mistake; props that do not touch the hand; feet that slide; clothes like boxes; repeated framings; cloned crowds; glossy "3D" looks; gore; harsh cuts of light faster than ~3 per second (photosensitivity). Judge hands and faces only at full size.
Also not: gore, blood, bodies, weapons, a hero shot of the killer.

## See your work
`node tools/look.js lab/yourpage.html OUT.jpg "8.0,8.2,8.4" 420` one labelled sheet (prints ms per frame). For a single full-size frame: `node tools/still.js lab/yourpage.html OUT.png 8.2`. Look at motion strips (6-8 frames 0.08 s apart) for every important action, not only at poses.

