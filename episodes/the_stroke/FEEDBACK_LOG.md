# The Stroke — feedback log

Log every message from the user about this episode **as it arrives**: date, version reviewed, their words
(translated to English; keep short Russian originals in quotes), and what was changed in which commit. At approval,
distil it into PRODUCTION_MEMORY.md (§0 rule) and run `bash tools/check_memory.sh`.

| Date | Version | User said | Change (commit) |
|---|---|---|---|
| 2026-12-14 | hooks A/B/C | chose hook A | full track rendered (fad153b) |
| 2026-12-14 | brief | "THE STROKE — 60s vertical medical story, V1": 9 scenes, captions, BE FAST ending, medical rules | V1 built and delivered |
| 2026-12-14 | V1 film | "Substantial V2 quality upgrade": stiff character animation, slow opening, weak ending. Opening: breakfast laugh → grip lost 0.5 → mug hits on a strong beat 1.0 → asymmetric smile ECU 2.0 → wife's fear 3.0; caption "HE WAS HAVING A STROKE." Anatomical arms/hands, gaze between them, consistent affected side, fix table layering. She calls at once; eye-to-vessel; full-screen clot vs bleed (no split screens). Richer sets, phone at the ear, better ambulance, living hospital, "When did it start?" / "7:42.", consistent clock. Rehab with the mug, MONTHS LATER, same kitchen, he lifts the mug, "HE HELD HIS COFFEE AGAIN.", readable B.E. FAST, call-now message; no tiny icons, no scratchy brain. Music: keep the groove/motif, add development, smooth 37 s / 45 s; subtle SFX. | V2 built in music_v2/ + film_v2/ (V1 untouched) |
