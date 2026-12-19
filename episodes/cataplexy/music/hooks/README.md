# CATAPLEXY — When Laughter Becomes Dangerous · Phase 1: three 15 s hook previews

Status: **awaiting the user's choice.** No full soundtrack and no animation until one version is selected
(brief: `../../BRIEF_MUSIC.md`, verbatim).

| File | Tempo / key | Identity in one line |
|---|---|---|
| `CATAPLEXY_A_LAUGH_WITH_ME.wav` | 134 BPM, C minor (A♭/B♭ major colours, G7♭9), 16th swing 0.54 | **Her laugh is the call, a hiccupping "giggle" synth lead is the response, in her own rhythm.** The joyful laugh opens the file and its first "HA" is the first kick (40 ms); a rubber bass pops on every '&'; marimba 3-3-2 ostinato, congas, clave, bongo rolls |
| `CATAPLEXY_B_DONT_LAUGH.wav` | 138 BPM, B minor + Phrygian C (♭II) and F♯7 a tritone away, straight 16ths | **The music tries not to laugh and fails.** A grand-piano riff climbs in three stabs, **holds its breath**, then bursts into a falling 16th "laugh". Her suppressed laugh bursts exactly inside the held breath; later the **whole band cuts out for 326 ms** while she laughs alone, then slams back harder with brass |
| `CATAPLEXY_C_HAPPY_LITTLE_NIGHTMARE.wav` | 132 BPM, D minor (Dm6 gypsy sixth, Neapolitan E♭), triplet-swung 8ths | **Electro-swing with a crooked smile.** A clarinet arpeggio that climbs to the major sixth (A-D-F-A-**B**), repeated a third higher over F6; the dark twist is how the band laughs: **chromatic triplets falling "ha-ha-ha"**, pizzicato strings giggling back at her, upright bass and honky upright piano over a club kick |

All three: exactly 15.000 s (720 000 samples), 48 kHz / 24-bit PCM stereo, −13.0 LUFS integrated, −1.35 dBTP, no
narration, no synthesised voice of any kind. The only voice is the user's six laugh recordings, each used once,
two per preview.

## What was studied first

The three references named in the brief were read as source and measured as masters with the house groove meter
(`source/groove.py`): **Dancing Plague** (`engine/audio/dp_engine`, EP01 reconstruction), **Kuru Jungle Dance V2/V3**
(`claude/elegant-hopper-5ynx8d`: `kuru/v2/score.py`, the masters; the channel's earlier work with the user's laugh
recordings) and **Tetanus** (`claude/festive-mendel-i3r3yb`: `score.py`, `TETANUS_MUSIC_ONLY.wav`). The engine is
the Stockholm/COVID hook engine (the newest approved hook set), extended for this episode (`source/cp_*.py`).

| | DP hook | Kuru V2 groove | Tetanus groove | **A** | **B** | **C** |
|---|---|---|---|---|---|---|
| `off_gap` (bass between kicks vs on kicks, 40-250 Hz, dB) | −3.4 | −1.8 | −3.2 | **-3.0** | **-3.5** | **-4.2** (−3.1 on the swung grid) |
| crest (dB) | 11.8 | 11.6 | 12.6 | 12.05 | 12.59 | 12.65 |
| band 125 / 250 Hz (re 63 Hz) | −5.8 / −12.8 | −4.0 / −14.1 | −7.6 / −13.9 | -3.8 / -14.2 | -4.5 / -9.3 | -2.7 / -12.5 |
| band 1 k / 2 k / 4 k | −14.9 / −16.5 / −18.3 | −11.6 / −14.5 / −19.1 | −7.8 / −10.5 / −17.3 | -8.7 / -15.5 / -20.4 | -8.8 / -14.5 / -20.1 | -6.0 / -13.3 / -18.2 |

What the references share, and all three previews keep: the full groove from sample 0 (no intro), four-on-the-
floor with a tuned kick, a bass that moves **between** the kicks, a 2-bar hook with a "wrong" note, organic
offbeat percussion, a stop or break that pays off on the next downbeat, and a final hit with a short ring-out.

## The laughter: what was done to it (and what was not)

