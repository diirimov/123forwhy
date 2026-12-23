# THE BURNING MEN: art direction and module contracts

**Look.** The channel's ink-and-gradient drawing (dark warm ink outlines, soft painted gradients, hatching in the half tones, grain, glow), now on real geometry with per-pixel light (`src/g3.js`). It must read as a rich drawn film, never as plain 3D: painted textures, visible ink, soft ramps, no plastic highlights, no perfect straight CG edges where a hand would wobble.

**Light.** Celebration: candle gold `#ffc27a` key, burgundy and deep navy in the shadows, blue moonlight only through the windows. Chamber: smaller, darker, two candles and a brazier. Fire: `#ff8a3a` key, `#ffb060` rim, crimson bounce, black smoke. Skin must keep its own colour under every light (no orange flood): keep key k near 0.8-1.0 and let fall-off do the work.

**World.** Centimetres, x right, y up, z to the viewer. A man is 176 cm. Floor y = 0.

## The hall (`bm_hall.js`)
Interior x -520..520, z -1500..700, vault about 900 high. Great double doors at the far end (z = -1500, 300 wide, 420 high) under the musicians' gallery (floor y = 470, balustrade; reached by a stair). Tall Gothic windows on the left wall (x = -520) with night and moonlight outside; tapestries and arches on the right wall. Long tables along both walls (x about +-395, tops y = 76) with guests behind them; the high table on a dais behind the camera side is optional. Clear dance floor x -270..270. Three wheel chandeliers (z = -150, -650, -1150; y about 560), candelabra on the floor.

## Files and owners
| file | content |
|---|---|
| `g3.js` | renderer: `Geo` (grid, tube, ball, box, face, lock), `G3.paint` textures, `G3.sprite`, `G3.render(options)` |
| `bm_head.js`, `bm_hair.js` | heads: relief, drawn features, hair, flax hood, headdresses |
| `bm_body.js` | skeleton, court costumes, hands, wild-man costume |
| `bm_dance.js`, `bm_chain.js` | choreography (pose functions of t), chain |
| `bm_hall.js`, `bm_chamber.js` | sets, props, set lighting |
| `bm_fire.js` | fire, smoke, embers, charring, fire light |
| `bm_shots_*.js`, `bm_text.js`, `bm_main.js` | shots, title and captions, driver |

## Pose contract
A pose function `pf(t)` returns, in the FIGURE frame (origin on the floor under him, z forward, +x = his LEFT = screen right when he faces us):
```
{ x, z, y: 0, yaw,                         // where he stands in the world, heading (0 = faces the viewer, + turns toward +x)
  pel: [dx, h, dz], pelR: [yaw, pitch, roll],    // pelvis centre (h about 94 standing) and rotation
  chest: [yaw, pitch, roll],               // relative to the pelvis, spread along the spine
  head: [yaw, pitch, roll],                // relative to the chest (pitch + = looks down)
  sho: [r, l],                             // shoulder lift in cm (index 0 = his RIGHT, screen left)
  feet: [{ p: [x, y, z], yaw, pitch }, ...],  // sole point under the ankle; pitch + = heel up (on the ball), - = toe up
  arms: [{ h: [x, y, z], pole: [x, y, z], pose: name|object, wr: [flex, dev, twist] }, ...], // wrist target; pole = where the elbow points
  k: 1 }                                   // size factor
```
Index 0 is always his right side (x < 0). Costumes take `pf` itself and sample `pf(t - lag)` for follow-through, so pose functions must be pure and continuous (no jumps, defined before the shot starts).

`person(G, spec, pf, t, o)` draws a complete figure (body, costume, head, hair, hands) and returns anchors in world space: `{ head: frame, neck, chest: frame, pelvis: frame, hands: [frame, frame], feet: [...], belt: [p, p] }`.

## Rules
- Pure functions of t. Seeded noise only. No `Math.random()`, no state carried between frames.
- `const` names are global across scripts: prefix (`hl`, `ch`, `bd`, `dn`, `cn`, `fi`, ...). A clash kills the page.
- Ink: principal figures 1.0, guests 0.8, sets 0.35-0.6, far sets 0.25. Object ids from `G3.nid()`; ids of static sets below 10 or above 40000.
- Budget per frame at SS 1.5: about 2.5 s on one worker for the heaviest shot. Static sets are uploaded once.
