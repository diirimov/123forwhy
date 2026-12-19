# STOCKHOLM SYNDROME — 1973 · film V2, the opening (0–15 s), the quality pass

Status: **V2 opening delivered for approval** (2026-12-19). The brief is `../BRIEF_V2_OPENING.md` (verbatim). V1 stays
untouched in `../film/` and `../STOCKHOLM_OPENING_PREVIEW_15S_1080P60.mp4`; this folder started as a copy of it.
Kept as approved: the soundtrack (locked), Karin's design, the typography, the palette, the narration and its level,
the captions, the title and every cut that V1 put on the music.

## Deliverables

| File | What |
|---|---|
| `../STOCKHOLM_V2_OPENING_PREVIEW_15S_1080P60.mp4` | the revised first 15 s: 900 frames, 1080×1920, 60/1 CFR, H.264 High, AAC 320k 48 kHz |
| `FILM_MIX.wav` | V2 film audio: the soundtrack + the opening line (unchanged) + the V2 SFX stem |
| `FILM_MIX_NOSFX.wav` | music + narration only (identical to V1's; bit-identical to the approved WAV after 3.635 s) |
| `sfx/events_{A,B,C,D}.json` | every sound-worthy event of the picture, written by the shot code's own timings |
| `sfx/SFX_EVENTS.md` | the 160 events and the synth that voiced each |

## What changed (brief → V2)

| Brief | V2 |
|---|---|
| 0–3 s: trembling lower lip, faster irregular breathing, nervous eye darts, brow asymmetry, shoulder tension, a frightened glance at the armed man | `cv_face2.js` gained `lipQ` (lower-lip quiver, chin strain), `browAsym`/`browTw`; `ss_v2_base.js` `ssFearBreath` (fast in-breaths with catches) and `ssDart` (held fixations, quick jumps). The glance: eyes snap to him on the clap (1.364), head turns 1.40–1.60, looks away 1.70 |
| the blue light read as a vertical overlay | V1's screen band removed: a rotating beacon outside the door gap; the blue pool slides across her face, hair and blanket, a blue rim on the door side, a blue catchlight; each figure lit in its own layer (no spill on the frame) |
| 3–6 s vault: hostages hard to read; detail, separation, fear, breathing, sitting poses, reflected light, contact shadows; the lying hostage alive | medium-wide with every face below the title: Sven and Maj seated on the floor (knees up, shins and shoes), Elin on her side on a coat, eyes open, slow blinks, breathing, her hand creeping up; water stains, the folded day gate, hinge knuckles, vent, cable, phone line, numbered box plates, thermos, cups, radio; warm and blue rims, contact shadows; each breathes on its own clock |
| 6–8 s street: mannequins, walks, trees, storefronts, traffic, less blur | `ss_walk.js`: planted feet (heel at strike, ball at heel-off), weight transfer, pelvis twist and sway, alternating arm swing, hair and coat lag, different cadences and speeds; 10 walkers, standing people (reader, kiosk, a talking pair), cars with turning hubcaps both lanes, the bus, a cyclist, five lindens in the wind, six storefronts with awnings and signs, café foreground, parked bike, pigeons walking and taking off; **no foreground blur**; lower camera |
| 8–10 s hall: the bag woman mechanical; more life; the protagonist's interaction | the bag woman walks toward the lens on the kicks with a pendulum handbag (stateless damped pendulum) and a natural free-arm swing; a queue that shifts weight, a man checking his watch, a reader on the bench, a porter, a clerk, Sven on the phone, Maj stamping on the beat, Elin typing; desk lamps, ledgers, forms. At the counter: an overhead of her hands drawing notes on the 8ths and tapping the stack square (9.517); through KASSA 1 she smiles, slides the notes under the glass, the customer's hand takes them; the back office alive |
| 10–13 s robbery: energy, doors, momentum, recoil, staggered reactions, physics | see the D shots below: doors burst inward and rebound, he charges in, three recoiling rounds into the ceiling (flash, casings, plaster chunks, the lamp swinging), the newspaper man throws his forearms over his head, the old man stumbles back over the rope and sits down hard, a teller ducks, a woman hurries away, a bag spills, Sven drops and his handset falls; the cup skids, tips, pours, shatters on the clap with shards, crown and spreading puddle |
| 13–15 s: freeze, eyes widen, sudden breath, raised shoulders, trembling hands, natural development | 13.64–13.95 frozen (no blink, lips apart), eyes widen 13.93–14.10, the sharp breath on the beat 14.091 (shoulders jump and stay up, jaw drops), fear builds 14.06–14.42, a fist to her mouth and a flat hand on her chest, both trembling; a banknote slides off her knee; the bell; back to her in the red light |
| Sound: doors, gunshot with indoor reverb, paper, cup, brief human reactions, alarm | `tools/ss_sfx_v2.py` (below). Human reactions are **physical only** (bodies dropping, shoe scuffs, cloth, a bag, a post): no synthesised voices (house rule) |

## Shot list V2 (132 BPM, bar 1.818 s)

| Shot | Time (s) | Music | Picture |
|---|---|---|---|
| S01 | 0.000–1.818 | hook at 0, thump 0.909, clap 1.364 | Karin ECU in the vault, the beacon's blue sweeping her face; the ring jolts her; freeze on the thump; the glance at the gunman on the clap |
| S02 | 1.818–3.636 | stop 3.182 | three-quarter, rack focus: a stolen glance 2.273; on the stop her eyes go to him, the focus pulls, he turns to her |
| S03 | 3.636–5.455 | title accent 3.636 | the vault wide, everyone flinches on the title; he snaps to the gap 4.091; Elin's hand; Maj's flick 4.545 |
| S04 | 5.455–7.273 | groove; pigeons 6.364 | Norrmalmstorg: walkers, traffic, the bank closing the street |
| S05 | 7.273–9.091 | groove; stamps on the beats | the hall: the bag woman walking to the queue, the tellers at work |
| S06a | 9.091–9.545 | 8ths | overhead: her hands count two notes and tap the stack |
| S06b | 9.545–10.455 | beats | through KASSA 1: smile, notes under the glass, the customer takes them, her glance at the doors |
| D1 | 10.455–10.909 | stop + Syndrum fill | low inside the doors: the leaves burst in (slams 10.497 / 10.520, rebound), he charges, footfalls 10.576 / 10.707 / 10.839 |
| D2 | 10.909–11.364 | impact + crash | low angle: rounds 10.909 / 10.966 / 11.023 into the ceiling, shout 11.12, levels the gun 11.2 |
| D3 | 11.364–12.273 | clap 11.364 | the hall reacts, staggered (11.39–12.27) |
| D4 | 12.273–12.727 | clap 12.273 | Sven drops below the desk; the handset clacks down 12.59 |
| D5 | 12.727–13.636 | clap 13.182 | the cup: skid 12.736, over the edge 12.808, shatter 13.182, notes land 13.55 / 13.59 |
| S09b | 13.636–14.545 | rip 14.214 | the reaction, crouched behind the counter |
| S10 | 14.545–14.773 | the drop | the alarm bell (striker at 32nd notes) |
| S10b | 14.773–15.0 | drop | Karin in the red light |

Captions, title, narration and flashes come from V1's driver unchanged, except the white flash at 10.9091 (0.5 → 0.2,
because D2 now draws its own muzzle flashes).

