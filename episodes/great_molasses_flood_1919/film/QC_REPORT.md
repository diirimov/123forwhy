# Checks on MOLASSES_FLOOD_OPENING_PREVIEW_15S_1080P60.mp4 (2026-12-25)

- 1080x1920, H.264 High, 60/1 fps, 900 frames = 15.000 s, AAC 320k 48 kHz, 50.5 MB.
- Sound: the first 15.000 s of the approved WAV as a plain cut. Correlation with the WAV 0.9997 at offset 0 samples, level difference -0.02 dB (AAC). -13.9 LUFS, true peak -2.0 dBFS.
- Picture: 15 shots tile 0-15.12 s without a gap; the only sudden changes are the cuts; no freezes, no one-frame pops; at most one general flash in any second.
- Cuts fall on the measured beat grid: 0 / 1.324 / 2.206 / 3.529 / 4.632 / 5.294 (drop) / 7.059 / 8.824 / 9.706 / 10.588 / 11.029 / 11.471 / 11.912 (stop) / 12.353 (slam) / 13.676, each shown on the first whole frame, at most 16 ms after the beat.
- Judged from stills, strips and measurements; nobody has listened to it or watched it running.

Where the segments came from: `tools/render.js A B OUT film.html` for the ranges 0-106-212-278-318-371-424-477-530-583-662-689-715-768-786-804-821-861-900, joined by `tools/deliver.sh`.
