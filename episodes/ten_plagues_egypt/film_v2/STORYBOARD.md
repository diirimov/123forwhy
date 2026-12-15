# THE 10 PLAGUES OF EGYPT — storyboard (whole film) and the opening preview

The story is the **biblical account (Exodus 7–12)**, told as what the Book of Exodus says, not as verified history.
The title card says so ("According to the Book of Exodus."), and so do the narration ("According to Exodus, …") and
the README.

Clock: the locked `EGYPT_A_PHARAOHS_CURSE.wav` (134 BPM, bar 1.791 s, 65.000 s = 3900 frames). Every plague starts
on one of the track's ten measured plague slots or section downbeats (`src/beat_map.js` → `BM.plague`, `BM.accents`).

## Through-line

**Pharaoh is the recurring centre.** He appears in every plague, and the plague's colour lights him. His arc:

| Section | Pharaoh |
|---|---|
| Blood | Confidence: he watches from the terrace and turns away. |
| Frogs, gnats | Irritation. |
| Flies, livestock, boils | Stubbornness: the jaw set, the court around him uneasy. |
| Hail, locusts, darkness | Fear: the first doubt in his eyes, a lamp shaking in his hand. |
| Firstborn | Grief, shown with restraint: the crown set aside, his back to us. |
| Exodus | Surrender: alone on the same terrace as frame 0. |

The last frame loops into the first.

**Recurring citizens** give the city a human face:

| Character | Role |
|---|---|
| Nefret | The woman at the river. |
| Meryt and her son Kha | A mother and child. |
| Sahu | The fisherman. |
| The elder | — |

Crowds come from the seeded `egCitizen()` generator, so there are no clones.

**Colour script per plague** (palette: lapis blue, gold, turquoise, black, crimson):

| Plague | Colour |
|---|---|
| Blood | Crimson under gold |
| Frogs | Green-gold dusk |
| Gnats, flies | Dusty ochre haze |
| Livestock | Pale sick daylight |
| Boils | Fevered amber |
| Hail | Storm blue with fire-orange |
| Locusts | A brown-gold swarm against the sun |
| Darkness | Black and lamp gold |
| Firstborn | Deep night blue, a single flame |
| Exodus | Dawn turquoise and gold |

**No dancing in tragic scenes** (the brief). The music drives cuts, light, wind, the swarm and camera moves. Bodies
react (recoil on claps, stillness on stops); they do not groove.

## Plague map (whole film)

| t (s) | Bar | Music (measured) | Plague / picture | Caption (draft) |
|---|---|---|---|---|
| 0.000 | 1 | Intro hook from sample 0 | **Opening.** Over Pharaoh's shoulder, the city and the Nile at sunset; the crimson tide spreads on the hook notes. | narration + subtitle |
| 3.582 | 3 | FULL GROOVE DROP | **1 · Blood.** Aerial over the red Nile; title. The quay, the net, dead fish; Pharaoh turns away. | "The Nile turned to blood." / "Pharaoh would not listen." |
| 10.746 | 7 | Hook pass 2: qanun and riq 16ths | **2 · Frogs.** Frogs pour from the river onto the quay on the 16ths, up the palace steps, into a bread oven and onto a bed; Meryt lifts Kha onto a chest. | "Then frogs covered the land." |
| 17.910 | 11 | B theme: the chords move | **3 · Gnats.** Aaron's staff strikes the dust; the dust rises as a cloud of gnats; the court magicians fail ("This is the finger of God"). | "Dust became gnats." |
| 21.492 | 13 | Fm: the melody falls | **4 · Flies.** A swarm darkens the houses of Egypt; on the stop accent (24.627) everything freezes, mid-swat. | "Swarms of flies filled every house." |
| 25.075 | 15 | EVOLUTION | **5 · Livestock.** Pale daylight; empty pens; an ox lying still in a field (no gore); Sahu's goat gone. | "The livestock fell sick." |
| 28.657 | 17 | (evolution, bar 3) | **6 · Boils.** Furnace soot thrown into the air; fevered amber; the magicians cannot stand before Pharaoh (shown as covered faces and arms, restrained). | "Boils broke out on people and animals." |
| 32.239 | 19 | Call and response: the oud answers the ney | **7 · Hail.** A storm-blue sky; lightning on each oud answer; hail and fire on the fields; flax and barley flattened. | "Hail and fire fell from the sky." |
| 39.403 | 23 | Stop-time hits | **8 · Locusts (arrival).** Freeze frames on the stops: Moses' staff raised, an east wind, a dark band on the horizon, Pharaoh's face. | "Then the east wind brought locusts." |
| 42.985 | 25 | PEAK DROP (loudest) | **8 · Locusts (peak).** The swarm covers the sun and the whole city; crowds shield their heads (the most characters moving together); green fields turn bare. | "They covered the face of the land." |
| 50.149 | 29 | Octave peak G5 | **9 · Darkness.** On the high note the sun goes black; three days of darkness, the city lit only by lamps. | "Darkness covered Egypt for three days." |
| 53.731 | 31 | FINAL PROGRESSION | **10 · Firstborn.** Deep night; doorposts marked with lamb's blood; a shadow passes over the city (no figure, no bodies); Pharaoh kneels, his back to us; the crown on the floor. | "Then came the last plague." |
| 57.313 | 33 | Fm: the strings climb to G5 | Grief in Egypt: lamps carried through the streets; Meryt holds Kha tight. | "Every house in Egypt mourned." |
| 60.896 | 35 | Last call | **Exodus.** Dawn: a long column leaves the city along the Nile; Pharaoh alone on the terrace, the same angle as frame 0. | **"Pharaoh finally let them go."** (60.98 → 64.98, held 4 s) |
| 64.478 | 37 | FINAL HIT | Payoff: the last of the column vanishes into the light; the Nile is clear again; it loops into frame 0. | (held) |

