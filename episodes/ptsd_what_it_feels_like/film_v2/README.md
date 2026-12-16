# PTSD: What It Feels Like — film V2 ("War Veteran"), opening preview

V2 keeps the approved style, the father and daughter designs, the birthday room, the title and the locked
soundtrack of V1 (`../film/`, untouched) and replaces the car-accident memory with a war memory: a fictional
veteran, five years home, whose flashback is triggered by a balloon bursting at his daughter's seventh birthday.
The story is not tied to any real conflict: no flags, insignia, weapons, injuries or gore are drawn.

Only the first 15 s exist. The rest of the film (15–62.6 s) is storyboarded in `../FEEDBACK_LOG.md` (brief 3)
and is not built until the opening is approved.

## Deliverable

`../PTSD_WAR_V2_OPENING_PREVIEW_15S_1080P60.mp4` — 1080×1920, 60 fps, 15.000 s (900 frames), H.264 High,
AAC 320k 48 kHz. Contact sheet of the encoded file: `../PTSD_WAR_V2_OPENING_CONTACT_SHEET.png`.

## Narration (the only spoken line)

"He came home from war five years ago. But part of him never left." — Kokoro `bm_george`, speed 1.0, starts at
0.05 s, ends at 4.49 s; subtitled in two captions. The music is ducked 8 dB under the line and is sample-identical
to `../music/full/PTSD_FINAL.wav` from 4.84 s on (asserted by `tools/mix_film.py`); a soft balloon pop is added at
1.739 s (`tools/pt_sfx.py`). The brief's "sound becomes briefly muffled" at the blast is not done in audio because
the soundtrack is locked; it is carried by the picture (dust, slow focus pull).

## Shots and sync (bar = 1.7391 s, 138 BPM)

| Time (s) | Music | Picture | Caption |
|---|---|---|---|
| 0.00–0.87 | hook, bar 0 | A1: the father's face, soft smile, candles in his eyes, looking down at his daughter | He came home from war / five years ago. |
| 0.87–2.07 | bar 0 beat 2 → burst on bar 1 (1.739) | A2: the room; Mia looks up at him, he at her; the red balloon bursts; both startle | |
| 2.07–3.48 | top note 2.065 | A3: his smile is gone, shoulders up, pupils widen; orange flashes and a ruined building in his eyes; light goes cold | But part of him / never left. |
| 3.48–5.22 | groove, bar 2 | W1: a ruined street; the same man five years younger, in a dusty jacket and pack, looking round | Five years earlier. |
| 5.22–6.52 | bar 3 | W2: his face, afraid; he flinches at something far off | |
| 6.52–8.26 | hook restated, bar 4 (6.957) | W3: his friend (red wristband) steps in; the hand lands on his shoulder on the downbeat; nervous smiles | They promised / to go home together. |
| 8.26–9.57 | bar 4 beat 3 | W4: the friend's face: a nod, a grin; then he hears it first | |
| 9.57–10.43 | bar 5 beat 2 | W5: far down the street a flash, then a wall of dust rolls over both of them | |
| 10.43–11.30 | climb, bar 6 | W6: on the ground in the dust; focus finds him; he opens his eyes and looks across | Only one came home. |
| 11.30–12.17 | peak 11.304 | W7: the wristband hand lies in the dust; his hand reaches; the fingertips never touch | |
| 12.17–13.04 | bar 7 | C1: match cut: the same hand on the birthday tablecloth, clawing into it; the burst balloon where the wristband was | |
| 13.04–13.91 | heart alone 13.26 | C2: Mia: confused, then worried | |
| 13.91–15.00 | tension, bar 8 | C3: his face, head and shoulders lowering, the heartbeat pressing the frame | His heart / starts racing. |

## Source

`film.html` loads, after the shared engine: `pt_reset`, `pt_lib`, `pt_cast` (father, Mia), `pt_room` (birthday
room), `pw_cast` (soldier, friend, wristband, shoulder hand, reaching and clawing hands), `pw_war` (street, blast,
dust scene, ash, lights, eye reflection), `pw_shots` (all thirteen shots), `pt_caps`, `pt_main`.
`window.PT_END = 15.0` ends the preview with a 0.2 s fade.

## Review

An independent QC pass compared V2 with the V1 opening; its findings (ash flakes reading as marks on faces, a
detached-looking shoulder hand, a flat dust wall, an empty ground shot, grey under the father's eyes, the last
caption cut short) were fixed before the render.

## Rebuild

```bash
cd episodes/ptsd_what_it_feels_like/film_v2
python3 tools/mix_film.py --music ../music/full/PTSD_FINAL.wav --voice assets/narration.wav --start 0.05 --duck 8 --release 0.35 --out FILM_MIX.wav
python3 tools/pt_sfx.py FILM_MIX.wav 1.7391 FILM_MIX.wav
ffmpeg -i FILM_MIX.wav -t 15 -af "afade=t=out:st=14.55:d=0.45:curve=hsin" FILM_MIX_PREVIEW15.wav
bash tools/render_segments.sh film.html 900 /tmp/render 12
ffmpeg -f concat -safe 0 -i /tmp/render/list.txt -i FILM_MIX_PREVIEW15.wav -map 0:v -map 1:a -c:v libx264 -preset slower -crf 18 -maxrate 12M -bufsize 24M \
  -pix_fmt yuv420p -profile:v high -level 4.2 -r 60 -c:a aac -b:a 320k -ar 48000 -movflags +faststart ../PTSD_WAR_V2_OPENING_PREVIEW_15S_1080P60.mp4
```
