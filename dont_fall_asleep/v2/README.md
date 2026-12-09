# DON'T FALL ASLEEP — V2 ("Kazakh ethno dance / dark steppe rave")

A soundtrack for the animated short about the Kalachi sleeping sickness (Kazakhstan, 2013).
**Music only.** No animation has been started.

V2 was rebuilt from scratch after V1 was rejected. The melody, rhythms, harmony, arrangement and sound are all new.
There is no music box, no clock ticks, and no lullaby. The only thing reused is the dombra's
string-loop physics core; it now plays in tökpe style, with stroke noise, chops and flicks. V1 is kept unchanged in [`../backup_v1/`](../backup_v1/).

| | |
|---|---|
| File | `DON'T_FALL_ASLEEP_V2.wav`: 48 kHz, 24-bit, stereo |
| Length | 64.63 s (37 bars of music end at 63.43 s; the final D hits at 62.79 s and rings out) |
| Tempo | 140 BPM, 4/4. Beat = 0.4286 s, bar = 1.7143 s, 16th = 0.1071 s. The first beat is at 0.000 s |
| Key | D minor pentatonic (D F G A C) over the dombra's open-D drone. The bass moves D, B♭, C, F. There is no C♯ and no augmented second |
| Loudness | -12.99 LUFS integrated, -1.2 dBTP true peak |

## The hook: "Oyan!" ("Wake up!")

The hook is played on the dombra's top string, with the open D string droning underneath.

```
16th step:      0   1   2   3   4   5   6   7   8   9   10  11  12  13  14  15
A1 (call)       D4> D4  D4  A4> A4  x   G4  F4. G4> G4. D4  x   F4  G4. A4> A4.
A2 (answer)     D4> D4  D4  C5> C5  x   A4  G4. A4> G4. F4  G4. D4> D4. x   C4
A3 (higher)     D4> D4  D4  D5> D5  x   C5  A4. C5> A4. G4  x   A4  C5. D5> C5.
A4 (falling)    A4> G4  F4  G4> G4  x   F4  E4. D4> D4. D4  x  ^D4> x  ^D4> C4
                > accent   . ghost stroke   x palm chop   ^ kagys flick (two fast strokes before the note)
```

The dombra strikes three times on the drone note. Then it leaps up, a 16th early (on step 3). The leap is
a fifth to A in the call, a seventh to C in the answer, and an octave to D5 in the higher call. The melody
then falls back through the pentatonic. That accent rhythm (0 · · 3 · · · · 8) never changes, so the hook
stays recognisable. The notes after the leap keep changing, so it keeps developing:

| Where | How the hook changes |
|---|---|
| Intro | The hook alone |
| Groove | The full four-bar period, doubled an octave higher by the prima dombra from bar 7 |
| Variations | Kagys flicks; "Agyn" bariolage runs; stop-hits |
| Call and response | Split between dombra and kobyz |
| Return | In octaves, with the kobyz counter-line |
| Finale | Flicks on every accent, the torrent runs, and a last call |

### Choosing the hook

Three dombra hooks were written and rendered side by side. They are in [`hook_candidates/`](hook_candidates/)
as 4-bar previews, and [`source/hooks.py`](source/hooks.py) renders and measures them.

```
[A] Oyan! (repeated drone strokes + early leap)
   distinct_pitches                     6
   range_semitones                      12
   max_leap                             10
   mean_interval                        2.3
   stepwise_share                       0.74
   accents                              8
   syncopation                          1.88
   accent_rhythm_shared_by_both_bars    0.6
   accent_contour                       D4 A4 G4 A4 D4 C5 A4 D4
   chops                                4
   open_drone_strokes                   0
   dombra spectral centroid (Hz)        1021

[B] Tort ayaq (quartal leaps)
   distinct_pitches                     5
   range_semitones                      10
   max_leap                             7
   mean_interval                        4.3
   stepwise_share                       0.26
   accents                              8
   syncopation                          2.25
   accent_rhythm_shared_by_both_bars    1.0
   accent_contour                       D4 A4 D4 A4 D4 A4 A4 G4
   chops                                4
   open_drone_strokes                   0
   dombra spectral centroid (Hz)        964

[C] Agyn (bariolage run)
   distinct_pitches                     6
   range_semitones                      12
   max_leap                             5
   mean_interval                        2.47
   stepwise_share                       0.67
   accents                              8
   syncopation                          1.25
   accent_rhythm_shared_by_both_bars    1.0
   accent_contour                       D5 A4 A4 F4 G4 C5 C5 G4
   chops                                0
   open_drone_strokes                   16
   dombra spectral centroid (Hz)        963
```

