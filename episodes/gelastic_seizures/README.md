# Gelastic Seizures

60 s vertical film · 1080×1920 · 60 FPS · 136 BPM "The Laughing Groove". Final: `film/GELASTIC_SEIZURES_FULL_1080P60.mp4`.

## Structure (beats at 136 BPM, 136 beats = 60 s)
Hook 0 · Title gb8 · Dinner gb15 · Something is wrong gb30 · Montage gb44 (classroom, breakfast, bus, asleep) · Night gb66 · Diagnosis gb84 · Inside his experience gb104 · Ending gb122 · loop.

## Sound
`film/tools/gz_mix3.py` builds `film/assets/FULL_MIX.wav` and `film/src/gz_voice.js` (loudness curves that drive the jaws).
Every laugh of the boy comes from one natural recording at its own pitch; the mother and sister each have their own. To swap in new recordings, change the sources at the top of that script and run it again.

## Rebuild
    cd film
    python3 tools/gz_mix3.py
    bash tools/render_segments.sh film.html 3600 OUT 20            # add "8 9" to redo only some 3 s segments
    ffmpeg -f concat -safe 0 -i OUT/list.txt -i assets/FULL_MIX.wav -map 0:v -map 1:a -c:v libx264 -preset slow -crf 18 \
      -maxrate 11.5M -bufsize 23M -pix_fmt yuv420p -profile:v high -level 4.2 -r 60 -c:a aac -b:a 320k -ar 48000 \
      -movflags +faststart GELASTIC_SEIZURES_FULL_1080P60.mp4

Render segments are not committed.
