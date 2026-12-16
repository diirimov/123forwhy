# PTSD V3 — Direction C (creative freedom): hook candidates

Notation: `(step, length)` in 16ths inside the bar (0–15), sounding pitch. One chord per bar. Sketches are 4 bars,
rendered by `source/sketches.py` into `sketches/` (−13 LUFS quick master, same engine as the final).
I cannot listen. The verdicts below come from the notation, how each idea serves the brief, and measurements made
with `source/check.py`, which wraps the study's `analyse.py`.

## C1 "INTERRUPTED LULLABY": 120 BPM, G minor, afro-house shuffle 0.54 → **WINNER (developed as "THE FLINCH")**
- **Concept:** the daughter's world is a lullaby-shaped cell: sol‑mi‑la‑sol‑mi, the most universal childhood
  melody shape, here on F‑D‑G‑F‑D. It is played on kalimba and doubled by a low breathy flute. The father's world is
  the reharmonisation under it: Gm | E♭ | Cm9 (the same cell over a darker chord) | D with an E♭ (♭9) on top. Once
  per phrase the whole band **flinches**. Everything stops dead for one beat, only the kalimba tail rings, and then
  a lub‑dub heartbeat kick restarts the groove. The lead picks up where it left off. The stop/restart is the hook.
- **Melody:** bar 1 `F5(0,3) D5(3,3) G5(6,2) F5(8,2) D5(10,6)` · bar 2 `E♭5(0,3) D5(3,3) B♭4(6,2) C5(8,4)` rest ·
  bar 3 `F5 D5 G5 F5 E♭5` · bar 4 `E♭5(0,3) D5(3,3) A4(6,2)` **[stop on beat 3]** `F♯4(12,4)`.
  The rhythm is 3+3+2+2+6, with held notes, a 4th leap and a rest on beat 4 of every second bar.
- **Bass:** pedal between the kicks on steps 2, 6, (7 ghost), 10, plus one answer on 14. Gm `G1…D2`, E♭ `E♭2…B♭1`,
  Cm `C2…G1`, D `D2…A1`. Sidechained 8 dB, no octave jumps.
- **Groove:** four‑on‑the‑floor kick (49 Hz tail = G1), synth shaker 16ths accented on the "&" and "a", conga
  tumbao (mutes on 3/11, opens on 6/14, tumba on 10/15), tambourine offbeats, clap on 2 and 4.
- **Measured:** kick bloom 190 ms, sub off‑beat 8th +9.0 dB over the beat (the bounce), 2k/4k/8k −20/−20/−24, grit −26 dB.
- **Verdict:** would people dance to it without video? Yes: the swung afro‑house pocket with an off‑beat pedal is
  one of the most danceable grooves at this tempo. Is it remembered after one listen? Yes, the cell is pre‑learned
  by everyone and the 3+3+2 rhythm fixes it. Distinctive? Yes: no other channel track uses a stop as the hook,
  and the stop *is* the PTSD symptom (the startle). It contrasts with A (folk bounce, 136) and B (Balkan, 126) in
  tempo, metre feel, instrument family and concept. **Risk:** sol‑mi‑la can read as playful (the rejection word). It
  is mitigated by the dark chords, the low breathy flute an octave under it, the ♭9 / Phrygian A♭ wrong notes and the stops.

## C2 "TOO TIGHT": 124 BPM straight, C minor + Phrygian D♭, dark disco → rejected
- **Concept:** hypervigilance as a cross‑rhythm. A harp/claves ostinato in 3+3+3+3+2+2 is locked over
  four‑on‑the‑floor, with an Italo‑style rolling 16th bass (C2 pedal, B♭1 answer) and a slow bowed fiddle song over it.
- **Melody (fiddle):** `G5(0,6) A♭5(6,2) G5(8,8)` | `F5 E♭5 D♭5 C5` (4 each) | `G5(0,6) A♭5(6,2) B♭5(8,6) A♭5(14,2)` |
  `G5(0,4) F5(4,4) B4(8,8)`. Chords: Cm | D♭ | Cm | G.
- **Measured:** pump +8.9 dB, but the rolling bass masks the kick bloom (it reads 25 ms). 2 kHz −14 is the brightest
  of the three, and the grit is the worst (−22.4 dB, from the fiddle's bow noise).
- **Verdict:** the groove is tight and modern. The only memorable thing, though, is the harp ostinato, which is
  effectively an arpeggio loop (banned as the melody). The fiddle line is a lament, not a song you hum. It also sits
  near the rejected "Panic attack" mood and near the bowed‑string colour of A/Tetanus. Nobody asks for a 2‑minute
  version of this. **Discarded.**

## C3 "LUB‑DUB": 106 BPM, A minor + D♯ (tritone), 12/8 triplet shuffle (0.64) over four‑on‑the‑floor → rejected
- **Concept:** a slow, heavy heartbeat dance. A ghost kick on the last 16th of every bar gives a lub‑dub, with
  triplet frame drum and congas over it. The lead is kalimba and bowed vibraphone in unison, and the "wrong" note is a
  D♯ tritone neighbour.
- **Melody:** `E5(0,4) C5(4,2) D♯5(6,2) E5(8,8)` | `A5(0,4) G5(4,4) F5(8,2) E5(10,6)` | `F5(0,4) D5(4,2) E5(6,2) F5(8,8)` |
  `G♯5(0,4) F5(4,4) E5(8,8)`. Chords: Am | F | Dm | E. Bass: A1 pedal, E2 answer, etc.
- **Measured:** kick bloom 225 ms, but the pump is only +4.9 dB (the triplet‑swung off‑beats smear the bounce).
  Grit −28.8 dB.
- **Verdict:** beautiful and the most unsettling of the three. At 106 BPM, though, it is a head‑nod, not "I want to
  dance". The bowed vibes cannot articulate 8th notes, so the melody blurs. It is also the least hooky (Am–F–Dm–E is
  generic). **Discarded.** Its best idea, the lub‑dub kick, was moved into C1 as the restart after each flinch.

## What went into the final from the others
- From C3: the lub‑dub heartbeat kick (after each flinch) and the bowed‑vibraphone pad.
- From C2: the bowed low string. The Tetanus model with a cello body plays long answer notes in the drop.

## Revision 2 (after the independent critic's review)
The critic found A, B and C too alike: G minor, the same i–♭VI–V harmony and bass notes, the shared Tetanus kick,
swing 0.54, and an answer rhythm (3‑3‑2‑4 over E♭) identical to A's. They also flagged the F‑D‑G‑F‑D kalimba call
as the children's "nyah‑nyah" taunt, the closest thing to the user's rejection word "playful". The concept (the
flinch) was kept. Everything else moved:
- **Call →** a flute‑led lament: `G4(0,2) C5(2,6) B♭4(8,2) A♭4(10,2) G4(12,4) | E♭5(0,6) D5(6,2) C5(8,8)`. The kalimba
  becomes a doubling colour, lower in register.
- **Harmony →** C minor lament bass C–B♭–A♭–G: Cm | Cm/B♭ | A♭maj7 | G (♭9).
- **Answer →** `breath, A♭4(2,2) C5(4,2) G5(6,6) F5(12,4)`; the flinch bar is `E♭5 D5 A♭4 [stop] B4`.
- **Groove →** 123 BPM, swing 0.575, conga opens from bar 1, shaker +3 dB, its own soft afro kick tuned to C2.
- Draft 1 is kept in `draft1/`. The sketches in `sketches/` are the original 8 s candidates and were not re‑rendered.
