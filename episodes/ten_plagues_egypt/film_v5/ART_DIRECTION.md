# THE TEN PLAGUES OF EGYPT · V2 FINAL (film_v5) · art direction and rules for every sequence

This is the one document every sequence follows: one director, one art direction, eight sequence files. Read it
whole before writing a shot.

## 1. What the user asked for (the brief, condensed)

The V4 quality test's artistic direction is **approved**: painted single-skin people (`eg4_human.js`), painted
animals (`eg4_beasts.js`), art-directed places (`eg4_world.js`), the storm kit (`eg4_storm.js`), the firstborn room
(`eg4_qt4.js`). The animation is still below **Kuru V2** and **Tetanus** (benchmark frames:
`/tmp/claude-0/s/829720691513/scratchpad/bench/fr_kuru_v2/`, `fr_tetanus_v4/`; look at them before you start, and again
before you finish). The user's words:

* **Puppet-like animation.** "Do not rely on moving individual limbs and zooming the camera. Every character must
  appear alive." Natural body mechanics, shoulder/elbow/wrist articulation, weight shifts, facial acting, eye
  movement, hand anatomy, characters touching and reacting to each other, clothing that moves, anticipation and
  follow-through.
* **Cinematic sequences, not single illustrations.** Wide, medium and close-up shots; foreground objects; motivated
  camera movement; storytelling through action; beat-synced cuts. Each plague has its own identity and **one
  memorable moment**. No repeated compositions, no slow zooms on a still picture.
* **The same quality for all ten plagues.** No placeholders, primitive geometry, cheap procedural backgrounds, generic
  particle overlays, unfinished animals or people.
* **Firstborn is the minimum benchmark** (V4 `QT.shotG1/G2`): its lighting, detail and emotional composition are the
  floor for every frame of the film.
* Preserve: the locked soundtrack, Egyptian identity, the main title, English captions, opening-only narration, the
  biblical order, 1080×1920 at 60 fps, sync to the real beat grid. Biblical account (Exodus 7–12), told as such.
* **Restraint:** no dancing in tragic scenes, no beat-shake spam (shake only for a real impact, and rarely), no extra
  voices or SFX, **nothing graphic** (no blood on bodies, no sores shown close, no dead bodies shown as gore; grief is
  shown through people).

"I want a professionally animated Egyptian music video, not an expensive-looking slideshow."

## 2. Files, ownership and the shot contract

