# LEPROSY, The Medieval Curse: the film

- `../LEPROSY_FULL_V1_1080P60.mp4`: the complete film, 60 s. Its first 15 s are the approved opening, frame for frame
- `../LEPROSY_OPENING_PREVIEW_15S_1080P60.mp4`: the approved opening on its own

## Where things are
- `FILM_PLAN.md` (0:00-0:15) and `FILM_PLAN_FULL.md` (0:15-1:00): shot tables on the beat map; `BEATMAP.md` the song's times; `ENGINE_GUIDE.md`, `PAINTERS.md` how the sets are made
- `film.html` + `scripts.js` load `src/`; `film.html#a,b` loads only the sets seen between a and b seconds
- Engine: from the channel's films, last from SCURVY; `lp_base` light and finish; `lp_cast` the people of the opening; `lp_cast2` the stages of the illness, linen on hands, Brother Remi, Sister Agnes
- Sets and shots: `op` face in the water, wax · `ct` the house · `gt` the gate, title world · `mk` market, fiddle · `nv` hand, nerves · `sk` heat in the skin · `ws` workshop · `hn` the hands through the year, the bow, the bowl · `pd` the pond, the changing face, the eye · `st` the street · `ch` the cathedral · `lz` the leper hospital · `nw` the window, the bacteria · `md` today · `lp_text`, `lp_text2` title and captions
- `audio/`: narration (Kokoro `bm_george`), `film_mix.wav` (opening), `film_mix_full.wav` (60 s), reports with every effect
- Every frame is a pure function of time: `renderFrame(t)`

Rebuild: `python3 tools/mix.py 60` · `bash tools/render_segments.sh film.html 3600 OUT 48` · `bash tools/deliver.sh OUT ../LEPROSY_FULL_V1_1080P60.mp4 audio/film_mix_full.wav` · `python3 tools/qc_film.py FILE` · `node tools/same.js DIR_A DIR_B "0.2,1.9"` checks that the opening has not changed.

## Sound
The approved song from sample 0 at its own level to its last sample, 5.5 dB lower only under the opening line (0.05-4.36 s). Quiet effects sit on the pictures (about 17 dB under the song); no voices, no bells, no scraping. The first 14.95 s are sample-identical with the approved mix.

## What is true here and what is invented
Jehan, his family, Brother Remi and the town are invented: an artistic reconstruction, not a documented life. Leprosy (Hansen's disease) is a slow bacterial infection of skin and peripheral nerves. Early signs are pale or reddish patches without feeling; *Mycobacterium leprae* are thin rods that live in packs inside the cells that sheathe the nerve fibres, and in large foamy cells of the skin. Loss of feeling lets burns and cuts go unnoticed and become infected; damaged nerves bend the fingers. Untreated, the outer eyebrows can be lost and the skin of the face can thicken. It does not make limbs fall off. Beliefs differed: some saw divine punishment, others saw the sick as close to Christ. Thousands of leper houses, mostly run by religious communities, gave lodging, food and nursing. Gerhard Armauer Hansen saw the bacterium in 1873. Today multidrug therapy (tablets for 6 to 12 months) cures the infection, and soon after it starts people are no longer infectious.
