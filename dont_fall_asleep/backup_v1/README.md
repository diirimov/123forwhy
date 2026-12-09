# DON'T FALL ASLEEP: original soundtrack

An original dark dance song for the animated short about the sleeping sickness of **Kalachi, Kazakhstan (2013)**.
A music-box lullaby that wants you to sleep, a dombra that keeps you dancing, and clocks that never stop ticking.
It was written as a song first, so it works on its own, and it gives the animator something to hit every 1.8–2.6 s.

**Music only.** The animation will not be started until this soundtrack is approved.

| File | What it is |
|---|---|
| `DON'T_FALL_ASLEEP_FINAL.wav` | 48 kHz / 24-bit stereo, **63.529 s** (exactly 36 bars). **-13.0 LUFS** integrated, **-1.2 dBTP** true peak, no clipping. Loops seamlessly. |
| `stems/DFA_STEM_0x_*.wav` | 9 stems, 48 kHz / 24-bit, same length. They **sum to the master** (residual −36 dB) and none clips. |
| `DON'T_FALL_ASLEEP_BEATMAP.json` | All the sync data: BPM, 144 beats (with section and energy), 36 downbeats, 6 sections, 38 cues, accents, the stop, every event time, and every hook note. |
| `DON'T_FALL_ASLEEP_BEATS.csv` | One row per beat: time, bar, beat, downbeat, section, energy 0–1. |
| `DON'T_FALL_ASLEEP_EVENTS.csv` | One row per sync event (kick, clap, clock tick, clock strike, impact, fill, crash, reversed tine, hook note…), with bar and beat position. |
| `DON'T_FALL_ASLEEP_MARKERS_audacity.txt` | A label track with sections, cues and accents (Audacity: File › Import › Labels). |
| `DON'T_FALL_ASLEEP_ARRANGEMENT.mid` | **Editable score**: every note and hit the renderer played, one MIDI track per part (music box, dream music box, lead dombra, rhythm dombra, bass, harp, glockenspiel, vibraphone, ocarina, plus four GM percussion tracks), 136 BPM, with section markers. |
| `source/` | **The complete music source**: score, instruments, mix, master, exports, QA (see "Rebuilding" below). |
| `qa_report.txt` | The final QA run (loudness, sections, stem balance, tonal balance, mono, loop seam, clicks, beat tracking, hook pitch check). |

**136 BPM · 4/4 · D minor** · beat = 0.4412 s · bar = 1.7647 s · drop at **3.529 s**

## The hook: "the lullaby chant"

The grid below is in 16th notes. Every bar has the same rhythm, **3+3+2 | 3+3+2**, so the hook rocks like a cradle against a straight four-on-the-floor kick.

```
H1  Dm   A5 . . F5 . . Bb5 . | A5 . . F5 . . D5  .     sol-mi-la-sol-mi: the universal sing-song chant
H2  A7   G5 . . E5 . . A5  . | G5 . . E5 . . C#5 .     ...the same chant, one step lower
H3  Bb   F5 . . D5 . . G5  . | F5 . . D5 . . Bb4 .     ...lower again: sinking into sleep
H4  A7   E5 . . F5 . . G5  . | A5 . B5 C#6 D6 - - -    THE JOLT: a melodic-minor run that lands D6 a beat early: wake up!
```

- **Why it sticks.** The first two bars are a playground sing-song that everybody already "knows" the shape of. Each bar repeats it one step lower, so the listener can predict it, and the brain loves that. Then the jolt breaks the pattern with a fast, bright run.
- **Joyful and disturbing at once.** The joy comes from the sing-song itself and from the jolt's B natural and C♯, which sound almost major. The disturbance comes from the chant sinking a step every bar, in minor, on a slightly out-of-tune music box (every tine has its own fixed detune of a few cents).
- **How it develops.** The hook is never just looped:
  - **Dream:** the same notes over **B♭maj7** and C turn sweet.
  - **Falling asleep:** the jolt descends instead (A–G–F–E–D–C♯).
  - **Deep dream:** the dombra takes the lullaby low, then it bends into a **Neapolitan E♭**.
  - **Return:** it is played together with the gallop counter-melody.
  - **Finale:** the chant runs in double-time 16ths, and the last jolt rises in even 8ths to D6.
