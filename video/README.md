# HANTAVIRUS — DROWNING ON DRY LAND (animated short)

`HANTAVIRUS_DROWNING_ON_DRY_LAND.mp4`: 1080×1920, 60 fps, 64.8 s, H.264 High, 10 Mbps two-pass + AAC 320 kbps (82 MB, delivery encode).
The soundtrack is `../music/hantavirus/HANTAVIRUS_DROWNING_ON_DRY_LAND.wav` (136 BPM), with the narration mixed on the beat.

## Pipeline
| Step | File | What it does |
|---|---|---|
| Narration | `narration.py` | Offline Kokoro TTS (voice `af_heart`, 0.94× speed). Each phrase is its own file so it can be placed on a beat. Set `VOICE=am_michael` (or another Kokoro voice) to change the narrator. |
| Mix | `mix.py` | Places the phrases on the beats, cleans up the voice (EQ, compression, small room) and ducks the music under it. Output: −12 LUFS, −1.2 dBTP. |
| Picture | `index.html` + `js/*.js` | Procedural 2D engine on Canvas. Every frame is a pure function of time, and camera punches, lighting pulses, ECG blips, caption pops and cuts are driven by the soundtrack's kick times from `cue_sheet.json`. |
| Render | `render.mjs` | Headless Chromium renders frames in parallel workers and pipes them to ffmpeg. `node render.mjs stills 1.5,20` writes preview stills; `node render.mjs video 4` renders the whole film. |

`js/core.js` holds time/beat helpers, particles, light shafts, grain and grading. `js/chars.js` holds the face and figure rig, the deer mouse, lungs and virus. `js/envs.js` holds the desert, town, interior and hospital props. `js/scenes.js` holds the shots. `js/main.js` holds the timeline, captions and title.

Rebuild:
```
python3 narration.py && python3 mix.py && node render.mjs video 4
ffmpeg -i out/video_noaudio.mp4 -i out/final_mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 320k -shortest HANTAVIRUS_DROWNING_ON_DRY_LAND.mp4
```

## Shot map (cuts land on bar or beat lines)
| Time | Sequence | Shots |
|---|---|---|
| 0.00 | Hook | Man gasping on a desert road (impact and whip on frame 1) → face close-up → chest with clutching hand → X-ray reveal of lungs filling |
| 5.29 | Ordinary life | Town at golden hour (typewriter location tag) → neighbour walking home, a wave from the porch → he stops, touches his forehead, coughs on the beats |
| 10.59 | Symptoms | Bedroom with blind slats and a ceiling fan (FEVER) → trembling hands rippling a glass of water → blurred double vision → laboured breathing, pushing into the darkness of the chest |
| 17.65 | Inside the body | Lungs revealed inside the ribcage, the heart pulsing with the kick → alveoli filling with fluid → underwater view inside a flooded air sac |
| 26.47 | Hospital | X-ray white-out on a lightbox (lights die on the music's one-beat stop) → **drop**: corridor rush with gurney → patient on oxygen, ECG synced to the kick → puzzled doctors |
| 35.29 | Hidden source | Shed sweeping, dust puffing on every beat → camera dives under the floorboards to the deer-mouse nest → contaminated dust drawn in as she breathes |
| 42.35 | Reveal | Deer mouse hero shot (turns to camera on the beat) → Sin Nombre virus under the microscope → transmission chain popping on four beats, zooming into the lungs |
| 49.41 | Consequence | 2-beat montage: lungs on alarm → mask face → crashing monitor → doctor shouting → X-ray white-out → gripping hand → eyes closing → darkness |
| 56.47 | Last chill | Lonely house at night, tumbleweed → moonlit floor, a mouse runs in, stops and looks at us, eyes glint in the wall → title slam on the final hit |
