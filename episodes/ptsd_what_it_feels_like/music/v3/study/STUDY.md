# PTSD Music V3 — study of the benchmark tracks vs the rejected PTSD track

**What was verified and how.** I cannot listen to audio. Everything below comes from (1) reading the actual
composition and instrument code of the three benchmarks and the rejected track, and (2) measuring the rendered
WAVs with `analyse.py` (results in `analysis.json`). Sources:

| Track | Branch / path | Analysed window |
|---|---|---|
| Dancing Plague 1518 | `epic-darwin-hshpai: dancing_plague_1518/` — **a code reconstruction of the EP01 track**; the original EP01 project/stems do not exist in the repo | extended version, DROP (bar 29, 52.30 s), 8 bars |
| Tetanus — The Deadly Smile | `festive-mendel-i3r3yb: episodes/tetanus_deadly_smile/music/` (`score.py`, `instruments.py`) | groove (bar 2) and DROP (bar 22), music-only stem |
| Kuru Jungle Dance V2/V3 | `elegant-hopper-5ynx8d: kuru/v2/` (`score.py`, `inst2.py`, `wind.py`) | V2 groove (bar 4), V3 finale (bar 28) |
| PTSD (rejected) | `music/full/source/song.py`, `PTSD_FINAL.wav` | hook (bar 0), dance section (bar 13) |

## Measurements (8 bars each)

| | DP drop | Tetanus groove | Tetanus drop | Kuru V2 groove | Kuru V3 finale | **PTSD hook** | **PTSD dance** |
|---|---|---|---|---|---|---|---|
| LUFS (window) | −9.1 | −13.1 | −11.8 | −12.5 | −11.9 | −14.1 | −13.6 |
| **Kick low-end bloom (ms to −12 dB)** | **231** | **244** | 171 | 105 | 105 | **27** | **27** |
| Sub band, on-beat vs off-beat 16th (pump) | offbeat ≈ on-beat (drone/bass fill) | **off-beats 9 dB louder** | **9 dB** | **10 dB** | **9 dB** | **reversed: beat loudest, off-beats −4…−8 dB** | reversed |
| Bass notes, first 8ths of a bar | D D D E♭ F F G C (riff) | G♯ E G♯ E G♯ E G♯ E (pedal + one answer note) | G♯ E G♯ G G♯ E G♯ E | A♯ D♯ A♯ D A♯ D A♯ D (pedal + pop) | same + octave pop | C♯ C G♯ C♯ G♯ B G♯ G♯ (constantly moving, with octave leaps) | C♯ C G♯ C♯ C C G♯ G♯ |
| Bass octave jumps per bar | 0 | 0 | 0 | 0 | 0.1 | **0.75** | **1.0** |
| Stereo side/mid | −21 dB (near mono) | −12 | −10 | −18 | −17 | −14 | −13 |
| Octave balance 2k/4k/8k (rel. loudest) | −23/−23/−24 | −13/−19/−28 | −11/−18/−26 | −20/−23/−27 | −17/−21/−27 | −17/−19/−22 | −15/−18/−22 |
| Hi-band 16th profile | riq/shaker accents on the "&" + "a" | offbeat hats, accents on 3 and 11 | same | shuffled 16ths, every "&" accented | same | flatter, top end on 6/7 only | flatter |

## What the measurements and the code say

1. **The kick lost its body.** Every benchmark kick blooms for 105–245 ms of sub (DP's 47 Hz tail, Tetanus's
   long sub kick, Kuru's kick layered with a real frame drum). The PTSD kick decays in 27 ms — a click. A short
   kick plus a "heartbeat" layer gives a tick, not a thump you feel in the chest.
2. **The bounce disappeared.** In Tetanus and Kuru the sub band is ~9–10 dB louder on the off-beat 16ths than on
   the beat: the bass sits *between* the kicks (Tetanus "oom-pah" offbeat bass, Kuru "bounce bass" on 8th
   offbeats with octave pops), and a sidechain carves room. That alternation — kick / bass / kick / bass — is the
   physical "bounce". In PTSD the profile is reversed: the bass hits *with* the kick and the heartbeat, so the
   low end pulses on the beat only.
3. **The bassline became busy instead of hypnotic.** Benchmarks repeat a pedal note with one answering note
   (G♯–E, A♯–D) for a whole bar or two and change only with the harmony; DP's riff is a fixed, singable 1-bar
   phrase. PTSD's bass moves almost every 8th with octave leaps — it never settles into a loop the body can lock to.
4. **Melodies stopped being phrases.** DP hook rhythm 3-1-2-2-4 | 3-1-2-2-8 (long held notes, breathing space);
   Kuru 2-1-3-2-1-1-4 with a minor-6th sigh; Tetanus three clenched repeated notes (3+3+2) then a leap, then a
   harmonic-minor turn, **with a deliberate gap on beat 4 of every second bar**. The PTSD lead is a three-16th
   arpeggio launch to a held chord tone, repeated twice per bar every bar — a gesture, not a tune.
5. **The "wrong note" vanished.** DP: Phrygian E♭ over a D drone. Tetanus: harmonic-minor D♯/F♯–G turn. Kuru:
   Andalusian Dm–C–B♭–A with C♯ leading tone. PTSD: plain C♯-minor triad tones — no modal fingerprint, nothing
   unsettling in the melody itself.
6. **Lead timbres turned playful.** Benchmarks: blown or bowed leads doubled in unison by a second colour (pipe +
   fiddle, flute + balafon, fiddle + dulcimer) — human, breathing, slightly rough. PTSD: plucked zither + music
   box + violin stabs — light, toy-like, which is why it read as "playful".
7. **Percussion lost its forward lean.** Benchmarks use organic off-beat layers (riq jingles, congas in tumbao,
   cajón, frame drum, darbuka/bongo fills) that accent the "&" and "a". PTSD's top is a flatter 16th carpet.
8. **Energy dropped instead of building.** DP's loud sections sit near −9…−12 LUFS short-term, Kuru's finale is
   its loudest; PTSD has long half-time/quiet sections and was mastered at −14 with lower density.

**Techniques to bring back:** long-bloom kick with sidechained off-beat bass (the bounce); pedal-note bass riffs
with one answering note; 2-bar sung phrases with held notes, rests and a modal "wrong" note; unison doubling of
a breathing lead; call and response; organic off-beat percussion; one-beat stops before drops; hook placed in
different metric positions; loudness and density that grow toward the end.
