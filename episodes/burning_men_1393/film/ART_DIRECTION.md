# THE BURNING MEN: art direction (2D)

The film is the channel's 2D illustrated animation, drawn on canvas with the engine of the earlier episodes. No 3D renderer, no lit geometry, no WebGL.

**Look.** Drawn people: dark warm ink contours of varying weight, painted gradients inside them, soft core shadow on one side and a thin rim on the other, fine hatching and grain, large quiet faces with small precise features, eyes that carry the shot. Painted sets: flat painted panels (stone, tapestry, timber, cloth) with ink joints, in perspective, with layered depth, soft light pools, haze, candles, vignette. References: Black Death V3 and Tetanus V4 (faces, light), Gelastic Seizures and 47 Ronin (latest face rig, painted corridor), Jake Leg V3.1 (cloth and bodies), Ten Plagues V2 (costume detail), Possessed Nuns V2 (Gothic windows, candlelit rooms).

**Light.** Celebration: candle gold, burgundy and deep navy, blue moonlight only through the windows. Chamber: smaller, darker, brown and gold. Fire: orange key, crimson bounce, black smoke, cold blue on the far side; skin keeps its own colour.

**Space.** Centimetres, x right, y up, z to the viewer, floor y = 0; painted sets and figures are projected with `camPr({x, y, z, f, hy, r})` (bm_ink.js). Hall: x -520..520, z -1500..700, great doors at z = -1500 under the musicians' gallery (floor y = 470), tall windows left, tapestries right, long tables along both walls (x about +-395), clear dance floor x -270..270, wheel chandeliers at z = -150, -650, -1150 (y about 560).

**Rules.** Pure functions of t, seeded noise only. Prefix globals per file. No caption may cover a face that is acting: faces sit above y = 1290.
