# STOCKHOLM SYNDROME — 1973 · film V1, the opening (0–15 s)

Status: **opening delivered for approval** (2026-12-18). The brief (`../BRIEF_FILM.md`) asks for the first 15 s
only and says to stop until the user approves it. The remaining 45 s are not started.

## Deliverables (first delivery)

| File | What |
|---|---|
| `../music/full/STOCKHOLM_CRIMINAL_DISCO_FINAL.wav` | the complete 60 s soundtrack (locked once approved) |
| `../STOCKHOLM_OPENING_PREVIEW_15S_1080P60.mp4` | the first 15 s: 900 frames, 1080×1920, 60/1, H.264 High, AAC 320k |
| `../review/frames/` | full-resolution representative frames |
| `../review/STOCKHOLM_vs_KURU_TETANUS.jpg` | a side-by-side comparison with frames of the delivered Kuru and Tetanus films |
| `FILM_MIX.wav` | the film's audio: the soundtrack + the opening line (ducked 5 dB under the voice only) + the SFX stem |
| `FILM_MIX_NOSFX.wav` | the same without SFX (`tools/mix_film.py`; music bit-identical after 3.635 s) |
| `SUBTITLE_TIMING_REPORT.md` / `.csv` | caption timing against CLAUDE.md §5 |

## Stack

A copy of the COVID-19 film V5 stack (the gen-2 core, the Tetanus / Hantavirus V2 face and body modules, the COVID
V2 face, torso, arms, hands, city and traffic), with the COVID shots removed. Everything Stockholm lives in `src/ss_*`
(load order in `src/LOAD_ORDER.txt`, page `stockholm.html`):

