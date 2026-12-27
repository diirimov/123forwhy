# The opening film, V2 (reworked animation)

2D Canvas, drawn by code; every frame is a pure function of time. Engine files come from Jack the Ripper and Scrofula (`core` ... `jr_mat`); `ch_*.js` are the V1 files (sets, props, cast, captions; their shots are off unless `window.CHV1` is set), `ch2_*.js` hold every V2 shot.

    export NODE_PATH=$(npm root -g)
    node tools/look.js film.html OUT.jpg "0.5,4.1,8" 480 4          # look at moments
    bash tools/render_segments.sh film.html 900 /tmp/new_empty_folder 15          # 900 frames
    ffmpeg -i ../CHOLERA_FULL_SOUNDTRACK_V1.wav -t 15 -c:a pcm_s24le /tmp/mix15.wav
    bash tools/deliver.sh /tmp/new_empty_folder ../CHOLERA_OPENING_PREVIEW_V2_15S_1080P60.mp4 /tmp/mix15.wav

`FILM_PLAN.md` is the shot list. `cr_set.js` is Jack's street turned back to 1854 (no tram rails, brown-teal-amber morning).
