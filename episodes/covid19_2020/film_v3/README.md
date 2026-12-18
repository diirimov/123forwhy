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

Measured on the encoded `COVID19_V3_OPENING_PREVIEW_15S_1080P60.mp4` (ffprobe, `tools/qc.sh`, ebur128):

| Check | Result |
|---|---|
| Video | H.264 High (level 4.2), yuv420p, progressive, **1080×1920**, `r_frame_rate` **60/1** (native 60 fps CFR), **924 frames** (decoded and counted), 15.400 s |
| Audio | AAC LC 320k, **48 kHz** stereo (the V1/V2 preview mix, unchanged) |
| Loudness after AAC | −14.5 LUFS integrated, peak −3.1 dBFS |
| Black frames (≥ 0.1 s) | none |
| Size | 19.9 MB |
| Stale-segment check | contact sheet of the encoded file matches the stills; encoded frames vs lossless renders at 0.55 / 7.45 / 9.35 / 10.25 / 13.30 s: PSNR 36.2–38.5 dB |
| Regressions | pixel comparison of lossless stills against V2: S01 (0.55 s), S04 (2.85 s) and S13 (13.30, 13.50 s) are identical. S09, S12 and S14 differ in at most 14 pixels (the feathered armhole seam). S08a before the hug (7.95, 8.55 s) differs only across the shoulders (the seam) |

## Known weak spots (honest list)

- **Café at the clink:** the arms now read as arms in front of the bodies (top-lit, with a cast shadow), but they
  are still raised across the body, as in V2. Restaging the toast with the arms nearer each other was not tried.
- **Maya's arm in the close-up** is foreshortened (it reaches forward to Lily), so the sleeve from her shoulder to
  the cuff is short on screen.
- **The hand's arrival (9.12–9.22 s, about 6 frames):** the hand rises behind Lily's head and turns over onto it.
  In single frames of that turn it hangs in the air above her hair; at speed it is one quick motion.
- **Shoulders:** with the seam feathered, the change of rib direction between body and sleeve is soft, but still
  visible on the cardigan.
- **Unchanged from V2:** in the S08a wide shot, Maya's pan arm is a long sleeve that changes shape little, and the
  pan hand is a closed fist.
- **What I checked, and what I can't:** every changed shot frame by frame as lossless stills (the hug at 0.03–0.05 s
  steps through the arrival), and the encoded file as a contact sheet and against the stills. I cannot watch the motion
  in real time or hear the audio.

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
