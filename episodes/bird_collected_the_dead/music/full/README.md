# THE COLLECTOR, complete soundtrack

| File | |
|---|---|
| `BIRD_THE_COLLECTOR_67S_WITH_NARRATOR.wav` | 67.000 s, 48 kHz, 24 bit, -13.4 LUFS, true peak -1.5 dB |
| `BIRD_THE_COLLECTOR_67S_MUSIC_ONLY.wav` | the same without the voice and the duck, -12.1 LUFS, true peak -3.1 dB |
| `BIRD_THE_COLLECTOR_67S_CUES.csv`, `..._BEATMAP.json` | every accent with time and frame; every beat, kick and note |
| `NOTATION.txt` | the score |

**The approved demo is the beginning of the song.** The first 15.000 s of both files are the approved WAVs, sample for sample. The approved 13 bars are played by the same code; tempo, call, instruments, bass, drums, bus levels and mastering settings were read off the demo and frozen (`../source/frozen_a.json`). Narrator, duck and balance are unchanged.

136.1 BPM, 38 bars, F minor with a raised fourth.

| Bars | Time | |
|---|---|---|
| 1-3 | 0.00 | voice; the call plucked; the beak alone |
| 4-11 | 5.29 | drop 1; cello from 12.34 |
| 12-13 | 19.40 | call, beak and bass talk |
| 14-15 | 22.92 | roles swapped: low strings have the call, the flute answers |
| 16-19 | 26.45 | the book: old organ in parallel fourths, the call only knocks |
| 20-23 | 33.50 | the walk: a second, low voice copies the flute half a bar later; one beat of silence at 40.11 |
| 24-25 | 40.55 | drop 2, horns |
| 26-28 | 44.08 | the shell: the call an octave down, tapping from inside; the shadow |
| 29-32 | 49.37 | the nest: the call in F major; back to minor at 55.76 |
| 33-34 | 56.42 | the centuries: one blow per beat, climbing; the beak alone |
| 35-36 | 59.95 | drop 3; the horns quote the book; at 62.59 only the drum and the man's voice, which breaks into the bird's |
| 37-38 | 63.47 | both call together; the last line climbs; bar 1 follows on the beat |

Measured: the last two bars are the loudest (-11.3 LUFS against a median of -12.0); there is a kick in every bar and never more than two beats without one except at 3.97-5.29 and 58.62-59.95, where the beak plays alone; no held semitone clash; grit -26.8 dB (house limit about -21); the tune is found by a transcription network at 75 to 100 % in every section; the narrator is understood word for word. The listener model rates the later sections like the approved demo (-0.3 to -3.0 against -1.2), not better. An independent reviewer read the score; a likeness to a television theme in the major section and the first version of the payoff were rewritten. **Nobody has listened to it here; the ear test is the owner's.**

All sounds are recordings under CC0 plus the synthesised kick body, sub, bass, saws, bells and part of the clap. No choir in this song, so no credit line is needed.
Rebuild: `cd ../source && BIRD_TMP=/tmp/bird python3 fullmix.py --stems && BIRD_TMP=/tmp/bird python3 deliver_full.py` (needs only `../samples`; equal within the last bits).
