# THE DEAD QUEEN'S DANCE (1863): BPM & beat map

**142 BPM**, C# minor (harmonic), 4/4. Beat = 0.422535 s, bar = 1.690141 s. 38 bars to the loop point at **64.225 s**, file 65.00 s (ring-out). Master -13.98 LUFS integrated, -1.45 dBTP.

Beat *i* is at *i* × 60/142 s exactly (first downbeat 0.000 s). All beats are in `_beats.csv` and the JSON.

## Sections

| Section | Bars | Start (s) | End (s) | What happens |
|---|---|---|---|---|
| intro | 1-2 | 0.000 | 3.380 | Signature melody alone on valiha (bars 1-2: hook a, b) over a ghost bow; space for narration |
| rise | 3-4 | 3.380 | 6.761 | Hook c, d; kaiamba rattle, congas and the first bass bounce enter; snare roll into the drop |
| drop_1 | 5-12 | 6.761 | 20.282 | Explosive first drop: four-on-the-floor, bounce bass, claps, full percussion; hook twice |
| spirit | 13-18 | 20.282 | 30.423 | Groove continues; new B-melody (same rhythm), bongos, ghost psaltery, valiha ostinato |
| build | 19-19 | 30.423 | 32.113 | One-bar build: kick out on beats 3-4, snare roll, riser, reverse valiha swell |
| drop_2 | 20-27 | 32.113 | 45.634 | Stronger second drop: hook + sodina flute descant, bamboo stamps, open hats, busier bass |
| frenzy | 28-35 | 45.634 | 59.155 | Peak: hook in octaves, crowd claps and stomps, rolling bass, ostinato, everything |
| last_call | 36-36 | 59.155 | 60.845 | Final phrase: stop-time tutti 'Ra-ma-NEN-ja-na' landing on high C# |
| return | 37-38 | 60.845 | 64.225 | Hook c, d in the intro texture: flows back into bar 1 (loop point 64.225 s) |

## Key sync points (strength 2-3)

| Time (s) | Frame @60 | Kind | Event |
|---|---|---|---|
| 0.000 | 0 | hook | signature melody, phrase a |
| 1.690 | 101 | hook | signature melody, phrase b |
| 3.380 | 203 | enter | percussion + first bass movement |
| 5.915 | 355 | build | snare roll into the drop |
| 6.761 | 406 | drop | DROP 1 |
| 6.761 | 406 | hook | phrase a |
| 13.099 | 786 | fill | tom fill |
| 13.521 | 811 | hook | phrase a |
| 19.437 | 1166 | fill | darbuka roll |
| 20.282 | 1217 | melody | new B-melody + ghost psaltery |
| 26.620 | 1597 | fill | tom fill |
| 27.042 | 1623 | hook | hook returns, phrase a |
| 30.422 | 1825 | build | build: hook head, kick out after beat 2 |
| 32.113 | 1927 | drop | DROP 2 |
| 32.113 | 1927 | hook | phrase a + sodina descant |
| 38.451 | 2307 | fill | tom fill |
| 38.873 | 2332 | hook | phrase a + sodina descant |
| 44.789 | 2687 | fill | darbuka + snare roll into the frenzy |
| 45.634 | 2738 | drop | FRENZY: hundreds dancing |
| 45.634 | 2738 | hook | phrase a (peak) |
| 51.972 | 3118 | fill | tom fill |
| 52.394 | 3144 | hook | phrase a (peak) |
| 58.732 | 3524 | fill | final fill |
| 59.155 | 3549 | hit | tutti hit |
| 59.155 | 3549 | stop | LAST CALL: stop-time tutti Ra-ma-NEN-ja-na |
| 59.478 | 3569 | hit | tutti hit |
| 59.789 | 3587 | hit | tutti hit |
| 60.000 | 3600 | hit | tutti hit |
| 60.211 | 3613 | hit | tutti hit |
| 60.422 | 3625 | hit | tutti hit |
| 60.845 | 3651 | hook | phrase c (outro, loops to bar 1) |
| 62.535 | 3752 | hook | phrase d (outro, loops to bar 1) |
| 64.225 | 3854 | loop | loop point (= bar 1 downbeat) |

## Stems

Post-fader, pre-limiter, at the master's gain with one common trim (-3.86 dB): summed, they rebuild the mix (minus the final limiter).

- `DQD_01_kick.wav`: kick (peak -7.55 dBFS)
- `DQD_02_drums.wav`: clap, snare, hat, tamb, tom, frame (peak -1.0 dBFS)
- `DQD_03_percussion.wav`: kaiamba, shaker, conga, bongo, slit, clave, bamboo, darbuka (peak -5.48 dBFS)
- `DQD_04_crowd.wav`: crowd, stomp (peak -6.36 dBFS)
- `DQD_05_bass.wav`: bass, boom (peak -8.93 dBFS)
- `DQD_06_valiha_lead.wav`: valiha, valiha_lo, valiha_h, vpluck (peak -1.56 dBFS)
- `DQD_07_valiha_ostinato.wav`: ost, kal (peak -12.31 dBFS)
- `DQD_08_sodina_flute.wav`: sodina (peak -19.05 dBFS)
- `DQD_09_atmosphere.wav`: ghost, pad (peak -12.52 dBFS)
- `DQD_10_fx_transitions.wav`: fx, fx_rev, cym (peak -13.25 dBFS)
