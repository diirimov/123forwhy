# Working rules for the painters of the full film (read FILM_PLAN.md first, then this)

Folder: `/home/user/123forwhy/episodes/poisoned_candy_1858/film_full`. You own ONE file `src/fs_<part>.js` (sets, props, people, shots; init function `<part>Init()`, already called by scripts.js) and your
lab page `lab/<part>.html`. Never edit another file (if something shared is wrong, tell the director in your report), never use git, never start agents.

## Engine
HTML5 canvas 2D, headless Chromium. `window.renderFrame(t)` is a PURE function of t: no Math.random (use `rngFrom(seed)()`, `hash(n)`, `fbm(x, seed)`), no state between frames. Plain scripts in ONE global scope:
prefix EVERY global with your prefix. Register shots with `sh(bt(a), bt(b), (ctx, t, u, S) => {...}, { grade: 'warm'|'day'|'cold' or [3 rgba strings], vig: 0.6 })`; they must tile your beats exactly.
`pooled(key, w, h)` returns a CLEARED canvas that only ever grows: use fixed sizes per key and never call it twice for the same picture (the second call wipes it). `litLayer` ignores the camera of ctx: apply your camera inside its
draw callback. Blur static things once into a cache (`mkCanvas`), never a whole live scene per frame. Budget: under 900 ms per frame, better under 500. 4 processor cores are shared by several painters: run ONE node command at a
time, each under a minute (look.js with at most 8 to 10 frames).

What to build with (read the headers; do not edit):
- **pc_body.js, THE BODY KIT**: upper bodies for everybody (coat, waistcoat, bodice, nightshirt, apron; long or rolled sleeves) with real shoulders, elbows in space, KH hands. Use it for every figure cut at the waist or higher.
  Complete worked examples: `seQ1` / `seShotC1` in pc_seller.js, `suQ` / `suShotA` in pc_supplier.js, lab/kit.html.
- kh_hand.js (KH): the approved drawn hand; every hand larger than 150 px. Place it by what it touches (`KH.pinF`), things held go between the fingers in `KH.draw([... {z, draw}])`. Pinch a sweet: `hkGrip`, `edPinch` (pc_hook.js, pc_end.js).
- jf_body.js + jr_cast.js: full figures, walking and running, Victorian people; pc_market.js `mkWalker` / `mkPerson` for small distant crowds, `mkRunFeet` for planted running feet.
- gz_face.js / jf_head.js / ds_face.js: heads, `dsHead(ctx, id, x, y, s, face, Lt, t)`; new people: `JF.<id> = jfP({...}, {...})` (see JF.mtcust, JF.sup). pc_girl.js: the heroine.
- pc_stall.js, pc_market.js (the whole market, `pcMarketPlate()`), pc_montage.js (paper cone, woman, small shades), jr_mat.js (brick, setts, sash windows, doors, gas lamps, fogBank).
- Finished films on this same engine, to lift sets and techniques from (copy into your file under your prefix, then improve): `/tmp/claude-0/s/970388009950/scratchpad/ref/{cholera,ripper,italian,jiaoqi}/src`, with contact sheets
  `/tmp/claude-0/s/970388009950/scratchpad/ref/{cholera,ripper,jiaoqi}.jpg` (one frame a second) and the films as .mp4 beside them. Look at them first.

## What this client judges, in this order
1. **Acting and bodies.** No puppets: the pelvis or chest starts, the head follows, the arm arrives last; eyes lead the head by 0.1 s; anticipation, overshoot, settle; weight on one leg; planted feet stay planted; left and right never do
   the same thing at once; hair and cloth come 0.1–0.2 s later. Everybody breathes, blinks, looks. Nobody stands like a picture; nobody is slid, turned or scaled as a whole. The camera never acts for a character. Emotions pass through
   stages and do not reset. Real suffering is small and involuntary; quiet horror is drawn brows, small pupils, a set jaw, held breath, not wide eyes and an open mouth.
2. **Arms and hands.** Every arm grows from its owner's shoulder; five fingers, right thumb side, real lengths; the wrist never bends beyond a wrist; fingers close AROUND what they hold, with a contact shadow. Nothing floats: every thing is
   held, lies on something with a contact shadow, or falls with gravity and lands.
3. **Sets as rich as the opening market**: at least four planes, something soft and dark near the lens, one motivated light, real darks, textures (grain, soot, wear), period objects (1858, Yorkshire wool town). No empty wall, no gradient background.
4. **Every shot a new picture**: alternate wide, medium, close, extreme close, low, high; no framing twice.
5. **Strictly 2D illustration**: ink lines of living weight, flat expressive shadow shapes, painted inside. No 3D look, no plastic shine, no bloom, no neon.
Rejected before: stiff acting, frozen shots, blurred-gradient backgrounds, malformed or floating hands, sliding feet, cloned crowds, comic effects, things that pop in or out within one frame, limbs that swap front and back.

## Your lab page
It exists: `lab/<part>.html` (home, morning, outbreak, store, body, night). Sheet: `export NODE_PATH=$(npm root -g); node tools/look.js lab/<part>.html OUT.jpg "15.1,15.6,16.0" 360 4` (prints ms per frame). One frame at full size:
`node tools/still.js lab/<part>.html OUT.png 15.6`. Pictures go to `/tmp/claude-0/s/970388009950/scratchpad/<part>/`.

## How to work
1. Look at the current opening (`/tmp/claude-0/s/970388009950/scratchpad/ref/opening.jpg`) and the reference sheets. For each shot write five lines for yourself: who, why, on which beat, camera, light.
2. Make all your shots exist and move first. Then look at full-size frames and strips (8 frames 0.05 s apart) as a harsh stranger would; name the three weakest things, fix them, and repeat once more. Hands and faces only at full size.
3. Before you finish: first and last frame of every shot, fingers counted, no page errors, nothing essential under the caption band (y 1400–1590).
4. Final report under 200 words: what is done, ms per frame, weak spots you know of.
