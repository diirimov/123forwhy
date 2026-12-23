# THE 47 RONIN: film

Status: **full film V1, 60 s:** `47_RONIN_FULL_V1_1080P60.mp4`. The approved 15 s preview is kept beside it, unchanged.

- `film.html` + `src/`: deterministic canvas film (`window.renderFrame(t)`), 1080×1920 at 60 fps.
- Render: `bash tools/render_segments.sh film.html 3600 OUT 60`, then concat and re-encode with the full mix (x264 slow, crf 17, maxrate 12M; tag bt709 without converting the matrix, as in the approved preview).
- Full mix: `python3 tools/full_mix.py ../music/full/47_RONIN_MUSIC_FINAL.wav assets/voice/PREVIEW_MIX.wav OUT.wav`. It differs from the approved soundtrack only at 0.58–5.20 s (narration and its duck).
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

| `rn_sets`, `rn_fight` | rooms, snow court, gates, graves; the clan, Kira's guards, families; sword stances and running |
| `rn_fall`, `rn_wait`, `rn_raid`, `rn_grave` | 0:15.65–1:00, one file per act |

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
| 15.65 | 36 | Asano in white; 16.52 his hands, a petal lands 16.957 |
| 17.39 | 40 | Kira, bandaged, recovering |
| 18.70 | 43 | the news reaches Ako; the samurai's faces 20.00 |
| 20.87 | 48 | banners lowered; 22.17 the empty corridor |
| 23.04 | 53 | they leave the castle; RONIN 24.348 |
| 25.65 | 59 | the oath by lamplight; 26.74 the signatures |
| 27.83 | 64 | the garden: spring, rain 29.57, autumn 31.30, winter 33.04 (one shot) |
| 34.78 | 80 | the raid: running; 36.09 the watchman; 36.96 the gate, blows 37.39 and 37.83, bursts 38.26 |
| 39.57 | 91 | swords: contact 40.00, 40.43, 40.87; 41.30 Oishi |
| 42.17 | 97 | shadows on the screens; 43.48 the disarm, sword lands 43.913 |
| 44.35 | 102 | the storehouse; Kira found 45.00; 46.09 the light goes out |
| 46.96 | 108 | the dawn walk; 48.26 Asano's grave; 50.43 the swords laid down |
| 51.74 | 119 | men in white; 53.48 47 candles, 46 go out |
| 55.65 | 128 | Oishi's eyes again; 56.96 Sengakuji, end title |

## History notes
- 14th day, 3rd month, Genroku 14 (21 April 1701), Great Pine Corridor. Kira was only lightly wounded, so the film shows the hat struck off and no blood. Kajikawa Yosobei seized Asano. Asano was sentenced to seppuku the same day.
- The black-and-white zigzag raid coats are the image fixed by theatre and prints, used here for recognition; the real men wore mixed, mostly dark clothing.
- 47 took part, 46 were sentenced to seppuku (March 1703 in most sources); Terasaka Kichiemon, the 47th, was not. Why is debated, so the film only says he was spared. The raid's date is given as 30 or 31 January 1703, so the caption says JANUARY 1703.
- Kira was found hiding in a storehouse and known by the scar from 1701. His death and the seppuku are never shown.
- Invented for staging: the garden, the signing scene's layout, the individual duels, the row of swords.

## Credit required when posting
Speech Commands dataset, Pete Warden / Google, CC BY 4.0 (voices in the soundtrack).

## Fonts
Cinzel, Inter, Cormorant Garamond, Yuji Boku (SIL OFL; licence in `assets/fonts`).
