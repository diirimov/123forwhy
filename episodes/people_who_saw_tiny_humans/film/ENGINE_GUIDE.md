# ENGINE GUIDE (from THE DEADLY SMILE; read `FILM_PLAN.md` and `PAINTERS.md` with it)

HTML5 canvas 2D, 1080x1920, headless Chromium. `window.renderFrame(t)` is a **pure function of t**: no Math.random (use `rngFrom(seed)()`, `hash(n)`, `fbm(x, seed)`),
no state between frames, no Date. All files are plain scripts sharing one global scope: **prefix every global you create** (ki_ be_ mi_ in_ th_).
One file per section; never edit shared files (core, stage, k2_base, gz_*, jf_*, gs_hand3, ds_face, ds_cast, ds_base, ds_dark, ds_beats, ds_text, film.html). If a shared
function is wrong for you, copy it into your file under your prefix and report it.

## Register a shot
```js
sh(t0, t1, (ctx, t, u, S) => { ... }, { vig: 0.5, grade: [top, mid, bottom], grain: 0.065 });   // u = t - t0. The grade is soft-light; colours as rgba strings
```
Shots must tile the time range exactly as in FILM_PLAN. Captions, title, flashes between sections and sound are done elsewhere: keep faces/hands/action clear of the
caption band (y 1290-1490) when it matters, and leave the top 200 px free of anything important. Heavy static backgrounds: paint them ONCE in `<name>Init()` onto `mkCanvas(w, h)`
(called automatically if it is one of studioInit, insideInit, noraInit, wardInit). `pooled(key, w, h)` returns a CLEARED reusable canvas for per-frame layers (own keys!).

## Time and music (126 BPM; beat 0.47619 s, bar 1.90476 s)
`st(bar 1.., step 0..15)` seconds of a swung 16th; `jb(n)` beats. `DSB.moves` [[t, kind, strength]], `DSB.kicks`, `DSB.lead` [[t, midi, dur]], `DSB.bass`, `DSB.strings`, `DSB.cues`; `mv('GRIN')` = times of a kind;
`hitEnv(t, times, decay)` 1 at each time then decays; `kickE(t)`; `lead(t)` -> [midi, envelope, seconds since note]; `drag(t, g)` 0->1 the way a muscle is dragged by the bent sax note at g.
Do not cut on every beat: let actions, eyes, hands and light answer melody notes, horn stabs, bass runs. Something meaningful must happen every ~1.5-2.5 s; nothing may freeze.

## Space
World in centimetres, y up, z toward the camera when yaw = 0. Camera `{x, y, z, f, hy, r}` looks along -z; scale at depth Z = f / (cam.z - Z) px per cm; `hy` = screen y of the camera's height
(default 960). `const pr = camPr(cam); pr(X, Y, Z)` -> [sx, sy, pxPerCm, depth]. Leo is about 178 cm tall, eyes at about 166. Long lens = big f and far z (portraits: z 120-200, f 900-3000).
`headCam(pose, headScale, sx, sy, {d})` frames a head: headScale 1 = face about 440 px high; 1.6 = close-up; 2.5+ = extreme close-up. `track(t, [[t0, v0], [t1, v1, ease], ...])` keys for numbers, arrays, poses
(ease belongs to the segment that ENDS there: smooth, smoother, lin, eO4, eIO, bO ...). `span(t,a,b)`, `lerp`, `clamp`, `easeOut(u,p)`, `easeIn`, `damp(t,t0,amp,freq,decay)`, `tremor(t, amp, seed)`, `shake(t, amp, seed, freq)`.
Clip polygons that pass behind the camera; draw far things first.

