# JAKE LEG: THE CROOKED STEP, full track

`JAKE_LEG_C_FINAL.wav`: 60.000 s (2,880,000 samples), 48 kHz / 24 bit, 128 BPM, A blues, 32 bars, loops bar 32 into bar 1.
Extends the approved VERSION C with the same instruments, mix settings and riff. No voices.

| Section | Bars | Time (s) | What happens | LUFS |
|---|---|---|---|---|
| HOOK, STOP1, HOOK2, STOP2 | 1-8 | 0.000-15.000 | the approved preview without its final hit; stops at 6.68 and 14.18 | -14.5 to -14.9 |
| MYSTERY | 9-12 | 15.000-22.500 | guitar alone on the riff, banjo picks the holes between its notes | -14.2 |
| SPEAKEASY | 13-16 | 22.500-30.000 | octave bass, banjo offbeat strums, extra clap; banjo run with claps at 29.0 | -14.0 |
| POISON | 17-20 | 30.000-37.500 | riff on D, F, E, in the room and on the radio at once; busiest bass | -13.9 |
| CONSEQUENCES | 21-24 | 37.500-45.000 | half the riff, footsteps finish the phrase; stop at 44.18 | -14.7 |
| CLIMAX | 25-28 | 45.000-52.500 | everything, riff doubled by banjo and radio | -12.7 (loudest) |
| LEGACY | 29-32 | 52.500-60.000 | riff with banjo harmony a third above; the last bar ends on feet from 59.18 | -13.9 |

The kick is on every beat except beat 4 of bars 4, 8, 24 and 32 (and bar 16, whose claps and banjo fill it).
Exact events: `cues/JAKE_LEG_C_BEATS.json`. For the film: `film/src/beat_map.js`, `film/BEATMAP.md` (every footstep).

## Checks (`source/full_qa.py`)
- -14.00 LUFS, true peak -1.35 dBTP, limiter at most 2.7 dB; mono -0.2 LU; 350 Hz-9 kHz phone proxy -4.9 LU.
- Against the approved preview after gain match (about 1.5 dB quieter master): waveform correlation 0.998-1.000 in bars 1-7.
  Bar 1 differs only by the end-of-loop tails and the compressor history.
- Riff tuning median +2 cents, bass +6 cents. One bass/banjo semitone, bar 20 beat 4 (F over E), is intentional.
- Kick events match the kick audio within 0.1 ms; footsteps median -2 ms (soles land up to about 17 ms before the hard contact).
- Grit median -23.5 dB, worst -21.6 dB. No unexplained clicks; the loop join has no step.
- Two renders give the same md5 (d13ba50436db2388b9e4b146fcd429ec).
- Measured, not heard: these checks do not replace listening.

## Rebuild
```bash
source setup/env.sh && cd episodes/jake_leg_1930/music/full/source
python3 render_full.py --stems /tmp/jl_stems && python3 full_qa.py .. /tmp/jl_stems && python3 make_beatmap.py /tmp/jl_stems
```
