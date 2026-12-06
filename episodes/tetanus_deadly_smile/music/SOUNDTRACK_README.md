# TETANUS — THE DEADLY SMILE · Original soundtrack

136 BPM · 4/4 · E harmonic minor · 37 bars · 65.29 s · 48 kHz / 24-bit WAV

## Deliverables (`exports/`)

| File | What it is |
|---|---|
| `TETANUS_FINAL.wav` | Full master. −12.5 LUFS integrated, loudness range 2.7 LU, true peak −1.1 dBTP |
| `TETANUS_MUSIC_ONLY.wav` | All music: fiddles, dulcimer, pizzicato, bass, drums, percussion |
| `TETANUS_SFX_STEM.wav` | Signature sound design: anvil/hammer, metal pings, gasps, teeth chatter, heartbeat, sub accents |
| `TETANUS_SYNC_MARKERS.csv` / `.json` | 580+ timestamped markers (kicks, backbeats, melody notes, hammer strikes, signature hits…) with bar/beat and 30/60 fps frame numbers |
| `TETANUS_CUE_SHEET.md` | Sections, signature-hit table, bar-by-bar arrangement map, loop and edit notes |

`MUSIC_ONLY + SFX_STEM = FINAL` to within 24-bit rounding. The master gain curve is computed from the full mix and applied identically to both stems, so the signature layer can be raised, lowered or muted in the edit without changing the music.

## Benchmark: what was taken from KURU (and what was not)

I analysed the audio of `KURU_THE_LAUGHING_DEATH_V3_FINAL_1080P60.mp4` (67.6 s):

| Property | KURU | TETANUS |
|---|---|---|
| Tempo | ~139.5 BPM | 136 BPM (brief) |
| Key | D minor (harmonic-minor C#) | **E** harmonic minor, chosen to be different |
| Hook entry | 0 s | 0 s (dulcimer), fiddle at 3.5 s |
| Groove | kick on every beat, bass on every offbeat 8th | same proven "oom-pah" dance groove |
| Kick drops | < 1 bar, rare | one beat (before the DROP) |
| Loudness | −13.0 LUFS, LRA 2.6 LU, TP −1.6 | −12.5 LUFS, LRA 2.7 LU, TP −1.1 |
| Spectrum (4–8 kHz rel.) | −24.3 dB | −24.1 dB |
| Human identity sound | laughter | gasp through clenched teeth + teeth chatter |

What made KURU's lead memorable: constant 8th-note motion, a leap followed by a stepwise fall, repeated-note stutters, a harmonic-minor leading tone, and call/answer phrases where the answer climbs higher. TETANUS uses those *principles* with a different melody, key and rhythm. KURU's hook opens with a D→B♭ leap in straight 8ths. TETANUS opens with three clenched repeated notes in a 3+3+2 rhythm.

## The hook ("Lockjaw")

```
CALL    E5 . . E5 . . E5 . B5 — — — A5 . G5 . | F#5 . G5 . F#5 . D#5 . E5 — — — [gasp > CLANG]
ANSWER  E5 . . E5 . . E5 . E6 — — — D#6 . C6 . | B5 . A5 . G5 . F#5 . E5 — — — [gasp > CLANG]
        Em                                      | B7 -> Em      (answer: C | B7 -> Em)
```

* Three clenched repeated notes (3+3+2): the locked jaw.
* A leap up: the *risus sardonicus*, a fifth in the call and an octave in the answer.
* A chromatic turn F#–G–F#–D#–E with the harmonic-minor D# as the creepy "grin".
* A deliberate gap on beat 4 of every second bar, reserved for the signature combo, so the sound design is part of the phrase rather than laid on top of it.

Candidates rejected internally: (1) a D→B♭ descending-scale hook, too close to KURU's contour; (2) a Hungarian-minor G#–A turn hook, colourful but hard to hum; (3) a straight-8ths repeated-note riff, catchy but rhythmically the same as KURU.

## Signature sound

**Gasp → anvil CLANG + sub drop**, always on the grid (beat 4 of the phrase end, or a downbeat):

* **Gasp:** a sharp inhalation through clenched teeth (trismus). A "tss" sibilant band rises as the airflow speeds up, plus throat/oral breath formants and turbulent flutter, ending in a glottal stop exactly at the hit.
* **Anvil:** modal synthesis of a steel block, with 8 inharmonic partials **tuned to E6** so the metal is pitched into the key. It has hammer-face contact noise and a mass thud.
* **Sub drop:** E2 → E1 pitch drop, saturated so it reads on phone speakers.

Supporting identity elements, all used as instruments on the 16th grid:

* **Blacksmith rebound "tink-tink":** the light hammer bouncing on the anvil horn (tuned to B6, the fifth).
* **Clean metal pings:** a small steel plate struck on every "grin" leap of the hook in the DROP.
* **Teeth chatter:** dry enamel ticks at the 32nd-note rate (~18 Hz, the real rate of chattering teeth). Used 6 times only.
* **Heartbeat:** lub-dub at 68 BPM, exactly half tempo, so it locks to the groove.

## Production methods

* **Fiddle:** additive bowed-string synthesis (sawtooth spectrum with a bow-position comb). Per-note pitch scoops, legato glides, delayed vibrato (5.7 Hz), pitch jitter, bow-pressure brightness and rosin/attack noise. Eight articulations (marcato, spiccato, détaché, legato, accent, tremolo, grace notes, double stops). Convolved with a synthetic violin body (explicit A0/B1 modes plus about 70 random wood modes, bridge hill at 2.8 kHz).
* **Hammered dulcimer:** 3-string courses (±1.5 cent), extended Karplus-Strong with hammer-pulse excitation, strike-position comb and a soundboard body response.
* **Pizzicato (violin and cello):** Karplus-Strong with soft finger excitation through the body responses.
* **Bass:** PolyBLEP saws + sub sine, filter envelope, saturation, 9 dB sidechain to the kick. Offbeat "oom-pah" in the groove, rolling 16ths in CLENCH and the DROP.
* **Drums:** a tuned kick ending at G1, layered clap + frame drum, metallic 808-style hats, a shaker, a tambourine with individually scattered jingles, and a modal cymbal.
* **Mix:** synthetic frequency-dependent hall (1.7 s) and room (0.55 s) convolution reverbs, sidechained returns, a mono low end below 120 Hz, and high percussion thinned during each gasp so the breath reads.
* **Master:** gentle glue compression (max 1.1 dB), then a 4× oversampled look-ahead limiter with a −1.2 dB ceiling that detects on the full mix and both stems.

## Rebuild

```bash
pip install numpy scipy numba soundfile pyloudnorm
cd tetanus/src && python3 render.py && python3 cue_sheet.py
```

Fully deterministic (fixed seeds): the same code renders the same files. The score lives in `src/score.py`. Change a phrase or a mix level, then re-render (~30 s).
