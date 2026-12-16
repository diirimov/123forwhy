# Plagues III–IV: gnats and flies (17.910–25.075), `src/eg5_s03_gnats_flies.js` (namespace GF)

| Shot | Time | Music | Picture |
|---|---|---|---|
| G1 | 17.910–19.254 | doum 17.910; clap 18.358; doum 18.806 | Threshing floor at sunset, backlit. Aaron lifts the staff and drives it down; the impact lands at 18.346 with a 4 px jolt. A dust wave rolls out, Moses watches and the onlookers flinch. From 18.8 the gold motes start to move by themselves. |
| G2 | 19.254–20.149 | clap 19.254; doum 19.701 | Ground-level macro into the sun. Motes unfold legs and wings, and the hero gnat's wings snap open on the doum. The swarm lifts off. |
| G3 | 20.149–21.493 | toss 20.45; doum 20.597; clap 21.045 | Pharaoh's portico, sunlit door, gnats glinting in the shafts. Djedi throws the dust and it only falls. He stares at his empty palm, then scratches his neck. Rensi swats, then points one finger up ("finger of God"). Pharaoh scratches and turns his face away. Slow track. |
| FL1 | 21.493–23.284 | clap 21.940; doum 22.388; clap 22.836 | From a roof terrace across the city: a fly cloud and its shadow roll over the roofs, and Goshen (right of the canal) stays clear. A woman pulls in her linen, turns, and whips at the swarm twice with the sheet. Her son runs and drops through the stair hatch. Flies whip past the lens. |
| FL2 | 23.284–25.075 (freeze 24.627) | clap 23.731; doum 24.179; stop 24.627 | Reception room with a meal. The father swats the bread with a horsehair whisk and the flies burst up. The mother throws a cloth over the baby's basket and shields it. The whisk's big swing peaks on the stop, with flies hanging in the light. |

**Cost**
- Steady state: 0.03–1.45 s per frame.
- The first G1 frame in a worker costs about 15 s, because it builds the background caches.
- Large figures are painted with `GF.human(..., q)`, at reduced internal resolution: q 0.52–0.7 for figures at s ≥ 0.6.

## V5 pass (art director's notes)
- **G1:** Aaron's free arm now stays on his own side; before, it crossed his chest and face. The staff arm's bend is fixed, so his face reads at the strike. q is raised: Aaron 0.62, Moses 0.46. q 0.85 costs 2.4–2.9 s per frame, which is over budget.
- **FL1 (rebuilt):**
  - A medium 3/4 shot of the mother at full resolution: `GF.M4`, `GF.mother4`.
  - She pulls the sheet off the line (21.75; the line bounces), holds it up like a banner, then turns to the cloud.
  - She swings it at the swarm on 22.388, raises it, cracks it down on 22.836, then shelters under it.
  - The sheet (`GF.sheet4`) is a 12×9 cloth grid:
    - it hangs along a time-lagged direction (`GF.SH4`), with ripples and folds that deepen when the hands come together;
    - each strip is shaded by its fold slope, and it has a blue hem.
    - It is drawn behind her: she goes into a layer first and the props hook records her grips.
  - The swarm haze is thinner, at half the grid resolution and with no full-frame filter. The specks are a streak plus a dark body dot.
  - Lens flies: `GF.sharpFly` (a vector fly with a motion streak) and `GF.blurFly` (a dark defocused body smeared along its flight).
- **FL2:**
  - The father stands **behind** the table: his feet are on the floor behind its back legs at y 1306, visible under the apron, with a contact shadow, and he is drawn at q 1.
  - The whisk arm clears his face, and his free hand stays at his side.
  - The mother's hands land on the cloth, which now has folds and a hem.
  - The lens flies are sharp or dark-blurred.
  - The 24.627 freeze is unchanged.
- **Cost (steady state):** G1 1.2–1.5 s, G2 < 0.2 s, G3 1.0 s, FL1 1.2–1.4 s, FL2 1.0–1.2 s.