The order follows Exodus 7–12: blood, frogs, gnats, flies, livestock, boils, hail, locusts, darkness, firstborn.
Each plague gets a `PLAGUE N · NAME` cartouche label at the top.

## The opening preview V2 (0 → 10.746 s, 645 frames): shot list

V2 answers the "OPENING V2 REFINEMENT" brief (see `../FEEDBACK_LOG.md`). The V1 shot list is kept in
`../film/STORYBOARD.md`. Cuts fall on bars, or on beats and claps inside the hook and groove: 1.791, 2.687, 3.582,
4.925, 6.269, 7.164, 8.507 and 9.403. No caption starts or ends on a cut frame. The camera moves only with a motive
(following a look, a crane on the drop, a slow push), and the only punch is on the drop.

| Shot | Frames | t (s) | Music | Picture | Text |
|---|---|---|---|---|---|
| S1 | 0–107 | 0.000–1.791 | Hook bar 1 (7 notes) | **3/4 close-up of Pharaoh** on the palace terrace, the low sun behind him (god rays, a soft city): he breathes, blinks and looks at us with a faint, sure smile. On the hook note 0.448 his eyes go to the river, his head follows (0.52–1.1), and the camera follows his look: a truck past his shoulder with a **rack focus**. He becomes a soft foreground at the right edge as the city and the Nile sharpen, and a crimson tide crawls down the river, surging on each hook note. | "According to Exodus," word by word |
| S2 | 108–161 | 1.791–2.687 | Hook bar 2 | **At the water**, a low slant over the shallows: clear green-blue water with a sunlit riverbed (caustics), the city and the sun reflected, lotus pads, a school of fish. Crimson pigment **blooms out of the water** on the notes 2.015, 2.239 and 2.354, the fish scatter from the first bloom, the tide rolls in behind them, and a dead fish surfaces belly-up (Exodus 7:21). | "ten plagues struck" → "ancient" |
| S3 | 162–214 | 2.687–3.582 | Cut on the high E-flat (2.687), on "Egypt"; the next hook note 2.910 | **Nefret** on the quay, the red river behind her. A gasp on the cut (brows up and in, a recoil and a lift of the shoulders); her hand rises over her mouth (fingers across the lips, not over the eyes), and on 2.910 the other hand closes at her collar. | "ancient Egypt." |
| S4 | 215–295 | 3.582–4.925 | **Drop** (impact, full groove) | The aerial crane over the city: streets, gardens with pools, smoke from the hearths. The tide sweeps the whole Nile; flash and the one camera punch. The **title** drops in letter by letter under the winged sun disc, with a light sweep and the subtitle typed; it is gone by 4.88 (**≈1.3 s**, was 2.66 s in V1). | THE 10 PLAGUES OF EGYPT / According to the Book of Exodus. |
| S5 | 296–376 | 4.925–6.269 | Clap 4.925 (cut), bar 5.373, clap 5.821 | **The quay market** at eye level: five townspeople (seeded, all different) in front of the stalls, the red river on the right, dead fish drifting. On the clap their heads turn to the river in a **ripple** (0.06 s apart). On the bar a young woman's hand goes to her mouth; on the clap a man **points** at the river; then an old woman puts a hand to her heart. | — |
| S6a | 377–429 | 6.269–7.164 | Clap 6.716 | **Meryt and Kha** on the opposite quay, the red water on the left. Kha leans out over the edge, curious; Meryt's body coils, and on the clap she **pulls him back** against her: one forearm across his chest, the other hand on his shoulder. | PLAGUE I · BLOOD; "The Nile turned to blood." |
| S6b | 430–510 | 7.164–8.507 | Bar-5 downbeat 7.164; claps 7.612 and 8.060 | **Close on the two**: her frightened, watchful face; he grips her forearm with both hands. On 7.612 he **turns his face into her**; on 8.060 she looks down at him and draws him in. Behind them (soft), Sahu hauls his net out of the river on the downbeat and it pours red. | "The Nile turned to blood." |
| S7a | 511–564 | 8.507–9.403 | Clap 8.507 (cut), bar 8.955 | **Pharaoh, low angle** from across the terrace, framed by a painted papyrus column; the red river below on the left, red under-light. He watches the river, then on the bar **turns his head to us**, unmoved (regal → disdain). | "Pharaoh would not listen." |
| S7b | 565–644 | 9.403–10.746 | Claps 9.403 and 10.299 | **Closer, from the other side**: his chin lifts on the cut; on the clap 10.299 his hand comes up **palm-out**, a refusal; then he **turns his face away** (Exodus 7:22–23). | "Pharaoh would not listen." |
