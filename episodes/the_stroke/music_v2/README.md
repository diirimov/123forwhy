# The Stroke — soundtrack V2

The V2 arrangement of the approved V1 track (hook A, 128 BPM, F Phrygian). It keeps V1's instruments, groove, hook
and master chain (`source/stroke_core.py` is a byte copy of V1's `stroke_track.py`). It changes only the arrangement,
to give the film an emotional arc. V1's `music/` folder is untouched.

| File | Spec |
|---|---|
| `THE_STROKE_V2_FINAL.wav` / `.mp3` | 34 bars = 63.750 s, 48 kHz / 24-bit, −14.00 LUFS integrated, −1.60 dBTP |
| `stems/stem_{drums,bass,lead,keys,fx}.wav` | sum to the pre-master mix (the low-pass sweep is applied to every stem) |
| `score_events_v2.json` | every placed note/hit per layer, cues, sections (drives `film_v2/src/beat_map.js`) |
| `source/stroke_track_v2.py` | the arrangement (`python3 stroke_track_v2.py full`) |

## Form (cue sheet)
| Bars | Time (s) | Section | What happens |
|---|---|---|---|
| 1–2 | 0–3.75 | hook | the hook from sample 0; **mug-hit accent at 0.9375** (sub thump, Fm stab, tom, hat) |
| 3–8 | 3.75–15 | groove | answer phrases (bars 6, 8); an FM-bell counter-melody from bar 5 |
| 9–16 | 15–30 | wrong | the clot accent on 15.000 |
| 17–20 | 30–37.5 | climax | impact on 30.000; bar 20 beat 4: tom fill, downlifter, low-pass sweep that opens over 37.5 (no hard stop) |
| 21–24 | 37.5–45 | tender | half-time; Fm–D♭–G♭–E♭m pads, the hook softly an octave up, bell; bar 24: riser, reverse swell, soft roll |
| 25–28 | 45–52.5 | lift | D♭–A♭–E♭–**F major** (Picardy, 50.625); a plucked "hope" variation of the hook; drums return bar by bar |
| 29–33 | 52.5–61.875 | return | full groove, octave hook, stabs; bar 33: 16th roll + riser |
| 34 | 61.875 | final hit | the loop seam |

## Checks
- Transitions: the quietest 50 ms in 36.4–38.2 s is −22.8 dB and in 44–45.6 s is −26.6 dB, so there are no
  silences or hard cuts where V1 had its abrupt stops (37 s, 45 s).
- Grit (`engine/audio/grit_check.py`): mix median −24.7 dB, worst −16.9 dB ("ok"; V1: −24.7 / −20.0).
- No voices of any kind.
