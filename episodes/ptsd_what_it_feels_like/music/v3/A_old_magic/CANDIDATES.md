# Direction A — "THE OLD MAGIC": hook candidates

Sketches: `sketches/A_cand{1,2,3}_*.wav` (4 bars of hook over the full groove + final hit, about 8 s,
mastered to −13 LUFS so they can be compared at equal loudness). Source: `source/candidates.py`.
Notation: `(pos16, len16, note)`. Pos 0 is the downbeat, and 16 sixteenths make one bar.

---

## Candidate 1: THE SKIPPED BEAT (G minor + Phrygian A♭ + harmonic F♯, 136 BPM, swing 0.54)

**Idea:** the hook *is* a heartbeat. Three "lub-DUB" Scotch snaps (a 16th then a dotted 8th) leap upward, and each
leap is wider than the last (P5, m6, M6), like a heart rate climbing. The answer falls 3+3+2 through the
"wrong" A♭ (♭2), then makes the augmented-2nd jump E♭→F♯ (the harmonic-minor leading tone) and holds it unresolved.

```
CALL   (Gm)    | G4 . D5 - - | G4 . Eb5 - - | Bb4 . G5 - - - - | rest |
               (0,1,G4)(1,3,D5)(4,1,G4)(5,3,Eb5)(8,1,Bb4)(9,5,G5)
ANSWER (Eb|D)  | Ab5 - - G5 - - Eb5 - | F#5 - - - D5 - | rest |
               (0,3,Ab5)(3,3,G5)(6,2,Eb5)(8,4,F#5)(12,2,D5)
CADENCE(Eb|D)  (0,3,Ab5)(3,3,G5)(6,2,Eb5)(8,2,D5)(10,2,F#4)(12,4,G4)
```
- Lead: alto recorder (VCSL, measured and retuned) in unison with a bowed fiddle (the DP colour). A hammered dulcimer answers in the gaps.
- Bass: bounce bass. The pedal note sits on the off-beat 8ths (pos 2, 6, 10, 14) and the answering 5th "pops" on the "a" (pos 7, 15).
  G1/D2, E♭2/B♭1, D2/A1. No octave jumps.
- Groove: four-on-the-floor long-bloom kick tuned to G1, clap + frame drum on 2 and 4, riq on every "&" with
  ghosts on every "a", conga tumbao (open tones on 6, 7, 14 and 15), shaker 16ths with an accent on the "&", and a quiet G/D
  hurdy-gurdy drone.

## Candidate 2: BONE FLUTE BOUNCE (C minor with Phrygian D♭ major, 138 BPM, Kuru shuffle 0.545)

```
A (Cm)  (0,3,G5)(3,1,Ab5)(4,4,G5)(8,2,Eb5)(10,2,F5)(12,4,G5)
B (Db)  (0,3,Ab5)(3,1,Bb5)(4,4,Ab5)(8,2,F5)(10,2,Db5)(12,4,C5 fall)
C (Cm)  (2,1,C5)(3,1,C5)(4,2,C5)(6,2,Eb5)(8,4,G5)(12,2,F5)(14,2,Eb5)
D (G)   (0,3,F5)(3,3,Eb5)(6,2,D5)(8,4,B4 fall)
```
- Lead: recorder "bamboo flute" (scoops, falls) in unison with balafon. Rubber bounce bass with a pop on pos 11. Congas, cajón,
  log drum, shaker.

## Candidate 3: THE GRINNING FIDDLE (F minor, Phrygian G♭ + harmonic E, 134 BPM, swing 0.52)

```
A (Fm)     (0,1,C5)(1,1,C5)(3,1,C5)(4,1,C5)(6,2,Db5)(8,4,C5)(12,1,F5)(13,3,E5)
B (Db|C)   (0,2,Ab5)(2,2,G5)(4,2,F5)(6,2,E5)(8,6,F5)
D (Gb|C)   (0,2,Gb5)(2,2,F5)(4,2,Eb5)(6,2,Db5)(8,2,C5)(10,2,E4)(12,4,F4)
```
- Lead: fiddle doubled by a hammered dulcimer, pizzicato "pah" chords on the off-beats, oom-pah bass, tabor backbeat,
  riq, darbuka.

---

## Measurements (sketches, `source/analyse_om.py` = the study's analyser, 4 bars)

