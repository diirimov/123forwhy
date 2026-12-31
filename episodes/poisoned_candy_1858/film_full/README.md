# THE POISONED CANDY (1858): the full film, 60 s

Deliverable: `../POISONED_CANDY_FULL_V1_1080P60.mp4` (1080×1920, 60 fps, 3600 frames, H.264 High, AAC 320k 48 kHz). Music: `../music/full/POISONED_CANDY_V3A_FULL_MASTER.wav`.
Earlier versions stay as they were: `../film/` (opening V1), `../film_v2/` (opening V2, approved with corrections).

Shot plan, beats and seconds: `FILM_PLAN.md`. Scene briefs: `SCENES.md`. Beat map measured on the master: `BEATMAP.md`. Captions, one table: `src/pc_text.js`.

## Files
- `film.html` + `scripts.js`: the page. `window.renderFrame(t)` is a pure function of t. `film.html#21,53` prepares only the scenes between those seconds.
- Opening (0–15 s): `pc_*`. New or changed for this version: `pc_xray` (a nine-year-old's radiograph: the second teeth waiting in the jaws, the base of the skull, the lens that still
  points at the sweet, the bones of the hand that holds it), `pc_hook` / `pc_end` (one gaze rule for all of her shots, the finished little finger, the sweet in the middle of the palm), `kh_hand` (the web between
  thumb and palm is a curve), `pc_seller` (the elbow swings to where the wrist bends least).
- `pc_body.js`: the body kit for everybody (coat, waistcoat, bodice, nightshirt, working shirt; arms solved in space). `fs_cast.js`: the family and the girl's mother.
- `fs_home` (F1–F3), `fs_morning` (M1–M3, G3–G5), `fs_outbreak` (O1–O5), `fs_store` (S1–S4), `fs_body` (B1–B6), `fs_night` (N1–N4, R1–R3), `pc_reopen` (F4, E1–E3: the loop).

## Rebuild
```bash
export NODE_PATH=$(npm root -g)
python3 tools/make_beats.py            # master -> src/pc_beats.js, BEATMAP.md
bash tools/deliver.sh /tmp/pc_full     # all; or: bash tools/deliver.sh /tmp/pc_full "5 6"  (only segments floor(t*60/150))
```
Checks: `tools/popcheck.js A B` (jumps, frozen frames), `tools/wrist.js page a b` (how far wrists bend), `tools/loop.js film.html#59,60 3600` (the seam), `tools/qc_film.py FILM.mp4` (the delivered file).

## Credit line required if published (the music's choir samples)
Choir samples derived from VocalSet (Wilkins, Seetharaman, Wahl, Pardo 2018), CC BY 4.0, https://doi.org/10.5281/zenodo.1442513 (epic-choir by thepok).

## History notes
Bradford, Saturday 30 October 1858: peppermint lozenges ("humbugs") made with arsenic by mistake were sold from a market stall. The druggist's assistant had filled the order for "daft" (harmless powder) from the wrong,
unlabelled cask. More than 200 people were ill and about 20 died; the split of 13 children and 7 adults is given by several accounts, one source counts 21 dead.
- Dramatised by the client's brief: bell ringers and printed bills that night, the girl and her mother, the faces of all people except in name the stallholder ("Humbug Billy", William Hardaker) and the wholesaler.
- The stallholder ate one of his own sweets and fell ill; he survived. That he sold sweets again is told by a single weaker source.
- Constables wear stovepipe hats: the helmet came to English forces a few years later.

## Checks on the delivered file (31 December 2026)
3600 frames, 60.000 s, 60/1, H.264 High, yuv420p, 92.2 MB; AAC 48 kHz, −10.4 LUFS, peak −1.8 dBFS. Sound equals the master (correlation 0.9998, shift 0). All 39 planned cuts are on the frame of their beat. No one-frame pops,
frozen stretches or black frames. Last frame to frame 0: 5.1, an ordinary step there 4.9 (`tools/qc_film.py`, `tools/av_check.py`).
