# STOCKHOLM SYNDROME — 1973 · film V3, the complete film (0–60 s)

Status: **final film delivered for approval** (2026-12-19). The brief is `../BRIEF_FINAL.md` (verbatim). V1 (`../film/`)
and V2 (`../film_v2/`) stay untouched with their previews; this folder started as a copy of `film_v2/`.
Kept as approved: the soundtrack (locked, sample-identical outside the narration duck), the narrator and its level,
Karin's design, the typography, the colour grading, the V2 opening and every cut V1/V2 put on the music.

## Deliverables

| File | What |
|---|---|
| `../STOCKHOLM_SYNDROME_FINAL_1080P60.mp4` | the film: 3600 frames, 1080×1920, 60/1 CFR, H.264 High, AAC 320k 48 kHz stereo |
| `FILM_MIX.wav` | the film audio: the soundtrack + the opening line + the V3 SFX stem (48 kHz / 24-bit) |
| `FILM_MIX_NOSFX.wav` | music + narration only (bit-identical to the approved WAV after the narration duck) |
| `sfx/events_{A..J}.json` | every sound-worthy event of the picture, written from the shot code's own timings |
| `sfx/beds_v3.json` | room tone per shot range after 15 s (hall, vault, street, gas; silent in the stops) |
| `sfx/SFX_EVENTS.md` | the 345 events and the synth that voiced each |
| `SUBTITLE_TIMING_REPORT.md` | the 18 captions against the caption rules |

## The opening (0–15 s): the V2 corrections from the brief

| Brief | V3 |
|---|---|
| ~10 s the cashier's hands unnatural while handling money | S06b: forearms rest on the desk in buttoned cuffs, the hands pitched and gripping; the right hand pushes the stack under the glass, the customer's hand closes over it. The desk grain and the glass streaks are now drawn under her (they had been washing through her sleeve) |
| ~12.8 s the hand by the falling cup separates from the sleeve | D5: the cuff is drawn over the wrist, the hand holds the cup by its handle; D1: the second hand grips the barrel |
| mechanical walks | `ss_walk.js` natural walk on by default: weight transfer, a pelvis drop over the stance leg, anticipation and a lean into the stride, arm swing with lag, hair and coat follow-through |
| gunshot, cup, alarm slightly more audible | +3 dB on the "focus" events (`--focus-db 3`), their limiter window allowed to 9 LU under the music (others stay 12): rounds 13.1 → 10.0 LU under the music, cup 16.9 → 14.1, alarm 15.6 → 12.8. Music and narration untouched |
| cup, liquid, fragments, notes, paper | the notes and papers fall like leaves (sway, flip, settle), flat spinning shards with a glint, a glossy spreading puddle, the newspaper flutters |

## Shot list 15–60 s (132 BPM, bar 1.818 s)

