# FORGOTTEN GODS V3: "Dark Ritual Bounce" (15-second hook prototype)

This is for approval of the groove, melody, sound design and animation potential before the full song is built.

| | |
|---|---|
| `FORGOTTEN_GODS_V3_HOOK.wav` | 48 kHz / 24-bit stereo, 15.99 s (8 bars + ring-out), −9.9 LUFS, −1.1 dBTP |
| `FORGOTTEN_GODS_V3_HOOK.mp3` | 320 kbps copy |
| `FORGOTTEN_GODS_V3_HOOK_CUES.json` | 13 animation cues, plus every kick (heavy/light), jaw-harp note, clack, snap, tom, temple block, god hit, freeze and stop hit |
| `source/` | `ritual.py` (instruments), `proto.py` (this prototype), `lab.py` (the four-groove lab) |

**126 BPM · 4/4 · 16ths swung 57 % · tonic A · 100 % synthesised**

## The character: a jaw harp

The lead is a **jaw harp** (mouth harp), one of humanity's oldest instruments and a shamanic ritual instrument across Eurasia. It is played as a character, not as a synth.
- **How it works:** a buzzing metal reed is pinned on A (110 Hz), and a high-Q "mouth" resonance picks out one natural harmonic at a time.
- **Why it sounds ancient:** the melody lives in the harmonic series. The 7th harmonic is a flat G (−31 cents) and the 11th sits between D and D♯, so it sounds ancient, slightly wrong, and enjoyably unsettling.
- **How it "talks":** glides of the resonance between harmonics make the "wah" and "boing". A tongue choke cuts notes dead, giving punchy pauses.

```
hook A  (bar 1)  h8 -- h6 -- h7(choke)  .  h8 h9 h10(choke)        "BWANG - bwong - bwing . ba-da-DING"
hook B  (bar 2)  h12~h11 h10 -- h8(choke) . h6 h7 h6 h4(choke)       the jaw 'talks' high, then falls
```

The supporting cast:
- **Temple blocks** answer the jaw in its gaps: melodic responses for comic or uncanny moves.
- **Bronze gong-chimes** ring only on the big accents. Each has a twin tuned 6 Hz apart (Balinese-style beating) and a downward pitch sag, for gods and statues appearing.
- **Rubber bass:** a sine plus a second harmonic that "boings" down into every note, bouncing in the jaw's gaps.
- **Tribal kick:** a sine body plus a membrane mode. It's heavy on 1 and 3 and light on 2 and 4, and in bars 5–6 it switches to a broken tribal pattern (1, 2a, 3&, 4).
- **Percussion:** modal hand drums (mute, open, slap), seed rattles (caxixi), wooden stick clacks on the "and" of 2 and 4, and finger snaps.

## How it was chosen (`lab.py`, `source/groove_lab_scores.json`)

Four grooves were built and measured (4 bars each). Accent contrast is the onset strength on the beat versus off it; Dancing Plague scores 5.41 and V2 scores 4.07.

| Concept | Accent contrast | Onset variation | Melody–bass interplay | Verdict |
|---|---|---|---|---|
| G1 jaw-harp bounce | 6.6 | 1.47 | 0.90 | **chosen**: the most personality and bounce |
| G2 temple-block shuffle | 6.5 | 1.67 | 1.00 | great swing and space; its blocks became the jaw's answering voice |
| G3 bronze stop-start | 8.0 | 1.96 | 0.64 | the strongest punches; its bronze and stop-time were kept as accents |
| G4 berimbau half-time | 3.6 | 1.08 | 1.00 | rejected: mushy, less contrast than V2 |

The final prototype combines G1's character with G2's answers and G3's stops. It keeps an onset variation of 1.51, above Dancing Plague's 1.40 and V2's 1.17. The beat-versus-offbeat contrast reads lower (5.0) because the off-beat clacks, rattles and drums are now audible, which is the intended heavy/light interplay.

Nothing is reused from earlier songs:
- **Groove:** no kick-every-beat plus clap-on-2-and-4 template.
- **Sounds:** no previous kick, bass, lead or hats.
- **Harmony:** no chord progression at all; a harmonic-series melody over an A pedal.

## Bar map and animation cues

| Time | Bar | What happens | Animation use |
|---|---|---|---|
| 0.00 | 1 | **god hit** (bronze + sub) and hook A | statue/god appears on frame 1 |
| 0.95 | 1 | heavy kick on 3 (1 and 3 heavy, 2 and 4 light) | head nods on heavy beats, small bobs on light ones |
| 1.90 | 2 | the jaw "talks" high (hook B); hand drums enter | sudden face change |
| 3.33 | 2 | finger snap on 4 | eyes or eyebrows snap |
| 3.81 | 3 | seed rattles (swung 16ths) | crowd shimmy |
| 4.76 | 3 | temple blocks answer "tok-tok" | two jerky head turns |
| **7.14** | 4 | **FREEZE**: band stops; the jaw alone goes "bo-OING" | everyone freezes, camera zoom or double-take |
| **7.62** | 5 | **drop-in**: god hit; the broken tribal kick starts; bass doubles; the jaw jumps higher | scene change, crowd erupts |
| 10.95 | 6 | temple-block run "ta-ka-ta-ka" | comic or uncanny four-step move |
| **11.43** | 7 | **stop-time**: the whole band hits only with the jaw (1, 1a, 2&) | three synchronised ritual poses |
| 12.38 | 7 | groove snaps back on beat 3 | dance resumes |
| 14.29 | 8 | **triplet tom fill** against the straight beat | camera whip or drum-roll build |
| **15.24** | 9 | **final hit**: bronze + kick + sub; the jaw falls from harmonic 16 to 8 | god reveal or title card |

There is a clear accent every 0.48–0.95 s (kick and clack layer) and a new event every 1–2.4 s.

## Rebuild

```bash
pip install numpy scipy soundfile librosa pyloudnorm numba
cd source && python3 proto.py .. --stems       # about 10 s, deterministic
python3 lab.py /tmp/lab                         # re-render the four lab grooves
```
