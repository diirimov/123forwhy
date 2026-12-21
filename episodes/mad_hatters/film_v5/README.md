# The Mad Hatters — film V5, delivered as `MAD_HATTERS_V4_FINAL_1080P60.mp4`

This is the user's final targeted pass on V3 ("V3 is significantly better… one final targeted animation quality pass").
The music (`../music/full_v2/MAD_HATTERS_V2_FINAL.wav`), the narration, the opening, the anatomy sequence and the story are
unchanged. This folder began as a copy of `../film_v4/`, which stays untouched (as do V1–V3 and their MP4s).

**Audio:** `FILM_MIX.wav` is unchanged (the approved music plus the opening line). `sfx/SFX_STEM.wav` was regenerated
by `tools/mh_sfx.py --gain-db -6` with the meal events re-timed to the new action: drips from 48.2 s, the spoon lands in the bowl
at 48.67 s, she picks it up at 51.25 s with a small dip splash, and the rim chatter in G2 was removed because the spoon now lies still.
The SFX are synthesised and contain no voices.

**Segment reuse:** frames 0–1349 (0–22.5 s, segments 0–2) are reused from the V4 render. Stills from the `film_v4` and
`film_v5` code at 16 times in that range are byte-identical PNGs. Segments 3–7 were re-rendered.

## Verified (ffprobe / ebur128 on the encoded MP4)
See the delivery notes in `../FEEDBACK_LOG.md` and the contact sheet `../MAD_HATTERS_V4_CONTACT_SHEET.jpg`.

## What changed, by note
| # | Note | Change |
|---|---|---|
| 1 | 29.5–31 s insomnia | D3 (`mh_shots_c.js`): a pillow with a head hollow, plumped sides and creases; neck and nightshirt shoulders with a collar under a quilt with two shoulder humps that rise and fall with the breathing; heavy lower lids and eye bags, pallor; a blurred slanted moonlight bar across the eyes; his hand lies on the quilt in a nightshirt cuff |
| 2 | 31–33 s brush arm | new `src/mh_arm.js`: `mhArm` draws one continuous arm silhouette (shoulder, elbow, wrist) with a tucked inner elbow, a sleeve with fold lines and a zig-zag at the elbow bend, a cuff band or a soft rolled sleeve, with no joint circles. `mhElbow` picks the elbow from IK. D5 uses it with the elbow on the bench and the wrist following the forearm. E1 and E6 use it too |
| 3 | 35–40 s faces | `tt_face.js` gained gated channels: `anger` (inner brows pulled down and in), `down` (mouth corners down, arched lip line, marionette lines) and `jawSet` (masseter and chin tension). The tetanus lip retraction (`clench`, which read as a grin) is off in E1/E3/E6. Anger turns to shame in E6 when he sees her; the daughter recoils in E5 (she pulls back and shrinks, hands to her mouth) |
| 4 | 40–45 s street | F1 (`mh_shots_d.js`): his arms hang; a crossed foot, the far foot catches, a sudden lurch, the near hand flies out and grabs the lamp post while the far hand goes to his chest; a flush of shame. F2: the stammering close-up no longer grins (mouth down, flush). F4: he stands hunched with his arms hanging and his eyes down (no hand on the hip) |
| 5 | 48–53 s feeding (rebuilt) | `mh_shots_e.js`: a new layout (`MH_MEAL`). His upper arms hang from his shoulders, his elbows rest just past the table's far edge, and his forearms and hands lie on the cloth pointing inwards, away from the bowl and from her side. G1: he lifts the spoon in a trembling fist, it slips at 48.45 s, tumbles into the bowl with its handle towards her, and his hand sinks flat to the cloth; he looks down, ashamed. G2: ECU of his twitching hand beside the bowl. G3: the childhood hat match cut (unchanged). G4: both his hands stay on the table; she reaches on her own side, takes the spoon by the handle, dips it and carries it to his lips; he opens his mouth slightly, closes his eyes, and they look at each other. Her feeding arm never crosses his arms. The adult daughter wears a red band and bow in her hair (`ttHeadRibbon`, `mh_cast3.js` `MH_DA.ribbon`) |
| 6 | 57 s factory | H2: two staggered rows with larger front figures; relaxed hanging arms (the rig's own) unless a worker acts; each reaction has its own timing: cap tossed high and caught on the way down, a hand to the chest with closed eyes, a few claps, hands to the mouth then a smile, a slow delayed head turn and smile, an old man taking his top hat off and holding it to his chest |

## Rebuild
```bash
python3 tools/mh_sfx.py --gain-db -6
bash tools/render_segments.sh film.html 3600 /tmp/render 8          # or reuse V4 segs 0-2 and ONLY="3 4 5 6 7"
ffmpeg -f concat -safe 0 -i /tmp/render/list.txt -i sfx/FILM_MIX_SFX.wav -map 0:v -map 1:a -c:v libx264 -preset slower \
  -crf 19 -maxrate 10M -bufsize 20M -pix_fmt yuv420p -profile:v high -level 4.2 -r 60 -c:a aac -b:a 320k -ar 48000 \
  -movflags +faststart ../MAD_HATTERS_V4_FINAL_1080P60.mp4
```
