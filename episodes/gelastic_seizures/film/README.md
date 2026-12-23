# Gelastic Seizures: film

Status: **opening approved (V2); full 60 s film rendered.** Full-film rebuild steps are in `../README.md`; below are the notes from the 15 s previews.

- Page: `film.html`. `window.renderFrame(t)` is deterministic; cuts and acting use `src/gz_beats.js` (from `music/full/BEATMAP.json`).
- `gz_face.js` face rig, independent brows, lids, gaze, mouth, jaw, cheeks, tears. `gz_hair.js` locks. `gz_body.js` neck, knitwear, one-piece sleeves.
  `gz_dining.js` the room. `gz_acting.js` performances. `gz_shots.js` cameras. `gz_main.js` title, captions, driver.
- From Jake Leg film_v3, unmodified: `core.js stage.js k2_base.js bd5_hands.js gs_hand3.js`, `tools/render*.`, fonts.

Rebuild:

    python3 tools/gz_mix2.py                                 # assets/PREVIEW_MIX_V2.wav and src/gz_voice.js (jaw curves); gz_mix.py is the V1 mix
    bash tools/render_segments.sh film.html 900 /tmp/seg 12  # about 8 minutes
    ffmpeg -f concat -safe 0 -i /tmp/seg/list.txt -i assets/PREVIEW_MIX_V2.wav -map 0:v -map 1:a -c:v libx264 -preset slower -crf 17 \
      -maxrate 16M -bufsize 32M -pix_fmt yuv420p -profile:v high -level 4.2 -r 60 -c:a aac -b:a 320k -ar 48000 -movflags +faststart OUT.mp4

Laughter: the boy's is in the soundtrack. The film mix adds one burst on frame 1, the sister (9.43 s) and the mother (11.62 s), all from
the recordings already in `music/samples`. To use new ones, change the three `add(...)` lines in `tools/gz_mix.py` and the attack times `GA_SIS`, `GA_MUM`.

Lessons: arms resting on a table are drawn twice, behind the torso and clipped in front of the table; a lock of hair needs a pointed root;
fear against a laugh is sclera above the iris plus raised, knitted inner brows, with the lower lid relaxed.

## V2 (after the first review)
- Faces rebuilt toward the house look (Tetanus, Kuru, Jake Leg, Great Smog): smaller hooded eyes, modelled nose, squarer jaw, matte skin with shadow planes, two rows of small teeth, ink contour.
- `gz_acting.js`: every person has their own keys and reaction times. Jaws read `gz_voice.js`, the loudness of the recorded laughs.
- `gz_mix2.py`: approved music without its laugh lane + approved narration + a laugh performance cut from ten recordings at natural pitch, no passage used twice.
- Arms on the table have explicit elbows (`E`) at the table edge; `gzSleeve2` draws upper arm and forearm as two rounded pieces.
