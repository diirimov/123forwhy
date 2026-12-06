# KURU — THE LAUGHING DEATH · V2/V3 "Dark Jungle Dance"

## V3 (current): `../KURU_JUNGLE_DANCE_V3.wav`

A refinement of V2, not a rewrite: same 140 BPM, same 67.593 s, same sections, hook, bass and groove.
−13.0 LUFS, −1.7 dBTP, 48 kHz / 24-bit. Sync: `../KURU_JUNGLE_DANCE_V3_SYNC.json` / `.md`.
V2 is kept in `../KURU_JUNGLE_DANCE_V2.wav` and `../backup_v2/`, and its code in `score_v2.py` + `render_v2_frozen.py`.

What changed:

* **The laugh is the hook.** In the finale the laughter *sings* the first two notes of the hook (ha on D5, ha
  on D5, balafon underneath) and the flute finishes the phrase; the laugh then answers on 16ths 12‑13‑14. The
  giggle answer is introduced earlier, softly, in the groove (bars 6–7), so the finale pays it off.
* **Different laughs every time.** Each answer type (giggle, D5 "ha", E5 run, a new rising "ha‑ha‑HA", male)
  rotates through 3–6 takes of different real syllables, so neighbouring answers never repeat.
* **A laughing chorus** in the peak: the high voice doubled by a low male voice, panned apart.
* **More organic percussion**: frame-drum hand accents, cajón ghost notes and a running bongo line in every
  groove bar, plus a darbuka doum‑tek in the finale.
* **Forest textures**: water drips (pitch-rising bubbles) in the groove, night and finale, a cicada swell into
  the finale, and groove frogs on the offbeats of the peak.
* **Room for melody and laughs**: the bass dips 2.5 dB under each laugh syllable and has a small 800 Hz cut.
* **Continuous groove**: the laugh breaks (bars 20 and 37) keep the four-on-the-floor kick and a soft shaker.
* **The last 20 s are the loudest part** (about −11.8 LUFS short-term, vs −12.6 in the main groove and −14.3
  in the night).

`KURU_VERSION=2` in the environment switches `score.py` back to the V2 arrangement.

---

## V2

