# THE TEN PLAGUES OF EGYPT · V4 quality test (major visual overhaul)

**Status: awaiting approval.** Per the brief, the full film is *not* rebuilt until this test is approved.
V1 (`film/`), V2 (`film_v2/`) and V3 (`film_v3/`, the rejected full film) are untouched.

## Deliverable

`THE_TEN_PLAGUES_OF_EGYPT_V2_QUALITY_TEST_1080P60.mp4`

Verified on the encoded file (ffprobe, ebur128, blackdetect):

| | |
|---|---|
| Video | H.264 High, yuv420p, **1080×1920**, `r_frame_rate = avg_frame_rate = 60/1` (native 60 fps CFR), **940 frames**, 15.667 s, 9.95 Mb/s |
| Audio | AAC LC 320 kb/s, 48 kHz stereo, 15.666 s |
| Loudness after AAC | **−12.9 LUFS** integrated, LRA 0.4 LU, true peak **−1.1 dBFS** |
| Black frames | none ≥ 0.1 s; only the last 2 frames (15.617–15.650 s) are black, inside the intended fade-out |
| Size | 19.5 MB (19 490 835 bytes) |

Review sheets (from the **encoded** MP4): `review/quality_test_contact_sheet.jpg` (12 frames) and
`review/benchmark_comparison.jpg` (6 frames each of Kuru V2, Tetanus V4, Black Death V3, the rejected Egypt V3 and
this test).

Audio: a contiguous excerpt of the **locked** `music/EGYPT_A_PHARAOHS_CURSE.wav` (sha256 `76b987c3…a48d`), master
39.403 → 55.070 s (sample 1 891 344, 752 000 samples = exactly 940 frames). Only a 20 ms fade-in (against a click
at the cut) and a 0.6 s fade-out that matches the picture's fade; every sample between the fades is identical to the
master (`QUALITY_TEST_MIX.wav`, verified). No narration, no SFX, nothing re-timed.

## The four test scenes (montage time = master time − 39.403)

| montage s | music | picture |
|---|---|---|
| 0.000 | first kick of the build | **FROGS**, a painted house interior. A big frog lands in front of the lens; frogs are already pouring through the sunlit doorway and keep coming in waves across the floor; Hemet recoils by her bed (plaque PLAGUE II · FROGS) |
| 0.898 | darbuka roll | a second wave floods in through the door; Hemet turns to it; the hero frog blinks |
| 1.794 | bar | cut closer: frogs on the bed, in the kneading trough and on the jar stand, each breathing |
| 2.242 | clap | one frog leaps onto the bed beside her |
| 2.725–3.575 | glissando | a third wave floods the floor from the left; she turns her face away (3.137) |
| 3.585 | **drop (boom)** | **LIVESTOCK**, a farmstead under a hazy sickly sun. Nakht's red-and-white ox buckles: knees to the ground with dust; the hind end sinks on the next kick; big dust on 4.481. Sick cattle lying, sheep huddled, goats, vultures (PLAGUE V) |
| 4.03 / 4.48 | clap / kick | Nakht's staff falls; he drops to his knees and reaches for the ox's neck |
| 5.376 | bar | close: Nakht kneels and cradles the ox's head, weeping; his daughter Tiy clings to their goat in the doorway |
| 6.70–6.78 | clap | the ox's eye closes; Nakht bows his forehead to it |
| 7.167 | **second boom** | **HAIL AND FIRE**, the town at night: lightning splits the sky behind the pylon and lights the whole town; hail hammers roofs, jars and the barley; fire runs along the ground through the field (Exodus 9:24); Ipy, Nebet and Baki run home under his cloak (PLAGUE VII) |
| 7.615 / 8.063 / 8.287 / 8.510 | clap / doum / tabl / clap | a rooftop jar shatters / a palm frond tears off, far lightning / a stone bursts on the path / the striped awning rips away |
| 8.958 | bar | medium: the family reaches its doorway, Ipy holds the cloak over his wife and son |
| 9.406 / 9.854 / 10.302 | clap / lightning / clap | a jar on the step shatters / lightning lights their faces, Ipy looks up / they draw back |
| 10.749 | final progression | **THE FIRSTBORN**, a royal bedchamber at night (starry ceiling, winged sun, cartouches, papyrus columns, painted pool floor). The prince lies as if asleep under linen; Pharaoh kneels behind the bed holding his son's hand; the queen kneels at the head, a hand pressed over her mouth, the other by his head; a maid and an old servant kneel in the doorway; the crook and flail lie dropped on the floor (PLAGUE X) |
| 11.197 / 11.645 / 12.093 | clap / doum / clap | Pharaoh's shoulders heave / the queen sways / the lamp by the door goes out, its smoke rises |
| 12.540 | bar | close on the three faces: Pharaoh weeping |
| 12.988 / 13.436 / 13.884 | beats | his eyes close / two sobs |
| 14.05 | held breath | his head lifts in a silent cry |
| 14.331 | **last boom** | the lamp gutters and he collapses, his head coming down on his folded arms beside his son's face |
| 14.779 → 15.667 | | one last shudder, stillness, fade to black |

