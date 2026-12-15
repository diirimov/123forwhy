# ALZHEIMER'S — THE MEMORY THAT FADED · film (1080×1920, 60 fps)

Status: **final film delivered** (`../ALZHEIMERS_FINAL_1080P60.mp4`, 62.0 s, `film_final.html`). The approved V2 opening
(`preview_v2.html`, `../ALZHEIMERS_V2_OPENING_PREVIEW_1080P60.mp4`) and V1 (`preview.html`, `../ALZHEIMERS_OPENING_PREVIEW.mp4`)
are kept unchanged.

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

## Final film · `film_final.html` (62.0 s = 3720 frames at 60 fps)

The approved V2 opening runs unchanged to 9.23 s (its three signature transitions kept); the rest of the film is told by
picture, silent English subtitles and the locked score. Shot list and cue map: `FINAL_PLAN.md`. Every cut sits on a bar
or a beat of the beat map; the big story turns sit on the score's cues (phrase restart 17.54, stop 38.77, shatter 40.62,
climax 44.31, final hit 59.08).

| Time | Shots (`src/`) | Caption (silent) |
|---|---|---|
| 9.23 | **F1** 1980s kitchen: young Mom dances with her little girl on her feet (`az_shots_f1.js`, `az_kid.js`) | |
| 11.08 | **F2** into the mind: hippocampus lit, neurons and synapses carrying memories; amyloid plaques and tau tangles break the links, the newest memories go dark first (`az_brain.js`, `az_shots_f2.js`) | IT OFTEN BEGINS WHERE / NEW MEMORIES ARE MADE. · PLAQUES AND TANGLES / BREAK THE CONNECTIONS. |
| 16.62 | **F3** the same kitchen today: the same question twice, the clock jumps 9:05 → 9:12; her daughter's patient answer on the calendar (`az_shots_f3.js`) | "WHAT DAY IS IT TODAY?" ×2 |
| 20.31 | **F4** the kettle left on, keys in the fridge, the glasses on her head (`az_shots_f3.js`) | SMALL THINGS / STARTED TO SLIP AWAY. |
| 22.15 | **F5** the hallway at night: the corridor stretches, the photos lose their faces, the floor turns; the lamp and her daughter's hand (`az_hall.js`, `az_shots_f5.js`) | HER OWN HOME / BEGAN TO FEEL STRANGE. |
| 29.54 | **F6** the album: her finger traces him on the wedding photo, her face lights; a recent photo of her daughter: polite blankness (`az_album.js`, `az_shots_f6.js`) | OLD MEMORIES / OFTEN STAY THE LONGEST. |
| 36.92 | **F7–F9** "Mom?" · stillness · "Who are you?"; her daughter's restrained tears; she winds the music box (`az_shots_f7.js`) | "MOM?" · "WHO ARE YOU?" |
| 44.31 | **F10** the box opens; Mom's face lights at the song; they dance (S2 rhymed over the daughter's shoulder), match cuts to the young couple and the kitchen dance; silhouettes at the window; her head on her daughter's shoulder (`az_shots_f10.js`) | SHE FORGOT HER / DAUGHTER'S NAME… · …BUT NOT THE DANCE / SHE TAUGHT HER. |
| 53.54 | **F11** her daughter's hand closes round her ringed fingers, framed exactly as S7b; her fingers answer (`az_shots_f11.js`, `az_grip.js`) | |
| 55.38 | **F12** match cut: the baby's hand round young Mom's finger (S7b, slowed) | |
| 57.23 | **F13** now: Mom's thumb comes over her daughter's hand and strokes it; their faces, a quiet smile and tears; end card on the final hit | SHE MAY FORGET THEM. / BUT THEY WILL NEVER FORGET HER. · A fictional story. Alzheimer's affects every person differently. |

**Audio rule (verified):** the only voice in the film is the hook sentence, 0.05–3.62 s. `tools/az_final_mix.py` checks
that the narration track is silent after 3.62 s and that the mix after the drop (3.692 s) is bit-identical to the
locked score, then pads `FILM_MIX_V2.flac` with silence to 62.0 s (`FILM_MIX_FINAL.flac`; report in
`assets/audio/FILM_MIX_FINAL.json`). Dialogue is subtitled in quotes and never voiced; a spoken line's subtitle is gone
before the cut to the listener.

