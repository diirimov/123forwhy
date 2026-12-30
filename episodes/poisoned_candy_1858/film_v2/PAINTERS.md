# Working rules for the painters (read FILM_PLAN.md first, then this)

Folder: `/home/user/123forwhy/episodes/poisoned_candy_1858/film`. You own ONE file `src/pc_<part>.js` (sets, props, helpers and
shots together; init function `<part>Init()` which scripts.js already calls) and your lab pages `lab/<prefix>_*.html`.
Never edit any other file, never use git, never start other agents.

## Engine
HTML5 canvas 2D in headless Chromium. `window.renderFrame(t)` is a PURE function of t: no Math.random (use `rngFrom(seed)()`,
`hash(n)`, `fbm(x, seed)`, `noise1`), no state between frames, no Date. All files are plain scripts sharing ONE global scope:
prefix EVERY global you create with your prefix (a name clash kills the whole film).
Register shots: `sh(t0, t1, (ctx, t, u, S) => {...}, { grade: 'warm'|'day'|'cold', vig: 0.6 })` — u = t − t0. Your shots must
tile your time range exactly. Captions are drawn by someone else. Heavy static backgrounds: paint ONCE into a canvas
(`mkCanvas(w,h)`) in your init or lazily. `pooled(key,w,h)` gives a cleared reusable canvas for per-frame layers (own keys).
Budget: under 900 ms per frame, ideally under 500. No `ctx.filter = 'blur()'` over a whole live scene each frame (blur once
into a cache). At most 2 `litLayer` per frame.

Libraries you may use (read headers, do not edit): core.js (math, noise, glow, fogLayer), jf_base.js (litLayer, camPr, mixP,
track, ik3, vapour/smoke), k2_base.js (smoothPath), jr_mat.js (mtBrick old brick, mtSetts granite setts, mtSash sash windows,
mtDoor, mtShop shopfront, mtSign, gasLamp, fogBank), jr_cast.js (Victorian people jrFig: rose carman pc clerk wife walkA
walkB walkC with shawls, bonnets, bowler, cap, helmet), jf_body.js (the figure rig; full-body figures with continuous walking),
kh_hand.js (KH: the approved anatomical drawn hand for every hand larger than about 200 px; read its header; poses KH.P,
KH.pinF to place a hand by what it touches, KH.draw with things held between fingers, KH.sleeve for the cuffed sleeve),
gz_face.js / jf_head.js / ds_face.js (the face rig `dsHead(ctx, id, x, y, s, face, Lt, t)`; ids in JF).
Earlier films to copy techniques from (read-only, not loaded): `/tmp/claude-0/s/970388009950/scratchpad/eng/<film>/src`
(cholera: cr_set.js = a Victorian London high street with stalls, awnings, horses, hansom cabs, smoke; ch_*; ripper:
jr_street.js; italian: ih_crowd.js walk cycles; lafayette, scrofula, jiaoqi). Copy what you need into your file under your
prefix and make it better.

## What the client judges, in this order
1. **Acting and bodies.** No puppets: the pelvis starts, chest and head follow, the arm arrives last; eyes lead the head by about
   0.1 s; anticipation, overshoot, settle; weight on one leg; planted feet stay planted; accelerate and brake, never linear;
   left and right never do the same thing at the same time; hair, cloth, aprons, ribbons come 0.1–0.2 s later. Everybody
   important breathes, blinks, moves eyes, brows and mouth. Nobody stands still like a picture; no body is just slid, turned or
   scaled as a whole. Never do two people in unison. The camera does not act for the characters; no shake.
2. **Arms and hands.** Every arm is ONE continuous tapered shape from its owner's own shoulder (no tube joints, no discs, no
   seams, no arm coming from the frame edge without a visible owner). Five fingers, thumb on the correct side, real lengths, wrist
   never bent beyond a wrist, fingers close AROUND what they hold, contact shadow. Adult hand ≈ 0.75 of his head height.
   Nothing floats; every object is held, or rests on something with a contact shadow, or falls with gravity and lands.
3. **Faces** change in stages, readable on a phone; never caricature, never grotesque.
4. **Crowds.** Different faces, clothes, speeds; no clones side by side, no marching in step, no sliding feet, correct overlap.
5. **Light and depth.** One motivated source per shot (lantern, shop windows, low autumn sun), real darks beside real lights, at
   least four depth planes, something soft and dark in the near foreground, contact shadows, smoke and dust in the light.
6. **Period:** 1858 Yorkshire working town. No modern object. Letters spelled right. Bradford is a wool town: tall mill
   chimneys, stone-and-soot brick, steep slate roofs, setts, gas lamps, naphtha flares.
Rejected before by this client: stiff puppet acting, frozen shots, empty or blurred-gradient backgrounds, floating or malformed
hands, sliding feet, cloned crowds, "3D plastic" shading, repeated framings, flat vector shapes, comic effects, props that do not
touch the hand, more than two strong brightness jumps a second, drawings that pop in or out in one frame, limbs that swap front
and back in one frame. Strictly 2D illustration: ink contours of varying weight, painted gradients inside, flat expressive shadow
shapes, textures (grain of wood, weave, soot, wear).

## See your work
`export NODE_PATH=$(npm root -g)`. Make `lab/<prefix>_film.html` like this:
```html
<!doctype html><html><head><meta charset="utf-8"><base href="../"></head><body style="margin:0;background:#000"><canvas id="c" width="1080" height="1920"></canvas><script>window.MORE=['pc_<part>']</script><script src="scripts.js"></script><script src="lab/_page.js"></script><script>
window.ready=(async()=>{await jfFonts();await document.fonts.load('700 40px "Cormorant Garamond"');initPost();vapInit();<part>Init();})();</script></body></html>
```
(leave window.LAB unset so pc_base's renderFrame plays your shots; add 'pc_market' before your part in MORE if you use
painter A's plate and it exists — guard with `typeof pcMarketPlate === 'function'`).
Sheet: `node tools/look.js lab/<prefix>_film.html OUT.jpg "4.0,4.5,5.0" 360` (prints ms per frame). One full frame:
`node tools/still.js lab/<prefix>_film.html OUT.png 6.2`. Judge motion in strips (8 frames 0.05 s apart) for every important
action, and hands and faces only at full size. Write temporary pictures to `/tmp/claude-0/s/970388009950/scratchpad/<prefix>/`.

## How to work
1. For each shot, five lines: who moves, why, on which beat, where the camera is, where the light comes from.
2. Make all your shots exist and move first; write complete files.
3. Then look at full-size frames and strips as a harsh stranger would; name the three weakest things and fix them; repeat once
   more. Before you finish: every shot at its first and last frame and every 0.1 s between; fingers counted; no page errors.
4. Final answer under 250 words: what is done, ms per frame, what you are not happy with.
