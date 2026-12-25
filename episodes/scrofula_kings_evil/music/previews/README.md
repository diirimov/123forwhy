# SCROFULA: THE KING'S EVIL (1660), three 15-second music previews

Phase 1, music only (`../../BRIEF_MUSIC.md`). Waiting for the user's choice; no animation before that.
48 kHz / 24-bit stereo, exactly 15.000 s, all at -12.0 LUFS so that none wins by being louder. No narration.

| File | Tempo, key | The idea |
|---|---|---|
| `SCROFULA_V1_ROYAL_TOUCH.wav` | 134, D minor | the harpsichord bows and skips, violas and cellos answer from below; a snarling bass rolls into every kick |
| `SCROFULA_V2_THE_KINGS_EVIL.wav` | 136, G minor | one plucked line that counts in threes over a kick in four; a heavy bass; every fourth bar breaks the spell |
| `SCROFULA_V3_GOLDEN_CURSE.wav` | 132, A minor, swung | the violin falls down a crooked stair and jumps back with a grin, the harpsichord snatches the tune away; funk bass, coins |

## The tunes (16 steps per bar)
```
V1  D E F - A - F -  . Bb - A G - E -   |  D E F - A - F -  . G - E C# - A -            the call is said twice, the answer changes; nobody plays the tune on beat 3
V2  G . d Bb . d A . d Eb . d F# . A .  |  G . d Bb . d A . d C . d A . F .             capitals = the tune, d = the open string that knocks back; E flat to F sharp = the evil
V3  E . D# D . C . A . . F . E . C .    |  A . . C . . /E . | . a c . e d# c a          violin (/ = slides up), small letters = harpsichord
```

## What happens when
| | V1 | V2 | V3 |
|---|---|---|---|
| 0.00 | tune, bass, full drums | riff, bass, full drums, hall drums | tune, bass, full drums |
| before the drop | 6.38 a run; the kick holds its breath for one beat | **5.29 break 1**: everybody strikes together, falls onto A flat, voices fall | 6.82 one beat without a kick |
| **drop** | **7.16** saws, choir, low brass, strings in 16ths | **7.06** a bowed voice over the riff | **7.27** violins in octaves, disco strings |
| inside it | 10.75 E flat major, the highest note | **12.35 break 2**: the whole hall dances in triplets | 10.91 the stair a third higher |
| bar 9 | 14.33 roles change on a chord nobody expects | 14.12 the riff goes on over E flat | 14.55 the harpsichord takes the tune, over F |

**No ending at 0:15.** Each piece is written 16 bars long (28 to 29 s, `continuous/`), mixed and mastered whole; the preview is samples 0 to 720000 of it, nothing done to the last ones. The drop is at bar 5, so the cut falls in the middle of its eight bars.
Checked with `/tools/check_music_preview.py`.

## What was taken from the earlier tracks (methods, no material)
Kuru and Tetanus: hook on sample 0, bass alive between the kicks, one "wrong" note as a fingerprint, a second voice that answers. Dancing Plague: four on the floor, claps on 2 and 4, short cell with 3+3+2 accents. The Infected Ballroom, The Devil's Violin, The Cursed Dance: tonal balance, strings that ring out instead of being cut, low end shared between kick and bass.

## Checks (measurements, not a listening test: the machine that made these files cannot hear; the ear test is the user's)
| | V1 | V2 | V3 | approved tracks |
|---|---|---|---|---|
| One-beat pulse | .88 | .76 | .64 | .59 to .90 |
| Low end between the kicks against on them, dB | -2.6 | -2.8 | -4.7 | -1.4 to -4.0 |
| Loss on a phone speaker (above 350 Hz), LU | -5.0 | -5.0 | -5.2 | -2.5 to -8.4 |
| Loss in mono, LU | 0.3 | 0.3 | 0.2 | 0.1 to 0.5 |
| 3-8 kHz against the whole, dB (higher = harsher) | -21.7 | -21.0 | -19.3 | -18.2 to -22.5 |
| Grit, median, dB (house limit about -21) | -24.0 | -24.8 | -22.6 | |
| True peak, WAV / after 128k AAC, dB | -2.4 / -1.9 | -2.5 / -1.6 | -2.5 / -1.8 | |
| Listener model, "makes you dance" minus "background music" | +4.8 | +2.1 | +1.7 | -9.7 to +2.8 |

- The listener model (MusicCoCa) also helped to choose sounds and set faders, so it flatters these three. It is a direction finder, not proof.
- V3's bass leaves more air between the kicks than the approved tracks do; it is a funk line with rests.
- An independent reviewer read the scores twice. The first drafts had V2's riff note for note in Bach's "Little" Fugue (BWV 578), V1's sequence on the skeleton of "Autumn Leaves", V3's stair near "Sunshine of Your Love", and endings that sounded like endings: all rewritten. The comparison with known tunes is from memory, not from a database.
  After the second reading V2's leap was changed from D to E flat (the D came close to "Hedwig's Theme"); this last version was checked with `clash.py`, not read a third time.

## Files
`source/song_v1.py` `song_v2.py` `song_v3.py` = scores, arrangement and mix; `scrof.py` = the players of this episode; the rest = a frozen copy of the studio of LEPROSY. `cues/*.json` = every beat, kick, note, section and event with its time. `NOTATION.txt` = the written parts. `samples/` = the recordings in use.

```bash
pip install numpy scipy soundfile numba pyloudnorm
cd source && python3 render.py v1 v2 v3        # about 40 s, bit-identical, needs only ../samples
```
To expand the chosen one: raise `NB`, extend `TUNE`/`WAY`/`VN`, `BASS`, `PLAN` and the arrangement; bars 1 to 8 stay as they are. Bars 9 to 16 already hold the change of roles and a second theme. New notes may need the libraries (`samples/README.md`).
