# COVID-19 — The Year the World Stopped · film V2 (opening preview, 0–15.4 s)

Status: **V2 opening preview for approval** (2026-12-18). It answers the user's review of V1 (`../BRIEF_V2_REVIEW.md`,
verbatim). The full 60 s film waits for approval of this preview, as the review asked.

V2 is a copy of `../film/` with new character code added. V1 (`../film/`, `../COVID19_OPENING_PREVIEW_15S_1080P60.mp4`)
is untouched. The music, narration, SFX, captions, colour, streets, match cut, virus and title sequence are the
approved V1 ones. The audio track is byte-for-byte the V1 preview's mix, because the shot timing did not change.

## Deliverables

| File | What |
|---|---|
| `../COVID19_V2_OPENING_PREVIEW_15S_1080P60.mp4` | the V2 opening (924 frames, 15.4 s): picture, narration, captions, SFX, locked music |
| `../comparison_v2/NN_<name>.jpg` | 14 full-resolution before/after pairs (V1 frame at 1080×1920 beside the V2 frame at the same film time): opening close-up, ambulance, café ×2, mother, daughter, hug ×3, news, supermarket, mask ×2, airport |
| `tools/before_after.py` | builds those pairs from lossless stills of both versions |

## What changed, by review item

**General construction (every character):**
- **Faces:** `src/cv_face2.js` replaces the V1 face for the V2 cast. It has a softer jaw, a lit cheek plane, a shaped
  nose without nostril holes, lips with a lit lower lip, and eyes with a lid crease, lashes and two catchlights.
  Children get their own proportions: a larger cranium, eyes set lower, a short chin, round cheeks, a button nose and
  a small mouth.
- **Torsos:** `src/cv_torso2.js` builds each torso from a turning cross-section. The cloth is painted once per
  figure, with contour shoulders, so there are no joint discs. Each garment has its own drawing: cardigan, pyjama top,
  blazer with shirt, hoodie with hood, tee.
- **Arms and hands:** `src/cv_body2.js` builds each arm as one tapered shape from shoulder to wrist. It has deltoid,
  elbow and forearm width profiles, sleeve ease, elbow folds, cuffs and a rim light. Where a hard bend folds the
  forearm over the upper arm, the forearm keeps its own edge and casts a soft shadow. Hands (`cvHand2`) are 3D:
  palm, knuckles, and three-segment fingers with nails and a thumb, in poses such as relaxed, open, stroke, drape,
  cup, hold, clasp, pinch and fist. They are sized against the head, not the arm.
- **Full figures:** `src/cv_fig2.js` adds a V2 full figure: hips, trousers, knees and shoes on planted feet.

**1. Opening, 0–4 s:**
- **S01:** frightened, wide eyes. The ambulance light bar is reflected in the eyes. The mask loops sit round drawn
  ears.
- **S04:** a new ambulance (`src/cv_amb2.js`): a box body in perspective with shaded panels, a cab with windows and
  occupants, headlights, a grille, a light bar, mirrors, and wheels with tyres and hubs. It has a wet-road reflection
  and swerves with body roll.
- **Unchanged:** the crowd-to-empty transition, the virus and title, the narration and the soundtrack.

**2. Café, 6.8–7.7 s:**
- New faces and V2 bodies for both friends.
- Large hands wrap each cup, and the forearms are full sleeves.
- She lifts first; he follows a beat later. They glance at each other, then at the cups, then back.
- The cups meet on the kick and knock back. She laughs with her shoulders bouncing; he nods and grins. Their timing
  is offset: nothing moves in unison.

**3. Mother and daughter:**
- **Maya:** a softer jaw, warmer eyes and a natural nose and lips. She has no shoulder discs. Her cardigan hangs open
  over a scoop-neck tee with ribbed plackets, and her hair moves.
- **Lily:** rebuilt as an 8-year-old: big eyes, round cheeks, freckles, small shoulders and a short neck. She keeps
  her purple star-and-moon pyjamas and bunches, and the bunches swing as she runs.
- **The bunny:** held in Lily's arm, with her fingers round it.

**4. The hug:**
- Lily runs in on the beat and wraps an arm round Maya's waist, with her hand on Maya's far side.
- Maya startles, looks down, and her face opens into a smile. Her free hand leaves her side.
- **Close shot:** Maya's hand comes over and settles on Lily's hair, then strokes it twice on the half notes. The
  fingers are relaxed and the wrist moves; the hair and bunches shift under each stroke. Lily has her eyes closed,
  leans in and nestles into each stroke.
