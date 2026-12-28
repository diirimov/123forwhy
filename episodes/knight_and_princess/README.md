# THE KNIGHT AND THE PRINCESS

A new format: emotional storytelling to a supplied song, no narration, no captions, no title. Isolated from every other episode.

**V1, 2D director's cut (60.000 s, 3600 frames, 1080x1920, 60 fps): the current film**
- `BRIEF_V1_2D_REFINED.md` the order, word for word · `film_v1_refined/` source · `film_v1_refined/FILM_PLAN_REFINED.md` what changed against V1, scene by scene, how it is made, checks
- `THE_KNIGHT_FULL_V1_2D_REFINED_FINAL_V2_SILENT.mp4` picture master. The film with music, `THE_KNIGHT_FULL_V1_2D_REFINED_FINAL_V2_1080P60.mp4`, is not in the repository (see below)
- `BRIEF_FAREWELL_CLOSE.md` the order for the farewell at 48.10 s · `THE_KNIGHT_FULL_V1_2D_REFINED_FINAL_SILENT.mp4` is the version before it
- `THE_KNIGHT_FULL_V1_2D_REFINED_SILENT.mp4` is the version before the correction of the bench (34.36 to 41.23 s)
- Built on V1, not on V2. Sound: V1's own mix, sample for sample

**Full film V2 (rejected 2026-12-28: characters with a 3D look; kept as it was, do not build on it)**
- `BRIEF_FULL_V2.md` the order, word for word · `film_full_v2/` source · `film_full_v2/FILM_PLAN_V2.md` what changed against V1, shots, how it is made, checks · `film_full_v2/SETS_V2.md` the new sets
- `THE_KNIGHT_FULL_V2_SILENT.mp4` picture master. The film with music, `THE_KNIGHT_FULL_V2_1080P60.mp4`, is not in the repository (see below)
- Same song passage as V1. V1's approved opening shots (3.43 s to 12.6 s) are kept as they were

**Full film V1 (60.000 s, 3600 frames, 1080x1920, 60 fps)**
- `BRIEF_FULL.md` the order, word for word · `film_full/` source · `film_full/FILM_PLAN.md` sound, shots, how it is made · `film_full/SETS.md` the sets
- `THE_KNIGHT_FULL_V1_SILENT.mp4` picture master. The film with music, `THE_KNIGHT_FULL_V1_1080P60.mp4`, is not in the repository (see below)
- Song: 5.3967 s to 65.3967 s of the supplied file, running on without a break; very quiet effects under it (`film_full/tools/sound.py`)

**Opening V2 (approved 2026-12-27)**
- `BRIEF_V2.md` the order, word for word · `film_v2/` source · `film_v2/FILM_PLAN.md` music map, shots, how it is made
- `THE_KNIGHT_OPENING_PREVIEW_V2_15S_SILENT.mp4` picture master of the 15 s preview (900 frames, 1080x1920, 60 fps)
- Excerpt: 5.3967 s to 20.3967 s of the supplied file (`film_v2/tools/cut_music.sh`)

**V1 (approved direction, kept as it was)**
- `BRIEF_OPENING.md` the order, word for word · `film/FILM_PLAN.md` music map, shots, how it is made · `FEEDBACK_LOG.md`
- `THE_KNIGHT_OPENING_PREVIEW_15S_SILENT.mp4` picture master of the 15 s preview (900 frames, 1080x1920, 60 fps)
- The films with music (`THE_KNIGHT_OPENING_PREVIEW_15S_1080P60.mp4`, `THE_KNIGHT_OPENING_PREVIEW_V2_15S_1080P60.mp4`) and the recording itself are **not** in this repository: the song is a commercial recording and the repository is public. To rebuild: put the supplied MP3 at `music/SOURCE_golden_brown_slowed_reverb.mp3` (md5 below), run `tools/cut_music.sh`, then `tools/deliver.sh` in `film/` or `film_v2/`; for the full film `tools/sound.py`, `tools/pieces.sh`, `tools/deliver.sh` in `film_full/`.

Supplied MP3: md5 f1b589e836a7eb12879148448666334f, 249.4 s. Excerpt: 0.830 s to 15.830 s of the file.
