# ALZHEIMER'S — THE MEMORY THAT FADED · film (1080×1920, 60 fps)

Status: **opening preview delivered** (`../ALZHEIMERS_OPENING_PREVIEW.mp4`, 0–7.85 s), waiting for approval before
the full 60 s film (`../ALZHEIMERS_FINAL_1080P60.mp4`).

Engine: the house HTML5-canvas stack (forked from THE STROKE V4: the `tt_face` face rig, `st2_body` bodies,
`st3_hands` hands), rendered deterministically in headless Chromium (`window.renderFrame(t)` is a pure function of t).
Everything specific to this film lives in `src/az_*.js`:

| File | What it holds |
|---|---|
| `az_cast.js` | the family (Mom 70s–80s, her daughter 35–45, the young Mom, the young man, the bride, the baby) sharing one face (eyes, nose, iris) so they read as family; the cold/warm light rigs; the expressions |
| `az_hair.js` | the daughter's long hair, the young Mom's 1950s bouffant with a ribbon, the veil, his side parting; Mom wears the rig's silver bun |
| `az_body.js` | cardigan with a brooch over a blouse, polka-dot dress, lace wedding dress, suit and tie; their collars |
| `az_sets.js` | the living room (cool, overcast), the lace table, teacups and teapot, **the music box** (two porcelain dancers), the ballroom, the garden, the rose arch, the nursery, the photo frames (with a `faces` fade for the later scene) |
| `az_lib.js` | grades (cold, cool, gold, rose, amber), the two-shot `azPair`, seat positions |
| `az_shots_open.js` | the opening shots 0–7.4 s and their captions |
| `az_main.js` | the frame driver: bloom, grade, grain, vignette, flashes, captions |

`tools/az_beatmap.py` turns `../music/full/score_events.json` into `src/beat_map.js` (every kick, clap, lead note and
cue; kick onsets checked against the audio: 99 % within 2 ms). `tools/az_voice.py` makes the narration (Kokoro TTS,
`bm_george`, speed 1.2) and `FILM_MIX.flac`: the locked soundtrack is dipped by 4–5.5 dB only while the voice speaks.

## Opening (preview), cut on the beat map (bar = 1.846 s)

| Time | Shot | Voice and caption |
|---|---|---|
| 0.00 | the music box's lid opens, the dancers rise, warm light | "She remembered her first love…" (0.05–1.86) |
| 0.46 | two-shot at the table: the daughter hopeful, Mom holding her cup | |
| 0.92 | the daughter, close: a hopeful smile | |
| 1.38 | Mom, close: confused; the box's warm light finds her face | |
| **1.85** | flash into memory (first emotional beat): the young couple dancing in a gold ballroom | "but forgot her own daughter." (1.98–3.67) |
| 2.77 | Mom, close: a dreamy smile | |
| 3.23 | the daughter, close: her face falls (cold grade) | |
| **3.69** | **the drop**: white flash, the past in gold. The young Mom laughs in a golden garden | "A lifetime once filled with memories." (4.15–6.40) |
| 4.62 | dancing, wide (ballroom) | |
| 5.54 | the wedding under the rose arch, petals falling | |
| 6.46 | the nursery: she holds her baby in window light | |
| 7.40–7.85 | (preview only) fade to black | |

## Make

```
python3 tools/az_beatmap.py                      # beat map from the locked score
python3 tools/az_voice.py                        # narration + FILM_MIX.flac
node tools/labnamed.js OUT preview.html s05=x@2.3 # stills for checking
bash tools/render_segments.sh preview.html 471 OUT 8    # frames -> OUT/seg_*.mp4 (not committed)
ffmpeg -f concat -safe 0 -i OUT/list.txt -i mix.wav -map 0:v -map 1:a -c:v libx264 -preset slower -crf 19 ... (see render_segments.sh)
bash tools/qc.sh ../ALZHEIMERS_OPENING_PREVIEW.mp4
```
