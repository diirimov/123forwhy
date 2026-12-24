# Film: SYPHILIS, THE GREAT IMITATOR (62 s)

`../SYPHILIS_FULL_V1_1080P60.mp4`, 1080x1920, 60 fps, 3720 frames. Canvas 2D in headless Chromium; every frame is a function of t. `film.html` loads the files listed in `scripts.js`.
The 40 shots with times, music and set functions: `FILM_PLAN_FULL.md`. The opening alone: `FILM_PLAN.md`; its approved 15 s file is `../SYPHILIS_OPENING_PREVIEW_15S_1080P60.mp4` (commit 25e05ed holds that state of the code).

| File in `src/` | What it holds |
|---|---|
| `sy_shots.js`, `sy_shots2.js` | the shots 0-15 s and 15-62 s: cameras, acting, light |
| `sy_head.js` | faces and hair. `julAge(u, {ill, spots, thin, patch, mous, beard, grey, lock})` makes the same man at any age and state; skull, eye places and chin never change |
| `sy_dance.js` | the dance: steps on beats, weight, shoulders, the lady's turn under his arm, `DFIG` figures so that no two couples do the same |
| `sy_dress.js`, `sy_cast.js` | evening clothes, guests, the doctor and patient of today |
| `sy_hands.js` | hands in close-up: glove coming off, the rash on the palms, the comb, the glass |
| `sy_hall.js`, `sy_corr.js`, `sy_room.js`, `sy_room2.js`, `sy_dine.js`, `sy_clinic.js` | ballroom, corridor, bedroom (and its twenty years, fever bed, washstand), dinner, the party of 1900 and the old mirror, clinic and penicillin |
| `sy_micro.js`, `sy_micro2.js`, `sy_brain.js`, `sy_heart.js` | tissue and *Treponema*, the hidden infection, nerves, brain, heart and aorta |
| `sy_text.js`, `sy_base.js`, `sy_beats.js` | title, captions; light and grade; the song's events (from `tools/make_beats.py`) |

The rest of `src/` is the channel's house engine, copied from THE PEOPLE WHO SAW TINY HUMANS; `jf_base.js`, `jf_body.js`, `gz_face.js`, `gs_hand3.js` carry changes for this episode.

Rebuild: `python3 tools/make_beats.py; python3 tools/narrate.py; python3 tools/mix_full.py; bash tools/render_segments.sh film.html 3720 /tmp/out 31; bash tools/deliver_full.sh /tmp/out; python3 tools/qc_film.py ../SYPHILIS_FULL_V1_1080P60.mp4`. Do not edit `src/` while a render runs (every segment loads it anew).
Look at stills: `node tools/look.js film.html out.jpg "36.3,56.5" 720 2`. Model sheets: `lab/*.html`.

Accuracy: a fictional patient. A chancre (firm, painless, on the lip) about three weeks after contact; *T. pallidum* drawn as a thin even spiral of 6-14 turns that bores forward by turning, about as long as a red cell is wide. The ill reflection is an omen, not a claim that every untreated person ends that way.

Measured on the delivered file: 3720 frames at 60/1, 62.000 s, no two neighbouring frames identical, no stop, darkest moment a two-frame dip into "Weeks later..." at 10.5 s, -14.0 LUFS, true peak -2.7 dBTP after AAC; the step from the last frame to the first is as small as an ordinary step there. Between 14 and 16 s the level stays within 1.6 dB: the song runs through.
Motion was judged from strips of stills (every 0.1 s of the whole film) and frame differences, the sound from measurements: nobody has watched it play or listened to it in this session.
