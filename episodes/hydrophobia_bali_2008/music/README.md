# HYDROPHOBIA — THE FEAR OF WATER — soundtrack V1

Original instrumental for the animated short about the **2008–2010 rabies outbreak in Bali** (hydrophobia,
painful swallowing spasms, neurological decline). A dark, hypnotic, tropical gamelan dance track in the house
formula: a four-on-the-floor kick, a hook from sample 0, claps on 2 and 4, a bass tied to the kick, stop-time
freezes, a final hit and a seamless loop. **The water drop is a pitched instrument and the signature motif.**

**Status:** V1 delivered for review on 2026-12-07. Not approved yet. Once it is approved it is locked (CLAUDE.md §0.2).

## Deliverables
| File | Spec |
|---|---|
| `HYDROPHOBIA_FINAL.wav` | 48 kHz / 24-bit PCM stereo, **61.739 s**, **−14.0 LUFS** integrated (ffmpeg ebur128 −13.9), **−1.20 dBTP** true peak, sample peak −1.21 dBFS, LRA 2.2 LU, no clipping, seamless loop |
| `stems/HYDRO_STEM_0x_*.wav` | 8 stems at the master's gain before the glue compressor and limiter: drums, kendang + percussion, bass + jegog, lead (suling + gangsa), kotekan + reyong, bamboo, **water**, gongs |
| `HYDROPHOBIA_BEATMAP.json` | bpm, beats with energy, downbeats, sections, cues, ranked accents, the two spasm stops, every event per layer (kick, clap, kendang strokes, kempli, reyong, kotekan, angsel, drops, drips, plunks, riser drops, gong, kempur, jegog) and all 202 melody notes with pitch |
| `HYDROPHOBIA_BEATS.csv`, `HYDROPHOBIA_EVENTS.csv` | one row per beat / one row per sync event (time, bar, beat, event:note) |
| `HYDROPHOBIA_MARKERS_audacity.txt` | label track (sections, cues, accents) |
| `QA_REPORT.txt` | loudness per section, stem balance, octave bands vs Yellow Fever and Dancing Plague, mono, phone proxy, loop seam, grit |
| `source/` | the generator (see "Rebuild") |

## Musical identity
- **Tempo / metre:** 138 BPM. One 6-beat intro bar (0–2.609 s), then 34 bars of 4/4. Beat entrance at **2.609 s**.
  Bar *n* (n ≥ 1) starts at `2.6087 + (n−1) × 1.73913 s`.
- **Scale: pelog selisir on E** in gamelan tuning, not 12-TET: ding dong deng dung dang = E, F+20, G−10, B, C+10
  (0/120/290/700/810 cents). Every instrument, including the bass and the droplets, uses the same tuning. The E–F
  half step is native to selisir, and it is also the channel's Phrygian ♭2 fingerprint.
- **Hook "Tirta" (holy water):** a 3+3+2 | 3+3+2 figure (16ths 0 3 6 | 8 11 14). Repeated E, a half-step push to F,
  then the **tritone leap F→B** (the unease), falling back through G–F. The call ends open on B4, the response
  closes F4→E4. Each phrase end is **answered by water drops** (B5-G5-E5, F5-E5).
  `CALL  E5 E5 F5 | B5 G5 F5 ‖ E5 C5 B4 C5 B4~`   `RESP  E5 E5 F5 | B5 G5 F5 ‖ E5 C5 B4 G4 F4 E4~`
- **Lead:** suling (bamboo ring flute: VCSL recorder body + breath + "flick" grace notes) **doubled by a gangsa
  pair**. This is the Dancing Plague "pipe + fiddle" colour moved to Bali.
- **Gamelan:** gangsa with **ombak** (pengumbang/pengisep tuned 6.5 Hz apart, so they shimmer); **kotekan**
  interlocking 16ths generated from the melody (polos left, sangsih right; telu, and empat at the climax); reyong
  kettle-gong stabs; **angsel** (sudden unison ensemble accents cued by the kendang); kendang lanang/wadon interlock;
  kempli on the offbeats (the hat role); ceng-ceng 16ths; **gong ageng** every 8 bars and **kempur** every 4 (the
  real VCSL bossed gong, retuned, with a slow ombak throb).
- **Bamboo:** rindik/tingklik (bamboo xylophone) bounce, angklung shimmer, and **jegog** (giant bamboo tubes)
  doubling the bass on downbeats.
- **Low end:** a club kick with a sub bloom, a pluck bass (gallop, then dark, then a rolling climax pattern) with a
  pure sub, all sidechained to the kick and mono below 120 Hz.
- **The water drop:** a physically shaped drop (a bubble-resonance chirp that settles on a tuned pitch, a surface
  impact and a small second bubble) in a stone-well reverb with dotted-8th echoes. The motif develops through the
  track: it **answers** the hook → becomes a **drip rhythm** → gets its **own ostinato** against the kotekan → becomes
  **deep plunks** and an F–E semitone **shiver** in the dark part → is the only sound left in the **spasm stops** →
  **doubles the melody** an octave up at the climax ("water glockenspiel") → **falls down the scale** back into
  the hook at the loop point.
- **Not used (PRODUCTION_MEMORY §3):** no voices of any kind, no screams, no scraping, grinding or harsh metal
  (every metallic partial is low-passed and decays fast), no horror drones, no breakdown longer than 0.87 s.

