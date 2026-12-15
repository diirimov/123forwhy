# THE 10 PLAGUES OF EGYPT — V3, the full film

**Deliverable:** `THE_TEN_PLAGUES_OF_EGYPT_FINAL_1080P60.mp4`, the whole 65-second film, made to the "FINAL OPENING
POLISH" brief (`../FEEDBACK_LOG.md`). The approved V2 opening was polished, not rebuilt, and all ten plagues and the
Exodus were added after it. V1 (`../film/`) and V2 (`../film_v2/`) are untouched.

The story is the **biblical account (Exodus 7–12)**, not verified history. The title card says "According to the
Book of Exodus." and the one spoken line says "According to Exodus, ten plagues struck ancient Egypt." Nothing is
gory: the plagues are shown through weather, swarms, light and reactions, and the last plague through a door that
shuts, lamps that go out, an empty bed and a father's grief.

## Specs

| Item | Value |
|---|---|
| Picture | 1080×1920, 60/1 fps CFR, H.264 High 4.2, yuv420p, CRF 19, maxrate 10M, faststart |
| Audio | AAC 320k, 48 kHz stereo |
| Music | The **locked** `../music/EGYPT_A_PHARAOHS_CURSE.wav`, unchanged (sha256 `76b987c3…`, 134 BPM, 65.000 s) |
| Narration | Kokoro TTS `bm_george`, the V2 take (`assets/narration.wav`), 0.16–3.23 s, 9 dB duck only under the line |
| Identity | `FILM_MIX.wav` is bit-identical to the approved WAV from 3.68 s to the end (`tools/mix_film.py`, `FILM_MIX_report.json`) |
| Verified on the delivered MP4 | 1080×1920, `r_frame_rate=60/1`, **3900 frames**, 65.000 s, **−13.0 LUFS** integrated, LRA 1.3 LU, true peak **−1.2 dBFS** (after AAC), no black frames, **72.6 MB** (72,648,301 bytes); the decoded audio matches `FILM_MIX.wav` at zero lag (correlation 1.0000). `qc/QC_V3_FINAL.txt`, encoded contact sheets `qc/V3_FINAL_ENCODED_SHEET.jpg` (30 frames) and `qc/V3_FINAL_QC_SHEET.jpg` (12 frames) |

## What changed, item by item

