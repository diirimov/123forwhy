# LEPROSY FULL V2: check of the delivered file

`LEPROSY_FULL_V2_1080P60.mp4`, 2026-12-25. V1 is the approved film on `claude/great-ptolemy-o5p0hu`.

## The file (ffprobe and full decode)
- 1080x1920, 60/1 frames per second, 3600 frames, every frame drawn on its own (no doubled or interpolated frames), 60.000 s; no uneven time step
- H.264 High, AAC 320k stereo 48 kHz; -11.8 LUFS, peak -1.7 dBFS; the whole file decodes without an error
- The song is the approved WAV at one fixed gain (largest deviation 3.8e-06); the opening line and its duck are unchanged

## Motion (tools/qc_v2.py on every frame)
- One-frame pops: none. Frozen stretches: none; the last second moves to its last frame
- Every sudden change is a planned cut or an intended event (camera pull on "family", title, nerve pulse, focus pull 19.4, her entrance 20.27, blink 32.73, cloak 33.98, closing door 37.17)
- Brightest frame 186 of 255 at 7.60 (market, as V1). V1 reached 239 at 55.52: the near-white transition is gone
- Mean brightness second by second equals V1 except where the ending was redesigned

## The ten points of the brief
| Point | V1 | V2 |
|---|---|---|
| 1 Family 2.69-3.81 | the grandmother appears | she is in the room from the first frame, stirs, looks up, comes; Marion's arm across the child; Lisette reaches and is drawn back; timing unchanged |
| 2 Microscope 12.5-14.3, 15.7-17.9 | stacks that look like springs | slender rods in torn clefts; healthy fibre carries every pulse, the sick one flares, sparks, goes dark below the block |
| 3 Loss of sensation 17.9-21.5 | small reaction | calm hand on the iron, hot air, vapour, slowly reddening skin; she sees it first, runs, pulls the arm away; he only then looks. No wound |
| 4 Hands 21.5-26.9 | floating fingers, light bow | fists, crust, lace, bowl really held; the bow slides, strikes, bounces, lies; she lays her hand on his |
| 5 Eye 32.2-33.4 | face pasted in the iris | dark, curved, faint reflection in the pupil; tear fills, blinks loose, runs over the skin |
| 6 Street 34.0-39.4 | crowd moves as one | 19 people with their own moment, steps and look; planted feet |
| 7 Cathedral, hospital 39.4-50.1 | | hands land and press, planted steps, breathing, a first smile; sets and light unchanged. The preacher's arm no longer snaps (43.6, a V1 flaw) |
| 8 Transition 50.1-53.7 | to 55.5, white | 1.8 s shorter, warm gold; "It was never a curse." 50.36, "It was a bacterial infection." 51.90, both gone on the cut |
| 9 Ending 53.7-60 | 4.5 s | 6.3 s: match cut on 54.627 with its caption; kneeling, run, embrace from 57.31 (about 1.45 s closed, then held to the end); her hand on his cheek on the last chord, framed like the opening |
| 10 Check in motion | | this page |

## Known small things
- 20.55-20.57: a hard corner at Lisette's far wrist for two or three frames, seen only at full size
- 57.1-57.4: her shoe passes close over his front shoe while she arrives
