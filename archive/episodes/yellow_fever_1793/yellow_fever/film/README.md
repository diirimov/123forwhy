# YELLOW FEVER — THE YELLOW DEATH (1793) · animated short

Final film: [`../YELLOW_FEVER_FINAL_1080P60.mp4`](../YELLOW_FEVER_FINAL_1080P60.mp4) — 1080×1920, 60 fps, 60.000 s, H.264 + AAC 48 kHz.

## Audio
- The music is the approved `../YELLOW_FEVER_FINAL.wav`, unchanged.
- The only addition is the spoken intro, "1793. A tiny mosquito terrorized an entire city."
  - Voice: Kokoro TTS (bm_george, deep older British male), speed 1.3.
  - It plays from 0.10 to 4.13 s; "an entire city" lands on the city reveal at 3.43 s.
  - The music is dipped by 5 dB only while the voice speaks (`tools/narration.py`, output `assets/audio/mix_with_narration.wav`).

## How the picture follows the music
`tools/make_beatmap.py` writes `src/beat_map.js` from `../YELLOW_FEVER_BEATMAP.json`, plus 60 fps loudness envelopes of the mix and every stem. Every shot reads that clock:

| Music | On screen |
|---|---|
| Hook notes (0–1.1 s) | The mosquito darts on each note |
| Knock-knock (1.50 / 1.61 s) | It lands, then bites |
| Beat entrance (2.57 s) | Hard cut to the fevered face |
| Cannons (3.43 / 20.57 / 37.71 / 41.14 / 51.43 / 57.64 s) | PHILADELPHIA title; the "purifying" cannon fires; the relapse; THE CITY WAS TERRIFIED; the giant-mosquito reveal; the final card |
| Mosquito motif (9.86 s, 30.2 s, 36.9 s, 45.64 s) | Mosquitoes hatch from the water; the push into the nurse's bite; the swarm slips through the window; the swarm swirls around the dead cart |
| Claps | A man slaps his neck, a lady swats; the crowd recoils as a man collapses |
| Kicks | Camera bounce; shutters and doors slam one per kick (39.4–41.1 s); blood drops into the bowl (stylised) |
| Stop (33.86–34.29 s) | Freeze frame: only the mosquito moves |
| B-flat major "false hope" (34.29 s) | Sunlight; the father sits up; his daughter hugs him |
| Mosquito-envelope (stem 06) | Swarm buzz speed |

`YEL(t)` in `src/core.js` drives the yellow grade: it rises with the disease, drops in the false recovery and peaks at the climax.

## Story
| Time (s) | Scene |
|---|---|
| 0–3.4 | Macro mosquito ("1793"), the bite, the eye floods yellow, the fevered face |
| 3.4–8.6 | Philadelphia: the port, ships, gulls, carts; High Street market |
| 8.6–15.4 | Stagnant water and larvae; the swarm over the market; a vendor's fever; a man collapses |
| 15.4–20.6 | Yellow faces at the windows; the family at the bedside; doctors run from house to house |
| 20.6–30.9 | Cannons and tar fires to "clean the air"; bloodletting (stylised); the doctor's doubt; the overflowing hospital; a mosquito bites the nurse |
| 30.9–39.4 | The fever breaks — freeze — sunlight and a hug — then the relapse, worse |
| 39.4–48.0 | Doors slam; the exodus (20,000 fled, Washington among them); the dead cart; the silent street |
| 48.0–51.4 | Overhead city at dusk; the graveyard (nearly 5,000 died, one in ten) |
| 51.4–60 | The colossal mosquito over the skyline; beat-cut montage; the feeding; the swarm; final image and "1 IN 10" |

## Build
```
python3 tools/make_beatmap.py
python3 tools/narration.py "1793. A tiny mosquito terrorized an entire city." --music ../YELLOW_FEVER_FINAL.wav --out assets/audio --voice bm_george --speed 1.3 --start 0.10 --duck 5
bash tools/render_segments.sh index.html 3600 /tmp/render 8
ffmpeg -f concat -safe 0 -i /tmp/render/list.txt -i assets/audio/mix_with_narration.wav -map 0:v -map 1:a -c:v libx264 -preset slower -crf 19 \
  -maxrate 10M -bufsize 20M -pix_fmt yuv420p -profile:v high -r 60 -c:a aac -b:a 320k -ar 48000 -movflags +faststart ../YELLOW_FEVER_FINAL_1080P60.mp4
```
Stills for review: `node tools/contact.js index.html OUTDIR 1.0 2.5 …` then `bash tools/montage.sh OUTDIR sheet.png`.

## Source
`src/core.js` (clock, camera, post), `char.js` (period costume rig, faces, sickness), `world.js` / `world2.js` (Philadelphia sets, ships, horses, carts, interiors), `bugs.js` (Aedes aegypti, swarms, larvae, macro eye and skin), `text.js` (captions, titles), `shots_lib.js` + `shots_a/b/c.js` (the 35 shots), `main.js`.
