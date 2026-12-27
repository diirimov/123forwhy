# NODDING SYNDROME, music round 2: three 15-second previews

| File | Tempo, key | Narrator ends | Drop |
|---|---|---|---|
| `NODDING_V4_DARK_BOUNCE.wav` | 134 BPM, F# minor, light swing | 3.55 s | 3.582 s |
| `NODDING_V5_HYPNOTIC_DANCE.wav` | 132 BPM, D minor | 3.61 s | 3.636 s |
| `NODDING_V6_DARK_EURODANCE.wav` | 138 BPM, B minor | 3.45 s | 3.478 s |

48 kHz, 24-bit, stereo, 15.000 s. Each is a plain cut out of a longer arrangement (`continuous/`, 28 to 29 s): no fade, no ending. `music_only/` is the same without the narrator; `cues/` has beats, kicks and every note of the tune for the animation.

## The ideas
- **V4**: a sly six-note wink opens every bar and falls somewhere else each time. The bass never lands with the kick: a short pick-up, then the off-beat. In bar 4 the tune leaves a hole and the bass answers in it.
- **V5**: one hammered note, F, that will not move, in groups of 5 + 5 + 6 sixteenths over a floor that counts in fours, while the bass sinks D, C#, C, B beneath it. A second, wide synth answers: up a major chord, down a diminished one.
- **V6**: a hook that keeps dropping to one low note and jumping back higher, over Bm, G, D, F#; strictly off-beat bass, wide saw chords that breathe with the kick.

The narrator is the channel's (`bm_george`), the same recording as in round 1. The real tune and bass play under him from the first frame behind an opening filter.

## Sound sources
- Everything with a pitch: **Surge XT 1.3.4** (GPL-3 synthesizer; the music made with it is ours), factory and bundled presets, named in `P` in each score. No sample of anybody's music.
- Drums: Sonic Pi sample set (CC0) in `samples/spi/`, recorded claps (CC0) in `samples/kit_clap_*`. No voices, choir, humming or African instruments.

## Rebuild
`pip install numpy scipy soundfile pyloudnorm dawdreamer`; unpack the Surge XT 1.3.4 Linux .deb and point `SURGE_USR` at its `usr` folder; then `cd source && python3 render.py [v4 v5 v6]` (`--tmp DIR` writes elsewhere).
Surge's oscillators run free, so a rebuild has the same notes and balance but not the same waveform: **the WAVs here are the reference**.

## Checked on the delivered files
- 720 000 frames, no clipping, the cut equals the continuous version sample for sample; -11.8 LUFS; peaks after AAC -1.1 / -2.8 / -2.5 dBFS.
- A speech recogniser reads the full line from all three, also through a simulated phone speaker. In simulated street noise it misheard the last word in V4 and parts of the line in V6.
- A sound classifier finds no human sounds in the music.
- Melodies compared with every score in the repository and with the other approved songs that were found: no run longer than 6 intervals in common (one draft of V5 shared 8 with the rejected V2 and was rewritten).
- `grit_check.py` prints WARN: -18.2 / -19.6 / -18.7 dB against a target of -21. That scale was set on acoustic tracks; bright synth leads read higher. Listen for sharpness in the V4 lead.
- Nobody has listened to these by ear: they were judged by measurement and listener models only.
