# The Christmas Truce, 1914: soundtrack "Christmas Without War"

An original instrumental track that blends Christmas folk dance with cinematic EDM. It is the music for the
historical short *The Christmas Truce, 1914*. It keeps the house groove (four-on-the-floor kick with a bouncing
sidechained bass, offbeat percussion, a 3+3+2 hook doubled by pipe and fiddle, and an answer every 2–4 s) but
turns the mood from fear to warmth, wonder and nostalgia.

| | |
|---|---|
| File | `CHRISTMAS_WITHOUT_WAR_FINAL.wav`: 48 kHz / 24-bit stereo, 66.205 s (music 65.45 s plus a 0.75 s ring-out) |
| Tempo / metre / key | 132 BPM, 4/4, 16th swing 0.545, D major (the E-major "magic" bar; B minor, Gmaj7 and G minor in the farewell) |
| Grid | beat 0.4545 s · bar 1.8182 s · 16th 0.1136 s · 36 bars · bar 1 starts at sample 0 |
| Loudness | **−13.99 LUFS integrated, −1.20 dBTP**, limiter gain reduction ≤ 2.1 dB |
| Phone preview | `CHRISTMAS_WITHOUT_WAR_PREVIEW_320k.mp3` |
| Stems | `stems/CTW_STEM_01…07` (drums, percussion and sleigh, bass, lead flute and violin, bells/celesta/glock, accordion and pizzicato, orchestral strings); see `stems/STEMS_README.txt` |
| Sync data | `CHRISTMAS_WITHOUT_WAR_BEATMAP.json` (beats with frame60, downbeats, sections, 38 cues, stops, ranked accents, per-layer events, every melody note), `_BEATS.csv`, `_EVENTS.csv`, `_MARKERS_audacity.txt` |