`../KURU_JUNGLE_DANCE_V2.wav`: 67.593 s (the film's length), 140 BPM, D minor, 48 kHz / 24-bit stereo,
−13.0 LUFS integrated, −1.7 dBTP. Sync data: `../KURU_JUNGLE_DANCE_V2_SYNC.json` / `.md`, with every section,
beat, kick and laugh onset, plus strength-rated events and frame numbers at 60 fps.

V1 (`../KURU_THE_LAUGHING_DEATH_FINAL.wav` and its sync files) is untouched. A copy is kept in `../backup_v1/`,
and its generator in `../source/` is unchanged. V2 reuses that engine's DSP, sampler and mastering helpers.

## The music

* **Hook (first downbeat)**: a bamboo-style flute played from real recorder samples, doubled by a
  hard-mallet balafon. It walks over Dm | C | B♭ | A:
  `D5 . D5 B♭5 . . A5 . G5 A5 F5 . . .` (rhythm 2‑1‑3‑2‑1‑1‑4). Its signature is the minor-6th sigh
  D5→B♭5→A5, with a climb to D6 in the third bar and a C♯6 turn in the fourth.
* **The laugh hook**: from bar 13 the flute's long note is cut short. The laughter answers on 16ths 12‑13‑14 of
  every bar ("hee‑hee‑HEE" / "ha‑ha‑HA") and runs through the second half of each fourth bar. This is a
  call-and-response between the melody and the voices.
* **Laugh breaks (bars 20 and 37)**: the band stops and plays exactly
  `ha‑ha — KICK — ha‑ha‑ha — BASS — HA!`. The second break ends with the crowd bursting out.
* **Groove**: four-on-the-floor kick layered with a real frame drum, and a clap layered with a cajón. The
  congas play an afro-house tumbao, with a 3‑3‑4‑2‑2 log-drum line, shakers, cabasa, claves, wood ticks,
  bongo and darbuka fills, and a light 53.5 % shuffle.
* **Bass**: a rubber bounce bass on the 8th offbeats with octave "pops". There is a sparser night variant and
  a rolling peak variant; the bass is side-chained to the kick.
* **Other voices**: balafon and marimba ostinati, an interlocking nyunga-nyunga mbira, and an ocarina theme in
  the night section. In the peak the ocarina also plays a harmony under the hook. Kalimba sparkle and a soft
  pluck synth add the modern layer.
* **Jungle ambience**: crickets, groove frogs on the offbeats of the night section, a distant coquí, birds at
  each scene change, and leaf rustles that work as organic risers. It is quiet and dark, with no hiss.

| Bars | Section | |
|---|---|---|
| 1–4 | intro_hook | The hook from 0.0 s. The drums and bass open up through a filter, leaving room for the voice-over. A giggle teases the drop at 6.2 s. |
| 5–12 | groove | Full band: hook A, then a 3‑3‑2 B theme. The only laughter is one distant "hee‑hee". |
| 13–16 | laugh_hook | Playful: the giggle answers the flute. |
| 17–20 | laugh_drive | Energetic: a female "ha‑ha‑HA" on D5, a low male "ha‑ha‑ha", then an E5‑D5 run. The laugh break is in bar 20. |
| 21–28 | night | The groove continues under a darker Dm–E♭ Phrygian turn. The laughter drifts far away, turns tired, wheezes at 44.6 s, then collapses into a falling hysterical run. |
| 29–36 | finale | The hook and the laughter trade answers. The peak comes at bar 33, with harmony and the crowd. |
| 37 | laugh_break | The big break. |
| 38 | last_call | The last hook. The final hit lands at 65.143 s, followed by one last laugh fading into the jungle. |

## The laughter

The laughter comes from three performed recordings supplied by the user for this track (`laughs_src/`).
**None of it is synthesised**:

* `contagious_giggle.wav` gives the **playful** voice: about 20 bright "hee" pulses around C♯4–F♯4.
* `uncontrollable_laugh.wav` gives the **energetic** and **unsettling** voices: a falling "ha‑ha‑ha", a slow
  tired "haa.. haa..", a gasp and a high wheeze (about B♭5), and hysterical runs on D5 and E5‑D5‑C♯5‑B4‑B♭4.
* `group_laugh.wav` gives the **crowd**, plus a few low male "ha"s.

Each syllable is cut at measured energy valleys (20–35 dB deep) and keeps its own breath and decay
(`laughs.py`). It is placed so that its attack, not the start of the file, lands on the grid. A syllable is only
nudged in pitch when it already sits within about a semitone of a chord tone (most shifts are under half a
semitone, and many syllables are untouched), using plain resampling with no formant shifting, vocoder or
distortion. The vocal chain is a gentle compressor, a soft de-esser and a little presence. The echoes are a
separate dotted-8th / dark-hall throw bus.

## Build

```bash
cd kuru/v2
python3 render_v2.py ..                 # V3
python3 render_v2_frozen.py ..          # V2, unchanged
```

This takes about 1.5 minutes on 4 cores. It needs the VCSL samples (CC0) at `$VCSL_DIR` (default
`/home/user/sgossner/vcsl`) with the folders listed in `wind.py`, `inst2.py` and `../source/samples.py`.
`V2_STEMS=1` also writes stems, `V2_REUSE=1` remixes without re-composing, and `V2_MUTE` / `V2_SOLO` take a
comma-separated list of tracks.

Files:

* `score.py` contains the composition.
* `laughs.py` contains the laugh syllable library.
* `wind.py` contains the flute and ocarina.
* `inst2.py` contains the mbira and the extra kits.
* `jungle.py` contains the ambience.
* `render_v2.py` contains the mix and master.
* `sync_v2.py` writes the sync sheet.