- **The second tune, "the gallop" (21.18 s).** A dombra horse-gallop figure (*da-di-di* on every beat: 16th steps 0, 2, 3) over Gm–Dm–B♭–A7. The music box answers it in the gap on beat 4. In the return the gallop becomes the **counter-melody** under the hook, so both tunes play at once.

## The band

| Role | Instruments |
|---|---|
| Lullaby (lead) | **Music box.** A steel-comb tine model: cantilever mode ratios 1 : 6.27 : 17.5, a pin lift instead of a click, a small wooden box, a fixed per-tine detune, and repeated pins on held notes the way a real cylinder plays them. Its energy stays under ~7 kHz. A warped "dream" copy has tape wow. |
| Dombra | **Kazakh dombra** as a physical model. It has two gut/nylon strings tuned **D3–A3**, and each string is a digital waveguide that runs for the whole song, so strings keep ringing, a re-struck string is really re-struck, and fret changes slide. It also models: dual polarisation, pluck position, the finger spread of a strum (down-stroke bottom string first, up-stroke top first), and a pear-shaped wooden body. The playing (*kagys*) alternates down and up strokes. The lead dombra doubles the hook an octave below and plays the gallop and the counter-gallop. The rhythm dombra plays open-fifth gallops, 3+3+2 strums, muted off-beat chops and dream tremolo, in two takes panned wide. |
| Clocks | The **ticking clocks are the groove's hi-hats**. A *tock* sits on the beat and a *tick* on the off-beat (a pendulum). In other places they become 16ths (tick plus pocket watch). In the dream they become a polyrhythm: a pocket watch in dotted 8ths and a mantel clock in half notes against the 4/4. A deep **clock strike** (tubular bell + timpani + sub impact) marks the drop, the dream, the return, the finale and the ending. |
| Groove | A punchy synthesised kick (four-on-the-floor), real claps on 2 and 4 (doubled, plus a snare layer later), and a bouncy slide bass with octave jumps and a pure sub (mono below 120 Hz). Percussion: *dabyl* frame drum in 3+3+2, darbuka gallop, shaker, sleigh-bell jingles (*asatayak*), tambourine, toms and cymbal swells. |
| Colour | Folk harp (an octave under the hook, arpeggios), soft glockenspiel sparkle, vibraphone with tremolo (dream), ocarina as a steppe flute (deep dream, descant), reversed music-box tines that breathe into bars, and a low cold steppe wind far in the background. |

There are no voices of any kind: no robotic voices, screams, whispers or breathing. There is also no metallic grinding, no horror drone and no empty breakdown. The only stop lasts two beats (41.47 s): the kick, the clocks, the snare roll and a music-box spin-up keep going through it. Samples come from VCSL (CC0); everything else is our own synthesis.

## Structure

| Time (s) | Bars | Section | Description |
|---|---|---|---|
| 0.000–3.529 | 1–2 | **intro_lullaby** | the music-box lullaby at 0.000 s, ticking clocks, a soft dombra pulse; space for the spoken line; drum pickup into the drop at 3.529 s |
| 3.529–14.118 | 3–8 | **groove** | the drop: four-on-the-floor, clocks as hi-hats, bouncy bass; the hook on dombra + music box; then the dombra answer riff |
| 14.118–28.235 | 9–16 | **variations** | the hook with counter-melodies (dombra counter-gallop, harp, glockenspiel), stronger percussion (darbuka, snare), then the second tune: THE GALLOP |
| 28.235–42.353 | 17–24 | **dream** | falling asleep without stopping: the same lullaby turns B-flat major-7 (the dream), the music box warps (tape wow), vibraphone tremolo, reversed tines, clocks tick at three different speeds; the kick never stops |
| 42.353–56.471 | 25–32 | **return** | WAKE UP: the hook returns with everything -- music box + dombra unison + harp + glockenspiel, rhythm dombra, darbuka, tambourine; then the hook and the gallop together |
| 56.471–63.529 | 33–36 | **finale** | explosive final variation: the chant in double-time 16ths on music box + dombra, the jolt in even 8ths to D6, the last strike; the last bar hands the lullaby back to bar 1 |

