# PTSD V4 — sound design (SFX stem)

`python3 tools/pv4_sfx.py` (run in `film_v4/`) builds **`FILM_MIX_V4.wav`** and **`SFX_V4_STEM.wav`** from `FILM_MIX_NOSFX.wav`
(locked music + narration) and writes every number below to `SFX_V4_report.json`. Nothing existing is modified:
`FILM_MIX.wav`, `FILM_MIX_NOSFX.wav`, `tools/pt_sfx.py`, `tools/pv3_muffle.py` and the music folder are only read.

```
FILM_MIX_V4 = muffle( FILM_MIX_NOSFX − extra 2.5 dB music dip, 147 ms at the pop ) + SFX_V4_STEM
```
- The muffle is the V3 one (10.55–11.35 s, same maths as `pv3_muffle.py`; checked equal to `FILM_MIX.wav` in that window).
- All effects are synthesised in numpy (noise and sines), each cue with its own fixed seed (4101–4113); two runs give the same MD5.
- The whole stem is high-passed at 90 Hz. **No voices, breaths, laughter, heartbeat, room tone, reverb or chimes.**
- Not audible to me: this was designed and checked by measurement only (envelopes, spectra, crest, loudness). Please listen once on a phone.

## Cue table

Level = the cue's own maximum momentary loudness (BS.1770, 400 ms) compared with the music's momentary loudness at that moment; peak in dBFS.

| Time (s) | Sound | Peak dBFS | LUFS-M | Under music (LU) | Decay to −20 / −40 dB (ms) | Centroid | Why |
|---|---|---|---|---|---|---|---|
| 1.846–2.02 | balloon pop | -6.0 | -26.5 | 8.1 | 38 / 84 | 1839 Hz | the balloon bursts on bar 2: the trigger |
| 1.905–2.27 | rubber-scrap flutter | -26.0 | -46.5 | 27.7 | 247 / 270 | 1764 Hz | the torn balloon falls (kept under the narration) |
| 4.615–5.96 | distant low boom | -22.0 | -30.3 | 13.5 | 510 / 986 | 105 Hz | far-off war under the cut to the street |
| 6.461–6.54 | chocolate snap | -23.0 | -47.9 | 30.7 | 8 / 17 | 2442 Hz | the friends snap the chocolate bar |
| 9.231–10.28 | blast thump + bloom | -13.5 | -23.7 | 8.0 | 273 / 724 | 136 Hz | the explosion: weight under the music's accent 1 |
| 9.300–10.55 | debris patter | -17.5 | -32.8 | 17.0 | 902 / 1083 | 2105 Hz | dust and grit raining down until hit 5 |
| 10.650–11.10 | body/cloth thud | -20.3 | -34.1 | 13.0 | 109 / 204 | 151 Hz | he lands (inside the muffled window) |
| 25.846–26.80 | candle-flame whoosh | -18.2 | -31.2 | 18.0 | 476 / 718 | 611 Hz | cut to the cake candles |
| 26.770–27.74 | fire crackle A | -15.0 | -35.3 | 22.7 | 747 / 752 | 1156 Hz | flames match-cut to distant fires |
| 31.850–32.35 | fire crackle B | -15.0 | -39.9 | 26.7 | 284 / 309 | 1198 Hz | his face lit by firelight in the intercut |
| 44.500–44.95 | cloth/hand touch | -18.0 | -31.5 | 18.1 | 115 / 282 | 571 Hz | her hand lands on his fist |
| 57.600–58.45 | paper-crown rustle | -15.0 | -34.0 | 19.9 | 506 / 579 | 3770 Hz | she lifts the crown off and sets it on him |
| 61.300–62.25 | ribbon/fabric pull | -24.8 | -32.1 | 18.0 | 502 / 582 | 1611 Hz | the red ribbon tied round his wrist |

The decay columns count from each cue's envelope peak; for the beds (debris, crackle, rustle, ribbon, whoosh) they are simply the bed length.
Grain sounds (debris, crackle, paper) have crest factors of 25–30 dB, so their peaks are capped (−15 to −17.5 dBFS) and they sit 17–27 LU under the music.

**Left out on purpose:** continuous party room tone; any exhale or breath; a heartbeat; the optional felt-mallet double thump at 15.2–21.0 s
(the kick, tapan and bass already fill 60–200 Hz there at about −14 LUFS, so it would only add mud).

## The balloon pop (1.8462 s) against the V3 pop

