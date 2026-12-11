# THE BLACK DEATH — original soundtrack (V1, awaiting approval)

**136 BPM · 4/4 · light 16th swing 0.53 · D minor (Phrygian E♭ in the dark section) · exactly 51 bars = 90.000 s**
Status: **delivered for review, not approved.** No animation has been started. Once approved, this track is locked
(CLAUDE.md §0.2): never re-time, re-pitch, re-arrange or replace it.

## Deliverables (this folder)
| File | What |
|---|---|
| `THE_BLACK_DEATH_FINAL.wav` | 48 kHz, stereo, 24-bit PCM, 4,320,000 samples (90.000 s) |
| `stems/BD_STEM_01…09_*.wav` | drums, percussion, bass, lead, strings, flute, bells, harmony, fx. Same 48 k/24-bit, same master gains: **they sum to the final within −120 dBFS** (dither) |
| `THE_BLACK_DEATH_BEATMAP.json` | the film's clock: grid, 204 beats with energy and chord, bars, sections, ranked accents, freezes, hook occurrences, every event per layer (2,353 notes and hits with pitch, velocity, length, bar/step) |
| `THE_BLACK_DEATH_BEATS.csv`, `…_EVENTS.csv` | the same as tables, with frame numbers at 30 and 60 fps |
| `THE_BLACK_DEATH_MARKERS_audacity.txt` | sections and accents as an Audacity label track |
| `THE_BLACK_DEATH_ARRANGEMENT.mid` | the arrangement as multitrack MIDI (swing baked into the timing; section markers) |
| `source/` | the complete composition and production source (see "Rebuild") |

## The identity
- **The hook ("the cascade")**, from sample 0: `A5 F5 G5 E5 | F5 D5 B♭5 A5` — two falling steps and a leap up, in a
  3+1 / 3+1 / 3+1 / 2+2 sixteenth figure over **Dm–C–B♭–A**. It is on a **hurdy-gurdy** (continuous wheel-bowed
  phrase, two chanterelles 0.9 cent apart, buzzing wheel noise kept pitch-synchronous so it stays clean), doubled by a
  plucked lute.
- **The toll**: every call is answered by the bells and band with `D5 A4 D5` (3+3+2) — the church bell turned into the
  rhythm. In the dark section it slips onto **E♭** (the Phrygian "wrong note"), at the climax it rises to D6.
- **The answer** `D6 B♭5 C6 A5 | B♭5 G5 E5 C♯5` over B♭–F/A–Gm–A (harmonic-minor C♯ pulls back to D).
- **Recorder responses** (`D6 C6 A5` in the gaps) in the development; a **recorder descant** in tenths with the bass in
  the second drop and climax; a **B theme** (bars 15–18) that inverts the cascade into a rising climb.
- **Bells**: additive church bells whose partials are all voiced inside D minor (no out-of-key hum notes): a great bell
  (D3) on structural downbeats, toll bells for the motif, a small carillon that doubles the cascade at the climax.
- **Groove**: four-on-the-floor club kick with a long sub bloom; real (VCSL, CC0) handclaps and rope-tension snare on
  2 and 4; riq on the offbeats; frame drum, tambourine and darbuka patterns; a bouncing sidechained bass that
  becomes a driving 8th bass in drop 2. Organ (VCSL Renaissance organ) pads and a drone under the dark section.
- No voices of any kind, no screams, no coughs, no grinding, no trailer booms or risers beyond one reverse-bell swell.

