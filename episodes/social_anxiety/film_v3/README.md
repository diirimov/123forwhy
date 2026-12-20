# What Social Anxiety Feels Like — film V2: the rebuilt 15 s opening preview

The opening 15 seconds again, rebuilt after the V1 review (`../BRIEF_V2_REVIEW.md`, logged in `../FEEDBACK_LOG.md`):
the same soundtrack, narration line, hook, captions, story and look, with the animation rebuilt shot by shot for
anatomy, acting, cloth, light and depth. 1080×1920, 60 fps, 900 frames, on the locked track
`../music/full/SOCIAL_ANXIETY_B_FINAL.wav` (track B "Overthinking", 138 BPM, bar = 1.739 s). `../film_v1/` is kept
untouched as the previous version.

## Deliverables

| File | What |
|---|---|
| `SOCIAL_ANXIETY_V2_OPENING_PREVIEW_15S_1080P60.mp4` | the preview: H.264 High, yuv420p, 60/1 CFR, AAC 320k 48 kHz (specs below) |
| `FILM_MIX_V2_15S.wav` | its audio: V1's `FILM_MIX_15S.wav` (locked track + narration, ducked 5 dB under the line only) plus the heartbeat stem; sample-identical to V1's mix outside 2.174–5.183 s |
| `assets/sfx_heart_15s.wav` | the heartbeat stem alone (`tools/sfx_heart.py`) |
| `frames/` | full-resolution V2 stills and V1 → V2 side-by-side pairs of the same moments |
| `SUBTITLE_TIMING_REPORT.md` | caption timing vs CLAUDE.md §5 |

## Verified specs (`tools/qc.sh` on the delivered MP4)

| Check | Result |
|---|---|
| video | H.264 High, 1080×1920, yuv420p, `r_frame_rate = avg_frame_rate = 60/1`, `nb_frames = 900` (12 segments × 75, each counted) |
| duration | 15.000000 s (= 900 / 60) |
| size | 17,750,317 bytes (17.8 MB) |
| loudness after AAC | −14.3 LUFS integrated, true peak −1.9 dBFS |
| `FILM_MIX_V2_15S.wav` | −14.32 LUFS (music + narration alone −14.40), sample peak −1.88 dBFS; differs from V1's mix only in 2.174–5.183 s (checked sample by sample) |
| black frames | none |
| encoded contact sheet | `SOCIAL_ANXIETY_V2_OPENING_PREVIEW_15S_1080P60_qc_sheet.png` and 18 frames pulled from the MP4 match the code stills, including the last fixes (no stale segments) |
| captions | 3 captions, 0 issues (`SUBTITLE_TIMING_REPORT.md`); no caption fade crosses a cut |
| review | a still every 0.3 s of the whole preview (50 frames) on contact sheets, then dense strips and face/hand crops around every fix, before the render |

## What changed from V1, by the review's points

