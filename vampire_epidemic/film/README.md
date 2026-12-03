# THE VAMPIRE EPIDEMIC — 1732 · animated short

**`THE_VAMPIRE_EPIDEMIC_1732.mp4`**: a vertical 2D animated short.
- Video: 1080x1920, 60 fps, 65.33 s (3920 frames), H.264 High.
- Audio: AAC 320k / 48 kHz.
- Soundtrack: `../VAMPIRE_EPIDEMIC_V2.wav`. Every cut, hit, freeze and caption is placed from `../VAMPIRE_EPIDEMIC_V2_SYNC.json`.

## Narration

One short opening line, generated locally with Kokoro TTS:

> "Serbia. Seventeen thirty-two. The dead would not stay buried."

| Setting | Value |
|---|---|
| Voice ID | **`bm_george`** |
| Language | `en-gb` |
| Speed | 1.0 |
| Placement | starts at 2.20 s |

The music is ducked 7 dB under the line. The final mix is `VAMPIRE_EPIDEMIC_FILM_MIX.wav`: V2 plus the voice, lowered 2 dB for AAC headroom.

## Story and timing

| Time (s) | Section | What happens |
|---|---|---|
| 0–1.8 | Hook | A grave bursts under the blood moon, villagers hold shaking torches, a hand claws out. Text: "IN 1732, EUROPE FEARED THE DEAD WERE RISING" |
| 1.8–12.5 | Setup | Crane down onto a Serbian village. A night burial. **Freeze 6.7:** a red crack in the soil. The dead man walks. Baba Milica at her window. A family hides from a shadow. |
| 12.5–25.1 | Panic | The death knell. Graves multiply. A widow at a grave. **Freeze 17.5:** a face behind her. Shutters slam. Crosses and garlic go up. Torches gather. The cemetery gate opens. |
| 25.1–39.4 | Investigation & discovery | Graves dug open, seen from inside the pit. Imperial officials watch. The coffin is pried open. **Freeze 31.8:** a pale hand. Shocked close-ups. A fresh body with blood at the lips. A stake is raised. |
| 39.4–50.1 | The purge | Stakes driven on the shovel hits. A family flinches. The spade falls. The pyre, the torch, the blaze. Smoke past the bell tower. Ashes into the river. |
| 50.1–62.7 | Legacy & finale | Wax seals on "Visum et Repertum". The stain spreads across a map of Europe. Printing presses. Vienna reads in terror. **Freeze 58.9:** a giant vampire's eyes ignite. "AND EUROPE NEVER FORGOT THE VAMPIRE PANIC" |
| 62.7–65.3 | Loop | Back at the same grave: the soil heaves on the hook and cracks on the final slam. The film loops into its first frame. |

## Build

The film is plain canvas JavaScript. `film.html` loads the `src/*.js` files, and Playwright/Chromium renders each frame deterministically.

```
node tools/contact.js OUT 3.0 10.5 ...                       # stills for review
bash tools/render_segments.sh film.html 3920 OUT 16          # parallel PNG -> x264 segments
ffmpeg -f concat -safe 0 -i OUT/list.txt -i VAMPIRE_EPIDEMIC_FILM_MIX.wav -map 0:v -map 1:a -c:v libx264 -preset slower \
  -crf 19 -maxrate 10M -bufsize 20M -pix_fmt yuv420p -profile:v high -level 4.2 -r 60 -c:a aac -b:a 320k -ar 48000 \
  -movflags +faststart -shortest THE_VAMPIRE_EPIDEMIC_1732.mp4
```

- `tools/make_beatmap.py` turns the sync JSON into `src/beat_map.js`.
- Shots live in `src/sec_*.js`, and all on-screen text is in `src/captions.js`.
- The map uses Natural Earth land and river data (public domain), with no modern borders.
