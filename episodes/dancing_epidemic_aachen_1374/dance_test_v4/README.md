# AACHEN 1374 · DANCE TEST V4 (6 s): the dance gets a pulse

`../AACHEN_SYNCHRONIZED_DANCE_TEST_V4_6S_1080P60.mp4`: 1080 x 1920, 60 fps, 360 different frames, 6.000 s. Order: `../BRIEF_DANCE_TEST_V4.md`. Sound: `music/AACHEN_V2_DROP_6S.wav`, the same six seconds as in V3, untouched. One take, no captions, no narrator, no markers. V1, V2 and the dance test V3 are unchanged. **Status: waits for the client's verdict; the opening is not rebuilt.**

## Why V3 felt apart from the music
It moved evenly: one long wave over two beats, no foot on half of the kicks, gestures that never stopped anywhere, flights of 0.28 s. The body did not answer the drum.

## What is new
| | V3 | V4 |
|---|---|---|
| foot on a kick | on counts 1, 2, 5, 6; landings 25 to 35 ms early | on all 14 kicks, 2 to 5 ms after the first sound of the kick |
| offbeat | nothing | light step on 1½ and 5½, spring on 3½ and 7½, the body rises between all beats |
| knees and hips | two deep places in eight counts | a bounce of 12 to 23 cm on every beat; deepest 80 to 110 ms after the kick, where the kick is loudest |
| time in the air | 0.28 s | 0.17 to 0.18 s before 4 and 8; quick hops of 0.13 to 0.15 s between the steps |
| gestures | float | arrive on the beat and stop: hands go at 3 to 6 m/s and most of them arrive 5 to 70 ms after the kick |
| arms | wide and level | bent, thrown, on the hips, a sweep, a stroke down, a clap; shoulders lift and drop by themselves |
| pulse found in the picture without sound (`sync/muted.py`) | 66.8 BPM, half the music | 133.6 BPM, the music |
| figure size | 3.8 px per cm | 5.1 px per cm (34 % closer) |

## The dance
| Count | Feet | Body |
|---|---|---|
| 1 | strong step out | the weight drops, both hands thrown to that side, head goes with them |
| & | light foot | up |
| 2 | the other foot crosses | shoulders and elbows jump, hands to the waist, ribs turn against the hips |
| & | | small bounce, arms go back |
| 3 | wide step to the other side | one arm sweeps out |
| & | spring | both hands gather at the breast |
| 4 | both feet land | both arms strike down, the deepest knees |
| 5 to 8 | the same mirrored | other gestures: one hand on the hip (6), both arms sweep (7), a clap with the clap of the band (8) |

## Files
| File | What |
|---|---|
| `sync/beatmap.py`, `BEATMAP.md`, `beatmap.json` | the strokes of the exported file, from its waveform: seconds and frames |
| `sync/compare.py`, `SYNC_REPORT.md` | every foot contact of every dancer against the kick it belongs to |
| `sync/debug.py` | internal preview with waveform, beat lamp and rings round the feet that touch; never delivered |
| `sync/muted.py` | the film without sound: finds the pulse in the pixels alone |
| `motion/dance.py`, `cast.py` | the dance: contacts, height of the hips on every beat, rolling feet, 32 poses; the way between them for a body with weight. Five bodies |
| `motion/pulse.py`, `halts.py` | groove and jerks, measured |
| `film/src/dt_body.js` | the drawn body; new: the forearm is a layer of its own, so it can come back across the breast; hems that hold when an arm points at the viewer |
| `film/tools/dtcheck.js`, `contacts.js` | sliding feet, limits of the picture; contacts a thousand times a second |

## Build
```bash
export NODE_PATH=$(npm root -g); pip install jax
python3 sync/beatmap.py
cd motion && OUT=. python3 cast.py && python3 export.py lies=d_lies.npz bruno=d_bruno.npz till=d_till.npz agnes=d_agnes.npz ilse=d_ilse.npz
cd ../film && bash tools/render_segments.sh film.html 360 /tmp/aa 12 && bash tools/deliver.sh /tmp/aa/list.txt
node tools/contacts.js /tmp/contacts.json && python3 ../sync/compare.py /tmp/contacts.json
```
Choir in the music: VocalSet (CC BY 4.0), https://doi.org/10.5281/zenodo.1442513. No recorded movement is used.
