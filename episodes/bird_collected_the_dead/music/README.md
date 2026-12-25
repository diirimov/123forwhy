# Three soundtrack demos

**A was approved on 2026-12-25. The complete song is in `full/`.** B and C stay here as they are and are not used.

Each file is the first 15.000 s of a longer render, cut and otherwise untouched (no ending, no fade). 48 kHz, 24 bit, about -12.4 LUFS. The tempo of each is chosen so that whole bars fill exactly 67.000 s.

| | A THE COLLECTOR | B THE EMPTY GRAVE | C THE FEAST OF FEATHERS |
|---|---|---|---|
| Style | dark disco | medieval rave | saltarello in a cathedral |
| Tempo, length | 136.1 BPM, 38 bars | 139.7 BPM, 39 bars | 132.5 BPM, 37 bars |
| Beat | light swing | straight, accents 6 + 6 + 4 against the kick | 12/8, three parts per beat |
| Key | F minor with a raised fourth | G minor with a flat second | A minor with a foreign B flat chord |
| Lead | low wooden flute that hoots like an owl | hurdy-gurdy riff, reed pipes from 8.6 s | church organ, then a real choir sings the tune from 12.7 s |
| Bass | disco octaves | gallop between the kicks, later limping with the riff | shuffle that goes in twos with the tune |
| Answer | a wooden beak rattles, low strings reply | three knocks from inside a coffin | the choir, "ah - ah" |
| Into the drop | the band stops, the beak alone, faster and faster | the riff is withheld, three knocks | drums out, two bare organ chords |
| Drop | 5.29 s | 5.15 s | 5.43 s |

```
A  C5 - . . | C5 C5 F5 - | - . Eb5 - | - . C5 -     then the same call a semitone lower on B, then higher, then a dance answer
B  G4 - G4 Bb4 | - G4 Ab4 - | -  knock knock knock | F#4 - A4 -
C  A4 - C5 | - B4 - | G#4 - - | A4 - -
```

## What the two references gave
LEPROSY V1 came with the message (identical to the approved file). V3 was not attached; it was read from the repository (branch `claude/great-ptolemy-o5p0hu`).
Kept as qualities: the tune starts at once and is only plucked under the voice; kick on every beat with the bass between the kicks; one "wrong" note as a fingerprint; holes in the tune where something answers; long and short notes in a clear pattern; nothing shrill.
Not kept: melodies, rhythms of the hooks, keys, bass lines, V1's bell pattern, V3's pipe-after-the-beat and double clapper. An independent reviewer compared the scores twice; the first drafts of A and C resembled known film and folk tunes and B quoted a cadence of V1. All of that was rewritten. The comparison is from memory, not from a database.

## Measured
| | A | B | C | LEPROSY V1 / V3 |
|---|---|---|---|---|
| Listener model, "makes you dance" minus "background music", from the drop | +1.4 | +0.6 | -5.1 | +2.8 / +6.0 (from the start) |
| Same, from the start | -1.2 | +0.5 | -4.5 | |
| Tune found in the finished mix by a transcription network, after the drop | 92 % | 100 % | 94 % | |
| Loss on a phone speaker, LU | 5.8 | 5.7 | 6.8 | 4.5 / 5.1 |
| Sharpness 3-8 kHz, dB (lower = softer) | -22.2 | -22.6 | -23.4 | -18.9 / -20.8 |
| Grit, dB (house limit about -21) | -27.1 | -26.9 | -28.8 | |
| Narrator understood word for word by a speech recogniser | yes | yes | yes | |

**Plainly:** nobody has listened to these files. The machine that made them cannot hear. The model also helped to set the faders. The ear test is the owner's.

## Sound sources
Recordings (CC0): VCSL, VSCO 2 CE, Virtuosity Drums, body percussion, Karoryfer bigcat cello, Horse Pulse, Cowsynth, Squidpipes, double bass by D. Smolken. **C also uses a real choir under CC BY 4.0 and needs this line in the video description:**
*Choir samples derived from VocalSet (Wilkins, Seetharaman, Wahl, Pardo 2018), CC BY 4.0, https://doi.org/10.5281/zenodo.1442513*
There is no free recording of a real hurdy-gurdy: B's is bowed strings with drones and a synthetic buzzing bridge. Synthesised: kick body, sub, basses, saws, part of the clap and the bells. No synthetic voices.

## Rebuild
```bash
pip install numpy scipy soundfile numba pyloudnorm
cd source && BIRD_TMP=/tmp/bird python3 render.py a b c --tmp && BIRD_TMP=/tmp/bird python3 demos.py     # needs only ../samples and ../../audio; equal to the delivered files within the last bits
```