- **A "Oyan!" was chosen.**
  - It is the only candidate with a real melodic peak: a 10-semitone leap on a syncopated accent.
  - Its accent rhythm is partly shared between the two bars (0.6). That gives repetition with variation.
  - It uses palm chops, which give the groove its tökpe bite.
  - It has the widest accent contour (D–A–G–A–D–C–A–D), so it sings.
- **B "Tort ayaq" (quartal leaps)** repeats D–A–D–A. It has the highest syncopation but is the least
  melodic (only 26 % stepwise motion). It was the closest to a generic riff. Its gallop of fourths now lives
  in the rhythm dombras.
- **C "Agyn" (bariolage run)** is the most virtuosic but the least syncopated (1.25). It has no space and no
  chops, so it works as development material rather than as a hook. It is used for the fast variations
  (bars 11–12) and the finale torrent (bar 35).

I cannot listen to audio. The choice is a composer's judgement backed by these measurements. Please play the
three previews and tell me if B or C grabs you more. The arrangement can be rebuilt around another hook.

## Instruments (all synthesised or CC0-sampled, see `source/kz_inst.py`)

| Part | What it is |
|---|---|
| **Dombra** (lead) | A tökpe-style two-string dombra, tuned D3–G3 (a fourth). It is a waveguide physical model with one string loop per string for the whole song, so strings really ring, get re-struck and get muted. Every 16th is a stroke: down on even steps, up on odd steps. The nail brushing the strings is audible as a "tsk", louder on accents. Palm chops add a wooden knock. Kagys flicks (two strokes 22 ms apart) lead into accents. |
| **Prima dombra** | The smaller, higher dombra of the Kazakh folk orchestra, tuned D4–G4. It doubles the hook an octave up from bar 7. |
| **Rhythm dombras** | Two takes, panned left and right, strumming drone dyads: horse-gallop (da–di-di), chop and drive patterns. |
| **Kobyz** (qyl-qobyz) | An additive model, deliberately with **no bowed-friction model, so it has no rosin grit or scrape**. A harmonic series is shaped by skin-and-bowl formants. Notes scoop in and slide between pitches, with a slow, wide vibrato. Its overtones "whistle" on the high answers, and the second string drones softly. Nothing in it sits above about 6 kHz. |
| **Dauylpaz** | A kettle drum, modelled as leather over a cauldron: kettle-drum mode ratios, a pitch drop when struck, and a stick click. It plays low (centre) and edge (high) strokes in signal, gallop, drive and war patterns, plus rolls. |
| **Dangyra / asatayak** | A frame drum (VCSL samples), and the jingling rings of a shaman's staff (sleigh bells plus tambourine) on the off-beats. |
| **Shankobyz** (jaw harp) | A lamella buzzing on low D. A sharp "mouth" resonance picks harmonics 3, 4, 6 and 8 (A, D, A, D), so it only sings the drone's own notes. It is a quiet rhythmic texture. |
| **Modern drums** | A four-on-the-floor kick, which is the loudest element in the mix. Claps on 2 and 4 (doubled by snare from the return on), off-beat open hats, and 16th hats in the busy sections. |
| **Bass** | A plucky slide bass on the off-beat 8ths: bounce, push, gallop and drive patterns, with octave pops and slides. It is low-passed at 1.6 kHz, cut at 250–480 Hz, and ducked hard by the kick. In the dombra's band (250 Hz–4 kHz) it sits about 15–16 dB below the dombra, so it never masks it. |
| **Atmosphere** | Gusting steppe wind, a sub boom on the drops, risers and cymbal swells. |

## Sections

