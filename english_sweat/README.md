# THE ENGLISH SWEAT: original soundtrack

An original dark medieval dance track for the animated short about the English sweating sickness (Tudor England, 1485–1551). It is meant to feel like an epidemic spreading through the town, and to be impossible not to dance to.

| | |
|---|---|
| `THE_ENGLISH_SWEAT_FINAL.wav` | 48 kHz / 24-bit stereo, **64.000 s** (exactly 36 bars), **−14.0 LUFS** integrated, **−1.3 dBTP** true peak (ffmpeg EBU R128), LRA 1.8 LU, no clipping, loops seamlessly |
| `THE_ENGLISH_SWEAT_SYNC.json` | animation sync data: BPM, all 144 beats (with energy), 36 downbeats, 7 sections, **33 cues (one every 2–4 s)**, 5 stops, 21 accents, per-event times (kick, heartbeat, bell, big drum, crash, clap, clave, band answer, riser, rattle, hypnotic cell) and every lead-melody note |
| `source/` | generator: score, instruments, mix, master, QA |

**135 BPM · 4/4 · G minor with the Tudor "English false relation" (B♭ against B♮) · 36 bars**

## What made Dancing Plague work, and what's new here

Dancing Plague (analysed from the uploaded video and the transcription on `claude/epic-darwin-hshpai`) worked because of: a short, singable pipe hook that keeps returning; a modal colour that sounds familiar but wrong (D Phrygian); a relentless four-on-the-floor kick with a deep sub bloom; riq jingles on every offbeat; and pipe and fiddle playing in unison. This track keeps those **principles** and none of the **material**:

| | Dancing Plague | The English Sweat |
|---|---|---|
| Key / colour | D drone, Phrygian E♭/B♭ | G minor; **B♭ vs B♮ false relation** (minor vs major, burning vs freezing) |
| Hook | descending stepwise phrase | **Scotch snaps** (short-LONG = lub-DUB) **leaping up from a fixed D5**, a step higher each time: the fever rising |
| Groove | kick + riq offbeats | kick + a **heartbeat "lub" one 16th before every kick**, so the beat itself is a racing pulse; bouncing octave bass on the offbeats; 3+3+3+3+2+2 clave cross-rhythm |
| Lead colour | pipe + fiddle | baroque recorders (alto, soprano 8va, tenor) + fiddle + **a pair of Tudor shawms** + **English harpsichord** |
| Second idea | — | the **lament**: chromatic bass G–F♯–F–E–E♭–D under a 3-against-4 dotted-8th cell (36–48 s) |

## The hook

16th-note grid. Harmony: `| Gm | Cm  D |`, and the closing version resolves `| Cm  D → G major |`.

```
H1  D5 G5 - -  D5 A5 - -  D5 Bb5 - -  D5 C6 - Bb5     every pair is a Scotch snap; the top note climbs G A Bb C
H2  A5~ - G5 F#5  G5 Eb5 - -  D5 F#5 - -  (band)      A5~ = a shivering trill; F#5 hangs, and the band answers
H4  A5~ - G5 F#5  G5 Eb5 - -  D5 C5 Bb4 A4  G4 - - -  closing: lands on G with a major chord (Picardy third)
```

Why it sticks: one rhythmic cell (the snap) repeated four times with a single rising line on top; the fixed D5 pedal makes the climb feel obsessive; a trill ("the shiver") and a hanging leading tone leave the question open; and the band's wordless answer fills the gap. The variations are written out, not looped: the **climb** (pedal G5 → C6 D6 E♭6), the **false relation** (landing on B♮ over G major and snapping back to B♭), the **shaking hook** (every long note trills), and the **squeezed hook** (the whole thing in 16ths, climbing to a trilled D6) that sets up each payoff.

## Structure and cues (for the animation)

