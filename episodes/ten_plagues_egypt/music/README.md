# THE 10 PLAGUES OF EGYPT — soundtrack candidates (V1: A / B / C)

Status: **three candidates delivered 2026-12-15, awaiting the user's choice.** Nothing is locked yet. Once one
is chosen it becomes the approved soundtrack (CLAUDE.md §0.2): no re-timing, re-pitching or re-arranging after that.
No animation, narration or visuals have been started, as the brief asked.

## Deliverables

| File | Spec |
|---|---|
| `EGYPT_A_PHARAOHS_CURSE.wav` | 48 kHz / 24-bit stereo, 65.000 s, 134 BPM, −13.0 LUFS, −1.20 dBTP |
| `EGYPT_B_WRATH_OF_EGYPT.wav` | 48 kHz / 24-bit stereo, 65.000 s, 138 BPM, −13.0 LUFS, −1.20 dBTP |
| `EGYPT_C_DANCE_OF_THE_NILE.wav` | 48 kHz / 24-bit stereo, 65.000 s, 132 BPM, −13.0 LUFS, −1.20 dBTP |
| `EGYPT_*_BEATMAP.json` | bpm, swing, key, every beat (+ 60 fps frame), downbeats, sections, accents (strength 1–3), **10 plague-reveal slots**, every hook note, layer times (kick, clap, darbuka doum/tek, tabl, boom, duff) |
| `EGYPT_*_CUES.md` | human-readable cue sheet: sections, accents, plague slots |
| `source/` | the complete generator (re-renders bit-identically) |

Stems are not committed (8 × 18.7 MB per track). `python3 source/render.py X --stems DIR` re-creates them, and
they sum to the pre-limiter mix.

Loudness: the brief named Kuru V2 (−13.0 LUFS) and Tetanus (−12.5 LUFS) as the reference successes, so these are
mastered to **−13.0 LUFS integrated**, matching Kuru V2, instead of the template's −14.0. The intros of A and C sit
1.7–1.9 LU below the body, which leaves room for the narrator without being quiet. B's intro is 0.8 LU below,
because B is the aggressive one. Under the opening line, the film mix still ducks 3–10 dB as usual.

---

## A — PHARAOH'S CURSE · 134 BPM · G Hijaz/Kurd

*Hypnotic, ritual, the most "Egyptian song" of the three.*

- **Key / mode:** G with a Kurd ♭2 and the Hijaz augmented second (G A♭ B♭|B♮ C D E♭ F). B♭ inside the hook against
  B♮ in its tails is the false relation that makes it sound old and Egyptian rather than like a scale exercise.
- **Hook, "the Coil"** (starts at 0.000 s; the whole phrase is heard by 1.8 s): every bar opens with the same
  four-note coil **G–B♭–A♭–G** (rhythm 2-2-1-3: it winds up and falls back onto the tonic). A changing tail then
  arches and falls: D–C–B (open, on the leading tone) / E♭–D–C–B–A♭–G (closed, through the B→A♭ augmented
  second) / D–C–B / G5–F–E♭–D–B (the octave peak). One cell, four answers: the call repeats, the answers keep it
  from becoming a loop.
- **Bass:** bouncy offbeat "oom-pah" (two detuned saws through a plucky filter, plus a sine sub) with octave pops,
  sidechained to the kick. It follows Cm | A♭ | Fm | G in the B-theme and the finale.
- **Drums:** four-on-the-floor kick, darbuka **Maqsum** (D.T…T.D…T…) getting busier section by section (ghost
  kas, slaps), riq offbeats then 16ths, clap on 2 & 4, duff and tabl on phrase downbeats, a sub boom on every
  section.
- **Instruments:** oud (lead, plectrum, tremolo on long notes), ney (doubles the hook in unison from bar 3, sings the
  B-theme), qanun (sparkle an octave above, 16th arpeggios, glissandi as risers), string section (peak doubling, a
  rising line in the finale), band-limited hats and shaker.
- **Arrangement:** 0.00 hook + impact → **3.58 full groove** → 10.75 second pass (qanun, 16th riq) → 17.91 ney
  B-theme over Cm–A♭–Fm–G → 24.63 stop accent → 25.07 evolution (busier darbuka, bass fifths, string drone) →
  32.24 call and response (ney holds the hook, oud answers in 16ths) → 39.40 two-bar **stop-time build** (the band
  hits the Coil rhythm in unison, then again a minor third higher) → **42.98 peak** (everything, strings in
  octaves) → 53.73 final progression (the hook bent over Cm–A♭–Fm–G, strings climb to G5) → 60.90 last call →
  **64.48 final hit**.