**Medical notes.** This is a fictional, illustrative story, not a universal progression. What it shows follows the common
pattern: damage usually begins in the hippocampus and nearby entorhinal cortex, where new memories are formed;
amyloid-β plaques gather between neurons and tau tangles form inside them, disrupting synapses; recent memories are
usually affected first, while older memories and musical memory often last longer; disorientation in familiar places and
not recognising family can come later; emotional connection often outlasts names. Every person's course differs.

```
python3 tools/az_final_mix.py                                   # verified final audio (62.0 s)
bash tools/render_segments.sh film_final.html 3720 OUT 8        # segments (not committed)
ffmpeg -f concat -safe 0 -i OUT/list.txt -i FILM_MIX_FINAL.flac -map 0:v -map 1:a -c:v libx264 -preset slower -crf 17 \
  -maxrate 12M -bufsize 24M -pix_fmt yuv420p -profile:v high -level 4.2 -r 60 -c:a aac -b:a 320k -ar 48000 \
  -movflags +faststart ../ALZHEIMERS_FINAL_1080P60.mp4
bash tools/qc.sh ../ALZHEIMERS_FINAL_1080P60.mp4
```

## V3 · director's revision · `film_v3.html` (62.0 s = 3720 frames at 60 fps)

Same story, score, characters, captions and warm-past / cold-present look as the final film; the V3 scripts load after
`az_shots_f11.js` (in `film_v3.html` only) and replace shots by name; the one shared change is the softer grip contact
shadow in `az_grip.js`. The audio is the same verified `FILM_MIX_FINAL.flac` (narration on the hook line only).

| Time | Revision (`src/`) |
|---|---|
| 0–1.4, 41.8–45.7 | **Music box** rebuilt: mechanism, platform on its axle, mirror, butterfly key; the camera keeps one bearing so the box never seems to turn with the dancers; a 3D hand reaches in, pinches the key's bow and winds it half a turn per beat, letting go and taking hold again (`az_v3_box.js`, `az_v3_hand3d.js`, `az_v3_f9.js`) |
| 9.23–11.08 | **Kitchen dance** on a perspective figure rig (hips, knees, ankles, shoes planted on the floor, skirts with weight): the little girl stands on the floor toe to toe with her mother and they do the signature step together, *step, close, rise, settle* (her mother steps forward, she steps back, then the other way) (`az_v3_fig.js`, `az_v3_dance.js`) |
| 11.08–16.62 | **Brain** re-staged as three memories on three pathways from the hippocampus; one labelled plaque and one labelled tangle at the breaks; the newest memory fades first, the dance stays lit (`az_v3_brain.js`) |
| 22.15–28.6 | **Hallway** as one take: a hesitant walk with weight shift and secondary motion, a stop, a look; she reaches toward her daughter's door and draws her hand back (`az_v3_hall.js`) |
| 29.5–41.8 | **Acting**: breathing, shoulders, head, eye focus and lips; Mom's fingertips rise to her lips on the wedding photo; on "Mom?" her daughter's smile ebbs and her hand closes on the knit at her heart; on "Who are you?" her breath catches, her eyes fill, a hand over her mouth (`az_v3_act.js`) |
| 45.69–53.54 | **Final dance**, rebuilt: Mom hears the tune; her fingers tap the beat, then reach over and take her daughter's hand; on the living-room floor she steps the childhood step alone while her daughter stands frozen; her daughter knows it (tears, a smile through them); they rise together, match cut to the same rise in 1989 on the same lens and floor line, and back to a locked-off wide backlit shot at the window: the whole step together, hand in hand at arm's length to the end of the bar (no embrace and no coming face to face there: in silhouette it read as a kiss; the embrace is the film's last shot) (`az_v3_final.js`) |
| 53.54–62.0 | **Ending**: cleaner hand grips (one soft contact shadow), the baby-hand match cut kept; a living embrace, her daughter's arm across her, Mom's ringed hand holding it and her thumb stroking, the two breathing and swaying; larger end lines on a firm band (`az_v3_end.js`, `az_grip.js`) |

```
bash tools/render_segments.sh film_v3.html 3720 OUT 8           # segments (not committed)
ffmpeg -f concat -safe 0 -i OUT/list.txt -i FILM_MIX_FINAL.flac -map 0:v -map 1:a -c:v libx264 -preset slower -crf 17 \
  -maxrate 12M -bufsize 24M -pix_fmt yuv420p -profile:v high -level 4.2 -r 60 -c:a aac -b:a 320k -ar 48000 \
  -movflags +faststart ../ALZHEIMERS_V3_FINAL_1080P60.mp4
bash tools/qc.sh ../ALZHEIMERS_V3_FINAL_1080P60.mp4
```
