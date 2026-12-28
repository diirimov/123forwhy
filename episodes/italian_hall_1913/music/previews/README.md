# THE FIRE THAT NEVER EXISTED (Italian Hall, 1913): three music previews (2026-12-28)

Stage 1, music only. 25.000 s each, 48 kHz / 24 bit stereo, plain cuts of about 31 s pieces in `continuous/`. `instrumental/`: without narrator and shout. `cues/`: beats, kicks, words, shout, drops. No version is chosen yet; no animation before that.

| | V1 CURSED CHRISTMAS | V2 LAST CHRISTMAS DANCE | V3 BROKEN MUSIC BOX |
|---|---|---|---|
| Tempo, key | 132, swung, F major to F minor | 136, straight, A minor | 130, E minor under a G major tune |
| Hook | upright piano, enters after the kick, top note climbs F, F sharp, G | solo violin gallop, accordion answers | 3+3+2+2+2+4, ends on a wrong tooth (A sharp) |
| Bass | bouncing, off the beat | rolling sixteenths | elastic, long slides |
| First drop / shout / dark drop, s | 3.800 / 16.073 / 16.527 | 3.800 / 16.153 / 17.035 | 3.800 / 16.262 / 16.723 |
| After the shout | A to A flat, C to B | fifth bent to D sharp, B flat chord, racing cellos | teeth bent and buzzing, wrong note becomes a chord |
| Listener model, first / dark drop (Kuru -5.9, Tetanus -0.2) | -5.6 / -1.1 | +0.9 / +7.0 | -4.4 / +0.4 |

The band stops for 0.215 s at the shout, the kick goes on. V2 has a half bar of 2/4 there, so the clap stays on the two.
Narrator: Kokoro bm_george, speed 1.03, "1913" = "nineteen thirteen", 0.14 to 3.53 s.
**The shout is not a recording of a person:** Kokoro am_adam reshaped into a yell (`source/shout.py`). A real recording can replace `narration/shout.wav`.

Loudness of the drops -10.6 LUFS, music under the narrator -16.4, peak -2.3 dBTP. A speech recogniser writes the line down correctly plain, through a phone and in street noise, and hears "Fire!". Checked by measurement and listener models, not by human ears. A second agent read the scores: phrases like Greensleeves (V2) and Super Mario Bros. (V1) were rewritten; resemblance was judged from memory, not a database.

Rebuild: `cd source && python3 render.py` (needs only `../samples`, `../narration`). Recordings, all CC0: sgossner VCSL and VSCO-2-CE, freepats button accordion, karoryfer growlybass and cello, dsmolken double bass, virtuosity_drums, body_percussion. Engine: frozen copy from THE GREAT LAFAYETTE; new instruments at the end of `hall_inst.py`.
