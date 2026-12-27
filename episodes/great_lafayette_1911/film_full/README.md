# THE GREAT LAFAYETTE, the full film (60.000 s)
Deliverable: `../LAFAYETTE_FULL_V1_1080P60.mp4` (1080x1920, 60 fps, 3600 frames, H.264 High, AAC 320k 48 kHz). The approved opening preview stays untouched in `../film/` and `../LAFAYETTE_OPENING_PREVIEW_15S_1080P60.mp4`.

The clock is the song: 132 BPM, `bt(n)` = beat n from 0.000. Every shot, its beats and its painter: `FILM_PLAN.md`. The client's brief: `../BRIEF_FULL.md`.

## What changed in the approved opening (client's list)
| Time | Change |
|---|---|
| 2.8-4.0 | The second body is fully lit from its first frame on TWICE., both bodies fill the picture, bare hand and ringed hand larger |
| 4.0-7.0 | Walk made of planted steps, evening shoes with soles, weight transfer, a bow with anticipation and momentum |
| 6.8-8.2 | The cape is simulated cloth: follows the arm, whips, collapses |
| 11.4-11.8 | Clapping rebuilt: elbows at the body, palms that meet, everybody at another moment |
| 13.2-14.1 | Hand rebuilt: proportions, thumb, a real snap; two separate rings |
| 14.1-15.0 | The magician performs in front, an identical man without rings watches for half a second from behind the curtain |

## The story after 15 s
| Time | Music | Picture | Caption |
|---|---|---|---|
| 15.0-20.5 | hit 18.64 | The Lion's Bride: the set, the lion's eyes, the bride led to the cage, the lion against the bars, the house holds its breath | THE LION'S BRIDE |
| 20.5-24.1 | | A lantern above the stage sparks, the house laughs, the first flame, his smile goes | SOMETHING WENT WRONG |
| 24.1-29.1 | hits 24.09, 25.91 | The fire takes the drapes, a border crashes down, faces change, he protects the bride | THE FIRE WAS REAL |
| 29.1-34.1 | door on the beats; bass climbs from 33.18 | The audience gets out; a locked door; two performers carry each other; he goes into the smoke | TRAPPED BACKSTAGE |
| 34.1-38.2 | | Cold morning, firemen, a covered man in the famous costume | THEY FOUND HIM |
| 38.2-42.3 | brass blows from 40.45 | Friends recognise the costume; the lawyer goes through the belongings | HIS FRIENDS IDENTIFIED HIM |
| 42.3-45.9 | | The lawyer stops, bends down, narrows his eyes; the hand under the sheet | BUT SOMETHING WAS MISSING |
| 45.9-49.1 | blows 45.91, 46.28, 46.59; chorus 47.73 | The ring close-up of the opening, match cut to the same hand, bare | NO RINGS. |
| 49.1-53.2 | | Firemen lift a beam; light; a hand with two diamond rings | THEY FOUND HIM AGAIN |
| 53.2-56.8 | | Before the fire: two identical men; the hidden double seen from his side | THE FIRST WAS HIS DOUBLE |
| 56.8-60.0 | hit 58.64, snap 59.55 | The last bow, the double beside him, the curtains close; he rises behind his hat into the first frame of the film | HIS FINAL ILLUSION |

History: Edinburgh, Empire Palace Theatre, 9 May 1911, "The Lion's Bride"; an electric lantern set the scenery on fire. The audience was saved; people of the stage died, among them Sigmund Neuberger, "The Great Lafayette". The first body taken for his was that of his double; his own was found days later and known by the rings. Meetings of the two men, faces and gestures are dramatised; the fire was an accident. The dead are covered, whole and still.

Sound: the approved song (`../LAFAYETTE_V2_FULL_60S.wav`), untouched, plus quiet stage sounds made in `tools/mix.py` (about 20 dB under it; list in `audio/mix_report.txt`). No voice after the opening line.

Rebuild: `export NODE_PATH=$(npm root -g)`; `python3 tools/mix.py`; `bash tools/render_segments.sh film.html 3600 render 48`; `bash tools/deliver.sh render`; check with `python3 tools/qc_film.py ../LAFAYETTE_FULL_V1_1080P60.mp4`.

New shared code worth keeping: `laWalk` (steps as contacts), `jfShoe` / `jfFeet`, `laCapeGrid` and `thCapeSim` (cloth), men's profile in `sy_head.js`, `hdBig` (close hand), `liLion` (lion), `ruMan` (firemen), the lights dawn / cold / bulbs / murk in `la_base.js`.