## B — WRATH OF EGYPT · 138 BPM · F Hijaz

*Aggressive, apocalyptic, built for reveals: the loudest rhythm section and the hardest accents.*

- **Key / mode:** F Hijaz (F G♭ A B♭ C D♭ E♭), with the G♭→F Hijaz cadence as the recurring "doom" resolution.
- **Hook, "Stab-Stab-Cascade"** (0.000 s): two hard string stabs on F5 (a 3+3 push), then a 16th cascade down the
  Hijaz scale (E♭ D♭ C B♭ A G♭) that lands with a thud on F4. Bar 2 answers from D♭5 with a slide; bar 3 stabs F5
  and then the ♭2 (G♭5) before cascading; bar 4 closes on the G♭→F cadence.
- **Bass:** a rolling 16th bass (the three 16ths after every kick: sine sub plus a saturated growl layer low-passed
  for phone speakers) with octave and ♭2 flicks. It moves to G♭ for each cadence and to B♭ in the finale.
- **Drums:** four-on-the-floor, darbuka **Saidi** (D.T…D.D…T…), tabl on the Saidi doums, 16th hats, clap, riq, and
  darbuka rolls into every fourth bar.
- **Plague-reveal stops:** one beat of total silence (only a darbuka pickup roll) at **16.96 s** and **51.74 s**,
  each paid off by a sub boom, duff and cello stab on the next downbeat, plus a cadence hole at 63.70 s before the
  final hit.
- **Instruments:** unison string section (lead: sharp marcato stabs, slides), a second string section in octaves,
  cellos doubling every stab two octaves down, oud an octave below (the pluck that makes the fast runs articulate),
  qanun sparkle and glissandi, heavy rolling bass, tabl, darbuka, riq, duff, sub booms.
- **Arrangement:** 0.00 hook + impact → **3.48 full groove** → 10.43 second pass with cellos → **16.96 stop 1** →
  17.39 B-theme (long dramatic string lines with slides over B♭m–G♭–E♭m–G♭→F, oud 16th drive) → 24.35 evolution →
  31.30 call and response (the strings keep only the two stabs, the darbuka answers with rolls) → 38.26 build
  (unison Hijaz runs climbing two octaves, tabl 3+3+2) → **41.74 peak** → **51.74 stop 2** → 52.17 final: the hook
  climbs to **B♭ Hijaz** (up a fourth) → 59.13 home to F, last call → 63.48 cadence hit and hole → **64.35 final
  hit**.

## C — DANCE OF THE NILE · 132 BPM · A minor / Nahawand

*Dark but playful, the most melodic of the three: the Kuru-style replay candidate.*

- **Key / mode:** A minor with the Nahawand / harmonic-minor colour (A B C D E F G♯): the raised G♯ leading tone and
  the ♭6 F.
- **Hook, "Ripples"** (0.000 s): four "short-short-LONG" cells per bar (da-da-DUM ×4, swung 16ths). An A-minor
  arpeggio springs up (A–C–E), then ripples down in a sequence (D–E–C / B–C–A / G♯–A–E). Bar 2 answers through F5
  and resolves G♯→A; bar 4 jumps to the octave (A5–G♯5–E5). It is nursery-rhyme simple on purpose: it is the one
  you can hum after one listen.
- **Bass:** an elastic glide bass (pulse and saw with a resonant "wow" filter on every note, portamento into octave
  pops and fifths). It walks F–G–Am–E in the B-theme and gets busier in the evolution and peak.
- **Drums:** four-on-the-floor, darbuka **Malfuf** (D..T..T.D..T..T., 3+3+2 twice per bar), swung 16th shaker, riq
  offbeats then 16ths, clap, open hats from the evolution on, tabl on the 3+3+2 accents in the build and peak.
- **Instruments:** qanun (lead, octave-doubled, bright plectra), ney (unison with the hook, then a second ney in
  thirds), oud (an octave below, answers in the call-and-response bars, an offbeat chug on a second oud), a second
  qanun in the peak, glissandi as risers.
