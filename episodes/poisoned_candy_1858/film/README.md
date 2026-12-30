# THE POISONED CANDY (1858): 15 s animated opening preview

Deliverable: `../POISONED_CANDY_OPENING_PREVIEW_15S_1080P60.mp4` (1080×1920, 60 fps, 900 frames, H.264 High, AAC 320k 48 kHz).
Audio: the client-approved set 2 V3, `../music/previews_v2/POISONED_CANDY_V3_SWEET_LITTLE_DEATH_SET2.wav`, muxed untouched
(AAC encoding only). Status: waiting for the client's approval; the full episode is not built.

## Credit line required if published (the music's choir samples)
Choir samples derived from VocalSet (Wilkins, Seetharaman, Wahl, Pardo 2018), CC BY 4.0,
https://doi.org/10.5281/zenodo.1442513 (epic-choir by thepok).

## Sync
136 BPM, drop on frame 238 (3.9706 s). Full tables in `BEATMAP.md`, shot plan in `FILM_PLAN.md`.

| time | music / voice | picture |
|---|---|---|
| 0.00 | music box pickup | the girl, the peppermint, her eyes on it from frame 0 |
| 3.18 | "could" | the warm light dies, pupils open, the smile goes |
| 3.38 | "kill" | the skull shows through, on her own features |
| 3.93 | silence | total stillness |
| 3.97 | drop | the camera dives into the sweet; its spiral opens on Bradford |
| 4.41 to 5.29 | claps | the market: children run, a penny changes hands |
| 5.74 to 7.50 | claps | the sweet seller: flourish, moustache twirl, "these here" |
| 7.50 | bells swell in | he picks up an off-colour sweet; one brow rises on 8.82 |
| 9.27 to 11.03 | claps 9.71 / 10.59 | shrug; 1½d wiped, 1d chalked, board down; welcome |
| 11.03 to 14.12 | beats | scoop, paper cone, coins, handover, two children |
| 14.12 to 15.00 | last bar | back to the girl; the sweet goes to her lips (no ending) |

## History notes
Bradford, Saturday 30 October 1858: a confectioner's peppermint lozenges were made with arsenic by mistake and sold from a
market stall; the sweets looked different from usual and the stallholder got them at a discount. About 20 people died and
about 200 were ill. "Nearly 1,000 candies" is the client's wording: the sources consulted give about five pounds sold, not a
count. The girl, the customer and the two children are invented; the seller stands for "Humbug Billy" (William Hardaker),
and his face is not a portrait.

## Source
- `film.html` + `scripts.js`: the page (`window.renderFrame(t)` is a pure function of t).
- `src/pc_*.js`: beats, base, candy, stall, cast, girl, hook, market, merchant, montage, captions. The other files in `src/`
  are the 2D character engine carried over from our Italian Hall, Ripper and Cholera films.
- Rebuild: `bash tools/deliver.sh /tmp/pc_render` (needs Chromium, Playwright, ffmpeg). `tools/make_beats.py` rebuilds the
  beat map from the approved WAV.
