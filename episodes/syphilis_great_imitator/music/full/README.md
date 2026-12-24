# SYPHILIS: THE GREAT IMITATOR, full soundtrack V1 ("The Infected Ballroom")

`SYPHILIS_FULL_SOUNDTRACK_V1.wav`: 60.000 s, 134 BPM, 48 kHz / 24-bit stereo, instrumental, loops into its own beginning.
The first 14.53 s are the approved preview V1: subtracted from it, the largest sample difference is 0.00000 (the preview's own closing hit at 14.55 s is where the song now goes on).

| Bars | Seconds | What happens in the film later | Music |
|---|---|---|---|
| 1-2 | 0.2-3.8 | the ballroom | solo violin tune, lighter band, riser |
| 3-6 | 3.8-11.0 | title, the encounter | the drop: full strings, bass, four-on-the-floor; the major waltz turn |
| 7-8 | 11.0-14.6 | first sore | the tune again, the A flat ("infected note") pushes in |
| 9-12 | 14.6-21.7 | the sore heals | B flat major, same groove, the infected note is gone |
| 13-17 | 21.7-30.7 | rash, fever, hair loss | the tune broken into a nervous "itch" figure; one short stop on a single note |
| 18-21 | 30.7-37.8 | false recovery | the waltz tune in E flat major, harp and glockenspiel |
| 22-25 | 37.8-45.0 | years pass | clock knocks, harpsichord answer, open hats and tambourine keep it dancing |
| 26-29 | 45.0-52.2 | late disease | the whole band a semitone up, on the infected note (A flat minor); a second tune in trombone, horn, cello and violins under the first |
| 30-32 | 52.2-57.6 | the aged man at the mirror | solo violin answers the band, G minor over D |
| 33-34 | 57.6-60.0 | the cure | G major, final hit at 59.33 s, back to bar 1 |

Danceability: a kick on every one of the 134 beats and a snare or clap on every second beat (67) from the first bar to the last; after the drop no bar is quieter than -12.9 LUFS, so there is no breakdown.

## Measured
-12.3 LUFS integrated, true peak -2.3 dBTP (no limiting: 0 dB), grit median -23.0 dB / worst -20.7 dB (channel target about -21 or lower), narration and sound effects are not in this file.
The numbers come from `source/qa.py`, `source/grit_check.py` and `source/render_full.py` (which also prints the comparison with the approved preview). Nobody has listened to it in this session: the checks are measurements, a classifier and score reading.

## Files
`NOTATION.txt` every note on the 16th grid; `cues/` beats, notes and events as JSON; `samples/` the recordings the score plays (public domain or CC0/CC-BY, sources in `../previews/README.md`); `samples_extra/`, `parts/` two rendered synth layers (Surge XT) so that a rebuild does not need the plug-in; `source/` the frozen engine: `song_v1.py` (approved preview), `song_full.py` (bars 9-34), `render_full.py`.

Rebuild: `cd source && python3 render_full.py [--stems]` (about 75 s).

## The 62 s film version
`SYPHILIS_FILM_SOUNDTRACK_62S.wav` (62.000 s, `source/song_62.py` + `source/render_62.py`, cues in `cues/SYPHILIS_FILM_SOUNDTRACK_62S_BEATS.json`) is the same song for the 62 s picture. Two differences:
- the preview's closing hit at 14.55 s is gone, so the groove runs through second 15 without an ending;
- one more bar of the G major close (bar 34, 59.33-61.12 s); the last hit is at 61.12 s and rings to 62.0 s, where the first bar follows.

Measured: -12.35 LUFS, limiter 0 dB, grit median -22.9 dB / worst -20.8 dB. The first 14.53 s are identical to the approved preview (residual -141 dBFS). At 18-30 s and 43-52 s the synth pad was rendered again with other oscillator phases (difference -14 to -27 dB under the song, same notes and sound). The 60 s master above is unchanged.
Rebuild: `cd source && python3 render_62.py [--stems]` (about 65 s).
