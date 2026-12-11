# THE BLACK DEATH — Soundtrack V3: three 12-second concept previews

**Status: for review (not approved).** V1 (`../music/`) and V2 (`../music_v2/`) are untouched.
As the brief asked, these are three 12 s previews only: no 90 s track and no animation yet.

| File | Concept | Tempo / key | Lead | Hook variant |
|---|---|---|---|---|
| `BLACK_DEATH_V3_A_MEDIEVAL_BOUNCE.wav` | A — Medieval Bounce | 136 BPM, swing 0.55, **E Dorian** (Em – G – D – A) | real plucks: folk harp + lute + psaltery, strumstick an octave down; soprano recorder answers | `A4_bounce` |
| `BLACK_DEATH_V3_B_DARK_FOLK_DANCE.wav` | B — Dark Folk Dance | 134 BPM, swing 0.57, **D minor, Andalusian** (Dm – C – Bb – A7) | soprano recorder + fiddle in unison; harp answers; strumstick 16th ostinato | `B4_spell2` |
| `BLACK_DEATH_V3_C_MEDIEVAL_EURODANCE.wav` | C — Medieval Eurodance | 140 BPM, straight, **A minor → A Dorian** (Am – F – C – G, Am – D) | warm mono synth lead with the recorder doubling it; psaltery answers; Renaissance-organ offbeat stabs | `C4_anthem2` |

All three files: 48 kHz / 24-bit stereo, exactly 12.000 s, **−13.0 LUFS** integrated (Kuru level), **−1.3 dBTP**,
and a 0.45 s fade at the end. Each preview has seven stems in `stems/<A|B|C>/` (drums, percussion, bass, lead, counter,
harmony, fx) and a note-level score in `work/score_<A|B|C>.json`.

## 1. What the references taught (measured, not guessed)

Kuru V2/V3 and Tetanus were analysed from both their audio and their composition code (`source/lab_qa.py`
measures per-16th band energy over the first 4 s; `source/melody_stats.py` measures the hooks):

- **Kuru** has sub energy on every 16th from frame 0, because the kick and bass start together. Its mids are dense and
  constant (mbira 16ths, balafon doubling the flute), and the hook starts at sample 0.
- **Tetanus** puts its dulcimer hook at 0 s, and the groove is complete by 3.5 s.
- **BD V2's first bar** had **no bass**, and its lead entered at 0.2 s. That gap is why V2 lacked immediate appeal.
- **The hooks behave like sung phrases:** short repeated or stepping notes, then a leap to a **long note**, then a fall.
  - Kuru: 3.8 notes/s, 72 % steps, 58 % syncopation.
  - Tetanus: 3.1 notes/s.
- The V2 hook was much busier than either.

The V3 hooks keep that DNA (density about 3.6–4.8 notes/s, one held note per bar, gaps that the band answers).
They avoid the references' actual figures: Kuru's D-D-B♭-A-G sigh, Tetanus' E-E-E 3+3+2 leap, and V2's stutter.

## 2. The first three seconds (all three previews; RMS ladder from the stems)

| Time | A — Bounce | B — Dark Folk | C — Eurodance |
|---|---|---|---|
| 0.00 s | kick + sub boom + strum chord + **the hook's first note** | kick + frame drum + **recorder/fiddle hook** | Euro kick + organ chord + **synth hook** |
| ~0.25–0.5 s | shaker, then hats (movement) | riq and shaker (movement) | open offbeat hats and shaker |
| ~0.9–1.0 s | **bounce bass** + bongo/tumba hands | **galloping bass** + darbuka | **octave offbeat bass** (pumping) |
| ~1.5–1.8 s | the recorder answers ("B-E!"); clap on the backbeat | the harp answers; claps | the psaltery answers; claps |
| ~2.7–3.5 s | tambourine; full groove by bar 3 | strumstick oud ostinato; full by bar 3 | 16th arpeggio and the recorder doubling the lead |

After that, each preview plays the second half of its hook (bars 3–4), then the hook again with a **new layer**
(bars 5–6), a darbuka fill, and a final hit:
- **A:** dulcimer 16ths and harp an octave lower.
- **B:** parallel-fourth organum on alto recorder and finger cymbals.
- **C:** a Dorian lift to D major and 16th tambourines.

## 3. The hooks (the lab: 12 sketches, all in `lab/`)

