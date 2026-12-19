# The music phase: hook previews, danceability and the locked track

Since December 2026 every episode starts with music, and nothing is animated until a track is locked. This file
adds what the hook rounds of Black Death, Alzheimer's, Cotard, PTSD, ADHD, Lake Nyos, Medieval Leprosy, COVID-19 and
Stockholm taught (2026-12-11 → 12-19). The house sound and the audio lessons from before that are in `CLAUDE.md`
§4 and §9; don't repeat them here, apply them.

## 1. How the user runs a hook round
- **The brief** names three concepts (title, BPM, key, palette) and usually asks for a study of "our successful
  soundtracks" first (Kuru V2, Tetanus, Dancing Plague, Possessed Nuns). The three must have a "completely different
  drum pattern, bassline, melodic identity and rhythmic character" and "comparable perceived loudness". Save the
  source so that the chosen one can be expanded.
- **Length.** Usually 15 s. Some briefs asked for 10–12 s, 12 s or 18 s: deliver what the brief says. The format
  that worked is 8 bars plus a final hit, with the hook at sample 0, every preview at −13.0 LUFS (±0.02) and
  −1.35 dBTP, and a README with notation, a cue table and QA.
- **Stop.** "Stop after delivering the three previews and wait for my selection." Make no full track and no
  animation.
- **Approval** arrives as "I APPROVE VERSION B…" plus the next brief: extend to about 60–65 s ("Do not rewrite the
  hook. Do not replace the approved instruments"), then a 15 s opening preview. The full track has no gate of its
  own. It ships with the opening preview, and that is where it gets approved.
- **Rejection usually comes with no reason.** The same brief is re-sent with "The previous music direction is
  completely rejected. Start from scratch." on top (Leprosy V1), or the user just moves on to another episode
  (Lake Nyos). Read it as a rejection of the whole direction: new engine, riffs and drums. Keep the old previews,
  and ask for a one-line reason in the delivery message.
- **An approved hook does not protect the song.** PTSD hook B was approved and its full track locked. A day later
  the user rejected that track as "overly playful, repetitive and emotionally disconnected… generic background
  music": "Our music quality has been declining over recent episodes". The faults were already in the hook (a click
  kick, a reversed bounce, a busy bass). Measure the groove (§2) on every hook **before** delivering it.
- **Black Death's reasons** are the clearest statement of taste on record:
  - V1: "too melancholic, dramatic, and cinematic". "Do not confuse darkness with sadness."
  - V2: "Treat it as a potential viral dance hit." "The opening itself must be the hook."
  - The user's first-seconds ladder: melody and impact at 0.0 s, movement at 0.5 s, bass and percussion at 1.0 s,
    the answer at 2.0 s, full energy by 3.0 s.

## 2. Danceability: the user's priority, and how to measure it
The user's words: "PRIORITY #1 — THE BEAT. I want people to instinctively move their heads and bodies within the
first second." "Do not simply increase BPM or add more percussion… Build genuine groove through rhythmic
interaction, anticipation, syncopation and silence." "The historical atmosphere is secondary to the groove." "The
main melody must be recognizable within 2 seconds." "A SONG people would voluntarily listen to, save, replay and
request a full version of."

Measure the bounce on the known grid, and quote reference values only when they come from the same tool:

| Meter | Definition | References | Rejected | Approved |
|---|---|---|---|---|
| `off_gap` (`groove.py`, Stockholm/COVID hooks) | 40–250 Hz RMS on the off-16ths (2,3,6,7,10,11,14,15) minus on the beat, in 8-bar windows | DP −1.5 to −3.4, Tetanus −2.9 to −3.5, Kuru −2.2 to −3.1 dB | Lake Nyos A −5.1, Leprosy V1 −4.3 | COVID V1 −2.5 (full track −2.0 to −2.9 in every section), Stockholm V1 −3.1 |
| `bass_offbeat_vs_kick` (Lake Nyos/Leprosy hooks) | 70–250 Hz envelope at the offbeat 8th vs 20 ms after the kick | Nuns −4.8, DP −5.0, Kuru −6.5, Tetanus −7.8 dB | Lake Nyos −10.3 / −13.7 / −7.3 | Leprosy V1 −6.3 / −5.2, and still rejected: necessary, not sufficient |
| Sub bounce (PTSD V3 study) | Sub band on the "&" vs the beat | +9 to +10 dB | PTSD V1: reversed (off-beats 4–8 dB under) | PTSD V3 B: +12.3 dB (+13.6 in the full track) |
| Kick bloom (on the kick **stem**) | ms until the kick's low end falls 12 dB | 105–336 ms | PTSD V1: 27 ms (a click) | long-bloom kicks |

What makes those numbers:
- **Kick.** Tune the tail to A♭1–A1 and high-pass at about 38 Hz. D1 or F1 tails put most of the energy below 45 Hz
  (Lake Nyos). Measure bloom on the stem: a mix meter latches onto the louder bass and reads 56–60 ms for a kick
  that blooms for 360 ms. A kick tuned near the analyser's 70 Hz edge inflates the sub-bounce reading.