- **Arrangement:** 0.00 hook + impact on qanun + oud → **3.64 full groove** (the ney joins) → 10.91 second pass
  with the second ney in thirds → 18.18 B-theme (an airy ney counter-tune over F–G–Am–E while the qanun keeps the
  hook's cells as an ostinato) → 25.45 evolution → 32.73 call and response (the qanun calls the first half of each
  hook bar, the oud answers the second) → 40.00 build (the opening cell climbs A–C–E / B–D–F / C–E–G♯ / D–F–A, then
  hammers E–G♯–A) → **43.64 peak** (qanun an octave up, everything) → 54.55 final: the same melody reharmonised
  over F | G→E | Dm | E→Am → 61.82 last call (unison 3+3+2 hits on A) → **63.64 final hit**.

---

## How each brief requirement is met (all three)

| Requirement | A | B | C |
|---|---|---|---|
| Grab in the first second | sub boom + duff + kick + first hook note at 0.000 s | boom + cello and string stab at 0.000 s | boom + duff + qanun hook at 0.000 s |
| Signature melody within 2 s | whole Coil phrase in 0.00–1.79 s | stab-stab-cascade in 0.00–1.74 s | first Ripples bar in 0.00–1.82 s |
| Full groove within 4 s | 3.58 s | 3.48 s | 3.64 s |
| Accent every 4 or 8 bars | every 4 bars (max gap 7.16 s) | every 4 bars (max gap 6.96 s) | every 4 bars (max gap 7.27 s) |
| No breakdown or energy drop | quietest section after the intro −13.4 LUFS (body −12.4 to −13.4) | −13.4 (body −12.4 to −13.4) | −13.4 (body −12.3 to −13.4) |
| Peak at 44–54 s | peak 42.98–53.73 | peak 41.74–52.17 | peak 43.64–54.55 |
| Hijaz colour | Kurd + Hijaz on G | pure Hijaz on F | Nahawand (Hijaz-like G♯–A, F–E) |
| Main melody / bass / rhythm | Coil (oud+ney) / bouncy offbeat / Maqsum | stabs+cascade (strings) / rolling 16ths / Saidi | Ripples (qanun+ney) / elastic glide / Malfuf, swung |

## Objective QA (measured on the delivered WAVs)

I can't listen to audio, so every check below is a measurement: `source/qa_egypt.py` plus the house
`grit_check.py`. The judgement of feel, catchiness and realism is the user's.

| Check | A | B | C | Target / reference |
|---|---|---|---|---|
| Integrated loudness (ffmpeg ebur128) | −13.0 LUFS | −13.0 | −13.0 | Kuru V2 −13.0, Tetanus −12.5 |
| True peak | −1.20 dBTP | −1.20 | −1.20 | ≤ −1.2 |
| LRA | 1.3 LU | 1.3 | 1.7 | refs 1.5–3.5 (dance-flat is fine) |
| Intro (bars 1–2) vs body | −14.6 vs −12.9 | −13.7 vs −13.0 | −14.8 vs −12.9 | ≈ 2 LU quieter, never empty |
| Mono fold-down | −0.35 LU | −0.20 | −0.39 | ≈ −0.4 |
| Grit, median / worst second | −26.3 / −21.5 dB | −23.2 / −20.1 | −22.6 / −19.8 | ≤ −20.5 / ≤ −14 (clean group ≤ −22) |
| Octave bands vs reference mean, 63 Hz–2 kHz | within +2.1 / −0.6 dB | within +2.1 / −2.0 | within +2.3 / −0.4 | within 1–3 dB |
| 4 kHz / 8 kHz vs reference mean | −3.0 / −1.1 dB | −1.1 / −1.1 | −0.5 / −1.1 | — |
| 16 kHz | −7.5 dB | −5.0 | −9.6 | deliberately low: hats band-limited ≤ 11 kHz (house rule) |
| Hook pitch vs score (pyin) | oud, bars 1–2: 17/17 notes, median −1 cent | strings, bars 1–2: 20/20, −1 cent | ney double, bars 3–6: 47/47, −1 cent | median ±5 cents |
| Beat map vs audio onsets | kick 99 %, tek 100 % within 30 ms (median 1–3 ms) | 99 % / 99 % | 99 % / 100 % | ≥ 95 % within 30 ms |
| Clicks off note onsets | none audible (bass saw edges and oud tremolo strokes only) | none | none | — |