| | C1 Skipped Beat | C2 Bone Flute | C3 Grinning Fiddle | Tetanus groove | Kuru V2 groove |
|---|---|---|---|---|---|
| Sub on-beat vs off-beat 8th (dB) | −10 / −1…−4 (**+7…9 off-beat**) | −11 / −1…−3 (+9) | −6.5 / −0.5…−1.6 (+5) | −9 / −0.8 (+9) | −11 / −0.3 (+10) |
| Bass 70–250 Hz off-beat vs kick | −5.2 | −9.4 | −15.6 | −7.8 | −8.3 |
| Bass octave jumps / bar | 0 | 0 | 0 | 0 | 0 |
| Octaves 2k / 4k / 8k (dB rel.) | −16 / −22 / −22 | −20 / −17 / −30 | −16 / −21 / −22 | −13 / −19 / −28 | −20 / −23 / −27 |

(The study's "kick bloom" figure on these short, bass-heavy sketches measures the bass note, not the kick. The kick
model itself is Tetanus's: a 49 Hz tail with τ = 0.20 s, about 280 ms to −12 dB.)

## Verdicts (honest; I cannot listen, so this comes from the score and the measurements)

| Question | C1 | C2 | C3 |
|---|---|---|---|
| Would people dance without video? | Yes: bounce bass on the "&", riq/conga lean, four-on-the-floor | Yes: strongest shuffle | Yes, but oom-pah is stiffer |
| Melody remembered after one listen? | **Yes**: a 3× repeated rhythmic cell (snap) whose leaps grow, then a falling 3+3+2. Rhythm + sequence = sticky | Medium: a pretty sigh, but its rhythm is close to Kuru's 2-1-3 and less identifiable | Yes, but it is Tetanus's own device (clenched repeated note + "grin" leap + fiddle/dulcimer/pizz) |
| Does the bassline create movement? | Yes: pedal + 5th pop on the "a" | Yes | Weaker: the offbeat 70–250 Hz band sits 15 dB under the kick |
| Distinctive? | **Yes**: the Scotch-snap heartbeat is unlike any channel hook; the E♭→F♯ augmented 2nd and the A♭ are the fingerprint | Partly (bII colour), but it reads as "Kuru 2" | No: too close to Tetanus |
| Identifiable hook in the first second? | Yes: the snap G4→D5 at 0.00 s | Yes | Yes |
| Story fit (veteran, haunted heartbeat) | **Strong**: the hook is a racing heart; the stop before the drop becomes a skipped beat | Neutral | Neutral (the tetanus "grin" belongs to another episode) |
| Would someone ask for 2 minutes? | Most likely: it has a real call/answer with room to develop (transposed snaps, canon) | Maybe | Maybe |

**Decision: Candidate 1, THE SKIPPED BEAT.** C3 is discarded as derivative of Tetanus. C2's colours (the balafon
attack and the Kuru shuffle feel) are not used, so that A stays one clear identity: medieval pipe + fiddle, riq, drone
and the jungle-style bounce bass underneath.

Changes for the prototype (from the C1 sketch): shaker and riq lowered (8 kHz octave −22 dB is brighter than Tetanus's −28).
A build bar transposes the snap cell onto D (D5→A5, D5→B♭5, F♯5 held). Then comes **a one-beat stop, the
skipped heartbeat**, with only two soft "lub-dub" thumps. The drop has rolling off-beat 16th bass, pizzicato "pah" chords,
tambourine, the dulcimer doubling the lead an octave below, and a fiddle answer in the gaps.

---

## Revision 2 (after the critic's review, 2026-12-16)
The critic scored A highest (danceability 8, hook 8, bass 8) but distinctness only 6. All three directions had converged on
G minor, Gm–E♭–D with the same bass notes, the Tetanus kick in G, swing 0.54, a "heartbeat stop" at about 7–8.8 s, and the same
3-3-2-4 answer rhythm as C. A keeps the Kuru/Tetanus identity and changes the rest: harmony Gm | Cm (A♭) D7♭9;
a new answer with a pickup and its held note on beat 2; no heartbeat sounds (the stop became a bar of tutti snap stabs while the kick
keeps going); off-beat-8th bounce bass in the drop; no drone; DP kick + cajón; swing 0.56; the snaps shortened to 8ths
so the call breathes. Draft 1 is kept in `draft1/`. Details and measurements are in README.md.
