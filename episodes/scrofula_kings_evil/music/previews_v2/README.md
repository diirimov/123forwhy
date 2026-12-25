# SCROFULA: THE KING'S EVIL (1660), second round: three 15-second openings WITH the narrator

Brief: `../../BRIEF_MUSIC_REVISION.md`. Waiting for the user's choice; no animation before that. The first round stays untouched in `../previews/`.
48 kHz / 24-bit stereo, exactly 15.000 s, -12.4 to -12.5 LUFS each. The same without the voice: `music_only/*_MUSIC.wav`; the whole pieces (12 bars after the drop): `music_only/*_CONTINUOUS*.wav`.

| File | Tempo, key | Under the voice | The breath | The drop |
|---|---|---|---|---|
| `SCROFULA_V1_ROYAL_TOUCH_NARRATED.wav` | 134, D minor | a low harpsichord hints at the tune; after "king" the harmony turns to B flat major, choir | one hand runs up the keyboard | **4.48 s**, everybody; the usher's staff knocks in the gaps (7.61, 11.19) |
| `SCROFULA_V2_THE_KINGS_EVIL_NARRATED.wav` | 136, G minor | a drum behind a palace door, a lyre, men humming, hand drums faster and faster | half a beat of nothing, one shout | **4.41 s**, the door flies open; the men answer HOH - HOH (7.50, 11.03) |
| `SCROFULA_V3_GOLDEN_CURSE_NARRATED.wav` | 132, A minor, swung | plucked strings on tiptoe, finger snaps; a coin after "king" | one coin, the violin creeps up in semitones | **4.55 s**, it arrives; the harpsichord creeps back up in the gaps (7.73, 11.36) |

Narrator: Kokoro `bm_george`, 0.12 to 4.01 s: "In 1660, thousands believed only a king could cure this disease." (`narration/`: raw take, finished take, word times).

## The tunes of the drops (16 steps per bar)
```
V1  D C# D - A - F -  . Bb - A G - E -   |  F - E C# - - E - D - - - [staff: DUM . DUM DUM]
V2  G - - Bb - - A -  - Eb - - D - D -   |  C - - Bb - - A F# G - - - [HOH - HOH -]
V3  E - D# D - C - A  - . F - E - C -    |  D - C# C - G# - A - - - - [coin] c# d d#
```
All three run away for a bar and come home to one long note; the hole after it belongs to an answer.

## What the old openings really do (measured on the finished Tetanus and Kuru films and the Dancing Plague stems)
| | Tetanus / Kuru / Dancing Plague | first round | this round V1 / V2 / V3 |
|---|---|---|---|
| Level below 110 Hz under the voice, in the breath, in the drop (dB) | Tetanus, music alone: -72 / -55 / -17 | the same from the first sample | -38 / -56 / -15, -27 / -64 / -15, -51 / -59 / -16 |
| The beat before the drop, first two beats of the drop (LUFS) | Tetanus film -21.9, -14.6 | no difference | -20.7, -10.9 / -20.4, -11.2 / -20.1, -11.1 |
| Tune in front of the band, 350 to 4500 Hz (dB) | Dancing Plague +6 to +10 | -2 to +1 | +4.6 / +3.5 / +3.9 |
| Floor | drum and bass take turns on plain eighths, the bass lets go before the drum | busier figures, few gaps | as in the old ones |
| Crest of the drop (dB) | 12.4 / 11.8 / 9.8 | 10.2 to 10.6 | 10.9 / 10.3 / 10.8 |

No melody, bass line or drum pattern was taken from them.

## Checks (measurements and models, not a listening test: the machine that made these files cannot hear)
- Words: a speech recogniser that does not know the line (Whisper base.en, `source/words_heard.py`) writes down the full sentence from the finished V2 and V3, plain and through a simulated phone speaker (once "And" for "In"); in V1 it misses the short "In" when listening plain. Voice over music in the speech band: median +8 to +9 dB, weakest tenth about +1.5 dB.
- Tune: a transcription network finds every note of the tune in the first six bars after the drop in all three.
- The excerpt rule: `/tools/check_music_preview.py` passes; the seconds before and after 15 s differ by 0.3 dB at most. The cut falls inside a phrase on the dominant (V1 bar 6 step 14, V3 bar 6 step 12); in V2 it falls on a bar line in the middle of the song.
- True peak after 128k AAC: -1.3 / -2.1 / -2.0 dB. Grit -21.9 / -22.3 / -20.9 dB (house guide about -21: V3's violin is the roughest of the three). Loss on a phone speaker -3.4 to -3.9 LU, in mono 0.3 LU at most.
- A second agent read the first draft of these scores. Changed because of it: V1's figure 1-2-3-5-3 ("In the Hall of the Mountain King") became a court mordent and bar 5 became major; V2's hint was the second bar of Bach's BWV 578 again, and its shout already sang the home chord; V3's bar 2 came close to the Habanera of "Carmen" and its landing had no bass. The corrected scores were checked with `clash.py`, not read a second time. The comparison with known tunes is from memory, not from a database.

## Rebuild
```bash
pip install numpy scipy soundfile numba pyloudnorm
cd source && python3 render.py v1 v2 v3        # under a minute, bit-identical, needs only ../samples and ../narration
```
`song_v1.py` `song_v2.py` `song_v3.py` = scores, arrangement, mix; `scrof2.py` = the players of this round; `narrator.py` = the voice (a new take needs `kokoro-onnx`); `look2.py` = the table above; the rest is the studio of the first round. `cues/*.json` = every beat, kick, note and event with its time; bar 1 there is the drop.
To expand the chosen one: raise `NB`, extend `TUNE`, `PLAN`, `BASS` and the arrangement; everything up to bar 6 stays as it is.