| Time | Section | |
|---|---|---|
| 0.00–3.56 | **Hook** | the hook from 0.000 s over a heartbeat (1 & 3), frame-drum backbeat (2 & 4), harpsichord offbeats, hurdy-gurdy drone; big drum + cracked bell + cymbal on the first note |
| 3.56–12.44 | **Groove** | kick + heartbeat, bouncing octave bass, claps, tambourine; fiddle and claves join at 7.11; G-major resolution at 9.78; stop at 12.00 |
| 12.44–24.89 | **Fever** | the hook climbs; 16th harpsichord toccata; wine-glass "fever whine"; false relations; soprano octave; trilling "shaking" hook; stop at 24.44 |
| 24.89–35.56 | **Development** | two buzzing Tudor shawms under the hook, fiddle-section chords, rolling bass, tenor recorder counter-line, tom cross-rhythm; half-bar stop at 34.67 |
| 35.56–48.00 | **Hypnotic** | new melody (long note + shiver turn) over a chromatic lament bass and a 3-against-4 cell; F-minor "sickly" turn; half-bar stop at 47.11 |
| 48.00–60.44 | **Peak** | loudest section (−13.0 LUFS): hook on two octaves of recorders, fiddles and shawms, with the hypnotic cell still turning underneath; sleigh bells, 16th "sweat" hiss; stop at 60.00 |
| 60.44–64.00 | **Conclusion** | final hook, resolving to G major at 63.56 (bell); the heartbeat "lub" at 63.89 leads into the "dub" and hook at 0.000 (seamless loop) |

Every stop is short (0.44–0.89 s) and filled with the heartbeat racing alone plus a riser; each ends in a payoff (big drum + crash + cracked bell) on the next downbeat.

| Time (s) | Bar | Cue |
|---|---|---|
| 0.00 | 1 | HOOK: first Scotch snap D5->G5 at 0.000 s with big drum + cracked bell |
| 0.44 | 1 | snap 2 / 3 / 4: the melody climbs A5 -> Bb5 -> C6 over the same D (the fever rising) |
| 1.78 | 2 | the shiver: trilled A5 falls to the hanging F#5 (Cm -> D) |
| 3.11 | 2 | band answers (vibraslap rattle + toms + harpsichord) and the ratchet winds up |
| 3.56 | 3 | DROP: kick + heartbeat 'lub' before every beat, bouncing octave bass, claps, tambourine |
| 7.11 | 5 | the fiddle doubles the hook; claves start the 3+3+3+3+2+2 cross-rhythm; shaker 16ths |
| 8.89 | 6 | closing phrase: the hook resolves to G MAJOR (Picardy third) on beat 4 |
| 10.67 | 7 | TENSION: hook echo + rope-snare build; the band cuts out at 12.00 s, only the heartbeat races |
| 12.44 | 8 | PAYOFF: the hook climbs higher (G5 -> C6, D6, Eb6); harpsichord 16th toccata; wine-glass fever whine |
| 15.11 | 9 | FALSE RELATION: the line lands on B NATURAL over G major, then the hook snaps back to B flat |
| 16.00 | 10 | the soprano recorder doubles the hook an octave up |
| 19.56 | 12 | SHAKING: every long note of the hook trills; sleigh bells and nervous woodblock join |
| 23.11 | 14 | TENSION: the hook squeezed into 16ths, climbing to a trilled D6; snare roll + riser; stop at 24.44 s |
| 24.89 | 15 | PAYOFF: a buzzing Tudor shawm doubles the hook an octave down; fiddle-section chords; rolling bass |
| 28.44 | 17 | tenor recorder counter-line; tom cross-rhythm 3+3+3+3+2+2 |
| 31.56 | 18 | closing phrase lands on G major again: bell |
| 32.00 | 19 | THE CLIMB in full band: shawm + recorders + fiddle climb C6 -> D6 -> Eb6 |
| 34.67 | 20 | TENSION: half-bar stop at 34.67 s, the heartbeat accelerates, glass riser |
| 35.56 | 21 | PAYOFF: new melody (long note + shiver turn) over a chromatic lament bass; psaltery/harpsichord 3-against-4 cell |
| 37.33 | 22 | bass steps down to F#: the cell slides with it |
| 39.11 | 23 | bass steps to F (F minor - the sickly turn); soprano octave joins |
| 40.89 | 24 | bass to E: sleigh bells and 'sweat' hiss on the 16ths |
| 42.67 | 25 | bass to Eb: the shawm joins the melody |
| 44.44 | 26 | bass lands on D: the melody climbs in snaps A4 -> F#5, A5, C6, D6; tom crescendo |
| 46.22 | 27 | TENSION: trilled D6; band stops at 47.11 s; the heartbeat races alone into the riser |
| 48.00 | 28 | PEAK: hook on recorders (2 octaves) + fiddles + shawm, cell underneath, sleigh bells, 16th hiss |
| 51.56 | 30 | SHAKING hook: every long note trills, harpsichord toccata returns |
| 54.22 | 31 | FALSE RELATION at full power: B natural over G major, cracked bell |
| 55.11 | 32 | THE CLIMB: highest notes of the song (Eb6), crash |
| 56.89 | 33 | the shiver + band answer with big drum |
| 58.67 | 34 | TENSION: the squeezed climbing hook with the whole band; snare roll; stop at 60.00 s |
| 60.44 | 35 | FINAL HOOK: full band |
| 62.22 | 36 | the closing phrase lands on G MAJOR at 63.56 s (bell); the heartbeat 'lub' at 63.89 s leads into the 'dub' of bar 1 |

