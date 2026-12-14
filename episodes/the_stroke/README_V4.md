# The Stroke — V4 (hand fix)

V4 is V3 with one change, made after the user's review of 0 s. The user said the hand on his mug was too big and
"looks like a foot" (in Russian: «уменьши руку она выглядит как нога и в следующих кадрах исправь»). The music, the
mix, the captions and every other shot are identical to V3. V3 (`film_v3/`, `THE_STROKE_V3_1080P60.mp4`) is
untouched; V4 lives in `film_v4/` and renders `THE_STROKE_V4_1080P60.mp4`.

## The fix (`film_v4/src/st3_hands.js`, `st3HandleGrip` / `st3HandleWrist`)
- The whole hand gripping the handle is scaled to 0.8 about the handle's centre (the `hk` option). The fingers still
  hook through the handle.
- The back of the hand is a compact rounded shape. The heel-like corner that made it read as a foot is gone.
- The wrist is narrower (radius 24/20 instead of 30/26) and leaves the hand up and outward toward the forearm, not
  downward.
- The hand is rotated less (0.25 instead of 0.55 rad), so the knuckles stand upright on the handle.

## Shots that use this hand
| Shot | Time (s) |
|---|---|
| S01 breakfast | 0–0.47 |
| F3 ECU, the fingers close round the handle | 48.75–49.69 |
| F4 the lift | 49.69–51.09 |
| the dissolve back to frame 0 | 63.3–63.75 |

## Render
- Segments 0, 6 and 7 were re-rendered from `film_v4`. The other segments are V3's, which are frame-identical
  because their shots did not change.
- The audio is `film_v3/FILM_MIX.wav`, unchanged.

## QC
- 1080×1920, 60/1 CFR, 3825 frames, 63.75 s, 67.2 MB.
- Loudness after AAC: −14.0 LUFS, peak −1.4 dBFS.
- blackdetect: the only black is the intentional 0.12 s at 11.2 s (the dive through the pupil, as in V3).
- Frames 0.1, 49.4, 50.9 and 63.7 s of the encoded file show the new hand.