## Code (film_v2/src)

V1's shots remain as a fallback: `ss_v2_base.js` lets a section claim a time range (`ssSection`), and `ss_main.js`
drops the V1 shots that start inside a claimed range. Load order: V1 files, then `ss_v2_base.js`, `ss_walk.js`,
`ss_v2_a.js` … `ss_v2_d.js`, `ss_main.js` (see `stockholm.html`).

| File | What |
|---|---|
| `ss_v2_base.js` | section registry, `shot2`, `ssFearBreath`, `ssDart` |
| `ss_walk.js` | the walk: `ssWalkPose` (planted-foot chain, heel/ball pinning, perspective option `o.persp`), `ssWalk` (arms, hair, face, `o.bag` pendulum handbag), `ssPendulum` |
| `ss_v2_a.js` | S01–S03 (the vault, the beacon light, the hostages) |
| `ss_v2_b.js` | S04–S05 (the square, the hall) |
| `ss_v2_c.js` | S06a, S06b, S09b, S10, S10b (the counter, the reaction, the alarm) |
| `ss_v2_d.js` | D1–D5 (the robbery) |
| `cv_face2.js` (changed) | `lipQ`, brow asymmetry and twitch |
| `cv_fig2.js` (changed, backward compatible) | `hipYaw`, `floorTilt`, `twist`, `chestYaw` for the walk |
| `ss_lib.js` (changed) | `ssCatch(…, {open})`: catchlights close with the lids |
| `lab/sw_walk.html` | walk test bench; `lab/sB_film.html` the section-B lab page |

