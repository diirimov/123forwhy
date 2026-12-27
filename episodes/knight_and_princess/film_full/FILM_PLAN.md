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
| 1 | 0.00-3.43 | The nave. She walks: a planted foot every half bar, the body rises over the standing leg and comes down on the new one, hips against shoulders, knee and shin in the cloth, a slipper under the hem; veil, hair, sleeves and flowers follow late; her fingers shift on the stems. Composed at first; about 2.3 s it slips. 20 different guests who watch, whisper, cross themselves; two children. Shafts in haze, coloured glass on floor and dress. |
| 2 | 3.43-5.73 | Close on the prince, already looking at her, the smile spreads; weight and arm go to her, the hand opens finger by finger. Her hand comes from behind her veil and lies down in his (4.45). The camera draws back past guards who breathe and look about; the focus leaves the couple for the knight; his eyes go to her, then his head. |
| 3 | 5.73-8.02 | The same altar, a step nearer; the couple out of focus behind him. The camera stands still: the breath nobody should see (left shoulder first), the fingers close one after the other, one hand before the other (6.1 to 6.7), he holds it and trembles, the head goes down (6.75 to 7.1) and stays. The eyes come up first, then the head; only now the camera comes nearer. |
| 4 | 8.02-10.32 | Her wedding smile; the eyes leave (8.34), the head follows; a breath; she almost smiles at him, one corner first, held until 9.36; it breaks from the mouth upward, the lower lip trembles, she swallows, rolls her lips in and does not look away. |
| 5 | 10.32-12.60 | Only his eyes in the slit, on her. Water stands along the lid, swells over one place, spills over the rim as a bead (from 10.6), lets go (11.24), is held by the skin (11.5 to 11.7), runs on, flattens on the steel (11.95). One tear. The lids give way, he fights them open once, they close (12.04), squeeze, stay closed in the dark; from 12.25 a warm light finds him. |
| 6 | 12.60-15.00 | The same slit in planks, the same closed eyes; they open slowly. The camera draws back into golden hour. She winds up and knocks twice (13.752, the first beat of bar 12, and the eighth after it, 13.943). He squeezes his eyes shut, opens them wide, looks at her, turns, pushes the visor up; still stern, then only a boy. Her hand has gone to her heart; she laughs without a sound and leans to him from the waist. |

Echoes: the man's visor stays shut, the boy opens his · same slit in steel and wood · eyes closed / eyes opened · plume and goose feather · both hands on the sword · the gold daisy on her chain / the daisy crown · her hand on her heart.

## Files (new or rebuilt in V2)
`kp_knight` closed visor, plume, gauntlets with three joints a finger, leaning upper body · `kv_eyes` eyes seen from a hand's breadth, the tear, skin relief, soft beams · `kv_prince` one articulated hand for everybody, the prince · `kp_cast` the walk · `kp_nave`, `kw_guests` nave, beams, glass, guests · `kw_land` the landscape · `kv_kids` wooden visor (turned in space), children's arms, their acting, shot 6 · `kp_s1 kp_s2 kp_s4` the shots · `kp_base` clock, motion blur (`KMB`: 3 to 12 pictures a frame where camera or hands are fast).
`PAINTERS.md` the rules the landscape and the guests were painted to. Lab pages in `lab/`.

Look: `node tools/look.js film.html out.jpg 1.2,3.4 540` · one window at several times: `node tools/crop.js film.html out.jpg "13.3,13.4" "x,y,w,h"` · render: `tools/pieces.sh DIR "0 1 .. 14" 4` · sound: `tools/cut_music.sh` · join: `tools/deliver.sh DIR OUT.mp4` · check: `python3 tools/check_delivery.py OUT.mp4`.

Rules learned here: the body is highest over the standing leg, and the knee that shows is the other one; what hangs is given the past position of what it hangs from, never a wave of its own only; a forearm that folds over its own sleeve is drawn once more from the elbow on; a shadow behind a mask needs the mask's holes; petals before a face read as spots; at a match cut compare lash lines and brows, not only pupils; water has no outline, it only shows by what it reflects, and one drop must be one shape from the first bead to the last smear; hold the camera until the acting is over, then move; a person who leans bends at the waist and leaves the hem where it is; a rolled sleeve that ends well above the elbow keeps a bent arm whole; two people in one place need one background on both sides of a cut.
