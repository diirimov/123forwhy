# POMPEII, 79 AD: 15 s cinematic 3D opening (experiment)

`POMPEII_3D_OPENING_15S_1080P60.mp4`: 1080x1920, 60 fps, 900 rendered frames, stereo AAC, -14 LUFS.

An isolated experiment. Nothing here is used by, or changes, the 2D production (see `../CLAUDE.md`).

| Time | Frames | Shot (`src/shots.py`) | What happens |
|---|---|---|---|
| 0.00-2.50 | 0-149 | `Eruption` | extreme close-up: the flash, pupils close, sweat runs, breath catches, the jaw drops, ash drifts past |
| 2.50-4.50 | 150-269 | `Eruption` (same take) | the camera flies back and round him; the street, the crowd, stalls coming apart, the column over Vesuvius; the wall of ash |
| 4.50-6.00 | 270-359 | `Title` | silence; 6 HOURS EARLIER in stone; the ash falls upwards; dawn floods in |
| 6.00-8.30 | 360-497 | `Walk` | the brothers in the market, vendors with fruit and bread, children running, the mountain asleep |
| 8.30-10.50 | 498-629 | `Fruit` | the boy takes an apple, his brother laughs and ruffles his hair |
| 10.50-11.90 | 630-713 | `Cup` | rings in the water, the cup rattles |
| 11.90-13.10 | 714-785 | `DogShot` | the dog stops and looks at the mountain, the pigeons go up |
| 13.10-15.00 | 786-899 | `Turn` | his smile goes; past his shoulder, Vesuvius |

## How it is made

* **Renderer:** Blender 5.3 as a Python module (`bpy`), Cycles path tracing on the CPU, 5 samples per pixel (7 for the cup) with OpenImageDenoise guided by albedo and normals, camera motion blur, real depth of field. No GPU is needed.
* **People** (`human.py`, `head.py`, `hair.py`, `person.py`, `look.py`): MakeHuman base mesh and targets (CC0), reshaped into our own cast of 16. 163-bone rig, 34 facial units, jaw-driven teeth and tongue, separate cornea, painted 4K skin canvas (strokes, freckles, creases, stubble) in the manner of the head study in commit `8c873fc`, brows, lashes, beards and 34,000-strand hair glued to the moving skin.
* **Body motion** (`mocap.py`, `anim.py`): CMU motion capture retargeted to the rig, with gait loops, look-at, and two-bone IK for the hand on the shoulder, the apple, the vendors' baskets.
* **Clothing** (`cloth.py`): our own position-based cloth solver; every tunic is simulated against its body, with wind.
* **The street** (`env.py`, `props.py`, `world.py`): about 1,200 modelled paving stones, 18 houses with individually painted facades, tiles, awnings, stalls, amphorae, loaves in eight segments as found in the ovens, painted election notices, the arch, the plain, the mountain.
* **The eruption** (`eruption.py`): 330 displaced billows on a stream line, ejecta, volcanic lightning, ash, the surge.
* **Animals** (`creatures.py`): a sculpted dog with 46,000 hairs, jointed-wing birds.
* **Finishing** (`post.py`, `film.py`): from linear EXR: film curve, drawn contour lines from the normal and depth passes, haze layers and light shafts placed by depth, bloom, grade.
* **Sound** (`audio/`): original score from CC0 samples (VCSL) and synthesis, designed effects, narrator Kokoro `bm_george`, crowd voices from the same engine. Stems are written next to the mix.

## Rebuild
```bash
bash tools/setup.sh && source ~/pompeii_data/env.sh
$PYAU audio/narration.py && $PYAU audio/voices.py && $PYAU audio/mix.py
bash tools/render_all.sh ~/pompeii_frames          # resumable, one shot at a time, about 5 GB of memory
bash tools/assemble.sh ~/pompeii_frames POMPEII_3D_OPENING_15S_1080P60.mp4
```
`src/render.py SHOT A B --res 432 --spp 5 --step 10` gives quick stills; `src/lab_*.py` are the model-sheet and look-development scripts.

## Licences
MakeHuman / MPFB assets CC0; CMU Graphics Lab Motion Capture Database (free for all uses; "The data used in this project was obtained from mocap.cs.cmu.edu"); VCSL CC0; Kokoro Apache-2.0; Cinzel SIL OFL 1.1.

## Liberties taken with history
The mountain is drawn nearer and steeper than it was from the town, and the first hours were ash and pumice rather than fire: the glow and the incandescent blocks are for drama. The street is invented, in the manner of the Via di Mercurio with its arch. The people are fictional.
