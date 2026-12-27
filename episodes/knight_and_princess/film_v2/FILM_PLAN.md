# THE KNIGHT AND THE PRINCESS · opening preview V2, 15.000 s

Built on V1 (`../film`, untouched). The order is in `../BRIEF_V2.md`.

## Music
Supplied file only: *Golden Brown* (The Stranglers), ending looped, slowed and reverb, 249.4 s. 3/4, bar 1.1449 s (beat 0.3816 s), one loop = 24 bars = 27.478 s.
V1 began at 0.830 s. V2 begins at **5.3967 s** of the file (sample 237993) and is exactly 15 s; nothing is applied to it.
Why there: the highest sung notes of the loop (C5 to E5) lie in file bars 15 and 16, right after the quietest bar for the voices (bar 14), and the voices widen again from about 18.7 s. With this start the quiet bar falls on the closing eyes, the high entrance (18.00 s of the file) on the cut into the childhood (12.60 s of the film) and the swell on the moment the meadow opens (13.2 to 13.4 s).
Limit: the recording is a loop with nearly the same tonal balance everywhere, so the excerpt can be higher in melody and more open, but not a different mix. The reference video was not attached, so the passage could not be compared with it.
In the film a bar n begins at `KB(n) = 0.013 + n * 1.1449`; film bar n = file bar n + 4.

## Shots (cuts at frames 0 206 344 481 619 756 900)
| | film | what happens |
|---|---|---|
| 1 | 0.00-3.43 | The nave. She walks: a planted foot every half bar, the body rises over the standing leg and comes down on the new one, hips against shoulders, knee and shin in the cloth, a slipper under the hem; veil, hair, sleeves and flowers follow late; her fingers shift on the stems. 21 different guests who watch, whisper, dab an eye. Shafts in haze, coloured glass on floor and dress. |
| 2 | 3.43-5.73 | Close on the prince: finds her, a breath, the smile starts in the eyes, weight and arm go to her, the hand opens finger by finger. Her veil passes the lens. The camera draws back past guards who breathe and look about; the focus goes to the knight; his eyes go to her. |
| 3 | 5.73-8.02 | He watches; the breath nobody should see (left shoulder first); the fingers close one after the other, one hand before the other; he holds it and trembles; the head goes down; he makes himself look again. |
| 4 | 8.02-10.32 | Her wedding smile; the eyes leave, the head follows; a breath; for a moment she almost smiles at him; it breaks, the lip trembles, she swallows, presses her lips, blinks, holds on. |
| 5 | 10.32-12.60 | Only his eyes in the slit. Water gathers along the lid, swells over it (from 10.8), hangs as a bead, lets go (11.45), is held by the skin (11.75), runs on and spreads on the steel edge (12.2). One tear. He closes his eyes and keeps them closed; a warm light finds him. |
| 6 | 12.60-15.00 | The same slit in planks, the same closed eyes; they open. The camera draws back into golden hour. She knocks twice (13.371 and 13.752, a beat apart). He stays a knight, looks at her, pushes the visor up; still stern, then only a boy. Her hand has gone to her heart; she laughs without a sound and leans to him. |

Echoes: the man's visor stays shut, the boy opens his · same slit in steel and wood · eyes closed / eyes opened · plume and goose feather · both hands on the sword · the gold daisy on her chain / the daisy crown · her hand on her heart.

## Files (new or rebuilt in V2)
`kp_knight` closed visor, plume, gauntlets with three joints a finger, leaning upper body · `kv_eyes` eyes seen from a hand's breadth, the tear, skin relief, soft beams · `kv_prince` one articulated hand for everybody, the prince · `kp_cast` the walk · `kp_nave`, `kw_guests` nave, beams, glass, guests · `kw_land` the landscape · `kv_kids` wooden visor (turned in space), children's arms, their acting, shot 6 · `kp_s1 kp_s2 kp_s4` the shots · `kp_base` clock, motion blur (`KMB`: 3 to 6 pictures a frame where camera or hands are fast).
`PAINTERS.md` the rules the landscape and the guests were painted to. Lab pages in `lab/`.

Look: `node tools/look.js film.html out.jpg 1.2,3.4 540` · one window at several times: `node tools/crop.js film.html out.jpg "13.3,13.4" "x,y,w,h"` · render: `tools/pieces.sh DIR "0 1 .. 14" 4` · sound: `tools/cut_music.sh` · join: `tools/deliver.sh DIR OUT.mp4` · check: `python3 tools/check_delivery.py OUT.mp4`.

Rules learned here: the body is highest over the standing leg, and the knee that shows is the other one; what hangs is given the past position of what it hangs from, never a wave of its own only; a forearm that folds over its own sleeve is drawn once more from the elbow on; a shadow behind a mask needs the mask's holes; petals before a face read as spots; at a match cut compare lash lines and brows, not only pupils.
