# The Family That Couldn't Sleep — Original Soundtrack (V1)

**Status: delivered for review, not yet approved.** Once approved it is LOCKED (CLAUDE.md §0.2): no re-timing, re-pitching or re-arranging; only the narration duck and a gain trim.

A dark Italian **tarantella × club** track: mandolin tremolo hook, musette accordion, a violin section, tamburello and castanets in triplets over a four-on-the-floor electronic kick and a clean gliding bass, with a tuned pendulum clock woven into the percussion and distant tubular bells. No voices of any kind.

## Deliverables

| File | What |
|---|---|
| `THE_FAMILY_THAT_COULDNT_SLEEP_FINAL.wav` | the master, 48 kHz / 24-bit stereo, 65.000 s |
| `THE_FAMILY_THAT_COULDNT_SLEEP_HOOK_PREVIEW_15S.wav` | 0–15 s hook preview (house approval step) |
| `stems/TFTCS_STEM_0*.wav` | 8 stems (drums, tamburello/perc, clock, bass, mandolin, accordion, violins, bells/fx); they sum to the pre-limiter mix |
| `THE_FAMILY_THAT_COULDNT_SLEEP_BEATMAP.json` | the film's clock: beats, downbeats, triplet grid, sections, cues, freezes, ranked accents, per-layer events, every melody note, all with 60 fps frame numbers |
| `THE_FAMILY_THAT_COULDNT_SLEEP_BEATS.csv / _EVENTS.csv` | the same as spreadsheets (time, frame_60fps) |
| `THE_FAMILY_THAT_COULDNT_SLEEP_MARKERS_audacity.txt` | label track for Audacity |
| `source/` | the full generator (see Rebuild) |

## Tempo and grid

| | seconds | frames @ 60 fps |
|---|---|---|
| BPM | **136.0**, 4/4, D harmonic minor | |
| beat | 0.441176 | 26.471 |
| triplet (tarantella step, 3 per beat, 12 per bar) | 0.147059 | 8.824 |
| bar | 1.764706 | 105.882 |
| first beat / hook | 0.000 | 0 |
| kick entrance (drop) | 3.5294 | 212 |
| final hit | 61.7647 | 3706 |
| isolated final clock tick | 63.5294 | 3812 |
| file end | 65.000 | 3900 |

Beat *n* (0-based) is at `n × 0.441176 s`; downbeat of bar *k* (1-based) at `(k−1) × 1.764706 s`. 36 bars of music + the final tick. Every beat, downbeat and triplet step is listed in the BEATMAP json and BEATS.csv.

Downbeats (s): 0.000, 1.765, 3.529, 5.294, 7.059, 8.823, 10.588, 12.353, 14.118, 15.882, 17.647, 19.412, 21.177, 22.941, 24.706, 26.471, 28.235, 30.000, 31.765, 33.529, 35.294, 37.059, 38.824, 40.588, 42.353, 44.118, 45.882, 47.647, 49.412, 51.176, 52.941, 54.706, 56.471, 58.235, 60.000, 61.765, 63.529

## Structure

| Section | Time (s) | Frames | Bars | What happens |
|---|---|---|---|---|
| intro_hook | 0.000–3.529 | 0–212 | 1–2 | the signature hook on mandolin from 0.000 s, the clock ticking, room for the narrator |
| drop | 3.529–10.588 | 212–635 | 3–6 | kick, bass, mandolin, tamburello, accordion: the tarantella explodes |
| turn | 10.588–12.353 | 635–741 | 7–7 | stop-time: three tutti hits, the clock alone, a mandolin pickup |
| call_response | 12.353–22.941 | 741–1376 | 8–13 | accordion calls the hook, the violins answer; mandolin tarantella underneath |
| fill | 22.941–24.706 | 1376–1482 | 14–14 | mandolin run, toms, the clock races into the hypnotic section |
| hypnotic | 24.706–35.294 | 1482–2118 | 15–20 | the orbit (4 against 3), the hook head slipping by semitones, the clock losing its triplet: the patient's perception deteriorates |
| build | 35.294–37.059 | 2118–2224 | 21–21 | tremolo crescendo, tamburello roll, riser; a 3-tick freeze on beat 4 |
| peak | 37.059–47.647 | 2224–2859 | 22–27 | the strongest dance: drive bass, the frenzy theme, violins' lament, everything moving |
| final_hook | 47.647–60.000 | 2859–3600 | 28–34 | the signature hook returns with everything: mandolins in thirds, accordion, violins an octave up, bells, drive bass |
| resolution | 60.000–63.529 | 3600–3812 | 35–36 | a dramatic cadence Gm -> A7, the final D-minor hit, the bells ring out, one clock tick |

