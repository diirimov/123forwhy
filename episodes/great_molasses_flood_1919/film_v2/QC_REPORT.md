# Checks on MOLASSES_FLOOD_OPENING_PREVIEW_15S_V2_1080P60.mp4 (2026-12-25)

- 1080x1920, H.264 High, 60/1 fps, 900 frames = 15.000 s, AAC 320k 48 kHz, 48.5 MB.
- Sound: the decoded sound is sample-identical to that of preview V1 (same command, same WAV). Against the approved WAV: correlation 0.9995 at offset 0, -0.025 dB (AAC). -13.9 LUFS, peak -2.0 dBFS. The WAV has the same md5 as the upload.
- Shot times unchanged: 0 / 1.324 / 2.206 / 3.529 / 4.632 / 5.294 / 7.059 / 8.824 / 9.706 / 10.588 / 11.029 / 11.471 / 11.912 / 12.353 / 13.676.
- Picture (`tools/qc_film.py`): no freezes, no one-frame pops. Sudden changes only at the cuts, at the slide of the plate (10.15, in V1 too) and at 12.85, where a flying plate turns edge-on. Flashes (`tools/flash.py`): at most 1 in any second.
- Gloss (`tools/gloss.py`, five crops that show only flood in both versions, share of pixels lighter than 45 % grey): 10.1 % in V1, 1.4 % in V2, that is 86 % less. The request was 60-70 %: this is lower than asked. Highest crop in V2 5.2 % (14.75 s).
- Feet (`tools/feet.js`): the foot on the ground moves 0 to 1.4 cm per frame (median) in shots 1 and 15 while the body moves about 10 cm; the docker's turn 3.4 cm; Nina's stumble up to 9 cm on purpose.
- Judged from frame strips (every 3 to 5 frames of all rebuilt shots) and measurements. Nobody has listened to it or watched it running at normal speed.

Rebuilt: shots 1, 2, 3, 12, 13, 14, 15. Shots 5 and 9 changed in shape and gloss, 6 and 10 only in gloss. 4, 7, 8 and 11 are V1 apart from the calmer syrup.

Build: `tools/render.js A B OUT film.html` for the ranges 0-20-40-60-80-133-160-186-212-278-318-371-424-477-530-583-662-689-715-741-761-781-801-821-841-861-881-900 (about 9 minutes on 4 cores), then `tools/deliver.sh DIR`.
