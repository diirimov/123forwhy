# SCROFULA, ROYAL TOUCH: the choir revision, V1A and V1B

Brief: `../../BRIEF_CHOIR_REVISION.md`. Waiting for the user's choice; no animation before that. The approved original is kept apart in `../approved/`.
48 kHz / 24-bit stereo, exactly 15.000 s, a plain excerpt of a longer piece. Without the voice and in full length: `music_only/`. The parts in letters: `CHOIR_PARTS.txt`; times of every sung note: `cues/`.

| File | The choir |
|---|---|
| `SCROFULA_ROYAL_TOUCH_V1A_MAJESTIC_CHOIR_NARRATED.wav` | long "Aaah" lines, one breath per phrase: A - F - D - E, then home with the tune: F E C# D. Church harmony (a fourth that resolves over the usher's staff) |
| `SCROFULA_ROYAL_TOUCH_V1B_CROWD_HOOK_CHOIR_NARRATED.wav` | a hook in threes over the drum in four, A - C - D - leap to G, the same in bars 1 and 3; the choir answers the tune together with the usher's staff (7.61 s, 11.19 s) |

## What is new and what is not
- New: only the choir after the drop. It replaces the few quiet choir accents that were there. It enters on the drop (4.478 s).
- Not touched: narrator, tune, bass, drums, harmony, tempo, drop. The band is mixed as approved and mastered with the approved gain. Until 12 ms before the drop (where the first sung note begins) both files equal the approved one to the last bit of 24.
- The singers are those of the chord on "king" (recorded people, `epic-choir` from VocalSet), now on written lines: four parts, each sung by two groups, notes joined by a small slide, breaths where the score has them. No synthetic voice, no chopping.
- The drop is 0.9 (V1A) and 1.1 LU (V1B) louder than the approved one, because the choir was added and nothing was turned down.

## Checks (measurements and models, not a listening test: the machine that made these files cannot hear)
| | approved | V1A | V1B |
|---|---|---|---|
| Loudness whole / drop (LUFS) | -12.4 / -11.8 | -11.7 / -10.9 | -11.5 / -10.7 |
| Choir against the tune, 350 to 4500 Hz (dB) | - | -1.6 | -0.6 |
| Choir against drums, bass and chords, same band (dB) | - | +3.2 | +4.2 |
| Notes of the tune a transcription network still finds | 100 % | 100 % | 100 % |
| Level below 120 Hz in the drop, change (dB) | - | -0.14 | -0.16 |
| Choir inside one beat, four sixteenths (dB) | - | -3.8 -1.0 0 -0.1 | -4.1 -1.1 0 -0.3 |
| Tuning of the sung notes, 90 % within (cents) | - | 10 | 13 |
| Peak after AAC 128k (dBFS) / grit (dB) | -1.3 / -21.9 | -1.3 / -21.9 | -1.4 / -21.4 |

- A sound classifier (YAMNet) calls the choir alone "Choir" first; inside the full mix it does not name it, so whether the choir is loud enough is for ears to decide.
- A speech recogniser writes the narrator's line exactly as it does for the approved file (it misses the short "In" when listening plain, in all three).
- Two rebuilds are bit-identical. The excerpt rule (`/tools/check_music_preview.py`) passes.
- A second agent read the first draft of the parts. Changed because of it: V1A opened with the first six notes of "Greensleeves" (A C D E F E); V1B's hook now returns in bar 3; four rubs against the tune, the run and the bass.

## Lesson: which choir takes to use
In the forte takes of sopranos and altos the vibrato is so wide that the voices stand 60 to 80 cents apart. The mf takes are in tune within about 8 cents once the note has settled (from .15 to .5 s into the recording). `choirlib.ENTER` holds the entry points.

## Rebuild
```bash
cd source && python3 render_choir.py a b        # needs only ../samples, ../../previews_v2/samples and ../../previews_v2/narration
```
`choir_a.py`, `choir_b.py` = the parts, chords, mix; `choirlib.py` = the singers, the side-chain, the cathedral; `song_v1.py` = the approved band without its old choir accents; `song_approved.py` = the approved song (gives the master gain); `look3.py`, `choir_heard.py`, `choir_tune.py`, `same_choir.py`, `clash_choir.py` = the checks (first `render_choir.py a b --tmp --stems`).

## Credit line that must go with the video
Choir samples: "epic-choir" by thepok, made from VocalSet (Wilkins, Seetharaman, Wahl, Pardo), CC BY 4.0.
