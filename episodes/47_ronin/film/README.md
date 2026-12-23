# THE 47 RONIN: film

Status: **opening preview 0:00–0:15 only.** 15–60 s waits for approval.

- `film.html` + `src/`: deterministic canvas film (`window.renderFrame(t)`), 1080×1920 at 60 fps.
- Render: `bash tools/render_segments.sh film.html 900 OUT 12`, then concat with `assets/voice/PREVIEW_MIX.wav`.
- Voice and mix: `python3 tools/narration_mix.py RAW_VOICE.wav ../music/full/47_RONIN_MUSIC_FINAL.wav assets/voice` (also writes `src/rn_narr.js`).
- Character sheet: `lab/sheet.html`; `lab/heads.html`, `lab/body.html`, `lab/street.html` are test pages.

## Files
| file | what |
|---|---|
| `core, stage, k2_base, bd5_hands, gs_hand3, gz_face, gz_lock` | house engine, unchanged from Gelastic Seizures V2 (face rig from the Tetanus / Kuru / Jake Leg line) |
| `rn_head`, `rn_body`, `rn_act` | cast, Edo hair and costume, 3-D skeleton in a perspective camera, pose blending |
| `rn_street`, `rn_march` | snowy Edo street; a column of exactly 47 men with their own step phase |
| `rn_castle` | the Great Pine Corridor |
| `rn_close`, `rn_shots`, `rn_title`, `rn_caps` | the shots, the cut, title, captions |

## Cut (138 BPM, beat = 0.43478 s)
| time | beat | shot |
|---|---|---|
| 0.00 | 0 | Oishi's eyes; flake lands 0.52, eyes narrow, breath |
| 1.30 | 3 | sandal; contact at 1.739 (bar 2 downbeat) |
| 2.17 | 5 | hand on the hilt; clamps at 2.609 |
| 3.04 | 7 | pull-back to the whole column; title 5.217, RONIN 5.652 |
| 7.83 | 18 | a blade crosses the lens |
| 8.26 | 19 | Edo Castle; close-up of Asano 9.565 |
| 10.43 | 24 | draw; cut lands 10.870; seized 11.739 and 12.174 |
| 13.04 | 30 | Asano held: rage, realization, fear |
| 14.35 | 33 | the sentence is opened; scroll snaps at 14.783 |

## History notes
- 14th day, 3rd month, Genroku 14 (21 April 1701), Great Pine Corridor. Kira was only lightly wounded, so the film shows the hat struck off and no blood. Kajikawa Yosobei seized Asano. Asano was sentenced to seppuku the same day.
- The black-and-white zigzag raid coats are the image fixed by theatre and prints, used here for recognition; the real men wore mixed, mostly dark clothing.
- For 15–60 s: 47 took part, 46 were sentenced (Terasaka Kichiemon was not). The raid's date is given as 30 or 31 January 1703 in different sources.

## Fonts
Cinzel, Inter, Cormorant Garamond, Yuji Boku (SIL OFL; licence in `assets/fonts`).
