# COTARD SYNDROME · the film (V3)

V3 is a revision of V2 from the review of the V2 render. It has three fixes and changes nothing else. The art
direction, characters, music, story, colour symbolism, mirror concept and captions are V2's. V2 is untouched in
`../film_v2/` and V1 in `../film/`. V2's own notes (the anatomy and acting pass) are in `../film_v2/README.md`.

| Deliverable | Spec |
|---|---|
| `COTARD_SYNDROME_V3_1080P60.mp4` | 1080×1920, 60 fps, 3750 frames, 62.500 s, H.264 High 4.2 (CRF 19, max 10 Mb/s), AAC 320 kb/s 48 kHz |
| `COTARD_SYNDROME_V3_qc_sheet.png` | contact sheet of the **encoded** file (12 frames) |
| `COTARD_SYNDROME_V3_hands_qc.jpg` | frame strips of every hand interaction, taken from the encoded file |
| `assets/audio/FILM_MIX.wav` | the same mix as V1/V2 (approved soundtrack + the narrated hook), unchanged |
| `STORYBOARD.md`, `SHOT_TIMELINE.json` | 37 shots: time, frames, bar, section, music cue, picture (V3), caption |

## The three fixes

**1. Mom's throat (S14 close-up, 23.3–25.1 s, and everywhere she appears).** The review said her throat bulged. There
were two causes:
- Her swallow was drawn as a pale lump on the throat (a larynx bump). On a woman's neck in close-up it read as a
  goitre. A woman's swallow is now a faint soft crease that rides up and back. Men keep the larynx.
- The neck flared 30 units at its base like a funnel and ended in a flat cut on the blouse's straight top edge. Now:
  - the neck draws in slightly under the jaw and flares only a little into the shoulders;
  - the blouse has a soft scoop neckline that closes over the base of the neck;
  - the cardigan's knit front bands rise round the sides of the neck;
  - the pearl sits higher, at the base of the throat.

  All of it is laid exactly on the bust's own V, so its edges continue the cardigan's. The slimmer neck applies to
  every woman in the film; Elise's roll-neck, scarf and coat already cover its base.