## The hook: "The Truce Bells"
A bell-like figure: three falling notes on the 3+3+2 accents (A–F#–D, like a church peal), answered by a rising
tail. It plays in the first second (celesta) and lands on flute and recorder on the drop at 3.64 s.

| Bar | Notes | Harmony |
|---|---|---|
| A | `A5 F#5 D5 · E5 F#5-A5 B5 A5` (3+3+2 · 2+1+1+2+2) | D |
| B | `F#5 E5 D5 · B4 D5 E5~` | Gmaj7 → A |
| C | `A5 F#5 D5 · E5 F#5-A5 D6 C#6` | Bm → Bm9 |
| D ("magic") | `B5 G#5 E5 · F#5 G#5 A5~` | **E major** (II, the Lydian G#) → A |
| Closing | `B5 G5 E5 · F#5 E5 C#5 D5~` | G → A → D |
| Final | `D5 F#5 A5 → D6`: the bells turned upside down and ringing *up* | D |

## Structure and cue sheet
| Bar | Time (s) | Section | Music | Picture use |
|---|---|---|---|---|
| 1 | 0.00 | **Intro** | celesta plays the hook softly an octave up, low bell D, sleigh shimmer, string shimmer held low; about 9 LU under the groove (−23.9 LUFS) | frozen winter trenches, candles; narrator line |
| 2.3 | 2.73 | | a field drum and timpani roll grow under "…war stopped" | anticipation |
| 3 | **3.64** | **Groove A (drop)** | hook on wooden flute + recorder; kick, clap, bouncing bass, accordion "pah", sleigh bells, bell + crash | first lantern raised over the parapet |
| 5 | 7.27 | | the violins double the flute (the Dancing Plague colour, made warm) | a soldier climbs out |
| 6 | 9.09 | | **magic bar**: E major, glockenspiel | the Christmas trees lit along the trench |
| 7 | 10.91 | **Approach** | violins on the hook, rising strings counter-line, celesta arpeggios, accordion answers | soldiers walk toward each other |
| 9 | 14.55 | | a marching field drum joins; glockenspiel doubles the hook | boots in the mud, in step |
| 11 | 18.18 | | pre-chorus climbs Em–F#m–G–Asus4–A; tremolo strings, timpani | the meeting in no man's land |
| 13 | **21.82** | | **stop-time**: three tutti hits C#6–A5–E5, then a drum roll | the handshake (freeze) |
| 14 | **23.64** | **Celebration** | full chorus: flute + violins + glock 8va, 16th sleigh bells, loudest groove | gifts exchanged, laughter |
| 18 | 30.91 | | second chorus: the accordion doubles the hook (a village band), celesta 16ths | photos, food, buttons, cigarettes |
| 21.3 | 37.27 | | the hook resolves to D; field-drum fill | the ball appears |
| 22 | **38.18** | **Football reel** | violin + whistle reel (G A · F#m Bm · Em A · D A7), woodblock 3+3+2, accordion answers, toms | football in no man's land |
| 25.3 | 44.55 | | accordion bell hits, chromatic pickup E–F#–G–G# | the goal |
| 26 | 45.45 | | the hook returns over everything; the magic bar again | the celebration at its peak |
| 28 | **49.09** | **Farewell** | deceptive turn to B minor; a solo violin sings the bells slowly; the groove keeps walking, softer (−15.5 LUFS) | goodbyes, last handshakes |
| 30 | 52.73 | | Em7, the bells rise to B5 | looking back |
| 31 | 54.55 | | D/A → A (cadential 6/4): violin from D6 lifting to C#6, the emotional peak | the men return to the trenches |
| 32.3 | 57.27 | | **G → G minor** (B♭): the bittersweet last goodbye; the drum rolls back in | a lantern goes out |
| 33 | **58.18** | **Resolution** | the hook comes home: flute + violins + celesta 8va, full groove | memory / the morning after |
| 35 | 61.82 | | the last call B–G–E, falling to the leading note C#5 | the final question |
| 36 | **63.64** | | **final**: D5–F#5–A5 → D6 on flute, violins, celesta, glock; final chord and bell ring-out | payoff image; loops |

Every cue is also in the beat map (`cues`) and the Audacity markers. No gap between musical events is longer
than 3.2 s.

## Instrumentation
- **Sampled, real recordings, CC0 (VCSL):** sleigh bells, tambourine, shaker, woodblock, toms, rope-tension
  field snare, claps, crash, bell tree, tubular bells, alto and soprano recorders (the "whistle").
- **Soundfont (MuseScore General SF2, MIT licence, rendered with FluidSynth):** wooden flute, violin section,
  solo violin, glockenspiel, celesta, music box, accordion, strings/violas/celli and basses (expression
  patches driven by CC2 breath curves), tremolo strings, pizzicato, timpani.
- **Synthesised:** club kick with a long sub bloom (A1), slide/bounce bass and sub (`yf_inst.slide_bass`,
  `instruments.sub`), sidechained to the kick, mono below 120 Hz.
- **No voices of any kind**: no choirs, laughter or chants (no `voice/choir/hum/chant/breath/laugh` calls). No
  synthetic SFX.

## Narration space (0–3.6 s)
The line "Christmas, 1914… and for one night, war stopped." was test-rendered with Kokoro `bm_george` at speed
1.25–1.3 and spans about 0.12–3.2/3.5 s. The intro has no kick and no bass, the string shimmer stays low until
3.28 s, and the drop lands at 3.636 s, just after the line ends. Speech-band SNR measured before any duck:
+5.7 / +9.5 / +6.6 dB in the first three seconds. The house 3–10 dB narration duck adds to this.

## QA (final render)
| Check | Result |
|---|---|
| Loudness | −13.99 LUFS / −1.20 dBTP; section LUFS: intro −23.9, groove −15.3, approach −14.3, celebration −13.0, reel −13.2, farewell −15.5, resolution −13.4 |
| Mono fold-down | −0.63 LU |
| Phone proxy (300 Hz–8 kHz) | −17.3 LUFS |
| Octave balance | within about 0.5–5 dB of English Sweat / Kuru V3 / Yellow Fever from 40 Hz to 10 kHz; brighter than DP in the mids (the melody carries the track) |
| Lead vs the rest (0.5–4 kHz) | +7.3 dB (groove) to +2.8 dB (farewell) |
| Lead pitch vs score | 191 notes, median +0.7 cents, 99 % within 25 cents |
| Hook onsets | 238 of 238 detected, median 9.5 ms from the score |
| Grit (`grit_check.py`) | **ok**, median −21.8 dB (the violin bow noise was de-gritted per layer) |
| Harshness | >6 kHz energy 18–23 dB under the total in every section; sleigh bells low-passed at 11 kHz |
| Clicks (`clicks.py`) | the only flags are the intended kick beater; the bass-stem flags are under −60 dBFS above 6 kHz |
| Harmony audit | the remaining lead/accompaniment semitone contacts are intentional (Gmaj7 colour, chromatic pickup, the minor-iv sigh) |

## Rebuild
```bash
sudo apt-get install -y fluidsynth musescore-general-soundfont-lossless   # /usr/share/sounds/sf2/MuseScore_General_Full.sf2
bash setup/setup_env.sh && source setup/env.sh                              # VCSL samples, Python stack
cd episodes/christmas_truce_1914/music/source
python3 render.py ..            # FINAL wav + stems + beat map + CSV + markers  (~3 min; --no-stems, --fresh, --levels)
python3 qa_ctw.py ..            # loudness, sections, bands vs archived masters, pitch
python3 grit_check.py ../CHRISTMAS_WITHOUT_WAR_FINAL.wav
python3 clicks.py ../stems
```
`song.py` holds the whole score (hook phrases, harmony per bar, every track). `render.py` holds the mix (CAL
levels re kick, per-track EQ/compression/sends, de-grit, section gain automation, master EQ → glue → 4×
oversampled true-peak limiter → TPDF dither) and the exports. `sfont.py` is a cached FluidSynth renderer. TPDF
dither is random, so a rebuild is not bit-identical to this file, but it measures the same.

## Status
The user asked directly for the full final, so this was **delivered without the usual 15 s hook preview step**.
It is **not yet approved**. After approval, lock it (CLAUDE.md §0.2).
