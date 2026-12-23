# THE JUMPING FRENCHMEN OF MAINE · the full film, V2 (polish pass)

`JUMPING_FRENCHMEN_FULL_V2_1080P60.mp4` in the episode folder: 60.000 s, 1080 x 1920, 60 fps. Built from the approved V1 (`film_full/`, unchanged); the brief is `BRIEF_FULL_V2.md`.

## Locked, and left alone
Music and arrangement, every command, every laugh, the narrator, the opening hook and its timing, all cuts, the order of the story, the knife's path, impact and framing.

## What changed
| Time | Change | File |
|---|---|---|
| all | faces flatter: one skin tone, drawn light and shadow shapes, hatched blush, no soft balls on nose and cheeks; bald heads without a highlight; each eye, eyebrow, cheek and mouth corner on its own; a thumb folded under a fist no longer shows as a knob at the wrist | `gz_face.js`, `jf_head.js`, `gs_hand3.js`, `jf_body.js` |
| 15.0-19.4 | no second introduction. We look over the shoulders of two men who choose a third, seen alone between them: an elbow in the ribs, a finger, and one of them sets off on the balls of his feet. The caption now says IN THE LOGGING CAMPS, EVERYONE KNEW / WHO WOULD JUMP. With WHO WOULD JUMP a tool falls: the horse starts and forgets it, the old man leaves the ground and loses his kettle | `jf_s5.js`, `jf_caps.js` |
| 19.4-28.2 | a real grip on the file, two fingers on its tip; fingers let go one after another. His own speech (22.98-23.55): he looks at the other man, small round lips, half a smile. The word that is not his: jaw thrown open and to one side, eyes on his own mouth, cords in the neck, mouth slammed shut. The second time he holds his throat with one hand and one corner of the mouth gives way first. After each: shame, eyes that go round the others. He feels for the file, starts back, and picks it up | `jf_s6.js` |
| 28.2-33.5 | the laughing men are driven by the loudness of the approved laughter itself (`LAF` in `jf_laugh.js`): jaw, cheeks, shoulders, belly, each with its own delay, own side, own blinks and glances; weight goes from leg to leg. The old man is worn out before the game ends | `jf_laugh.js`, `jf_s7.js` |
| 33.5-40.1 | only fingers, breath and weight | `jf_s8.js` |
| 46.3-52.1 | muscles get shorter and thicker and draw their tendons out; lids that close with folds; the shoulder rises further, the head draws in; each finger on its own clock. Then the start is shown once more, slowly: the man at rest stays as a broken line, arrows show the way, and the doctor's notes say what happens (the lids shut, the neck draws in, the shoulders rise, the elbows close, the fingers let go). The file he was holding falls | `jf_s10.js` |
| 52.1-59.5 | breath that is caught, held and comes back in steps; a tremor of its own in each finger; small movements of the eyes; a twitch in one lid; the camera goes with his head; the stump is under him in the close picture of the hands | `jf_s11.js` |
| 59.5-60.0 | the loop, see below | `jf_s11.js` `sJoin`, `jf_s1.js` |

## The loop
JUMP! falls at 59.559 and the axe comes down with it. While it falls, the evening turns into the morning on which the film begins; camera, body, face, axe, wood and light travel to the opening's own values. From 59.945 the picture is the opening scene itself, drawn at -0.055 s and on to zero, so the step from the last frame to the first is one more ordinary frame of the same blow.

## Sound
0.00-14.80 s equal to the approved mix, sample by sample. After that the mix differs from V1 only where a new picture has a new effect: steps in snow, an elbow, a kettle, a fingertip on the file, the file out of the drawn hand; the last axe swing 0.04 s earlier. List: `sfx/SFX_EVENTS_FULL.md`.

## Tools
`tools/film_mix_full.py`, `tools/render_segments.sh film.html 3600 OUT 60`, `tools/finish_full.sh OUT`, `tools/checks.js`. `lab/faces2.html`: the faces side by side.

## Checks on the delivered file
ffprobe: H.264 High, 1080 x 1920, 60/1 fps (average 60/1), 3600 frames counted, 60.000 s, 12.2 Mbit/s, BT.709, AAC 48 kHz stereo. Every frame was drawn once at full size; no two neighbouring frames are alike, no single-frame faults, same cuts as V1. Picture 39.4-42.8 dB PSNR against the masters in nine different seconds.

Loop, measured on the finished file joined three times (10800 frames): the change between the last frame and the first is 5.9 on a scale where ordinary frames around it change by 3.3 to 7.3. In V1 the same step was 57.7 (measured on the masters, where V2 has 6.6). `qc/loop_join.jpg` shows the nine frames before and after it. The sound has no click at the join; the last 18 ms are nearly silent before the blow. The blow is seen at 59.945 and heard at 0.000, because the approved sound of the opening was not moved.

Sound: -13.2 LUFS, peak -1.3 dBFS, no offset against the mix; 0-14.80 s equal to the approved mix before encoding. `tools/checks.js`: claps, hat, cup and pails on their sounds.

`qc/v1_vs_v2.jpg`, `qc/contact_sheet.jpg`. Not verified by me: how it feels at full speed with sound; I look at frames and measure.