| Shot | Time (s) | Music | Picture |
|---|---|---|---|
| E1 | 15.000–16.364 | after the drop | the hall: he gathers the four hostages against the counter |
| E2 | 16.364–17.727 | brass 3+3+2 | low angle: the gunman on the handset, the demands on the brass stabs |
| E3a/b | 17.727–19.546 | groove | the bank doors: two constables outside; the second criminal walks in and nods to the gunman (19.3) |
| E5 | 19.546–20.909 | build | into the vault: the four against the wall, the door swings to and lands on 20.86 |
| E6 | 20.909–21.364 | — | Karin low 3/4, a fist at her collar, eyes darting to the door |
| E7 | 21.364–21.818 | STOP (heartbeat) | held, the heartbeat push; no sound effects |
| F1 | 21.818–22.727 | night | high wide: the lamp turned down, Elin shivering on the floor, Karin awake |
| F2 | 22.727–23.636 | the lead's call | Elin's arms wrapped, chattering; rack focus to him turning his head |
| F3 | 23.636–25.000 | build | he decides; the leather jacket comes off, hangs from his fist by the collar |
| F4 | 25.000–26.364 | **A major 9 swell, 25.4545** | he kneels behind her and lowers the jacket; it settles on her shoulders on the swell; their eyes meet; nobody smiles |
| F5 | 26.364–27.273 | — | he steps back; she pulls the lapels closed |
| F6 | 27.273–28.636 | E7#9, the G#→G slip 27.62 | Karin watches: her brow knits on the slip, confusion |
| F7 | 28.636–29.091 | conga fill + rip | Elin's face in the collar, eyes close |
| G1 | 29.091–30.000 | groove (trust) | the wristwatch: time-lapse on the card table, the gun beside it |
| G2 | 30.000–31.136 | — | the partner pours from the thermos for Maj, past Karin |
| G3 | 31.136–32.500 | strings answer the lead | Maj talks, the mug in both hands; Elin in the jacket listens |
| G4 | 32.500–33.636 | — | the card game: Sven and the gunman, the slap of a card |
| G5 | 33.636–34.545 | — | Karin takes a cup from the gunman's hand |
| G6a/b | 34.545–35.455 | — | her eyes over the rim slide to the gun; his hand on it (the threat never left) |
| G7 | 35.455–36.364 | tom fill | the room, three days lived in; heads come up on the fill |
| H1 | 36.364–37.273 | brass (police) | Norrmalmstorg at the siege: the police line, the barrier, rifles come up at the bank on 37.045 |
| H2 | 37.273–38.182 | — | her eyes in the framing and light of S01 (the parallel with the opening): a thump overhead, eyes up, then to the door |
| H3–H4 | 38.182–40.000 | **rotary dial, 13 events** | the vintage telephone: her finger dials on the dial notes; the gunman stands over her |
| H5 | 40.000–40.909 | the call connects | she pleads into the handset, a tear, the cord in her fingers |
| H6 | 40.909–41.818 | — | the men listen; Karin soft in front |
| H7 | 41.818–42.727 | snare build | upstairs: the police drill into the floor over the vault |
| H8–H14 | 42.727–45.000 | build, 16ths | she hears the drill; masks go on, rifles come up; the core bit breaks through; his hand tightens; the hostages between the door and the guns |
| H15 | 45.000–45.455 | STOP | everyone looks up at the hole; frozen, desaturated |
| I1 | 45.455–46.364 | **climax** | white hit: tear gas bursts through the drilled holes |
| I2 | 46.364–47.273 | — | Karin coughing in the gas (body only, no voice); Elin, Maj, Sven behind |
| I3 | 47.273–48.182 | — | from above: his gun laid on the floor and shoved away on the kick, the empty hand rises |
| I4 | 48.182–49.091 | the phone answers | the vault door opens, light floods in, masked police come through; hands up |
| I5 | 49.091–50.364 | brass 3+3+2 | out into daylight: Karin in the blanket, an officer's hand on her shoulder; flashbulbs on the brass |
| I5b | 50.364–50.909 | — | the press pack fires into the lens |
| I6 | 50.909–52.273 | — | "Some defended their captors": the men led to the police car; Karin steps after them with an open palm, held back |
| I7 | 52.273–52.727 | Syndrum fill | a photographer's flash into the lens on each hit; the last blooms to white |
| J1–J5, M1–M3 | 52.727–55.227 | ending (the ring) | her face outside; carefully timed memories: the vault, the jacket, the telephone |
| M4, J7 | 55.227–55.909 | — | the police lights; her face, the beacon crossing it |
| stop | 55.909 | STOP, the ring alone | stillness; the quote enters |
| final hit | 56.364 | final hit | a tear, eyes close |
| loop | 58.182–60.000 | loop bed | match dissolve into the film's first frame (S01) |

## Captions (English only; narration only in the opening)

16.55 "He demanded money and / a prisoner's release." · 20.2 "Four lives were / in his hands." · 23.25 "Then something /
unexpected happened." · 26.25 "He gave a freezing hostage / his jacket." · 29.6 "They began talking." · 32.7 "Fear
slowly mixed / with trust." · 37.9 "She called / the Prime Minister." · 40.7 "She begged to leave / with her captors." ·
43.6 "She feared a police assault / would kill them." · 47.0 "After six days, / they were freed." · 49.95 "Some
defended / their captors." · 52.84 "The world called it / Stockholm Syndrome." · 55.93–60.0 "“It's not about love. /
It's about surviving.”" (4.07 s, the longest hold in the film).

## Sound

