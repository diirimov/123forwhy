# Gelastic Seizures

60 s vertical film · 1080×1920 · 60 FPS · 136 BPM "The Laughing Groove". Final: `film/GELASTIC_SEIZURES_FULL_V3_1080P60.mp4` (V2: `film/GELASTIC_SEIZURES_FULL_V2_1080P60.mp4`, V1: `film/GELASTIC_SEIZURES_FULL_1080P60.mp4`).

## Structure (beats at 136 BPM, 136 beats = 60 s)
Hook 0 · Title gb6 · Dinner gb9 (everybody laughs gb21, his face gb24, the mother's smile dies gb27) · Then they noticed gb30 · Montage gb44 (classroom, breakfast, bus, asleep) · Night gb66 · Diagnosis gb84 · Inside his experience gb104 · Ending gb122 · loop.

## Sound
V3: `film/tools/gz_mix5.py` builds `film/assets/FULL_MIX_V3.wav` and `film/src/gz_voice.js`. All laughter comes from three supplied ElevenLabs recordings (`music/samples/elevenlabs/`), cut into 11 single phrases at natural pitch and speed; no passage is used twice. The `LAUGHS` table lists each phrase with its place in the film. The instrumental is untouched apart from the short duck under the narration.
Jaws, chests and shoulders follow those phrases through `gz_voice.js`; between them the seizure is silent and the jaw only twitches.
The OBXJohn recording from V2 is not used in V3, so V3 needs no credit for it.
Older mixes: V2 `gz_mix4.py`, V1 `gz_mix3.py`.

## Rebuild
    cd film
    python3 tools/gz_mix5.py
    bash tools/render_segments.sh film.html 3600 OUT 20            # add "8 9" to redo only some 3 s segments
    ffmpeg -f concat -safe 0 -i OUT/list.txt -i assets/FULL_MIX_V3.wav -map 0:v -map 1:a -c:v libx264 -preset slow -crf 18 \
      -maxrate 11.5M -bufsize 23M -pix_fmt yuv420p -profile:v high -level 4.2 -r 60 -c:a aac -b:a 320k -ar 48000 \
      -movflags +faststart GELASTIC_SEIZURES_FULL_V3_1080P60.mp4

Render segments are not committed.
