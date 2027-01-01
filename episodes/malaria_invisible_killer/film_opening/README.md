# Malaria, 15 s opening preview (V1)

1080x1920, 60 fps, 900 frames, drawn in Canvas 2D; every frame is a pure function of time. Sound: the first 15 s of `../music/full/MALARIA_V2_FULL_60S.wav`, cut on beat 34 without a fade.

| time | shot | file |
|---|---|---|
| 0.00 | the fever | `src/ma_ward.js` |
| 1.32 | the microscope | `src/ma_scope.js` |
| 2.65 | the eye | `src/ma_eye.js` |
| 3.53 (drop) | the parasite | `src/ma_blood.js` |
| 7.06 | marsh, village, people, shutters (cuts 8.38, 9.93) | `src/ma_swamp.js` |
| 11.47 | the window, the arm, the Anopheles (cut 13.24) | `src/ma_room.js` |

Captions `src/ma_text.js`, people `src/ma_cast.js`, light and shared drawing `src/ma_base.js`, beat data `src/pe_beats.js`; the other files are the engine of the earlier episodes, copied.

    export NODE_PATH=$(npm root -g)
    node tools/look.js film.html OUT.jpg "0,2,4" 640 4          # contact sheet
    bash tools/render_segments.sh film.html 900 OUTDIR 15       # OUTDIR outside the repository
    bash tools/deliver.sh OUTDIR
    python3 tools/qc_film.py ../MALARIA_OPENING_PREVIEW_V1_15S_1080P60.mp4
