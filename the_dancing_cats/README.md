# THE DANCING CATS / MINAMATA 1956 — historical music short

A 1080x1920, 60 fps, 64.6 s vertical short, cut to the original soundtrack
*THE CATS NEVER DANCED* (`../the_cats_never_danced`). Everything is drawn procedurally
in Python with skia: 3D-projected sets, painterly layers, vector character rigs, then a
grade/bloom/grain post pass. There is no stock footage and no AI imagery.

## Deliverables (`export/`)

| file | what |
|---|---|
| `THE_DANCING_CATS_FINAL_1080P60.mp4` | final video: H.264 High, yuv420p, 2-pass 10.5 Mbps (from a CRF 16 master, kept under GitHub's 100 MB limit), 3876 frames, AAC 320k 48 kHz |
| `THE_DANCING_CATS_shot_beatmap.json` | beat map used for sync: sections, the 32 shots (s and frames), montage cuts, key sync points, every drum/shamisen/mew accent the animation reacts to, and the full beat grid |
| `THE_DANCING_CATS_shots.csv` | shot list (start/end in s and frames, grade, action) |
| `THE_DANCING_CATS_subtitles.srt` | subtitle file (burned into the video as well) |
| `THE_DANCING_CATS_timing_sheet.md` / `.csv` | timing sheet: sections, shots, montage cuts, subtitles with frame numbers |

Stills of key scenes are in `stills/`, with a contact sheet of every shot in `stills/contact_sheet.png`.

## Sync
- Tempo is 135.849 BPM: 1 bar = 106 frames, 1 beat = 26.5 frames. Every cut lands on a bar line, and the S26 montage cuts on half-bars.
- The animation is driven by the soundtrack's own score events (`src/fx.py` reads `../the_cats_never_danced/src/score.py`), so these accents line up to the frame:
  - Odaiko / chu-daiko hits: camera shake, head jerks and tremor bursts.
  - Kicks: camera pushes.
  - Shamisen hook notes: fish thrashing.
  - The three cat mews: cats crying out on screen at 27.88 s and 30.917 s.
- Fixed story beats:
  - 3.533 s: the drop.
  - 23.85 s: the bowl falls on the taiko fill.
  - 24.733 s: the mode shift, when the man collapses and the grade goes warm→sick.
  - 49.10–49.467 s: the gap darkens.
  - 49.467 s: the mercury climax.
  - 60.067 s: the final impact and title.

## Audio
`assets/audio_mix.wav` is the master soundtrack with the spoken hook ("Japan, 1956. The cats
started dancing. Then the humans did too.") ducked over the first 5 s. The voice is
the open-source Piper TTS voice `en_US-ryan-high`.

## Rebuild
```
cd src
python3 audio_mix.py          # voice hook + music mix -> assets/audio_mix.wav
python3 render.py cache       # prebuild all sets (about 3 min)
python3 render.py video       # about 20 min on 4 cores -> export/…mp4
python3 exports.py            # beat map, SRT, timing sheets
python3 render.py sheet out.png   # contact sheet; render.py preview <t> … for single stills
```
Modules:
- `engine.py`: drawing primitives, camera, projection
- `sets.py`, `sets2.py`: street, bay, dock, alley, interior, clinic, exam room, underwater, factory, shore
- `characters.py`: human and cat rigs, ataxic motion
- `props.py`: fish, table, hands, sample jar, nerves
- `fx.py`: atmosphere, grading, post
- `common.py`, `shots_a.py`, `shots_b.py`: the shot timeline

Requires skia-python, numpy, scipy and ffmpeg. skia needs `libegl1` on Linux.
