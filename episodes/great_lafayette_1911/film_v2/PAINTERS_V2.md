# Working rules for the painters of V2
Folder `/home/user/123forwhy/episodes/great_lafayette_1911/film_v2` (never touch `../film_full`, `../film`, other files of the repository; never use git). Scratchpad `SP=/tmp/claude-0/s/527675392949/scratchpad`.
Read, in this order: your sections of `../BRIEF_FILM_V2.md` and its sections 1, 13, 14, 15; `PLAN_V2.md`; `ENGINE_GUIDE.md`; the V1 shots of your stretch as real frames (`SP/v1/s15.jpg s30.jpg s45.jpg`, single ones with `ffmpeg -ss T -i ../LAFAYETTE_FULL_V1_1080P60.mp4 -frames:v 1 SP/<you>/x.png`); then the V1 code of your stretch. Two or three benchmark pictures of our channel: `SP/bench/B_sy_ball.png B_bm_fire1.png B_jr_street.png`.

## Your file
- You own ONE file: `src/<you>3.js` (sets, props, helpers, shots together) and `lab/<you>3_*.html` if you want test pages. All globals start with `<you>3`. Cached pictures: `function <you>3Init() {}` (called at start; keep it under 3 s; or paint lazily once). Shots: `sh(bt(a), bt(b), (ctx, t, u, S) => {...}, { vig, grade, grain })`, tiling exactly your beats of the plan. A stretch you have not registered yet still shows V1.
- All V1 code is loaded: **reuse it** (sets, people, props, fire, hands, their helper functions) and replace what is weak. You may not edit any V1 file; to change a function copy it into yours under your prefix.
- See your work: `tools/see.sh INITS OUT.jpg "t1,t2,..." [cell] [cols]` (INITS = the init functions you need, e.g. `ruInit,ru3Init`; `FULL=1` = full-size PNGs; `JS='...'`). It waits for one of four places on this machine: never start a browser another way, no videos, no renders of whole shots, nothing left running. Ask for many times in one call instead of many calls. Save under `SP/<you>/`.
- Under 1300 ms per frame, measured by see.sh when alone; ideally 700. Backgrounds cached larger than the frame in 3-4 parallax planes; at most 3 `litLayer` per frame; small figures with `buLit(ctx, draw, L, buBox(cam, F))`.

## What makes V2 better than V1 (this is the order of the client)
1. **Physical action with cause and effect** in every shot: anticipation, the action, its consequence, the reaction of somebody else. No idle figures. A shot that would work as a still picture has failed.
2. **Bodies**: weight on one leg, contrapposto, bent knees when lifting, the pelvis starts the movement, chest and head follow, the arm arrives last; eyes lead the head by about 0.1 s; overshoot and settle; cloth, hair, tassels, cape follow 0.1-0.2 s later. Accelerate and brake (never linear). Left and right never do the same thing at the same time.
3. **Hands**: 5 fingers, thumb on the right side, natural lengths, the wrist never bent beyond what a wrist does, the grip closed AROUND the thing. In a close-up the hand is drawn for that picture (start from `hdBig`, `hdHand`, `gsHand3`), not a stock pose.
4. **Camera**: 3/4 views, low, high, over the shoulder, through something dark and out of focus in the foreground, rack focus, a move that follows the action. Not the flat frontal view; no zoom in, zoom out. No two neighbouring shots with the same size and angle.
5. **Light and depth**: one strong direction, real blacks (10-20 of 255) beside real lights (220+), 4 depth planes, light that touches the people and their surroundings, contact shadows. The cold scenes too: blue-black shadows, one pale beam, a few warm embers. Never a grey veil over everything.
6. **Faces**: the change of an expression in stages, readable on a phone, never caricature.
7. **Music**: contacts, blows, drops, glints on the beats named in the plan; between them something small on every beat.

What this client rejects: puppets, frozen figures, floating or malformed hands, sliding feet, cloned people, "3D plastic" shading, empty or blurred gradient backgrounds, demonic light on faces, smoke or particles that hide weak acting, comic effects, repeated zooms, more than two strong brightness jumps a second.
Strictly the existing 2D style: ink contours of varying weight, painted gradients inside, flat expressive shadow shapes. The approved designs of the people do not change.
Captions stand in the band y 1290-1490 (centre): faces, hands and the decisive action stay out of it, the picture goes on beneath. Top 180 px and the right 120 px between y 900 and 1700 carry nothing important.
Pure function of `t`: no Math.random, no state between frames; simulations run once from the start with fixed steps into a table.
**Traps**: `mixP(a, b, 0)` returns the preset itself (copy before you change it). `el` of an arm is a direction vector. Forearm and sleeve can swap depth in one frame: look at slow arm moves frame by frame. Anything switched by a threshold pops. `ctx.filter` blur over a live scene is too slow. Clip polygons behind the camera.

## How to work (time matters: aim to finish within about 60-90 minutes)
1. Look, then write down for yourself in five lines per shot: who moves, why, on which beat, where the camera stands, where the light comes from.
2. Make ALL your shots exist and move, roughly, first. Then judge motion in strips (8 frames 0.06-0.10 s apart) and single frames at full size, and correct. Then once more as a stranger would: the three weakest things, fixed.
3. Before you finish: every shot checked at its first and last frame and every 0.15 s between; fingers counted; no page errors; ms per frame known.
4. Final answer under 200 words: shots done, ms per frame, what you are not happy with, functions others may use. I will send numbered notes once or twice.
