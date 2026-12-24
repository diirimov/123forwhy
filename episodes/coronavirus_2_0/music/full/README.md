# CORONAVIRUS 2.0: the full soundtrack

`CORONAVIRUS_2_0_MUSIC.wav`, 48 kHz / 24 bit, 66.269 s, 134 BPM, 37 bars after a pickup, D minor with an E flat minor last chorus. Instrumental; no voice is synthesised anywhere.
Developed from the approved demo A (`../demos_abc/`, untouched): same tune, same band, same speed.

**The tune is a sneeze:** two breaths (steps 10 and 13), then four falling notes (steps 0 3 6 8). Every fourth bar the band stops dead and a tiny sneeze answers on steps 3 4 5 6 8.

| bars | time | section | what is new |
|---|---|---|---|
| 0-4 | 0.00-7.84 | intro | the two breaths, the tune alone with the bass; the narrator speaks here |
| 5-8 | 7.84-15.00 | full band | brass answers the tune |
| 9-12 | 15.00-22.16 | LOOT | the bass takes the tune, claps |
| 13-16 | 22.16-29.33 | NOSTALGIA | F major, warm saxophone |
| 17-18 | 29.33-32.91 | LOADING | everything stops; a wooden clock |
| 19-20 | 32.91-36.49 | DLC | the breaths climb three times, then silence |
| 21-24 | 36.49-43.66 | THE DANCE | the biggest groove, the tune in full |
| 25-28 | 43.66-50.82 | THE DOCTOR | a low clarinet tells the tune calmly |
| 29-32 | 50.82-57.99 | VERSION UP | up a semitone, everybody plays |
| 33-36 | 57.99-65.15 | UNINSTALL | instruments are removed one by one, the tape sags, everything returns; final hit at 64.25 |
| 37 | 65.15-66.27 | the empty room | two low bassoon notes: bless you. Runs into the first bar without a seam |

Measured (not listened to): -12.5 LUFS, lead tuning median 0 cents, grit median -23.3 dB. All cue times: `cues/CORONAVIRUS_2_0_MUSIC_BEATS.json`.

Rebuild from the enclosed recordings (`samples/`, public-domain and CC0 libraries, credits in `../demos_abc/README.md`):
```bash
cd music/full/source && python3 render.py full          # the same file, bit for bit (checked in an empty home folder)
CORONA_TMP=/tmp/corona python3 render.py full --stems --tmp   # every bus as its own WAV
```
