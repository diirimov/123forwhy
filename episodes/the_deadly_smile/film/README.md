# THE DEADLY SMILE: the film

`../THE_DEADLY_SMILE.mp4`: 1080x1920, 60 fps, 3984 frames = 66.400 s, H.264 High + AAC, exactly as long as the song.

- `FILM_PLAN.md` story, shot table, medical guard rails · `ENGINE_GUIDE.md` how to build a shot with this engine · `film.html` the film · `cover.html` the cover
- `src/ds_*.js` this film: `ds_face` (cast of 1978, the risus mouth, strain), `ds_anat` (the face without its skin), `ds_cast` (clothes), `ds_base` (light, prints, clock, finish),
  `ds_dark` (1), `ds_end` (2, 10, 11, 19, 20, title), `ds_studio` (3, 4, 5, 9), `ds_inside` (6, 7, 8, 18), `ds_nora` (12, 13), `ds_ward` (14-17), `ds_text` (captions), `ds_beats` (the song's events)
- `src/{core,stage,k2_base,gz_*,gs_*,bd5_*,jf_*}.js` the house engine, taken from The Jumping Frenchmen (`film_full`, commit bbfa7f0)

```bash
python3 tools/make_beats.py                                   # song events -> src/ds_beats.js
node tools/audit.js                                           # shots tile 0..66.4, caption timing
bash tools/render_segments.sh film.html 3984 OUT 34           # 4 workers, segment k = floor(t * 60 / 118)
bash tools/render_segments.sh film.html 3984 OUT 34 "3 4"     # only the changed ones
python3 tools/mix.py                                          # the locked song + one line + a few quiet sounds -> audio/film_mix.wav
bash tools/deliver.sh OUT                                     # -> ../THE_DEADLY_SMILE.mp4, checks
```
The narration is Kokoro `bm_george`, speed 1.1, 0.10-3.35 s; the song is ducked 5 dB only there and is otherwise sample-identical times one fixed gain (`audio/mix_report.txt`).

## Music and picture
| Time | In the song | In the picture |
|---|---|---|
| 0.73, 2.64 | the sax bends its third up | the corner of his mouth is dragged up; the second time his own fingers lose against it |
| 3.33 | the band stops, sax alone | the lamp dies: only eyes and teeth |
| 3.81 / 4.52 | title hit / bend | camera flash, title; the word SMILE is bent into a smile |
| 5.71 | the line falls | the photograph un-develops |
| 7.62, 8.33, 9.05 | hits, grin | flashes: three real smiles |
| 11.90, 12.86, 13.81 | the riff climbs | his steps backwards |
| 14.90 | | the rusty stake |
| 17.1-17.9 | sax notes | the spores open |
| 22.86-26.7 | horns call, sax answers | "contract" and "relax" signals; then no answer |
| 30.24 | sax alone, A flat to A | one corner of his mouth moves by itself |
| 35.00 | bend | zygomaticus and risorius shorten under the glass skin |
| 40.00-40.7 | the falling line | Nora's smile dies in four steps |
| 42.62, 43.57 | the reach | light, then noise: two spasms |
| 45.71-50.24 | the band hits only 0 3 5 6 | one event in his body per hit; then the doctor's eyes |
| 57.86, 58.81 | the chords lift | brow, jaw, one corner, the other let go |
| 59.76 | F major (since 59.05), the third unbent for the only time | the first real smile |
| 64.76-66.40 | last hit, held bend | the photograph's eyes become frame 0 |
