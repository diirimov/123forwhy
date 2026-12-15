# WHAT ADHD FEELS LIKE — hook exploration (3 previews)

Three different 15-second directions for the user to choose from. No full track and no animation exist yet.
All three: **15.000 s, 48 kHz / 24-bit stereo, −12.0 LUFS integrated, −1.2 dBTP**, melody and kick on the first
sample, 8 bars + a final hit, entirely synthesised (no samples, no voices). Each has a `_BEATS.json`
(tempo, beat grid with 60 fps frames, chords per bar, kicks, every melody note, and the list of "switch" cues).

| File | Tempo / key | Identity |
|---|---|---|
| `ADHD_HOOK_A_BEAUTIFUL_CHAOS.wav` | 136 BPM, F♯ minor, light swing | three ideas that cut each other off and then finish each other's phrases |
| `ADHD_HOOK_B_OVERACTIVE_MIND.wav` | 140 BPM, F minor, straight | slow dotted melody over racing arpeggios; a desk (clock, keyboard, pen) as percussion |
| `ADHD_HOOK_C_DOPAMINE_RUSH.wav` | 132 BPM, B♭ major, funk swing | bending lead over funk bass; euphoric with a borrowed-chord ache |

## HOOK A — Beautiful Chaos
Chords: `F#m | D | Bb | C#7 | F#m | D | Bb G | C#7 → F#m9`. The roots fall by major thirds (F♯–D–B♭), so the
third chord is "wrong" in a pleasant way; bar 7 adds a Neapolitan G.
```
X pluck (the tune):   F#5 . C#5 F#5 . A5 G#5 . F#5 . E5 C#5 E5 . F#5 .
Y bell (interrupts):  D6 A5 F#5 | C#6 A5 E5 | B5 F#5        (falling 3+3+2 cascade)
Z chip (new thought): D5~ F5 Bb5~~ A5 F5 D5 F5↗             (scooped and bent square lead)
```
| Bar | Time | What happens |
|---|---|---|
| 1 | 0.00 | X on bright pluck from sample 0; kick, off-beat octave "bounce" bass, clap by 0.44 s |
| 2 | 1.76 | X starts again and is **cut off mid-bar** by the bell cascade (2.65 s) |
| 3 | 3.53 | unrelated thought: chip lead Z over the B♭ chord |
| 4 | 5.29 | X barges back over C♯7; **one-beat hole** with a zip (6.18 s), then a snare/tom/pluck fill |
| 5 | 7.06 | **reconnect**: pluck asks with X, the bell finishes the same tune an octave up |
| 6 | 8.82 | pluck asks, chip answers, bell shadows it |
| 7 | 10.59 | pluck and chip in unison, B♭ → G lift |
| 8 | 12.35 | fragments, one beat each: pluck, bell, chip, then all three run up together |
| hit | 14.12 | F♯m9 hit, bell echoes the first three notes of X |

## HOOK B — The Overactive Mind
Chords: `Fm | Fm | Db | Bdim (C7b9 on beat 4) | Fm | Fm | Gb | C7b9 → Fm`.
```
melody (one note every 3 sixteenths):   C5 Ab4 B4 C5 F5— | Eb5 Db5 C5 Ab4 B4 C5 | Db5 Ab4 C5 Db5 Ab5— | F5 D5 B4 Ab4 G4 E4
arpeggio: 16ths in a cycle of six (F Ab C F C Ab …), accents every 3 against the kick's 4
```
The fingerprint is the B natural (♯4) the melody keeps leaning on. The body dances in 4, the mind runs in 3.
| Bar | Time | What happens |
|---|---|---|
| 1 | 0.00 | melody + arpeggio + kick from sample 0; clock ticks on the off-beats (tick, tock) |
| 1 | 1.29 | keyboard types under the melody's long note (returns every odd bar, ends on the space bar) |
| 2 | 2.46 | pen click on the "and" of 2 (every even bar) |
| 4 | 5.14 | falling diminished line, double kick and space bar into bar 5 |
| 5 | 6.86 | melody doubled by a glass bell, arpeggio gains an octave; 32nd-note burst at 8.36 s |
| 6 | 9.43 | **interrupt**: melody cut off by a chromatic arpeggio slide with displaced snares |
| 7 | 10.29 | Neapolitan G♭: the same thought in a different colour |
| 8 | 12.00 | rising C7♭9 line; at 13.29 s **everything stops except the clock, which speeds up** |
| hit | 13.71 | F minor hit; the clock keeps ticking in the ring-out |

