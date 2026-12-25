# Checks on THE_GREAT_MOLASSES_FLOOD_1080P60.mp4 (2026-12-25)

- 1080x1920, H.264 High, 60/1 fps, 4024 frames = 67.067 s, AAC 320k 48 kHz, 93.8 MB.
- Sound: the approved WAV (md5 5b1d1648a6a659cf970e99b66b87b3bf, as uploaded) laid under the picture, nothing added, no fade, no gain. Measured after AAC: correlation 0.9995 at offset 0 over the whole length and at 0, 15, 30, 45 and 60 s; level -0.023 dB; -12.8 LUFS, peak -1.2 dBFS.
- Frames 0-899 are the segments of the approved preview V2.
- `tools/audit.js`: 53 shots tile 0 -> 67.0589 s without gaps; captions do not overlap. After it four captions were shortened (they ran at 23 to 31 characters a second). Fastest now: "The elevated railway / buckled.", 20 a second.
- `tools/qc_film.py`: no one-frame pops, no freezes, no unintended black. Sudden changes only at cuts, at captions coming in (45.98, 63.65), in the approved part at 10.15 and 12.85, and on purpose at 29.13 (the foot leaves the boot, kick), 31.27-31.32 (the plank lands, clap) and 39.32 (the man comes free, clap).
- `tools/flash.py`: at most 1 flash in any second.
- The last frame stands on the framing of frame 0, so a loop reads as a cut from the girl of today to Nina.
- Cover: title and girl between y = 240 and y = 1680; badge corner and counter corner of the 3:4 crop are free.
- Judged from frame strips (8 per shot, all shots, after the last correction of each), single full-size frames and measurements. Nobody has listened to it or watched it running at normal speed.
