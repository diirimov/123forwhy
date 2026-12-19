# STOCKHOLM SYNDROME — 1973 · film V4, the polish pass (0–60 s)

Status: **polished final master delivered** (2026-12-19). The brief is `../BRIEF_POLISH.md` (verbatim): one final,
targeted polish of the approved film. This folder started as a copy of `film_v3/` (commit c2f5c83). `film_v3/` and
`../STOCKHOLM_SYNDROME_FINAL_1080P60.mp4` stay untouched as the approved V3 backup.

Kept unchanged, as the brief asks: the soundtrack, the narration, the captions and their timing, the story, the
edit (every cut sits on the same frame), the character designs, the visual style, the opening (0–15 s) and the
ending (from 55.2 s). Only four shot files changed: `src/ss_v3_f.js`, `ss_v3_g.js`, `ss_v3_h.js` and `ss_v3_i.js`
(`diff -rq film_v3 film_v4` lists nothing else in `src/`).

## Deliverables

| File | What |
|---|---|
| `../STOCKHOLM_SYNDROME_V2_FINAL_1080P60.mp4` | the polished film: 3600 frames, 1080×1920, 60/1 CFR, H.264 High, AAC 320k 48 kHz stereo |
| `FILM_MIX.wav` | the film audio, **the same file as V3** (byte-identical copy): soundtrack + opening line + SFX stem |
| `../STOCKHOLM_SYNDROME_V2_FINAL_1080P60_qc_sheet.png` | `qc.sh` contact sheet of the encoded file |

Verified on the delivered file (`qc.sh`, ffprobe): 60.000 s, 3600 frames, 1080×1920, `r_frame_rate` 60/1, H.264 High
yuv420p, AAC LC 320k 48 kHz stereo; −14.1 LUFS integrated, −1.3 dBFS peak after AAC; no black frames; 67.9 MB.
The decoded audio is bit-identical to the V3 master's (same MD5), so the soundtrack and narration are untouched.
Re-rendered segments that hold no changed shot (36, 45, 46, 53) decode frame-identical to V3; 26 stills taken from
the reused segments' time ranges render pixel-identical from the V3 and V4 code.

The master is assembled from 60 one-second segments. The 26 segments that contain a changed shot or a memory of one
(25–26, 30–36, 39–55) were rendered again from this folder; the other 34 (the opening 0–24, 27–29, 37–38 and the
ending 56–59) are the V3 render's own segments, so those frames are the approved V3 frames.

## What changed, point by point

| Brief point | Time | Shot | V4 |
|---|---|---|---|
| 1 · the jacket placement | 25.0–26.36 | F4 | The elbows bend out while he lowers the jacket and press it, and open as his hands come away. The wrists turn and roll through the move. Fingertip contact shadows and small creases show where the fingers press the leather. The jacket rebounds and sways a little on her shoulders as the weight leaves it. The release no longer pops (V3 swapped the hands to another layer in one frame): the hands rise off the leather, the fingers slip back behind the line of her shoulders and collar (occluded progressively by the jacket's own outline), then they drop behind her in her light, so neither visibility nor brightness jumps |
| 2 · living conversations | 30.0–34.55 | G2–G5 | One shared "life" layer on every face: breathing with the shoulders and a slight parting of the lips, a slow head drift, micro-saccades, head dips and brow lifts on the stresses of speech. Acted eye contact and weight shifts: Maj watches the partner talk, drops her eyes to the pour and looks up for the thanks; he glances up at her nod and nods back; both lean into the pour (the thermos and the stream follow their lean). Maj glances to Elin on the laugh and looks into her mug before the last phrase; Elin nods with her. Sven and the gunman meet each other's eyes after the card slap (a short exchange of words) and after the light (a nod of thanks). Karin's lips part on her nod |
| 3 · **the disappearing arm** | 38.2–41.8 (and 42.7–43.2) | H4–H6, H8 | Inspected frame by frame. Causes found: when the free hand's helper had nothing to hold it returned nothing and **the whole arm was skipped**; in the folded handset arm the forearm was lost inside the upper arm's cloth, so the hand seemed to hang from the shoulder; in H4 the dialling arm rose from below the drawer and faded into the blanket, with no shoulder. Now both arms are always drawn from their sockets; the free arm hangs at her side when it holds nothing; the folded forearm is drawn again in front of the upper arm with its own edge, a soft shadow and a cuff over the wrist; the hand closes round the middle of the handle, back of the hand to the lens, fingers curled toward her cheek; in H4 Karin's shoulder and blouse are in the foreground and her dialling arm comes from that shoulder down over the drawer to the dial. The handset's shadow on her cheek is soft and narrow (a hard ellipse used to split her face) |
| 4 · the emotional aftermath | 47.27–52.27 | I3–I7 | Trembling hands: the gunman's hand shakes as it lets go of the gun and opens empty; the raised hands in the vault doorway shake; Karin's outstretched hand shakes more as she speaks. Visible relief as Karin comes out: a breath in and a long exhale between the flashes (her shoulders drop under the blanket, eyes close, lips part, brows let go), Elin exhales a moment later; then uncertain eye movements (the officer, the crowd, down) and the tension returns. Pleading at the car: her eyes go to the officer's hand holding her back and down before returning to the men; lips pressed and nostrils tight between the words |
| 5 · whole-film check | 0–60 | all | 200 stills, one every 0.3 s, on 10 contact sheets, with zoomed crops of anything suspicious. Two more faults found and fixed (both in the police assault): **H7 (41.8–42.7)** the drill officer's fists hung below the feed wheel's knobs instead of holding them; now each fist closes round a knob (the wrist sits half a fist short of it along the forearm) and both hands turn with the wheel as it feeds. **H10 (43.76–43.99)** the masked officer's support hand was cut off by a vertical line (his layer box ended at x = 500) and dangled under the rifle like a claw; the layer now spans the frame and the hand cradles the fore-end from underneath, the fingers curled over its top. Nothing else was found: no detached limbs, floating objects or layer-order errors |

The memory flashbacks at 53.9–55.2 s replay F4 and H frames, so they show the polished jacket and telephone moments.
Segment 44 (44.28–45.0 s) also differs from V3, slightly: the soft foreground telephone in H13 is drawn by the
same telephone function as the call scene, so its cradle edge reads a little lighter; nothing else in it changed.

## Rebuild

```bash
source ../../../setup/env.sh
NOCAP=1 node tools/stills.js stockholm.html /tmp/st 25.3 25.7 30.5 32.9 39.2 40.5 42.1 43.9 49.8 51.5
node tools/subtitle_report.js stockholm.html
bash tools/render_segments.sh stockholm.html 3600 /tmp/render_v4 60 "25 26 30 31 32 33 34 35 36 39 40 41 42 43 44 45 46 47 48 49 50 51 52 53 54 55"
# the other segments: the V3 render (or render all 60: the unchanged shots render the same frames)
ffmpeg -f concat -safe 0 -i /tmp/render_v4/list.txt -i FILM_MIX.wav -map 0:v -map 1:a -c:v libx264 -preset slower \
  -crf 19 -maxrate 10M -bufsize 20M -pix_fmt yuv420p -profile:v high -level 4.2 -r 60 -c:a aac -b:a 320k -ar 48000 \
  -movflags +faststart ../STOCKHOLM_SYNDROME_V2_FINAL_1080P60.mp4
bash tools/qc.sh ../STOCKHOLM_SYNDROME_V2_FINAL_1080P60.mp4
```

The V3 README (`../film_v3/README.md`) keeps the full shot list, captions, sound design and history notes; all of
them still hold for V4.
