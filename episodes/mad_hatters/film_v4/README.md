# The Mad Hatters — film V3 (the full 60 s film)

**Delivered:** `../MAD_HATTERS_FINAL_1080P60.mp4`, 0–60.000 s (3600 frames), 1080×1920, 60/1 fps CFR, H.264 High
yuv420p, AAC 320k 48 kHz. Specs measured on the encoded file are listed under *Verified* below.

**Audio:** the approved `music/full/MAD_HATTERS_FINAL.wav` (untouched), plus the single narration line under the
opening (Kokoro `bm_george`, 4 dB duck; `FILM_MIX.wav` is the same as in V2), plus the SFX stem (`sfx/SFX_STEM.wav`,
`tools/mh_sfx.py --gain-db -6`, about 15 LU under the music). The effects are synthesised and contain no voices. Past
the opening there is no narration.

V1 (`../film/`) and V2 (`../film_v2/`) are kept untouched. V3 started as a copy of V2.

## Verified (ffprobe / ebur128 on the encoded MP4)
1080×1920, r_frame_rate 60/1, avg 60/1, **3600 frames** (counted), duration 60.000 s, H.264 High yuv420p, AAC 48 kHz
stereo; **−14.0 LUFS integrated, peak −1.2 dBFS** after AAC; no black frames; 56.7 MB. The contact sheet of the
encoded file is `../MAD_HATTERS_FINAL_CONTACT_SHEET.jpg`.

## Fixes requested after V2 approval (0–16 s)
| # | Note | Change |
|---|---|---|
| 1 | 8–9 s natural movement | B3: weight transfer (pelvis shift onto the landing foot, shoulder counter-rotation), knees soften on contact, plaits, skirt and hat ribbon lag; he leans in and opens his arms with a step |
| 2 | 9–10.6 s hug | rebuilt as an embrace from behind and over the shoulder: her head beside his, cheek to cheek, eyes closed. Both elbows bend over his shoulders, the forearms go down to her hands clasped on his chest, and his hand comes up from his own shoulder to cover hers. A gentle squeeze lands on each downbeat, both of them breathe, and she looks up at 10.2 s |
| 3 | ~14 s 3/4 ear | `src/tt_face.js`: in a 3/4 view the turned-away ear is hidden and the near ear stays on the outline (before, the near ear was hidden and the far one slid onto the cheek); the far-side contour is held out so the cheek does not collapse |
| 4 | caption | "He loved his work." → "This one was / for his daughter." |

## Story and shots, 16–60 s
| Time (s) | Music | Shot | Caption |
|---|---|---|---|
| 16.56–18.18 | build | C1 factory time-lapse: seasons of work, he breathes the vapour | Every day, / he breathed it in. |
| 18.18–25.45 | body | C2 lungs and particles → C3 bloodstream → C4 x-ray head with mercury collecting in the brain → C5 a neuron misfiring on the claps | It slowly damaged / his nervous system. |
| 25.45–27.27 | symptoms | D1 ECU: threading a needle, two misses | His hands / began to shake. |
| 27.27–29.09 | | D2 the season changes in the window; the shears slip (28.18); he looks at his hand | |
| 29.09–30.91 | | D3 clock at night (the pendulum on the beat) → D4 awake on the pillow, moonlit, gripping the quilt | He couldn't sleep. |
| 30.91–32.73 | stop 32.27 | D5 fingertips at the temple, the ghost of his daughter's face fading; stillness on the stop | His memory / began to fade. |
| 32.73–34.55 | drop 2 | E1 she brings him tea; he snaps at her on the clap (33.18) | His personality / changed. |
| 34.55–37.27 | slam 36.36 | E2 the hat falls → E3 rage, the fist rises → E4 SLAM on 36.38, tools jump | |
| 37.27–40.0 | | E5 she flinches, hands over her mouth, tears → E6 regret: he stares at his own hand | He became anxious / and irritable. |
| 40.0–47.27 | street | F1 the lurching walk → F2 stutter CU → F3 suspicious looks → F4 pointing, laughing, whispering → F5 the other hatters trembling behind their workshop windows | People thought / he was drunk. · Others called / him mad. |
| 47.27–50.0 | payoff | G1 years later: dinner, rack focus from the red-ribbon hat on the shelf to them; the spoon spills. G2 ECU of the trembling spoon hand, framed exactly like the steady hand in B1 | The hands that once / made her hats... |
| 50.0–50.91 | | **G3 MATCH CUT**: B1 itself, his young steady hands tying the red ribbon (warm sheen) | |
| 50.91–53.64 | | G4 his grown daughter's hand closes over his and guides the spoon to his mouth → G5 the hat in the foreground, the two of them behind | Could no longer / feed him. |
| 53.64–56.36 | crash 54.55 | H1 the newspaper spins in and slams on the crash: "MERCURY BANNED IN HAT MAKING" | In 1941, 26 US states ended / mercury use in hat making. |
| 56.36–57.27 | final run | H2 hatters toss their hats in the air | |
| 57.27–60.0 | final hit 58.18 | H3 the night shop: the old red-ribbon hat and his pocket watch; "MAD / AS A / HATTER" slams on 58.18; the frame darkens into the loop | (title) |

