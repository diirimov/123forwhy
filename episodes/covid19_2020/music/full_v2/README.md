# LOCKDOWN GROOVE — film mix V2 (percussion dip under the video call)

`COVID19_LOCKDOWN_GROOVE_V2_FILM.wav` · 60.000 s · 48 kHz / 24-bit / stereo · the locked score, unchanged except
for one gain envelope. It is the music bed of the V2 FINAL film (`../../film_v5/`). The locked master
`../full/COVID19_LOCKDOWN_GROOVE_FINAL.wav` is untouched.

**Why:** the user's polish brief (2026-12-18, `../../BRIEF_V5_POLISH.md`): *"Preserve the existing soundtrack and
melody. Subtly reduce percussion during the video call, then restore the full dance groove during the reunion. Do
not make the track sad or slow."*

## What changed (and what did not)

- Same notes, seeds, sounds, tempo, mix and master chain: `source/` is a frozen copy of `../full/source/` plus
  `render_v2.py`.
- From 43.45 to 47.262 s (bars 25–26, the video call) the percussion tracks are turned down. At the bottom of the dip:
  hats, open hats, shaker and tambourine −7 dB; rim, snare, clap, toms and crash −5 dB; kick −2 dB. The dip eases
  in over 43.45–43.62 s, before the bar-25 downbeat (43.636). It swells back over 46.97–47.262 s, so the full groove
  is back on the bar-27 downbeat (47.273, "Weeks later…") and carries the whole reunion.
- Melody, bass, chords, the glass lead and the monitor blips are not touched. Tempo and key are the same, so the track
  is not sadder or slower, only lighter under the call.
- The master runs with the locked master's own loudness scalars, so the output outside the dip equals the locked WAV.

## Measured (`render_v2_report.json`)

| Check | Result |
|---|---|
| Difference from the locked WAV outside 43.45–48.8 s | max −138.5 dB (bit-level noise only) |
| Reverb tails of the dipped hits, 47.3–48.8 s | −49.7 dB |
| Integrated loudness | −14.05 LUFS (locked: −14.05) |
| Loudness 43.7–46.9 s (the call) | −14.65 LUFS (locked: −13.84): 0.8 LU lighter |
| Loudness 40.0–43.45 s and 47.3–49.1 s | identical to the locked WAV |
| Grit (`engine/audio/grit_check.py`) | median −26.0 dB (ok) |
| Clicks | none new |

## Rebuild

```bash
cd episodes/covid19_2020/music/full_v2/source
python3 render_v2.py          # writes ../COVID19_LOCKDOWN_GROOVE_V2_FILM.wav and ../render_v2_report.json
```

The WAV `COVID19_LOCKDOWN_GROOVE_V2_FILM.wav` (17 MB) is committed next to this README, as the locked master and the hooks are; the command above rebuilds it.
