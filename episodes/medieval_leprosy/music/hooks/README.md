# MEDIEVAL LEPROSY: three 15 s hook previews (2026-12-17)

The brief: "EXTREMELY CATCHY, BOUNCY, DANCEABLE … PRIORITY #1 — THE BEAT". It is recorded verbatim in
`../../FEEDBACK_LOG.md`. The Lake Nyos direction was rejected completely, so none of its material is used here.
Every melody, riff and drum pattern below is new.

| File | Concept | BPM / feel | Key | Length |
|---|---|---|---|---|
| `LEPROSY_HOOK_1_MEDIEVAL_BOUNCE.wav` | call-and-answer bounce: recorder calls, strumstick answers, fat plucked bass skips between the kicks | 132, swing 0.58 | A minor (B♭ = Phrygian ♭2, E major = harmonic minor) | 15.20 s |
| `LEPROSY_HOOK_2_DARK_FOLK_CLUB.wav` | hypnotic club: a marcato fiddle "reverse gallop" riff, a rolling 16th bass engine, a late-entering recorder | 136, straight | F♯ minor with the Phrygian G | 15.00 s |
| `LEPROSY_HOOK_3_CURSED_FESTIVAL.wav` | a drunk festival jig: no four-on-the-floor, a stomp with pickups, total-silence stops that the band slams out of | 130, heavy swing 0.64 | D major → D minor, open-fifth ending | 15.25 s |

All three: 48 kHz / 24-bit stereo, **−13.0 LUFS integrated, −1.35 dBTP**, and short-term loudness inside 1.2 LU,
so they compare at the same perceived level. Each starts on the first kick at sample 0, with no intro, and ends on
a final hit on bar 9. No voices of any kind, and no synthesised screams, metal or noise risers.

---

## 1. What the study showed (from the source code, not from memory)

I read the composition code of Kuru V2, Tetanus, Dancing Plague (`dancing_plague_1518/source/song.py`)
and Possessed Nuns. I then measured their masters with the same analyser I use for these previews
(`source/analyse.py`).

| | Hook | Bass | Drums |
|---|---|---|---|
| **Dancing Plague** 128.5, D Phrygian | D C A G A D F / G F E C: one 2-bar phrase, repeated without change | riff `0(3) D · 3 octave pop · 4 D · 6 F · 8 F · 10 C (long) · 14 D`: syncopated, octave "pops" on the late 16ths | 4otf kick, shaker 16ths accented on the off-8ths, riq off-8ths, frame-drum bounce ghosts on 3/6/11/14, clap + tabor on 2/4, woodblock 3/11 in the drop |
| **Kuru V2** 140, D minor | D D B♭ A G A F, rhythm 2-1-3-2-1-1-4 over Dm C B♭ A (Andalusian) | off-8ths 2/6/10/14, octave pops on 3 and 11, the 5th on 7, the ♭7 on 15 | full conga pattern with ghosts, slit drum on 0/3/6/10/12/14 |
| **Tetanus** 136, E harmonic minor | E E E (3+3+2), a leap to B, then A G | oom-pah: bass and pizz stabs on the off-8ths | 4otf, clap 2/4, hat off-8ths, shaker 16ths; spiccato ostinato in 3+3+2 accents |
| **Possessed Nuns** 132 | 3+3+2 onsets (0,3,6,8,10,11,12,14) | off-8ths plus octave pops | 4otf, clap 4/12, hats off-8ths with 16th ghosts, wood 0/3/6/8/11/14 |

**The common addictive recipe:**
1. A 2-bar hook that repeats exactly, with the rhythm doing most of the work. It is built from 3+3+2 or short-short-long cells, and sits on repeated notes before a leap.
2. The bass lives **between** the kicks: off-8ths, with octave pops on the late 16ths. It is loud enough to be felt as a second drum.
3. Ghost notes on the "e" and "a" 16ths in one hand drum, so the groove skips rather than marches.
4. One wrong modal note: Phrygian ♭2, or harmonic-minor ♯7.

**What the rejected Lake Nyos hooks got wrong (measured):**
- Their offbeat bass sat at −10.3 / −13.7 / −7.3 dB under the kick.
- The references sit at −4.8 (Nuns), −5.0 (DP), −6.5 (Kuru) and −7.8 dB (Tetanus).
- In other words, the bass was too far behind the kick to bounce.
- Lake A was also dark at 2 kHz.

These previews were mixed against those reference numbers.

---

## 2. The three options

