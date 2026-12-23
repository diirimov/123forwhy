# THE KING'S LAST BALL: the full 60-second dance

`BURNING_MEN_V3_FULL_60S.wav`: 132 BPM, 33 bars, exactly 60.000 s, 48 kHz / 24-bit stereo. Loops: bar 33 runs into bar 1.

Bars 1-8 are the approved V3 hook, rendered by its own frozen code (`../hooks/source/v3_kings_last_ball.py`) with the same track, mix and master
gains, no trim. The hook's final hit at 14.545 s is the downbeat of bar 9. Everything after it is new and built from the hook's cells.

## Form

| time | bars | part | what happens |
|---|---|---|---|
| 0:00.0 | 1-8 | approved hook | unchanged |
| 0:14.5 | 9-16 | the dance grows | **hit + HEY.** B-strain (the hook's rhythm on a new tune that rocks between A and G) with shawms in thirds and fourths, a tenor in bombard and vielle, second hurdy-gurdy; from bar 13 fiddles call and shawms answer; bar 15 the hook in running triplets |
| 0:29.1 | 17-20 | tension | **hit.** same groove; the floor climbs A, Bb, C, D, E and each phrase starts a step higher; replies bend flat, iron drags under the beat, hands double |
| 0:36.4 | 21-27 | fire | **hit + HEY.** hook in full unison, then curdled over F and Bb, B-strain with Bb, bar 27 is twelve falling notes; rolling bass, stamps, chains, big drum |
| 0:49.1 | 28-31 | darker | hook in minor on one low vielle, then one fiddle answers high; real men's voices hold the chords; kick and bass go on |
| 0:56.4 | 32-33 | memory | hook on a pipe with four falling notes, one a beat, each quieter (`fall` in the beat map: one for each man who died); tutti cadence 59.09 s, HEY! clap-clap, pickup into bar 1 |

## New tunes (12 triplet slots per bar; a dash holds the note)

```
B-strain   | A- C# B- G A B G E---    | G- B A- F# G A F# D---    | A- C# B- G A C# D E---  | D C# B A G B A--- . E G |
answers    | A- F# E- C# / D E D C#--- | B- C# D- B / D E F# G---  |     fiddles / shawms
running    | A G F# E D C# D E F# E--- | G F# E D C# B A- B C# D E  |
tension    | F- E D- E F E D C#---    | G- F E- F G F E D---      | A- G F- G A G F E---    | Bb- A G- A Bb C D E(tr)-- |
fire       | hook 1 | hook 2 | A- F E- C D E F E--- | G F E D C Bb A--- . E G | A- C# Bb- G A Bb G E--- | G- Bb A- F G A F E--- | D C# Bb A G F E D C# Bb A-- |
darker     | A- F E- C D E D C---  (low vielle) | B- C D- B D E F E--- | A- G F- E F G A C---  (fiddle) | Bb- A G- F E D C# E--- |
memory     | A- F# E- C# D E F# E---  (pipe)    | G F# E D C# B A--- . E G |
```

## Measurements

| | approved hook (1-8) | 9-16 | 17-20 | 21-27 | 28-31 | 32-33 | whole track |
|---|---|---|---|---|---|---|---|
| Loudness, LUFS | -12.5 | -12.1 | -11.9 | -11.4 | -12.7 | -12.3 | **-12.0** |
| Low end between the kicks (off_gap; danced hits: -1.5 to -3.3) | -2.1 | -2.0 | -2.0 | -2.1 | -2.9 | -1.6 | |
| Above 280 Hz (phone speaker), LUFS | -15.6 | -14.9 | -14.5 | -13.9 | -15.6 | -15.4 | |
| Lead against everything else, 0.5-5 kHz | -0.3 dB | -1.0 | -1.1 | -1.1 | +1.3 | +1.5 | |
| Lead tuning error, median | 4 cents | 4 | 4 | 4 | 5 | 4 | no note more than 35 cents off |

- True peak -1.35 dBTP, 0 clipped samples, limiter at most 2.8 dB. Loudness change in mono -0.2 LU. Grit -21.8 dB median (house limit -20.5).
- Against the approved WAV: residual -125 dB from 2 to 8 s, -62 dB from 8 to 14.5 s. In the first half second it is -22 dB, because the tail of bar 33 rings into bar 1 for the loop.
- Quietest 0.2 s: 3.8 dB under the median, so there is no hole anywhere. Loop seam: no click; last bar -12.1, first bar -12.9 LUFS.
- The heaviest downbeats of the track are 14.545 s, 36.364 s and 29.091 s, in that order.
- Bar 9-33 score check: the only long semitones and tritones left are meant (bars 18, 20, 23, 25, 26).
- Two full renders are bit-identical.

These are measurements, not a listening test. `source/qa_full.py` prints all of them.

## Beat map

`BEATMAP.json` and `film/src/bm_beats.js` (`BM`): bars, sections, accents, every kick, clap, bass, lead, shout, choir and drum event from the score, and 60 fps
loudness envelopes. Written by `source/make_beats.py`, which also checks the events against the stems.

## Sources

Same instruments and licences as the hooks (`../hooks/README.md`): VCSL and VSCO 2 CE (CC0), own synthesis, crowd and choir cut from real men's recordings in
Google Speech Commands. **Credit line needed:** `Speech Commands dataset by Pete Warden / Google, CC BY 4.0`. No synthesised voices.

## Rebuild

```bash
cd source
VCSL_DIR=/path/VCSL VSCO2_DIR=/path/VSCO-2-CE python3 render_full.py --stems /tmp/bm_full     # about 2 minutes
python3 qa_full.py /tmp/bm_full
python3 make_beats.py /tmp/bm_full
```