| Brief item | V3 |
|---|---|
| 1. Title | In on the drop (3.582), fully revealed by ≈4.15 s and held across the aerial and the market cut until the bar-5 downbeat (7.164): about **3 s fully readable**, over moving shots (the crimson aerial, then the reacting market). The subtitle "According to the Book of Exodus." is typed on a soft dark plate so it reads over the bright river. Letters drop on beats; out on the downbeat in 0.3 s. |
| 2. The Nile | The aerial is now a whole bar (3.582–5.373) of crimson currents: the tide front starts mid-frame and sweeps toward and under the camera over 1.75 s, so the braided transition (blue veins in the red, red threads in the blue) crosses the whole river on screen, with reflections and sun glitter from the per-pixel water shader. |
| 3. Crowd | The quay market is a real crowd: seven people at four depths, unevenly spaced, each with a body and a reaction of their own (a man recoils with his hands up, an old man shades his eyes, a woman steadies the basket on her head, an old woman's hand goes to her heart, a mother pulls her daughter in, a man points on the clap 5.821 and puts his hand to his head on 6.716); the reaction ripples away from the river. |
| 4. Mother and child | A hold from behind with a readable arm chain: her upper arms run behind his shoulders and only her forearms cross in front of him (one across his chest, the hand cupping his far shoulder; the other round his waist). Both are solved by IK onto points on his body, so her hands stay where they grabbed him as she pulls him back; his hands close on her forearm. |
| 5. Pharaoh | His eyes and lids read cleanly in every close-up, and the refusal is a foreshortened arm with a continuous shoulder–elbow–wrist chain ending in a palm-out hand. |
| 6. Plague titles | One cartouche system for all ten, **28 % larger** than V2 (number 36 px, name 80 px Cinzel, plaque 126 px), each in its plague's colours. Each plaque **flips open on its plague's downbeat** and the previous one folds shut just before the cut, so two names are never on screen; the last one folds on the cut to the Exodus. |
| 7. All ten plagues | 45 shot entries (43 story shots, `STORYBOARD.md`), each plague its own look and set: blood (the water shader), frogs (out of the river, a flood up the lane, the kneading trough, the throne), gnats (the staff strikes the dust, the motes come alive), flies (a swarm mass over the city, a freeze on the stop), livestock (a pasture, a herdsman and his ox), boils (soot from the kiln, sores shown as marks), **hail and fire** (lightning on the booms, fire running through the barley and flax, Meryt shielding Kha, Pharaoh afraid), **locusts** (the east wind in the stop-time build, the wall on the gliss, the city engulfed on the peak, a crowd shielding in a wave on the claps, a stripped field), **darkness** (it falls on the city in three waves on the claps; a lamp held close; Goshen lit far off; Pharaoh's lamp gutters), **the firstborn** (the lamb's-blood mark, the door shut on the clap, the mist down the lane putting out every lamp but the marked house's, Pharaoh at his son's empty bed, a fist on his heart that opens), **the Exodus** (a multitude walking into the sunrise, Pharaoh alone, and the last frames back on the first shot for the loop). |

## Sync highlights (time → music → picture)

| Time (s) | Music | Picture |
|---|---|---|
| 0.000 | hook from sample 0 | Pharaoh's close-up rises out of black in 4 frames |
| 0.448 | hook note | his eyes go to the river; the camera follows the look |
| 3.582 | the drop | the aerial: the whole Nile red; the title drops in |
| 7.164 | bar 5 | title out; Meryt and Kha; plaque I on 7.612 |
| 10.299 | clap | Pharaoh's palm-out refusal |
| 12.537 · 17.910 · 21.492 · 25.075 · 28.657 | plague downbeats | plaques II–VI flip in on the cuts |
| 24.627–25.075 | stop | the frame freezes on Pharaoh's swat; pays off on the downbeat |
| 32.239 | boom | HAIL: the staff raised to the storm; bolts on 33.134 and 33.582 |
| 34.925 · 36.716 · 38.508 | duff hits | fire runs through the field; Kha flinches; Pharaoh's fear |
| 39.403–42.090 | stop-time hits | LOCUSTS: gusts, bending palms and dimming light on each stop hit |
| 42.125–42.975 | gliss | the swarm wall rushes in |
| 42.985 | PEAK impact | the city engulfed |
| 45.224 · 46.119 | claps | the crowd ducks in a wave |
| 48.358 · 48.806 · 49.701 | downbeat, claps | DARKNESS falls in three waves; the sun goes black |
| 50.597 | clap | the lamp flame is pressed down |
| 53.731 | FINAL PROGRESSION | FIRSTBORN: the marked door |
| 55.075 | clap | the door shuts; a line of light under it |
| 55.5–57.3 | kicks | each lamp in the lane goes out on a kick as the mist reaches it |
| 57.313 | impact | Pharaoh at the empty bed |
| 60.896 | LAST CALL | the people walk into the sunrise; the near walkers step on the beat |
| 63.582 | doum | Pharaoh's eyes drop |
| 64.478 | the final hit | the first shot again; his face hardens; 64.93–65.0 settles into frame 0's shade (seamless loop) |

## Captions

19 captions (2 narration subtitles + 17 story captions), Inter 800 on one steady band at y≈1390, never changed on
a cut frame. `SUBTITLE_TIMING_REPORT.md` flags three, all intentional: the two narration subtitles follow the voice
(fast by design), and the final statement "Pharaoh finally / let them go." is held 3.96 s (slow by design).

## Honest weak spots

- I can render and inspect frames but cannot watch motion or listen: motion quality and the audio were checked by
  stills, contact sheets, the frame count and loudness measurements, not by eye in real time.
- The darkest shots (D2, D3b) are deliberately dim; on a phone at low brightness they may read as nearly black.
- Distant crowds and swarms are drawn procedurally; a frame-by-frame scrub may show repeated walker shapes far away.

## Rebuild

```bash
cd episodes/ten_plagues_egypt/film_v3
python3 tools/mix_film.py --music ../music/EGYPT_A_PHARAOHS_CURSE.wav --voice assets/narration.wav --start 0.16 \
  --duck 9 --attack 0.12 --release 0.45 --voice-rms -15.5 --voice-peak -4 --presence 4.5 --comp-thr -26 \
  --comp-ratio 4 --out FILM_MIX.wav
node tools/subtitle_report.js film.html
bash tools/render_segments.sh film.html 3900 /tmp/render_v3 8
ffmpeg -f concat -safe 0 -i /tmp/render_v3/list.txt -i FILM_MIX.wav -map 0:v -map 1:a -c:v libx264 -preset slower \
  -crf 19 -maxrate 10M -bufsize 20M -pix_fmt yuv420p -profile:v high -level 4.2 -r 60 -c:a aac -b:a 320k -ar 48000 \
  -movflags +faststart THE_TEN_PLAGUES_OF_EGYPT_FINAL_1080P60.mp4
bash tools/qc.sh THE_TEN_PLAGUES_OF_EGYPT_FINAL_1080P60.mp4
```

Model sheets: `lab/plagues_lab.html?T=<sheet>` (creatures, sets, swarms, robed figure, the Exodus camera test).