## Cue sheet (time → music → picture use)
| Bar | Time (s) | Section | Music | Picture use |
|---|---|---|---|---|
| 1 | 0.000 | OPENING | distant great bell D3 + the cascade on a lone lute; organ D/A; drone | hook image in motion from frame 0; narration over bars 1–2 (intro ≈ 4 LU quieter) |
| 2 | 1.765 | | bells toll D–A–D; gurdy pickup F5 G5; frame drum 16ths, reverse-bell swell | key word of the narration on the toll (1.765 s) |
| 3 | 3.529 | **FIRST DROP** | impact; the gurdy explodes in with the hook; kick, bass, claps | title card on the impact |
| 3–10 | 3.53–17.65 | | call (bars 3, 7) / answer (5, 9), toll every second bar; low gurdy and tambourine join at bar 7 | city introduced, the ships arrive |
| 11 | 17.647 | **DEVELOPMENT** | hook + recorder responses, darbuka joins | the disease spreads |
| 15, 17 | 24.71, 28.24 | | B theme: the climb, then higher | crowd flees / rising panic |
| 19 | 31.765 | **THE TOLL** | the great bells alone with the toll, tom fill, swell | the street empties; a held breath |
| 20 | 33.529 | **DARK PROGRESSION** | impact bell; E→E♭ (Phrygian), toll on E♭; organ, fiddle; great bells on odd bars | death carts, doctors, processions — still danceable |
| 24–27 | 40.6–47.6 | | driving bass, fiddle lament counter-line | flagellants / despair |
| 28 | 47.647 | BUILD | A7 arpeggio climbs, rope-snare roll; **kick drops on beat 4 (48.97 s)** | anticipation shot |
| 29 | 49.412 | **SECOND DROP** | hook doubled by fiddle and low gurdy, recorder descant, full percussion, driving bass | the dance of death: crowd moves as one |
| 37 | 63.529 | **STOP** | tutti hit; **freeze 63.65–64.85 s**: the great bell rings alone; frame-drum pickup | frozen frame + reveal, paid off on bar 38 |
| 38 | 65.294 | **FINAL CLIMAX** | everything: carillon doubles the cascade, full organ, descant, great bells | the consequence; most characters moving together |
| 45 | 77.206 | | peak answer climbs A5–C♯6–D6; toll an octave up (77.65 s) | the biggest unison move |
| 46 | 79.412 | TAG | the toll on B♭, then on A, tutti; rope-snare fill | |
| 47 | 81.176 | ENDING | the hook one last time, groove to the end | final question caption |
| 50 | 86.471 | | toll slips to E♭, A7 run (Phrygian cadence E♭–A–D) | |
| 51 | 88.235 | RESOLUTION | final hit on an open D fifth + great bell D3; a distant bell at 89.1 s; rings to 90 s | payoff image; last frame loops to frame 0 |

Sync density: 107 ranked accents (rank ≤ 3), mean gap 0.84 s, **max gap 2.65 s**; the kick is on every beat from 3.53 s.
Every accent, hook occurrence and freeze is in the beat map with its 60 fps frame.

## QA (`python3 source/qa_bd.py .`; `python3 source/exports.py .`)
- 90.000 s, **−14.00 LUFS integrated, −1.43 dBTP**; intro (bars 1–2) −18.3 LUFS; climax −12.5 to −13.1 (2-bar windows).
- Limiter: glue −0.4 dB; limiter gain reduction > 3 dB for 0 % of the track (drums and bass are bus-clipped first).
- Mono fold-down −0.39 LU; phone proxy (300 Hz–6 kHz) −18.0 LUFS; mono below 120 Hz.
- **Grit median −23.8 dB** (clean group ≤ −22; Dancing Plague −28.0, Possessed Nuns −18.0); worst window −20.0 dB at 1 s
  (the opening bell strike). Fixes that got it there: chanterelles detuned 0.9 cent instead of 3 (beating roughness),
  lute courses 0.9 cent, synthetic clap removed for real claps, noise percussion band-limited below 10.5 kHz.
- Octave balance vs the average of Dancing Plague / Kuru V3 / Possessed Nuns / Vampire V1 (30 Hz…14 kHz):
  −1.5 0.2 1.1 2.2 2.7 3.7 0.4 −0.6 −1.9 dB. The 0.5–2 kHz lift is the gurdy lead; it matches Possessed Nuns and
  Vampire in that band and reads well on phone speakers.
- Pitch (pyin per note): gurdy 0 cents median (298 notes), lute 0 (274), descant ≈ 0, fiddle 0, recorder +10.
- Timing: every logged kick, bell and gurdy note is matched by an audio onset within 30 ms (100 %; bells median
  −0.7 ms, gurdy −2.5 ms). Raw-waveform check: kicks start 0.0–0.4 ms after the logged time (`work/onset_check.txt`).
- Stems sum to the final within −120.4 dBFS.

## Rebuild
```bash
source setup/env.sh                                    # VCSL_DIR (sparse VCSL clone), Python stack
cd episodes/black_death_1347/music/source
python3 render.py                                      # ~2 min: FINAL.wav, stems/, work/score.json
python3 qa_bd.py ..                                    # loudness, balance, mono, phone, grit, stem sum
python3 exports.py ..                                  # beat map JSON/CSVs, Audacity markers, MIDI, onset check
```
`song.py` is the composition (themes, arrangement, event log), `bd_inst.py` the instruments (hurdy-gurdy, lute, clean
fiddle, church bells, VCSL sampler: organ, recorders, frame drum, tambourine, rope snare, darbuka, bass drum, claps),
`engine.py` the frozen Dancing Plague engine (kick, bass, riq, pipe/flute, fiddle, drone…), `render.py` the mix and
master (target-RMS levels per layer, sidechain, bus clipping, reverbs, master EQ, look-ahead true-peak limiter, gains
applied identically to every stem). `pitch_cache.json` holds the measured pitch of every VCSL sample used (the files
are labelled an octave off).
