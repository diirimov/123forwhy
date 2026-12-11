# THE BLACK DEATH — V2 "The Plague Dance" (complete musical redesign, awaiting approval)

**136 BPM · 4/4 · 16th swing 0.54 · G Dorian (Phrygian A♭ in the sinister turn) · exactly 51 bars = 90.000 s**
Status: **delivered for review, not approved.** No animation has been started.
V1 is untouched and kept as the backup in `../music/` (`THE_BLACK_DEATH_FINAL.wav`, its stems, maps and source).

Why V2: the user found V1 "too melancholic, dramatic, and cinematic … background music for a historical tragedy
rather than an addictive standalone dance song" and asked for a new foundation, not a remix: 65 % infectious dance,
25 % medieval folk, 10 % sinister; playful-but-sinister bouncy hook; a bass with its own personality; Kuru V2 and
Tetanus as the primary references.

## Deliverables (this folder)
| File | What |
|---|---|
| `THE_BLACK_DEATH_V2_FINAL.wav` | 48 kHz, stereo, 24-bit PCM, 4,320,000 samples (90.000 s) |
| `stems/BD2_STEM_01…09_*.wav` | drums, percussion, bass, lead, counter, lute, bells, drone, fx; **they sum to the final within −120 dBFS** |
| `THE_BLACK_DEATH_V2_BEATMAP.json` | the film's clock: grid, 204 beats with energy and chord, sections, ranked accents (rank ≤ 3: max gap 2.65 s), freezes, hook occurrences, every event per layer (2,700+ notes/hits with pitch, velocity, length, bar/step) |
| `THE_BLACK_DEATH_V2_BEATS.csv`, `…_EVENTS.csv` | the same as tables, with frame numbers at 30 and 60 fps |
| `THE_BLACK_DEATH_V2_MARKERS_audacity.txt` | sections and accents as an Audacity label track |
| `THE_BLACK_DEATH_V2_ARRANGEMENT.mid` | multitrack MIDI of the arrangement (swing baked in) |
| `hook_candidates/BD2_HOOK_*.wav` | the five melodic ideas tried, each as an 8-bar preview over the same groove (see below) |
| `source/` | the complete composition and production source |

## What V2 learned from Kuru V2/V3 and Tetanus (source code + audio analysis)
Measured on the rendered audio (energy at each 16th of the bar, averaged over the main groove; and the modulation
depth of the mid-band envelope, i.e. how "plucky" vs sustained the melodic layers are):

| | Kuru V3 | Tetanus | Black Death V1 | **V2** |
|---|---|---|---|---|
| sub-bass energy on the 8th offbeats (bass owns the "and") | yes (0.95 vs 0.35 on the beat) | rolling 16ths | weak, smeared | **yes (0.84 vs 0.52 on the beat)**: short kick tail, keyed sidechain, louder bass |
| hats 6 kHz+ on the offbeats vs on the beat | 0.9 / 0.5 | 1.0 / 0.2 | 1.0 / 0.5 | 0.9 / 0.15 |
| lead/mids accent ON the downbeat | no (syncopated) | no | **yes (1.0)** | no (0.33: the hook starts on the offbeat) |
| mid-band modulation 400–1000 / 1–2.5k / 2.5–5k | 0.83 / 1.59 / 1.54 | 1.20 / 0.61 / 0.62 | 0.57 / 0.78 / 0.95 | 0.89 / 1.34 / 0.98 |

From the code: Kuru's hook = a repeated-note start, a leap, a quick turn, then a rest the band answers; its bass
(`bounce_bass`) is a waveshaped sine on the 8th offbeats with octave "pops"; its recorders are phrased (scoops,
slurs, delayed vibrato, breath); a dotted-8th echo on the lead; hands everywhere (bongo/tumba conversation).
Tetanus = a short cell repeated and sequenced, a harmonic-minor "grin", a deliberate gap in every second bar for a
signature response, offbeat hats, oom-pah bass, a 16th dulcimer arpeggio counter-line. V2 reuses those
*principles* and engines (vendored: `kwind.py`, `kdsp.py` from Kuru; `tinst.py`, `tdsp.py` from Tetanus) with a new
melody, key, harmony and form. Nothing of V1's melodies, bell cascade, organ or drones is reused.

