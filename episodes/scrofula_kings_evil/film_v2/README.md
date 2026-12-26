# SCROFULA: THE KING'S EVIL (1660), the film

`../SCROFULA_FULL_V2_1080P60.mp4`: 1080x1920, 60 fps, 60.000 s, H.264 High, AAC 320 kbit/s stereo 48 kHz. Drawn completely in code (2D canvas), one frame is a pure function of the time.

## V2, 2026-12-26 (`../BRIEF_V2_POLISH.md`)
Changed against `../film/` (V1), everything else is pixel-identical:
- Opening music: `../music/full_v2/` (+6.8 dB under the narrator); from the drop on the approved song.
- 4.03 to 4.478: no darkness before the drop. The candle flares with the run of the harpsichord, the camera dives into the flame (`opDive` in `op_shots.js`), the next frame is the title and the bonfire.
- 20.60 to 22.35, the mirror (`pg4Fig` in `pg_shots.js`): he understands on the beat at 21.045 (brows, eyes, gasp, head back), eyes run between neck and own eyes, trembling fingers, a wince at the touch (21.493), open horror at 21.940, a small no. Man and reflection read the same function.
- 6,725: the high view comes one beat earlier (55.970), the count takes 9 frames, the number stands from 56.12 to 58.21 (2.09 s) in brighter gold; "Received the royal touch." from 56.52.

## Sources
- `FILM_PLAN.md` the plan of every shot: time, music, picture, caption, owner. `ENGINE_GUIDE.md`, `PAINTERS.md`: how the painters worked.
- `src/kg_cast.js` everybody in this film and the swelling (one body under the skin, `scrof` 0 to 1). `src/kg_base.js` lights, `src/kg_beats.js` the beat map as functions, `src/kg_text.js` title, number and captions.
- Scenes: `op` candle room (first and last shot), `pc` palace forecourt, `tc` royal touch and coin, `sq` square and dance, `bd` bedroom, `pg` workshop, seasons, collar, mirror, `bn` bandage, village, proclamation, `rd` night road and faces, `th` great hall and throne, `md` under the skin. Each has `<name>_set.js` and `<name>_shots.js`.
- The rest of `src/` is the house engine as it stood in LEPROSY `film_v2/`, copied so that this folder stands alone.
- `audio/film_mix.wav`: the approved song untouched plus 80 quiet effects (about 20 dB under it), made by `tools/mix.py`; list with times in `audio/mix_report.txt`.

## Rebuild
    export NODE_PATH=$(npm root -g)
    node tools/look2.js OUT.jpg "4.5,20.9,33.6" 360 3      # stills of the real film
    node tools/audit.js                                    # shots tile 0..60, captions
    python3 tools/mix.py                                   # audio/film_mix.wav
    bash tools/final.sh /tmp/render                        # 3600 frames from a frozen copy, then the MP4 (about 40 minutes on 4 cores)
    bash tools/final.sh /tmp/render "20 21"                # only seconds 20 and 21 again
    python3 tools/qc_film.py ../SCROFULA_FULL_V2_1080P60.mp4

## Music and picture
| time | music | picture |
|---|---|---|
| 0.00 | harpsichord, first "ah" | Thomas behind the candle, the swelling comes into the light by 0.35 |
| 4.34 | one beat of breath | the candle goes out |
| 4.478 | the drop | the dance in the square under the title, stamps on the kicks |
| 8.060 | verse | he dresses, finds the lump, shrugs, steps into the spring |
| 15.224 | the riff grows | one plane stroke per bar, one season per stroke; the skin turns purple in the mirror |
| 22.388 | lament | bandage, village, the proclamation nailed up on two knocks |
| 29.552 | the palace theme | the sheet flies off, the night road |
| 33.134 | the biggest chord, trumpets | the doors open, gold light runs over the crowd |
| 38.507 | D major | kneeling, the king's hands, the coin |
| 45.672 | dark again | through the skin to the node, the cells, the rods |
| 52.836 | the last turn | the tide of antibiotics, sky, palace at sunrise |
| 56.418 | tune in full | the number 6,725 over the town |
| 58.209 | last chord, major to minor | the coin in his hand, the swelling still there; the last frame is the first |

## History
- Scrofula, "the King's Evil", is mostly tuberculosis of the lymph nodes of the neck. English and French kings touched the sick for it; under Charles II every patient got a gold coin on a white ribbon. The number 6,725 for 1660 comes from the user's brief.
- King, patients and palace are invented; nobody portrays a real person. The film shows the belief as a belief and says that the touch did not cure.
- Medical images are restrained: no gore, wounds dry and small.

Choir samples derived from VocalSet (Wilkins, Seetharaman, Wahl, Pardo 2018), CC BY 4.0, https://doi.org/10.5281/zenodo.1442513.
