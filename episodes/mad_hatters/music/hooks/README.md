# The Mad Hatters — phase 1: three 15 s hook previews (music only)

The brief is in `../../BRIEF_MUSIC.md`. These are previews only. There is no animation, no full track and no
narration yet. The user picks one, and the full soundtrack is then built **only from that preview's material**
(CLAUDE.md §4, rule 5).

| File | BPM | Key | Length | Character |
|---|---|---|---|---|
| `MAD_HATTERS_V1_VICTORIAN_DANCE.wav` | 132 | C minor (harmonic, Neapolitan D♭) | 15.21 s | dark Victorian electro swing: clarinet + piano hook, pizzicato strings, elastic double bass, pocket-watch ticks, scissors |
| `MAD_HATTERS_V2_POISONED_WALTZ.wav` | 128 | F♯ minor (Dorian B, ♭VI D, Neapolitan G) | 15.72 s | music-box waltz cells (3+3+2 dotted halves over 4/4), accordion answers, chamber strings, rolling club bass |
| `MAD_HATTERS_V3_MERCURY_MADNESS.wav` | 136 | B minor (harmonic A♯, Phrygian ♭II C) | 15.00 s | 4-note 3+3+2 signature motif on spiccato strings, orchestral stabs + timpani, gallop bass, pistons, ratchet gears, anvil, violin runs |

All three files are 48 kHz / 24-bit stereo, mastered to −13.0 LUFS with a true peak of about −1.4 dBTP. Each
starts on the hook at sample 0 (first audible sample under 0.4 ms). Each ends on a final hit, with no fade.

## What "danceability" meant here (measured on the references)

`source/groove.py` measured 8 bars of TETANUS, KURU V2 and VAMPIRE V2. Their shared DNA:

- A four-on-the-floor kick with a 95–120 ms sub bloom.
- A bass that plays **between** the kicks (on the '&', with an octave pop on the next 16th), sidechained 9 dB.
- Clap on 2 and 4, open hat on the offbeat 8ths, and a 3+3+2 hook from bar 1.

The previews were tuned until the groove meter landed inside the reference range:

| Metric (bars 1–8) | TETANUS | KURU V2 | VAMP V2 | **V1** | **V2** | **V3** |
|---|---|---|---|---|---|---|
| offbeat gap (dB, lower = beat dominates) | −2.9 | −1.8 | −5.0 | −3.9 | −4.7 | −2.2 |
| bass on the '&' vs the beat (dB) | −4.5 | −4.0 | −4.7 | −3.9 | −3.4 | −4.9 |
| kick bloom (ms) | 107 | 96 | 119 | 107 | 75 (stem 106) | 129 |
| phone-speaker drop (LU) | −1.8 | −5.9 | −2.9 | −4.2 | −4.7 | −3.0 |

## QA (`python3 source/mh_qa.py` → `qa_report.json`)

| | V1 | V2 | V3 |
|---|---|---|---|
| LUFS integrated / first 2 s | −13.0 / −13.1 | −13.0 / −13.3 | −13.0 / −12.8 |
| true peak (dBTP), clipped samples | −1.59, 0 | −1.35, 0 | −1.35, 0 |
| mono fold-down (LU) / correlation | −0.10 / 0.98 | −0.13 / 0.97 | −0.18 / 0.95 |
| click candidates | 0 | 0 | 0 |
| grit median / worst (dB, clean ≤ −22) | −23.9 / −19.4 | −26.0 / −22.3 | −23.7 / −20.2 |
| lead pitch vs score (median cents) | −4.6 | +0.7 | ≈0 |

The hooks share no interval-rhythm trigram with TETANUS, KURU V2 or the DANCING PLAGUE hook, and share almost
none with each other (V1–V2 0.14, V1–V3 0, V2–V3 0).

Internal iterations:

- **V1:** hats, tambourine and the clarinet were brought up. The clarinet became a staccato-attack + sustain
  composite: the sustain takes swelled for 50–100 ms and smeared the hook. The lead is pulled 10 ms early.
- **V2:** bass +3 dB (the '&' was −6.4 dB, too weak to dance to). The music-box ring was shortened (the tines
  smeared into each other).
- **V3:** the spiccato strings' bow noise read as grit (−17.2 dB). The Vampire `degrit` brought it to −23.7. The
  piston steam was halved and the piston taken 4 dB down (it was dominating 2–12 kHz). Bass +2.5 dB.

## Sync points (for the later film)

| | V1 | V2 | V3 |
|---|---|---|---|
| hook / bar 1 | 0.000 | 0.000 | 0.000 |
| second section | 3.636 answer | 3.750 climb | 5.294 wind-up |
| stop-time (freeze) | 6.818–7.273 (watch tick-tock, clarinet rip) | 7.031–7.500 (music box runs down, sags 40 cents) | 6.618–7.059 (ratchet wind-up, double piston) |
| drop (crash + sub boom) | 7.273 | 7.500 | 7.059 |
| twist | 10.909 Neapolitan D♭ slip | 11.250 Neapolitan G | 10.588 Phrygian C major |
| final hit | 14.546 | 15.000 | 14.118 |

Every note, kick, chord and cue is in `cues/<NAME>_BEATS.json`.

## Sources and samples

- `source/` is vendored from the Social Anxiety V2 hook engine (`kz_song`, `gw_mix`, `kz_master`, `sa2_inst`,
  `cp_inst`, `tet_inst`, `samples`). New here: `mh_inst.py` (musette reeds, music box, pocket watch, scissors,
  pistons, ratchet gears, tuned anvil, timpani, log drum, clarinet composite), `mh_parts.py` (phrase notation),
  `mh_v1/2/3.py` (the compositions), `render_mh.py` and `mh_qa.py`.
- The samples come from VSCO-2 CE and VCSL, both CC0 (`setup/setup_env.sh` fetches them). Every VSCO set used
  here was measured to sound 12 semitones above its label, and so were the VCSL harmonica and glockenspiel; the
  loaders retune them. There are no voices of any kind.

```bash
source setup/env.sh            # VCSL_DIR / VSCO paths
cd episodes/mad_hatters/music/hooks/source
python3 render_mh.py all       # -> ../MAD_HATTERS_V*.wav, ../cues/*_BEATS.json, ../stems/ (not committed)
python3 mh_qa.py               # -> ../qa_report.json
```