## HOOK C — Dopamine Rush
Chords: `Ebmaj9 | F | Dm7 | Gm7 | Ebmaj9 | F | Gbmaj7 | Ab → Bb(add9)`: IV–V–iii–vi for the lift and the ache,
then the borrowed ♭VI–♭VII–I.
```
lead:  Bb5 . G5 Bb5 . D6~ . C6 Bb5 . . G5 F5 . G5 . | A5 . F5 A5 . C6~ . Bb5 A5 . . F5 C6↘ . A5 .   (same shape, one step lower)
```
| Bar | Time | What happens |
|---|---|---|
| 1–2 | 0.00 | lead tune from sample 0 with scooped notes; slap-style funk bass with octave pops; e-piano stabs |
| 3 | 3.64 | bittersweet turn to Dm7 |
| 4 | 5.45 | long scooped D6; at 6.36 s a **bell-pluck run takes over** half a bar |
| 5 | 7.27 | tune returns with a whistle octave; at 8.30 s the lead **gets stuck** and plucks stutter upward |
| 6 | 9.09 | rising 16ths, then an eighth-note of silence (10.68 s) |
| 7 | 10.91 | **lands on G♭maj7** with a splash (the emotional surprise) |
| 8 | 12.73 | A♭ lift; at 14.09 s the band stops and the lead bends up a whole tone |
| hit | 14.55 | B♭(add9) hit with a pluck tag |

## What was taken from KURU and TETANUS, and what is new
- Kept: four-on-the-floor kick with sub, clap on 2 and 4, bass side-chained to the kick, a singable 2-bar tune from
  sample 0 answered call-and-response, stop-time gaps paid off on the next downbeat, a final hit.
- TETANUS DSP core (`source/dsp.py`, unchanged): filters, limiter, convolution reverb, side-chain.
- New for this episode (`source/adhd_synth.py`): an electronic instrument set (band-limited saw/pulse, supersaw,
  FM bell and e-piano, chip/saw/hollow leads with scoops, falls, glides and vibrato, three basses, synthesised
  drums) and desk foley (clock escapement, pen click, keyboard keys, space bar).
- Not reused: the keys (F♯ minor, F minor, B♭ major), chord progressions and melodies do not appear in earlier
  episodes; no VCSL instruments, no pipe/fiddle, no 3+3+2 lead rhythm in A or C (B's dotted rhythm is its concept).

## QA (`qa_report.txt`, spectrograms in `qa/`)
| | A | B | C |
|---|---|---|---|
| Loudness / true peak | −12.0 LUFS / −1.2 dBTP | −12.0 / −1.2 | −12.0 / −1.2 |
| Limiter max gain reduction | 3.0 dB | 0.8 dB | 1.1 dB |
| First sound | 0.1 ms | 0.0 ms | 0.0 ms |
| Mono fold-down | −0.27 LU | −0.33 LU | −0.32 LU |
| Beat periodicity (onset autocorrelation at one beat) | 0.56 | 0.55 | 0.55 |
| Grit check (median / worst) | −19.2 / −16.8 | −20.0 / −15.3 | −17.7 / −16.0 |

- The grit check reads above the house "clean" line (−22 dB). Measured per instrument, the reading comes from
  detuned-unison synth voices (a lead with detune off reads −27 dB, the same lead with ±7 cents reads −13 dB).
  It is beating between oscillators, not noise or scrape. Hats, shaker and claps are band-limited below 10 kHz and
  sit 9–15 LU under the lead; a −1.5 dB shelf above 7 kHz is on the master.
- Compared with the KURU V3 master the hooks carry 4–6 dB more energy from 700 Hz to 6 kHz (synth leads instead
  of wooden mallets) and about the same low end.
- Nobody has listened to these files: they were checked by measurement and spectrogram only.

## Rebuild
```bash
pip install numpy scipy numba soundfile pyloudnorm librosa matplotlib
cd source && python3 render_all.py ..        # ~30 s, bit-identical on every run; also writes ../stems/ (git-ignored)
python3 qa.py .. [REFERENCE.wav]
```
`source/`: `hook_a.py`, `hook_b.py`, `hook_c.py` (scores and mixes) · `adhd_synth.py` (instruments) ·
`adhd_mix.py` (grid, effects, stem balance, master, export) · `dsp.py` (TETANUS core) · `qa.py` · `grit_check.py`.
