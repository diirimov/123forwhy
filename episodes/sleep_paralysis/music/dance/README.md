# SLEEP PARALYSIS: three replacement soundtrack concepts (20 s previews)

**Status: waiting for the user's selection.** The film and the current soundtrack are unchanged. No full track until a concept is picked.

| File | BPM, key, swing | Signature melody | Groove | Development in 20 s |
|---|---|---|---|---|
| `SLEEP_PARALYSIS_D1_NIGHTMARE_GROOVE.wav` | 136, C# minor, .54 | plucked: a fixed head (C# E D# C#) whose tail turns somewhere new each bar; a real sung "ooh ooh" answers | rubber bass bouncing in octaves and sevenths, congas, offbeat stabs | answer theme + darbuka 7.1 s; half-bar hole 13.2 s; drop 14.1 s |
| `SLEEP_PARALYSIS_D2_DEMONIC_DANCE.wav` | 140, B Phrygian dominant, straight | two shawms + zither spin round one note, one step higher each bar; men shout HA HA | rolling 16th bass, darbuka, toms 3+3+4+3+3, djembe | chant leads 6.9 s; three shouts alone 12.9 s; drop 13.7 s; last three shouts 18.9 s |
| `SLEEP_PARALYSIS_D3_333_AM.wav` | 132, F# minor with E#, .58 | music box trips onto a wrong note, then the clock strikes three, every bar | walking garage organ-bass, organ chops, woodblock clockwork | box jams 7.0 s; 2-step 7.3 s; dotted threes + silence 12.7 s; drop 14.5 s |

48 kHz / 24-bit stereo, 20.000 s, -11.5 LUFS, about -1.3 dBTP. Beats, notes and cues: `cues/`. Checked by measurement (`source/dance_qa.py`), not by ear.

## What the study showed
| | Kuru V3 | Tetanus | current track | D1 | D2 | D3 |
|---|---|---|---|---|---|---|
| offbeat "&" weight (mean 16th = 1) | 1.57 | see note | 1.15 | 1.26 | 1.40 | 1.29 |
| beat weight | 1.21 | see note | 1.38 | 1.39 | 1.36 | 1.37 |
| bar-to-bar sameness | .82 | .75 | .69 | .64 | .84 | .81 |
| crest, dB | 12.1 | 13.0 | 12.8 | 11.4 | 11.5 | 11.6 |

Note: the automatic grid locked half a step off on Tetanus, so its weights are not comparable. Its score puts bass and pizzicato on the offbeats.
- Kuru: offbeats heavier than beats; one bar rhythm repeated over moving chords (Dm C Bb A); bass pops an octave between kicks; a gap in every bar for the answer.
- Tetanus: a short stutter, then a leap; bass and pizzicato on the offbeats; the tune is doubled by several instruments.
- Current track: heavier on the beat than off it, two alternating chords a semitone apart, and a melody built on tritones that is hard to sing back.
- Used here: singable stepwise hooks, one rhythm over a moving four-chord line, an answer in every bar, bass between the kicks. No melody is reused; the longest shared interval run with Kuru or Tetanus is four scale steps (D2's descending run).

## Credits needed in the post
- D2 chants: real men, "Speech Commands dataset, Pete Warden / Google, CC BY 4.0" (`samples/chant`, prepared for THE 47 RONIN).
- D1 "ooh": Coswara, IISc Bangalore, CC BY 4.0. D3 has no voices.
- Instruments: VCSL (CC0) and the house synths. No synthesised voices.

## Rebuild
As in `../README.md`, then `cd source && python3 render_dance.py 1 2 3`. Scores `dance1.py`, `dance2.py`, `dance3.py`; new sounds `dk_kit.py`.