The 31 Hz band of B reads +6 dB over the reference mean (−12.3 dB). That is still inside the reference range:
Dancing Plague reaches −10.2. B's tonic is F1 (43.7 Hz), and the bass is high-passed at 34 Hz. On C's qanun stem,
pyin misreads 3 of 23 notes by a fourth: the previous note is still ringing, as on a real qanun. The monophonic
ney that doubles the same hook reads 47/47 notes correct.

Fixes made during QA (all on objective evidence):
- The first mixes were 9–17 dB too dark above 4 kHz and buried the lead. The oud moved up an octave, the qanun and
  ney were brightened, hats and riq were raised, reverb sends cut about 3 dB, and the master shelf changed.
- All three synth basses cut their release tails at about 18 % amplitude, which made a soft click on every note.
  The tails now run until the envelope reaches silence.
- The sub boom, tabl and kick one-shots ended on a step. Each now gets a raised-cosine end fade.
- B's sub at F1 was 9 dB heavy at 31 Hz. The sine was traded for more "growl", which phone speakers can play.
- Deterministic humanisation (±3 ms, ±6–10 % velocity) on oud, qanun and hand percussion. Kick, clap and bass stay
  tight.

## What the reference tracks taught, and where it went

The brief's references were measured with `source/analyze_refs.py` (the reference masters were extracted from their episode branches) and their READMEs were read:

| Reference | What made it work | Used here as |
|---|---|---|
| Kuru V2 (140, −13.0 LUFS) | a 2-bar hook with a leap and a sigh, call and response, playful swing | C's Ripples (swung, a sequence you can hum), A's call and response |
| Tetanus (136, −12.5) | 3+3+2 repeated-note push then a leap, offbeat "oom-pah" bass | B's stab-stab push (3+3), A's offbeat bounce bass |
| Dancing Plague (128.5) | pipe and fiddle in unison, a modal "wrong" note, sub-heavy four-on-the-floor | A's oud + ney unison, the Kurd ♭2 and the B♭/B♮ false relation |
| English Sweat (135) | a fixed top note against a climbing line, the B♭/B♮ colour | A's B♭/B♮ relation, C's build climbing against a fixed A |

No melody, rhythm cell or bassline was copied. All three hooks are new.

## Instrument sources (no voices of any kind)

- **Physical models:** oud and qanun (`source/egypt_inst.py`). Fractional-delay waveguide strings with double/triple
  courses, a plectrum (risha) excitation and synthetic body resonances; tremolo by re-plucking.
- **Additive models:** ney (a breathy flute with scoops, grace flicks and delayed vibrato) and the string sections
  (unison desks with scatter and vibrato). There is no friction model, so there is no rosin scrape (Vampire lesson).
- **Recordings:** darbuka (doum, tek, ka, slap, flam; two velocity layers, round robin), frame drum, tambourine
  (riq jingles), claps and finger cymbal, all from VCSL (CC0).
- **Synthesised percussion:** kick, tabl, sub booms, band-limited hats and shaker, and the three basses.

## Rebuild

```bash
source setup/env.sh                                     # VCSL_DIR, python stack (from the repository root)
cd episodes/ten_plagues_egypt/music
python3 source/render.py A --out .                       # also B, C; deterministic: identical bytes
python3 source/render.py A --out /tmp/x --stems /tmp/x/stems    # with group stems
python3 source/qa_egypt.py EGYPT_A_PHARAOHS_CURSE.wav --beatmap EGYPT_A_PHARAOHS_CURSE_BEATMAP.json --png /tmp/a.png
python3 source/lab.py /tmp/lab                           # instrument lab: test phrase, spectrogram, pitch, grit per instrument
```

Source files: `dsp.py` (filters, waveguide string, IRs, limiter; from Tetanus), `samples.py` (VCSL kit loader,
onset trimming), `egypt_inst.py` (instruments), `score_common.py` (`Song`: grid, notes, darbuka strings, rolls,
sections, accents, plague slots), `score_a.py` / `score_b.py` / `score_c.py` (the three compositions),
`render.py` (render, mix, master, beat map, stems), `qa_egypt.py`, `grit_check.py` (house copy), `lab.py`.
