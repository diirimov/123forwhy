# THE BURNING MEN: film (2D)

Drawn on HTML5 canvas, frame by frame, with the engine of the earlier episodes. No WebGL, no 3D models. Every frame is a pure function of time.

| from | file here | used for |
|---|---|---|
| all episodes | `core.js`, `stage.js`, `k2_base.js`, `fx.js` | canvas helpers, shot table, captions, grade, vignette, grain, candle light |
| Kuru V3 (`k2_face`) -> Tetanus (`tt_face`) -> Black Death -> Gelastic Seizures V2 | `gz_face.js`, `gz_hair.js`, `gz_body.js`, `gz_cast2.js` | the face rig: anatomy, eyes, lids, mouth, skin shading, drawn locks of hair |
| Great Smog, Black Death V5 | `gs_hand3.js`, `bd5_hands.js` | articulated drawn hands |
| 47 Ronin | in `bm_ink.js` | joints in cm drawn as 2D ink figures, painted sets in perspective, light and rims laid on a finished drawing (`litLayer`) |
| Jake Leg V3.1 | in `bm_ink.js` | cloth tubes and folds |

New for this film: `bm_cast.js` (cast, hair, headdresses, flax hoods), `bm_body.js` (costumes, flax suits lock by lock), `bm_fire.js`, `bm_chain.js`, `bm_props.js` (instruments, tray, the two hand close-ups), `bm_hall.js`, `bm_chamber.js` (painted sets), `bm_dance.js` (choreography, planted feet), `bm_act.js` (expressions), `bm_text.js` (title, captions), `bm_shots.js` (the ten shots), `bm_main.js`. Changes inside copied files: brighter teeth and a softer smile fold in `gz_face.js`; a softer caption band in `stage.js`.

## Render
```
bash tools/render_segments.sh film.html 900 OUT 12
python3 tools/mix_preview.py
```
Then `bash tools/deliver.sh OUT/list.txt assets/voice/PREVIEW_MIX.wav FINAL.mp4 900` (never `-shortest`: it drops the last frame). Stills: `node tools/still.js film.html out.png "1.0,6.4"`. Where a frame spends its time: `node tools/profile.js 6.4`. Fire-scene test: `lab/firetest.html`, 240 frames, sound from `tools/mix_firetest.sh`.

## Sound
Music: the approved `../music/hooks/BURNING_MEN_V3_KINGS_LAST_BALL.wav`, unchanged file; it dips only under the narration (0.1-3.1 s). Effects sit under it and give way when the music needs the room. The HEY! shouts in the music come from the Speech Commands dataset by Pete Warden / Google, CC BY 4.0: credit it in the video description.
