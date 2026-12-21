# The Mad Hatters — film V4, delivered as `MAD_HATTERS_V3_FINAL_1080P60.mp4`

This is the user's "V3 MAJOR QUALITY POLISH". The story, characters, setting, narration, captions and art direction are the same as in V3.
The music is `../music/full_v2/MAD_HATTERS_V2_FINAL.wav` (see its README). V1–V3 (`../film`, `../film_v2`, `../film_v3`)
and their MP4s are kept untouched. This folder began as a copy of `../film_v3/`.

**Audio:** `FILM_MIX.wav` (the V2 music plus the opening line, Kokoro `bm_george`, 4 dB duck) plus `sfx/SFX_STEM.wav`
(`tools/mh_sfx.py --gain-db -6`). The SFX are synthesised and contain no voices. Its events were updated for the new actions (the
spoon clatter at 48.80 s, drips, one clap, one thrown cap). The mux uses `sfx/FILM_MIX_SFX.wav`.

## Verified (ffprobe / ebur128 on the encoded MP4)
1080×1920, r_frame_rate 60/1, **3600 frames** (counted), 60.000 s, H.264 High yuv420p, AAC 48 kHz; **−14.0 LUFS
integrated, peak −1.2 dBFS** after AAC; no black frames; 59.0 MB. Contact sheet of the encoded file:
`../MAD_HATTERS_V3_CONTACT_SHEET.jpg`.

## What changed, by note
| # | Note | Change (files in `src/`) |
|---|---|---|
| 1 | Music | `music/full_v2` (short MERCURY impact, heavier middle, 8-bar variations, final variation) |
| 2 | 0–4 s | involuntary face movement and lid twitch, growing tremor; the cup falls with gravity, liquid and fragments (`mh_shots_a.js`) |
| 3 | Hug 7–11 s | she reaches up, he bends and wraps his arm round her back, pulls her close; the limb is drawn behind her bust with the hand at her back; breathing, hair (`mh_shots_b.js` B4) |
| 4 | Factory 11–14 s | line shaft with pulleys and belts, three rows of independent workers, light shafts, a soft foreground bench, motes (B5) |
| 5 | MERCURY | macro bottle with sliding reflections and a push-in; the word stays on screen for 0.85 s; then a low-angle shot of him breathing the fumes, with particles drawn into his nose (B8a/B8b) |
| 6 | Anatomy 18–25 s | `mh_anat.js`: textured lungs, bronchial tree with cartilage, ribs, beating heart, diaphragm; a camera flight through the vessels with biconcave red cells; a glass head with gyri; a neuron field (signals on beats, misfires on claps); continuous camera moves between them |
| 7 | Symptoms | needle: three failed attempts, each finger trembling on its own (D1); insomnia: a high-angle night bedroom with a wall clock, staring at the ceiling (D3); memory: he stops mid-stroke, examines the brush, looks at the hat and then the tools (D5, no freeze); personality: no stray smiles, anger then regret, he softens when he sees her (E1–E6) |
| 8 | Street 40–47 s | irregular steps, a trip at 40.91 s, a catch step, a lamp-post grab; pedestrians stare, whisper, step back; the workshop windows hold whole workers at benches (F1, F5) |
| 9 | Climax 47–54 s | adult daughter: the girl's iris and hair colour, a straight fringe like hers, a red ribbon on the bun, freckles (`tt_face.js` `bunFringe` / `ribbon`, `mh_cast3.js`). Spoon: his arm is one IK limb from the shoulder with the elbow on the table, a fist grip; the lift tremor grows, soup drips, the spoon slips at 48.56 s, falls under gravity and clatters into the bowl; he looks down, flushed; her hand comes across the table (G1). ECU: the fingers try to close on the spoon and it slips back (G2). Match cut to the young hands (G3). Her hand closes over his fist, the tremor eases, they lift it together, he eats with his eyes closed, then they look at each other (G4). The hat callback (G1 shelf, G5) |
| 10 | Ending 54–60 s | the newspaper falls onto the lamp-lit workbench, its shadow tightening as it lands on the drop; paper grain, fibres, fold, curled corner, light falloff, a felt-dust puff, then a reading camera move. The workers react unsynchronised: one throws his cap up, one claps, one presses a hand to her chest, an old man takes off his hat, one hugs her friend. The ending holds the hat and watch with ribbon tails stirring and dust in the lamp light; the end flash is softer (no white fog) |

## Rebuild
```bash
python3 tools/mh_sfx.py --gain-db -6
bash tools/render_segments.sh film.html 3600 /tmp/render 8
ffmpeg -f concat -safe 0 -i /tmp/render/list.txt -i sfx/FILM_MIX_SFX.wav -map 0:v -map 1:a -c:v libx264 -preset slower \
  -crf 19 -maxrate 10M -bufsize 20M -pix_fmt yuv420p -profile:v high -level 4.2 -r 60 -c:a aac -b:a 320k -ar 48000 \
  -movflags +faststart ../MAD_HATTERS_V3_FINAL_1080P60.mp4
```
