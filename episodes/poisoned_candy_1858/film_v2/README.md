# THE POISONED CANDY (1858): 15 s animated opening preview, V2

Deliverable: `../POISONED_CANDY_OPENING_PREVIEW_V2_15S_1080P60.mp4` (1080×1920, 60 fps, 900 frames, H.264 High, AAC 320k 48 kHz).
V1 (`../film/`, `../POISONED_CANDY_OPENING_PREVIEW_15S_1080P60.mp4`) is kept as it was. Status: waiting for the client's approval;
the full episode is not built.

Audio: `../music/film_v2_audio/POISONED_CANDY_V3_FILM_V2.wav`. The approved V3 recording from the drop on, sample for sample, at the
same tempo; only the introduction before the drop is new (one beat shorter) so that the drop follows the narrator's last word.

## Credit line required if published (the music's choir samples)
Choir samples derived from VocalSet (Wilkins, Seetharaman, Wahl, Pardo 2018), CC BY 4.0,
https://doi.org/10.5281/zenodo.1442513 (epic-choir by thepok).

## Sync
136 BPM, drop on frame 212 (3.529 s). Tables in `BEATMAP.md`, shot plan in `FILM_PLAN.md`.

| time | music / voice | picture |
|---|---|---|
| 0.00 | "In 1858" | macro of the sweet between her fingers, the lantern sliding over the sugar |
| 0.70 – 1.74 | "poisoned candy" | one unbroken pull-back to the girl; she smiles and raises it |
| 1.98 – 2.74 | "killed 20 people" | a blade of cold light crosses her; where it has passed, the bone shows |
| 2.93 – 3.53 | last word, silence | the dive into the sweet; the spiral opens ON the drop |
| 3.53 | drop | Bradford market |
| 5.29 | beat 4 | the seller with a customer |
| 7.06 | bells swell in | the crate; he picks one out, turns it, is not sure, looks up to ask |
| 8.82 | beat 12 | the supplier; a lower price is agreed |
| 9.71 – 10.59 | clap 10.15 | pennies on the wood, two are slid back |
| 10.59 – 13.24 | beats | scoop, paper cone, the bag handed over above the girl's head |
| 13.24 | clap 13.68 | a sweet is laid in her palm |
| 14.12 – 15.00 | last bar | three-quarter close-up, the lamps behind her go out, the sweet stops short of her lips |

## History notes
Bradford, Saturday 30 October 1858: peppermint lozenges made with arsenic by mistake were sold from a market stall. The stallholder
noticed that they looked unusual and got them at a discount from the wholesaler; he did not know why. About 20 people died, about 200
were ill. The film shows no change of his own price. "About 1,000 sweets" is the client's wording: the sources consulted give about
five pounds by weight. The girl, the woman and the supplier's face are invented; the seller stands for "Humbug Billy" (William Hardaker).

## Source
- `film.html` + `scripts.js`: the page (`window.renderFrame(t)` is a pure function of t).
- New in V2: `pc_xray` (radiograph tied to her features), `pc_seller` (his body: ribs with depth, moving shoulders, arms of constant
  length in space, one-piece sleeves), `pc_supplier`, `pc_end`; rewritten: `pc_hook`, `pc_candy` (one batch for the whole film), `pc_text`.
- `shV1()` in `pc_base.js` registers shots whose code still counts V1's seconds (the montage).
- Rebuild: `bash tools/deliver.sh /tmp/pc_render_v2`. `tools/popcheck.js A B` lists jumps that are not cuts.