## The hook — "The Plague Dance" (recorder, doubled by a plucked lute; gurdy an octave below)
```
         .  .  D5 D5 G5 -- F#5 G5 D5 -- Bb4 C5 D5 -- [G5 D5]     Gm   "da-da DUM di-DUM, DUM di-di DUM" (+ dulcimer answer)
         .  .  C5 C5 E5 -- D#5 E5 C5 -- A4  Bb4 C5 -- [G5 E5]    C    the same cell a step down (Dorian E natural) + little bell
         .  .  D5 D5 Bb5 -- A5 Bb5 G5 -- F5 G5 D5 -- [Bb5 G5]    Gm   the answer climbs higher (Bb5)
         .  .  A4 A4 D5 -- C#5 D5 Eb5 D5 C5 Bb4 A4 -- F#4 A4     D    the sly Eb over D, a pickup straight back in
```
* It starts on the **offbeat right after the kick** (the head-nod), with a stutter, a leap up, a sly chromatic
  lower-neighbour turn (F♯–G, D♯–E, C♯–D: playful, slightly sinister) and short tongued notes (gate 0.82).
* Every bar leaves **steps 14–15 empty** for an answer: dulcimer two-note replies, a small bell, or the second
  recorder's "giggle" (D6-C6-A5).
* Chords: **Gm | C | Gm | D** (Dorian i–IV–i–V: a folk dance, not a lament). Sinister turn: **Gm | A♭ | Gm | D**.

Candidates tried first (`hook_candidates/`, all over the identical groove): **A_skip** (dotted jig sequence: busy,
"sea shanty"), **C_hemiola** (3-step arpeggio cells: exciting but hard to hum; kept as the B theme and the finale's
counter-hook), **D_sneak** (the offbeat stutter + chromatic turn: chosen), **E_hop** (octave hop + 16th tumble:
too busy to sing; its octave-hop idea became the gurdy riff of the sinister turn), **F_plague** (D refined: the
answer climbs to B♭5 and the gaps are answered — the final hook).

## Groove and instruments
* **Kick** (Kuru punch kick, tail tuned to G1) four-on-the-floor; **clap** (VCSL solo claps + 3-burst snap) with a
  cajón slap on 2 and 4; soft band-limited offbeat hats.
* **Bass with a personality** (Kuru rubber bounce bass, side-chained to the kick): offbeat 8ths with octave pops, a
  ♭7 and a 5th–4th walk into the next chord; a darker sliding ♭2 variant in the sinister turn; rolling 16ths in drop 2
  and the finale; in the break **the bass sings the hook**.
* **Hands**: bongos (as nakers) and tumba in a tumbao-like conversation every bar; darbuka doum-tek; small shaker
  16ths; tambourine; woodblock; sleigh bells in the drops.
