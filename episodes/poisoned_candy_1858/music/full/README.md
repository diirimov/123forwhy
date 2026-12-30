# THE POISONED CANDY · the full song · V3A Bouncy Dark Carnival, 60.000 s

`POISONED_CANDY_V3A_FULL_MASTER.wav`: 48 kHz, 24 bit, 136 BPM, F minor, 34 bars, exactly 60 s, so the end runs straight into the beginning.
The first 14.9 s are the approved preview sample for sample (narrator, tune, drop at 3.529 s); a 60 ms crossfade on identical audio joins the new part.

| time | bars after the drop | scene | what the music does |
|---|---|---|---|
| 0–15.0 | to 6 | opening | approved V3A |
| 15.0–21.2 | 6–9 | the candy spreads | clarinet asks low, the music box laughs back, harp skips, barrel organ |
| 21.2–26.5 | 10–12 | Halloween morning | Gb darkens the key, cellos walk with the kick, the box sings the tune at half speed; the beat goes on |
| 26.5–31.8 | 13–15 | outbreak | short violins run the tune, rolling bass pickups, 3+3+2 bows |
| 31.8–37.1 | 16–18 | the storeroom | the bass creeps F E Eb D Db C, wall clock, harpsichord and pizzicato, close and dry |
| 37.06 | 19 | IT WAS ARSENIC | the loudest stroke: timpani, tower bell, everything enters |
| 38.8–45.9 | 20–23 | inside the body | second peak: tune in octaves (violins and box), leaping bass |
| 45.9–52.9 | 24–27 | midnight warning | tower bell on 1, the and of 2, and 4; hand bells on the off-beats; running snare; tune against its answer |
| 52.9–56.5 | 28–29 | death toll | box alone over kick, bass, shaker and one held cello line |
| 56.5–60 | 30–31 | the seller returns | the first dance with the whole fair; the last C7 falls into bar one of the film |

Kick on every beat (128) and clap on 2 and 4 (64) from the drop to the end; the low end stays within 2 dB in every bar. 13 different bass lines; no two new bars share tune and accompaniment.
No voice after 3.2 s except the approved short "ah" of the choir (VocalSet, CC BY 4.0, https://doi.org/10.5281/zenodo.1442513).

Rebuild: `python3 source/full_render.py --stems` (about 15 min, needs the sample library in ~/.cache/hms), then `python3 source/full_master.py`.
Checks: `source/check_full.py` (bar by bar), `source/check_harmony.py`. Beat map: `cues/`. Stems: `stems/` (before the last limiter).
