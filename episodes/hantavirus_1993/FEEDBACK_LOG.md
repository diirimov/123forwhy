# Hantavirus — Drowning on Dry Land — feedback log

Log every message from the user about this episode **as it arrives**: date, version reviewed, their words
(translated to English; keep short Russian originals in quotes), and what was changed in which commit. At approval,
distil it into PRODUCTION_MEMORY.md (§0 rule) and run `bash tools/check_memory.sh`.

| Date | Version | User said | Change (commit) |
|---|---|---|---|
| 2026-12 | film v1 | Rejected the visual direction: too simple; rebuild on the Kuru V2 / Tetanus stack | film_v2 rebuild (f6fd9d9) |
| 2026-12 | film_v2 6 s preview | "Significantly better and much closer to our Kuru V2 and Tetanus episodes. I approve the overall artistic direction." Fix: full-body construction and movement, not hidden behind silhouettes; frightened air-hungry faces, not surprised; remove the literal bubbles (edema is a metaphor); show fluid leaking into the air sacs; organic desert with depth, vegetation, rocks, atmospheric perspective, meaningful background life; physically convincing kneeling collapse at 3–5 s; no race headband in hospital scenes; natural acting. Approved going to the full film without another approval stage. | 94433d6 (hook), f6eda79 (full film) |
| 2026-12-08 | film_v2 full (HANTAVIRUS_FINAL_1080P60.mp4) | "Refine … into a polished final V2. Do not rebuild the entire film." Faces too repetitive (same raised brows, staring eyes, open mouth): individual expressions with an emotional progression; wooden poses and mannequin bodies; identical mesas and empty desert (foregrounds, vegetation, settlements, angles); hospital corridor/ICU cinematic and urgent; strengthen the fiancée's illness, the funeral journey, the collapse and the doctors' realisation; Kuru V2/Tetanus atmosphere; re-check music sync; text: "FOUR CORNERS, USA" → "SOUTHWESTERN USA", Sin Nombre caption → "Scientists discovered a new hantavirus." Keep soundtrack, anatomy, story, deer-mouse reveal, final 214/headband shot, narration only in the hook. Export HANTAVIRUS_V2_FINAL_1080P60.mp4. | film_v2_polish: expression presets hv3_ex.js, reshots hv3_story.js / hv3_story_b.js, shed props, settlements (167f12c, 59257d7, final commit) |