## Sound design (all inside the groove)

- **Heartbeat:** a synthesised muffled chest thump ("lub" / "dub") tuned to the key: half-time in the intro, a "lub" before every kick in the groove, racing 16ths in the stops.
- **Distorted bells:** VCSL tubular bells, cracked with waveshaping, ring modulation and a copy 38 cents flat that beats against the original. They toll on section downbeats, on the B♮ of each false relation, and on the D pedal through the lament.
- **Metallic rattles and wood:** vibraslap and toms in every band answer, ratchet wind-ups into the payoffs, sleigh bells, tambourine, claves, woodblock "clockwork" ticks, slit-drum snaps.
- **Fever textures:** a bowed wine glass with a slow sickly pitch wobble and an 8th-note tremolo locked to the tempo; high "sweat" hiss on the 16ths; filtered-noise and gliding-glass risers.
- No voices of any kind.

## Production

- **Samples:** VCSL (Versilian Community Sample Library, CC0) for the baroque recorders, English harpsichord (normal and lute stops), psaltery, tubular bells, wine glass, and all percussion. Every pitched sample was measured and retuned. The VCSL recorder and harpsichord files sound an octave above their names; lead pitch vs score has a median of −2 cents.
- **Physical models / synthesis:** bowed-string waveguide fiddle, fiddle section and hurdy-gurdy drone (shared engine from `follow_the_piper`); new additive-plus-waveshaped Tudor shawm with bore formants; synthesised kick, bass, sub and heartbeat.
- **Mix:** per-track EQ and compression; kick sidechain on bass, pads and reverbs; room, plate and a 3.2 s stone-church hall; dotted-8th delay; section automation for the energy arc.
- **Master:** EQ → glue compressor → 4× oversampled look-ahead true-peak limiter (2.4 dB maximum gain reduction) → −14 LUFS → TPDF dither to 24-bit.
- **QA** (`source/qa.py`): octave-band balance within ±1.5 dB of Dancing Plague from 40 Hz to 10 kHz, except the 640 Hz octave where the higher lead sits; mono fold-down −0.4 LU; phone-speaker proxy −4.3 LU; chord chart verified against chroma for every half-bar; the loop seam is click-free.

## Rebuild

```
pip install numpy scipy soundfile pyloudnorm librosa numba pedalboard
git clone --filter=blob:none --no-checkout https://github.com/sgossner/VCSL vcsl   # then sparse-checkout the folders used in song.py kits() / sweat_inst.py
export VCSL_DIR=$PWD/vcsl
cd english_sweat/source
python3 render.py .. [--stems]     # ~1 min on 4 cores, deterministic
python3 qa.py .. [reference.wav]
```
