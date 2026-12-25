# LEPROSY: The Medieval Curse, V2 (final polish pass)

Approved English hook, word for word: "In medieval Europe, one disease could cost you your face, your family, and your home."

- **`LEPROSY_FULL_V2_1080P60.mp4`** the finished film: 60.000 s, 1080x1920, 60 real frames per second
- `BRIEF_V2.md` the brief for this pass, word for word; `BRIEF_FULL.md` the brief of the full film; `FEEDBACK_LOG.md` every message of the owner and what came of it
- `film_v2/` all sources of V2: `V2_PLAN.md` (what changed and the new times from 51.94 s on), engine, sets, shots, narration, sound, tools, `QC_REPORT_V2.md`
- `music/` the approved soundtrack `LEPROSY_V1_THE_CURSED_DANCE.wav`, locked; the mix program checks its checksum

V1 (approved in general on 2026-12-25) is untouched and lives with all its sources, the opening preview and the music phase on the branch `claude/great-ptolemy-o5p0hu`, commit 73cb677.

## Build it again
In `film_v2/`: `python3 tools/mix.py 60`, then `bash tools/render_segments.sh film.html 3600 OUT 60`, then `bash tools/deliver.sh OUT ../LEPROSY_FULL_V2_1080P60.mp4 audio/film_mix_full.wav`, then `python3 tools/qc_film.py ../LEPROSY_FULL_V2_1080P60.mp4`.
