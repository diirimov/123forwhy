# THE VAMPIRE EPIDEMIC — 1732 (soundtrack)

**`VAMPIRE_EPIDEMIC_FINAL.wav`**: stereo, 48 kHz, 24-bit, 65.33 s, 134 BPM, D minor with the Balkan raised 4th (G#).
Master: -11.0 LUFS integrated, -1.15 dBTP true peak, no clipped samples.

`VAMPIRE_EPIDEMIC_SYNC.json`: sections, every beat, every heartbeat, the hook notes and 83 sound-design
sync points (slams, creaks, bats, shovels, bells, risers) for the animation.

## The hook ("the Bite")
`A4 · D5 · F5 · G#5 A5 · G#5 F5 E5` in a 3+3+2 Balkan accent, answered by `D5 C#5 D5 E5 A4`.

## Structure (bar = 1.791 s)
| time | bars | section |
|---|---|---|
| 0.00 | 0 | Hook: coffin-lid slam + heartbeat kick + the Bite on lute and dulcimer |
| 1.79 | 1-6 | Groove: heartbeat kick, claps, bouncing bass, off-beat chops; sparse melody leaves room for narration |
| 12.54 | 7-13 | Dark verse: the hook inverted on low violins; darbuka, frame drum, shovel strikes |
| 25.07 | 14-20 | Build: gothic pipe organ + strings carry the hook, galloping bass, climb |
| 37.61 | 21 | Turn: stop-time, bats, creak, riser |
| 39.40 | 22-27 | Variation, "the Gravediggers' Dance": a 2-beat tune answered by shovels and bat wings; G minor / D / E-flat |
| 50.15 | 28 | Turn: dominant stop-time, racing heartbeat, creak + riser |
| 51.94 | 29-34 | Finale: the hook in full (organ, violins in octaves, dulcimer, lute, cascades, church bells) |
| 62.69 | 35 | Last call: heartbeat + the hook alone, mirroring the opening |
| 64.48 | 36 | Final coffin-lid slam on D, ring-out |

## Rebuild
Sources in `source/`: the shared engine (`dsp.py`, `samples.py`, `instruments.py`), `vamp_inst.py` (dulcimer, organ,
violins, creak, shovel, bats, wind, bells, risers), `song.py` (composition), `render.py` (mix/master), `qa.py`.
Samples: VCSL (CC0), sparse checkout at `$VCSL_DIR`.

    cd source && python3 render.py ..

---

# V2 — `VAMPIRE_EPIDEMIC_V2.wav` (current)
Same tempo, key, structure and hook DNA as V1; refined for groove and replay. V1 is preserved as
`VAMPIRE_EPIDEMIC_FINAL.wav` and `backup_v1/`; its score is frozen in `source/song_v1.py`.
Stereo, 48 kHz, 24-bit, 65.33 s, -11.0 LUFS, -1.15 dBTP. Sync map: `VAMPIRE_EPIDEMIC_V2_SYNC.json`
(119 events, 4 freezes, 42 strong accents never more than 3.6 s apart).

What changed:
- **Hook:** staccato 3+3+2 call with a double G#-A wobble: `A · D · F · G#A · G#A F E`. The answer ends on an
  octave pop (A4 to A5), and the empty half-beat after it is filled by a bat, shovel or coffin-knock reply.
- **Opening = ending:** bar 0 and bar 35 are a tutti unison hook. Lute, dulcimer, pizzicato, a church-bell
  carillon and the bass two octaves down all play it, with timpani on its 3+3+2 (organ and violins join at the end).
  The loop is seamless.
- **Groove:** four-on-the-floor heartbeat from bar 1, swing 5.5 % to 8 %, a rubber bass with slides into the
  octaves, ghost snares, coffin knocks on the off-beats, 16th tambourine.
- **Freezes** (band stops, a heartbeat, creak or bats reply): 6.7 s, 17.5 s, 31.8 s, 58.9 s.
- **Finale:** carillon bells double the hook, timpani on every downbeat, a 16th "drive" bass, a freeze at 58.9 s,
  then a bomb on B-flat. The last bar is the tutti hook, then the coffin slam.

---

# V3 CLEAN — `VAMPIRE_EPIDEMIC_V3_CLEAN.wav`
V2 with two synthetic sound-effect layers muted at the mixer. The score, arrangement, humanisation and mix of
everything else are bit-identical to V2: the difference is under -55 dB outside the removed moments, and the
overall level shift is 0.02 dB from loudness re-normalisation. V2 is preserved in `backup_v2/` and as
`VAMPIRE_EPIDEMIC_V2.wav`.

Removed (nothing put in their place):
- **Bat flutters:** synthetic gated noise bursts at 27 Hz with an up-and-down filter sweep. They read as an electronic
  buzz/squeak and peaked +21 dB over the rest of the mix in the 2-6 kHz band.
- **Coffin creaks:** a regular pulse train through wood resonators. It rendered as a gliding sawtooth-like buzz, and
  was exposed solo in the 6.7 s freeze.

Kept: bells, the bell carillon, heartbeats, shovel strikes (real anvil recordings), coffin knocks, wind, risers, impacts.
Sync map: `VAMPIRE_EPIDEMIC_V3_CLEAN_SYNC.json` (bat and creak events removed; 98 events, 4 freezes).
Rebuild: `cd source && VAMP_MUTE=bats,creak VAMP_OUT=VAMPIRE_EPIDEMIC_V3_CLEAN.wav VAMP_OUT_JSON=VAMPIRE_EPIDEMIC_V3_CLEAN_SYNC.json python3 render.py ..`

---

# CLEAN MASTER — `VAMPIRE_EPIDEMIC_CLEAN_MASTER.wav` (current; used by the film V2)
The grinding/scraping was still audible in V3 because the worst of it never came from the two muted effects: it was
**inside the music layers**. Every mixed track was dumped (`VAMP_DUMP`) and measured on its own, then the mix was
rebuilt with each suspect muted in turn. The evidence (`source/diagnostics/`):

- `grit_table.txt`: "grit" = energy at 1.5-10 kHz that is neither a sustained partial nor a clean transient
  (STFT median-filter residual), i.e. scrape, rasp and inharmonic noise. In V2 the **bowed-violin physical model**
  (`vln`) alone produced ~46% of all grit (-3.4 dB of the total), the **dulcimer's inharmonic overtones** came next,
  then lute, low violins, cascade and the organ lead. Muting each sound effect on its own changed the whole-song grit by
  less than 0.05 dB. They are short and sparse, so they were not the constant grinding.
- `grind_spectrograms.png`: before/after of the full mix, the violin layer and the shovel layer.

What was done (the notes, BPM, groove, bassline and arrangement are unchanged; the body of the mix 60-1500 Hz moved
by +0.1 dB):
| layer | V2 | clean master |
|---|---|---|
| violins (`vln`, `vln_lo`, `chop`) | bow-friction model with rosin scrape | non-tonal residual above 1.6 kHz cut 18 dB (2 passes): pitches, vibrato and body untouched (grit -9 to -10.5 dB) |
| dulcimer, psaltery, cascade, lute, organ lead | metallic inharmonic overtone haze | same de-grit, 8-14 dB (grit -5 to -13 dB) |
| shovel strikes | pitched **anvil** sample + 260 band-passed gravel grains (a metallic scrape on every strike) | same hits, same timing, now a dry earth thump with soft soil crunch below 1.2 kHz (grit -29 dB) |
| bass | `tanh` distortion "growl" band-passed 900-1800 Hz | growl x0.3 (same notes and slides) |
| bat flutters, coffin creaks, riser cymbal swells, wind whistles | synthetic noise buzz / pulse-train creak / suspended-cymbal wash / noise | muted (nothing put in their place) |
| tambourine 16ths | continuous 3-8 kHz sizzle | -3 dB |
| master | -11 LUFS, limiter up to 6.2 dB GR | -12 LUFS (less limiting and saturation) |

Result: grit relative to the musical body, median of 1 s windows, **-15.7 dB → -21.3 dB**; worst second -10.2 → -15.4 dB.
Master: -12.0 LUFS integrated, true peak -1.15 dBTP, sample peak -1.16 dBFS, no clipping.
Sync map: `VAMPIRE_EPIDEMIC_CLEAN_MASTER_SYNC.json`. V2 (`VAMPIRE_EPIDEMIC_V2.wav`, `backup_v2/`) and V3 are kept.
Rebuild: `cd source && . ./clean_master_env.sh && VAMP_OUT=VAMPIRE_EPIDEMIC_CLEAN_MASTER.wav VAMP_OUT_JSON=VAMPIRE_EPIDEMIC_CLEAN_MASTER_SYNC.json python3 render.py ..`
(the switches are `VAMP_DEGRIT`, `VAMP_SHOVEL=clean`, `VAMP_GROWL`, `VAMP_TRIM`, `VAMP_MUTE`, `VAMP_LUFS`; without them render.py still builds V2 bit-exact).
