# THE DANCING DEAD: music previews, round 2 (V4, V5, V6)

Three 15.000 s previews, music only, 48 kHz / 24-bit stereo, all at −11.5 LUFS so that none wins by being louder.
Nothing from round 1 (`../hooks/`, rejected and archived) is used: new engine, new sounds, new rhythms, new melodies.
**Status: waiting for the user's selection. No full track and no animation before that.**

| File | Tempo, key | The groove | The one hook |
|---|---|---|---|
| `DANCING_DEAD_V4_BRAZILIAN_FUNK.wav` | 130, G minor + flat 2nd | The "tchu tcha tcha, tchu tchu tcha" baile beat: kick on 0 8 10, "tcha" on 3 6 12, sliding 808 only under the kicks | D, E♭, D falling to B♭ on 0-3-6, answered by men shouting **"vem, vem!"** (come, come) and a woman's **"olha!"** (look!) |
| `DANCING_DEAD_V5_CLUB_HOUSE.wav` | 128, A minor blues | Four on the floor; a "talking" filter bass that avoids every kick and leads the piece | Chord stabs and voice on one rhythm: **"ha, ha, HAP-py"**, leaning over the bar line |
| `DANCING_DEAD_V6_AFRO_DANCE.wav` | 118, C minor | Log-drum bass that avoids the downbeat, real conga hits, shaker timing from a human drummer | **"Mu tafi… mu tafi!"** (Hausa, "let's go") off the beat, answered by a dry organ |

## What happens when
- **V4:** 0.00 full beat and hook · 0.92 "vem, vem" · 2.89 "olha!" · **6.46 everything stops, only the voice** · **7.38 drop: the voices chant the hook itself** · 14.31 silence, then it can start again.
- **V5:** 0.00 full groove · 1.41 "ha ha happy" · 7.50 ride cymbal joins · **10.78 one kick is missing** · 12.66 last hook. Exactly 8 bars, the tail is folded onto bar 1: it loops without a seam.
- **V6:** 0.00 full groove · 0.25 "mu tafi" · **7.12 the band stops, the log drum plays a solo** · 8.02 "kai!" · 14.24 everyone: "TAFI!".

`cues/*_BEATS.json` has every beat, kick, bass note, hook note and word; `stems/` has kick, bass, drums, hook, voice, space (they add up to `premaster`).

## What was improved in the pipeline
- **New engine** (`source/studio.py`): modelled drum-machine circuits, sliding 808 and log-drum synthesis, ladder-filter bass, kick-driven pumping, transient shaping, an oversampled clipper. No marimba, no plucks, no physical-model fiddles.
- **Real human voices** instead of synthetic ones, cut like a sampler would and kept close to the speaker's own pitch (moving them further made the words unintelligible).
- **Drums and bass first:** each rhythm was built and tested alone (`render_db.py`) before any hook was allowed in.
- **"Ears"** (`source/ears.py`): Google's MusicCoCa rates how close the audio is to descriptions such as "club banger" or "background music for an animated video". It agreed with the user about round 1.

| | "club banger" | "background music for a video" | overall (dance minus background) |
|---|---|---|---|
| V1 / V2 / V3 (rejected) | 3 / 8 / 8 | 33 / 35 / 35 | −2.4 / −4.1 / −4.2 |
| V4 Brazilian funk | 19 | 21 | +11.2 |
| V5 club house | 25 | 19 | +13.6 |
| V6 afro dance | 18 | 16 | +11.0 |

**Read these numbers with care.** The faders were tuned with this same listener, so its scores are flattering by construction. It is a direction finder, not proof that anyone will dance. Nobody has listened to these files yet.

## Checks on the delivered files
- 720000 frames each; true peak ≤ −3.3 dBTP; no loss in mono (≤ 0.2 LU). A second render on a machine without the caches is bit-identical for all three.
- After AAC at 96/128/192 kbit/s, V4 and V6 stay below 0 dBFS; V5 overshoots by up to 0.6 dB at 96 and 128.
- No five-note melodic or bass cell shared with 254 stored lines of earlier episodes, nor among the three.
- Speech recogniser on the voice stems (before the final balance): "olha" and "happy" recognised, "vem" heard as "bem". **The Hausa words could not be confirmed**: the recogniser is weak in Hausa. A native speaker should check V6.

## Weak spots
- V6: the classifier ranks it as afro house first and amapiano only fourth.
- V4: sub-heavy; about 5 LU quieter on a small phone speaker. V5 about 6, V6 about 4.

## Rebuild
```bash
pip install numpy scipy soundfile numba pyloudnorm praat-parselmouth
cd source && python3 render.py .. v4_funk v5_house v6_yano --stems
```
`setup.sh` is only needed for casting other voices and for the listening checks.

## Sources and required credit
- Voices "vem", "olha", "mu", "tafi", "kai": Multilingual Spoken Words Corpus (MLCommons, from Mozilla Common Voice), **CC BY 4.0**, cut and re-pitched. Clips: pt 21397489, 19459765, 20080956; ha 26869279, 26716928, 26874969, 26838062, 26720752.
- Voice "happy": Speech Commands v0.02 (Google), **CC BY 4.0**, clip 7e843da8_nohash_1, cut and re-pitched.
- Human hi-hat and shaker timing: Groove MIDI Dataset (Google Magenta), **CC BY 4.0**.
- Congas: world-percussion library, CC0.

Credit line for the video description: *Voice samples: MLCommons Multilingual Spoken Words Corpus and Google Speech Commands; groove timing: Google Magenta Groove MIDI Dataset (CC BY 4.0, modified).*
