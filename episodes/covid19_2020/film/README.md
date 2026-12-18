# COVID-19 — The Year the World Stopped · film (opening preview, 0–15.4 s)

Status: **opening preview for approval** (2026-12-18). Per the brief, the remaining 45 s wait until the user approves
this opening visual direction.

## Deliverables

| File | What |
|---|---|
| `../COVID19_OPENING_PREVIEW_15S_1080P60.mp4` | the first 15.4 s (924 frames) of the film: picture, narration, captions, SFX, locked music |
| `../music/full/COVID19_LOCKDOWN_GROOVE_FINAL.wav` | the approved, locked 60 s soundtrack (unchanged) |
| `../COMPARISON_FRAMES.jpg` | new frames side by side with frames of the delivered KURU V3, TETANUS V4 and BLACK DEATH films |
| `SUBTITLE_TIMING_REPORT.md` / `.csv` | caption timing against the house rules |

Specs (measured on the encoded file): see **QC** below.

## How the opening is built

The film is the Hantavirus V2 / Tetanus V4 canvas stack (headless Chromium, `covid.html`), with a new cast and new
sets:

- `src/cv_cast.js`: Maya (about 34, warm brown eyes, dark brown wavy hair, rust cardigan), Lily (8, lilac pyjamas,
  bunches, a stuffed bunny), the two café friends, PPE doctors, the young woman with the mask, and a seeded generator
  for passers-by (`cvPerson(seed)`: sex, age, build, skin, hair, clothes, bags, phones, so no two extras match).
- `src/cv_city.js`: the 2020 street projector (`cvCam`/`cvP`), a street with three depth layers of buildings,
  shop fronts, shutters, traffic lights, cars, buses, cyclists, pigeons and weather. It has no flags, no landmarks and
  no country.
- `src/cv_world.js`: the kitchen, the café, the school gate, the supermarket shelves, the airport board, the shop
  shutter, the news TV and the globe.
- `src/cv_shots_open.js`: the 18 shots of 0–15.4 s. `src/cv_main.js`: the driver, the COVID-19 title and the captions.

The colour arc follows the brief. The night opening is blue with ambulance-red strobes. The title is red. The normal
morning is warm sun. The montage desaturates to blue, and the match cut lands on a grey, wet street.

## Sync table (time → music → picture)

| t (s) | Music (132 BPM, F minor) | Picture |
|---|---|---|
| 0.00 | the hook starts on sample 0 | S01: extreme close-up of a frightened woman in a surgical mask on a wet night street; an ambulance light bar sweeps her face red, blue, red; drizzle in the light, her breath moving the mask |
| 0.455 | clap | her eyes snap from the light to us |
| 0.05 | narration "In twenty twenty, a deadly virus swept across the world." (duck −5 dB, under the voice only) | the subtitle builds word by word on the voice; "deadly" and "virus" in red |
| 0.909 | beat 3 | S02: a high view down a busy avenue at dusk: crowds on both pavements, people on the zebra, cars and a bus |
| 1.364 | kick + clap | the street empties in one beat: the crowd thins to ghosts and is gone, the cars are gone; a newspaper tumbles across the crossing |
| 1.818 | bar 2 | S03: cold cyan hospital corridor: a doctor in full PPE (hood, N95, goggles) strides at the lens, her head bobbing on the kicks; a second doctor behind her pushes a trolley; ceiling lights slide over them |
| 2.50 | the pickup into the stop | S04: low camera at the kerb of an empty wet avenue under the moon; the ambulance tears across the frame, its light bar thrown up the shuttered fronts and smeared in the road |
| 3.182 | **stop 1** (silence) | S05: out of the dark a single virus particle turns, dim |
| 3.636 | **the title hit** (downbeat) | the particle flares red, the camera kicks in, and the COVID-19 title slams in letter by letter; a red rule draws out and "THE YEAR THE WORLD STOPPED" types on; on screen until 5.78 |
| 5.909 | the groove | S06: the busy morning street: children walking to school, a hopscotch drawn on the pavement, buses, cyclists, shop fronts open |
| 6.05 | | caption "Everything was normal." |
| 6.818 | | S07: café, two friends raise their paper cups … |
| 7.273 | clap | … and touch them on the clap (glint and drops); they laugh on the beats |
| 7.727 | | S08a: the kitchen: Maya at the hob with the pan |
| 8.182 | | she flips the pancake (it rises face-on at the top of the arc) |
| 8.636 | | the pancake lands; Lily runs in and hugs her from behind; Maya startles, looks down and beams |
| 9.091 | | S08b: close on Lily hugging her bunny; Maya's hand lands on her hair and strokes it |
| 10.36 | the clap roll into stop 2 | the TV comes on off-screen; blue light flickers over Lily's face … |
| 10.455 | **stop 2** | … she turns toward it and her smile goes |
| 10.909 | the new section (the drop into the lockdown groove) | S09: the TV over Maya's and Lily's shoulders: GLOBAL PANDEMIC DECLARED; a clock ticks on the beat; on the second beat Maya turns to Lily |
| 11.02 | | caption "March 2020" |
| 11.818 | beat | S10: the globe; the outbreak spreads across it |
| 12.273 | beat | S11: a school gate, chained and closed |
| 12.727 | beat | S12: empty supermarket shelves |
| 13.182 | beat | S13: a young woman pulls a mask over her ears on the beat |
| 13.28 | | caption "Much of the world went into lockdown." ("lockdown" in red) |
| 13.636 | beat | S14: the airport: every departure flips to CANCELLED |
| 14.091 | **stop 3** | S15: a shop shutter slams down: a dust puff and the notice |
| 14.545 | the downbeat after the stop | S16: **match cut** to S06's exact camera, now empty: shutters down, the hopscotch washed out, newspaper tumbling, a bag lifting in the wind, pigeons where the children walked |

