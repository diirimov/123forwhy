# COTARD SYNDROME · the film (V2)

V2 is an animation-quality and acting pass on the 62.5 s vertical short. It keeps V1's art direction, character
design, music, story, colour symbolism and mirror concept. V1 is untouched in `../film/`.

| Deliverable | Spec |
|---|---|
| `COTARD_SYNDROME_V2_1080P60.mp4` | 1080×1920, 60 fps, 3750 frames, 62.500 s, H.264 High 4.2 (CRF 19, max 10 Mb/s), AAC 320 kb/s 48 kHz |
| `COTARD_SYNDROME_V2_qc_sheet.png` | contact sheet of the **encoded** file (12 frames) |
| `COTARD_SYNDROME_V2_hands_qc.jpg` | frame strips of every hand interaction, taken from the encoded file |
| `assets/audio/FILM_MIX.wav` | the same mix as V1 (approved soundtrack + the narrated hook), unchanged |
| `STORYBOARD.md`, `SHOT_TIMELINE.json` | 36 shots: time, frames, bar, section, music cue, picture (V2), caption |

## What changed from V1

**Anatomy.** Every arm now runs from a shoulder through an elbow to the wrist (`src/cs_rig.js`):
- `csArm` is a two-bone solve from the shoulder. It has an elbow side, a depth flattening and an art-directed elbow
  for poses a 2D solve can't express.
- `csFig(..., { arms })` attaches arms to a bust, with layering (behind the torso, over it, or drawn by the caller
  after a table, a desk or another person).
- **Fixes the brief named:**
  - The S29 plate pull: the arm runs off the bottom of the frame and casts a shadow on the table.
  - The S33 mirror touch: shoulder, upper arm, elbow, forearm and wrist, with a reflected palm driven by the same pose.
  - The hand on the chest in S08 and S32: from the shoulder, with the upper arm along her side.
  - The doctor's pen hand in S19: a real pen grip with the forearm resting on the desk.
- **Every other hand shot was rebuilt the same way:** S03–S07, S11, S13, S16, S21, S22, S28, S31.
- **Translucent figures fade as one layer** (`csAlphaGroup`): the ghost walk (S15), her trace over the crowd (S17)
  and the mirror corridor (S24) no longer show the neck or back hair through the face.
- **The hand roll never collapses:** turning from back to palm (S06, S21) it narrows to its edge and flips, instead
  of thinning to a sliver.
- **Costume layering:** the doctor's neck no longer shows between his collar and lapels, and Mom's nape stops at
  her cardigan's neckline (it used to run over the knit with a hard edge in the hug).
- **Hands have new controls:** per-finger curl, tremor, fingertip press (whitening), a forearm roll from back to
  palm, palm detail, a writing grip (`csPenHand`), and contact shadows.

**Acting.** `csActor` drives the face and body from keyframes plus breathing, sighs, swallows, planned blinks and
gaze drift (no procedural blink loop, no uniform bobbing). The face rig has:
- independent brows and lids per side, lower lids, pupil size and wet eyes;
- lip tension, chin tremble, swallow and nostril flare;
- head offset, shrugs and a torso twist;
- hair lag and lift.

The arc runs: normal (S01) → confusion (S01–S04) → disbelief (S06) → distress (S08) → numbness (S10, S23) →
vulnerability (S12, S16) → relief (S27–S31) → hope (S32–S34).

**Shots.**
- **0–4 s:** the reflection runs 0.25 s late from the first frame, twitches on its own on the A♭, and keeps smiling
  after she stops. The strongest fracture lands on DEAD (3.10 s) with a real startle, and a second recoil comes on
  the sax "DAP".
- **4–10 s:** she reaches for the warm cup, hesitates and stops dead on the sax. The warmth drains, and the steam
  bends away and stops. She raises the hand and examines it: the fingers flex one by one and the palm turns up.
- **10–17 s:**
  - POV: her fingers curl in a stagger, then fade from the tips.
  - The hand on her chest is connected from the shoulder.
  - Then numbness.
- **18–25 s:**
  - Mom's arms come from her side of the table.
  - Elise's fingertips press the rim to push the plate.
  - Mom's hope breaks: brows, chin, a swallow, a tear.
- **25–32 s:**
  - The street has three lanes of walkers at three depths. They have a real walk cycle (planted feet, bending
    knees, arms swinging against the legs) and varied clothes (coats, dresses, jackets, hats, scarves, bags).
  - The bakery has a full interior: breads, baguettes, braids, croissants, a display case of cakes, tarts,
    cupcakes and macarons, a baker, lamps and a chalkboard.
  - Mirrored walkers pass in the glass, and a blurred passer-by wipes across the foreground.
- **33–39 s:**
  - The doctor writes, his pen lifts on the stop, and he looks up into her eyes.
  - At the lightbox he points, turns to her and opens his hand.
  - Mom squeezes Elise's hand, and Elise's fingers answer one by one.
