# WHAT SOCIAL ANXIETY FEELS LIKE — full soundtrack "OVERTHINKING"

The approved 15 s hook **B — OVERTHINKING** (`../hooks/SOCIAL_ANXIETY_B_OVERTHINKING.wav`), extended to the film
length. The tempo, key, swing, instruments, the loop's seven notes, the second thought, the rolling bass and the
kit are unchanged. Bars 1–8 are the hook note for note: against the preview they differ only by the master gain
(−1.1 dB), with a residual of −76 dB in bars 1–2 and −41 dB in bars 3–7, which is the bus compressor.

| File | What it is |
|---|---|
| `SOCIAL_ANXIETY_B_FINAL.wav` | the soundtrack: 48 kHz / 24-bit / stereo, **35 bars = 60.870 s** (2 921 739 samples), loops bar 35 → bar 1 |
| `SOCIAL_ANXIETY_B_BEATMAP.json` | beat map for the animation: grid, beats with energy, bars, sections, chords, freezes, ranked accents, every placed note per layer (time, 60 fps frame, pitch, length, velocity), 60 fps loudness envelopes of the mix and of every stem, verification |
| `SOCIAL_ANXIETY_B_BEATMAP.csv` | the same events, one row each |
| `SOCIAL_ANXIETY_B_MARKERS.txt` | Audacity label track (bars, sections, cues) |
| `cues/SOCIAL_ANXIETY_B_FINAL_BEATS.json` | the score's raw log (written by the renderer) |
| `stems/*.flac` | 24-bit stems; they sum to `premaster.flac` (common gain −5.3 dB) |
| `qa_report.json` | QA measurements |
| `source/` | the frozen engine copy + `sa_full_b.py` (the score), `render_full.py`, `make_beatmap.py`, `qa.py` |

## Form (138 BPM, E-flat minor, bar = 1.739 s)

| Bar | Time | Chord | Section | What happens |
|---|---|---|---|---|
| 1 | 0.000 | Ebm | HOOK | the loop from sample 0, kick, rolling bass, clap, hats (the narration bed) |
| 2 | 1.739 | Abm | | beat 4 (3.043) STOP: the loop's last two notes stutter alone into an echo |
| 3 | 3.478 | Db | | **title accent**: crash + sub; pad, snare, shaker; the second thought enters low |
| 4–5 | 5.217 | Gb, Ebm | | the second thought falls back, then climbs; 3-against-4 ticks from bar 5 |
| 6 | 8.696 | Abm | | beat 3 (9.565) DROPOUT, 431 ms of silence, slam back on beat 4 (9.996) |
| 7–8 | 10.435 | Cb, Bb7 | | the two lines interlock; the loop bends to D♮; beat 4 (13.478) gated stutter |
| 9–13 | 13.913 | Ebm Abm Db Gb Bb7 | CORRIDOR | full groove; **glock giggle** on beat 4 of bars 10 (16.956) and 12 (20.435); the first phrase an octave higher (bars 11–12); snare roll into |
| 14 | 22.609 | Ebm | CLASSROOM | **HIT** (the teacher's call), then a 2-beat **freeze** (23.04–23.91), restart on beat 4 |
| 15–16 | 24.348 | Abm, Db | | stripped groove (no hats), the shaker as shallow breathing, 3:4 ticks; the second thought's first phrase (he knows the answer) |
| 17–18 | 27.826 | Gb, Ebm | | **MUFFLE**: the whole band low-passes to about 520 Hz ("underwater"); the loop loses notes 7 → 5 → 3; the second thought dissolves and sags |
| 19 | 31.304 | Cb | | the filter opens again; one loop note |
| 20 | 33.043 | Bb7 | | full band, the doubt motif; beat 4 (34.348) gated stutter |
| 21–24 | 34.783 | Gb Db Cb Db | LUNCH | **warm drop**: double claps, open hats, octave-popping bass; the second thought turns major, an octave up, doubled by the glock |
| 25 | 41.739 | Abm | | the melody falters; beat 3 (42.609) DROPOUT (he hesitates), slam back on beat 4 |
| 26 | 43.478 | Bb7 | | the doubt motif; a sweep into the night |
| 27–31 | 45.217 | Ebm Abm Db Gb Cb | NIGHT | **climax**: the loop doubled an octave up, K b b b bass, double claps, 3:4 ticks; glock giggle (48.261, the hallway memory), a one-beat muffle dip (49.565, the classroom memory), the glock recalls the lunch climb (50.435, the cafeteria memory) |
| 32 | 53.913 | Bb7 | | the doubt motif; beat 4 (55.217) STOP: only the loop's stutter, as in bar 2 |
| 33 | 55.652 | Ebm | REVEAL | the opening texture again, exactly (the same moment, seen objectively) |
| 34 | 57.391 | Bb7 | | pad and snare return, the doubt motif; beat 4 (58.696) gated stutter |
| 35 | 59.130 | Ebm9 | FINAL | **final hit**; beat 4 (60.435): the loop's stutter runs back into bar 1 |

Loudest bars: the night (bars 27–31, −12.9 to −13.7 LUFS per bar) and the lunch drop (−13.2 to −13.5). The
quietest are the freeze (bar 14, −17.0), the muffle (bars 18–19, −15.6) and the final bar (−16.5).

## What was added to the hook's material (and why)

- **Glockenspiel** (VCSL, CC0), the one new colour. Its "giggle" (B♭ A♭ B♭ A♭ G♭ F in 32nds) is laughter
  without voices for the corridor girls, and it returns as a memory at night. It also doubles the lunch melody.
- **Variations of the second thought**: its first phrase an octave higher (corridor), in its own octave
  (classroom: he knows the answer), dissolving in the muffle, in major an octave up (lunch), and climbing to the
  interlock (night).
- **The muffle** is a time-varying zero-phase low-pass on the music bus (`render_full.py: muffle`). The kick
  keeps thumping through it, so the groove never stops.
- **Bass variations**: octave pops on the lunch bars, "K b b b" in the climaxes, a pickup after the freeze.

## QA (measured on the delivered WAV)

| Check | Result |
|---|---|
| Integrated / intro (0–3.48 s) / main | −14.0 / −14.7 / −13.95 LUFS; short-term max −12.9 |
| True peak, clipping, clicks | −1.37 dBTP, 0 clipped samples, 0 click candidates |
| Mono fold-down / phone proxy | −0.15 LU / −4.0 LU |
| Groove (`groove.py`) | off_gap −2.9 dB, bass_gap −3.4, kick bloom 105 ms (the house range is −1.5 to −3.5) |
| Grit | median −18.1 dB (the same false alarm as the preview: beating detuned saws, not noise) |
| Pitch vs score | pluck +2.0 c (212 notes), lead +3.7 c (108), octave double −18.7 c (detuned-cluster artifact, as in the preview) |
| Beat map vs audio onsets | kick 131/131, pluck 212/212, bass 301/301, clap 63/63, giggle 18/18, lead 102/108 (the 6 are legato glides with no attack); every matched event within 30 ms |

## Rebuild

```bash
source ../../../../setup/env.sh            # VCSL_DIR
cd source && python3 render_full.py         # about 1 min; writes the WAV, cues and stems (bit-identical)
python3 make_beatmap.py && python3 qa.py
```
