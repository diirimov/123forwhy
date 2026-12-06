# KURU — THE LAUGHING DEATH · film V2

A full rebuild of the animation, timed to the approved soundtrack `../KURU_JUNGLE_DANCE_V3.wav` (unchanged).
Output: `../KURU_THE_LAUGHING_DEATH_V2_FINAL_1080P60.mp4` — 1080×1920, 60 fps, 67.593 s (4056 frames), H.264 + AAC 320k.
The previous film (`../KURU_THE_LAUGHING_DEATH_FINAL_1080x1920_60FPS.mp4`, sources in `../film`) is kept as it was.

## Audio
`KURU_FILM_V2_MIX.wav` = the V3 music + the opening narration ("In the 1950s, a deadly disease in Papua New Guinea caused
uncontrollable laughter."), Kokoro voice `bm_george`. The music is only dipped by −4 dB under that line; nothing else
in the music is changed. Built by `tools/mix_film.py`.

## Timing
`BEATMAP.md` and `src/beat_map.js` hold the beat map of V3 (bars, sections, every laugh / kick / flute / bass event and
the stem envelopes at 120 Hz). Shots, cuts, camera moves and face animation read it directly.

## Structure (`film.html`, `src/`)
| time (s) | part | file |
|---|---|---|
| 0 – 20.57 | ECU of a woman → pull-back through the village, title on the impact, the Fore, symptoms | `k2_shots_a.js` |
| 20.57 – 34.29 | laughter close-ups on every answer, x-ray, cerebellum, prion misfolding chain, holes | `k2_shots_b.js` |
| 34.29 – 48.0 | 1957: the doctors, interview, map/photos/notes, "where did it come from?", the funeral, the lens | `k2_shots_c.js` |
| 48.0 – 67.59 | 50 hidden years (time-lapse, one face ageing), climax, "no cure", the decline chart, callback, title | `k2_shots_d.js` |

Modules: `k2_face` (faces, laughter + fear), `k2_body` (figures), `k2_jungle`, `k2_village`, `k2_sets` (lit sets),
`k2_micro` (tissue, Purkinje cells, prion protein PrP^C → PrP^Sc, fibrils, plaques, vacuoles, x-ray head),
`k2_text` (subtitles in the TikTok safe zone, titles, stamps), `main.js` (grade, captions, titles).

## Render
```bash
bash tools/render_segments.sh film.html 4056 OUTDIR 8
ffmpeg -f concat -safe 0 -i OUTDIR/list.txt -i KURU_FILM_V2_MIX.wav -map 0:v -map 1:a -c:v libx264 -preset slower -crf 19 \
  -pix_fmt yuv420p -profile:v high -r 60 -c:a aac -b:a 320k -ar 48000 -movflags +faststart -shortest OUT.mp4
```
Stills for review: `node tools/stills.js film.html outdir t1 t2 …` and `python3 tools/sheet.py outdir sheet.jpg`.
