# THE FAMILY THAT COULDN'T SLEEP — film V1

**Deliverable:** `../THE_FAMILY_THAT_COULDNT_SLEEP_FINAL_1080P60.mp4` (1080×1920, 60 fps, 3900 frames, 65.000 s,
H.264 High CRF 19, AAC 320k 48 kHz). Soundtrack: the locked V2 master (`../music_v2/`), untouched outside the
narration duck (bit-identical from 4.471 s; see `FILM_MIX_report.json`).

## What it is
Fatal familial insomnia, told through one fictional Italian family in 1984 (the disease was described by
doctors in Bologna in 1986, after a family in the Veneto had lost generation after generation to it). One spoken line
(Kokoro `bm_george`, 1.25×, 0.15–4.07 s): *"An Italian family inherited a disease that made sleep impossible."* —
"impossible" lands on the drop at 3.43 s. Then 16 captions (0 timing issues, `SUBTITLE_TIMING_REPORT.md`).

## Acts (music → picture)
| time | music | picture |
|---|---|---|
| 0–3.43 | intro hook (La Veglia) | eyes on the pillow that won't close; the clock races; ECU of the pinpoint pupil |
| 3.43 | drop | he sits bolt upright; place card NORTHERN ITALY / 1984 |
| 3.43–17.14 | hook ×2 | tries to sleep, moon → morning, alarm, trembling hands at breakfast, family table, corridor walk, the mirror that lags |
| 17.14–24.0 | call & response | walls bend on each mandolin call; clocks multiply on every note; the family's ghosts appear on the answers; double vision on the snare build |
| 24.0–37.71 | signature (Il Pendolo) ×2 | portrait wall: two centuries of ancestors open their eyes one per beat; his father's 1955 portrait with his face in its glass; the family tree lights red down the generations; his daughter; the hospital in Bologna; the sleep lab EEG with no slow waves |
| 37.71–44.36 | spin / Neapolitan | CT films (thalamus lights on the stabs); the glowing brain; misfolded proteins swarm; the thalamus goes dark |
| 44.36–44.57 | kick-drop stop | frozen frame, pushed in, desaturated |
| 44.57–58.29 | final hook ×2, climax 54.86 | the ward; he tries to stand and falls; distant eyes; doctors and family can only watch; the months on his face (one stage per head note); his daughter's hand; the empty bed (lamp clicks off) ; the clock in the dark |
| 58.29–65.0 | tag, tutti hits 61.71/61.93/62.07, final hit 63.43 | his 1984 portrait joins the wall; the family photo fades; title FATAL / FAMILIAL / INSOMNIA one word per hit, "The disease that steals sleep." on the final hit; the last second brightens toward frame 0 (loop) |

## Illness made visible
`ffIll(u)` drives a 0→1 illness stage: dark violet crescents, hollow cheeks and temples (`ins`), pinpoint pupils
(`pin`), heavy lids that never close (`droop`), red eyes, sweat, pallor, darting eyes, tremor; blinks fade out as u
rises. Hands tremble on the kicks; the walk limps.

## Engine
Tetanus V4 stack (`tt_*`, gen2 `core/motion/stage/fx/k2_*`) plus episode modules: `ff_cast` (cast, lights, illness),
`ff_props`, `ff_sets` (bedroom), `ff_sets2` (kitchen, corridor, mirror, portraits, hospital, ward, EEG, CT, brain),
`ff_shots_a/b/c` (40 shots), `ff_captions`, `ff_main` (driver: warp, double vision, breathe, freeze, titles).
Local changes to `tt_face.js` (insomnia channels, curls/long hair, 1980s frames, pyjama/lab coat/cardigan busts)
and `tt_body.js` (plain outfit, stripes, cardigan).

## Rebuild
```bash
python3 tools/make_beatmap.py                     # ../music_v2 beat map + stems -> src/beat_map.js
python3 tools/mix_film.py --music ../music_v2/THE_FAMILY_THAT_COULDNT_SLEEP_V2.wav --voice assets/narration.wav \
  --start 0.15 --duck 5 --release 0.4 --out FILM_MIX.wav
node tools/subtitle_report.js ffi.html
bash tools/render_segments.sh ffi.html 3900 /tmp/render 8
ffmpeg -f concat -safe 0 -i /tmp/render/list.txt -i FILM_MIX.wav -map 0:v -map 1:a -c:v libx264 -preset slower -crf 19 \
  -maxrate 10M -bufsize 20M -pix_fmt yuv420p -profile:v high -level 4.2 -r 60 -c:a aac -b:a 320k -ar 48000 \
  -movflags +faststart ../THE_FAMILY_THAT_COULDNT_SLEEP_FINAL_1080P60.mp4
bash tools/qc.sh ../THE_FAMILY_THAT_COULDNT_SLEEP_FINAL_1080P60.mp4
```
