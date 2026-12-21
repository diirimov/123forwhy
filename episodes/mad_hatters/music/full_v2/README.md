# The Mad Hatters — soundtrack V2 (`MAD_HATTERS_V2_FINAL.wav`)

Made for the user's "V3 MAJOR QUALITY POLISH" notes. It keeps the approved V1 track (MAD VICTORIAN DANCE): the
melody, instruments, tempo (132 BPM), grid and length (60.000 s, 33 bars). `../full/MAD_HATTERS_FINAL.wav` is kept
untouched as the backup.

| Change | Where |
|---|---|
| **MERCURY** (bar 9, 14.545 s): no band stop. One short impact (a tutti hit and a deep sub drop, about 0.8 s of emphasis); the kick, bass, clap and hats keep running | `impact=True` in `source/mh_full.py` |
| Heavier middle groove: busy bass, a clean sine sub (35–70 Hz) under every long bass note, octave pops | bars 9–30, `MID` / `sub_sine()` |
| A variation every 8 bars | bars 9–16: kick pickups and an offbeat tambourine; 17–24: ghost snares and doubled claps; 25–32: 16th hats, open hats and kick pickups; a fill closes every 4-bar phrase |
| A stronger final melodic variation (40–54.5 s) | bar 25: syncopated hook variant `HOOK1V`; bars 23–24: clarinet harmony line in thirds; bars 27–30: music-box descant (the daughter's theme) over the payoff |
| Resolution | after the final hit, a soft music-box echo of the hook's opening, inside 60.000 s |

There are no voices of any kind and no metal grinding. Bars 1–8 have the same arrangement as V1.

Rebuild: `cd source && python3 render_full.py`. It writes the WAV, the stems (git-ignored) and `cues/MAD_HATTERS_V2_FINAL_BEATS.json`.
The film mix (`../../film_v4/FILM_MIX.wav`) is this WAV with the opening narration ducked by 4 dB. After 4.013 s it is
bit-identical to this WAV. It measures −14.03 LUFS and −1.35 dBTP.