| File | What |
|---|---|
| `ss_lib.js` | helpers (`cvBlurLayer`, `ssLightPass` multiply light maps, motes, hand-held drift) |
| `ss_cast.js` | the cast: Karin (the lead hostage), the gunman (aviators, moustache, sideburns, the shag), Elin, Maj, Sven; 1973 hair (`feather70`, `shag70`, `bob70`, `perm70`), moustache, sideburns, glasses; new skins |
| `ss_tex.js` | procedural textures in perspective (concrete, terrazzo, wood, plaster, stone, steel, asphalt, cobble) |
| `ss_props.js` | the m/45-type submachine gun, banknotes, cup and saucer, rotary phone, typewriter, clock, alarm bell, pendant lamps, paper |
| `ss_sets.js` | the vault (circular door, deposit boxes, concrete, pipes, emergency lamp, the hostages' things) |
| `ss_figs.js` | the gunman figure (gun pose by socket, `gunAt`, `gunRotAbs`, support hand `supAt`/`supHand`), the muzzle flash |
| `ss_hall.js` | the banking hall (four KASSA windows, teak counter, glass, terrazzo, pendant lamps, sun shafts, doors with the street beyond), `ssPerson70` crowd generator, writing desk, plants, queue stanchions |
| `ss_street.js` | Norrmalmstorg: facades and shops (KAFÉ, KONDITORI, TOBAK, UR & GULD, BLOMMOR), the Kreditbanken building, 1970s saloons and a bus, lindens, the kiosk, café table, planter, bicycle, menu board, morning shadows |
| `ss_shots_open.js` | S01–S05 (the vault, the square, the hall) and the hall's people (tellers, customers, walkers, the newspaper reader) |
| `ss_shots_open2.js` | S06a–S10 (the counter, the robbery, the cup, the alarm) |
| `ss_main.js` | the driver: title, captions, flashes, post |
| `lab/ss.html` + `lab/sslab.js` | model sheets: cast, Karin's expressions, crowd, hands, gun poses |

## Shot list (0–15 s, 132 BPM, bar 1.818 s)

| # | Time (s) | Music | Picture |
|---|---|---|---|
| S01 | 0.000–1.818 | ring at 0.000 (hook from sample 0), clap 1.364 | Karin ECU in the vault, the police beacon sweeping blue across her face, the gunman out of focus in the doorway; the ring jolts her; thump overhead on 0.909, her eyes go up; on the clap they snap to him |
| S02 | 1.818–3.636 | stop + ring + rip at 3.182 | three-quarter on her, the gunman soft behind; on the stop her eyes cut to him and the focus pulls to him |
| S03 | 3.636–5.455 | title accent 3.636 | the vault wide: the circular door, deposit boxes, the other hostages on the floor, the gunman standing guard; **STOCKHOLM / SYNDROME** lands on the accent (held to 6.3) |
| S04 | 5.455–7.273 | the groove opens, ring 6.364 | Norrmalmstorg, the morning: cars, a bus, walkers on the zebra, pigeons, the kiosk, a man reading his paper at a café table, a planter, a bicycle; two walkers pass close to the lens; the Kreditbanken building closes the street |
| S05 | 7.273–9.091 | groove | the banking hall wide: the queue at four windows, tellers behind glass, a woman crossing, a woman in a mustard knit waiting in the foreground (she glances back on the beat) |
| S06a | 9.091–9.545 | 8ths | Karin's hands counting hundred-kronor notes, one per 8th; her coffee steaming |
| S06b | 9.545–10.455 | beat 9.545, 10.0 | through the glass of KASSA 1: she looks up, smiles at the customer, nods; at 10.3 her eyes flick to the doors |
| S07 | 10.455–10.909 | stop + Syndrum fill | the doors fly open; the gunman against the white street, the gun under his arm; one step in |
| S08a | 10.909–11.364 | impact + crash (the shot) | low angle: three rounds into the ceiling on the 16ths (10.909, 10.966, 11.023); flash lights him; plaster rains; casings fly |
| S08b | 11.364–12.727 | clap 11.364 | the hall: the customers drop in a wave, hands over heads; the tellers sink behind the counter; papers fly off the counter |
| S09a | 12.727–13.636 | clap 13.182 | the camera rides down with Karin's cup from the desk to the floor; it shatters exactly on the clap; notes see-saw down |
| S09b | 13.636–14.545 | rip 14.214 | Karin ECU behind the counter, frozen; a tremor on 14.091; her eyes slide toward him |
| S10 | 14.545–15.0 | the drop: the alarm ring | the alarm bell on the wall, red pulses; the 45 s continuation starts here |

Captions (Inter 800, banded, y ≈ 1390): "In 1973," + "A hostage feared the police / more than her captor."
(word-timed to the narration) · "Stockholm, Sweden. / August 23, 1973." · "A gunman stormed / into the bank." ·
"He took four / employees hostage."

Narration: "In 1973, a hostage feared the police more than her captor." Kokoro `bm_george`, speed 1.32, 3.52 s,
starting at 0.045 s; the music is ducked 5 dB under the line only.

SFX (`tools/ss_sfx_open.py`): synthesised, no voices, low-passed at 8.5 kHz, every 0.4 s window at least 12 LU under
the music (the doors' bang inside the 10.454 stop is the exception): the thump overhead, street air and two cars,
heels on the terrazzo, banknotes, typing in the back office, the doors, three muffled rounds, plaster, casings, the
customers dropping, the cup's shatter.

## History notes (what the opening shows and what it does not)

- On Thursday 23 August 1973 Jan-Erik Olsson walked into Kreditbanken at Norrmalmstorg in central Stockholm, fired a
  submachine gun into the ceiling and took four employees hostage. The siege lasted six days, mostly in the vault;
  the police ended it with tear gas on 28 August. Clark Olofsson was brought in at the robber's demand.
- The hostages here are **fictional characters** (Karin, Elin, Maj, Sven), not portraits of the real hostages.
- The opening line follows what the hostages said during the siege (one of them told the prime minister by phone
  that she feared the police more than the robbers). "Stockholm syndrome" is a popular term coined after the case;
  it is **not an established psychiatric diagnosis**, and the film will not present it as one.
- No romance during the siege is shown or implied. The later "jacket" episode involved another female hostage, not
  the lead; the remaining 45 s will keep that distinction.

## Rebuild

```bash
source ../../../setup/env.sh
NOCAP=1 node tools/stills.js stockholm.html /tmp/st 0.5 5.6 9.9 13.4         # stills (t<t>.png)
node tools/labnamed.js /tmp/lab lab/ss.html cast=cast@1 g=gunup@1           # model sheets
python3 tools/mix_film.py --music ../music/full/STOCKHOLM_CRIMINAL_DISCO_FINAL.wav --voice assets/audio/narration.wav \
  --start 0.045 --duck 5 --release 0.07 --out FILM_MIX_NOSFX.wav
python3 tools/ss_sfx_open.py --music FILM_MIX_NOSFX.wav --out /tmp/sfx_open.wav
python3 tools/add_sfx.py --mix FILM_MIX_NOSFX.wav --sfx /tmp/sfx_open.wav --out FILM_MIX.wav
node tools/subtitle_report.js stockholm.html
bash tools/render_segments.sh stockholm.html 900 /tmp/render 8
ffmpeg -f concat -safe 0 -i /tmp/render/list.txt -i FILM_MIX.wav -map 0:v -map 1:a -t 15 -c:v libx264 -preset slower \
  -crf 19 -maxrate 10M -bufsize 20M -pix_fmt yuv420p -profile:v high -level 4.2 -r 60 -c:a aac -b:a 320k -ar 48000 \
  -movflags +faststart ../STOCKHOLM_OPENING_PREVIEW_15S_1080P60.mp4
bash tools/qc.sh ../STOCKHOLM_OPENING_PREVIEW_15S_1080P60.mp4
```
