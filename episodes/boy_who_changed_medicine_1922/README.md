# The Boy Who Changed Medicine

Status: **soundtrack approved (locked) · animation V1 delivered for review** · Created 2026-12-11 from the production template. Fill this README in as the episode progresses
(CLAUDE.md §7.10). Keep every earlier version in its own folder (`film_v2/`, `music_v2/`); never overwrite.

## Deliverables and specs
| File | Spec |
|---|---|
| `music/THE_BOY_WHO_CHANGED_MEDICINE_FINAL.wav` | 48 kHz / 24-bit, −13.0 LUFS, −1.2 dBTP, 134 BPM, 62.687 s (35 bars), seamless loop; stems, beat map, cue sheet, MIDI: see `music/README.md` |
| `THE_BOY_WHO_CHANGED_MEDICINE_FINAL_1080P60.mp4` | 1080×1920, 60/1 CFR, H.264 High, AAC 320k 48 kHz, 3761 frames (62.686 s), 68.0 MB, −13.1 LUFS / −1.1 dBFS peak after AAC, no black frames |
| `film/FILM_MIX.wav` (not committed, rebuildable) | approved WAV + narration (bm_george, 0.10–7.77 s), music ducked 5 dB only under the line; bit-identical to the approved WAV from 8.12 s; −13.1 LUFS, −1.2 dBTP |

## What changed and why (per version)
- Soundtrack V1 (2026-12-11): first version, built from the user's brief (134 BPM, 1920s acoustic + modern dance, minor → major, heartbeat percussion). Hook chosen from 7 candidates in `music/hook_lab/`.
- Animation V1 (2026-12-11): 38 shots, 20 captions, 8 scenes (hook, family, symptoms, inside the body, starvation, experiment, injection, recovery). Colour arc warm amber → winter blue → clinical teal → lamplight → golden. Medical scenes drawn as glowing schematic micro-worlds (gold hexagon sugar, cyan insulin "keys", cell "doors" with padlocks, mitochondria lighting up). Engine: TETANUS gen2 fork (`tt_*`) + episode modules `lt_cast`, `lt_sets`, `lt_med`, `lt_shots_a/b/c`, `lt_main`. Storyboard: `film/STORYBOARD.md`; shot list: `film/SHOT_TIMELINE.json`; captions: `film/SUBTITLE_TIMING_REPORT.md`.

## Sync table (time → music → picture)
| Time (s) | Music event | Picture |
|---|---|---|
| 0.00 | heartbeat + hook figure, narration "In 1922…" | ECU of Leonard asleep in the night ward, breath and pulse on the heartbeat |
| 3.58 | crash | title vial: THE BOY WHO CHANGED MEDICINE / TORONTO · 1922 |
| 5.37 | groove enters | a drop of insulin falls into the bloodstream ("one injection") |
| 7.16–14.3 | groove A, fiddle hook | warm 1921 family: catch, father's hand on the shoulder, supper |
| 14.33 / 14.67 / 15.0 | three stabs | three glasses of water, drained on the stabs |
| 15.12–15.67 | stop-time | frame freezes, desaturates, heartbeat vignette |
| 21.49–30.4 | build | inside the body: food → sugar; sugar floods the blood; cells locked (padlocks snap on claps); tissue darkens |
| 30.45 | drop (crash) | wasting: fat and muscle burned away, "consumed itself" |
| 32–39 | drop, dense accordion | starvation diet: the tiny tray, a spoonful, the scale "65 lb" |
| 39.4–41.2 | stop 40.746 | his eyes close, darkness closes in |
| 41.42–46.12 | glockenspiel | Banting & Best in lamplight; extract drips land on the glock notes |
| ~45.7 | A-major turn | the parents say yes |
| 46.57 / 47.91 / 48.36 | timpani, stop, crash | the syringe in god rays → injection on the crash |
| 50.37 / 50.82 / 51.27 | beats | insulin keys dock and the cell doors open, sugar flows in, energy lights up |
| 52.8–55.5 | build to crash 55.52 | tissue lights in a wave, the whole body warms gold, colour returns to Leonard's face |
| 55.5–59.1 | final hook | the hug; his father's tears |
| 59.10–60.90 | stop-time hits | montage on each hit: vial · open cell · Leonard laughing · hands |
| 60.90–62.69 | final hit, loop | the family at the sunlit window; dip to dark → loops to frame 0 |

## Story table
| Time (s) | Scene |
|---|---|
| 0–7.2 | Hook: the dying boy, the title, the drop of insulin |
| 7.2–14.3 | Family: an ordinary happy boy in Toronto |
| 14.3–21.5 | Symptoms: thirst, weight loss, exhaustion, the urine sugar test |
| 21.5–30.4 | Inside the body: why diabetes starves the cells |
| 30.4–41.2 | Starvation: the wasting, the Allen starvation diet, 65 lb, slipping away |
| 41.2–48.4 | The experiment: Banting and Best, the parents' consent, the syringe, the injection |
| 48.4–55.5 | Insulin inside the body: keys open the cells, energy returns |
| 55.5–62.7 | Recovery: colour, the hug, the father's tears, the montage, the family at the window |

## History notes (facts, dates, sources; legends labelled as legends)
Basis of the captions (dramatisation note: the family scenes, gestures and hospital interiors are imagined; the medical schematics are simplified for clarity, "keys" and "doors" are a metaphor for insulin receptors and glucose transporters):
- Leonard Thompson (1908–1935), 14 years old, admitted to Toronto General Hospital with type 1 diabetes in late
  1921, severely wasted (about 65 lb).
- 11 January 1922: first injection of the pancreatic extract made by Frederick Banting and Charles Best (in
  J. J. R. Macleod's laboratory, University of Toronto). The extract was impure: little effect, an abscess.
- 23 January 1922: a second injection with extract purified by biochemist James Collip. His blood sugar fell to
  near normal and he recovered: the first successful insulin treatment.
- He lived 13 more years on insulin and died in 1935, aged 27, of pneumonia.
- 1923 Nobel Prize in Physiology or Medicine to Banting and Macleod (Banting shared his half with Best, Macleod
  with Collip). Banting sold the patent to the University of Toronto for $1 each (with Best and Collip).

## Rebuild
```bash
source setup/env.sh                                   # from the repository root
cd episodes/boy_who_changed_medicine_1922/music/source && python3 render.py   # soundtrack (only before approval!)
cd ../../film
python3 tools/make_beatmap_bwcm.py                     # music -> src/beat_map.js
python3 tools/mix_film.py --music ../music/THE_BOY_WHO_CHANGED_MEDICINE_FINAL.wav --voice assets/narration.wav --start 0.10 --duck 5 --out FILM_MIX.wav
bash tools/render_segments.sh film.html 3761 /tmp/render 8
# then the ffmpeg concat + mux command of CLAUDE.md §8, and bash tools/qc.sh
```
