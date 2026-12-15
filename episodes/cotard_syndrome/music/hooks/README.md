# COTARD SYNDROME · music hook experiment (3 previews)

Three completely different hook directions, 11.5–11.8 s each, for the user to choose from **before** the full
62.5 s soundtrack (CLAUDE.md §0.5: approve a short hook first). No full soundtrack and no animation have been made.

| File | Title | Style | Tempo / key | Lead | Length |
|---|---|---|---|---|---|
| `COTARD_HOOK_A.wav` | **Dead Man's Swing** | Dark Electro Swing | 134 BPM, C minor (A♭7, G7♭9, blue ♭5) | slightly detuned upright piano + real tenor-sax stabs | 11.80 s |
| `COTARD_HOOK_B.wav` | **Hollow Heart** | Hypnotic Gothic Dance | 138 BPM, F♯ minor (Neapolitan G, maj7 E♯) | real concert harp + dark gut-string pluck, cello pizzicato | 11.53 s |
| `COTARD_HOOK_C.wav` | **Wind-Up Doll** | Twisted Music Box | 136 BPM, B minor (raised 4th E♯) | music box over an electronic beat, waltz pizzicati | 11.69 s |

All three are 48 kHz / 24-bit stereo, **−13.0 LUFS integrated, −1.2 dBTP** (short-term maximum −12.2 / −12.4 /
−12.6 LUFS, so they are level-matched for a fair A/B/C). Melody, kick and bass all sound from **sample 0**.
Each preview has 6 bars of full groove and a final downbeat hit on bar 7 with a short ring-out. There is no
intro, no breakdown, and no voices, whispers, screams or robotic sounds; every sound is an instrument. Each has a
`_BEATS.json` (tempo, swing, beat grid with 60 fps frames, chords per bar, melody onsets, kicks, final hit and
the hook-specific accents).

## What the successful hooks have in common (analysis)

Measured on the masters (first 64 s): loudness, bands as dB of total energy, onsets per second.

| | KURU V2 | TETANUS | DANCING PLAGUE |
|---|---|---|---|
| Tempo / key | 140, D minor | 136, E harmonic minor | 128.5, D Phrygian (drone) |
| Hook | flute + balafon, `D5 . D5 B♭5 . . A5` minor-6th sigh; laugh answers on 16ths 12-13-14 | three clenched repeated E5s (3+3+2), leap, chromatic grin F♯–G–F♯–D♯–E; gap on beat 4 for the signature hit | pipe + fiddle unison, 3-1-2-2-4 rhythm, Phrygian E♭/B♭ answer |
| Loudness | −13.0 LUFS, −1.7 dBTP | −12.5 LUFS, −1.2 dBTP | −10.4 LUFS, −1.0 dBTP |
| Bands 20-60 / 60-250 / 250-2k / 2-6k / 6-12k | −4.8 / −2.6 / −9.9 / −18.9 / −27.8 | −4.9 / −4.3 / −5.8 / −14.2 / −25.4 | −5.0 / −2.3 / −11.0 / −19.5 / −23.5 |
| Onsets/s | 6.0 | 5.3 | 5.2 |

The principles taken from them (not the melodies):
1. **A rhythmic cell is the identity**: Tetanus's clenched 3+3+2, Kuru's 2-1-3-2 sigh, DP's 3-1-2-2-4. Each
   new hook therefore has its own cell, and none of them reuses 3+3+2: a swung Charleston knock (A), a Scotch-snap
   heartbeat (B), a 3-beat waltz over 4/4 (C).
2. **Repetition with a changed ending.** The head of the phrase comes back unchanged and only the end moves,
   with the answer climbing higher (Kuru, Tetanus). All three hooks are call → answer that climbs → call →
   cadence → hit.
3. **Repeated notes + a leap + a stepwise or chromatic fall**, and **one "wrong" note** as the fingerprint
   (harmonic-minor leading tone, Phrygian ♭2). Here those are the blue G♭ (A), the maj7 E♯ and the Neapolitan
   G (B), and the raised-4th E♯ twitch (C).
4. **A gap in the phrase for an answer** (Tetanus's beat-4 gap, Kuru's laugh answers): the sax "ba-DAP" (A), the
   bass fill in the missing heartbeat and the one-beat heart stop (B), the waltz pah-pahs and the snapping hit (C).
5. **The house groove**: four-on-the-floor with a long sub, claps on 2 and 4, a bouncing sidechained bass, and a
   mono low end.

## The three hooks

Bars are numbered from 1; notes are on a 16-step grid per bar.