Each concept had 3–4 melody variants rendered with the full arrangement. The stats are from `melody_stats.py`.

| Variant | Idea | notes/s | Kept? |
|---|---|---|---|
| A1_snap | Scotch-snap bounce E-B-E-B, climb to B5 | 5.4 | runner-up: catchy, but busier than the refs |
| A2_pedal | Popcorn-style pedal-note figure | 7.1 | no: too busy, reads as an exercise |
| A3_taunt | playground-taunt contour G-E-A-G-E | 4.2 | no: too close to a nursery rhyme (originality risk) |
| **A4_bounce** | two snaps bouncing up (E-G, E-A), a **held B5**, a turn, a recorder answer; sequenced over G and D; the A bar lifts to **C♯6** (the Dorian 6th) | 4.8 | **yes** |
| B1_spell | Phrygian A-B♭-A turn, leap to D6, fast fall | 5.9 | runner-up |
| B2_hemiola | 3-against-4 hemiola arpeggios | 6.1 | no: clever, not singable |
| B3_call | wide call-and-answer | 5.4 | no: range 17 semitones |
| **B4_spell2** | A-B♭-A, drop to F, a **syncopated held D6** (Kuru's placement), C-B♭-A home; the same bar twice over Dm and C (the hypnosis), sequenced onto B♭, a **C♯ "grin" over A7** | 4.7 | **yes** |
| C1_anthem | tresillo climb A-C-E, a turn, a held note | 3.6 | runner-up |
| C2_chant | stadium-chant repeated notes | 5.1 | no: generic, and it risks echoing known chants |
| C3_hop | octave hops A5–A6 | 6.4 | no: jumpy and the least memorable |
| **C4_anthem2** | C1's 3+3+2 climb with a snap at the top (D-E) and a two-note psaltery answer in every gap; the Dorian lift to F♯ in bar 6 | 3.6 | **yes** |

## 4. Sound and mix

- **Real instruments wherever possible.** VCSL (CC0) samples: folk harp, plucked psaltery, strumstick, soprano and
  alto recorders (sustain and staccato), Renaissance organ (8' + 4'), darbuka, riq, frame drum, bongos, claves and a
  large shaker.
  - Every new VCSL bank was **measured an octave off its label** (+12 ± 0.1 semitones, confirmed by FFT) and retuned
    at load.
  - The plucked samples are de-gritted at load with Vampire's `degrit()` (STFT median separation; the residual
    above 1.8 kHz is cut 10–16 dB).
- **C's synth was rebuilt for cleanliness.** Unison detune, vibrato and long glides made the saw partials beat (grit
  −11 to −16 dB). The lead is now one voice with no vibrato and 22 ms glides only on leaps of 5 semitones or more
  (grit −25 dB or lower).
- **The groove engine is V2's** (it fixed the V2 bass bounce), adapted per concept.
  - A kick-keyed sidechain pumps the bass (80 % duck) and the plucks.
  - The bass sits off the beat: A's bounce bass reads 0.97/0.34/1.00 sub energy on steps 0/1/2; C's octave bass
    has its root on every 8th offbeat.
- **Master chain:** mono below 120 Hz, width, glue compression, a 4× oversampled limiter (≤ 0.4 dB gain reduction
  on the finals) and TPDF dither.
  - Per-concept EQ (`CONCEPT_EQ` in `render_v3.py`) matches the octave bands to the Kuru V2/V3 + Tetanus average.

## 5. QA (the delivered files)

| | A | B | C |
|---|---|---|---|
| LUFS-I / LRA (ffmpeg ebur128) | −13.0 / 0.9 LU | −13.0 / 1.2 LU | −12.9 / 1.6 LU |
| True peak | −1.3 dBTP | −1.3 dBTP | −1.3 dBTP |
| Grit median / worst (`grit_check.py`; target ≤ −21) | −22.3 / −19.8 | −25.6 / −22.7 | −26.6 / −22.3 |
| Octave bands vs the refs average, 30 Hz…16 kHz (dB) | −2.4 −0.2 +3.0 +1.3 +3.6 +1.2 +0.5 +2.1 +1.8 | −2.3 +0.9 0 −0.8 +2.7 +1.9 +0.3 +2.2 +0.6 | −1.1 +1.0 0 +0.2 −2.0 +4.4 −0.8 +3.1 +1.1 |
| Lead over the rest, 1–4 kHz | +6.4 dB | +7.1 dB | +7.2 dB |
| Click scan (6 kHz HP, 2nd difference) | 0 | 0 | 0 |
| Lead tuning (pYIN on the lead stem, median) | +7 ct | −3 ct | +7 ct (within one 10-cent pYIN bin) |