| Time | Bars | Name | What happens |
|---|---|---|---|
| 0.00–3.43 s | 1–2 | `intro_hook` | The dombra plays the 'Oyan!' hook from the very first stroke, with the dauylpaz kettle drum on its accents and wind behind it.  A dauylpaz roll and a riser lead into the drop at 3.43 s. |
| 3.43–13.71 s | 3–8 | `groove` | The drop: four-on-the-floor kick, claps, off-beat open hats and a bouncing off-beat bass. The dauylpaz plays a gallop, the rhythm dombras strum left and right, and the hook runs a 4-bar period (call, answer, higher call, falling answer). |
| 13.71–27.43 s | 9–16 | `variations` | Faster melodic variations: the hook with kagys flicks on its accents, then 'Agyn' bariolage runs that alternate with the open D string, then stop-hits (the band stabs and leaves gaps while the kick and dauylpaz keep going), then runs up the neck. |
| 27.43–41.14 s | 17–24 | `call_response` | Dombra and kobyz in call and response over uninterrupted drums.  Each instrument takes a whole bar for the first four bars, then half bars; in the last two bars they overlap and meet in unison.  The kobyz scoops and slides, and its overtones 'whistle' on the high answers. |
| 41.14–54.86 s | 25–32 | `return` | The hook returns with more instruments: main and prima dombras in octaves, the rhythm dombras, and the kobyz playing a long sliding counter-line beneath.  The dauylpaz plays its war pattern, the hats play 16ths, and claps are doubled by snare. |
| 54.86–63.43 s | 33–37 | `finale` | The explosive final dombra performance: the hook with flicks in octaves, then the fastest bariolage runs with kagys flicks on the accents, then the hook's last call and a tutti ending on D.  The dauylpaz plays its war pattern and rolls throughout. |

## Cue sheet (a new idea at least every 3.43 s)

| Time (s) | Bar | Cue |
|---|---|---|
| 0.000 | 1 | first dombra stroke (D-D-D, then the leap to A at 0.32 s); dauylpaz on the accents |
| 3.429 | 3 | DROP - kick, bass, claps, hats, dauylpaz gallop all in |
| 5.143 | 4 | answer bar - dauylpaz pickup (steps 12-15), rhythm dombras flick into the higher call |
| 6.857 | 5 | higher call (the leap goes to D5); shaker, asatayak jingles and the jaw harp come in |
| 10.286 | 7 | the prima dombra doubles the hook an octave up; the bass switches to the 'push' pattern |
| 13.714 | 9 | VARIATIONS - the hook with kagys flicks; closed 16th hats |
| 15.429 | 10 | the dangyra frame drum enters; a first distant kobyz cry (D5 sliding to C5) |
| 17.143 | 11 | 'Agyn' - bariolage runs (top-string notes alternating with the open D) |
| 18.857 | 12 | the run turns upward; shaker 16ths join |
| 20.571 | 13 | STOP-HITS - band stabs on steps 0/3/6 (D), gap, the dombra alone; kick never stops |
| 24.000 | 15 | runs up the neck (D4 -> G5) into the call-and-response |
| 27.429 | 17 | CALL - dombra (bar 17) / ANSWER - kobyz (bar 18) ... |
| 29.143 | 18 | kobyz answers - A4, slides up to C5, falls to G4 |
| 32.571 | 20 | kobyz answers higher - D5 with the overtone 'whistle' |
| 34.286 | 21 | the exchange speeds up - half-bar calls and answers |
| 37.714 | 23 | kobyz holds a high D5 while the dombra runs underneath; they meet in unison |
| 41.143 | 25 | RETURN - the hook in octaves (dombra + prima), kobyz counter-line, full drums |
| 44.357 | 26 | a two-step breath - the band stops, the dombra flicks alone |
| 44.571 | 27 | the kobyz counter-line drops to F4; the dauylpaz alternates war/gallop patterns |
| 48.000 | 29 | the hook with kagys flicks on every accent; the kobyz rises |
| 54.857 | 33 | FINALE - full power: flicked hook in octaves, dauylpaz war pattern |
| 58.286 | 35 | the torrent - bariolage runs up and down the neck, kobyz cry above |
| 61.714 | 37 | ENDING - tutti hit on D, the dombra's last 'Oyan!' tag, final strike at 62.786 s |

Every accent, kick, clap, dauylpaz stroke, chop, kobyz note and hook note is also in
`DON'T_FALL_ASLEEP_V2_EVENTS.csv` and `DON'T_FALL_ASLEEP_V2_BEATMAP.json`.

## Files