### A — Dead Man's Swing (134 BPM, swung 8ths at 63 %)
```
     Cm                                   Ab7                         Cm                                    G7(b9)
RH   G5 G5 .  G5~~~  Ab5 G5 Eb5         | Gb5~~~ F5 Eb5~~  [sax ba-DAP] | G5 G5 . G5~~~ Ab5 Bb5 C6              | D6 Eb6 D6 B5~~ [sax ba-DAP]
     Cm                                   Ab7  ->  G7(b9)               Cm
RH   G5 G5 .  G5~~~  Ab5 G5 Eb5         | C6 Bb5 Ab5 Gb5 F5 Eb5 D5 B4   | C5 + C6 (hit, full band)
```
- **Identity, "the knock":** three G's in a swung Charleston rhythm (1, &, then the & of 2 pushed and held over
  beat 3), a semitone twitch up to A♭, a fall. The second bar sinks through the **blue ♭5 (G♭)**. The answer
  repeats the knock but climbs to the **♭9 peak (E♭6 over G7)** and hangs on the leading tone. The last phrase
  is a theatrical staircase run down into the hit.
- **Piano:** the real VCSL Knight upright in right-hand octaves, **slightly detuned** the way an old theatre
  piano is: every key has its own fixed tuning error (up to ±6 cents) and each note is a two-string unison 3 cents
  apart, panned apart. The left hand plays stride "pah" chords on 2 and 4.
- **Horns:** **real tenor saxophone** staccato recordings stacked into rootless dark voicings (Cm, A♭7, G7♭9).
  They answer "ba-DAP", with the DAP pushed onto the & of 4.
- **Groove:** a punchy short kick, snare + clap on 2 and 4, swung hats with accented off-beats and open hats
  before the turnarounds. The bass is bouncy: root on the beat, octave pop on the swung &, chromatic approach
  notes, with a finger "slap" layer.

### B — Hollow Heart (138 BPM)
```
     F#m                             D                              Bm                              C#7
     A5-C#6 A5-C#6 G#5-B5 E#5~~~   | F#5-A5 F#5-A5 E5-G5 C#5~~~   | D6-F#6 D6-F#6 C#6-E6 B5~~~   | E#5-G#5 B5-D6 C#6~~ [bass fill C#-B-G#-E#]
     F#m                             G        C#7                   F#m
     (bar 1 again, harp octaves)   | B5-D6 B5-G5 E#5-G#5 C#6~~ ×   | F#5 (hit)        × = the heart stops for one beat, then "ba-DUM"
```
- **Identity, "the heartbeat":** every gesture is a 16th "lub" snapping onto a dotted-8th "DUB" (a Scotch snap).
  Each bar is three heartbeats and one long, haunting note: the **maj7 E♯ over F♯m**, then a maj7 over D, then
  the root. The answer climbs to F♯6. The cadence passes through the **Neapolitan G major** and a tritone root
  move to C♯7.
- **The groove beats like a heart:** a soft, round "lub" pre-kick a 16th before beats 1 and 3 (no click, about
  47 Hz), then the main kick as the "DUM". In bar 6 the drums and bass stop for exactly one beat, so only the long
  C♯6 rings. The lone heartbeat "ba-" then drops onto the final hit.
- **Plucks:** a **real concert harp** layered with a Karplus-Strong gut string (soft fingertip, dark wooden body)
  and a dotted-8th ghost echo. Cello pizzicato doubles every "DUB" an octave down. A low 3-desk cello bed sits
  far back under it.
- **Bass:** "boom-BAH-ba": an off-beat 8th plus an octave pop on every beat, deep (F♯1) and sidechained 9 dB. It
  plays a 16th fill in the one beat the melody leaves silent (bar 4).

### C — Wind-Up Doll (136 BPM)
```
waltz cell (3 beats):  F#5~~ E#5 F#5 B5 F#5 D5      "FIVE - twitch - five, LEAP, fall"
cells:      Bm X1 | Bm X2 | G (F#5 twitch) | F#7 wind-up (E6-E6 catch) || Bm X1 | Bm X2 | Em | F#7 wind-down -> Bm hit
cell start: beat 1    4      3                2                         1       4      3    2              1 (the hit)
```
- **Identity, "the waltz that doesn't fit":** a 3-beat music-box cell (dotted note, a raised-4th **E♯ twitch**,
  back, a leap, a fall) runs over a straight 4/4 dance beat. Its accent lands on beats 1, 4, 3, 2 and only locks
  back onto the bar every 3 bars: on bar 4 and on the final hit. That is the "unexpected accent". It is
  rhythmically playful, yet the listener never quite finds the floor.