`../samples/extract_laughs.py` cut the user's 12 s file into its six 2 s blocks and removed the trailing digital
silence: the first and last sample above −66 dBFS, 4 ms kept before and 25 ms after, a 2 ms fade-in and a 15 ms
fade-out. Nothing else: no normalisation, EQ, pitch or time change, no slicing. `../samples/original/` holds the
upload byte for byte. The script also measured every syllable (attack time, level, pitch) into
`LAUGH_ANALYSIS.json`, and the scores are written ON those measurements: the instruments move to her rhythm, the
laugh never moves to the grid.

| Sample | Length | Syllable pulse | Used in |
|---|---|---|---|
| LAUGH_01_JOYFUL (main) | 1.323 s | 7 syllables, loud on the 1st and 4th (0.57 s apart) | **A**, from sample 0 |
| LAUGH_02_GIGGLE | 1.722 s | 9 light syllables every 0.16-0.18 s, falling in pitch | **C**, bar 2 |
| LAUGH_03_SUPPRESSED | 1.662 s | nasal "mmm" → breath → one burst at 0.908 s | **B**, bar 2 |
| LAUGH_04_INTERRUPTED | 1.014 s | 5 strong syllables 0.2 s apart, ends abruptly | **B**, bar 4 |
| LAUGH_05_ENERGETIC | 1.432 s | 8 syllables every 0.17 s (= a dotted 16th at 134 BPM) | **A**, bar 5 |
| LAUGH_06_WARM | 1.854 s | intake, two big syllables, fades | **C**, bar 6 |

Each laugh is used **once** in the whole set, two laughs per preview. In the mix the laughs are their own group:
high-passed at 110 Hz, +1.5 dB at 3.2 kHz, a short plate of their own, never sidechained to the kick; the melodic
instruments dip 3-6 dB under her (an envelope follower on the laugh, 5 ms attack, 140 ms release) and come back
between syllables. No laugh is gated, limited on its own, re-timed or re-pitched.

## The three versions in detail

### A · LAUGH WITH ME (134 BPM, C minor) — the most addictive
- **0.000 s**: LAUGH_01 (the main sample) starts at sample 0. Its breathy onset leads into the first big "HA" at
  **0.040 s = bar 1 beat 1**: kick, rubber bass and marimba land on her "HA". Dance from the first second.
- **The call-and-response.** Laugh 1's syllables fall at 16th steps 0, 2.0, 3.6, 5.1, 6.6, 8.3, 10.4 (loud on 0
  and 5). The hook is that rhythm quantised, `HA . . ha-HA . ha ha . ha .` = steps 0(3) 4 5(2) 7 8(2) 10(2), with a
  zigzag contour that laughs back: **G-E♭-G-E♭-F-D** over Cm, **A♭-E♭-A♭-E♭-B♭-F** over A♭|B♭, a "hee-hee-ha" tag
  (E♭-D-C). The lead jumps in with a pickup (E♭-F-G) **0.18 s after her laugh ends**, then answers in bar 2.
- **Bar 2 beat 4: stop** — bongo roll (16ths into 32nds) and a marimba run D-E♭-F-G, reversed cymbal, **3.622 s
  hook downbeat** (crash + sub).
- **Bar 5: LAUGH_05** (energetic) — its loudest "HA" on beat 3 (8.100 s). It pulses every 0.17 s, which is a
  **dotted 16th at 134 BPM**; bar 6 the lead answers in exactly that pulse (3 against 4: C6 A♭5 C6 A♭5 B♭5 G5 |
  A♭5 F5 D5 B4 over A♭ → G7♭9). Under her laugh a quiet kalimba echo of the hook keeps the melody alive and dips
  9 dB under each syllable, so the instrumental stands on its own.
- **Bars 7-8 payoff**: hook doubled by marimba + kalimba, tambourine 16ths, a "laughing run" G-A♭-G-F-D-F-G-B over
  a tom fill → **final hit 14.368 s** on Cm(add9) (lead C6, marimba chord, sub, crash).
- **Sound**: `lead_giggle` (pulse + saw + a whistle octave; every note chirps up a semitone in 14 ms, like the
  catch in a laugh); `bass_elastic` (octave pops on every '&' with a "boing" falling onto pitch, bends up into
  each chord change; the A♭ downbeats are left to the 49 Hz kick so the sub never beats); VCSL marimba and kalimba
  (retuned: they sound an octave above their labels), congas, bongos, claves, real + 909 clap.

