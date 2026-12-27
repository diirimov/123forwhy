# THE GREAT LAFAYETTE, film V2 (60.000 s)
Deliverable: `../LAFAYETTE_FULL_V2_1080P60.mp4` (1080x1920, 60 fps, 3600 drawn frames, H.264 High, AAC 320k 48 kHz). Song: `../LAFAYETTE_V2A_ORIGINAL_GROOVE_EXTENDED.wav`, untouched. V1 (`../LAFAYETTE_FULL_V1_1080P60.mp4`, `../film_full/`) and its song stay as they are.

Order: `../BRIEF_FILM_V2.md`. Plan with every beat: `PLAN_V2.md`. The song in beats: `BEATS.md`. Rules for the painters: `PAINTERS_V2.md`, `ENGINE_GUIDE.md`.

## What is new against V1
| Time | V1 | V2 |
|---|---|---|
| 0-15 | approved | the same; corrected: wrist at the hat brim (5.3-5.6), sleeve of the cane arm (6.8-8.2), double faces when heads turn (9.1-9.35), cards in the hand (10.45-10.65), hand with the silk (14.1-14.4), fingers on the hip (14.5-15.0), dark creases on white waistcoats |
| 15-20.5 | lion walks behind the bars, blinks | cage two thirds of the picture high; the lion rises, stalks to the bars, snarls (teeth 17.50); the bride steps back, his paw strikes the bar; a red silk thrown over the lens (18.64); the house is amazed |
| 20.5-24.5 | lantern, flame, mild face | lamp flickers, spark on 20.909, the camera falls with the ember, a hole burns into the silk; fire above, applause below in one picture; the smile dies in stages in moving firelight |
| 24.5-29.1 | wide shots, figures stand | curtains tear off their rings; she throws up her arms, he pulls her away, the scenery crashes on 25.909; people vault the seats; chair, handbag, hat on the floor; their hands part, he turns back |
| 29.1-34.1 | stiff hands, a second of white smoke | grip and wrist against the lever, shoulder, second man, fists, the look at the flames; silhouette in the burning corridor; smoke with dark shapes from orange to blue |
| 34.1-39.1 | pale panorama | black foreground, one sunbeam, embers, puddles; the beam fails, hands are set again, it rises; the top hat rolls to a boot (37.273); helmets come off |
| 39.1-42.3 | five people in a row | a shaft of window light; she knows the costume, steps back, is caught by the shoulder; a man takes off his hat; watch, list, pen |
| 42.3-49.1 | he bends over the sheet | the pen stops, the drop falls on 43.182, eyes, chair, glasses that mirror the hand, the hem lifted; match cut on 46.591; he understands and goes |
| 49.1-53.2 | a hand lies in the ash | iron sheet falls, a grain of light, he stops dead (50.0), kneels, brushes; first diamond 51.05, second on the cymbal 51.364, his eyes, the whole hand, stones answer the two bells (52.273, 52.500) |
| 53.2-56.8 | two men like a mirror image | one dresses the other, the mirror shows their backs; ringed hand and bare hand side by side; the picture of 14 s again, this time the light goes to the man behind the curtain |
| 56.8-60 | bow, curtain | they bow together (57.727), the cape is thrown over the double (58.636), nobody is there; the hat comes to the lens and gives back the first frame |

Captions: one thought at a time, 2.0 to 2.9 s after the opening. No voice after the opening line. Stage sounds are made in `tools/mix.py`, about 20 dB under the song (`audio/mix_report.txt`).

History: Edinburgh, Empire Palace Theatre, 9 May 1911. The first body taken for Lafayette was that of his double; his own was found days later and known by the rings. Gestures, faces, the meetings of the two men and the way things were found are dramatised. The dead are covered, whole and still; nobody is shown burning, the lion is not hurt.

## Code
V1 code plus one file per sequence: `src/li3.js` (lion, silk), `bu3.js` (spark, stage fire), `au3.js` (house), `bs3.js` (backstage, smoke), `ru3.js` (ruin), `id3.js` (friends), `lw3.js` (lawyer), `rb3.js` (rings), `dr3.js` (smile to fear, dressing room), `th3.js` (end). `v2_cut.js` takes the V1 shots after 15 s out of the table, `v2_fill.js` shows V1 wherever a new shot is missing.
See a picture: `tools/see.sh ALL out.jpg "17.5,51.4"` (at most four browsers at a time).

Rebuild: `export NODE_PATH=$(npm root -g)`; `python3 tools/make_beats.py`; `python3 tools/mix.py`; `bash tools/render_segments.sh film.html 3600 render 48` (about 25 minutes on 4 cores); `bash tools/deliver.sh render`; `python3 tools/qc_film.py ../LAFAYETTE_FULL_V2_1080P60.mp4`.
