# THE SPANISH FLU (1918)
Briefs word for word: `BRIEF_MUSIC.md`, `BRIEF_MUSIC_REWORK.md`, `BRIEF_V1_1.md`, `BRIEF_OPENING.md`. Log: `FEEDBACK_LOG.md`.

**Status: full film V1 delivered; waiting for the user's verdict.**

- `SPANISH_FLU_FULL_V1_1080P60.mp4`: the whole film, 60.000 s, 1080x1920, 60 fps, 3600 rendered frames, H.264. Its sound is `music/full/SPANISH_FLU_FULL_SOUNDTRACK.wav`, untouched, no effects added.
- `SPANISH_FLU_OPENING_PREVIEW_15S_1080P60.mp4`: the approved opening, kept as it was. Its code is `film/`.
- `film_full/`: the code of the full film. Plan `FILM_PLAN_FULL.md` (shots in beats), `FILM_PLAN.md` (opening), engine `ENGINE_GUIDE.md`, rules for painters `PAINTERS.md`.
- `music/full/`: the song (`README.md` there). `music/previews_v1_1/`: the approved V1.1, locked. `music/previews/` round 1 (originals untouched), `music/previews_v2/` round 2 (discarded, backup).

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

## 15 to 60 s
| Time | Music | Picture | Caption |
|---|---|---|---|
| 15.00-18.97 | second tune from 18.09 | the camera of the hospital doors goes on through the ward; at 18.09 a stretcher passes the lens | HOSPITALS WERE / OVERWHELMED |
| 18.97-20.74 | steps on the kicks | Daniel, 22, marches in the sun | EVEN HEALTHY / YOUNG ADULTS |
| 20.74-23.38 | match cut on beat 47 | the same face in a hospital bed, his hands tremble, the camera goes to his chest | |
| 23.38-26.91 | downbeat 23.38; clarinet 25.15 | chest opened layer by layer, both lungs breathing; at 25.15 the pneumonia begins; down a bronchus | SEVERE PNEUMONIA |
| 26.91-32.21 | 31.76: the only beat without a kick | air sacs, healthy, then flooded; the last air is gone on the silent beat | FLUID FILLED / THE AIR SACS |
| 32.21-35.74 | everybody back at 32.21 | red cells pass and stay dark; fingertips, then lips turn blue | NOT ENOUGH OXYGEN |
| 35.74-39.27 | cuts on 84.5, 86, 87.5 | Clara looks at the nurse; an old man, a woman, a boy | THEIR LIPS / TURNED BLUE |
| 39.27-44.56 | old piano alone with the band | hand in the sheet, night watch, his eyes, hand in hand | EVERY BREATH / WAS A STRUGGLE |
| 44.56-48.09 | | the parade street from the same camera, empty | PUBLIC GATHERINGS / WERE BANNED |
| 48.09-52.06 | cuts on 109, 111, 112.5, 114, 115 | troop ship, station, field hospital, masked people, world map | AROUND 500 MILLION / INFECTED |
| 52.06-56.03 | loudest part from 53.38 | mourners, then the whole field of graves opens | AT LEAST 50 MILLION / DIED WORLDWIDE |
| 56.03-60.00 | runs back into the upbeat | the empty chair, the empty mirror; breath on the glass at 59.6; the last frame has the framing of frame 0 | none |

## History
The parade of 28 September 1918 drew about 200,000 people to Broad Street; within days the hospitals of Philadelphia were full. The colour: heliotrope cyanosis, described by army doctors in 1918: dusky patches on the cheekbones, then a slate-blue that spreads from lips and ears. Clara, Walter, Daniel, the nurse Edith and everybody else are invented, and so are the front pages. SPIT SPREADS DEATH was a real slogan in Philadelphia. About 500 million infected and at least 50 million dead are the usual estimates (CDC); about 12,000 died in Philadelphia within six weeks. The name "Spanish flu" does not mean that it came from Spain.

## Rebuild
`cd film_full && python3 tools/make_beats.py` (only if the score changes), `node tools/audit.js`, `bash tools/render_segments.sh film.html 3600 /tmp/r 24`, `bash tools/deliver.sh /tmp/r`. Render from a frozen copy. `film.html` with all sets at once needs too much memory: look at stretches with `film.html#23,27`.

## Sources
Chest and lungs are drawn over outlines from BodyParts3D 4.0, (c) The Database Center for Life Science, CC BY 4.0 (`film_full/src/data/lu_chest.js`). Coastlines: Natural Earth, public domain (`film_full/src/data/wa_land.js`). Recordings of instruments: CC0 (`music/full/samples`).