`tools/ss_sfx_v3.py` = V2's synth set plus the 15–60 s vocabulary: vault door and lock wheel, leather, a shiver,
cards, a pour, a lighter, car doors, rifles, the drill (low-passed ≤ 1.2 kHz), a tiny dial tick (the music carries the
dial), the handset pickup, the gas hiss, a gun on the floor, camera shutters, flashbulbs, cuffs, a distant siren
(A4/E5, −48), an engine. Each event carries its room (hall / vault / street). Coughs are body and cloth movement only:
**no voices of any kind** (house rule; vocal reactions need recordings supplied by the user). Level rule: every 0.4 s
window of the stem at least 12 LU under the music (9 LU for the focus events: gunshots, cup, alarm). The stops at
21.36, 45.0 and 55.91 carry no effects and no beds.

Film mix: −14.1 LUFS integrated, true peak −1.3 dBTP. Delivered file (after AAC, `qc.sh`): 60.000 s, 3600 frames, 60/1, −14.1 LUFS, −1.3 dBFS, no black frames, 68 MB.

## History notes

- Thursday 23 August 1973, Kreditbanken, Norrmalmstorg, Stockholm. Jan-Erik Olsson took four bank employees hostage
  and demanded money and the release of Clark Olofsson, who was brought to the bank. The siege lasted six days
  (23–28 August) in the vault. The hostages here are fictional stand-ins (Karin, Elin, Maj, Sven); the robbers are
  not named on screen.
- The jacket: the robber put his jacket over a cold, shivering hostage, **another** hostage than the protagonist (as
  the brief requires).
- The call: a hostage telephoned Prime Minister Olof Palme and asked to be allowed to leave with the robbers; she
  feared a police assault more than her captors. The Prime Minister stays off-screen.
- The end: police drilled into the vault from above and released tear gas on 28 August; the robbers surrendered.
  Afterwards some hostages defended their captors.
- "Stockholm syndrome" is a popular term coined after the event; it is **not** an established psychiatric diagnosis.
  The film presents it as "the world called it", and the closing quotation as the film's own reading
  (dramatisation), not a documented statement. No romance is invented.

## Code (film_v3/src)

Load order (`stockholm.html`): V1 files → `ss_v2_base.js`, `ss_walk.js`, `ss_v2_a.js` … `ss_v2_d.js` →
`ss_v3_base.js`, `ss_v3_e.js` … `ss_v3_j.js` → `ss_main.js`.

| File | What |
|---|---|
| `ss_v3_base.js` | the second criminal (`SS.partner`: dark-blond, a side-swept fringe, a short beard, denim leather jacket), `SS.gunmanShirt` (the jacket off), the story clock `ssV3Day` (day, wear) and `ssV3Cast` (stubble grows, fatigue) |
| `ss_v3_e.js` … `ss_v3_j.js` | the sections E (captivity), F (the jacket), G (trust), H (the reversal), I (the rescue), J (the ending and the loop) |
| `cv_torso2.js` (changed) | `P.jacketOff` for `leather70` (the striped shirt alone) |
| `ss_sets.js` (changed) | the vault's ring and door edge follow `beaconK` (no police blue before the police) |
| `ss_v2_c.js`, `ss_v2_d.js`, `ss_walk.js` (changed) | the opening corrections above |
| `ss_main.js` (changed) | the captions 15–60 s |
| `tools/ss_sfx_v3.py` | the V3 SFX stem |

## Rebuild

```bash
source ../../../setup/env.sh
NOCAP=1 node tools/stills.js stockholm.html /tmp/st 16 20 24.4 25.5 30 33 38.6 40.5 44 46.5 49.5 51.5 54 57
python3 tools/ss_sfx_v3.py --music FILM_MIX_NOSFX.wav --out /tmp/sfx_v3.wav --report sfx/SFX_EVENTS.md
python3 tools/add_sfx.py --mix FILM_MIX_NOSFX.wav --sfx /tmp/sfx_v3.wav --out FILM_MIX.wav
node tools/subtitle_report.js stockholm.html
bash tools/render_segments.sh stockholm.html 3600 /tmp/render 60
ffmpeg -f concat -safe 0 -i /tmp/render/list.txt -i FILM_MIX.wav -map 0:v -map 1:a -c:v libx264 -preset slower \
  -crf 19 -maxrate 10M -bufsize 20M -pix_fmt yuv420p -profile:v high -level 4.2 -r 60 -c:a aac -b:a 320k -ar 48000 \
  -movflags +faststart ../STOCKHOLM_SYNDROME_FINAL_1080P60.mp4
bash tools/qc.sh ../STOCKHOLM_SYNDROME_FINAL_1080P60.mp4
```
