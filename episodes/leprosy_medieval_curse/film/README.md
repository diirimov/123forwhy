# LEPROSY, The Medieval Curse: film, phase 2 (opening preview, 0:00-0:15)

`../LEPROSY_OPENING_PREVIEW_15S_1080P60.mp4`: the first 15 seconds of the future 60 s film, cut on a running bar: no ending, no fade.

- `FILM_PLAN.md` shot table on the beat map; `BEATMAP.md` the song's times; `ENGINE_GUIDE.md`, `PAINTERS.md` how the sets were made
- `film.html` + `scripts.js` load `src/`: engine (from the channel's films, last from SCURVY), `lp_base` light and finish, `lp_cast` the people, `op_*` face in the water, face, wax, `ct_*` the house, `gt_*` the gate and the title's world, `mk_*` the market and the fiddle, `nv_*` hand, nerves, bacteria, `lp_text` title and captions
- `audio/` narration (Kokoro `bm_george`), the mix, `mix_report.txt`
- Every frame is a pure function of time: `renderFrame(t)`

Rebuild: `python3 tools/narration_take.py && python3 tools/narrator.py && python3 tools/mix.py 15`; `bash tools/render_segments.sh film.html 900 OUT 12`; `bash tools/deliver.sh OUT`; `python3 tools/qc_film.py ../LEPROSY_OPENING_PREVIEW_15S_1080P60.mp4`.

## Sound
The approved song `LEPROSY_V1_THE_CURSED_DANCE.wav` from sample 0, one fixed gain (-1 dB) for the whole film, 5.5 dB lower only under the opening line (0.05-4.36 s). Quiet effects sit on the pictures; no voices, no bells, no scraping.

## What is true here and what is invented
Jehan, his family and the town are invented: an artistic reconstruction, not a documented life. Leprosy (Hansen's disease) is a slow bacterial infection of skin and peripheral nerves; early signs are pale or reddish patches without feeling; *Mycobacterium leprae* are thin rods that live in packs inside the Schwann cells round the nerve fibres; later the outer eyebrows can be lost and the skin of the face can thicken. It does not make limbs fall off. Exclusion of the sick differed from town to town; leper houses, often run by religious communities, also gave shelter and care. That side has to be in the full film.