## People: `dsFig(ctx, cam, F, t)` -> {pr, s, head:[x,y], hs, armS, legS}
F = `{ id, out, x, y, z, yaw, pose, face, Lt: LT.studio, sway:[dx,dy] (hair), wind, bulk, noLegs, armOnly, lod, behind(ctx,info), mid(ctx,info) }`. ids: leo nora okafor nurse girl boy dancerM dancerF father mother.
Outfits (`out`) default to the id; also `leoGown` (hospital pyjamas). Child and women's scale is automatic (`DSK`). yaw > 0 turns the figure to ITS left (screen right). |yaw + cyaw| near PI shows the back of the head.
Pose `PZ({ ... })`: `pel:[x, 93, z]` pelvis; `lean:[forward, side]` rad; `bend` forward curve of the spine; `cmp` 0..0.2 compress; `cyaw` chest, `hyaw` head turn; `hpit` nod, `hrol` tilt; `nk` neck; `shr:[R, L]` shoulders up (0..8 cm);
`br` breath; `fr`/`fl:[x, y, z]` feet; legs[i].kp knee direction; `R` / `L`: `{ h:[x,y,z] hand target in figure space, el:[x,y,z] elbow direction, pose:'relax|open|flat|feel|cup|rest|grip|fist|pinch' or gsPoseMix(a,b,k), ang (screen angle of the fingers), roll (0 back of
hand to us, PI palm), pitch, size, top:1 (drawn over the face/chest), behind:true/false, prop:(ctx, info)=>{} (something held: info.Wp wrist on screen, info.s scale) }`. R is the figure's right (screen left when it faces us, x < 0). Arm lengths 29.5 + 26.5 cm.
`walkPose(phase, stride)`, `headW(F, p)` head in the world, `toWorld(F, q)`, `reachTo(F, p, i, worldPoint)`. A chair/bed: set pel lower, feet, knees forward.
Face (independent controls, all animatable): `smile open wide sad press tremble upper cheek nose` mouth/cheeks; `browIn browOut browPinch browInL/R browOutL/R`; `lidU` (1 normal, 1.4 terror) `lidL blink`; `lookX lookY` (-1..1) `pupil` (0.6 fear); `wet tearL tearR dropL dropR` (0..1 falling tear);
`yaw pitch roll jawX swallow flush skew`; **`ris` 0..1.1 the locked grin, `rL rR` extra pull of one corner, `mass massL massR` jaw muscle, `sweat`, `fas` flickering fibres, `crow`** (only Leo). `LEO_RISUS` is the full face of the film. Life: `gzBlink(t, seed)`, `gzSacc(t, seed, amp)` -> [x,y].
A real smile: smile .8, open .25, cheek .8, lidL .4, lidU .85 (eyes join in). The risus: never use `smile` or `open` with it; the eyes contradict it.
`dsHead(ctx, id, x, y, scale, face, LT.x, t)` a head alone. `eyeGlints(ctx, id, R.head[0], R.head[1], R.hs, face, a, colour)` wet highlights after lighting.

## Light: always light people in image space
`litLayer(ctx, c => { dsFig(c, cam, F, t); ... }, LIGHT.studio(t, { x, y (where the light falls on screen), mul, blur, a }))`. Worlds: red, studio, day, ward, night, dawn. `mul` is the shadow colour, `warm` glows bring light back, `rims` edge light. Several figures can share a layer;
out-of-focus foreground/background layers use `blur`. Add contact shadows (`contactShadow`, `shadowEll`), shadows of people on walls, glow (`glow(ctx,x,y,r,colour,a)`), dust in beams. Each litLayer costs ~60-120 ms: at most 3 per frame. Budget: **under 900 ms per frame**, ideally 500.
Prints: `drawPrint(ctx, key, x, y, w, rot)`, keys girl boy mother father dancerM dancerF nora nurse leo leoRisus. `makePrint` for new ones (in Init). `flashA(t, times)` + `flash(ctx, a)` for a camera flash. `gzRib(ctx, pts, w0, wm, w1)` tapered ink stroke with current fillStyle; `ink(ctx, w)` strokes the current path;
`lg/rg` gradients; `cm(hexA, hexB, k)` mix; `col(hex, alpha)`; `smoothPath(ctx, pts, closed)`; `liquid`, `burst`, `dust` particles in jf_act.js. Every set needs ink lines, material, wear, a light source you can point at, depth in at least 3 planes, and life in the background.

