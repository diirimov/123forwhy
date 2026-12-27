# NODDING SYNDROME · opening V2, 0-15 s (animation rework)

1080x1920, 60 fps, 900 frames. 2D canvas; every frame is a pure function of time. The approved soundtrack is unchanged.
V1 (`../film/`, `../NODDING_SYNDROME_OPENING_PREVIEW_15S_1080P60.mp4`) is kept. The brief for this version: `../BRIEF_FILM_2.md`.

| Time | Picture | Words |
|---|---|---|
| 0.000 | he scoops beans, lifts the spoon, looks at his mother; she turns from her work to him | UGANDA, 2009 |
| 1.324 | the gaze goes, the head falls, the shoulders and hand follow, food slides off, the spoon slips (2.03) | |
| 2.206 | the spoon lands on the table (2.30), bounces, beans fly | CHILDREN COULDN'T STOP NODDING (on the narrator's words) |
| 2.647 | his mother turns, leans in, reaches over his shoulder | |
| 3.529 | **the drop**: extreme close-up of his eyes | NODDING |
| 3.97 | low angle, the head falls toward the lens | |
| 4.412 | profile: the neck; her hands take his head | SYNDROME |
| 5.294 | the same head as an anatomical plate: midline of the brain, brainstem, vertebrae, abnormal discharge, EEG | |
| 6.18 | back to his face, her hand under his chin; he comes to | |
| 7.059 | a girl with a basket: it tilts, falls, mangoes and groundnuts scatter, hens run | THOUSANDS OF CHILDREN WERE AFFECTED |
| 8.382 | a pupil writing: the pencil runs off the line, the head falls, his neighbour turns and takes hold of him | |
| 9.706 | family meal: the father shoves the hot pot away with one hand and holds her forehead with the other | |
| 11.029 | the bowl comes down in front of the first boy; steam crosses his face, the smile goes | EVEN THE SIGHT OF FOOD COULD TRIGGER A SEIZURE |
| 11.912 | what he sees: boiling beans, his own face bent on the surface | |
| 12.353 | his eyes, pupils opening, the bowl reflected in them | |
| 12.794 | his mother: the smile stops, she understands | |
| 13.235 | it takes him; she catches his forehead and pushes the bowl away | |
| 13.676 | close: his cheek in her hand, forehead to forehead, a tear | |

**Source.** `nd_act.js` tone tracks: a seizure is a loss of muscle tone (`ndSim`), and head, neck, shoulders, arms, lids and gaze each answer it with their own delay;
drops are timed by hand, off the beat. Cuts sit on the beat. `nd_shots_a…d.js` the shots, `nd_brain.js` the plate, `nd_help.js` contact helpers
(`ndOnHead` puts a hand on a head and keeps it there), `nd_sculpt.js` + `nd_head.js` heads, `jf_*` body rig, `nd_set.js` places, `nd_text.js` captions and title.

**Sources of the medical picture.** Nodding syndrome (northern Uganda, South Sudan, Tanzania) is an epilepsy of childhood; the nods are atonic seizures, often
brought on by food or cold. The brain plate is an illustration, not a scan.

Rebuild: `node tools/render.js START END OUT.mp4 film.html` in segments, concatenate, mux with `../music/previews_3/NODDING_V5_JUNGLE_GROOVE.wav`.