- On the stop, the TV light comes on. Lily lifts her head, and Maya looks up; her hand stays on Lily's head.

**5. Montage:**
- **News (S09):** the presenter has a neck, shoulders, a blazer, a desk with a laptop and papers, a studio
  map wall, a LIVE bug and a ticker.
- **Supermarket (S12):** a real aisle in perspective. It has signs (TOILET ROLL, PASTA & RICE, TINNED FOOD, AISLE 7,
  LIMIT 2 PER CUSTOMER), 12-roll packs, penne, rice, flour and tins, price tags and OUT OF STOCK strips, plus chillers
  and 2 m floor decals. A V2 shopper's hand is on the last bag.
- **Mask on (S13):** each hand pinches its elastic loop between thumb and finger, and the loops stretch taut to the
  fingers. She lifts them, hooks them over her ears and lets go, then blinks.
- **Airport (S14):** a V2 traveller in a natural three-quarter stance, holding a hard-shell case by its handle. His
  head turns and his brows knit as the rows flip to CANCELLED.

## Rendering

The V2 cast is opted in per character with `P.v2`. `cvReshot(a, b, fn)` in `src/cv_shots_v2.js` and
`src/cv_mont2.js` replaces a V1 shot that starts at `a` (same boundaries, so the edit and the sync are unchanged).
`covid.html` loads the V2 modules after the V1 ones.

## QC

Measured on the encoded `COVID19_V2_OPENING_PREVIEW_15S_1080P60.mp4` (ffprobe, `tools/qc.sh`, ebur128):

| Check | Result |
|---|---|
| Video | H.264 High (level 4.2), yuv420p, progressive, **1080×1920**, `r_frame_rate` **60/1** (native 60 fps CFR), **924 frames** (decoded and counted), 15.400 s |
| Audio | AAC LC 320k, **48 kHz** stereo (the V1 preview mix, unchanged) |
| Loudness after AAC | −14.5 LUFS integrated, peak −3.1 dBFS, LRA 1.9 LU |
| Black frames (≥ 0.1 s) | none |
| Size | 20.0 MB |
| Stale-segment check | contact sheet of the encoded file matches the stills; encoded frames vs lossless renders at 0.55 / 7.05 / 9.55 / 13.30 s: PSNR 36–38 dB |

## Known weak spots (honest list)

- **Café at the clink:** his raised forearm is a broad, dark blazer sleeve across his chest and reads a little
  flat. Her cup arm crosses her body in a wide V.
- **Maya's cardigan:** where the sleeves meet the shoulders, the change of rib direction still shows. The seam is
  soft now, but it reads a little like a yoke.
- **S08a wide shot:** Maya's pan arm is a long sleeve with little shape change. The pan hand is a closed fist on the
  handle.
- **What I checked, and what I can't:** I checked every shot as lossless stills and contact sheets, and the encoded
  file as a contact sheet. I cannot watch the motion in real time or hear the audio. The timing was checked against
  the beat map.

## Rebuild

```bash
cd episodes/covid19_2020/film_v2
bash tools/render_segments.sh covid.html 924 /tmp/render 8
# audio: the V1 preview mix (the first 15.4 s of film/FILM_MIX.wav with a 0.35 s fade; see ../film/README.md)
ffmpeg -f concat -safe 0 -i /tmp/render/list.txt -i /tmp/PREVIEW15_MIX.wav -map 0:v -map 1:a -c:v libx264 -preset slower \
  -crf 19 -maxrate 10M -bufsize 20M -pix_fmt yuv420p -profile:v high -level 4.2 -r 60 -c:a aac -b:a 320k -ar 48000 \
  -movflags +faststart ../COVID19_V2_OPENING_PREVIEW_15S_1080P60.mp4
bash tools/qc.sh ../COVID19_V2_OPENING_PREVIEW_15S_1080P60.mp4
# before/after pairs (V1 stills from ../film, V2 stills from here, same times)
(cd ../film && node tools/stills.js covid.html /tmp/v1 0.55 2.85 7.05 7.45 7.95 8.55 8.95 9.55 10.25 11.30 12.95 13.30 13.50 13.85)
node tools/stills.js covid.html /tmp/v2 0.55 2.85 7.05 7.45 7.95 8.55 8.95 9.55 10.25 11.30 12.95 13.30 13.50 13.85
python3 tools/before_after.py /tmp/v1 /tmp/v2 ../comparison_v2
```
