# WHAT ADHD FEELS LIKE — final polish (V2 FINAL)

`ADHD_V2_FINAL_1080P60.mp4` — 1080x1920, 60 fps CFR, 62.000 s (3720 frames), H.264 High yuv420p, AAC 320k 48 kHz, 77.5 MB, −13.2 LUFS, peak −1.5 dBFS.

Targeted polish of the approved film (`../film_final/`, untouched). Story, cut structure, soundtrack composition, opening narration, captions, title and the eye transition are unchanged.

## What changed

**1 — Hands**
- Mother + boy, 51.2–54.3 s: restaged. Her near arm now goes round behind his back; her hand comes over his far shoulder from behind, fingers curl one after another, shoulder dents and gives on landing (51.62) and on the squeeze (53.82), contact shadows under hand and fingers. Constant bone lengths (two-bone IK).
- Phone grab (6.3–6.6): arm swings out from his own shoulder instead of entering from the frame edge. Phone-holding fingers (7.3–8.8) wrap the phone edge with knuckles and contact shadows.
- Imagination reach (15.3–17.0): arm rises from the shoulder with a bent elbow, sleeve creases, diagonal reach, head yields to the arm.
- Pen click (27.3–28.3): rebuilt fist, thumb with two phalanges in proportion.
- Mother's temple hand (44.3–44.9, 49.85–50.3): one continuous arm that lifts from her side to her temple (no arm swap), hand clear of her eye.
- Homework insert (52.06–52.94): her sleeve is the rust cardigan with ribbed cuff.

**2 — Emotional acting, 41–55 s**
- Mother's softening is layered over 49.85–51.18 (brows, lids, gaze, breath) before she approaches; doorway shot is fully lit/opaque.
- Boy: shuddering breath, lip/chin tremble, wet heavy lids, long exhale, small lopsided tired smile from ~53.5; soft curved tear track.
- Re-cut inside 49.41–54.27 (49.85 / 51.18 / 52.06 / 52.94) so the moment has time.

**3 — Classroom**
- Each background student has their own behaviour and visible seat shifts.
- Clock / pen / leg: rack focus onto the distraction, slow drift, background desaturation, 1–2 % accents on the musical events.

**4 — Continuity**
- Laptop portal badge: `DUE 11:59 PM` (was 8:30). Notebook sticky `DUE TODAY`, phone message "due TODAY" — consistent. Clocks: 7:42 morning, 5:00 → 11:47 PM.

**5 — Polish**
- Reduced extreme side looks, contact shadows added, desk shadow cleaned.
- Music: composition untouched; experimental −1.8 dB dip from ~46.75 s back to full level by 50.0 s (0.6 s raised-cosine ramps) under "But he was trying." (`tools/mix_final_v2.py`). Outside the dip and the opening narration duck the mix equals soundtrack × one trim gain.

## Honest limits
- Reviewed on frame sheets, dense strips and full-res crops, not watched at speed; audio was measured, not heard.
- In the two-shot the mother's elbow/forearm are hidden behind the boy (implied), and her fingers on his shoulder are small in the wide shot.
- Rig is 2D cut-out: arm widths do not taper much.

`qc/ov_*.jpg` — 3 fps overview of the whole film; `ADHD_V2_FINAL_contact_sheet.jpg` — one frame per 2 s.
