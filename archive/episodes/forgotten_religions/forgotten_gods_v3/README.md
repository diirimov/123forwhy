# FORGOTTEN GODS: the full song (developed from the V3 "Dark Ritual Bounce" prototype)

| | |
|---|---|
| `FORGOTTEN_GODS_FINAL.wav` | 48 kHz / 24-bit stereo, **64.01 s** (final hit at 62.86 s + ring-out), **−9.8 LUFS**, **−1.1 dBTP** (ffmpeg EBU R128), max limiter gain reduction 3.5 dB at 4 brief moments |
| `FORGOTTEN_GODS_FINAL.mp3` | 320 kbps copy |
| `FORGOTTEN_GODS_BEATMAP.json` | the sync map (below) |
| `source/song.py` | the full song (score + mix); `ritual.py` holds the instruments |

The prototype's identity is kept exactly: **126 BPM**, 16ths swung 57 %, the **jaw harp** in the harmonic series of A as the lead character, temple-block answers, bronze god hits, rubber bass, heavy/light tribal kick, rattles, clacks, snaps, hand drums, and the same mix chain.

## What was developed

- **A more memorable hook.** It's now a 4-bar phrase, A – B – A – **C**. Hook A opens with an expressive bend (h6 sliding to h8, "BWAAANG"). The new tag **C** goes "DING . DING-DIIING", the bass climbs A-C-D-E, then comes the signature **"bo-OING"** (h4 → h8 → h16). Every phrase ends on that boing (6 times in the song), so it becomes the song's sound logo.
- **Call and response.** The bass answers the jaw in every gap:
  - after A, a "BOOM-ba" on the 3;
  - after B, a different two-note answer;
  - before every boing, a 4-note climb;
  - in the finale, a second octave-up answer as well.
- **Three religions, one identity:**
  - **Cybele** (3.8 s): ecstatic. The hook in its home register, then an octave of harmonics higher, with frenzied 16th hand drums and double rattles.
  - **Mithras** (19.0 s): the cave of the bull. The jaw drops to its low harmonics with tight chokes, and the kick breaks into the "bull" pattern. It adds forge clinks on every off-beat, a **bull-roarer** (the whirled slat of ancient mystery rites), a **four-hit stop-time "sacrifice"**, and a cave silence before the light.
  - **Manichaeism** (34.3 s): light against dark. Each bar splits into LIGHT on beats 1–2 (high jaw, high temple blocks, bright bronze) and DARK on beats 3–4 (low bass run, low toms, low jaw). From 41.9 s they trade **every beat**.
- **The finale** (49.5 s) is the most energetic part: the full hook twice, the densest groove, double bass answers, block runs, god hits, stop-time hits, and the last boing into the final hit.
- **Accents and variations.** A ranked accent at most 1.9 s apart (85 in total), and a new musical cue at most 5.2 s apart (37 in total). Five freezes are each under half a bar; there's no breakdown.

## Beat map (`FORGOTTEN_GODS_BEATMAP.json`)

- `beats`: all 135 beats, each with time, bar, beat, `weight` (heavy on 1/3, light on 2/4) and section.
- `sixteenths`: all 529 swung 16th positions (the exact swung times).
- `downbeats`: every bar line.
- `sections`: the five sections.
- `cues`: 37 entries, each with a music description and a suggested animation.
- `accents`: 85 entries, ranked by strength (3 = god hit / freeze / boing, 2 = stop hit / fill, 1 = answers / blocks / light / dark).
- `freezes`: the windows where the band stops.
- `events`: time lists for 25 event types: heavy/light kicks, clacks, snaps, every jaw note, bass notes and answers, toms, blocks, god hits, boings, stop hits, triplet fills, bull-roarer, forge clinks, light, dark, and each hook-phrase start.
- `notes`: 393 notes. Jaw-harp notes carry harmonic, Hz and articulation (pluck / legato / sweep / choke); bass notes carry MIDI.
- `legend`: what each event is for in the animation.

## Cue sheet

