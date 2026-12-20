# What Social Anxiety Feels Like — feedback log

Log every message from the user about this episode **as it arrives**: date, version reviewed, their words
(translated to English; keep short Russian originals in quotes), and what was changed in which commit. At approval,
distil it into PRODUCTION_MEMORY.md (§0 rule) and run `bash tools/check_memory.sh`.

| Date | Version | User said | Change (commit) |
|---|---|---|---|
| 2026-12-19 | brief | Phase 1, music only: three different original 15 s hooks (A EVERYONE IS WATCHING 136 BPM pizzicato + heartbeat; B OVERTHINKING 138 BPM hypnotic pluck, interruptions, second melody; C FAKE A SMILE 134 BPM whistle, funk, unsettling countermelody). Study KURU V2, TETANUS, DANCING PLAGUE first. Giggles "only if authentic recordings are available". "STOP after delivering the three music previews." (verbatim: `BRIEF_MUSIC.md`) | Previews delivered in `music/hooks/` (A, B, C + A's giggle option), after an independent score review. Awaiting the choice. |
| 2026-12-20 | hooks A/B/C | "щас" (one moment), then the Phase 2 brief: "I have selected VERSION B — OVERTHINKING." Extend B to a 60–62 s soundtrack without reinventing it (`SOCIAL_ANXIETY_B_FINAL.wav` + accurate beat map), then a final-quality 15 s opening preview (`SOCIAL_ANXIETY_OPENING_PREVIEW_15S_1080P60.mp4`) + full-res frames of the protagonist, classroom, mirror and corridor. Inspect KURU V2, TETANUS, ADHD, ALZHEIMER'S, PTSD WAR V3 first. Original 17-year-old protagonist (dark brown messy hair, brown eyes, muted blue oversized hoodie, white sneakers, backpack). Narration only "Ever feel like everyone is watching you?". "STOP after delivering the completed soundtrack and the 15-second animation preview." (verbatim: `BRIEF_PHASE2.md`) | Soundtrack `music/full/SOCIAL_ANXIETY_B_FINAL.wav` + beat map (ae8cf96); the 15 s opening preview `film_v1/SOCIAL_ANXIETY_OPENING_PREVIEW_15S_1080P60.mp4`, model sheets and frames in `film_v1/frames/`. Awaiting feedback before the full film. |
