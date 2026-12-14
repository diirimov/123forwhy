# YELLOW FEVER: THE YELLOW DEATH (1793). Original soundtrack

This is an original instrumental dance song for the animated short about the 1793 yellow fever epidemic in Philadelphia. The concept is a sinister Caribbean carnival inside an 18th-century colonial city. It was written to stand on its own as a song, and every 2–3 s it gives the animator something to hit.

| | |
|---|---|
| `YELLOW_FEVER_FINAL.wav` | 48 kHz / 24-bit stereo, **60.000 s** (exactly 35 bars). **−14.0 LUFS** integrated, **−1.2 dBTP** true peak (checked with ffmpeg EBU R128), LRA 1.4 LU, no clipping, mono-compatible (−0.4 LU fold-down). Loops seamlessly. |
| `stems/YF_STEM_0x_*.wav` | 7 stems, 48 kHz / 24-bit, 60.000 s each, every stem with its own reverb (details below) |
| `YELLOW_FEVER_BEATMAP.json` | all sync data: BPM, 140 beats (with section and energy), 35 downbeats, 9 sections, 32 cues, 67 accents, every event time and every hook note |
| `YELLOW_FEVER_BEATS.csv` | one row per beat: time, bar, beat, downbeat, section, energy 0–1 |
| `YELLOW_FEVER_EVENTS.csv` | one row per sync event (kick, clap, knock, mosquito, bell, cannon, rattle, fill, conga open tone, clave, hook note…) with bar and beat position |
| `YELLOW_FEVER_MARKERS_audacity.txt` | label track with sections, cues and key accents (Audacity: File › Import › Labels) |
| `source/` | the generator: score, instruments, mix, master, QA |

**140 BPM · 4/4 · D minor** (Phrygian E♭ in the dark section, one deceptive turn to B♭ major) · beat = 0.4286 s · bar = 1.7143 s

## The musical identity

