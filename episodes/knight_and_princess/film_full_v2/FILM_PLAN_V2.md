# THE KNIGHT AND THE PRINCESS · full film V2, 60.000 s, 1080x1920, 60 fps

Order word for word: `../BRIEF_FULL_V2.md`. V1 (`../film_full/`, `../THE_KNIGHT_FULL_V1_1080P60.mp4`) stays untouched. Same recording, same passage (5.3967 s of the file), same bar clock `KB(n, beat) = 0.013 + n * 1.144915 + beat * 0.381638`.

## What was wrong with V1 and what replaces it
Bodies were flat rounds laid on each other, faces were discs that could turn only a little, hair and skirts were drawn. V2 has bodies in space (`src/r3_*.js`), painted in the same hand: V1's drawn faces (kp_face) lie on modelled heads, so the people are the same.
- `r3_core` vectors, rotations, clay (distance fields into surfaces), lofts · `r3_gl` drawing: three soft tones, one key light with cast shadows, shade where things touch, pen line from depth · `r3_body` 61 bones, IK, `r3Pose(rig, P)`; P is described above that function · `r3_cast` trunk, arms, legs, hands, head, drawn face as skin of the head · `r3_soft` hair, cloth, `r3Bake` (every shot is moved in 120 steps a second from before its beginning; every joint has its own delay) · `r3_wear` hair and clothes, `r3Fig(who, dress)`, `r3Prop(name, who)`, `thingItems(name, p, dir, flat)` · `r3_steel` armour, helmet, king, prince, wooden helmet, swords · `r3_act` run, walk, stand, blinks, gaze (eyes lead, head follows), `r3Scene`.
- figures: hero steel (+ prop helm), lady blue / bride, lad quilt, maid sage, boy tunic (+ prop wood), girl green, prince prince, king king.

## Shots (bars of the song; cuts on beats)
| bar | time | what |
|---|---|---|
| 0-3 | 0.00-3.43 | HOOK: over the shoulder of the armoured knight the bride comes down the aisle in white and gold; her eyes find him, her smile falters |
| 3-11 | 3.43-12.60 | V1's approved opening: the prince, rack to the knight, the fist, her face, his eyes, the tear (refined) |
| 11-12.33 | 12.60-14.13 | match cut: closed eyes open behind the wooden helmet the boy holds before his face; he lowers it, laughs; she snatches it and pulls him along |
| 12.33-15 | 14.13-17.19 | they run (side, then low in front); he stumbles, she catches him |
| 15-19.33 | 17.19-22.15 | she sets the helmet on his head, it slips over his eyes; TAP TAP (20.621 / 20.812, first beat of bar 18 and the eighth after); flap up, smile, laughter |
| 19.33-23.33 | 22.15-26.73 | under the oak; little fingers; the seasons turn, the hands grow up |
| 23.33-27 | 26.73-30.93 | sword practice; he sees her; loses the blow; she laughs behind her hand; he is embarrassed |
| 27-34 | 30.93-38.94 | summer rain, they run under the tree; she dries his hair; eyes; hands; their faces almost touch |
| 34-40 | 38.94-45.81 | the hall: the king's deed with two seals, the other prince, her smile goes, the daisy falls from her fingers; the knight takes half a step, stops, closes his fist, bows; she watches |
| 40-45.33 | 45.81-51.92 | moonlit balcony: helmet off with both hands, her hand on his cheek, foreheads, she holds him, he hesitates, then his arms close |
| 45.33-47 | 51.92-53.82 | the wedding again, she comes past his post |
| 47-47.33 | 53.824 / 54.015 | TAP TAP on his forearm |
| 47.33-48.33 | 54.21-55.35 | the meadow: tap tap, flap up, the smile on the strongest accent of the song (bar 48) |
| 48.33-50 | 55.35-57.26 | match cut: the knight's hand rises to his visor, stops, sinks; she goes on toward her husband |
| 50-end | 57.26-60.00 | inside the helmet: the lower lid trembles, one tear |

## Rules found while making V2
- The turn of a hand is spread over three joints of the forearm (36 %, 72 %, 100 %) and one side of the half turn is always chosen (`r3_body.js`); before that sleeves pinched and flickered.
- Long hair keeps to its own shoulder (`part` in `r3Hair`) and ignores arms that are raised: no locks over the mouth, no scarf of hair in the run.
- The inner side of the elbow is carried round with the bend (`r3_body.js`); taken from the upper arm it turned over at a right angle, and hands jumped 10 to 30 cm in one frame.
- The elbow turns about the line shoulder - wrist no faster than an arm can (`a.qp`: 0.07 to 0.125 rad per step of 1/120 s); a wrist close to its own shoulder makes it whip. So hands go to a helmet from the front, and a sword is wound up over the far shoulder.
- A tender gesture needs about half a second on the screen, and the answer (his lids) comes after the touch.
- A helmet is carried with the hands on its two sides, front toward the one who will wear it; it turns while it is lifted.
- Contact shade needs many weak samples on a spiral with a small jitter; few strong ones leave ghosts of the silhouette on the skin.
- The double tap has one hand shape (`TAPF2`), one rhythm (first beat of the bar and the eighth after) and one direction in all three places: 20.621 / 20.812, 53.824 / 54.015, 54.397 / 54.588 s.
- The boy lifts his flap with the hand beside the temple; the knight's hand goes to the same place at 55.9 and stops short.

## Checks
`tools/draft.js` every fifth frame without blur for judging movement · `tools/lk.sh`, `tools/crop.js` stills and details · `tools/onion.sh` frames out of the rendered pieces · `tools/check_film.py FILM MIX MUSIC` format, length, sound in place, cuts, jumps, single frames that pop · `tools/clash.js` names used twice · `tools/jerk.js "S2A,S3F"` single-frame jumps and whips measured on the skeletons, in cm: run it before every render.

