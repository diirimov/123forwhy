# Film V3 — the complete 60.87 s film: plan, ownership and rules

Brief: `../BRIEF_FULL_FILM.md` (verbatim). Music: `../music/full/SOCIAL_ANXIETY_B_FINAL.wav`, LOCKED (60.870 s,
3652 frames at 60 fps). `film_v3/` started as a copy of `film_v2/` (kept unchanged).

## Story spine: what he imagines vs what actually happens

Each section has the same shape: a relatable everyday moment, the overthinking (SUBJECTIVE look: colder, tighter
vignette, shallow focus, faces turned to camera), then what is really happening (OBJECTIVE look: balanced natural
colour, deep focus, people busy with their own lives). Captions: first person = his thought (key word cold blue
`#9ab4ff`), third person = what was really happening (key word gold).

| Bars | Time (s) | Section | Picture | Captions |
|---|---|---|---|---|
| 1–9 | 0–15.2 | opening (V2, polished) | door, classroom turn, eye, title, bedroom, mirror, corridor, phone, the laugh, the strap | 3 (unchanged) |
| 9–13 | 15.217–22.609 | CORRIDOR | walking on: background faces seem to glance and whisper (imagined; glock giggle 16.956); 17.826 a girl ahead smiles and waves his way, he waves back awkwardly; 19.130 a boy jogs past him into her hug — the wave was never his; his hand turns into a hair fix, the cringe on the 20.435 giggle; 21.739 OBJECTIVE wide: nobody noticed, everyone busy; he slips into the classroom | "Are they laughing at me?" 15.33–17.72 · "Oh. That wasn't for me." 19.25–21.60 |
| 14–20 | 22.609–34.783 | CLASSROOM | 22.609 HIT: the teacher turns from the board (3x + 6 = 21) and calls on him; FREEZE 23.043–23.913 (band silent, heartbeat): every head turns (imagined spotlight), alive, never frozen; 24.348 notebook ECU: "x = 5" circled, the pen trembles, his mouth opens, nothing; 27.826 MUFFLE: push into his eyes, faces stretch, the answer swims away, his heart under the water; 31.304 OBJECTIVE wide: half the class doodling or gazing out of the window, the teacher kindly moves on; another student answers, the teacher writes x = 5 on 33.043; his notebook: x = 5; 34.348 he closes it | "I knew the answer." 24.45–26.75 · "Why can't I say it?" 28.00–30.35 · "That was my answer." 32.50–34.65 |
| 21–26 | 34.783–45.217 | LUNCH | warm drop: a living cafeteria; he stands with his tray; 36.522 his POV: the table with Lily, Zoe and two friends, an empty chair (Lily's bag on it); 38.261 IMAGINED: he arrives, the talk stops, everyone stares; 40.0 REAL: still standing there, he starts toward them; 41.739 Lily sees him, smiles, lifts her bag off the chair — he is looking at his tray and misses it; DROPOUT 42.609 he stops mid-step (alive); 43.043 turns away to an empty table by the window; 43.478 wide: he sits alone, Lily's smile fades, the bag goes back; light sinks toward night | "Just go sit with them." 34.93–37.60 · "What if they / don't want me?" 38.40–41.20 · "She was saving / him a seat." 41.87–44.20 |
| 27–32 | 45.217–55.652 | NIGHT | 2:47 AM, moonlight and phone glow, he lies awake; memories replay on the cues (48.261 the corridor laugh, 49.565 the classroom, 50.44 the lunch turn, the mirror smile), distorted by his mind; he types "hey can I sit with you guys tomorrow?" and deletes it letter by letter on the ticks; the clock 3:58; STOP 55.217 the phone face down, the dark, his open eyes | "Did I look stupid today?" 45.40–47.95 · "Why didn't I just / say something?" 51.00–53.60 |
| 33 | 55.652–57.391 | REVEAL | the opening texture again: the same morning moment seen OBJECTIVELY from the front of the class: the door opens, two or three glance up for a second and go back to their own things | "They forgot in seconds." 55.80–57.95 |
| 34–35 | 57.391–60.870 | END + LOOP | him awake, 4:12; 59.130 final hit: morning, his hand on the classroom door lever again (the day starts over); the last frame flows into frame 0 | "He replayed it for hours." 58.10–60.75 |

## Ownership (one owner per file; read anything, edit only your own)

| Fork | Range | Files it owns | Globals prefix |
|---|---|---|---|
| A | 0–12.174 polish | `sa2a.js`, `sa2b.js`, `sa_bedroom.js`, `sa2_noah.js` | `s3a` |
| B | 12.174–22.609 | `sa2c.js`, `sa_corridor.js`, `sa_shots_school.js`, `sa3_corridor.js` | `s3b` |
| C | classroom people 0.87–5.22, 22.609–34.783, 55.652–57.391 | `sa_class.js`, `sa3_class.js` | `s3c` |
| D | 34.783–45.217 | `sa3_cafe.js` | `s3d` |
| E | 45.217–55.652, 57.391–60.870 | `sa3_night.js` | `s3e` |
| integrator | all | `sa2_shared.js`, `sa_main.js` (captions, title, driver), `film*.html`, tools, audio | — |

Shared helpers (`sa2_shared.js`): `saClearShots`, `SA_HEART`/`saHeart` (now with the classroom freeze, the muffle, the
lunch dropout and the night stop), `SA_STOPS`, `saShotAt`/`saReplay` (draw the film's own frame at t0 again: memories,
reprises), light helpers, `saTunnel`, `saTremor`, `saDrift`.

## Rules for every scene

- Hands and arms: drawn continuously from the shoulder socket, wrist and cuff joined, fingers wrapping what they hold,
  no floating hand, no one-frame pops, nothing cut by a layer box. Check 100 % crops of every hand.
- Nothing ever freezes: musical silences are held breaths (breathing, blinks, eye darts, a swallow, cloth settling,
  background life), never a static frame. Cameras ease in and out; no abrupt zoom jumps inside a beat.
- Body weight: weight shifts and settles, shoulders and hips counter, steps planted on the kicks.
- Microexpressions: brow tension, lid tension, lip presses, swallows, asymmetric smiles, planned blinks and saccades.
- Environments detailed, lit and alive (motivated key, contact shadows, depth of field, dust or light flicker,
  background people with their own independent business, never cloned or in sync).
- Captions sit in the band at y ≈ 1300–1420: keep key faces, phone text and key hands above y ≈ 1250 while a caption
  is up; no cut within 0.12 s of a caption's in or out time.
- Deterministic (no Math.random, no Date); keep the render under ~6 s/frame per worker where possible (cache blurs).
- Review: a still every 0.3 s of the range, dense strips on actions, 100 % crops of hands and faces, before reporting.
