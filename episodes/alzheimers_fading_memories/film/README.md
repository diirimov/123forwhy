# ALZHEIMER'S — THE MEMORY THAT FADED · film (1080×1920, 60 fps)

Status: **V2 opening preview delivered** (`../ALZHEIMERS_V2_OPENING_PREVIEW_1080P60.mp4`, 0–9.6 s), waiting for
approval before the full 60 s film. V1 (`../ALZHEIMERS_OPENING_PREVIEW.mp4`, `preview.html`, `az_shots_open.js`) is kept.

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

## V2 opening (premium polish) · `preview_v2.html`, `src/az_shots_v2.js`

Same look as V1 (warm memories, cold present), rebuilt shot by shot. Narration is the hook line only:
"She remembered her first love… but forgot her own daughter." (0.05–1.86, 2.06–3.62), louder and clearer; after it there
is no voice at all for the whole film (captions stay silent). `tools/az_voice_v2.py` writes `FILM_MIX_V2.flac`: identical
to the locked score except 0–3.68 s, where the score ducks under the voice; full music from the drop (3.69).

| Time | Shot | Transition / caption |
|---|---|---|
| 0.00 | **S1** her aged hand lifts the lid of a 3D music box (hinged lid with a mirror, a pinned drum and steel comb under glass, a butterfly key that unwinds as it plays); the porcelain couple rises on its platform and turns; push in | "SHE REMEMBERED / HER FIRST LOVE…" |
| 1.385 | **S2** on the lead's high note the porcelain couple *becomes* the real couple: over his shoulder, her young face, eyes closed, dancing in a gold ballroom | music-box couple → real couple |
| 1.846 | **S3** her young face ages into Mom's (face, hair and clothes morph; the gold goes cold); her eyes move to someone off screen: unfamiliar | young face → old face · "BUT FORGOT / HER OWN DAUGHTER." |
| 2.769 | **S4** over Mom's shoulder: the daughter's affection, hope, the smile falters, restrained sadness, a tear held back | |
| 3.692 | **S5** the drop: the title ALZHEIMER'S rises letter by letter over the room, the music box playing in the foreground; "THE MEMORY THAT FADED", the last word fading | title |
| 5.538 | **S6** push in on the sepia wedding photograph on the sideboard; on the beat it comes alive in colour: she laughs, he turns to her | wedding photo → living memory · "A LIFETIME ONCE / FILLED WITH MEMORIES." (silent) |
| 7.385 | **S7a** the nursery: young Mom cradles her baby and looks down at it | |
| 7.962 | **S7b** her hand comes to the baby; on the long string note (8.308) the little hand closes round her finger; the baby wakes and smiles; fade out | young hand ↔ tiny hand |

New modules: `az_box.js` (the 3D music box: a small perspective renderer, figurines on a turning platform),
`az_hand.js` (the aged and young hands: per-finger grip, veins, spots, nails, sleeve cuff), `az_act.js` (timed acting
keys with inheritance and blink layering; the face/light lerps and premultiplied crossfades used by the morphs),
`az_dance.js` (his back for the over-the-shoulder dance, Mom's back, the wedding scene, the gilt frame, the baby's hand),
`az_expr_tests.js` + `lab/az_expr.html` (the expression tests: `../ALZHEIMERS_V2_EXPRESSION_TESTS.jpg`).

```
python3 tools/az_voice_v2.py                                  # narration V2 + FILM_MIX_V2.flac
node tools/labnamed.js OUT lab/az_expr.html mom=mom@1.234 dtr=dtr@1.234   # expression tests
bash tools/render_segments.sh preview_v2.html 576 OUT 8        # 9.6 s x 60 fps (segments not committed)
ffmpeg -i FILM_MIX_V2.flac -af "atrim=0:9.6,afade=t=out:st=8.95:d=0.65" -ar 48000 -c:a pcm_s24le mix.wav
ffmpeg -f concat -safe 0 -i OUT/list.txt -i mix.wav ... ../ALZHEIMERS_V2_OPENING_PREVIEW_1080P60.mp4   (flags: render_segments.sh)
bash tools/qc.sh ../ALZHEIMERS_V2_OPENING_PREVIEW_1080P60.mp4
```