* You own exactly one file, `src/eg5_sNN_<name>.js` (it already exists as a stub declaring your namespace const:
  `FR`, `GF`, `LB`, `HL`, `LC`, `DK`, `XE`; the opening `OP` is the director's). Put every helper in your namespace
  (`HL.field = …`). You may also add `lab/<ns>.html` test pages and notes in `notes/<ns>.md`.
* **Never edit a shared module** (`core.js`, `stage.js`, `eg4_*.js`, `eg5_live.js`, `eg5_cast.js`, `eg5_main.js`,
  `tt_*.js`, `eg_*.js`, `film.html`). Never reassign a global function (no hook wrappers): it would change every
  other sequence. If a shared module has a bug or lacks something, work around it inside your namespace and write
  the issue in your final report.
* No new top-level `const`/`let`/`function` names outside your namespace (a clash silently kills the film).
* `W4.cache` / `P4.sprite` / `pooled` keys must start with your namespace (`'HL_field_' + …`).
* **Do not run git** (no add, commit, push, checkout, stash): the director commits.
* Register shots in master time: `F5.shot(a, b, fn, post)` where `fn(ctx, t, lt, dur)` gets master time `t`, local
  time `lt = t − a` and the shot length; `post` is the grade passed to `post()` (e.g. `{ grade: 'rgba(90,70,40,0.14)',
  vig: 0.45, grain: 0.06 }`). Your shots must **tile your window exactly** (no gaps, no overlap). The driver adds the
  plaque, captions, freeze and loop; you draw only the picture.
* **Deterministic:** every frame is a pure function of `t`. No `Math.random`, no `Date`, no state kept between
  frames (seeded `rngFrom(seed)`, `hash`, `noise1`, `fbm` only). A frame must render the same when rendered alone.

## 3. Screen layout

* 1080×1920. The plague plaque sits at **y ≈ 200–340** (from 7.61 s to 60.9 s); captions are centred at **y ≈ 1390**
  inside a band **1255–1525**. Keep faces and the key action between **y ≈ 360 and 1240** while a caption is shown
  (bodies, ground and foreground may run under the band). Nothing important below y ≈ 1700 (platform UI).
* Captions (fixed by the driver, do not draw your own):

| t | caption |
|---|---|
| 12.70–15.52 | Then frogs covered the land. |
| 15.74–17.85 | Frogs filled every house. |
| 18.05–21.38 | The dust of Egypt became gnats. |
| 21.62–24.55 | Swarms of flies filled the houses. |
| 25.20–28.52 | Then the livestock fell sick. |
| 28.80–32.12 | Boils broke out on / people and animals. |
| 32.38–35.70 | Hail and fire fell from the sky. |
| 37.25–39.36 | Even Pharaoh was afraid. |
| 39.54–42.02 | An east wind brought locusts. |
| 43.12–46.46 | They devoured every green thing. |
| 48.50–51.02 | Darkness fell for three days. |
| 51.12–53.62 | Only the Hebrews had light. |
| 53.86–57.18 | At midnight, the last plague struck. |
| 57.44–60.76 | Every house in Egypt mourned. |
| 61.02–64.98 | Pharaoh finally / let them go. |

* The stop accent **24.627–25.075** is a frozen frame (the driver holds your frame at 24.627 and drains it to sepia).

## 4. The music (master time; `BM` in `src/beat_map.js` is the source of truth)

134 BPM, beat 0.4478 s, bar 1.7910 s. Bars: 12.537, 14.328, 16.119, 17.910, 19.701, 21.493, 23.284, 25.075, 26.866,
28.657, 30.448, 32.239, 34.030, 35.821, 37.612, 39.403, 41.194, 42.985, 44.776, 46.567, 48.358, 50.149, 51.940,
53.731, 55.522, 57.313, 59.105, 60.896, 62.687, 64.478.
Sections: MAIN DANCE 1 3.582–17.910 · MAIN DANCE 2 17.910–25.075 · EVOLUTION 25.075–39.403 · BUILD (stop-time)
39.403–42.985 · PEAK 42.985–53.731 · FINAL PROGRESSION 53.731–60.896 · LAST CALL 60.896–65.
Booms/impacts: 10.746, 25.075, 32.239, 42.985, 46.567, 53.731, 57.313, 64.478. Glissandi 17.48–17.90 and
42.125–42.975. Claps every 0.8955 s from 4.030. Read the rest with `BM.events` (`node tools/evdump.js src/beat_map.js` prints them). The music is the director: cuts on bars in calm
passages, on beats in fills; one big event on each boom; stillness on stops. Lead an impact by ~12 ms.

## 5. The toolkit (read the headers of these files)

* **People:** `HU.drawLive(ctx, x, y, s, P, poseFn, Lt, t, o)` or `QT.humanLive(ctx, x, y, s, P, poseFn, LT, t, o)`
  (`eg5_live.js`). Give it a **pose function of time** (`t => HU.seq([[t0, poseA], [t1, poseB], …], t)` or your own
  blend): LIVE samples it in the past and adds anticipation, overlapping lag, overshoot, wrist follow-through,
  breathing, weight drift, saccades, blinks and cloth sway. Use `HU.draw` only for a frozen moment. Pose keys:
  `HU.POSE0` in `eg4_human.js` (`x, y, lean, bend, twist, yaw, fd, hipY, tilt, breath, shrug, head{dx,dy,ex{…}},
  armL/armR{w (target point or K => point), bend, hand, ha, front, behind, flip}, legL/legR{f, bend, kneel}`).
  Arm targets can be functions of the skeleton `K` (`K.face.mouth`, `K.face.chin`, `K.face.brow`, `K.face.eye`,
  `K.S.shL/shR/hipL/hipR`), and hand poses blend joint by joint (`relax open spread fist grip cup cover limp claw`).
  Faces: `head.ex` takes the `TT_EX0` channels (jaw, smile, browIn, browUp, browDown, lookX, lookY, blink, yaw,
  pitch, roll, tear, stream, frown, press, wide, breath, squint, …). **Act with the whole body**: weight onto one
  leg, the chest leads, the head follows, the hands arrive last. Two people who touch must share a target (a hand on a
  shoulder: target = the other figure's `K.S.shL` computed with `HU.skel`).
* **Cast:** `C4` (`eg4_cast.js`: hemet, nakht, tiy, ipy, nebet, baki, pharaoh, takhat, prince, servant, maid) and
  `C5` (`eg5_cast.js`: moses, aaron, eli, adah, noa, ezra, nefret, meryt, kha, sahu, djedi, rensi, and
  `C5.citizen(seed, {female, child, elder, hebrew})` for crowds; vary seeds, poses, timing and scale: never clones).
  Hebrews wear `attire: 'robe'` with `hair: 'headcloth' | 'veil'`, `fullBeard`, `mantle`; Moses carries the staff
  (`C5.staff(ctx, gripPoint, angle, length, {L, glow})`, `C5.grip(arm, K.D.hand)`, drawn from the `props` hook:
  `o.props = (ctx, K, arms, stage) => { if (stage === 'front') … }`).
  **Pharaoh** is the approved identity `C4.pharaoh` (nemes, royal beard). Moses: an old man, white beard, brown
  mantle, staff. Aaron: grey beard, blue mantle. Egyptians wear white linen; Hebrews wear patterned wool.
* **Animals:** `BEAST.draw(ctx, x, y, s, sp, coat, pose, t, o)` (cattle, sheep, goats; poses stand → headLow →
  kneel → lie → rest; `BEAST.life`). **Frogs:** `FROG.draw(ctx, x, y, s, view, variant, phase, o)`, `FROG.side`,
  `FROG.front`, `FROG.hopArc`, `FROG.sprite`.
* **World:** `W4` (sky, cloud banks, palms, houses, walls, byres, granaries, pylons, barley, ground, haze, dust,
  jars, baskets, troughs …), `QT.room`, `QT.royalRoom`, `QT.lampStand`, `QT.lampFlame`, `QT.papyrusColumn`,
  `QT.glyphColumn`, `QT.wingedSun`, `QT.royalBed` (`eg4_qt3.js`, `eg4_qt4.js`), the V3 sets in `eg_sets2.js` /
  `eg_world.js` (older; repaint before reuse). **Storm:** `ST4` (bolts, hail, impacts, piles, flame, fire runs,
  smoke, embers, grade). **Paint:** `P4.paint`, `P4.mat` (+`atop`, `end(look)`), `P4.contact` (contact shadows),
  `P4.cast` (projected shadows), `P4.light`, `P4.shaft`, `P4.soft`.
* **Light:** one light per shot, shared by people and paint: `const LT = QT.lit(x, key, amb, rim, o)` → `LT.Lt`
  (faces), `LT.L` (paint direction), `LT.Lw` (world). Motivate it (sun, lamp, fire, lightning) and keep it
  consistent across the cuts of a scene.
* **The V4 shots** (`QT.shotF1/F2` frogs, `QT.shotL1/L2` livestock, `QT.shotH1/H2` hail, `QT.shotG1/G2` firstborn)
  are written in montage time (`master = montage + 39.403`, see `QT.T0`) with montage-time event lists
  (`QT.KICK/CLAP/BOOM/TABL`). Reuse their art and code by copying into your namespace and re-timing to the master
  clock; don't call them with shifted time unless the beat alignment is exact.

## 6. Quality bar (check every frame against it)

* **Every frame is a finished painting:** foreground, midground, background, atmosphere (haze, dust, light shafts),
  contact shadows under every foot, hoof and frog, cast shadows where the light is hard, a motivated light with rim
  light on the people. No flat colour fields, no empty sky, no bare floor.
* **Every person acts:** a readable silhouette, weight on a leg, hands doing something specific, eyes looking at
  something specific, an expression that changes during the shot. Reactions arrive with anticipation and settle with
  follow-through (LIVE handles the physics; you choose the beats). No identical poses side by side.
* **Interaction:** people touch, pull, shield, hold, carry, point at each other and at things.
* **Camera:** each shot has a reason to move (follow an action, reveal, push on emotion) or holds still. Vary the
  set-ups: wide, medium, close-up, insert, low angle, over-the-shoulder, foreground framing. No two consecutive shots
  with the same framing.
* **Sync:** cuts land on the bar or beat lines above (exact times; draw the impact ~12 ms early). Impacts on the
  booms. Hands, heads and hops on specific hits, not on every kick.
* **Non-graphic:** suffering shows through faces, hands and the people around them.

## 7. Performance

Target **≤ 1.5 s per frame** rendered alone (`node tools/time_frames.js film.html t1 t2 …`). The final render runs
3900 frames on 4 workers. Cache static paintings (`W4.cache` / `P4.sprite`, keyed by namespace) and redraw only what
moves; never blur a full-frame canvas per frame when a cached blurred copy will do.

## 8. Review loop (do it, more than once)

```bash
cd episodes/ten_plagues_egypt/film_v5
node tools/contact.js film.html /tmp/claude-0/s/829720691513/scratchpad/<ns>/r1 <t1> <t2> …   # stills in master time
bash tools/montage.sh /tmp/claude-0/s/829720691513/scratchpad/<ns>/r1 /tmp/claude-0/s/829720691513/scratchpad/<ns>/r1.jpg 4
node tools/time_frames.js film.html <t1> <t2>                                                   # cost
```
Look at the sheet (the Read tool shows images), then look at the Kuru V2 / Tetanus frames, and fix what is weaker.
Check: the first and last frame of every shot, every caption, every boom, contact shadows, hands, faces, clipped
limbs, empty areas, repeated poses. Render at most ~12 stills per call (other sequences render at the same time on a
4-core machine). Never render the whole film.

## 9. Report

End with a short report: the shot list (time → shot → music event → picture), what you reused, what you could not
solve, any shared-module issue, and the frame cost.
