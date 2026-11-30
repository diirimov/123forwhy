# Imagine You Fell in Love: Animated Short (editable project)

A 60-second vertical (1080×1920, 60 fps) animated music film built around the approved **LOVESTRUCK** soundtrack. Every frame is drawn procedurally: Node.js draws with Skia canvas, and ffmpeg encodes the frames. There are no stock assets, image generators or 3D models.

## Deliverables
| File | What |
|---|---|
| `LOVESTRUCK_FINAL_1080P60.mp4` | Final film: H.264 High, 1080×1920, 60 fps, AAC 320 kbps 48 kHz |
| `SYNC_MAP.json` | Frame-level synchronisation map: shots, captions, dialogue, music-synced visual events, and all 132 beats with frame numbers |
| `STORYBOARD.md` | Final beat-synchronised storyboard |
| `audio/LOVESTRUCK_SOUNDTRACK_ORIGINAL.wav` | The approved soundtrack, untouched (48 kHz / 24-bit) |
| `audio/narration_imagine_you_fell_in_love.wav` | Opening narration (Kokoro TTS, voice `bm_george`) |
| `audio/final_mix.wav` | Soundtrack + narration (soundtrack samples are not altered; the voice is summed on top at 0.20 s) |
| `audio/voice_candidates/` | Other Kokoro voices for a quick swap |

## Project layout
```
src/core.js        timing grid from ../lovestruck/BEAT_MAP.json, easing, colour, path helpers
src/char.js        character rig: pseudo-3D heads (yaw/pitch), eyes with pupil dilation & blinks,
                   layered hair with wind/sway, clothing, arms, articulated hands, walk cycle
src/fx.js          post-processing (grade, bloom, vignette, film grain), light rays, bokeh, petals,
                   butterflies, captions, speech bubbles, science labels
src/bio.js         brain (reward pathway, hypothalamus/pituitary, amygdala), heart + ECG,
                   nervous system, gut + vagus nerve, molecules, neuron fields
src/env_city.js    one-point-perspective street with crowd (perspective-scaled characters)
src/env_more.js    rooms (his / hers, palettes), phone + chat UI, café, sunset riverside
src/scenes_a..d.js the 23 shots
src/timeline.js    shot list + caption track (edit timings/text here)
src/render.js      renderer (stills or frame ranges → ffmpeg)
render_all.sh      parallel full render + concat
tools/sync_map.js  regenerates SYNC_MAP.json
tools_tts.py       Kokoro narration generation
```

## Re-render
```bash
npm install                      # skia-canvas + @fontsource fonts
node src/render.js still 40.5 frame.png      # preview any moment (seconds or f:<frame>)
WORKERS=4 ./render_all.sh                    # all 3600 frames → build/video_noaudio.mp4
ffmpeg -i build/video_noaudio.mp4 -i audio/final_mix.wav -map 0:v -map 1:a -c:v copy \
       -c:a aac -b:a 320k -shortest LOVESTRUCK_FINAL_1080P60.mp4
node tools/sync_map.js SYNC_MAP.json
```
To change the narration voice, regenerate it with `tools_tts.py` (Kokoro ONNX model files), then rebuild `audio/final_mix.wav`.
