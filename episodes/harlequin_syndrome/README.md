# HARLEQUIN SYNDROME

**Stage 1: music previews only. No animation until one version is selected.** Brief: `BRIEF_MUSIC.md`, log: `FEEDBACK_LOG.md`.

| File (`music/previews/`) | BPM | Key | Tune | Bass | Drums |
|---|---|---|---|---|---|
| `HARLEQUIN_V1_DEVILS_MASQUERADE.wav` | 134 | B minor | staccato violins + harpsichord, a climbing baroque sequence, answered by harpsichord runs | bouncing, long-short with octave jumps | tight club kick, cajon and castanet cross-rhythm |
| `HARLEQUIN_V2_LAUGHING_HARLEQUIN.wav` | 136 | C minor | low accordion that jumps a tritone and sighs, mocked by high strings in the same bar | hollow, rolling, swung | four on the floor, swung hats, wood blocks; every fourth bar the band limps in threes |
| `HARLEQUIN_V3_FORBIDDEN_BALL.wav` | 132 | F sharp minor | hypnotic 3+3+2 figure on synth, organ and violins over off-beat pipe organ | rolling sixteenths | heavy club kit, open hats, toms, field drum |

15.000 s, 48 kHz, 24 bit, stereo. Each is a plain cut from a longer piece (`continuous/`, about 25 s written so far); `instrumental/` has no narrator; `cues/` has beats, kicks, words and tune for the animation.
Narrator: Kokoro `bm_george`, 0.10-2.84 s; the drop is on beat 7 (3.09-3.18 s).

Rebuild: `cd music/previews/source && python3 render.py` (uses `samples/`, needs numpy, scipy, numba, soundfile, pyloudnorm). All pitched instruments except the synth layers are CC0 recordings (VCSL, VSCO 2 CE, sfzinstruments, FreePats). No voices or choir.

Checks in `source/`: `check.py` (groove, mix, narrator margin), `check_music_preview.py` (plain cut at full energy), `words_heard.py` (speech recognition), `grit_check.py`, `originality.py` (against every earlier score in the repository), `phone.py`.
