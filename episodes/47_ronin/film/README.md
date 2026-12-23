# THE 47 RONIN: film

Status: **full film V2, 60 s:** `47_RONIN_FULL_V2_1080P60.mp4`. V1 and the approved 15 s preview are kept beside it, unchanged. V2 keeps the opening (0:00–0:08), soundtrack, narration, sentencing, oath, screen shadows, candles, cemetery and title of V1, and restages the rest.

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
| `rn_close`, `rn_shots`, `rn_title`, `rn_caps` | the opening shots, title, captions |
| `rn_sets`, `rn_fight` | rooms, snow court, gates, graves; the clan, Kira's guards, families; sword stances and running |
| `rn_fall`, `rn_wait`, `rn_raid`, `rn_grave` | V1 staging, one file per act; V2 still uses parts of each |
| `rn_side` | the drawn profile head |
| `rn_v2` | V2 kit: side-view figures, tracked walks, footprints, spray, near foreground |
| `rn_v2palace`, `rn_v2loss`, `rn_v2year`, `rn_v2raid`, `rn_v2end` | the V2 shots, one file per act |
| `rn_cut` | the V2 cut list from 8.26 s, in beats |

## Cut (138 BPM, beat = 0.43478 s)
| time | beat | shot |
|---|---|---|
| 0.00 | 0 | Oishi's eyes; flake lands 0.52, eyes narrow, breath |
| 1.30 | 3 | sandal; contact at 1.739 (bar 2 downbeat) |
| 2.17 | 5 | hand on the hilt; clamps at 2.609 |
| 3.04 | 7 | pull-back to the whole column; title 5.217, RONIN 5.652 |
| 7.83 | 18 | a blade crosses the lens |
| 8.26 | 19 | Edo Castle |
| 9.13 | 21 | over Asano's shoulder: Lord Kira |
| 9.78 | 22.5 | the hand goes to the hilt |
| 10.43 | 24 | the cut, from the side |
| 11.74 | 27 | the guards seize him, seen past Kira |
| 13.04 | 30 | Asano held |
| 14.35 | 33 | the sentence, under the cherry tree |
| 15.65 | 36 | the white robe; 38 his hands, a petal |
| 17.39 | 40 | Kira recovering |
| 18.48 | 42.5 | a retainer reads the order; 45 trembling fingers; 46.5 the row |
| 20.87 | 48 | banners lowered; 51 the helmet left behind |
| 23.04 | 53 | families leave; 55 the gates close; RONIN |
| 25.65 | 59 | the oath by lamplight |
| 27.83 | 64 | spring: walking under the cherries |
| 29.57 | 68 | summer: sword practice in the rain |
| 31.30 | 72 | autumn: the leaf on the pond, the veranda |
| 33.04 | 76 | winter: headband, coat, hilt, breath |
| 34.78 | 80 | the raid: feet in the snow; 82 along the wall |
| 36.09 | 83 | the watchmen; 84.25 the eye at the gap |
| 36.96 | 85 | the mallet; 87 the gate bursts; 90 over the wall |
| 39.57 | 91 | swords; 95 Oishi goes through |
| 42.17 | 97 | shadows on the screens |
| 43.48 | 100 | the disarm |
| 44.35 | 102 | the storehouse door opens; 104.5 Kira found |
| 46.09 | 106 | Oishi silent; the light goes out |
| 46.96 | 108 | the walk through the pines |
| 48.26 | 111 | the bow at the grave; 113.5 they rise |
| 50.43 | 116 | a sword held, set down, let go |
| 51.74 | 119 | men in white; 121 the boy and Horibe |
| 53.48 | 123 | 47 candles, 46 go out |
| 55.65 | 128 | Oishi's eyes again |
| 56.96 | 131 | Sengakuji, end title |

## History notes
- 14th day, 3rd month, Genroku 14 (21 April 1701), Great Pine Corridor. Kira was only lightly wounded, so the film shows the hat struck off and no blood. Kajikawa Yosobei seized Asano. Asano was sentenced to seppuku the same day.
- The black-and-white zigzag raid coats are the image fixed by theatre and prints, used here for recognition; the real men wore mixed, mostly dark clothing.
- 47 took part, 46 were sentenced to seppuku (March 1703 in most sources); Terasaka Kichiemon, the 47th, was not. Why is debated, so the film only says he was spared. The raid's date is given as 30 or 31 January 1703, so the caption says JANUARY 1703.
- Kira was found hiding in a storehouse and known by the scar from 1701. His death and the seppuku are never shown.
- The men were held in four separate houses: Oishi with Horibe Yahei, Hara, Onodera, Kataoka, Akabane and Muramatsu; his son Chikara apart from him, with Horibe Yasubei. The two halves of the 51.74 shot follow that.
- Invented for staging: the seasons, the signing scene's layout, the farewell at the castle, the individual duels, the row of swords.

## Credit required when posting
Speech Commands dataset, Pete Warden / Google, CC BY 4.0 (voices in the soundtrack).

## Fonts
Cinzel, Inter, Cormorant Garamond, Yuji Boku (SIL OFL; licence in `assets/fonts`).