**The hook, "Yellow Jack"** (yellow fever's 18th-century nickname), is one rhythm played in two directions. The grid below is in 16th notes.

```
CALL  (Dm)        D5 . . A4 D5 . F5 . E5 D5 A5 - - -   | knock-knock   climbs to the high A
RESP  (Bb -> A7)  F5 . . E5 D5 . C#5 . D5 E5 A4 - - -   | mosquito      falls to the low A
rhythm            3      1  2    2    1  1  4
```

- **Why it sticks.** The long notes land on the "e" of 1, the "and" of 2 and the "and" of 3, never on the beat. That is a Caribbean push against a straight four-on-the-floor kick. The call rises to A5 and the response mirrors it an octave down to A4, with the same rhythm in the opposite direction, so the listener learns the tune in two bars. The response hangs on the dominant and pulls straight back into the call.
- **Call and answer with the city.** A wooden **knock-knock** on a door answers every call. Every response is answered by **the mosquito**.
- **How the hook develops.** It is never just looped:
  - the call's run climbs higher (G5–A5–C6, then up to **D6**);
  - it drops a fifth to the tenor recorder in G minor (the dark section);
  - it bends into Phrygian E♭;
  - the **bass plays the hook** while the recorder answers only with the long notes;
  - it turns into **B♭ major** for the false hope of the deceptive cadence;
  - in the full-dance section the hook **catches the mosquito**: its long A5 becomes the mosquito's own A–A–B♭–A whine.
- **The second tune (the jig, 17.1 s)** is a quick, playful but sinister 16th-note figure on recorder, fiddle and marimba over B♭ → C → A7.
- **The haunting fiddle descant (24.2 s)** floats long bowed notes (A5 → D6 → B♭5 → A5 → D6 → F6 → E6 → C♯6) over the dark section.

### The mosquito motif (signature sound design)

The mosquito motif is a soft, wing-like tone, pitched to the harmony and played as a short rhythmic figure. It never sounds like a real buzz:

- **Tone.** A reed-like tone (partials 1–7 with a steep roll-off) through a gentle "wing" formant, low-passed hard. It has almost no energy above 4 kHz (−39 dB relative to the note at 4–8 kHz), so there is no whine and no sharp highs.
- **Wings.** The amplitude flutters at a rate locked to the tempo (14 Hz, i.e. 32nd-note triplet pairs at 140 BPM), so the "wings" are rhythmic and in time.
- **Movement.** Portamento between notes, a small doppler rise and fall, and a fly-by pan from left to right.
- **The sting.** Its basic figure is **A5–B♭5–A5**, the flat-nine of the A7 chord: the itch in the harmony.
- **Variations.**
  - It harmonises a sixth above when the line hangs on C♯ (E–F–E).
  - It sings sweetly in major during the deception (F–G–F).
  - It appears as a pair of mosquitoes (19.7 s).
  - It rises as a 3-voice **swarm** into big moments (A–B♭–C♯–D at 30.2 s, 36.9 s and 49.7 s).
- **Loop.** It provides the loop pickup at 59.571 s.
- **Level.** It plays in the gaps of the melody, about 3–5 dB under the lead, never over it.

### The band

| Role | Instruments |
|---|---|
| Melody | baroque alto recorder (lead), soprano recorder (octave up, climax), tenor recorder (dark section), clay ocarina (intro and deception), bowed fiddle with no scrape (physical model plus a de-grit stage) doubling the hook, a second fiddle an octave down, and the high descant |
| Plucked / mallets | folk harp (intro hook, arpeggios), marimba (hook doubling, answers, 3+3+2 ostinato), strumstick "cuatro" chops on the offbeats, bowed psaltery pads (dark section, deception) |
| Groove | punchy synthesised kick (four-on-the-floor), claps on 2 and 4, a deep bouncing slide bass with a pure sub (mono below 120 Hz), conga tumbao (open tones on the "and" of 2 and 4), bongo martillo, low tumba, son clave 3-2, carnival "iron" (brake drum) on the offbeats, cowbell campana, guiro, shakers, tambourine |
| City sounds (all on the grid) | knock-knock on a wooden door, the jawbone rattle (quijada), distant church bells (Philadelphia tolled for the dead until the tolling was forbidden), distant cannon booms (cannons were fired in the streets to "purify the air"), soft risers and cymbal swells |

There are no voices of any kind, no metallic grinding, no harsh distortion and no horror drones. Samples come from VCSL (CC0); the synthesis is our own.

## Structure (for the animation)

| Time (s) | Bars | Section | What happens |
|---|---|---|---|
| 0.00–3.43 | 1–2 | **Intro hook** | The hook at **0.000 s** on harp, marimba and ocarina, with a distant bell and light percussion. There is space for a spoken line. **The beat lands at 2.571 s.** |
| 3.43–10.29 | 3–6 | **Groove** | Cannon and crash, then the full Caribbean groove. The recorder plays the hook; the fiddle doubles it from 6.86 s. |
| 10.29–20.57 | 7–12 | **Layers** | Bongos, guiro and marimba answers; bouncing bass; the call climbs to C6; the **jig** (17.1 s). |
| 20.57–30.86 | 13–18 | **Dark** | G minor, Phrygian E♭ and A7♭9. The hook drops to the tenor recorder, bells toll, the fiddle descant enters, then the fever climb and the mosquito swarm. |
| 30.86–34.29 | 19–20 | **Bass hook** | The bass plays the hook. A **stop** at 33.857 s (the kick keeps going) while the mosquito climbs into the expected cadence… |
| 34.29–37.71 | 21–22 | **Deception** | …which resolves instead to **B♭ major** (false hope). The bells are silent and the kick never stops. Minor creeps back, then a build. |
| 37.71–41.14 | 23–24 | **Return** | Cannon and crash; the groove returns stronger, with cowbell and fiddle + recorder in unison. |
| 41.14–51.43 | 25–30 | **Full dance** | Loudest groove. The hook climbs to D6, and at 45.64 s the hook catches the mosquito. Soprano recorder an octave up; push into the finale. |
| 51.43–60.00 | 31–35 | **Finale** | Every layer and the bells. **Resolves to D minor at 57.643 s** (cannon, bell, crash, timpani). The last bar thins out, and the mosquito sting at 59.571 s leads back into the hook at 0.000 s. |

### Cue sheet (a new event every 1.7–2.8 s)

| Time (s) | Bar | Cue |
|---|---|---|
| 0.000 | 1 | HOOK: D5-A4-D5-F5-E5-D5-A5 (harp, marimba, ocarina); distant bell; low conga |
| 1.500 | 1 | knock-knock on a door answers the call (1.500 s, 1.607 s) |
| 1.714 | 2 | the response falls to the low A (B♭ → A7) |
| 2.571 | 2 | **BEAT ENTRANCE**: kick, slide bass, clap; conga run into the drop |
| 3.000 | 2 | the MOSQUITO (A5-B♭5-A5 wing flutter) answers the response |
| 3.429 | 3 | **DROP**: cannon boom + crash; groove + recorder hook |
| 5.143 | 4 | response + mosquito sting |
| 6.857 | 5 | the fiddle doubles the hook |
| 9.429 | 6 | response lands on C♯5; jawbone rattle; tom fill |
| 10.286 | 7 | **LAYERS**: bongos + guiro; bouncing bass |
| 11.357 | 7 | marimba answers the call: D6-C6-A5-F5-E5 |
| 14.571 | 9 | the call climbs higher: G5-A5-C6 |
| 17.143 | 11 | **THE JIG**: a second tune on recorder + fiddle + marimba |
| 19.714 | 12 | the jig ends on C♯5; mosquito pair; tom fill + snare roll |
| 20.571 | 13 | **DARK**: cannon; the bell tolls on G; the hook drops to the tenor recorder |
| 24.000 | 15 | the hook in D Phrygian (E♭); bell on D |
| 24.214 | 15 | haunting high fiddle descant |
| 27.429 | 17 | THE FEVER CLIMB: D5-F5-B♭5; bell on B♭ |
| 30.214 | 18 | the mosquito SWARM rises A-B♭-C♯-D; snare roll |
| 30.857 | 19 | **THE BASS PLAYS THE HOOK** with marimba doubling |
| 33.857 | 20 | **STOP** on A7 (the kick keeps going); the mosquito climbs, and D minor is expected… |
| 34.286 | 21 | **DECEPTIVE CADENCE: B♭ MAJOR** (false hope); harp ripples; the hook in major |
| 36.000 | 22 | minor creeps back: C7 → A7♭9 |
| 36.857 | 22 | BUILD: conga roll, snare roll, riser, mosquito swarm |
| 37.714 | 23 | **RETURN**: cannon + crash + bell; cowbell; full hook |
| 41.143 | 25 | **FULL DANCE**: the hook climbs to D6; marimba ostinato |
| 45.643 | 27 | **THE HOOK CATCHES THE MOSQUITO**: A-A-B♭-A |
| 48.000 | 29 | the hook with the soprano an octave up |
| 49.714 | 30 | Phrygian push into the finale; mosquito swarm + snare roll |
| 51.429 | 31 | **FINALE**: cannon + bells; the hook in two octaves |
| 54.857 | 33 | last call: the mosquito-hook again |
| 57.643 | 34 | **THE RESOLUTION**: B♭ → A7 → D minor (cannon, bell, crash, timpani) |
| 58.286 | 35 | TURNAROUND: drums thin out; harp + marimba echo the call; the mosquito sting at 59.571 s leads back to 0.000 s |

### Repeating sync points

Exact times for all of these are in `YELLOW_FEVER_EVENTS.csv`.

| Event | Count | Where |
|---|---|---|
| Kicks | 136 | every beat once the beat lands |
| Claps | 61 | beats 2 and 4 |
| Conga open tones | 122 | the "and" of 2 and of 4: good for hips and shoulders |
| Clave hits | 88 | son clave 3-2 |
| Knocks | 24 | after every call, on steps 14–15 |
| Mosquito figures | 20 | after the responses |
| Bells | 8 | |
| Cannons | 6 | at 3.43, 20.57, 37.71, 41.14, 51.43 and 57.64 s |
| Rattles | 4 | |
| Fills | 10 | |
| Snare rolls / risers | 4 / 4 | into the big moments |
| Hook notes | 234 | |

## Stems

| Stem | Contains |
|---|---|
| `YF_STEM_01_DRUMS` | kick, claps, snare rolls |
| `YF_STEM_02_PERCUSSION` | congas, bongos, tumba/toms, claves, woodblock, iron, cowbell, guiro, shakers, tambourine, jawbone rattle, cymbals |
| `YF_STEM_03_BASS` | slide bass + sub |
| `YF_STEM_04_LEAD_FLUTE_FIDDLE` | recorders, ocarina, fiddles |
| `YF_STEM_05_PLUCKS_MALLETS` | harp, marimba, strumstick, psaltery pads |
| `YF_STEM_06_MOSQUITO` | the mosquito motif only |
| `YF_STEM_07_KNOCKS_BELLS_FX` | door knocks, church bells, cannon, risers |

Each stem includes its own reverb and has been through the master's EQ and mono-bass stage at the master's gain. Stems are taken before the final glue compressor and limiter. Summed at unity, they give the pre-limiter mix. Summed and run through the same glue and limiter stage, they match the master to within −35 dB.

## Mix and master

- **Mix.**
  - Per-track EQ and compression.
  - Kick sidechain on the bass, plucks, pads and reverbs.
  - Room, plate, a 2.8 s "colonial church" hall and a dotted-8th delay.
  - Bass mono below 120 Hz.
  - Section automation for the energy arc. The intro is −15.9 LUFS to leave room for a voice; the full-dance and finale sections are around −13.5 LUFS.
- **Master.**
  - The chain is EQ (gentle presence, silky top), then a glue compressor, then a 4× oversampled look-ahead true-peak limiter (2.7 dB maximum gain reduction), then TPDF dither to 24-bit.
  - The chain runs **circularly**, so the loop seam is click-free.
- **QA (`source/qa.py`).**
  - Octave-band balance sits between the English Sweat and Dancing Plague masters.
  - Phone-speaker proxy is −4.4 LU.
  - Lead pitch against the score: 130 notes, median −3 cents, none off by more than 40 cents. Bass notes are in tune.
  - No stretch of more than 2.8 s without a sync accent.

## Rebuild

```
pip install numpy scipy soundfile pyloudnorm librosa numba matplotlib
git clone --filter=blob:none --no-checkout https://github.com/sgossner/VCSL vcsl
# sparse-checkout the folders listed in song.py kits(), yf_inst.py _pitched(), samples.py inst() and the Tubular Bells 1 folder
export VCSL_DIR=$PWD/vcsl
cd yellow_fever/source
python3 render.py ..          # about 95 s on 4 cores, deterministic
python3 qa.py .. [reference.wav ...]
```

| File | Contents |
|---|---|
| `song.py` | the score: motifs, harmony, bass patterns, percussion patterns, the 35-bar arrangement, cues and events |
| `yf_inst.py` | instruments new to this track: mosquito, slide bass, de-gritted violin, marimba / balafon / harp / ocarina samplers, cannon, soft riser |
| `instruments.py`, `sweat_inst.py`, `dsp.py`, `samples.py` | the shared engine from The English Sweat |
| `render.py` | mix, master, stems and the beat-map exports |
| `qa.py`, `chordcheck.py`, `clicks.py`, `spec.py` | QA: loudness, tonal balance, pitch, harmony vs. chord chart, transient scan, spectrograms |

VCSL quirk: the marimba, harp, ocarina and balafon samples sound an octave above their file names. Every sample is measured and retuned at load.