**Weak spots:**
- A is a little light below 60 Hz and heavy at 120–250 Hz compared with the refs.
- C has about +4 dB at 1–2 kHz (the synth and recorder body), which sounds forward on phones.
- **I cannot listen to audio.** Every judgement above comes from measurements and the score, so your ears decide.

## 6. Rebuild

```bash
source setup/env.sh                      # VCSL_DIR (Folk Harp, Psaltery, Strumstick, Claves, Shaker Large are needed)
cd episodes/black_death_1347/music_v3/source
python3 render_v3.py A A4_bounce --final     # -> ../BLACK_DEATH_V3_A_MEDIEVAL_BOUNCE.wav + stems/A + work/score_A.json
python3 render_v3.py B B4_spell2 --final
python3 render_v3.py C C4_anthem2 --final
python3 render_v3.py A                       # every A variant as a lab sketch -> ../lab/BD3_LAB_*.wav
python3 lab_qa.py A A4_bounce                # stems, ladder, 16th grid, grit, bands vs refs
python3 melody_stats.py
```
`work/cache/` (sample and pitch caches) is git-ignored and regenerates on the first run.

## 7. Next step

Choose a concept (or a mix, such as "A's hook with C's bass"). The approved preview's material then becomes the full
track: hook → groove → build → drop → freezes → climax → final hook → loop, built only from what is in the preview.

---

# FINAL — THE_BLACK_DEATH_V3_FINAL.wav (concept B approved 2026-12-11) — **LOCKED**

The user approved concept **B — DARK FOLK DANCE**. `source/full_B.py` extends it to 90.000 s (50 bars at 134 BPM,
48 kHz / 24-bit, −13.0 LUFS, −1.3 dBTP, LRA 1.5 LU, grit median −25.7 dB, no clicks). Bars 1–6 come from the same
calls, seed and order as the preview, so the opening matches the approved preview (correlation 0.9992 over 0–10.5 s,
level within 0.07 dB; the tiny difference is the whole-track glue/limiter). sha256 `c46cb44eb98e7c41a4240e606d2d62ad17f00c51cdeddda24c88f64a5505b03a`.

| Bar | Time (s) | Section | Music |
|---|---|---|---|
| 1 | 0.000 | hook | the approved opening: recorder + fiddle hook, groove from beat 1, bass from beat 3 |
| 5 | 7.164 | hook + organum | alto-recorder organum a 4th below, finger cymbals |
| 9 | 14.328 | variation | the fiddle plays the inverted variation; the recorder answers with the hook's turn; counter-melody from bar 13 |
| 17 | 28.657 | build | the hook cell climbs Gm–Dm–B♭–A7; darbuka rolls; **stop 34.925–35.821** |
| 21 | 35.821 | drop | full band, dulcimer 16ths, riq 16ths; bars 25–28 the variation in the lead |
| 29 | 50.149 | tension | two bars without bass, half-time; **stop 53.284–53.731** |
| 31 | 53.731 | bells | the hook with church bells on the downbeats |
| 35 | 60.896 | lift | the major-side counter-melody (B♭–F–Gm–A7), harp 8ths |
| 39 | 68.060 | build 2 | the hook over darbuka rolls; **stop 74.776–75.224** |
| 43 | 75.224 | climax | everything, the loudest part (−12.3 LUFS short-term) |
| 47 | 82.388 | final hook | the hook and the A7 cadence |
| 50 | 87.761 | final hit | D minor final hit, ringing to 90.000 s |

**Beat map:**
- `THE_BLACK_DEATH_V3_BEATMAP.json` holds 200 beats, 50 downbeats, sections, stops, ranked accents and every note.
- The film's version is `../film/src/beat_map.js`, written by `../film/tools/make_beatmap.py`, and summarised in `../film/BEATMAP.md`.
- The kick events match the audio onsets of the drums stem: 99.5 % within 30 ms, median error 2.2 ms.

**Stems and score:** stems are in `stems/BF/`; the score is in `work/score_BF.json`.

**Rebuild:** `cd source && python3 full_B.py --final`. Don't re-run it after the lock unless you are checking that it still reproduces the file.
