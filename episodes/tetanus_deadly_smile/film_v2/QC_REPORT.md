# TETANUS — THE DEADLY SMILE V2 — QC report (delivered file)

File: `TETANUS_THE_DEADLY_SMILE_V2_FINAL_1080P60.mp4` (2026-12-06)

| Check | Result |
|---|---|
| Video | H.264 High @ L4.2, yuv420p, **1080×1920**, r_frame_rate **60/1**, avg 60/1 |
| Frames | **3918** (= round(65.294 × 60)); 8 segments 7×490 + 488, rendered natively at 1080×1920 |
| Duration | 65.300 s container (soundtrack 65.294 s) |
| Audio | AAC 320k, 48 kHz stereo, 3062 frames, from `film_v2/FILM_MIX_V2.wav` |
| Loudness after AAC | **−12.5 LUFS integrated**, peak **−1.0 dBFS** (same as V1) |
| Black frames (≥ 0.1 s) | none (the opening fade was removed) |
| Size | 61.2 MB (< 100 MB) |
| Soundtrack | `music/TETANUS_FINAL.wav` sha256 `de601d329c8f56ab93e1…` unchanged; mix sha256 `2320fbc7ec676df2ba7b…` identical to V1's mix |
| Subtitles | 18 captions, `SUBTITLE_TIMING_REPORT.md`; one borderline hold (2.10 s, inherited from V1) |
| Contact sheet of the encoded file | `QC_ENCODED_SHEET.jpg` (31 frames at the key beats); matches the previews |

## On the "512×910 / 30 fps" report
The delivered V1 file is natively 1080×1920 at 60/1 (re-verified with ffprobe: 3918 frames). A 512-wide, 30 fps stream
is the chat/app preview transcode, not the file. V2 was rendered natively and verified the same way.

## Known weak spots (honest)
- Forearm sleeves in some close two-shots (cup at 31.0 s, memory at 61 s, the girl at 56 s) still read a little tubular.
- The arch shots (38.8–42 s) are readable and non-graphic, but the body drawing is simpler than the faces.
- The insert montage 36–38 s is unchanged in spirit from V1.
- Motion and audio were checked by stills, metrics and checksums only; nobody has watched or listened to the file.
