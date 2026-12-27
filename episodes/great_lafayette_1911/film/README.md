# THE GREAT LAFAYETTE — opening preview (0.0-15.0 s)
Deliverable: `../LAFAYETTE_OPENING_PREVIEW_15S_1080P60.mp4` (1080x1920, 60 fps, 900 frames, H.264 High, AAC 320k). It is an excerpt: the last frame is cut while the curtain swings and the song plays on.

The clock is the song: 132 BPM, beat 0.4545 s, `bt(n)` = beat n from 0.000, the drop is `bt(9)` = 4.091 s.

| Time | Music / words | Picture | Text |
|---|---|---|---|
| 0.00-1.36 | "In nineteen eleven, a magician" | The magician behind his upturned top hat, two diamonds on his hand, a burning curtain behind him, the fire in his eyes | 1911 — SCOTLAND |
| 1.36-2.27 | "died in a theater" | Out of the flames: the whole theatre burns, he turns to the fire | a magician died in a theater |
| 2.27-2.73 | "fire." | The house in panic | fire. |
| 2.73-3.64 | "They found his body" | A covered body in a cone of light, a hand slips out: no rings | They found his body |
| 3.64-4.09 | "twice." (beat 8) | The second light: a second body; two rings on its hand | TWICE. |
| 4.09-6.82 | the drop | The curtain bursts open, he walks out of the light, spins the cane, bows | THE GREAT LAFAYETTE |
| 6.82-8.18 | claps 7.27; 7.73 | The hat flies, the cape closes, smoke: he is gone; the empty cape falls | |
| 8.18-9.55 | clap 9.09 | The same smoke rises in the audience: he stands behind them | A MASTER OF ILLUSION |
| 9.55-10.45 | kicks and claps | His feet and the cane | |
| 10.45-11.36 | horns | Cane and cards | |
| 11.36-11.82 | | A box applauds; one old lady is uneasy | |
| 11.82-13.18 | clap 12.73 | The smile stays when the eyes have stopped; his hand sets the hat | |
| 13.18-14.09 | snap 13.636 | The two rings, a snap of the fingers | REMEMBER HIS RINGS. |
| 14.09-15.00 | clap 14.55 | Backstage: another man with the same hat and moustache, no rings; the curtain swings | |

History: Sigmund Neuberger, "The Great Lafayette", died in the fire of the Empire Palace Theatre, Edinburgh, on 9 May 1911. The body first taken for his was that of his double; his own was found later and recognised by his rings. The dead are shown covered and with restraint.

Sound: the first 15 s of `../LAFAYETTE_V2_FULL_60S.wav`, untouched, plus very quiet stage sounds (`tools/mix.py`, list in `audio/mix_report.txt`; alone about 19 dB under the song).

Code: engine and people from the SYPHILIS film (`sy_*`, `jf_*`, `gz_*`, `gs_*`, `ds_*`), fire from THE BURNING MEN (`bm_*`); new: `la_*` (the magician, his hat, cape, cane, rings, close-ups, text), `th_*` (the theatre and the stage), `au_*` (the house), `bu_*` (the theatre on fire), `hd_*` (bodies, feet, rings, the double). `FILM_PLAN.md`, `ENGINE_GUIDE.md`, `PAINTERS.md` hold the rules.

Rebuild: `export NODE_PATH=$(npm root -g)`; `python3 tools/mix.py`; `bash tools/render_segments.sh film.html 900 render 12`; `bash tools/deliver.sh render`; check with `python3 tools/qc_film.py ../LAFAYETTE_OPENING_PREVIEW_15S_1080P60.mp4`.
