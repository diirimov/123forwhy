# The Stroke — feedback log

Log every message from the user about this episode **as it arrives**: date, version reviewed, their words
(translated to English; keep short Russian originals in quotes), and what was changed in which commit. At approval,
distil it into PRODUCTION_MEMORY.md (§0 rule) and run `bash tools/check_memory.sh`.

| Date | Version | User said | Change (commit) |
|---|---|---|---|
| 2026-12-14 | hooks A/B/C | chose hook A | full track rendered (fad153b) |
| 2026-12-14 | brief | "THE STROKE — 60s vertical medical story, V1": 9 scenes, captions, BE FAST ending, medical rules | V1 built and delivered |
| 2026-12-14 | V1 film | "Substantial V2 quality upgrade": stiff character animation, slow opening, weak ending. Opening: breakfast laugh → grip lost 0.5 → mug hits on a strong beat 1.0 → asymmetric smile ECU 2.0 → wife's fear 3.0; caption "HE WAS HAVING A STROKE." Anatomical arms/hands, gaze between them, consistent affected side, fix table layering. She calls at once; eye-to-vessel; full-screen clot vs bleed (no split screens). Richer sets, phone at the ear, better ambulance, living hospital, "When did it start?" / "7:42.", consistent clock. Rehab with the mug, MONTHS LATER, same kitchen, he lifts the mug, "HE HELD HIS COFFEE AGAIN.", readable B.E. FAST, call-now message; no tiny icons, no scratchy brain. Music: keep the groove/motif, add development, smooth 37 s / 45 s; subtle SFX. | V2 built in music_v2/ + film_v2/ (V1 untouched) |
| 2026-12-14 | V2 film | "Polish THE STROKE V2 into V3": fix arms/elbows/wrists/overlapping fingers (0, 6, 9, 42, 48 s), fingers wrapping the mug, phone touching her ear; shorten the vessel sequence 4–5 s and add the wife in the moving ambulance holding his hand (streetlights, emergency reflections); rehab as the emotional heart (trembling attempt, failure, frustration, her support); final breakfast: he lifts the same mug, her nervous → relieved close-up, fix tiny mugs/overlapping hands; B.E. FAST 6–7 s with larger type and animated illustrations; ceramic impact, liquid sounds, environmental SFX; 61–64 s | V3 built in film_v3/ (V1, V2 untouched); music V2 kept |
| 2026-12-14 | V3 film | screenshot at 0 s: "уменьши руку она выглядит как нога и в следующих кадрах исправь" (make the hand smaller, it looks like a foot; fix it in the later frames too) | V4: compact handle-grip hand in film_v4/, segments 0/6/7 re-rendered |
