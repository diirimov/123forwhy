# WHAT ADHD FEELS LIKE — complete film (62 s)

`ADHD_FINAL_1080P60.mp4` — 1080x1920, 60 fps CFR, 3720 frames, H.264 High yuv420p, AAC 320 kb/s 48 kHz.
Built on the approved V2 opening (`../film_v2/`, untouched). Soundtrack: `../music/full/ADHD_BEAUTIFUL_CHAOS_FINAL.wav`,
locked; the mix (`assets/ADHD_FINAL_MIX_62S.wav`, made by `tools/mix_full.py`) is the soundtrack with the approved
narration over the first 3 s only and one overall gain trim. No other speech.

## Shots and what they are locked to

| Time (s) | Section | Picture | Music events used |
|---|---|---|---|
| 0–3.97 | Hook | Close-up, eight thoughts are born round his head (V2, now with deeper, independent drift) | pluck X notes, bell cascade |
| 3.97–8.82 | Bathroom | Brushing (wrist now rocks the brush, forearm follows late), phone, reaction | kick grid, phone |
| 8.82–12.0 | Desk | Over-the-shoulder, reverse close-up, toothbrush gag (arm and sleeve now attached) | pluck X |
| 12.0–15.0 | Eye → mind | Approved eye transition; the first reach now aims at the homework world, back of the hand | whistle enters 14.12 |
| 15.0–22.06 | Inside his mind | Reaches for the notebook, a rocket steals his eyes (16.32); tasks island (whistle), voices (pluck), ring fly-through (17.65), discoveries (chip), city canyon (bass), polaroid tunnel (bell cascade 20.29), dive into the miniature chalkboard | one instrument per world |
| 22.06–31.32 | Classroom | Match cut on the chalkboard, pull-back; Theo tries; clock, pen, leg, bird, notebook doodle | clock ticks, pen clicks, drips, keyboard burst, kicks |
| 31.32–41.03 | Losing time | 5:00 PM; video card on the ding (33.09); hyperfocus on THE TUNE (35.29): the room becomes the solar system; time-lapse; 11:47 PM | phone ding, pluck X, clock |
| 41.03–47.21 | Climax | Door, mother, the desk through her eyes, “Why didn’t you even try?”, his head drops, the tear holds | WARM half-tempo from 42.35 |
| 47.21–49.41 | In his mind | He clutches the homework while every world pulls a thread | whistle notes |
| 49.41–54.27 | Understanding | The tear falls, she softens, hand on his shoulder (51.18), one question at a time, the tick | TOGETHER, bell cascade 53.82 |
| 54.27–56.47 | In his mind | The same worlds on tidy orbits; question 1 ticked | each world on its own voice |
| 56.47–62.0 | Ending | Opening composition; the thoughts keep their places, then tuck away on the bell tag (60.0); last frame = first frame | bell tag, final hit |

Captions (Inter 800, white, one highlighted word, never over a face or hand): see `csCaptions()` in `src/ad_shot_hook.js`.

## Changes asked for with the V2 approval

- Eye alignment: irises stay round and parallel on a turned head, with slight convergence (`src/cs_face.js`).
- Hands: every finger is one organic silhouette with soft knuckles instead of stacked capsules (`src/ad_hand.js`,
  `adFinger`); phone hands rebuilt on it; pencil grips are tripod grips; the desk toothbrush hand has its arm.
- Toothbrush: the handle rocks about the mouth from the wrist, forearm and elbow lag, little fingers lift.
- Raised hand in the mind: an aimed reach from the shoulder with fixed arm lengths, twice (13.6 and 15.1).
- Thoughts: per-thought paths, tempi and depth breathing; near ones scale up and defocus.

## How it was made and checked

- Five section files (`src/ad_s2_mind.js … ad_s6_end.js`) on the V2 stack; sections were built in parallel by
  separate agents and reviewed by an independent QC agent on the full render (frame sheets at 4 fps over the whole
  film, 7.5–30 fps on every cut and hand/face action). Its blockers (detached toothbrush hand, wrong hand in the pen
  close-up, loop pop) and most should-fix items were fixed and the film re-rendered.
- Render: `bash tools/render_segments.sh film.html 3720 OUT 31`, then the ffmpeg line in that script with the mix.
- Deterministic: every frame is a pure function of time.

## Honest limits

- Reviewed on frame sheets and dense strips, not by watching at speed; audio sync is by event timestamps from the
  soundtrack's sync file, not by ear.
- The rig is bust-based: the mother's sit-down is a descent in frame, and her arm round his shoulder is foreshortened.
- Theo's head turns are kept within ±0.2 rad because the hair shows a bare temple beyond that.
- The opening keeps its approved V2 look (title fading over the bathroom cut, day desk → night reverse angle).
- Some inserts are short (the video card at 33.1 is 0.44 s); small handwriting is not readable at phone size.