## Cue sheet (a new event every 1.8–2.6 s)

| Time (s) | Bar | Cue |
|---|---|---|
| 0.000 | 1 | HOOK at 0.000 s: music box A5-F5-Bb5 | A5-F5-D5 (the lullaby chant); clock strikes; clocks tick |
| 0.441 | 1 | soft dombra gallop on open fifths under the music box |
| 1.765 | 2 | the chant one step lower (G5-E5-A5 | G5-E5-C#5); a muffled kick pulse starts |
| 2.647 | 2 | PICKUP: frame-drum gallop + snare roll + reversed music box into the drop |
| 3.529 | 3 | DROP at 3.529 s: kick + bouncy bass + clap; dombra and music box play the hook together |
| 5.294 | 4 | hook bar 2 (A7): the chant sinks a step |
| 7.059 | 5 | the frame drum (dabyl) joins in 3+3+2; hook sinks again (Bb) |
| 8.823 | 6 | THE JOLT: melodic-minor run E-F-G-A-B-C# up to D6, landing a beat early |
| 10.588 | 7 | DOMBRA ANSWER RIFF (kagys strumming): D-G-Bb | G-F-D over Gm; music box answers D6-Bb5 |
| 13.235 | 8 | riff climbs A-C#-E over A7; music box answers; tom fill into the next section |
| 14.118 | 9 | VARIATIONS: hook on music box + glockenspiel sparkle; the dombra switches to the counter-gallop; darbuka joins |
| 15.882 | 10 | harp doubles the chant an octave below; bass gallops |
| 17.647 | 11 | glockenspiel sparkles on the music box |
| 19.412 | 12 | the jolt again, with the counter-gallop climbing A-B-C# to D |
| 21.177 | 13 | SECOND TUNE 'THE GALLOP' on the lead dombra (da-di-di horse rhythm); music box answers each bar |
| 22.941 | 14 | gallop bar 2 (Dm); the music box answers F5-D6 |
| 24.706 | 15 | the clocks double to 16ths (tick + pocket watch) |
| 26.471 | 16 | gallop climbs over A7; tom fill; the clocks speed up... |
| 28.235 | 17 | THE DREAM at 28.235 s: same chant notes over Bbmaj7 (now sweet), the music box warps; vibraphone tremolo; the clock strikes low |
| 30.000 | 18 | C major: the dream brightens; reversed tines breathe into every bar |
| 31.765 | 19 | a pocket watch (dotted 8ths) and a mantel clock (half notes) tick against the beat |
| 33.529 | 20 | the chant falls asleep instead of jolting: A-G-F-E-D-C# |
| 35.294 | 21 | DEEP DREAM: the dombra takes the lullaby, low; the ocarina (steppe flute) floats above |
| 37.059 | 22 | Gm7: the pocket watch and the 16th clocks overlap |
| 38.824 | 23 | E-flat major (Neapolitan): the darkest, most surreal chord; snare joins the clap |
| 40.588 | 24 | A7b9 build: snare roll, riser, the clocks race; at beat 3 everything stops except the kick and the clocks... |
| 42.353 | 25 | RETURN at 42.353 s: the hook on music box + dombra + harp + glockenspiel; full percussion |
| 44.118 | 26 | rhythm dombra gallops on open fifths under the hook |
| 45.882 | 27 | glockenspiel + harp shimmer on the sinking chant |
| 47.647 | 28 | the jolt (D6) with the whole band |
| 49.412 | 29 | BOTH TUNES AT ONCE: music box sings the hook, the dombra gallops the counter-melody, ocarina descant |
| 51.176 | 30 | pocket-watch 16ths, sleigh-bell jingles (asatayak) |
| 52.941 | 31 | the counter-gallop rises Bb-A-G |
| 54.706 | 32 | the jolt climbs into the finale; snare roll + riser |
| 56.471 | 33 | FINALE at 56.471 s: the chant in double-time 16ths (music box + dombra + glockenspiel) |
| 58.235 | 34 | B-flat: the sinking chant in 16ths |
| 60.000 | 35 | THE LAST JOLT: E-F-G-A-B-C# in 8ths up to D6 with the whole band |
| 61.765 | 36 | ENDING at 61.765 s: D-minor strike; the kick fades to a muffled pulse; the music box plays A-G-E-C# -> loops into the hook at 0.000 s |

### Repeating sync points

The exact times of all of these are in `DON'T_FALL_ASLEEP_EVENTS.csv`.

| Event | Count |
|---|---|
| `clap` | 67 |
| `clock_strike` | 6 |
| `clock_tick` | 454 |
| `crash` | 7 |
| `fill` | 5 |
| `frame_bar` | 32 |
| `gallop_bar` | 4 |
| `hook_note` | 176 |
| `impact` | 5 |
| `kick` | 138 |
| `reverse_tine` | 8 |
| `riser` | 2 |
| `snare_roll` | 4 |
| `swell` | 3 |

Loop: cut at **63.529 s** and jump to 0.000. The ending's D-minor strike lands at 61.765 s. The music box's A–G–E–C♯ pickup (62.647 s) then leads straight back into the hook. Reverb tails are folded onto the start, so the seam is click-free.

## Mix and master

- **Loudness.** -13.0 LUFS integrated, -1.2 dBTP true peak, and at most ~1.5 dB of limiter gain reduction.
- **Section loudness.** Intro −16.3 (room for the spoken line), groove −13.0, variations −12.8, dream −13.9, return −12.4, finale −12.2 LUFS.
- **Tonal balance.** It sits between the approved KURU V3 and THE POSSESSED NUNS: low end like KURU, a bit more presence (2–5 kHz), and a softer top than NUNS.
- **Translation.** The low end is mono below 120 Hz, and the mono fold-down loses only 0.2 LU. The beat tracker locks on the downbeats in the full mix and in a phone-speaker band (350 Hz–9 kHz).
- **Stems.** Each stem has its own reverb and goes through the master's EQ, mono-bass and glue compressor, all keyed from the full mix, at the master's gain. Summed at unity they *are* the master before the last limiter.

## Rebuilding

```bash
pip install numpy scipy soundfile numba librosa pyloudnorm mido
git clone --filter=blob:none --sparse https://github.com/sgossner/VCSL.git   # samples (CC0); set VCSL_DIR to it
cd dont_fall_asleep/source && VCSL_DIR=/path/to/VCSL python3 render.py .. && python3 qa.py ..
```

The render takes about 1.5 min. These are the files:

- `song.py` is the score and arrangement. Every motif, harmony, section and cue lives here.
- `dfa_inst.py` holds this track's instruments: dombra, music box, clocks, wind, impact and mallets.
- `instruments.py`, `yf_inst.py` and `dsp.py` are the shared engine from YELLOW FEVER / THE ENGLISH SWEAT: kick, slide bass, harp, ocarina, riser, filters, reverbs and dynamics.
- `render.py` handles the mix, master, stems and exports.
- `export_midi.py` writes the MIDI score.
- `qa.py` runs the checks.

The arrangement is cached by a hash of the source, so delete the cache or pass `--fresh` to force a full re-render.