* **Medieval voices**: VCSL baroque recorders (Kuru's phrasing engine), lute (Karplus-Strong courses) as plucked
  doubling and as damped offbeat "chops", hurdy-gurdy accents (short wheel strokes, no rosin/buzz noise, low-passed),
  Tetanus' hammered dulcimer with a soft felt hammer (answers + 16th arpeggios), clean fiddle doubling in the
  finale, small tuned bells only in gaps (18 strikes in 90 s), the gurdy drone strings with offbeat wrist strokes
  only in the two drops.

## Cue sheet (time → music → picture use)
| Bar | Time (s) | Section | Music | Picture use |
|---|---|---|---|---|
| 1 | 0.000 | **INTRO** | kick + hands + hats from 0; the hook from the first offbeat (0.2 s) on recorder + lute | hook image in motion from frame 0; narration over bars 1–2 (intro ≈ 2 LU quieter) |
| 2 | 1.765 | | bass and clap join, gurdy pickup, snare fill, dulcimer reverse swell | |
| 3 | 3.529 | **DROP 1** | impact; full groove, bounce bass, the hook twice (call/answer), dulcimer answers, bell in bar 4's gap | title on the impact; the town dances |
| 7 | 10.588 | | hurdy-gurdy joins an octave below the hook, tambourine enters | |
| 11 | 17.647 | **THE FAIR** | B theme: the recorder climbs in hemiola over C–F–Gm–D, dulcimer 16ths, darbuka | the fair, crowds, ships arrive |
| 15 | 24.706 | | the gurdy takes the hook, the recorder giggles in the gaps, woodblock | first sick (comic-sinister reaction shots) |
| 19 | 31.765 | **SINISTER TURN** | impact + one low bell (G3); the hook slides onto A♭ (Phrygian), sliding bass | darkness, rats, doctors — still on the beat |
| 23 | 38.824 | | octave-hop riff: gurdy calls, recorder answers | |
| 26 | **45.000–45.882** | (stop-time) | the band stops on beats 3–4, a little bell rings alone, snare pickup | freeze frame + reveal |
| 27 | 45.882 | **DROP 2** | impact; everyone dances: hook + gurdy + lute + dulcimer 16ths, rolling bass, sleigh bells | the dance of death; crowd moves as one |
| 31 | 52.941 | | second recorder a third below the hook | |
| 35 | 60.000 | **BREAK** (2 bars) | hands + claps; the bass sings the hook; the lute alone; snare roll | held breath, close-ups |
| 36 | **63.088** | | kick drop on beat 4 | anticipation shot |
| 37 | 63.529 | **FINALE** | impact; the hook + its counter-hook (the B climbs interlocking on recorder 2 + dulcimer) | the consequence; most characters moving |
| 41 | 70.588 | | fiddle doubles the hook, second recorder harmony, sleigh bells, rolling bass | |
| 45 | 77.647 | (peak) | everything: hook, counter-hook, giggles, bells in the gaps, woodblock | biggest unison move |
| 49 | 84.706 | **ENDING** | the call one last time; bar 50 cadence E♭ → D (G5 B♭5 A5 G5 F♯5 …) | final question caption |
| 51 | 88.235 | (final hit) | G everywhere: recorder, gurdy, lute strum, bass, sub, bell; a distant bell at 89.12 s | payoff image; last frame loops |

Loudness per 2 bars (LUFS): intro −17.0 (room for the narration), drop 1 −14.0…−14.3, the fair −13.9…−14.6, sinister −14.5…−15.8 (stop),
drop 2 −12.9…−13.6, break −14.5, **finale −12.7…−13.7 (the loudest part)**, ending −13.3.

## QA (`python3 source/qa_v2.py ..`, `python3 source/exports.py ..`, `python3 source/clicks.py ..`)
- 90.000 s, **−14.00 LUFS integrated, −1.43 dBTP**; glue −0.1 dB; limiter > 1 dB for 0 % of the track.
- Mono fold-down −0.31 LU; phone proxy (300 Hz–6 kHz) −18.6 LUFS; mono below 120 Hz.
- **Grit median −23.8 dB**, worst window −20.5 dB (Kuru V3 reads −22.5 / −12.8, Tetanus −21.5 / −16.6 on the same
  tool). Fixes on the way: dulcimer felt hammer (−9 → −27 dB on its own), gurdy darker with a gentler wheel accent and
  low-passed, the second recorder kept inside the recorder's real range, the drone only in the drops.
- Octave balance vs the average of Dancing Plague / Kuru V3 / V1 / Possessed Nuns / Vampire V1 / Tetanus (30 Hz…14 kHz):
  −2.5 +1.3 +1.2 +2.8 +2.3 −1.1 −1.2 +0.2 −0.6 dB (the 250 Hz–1 kHz lift is the recorder + lute body: the hook; 30–60 Hz
  is lower because the kick tail was shortened so the bass owns the offbeat).
- Pitch (pyin per note): recorder 0 cents median (97 % within 15 c), lute 0, gurdy 0, second recorder 0; the
  dulcimer's string model was retuned (the vendored Karplus-Strong clipped its fractional delay: +23 c on G6 → now
  within ±2 c from G3 to D7).
- Timing: 97 % of the 420 hook notes are matched by an audio onset within 30 ms (median +2.5 ms); bells 100 %
  (−1.2 ms); kicks 99 %. Accents (rank ≤ 3): 75, max gap 2.65 s.
- Transient scan: no clicks in the lead, counter, bells or drone stems; the flagged drum transients are the kick's
  designed click, the bass flags are 40–55 dB under the bass itself above 4 kHz (inaudible), the lute flags are pluck onsets.
- Stems sum to the final within −120.4 dBFS.

## Rebuild
```bash
source setup/env.sh                                    # VCSL_DIR (sparse VCSL clone), Python stack (numba, librosa)
cd episodes/black_death_1347/music_v2/source
python3 render_v2.py                                   # ~100 s: FINAL.wav, stems/, work/score.json
python3 render_v2.py --preview F_plague                # any hook candidate (A_skip C_hemiola D_sneak E_hop F_plague)
python3 qa_v2.py ..                                    # loudness, balance, mono, phone, grit, stem sum
python3 exports.py ..                                  # beat map JSON/CSVs, Audacity markers, MIDI, onset check
python3 clicks.py ..                                   # transient scan of the stems
```
VCSL folders this needs beyond V1's: Baroque Tenor Recorder, Cajon, Bongos, Woodblock, Shaker Small, Sleigh Bells,
Conga (`git -C "$VCSL_DIR" sparse-checkout add …`). `song_v2.py` is the score (themes, candidates, arrangement,
event log), `bd2_inst.py` the instrument layer, `render_v2.py` the mix and master (target active-RMS per layer,
kick sidechain, dotted-8th echo on the lead, bus clipping before the stems, linear master applied to every stem).
`engine.py` / `bd_inst.py` are V1's (unchanged copies), `kwind.py` / `kdsp.py` Kuru's, `tinst.py` / `tdsp.py`
Tetanus'.