**2. The street (S15, 25.1–26.9 s; also behind S17 and inside S26).** The review said the background looked cheap.
It was flat boxes on a grid. `src/cs_street.js` rebuilds it as an old town at dusk in true one-point perspective
(eye 2.9 m above the cobbles, the height the walkers' lanes were laid out for):
- **Sky:** a dusk gradient, time-lapse clouds drifting across, a crescent moon, the first stars twinkling, and a
  clock tower with a lit face at the end of the street in front of a hazy old-town skyline.
- **Houses:** terraced houses of varied height, width, colour and setback, with stepped gables and chimneys. Each has:
  - cornices and string courses, and mansard roofs with dormers;
  - framed windows with sills, many with shutters and window boxes;
  - warm, amber, cool (TV-lit) or dark interiors, with curtains, a lamp and now and then someone at the window;
  - first-floor balconies with wrought-iron railings.
- **Shops at street level:** a café, bakery, bookshop, florist, wine shop and tea shop. Each has:
  - a lit display with shelves of wares and sometimes someone inside, a glazed door and a fascia board;
  - a striped awning lit from beneath;
  - hanging blade signs whose names read (CAFÉ, BAKERY, BOOKS, FLOWERS…).
- **Pavements:** slabs and kerbs, café tables with candles, bicycles with flower baskets, a florist's buckets,
  planters, and street trees with fairy lights.
- **Light:** lantern street lamps with pools of light, setts that catch the light they stand in, and wet
  reflections of the lamps and shopfronts. Festoon lights are strung across the street and sway. Haze thickens with
  distance.
- **The time-lapse:** windows switch on one by one through S15 and S17.

The town is laid out once from a seed and drawn once per colour temperature into a cached canvas: about 0.8 s, then
about 16 ms a frame. The sky, clouds, stars, festoons and switching windows are drawn per frame. Rendering stays
deterministic.

In S15 itself:
- the middle lane of walkers sits slightly out of focus, so she is the focus;
- the street's cold tint and the shot's drain are lighter (0.15 → 0.08, 0.35 → 0.22), so the living, warm street
  stays warm around her. She is still the cold, translucent one.

**3. The embrace is gone (S31, 53.7–55.5 s).** The review said the hug read as a kiss. It is replaced by a scene
with no face-to-face contact: the touch is a cup of tea, the film's own symbol. In S04/S05 she could not feel the
warm cup. The bar is split on its half into two cuts:
- **S31a (53.73–54.63), close on the kitchen table:**
  - Mom's hand (her ring, her cardigan cuff) slides a cup of tea across to her.
  - Her hands come up and close round it on the beat (54.18). A ring of warm light opens and the steam rises.
  - Mom's hand lets go and draws back, and her second hand comes round the cup.
- **S31b (54.63–55.52), the two of them across the table:**
  - She looks up from the cup at Mom and smiles.
  - Mom lets out the breath she was holding, smiles, a tear.
  - The tea's steam rises between them, and their faces stay well apart.

"She began to believe she was alive." now starts at 54.66 s, on the cut to the two-shot (it was 54.60). The close-up
of the hands is never under a caption, and the caption is still on screen for 2.54 s.

## QC (the encoded file)

| Check | Result |
|---|---|
| Streams | H.264 1080×1920, 60/1, **3750 frames**, 62.500 s; AAC 48 kHz stereo; 63.2 MB |
| Loudness after AAC | **−13.7 LUFS**, peak **−1.1 dBFS** (the same mix as V1/V2; no gain change needed) |
| Black frames (≥ 0.1 s) | none |
| Loop | the last frame differs from frame 0 by 2.2/255 on average (the same as V2), so the loop reads as a cut, not a jump |
| Render scan | every 0.2 s of the page: no page errors, no render exceptions. The one stretch warning is V2's: in the first 0.1 s of S33 the reflected arm reaches 1.12× its length, all of it below the mirror oval and clipped |
| Hands | `COTARD_SYNDROME_V3_hands_qc.jpg`: 8 frames from each of the 17 hand interactions (S31a replaces V2's hug row) |

## Known weak spots

These are carried over from V2:
- The full soundtrack is "Dead Man's Swing", built from the approved Hook A. The 62.5 s track itself was never
  separately approved, and it is locked.
- The narration is a TTS voice.
- The doctor's hair reads a little like a cap.
- In S33 the reflected forearm is mostly hidden behind her real arm.

These are new in V3:
- The street's walkers still cross the street side-on (V2's walk cycle). They read as a time-lapse stream, not as
  people walking along the pavements.
- The street is rendered from one camera height for all three shots that use it. S17 and S26 show it blurred or
  inside her silhouette, so the detail there is mostly light and colour.

## Files

`film.html` loads `src/`:
- `core.js`, `stage.js`, `beat_map.js`, `narration.js`
- `cs_face.js` (V3: the neck)
- `cs_body.js` (V3: the cardigan's neckline)
- `cs_rig.js`, `cs_crowd.js`, `cs_fx.js`, `cs_sets.js`
- **`cs_street.js` (new in V3: the street)**
- `cs_shots_a.js` (S01–S10), `cs_shots_b.js` (S11–S22, V3: S15), `cs_shots_c.js` (S23–S35 + captions, V3: S31a/b)
- `cs_main.js`

## Rebuild

```
node tools/labnamed.js OUT film.html a=@25.3     # stills
bash tools/render_segments.sh film.html 3750 /tmp/render 8
ffmpeg -f concat -safe 0 -i /tmp/render/list.txt -i assets/audio/FILM_MIX.wav -map 0:v -map 1:a -c:v libx264 \
  -preset slower -crf 19 -maxrate 10M -bufsize 20M -pix_fmt yuv420p -profile:v high -level 4.2 -r 60 \
  -c:a aac -b:a 320k -ar 48000 -movflags +faststart COTARD_SYNDROME_V3_1080P60.mp4
bash tools/qc.sh COTARD_SYNDROME_V3_1080P60.mp4
python3 tools/hands_qc.py COTARD_SYNDROME_V3_1080P60.mp4 COTARD_SYNDROME_V3_hands_qc.jpg
```