## Sound

`tools/ss_sfx_v2.py` reads `sfx/events_*.json` and voices each event by its kind (door shove / slam / rebound,
gunshot, casing, plaster, paper, cup, shards, coffee, footsteps by surface, body, scuff, cloth, stanchion, rope, bag,
coins, handset, stamp, typing, crank, car, bus, bicycle, pigeons, alarm bell…). All synthesised and seeded, HP 70 Hz,
LP 8.5 kHz. Rooms: a marble-hall reverb (RT60 1.35 s) for the bank (the gunshots go fully into it), a damp short room
for the vault, open air for the square; beds: vault hush, the square's air and traffic, the hall's room tone. The
alarm bell is an electric bell trilling at 32nd notes (17.6 Hz) on A-minor chord tones (A5 E6 C7 E7) so it sits in the
track's key. **Level rule:** a down-only local limiter keeps every 0.4 s window of the stem at least 12 LU under the
music (+3 LU more under the narration; 6 LU inside the 10.454 stop, where the doors are the sound). Measured per
section (music → SFX): narration 28 LU under, vault 34, street 25, hall 31, counter 26, doors 7 (the stop), burst 13,
panic 21, cup 17, reaction 27, alarm 15. Music identical outside the narration duck; narrator level unchanged.

## History notes

Unchanged from V1 (`../film/README.md`): Kreditbanken, Norrmalmstorg, Thursday 23 August 1973; fictional hostages
(Karin, Elin, Maj, Sven); "Stockholm syndrome" is a popular term, not an established diagnosis; no romance; the jacket
episode involved another hostage.

## Rebuild

```bash
source ../../../setup/env.sh
NOCAP=1 node tools/stills.js stockholm.html /tmp/st 0.5 4.6 6.4 8.2 9.8 10.6 11.0 11.6 13.2 14.3
python3 tools/ss_sfx_v2.py --music FILM_MIX_NOSFX.wav --out /tmp/sfx_v2.wav --report sfx/SFX_EVENTS.md
python3 tools/add_sfx.py --mix FILM_MIX_NOSFX.wav --sfx /tmp/sfx_v2.wav --out FILM_MIX.wav
bash tools/render_segments.sh stockholm.html 900 /tmp/render 16
ffmpeg -f concat -safe 0 -i /tmp/render/list.txt -i FILM_MIX.wav -map 0:v -map 1:a -t 15 -c:v libx264 -preset slower \
  -crf 19 -maxrate 10M -bufsize 20M -pix_fmt yuv420p -profile:v high -level 4.2 -r 60 -c:a aac -b:a 320k -ar 48000 \
  -af "afade=t=out:st=14.9:d=0.1" -movflags +faststart ../STOCKHOLM_V2_OPENING_PREVIEW_15S_1080P60.mp4
bash tools/qc.sh ../STOCKHOLM_V2_OPENING_PREVIEW_15S_1080P60.mp4
```
