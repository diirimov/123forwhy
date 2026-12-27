# NODDING SYNDROME · opening preview, 0-15 s

1080x1920, 60 fps, 900 frames. 2D canvas; every frame is a pure function of time.
The engine is the house rig of *The First Favela*, *Scrofula* and *Jiao Qi*, which descends from Kuru and Tetanus. New here: `nd_head.js` (a head that
really turns down on the neck, with drawn crown, hairline and scarf), `nd_cast.js`, `nd_set.js`, `nd_shots.js`, `nd_text.js`.

| Time | Picture | Cut on | Words |
|---|---|---|---|
| 0.000 | the boy at the table, the bowl arrives, his eyes follow it; the first head drop starts at 0.60 | | UGANDA, 2009 |
| 1.765 | wide: he gets his head up, it drops again at 2.41; his mother looks | bar 2 | CHILDREN COULDN'T STOP NODDING, word by word |
| 2.647 | the spoon slips from his fingers | beat 7 | |
| 3.088 | her face, calm to concern | beat 8 | |
| 3.529 | **the drop**: close-up of his face, head drop at 4.42 | drop | NODDING SYNDROME |
| 5.294 | closer, three-quarter view, head drop at 6.12 | bar | |
| 7.059 | a girl outside her home, groundnuts spill | bar | THOUSANDS OF CHILDREN WERE AFFECTED |
| 8.382 | a boy in class, his neighbour turns | beat | |
| 9.706 | a small girl at the family meal, father and grandmother react | beat | |
| 11.029 | the bowl is brought to the first boy | beat | EVEN THE SIGHT OF FOOD COULD TRIGGER A SEIZURE |
| 12.353 | his eyes; the gaze goes, the head falls at 12.70 | bar | |
| 13.676 | his mother holds his shoulder; he begins to come back (the motion continues past 15 s) | beat | |

**The seizures** (`ND_NODS` in `nd_shots.js`): the gaze stops and the lids sink about 0.2 s before each drop; the head falls in 0.23-0.33 s, hangs, and
comes back in 0.5-1.4 s. Each has its own depth, duration and recovery, and their times are set by hand, off the beat grid. Cuts and camera follow the music.

Rebuild: `node tools/render.js START END OUT.mp4 film.html` in segments, concatenate, and mux with the approved audio.
