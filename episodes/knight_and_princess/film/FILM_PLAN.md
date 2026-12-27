# THE KNIGHT AND THE PRINCESS · opening preview, 15.000 s

## Music
Supplied file: *Golden Brown* (The Stranglers), ending part looped, slowed and reverb, 249.4 s, 44.1 kHz. Measured: 3/4, bar 1.1449 s (beat 0.3816 s), one loop = 24 bars = 27.478 s, the sung phrase returns every 8 bars (9.16 s).
The excerpt starts at **0.830 s** of the file (just after its almost silent lead-in, on the first bass note) and is cut after exactly 15 s. Nothing is applied to it.
In the film a bar n begins at `KB(n) = 0.006 + n * 1.1449`. The voices enter and widen from bar 11 (13.43 s of the file, **12.60 s** of the film) and keep growing until about 14.6 s of the file: that is the cut into the memory.
The untouched rest of the file (15.83 to 249.4 s) is for the full film; it continues from this excerpt without a joint.

## Shots (cuts on bar lines, frames 0 206 344 481 619 756 900)
| | film | bars | what happens |
|---|---|---|---|
| 1 | 0.00-3.43 | 0-3 | The nave. She walks toward us, one step per half bar; the camera draws back, she gains on it; the rose window stands over her like a halo. Eyes on the flowers, then up to the altar (a small breath), then aside; lips close. |
| 2 | 3.43-5.73 | 3-5 | Close on the prince, her veil passes before the lens, he sees her and holds out his hand. The camera draws back past the guards; the focus moves to one of them: the knight. |
| 3 | 5.73-8.02 | 5-7 | The knight. He looks down, his loose fingers close on the grip one after the other (tight at bar 6), the breath grows, he looks up again; the camera comes to the helmet. |
| 4 | 8.02-10.32 | 7-9 | She has a polite smile for the prince, blinks, her eyes go to the knight, the head follows late. Eyes fill, the lip gives way, she swallows, presses her lips together, blinks, looks down. |
| 5 | 10.32-12.60 | 9-11 | His eyes. Lower lids tremble, he will not blink; a tear gathers, leaves (11.40), slows on the cheekbone, runs on. He shuts his eyes; a golden light that is not from this place finds him. |
| 6 | 12.60-15.00 | 11- | The same eyes open in the same place on the picture, in a helmet made of a wooden bucket. The camera draws back: the girl, the meadow, the castle. She knocks twice (13.745 and 14.127, beats 1 and 2 of bar 12). Her hand opens and stays on his helmet; he laughs at her. The picture is still moving when it is cut. |

Echoes: closed eyes / opened eyes · steel helmet / wooden helmet with the same opening · both hands on the sword / both hands on a wooden sword · the gold daisy on her chain / the daisy crown · green-hazel and blue-grey eyes, chestnut hair in both ages.

## How it is made
Canvas 2D in headless Chromium, every frame a pure function of `t`. Unchanged house files: `core stage k2_base jf_base gz_face jf_flesh`. New, all with the prefix `kp`:
`kp_base` clock, cut, finish, hair masses, candles, petals, `kpLit` (figure light: multiply, warm pools, rims, `punch` keeps metal highlights) · `kp_face` the face (iris, lids, lashes, water, tear, brow, nose, lips) · `kp_cast` the princess · `kp_nave` the nave in true perspective and the guests · `kp_knight` armour, gauntlets, sword, guards · `kp_people` the prince, the princess from behind · `kp_s1 kp_s2 kp_s4 kp_s6` the shots.
People are drawn in head units (eye line y = 0, 17.5 units per cm, floor at 2690).

Look: `node tools/look.js film.html out.jpg 1.2,3.4 540` · render: `tools/pieces.sh DIR "0 1 .. 14" 4` · sound: `tools/cut_music.sh` · join: `tools/deliver.sh DIR OUT.mp4` · check: `python3 tools/check_delivery.py OUT.mp4`.

Rules learned here: everything that will be seen is drawn from the first frame of its shot (no "only if the camera is far enough": bodies popped in); the arm that knocks gets its target through the whole transform of both leaning bodies; objects that need the same blur share one sheet; figure layers carry 40 px of margin so that edge light does not stop at the border of the picture.
