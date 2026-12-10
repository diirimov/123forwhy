# The Christmas Truce — 1914

Status: **film V2 delivered, awaiting review** (2026-12-10; V1 kept in `film_es/`). The soundtrack `CHRISTMAS_WITHOUT_WAR` is locked: the user
moved on to the animation without asking for music changes. Rendered in the **English Sweat style** at the user's request
("use this as example for animation, this style better"): parchment paper, sepia/ink grade, brown ink outlines, flat
cel fills with soft painted shading, big close-up portraits and hand/object inserts.

## V2 (film_v2/) — refinement, 2026-12-10

`film_v2/THE_CHRISTMAS_TRUCE_V2_FINAL_1080P60.mp4` refines V1 (same story, captions, style and locked soundtrack; V1 in
`film_es/` is untouched). What changed and why:

| Area | Change |
|---|---|
| Motion | new `src/act.js`: personas, gaits with planted feet (stroll, walk, march, jog, run, trudge), kicks with wind-up and follow-through, sitting/getting up, 18 gestures (talk, laugh, belly laugh, smoke, warm hands, stamp, point, wave, cheer, cap wave, clap, drink, show, sing, watch…) so background men act instead of standing |
| Sets | new `src/deco.js`: layered lit cloud banks, light rays, garlands, paper-lantern strings, MERRY XMAS / FROHE WEIHNACHTEN signs, ladders, crates, mail parcels, mess tins with steam, dugout, icicles, battlefield clutter (wheels, helmets, tufts, broken trees), foreground snow banks with wire; `ground()` fix for high-angle shots |
| 0–4 s | one-point trench at night: brazier with sparks, men warming hands, a smoker, a sentry, a sleeper, an unlit decorated tree, Tom in the foreground looking up; the flare dies on "stopped" |
| 21.8–23.6 s | three-beat handshake on the stop hits: clasp ECU (squeeze on hit 1) → profile two-shot under a huge moon (hit 2) → smiling faces with glistening eyes (hit 3) |
| 36.4–47.3 s | football rebuilt as an 11-shot sports edit: caps land on the first kicks, run-up on the roll, kick-off on the crash, chest control on the clap, passes on the woodblocks from a high angle, a slip that sits up laughing, tackle and hop, the shot on the 43.64 downbeat, keeper dive, goal on a woodblock, cap drops in on the clap, celebration on the 45.45 crash |
| 47.3–49 s | help-up rebuilt with full bodies side-on (V1's crossed arms gone) |
| Farewell | trudging movers glancing back; goodbye = handshake + hand on shoulder; lone lit tree with a parcel and a cap at the end |
| Audio | narration duck raised 5 → 7 dB for intelligibility; still sample-identical to the approved WAV from 3.65 s |

## Deliverables and specs
| File | Spec |
|---|---|
| `music/CHRISTMAS_WITHOUT_WAR_FINAL.wav` | 48 kHz / 24-bit, −13.99 LUFS, −1.20 dBTP, 132 BPM, 66.205 s (see `music/README.md`) |
| `film_es/audio/FILM_MIX.wav` | approved WAV + narration (Kokoro `bm_george`, speed 1.25, starts 0.12 s), music ducked 5 dB only under the line (attack 0.12 s, release 0.45 s); **sample-identical to the approved WAV from 3.65 s**; −14.03 LUFS, −1.2 dBTP |
| `film_v2/THE_CHRISTMAS_TRUCE_V2_FINAL_1080P60.mp4` | 1080×1920, 60/1 CFR, H.264 High yuv420p, AAC 320k 48 kHz, 3972 frames, 66.204 s, 86.6 MB; −14.0 LUFS, LRA 2.8, −1.2 dBFS true peak after AAC; blackdetect clean. Mix `film_v2/audio/FILM_MIX.wav` ducks 7 dB under the line only |
| `film_es/THE_CHRISTMAS_TRUCE_FINAL_1080P60.mp4` | 1080×1920, 60/1 CFR, H.264 High yuv420p, AAC 320k 48 kHz, 3972 frames, 66.204 s, 86.6 MB; −14.0 LUFS, −1.2 dBFS peak after AAC; blackdetect clean |

Folder notes: `film/` is the untouched template (Dead Queen gen-2 Chromium stack) from `tools/new_episode.sh`; it was not
used. `film_es/` is the film: a copy of the archived English Sweat V3 engine (Node + `@napi-rs/canvas`) with new
modules `src/ww1.js` (1914 British and German uniforms, caps, greatcoats, puttees, jackboots, scarves), `src/front.js`
(skies, Flanders horizon, snow ground, sandbag parapets, trench walls, barbed wire, craters, stumps, candle-lit Christmas
trees, lanterns, brazier, snowfall, breath clouds, ink music notes, photographs, the Princess Mary tin, chocolate, cigar,
1914 football, the Christmas card), `src/cast.js`, `src/shots/*.js` and `src/film.js`.

## Sync table (time → music → picture)
| Time (s) | Music | Picture |
|---|---|---|
| 0.00 | hook from sample 0 | frame 0 inside the night trench, snow falling, breath, brazier and lantern flicker |
| 0.13–3.15 | narration over the intro | word-by-word subtitle; "1914…", "war", "stopped." in gold |
| 2.4–2.9 | "war stopped" | the star shell over no man's land dies out |
| 3.64 | drop (crash, timpani) | cut to Tom's face; title "FLANDERS, 1914 / Christmas Eve" slams in |
| 7.27 | violins enter | Karl strikes a match; candles on the tiny tree light on the next beats |
| 9.09 | E-major magic bar, bells | Christmas trees light up one by one along the German line, one per bell/melody note |
| 10.91 | crash | the Germans sing; ink music notes drift toward the British |
| 14.55 | march drum | the British sing back (notes fly the other way) |
| 16.36 / 18.18 | build / pre-chorus | Karl rises over the parapet, hands up; Tom climbs out, Sarge lets go of his sleeve |
| 21.82 / 22.17 / 22.50 | three stop-time hits | handshake ECU on hit 1; the iconic profile two-shot against the moon on hit 2; push-in and flash on hit 3 |
| 23.64 | celebration drop | dawn of Christmas Day; men pour out of both trenches; "Christmas Day" |
| 29.09 | magic bar | Tom and Karl swap caps on beat 2 and laugh; a brass button |
| 34.55 | — | Sarge lifts the football on beat 1 + 16th; every head turns |
| 38.18 | crash (reel) | the kick-off: boot, ball rockets out of frame |
| 41.0 | beat 3 | a Tommy slips and lands on his back in a puff of snow |
| 43.41 | toms fill | Tom's sliding tackle on Karl |
| 45.45 | hook return | goal behind us → caps thrown into the air, the celebration |
| 49.09 | farewell section | sunset, bread broken over a tiny tree on an ammunition box |
| 52.73 | — | Karl's smile fades as he looks back toward his own line |
| 54.55–57.27 | — | handshake becomes an embrace; the card pressed into Tom's hand |
| 57.27 | G → G minor | they walk apart in the dusk |
| 58.18 | resolution | Tom turns back; far away Karl raises his hand |
| 60.00 | — | the card by candlelight: "Frohe Weihnachten 1914 — für Tom, von Karl" |
| 61.82–66.2 | final chord | crane up over the whole front at night, candles along the line; end card "For a moment, / humanity was stronger than war." |

## Story table
| Time (s) | Scene |
|---|---|
| 0–7 | Christmas Eve: the cold British trench; Tom and a photograph of his mother and sister |
| 7–16 | the Germans light candles on little trees along their parapet and sing; the British answer |
| 16–24 | Karl steps out unarmed; Tom climbs out; they meet and shake hands |
| 24–36 | Christmas Day: hundreds join them; chocolate for a cigar; caps and buttons; photos from home; a football |
| 36–49 | the match in no man's land: kick-off, slip, tackle, goal, celebration; Karl pulls Tom out of the snow |
| 49–58 | sunset: bread shared; the men drift back; goodbye as friends; a Christmas card |
| 58–66 | Tom looks back; the card; the whole front at night; end card |

## History notes
- The truce happened along parts of the Western Front, mostly in Flanders (around Ypres, Ploegsteert and
  Messines), on Christmas Eve and Christmas Day 1914, unofficially and against the wishes of senior commanders.
- German soldiers placed small Christmas trees with candles on their parapets and sang carols ("Stille Nacht" among
  them); British troops answered with their own songs. Men from both sides met in no man's land, shook hands, swapped
  food, tobacco, buttons and cap badges, and showed each other photographs. Many also used the lull to bury their dead
  (not shown, to keep the tone).
- Football is described in letters from soldiers of both sides; how many real matches took place, and how organised
  they were, is debated by historians. The film shows one informal kick-about.
- British soldiers received the brass Princess Mary Christmas gift tin (tobacco or chocolate) at Christmas 1914.
- Tom (British), Karl (German), the ginger Sarge and old Hans are fictional, standing for the many men involved.
  "Mum & Rosie", "Deine Greta" and the card are invented details.
- The truce was not repeated on that scale; in the following years commanders forbade fraternisation.

## Rebuild
```bash
source setup/env.sh                                    # from the repository root
cd episodes/christmas_truce_1914/film_es && npm install
python3 tools/ct_beatmap.py                            # music beat map -> data/beatmap.json
python3 tools/ct_narration.py                          # Kokoro bm_george -> audio/narration.wav + data/narration.json
python3 ../film/tools/mix_film.py --music ../music/CHRISTMAS_WITHOUT_WAR_FINAL.wav --voice audio/narration.wav \
  --start 0.12 --duck 5 --release 0.45 --out audio/FILM_MIX.wav
node tools/cast_sheet.js /tmp/cast.jpg                 # model sheet
node render.js sheet /tmp/sheet.jpg 0.3 66.1 48 8      # contact sheet
node render.js final 4                                 # -> THE_CHRISTMAS_TRUCE_FINAL_1080P60.mp4 (~35-45 min on 4 cores)
```