## What the client has rejected before (do not repeat)
Stiff "puppet" acting (move the whole body: eyes lead, head follows ~0.1 s later, then chest; weight shifts; anticipation, overshoot, settle); frozen shots; empty or blurred-gradient backgrounds; hands that float, bend wrongly at the wrist, or lie as slabs over a face; an arm passing behind its own
head by mistake; props that do not touch the hand; feet that slide; clothes like boxes; repeated framings; cloned crowds; glossy "3D" looks; gore; harsh cuts of light faster than ~3 per second (photosensitivity). Judge hands and faces only at full size.
Disease is shown with restraint and compassion: involuntary, painful, human. Never comic.

## See your work
`node tools/look.js film.html OUT.jpg "30.5,31.0,31.2" 420` one labelled sheet (prints ms per frame). For a single full-size frame: `node tools/still.js film.html OUT.png 31.19`. Look at motion strips (6-8 frames 0.08 s apart) for every important action, not only at poses.

# THE CAST OF THIS FILM (`th_cast.js`, `th_tiny.js`, `th_base.js`; look at them with `node tools/look.js lab/cast.html OUT.jpg "0.5,1.5,2.5,4.5,5.5" 1200 2`)
**Clara** `thClara(ctx, cam, { x, y, z, yaw, pose: PZ({...}), face, Lt: LT.lamp, night: 0 | 1 (1 = nightdress without the yellow cardigan), mess: 0..1 (hair coming down), noLegs, hem, skirt (sway cm), sway: [dx, dy] hair, behind, mid, preTop, front }, t)` returns `{ pr, s, head: [x, y], hs, armS }`. Eyes at about y 160 standing (scale .965).
Faces: `CF.calm tired puzzled polite attend dread panic shut exhaust relief wrong`; mix with `mixP(CF.a, CF.b, k)`; add life with `thAlive(face, t, seed)` (blinks, saccades; `{blink: 0}` for no blinks). `CF.wrong` is the smile of her reflection. Add `open`, `lookX/lookY`, `sweat`, `wet`, `tearL` ... on top. Hands: pose names also `point`, `tap`.
Always put people in `litLayer(ctx, c => {...}, LIGHT.lamp(t, {x, y}))` (worlds lamp moon hall bath clinic morning, same names in `LT`).
**The doctor** `dsFig(ctx, cam, { id: 'doc', x, z, yaw, pose, face, Lt: LT.clinic }, t)`.
**Tiny humans** `thTiny(ctx, x, y, h, o, t)`: feet at (x, y) on screen, h = 14 * pxPerCm. `o = { who, yaw, turn (head only), nod, tilt, look: [x, y], pose: TP..., face, L: TL.lamp ..., flip, rot, a, d, shadow, sh: [dx, dy] }`; who: `tGent tWoman tRound tOld tYoung tVeil` (`TINY` lists them). Poses: `TP.stand clasp clap(k) point(dir, k, up) whisper(dir, k) sit cling(v) palms(k) climb(k) step(phase) tidy(k)`. They are cached sprites, lit by `L` already: do NOT put them in a litLayer. `thCrowd(ctx, [{x, y, h, who?, flip?, rot?, d?, z?}], o, t)` draws many; keep the number of different poses per frame small (each new sprite costs 40-150 ms once; stamping is free).
Close-ups of a face: `thTinyHead(ctx, who, x, y, s, face, LT.lamp, t)` (s 1 = face about 440 px high), a whole one very large: `thTinyFig(ctx, x, y, h, o)` inside a litLayer. `TFACE` is their face; change only `lookX/lookY`, `yaw`, `pitch`, `roll`, `ris` (up to 1.25 for the widening grin).
**How they move:** `snap(t, q, 0.07)` and `snaps(t, [[t0, v0], [t1, v1], ...], 0.07)`: a movement is over in 4 frames and then NOTHING moves. All of them at the same instant. Clapping: `TP.clap(k)` with k = 1 at the clap, back to 0 within 0.10 s. `THB.claps, THB.tiny, THB.canon, THB.whisper, THB.taps, THB.spark, THB.lead, THB.kicks, THB.snares, THB.moves` hold the real times now (`mv('POINT')` = times of a kind). They cast contact shadows (`shadow`), and long ones with `sh`.