| Time (s) | Bar | Music | Animation idea |
|---|---|---|---|
| 0.00 | 1 | god hit + jaw harp 'BWAAANG' (hook A) | statue appears; first head turn |
| 0.95 | 1 | bass answers 'BOOM-ba' | crowd bounce |
| 1.90 | 2 | the jaw talks high (hook B) | face change: eyebrows up |
| 3.81 | 3 | CYBELE: god hit; full groove, rattles | Cybele on her lion chariot; crowd starts dancing |
| 4.76 | 3 | temple blocks 'tok-tok' | two jerky head turns |
| 5.71 | 4 | hook B | priests twirl |
| 9.52 | 6 | TAG: 'DING . DING-DIIING' then the bass climbs A-C-D-E | four-step climb |
| 10.95 | 6 | signature 'bo-OING' (band drops out under it) | everyone jumps; camera bump |
| 11.43 | 7 | the jaw jumps higher; hand drums go frenzied 16ths; double rattles | wild spinning dance, hair flying |
| 14.76 | 8 | temple-block run 'ta-ka-ta-ka' | comic four-step shuffle |
| 15.24 | 9 | STOP-TIME: band hits with the jaw on 1, 1a, 2& | three synchronized ritual poses |
| 18.10 | 10 | triplet tom fill + bull-roarer rises | camera pulls down into the earth |
| 19.05 | 11 | MITHRAS: low god hit; jaw drops to its low harmonics; the kick breaks into the 'bull' pattern | dark cave, torchlight; initiates crouch |
| 19.29 | 11 | forge clinks on every offbeat (the smith's hammer) | hammer swings on each clink |
| 20.95 | 12 | low hook B: secretive, choked | eyes glinting in the dark |
| 26.19 | 14 | the signature bo-OING, deep in the cave | torches flare |
| 26.67 | 15 | STOP-TIME SACRIFICE: four unison hits (1, 1a, 2&, 3e) | Mithras raises the knife: four freeze-frames |
| 28.10 | 15 | the jaw rises out of the hits | the bull rears |
| 28.57 | 16 | low hook B | initiates stomp in a circle |
| 30.48 | 17 | low hook A; clinks + toms | camera circles the altar |
| 33.33 | 18 | the cave goes silent: only the bass climb, the bull-roarer and the bo-OING | light breaks through the roof |
| 34.29 | 19 | MANICHAEISM: bright god hit; LIGHT (beats 1-2) vs DARK (beats 3-4) | screen splits: gold light vs black shadow |
| 36.19 | 20 | light answers again, higher | angels of light shimmer |
| 39.05 | 21 | dark answers: bass run + low jaw | shadow demons lurch |
| 40.00 | 22 | light flickers higher (blocks 84-88-91) | light beams sweep the crowd |
| 41.90 | 23 | the battle speeds up: light and dark trade EVERY BEAT | rapid cuts between light and dark |
| 45.71 | 25 | bright god hit: the light flares mid-battle | a giant figure of light rises |
| 48.57 | 26 | triplet tom fill + bull-roarer: into the finale | camera rockets up through the temple roof |
| 49.52 | 27 | FINALE: god hit; the full hook with everything | all three cults dance together; gods tower behind |
| 52.86 | 28 | temple-block run | synchronized shuffle |
| 53.33 | 29 | hook A again, bass now answers twice | whole civilization in lockstep |
| 56.67 | 30 | bo-OING (freeze) | everyone freezes mid-air |
| 57.14 | 31 | the hook an octave of harmonics higher; god hit | giant statues raise their arms |
| 59.05 | 32 | STOP-TIME: three unison hits, then back in | three final ritual poses |
| 60.95 | 33 | last tag: 'DING . DING-DIIING', bass climb... | crowd crouches |
| 62.38 | 33 | ...final bo-OING alone | everyone leaps |
| 62.86 | 34 | FINAL HIT: bronze + kick + sub; jaw falls h16 -> h8 | title card / gods vanish |

## Rebuild

```bash
pip install numpy scipy soundfile librosa pyloudnorm numba
cd source && python3 song.py .. --stems        # about 45 s, deterministic
```

---

# FORGOTTEN GODS V3: "Dark Ritual Bounce" (15-second hook prototype)

This is for approval of the groove, melody, sound design and animation potential before the full song is built.

| | |
|---|---|
| `FORGOTTEN_GODS_V3_HOOK.wav` | 48 kHz / 24-bit stereo, 15.99 s (8 bars + ring-out), −9.9 LUFS, −1.1 dBTP |
| `FORGOTTEN_GODS_V3_HOOK.mp3` | 320 kbps copy |
| `FORGOTTEN_GODS_V3_HOOK_CUES.json` | 13 animation cues, plus every kick (heavy/light), jaw-harp note, clack, snap, tom, temple block, god hit, freeze and stop hit |
| `source/` | `ritual.py` (instruments), `proto.py` (this prototype), `lab.py` (the four-groove lab) |

**126 BPM · 4/4 · 16ths swung 57 % · tonic A · 100 % synthesised**

## The character: a jaw harp

The lead is a **jaw harp** (mouth harp), one of humanity's oldest instruments and a shamanic ritual instrument across Eurasia. It is played as a character, not as a synth.
- **How it works:** a buzzing metal reed is pinned on A (110 Hz), and a high-Q "mouth" resonance picks out one natural harmonic at a time.
- **Why it sounds ancient:** the melody lives in the harmonic series. The 7th harmonic is a flat G (−31 cents) and the 11th sits between D and D♯, so it sounds ancient, slightly wrong, and enjoyably unsettling.
- **How it "talks":** glides of the resonance between harmonics make the "wah" and "boing". A tongue choke cuts notes dead, giving punchy pauses.

```
hook A  (bar 1)  h8 -- h6 -- h7(choke)  .  h8 h9 h10(choke)        "BWANG - bwong - bwing . ba-da-DING"
hook B  (bar 2)  h12~h11 h10 -- h8(choke) . h6 h7 h6 h4(choke)       the jaw 'talks' high, then falls
```

The supporting cast:
- **Temple blocks** answer the jaw in its gaps: melodic responses for comic or uncanny moves.
- **Bronze gong-chimes** ring only on the big accents. Each has a twin tuned 6 Hz apart (Balinese-style beating) and a downward pitch sag, for gods and statues appearing.
- **Rubber bass:** a sine plus a second harmonic that "boings" down into every note, bouncing in the jaw's gaps.
- **Tribal kick:** a sine body plus a membrane mode. It's heavy on 1 and 3 and light on 2 and 4, and in bars 5–6 it switches to a broken tribal pattern (1, 2a, 3&, 4).
- **Percussion:** modal hand drums (mute, open, slap), seed rattles (caxixi), wooden stick clacks on the "and" of 2 and 4, and finger snaps.

## How it was chosen (`lab.py`, `source/groove_lab_scores.json`)

Four grooves were built and measured (4 bars each). Accent contrast is the onset strength on the beat versus off it; Dancing Plague scores 5.41 and V2 scores 4.07.

| Concept | Accent contrast | Onset variation | Melody–bass interplay | Verdict |
|---|---|---|---|---|
| G1 jaw-harp bounce | 6.6 | 1.47 | 0.90 | **chosen**: the most personality and bounce |
| G2 temple-block shuffle | 6.5 | 1.67 | 1.00 | great swing and space; its blocks became the jaw's answering voice |
| G3 bronze stop-start | 8.0 | 1.96 | 0.64 | the strongest punches; its bronze and stop-time were kept as accents |
| G4 berimbau half-time | 3.6 | 1.08 | 1.00 | rejected: mushy, less contrast than V2 |

The final prototype combines G1's character with G2's answers and G3's stops. It keeps an onset variation of 1.51, above Dancing Plague's 1.40 and V2's 1.17. The beat-versus-offbeat contrast reads lower (5.0) because the off-beat clacks, rattles and drums are now audible, which is the intended heavy/light interplay.

Nothing is reused from earlier songs:
- **Groove:** no kick-every-beat plus clap-on-2-and-4 template.
- **Sounds:** no previous kick, bass, lead or hats.
- **Harmony:** no chord progression at all; a harmonic-series melody over an A pedal.

## Bar map and animation cues

| Time | Bar | What happens | Animation use |
|---|---|---|---|
| 0.00 | 1 | **god hit** (bronze + sub) and hook A | statue/god appears on frame 1 |
| 0.95 | 1 | heavy kick on 3 (1 and 3 heavy, 2 and 4 light) | head nods on heavy beats, small bobs on light ones |
| 1.90 | 2 | the jaw "talks" high (hook B); hand drums enter | sudden face change |
| 3.33 | 2 | finger snap on 4 | eyes or eyebrows snap |
| 3.81 | 3 | seed rattles (swung 16ths) | crowd shimmy |
| 4.76 | 3 | temple blocks answer "tok-tok" | two jerky head turns |
| **7.14** | 4 | **FREEZE**: band stops; the jaw alone goes "bo-OING" | everyone freezes, camera zoom or double-take |
| **7.62** | 5 | **drop-in**: god hit; the broken tribal kick starts; bass doubles; the jaw jumps higher | scene change, crowd erupts |
| 10.95 | 6 | temple-block run "ta-ka-ta-ka" | comic or uncanny four-step move |
| **11.43** | 7 | **stop-time**: the whole band hits only with the jaw (1, 1a, 2&) | three synchronised ritual poses |
| 12.38 | 7 | groove snaps back on beat 3 | dance resumes |
| 14.29 | 8 | **triplet tom fill** against the straight beat | camera whip or drum-roll build |
| **15.24** | 9 | **final hit**: bronze + kick + sub; the jaw falls from harmonic 16 to 8 | god reveal or title card |

There is a clear accent every 0.48–0.95 s (kick and clack layer) and a new event every 1–2.4 s.

## Rebuild

```bash
pip install numpy scipy soundfile librosa pyloudnorm numba
cd source && python3 proto.py .. --stems       # about 10 s, deterministic
python3 lab.py /tmp/lab                         # re-render the four lab grooves
```