### Option 1: MEDIEVAL BOUNCE (132 BPM, swing 0.58)
```
recorder (call, beats 1-2)   TAA ta-ka TAA ta-ka  .  .  .  .         steps 0(2) 2 3 4(2) 6 7
strumstick (answer, 3-4)       .  .  .  .  ta-ka TAA ta-ka TAA       steps 8 9 10(2) 12 13 14(2)

  Am  A5 A5 E5 C6  B5 Bb5 | strum A4 B4 C5  E5 D5 C5
  G   G5 G5 D5 B5  A5 Ab5 | strum G4 A4 B4  D5 C5 B4
  Bb  F5 F5 D5 Bb5 A5 Ab5 | strum F4 G4 Bb4 D5 C5 Bb4
  E   G#5 A5 B5 . C6 B5 G#5 . E5 (held) | strum climbs E4 G#4 B4 D5

  kick      X . . . X . . . X . . . X . . .      tuned to A1 (55 Hz), 45 ms flat "weight" stage
  bass      . . O . . o O . . . 5 o . 7 O .      fat plucked bass on the off-8ths, octave skips (o) on late 16ths
  clap      . . . . X . . . . . . . X . . (g)    real + tight clap; ghost on the last 16th of bars 2/6
  tamb      . . X g . . X g . . X g . . X g      offbeat jingle with a swung ghost after it = the skip
  darbuka   . . . k . . . D . . . k . . . D      "ka" ghosts on 3/11, low "doum" leaning into beats 3 and 1
  shaker    16ths, very soft
```
- The same cell walks down Am | G | B♭ | E, so after one pass the ear already knows bars 2 and 3.
- In each bar the chromatic creep (B5-B♭5, A5-A♭5) is the sinister touch inside a playful tune.
- Bars 5-8 add more players:
  - the fiddle doubles the recorder in unison (the DP colour);
  - the psaltery doubles the strumstick an octave up;
  - the tambourine opens into 16ths.
- Bar 8 stops dead on beat 3, slams back on beat 4, and the final A-minor hit lands on bar 9.

### Option 2: DARK FOLK CLUB (136 BPM, straight 16ths)
```
fiddle riff ("reverse gallop", accent on the LAST 16th of the beat, pushing against the kick)
  step   0   1   2   3   4   5   6   7   8   9  10  11  12  13  14  15
  F#m   F#4 F#4  .  C#5 F#4 F#4  .  D5  F#4 F#4  .  C#5 E5   .  C#5 G4
                     >               >               >   >           >

recorder (always enters late, on the 2nd 8th, and holds):  C#6 --- D6 C#6 --- A5 | A5 --- G5 F#5 ---

  kick       X . . . X . . . X . . . X . . .      longer weight stage, more sub than option 1
  bass       . r R r . r R r . r R r . r R r      a short fat 16th on every step the kick leaves free
  clap+rope  . . . . X . . . . . . . X . . .      clap layered with a real rope-tension snare (medieval)
  rope gh    . . . . . . . g . g . . . . . g      ghost strokes between the backbeats
  tamb shk   . . X . . . X . . . X . . . X .      tambourine shake on the off-8ths: the club "tss" without metal
  tom        low tom on 10 and 14 in every other bar (a tribal answer to the riff)
```
- Kick and bass together form one continuous engine; the sidechain makes the bass pump.
- The Phrygian G at the end of every riff falls back to F♯ on the next downbeat, which is the hypnotic loop.
- More layers come in as it goes:
  - from bar 3, a bowed-psaltery spiccato doubles the riff an octave up;
  - from bar 5, a second fiddle plays a fifth above on the accents.
- In bar 8 (C♯7), the drums drop out on beat 4 while the riff and bass climb into the final F♯-minor hit.

### Option 3: CURSED FESTIVAL (130 BPM, swing 0.64, close to a 12/8 jig lilt)
```
  step     0  1  2  3  4  5  6  7  8  9 10 11 12 13 14 15
  kick     X  .  .  .  .  .  .  b  X  .  .  .  .  .  .  b     b = soft swung pickup: "ba-DUM"
  bass     D---------     .  .  5  D---------     .  .  5  8   punches WITH the kick, long and deep
  claps    .  .  .  .  X  .  .  .  .  .  .  .  X  .  .  .     the crowd on 2 and 4
  tabor    .  .  o  g  .  .  o  .  .  .  o  g  .  .  o  g     rope-tension snare (a medieval tabor), swung ghosts
  tamb     x  .  x  .  X  .  x  .  x  .  x  .  X  .  x  .     jingle on every 8th

tune (soprano recorder + fiddle in unison): a jig cell said twice, then a run
  D    A5 F#5 D5 . | A5 F#5 D5 . | E5 F#5 G5 A5  B5 . A5 .        fun
  A7   G5 E5 C#5 . | G5 E5 C#5 . | -- STOP: total silence --  A4 slam, C#5 E5 pickup
  Dm   A5 F5  D5 . | A5 F5  D5 . | E5 F5  G5 A5  Bb5 . A5 .       the same tune, cursed (minor)
  A7b9 Bb5 A5 G5 F5 E5 . C#5 . A4 ----  -- STOP --                silence before the downbeat
```
- The "unexpected rhythmic pauses" are real silence, with everything cut. They fall at:
  - 2.77 s (bar 2, beat 3);
  - 6.92 s (bar 4, beat 4);
  - 10.15 s (bar 6, beat 3, now where the ear expects it);
  - 13.38–14.31 s (bar 8, two beats, with only a fiddle trill).
- Each one is paid off by a slam on the next beat.
- The ending is an open D (no third: neither major nor minor).

Cue times for all three (downbeats, sections, stops, slams, every kick, note and hit) are in `cues/N_CUES.json`.

---

## 3. QA (measured on the delivered WAVs; `qa_report.json`)

