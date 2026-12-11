# The Boy Who Changed Medicine — feedback log

Log every message from the user about this episode **as it arrives**: date, version reviewed, their words
(translated to English; keep short Russian originals in quotes), and what was changed in which commit. At approval,
distil it into PRODUCTION_MEMORY.md (§0 rule) and run `bash tools/check_memory.sh`.

| Date | Version | User said | Change (commit) |
|---|---|---|---|
| 2026-12-11 | brief | Original soundtrack, ~62–63 s, 134 BPM, emotional dance track: 1920s acoustic + modern production, piano, pizzicato, violin, deep bass, heartbeat percussion; minor → brighter at the end; sections 0–4 hook / 4–16 groove / 16–30 tension / 30–42 intensify / 42–48 transition (insulin) / 48–63 uplifting finale; no slow sections, no voices, no grinding; deliver WAV, source, beat map, stems. "Do not begin animation until I approve the soundtrack." | Soundtrack V1 (this commit) |
| 2026-12-11 | soundtrack V1 → animation brief | "Use the approved soundtrack and build the animation around it." (soundtrack approved, now locked). Animation brief: emotional film about one boy (sympathy → fear → wonder → hope), 8 scenes with timings, hook narration kept exactly ("In 1922, a 14-year-old boy was dying from diabetes… Then one injection changed medicine forever."), colour arc warm → cool → clinical → golden, readable subtitles. Extra note: "make the body-process scenes especially strong and beautiful … clearly sees what diabetes is doing inside the body, and then sees how insulin changes everything … emotionally warm at the end, not just medically informative." | Animation V1 (`film/`) |
