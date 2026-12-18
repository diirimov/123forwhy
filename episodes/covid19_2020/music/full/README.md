# COVID-19: The Year the World Stopped — LOCKDOWN GROOVE (full soundtrack, LOCKED)

`COVID19_LOCKDOWN_GROOVE_FINAL.wav` · 60.000 s · 48 kHz / 24-bit / stereo · 132 BPM, 4/4, 16th swing 0.53 ·
F minor (Phrygian G♭, harmonic-minor E) → F major ending · −14.0 LUFS integrated, −1.38 dBTP, short-term max
−13.2 LUFS (the uplift), limiter gain reduction 0 dB, no clipping, no click candidates, grit −25.9 dB (ok).

Locked on 2026-12-18 after the user approved hook 01 ("VERSION 1 — LOCKDOWN GROOVE IS APPROVED … Preserve its
musical identity, instruments, melody, groove, bassline and overall character"). Built only from the preview's
material (`source/hook_1_preview.py` is the frozen preview score). From now on the only allowed changes are the
narration duck in the film mix and an overall gain trim (CLAUDE.md §0.2).

**Bars 1-6 are the approved opening.** Same notes, seeds and sounds; after a gain match the full track's first
10.9 s differ from the approved preview WAV by −33 dB (the preview was mastered 1 dB louder, to −13 LUFS).

## Form and sync (33 bars × 1.818 s; times are bar downbeats)

| Bars | Time (s) | Section | Music | Picture (storyboard) |
|---|---|---|---|---|
| 1-2 | 0.00 | narration bed | full groove from sample 0, riff teased filtered, monitor blips; **bar 2 beat 4: band stops, monitor flatline (3.18)** | hook montage under "In 2020, a deadly virus swept across the world." |
| 3-6 | **3.636** | TITLE + hook | impact + crash + full riff ×2 (Phrygian answer, E-natural turn); bar 6 beat 4 clap roll (10.45) | COVID-19 title (≥2 s), the world before, the kitchen hug |
| 7-8 | 10.909 | the world stops | riff + glass octave + 16th tambourine; **bar 8 beat 4 one-beat stop (14.09)** | beat montage: news, globe, school, shelves, masks, airport, shutters |
| 9-10 | **14.545** | lockdown filter | the band muffled to 420 Hz (kick and sub untouched), opening over 2 bars; tom run 17.73 | **match cut: the same street, empty** |
| 11-14 | 18.182 | symptoms | riff in sequence D♭ → E♭ → Fm → C7; thermometer blips 19.55; accents **20.00 / 21.82 / 23.64**; **bar 14 beat 4 stop (25.00): the held breath** | Fever / Dry cough / Loss of smell |
| 15-18 | **25.455** | inside the body (drop) | riff + octave-below double + glass; falling line Gb-F-Eb-Db-C-Bb-Ab-G in bar 18 (30.91) | dive into the lungs; "her oxygen levels dropped" on the fall |
| 19-22 | 32.727 | ambulance | B♭m-C-D♭-C, monitor pairs (lub-dub), 16th hats, snare roll 39.09 | struggle to breathe, lights, stretcher |
| 23-26 | 40.000 | isolation | lead rests; the riff augmented on glass over D♭-A♭-E♭-Fm, pluck arpeggios, monitor answers 45.12; groove kept | hospital, online class, **the palms on the screens (43.6-47)** |
| 27-29 | 47.273 | reunion build | lead back, snare 8ths → 16ths; **bar 29 beat 4 stop (52.27)** | "Weeks later…", doorbell, door, run, palms about to touch |
| 30-32 | **52.727** | UPLIFT | **the riff in F major** (A and E natural), F-B♭-D♭\|E♭, all doubles, arpeggios | the embrace; "I can smell it again"; life returns |
| 33 | **58.182** | final hit | F-major hit, ring-out, two steady monitor blips (58.86, 59.77) that lead into bar 1's blips | "We all remember 2020." → loop to frame 0 |

A variation every 4 bars; five one-beat stops, all on story turns; no breakdown (the kick never stops except in
the stops), no piano, no voices.

## Loudness and groove per section (`qa_report.json`)

| Section | LUFS | off_gap | 125 / 1k / 2k (re loudest band) |
|---|---|---|---|
| narration bed | −14.2 | −2.0 | −2.6 / −10.0 / −19.7 |
| title + hook | −14.1 | −2.6 | −4.5 / −9.9 / −14.9 |
| world stops | −13.9 | −2.2 | −2.8 / −11.0 / −15.7 |
| lockdown filter | −14.0 | −2.5 | −3.8 / −9.7 / −16.3 |
| symptoms | −14.1 | −2.4 | −6.1 / −10.8 / −15.9 |
| inside the body | −13.7 | −2.4 | −4.3 / −10.1 / −13.9 |
| ambulance | −14.2 | −2.9 | −6.8 / −10.7 / −15.4 |
| isolation | −14.0 | −2.3 | −4.1 / −10.6 / −17.6 |
| reunion build | −14.3 | −2.7 | −6.5 / −10.5 / −15.4 |
| **uplift** | **−13.4** | −2.6 | −6.3 / −8.4 / −11.9 |

`off_gap` (bass energy between the kicks vs on them) stays in the DP/Tetanus/Kuru band (−1.5 to −3.5 dB) in
every section. Mono fold-down −0.06 LU, stereo correlation 0.98, phone-speaker proxy −4.8 LU.

## Files

- `COVID19_LOCKDOWN_GROOVE_FINAL.wav`: the master.
- `COVID19_LOCKDOWN_GROOVE_SYNC.json`: the film's clock: bpm, swing, 132 beats and 33 bars with 60 fps frame
  numbers and chords, sections, stops, the lockdown-filter window, 77 cues, every kick, and every note or hit per
  layer (lead, lead_lo, glass_lead, bass, monitor, clap, snare, rim, hat, ohat, shaker, tamb).
- `qa_report.json`: the measurements above.
- `source/`: `lockdown_full.py` (the score), `render_full.py`, `qa_full.py`, the frozen engine (`dsp`,
  `synthcore`, `samples`, `instruments`, `parts`, `mix`, `song`, `groove`) and `hook_1_preview.py`.

Stems are not committed (size); `render_full.py --stems DIR` writes them (they are what the film's beat map
reads for its loudness envelopes).

## Rebuild

```bash
source setup/env.sh                                    # VCSL_DIR (real hats, claps, snares, tambourine)
cd episodes/covid19_2020/music/full/source
python3 render_full.py --stems /tmp/covid_stems        # ~20 s; bit-identical WAV on every run
python3 qa_full.py
```
The chorus seed was `hash(name)`, which Python randomises per process; it is now `zlib.crc32(name)`, so renders
are bit-identical (the hook previews used the old seed, so their pads can differ by a hair between rebuilds).