## Audio

- The music is the locked `COVID19_LOCKDOWN_GROOVE_FINAL.wav`. `tools/mix_film.py` adds the narration
  (Kokoro `bm_george`, 3.26 s, from 0.05 s) with a −5 dB duck under the voice only. That music-and-voice mix is
  bit-identical to the approved WAV from 3.389 s on (the script asserts it). The SFX stem below is then summed on top;
  the music itself is not re-timed, re-pitched or re-mixed.
- SFX (`tools/sfx_open.py`, all synthesized, no voices, no coughs): rain, distant traffic, wind, footfalls, the
  ambulance siren (with Doppler), birds, the café room tone and cup tap, the pan sizzle, the flip whoosh and the
  landing, the TV click and static, a globe whoosh, chain clinks, a PA chime, the airport board flaps, the shutter thud
  and rattle, and the empty-street wind. The stem is high-passed at 70 Hz and low-passed at 9 kHz. Its gain is set by
  rule: in every 0.4 s window it sits at least 12 LU under the music (the shutter-slam stop is the only exception).
  `tools/add_sfx.py` sums it and checks the true peak.
- The preview's audio is the first 15.4 s of the film mix with a 0.35 s fade at the end, bit-identical to the
  film mix up to the fade.

## QC

Measured on the encoded `COVID19_OPENING_PREVIEW_15S_1080P60.mp4` (`tools/qc.sh` + ffprobe + ebur128):

| Check | Result |
|---|---|
| Video | H.264 High, yuv420p, 1080×1920, `r_frame_rate` 60/1, **924 frames** (counted), 15.400 s |
| Audio | AAC 320k, 48 kHz stereo |
| Loudness after AAC | −14.5 LUFS integrated, sample peak −3.1 dBFS, LRA 1.9 LU |
| Black frames (≥ 0.1 s) | none |
| Size | 19.2 MB |
| Contact sheet of the encoded file | matches the review stills (no stale segments) |

Rendered in 8 segments (`render_segments.sh`, 4 workers, about 4 min). After the first encode, S08a/S08b were fixed
(Lily's neck, Maya's knit sleeves) and only segments 4–5 were re-rendered.

## Known weak spots (honest list, for the review)

- S02 (0.9–1.8 s): the lower third of the high view is mostly dark road.
- S03 (1.8–2.5 s): the lead doctor's face is dark inside the hood; the eyes read, the rest is shadow.
- S12 and S14: the lone shopper and the standing traveller are stiffer than the leads.
- The mid-size children in S06 walk correctly but move less than the leads (no head turns).
- I checked every shot as stills and contact sheets. I cannot watch the motion in real time or hear the audio;
  the timing was checked against the beat map and the loudness was measured.

## Rebuild

```bash
cd episodes/covid19_2020/film
python3 tools/mix_film.py --music ../music/full/COVID19_LOCKDOWN_GROOVE_FINAL.wav --voice assets/audio/narration.wav \
  --start 0.05 --duck 5 --out /tmp/FILM_MIX_NOSFX.wav
python3 tools/sfx_open.py --music /tmp/FILM_MIX_NOSFX.wav --out /tmp/sfx.wav --margin 12
python3 tools/add_sfx.py --mix /tmp/FILM_MIX_NOSFX.wav --sfx /tmp/sfx.wav --out /tmp/FILM_MIX.wav
node tools/subtitle_report.js covid.html
bash tools/render_segments.sh covid.html 924 /tmp/render 8
# audio: the first 15.4 s of FILM_MIX.wav with a 0.35 s raised-cosine fade at the end -> /tmp/PREVIEW15_MIX.wav
ffmpeg -f concat -safe 0 -i /tmp/render/list.txt -i /tmp/PREVIEW15_MIX.wav -map 0:v -map 1:a -c:v libx264 -preset slower \
  -crf 19 -maxrate 10M -bufsize 20M -pix_fmt yuv420p -profile:v high -level 4.2 -r 60 -c:a aac -b:a 320k -ar 48000 \
  -movflags +faststart ../COVID19_OPENING_PREVIEW_15S_1080P60.mp4
bash tools/qc.sh ../COVID19_OPENING_PREVIEW_15S_1080P60.mp4
python3 tools/compare_refs.py ../COVID19_OPENING_PREVIEW_15S_1080P60.mp4 ../COMPARISON_FRAMES.jpg /path/to/ref_frames
```
