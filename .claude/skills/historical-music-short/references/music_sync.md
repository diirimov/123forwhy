# Music sync: the beat map and the sync grammar

## 1. Measure the real audio (`scripts/beatmap.py`)
Never assume a constant grid from the brief. Measure:
- **Tempo and beats.** Use librosa's beat tracker, with `start_bpm` near the expected tempo and high `tightness`.
  Trackers often lock onto the off-beat 8ths (riq or shaker). Fix the grid phase from the **kick onsets**, not from
  the tracker.
- **Band transients.** Kick 30–140 Hz, snare/clap 0.9–4 kHz, hats/shakers 6–12 kHz, plus a broadband onset for
  pitched parts. Use spectral flux per band and peak picking.
- **Detector latency.** Onset envelopes peak about 15–23 ms after the true transient. Measure the median signed
  offset per layer against known events and subtract it. For picture, lead impacts by about 10–15 ms, so they land
  on the perceived hit.
- **Per-bar loudness** (full band and below 140 Hz). Look for **breaks** (a drop of more than 18 dB for at least
  0.1 s), **low-end breaks** (kick and bass stop), **energy rises** (drops and impacts) and **spectral novelty**
  (bars where the sound changes).
- **Odd meters.** A 7/8 bar shifts everything after it. The bar tracker in `beatmap.py` detects bars that are
  shorter or longer by whole 16ths, when the kicks re-phase and stay re-phased for two bars (it found the
  Possessed Nuns 7/8 bar at 40.00 s). These are reported in `meter_notes`. You can also pass explicit bars with
  `--bars`.
- **Tempo.** The beat tracker can be about 0.4 % off (132.51 instead of 132 BPM), which drifts by about 0.5 s per
  minute. The script refines tempo and phase by maximising kick alignment.
- **If the soundtrack was generated from code,** import its symbolic events (kicks, claps, organ notes with
  pitch, bells, fills, impacts) and match each one to a measured onset within ±30 ms. Keep the measured time
  when it matches. Otherwise keep the score time as a "manual refinement", and report the match rates in
  `BEAT_MAP.md`.

The output, `beat_map.js`, defines `BM` with `bars`, `beats`, `s16`, `events{layer: [t | {t,p,d,v}]}`, `energy`,
`novelty`, `sections`, `pauses` and `climax`.

## 2. Sync grammar: who listens to what
Different characters respond to **different layers**. That is what makes it feel choreographed instead of
everything pulsing at once.

| Music | Picture |
|---|---|
| Kick | Footfalls (walks locked to kicks), body impacts, doors slamming, torches rising, a small camera kick in grooves |
| Snare / clap | Sharp head turns, hand gestures, cuts, fists in a crowd |
| Hi-hat / shaker 16ths | Fingers tapping, trembling, rosary beads, candle flicker, small props |
| Melody (organ / flute / fiddle / harp) | Arms trace the pitch contour; sway follows the line; instrument fingering follows real notes |
| Bells | Reactions: eyes open, a look up, a shadow appearing |
| Bass accents / energy rises | Camera moves and composition changes |
| Fills / rolls | A rapid sequence of cuts or actions accelerating with the roll (beats, then 8ths, then 16ths) |
| Drops / impacts | The biggest story event, a flash or impact frame, the crowd moving together |
| Breaks / stops | **Total stillness**: freeze mid-gesture, only candles flicker. Then a sudden move on the return |
| Key or mode change (major twist) | A false relief or change of world (dawn, peace); the return to minor brings the twist back |
| Odd-meter bar / stabs | One cut per stab |
| Final note / bell | The payoff image (unison turn to camera, candles out), the final question, a loop |

## 3. Motion envelopes (`scripts/choreo.js`)
- `hitEnv(t, te)` is a pose change that **hits exactly on te**. It anticipates with a small dip before, attacks
  in about 50 ms with overshoot, then settles in a damped oscillation. Use it for state changes: heads up, arms up,
  doors open.
- `hitPulse(t, te)` is an impulse that returns to rest. Use it for recoils, bounces and torches.
- `walkOnKicks` plants a foot on every kick. It bobs down on the footfall, rises mid-stride and sways the hips.
  Speed equals stride divided by step time, so feet never slide.
- `fingersOnHats`: each finger fires on successive hat or shaker hits.
- `swayToMelody` / `contour`: lean, head and arm height follow the pitch of a layer, with glide.
- `headSnaps` turns the head to a new direction on each clap, with follow-through.
- `wave(t, events, i, step)` gives a delayed response per group member, so the motion travels across a row or
  ring.
- `freeze`: stillness before a hit, or a frozen pose after a stop (`Math.min(t, stopTime)`).
- `withSecondary(poseFn, t)` drives veil, hem, hair and rosary lag with a spring integrated over the pose
  history. It is stateless and deterministic.

Avoid mechanical pulsing: don't scale everything on every kick or shake the camera on every beat. Save shakes for
impacts.

## 4. Cut grammar
- Cut on bars, half bars, beats or 16ths according to energy. Use 1 cut per bar in calm passages, beat cuts in
  hooks and fills, and 16th cuts only for short rolls.
- Something meaningful must happen every 2–3 seconds: an action, a reveal, a reaction or a new framing. Camera
  movement alone does not count.
- Make transitions musical: a whip or flash on impacts, a match cut between sections, a cut to black just before
  the final question.
- Check that captions don't change on a cut frame; let them enter just after it (+0.1–0.25 s).

## 5. What the December 2026 films added
- **Time cuts from the score's own timestamps:** a SYNC.json with every note and its 60 fps frame (COVID, Stockholm,
  ADHD and PTSD `music/…_SYNC.json`). Never add up rounded frame counts, which drift (The Stroke `STORYBOARD.md`). Before keying a shot to a layer, check that this
  bar actually has those events, because arrangements thin out.
- **Story turns go on the one-beat stops.** Put no SFX inside a stop, and don't double the music's own blips with
  SFX (COVID V4).
- **One instrument per world or character** (ADHD): the listener learns who is speaking.
- **When the hero can't dance, the music drives his body.** Tetanus: the hook's stutter notes drive single facial
  muscle groups (brow, masseter, cheek, neck cord), and the track's signature hits are the spasms (cup drop, jolt,
  arch, breath lock). The heartbeat and nervous-system animation lock to the rhythm (PTSD).
- **Props as metronomes:** clock hands tick on kicks, lanterns swing on kicks, drips follow the water layer,
  fluorescent tubes stutter on claps, relatives lean in on claps. The user asked for "the whole world… subtly
  dancing" (Hydrophobia, The Boy Who Changed Medicine).
- **Multiple reveals land one per beat** with a flash and a scale punch, and their number grows ("make the ghosts
  appear on the beat, and more", The Family That Couldn't Sleep).
- **A musical camera over the finished frame** (kick breathing, a heartbeat during illness, a punch on crashes,
  dead still on stop-times) must stay gentle: "no extra shake/particles/blur".
- **Action set pieces cut like a sports edit:** one shot per woodblock, kick or crash, and one framing per stop hit
  (Christmas Truce V2's three-beat handshake).
- **A music change the user asks for after the lock is a gain envelope only** (`music_hooks.md` §4). ADHD's was
  −1.8 dB under the climax caption, with 0.6 s ramps.
- **If the soundtrack is replaced mid-production,** keep the shots and re-time them from the new beat map (PTSD:
  the V2 opening was re-synced to the V3 track).
