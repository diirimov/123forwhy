# THE POISONED CANDY: three 15-second music previews (2026-12-30)

Status: **waiting for the owner's choice.**

| | V1 THE CURSED CANDY SHOP | V2 ARSENIC WALTZ | V3 SWEET LITTLE DEATH |
|---|---|---|---|
| File (48 kHz, 24-bit, stereo, 15.000 s) | `POISONED_CANDY_V1_CURSED_SHOP.wav` | `POISONED_CANDY_V2_ARSENIC_WALTZ.wav` | `POISONED_CANDY_V3_SWEET_LITTLE_DEATH.wav` |
| Tempo, key | 134 BPM, C minor (opening in C major) | 132 BPM, B minor, beats divided in three | 136 BPM, G minor |
| Drop / narrator | 4.030 s / 0.28 to 3.99 s | 4.091 s / 0.34 to 4.05 s | 3.971 s / 0.22 to 3.93 s |
| The idea | a music box plays the shop tune in major; at the drop the same tune comes back in minor on a fairground organ and short violins | a held F#, a turn, a swoon up to D; harpsichord plays oom-pah-pah inside every beat over a rolling bass | one fixed rhythm; the box asks, a dark plucked synth answers, sopranos add a short "Ah!" |
| Bass | springy, hops an octave off the kick | rolls on the second and third triplet | hollow bounce, syncopated against the tune |
| In the 15 s | hook from the drop, more layers at about 7.6 s, the "carousel" variation at about 11.2 s | hook, ostinato grows at about 7.7 s, the floor gives way (bass walks down) at about 11.4 s | call and answer, shaker and rim at about 7.5 s, the rhyme over E flat at about 11 s |

Each preview is the first 15.000 s of a 29 s piece (`continuous/`), sample for sample: no fade, no final hit, no
slowing. Narrator: Kokoro `bm_george`, "In 1858, eating just one of these candies could kill you.", 3.72 s.

## The hooks

```
V1  G5 . G5 Eb5 . . C6 . B5 C6 D6 . G5 . Ab5 .        accents 3+3+2; bar 4 leaps to D flat (the poison note)
V2  F#5 . . | G5 . F#5 | D6 . . | C#6 . B5            "DAA da-da DAA daa-da", one group per beat
V3  G5 . . G5 . . D6 . C#6 . D6 . Bb5 . . .           answer: G4 G4 Eb5 D5 Eb5 C5
```

## Measured on the delivered files

The machine that made these cannot hear. Everything below is a measurement or a model's opinion; the ear test is the
owner's.

| | V1 | V2 | V3 |
|---|---|---|---|
| Loudness (whole / music under the narrator), LUFS | -10.5 / -16.8 | -10.5 / -16.6 | -10.5 / -16.8 |
| True peak, WAV / after AAC 128k, dBFS | -2.0 / -1.1 | -2.0 / -1.7 | -2.0 / -1.3 |
| Speech recogniser (Whisper), plain and phone speaker | word for word | word for word | word for word |
| Same with added street noise | "eating" heard as "meeting" | "In" lost | word for word |
| Listener model (MusicCoCa), "makes you dance" minus "background, game, MIDI" | -5.9 | -9.4 | -7.1 |
| Grit, median, dB (house guide about -21 or lower) | -20.6 | -23.1 | -24.3 |

For scale on the listener model, approved earlier tracks: Cholera V1 -6.4 (measured here), Kuru -6.8 and Tetanus
-6.2 (from the Great Lafayette notes). It is a direction finder, not proof.

Also checked: the preview is a plain cut at full energy (`check_music_preview.py`); mono loses under 0.5 dB; no
full-scale samples; the choir's vowel is open (`choir` stem, no closed "Mmm"); longest run of identical intervals with
any written tune in this repository: 6 notes (`originality.py`, 302 files). A second agent read the scores once: no
known tune recognised (from memory); its findings fixed the timpani pitch, two plucked notes, one harp note, and made
V2's rhythm and V3's bass different from V1's.

## Known weak spots

- V2 scores lowest for "dance" on the listener model: the waltz lives in triplets and the violins hold long notes.
- V1 and V2: a sound classifier hears a little "video game music" in the lead (peak 19 and 17 of 100), none in V3.
- V1: its grit is a little above the guide.
- "Demonic Faces" and "Saint Anthony's Fire" are on no branch of this repository, so they could not be studied.
  Studied instead: Kuru, Tetanus, Scrofula, and the newer approved Cholera, Great Lafayette and Aachen.

## Credit line if V3 is chosen

Choir samples derived from VocalSet (Wilkins, Seetharaman, Wahl, Pardo 2018), CC BY 4.0,
https://doi.org/10.5281/zenodo.1442513 (epic-choir by thepok). V1 and V2 use only CC0 recordings.

## Folder

| | |
|---|---|
| `continuous/` | each piece to its end, 29 s (14 bars after the drop) |
| `music_only/` | the previews without the narrator |
| `stems/` | FLAC, whole piece, nine or ten groups; they add up to the mix before the master chain (EQ, glue, clipper, limiter) |
| `cues/` | beat map (JSON and CSV with 60 fps frames): tempo, drop, beats, downbeats, kicks, claps, every melody and bass note, narrator words |
| `narration/` | the narrator take, dry, with word times |
| `samples/` | the recordings really played (a rebuild needs no sample library) |
| `source/` | scores `v1_shop.py`, `v2_waltz.py`, `v3_sweet.py`; players and desk `candy.py`; `render.py`; checks |

## Rebuild and extend

```bash
pip install numpy scipy numba soundfile pyloudnorm    # and ffmpeg
cd source && python3 render.py --stems                # about 3 minutes; reproduces the previews to 24-bit dither
```

To extend the chosen version, raise the bar count in its `Clock(...)` and lengthen `FORM`; `continuous/` already holds
14 bars after the drop. Levels and master gain are worked out on the first 15 s; compare the new opening with the
approved file after extending. New notes outside the packed recordings need the libraries again (`samples/README.md`).
The checks need more: `sherpa-onnx` (Whisper base), `tensorflow`, `tf-keras`, `sentencepiece` (YAMNet, MusicCoCa),
`pocketsphinx` and `kokoro-onnx` (only for a new narrator take).
