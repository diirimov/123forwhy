# ALZHEIMER'S — THE FADING MEMORIES · hook exploration (3 previews)

Three different musical directions, 13.7–14.5 s each, for the user to choose from **before** the full soundtrack
(CLAUDE.md §0.5: approve a ~15 s hook first). No full song and no animation have been made.

| File | Title | Tempo / key | Lead colour | Length |
|---|---|---|---|---|
| `ALZHEIMERS_HOOK_01.wav` | **Paper Carousel** (Nostalgic Dance) | 130 BPM, A minor | music box + old upright piano | 14.27 s |
| `ALZHEIMERS_HOOK_02.wav` | **The Spiral** (Dark Hypnotic Dance) | 136 BPM, A minor with Phrygian B♭ | concert harp/dulcimer riff + bowed violin and cello | 13.65 s |
| `ALZHEIMERS_HOOK_03.wav` | **Yesterday's Ballroom** (Vintage Emotional Groove) | 128 BPM, A minor with Dorian F♯, B♭7 | real free-reed accordion voice + chamber strings | 14.53 s |

All three are 48 kHz / 24-bit stereo, **−13.0 LUFS**, true peak **−1.2 dBTP**, the melody sounds from **0 ms**, and
each has a `_BEATS.json` (tempo, bar/beat grid with 60 fps frames, chords per bar, melody onsets, kicks, final hit).
Each preview is a 4-bar phrase and its 4-bar answer: 7 bars of groove plus a final downbeat hit on bar 8, with
a short ring-out. No voices, no risers, no noise beds.

## What was taken from KURU V2, TETANUS and DANCING PLAGUE

- From all three: a four-on-the-floor kick with a long sub, claps on 2 and 4, offbeat percussion, and a
  **singable 2-bar hook from sample 0** answered call-and-response, ending with a final hit.
- KURU: constant 8th/16th motion in the lead, a leap followed by a stepwise fall, and a harmonic-minor leading
  tone (G♯ over E7 in every hook).
- TETANUS: a deliberate rhythmic cell (its 3+3+2) as the identity, the bowed-fiddle and Karplus-Strong engine
  (`dsp.py` and `instruments.py` copied unchanged), and the 7–9 dB bass sidechain.
- DANCING PLAGUE: one "wrong" modal note as the fingerprint (B♭ in Hook 2, F♯ in Hook 3) and a melodic lead
  doubled by strings.

## The three ideas (all original; different melody, chords, bass and rhythm)

### HOOK 1 — Paper Carousel (130 BPM)
```
Am                          F                           C                            E7
E5 . A5 B5 . C6 . B5 A5 — — — E6 . D6 . | C6 . A5 G5 . F5 . G5 A5 — — — C6 . B5 . | C6 . E6 F6 . G6 . F6 E6 — — — C6 . D6 . | E6 — — D6 . B5 . G#5 — — E5 . (piano: G#4 B4 D5 E5)
```
- **Identity:** a skipping 2-1-2-2-1 figure (start, leap of a 4th, step, step, back, land). It is played three
  times, rising, then mirrored, then higher, like a carousel coming round. The piano answers in the gap of bar 4.
- Answer phrase: the tune comes back with the piano doubling it an octave down, warm strings enter, and it
  cadences Dm6 → E7 → A. The last bar leaves one lonely music-box sparkle (A6, then a quiet E6).
- Bass: a bouncy "root-OCT-root" octave pattern on 8ths. The piano plays offbeat "pah" chords.
- Sound: modal music box (steel tooth with slow beating, tooth partials, pin tick, wooden box), the
  **Knight upright piano (real VCSL samples)**, a 3-desk string section, light tape wow, a very soft warm crackle.

### HOOK 2 — The Spiral (136 BPM)
```
riff (16ths):  [A4 E5 C5][A4 E5 C5][A4 E5 C5][A4 E5 C5][Bb4 F5][A4 E5]   <- 3+3+3+3+2+2, never sits on the bar the same way
strings:       E5 — — — — — A5 . G5 . E5 . C5 — — — | D5 — — E5 — — C5 . A4 — — — — — — —
chords:        Am | Am | F | E7(b9) | Am | Am | Dm E7(b9) | Am
```
- **Identity:** a continuous 16th-note plucked riff grouped 3+3+3+3+2+2. The accents drift against the kick,
  which is hypnotic, and the 2-note groups lean on the Phrygian B♭ (unsettling). Over it a long bowed line with an
  expressive gliding leap (E5 → A5) is answered a step lower. In the second phrase the cello doubles it an
  octave down.