## The hook: "La Veglia" (the vigil)

- H1 Dm: D5 A4 D5 F5 E5 D5 C#5 D5 (3+2+1+2+1+1+1+1 triplets)
- H2 Gm: G5 D5 G5 Bb5 A5 G5 F5 E5 (same rhythm, a fourth up)
- H3 Bb-A7: F5 E5 D5 C#5 Bb4 C#5 E5 (augmented second Bb-C#)
- H4 A7-Dm: A5 G5 F5 E5 D5 C#5 D5 . A4 A4 (frenzy run + tick-tick pickup)

It appears at 0.000 intro, 3.529 drop, 12.353 call&response, 44.118 bass unison, 47.647 final return. The "wrong" note is the harmonic-minor augmented second B♭→C♯, plus a Phrygian/Neapolitan E♭ slip in the hypnotic section.

## Cue sheet (a new event every 1.8 s; every cue is a sync point)

| Time (s) | Frame | Bar.step | Music |
|---|---|---|---|
| 0.000 | 0 | 1.0 | HOOK at 0.000 s: mandolin tremolo D5 'DAAA' + first clock tick + distant bell D |
| 1.765 | 106 | 2.0 | the hook climbs a fourth (G minor), accordion 'pa-pa' answers |
| 3.088 | 185 | 2.9 | pickup: tamburello roll + violins swell on A7 into the drop |
| 3.529 | 212 | 3.0 | DROP: kick + gallop bass + tamburello + full hook (mandolin) |
| 5.294 | 318 | 4.0 | hook bar 2; castanet 'ria' on beat 4 |
| 7.059 | 424 | 5.0 | the augmented second Bb -> C#: violins join the hook |
| 8.823 | 529 | 6.0 | the frenzy run (A5 down to C#5) and the 'tick-tick' pickup A4 A4 |
| 10.588 | 635 | 7.0 | STOP-TIME: tutti hits on the hook rhythm (steps 0, 3, 5), then only the clock |
| 11.912 | 715 | 7.9 | pickup C#5 D5 E5 out of the freeze |
| 12.353 | 741 | 8.0 | CALL: accordion (musette) plays the hook; mandolin tarantella triplets underneath |
| 14.118 | 847 | 9.0 | RESPONSE: violins answer with the hook's second bar |
| 15.882 | 953 | 10.0 | accordion: the augmented second (Bb -> C#) |
| 17.647 | 1059 | 11.0 | violins: the frenzy run; distant bell |
| 19.412 | 1165 | 12.0 | accordion turns the hook toward G minor; the clock doubles to straight 8ths |
| 21.177 | 1271 | 13.0 | violins fly up to E6 over A7(b9) |
| 22.941 | 1376 | 14.0 | FILL: mandolin arpeggio run up and down A7, toms, clock in triplets |
| 24.706 | 1482 | 15.0 | HYPNOTIC: mandolin orbit (4-note cell against the triplet beat), slipping hook head on accordion |
| 26.471 | 1588 | 16.0 | PHRYGIAN SLIP: the hook head jumps up a semitone to E-flat (Neapolitan chord) |
| 28.235 | 1694 | 17.0 | back to D minor; the clock drifts into straight 8ths (2 against the band's 3) |
| 30.000 | 1800 | 18.0 | the head on a tritone (E / Bb) over C#dim7; castanets |
| 31.765 | 1906 | 19.0 | a second, faster clock joins in 16ths: time is racing |
| 33.529 | 2012 | 20.0 | A7(b9): the accordion falls (Bb A G F E C#) |
| 35.294 | 2118 | 21.0 | BUILD: mandolin + violins tremolo crescendo, accordion swell, tamburello roll, riser |
| 36.618 | 2197 | 21.9 | FREEZE: three clock ticks alone (tick-tock-tick) |
| 37.059 | 2224 | 22.0 | PEAK DROP: drive bass on every triplet, 'frenzy' theme (repeated-note tarantella), violin lament |
| 38.824 | 2329 | 23.0 | castanet rolls; the frenzy moves to G minor |
| 40.588 | 2435 | 24.0 | a second mandolin joins in thirds (the Neapolitan duet) |
| 42.353 | 2541 | 25.0 | A7: the violins climb to E6; tom fill |
| 44.118 | 2647 | 26.0 | THE BASS PLAYS THE HOOK in unison with mandolin and accordion |
| 46.765 | 2806 | 27.6 | FREEZE: half a bar of clock alone, then 'tick-tick' A4 A4 into the final hook |
| 47.647 | 2859 | 28.0 | RETURN OF THE HOOK: full band, violins an octave up, bell |
| 49.412 | 2965 | 29.0 | hook bar 2; castanet roll |
| 51.176 | 3071 | 30.0 | the augmented second with mandolins in thirds |
| 52.941 | 3176 | 31.0 | the frenzy run with the whole band |
| 54.706 | 3282 | 32.0 | hook again: distant bell, a second tamburello layer |
| 56.471 | 3388 | 33.0 | CLIMAX: the hook climbs to E6 |
| 58.235 | 3494 | 34.0 | the augmented second at full force; toms |
| 60.000 | 3600 | 35.0 | CADENCE: Bb A G F | E F C# (tremolo, hanging on the leading tone), tutti hits on every beat |
| 61.765 | 3706 | 36.0 | FINAL HIT: D minor, low bell, boom; everything rings out |
| 63.529 | 3812 | 37.0 | ONE ISOLATED CLOCK TICK (loop point) |

## Freezes (stop-time; picture: total stillness or a frozen frame)

| From–to (s) | Frames | Still sounding | Paid off at |
|---|---|---|---|
| 11.471–11.912 | 688–715 | clock, tshake, bells, fx | 11.912 |
| 36.618–37.059 | 2197–2224 | clock, fx, bells, cym | 37.059 |
| 46.765–47.647 | 2806–2859 | clock, tshake, fx, bells, cym | 47.647 |

## Strongest accents (for cuts and impacts)

| Time (s) | Frame | Type | Description |
|---|---|---|---|
| 0.000 | 0 | bell | distant bell (D4) |
| 3.529 | 212 | drop | the kick enters: the dance starts |
| 10.588 | 635 | hit | tutti stab |
| 11.029 | 662 | hit | tutti stab |
| 11.323 | 679 | hit | tutti stab |
| 11.471 | 688 | stop | freeze: the band stops, only clock, tshake, bells, fx keep going |
| 12.353 | 741 | section | call & response starts |
| 12.353 | 741 | bell | distant bell (A4) |
| 17.647 | 1059 | bell | distant bell (D5) |
| 24.706 | 1482 | section | hypnotic section |
| 24.706 | 1482 | bell | distant bell (D4) |
| 28.235 | 1694 | bell | distant bell (F4) |
| 31.765 | 1906 | bell | distant bell (G4) |
| 36.618 | 2197 | stop | freeze: the band stops, only clock, fx, bells, cym keep going |
| 37.059 | 2224 | drop | the biggest drop |
| 37.059 | 2224 | bell | distant bell (D4) |
| 40.588 | 2435 | bell | distant bell (F4) |
| 44.118 | 2647 | hook | hook in unison with the bass |
| 46.765 | 2806 | stop | freeze: the band stops, only clock, tshake, fx, bells, cym keep going |
| 47.647 | 2859 | drop | the hook returns at maximum energy |
| 47.647 | 2859 | bell | distant bell (D4) |
| 54.706 | 3282 | bell | distant bell (A4) |
| 60.000 | 3600 | section | resolution |
| 61.765 | 3706 | final | final D-minor hit |
| 61.765 | 3706 | bell | distant bell (D4) |
| 61.765 | 3706 | bell | distant bell (D5) |
| 63.529 | 3812 | final_tick | the isolated clock tick (silence around it) = the loop point |

## The clock

A tuned pendulum clock (tick = A, tock = D, with a wooden case resonance) is part of the percussion, never on top of it: on the beat in the intro, the drop and the peak; on straight 8ths from bar 12 and through the hypnotic section, where it drifts against the band's triplets (2 against 3); a second, faster clock joins in 16ths at bar 19 ("time is racing"). It is left alone in each freeze and in the last isolated tick. Stem 03_CLOCK sits about 16–22 LU under the mix (closest in the intro and the freezes).

## Measured (source/qa.py, grit_check.py, chordcheck.py)

- **−14.00 LUFS integrated, −1.20 dBTP**, sample peak −1.21 dBFS, max limiter gain reduction 1.6 dB, 65.000 s.
- Sections (LUFS): intro −18.2 (room for the narrator) · drop −14.2 · call&response −14.5 · hypnotic −14.3 · peak −13.3 · final hook −13.1 · resolution −13.6. Short-term per 2 bars after the drop: −15.1 … −13.0 (no energy losses).
- Mono fold-down −0.16 LU; phone proxy −4.35 LU.
- Beat tracker 136.0 BPM; mandolin lead pitch vs score: 47 notes, median +1 cent, none above 40 cents.
- Grit (non-tonal 1.5–10 kHz residual): **median −23.6 dB** (clean-group target ≤ −22; Yellow Fever −23.3, Vampire V1 clean −21.5). The only high window is 63 s, the deliberately isolated clock tick.
- Chord check (chroma of pitched stems vs the harmony table): median correlation 0.65; the lowest segments are melodic passing tones (the hook's D over A7), not wrong chords.
- Octave balance vs The English Sweat (−14 LUFS house master): within ±1.5 dB from 40 Hz to 5 kHz except +2.8 dB at 320 Hz and +3.5 dB at 1.3 kHz (the mandolin/accordion body; already cut 2.5 dB at 1.4 kHz on the master) and a softer top (−6 dB at 10 kHz, by design: no harsh highs).
- Ending: level before the final tick −40.8 dBFS RMS, so the tick is truly alone; the file ends on digital silence.
- `clicks.py` candidates are all intended exposed clock ticks (0.0, 11.3–11.9, 35.3, 36.8–36.9, 47.2, 63.5 s).

## Sound design and the lessons applied

- **Mandolin**: a new phase-continuous modal steel-string model (`source/tar_inst.py`), two detuned strings per course, re-excited per pick stroke; tremolo at 13.6 Hz = 6 strokes per beat, locked to the tempo. (Separately rendered strokes phase-cancelled into a choppy tremolo; the continuous model fixed it.)
- **Accordion**: additive free reeds, musette register (±13 cents), bellows swell; dry register for stabs.
- **Violins**: a 4–6 player section built on Yellow Fever's de-gritted violin, used mostly for long lines (fast note changes produced noise blobs).
- **De-grit**: Vampire Epidemic's `degrit()` (STFT harmonic/percussive median split, residual above 1.8 kHz attenuated) applied per layer: violins 16 dB ×2, violin pad 14 ×2, mandolins 10, accordion 6–8, tamburello 5. It lowered the grit median from −17.7 to −23.6 dB without touching notes or rhythm.
- **Percussion**: VCSL (CC0) tambourine strokes and rolls, frame drum, castanets (modal), solo clap, toms, suspended cymbal swells; club kick with a sub bloom; bass mono below 120 Hz and sidechained to the kick.
- No voices, chants, screams, grinding, distortion, horror drones or stingers.

## Rebuild

```bash
bash setup/setup_env.sh && source setup/env.sh        # VCSL_DIR
cd episodes/family_that_couldnt_sleep/music/source
python3 render.py .. --preview --fresh                 # WAV, preview, stems, beat map, CSVs, markers (~2 min)
python3 qa.py .. ../../../../archive/episodes/english_sweat_1528/english_sweat/THE_ENGLISH_SWEAT_FINAL.wav
python3 grit_check.py ../THE_FAMILY_THAT_COULDNT_SLEEP_FINAL.wav && python3 chordcheck.py ..
```
`song.py` is the composition (hook, harmony table, arrangement per bar), `tar_inst.py` the new instruments, `render.py` the mix, master and exports. `TFTCS_GAIN` overrides track gains (`mando=-1,clock=+2`).

