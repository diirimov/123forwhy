# COVID-19 — The Year the World Stopped · film V3 (opening preview, 0–15.4 s)

Status: **V3 opening preview for approval** (2026-12-18). The user re-sent the full V1 review
(`../BRIEF_V2_REVIEW.md`, verbatim) after the V2 delivery, with no other comment. V3 is a further pass against that same
brief, aimed at the gaps V2 still had: the close hug, the café arms at the clink, and the cardigan shoulders. The full
60 s film still waits for approval of the opening, as the review asked.

V3 is a copy of `../film_v2/` with the changes below. V1 (`../film/`, `../COVID19_OPENING_PREVIEW_15S_1080P60.mp4`) and
V2 (`../film_v2/`, `../COVID19_V2_OPENING_PREVIEW_15S_1080P60.mp4`) are untouched. The music, narration, SFX,
captions, colour, streets, match cut, virus and title sequence are the approved ones. The audio track is
byte-for-byte the V1/V2 preview mix, because the shot timing did not change.

## Deliverables

| File | What |
|---|---|
| `../COVID19_V3_OPENING_PREVIEW_15S_1080P60.mp4` | the V3 opening (924 frames, 15.4 s): picture, narration, captions, SFX, locked music |
| `../comparison_v3/NN_<name>.jpg` | 15 full-resolution before/after pairs, V1 (the reviewed version) beside V3 at the same film time |
| `../comparison_v3/v2_to_v3/NN_<name>.jpg` | the shots V3 changed, V2 beside V3: the clink, the hug close-up (×3), the mother |
| `tools/before_after.py` | builds the pairs from lossless stills (labels from `BA_LEFT` / `BA_RIGHT`) |

## What changed from V2

**The close hug (S08b, 9.09–10.91 s), rebuilt.** In V2, Maya stood upright and her bare forearm lay across the top
of Lily's head like a flat slab. Now:
- **Maya bends toward Lily.** Her torso leans and her head tilts down to her. She pivots at the hips, so her hips
  stay planted (`e.lean` in `cv2BodyFrame`, `cvLeanX` in `src/cv_shots_v2.js`). As she looks up at the TV, she
  straightens.
- **The arm.** It runs straight down from her shoulder to Lily's crown, foreshortened as it reaches forward. The
  sleeve ends in a knit rib cuff just above Lily's hair. Her hand comes out of the cuff and drapes over the crown,
  with the fingers following the curve of Lily's head down into her hair. No forearm lies on the child's head.
- **The arrival.** The hand rises behind Lily's head with the fingers gently curved, never a raised flat hand. The
  fingertips come up over her hair, and the hand turns over onto it. The arm straightens as it rises, so the
  elbow never folds into a knot.
- **The hand is in front of the hair only where it lies on her head.** It is drawn twice: behind Lily with the arm,
  then again clipped to the outline of her head. So the wrist and cuff stay outside her hair, and the fingers lie
  over it.
- **Where the wrist bends hard.** The hand's own wrist stub is cut away behind the wrist (`cvHugWristCut`) and the
  cuff closes over the join, so no pale lump sticks out of the cuff.
- **The shoulder cap.** It is no longer repainted over the wrist when the hand passes the shoulder.
- **Kept from V2:** the two strokes on the half notes, the hair moving under the fingertips, Lily nestling into
  each stroke, the TV wake-up, and Maya's hand staying on Lily's head as both look up.

**The hug in the wide shot (S08a).** After she looks down at Lily, Maya bends a little toward her, pivoting at the
hips, so the cut into the close-up matches.

**Café at the clink (S07).** The cup arms are raised across the body. Before, they were shaded by the light's side
only, so the top edge went dark and the forearm read as a sash or a V-fold. Now (`o.topLit`) they are lit on the
upper edge and shaded underneath, and they cast a stronger soft shadow onto the torso (`o.shadowK`). Each forearm
now reads as an arm in front of the body.

**Shoulders (all V2 garments).** The cloth repainted over each arm's root used to end in a hard clip edge along the
armhole, which read as a cape or yoke on Maya's cardigan. That edge is now feathered through a blurred mask, so the
knit runs from the body into the sleeve. The seam line is fainter.

## QC

QC_TABLE

## Known weak spots (honest list)

WEAK_SPOTS

## Rebuild

```bash
cd episodes/covid19_2020/film_v3
bash tools/render_segments.sh covid.html 924 /tmp/render 8
# audio: the V1 preview mix (the first 15.4 s of film/FILM_MIX.wav with a 0.35 s fade; see ../film/README.md)
ffmpeg -f concat -safe 0 -i /tmp/render/list.txt -i /tmp/PREVIEW15_MIX.wav -map 0:v -map 1:a -c:v libx264 -preset slower \
  -crf 19 -maxrate 10M -bufsize 20M -pix_fmt yuv420p -profile:v high -level 4.2 -r 60 -c:a aac -b:a 320k -ar 48000 \
  -movflags +faststart ../COVID19_V3_OPENING_PREVIEW_15S_1080P60.mp4
bash tools/qc.sh ../COVID19_V3_OPENING_PREVIEW_15S_1080P60.mp4
# before/after pairs (stills with captions, same times in each version)
T="0.55 2.85 7.05 7.45 7.95 8.55 8.95 9.35 9.55 10.25 11.30 12.95 13.30 13.50 13.85"
(cd ../film && node tools/stills.js covid.html /tmp/v1 $T); (cd ../film_v2 && node tools/stills.js covid.html /tmp/v2 $T)
node tools/stills.js covid.html /tmp/v3 $T
python3 tools/before_after.py /tmp/v1 /tmp/v3 ../comparison_v3
BA_LEFT=V2 python3 tools/before_after.py /tmp/v2 /tmp/v3 ../comparison_v3/v2_to_v3 cafe_b,mother,hug_b,hug_c,hug_d
```
