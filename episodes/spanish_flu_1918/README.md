# THE SPANISH FLU (1918)
Briefs word for word: `BRIEF_MUSIC.md`, `BRIEF_MUSIC_REWORK.md`, `BRIEF_V1_1.md`, `BRIEF_OPENING.md`. Log: `FEEDBACK_LOG.md`.

**Status: the first 15 s of the film are delivered as a preview. The other 45 s wait for the user's approval.**

- `SPANISH_FLU_OPENING_PREVIEW_15S_1080P60.mp4`: 1080x1920, 60 fps, 900 frames; its sound is the approved V1.1, sample for sample before the AAC encoder. No sound effects.
- `music/full/SPANISH_FLU_FULL_SOUNDTRACK.wav`: the whole song, 60.000 s (`music/full/README.md`).
- `music/previews_v1_1/`: the approved V1.1, locked. `music/previews/` round 1 (originals untouched), `music/previews_v2/` round 2 (discarded, backup).
- `film/`: the code of the animation. Plan `FILM_PLAN.md`, engine `ENGINE_GUIDE.md`, rules for painters `PAINTERS.md`.

## The opening: music and picture (136 BPM, one beat 0.4412 s)
| Time | Music | Picture |
|---|---|---|
| 0.00-1.76 | quiet band, "In 1918, a deadly" | over Clara's shoulder into the mirror; her lips lose their red |
| 1.76-2.87 | "flu started" | trembling fingers feel the lips; the blue spreads round the mouth, to the ears |
| 2.87-3.97 | "turning people BLUE" | extreme close-up; on BLUE (3.52) the eyes fly open and the face turns slate-blue |
| 3.97 | the drop | title SPANISH FLU; she fights for air: gasps on 3.97, 4.41, 4.85 |
| 5.2-5.74 | run-up to the next bar | through her pupil into Broad Street |
| 5.74-7.50 | tune, steps on every kick | the Liberty Loan Parade, Philadelphia, 28 September 1918 |
| 7.50-8.38 | brass | the band; the drum is hit on the kicks, the trombone moves with the tune |
| 8.38-9.26 | claps | the people on the pavement |
| 9.26-11.91 | tune, clarinet from 11.03 | through the crowd to Walter; the smile falls 10.4-10.6; coughs on 11.03 and 11.47; he understands 11.7 |
| 11.91 / 12.57 / 13.24 / 13.68 | cuts on beats 27, 28.5, 30, 31 | soldier with fever, woman under the quilt, worker at the lathe, nurse at the doors |
| 14.12 | clap | the doors fly open: the overcrowded ward; the camera is still moving at 15.00 |

## History
The parade of 28 September 1918 drew about 200,000 people to Broad Street; within days the hospitals of Philadelphia were full. The colour: heliotrope cyanosis, described by army doctors in 1918: dusky patches on the cheekbones, then a slate-blue that spreads from lips and ears. Clara, Walter and everybody else are invented. The name "Spanish flu" does not mean that it came from Spain.

## Rebuild
`cd film && python3 tools/make_beats.py` (only if the score changes), `bash tools/render_segments.sh film.html 900 /tmp/r 12`, `bash tools/deliver.sh /tmp/r`. Render from a frozen copy. `film.html` with all sets at once needs too much memory in one page: look at stretches with `film.html#5.7,9`.
