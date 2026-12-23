# ENGINE GUIDE (read `FILM_PLAN.md` first, then this, then `PAINTERS.md`)

HTML5 canvas 2D, 1080x1920, headless Chromium. `window.renderFrame(t)` is a **pure function of t**: no Math.random (use `rngFrom(seed)()`, `hash(n)`, `fbm(x, seed)`), no state between frames, no Date.
All files are plain scripts sharing one global scope: **prefix every global you create** with your prefix. Never edit shared files (core, stage, k2_base, bd5_hands, gz_*, gs_*, jf_*, ds_*, gc_base, gc_beats, gc_cast, gc_open, gc_mid, gc_end, gc_text, film.html, scripts.js). If a shared function is wrong for you, copy it into your file under your prefix and report it.

## Register a shot
```js
sh(t0, t1, (ctx, t, u, S) => { ... }, { vig: 0.5, grade: 'day', grain: 0.065 });   // u = t - t0. grade: a name from GRADE (gc_base.js) or [top, mid, bottom] soft-light rgba strings
```
Your shots must tile your time range exactly: use `st(bar, 0)` for the borders. Captions, title and sound are done elsewhere: keep faces, hands and the action clear of the caption band (y 1290-1490) and leave the top 200 px free of anything important. Heavy static backgrounds: paint them ONCE in `<prefix>Init()` onto `mkCanvas(w, h)` (it is called automatically). `pooled(key, w, h)` returns a CLEARED reusable canvas for per-frame layers (own keys!).

## Time and music (136 BPM; beat 0.44118 s, bar 1.76471 s)
`st(bar 1.., step 0..15)` seconds; `JB` one beat, `BAR` one bar; `riff(bar)` the four hits of the melody in that bar; `GB.kicks`, `GB.snares`, `GB.notes` [[t, midi, strength 0..1]], `GB.stops`; `hitEnv(t, times, decay)` is 1 at each time then decays; `kickE(t)`, `snareE(t)`, `noteE(t)`; `stepAt(t, times)` counts how many have passed; `snap(t, q, d)` 0->1 in d seconds from q; `snaps(t, [[t0, v0], [t1, v1], ...], d)`.
Do not cut on every beat: let actions, eyes, hands and light answer the riff. Something meaningful must happen every ~0.9-1.5 s; nothing may freeze (except where the plan says that the music stops: there the picture holds its breath too).

## Space
World in centimetres, y up, z toward the camera when yaw = 0. Camera `{x, y, z, f, hy, r}` looks along -z; scale at depth Z = f / (cam.z - Z) px per cm; `hy` = screen y of the camera's height
(default 960). `const pr = camPr(cam); pr(X, Y, Z)` -> [sx, sy, pxPerCm, depth]. Gacy stands about 178 cm tall, eyes at about 166. Long lens = big f and far z (portraits: z 120-200, f 900-3000).
`headCam(F, headScale, sx, sy, {d, r})` (F = the figure object with id, x, z, yaw, pose) gives the camera that frames a head at (sx, sy): headScale 1 = face about 440 px high; 1.6 = close-up; 2.5+ = extreme close-up. `track(t, [[t0, v0], [t1, v1, ease], ...])` keys for numbers, arrays, poses
(ease belongs to the segment that ENDS there: smooth, smoother, lin, eO4, eIO, bO ...). `span(t,a,b)`, `lerp`, `clamp`, `easeOut(u,p)`, `easeIn`, `damp(t,t0,amp,freq,decay)`, `tremor(t, amp, seed)`, `shake(t, amp, seed, freq)`.
Clip polygons that pass behind the camera; draw far things first.

