# KURU — THE LAUGHING DEATH (soundtrack)

Dark tribal electronic dance track for the animated short. Original composition: no melody, riff or
progression is reused from the Dancing Plague track or any other soundtrack in this repository.

| File | What |
|---|---|
| `KURU_THE_LAUGHING_DEATH_FINAL.wav` | final master, 48 kHz / 24-bit PCM / stereo, 67.59 s |
| `KURU_SYNC.json` | BPM, all 153 beats (time + 60 fps frame), sections, 55 sync events, every kick |
| `KURU_SYNC.md` | the same sections and the main sync events as a readable table |
| `source/` | generator (score, instruments, mix, master) and `qa/` measurement scripts |

## At a glance

- **140 BPM, D minor, 4/4**, light 54 % 16th swing. Beat = 0.428571 s, bar = 1.714286 s, beat *i* at exactly *i*·60/140 s.
- **Master:** −14.0 LUFS integrated, −1.7 dBTP, limiter gain reduction ≤ 2.1 dB (0.1 % of the time).
  The dynamics are left open, so narration and SFX can sit on top without re-mastering.
- **Instruments:** real balafon (hard and traditional mallets), marimba, kalimba, congas, bongos, slit drum, claves,
  frame drum (VCSL, CC0), layered with a tuned modal "wood" tone, additive pluck, Karplus-Strong kora,
  a rubber bounce bass, and a punch kick tuned to A1.
- **Avoided on purpose:** no voices, laughter or vocal samples, no metallic or scraping textures (agogo and
  anvil were left out), no drones, no long breakdown. Hats and shakers are band-limited (nothing harsh above about 11 kHz).

## The hook ("the giggle")

```
step:  0    2  3    5  6    8  9  10 11  12   14
       D5   D5 F5   D5 A5   G# A  G  F   E5   C#5      (bar 1, Dm)
       └ head 2-1-2-1 ┘ leap └ giggle ┘  └ tail ┘
```

The head (D-D-F-D) never changes, which makes it instantly singable. The **peak note climbs chromatically**
across each 4-bar phrase, **A5 → B♭5 → C6 → C♯6** (Dm | B♭ | Dm | A7), like laughter that keeps rising until it
lands back on D. In the **TWIST** bar the F turns into F♯ (D major, "too happy") and then slithers F♯-F-E:
playful and wrong at the same time. The bass plays on the gaps the melody leaves (it answers with
F-G-G♯-A under the held F5), and in the finale it doubles the head rhythm note for note.

## Structure

| Bars | Time (s) | Section |
|---|---|---|
| 1–2 | 0.00–3.43 | **Intro:** the hook from the first note (t = 0), balafon over a soft pulse; space for narration (about 5 LU quieter) |
| 3–10 | 3.43–17.14 | **Groove:** drop, hook ×2 with bouncing bass; tom fill, marimba joins, a stop on beat 4 (bar 8), conga/clap roll |
| 11–14 | 17.14–24.00 | **Variation:** B theme in 3+3+3+3+2+2 over Gm–B♭–C7–A7, kalimba ostinato, bongos, claves |
| 15–16 | 24.00–27.43 | **Build:** hook head repeated every 6 steps (3 against 4) climbing D→A, ending in a 2-step gap |
| 17–24 | 27.43–41.14 | **Dark:** hook an octave down on soft mallets, E♭ (Phrygian) chords, rolling 16th bass; kora and kalimba answers |
| 25–32 | 41.14–54.86 | **Peak:** every layer; stop-time (lead and bass in unison F-E-C♯), then the F♯ twist |
| 33–36 | 54.86–61.71 | **Finale:** bass doubles the hook head, tom accents, twist again |
| 37 | 61.71–63.43 | **Stop-time:** tutti hits on the hook rhythm, the giggle played solo, drums slam back |
| 38 | 63.43–65.14 | **Last call:** final answer with the ladder at C♯6 |
| 39 | 65.14–67.59 | **End:** final D hit, two quiet balafon notes (the "last laugh"), ring-out |

Something new happens every 1–2 bars (1.7–3.4 s): fills, stops, layer entries, harmony changes and peak-note changes.
They are listed in `KURU_SYNC.json` → `events` (strength 3 marks the biggest sync points).

## Checks run on the final master (`source/qa/`)

- Melody pitch: every hook note was measured from the rendered balafon stem; all are within about 5 cents of the
  target pitch. The VCSL balafon, marimba and kalimba files are labelled an octave below the pitch they actually
  sound, so every zone is measured rather than trusted by its name.
- Tonal balance vs the Dancing Plague extended master: within about 1–2 dB from 40 Hz to 630 Hz. The hook band
  (0.6–1.2 kHz) is −12.1 dB, between Dancing Plague (−19.5) and English Sweat (−10.5), and the track is slightly
  darker above 5 kHz (−25 vs −23 dB), on purpose.
- Energy per bar: intro −20/−18 LUFS, groove −14, variation and dark −15, peak and finale −13.
- Groove: the group-clap samples turned out to have a 17–28 ms attack (so the backbeat landed late). They were
  replaced by tight solo claps plus a synthetic snap, and the lead dips 3 dB under each clap so beats 2 and 4 come
  through on phone speakers. librosa's tracker reads 140 on the drums and on the low end; on the full mix it reads
  92 BPM because of the deliberately syncopated 3-3-2 hook. That is a known weakness of the tracker with this kind
  of rhythm, not a tempo error.

## Rebuild

```
pip install numpy scipy soundfile pyloudnorm numba librosa
git clone --depth 1 --filter=blob:none --sparse https://github.com/sgossner/VCSL.git /home/user/sgossner/vcsl
# then: git sparse-checkout set the Balafon, Marimba, Slit Drum, Claves, Woodblock, Shaker, Cabasa, Claps,
#       Kalimba (Kenya), Bongos, Conga, Frame Drum, Darbuka, Tom 1 folders (see source/samples.py)
cd source && python3 render.py ..        # about 1 minute; KURU_STEMS=1 also writes per-track stems
```

- `song.py`: tempo grid, hook and theme material, players (lead, bass, drums, percussion, fx)
- `arrange.py`: the bar-by-bar arrangement and sync events
- `instruments.py`: sampled and synthesised instruments
- `render.py`: mixer (sidechain, room/hall, dotted-8th delay), master, JSON/MD export
