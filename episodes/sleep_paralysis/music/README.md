# SLEEP PARALYSIS: three 15 s music hooks (stage 1)

**Status (2026-12-23): V2 THE SHADOW selected. Full track: `SLEEP_PARALYSIS_V2_FULL_60S.wav` (see `../README.md`).**

| File | BPM / key | Hook | Bass | Signature |
|---|---|---|---|---|
| `SLEEP_PARALYSIS_V1_WAKE_UP.wav` | 134, G minor, swing .55 | detuned kalimba + lute-stop pluck: D Eb D G F# G Bb, beat 4 left empty | rubber bounce, off the kick, octave pops | "wake up" slot answers every bar, breath puffs in the beat; stop at 1.34 s, **drop at 1.79 s** |
| `SLEEP_PARALYSIS_V2_THE_SHADOW.wav` | 136, A minor, swing .53 | balafon, clarinet, bassoon, synth: A A Eb D A C B G# (tritone leap) | stomp bass with octave kick-back, rolling at the peak | three door knocks answer every bar; a real laugh slowed to a low "huh"; knuckles-only beat at 6.62 s, peak at 7.06 s |
| `SLEEP_PARALYSIS_V3_333_AM.wav` | 131, Bb minor, swing .54 | music box in threes over four: Db C A Bb F Gb | rolling 16ths with a climbing tail | flute + real female "ooh" answer from bar 3; reversed breaths; hook rewinds at 6.87 s and restarts at 7.33 s |

48 kHz / 24-bit stereo, 15.000 s, all -12.5 LUFS, -1.35 dBTP, no clipping. `cues/*_BEATS.json`: beats, kicks, notes,
chords, cues, mix settings. Checked by measurement (`source/sp_qa.py`), not by ear.

## What was studied
KURU V3, TETANUS and DANCING PLAGUE masters + scores. ("Demonic Faces" is not on any branch of this repository.)

| | Kuru | Tetanus | Dancing Plague | V1 | V2 | V3 |
|---|---|---|---|---|---|---|
| bass between kicks vs kick (`off_gap`, dB) | -2.2 / -2.5 | -3.2 / -3.6 | -3.2 | -2.2 / -1.8 | -2.7 / -2.3 | -2.2 / -2.0 |
| crest (dB) | 11.8 / 11.1 | 12.4 / 12.3 | 9.9 | ~12.3 | ~12.2 | ~12.5 |

Kept principles: four-on-the-floor with a long sub, bass in the gaps, hook from sample 0, a planned hole in the hook that a
signature sound fills, one "wrong" note, a stop paid off on the next downbeat. No shared interval+rhythm figure with Kuru or Tetanus.

## Human sounds (`samples/human`, cut by `source/extract_human.py`): all real recordings
- Breaths and the "ooh": volunteers of **Coswara** (IISc Bangalore, github.com/iiscleap/Coswara-Data @4942c97, **CC BY 4.0: credit it
  in the post**; trimmed, filtered, some reversed). They stop at 8 kHz.
- `ha1-4`: the group laugh the user supplied for Kuru, slowed down and saturated. `gasp_m`: from Medieval Medicine (spare).
- **There are no spoken whispers yet.** Each whisper slot is held by a two-puff real breath with the rhythm of the words.

## ElevenLabs recordings wanted
Dry mono WAV, 48 kHz, no music or reverb. Drop them in `samples/elevenlabs/` and re-render: `sp_kit.whisper_slot` picks them up,
aligns the attack and rotates `_1 _2 _3` takes.

| File | Voice, text, direction | Length | Used in |
|---|---|---|---|
| `F_wake_up_1..4.wav` | woman ~30, [whispers] "Wake up..." unvoiced, lips on the mic, second word higher; one tender, one amused, one urgent, one flat | 0.45-0.6 s | V1, every bar |
| `F_dont_move_1..2.wav` | same woman, [whispers] "Don't move..." | up to 0.8 s | V3 |
| `F_its_here_1..2.wav` | same woman, [whispers] "It's here..." | up to 0.7 s | V3 |
| `F_behind_you_1..2.wav` | same woman, [whispers] "Behind you..." | up to 0.8 s | V3 |

## Rebuild
Clone github.com/sgossner/VCSL (c1ea7bc) and VSCO-2-CE (4403009), both CC0; set `VCSL_DIR`, `VSCO2_DIR`;
`pip install numpy scipy numba soundfile pyloudnorm librosa`; `cd source && python3 render_sp.py 1 2 3 [--stems DIR]` (about 20 s).
Scores: `sp_v1.py`, `sp_v2.py`, `sp_v3.py`. New sounds: `sp_kit.py`. The rest is the house engine from
`claude/gallant-cannon-mkkric`, unchanged.
