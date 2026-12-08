# Hantavirus — Drowning on Dry Land · polished V2 (`film_v2_polish/`)

Deliverable: `../HANTAVIRUS_V2_FINAL_1080P60.mp4` (1080×1920, 60/1 fps, 3887 frames, 64.78 s, H.264 High + AAC 320k).
Verified (ffprobe + EBU R128 after AAC): 3887 frames, 64.783 s, −12.2 LUFS integrated, peak −2.2 dBFS, no black frames, 76.1 MB.

This folder is a copy of `film_v2/` (kept untouched, with its final `../HANTAVIRUS_FINAL_1080P60.mp4` as the backup)
refined shot by shot after the user's notes. The soundtrack, narration mix (`FILM_MIX.wav`, the approved WAV plus the
opening line), cut points and caption timing are unchanged.

## What changed and why

| User note | Change |
|---|---|
| Faces repetitive (raised brows, staring eyes, open mouth) | `src/hv3_ex.js`: named expression presets (joy, laughing, tender, concern, worry, fever, exhausted, effort, panic, gasp, pleading, sob, numb, shock, realize, determined, focus, listening, knowing, speaking, sorrow, resolve), `hx(a, b, k)` blends between them on musical hits, `hxTalk` speech, `hxBlink` per-character blink rhythm. Every re-staged face moves through a performance (lab page `lab/faces3.html`). |
| Wooden poses, unnatural limbs | `hvArm()` draws shoulder → sleeve → elbow → forearm → hand from the character's own shoulder; the hook's arms and collapse keyframes re-posed; no floating forearms. |
| Identical mesas, empty desert | `hvSettlement()` (houses, trailer, water tank, windmill turning on the kicks, corral with horses, power line) in G2, D5, D7, Y1, F6; foreground sage, junipers and fences; low angles. |
| Hospital not cinematic | D1 is now the patient's POV from the gurney: ceiling lights streak past on every kick, the doctor and nurse shout over him under the red alarm, the IV bag swings, his oxygen mask fogs. ICU two-shot with alarm glow, the monitor flat-lining to ASYSTOLE, the X-ray reading room, a night waiting room with a TV, clock and blinds. |
| Emotional storytelling | G2 they laugh and she leans her head toward him; G3 her weak smile through the fever; G4 the night drive, her head on his shoulder; G5/G6 their hands on the sheet as the monitor goes flat, his face breaking; G7 funeral cars at dusk with the cemetery; G8 his panic at the wheel. D2 the doctor's realisation (hand to his mouth on the clap); D6 the scientist pulls back from the eyepiece; D7 the elder speaks, the doctor understands; F6 the elder in her doorway at dusk, sorrow turning to a knowing look at camera. |
| Kuru V2 / Tetanus atmosphere | per-shot grades and vignettes, alarm washes, rim light, dusk sun, a lived-in shed (tools, rope, saw, workbench, cobwebs, droppings by the sacks). |
| Music sync | pins drop on kicks (D4); piñon nuts fall from the cones on each kick into the elder's hands, a deer mouse creeps in on the clap (D8); headlight sweeps and ceiling lights on kicks; head lifts, nods, turns and realisations on claps; flashes on the crash/drop downbeats. |
| Text | "FOUR CORNERS, USA" → "SOUTHWESTERN USA"; "Scientists discovered / a new hantavirus." (the tube label reads HANTAVIRUS). |

Preserved: the soundtrack (bit-identical outside the narration window), the alveoli and vessel sequences, the runner
and fiancée story, the investigation and deer-mouse reveal, the final 214 bib and red headband shot, narration only
in the hook.

## Files
- `src/hv3_ex.js` expression presets · `src/hv3_story.js` Groove A reshots (G2–G8) + `hvArm`, `hvShawl`, `hvSettlement`
- `src/hv3_story_b.js` Drop 1 reshots (D1–D8), Y1 settlement, F6 doorway · `src/hv2_sets.js` shed props added
- Every V2 shot is still in `hv2_story_*.js`; `reshot(a, …)` replaces the shot starting at `a`.

## Rebuild
```bash
cd episodes/hantavirus_1993/film_v2_polish
bash tools/render_segments.sh hantavirus.html 3887 /tmp/hvr 16
ffmpeg -f concat -safe 0 -i /tmp/hvr/list.txt -i FILM_MIX.wav -map 0:v -map 1:a -c:v libx264 -preset slower -crf 19 \
  -maxrate 10M -bufsize 20M -pix_fmt yuv420p -profile:v high -level 4.2 -r 60 -c:a aac -b:a 320k -ar 48000 \
  -movflags +faststart ../HANTAVIRUS_V2_FINAL_1080P60.mp4
bash tools/qc.sh ../HANTAVIRUS_V2_FINAL_1080P60.mp4
```
(`FILM_MIX.wav` is git-ignored; rebuild it with `tools/mix_film.py` as in `film_v2/`.)
