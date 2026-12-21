# The Mad Hatters — film (opening preview)

**Delivered:** `../MAD_HATTERS_OPENING_PREVIEW_15S_1080P60.mp4`: 0 – 16.364 s (bars 1–9 plus the held MERCURY bar,
so the reveal lands and holds), 1080×1920, 60 fps, H.264 High, AAC 320k 48 kHz. Audio = the approved
`music/full/MAD_HATTERS_FINAL.wav` (bit-identical after 4.01 s) + the narration (Kokoro `bm_george`, speed 1.2,
"In the eighteen hundreds, hat makers were slowly going mad.", ducked 4 dB) + the SFX stem (−6 dB, ~12.6 LU under).
The rest of the film waits for approval.

## Engine
The Tetanus / Black Death stack (`tt_face`, `tt_body`, `bd2_look`, `bd5_hands` …) with the episode's own modules:
`mh_cast.js` (the hatter in four stages, the daughter, townspeople, hats, hair, moustache, tremor), `mh_body.js`
(waistcoat outfit), `mh_props.js` (cup, saucer, shatter, hat blocks, pelts, brush, basin, vapour, the bottle),
`mh_sets.js` (night workshop, street, day workshop, factory), `mh_main.js` (driver, title, MERCURY, captions),
`mh_shots_a.js` / `mh_shots_b.js` (shots). Model-sheet pages in `lab/`. Engine change: `tt_face.js` gained a
`P.smoothFace` switch (a child's face with no adult lines or lash wing).

## Shot / sync table
| Time | Music | Picture |
|---|---|---|
| 0.00 | hook from sample 0 | ECU of the sick hatter (stage 3): eyelid twitch on the claps, cup trembling on its saucer |
| 1.82 | bar 2 | hands ECU: the cup clinks on every watch tick, spasms at 2.727 ("mad") and 3.18; the fingers open |
| 3.64 | bar 3 answer | the cup shatters on the floor; title THE MAD HATTERS / DANBURY, CONNECTICUT slams (held to 6.14) |
| 4.55 | — | warm memory: crane down the Danbury street; the healthy hatter with a hatbox; carriage, townspeople |
| 6.36 | — | insert: his steady hands tie the red bow; stop at 6.82 = still sting, a glint runs along the ribbon |
| 7.27 | DROP | he sets the hat on his daughter's head on the downbeat; she lights up |
| 8.18 | — | wide: she spins, he claps on the claps |
| 9.09 | — | the hug, eyes closed, squeezes on the downbeats |
| 10.91 | SLIP (Neapolitan D♭) | darker: the factory, rows of workers, belts, steam through sun shafts |
| 12.73 | RUN | ECU: brush dipped in the orange solution, strokes on the beats |
| 13.64 | run | he leans into the vapour and breathes it in |
| 14.55 | MERCURY tutti hit | the NITRATE OF MERCURY bottle in a cold key light; "MERCURY." slams; the stop (15.0–15.45) freezes the vapour |

Captions: "In the 1800s," / "hat makers were slowly going mad." / "He made hats for a living." / "He loved his work."
/ "But hat makers used a dangerous chemical." / MERCURY. The father and daughter are fictional.

## Rebuild
```bash
python3 tools/mix_film.py --music ../music/full/MAD_HATTERS_FINAL.wav --voice assets/narration.wav --start 0.10 --duck 4 --release 0.45 --out FILM_MIX.wav
python3 tools/mh_sfx.py --gain-db -6                      # sfx/SFX_STEM.wav, sfx/FILM_MIX_SFX.wav
bash tools/render_segments.sh film.html 982 /tmp/render 8
ffmpeg -f concat -safe 0 -i /tmp/render/list.txt -i sfx/FILM_MIX_SFX.wav -map 0:v -map 1:a -t 16.3667 -c:v libx264 -preset slower -crf 19 -maxrate 10M -bufsize 20M -pix_fmt yuv420p -profile:v high -level 4.2 -r 60 -c:a aac -b:a 320k -ar 48000 -movflags +faststart ../MAD_HATTERS_OPENING_PREVIEW_15S_1080P60.mp4
```
