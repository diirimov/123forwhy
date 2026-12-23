# Gelastic Seizures

60 s vertical film · 1080×1920 · 60 FPS · 136 BPM "The Laughing Groove". Final: `film/GELASTIC_SEIZURES_FULL_V2_1080P60.mp4` (V1: `film/GELASTIC_SEIZURES_FULL_1080P60.mp4`).

## Structure (beats at 136 BPM, 136 beats = 60 s)
Hook 0 · Title gb8 · Dinner gb15 · Something is wrong gb30 · Montage gb44 (classroom, breakfast, bus, asleep) · Night gb66 · Diagnosis gb84 · Inside his experience gb104 · Ending gb122 · loop.

## Sound
V2: `film/tools/gz_mix4.py` builds `film/assets/FULL_MIX_V2.wav` and `film/src/gz_voice.js`. It uses the instrumental that was rendered without any laugh lane, the narration, and three short moments of one real child (0.0-0.5, 28-29 very quiet, 51-52 muffled). The music never ducks for them; only the narration does that. To remove a moment, delete its line in `LAUGHS`.
Child recording: "Child Laughing" by OBXJohn, freesound.org/people/OBXJohn/sounds/242932/, CC-BY: credit it when publishing (`music/samples/child/CREDITS.md`).
Outside those moments the seizure is silent: `gz_voice.js` then holds small irregular jaw spasms. `gaUncanny` in `src/gz_acting.js` adds the fear and the one-sided pull to the boy's face.
V1 (`gz_mix3.py`, `FULL_MIX.wav`) is kept for reference.

## Rebuild
    cd film
    python3 tools/gz_mix4.py
    bash tools/render_segments.sh film.html 3600 OUT 20            # add "8 9" to redo only some 3 s segments
    ffmpeg -f concat -safe 0 -i OUT/list.txt -i assets/FULL_MIX_V2.wav -map 0:v -map 1:a -c:v libx264 -preset slow -crf 18 \
      -maxrate 11.5M -bufsize 23M -pix_fmt yuv420p -profile:v high -level 4.2 -r 60 -c:a aac -b:a 320k -ar 48000 \
      -movflags +faststart GELASTIC_SEIZURES_FULL_V2_1080P60.mp4

Render segments are not committed.