- Bass: deep rolling off-kick 16th pairs ("da-DUM" between every kick), leaning on B♭1 at the end of bar 2.
- Hats are accented on the riff's group starts, so the cross-rhythm lives in the cymbals too. A 3-3-2 tom fill
  leads into the answer.
- Sound: **real concert harp (VCSL)** layered with a Karplus-Strong hammered dulcimer for bite, TETANUS
  solo violin + 2-desk section + cello, low cello tremolo pad, cello pizzicato on the accents.

### HOOK 3 — Yesterday's Ballroom (128 BPM, swung 16ths)
```
Am                              D/F#                            Fmaj7                           E7
E5 — D#5 E5 . C5 . A4 . C5 . E5 . A5 . | F#5 — F5 F#5 . D5 . A4 . D5 . F#5 . A5 . | A5 — G#5 A5 . F5 . C5 . F5 . A5 . C6 . | B5 — — — A5 G#5 F5 . E5 — — — D5 C5 B4 G#4
```
- **Identity:** every bar opens with a dotted musette "turn" (note, the semitone below, note), then falls through
  the chord and climbs back. The phrase rises in a sequence (E → F♯ → A) over an unusual chromatic bass
  **A – F♯ – F – E**: the Dorian F♯ sounds like a sunlit memory, and the F lets it go. The answer swaps in a
  **B♭7 tritone substitute** before E7, a vintage-jazz turn, and the accordion ends each phrase with a 16th
  flourish.
- Bass: a walking ballroom line (root, fifth, octave, upper note, then a chromatic approach note into the next
  chord). The accordion's left hand plays foxtrot "pah" chords on 2 and 4 with a swung pickup. Castanet clicks
  mark the turns.
- Sound: the accordion voice is built from **real free-reed recordings** (VCSL Hohner chromatic harmonica, one
  reed per note, dry "clarinet" register), with a soft low synth reed an octave down for body, tape colour and a
  small room. The chamber strings use 4 desks, then pizzicato, a modern punchy kick, swung shaker and brush-like
  ghost snares.

## QA (`qa_report.txt`)

| | Hook 1 | Hook 2 | Hook 3 |
|---|---|---|---|
| Loudness / true peak | −13.0 LUFS / −1.2 dBTP | −13.0 / −1.2 | −13.0 / −1.2 |
| Grit check (house test for "grinding"; clean ≤ −22 median) | −25.7 dB ok | −21.9 dB ok | −21.5 dB ok |
| librosa tempo | 129.2 | 136.0 | 129.2 (onset tempo; the beat tracker picks half time, 64.6) |
| First sound | 0.0 ms | 0.0 ms | 0.1 ms |

Lessons from this build:
- **Musette beating and tape flutter both read as grit.** The detuned musette reed pair measured −13.5 dB and a
  6.5 Hz tape flutter −9 dB. A dry single reed with slow wow only measured −26.6 dB. So use the dry register and
  keep wow ≤ 0.6 ms with no flutter.
- The TETANUS fiddle used as a multi-desk ensemble comes out about 15 dB hotter than a single part, so stems are
  now gain-staged to target loudness (`balance()` in `render_hooks.py`).
- VCSL Knight upright: labels are one octave low (A-1 = MIDI 21). The chromatic harmonica sounds an octave above
  its labels. Every zone is measured at load.

## Rebuild

```bash
pip install numpy scipy numba soundfile pyloudnorm librosa
git clone --depth 1 https://github.com/sgossner/VCSL ~/.cache/hms/VCSL      # or set VCSL_DIR
cd source && python3 render_hooks.py ..            # ~25 s for all three; ALZ_STEMS=1 also writes stems
python3 qa_hooks.py <dir with stems>; python3 grit_check.py ../ALZHEIMERS_HOOK_0*.wav
```
Rendering is deterministic: the same code produces bit-identical files.

`source/`: `hooks.py` (the three scores) · `alz_inst.py` (music box, accordion reeds, string ensemble, tape) ·
`samples.py` (VCSL loader) · `render_hooks.py` (mix and master) · `dsp.py`, `instruments.py` (TETANUS engine,
unchanged) · `qa_hooks.py` · `grit_check.py`.
