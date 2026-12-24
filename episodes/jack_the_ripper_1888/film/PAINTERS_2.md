# Second round (read `FULL_PLAN.md`, `ENGINE_GUIDE.md`, `PAINTERS.md`, `BEATMAP.md`, then this)

The first 15 seconds are approved: "The woman's face, atmosphere and mysterious silhouette work very well", "Preserve the printing press, newspapers and panic sequence". **They are the benchmark now.** Full-size frames: `/tmp/claude-0/s/381328895873/scratchpad/ref/frames/opening_*.png`. Look at all of them before you write a line. Your shots stand right after them in the film.

**What the client criticised in the opening. Do not repeat it:**
- "slightly stiff" body mechanics (the working man), wants: "stop naturally, lean forward and react progressively". So: weight goes from foot to foot, the pelvis drops and swings, the spine bends, shoulders and arms follow late; a reaction comes in stages (see, not understand, understand), never as one switch.
- "slightly cartoonishly surprised" (the constable's face), wants "subtle, believable horror. Animate eyebrows, eyelids, pupils, breathing and jaw tension". So: keep `lidU` at or below ~1.2 and `open` at or below ~0.18 for fear, let the brows draw together and up only a little, pupils shrink, the jaw sets (`press`), a swallow, breath held and then let out, eyes that keep going back to the same point. No round eyes, no open mouth as a sign of fear.
- "Avoid holding essentially the same composition for too long": every shot develops: something comes in, leaves, changes the light or the depth.

**Ready to use (call them, do not copy or edit them):**
- `streetDraw(ctx, cam, t, { figs: [{ z, draw(ctx, pr), mirror(ctx, pr) }], fog, lampK, mirrorA })` the night street of the opening (jr_street.js; x -250..250, kerbs +-172, z 300..-4200, lamps at `LAMPS`; `cam.zm` 1.03-1.06 with a tilted camera, then project overlays with `stPr(cam)`); `stCabF(ctx, pr, X, Z, t)` a hansom cab coming towards us; `stRoofs`.
- `brStreet(ctx, cam, t, { side, fog, haze, wet, mirror })` Buck's Row at dawn; `brPC(ctx, cam, F, t, { sway, tail, kneel })` a constable with tunic skirts (id `pc`; H Division, our Whitechapel man); `brArmlet` his blue and white cuff; `brLantern(ctx, x, y, s, o)`, `brRelight`, `brTails`, `brCoat` a long coat that swings, `brCat` a cat.
- `opBoot`, `opFoot`, `opSplash` (jr_open.js) walking boots seen from the side and splashes; `jrKiller(ctx, cam, F, t)` the shape (long caped coat, brimmed hat, no face); `opBreath` soft breath.
- `pp*` (newspaper pages, crowd, facades, `ppStreet`), `pn*` (wood, wallpaper, bricks, window, `pnGrasp` = put a hand exactly round a thing).
Call `streetInit(); brInit(); ppInit(); pnInit();` in your lab page's ready function only if you use them, and add their files to `window.MORE` in the order of `scripts.js`.

**New people** are your own: define them in your set file with your prefix, the way `jr_cast.js` does it (`JF.xx = Object.assign({}, JF.clerk, {...})` or `JP`-style, `JO.xx`, `DSK.xx`, `SKD`/`HRD` colours, hats through `HATS`/`jrDome`). Give every one an own face (skull width, jaw, brow, nose, age, hair, whiskers), own build and own clothes: the client rejects cloned crowds. Do not use `rose`; her face belongs to the first and the last shot.

**Lessons of the first round**
- `litLayer` with `blur` is very slow: blur small cached canvases instead (`ppSoft`, `ppFar`).
- `jrChest` draws a coat at the wrong size when the pelvis is far from the figure's origin: move `F.z`, not `pel[2]`.
- A person who walks or runs straight at the lens reads as strolling: turn the body about 0.35 rad and let him cross the frame a little.
- Tilted camera: overscan, or the layers end inside the frame. Draw floors and walls in steps of one pixel, or roof lines and signs turn into saw teeth.
- Hands: put the hand round the object with `pnGrasp`; look at every hand at full size.
- Walking feet must stay where they land on the ground (plant them in world space).

**Rules**: as in `PAINTERS.md` (own prefix, own files `src/<prefix>_set.js`, `src/<prefix>_shots.js`, `lab/<prefix>_*.html`; never git; no blood, no wounds, no weapon; period 1888). Budget: under 1100 ms per frame, ideally 600. **The machine has 4 cores and is shared by eight people: one browser at a time, at most 8 frames per command, every command under a minute, nothing left running.** Pictures under `/tmp/claude-0/s/381328895873/scratchpad/st/<prefix>/`.
Finish with a report of under 200 words: shots done, ms per frame, the exact times of footfalls, knocks and other sounds you animated, what you are not happy with.