- **Bass.** Use a pedal note with one answering note: the benchmarks have 0–0.1 octave jumps per bar, rejected PTSD
  had 0.75–1.0. A sidechain that ducks the 16th after the kick kills the bounce (`off_gap` −6.3), so use a lighter,
  faster duck. A high bass note needs an octave-down sub blended in, or the low end drops out between kicks. Put
  sub energy in bar 1: Black Death V2 had no bass in bar 1 and "lacked immediate appeal".
- **Hook.** Aim for 3–5 notes/s (Kuru 3.8, Tetanus 3.1), one held note per bar, rests that the band answers,
  syncopated accents rather than the downbeat, and a range under about 14 semitones. Plucked zither and music-box
  leads read as "toy-like / playful". Blown or bowed leads doubled in unison do not.
- **Energy.** The climax must measure as the loudest section (about −12.6 to −13 LUFS short-term on a −14 LUFS
  master, `CLAUDE.md` §4). Half-time and quiet sections lost the rejected PTSD track its drive.
- **What did not separate approved from rejected:** swing (approved 0.50–0.57, rejected 0.52–0.64 or straight) and
  a long kick bloom on its own (Lake Nyos had 193–273 ms).

## 3. Build every preview for the future opening
- Bars 1–2 are the narration bed: the voice band (300 Hz–3 kHz) 4–5 dB lower, about 1 LU under the rest.
- The band stops on bar 2 beat 4, and the title accent lands on the bar-3 downbeat (about 3.6 s). Bars 7–8 are the
  payoff.
- Give the final hit at least about 0.6 s of ring. A fade swallowed Stockholm V3's hit.

## 4. From the approved hook to the locked full track
- Freeze the preview score as its own file (`hook_1_approved.py`, `hook_core.py`). Bars 1–8 of the full track stay
  sample-identical to the preview (correlation ≥ 0.999).
- New material is only variation, countermelody, call and response and fills, on the same instruments: a variation
  every 4 bars, one-beat stops on story turns, and the kick never stops ("no long breakdowns").
- The climax must measure as the loudest section. Stockholm needed a +1 dB ride on the climax bars, applied to the
  mix and every stem.
- The last section restates the hook warmer (COVID's riff in F major; the PTSD hook re-voiced, which the user asked
  for).
- The full track is mastered to −14 LUFS, so its opening is the preview about 1 dB lower.
- **After the lock, only gain envelopes.** Put them in a new folder (`music/full_v2/`), and keep the output
  bit-identical everywhere else. Example: COVID dipped the percussion stems (hats −7, snare −5, kick −2 dB) under the
  video call, easing in before a downbeat ("Do not make the track sad or slow").

## 5. Engine and QA traps found in these rounds
- **Level consistency.** Random oscillator phases or modes made notes jump 4.5–10 dB (a funk-bass synth, the Tetanus
  bass saw, the Alzheimer's music box). VCSL harp zones differ by 6 dB, and the multi-desk Tetanus fiddle runs about
  15 dB hot. Check the per-bar RMS of every stem and the per-note spread (σ ≤ about 1 dB).
- **Octave-off VCSL banks** (beyond `CLAUDE.md` §4): tenor-sax staccato, vibraphone, glockenspiel, harmonica,
  folk harp, psaltery, strumstick, recorders and organ sound an octave **above** their labels. The Knight upright is
  labelled an octave **low**. Measure every new bank at load.
- **Clicks at stops.** Truncated note tails click in the silences. End every clip with a 3 ms cos² taper, and give
  bass notes that end in the open a 12 ms release.
- **Grit false alarms.**
  - Detuned unison synths beat (−18 to −20 dB, against −27 without detune). One voice with short glides reads −25.
  - An L/R-panned detuned unison beats only in mono: de-grit in mid/side after the reverb, from 1.3 kHz.
  - A musette reed pair read −13.5 dB and tape flutter −9 dB. Both failed; a dry single reed passed.
  - The Knight upright's knock below 250 Hz needs a 190 Hz high-pass on a lead.
- **Karplus-Strong tuning** must subtract the loop filter's group delay.
- **Determinism.** Seed from `zlib.crc32`, never Python's `hash()` (`production.md`), and confirm with an md5 of a
  re-render.
- **Independent review pays.** A read-only subagent reviewing the scores from notation found real bugs:
  - a final hit swallowed by the fade;
  - bass notes clashing with the voicings;
  - two "different" hooks with near-identical bass riffs;
  - a climax that was not the loudest part;
  - one snare sample used for every hit.

  In PTSD V3 a critic found that the three surviving sketches had converged (same key, loop, bass, kick, swing and
  form). Also check melodic distance between the three (contour similarity ≤ about 0.3–0.5, shared
  interval-and-rhythm runs ≤ 3).
