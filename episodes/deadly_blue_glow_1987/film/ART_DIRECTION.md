# THE DEADLY BLUE GLOW: art direction

Same studio, same series as THE BURNING MEN / THE KING'S LAST BALL. 2D illustrated animation drawn on canvas with that film's engine (`src/core.js`, `stage.js`, `k2_base.js`, `bm_ink.js`, `gz_*.js`, `bm_*.js`: never edited).
No 3D renderer, no lit geometry, no WebGL, no photo textures.

**Look.** Drawn things: dark warm ink contours of varying weight (`INK` #160d10, 2-5 px at our size), painted gradients inside, a soft core shadow on one side, a thin rim on the other, fine hatching and grain, small imperfections (chips, stains, patched
plaster, dust). Painted sets: flat painted panels with ink joints in true perspective, three or more depth layers, soft pools of light, haze, vignette. Every square of the frame is dressed: nothing empty, nothing abstract.

**Place.** Goiania, Brazil, September 1987: end of the dry season. Red earth and red dust, low one-storey houses with clay-tile roofs, plastered walls in ochre, turquoise, faded pink, lime green, cream with a darker band at the bottom, iron window grilles,
wooden shutters, tangled wires on concrete poles, mango trees, a yellow ipe in flower, a VW-like van and a Beetle-like car (no badges), a water tank on a roof. Indoors: patterned cement tiles, a clay water filter, a wooden sideboard with a tube TV and a crochet doily, a radio-cassette,
an oilcloth with fruit, enamel mugs, a wall calendar with SETEMBRO 1987, a small picture of a saint, plastic flowers, a bare bulb. Any written text must be correct Brazilian Portuguese and very little of it. No real names, no real brands, no flags.

**Colour is the story.**
| act | time | light |
|---|---|---|
| beauty | 0:00-0:31 | nights: deep navy and black, one source of blue (core `#dff6ff`, body `#4fc3ff`, edge `#1257ff`, falloff into `#050a24`), against small warm bulbs `#ffb765`. Days before it: golden dust, terracotta |
| invisible danger | 0:31-0:35 | ordinary clean morning sun. NO BLUE AT ALL. The danger is shown only as hair-thin white tracks, one per click of the counter (`dbTrack`) |
| illness | 0:35-0:47 | sickly: olive, grey-yellow, fluorescent green-white, colours drained |
| revelation | 0:47-0:55 | harsh white daylight, white suits, warning yellow, dust |
| tragedy | 0:55-1:05 | the first night again, but colder; then dark steel; then one last blue light |

**Science.** Only the caesium chloride itself glows, and only in the dark: a soft steady blue, brightest at the grains, never beams, never magic swirls. Contaminated people and things look perfectly normal. White tracks and the views inside the body are explanatory
drawings, like a cloud chamber and a medical atlas. No monsters, no zombies, no green slime, no gore: burns are a reddened palm, illness is pallor, sweat, tired eyes, hair left in a comb.

**People.** All characters are invented. Nobody real is shown or named. The little girl is only ever seen happy, from behind or as a small hand; she is never shown ill.

**Space.** Centimetres; x right, y up, z towards the viewer; floor y = 0. Everything in a set is projected with `camPr({x, y, z, f, hy, r})` from `bm_ink.js`: returns `(X, Y, Z) => [sx, sy, scale, depth]`; camera at (x, y, z) looking along -z, focal length f in px, horizon at screen row hy.
Grown-ups are about 170 cm tall. Frame 1080 x 1920.

**Rules.** Pure functions of t: no Math.random, no Date, no state between frames (use `rngFrom(seed)`, `hash`, `noise1`, `fbm`). Prefix all globals of a file (they share one namespace; a clash silently kills the page). Paint static texture once into cached canvases (`mkCanvas`), then project; a full set must draw in
at most about 350 ms at 1080 x 1920. No `ctx.filter = 'blur()'` over whole live scenes: blur once into a cache, or use `soft()`. Captions sit at y 1250-1500: keep the key object above y = 1240 and that band calm.
