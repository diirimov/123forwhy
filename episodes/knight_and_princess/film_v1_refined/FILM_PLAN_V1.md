# THE KNIGHT AND THE PRINCESS · the full film, 60.000 s, 1080x1920, 60 fps

The order is in `../BRIEF_FULL.md`. Built on the approved opening V2 (`../film_v2`, untouched). No narration, no text.

## Sound
The supplied recording runs on without a break: 60.000 s from 5.3967 s of the file (sample 237993), nothing applied to it but the last 6 ms (so the file does not click). Effects lie about 20 dB under it, made in `tools/sound.py` from noise and damped modes: steps, armour, grass, cloth, wood, steel. No voices, booms or whooshes.
The song is a loop of 24 bars of 3 beats (27.478 s). Film bar n begins at `KB(n) = 0.013 + n * 1.144915`. Bars 41 to 44 are the quietest of the minute (the last night); bar 48 is the strongest accent (she comes down the aisle); the high sung notes return at bar 35 (her head on his shoulder); bar 52 is the black.
The two taps: wood 13.752 / 13.943 and 24.056 / 24.247, steel 56.114 / 56.305: the first beat of a bar and the eighth after it, every time.

## Shots (every cut on a beat)
| film | what happens |
|---|---|
| 0.00-14.90 | The wedding and the wooden helmet: V2 with small refinements: hips further over the standing foot, shoulders against hips, hair, veil, sleeves and hem later and wider; his fingers open a little before they close one by one, a deeper breath held back; a trace of tension in the lower lids. |
| 14.90 | Her hand takes his and pulls. |
| 15.66 | They run, a foot on every beat, the ground as fast as the standing foot. She looks back at him. His visor falls (17.55), a toe catches, the body pitches forward, two hops to save himself; she is pulled round and stops. |
| 18.33 | She sets the helmet straight, opens the visor, both laugh. |
| 20.62 | Under the old oak he kneels with the wooden sword; she lifts a crown of flowers over the helmet. |
| 22.91 | Close: two knocks (24.056, 24.247), he opens the visor and smiles. |
| 25.20 | Two little fingers. While they hold, the year turns (summer, autumn, winter, spring) and the hands and sleeves grow up. |
| 28.64 | The yard: two blows on the straw man; the sword starts beside his head, never before his face; he sees her on the balcony; the third goes into the air. |
| 30.16 | She laughs behind her hand. 31.31 He has been seen. |
| 32.07 | The garden at dusk; their hands brush. 33.22 They start back, wait; then hers lies in his. |
| 34.36 | The lake. 36.65 A daisy behind his ear, laughter. 38.94 Her head on his shoulder; both close their eyes. |
| 41.23 | The throne room, she very small in it. 42.38 The king and the deed with two seals. 43.14 The other prince offers his hand, seen past her shoulder. |
| 43.90 | Her face; one hand holds the other until it hurts; her eyes search and find. |
| 45.05 | The guard beside the throne. 45.81 He lowers his head. |
| 46.96 | The gallery by night; he lifts the helmet over his head and takes it under his arm; she comes. 48.10 The two in profile before the moon (`fk_prof`): her hand on his cheek, his on hers, forehead to forehead. |
| 50.39 | The fingertips. Her hand stops where the ring will find it (match cut). |
| 51.53 | The ring. 52.68 The steel hand closes on the sword. |
| 53.44 | They come down the aisle, the guests are glad. 54.97 Past his post; her eyes go to him. |
| 55.73 | Tap. Tap. 56.50 The meadow, one beat long, the same two knocks. |
| 56.88 | His eyes open wide, almost smile. 57.64 She walks away with the other; he stays. |
| 58.40 | His eyes; one tear. 59.55 Black. |

## Files
`fk_fig` a skeleton in space for every age, cloth lofted round it, gaits with planted feet · `fk_cast` hair, heads, clothes, armour, `drawFig` · `fk_cam`, `fk_act` camera of the sets, clock `FT`, contact points between people, hands seen close · `fk_prof` the two heads in true profile · `fs_child fs_young fs_cold fs_end` the scenes · sets: `fa_meadow fa_tree fa_season`, `fb_court fb_garden fb_lake`, `fd_hall fd_night fd_aisle` (interface in `SETS.md`) · everything else from V2.
Look: `node tools/look.js film.html out.jpg 1.2,3.4 540` · `tools/crop.js` one window at several times · `tools/pieces.sh DIR "0 1 .. 59" 4` · `tools/onion.sh` frames out of rendered pieces · `python3 tools/sound.py DIR` · `tools/deliver.sh DIR MIX.wav OUT.mp4 SILENT.mp4` · `python3 tools/check_film.py OUT.mp4 MIX.wav MUSIC.wav`.

## Checked
All 3600 frames decoded and measured (`check_film.py`: cuts on their beats, no frozen frame, no single-frame pop, black only from bar 52, sound at offset 0; its one remaining flag, frame 3411, is the glow that ends the memory of the meadow and is meant); the whole minute looked at in quarter seconds and every contact close. Two outside reviews of the first full draft; their list (hands that grip, the trip, the helmet, the kneel, the laugh, the proposal, the goodbye, the taps) was worked through. Judged from frames and measurements: nobody here has watched it in real time or heard it.
