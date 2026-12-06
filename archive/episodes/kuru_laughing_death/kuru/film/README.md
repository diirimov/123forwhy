# KURU — THE LAUGHING DEATH · vertical animated short

1080x1920 · 60 fps · 4056 frames · 67.593 s · music: `../KURU_THE_LAUGHING_DEATH_FINAL.wav` (unaltered) + opening voice-over (Kokoro `bm_george`).

Everything is drawn in code on a canvas (`film.html`), frame-accurate, and cut to the score's own beat map
(`src/beat_map.js`, built from `../KURU_SYNC.json` with `tools/make_beatmap.py`): cuts on bars and beats, camera
punches on impacts, zoom bumps on kicks, the five hemiola hits push into the eye, prions convert on the 16ths,
map markers go out on the final tutti hits.

## Files
- `src/kuru_lib.js` music clock + beat camera + particles · `src/kuru_face.js` large portraits (Yagi, husband, daughter, elder) and hands
- `src/kuru_env.js` highlands, village, hut interior, fire · `src/kuru_micro.js` brain, neurons, proteins/prions · `src/kuru_docs.js` map, papers, photographs, calendar
- `src/kuru_shots.js`, `kuru_shots2.js`, `kuru_shots3.js` the shot list (0–18.9 s, 18.9–41.1 s, 41.1 s–end)
- `src/kuru_text.js` word-synced narration subtitles, story captions, title slams
- `tools/mix_film.py` → `KURU_FILM_MIX.wav` (voice at 0.06 s, music ducked −8 dB under it, −1 dBTP limiter, −2.2 dBTP after AAC headroom)

## Build
```bash
python3 tools/mix_film.py
tools/render_segments.sh film.html 4056 /tmp/kr 8
ffmpeg -f concat -safe 0 -i /tmp/kr/list.txt -i KURU_FILM_MIX.wav -map 0:v -map 1:a -c:v libx264 -preset slower -crf 19 -maxrate 10M -bufsize 20M -pix_fmt yuv420p -profile:v high -level 4.2 -r 60 -c:a aac -b:a 320k -ar 48000 -movflags +faststart -shortest ../KURU_THE_LAUGHING_DEATH_FINAL_1080x1920_60FPS.mp4
```
The funeral rite is shown only by implication: mourners, fire, a body wrapped in bark cloth and leaves.
