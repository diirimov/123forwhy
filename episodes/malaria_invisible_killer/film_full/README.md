# Malaria: the invisible killer, the whole film (V1)

1080x1920, 60 fps, 3600 frames, drawn in Canvas 2D; every frame is a pure function of time, nothing is upscaled or doubled. Sound: `../music/full/MALARIA_V2_FULL_60S.wav`, untouched. The opening preview is kept as it was delivered in `../film_opening/`.

| time | shot | file |
|---|---|---|
| 0.00 | the fever ward | `src/ma_ward.js` |
| 1.32 | the microscope, the eye | `src/ma_scope.js`, `src/ma_eye.js` |
| 3.53 (drop) | the parasite | `src/ma_blood.js` |
| 7.06 | marsh, village, people, shutters | `src/ma_swamp.js` |
| 11.47 | the window, the arm, the Anopheles | `src/ma_room.js`, `src/ma_mos.js` |
| 15.00 | the bite, through the skin into the vessel | `src/ma_bite.js` |
| 19.85 | the liver, one cell, thousands | `src/ma_liver.js` |
| 26.91 | invasion, growth, rupture on the beats | `src/ma_burst.js`, `src/ma_med.js` |
| 33.97 | chills, fever, sweat | `src/ma_fever.js` |
| 41.91 | the false morning, the cup (47.65), the second wave | `src/ma_morning.js` |
| 49.41 | India, 1897 | `src/ma_lab.js` |
| 56.03 | the marsh at night, the eye, back to frame 0 | `src/ma_final.js` |

Captions `src/ma_text.js`, people `src/ma_cast.js`, light and shared drawing `src/ma_base.js`, beat data `src/pe_beats.js`; the other files are the engine of the earlier episodes, copied.

    export NODE_PATH=$(npm root -g)
    node tools/look.js film.html OUT.jpg "0,2,4" 640 4          # contact sheet
    bash tools/render_segments.sh film.html 3600 OUTDIR 24      # OUTDIR outside the repository
    bash tools/deliver.sh OUTDIR
    python3 tools/qc_film.py ../MALARIA_FULL_V1_1080P60.mp4
