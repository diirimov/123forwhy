# HANTAVIRUS — DROWNING ON DRY LAND (soundtrack)

`HANTAVIRUS_DROWNING_ON_DRY_LAND.wav`: 64.78 s, 48 kHz / 24-bit stereo, −9.1 LUFS integrated, −1.3 dBTP.
136 BPM, 4/4, D minor (harmonic minor, with a Phrygian E♭ and a Hungarian G♯ for menace). Light 16th swing.

Rebuild with `python3 compose.py` (needs numpy, scipy, soundfile, pyloudnorm). Add `--stems` to also write mix stems to `stems/`.
`cue_sheet.json` lists sections, hits, every kick time and the full beat grid, for syncing the animation.

## Sound palette
| Layer | What it is |
|---|---|
| Hook | Plucked string (Karplus-Strong) at D5 with a sharp "twang" on the attack, doubled across the stereo field. It starts on the first downbeat. |
| Desert guitar | Twangy baritone guitar with slides, delayed vibrato, 8th-triplet tremolo, a one-16th slapback and spring-style reverb. |
| Bass | Sub plus saw with a filter "pluck". Offbeat bounce in the grooves, rolling gallop (16ths 2-3-4 with an octave jump) in the drops. Sidechained to the kick. |
| Drums | Punchy tuned kick, clap and snare backbeat, soft noise hats (no metallic grind). |
| Organic perc | Frame drum, toms, woodblock, shaker, a rattlesnake-style rattle, and clock tick-tock panned left/right. |
| Colour | Glass counter-melody (pure tones), offbeat chord stabs, pumping pad, sand-crash impacts, whip cracks. |

Chords: Dm – B♭ – Gm – A (main loop). The tension and switch-up sections use Dm – E♭ – Dm – A.

## Map (bar = 1.765 s, beat = 0.441 s)
| Time | Bars | Section | Sync opportunities |
|---|---|---|---|
| 0.00 | 1–4 | **Hook intro** | Impact, whip and kick on the first sample, with the hook from beat 1. Bass and clap enter at 3.53 s. Tom fill at 6.62 s. |
| 7.06 | 5–12 | **Groove A** | Full beat. Guitar melody (8-bar phrase) plays against the hook. Frame-drum groove from 14.1 s. Rattle swell at 13.2 s, snare roll at 20.3 s. |
| 21.18 | 13–16 | **Dust Devil** | The hook moves to a low baritone-guitar riff; the pluck switches to mandolin-style tremolo. Tick-tock goes to 16ths and toms come in. **Stop: one beat of air at 27.79 s.** |
| 28.24 | 17–24 | **Drop 1** | Rolling bass, stabs, octave hook. Guitar and glass melody return at 35.3 s. Tom fill at 34.85 s. Roll, rattle and whip lead into the next section. |
| 42.35 | 25–28 | **Dry Land** | Call and response: the guitar calls (beats 1–2) and the pluck answers (beats 3–4). Tribal toms over a four-on-the-floor kick. Snare lift from 48.5 s. |
| 49.41 | 29–36 | **Final drop** | Everything plays: harmonised hook, guitar in octaves, glass line. Extra kick pickups on bar ends. Tom fill at 56.0 s. |
| 63.53 | 37 | **Final hit** | D minor strum, sub drop, guitar fall-off, then the tail. |

Accents to cut on: kicks on every beat; claps at beats 2 and 4; the hook's "sting" (the G♯–A on the 16ths after beat 2 of every Dm bar); a phrase change every 2 bars (3.53 s); a fill, rattle or whoosh at the end of every 4-bar block.