## Structure and cue sheet (bar 1 = beat entrance; "bar.beat")
| Time (s) | Bar | Section / event | Picture idea (for later; animation not started) |
|---|---|---|---|
| 0.000 | intro | **HOOK** alone on suling + gangsa, klentong. The narration window (intro ≈ −17.3 LUFS, about 3 LU under the body) | frame 0 in the story: a glass of water held out, a hand trembling |
| 1.739 | intro b5 | **first drops answer the hook** B5-G5-E5 | three drops fall from a ladle |
| 2.065 | intro | bubble riser (accelerating drops) + kendang pickup | |
| **2.609** | 1.1 | **BEAT IN:** gong ageng, kick, bass, claps, kendang | title card on the gong |
| 4.239 / 5.652 | 1.4.75 / 2.4 | drop pickup; drops answer the call | |
| 6.087 | 3.1 | reyong stabs enter | |
| 9.130 / 9.348 | 4.4 | kendang fill; drops echo F–E | |
| **9.565** | 5.1 | kempur; **kotekan in** (polos L / sangsih R), ceng-ceng, drip rhythm | |
| 12.391 | 6.3.5 | **angsel** (unison accents on 16ths 10 and 13) interlocked with drops | |
| 13.043 | 7.1 | ceng-ceng full 16ths, rindik doubles the hook | |
| 16.087 | 8.4 | bubble riser + kendang fill | |
| **16.522** | 9.1 | **BUILD:** gong, ornamented hook (16th turn into the tritone), the drops' own ostinato | |
| 19.348 | 10.3.5 | angsel + drops | |
| 20.000 | 11.1 | kendang switches to the driving pattern | |
| **23.478** | 13.1 | kempur; **second tune** (G B C B G F E), kantilan octave, rindik bounce, angklung | |
| 26.304 | 14.3.5 | angsel + drops | |
| 29.130 / 29.565 | 16.2 / 16.3 | bubble riser to G6, kendang fill | |
| **30.435** | 17.1 | **DARK:** gong + **deep plunk**; the hook **inverted** on low suling over an **F bass under B** (tritone) | |
| 33.044 | 18.3 | **shiver**: suling E–F trill (the swallowing spasm as a melody), low drops F4–E4 | |
| 35.000 | 19.3.5 | angsel | |
| **36.957–37.391** | 20.4 | **SPASM STOP 1 (0.43 s):** the band chokes; only the low suling and stuttering F–E drops continue | total freeze |
| 37.391 | 21.1 | slam back: kempur + plunk | |
| 40.000 | 22.3 | **choke**: kotekan damped to 32nd fragments + shiver | |
| 41.957 | 23.3.5 | angsel | |
| **43.478–44.348** | 24.3 | **SPASM STOP 2 (0.87 s):** only rushing drops | the longest freeze |
| **44.348** | 25.1 | **CLIMAX DROP:** gong, big kick; **drops double the melody**, rolling bass, kotekan, reyong on every accent | biggest event |
| 47.174 | 26.3.5 | angsel + drops | |
| 50.435 / 50.870 | 28.3 / 28.4 | bubble riser, kendang fill | |
| **51.304** | 29.1 | gong; **the call climbs to E6** (the highest note), kotekan empat, angklung | |
| 54.130 | 30.3.5 | angsel + drops | |
| 56.957 / 57.391 | 32.2 / 32.3 | bubble riser to G6, kendang fill | |
| **58.261** | 33.1 | **final phrase**, unison cadence F→E | unison turn to camera |
| 59.130 | 33.3 | last kendang fill | |
| **60.000** | 34.1 | **FINAL HIT on E:** gong ageng, kick, bass, gangsa + reyong unison, suling | payoff image |
| 60.870–61.522 | 34.3 | **the last drops fall E6-B5-G5-F5**, leading into the hook at 0.000 s (seamless loop) | final question; loop |

Sync density: 53 logged accents, the largest gap between them 3.05 s, with a drop, a stab or an angsel in almost
every bar. Every placed note is in the beat map.

## QA (from `QA_REPORT.txt`; you cannot hear it from these numbers, so please listen)
- Loudness by section: intro −17.3, groove −14.8, build −14.0, dark −14.2, **climax −12.8**, ending −14.3 LUFS.
  The intro is quiet to leave room for the narration; the climax is the loudest part, as in the house standard.
- Limiter at most 1.8 dB of gain reduction (an oversampled soft knee catches the rare kick + clap + kendang
  peaks). Mono fold-down −0.16 LU. Phone proxy −4.8 LU (Yellow Fever −4.4, Dancing Plague −8.0).
- Octave balance within about 2.5 dB of the approved Yellow Fever master from 40 Hz to 5 kHz. The top octave is
  about 7 dB softer, on purpose: there are no harsh metal transients.
- **Grit −25.8 dB median / −19.3 worst**, the same as the approved Yellow Fever (−25.8) and in the clean group.
- The melody stem carries about 55–60 % of the 400 Hz–3 kHz energy in every section (the melody leads), and the
  water stem comes next.
- The "click candidates" are mallet, drop and kick-beater attacks (checked: no sample discontinuities). Loop seam
  jump 0.0008. The "lead pitch" line is confused by the gangsa ombak beating in the same stem; the suling alone
  measures within ±8 cents of the pelog targets.

## Rebuild
```bash
source setup/env.sh                                   # repository root; VCSL must be installed (setup/setup_env.sh)
cd episodes/hydrophobia_bali_2008/music/source
YF_CACHE=$HOME/.cache/hms/hydro_cache python3 render.py .. --fresh     # ~80 s; writes everything listed above
python3 qa.py .. ../../../../archive/episodes/yellow_fever_1793/yellow_fever/YELLOW_FEVER_FINAL.wav
python3 grit_check.py ../HYDROPHOBIA_FINAL.wav
```
`song.py` is the score and arrangement, `bali_inst.py` the Balinese and water instruments, `instruments.py`
(recorder, kick, bass), `dsp.py` and `samples.py` the shared VCSL engine (Yellow Fever lineage), `render.py` the
mix, master and exports. The render is deterministic (seeded).
