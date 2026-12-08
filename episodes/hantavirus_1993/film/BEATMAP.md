# HANTAVIRUS — film beat map

Clock: **136 BPM**, beat 0.441176 s, bar 1.764706 s, swing 0.06 of a 16th on odd 16ths (BM.swing 0.53), 64.779 s = 36 bars + final hit (= 3887 frames at 60 fps). Source: the approved WAV (unchanged); events from re-running the frozen generator `music/source/compose.py` read-only.

## Sections

| section | bars | start | end | music |
|---|---|---|---|---|
| HOOK INTRO | 1–4 | 0.000 | 7.059 | Hook from sample 0 on the doubled pluck (D5), whip + impact + sand crash, tick-tock; kick from bar 1, clap from bar 3; tom fill 6.62 s |
| GROOVE A | 5–12 | 7.059 | 21.177 | Four-on-the-floor, clap+snare on 2/4, open hats, shaker 16ths, desert twang guitar melody (A then B), bouncing bass; frame drums from bar 9 |
| DUST DEVIL (tension) | 13–16 | 21.177 | 28.235 | Phrygian Dm-Eb-Dm-A: tremolo-picked pluck 32nds, baritone twang doubles the hook, toms, 16th ticks; ONE-BEAT STOP at 27.79 s |
| DROP 1 | 17–24 | 28.235 | 42.353 | Impact + whip + crash: full hook with octave sparkle, driving 8th bass, stabs, glass counter-melody from bar 21; tom fill 34.85, rattle+snare roll 41.47 |
| DRY LAND (switch-up) | 25–28 | 42.353 | 49.412 | Call and response: guitar calls, pluck answers; woodblock backbeat, tribal toms; snare lift 16ths->32nds from 48.53 s |
| FINAL DROP | 29–36 | 49.412 | 63.529 | Biggest section: hook with diatonic thirds + octave, guitar doubled, glass line, claps on the 'a'; tom fill 56.03, rattle+roll 62.65 |
| FINAL HIT | 37–37 | 63.529 | 64.779 | D minor strum, sub drop, guitar slide; tail to 64.78 s |

## Event layers

| layer | n | first times |
|---|---|---|
| bass | 330 | 3.750, 4.191, 4.308, 4.632, 5.074, 5.190 |
| beat | 145 | 0.000, 0.441, 0.882, 1.323, 1.765, 2.206 |
| clap | 63 | 3.971, 4.853, 5.735, 6.618, 7.500, 8.382 |
| crash | 10 | 0.000, 7.059, 14.118, 21.177, 28.235, 35.294 |
| down | 37 | 0.000, 1.765, 3.529, 5.294, 7.059, 8.823 |
| frame | 123 | 3.205, 3.426, 10.264, 10.485, 14.455, 14.779 |
| glass | 21 | 35.294, 36.176, 37.059, 38.824, 39.706, 40.588 |
| gtr | 162 | 7.059, 7.721, 7.941, 8.823, 9.161, 9.485 |
| hat | 416 | 3.529, 3.750, 3.971, 4.191, 4.413, 4.632 |
| hook | 788 | 0.000, 0.006, 0.221, 0.227, 0.338, 0.344 |
| impact | 5 | 0.000, 7.059, 28.235, 49.412, 63.529 |
| kick | 148 | 0.000, 0.441, 0.882, 1.323, 1.765, 2.206 |
| ohat | 96 | 7.279, 7.721, 8.162, 8.603, 9.044, 9.485 |
| pad | 32 | 7.059, 8.823, 10.588, 12.353, 14.118, 15.882 |
| ping | 126 | 0.000, 0.441, 0.779, 1.323, 1.765, 2.102 |
| rattle | 10 | 13.235, 22.396, 24.161, 25.926, 27.690, 27.794 |
| riser | 8 | 6.618, 20.294, 27.794, 34.853, 41.471, 48.529 |
| shk | 571 | 0.116, 0.221, 0.339, 0.443, 0.555, 0.665 |
| snare | 94 | 7.500, 8.382, 9.265, 10.147, 11.029, 11.912 |
| stab | 81 | 14.338, 14.779, 15.221, 15.662, 16.103, 16.544 |
| tick | 348 | 0.000, 0.221, 0.441, 0.662, 0.882, 1.103 |
| tom | 51 | 6.618, 6.735, 6.838, 6.955, 21.514, 21.838 |
| whip | 5 | 0.000, 28.235, 42.353, 49.412, 63.529 |
| wood | 8 | 42.794, 43.676, 44.559, 45.441, 46.324, 47.206 |

## Verification against the approved master (band onsets)

| layer | events | matched within 30 ms | median error (ms) |
|---|---|---|---|
| kick | 148 | 83.8 % | 22.8 |
| clap | 63 | 76.2 % | 2.2 |
| tom | 51 | 60.8 % | 8.3 |
| impact | 5 | 60.0 % | 11.8 |

## Accents

| t | kind | label |
|---|---|---|
| 0.000 | impact | IMPACT + sand crash |
| 0.000 | section | SECTION: HOOK INTRO |
| 0.000 | whip | WHIP CRACK |
| 6.618 | fill | TOM FILL (4 hits, descending) |
| 7.059 | impact | IMPACT + sand crash |
| 7.059 | section | SECTION: GROOVE A |
| 13.235 | rattle | RATTLE swell (2 beats) |
| 20.294 | roll | SNARE ROLL (2 beats, crescendo) |
| 21.176 | section | SECTION: DUST DEVIL (tension) |
| 27.794 | stop | STOP — one beat of air (guitar slide + whoosh) |
| 28.235 | impact | IMPACT + sand crash |
| 28.235 | section | SECTION: DROP 1 |
| 28.235 | whip | WHIP CRACK |
| 34.853 | fill | TOM FILL (4 hits, descending) |
| 41.471 | rattle | RATTLE swell (2 beats) |
| 41.471 | roll | SNARE ROLL (2 beats, crescendo) |
| 42.353 | section | SECTION: DRY LAND (switch-up) |
| 42.353 | whip | WHIP CRACK |
| 48.529 | roll | LIFT — snare roll 16ths->32nds into FINAL DROP |
| 49.412 | impact | IMPACT + sand crash |
| 49.412 | section | SECTION: FINAL DROP |
| 49.412 | whip | WHIP CRACK |
| 56.029 | fill | TOM FILL (4 hits, descending) |
| 62.647 | rattle | RATTLE swell (2 beats) |
| 62.647 | roll | SNARE ROLL (2 beats, crescendo) |
| 63.529 | final | FINAL HIT — D minor strum, sub drop, tail |
| 63.529 | impact | IMPACT + sand crash |
| 63.529 | final | SECTION: FINAL HIT |
| 63.529 | whip | WHIP CRACK |