Captions are 2.6–3.7 s each and never overlap; the ending captions get the longest holds (3.1 s, 2.5 s, 3.7 s,
title 2.35 s).

## New modules
- `src/mh_cast3.js`: `MH_DA` (the grown daughter, green dress, bun), `MH_H2`/`MH_H4` (the hatter in stages 2 and 4: grey, aged, stubble).
- `src/mh_kit3.js`: hand-tip helper, mercury particles, season window, wall clock, x-ray head, spoon, bowl, newspaper.
- `src/mh_shots_c.js` (C1–D5), `src/mh_shots_d.js` (E1–F5), `src/mh_shots_e.js` (G1–H3). `src/mh_main.js` adds the end title, the flashes, two crossfades and all the captions.

## Review
Stills were reviewed every 0.5 s over the whole film and every 0.3 s from 16 to 60 s, with hand crops. Fixes made
from that review: D2's hand no longer covers his face; D4's hand grips the quilt; E1 and G4 arms now come from the
shoulders (they used to be tubes from the frame corners); E5's hands are over her mouth; the E4 slam was moved above the
caption band; F5 got pavement, kerb, cobbles, window light and a passing lamp; the crossfade flashes are softer; the
window leaves are no longer black.

## Rebuild
```bash
cd episodes/mad_hatters/film_v3
python3 tools/mh_sfx.py --gain-db -6                    # sfx/SFX_STEM.wav + sfx/FILM_MIX_SFX.wav
bash tools/render_segments.sh film.html 3600 /tmp/render 8
ffmpeg -f concat -safe 0 -i /tmp/render/list.txt -i sfx/FILM_MIX_SFX.wav -map 0:v -map 1:a -c:v libx264 -preset slower \
  -crf 19 -maxrate 10M -bufsize 20M -pix_fmt yuv420p -profile:v high -level 4.2 -r 60 -c:a aac -b:a 320k -ar 48000 \
  -movflags +faststart ../MAD_HATTERS_FINAL_1080P60.mp4
bash tools/qc.sh ../MAD_HATTERS_FINAL_1080P60.mp4
```

## History notes
Hat makers used mercury nitrate to turn fur into felt ("carroting"), and the vapour was inhaled for years. Chronic
mercury poisoning (erethism) caused tremor ("hatter's shakes"), insomnia, irritability, shyness and memory problems,
and people mistook the sufferers for drunks. Danbury, Connecticut was the US hat capital. In December 1941 the US
Public Health Service and 26 states agreed to end mercury use in felt making (the newspaper in the film is a
dramatisation). The family is fictional.
