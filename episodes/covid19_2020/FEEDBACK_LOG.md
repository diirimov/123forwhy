# COVID-19: The Year the World Stopped — feedback log

Log every message from the user about this episode **as it arrives**: date, version reviewed, their words
(translated to English; keep short Russian originals in quotes), and what was changed in which commit. At approval,
distil it into PRODUCTION_MEMORY.md (§0 rule) and run `bash tools/check_memory.sh`.

| Date | Version | User said | Change (commit) |
|---|---|---|---|
| 2026-12-17 | brief | Phase 1, music only: three completely different 15 s previews (V1 Lockdown Groove 132 BPM dark EDM with a medical-monitor tone; V2 Nostalgia 2020 130 BPM nostalgic dance anthem; V3 Pandemic Bounce 134 BPM, most addictive, notification/pulse/breath experiment). Danceability is the number one priority; study Kuru, Tetanus and Dancing Plague first; full groove within 2 s; no slow builds, funeral music, harsh scraping or annoying beeps. Do not start the full soundtrack or animation until a version is chosen. | `music/hooks/` (three previews; breath left out per the no-synth-voice rule) |
| 2026-12-18 | hooks | "VERSION 1 — LOCKDOWN GROOVE IS APPROVED." "I love this version. Preserve its musical identity, instruments, melody, groove, bassline and overall character." Extend to a complete 60 s soundtrack (variations every 4–8 bars, fills, uplifting final section, no breakdowns/piano/annoying noises/voices), precise beat map, lock it, then animation. Study KURU V2, TETANUS (primary visual refs), BLACK DEATH improved, HANTAVIRUS V2 sources and frames. New mother (34) + daughter (8), world in 2020 with no country, full storyboard 0–60 s. Deliver COVID19_LOCKDOWN_GROOVE_FINAL.wav + COVID19_OPENING_PREVIEW_15S_1080P60.mp4 + comparison frames vs KURU/TETANUS. "Do not continue to the remaining 45 seconds until I approve the opening visual direction." Full text: `BRIEF_FILM.md`. | music/full/, film/ |
