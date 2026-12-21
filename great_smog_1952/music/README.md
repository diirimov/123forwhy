# The Great Smog of London (1952) — music previews

Three original 15-second dance previews, music only (no narration, no animation yet).

| File | Direction | Tempo / key | Groove identity |
|---|---|---|---|
| `output/01_LONDON_SWING_PREVIEW.wav` | A — London Swing | 132 BPM, D minor | swung 8ths, four-on-the-floor electro-swing |
| `output/02_TOXIC_LONDON_PREVIEW.wav` | B — Toxic London | 134 BPM, F minor | straight driving 16ths, octave-bounce bass, industrial perc |
| `output/03_THE_LAST_BREATH_PREVIEW.wav` | C — The Last Breath | 130 BPM, A minor | UK-garage shuffle (swung 16ths, 2-step kick + clock pulse on every beat) |

All three: 48 kHz / 24-bit stereo WAV, about 15.0–15.4 s (8 bars plus a short button), and
−10.0 LUFS integrated (matched within 0.1 LU). True peak is −1.15 dBTP with zero clipped samples.
Each one opens on beat 1 with hook, bass and drums together: no intro, buildup or breakdown.

## The three ideas

**A — London Swing** · `|Dm6 |Gm6 |Bb7 |A7b9|` ×2 → Dm button
- *Hook* (muted trumpet): D–F–**A**~ · G#–A–F. An arpeggio up, a chromatic flick, then it settles.
  Bar 3 repeats it a minor third higher (F–Ab–**C**~ · B–C–Ab). That sequence is what makes it stick.
- Bars 2 and 4 are call and response: syncopated trombone/horn stabs on the swung "and"s, then a falling trumpet answer.
  Bar 8 is a tag that tops out on the b9 (Bb) and resolves to a held D with a jazz fall-off.
- Walking bass (with swing "skip" ghost notes) is doubled by a sine sub, and piano chops sit on 2 & 4.
  The drums are four-on-the-floor with clap+snare, swung "tsss" hats and brush ghosts. A 78 rpm vinyl surface runs underneath.

**B — Toxic London** · `|Fm |Fm |Db |C |` ×2 → Fm button
- *Bass is the engine*: an octave-bounce synth bass (low–high–low–high on the 16ths, ducked by the kick).
  Staccato tuba doubles its punches and a sine sub sits underneath.
- *Hook* (clarinet + pizzicato an octave below): C–C–**Db**–C–Ab · F … G–Ab–G (bar A),
  then … E → F (bar B). The C–Db semitone grind is the "toxic" signature. It is one 2-bar loop over all four chords.
- In the second half, low brass stabs land on the offbeats and the pizzicato doubles up an octave for lift.
- Percussion: struck iron pipes in a syncopated call-and-answer tuned to C and F, a piston thud on the "a" of 2,
  steam-valve hiss in the open-hat slot and a quiet unvoiced gas-mask breath (exhale/inhale) on the off-beats.

**C — The Last Breath** · `|Am |F |C |E7 |` ×2 → Am button
- *Hook* (music box, layered with harp): E–A–**C**–B–A~–E, then F–A–C–B–A~–**G#**.
  The G# over F is the beautiful-but-wrong note.
- Expressive piano doubles the hook in the second half while horns climb E→F→G→G# underneath.
- A pizzicato "pendulum" alternates hard left and right on 8ths. A clock tocks on every beat (E5) and ticks on every "and" (A6).
- Deep gliding reese/sub bass in a 2-step garage pattern.
- Original Westminster-inspired bells: hour-strikes every two bars (A, E) and a 4-note chime (B–G#–A–E) over the E7 bars.

## Pipeline

```
engine/dsp.py          filters, SVF, band-limited oscillators, sidechain, delay/reverb, true-peak limiter, LUFS
engine/instruments.py  multi-sample Sampler + synthesized kick/clap/hats/bells/music box/bass/steam/breath/pipes/vinyl
engine/song.py         bar/beat grid with swing, humanisation, per-track FX, sends, sidechain, mastering
tracks/*.py            the three compositions (every note is in these files)
render_all.py          renders the three masters, then runs the QC
analyze.py             QC report (analysis/qc_report.json + spectrogram PNGs)
check_tuning.py / check_harmony.py / check_clicks.py / stem_report.py   extra QC tools
```

Production details worth knowing:
- **Real instrument samples** (trumpet, trombone, French horn, clarinet, tuba, harp, piano, electric bass) are used,
  with velocity-dependent brightness, round-robin start/micro-detune, scoops, falls and vibrato.
  Timing is humanised (drums tight, horns slightly laid back).
- **Automatic tuning correction**: the sampler measures every sample's real pitch and corrects it.
  Some library zones were 14–35 cents off, and the horn's "A1" file is actually a different note, so it is skipped.
- **Attack alignment**: slow-speaking samples (clarinet, tuba, trombone, horn) start past their swell,
  so 16th-note staccato lands on the grid.
- **Phone-speaker translation**: kick click at about 3.5 kHz, saturated sub harmonics, and a band-limited "bass-mid" layer on B and C.
  Everything below 130 Hz is mono.
- **Narration pocket**: backing parts are cut at 1.5–2.5 kHz and the master has a gentle −1 dB dip at 2.4 kHz.

## Rebuild

```bash
./fetch_samples.sh                 # pinned commits of the sample libraries
pip install -r requirements.txt
python3 render_all.py              # writes output/*.wav, stems/ (git-ignored) and analysis/
```

Renders are deterministic: all randomness is seeded.

## QC at delivery (`analysis/qc_report.json`)

| | A | B | C |
|---|---|---|---|
| Integrated loudness | −10.04 LUFS | −10.05 LUFS | −10.07 LUFS |
| True peak / clipped samples | −1.15 dBTP / 0 | −1.15 dBTP / 0 | −1.15 dBTP / 0 |
| Loudness of the first second | −9.7 LUFS | −10.4 LUFS | −9.8 LUFS |
| 1 s short-term range | −11.2 … −9.4 | −10.7 … −9.0 | −10.9 … −9.7 |
| Beat-onset timing spread | ±1.1 ms | ±1.0 ms | ±1.0 ms |
| Side/mid · L/R correlation | −14.7 dB · 0.93 | −14.5 dB · 0.93 | −13.6 dB · 0.92 |
| Loudness lost through phone-speaker filter | 2.3 dB | 4.1 dB | 1.5 dB |

## Credits / licences

- Orchestral samples: [nbrosowsky/tonejs-instruments](https://github.com/nbrosowsky/tonejs-instruments)
  (sources VSCO 2 Community / Karoryfer). The samples are **CC-BY 3.0**, so credit them in the video description.
- Drum one-shots (quiet layers under the synthesized kick/snare): [Tonejs/audio](https://github.com/Tonejs/audio) `drum-samples`,
  originally from cwilso/web-audio-samples. Their licence was not verified; check it before commercial release, or drop these layers.
- All compositions, synthesis and mixing are original to this project.