| | Opt 1 Bounce | Opt 2 Folk Club | Opt 3 Festival | References |
|---|---|---|---|---|
| Integrated / true peak | −13.01 LUFS / −1.35 dBTP | −13.00 / −1.35 | −13.02 / −1.35 | |
| Short-term range | −13.4 … −12.7 | −13.3 … −12.8 | −13.7 … −12.5 | |
| Limiter gain reduction max / p99 | 0.76 / 0.15 dB | 0.28 / 0.08 | 1.21 / 0.73 | house limit ≤ 3 dB |
| **Bass on the offbeats vs kick** | **−6.3 dB** | **−5.2 dB** | (bass is on the kick by design) | Nuns −4.8, DP −5.0, Kuru −6.5, Tetanus −7.8 |
| Kick bloom (ms to −12 dB) | 254 | 256 | 94 (short stomp) | DP 231, Tetanus 244, Nuns 336 |
| Grit median / worst (dB) | −24.0 / −21.3 | −27.6 / −25.9 | −26.1 / −22.4 | target ≤ −21 |
| Mono fold-down | −0.14 LU | −0.15 | −0.16 | |
| Octaves 63 / 125 / 250 / 500 / 1k / 2k / 4k Hz | −2.2 / −6.7 / −11.7 / −13.9 / −13.3 / −17.0 / −22.8 | −2.0 / −6.7 / −15.8 / −12.1 / −12.5 / −21.7 / −24.2 | −1.4 / −10.0 / −15.2 / −11.8 / −12.4 / −17.3 / −23.5 | DP −0.8 / −9.7 / −16.0 / −16.5 / −21.0 / −22.7 / −22.6 |
| Phone proxy, loudest stems | recorder −22.1, bass −24.1, strumstick −25.4 | recorder −21.3, fiddle −21.4, bass −27.6 | recorder −23.2, fiddle −24.0, bass −29.9 | |
| Lead pitch vs score, median | +0.6 cents | +0.6 | +0.6 | ±5 |

- **Determinism:** re-rendering gives an identical md5.
- **Originality check** (`melody_lab.json`): every hook and riff was compared with the DP, Kuru V2, Tetanus, Nuns,
  PTSD-B and Egypt-A hooks and with the three rejected Lake Nyos hooks.
  - The highest contour similarity is 0.38.
  - The highest bar-1 rhythm overlap is 0.56: the strumstick answer against Lake B. It shares onsets, not notes.
  - The original call versions were rewritten twice because they sat too close to Nuns and Lake A.
- The click scan flags only the normal attack transients of kick and bass. Their energy above 6 kHz stays 2–5 dB under the mix's own high end.

---

## 4. Sound design notes
- **Kick** (`engine/lepinst.py::kick`):
  - a pitched body with a flat 45–60 ms "weight" hold stage before the decay;
  - a 158 Hz knock;
  - the beater attack of a real VCSL bass drum, plus a soft 2.5–7 kHz click for phone speakers.
- **Fat bass** (`fat_bass`):
  - a saw/square blend through a resonant low-pass with a per-note filter envelope (octave "pops" open brighter);
  - a sine sub plus an optional sub-octave;
  - tanh drive and a parallel band-saturation send, so it is heard on a phone.
  - Mono and sidechained to the kick.
- **Real instruments** (VCSL, CC0): strumstick, psaltery (pluck, spiccato, bow), folk harp, alto/tenor/soprano recorders, rope-tension snare, toms, darbuka, tambourine hits, claps.
  - Every zone's pitch is measured with pYIN and retuned (VCSL's octave labels are wrong).
  - Late-peaking samples were replaced or time-shifted onto the grid: the tambourine shake by −70 ms, the VCSL shaker by a synthetic one, the rope ghosts by soft rope hits.
- **Fiddle:** the Tetanus bowed model (marcato and spiccato); no grinding: the grit numbers above are clean.

---

## 5. Rebuild
```bash
source ../../../../setup/env.sh          # VCSL_DIR
cd source
python3 render.py all --stems            # or 1 | 2 | 3   -> ../LEPROSY_HOOK_N_*.wav, ../cues/N_CUES.json, ../stems/N/
python3 qa.py 1 2 3 --refs               # -> ../qa_report.json (and qa_report_N.json)
python3 melody_lab.py                    # -> ../melody_lab.json
```
Stems are not committed (git-ignored). Each render takes about 4 s after the first sample-cache build.

---

## 6. Honest notes
- I cannot listen. Everything above is measured, not heard. Groove "feel" (the swing amount, how hard the bass
  pumps) is the thing most worth judging by ear.
- Option 3 is deliberately not four-on-the-floor. It is the most surprising of the three and the least "club". Its
  bass sits on the kick, so it is quieter on a phone (−29.9 dB proxy) than options 1 and 2.
- Option 2 is the most hypnotic and the least melodic: the hook is the riff, and the recorder is the mystery on top.
- Option 1 is the closest to the DP recipe (call and answer, bass between kicks, pipe + fiddle unison in the lift).
- Whichever option wins, the full track will be built only from that preview's material (house rule).