Captions (Inter 800, safe zone): "Then frogs covered the land." · "Then the livestock fell sick." · "Hail and fire fell
from the sky." · "Every house in Egypt mourned." Plaque system and title design unchanged from V3.

## What changed from V3, and why V3 looked cheap

Measured side by side with Kuru V2, Tetanus V4 and Black Death V3 (`review/benchmark_comparison.jpg`), V3's problems were
structural, not cosmetic: flat-filled bodies built from separate parts (visible seams, cylinder torsos, stiff joints),
animals drawn as outlines with flat fills, sets built from repeated rectangles, and light that did not touch the
characters. V4 replaces the drawing layer underneath every scene:

- **Painted materials (`src/eg4_paint.js`, P4).** Every body part, animal, garment and prop is painted as one material
  with form light along the key direction, a soft core shadow, edge occlusion, a lit-edge highlight, rim light from the
  back light, bounce, texture (skin, linen, plaster, wood, hide, wool) and a soft ink contour. Parts that fade into
  each other (an arm into a shoulder) have no seam.
- **Single-skin people (`src/eg4_human.js`, HU).** Torso, arms, hands and legs are one skin with anatomy painted in
  (clavicles, pectoral line, sternum, deltoid, knee), limbs that lie over the body get their own form and cast
  shadow, linen garments with pleats and folds, kneeling and collapsing poses, the Tetanus face system for every
  face. New cast in `src/eg4_cast.js` (Hemet, Nakht, Tiy, Ipy, Nebet, Baki, the queen Takhat, the prince, a maid, a
  servant; Pharaoh keeps his approved identity).
- **Painted animals (`src/eg4_beasts.js`).** Ox, sheep and goats with real skeletal landmarks (scapula, hooks and
  pins, hock, fetlock), coat patterns, sickness (lean ribs, drooping lids, head low), lying and collapsing poses;
  nothing graphic.
- **Frogs (`src/eg4_frogs.js`).** Five painted frog variants with side and front views, hop arcs with take-off and
  landing squash, breathing throats and blinks; several hundred per shot, each on its own hop path.
- **Storm (`src/eg4_storm.js`).** A cloud deck lit from inside, branching bolts that light buildings and characters in
  their own colour, hailstones with bounce and shatter, ground fire with smoke.
- **Places (`src/eg4_world.js` and the scene files).** A painted house (lotus frieze, painted panel, oven, jars, bed,
  kneading trough), a farmstead and village, a storm-lit town and barley field, a royal bedchamber.

Engine change in this pass: blurred details (anatomy lines, limb shading, fur and muscle strokes, sheet folds) used a
canvas `filter` per stroke, which Chromium applies to a layer the size of the whole material: up to 37 s per frame.
`P4.soft()` now draws such details unblurred into a temp the size of their bounds and blurs once; pooled scratch
canvases are keyed by size. Frames are 3–4× faster with no visible change (max pixel difference 17/255 where
overlapping strokes now blur together).

## Honest gaps (what the test does not settle)

- I cannot watch the motion or hear the mix; the review was done frame by frame on stills and contact sheets.
- Faces are the strongest part; hands at small sizes and the cloak in the hail doorway shot are simpler than Kuru V2's
  hero shots.
- On the comparison sheet, Kuru V2 and Tetanus V4 win on face detail because their faces fill the frame (skin
  texture, wrinkles, tears at large scale); this test stages more full-figure scenes, so faces are smaller. The full
  film would add frame-filling face close-ups at the emotional peaks. Black Death V3 is darker and moodier; the frogs
  and livestock here are deliberately daylit, and the hail and firstborn scenes carry the night palette.
- Frogs are numerous and individually animated, but at a distance they share five designs.
- Gnats, flies, boils, locusts, darkness, blood and the Exodus are not in this test; they will be rebuilt with the same
  modules once the direction is approved.

## Rebuild

```bash
cd episodes/ten_plagues_egypt/film_v4
bash tools/render_segments.sh quality_test.html 940 /tmp/render_qt 16
ffmpeg -f concat -safe 0 -i /tmp/render_qt/list.txt -i QUALITY_TEST_MIX.wav -map 0:v -map 1:a \
  -c:v libx264 -preset slower -crf 19 -maxrate 10M -bufsize 20M -pix_fmt yuv420p -profile:v high -level 4.2 -r 60 \
  -c:a aac -b:a 320k -ar 48000 -movflags +faststart THE_TEN_PLAGUES_OF_EGYPT_V2_QUALITY_TEST_1080P60.mp4
bash tools/qc.sh THE_TEN_PLAGUES_OF_EGYPT_V2_QUALITY_TEST_1080P60.mp4
```
Stills: `node tools/contact.js quality_test.html OUTDIR 0.5 4.3 8.2 13.2 …`