| File | Contents |
|---|---|
| `DON'T_FALL_ASLEEP_V2.wav` | The master |
| `stems_v2/DFA_V2_STEM_01..08_*.wav` | Drums, Kazakh percussion, bass, dombra lead (main + prima), dombra rhythm, kobyz, shankobyz, FX + wind. Each stem has its own reverb and the master's EQ and glue. They sum to the master within -40.9 dB |
| `DON'T_FALL_ASLEEP_V2_BEATMAP.json` | For animation: beats with energy, downbeats, sections, cues, stops, accents, events and melody |
| `DON'T_FALL_ASLEEP_V2_BEATS.csv` / `_EVENTS.csv` | The same data as spreadsheets |
| `DON'T_FALL_ASLEEP_V2_MARKERS_audacity.txt` | A label track (Audacity: File › Import › Labels) |
| `DON'T_FALL_ASLEEP_V2_ARRANGEMENT.mid` | Every note and hit at 140 BPM, one track per part, with GM drums on channel 10 |
| `hook_candidates/HOOK_A/B/C.wav` | The three hook previews |
| `qa_report_v2.txt` | Technical QA (summary below) |
| `source/` | The complete editable source. `song_v2.py` holds the score: the hooks are text tokens and the arrangement is plain function calls. `kz_inst.py` holds the instruments, `render_v2.py` the mix, master and exports, `qa_v2.py` the checks and `hooks.py` the hook comparison |

Rebuild everything:

```bash
cd source && python3 render_v2.py .. --fresh && python3 qa_v2.py ..
```

This needs numpy, scipy, numba, soundfile, mido, pyloudnorm and librosa, plus the CC0 VCSL sample library in
`$VCSL_DIR`.

## QA summary

- **Loudness and peaks:** −12.99 LUFS integrated and −1.20 dBTP. No samples reach −0.5 dBFS. The limiter
  takes off at most 1.5 dB of gain. The stem peaks are ≤ −1.0 dBFS.
- **Beat:** a beat tracker puts 97 % of its beats on the grid's beats (96 % through a phone-speaker band-pass).
  The kick drives the pulse.
- **Masking:** the bass sits 14.6–16 dB below the dombra in the dombra's band.
- **Harshness:** energy at 2.5–6 kHz is 6.2 dB below 0.3–2.5 kHz. The kobyz has nothing above about 6 kHz.
- **Mono:** folding to mono costs −0.37 LU.
- **Changes:** the longest stretch without a new idea is 3.43 s (2 bars).
- **Pitch check:** 140 of 144 accented dombra hook notes are found at the scored pitch. The 4 misses are the
  analyser catching the drone's harmonics, not wrong notes.

## Research (what the music borrows, and what it doesn't)

- **Tökpe vs. shertpe:** the dombra has two schools. Western *tökpe* strikes both strings at once with fast,
  alternating down and up strokes. It is energetic and percussive, the Kurmangazy tradition, and that is the
  style this track's dombra plays. Eastern *shertpe* plucks single strings and is more lyrical. Sources:
  [Wikipedia: Dombra](https://en.wikipedia.org/wiki/Dombra),
  [about-kazakhstan.com: Dombra](https://about-kazakhstan.com/dombra/).
- **Kuy:** an instrumental piece that tells a story, built on the dombra's drone. The track uses kuy-like
  repeated-note figures, runs that alternate with the open string, and kagys stroke ornaments. It doesn't quote
  any existing kuy. Sources: [Wikipedia: Kui (music)](https://en.wikipedia.org/wiki/Kui_(music)),
  [Atlantis Press: dombra performance study](https://www.atlantis-press.com/article/125923491.pdf).
- **Kobyz:** horsehair strings and no fingerboard. The player stops the strings in the air, and bow pressure
  shapes the overtones. The model uses this for its slides and overtone "whistle".
  Source: [Wikipedia: Kobyz](https://en.wikipedia.org/wiki/Kobyz).
- **Dauylpaz:** a signal and war kettle drum with leather over a bowl, struck with a stick. Sources:
  [Wikipedia: Dauylpaz](https://en.wikipedia.org/wiki/Dauylpaz),
  [Qazaqconcert: Dauylpaz](https://qazaqconcert.kz/en/artist/dauylpaz).
- **General background:** [Wikipedia: Music of Kazakhstan](https://en.wikipedia.org/wiki/Music_of_Kazakhstan).
- **Deliberately avoided:**
  - The augmented second and the Hijaz/Phrygian-dominant colour (Arabic and Turkish)
  - The harmonic-minor C♯ leading tone and the Andalusian cadence
  - Slavic and medieval modal clichés
  - Music boxes, lullabies, voices, screams, metallic grinding and long breakdowns