## People: `gcGacy(ctx, cam, F, t)` and `gcFig(ctx, cam, F, t)` -> {pr, s, head:[x,y], hs, armS, legS}
**Gacy**: `gcGacy(ctx, cam, { wear: 'day' | 'suit' | 'night' | 'clown' | 'inter' | 'half', x, z, yaw, pose, face, Lt: LT.day }, t)`: plaid shirt / mustard suit and tie / black leather jacket / the clown / white shirt with rolled sleeves / the clown's suit with his bare face. Hands of the clown are white.
**Everybody else**: `gcFig(ctx, cam, { id, x, z, yaw, pose, face, Lt }, t)`; ids: `lad` (the boy, 15, green jacket), `mum` (his mother, camel coat), `copA` (moustache, brown jacket), `copB` (Black officer, long blue coat), `nbA` (woman 52, glasses, salmon blouse), `nbB` (man 58, bald, teal shirt), `nbC` (Black woman 31, yellow blouse; give her `skirt: ['#a8482c', '#dc8660', '#44160c']`), `nbD` (man 34, red hair, green plaid), `hand` (young workman 19, blond, braces), `kidA` (girl 7, red hair, pink; `skirt: ['#f0b4c0', '#ffe0e4', '#94485c']`), `kidB` (boy 8), `kidC` (boy 6, blond). More background people: `dsFig` with ids `father mother nora dancerM dancerF okafor nurse girl boy` from ds_cast (small and far only).
F also takes: `sway: [dx, dy]` (hair, the clown's hat), `noLegs`, `armOnly`, `lod`, `skirt`, `behind/mid/preTop/front(ctx, info)` hooks. yaw > 0 turns the figure to ITS left (screen right). |yaw + cyaw| near PI shows the back (the clown from behind has no hat: avoid). A head alone: `gcHead(ctx, id, x, y, scale, face, LT.day, t)`.
Pose `PZ({ ... })`: `pel:[x, 93, z]` pelvis; `lean:[forward, side]` rad; `bend` forward curve of the spine; `cmp` 0..0.2 compress; `cyaw` chest, `hyaw` head turn; `hpit` nod, `hrol` tilt; `nk` neck; `shr:[R, L]` shoulders up (0..8 cm);
`br` breath; `fr`/`fl:[x, y, z]` feet; legs[i].kp knee direction; `R` / `L`: `{ h:[x,y,z] hand target in figure space, el:[x,y,z] elbow direction, pose:'relax|open|flat|feel|cup|rest|grip|fist|pinch' or gsPoseMix(a,b,k), ang (screen angle of the fingers), roll (0 back of
hand to us, PI palm), pitch, size, top:1 (drawn over the face/chest), behind:true/false, prop:(ctx, info)=>{} (something held: info.Wp wrist on screen, info.s scale) }`. R is the figure's right (screen left when it faces us, x < 0). Arm lengths 29.5 + 26.5 cm.
`walkPose(phase, stride)`, `headW(F, p)` head in the world, `toWorld(F, q)`, `reachTo(F, p, i, worldPoint)`. A chair/bed: set pel lower, feet, knees forward.
Seated: `pel: [0, 48, 0]`, legs `[{ f: [-10, 0, 36], kp: [0, 0.3, 1] }, { f: [10, 0, 36], kp: [0, 0.3, 1] }]`. Gacy is wide: his hands hang at x +-31, not +-27.
**Faces.** Gacy: `GF.neighbour pleased dead watch wrong grin clownFun clownStare`. Everybody else: `PF.calm laugh happy polite uneasy worried grief watchful disgust horror kidFear awe`. Mix with `mixP(a, b, k)`, add life with `gcAlive(face, t, seed, { sacc: 0.1 })` (blinks, small eye movements). **Gacy never blinks while he looks at us: `{ blink: 0, sacc: 0.02 }`.** Single controls on top: `smile open wide sad press tremble upper cheek nose` mouth and cheeks; `browIn browOut browPinch`; `lidU` (1 normal, 1.4 terror) `lidL blink`; `lookX lookY` (-1..1) `pupil`; `wet tearL tearR dropL dropR`; `yaw pitch roll jawX`; `sweat`; `ris` 0..1.1 = teeth clenched in a dragged-out grin (Gacy only; never together with smile/open); `sock` 0..1 = his eye sockets fall into shadow; `run` 0..1 = the clown's paint runs.

## Light: always light people in image space
`litLayer(ctx, c => { gcGacy(c, cam, F, t); ... }, LIGHT.day(t, { x, y (where the light falls on screen), r, k, mul, blur, a, warm: [[x, y, r, colour, alpha], ...] }))`. Worlds (LIGHT, LT and mostly GRADE too): `porch hall day party mirror snow car dinner under interro red`. `mul` is the shadow colour, `warm` glows bring light back, `rims` edge light. Several figures can share a layer; out-of-focus foreground or background layers use `blur`. Pin the light side (`Lt.x`) per shot; it must not flip. Add contact shadows (`shadowEll`), shadows of people on walls and floor, glow (`glow(ctx,x,y,r,colour,a)`), dust in beams. Each litLayer costs ~40-100 ms: at most 3 per frame. Budget: **under 700 ms per frame**, ideally 400.
`gzRib(ctx, pts, w0, wm, w1)` tapered ink stroke with the current fillStyle; `ink(ctx, w)` strokes the current path; `line(ctx, pts, w, c)`; `poly(ctx, pts)`; `lg/rg` gradients `[[stop, colour], ...]`; `cm(hexA, hexB, k)` mix; `col(hex, alpha)`; `smoothPath(ctx, pts, closed)`; `vapour`, `breath(ctx, x, y, s, u, seed, dir, a)` for steam and breath; `planeRows` / `wallCols` (gc_base.js) draw a painted canvas as floor or side wall in true perspective. Fonts: `Inter`, `Cinzel`, `Cormorant Garamond`. Every set needs ink lines, material, wear, a light source you can point at, depth in at least 3 planes, and life in the background.

## What the client has rejected before (do not repeat)
Stiff "puppet" acting (move the whole body: eyes lead, head follows ~0.1 s later, then chest; weight shifts; anticipation, overshoot, settle); frozen shots; empty or blurred-gradient backgrounds; hands that float, bend wrongly at the wrist, or lie as slabs over a face; an arm passing behind its own
head by mistake; props that do not touch the hand; feet that slide; clothes like boxes; repeated framings; cloned crowds; glossy "3D" looks; gore; harsh cuts of light faster than ~3 per second (photosensitivity). Judge hands and faces only at full size.
Also not: gore, blood, bodies, weapons, a hero shot of the killer.

## See your work
`node tools/look.js lab/yourpage.html OUT.jpg "30.5,31.0,31.2" 420` one labelled sheet (prints ms per frame). For a single full-size frame: `node tools/still.js lab/yourpage.html OUT.png 31.19`. Look at motion strips (6-8 frames 0.08 s apart) for every important action, not only at poses.