| | V3 (`pt_sfx.py`) | V4 |
|---|---|---|
| Peak | -15.0 dBFS | -6.0 dBFS |
| Momentary loudness | -34.1 LUFS | -26.5 LUFS |
| Energy in the first 5 ms | 2.6 dB | 10.8 dB (38 % of the whole pop) |
| Time to envelope peak | 5.15 ms | 1.6 ms |
| Decay to −20 / −40 dB | 96 / 202 ms | 38 / 84 ms |
| Spectral centroid | 467 Hz | 1839 Hz |
| Energy above 10 kHz | -32.5 dB | -31.1 dB (4th-order low-pass at 9 kHz) |
| 150–250 Hz thump share | – | -4.6 dB of the pop's energy |

Parts: an N-wave crack under 2 ms, a 1.2–7.5 kHz noise crack (τ 2.5 ms), a 350–4200 Hz body (τ 15 ms) and a 210→150 Hz skin thump (τ 20 ms),
in a 120 ms window faded to zero. No resonator and no reverb, so nothing rings. Slightly right of centre (the balloon is screen right), as in V3.

### Narration under the pop

The voice is speaking through the pop: a continuous phrase runs from about 1.50 to 2.45 s. Voice level (25 ms RMS, voice alone = NOSFX − ducked music):

| t (s) | 1.750 | 1.775 | 1.800 | 1.825 | 1.850 | 1.875 | 1.900 | 1.925 | 1.950 | 1.975 | 2.000 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| dBFS | -22.1 | -20.9 | -21.0 | -21.0 | -21.8 | -21.6 | -21.8 | -22.2 | -22.8 | -24.7 | -24.7 |

Pop against voice and music in 20 ms frames from the pop onset (right channel, dBFS RMS):

| Frame start (ms) | Pop | Voice | Music (ducked) |
|---|---|---|---|
| 0 | -17.6 | -21.4 | -24.5 |
| 20 | -28.1 | -21.4 | -24.0 |
| 40 | -37.9 | -21.8 | -24.1 |
| 60 | -46.8 | -22.0 | -25.4 |
| 80 | -56.1 | -22.4 | -25.6 |

The pop is louder than the voice only in the first 20 ms (by about 4 dB) and is about 7 dB under it from 20 ms on, so at most one very short slice of a syllable is covered.
To help the word, the music (only the music) dips a further 2.5 dB from 1.8342 to 1.9812 s (147 ms, raised-cosine ramps), inside the narration window.

## Verification (all asserted in the script)

| Check | Result |
|---|---|
| Format | 48 kHz, 24-bit, stereo, 3 101 538 samples (64.615 s): same as `FILM_MIX.wav` |
| Integrated loudness | V4 -14.1 LUFS, V3 -14.1 LUFS (pyloudnorm); ffmpeg ebur128: -14.1 / -14.1, LRA 2.8 / 2.8 |
| True peak | V4 -1.35 dBTP, V3 -1.35 dBTP (4× oversampling); ffmpeg: -1.3 / -1.3. The true-peak guard never had to act |
| SFX stem loudness | -31.66 LUFS integrated (17.6 LU under the mix); without the pop and the blast -35.53 LUFS (21.5 LU under) |
| Stem spectrum | below 90 Hz -20.7 dB, above 10 kHz -39.4 dB of the stem's energy; stem peak -6.0 dBFS (the pop) |
| Music lock | max abs(`FILM_MIX_V4` − stem − `FILM_MIX_NOSFX`) outside 0–4.9 s and 10.55–11.35 s = 0.0 (read back from the written 24-bit files) |
| Music change in the narration window | only 1.8343–1.9809 s (the pop dip) |
| Largest local rise of the mix's momentary loudness | balloon pop +0.51 LU, blast thump + bloom +0.44 LU, body/cloth thud +0.44 LU, debris patter +0.39 LU |
| Grit (`engine/audio/grit_check.py`) | V3: `ok    grit median  -26.1 dB  worst  -21.3 dB @ 34 s  FILM_MIX.wav`; V4: `ok    grit median  -26.1 dB  worst  -21.3 dB @ 34 s  FILM_MIX_V4.wav` |

## Open points

- Nobody has listened to this yet. The levels are conservative; the two cues to judge by ear first are the pop (is +9 dB of peak the right amount?) and the blast thump under the music's accent at 9.231 s.
- The blast thump and the distant boom are high-passed at 90 Hz like every SFX, so their weight sits at 95–140 Hz; the sub region stays the music's.
- 2026-12-16: re-timed to the V4 picture: crown rustle split into lift 56.85 and set 57.72; cheek touch 50.36 and shirt clutch 59.52 added (the table above predates this; `SFX_V4_report.json` is current).
- Cue times originally followed the V3 picture. If V4 animation moves an action (the crown at 57.6–58.4 s, the ribbon at 61.3–62.2 s, the hand at 44.5 s), change the start time in `CUES` and re-run.