| Review point | V2 |
|---|---|
| **0–1 s door:** disconnected wrist and sleeve, fingers, no nerves | The hand is a small 3D model (capsule phalanges, thumb, dorsum) wrapped round a real lever and seen from his eye, so the wrap, foreshortening, occlusion by the bar and cast shadow on the door come from geometry. The ribbed hoodie cuff is bunched over the wrist and the sleeve runs back toward him. Acting: the hand rests lightly, the fingers loosen and lift (index first) and come back, re-grip hard on the 0.330 pluck, a held breath (tremor, knuckles paling), press on 0.653; the latch gives at 0.75. |
| **1–5 s classroom:** stiff mannequins | Every student has their own business before the turn (writing, talking to a neighbour, a phone under the desk, chin on hand, turning a page, reading). The turn starts on the bar-2 downbeat (1.739) and spreads in groups on the loop notes 2.070 / 2.392 / 2.608, stragglers on 2.825 / 2.938. In shot 4 each stare hardens on its own clock (brows lower, heads tip, some lean in). Sun shafts through the blinds, desk sun patches, light falloff, contact shadows, depth of field. All figures but Noah now have sloped, unpadded shoulders (the V1 "mannequin" shoulder flare and arm domes removed). |
| **Make the viewer feel it** | Psychological compression: from the first eyes (1.74) the lens lengthens while he drifts half a step back, so the room flattens and the class looms closer (shot 2); in shot 4 a dolly-out / zoom-in plus a slow dutch tilt. Peripheral darkness and edge blur close in with the heartbeat (`saTunnel`); the frame pumps on each beat. |
| **A brief heartbeat under the beat** | Seven beats, 2.174–4.783 s, on the beat grid (lub + dub 0.17 s later), building into the STOP and fading after the title. Low (70–84 Hz thumps, low-passed at 420 Hz), each beat 11 LU under the music in its window; the lone beat inside the STOP (3.06) is the loud one (−14 dBFS peak, the music there is only the pluck echo). Integrated loudness moves from −14.40 to −14.32 LUFS. |
| **5–7 s bedroom:** the shirt was a board | The shirt is a simulated cloth (Verlet): collar, button strip, plaid that follows the folds, sleeves that hang and trail. His hand grips the collar in front of it. The throw is a full action (wind-up over the shoulder, release, whip pan, flight, landing and settling on a heap of folded clothes). Sun shafts and dust motes, floor sun patches, ambient occlusion and contact shadows, a warm lamp. |
| **7–11 s mirror:** facial acting, adjusting clothes, shoulders | Outfit changes stay on the ticks (6.957 + k·0.326), each with its own adjustment: collar tug (rust shirt), flat hand smoothing the stomach in profile (tee), cardigan pinched shut (eyes down, then up), forced half-smile and hem tug (navy shirt), drawstrings pulled even and an exhale (hoodie). Planned eye movements and blinks (no random drift), asymmetric brow tension, raised shoulders. Fringe push with the whole arm in the glass; the practised lopsided smile frozen in the DROPOUT with eyes that don't join it; "hi" mouthed (h held 6 frames, i held 9); the smile held too long, then collapsing; a swallow; fists closing on the cuffs. New mirror: oak frame with grain, glass sheen and smudges, a photo strip, the room soft behind him. |
| **12–15 s hallway:** walk, backpack, hands, the girls | Walk with planted steps on the kicks, shoulder counter-swing and strap/pack follow-through. The girls were rebuilt (faces, hands, Zoe's ringlets) and their laugh is acted per syllable on the gated stutter (head kick and shoulder hop, Lily one 32nd behind Zoe). |
| **They laugh at the phone; he thinks it's him** | 11a, over Lily's shoulder: the clip on her phone (an original cartoon cat misjudging a jump onto a fridge); Zoe points on the lead note, the cat slips on the pluck, they crack up. 11b: the burst, at the phone; at 13.745 Lily's eyes happen to flick up toward the corridor. 12: his eyes dart to them, catch that glance, snap away and down; the corridor narrows and cools behind him. |
| **Close-up: grip tightens, gaze lowers** | 13 (14.348–15.0): his fist big on the strap below his face; on the clap the grip tightens finger by finger, the strap creases and pulls his shoulder up, a tremor; focus racks from the hand to his face; the gaze drops, the lids lower, the head goes down on the kick (14.783). |
| **Global** | Motivated key light per set, contact shadows under hands, props and people, light pools, depth of field; arms drawn continuously from the shoulder (no floating hands); the V1 look (palette, grade, captions, title) kept. |

## Shots (every cut on the music)

| # | Time (s) | Music | Picture |
|---|---|---|---|
| 1 | 0.000–0.870 | the loop from sample 0; pluck 0.330, kick 0.653 | ECU his hand on the door lever: hesitation, re-grip, press, the latch gives |
| 2 | 0.870–3.043 | downbeat 1.739, loop notes 2.070 / 2.392 / 2.608 | POV: the door swings in on a busy class; the turn spreads in groups; the room compresses on him; heartbeat from 2.174 |
| 3 | 3.043–3.478 | STOP (pluck echoes), heartbeat 3.06 | ECU his eye, the class reflected in the cornea; the lone heartbeat in the silence; a double blink on the echoes |
| 4 | 3.478–5.217 | title accent | dolly-out / zoom-in, every stare hardening; title **SOCIAL ANXIETY** 3.478–6.05 |
| 5 | 5.217–6.957 | pad and lead, tom fill 6.522 | bedroom: the shirt against his chest, a doubtful look, the throw on the fill, it lands on the heap |
| 6 | 6.957–8.696 | the ticks 6.957 + k·0.326 | mirror match cuts: rust shirt, cream tee, cardigan, navy shirt, hoodie. "What if I look weird?" |
| 7 | 8.696–9.565 | lead 8.696 / 9.025, clap 9.13 | the fringe pushed up, held, dropped; it falls back; lips press on 9.348 |
| 8 | 9.565–9.996 | DROPOUT | the practised smile, frozen |
| 9a | 9.996–11.304 | the band returns 10.0, lead 10.217 | lets the smile go, puts it back, mouths "hi"; it collapses; a swallow; fists on the cuffs. "What if they laugh?" |
| 9b | 11.304–12.174 | clap 11.739 | his real face, 3/4, backpack on, eyes down; both fists grip the straps |
| 10 | 12.174–13.043 | kicks 12.174 / 12.609 | the hallway walk; the girls at the lockers behind him over a phone |
| 11a | 13.043–13.478 | lead 13.155, pluck 13.371 | over Lily's shoulder: the cat clip; Zoe points; they crack up |
| 11b | 13.478–13.913 | the gated stutter | the two-shot laugh at the phone; Lily's glance at 13.745 |
| 12 | 13.913–14.348 | the groove returns | his face: the dart, the catch, away and down; swallow; the corridor narrows |
| 13 | 14.348–15.000 | clap 14.348, kick 14.783 | the strap grip close-up, rack focus, the gaze drops |

## Narration and captions (unchanged except one end time)

One spoken line (Kokoro `bm_george`, 0.10–2.69 s): "Ever feel like everyone is watching you?", subtitled word by word
on the voice, then "What if I look weird?" 7.07–9.44 and "What if they laugh?" 10.12–12.42. Caption ends were moved
so no fade crosses a cut (2.98 → 2.94 before the 3.043 cut; 9.50 → 9.44 before the 9.565 cut).

## Source map (`src/`)

V2 keeps the V1 file set and adds per-scene ownership files loaded after it. `saClearShots(a, b)` (in
`sa2_shared.js`) drops V1's shots in a range before a V2 file registers its own, so V1's shot files stay as they were.

| File | What |
|---|---|
| `sa2_shared.js` | shared V2 toolkit: `saClearShots`, the heartbeat clock `SA_HEART` / `saHeart` (shared with `tools/sfx_heart.py`), contact shadows, light pools, key wash, `saTunnel` (peripheral blur and darkness), tremor and drift; natural shoulders for every figure but Noah |
| `sa2_noah.js` | Noah's rebuilt torso (`saNoahTorso`): hoodie, tee, shirt, cardigan; sloped shoulders, drape folds, hood roll, drawstrings, pocket, fleece, ribbed cuffs; channels `shoulders`, `hunch`, `strPull`, `wrap` |
| `sa2a.js` | shots 1–4: the 3D door hand and sleeve, the classroom cameras (compression, dolly zoom), the eye reflection |
| `sa_class.js` | the classroom set and students; V2 section (`sa2*`): seating, per-student business and turn clocks, arm IK, pens, pages, books, room light, sun on desks, ground shadows |
| `sa2b.js` | shots 5–9b: cloth shirt and throw, the clothes heap, grip arms, the mirror (`saMirror2`), mirror acting |
| `sa_bedroom.js` | the bedroom set; V2 sun, ambient occlusion, contact shadows, the heap hook |
| `sa2c.js` | shots 10–13: the walk, the strap and fist, the girls (laugh mouths, eye smiles, Zoe's ringlets), the phone clip, corridor sun pools, beams and motes |
| `sa_main.js` | driver: shot lookup, post, title, captions |
| `tools/sfx_heart.py` | synthesises the heartbeat stem from `SA_HEART` and mixes it under the music |
| `tools/pairs_v1v2.py` | V1 → V2 side-by-side stills |

## Rebuild

```bash
cd episodes/social_anxiety/film_v2
export NODE_PATH=$(npm root -g)
python3 tools/sfx_heart.py --music FILM_MIX_15S.wav --out assets/sfx_heart_15s.wav --mix FILM_MIX_V2_15S.wav --stop-peak -14
node tools/subtitle_report.js film.html
node tools/contact.js film.html /tmp/st 0.5 2.9 3.3 …          # stills (film_clean.html: no captions or title)
bash tools/render_segments.sh film.html 900 /tmp/render_v2 12
ffmpeg -f concat -safe 0 -i /tmp/render_v2/list.txt -i FILM_MIX_V2_15S.wav -map 0:v -map 1:a -c:v libx264 -preset slower \
  -crf 19 -maxrate 10M -bufsize 20M -pix_fmt yuv420p -profile:v high -level 4.2 -r 60 -c:a aac -b:a 320k -ar 48000 \
  -movflags +faststart SOCIAL_ANXIETY_V2_OPENING_PREVIEW_15S_1080P60.mp4
bash tools/qc.sh SOCIAL_ANXIETY_V2_OPENING_PREVIEW_15S_1080P60.mp4
```

Render cost: about 2–9 s per frame per worker (the hallway shots are the heaviest); 4 workers.
