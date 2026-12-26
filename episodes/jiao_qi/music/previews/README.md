# JIAO QI: three music previews (2026-12-26)

| | V1 THE FORBIDDEN DYNASTY | V2 THE CRAWLING CURSE | V3 THE EMPEROR'S NIGHTMARE |
|---|---|---|---|
| File (15.000 s, 48 kHz / 24 bit stereo) | `JIAO_QI_V1_FORBIDDEN_DYNASTY.wav` | `JIAO_QI_V2_CRAWLING_CURSE.wav` | `JIAO_QI_V3_EMPERORS_NIGHTMARE.wav` |
| Tempo, drop | 134 BPM, 5.373 s | 136 BPM, 5.294 s | 138 BPM, swung, 5.217 s |
| Scale | B yu (B D E F# A) over a flat second | G yu (G Bb C D F), long notes dragged up from the semitone below | F# shang (F# G# B C# E), neither major nor minor |
| Tune | guzheng: two strokes, a leap of a fifth, a last note bent upward | rolled strings: every bar begins one step higher | zigzag in fourths for two beats, then the bass answers |
| Bass | rubber bass that slides between the kicks | rolling sixteenths; its root climbs with the tune | bouncing answers, doubled by plucked strings |
| Special | pipa and dizi answers, temple drum, bamboo clapper | string pattern in threes that walks from left to right, accents off the beat | women shout the lion-drum rhythm, gong on the third stroke |

- `music_only/`: the same without the narrator. `continuous/`: the pieces go on for 12 bars after the drop (about 26 s); each preview is the first 15.000 s of that file, sample for sample. `cues/`: beats, kicks and word times.
- The narrator (Kokoro bm_george) ends 34 ms before the drop.

## Measured (the machine that made this cannot hear)
| | V1 | V2 | V3 |
|---|---|---|---|
| Loudness of the drop / of the opening with voice / of the music alone in the opening (LUFS) | -10.8 / -11.5 / -17.3 | -10.6 / -11.4 / -17.4 | -10.6 / -11.4 / -17.3 |
| True peak; peak after AAC 128k (dBFS) | -2.3; -0.1 | -2.3; -1.6 | -2.3; -0.6 |
| Drop over opening on a phone speaker, music only | +8.5 dB | +9.1 dB | +8.6 dB |
| A speech recogniser writes down the line | word for word | word for word | word for word |
| Choir layer: moments without the ring of an open vowel | none | none | none |

"Grit" (house guide about -21 dB) reads -17 to -19: it comes from the fast decay of the plucked strings, not from noise.

## Rebuild
`cd source && python3 render.py` (needs only `../samples` and `../narration`; `--tmp DIR` for drafts, `JIAO_BARS=7` for speed). `jq.py` instruments, singers, desk; `v1_dynasty.py`, `v2_curse.py`, `v3_nightmare.py` the scores. Checks: `check.py`, `choir_check.py`, `phone.py`, `words_heard.py`, `ears.py`, `check_music_preview.py`.