- **40–46 s:** the captions moved off her face. The portrait grid is now a wall of six distinct memories: her 7th
  birthday with Mom, the swing, the piano, a graduation hug, the beach with friends, the puppy. She is erased from
  each in turn, while the rest of the memory stays and goes grey.
- **47–55 s:**
  - Recovery shows in her body: squint, breath and the first trace of a smile.
  - Mom stands beside her in the mirror with her face clear and a hand on Elise's shoulder.
  - The reflection's lag settles.
  - In the hug, the arm goes round Mom's side, the fingers close into the cardigan (the knit gathers), and both of
    them breathe out.
- **56–62.5 s:**
  - The heart beats under her palm.
  - The mirror touch is anatomically complete, and the reflection is perfectly in sync.
  - Her smile reaches her eyes.
  - The last 1.6 s is the opening shot again, so the film loops into frame 0.

**Captions.**
- Same text and style as V1.
- Moved where they would cover a hand or face:
  - "Something felt wrong.", "But recovery is possible.", "She began to believe she was alive." and "She was
    always alive." sit low (y 1700–1740).
  - "She felt like she no longer existed." sits low and now starts at 27.87 s, once her hand is on the bakery glass
    (it used to cover the hand as it rose).
  - "A rare neuropsychiatric condition." sits at the top (y 330), clear of her face in the shattered mirror and in
    the mirror corridor, and ends before the memory wall.
  - "Why eat if you're already dead?" sits at the top (y 330), above the plate and the pushing hand.
  - "But recovery is possible." and "She began to believe she was alive." end just before the next cut, so they
    don't cover the hand entering S29 or the hand rising to the mirror in S33.

## QC (the encoded file)

| Check | Result |
|---|---|
| Streams | H.264 1080×1920, 60/1, **3750 frames**, 62.500 s; AAC 48 kHz stereo; 60.7 MB |
| Loudness after AAC | **−13.7 LUFS**, peak **−1.1 dBFS** (same mix as V1; no gain change needed) |
| Black frames (≥ 0.1 s) | none |
| Loop | the last frame differs from frame 0 by 2.2/255 on average; neighbouring frames differ by about 1.2, so the loop reads as a cut of two frames, not a jump |
| Render scan | every 0.2 s of the page: no page errors, no render exceptions. One stretch warning: in the first 0.1 s of S33 the reflected arm reaches 1.15× its length, but all of it is below the mirror oval and clipped (checked in the frames) |
| Hands | `COTARD_SYNDROME_V2_hands_qc.jpg`: 8 frames from each of the 17 hand interactions; every frame reviewed at full size |

Fixed after the first full render, from that review:
- the S17 and S15 ghost passes showed the neck and back hair through her face (now one translucent layer);
- the doctor's neck showed between his collar and lapels;
- the hand roll in S06 and S21 collapsed to a sliver at its edge;
- Mom's nape ran over her cardigan in the hug;
- four captions covered a rising hand or a face (S16, S23/S24, S29, S33).

## Known weak spots

- The full soundtrack is "Dead Man's Swing", built from the approved Hook A. The 62.5 s track itself was never
  separately approved, and its limiter works 3.7 dB (the house target is 3 dB). It is locked and was not touched.
- The narration is a TTS voice (Kokoro bm_george).
- The doctor's hair still reads a little like a cap, and his shirt cuffs, seen end-on, read as flat discs.
- In the S28 mirror only one of Mom's hands shows: the other arm is behind Elise.
- In S33 the reflected forearm is mostly hidden behind her real arm. The reflection reads through the palm, which
  is offset and drawn as a palm.
- The shop-window reflections at the bakery are light silhouettes, so they read a little ghostly, also in S30's
  recovery beat.

## Files

`film.html` loads `src/`: `core.js`, `stage.js`, `beat_map.js`, `narration.js`, `cs_face.js` (face + hair rig, V2
channels), `cs_body.js` (busts, outfits, hands, arms on busts), `cs_rig.js` (arm IK, contact shadows, pen hand,
`csActor`), `cs_crowd.js` (walkers: wardrobe generator, walk cycle, lanes), `cs_fx.js`, `cs_sets.js`,
`cs_shots_a.js` (S01–S10), `cs_shots_b.js` (S11–S22), `cs_shots_c.js` (S23–S35 + captions), `cs_main.js`. Rendering
is deterministic (seeded RNGs, no `Math.random`, no wall clock). `lab/` holds the test pages (arms, walkers, faces).

## Rebuild

```
node tools/labnamed.js OUT film.html a=x@12.5     # stills
bash tools/render_segments.sh film.html 3750 /tmp/render 8
ffmpeg -f concat -safe 0 -i /tmp/render/list.txt -i assets/audio/FILM_MIX.wav -map 0:v -map 1:a -c:v libx264 \
  -preset slower -crf 19 -maxrate 10M -bufsize 20M -pix_fmt yuv420p -profile:v high -level 4.2 -r 60 \
  -c:a aac -b:a 320k -ar 48000 -movflags +faststart COTARD_SYNDROME_V2_1080P60.mp4
bash tools/qc.sh COTARD_SYNDROME_V2_1080P60.mp4
```