### B · DON'T LAUGH (138 BPM, B minor / Phrygian) — dark, hypnotic, unsettling
- **0.000 s**: full groove: kick, rolling bass "K b b b" (kick on the beat, three dark 16ths after it — the low end
  never stops), the piano riff, ticking 16th hats accented on the 'e' and 'a' (a held breath).
- **The riff is the hook**: three stabs that climb (steps 0, 3, 6 = the 3+3 of a 3+3+2), **a held breath** (steps
  8-11: the piano stops, the groove rolls on), then a falling 16th **burst**: F♯-E-D-C♯ over Bm, G-F♯-E-D over C
  (the F♯ rubs: Lydian, uneasy), E-D-C♯-A♯ over F♯7. The bass pulls C→B (Phrygian) and A♯→B into every Bm.
- **Bar 2: LAUGH_03 (suppressed)** — her nasal "mmm" (1.791 s) and a breath creep in over the riff; **her burst
  (2.609 s) lands on beat 3, exactly inside the piano's held breath**; then the piano bursts. A riser + reversed
  cymbal pull into the **3.478 s hook downbeat**: the brass enters (sharp accents on the third stab, later doubling
  the bursts).
- **Bar 4: LAUGH_04 (interrupted)** starts at 5.978 s; the piano leaves out its third stab for her. **6.630 →
  6.957 s: THE INTERRUPTION** — the whole band, dry and reverbs, is cut for 3 sixteenths (**326 ms**, inside the
  brief's 250-400 ms) while two of her syllables (6.652, 6.854 s) sound alone; her laugh breaks off by itself
  44 ms before the downbeat, and **bar 5 slams back harder**: the first crash of the track, sub, a brass blast with
  a fall, octave bass, tambourine, floor toms.
- **Bar 8**: 32nd snare roll + brass/piano burst E-D-C♯-A♯ → **final hit 13.913 s** on Bm (piano, brass with a
  fall, crash, sub), 1.09 s ring-out.
- **Sound**: VCSL Steinway grand (rolled stab voicings, octave bursts), `brass` (detuned saw section with a lip
  scoop and a filter "blat", low-passed at 6.5 kHz: sharp, not harsh), `bass_rolling` (pulse + saw + sine
  weight, saturated for phone speakers).

### C · HAPPY LITTLE NIGHTMARE (132 BPM, D minor) — charming, cheeky, slightly wrong
- **0.000 s**: full band: club kick + clap, upright bass, the upright piano's offbeat "chick", the clarinet hook
  **A-D-F-A-B(!)-A** over Dm6.
- **Bar 2: LAUGH_02 (giggle)** — its first full syllable on the downbeat (1.818 s); her giggle runs about 0.17 s per
  syllable and falls in pitch; a soft pizzicato arpeggio carries the bar under her, and on beat 4 the **pizzicato
  giggles back** in falling triplets (C♯-A-G).
- **Bar 3** (3.636 s, sub): the clarinet answer climbs to D6. **Bar 4: the dark twist** — the clarinet laughs a
  chromatic triplet fall **A-G♯-G | F♯-F-E | E♭-D-C♯** over Gm6 | A7♭9; the pizzicato answers rising.
- **Bar 5: the charm** (7.273 s, the first crash): F6, the hook a third higher (C-F-A-C-**D**), hanging on the
  sixth, pizzicato arpeggios, tambourine.
- **Bar 6: LAUGH_06 (warm)** — its big syllable on the downbeat (9.091 s) over C7; the clarinet answers on beats 3-4
  in her even pulse (B♭-A-G-E).
- **Bar 7** payoff (hook doubled by pizzicato and the piano an octave up); **bar 8: the whole band laughs** the
  triplet fall over the **Neapolitan E♭** → A7, snare triplets, a diminished giggle up (C♯-E-B♭) → **final hit
  14.546 s** on Dm6(add9), clarinet D6.
- **Swing**: 8ths swung to the triplet (the '&' at 2/3 of the beat), so the triplet laughs and the groove agree.
  The upright bass ghosts every beat and walks on every '&' (the bounce), stepping into each chord from a tone of
  the current chord (A→B♭, C♯→D, E→F, D→C…).
- **Sound**: `clarinet` (waveguide reed-bore model with a measured tuning table, breath, scoops and vibrato),
  `pizz` (3-4 Karplus-Strong players through a violin-body filter), VCSL Knight upright piano, `bass_upright`
  (KS string + sine sub, a gentle tanh for "wood").

## QA (source/qa.py → qa_report.json)

| | A | B | C |
|---|---|---|---|
| length (s) | 15.0 | 15.0 | 15.0 |
| LUFS integrated / first 2 bars / rest | -13.0 / -13.88 / -12.84 | -13.0 / -13.12 / -13.03 | -13.0 / -13.51 / -12.98 |
| short-term max (3 s) | -12.16 | -12.44 | -12.37 |
| true peak (dBTP) / clipped samples | -1.35 / 0 | -1.35 / 0 | -1.35 / 0 |
| mono fold-down (LU) / correlation | -0.08 / 0.978 | -0.12 / 0.963 | -0.1 / 0.972 |
| phone-speaker proxy loss (LU) | -4.52 | -3.67 | -3.57 |
| click candidates | 0 | 0 | 0 |
| grit median / worst second (dB; clean group ≤ −22 median) | -24.2 / -19.9 | -25.0 / -20.5 | -25.3 / -17.5 |
| laughs over the band (loud syllables, 300 Hz-5 kHz, median dB) | 7.0 (L1), 2.4 (L5) | 4.2 (L3), 8.5 (L4) | 4.0 (L2), 18.1 (L6) |
| B's interruption: band level inside the 326 ms gap | — | digital silence (her two syllables alone) | — |
| lead pitch vs score (pYIN, median) | −3 cents (61 notes) | — (polyphonic piano) | +5 cents (51 clarinet notes) |

`melody_lab.py`: no hook shares more than 2 consecutive (interval, rhythm) steps with Dancing Plague, Tetanus,
Kuru, the COVID-19 hooks, Stockholm, or with each other (4+ would be a recognisable quote).

An independent review of the three scores (from notation, by a second agent) found and I fixed: a minor-third bass
fill against major chords in A; walking-bass approach notes in C that clashed with the piano; a code bug in B that
played C♯ instead of the C→B pull; C's triplets flamming against a 0.62 swing (now triplet swing); lead notes
sitting on the laughs' pickups; answers that did not follow the laughs' real pulse (A's gallop is now dotted
16ths, C's warm answer even 8ths); B's pad ringing back after the interruption; doubled brass on B's slam; shared
drum programming and impacts (B now has its own hats, a 32nd snare roll and its first crash at the slam; C's first
crash is the lift into F6).

**Honest limits.** These were built and checked by measurement and notation; I cannot listen. The laughs are the
user's recordings, untouched, so their level relative to the band is a mix choice — the table above is what to
adjust if one sits too low or high. The "mmm" and breath of LAUGH_03 are deliberately under the riff (−1 dB vs
the band): it is a suppressed laugh, and the burst is the moment (+6 dB).

## Files

| Path | What |
|---|---|
| `CATAPLEXY_A_LAUGH_WITH_ME.wav`, `CATAPLEXY_B_DONT_LAUGH.wav`, `CATAPLEXY_C_HAPPY_LITTLE_NIGHTMARE.wav` | the previews |
| `cues/<NAME>_BEATS.json` | bpm, swing, first downbeat, every beat (with 60 fps frame), kicks, chords, sections, cues, the laughs (start, end, every syllable time), the interruption, every melody/bass note |
| `stems/<NAME>/*.flac` | 24-bit FLAC stems after channel processing + `fx_music` / `fx_voice` returns; they sum to `premaster.flac` (common gain in `master.stems_gain_db` of the cue file) |
| `qa_report.json`, `melody_lab.json` | measurements |
| `source/` | the generator: `hook_a/b/c.py` (scores), `cp_inst.py` (instruments), `laughs.py`, `cp_song.py`, `cp_mix.py`, `render_cp.py`, `qa.py`, `melody_lab.py`, plus the shared hook engine |
| `../samples/` | the six extracted laughs, `LAUGH_ANALYSIS.json`, `extract_laughs.py`, `original/` (the upload) |

## Rebuild (deterministic: the same command gives bit-identical files)
```bash
source setup/env.sh                      # from the repository root (VCSL_DIR; falls back to ~/.cache/hms/VCSL)
cd episodes/cataplexy/music/samples && python3 extract_laughs.py
cd ../hooks/source && python3 render_cp.py all && python3 qa.py && python3 melody_lab.py
python3 grit_check.py ../CATAPLEXY_*.wav
```