- The harmony and the waltz accompaniment (cello pizzicato "oom", violin pizzicato "pah-pah") also change every 3
  beats. The kick, claps, 16th hats, off-beat open hats and the pumping off-beat bass stay in 4/4. The bass always
  plays the root of the waltz chord sounding at that moment. Small claves ticks mark each cell start, so the drift
  is audible. Skipped claps (a 16th early) sound like the mechanism catching.
- **Twist:** the last cell **winds down**: the music box sags gradually to −25 cents, like a spring running out.
  The final hit (B minor, with a glockenspiel sparkle) snaps back in tune.
- **Sound:** a modal steel-comb music box (pin tick, wooden box, slight wow), doubled in phrase 2 by soft
  vibraphone (real VCSL samples) an octave below.

## QA (`qa_report.txt`)

| | A | B | C |
|---|---|---|---|
| Loudness / true peak | −13.0 LUFS / −1.2 dBTP | −13.0 / −1.2 | −13.0 / −1.2 |
| Short-term (3 s) maximum | −12.2 LUFS | −12.4 | −12.6 |
| Limiter gain reduction (max / samples > 1 dB) | 1.3 dB / 0.4 % | 1.9 dB / 0.8 % | 2.2 dB / 1.6 % |
| Grit check (house test for "grinding"; clean ≤ −22 median) | −24.5 dB ok | −23.9 dB ok | −25.5 dB ok |
| Lead pitch vs score (YIN, bias-corrected median) | +2.7 c | +3.3 c | +3.1 c |
| Bands 20-60 / 60-250 / 250-2k / 2-6k / 6-12k | −5.7 / −3.9 / −5.2 / −18.2 / −22.8 | −5.3 / −3.4 / −6.6 / −16.0 / −21.7 | −6.0 / −4.0 / −4.8 / −18.0 / −22.3 |
| Hook audible / first sample / DC | 1 ms / 0 / 0 | 1 ms / 0 / 0 | 1 ms / 0 / 0 |

The band balance sits between Tetanus and Kuru V2/DP: the lead is a little more forward, which is intended for a
hook test. Re-rendering produces bit-identical files.

Lessons from this build:
- **The VCSL Knight upright has a soundboard/key knock below 250 Hz** (−7.5 to −14 dB of a note's first 60 ms).
  Played as a melody it muddies the low mids, so the lead piano is high-passed at 190 Hz (12 dB/oct).
- **A detuned unison panned L/R only beats in mono** (phones). The house `degrit()` per L/R channel missed it,
  and the piano's haze sits at 1.3–2.2 kHz (the 2nd harmonics), below its 1.8 kHz split. `degrit_ms(x, 15 dB,
  f0 = 1.3 kHz)` on mid/side, after the reverb, took the piano from −15.0 to about −25 dB of grit while keeping the
  per-key detune (that is pitch, not residual).
- **A 3/16 echo on a fast music-box tune lands exactly on the next accents** (the twitch and the leap) and
  masked them, so the box has no echo. Teeth ring 1.3× their written length, and a note followed by its
  semitone neighbour is cut to its written length.
- VCSL tenor sax (staccato), vibraphone and glockenspiel sound **an octave above their labels** (spectrum
  check: the "C4" sax file peaks at 524 Hz); `samples.py` fixes the octave for them.
- YIN reads +2…4 c sharp on pure tones with a short window; the QA subtracts that bias per note.

## Rebuild

```bash
pip install numpy scipy numba soundfile pyloudnorm librosa
git clone --depth 1 https://github.com/sgossner/VCSL ~/.cache/hms/VCSL     # or set VCSL_DIR
cd source && python3 render_hooks.py ..            # ~25 s for all three; COTARD_STEMS=1 also writes stems
python3 qa_hooks.py ..; python3 grit_check.py ../COTARD_HOOK_*.wav
```

`source/`: `hooks.py` (the three scores) · `render_hooks.py` (arrangement, mix and master) · `cotard_inst.py`
(detuned upright, sax section, gut pluck, heart "lub", `degrit`/`degrit_ms`) · `samples.py` (VCSL loader) ·
`dsp.py`, `instruments.py` (TETANUS engine, unchanged) · `alz_inst.py` (music box, string ensemble, tape from the
ALZHEIMER'S hooks, unchanged) · `qa_hooks.py` · `grit_check.py`.

**Next step:** the user picks a direction. The chosen hook is then extended to the 62.5 s soundtrack using only
its material, and the animation is not started before the soundtrack is approved.
