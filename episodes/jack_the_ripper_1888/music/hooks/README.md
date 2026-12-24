# JACK THE RIPPER (1888): three 15-second music previews

> **Superseded method (2026-12-24).** These three were written as closed 15-second pieces with an ending. The user has ruled that out for good: a preview is a plain cut out of a continuous track (`/CLAUDE.md`). V1 was approved and is now the opening of the whole song in `../full/`, without its last hit and fade. The export script no longer fades; the three WAV files here stay as they were delivered.

Phase 1, music only (`../../BRIEF_MUSIC.md`). **V1 was selected on 2026-12-24.**
All three are exactly 15.000 s, 48 kHz / 24-bit stereo, at the same loudness (-12.5 LUFS), so none wins by being louder. No narration.

| File | Tempo, key | The groove | The hook | Form |
|---|---|---|---|---|
| `JACK_THE_RIPPER_V1_DEVILS_VIOLIN.wav` | 134, G minor | gallop: the bass answers every kick with two quick notes and climbs G A B flat C | solo violin, one bar long: a double stroke, a drop of a tritone, a slide off it, a leap home | 4 bars, one-beat stop, 4-bar drop, last hit |
| `JACK_THE_RIPPER_V2_MIDNIGHT_IN_WHITECHAPEL.wav` | 128, A minor | four on the floor with London-garage swing, bouncing pedal bass, congas, a cab horse on wood blocks | five notes sung by real women, cut like a sampler; every bar they return a semitone lower over a floor that stays still | never stops, lifts at bar 5, loops without a seam |
| `JACK_THE_RIPPER_V3_THE_RIPPERS_DANCE.wav` | 138, F minor | a waltz with its last beat cut off (3 + 3 + 2) over a driven club kick and a street drum | a playground skip that stumbles upstairs by semitones | 2 bars, cut, 6-bar drop from 3.5 s, last waltz bar |

## The tunes (16 steps per bar)
```
V1  G - G C# - D - Bb - D - - G - Bb -  |  F# - F# C - D - A - D - - F# - A -  |  G - G Db - Eb - Bb - Eb - - G - Bb -  |  A - A Eb - F# - C - D - - [clock + one sweep up]
V2  E - - C - - E F - - E - - -         |  D# - - B - - D# E - - D# - - -      |  D - - Bb - - D Eb - - D - - -         |  C# - - A - - C# D - - C# - - -
V3  C - C - Ab - B B C - Db - C - - -   |  G - G - E - F# F# G - Ab - [CUT]    |  DROP: C C Ab B B C Db C  | G G E [bass and trombones talk back] | Eb Eb C D D Eb E Eb | Db Db Bb G G Bb Db C | ...
```
`NOTATION.txt` has every written part.

## What happens when
| | V1 | V2 | V3 |
|---|---|---|---|
| 0.00 | tune, gallop bass, clock, full drums | voices, harpsichord, bell, full groove | tune, hard kick, waltz bass |
| Turn | **6.72** everybody stops for one beat: the clock and one violin sweep | 7.03 hats stop for one beat, the bass slides up | **3.04** the blade: whip, constable's whistle, one slide up |
| Lift | **7.16** whole orchestra; the bass kicks up an octave; 8.51 and 12.09 the devil's trill | **7.50** a long high voice sinks above it all; stabs; harpsichord joins the tune | **3.48** strings at double speed; **5.87** bass and trombones answer; 10.43 trumpets take the tune |
| End | 14.33 last hit | 14.8 half a beat of air, then bar 1 again | 13.91 oom, pah, **14.35 PAH**: the missing beat |

`cues/*_BEATS.json` has every beat, kick, note and cue with its time, for the animation.

## What the study of the earlier episodes gave
Measured on Kuru V3, Tetanus, Dancing Plague and the five tracks approved in December:
- the hook starts on sample 0 and is one or two bars long, with one held note and rests the band answers;
- the kick never leaves (one-beat stops at most) and the low end between kicks stays 1.5 to 3.5 dB under it: that is the bounce;
- a strong one-beat pulse (onset autocorrelation .59 to .83).

These were taken over; no tune, bass line or drum pattern was.

## Checks (measurements, not a listening test: the machine that made these files cannot hear)
| | V1 | V2 | V3 | approved tracks |
|---|---|---|---|---|
| One-beat pulse | .70 | .66 | .76 | .59 to .83 |
| Low end between the kicks vs on them, full bars | -1.4 dB | -2.6 dB | -5.9 dB (its bass leaves the "pahs" empty on purpose) | -1.5 to -3.5 dB |
| On a small speaker (above 350 Hz) | -4.8 LU | -4.8 LU | -4.6 LU | -2.9 to -8.4 LU |
| Listener model (`ears.py`, "makes you dance" minus "background music") | -0.5 | +1.5 | -0.2 | Kuru -4.4, Tetanus -7.5, Dancing Plague -6.6, December tracks -8.0 to -0.2 |
| Lost in mono | 0.3 LU | 0.2 LU | 0.2 LU | |

The listener model also helped to set the faders, so it flatters these three: a direction finder, not proof. `qa_report.txt` has the file checks (length, loudness, peaks after AAC).

An independent reviewer read the scores twice. The first draft of V3 opened like *Ring a Ring o' Roses*, V2's long voice rubbed against its own tune, V2's drop did not lift and all three had the same form.
All of that was rewritten; the second reading found no known tune in the new material, and its last corrections are in. The comparison with known tunes is from memory, not from a database.

## Rebuild
```bash
pip install numpy scipy soundfile numba pyloudnorm
cd source && python3 render.py 1 2 3        # about 15 s, the same files except for the last 60 ms, which are no longer faded; every recording needed is in ../samples
```
`v1_devils_violin.py` `v2_midnight.py` `v3_rippers_dance.py` are the scores and mixes, `ripper.py` the players of this episode, `band.py` `tiny.py` `samp.py` `studio.py` `dsp.py` `synthcore.py` the studio
(from THE PEOPLE WHO SAW TINY HUMANS). `look.py` `ears.py` `ablate.py` `clicks.py` `grit_check.py` `qa.py` are the checks. To use notes that are not packed yet, delete `../samples/*.flac *.json` and fetch the libraries in
`../samples/README.md` first. V2 needs the CC BY credit line given there.
