# Story structure, narration and captions

## Map the story onto the measured music
1. List the sections from the beat map: hook, groove, builds, drops, breaks, twist/key change, climax, outro, final
   hit.
2. Give each section one story beat (a chapter). Rules that worked:
   - **Hook (first 2–4 s):** the most intriguing image of the whole film, in motion from frame 0, inside the story.
     No exterior establishing shot first.
   - **First groove:** introduce the protagonist and the inciting event.
   - **Build:** escalation that spreads from one character to many.
   - **First drop:** the institution or antagonist arrives, or the phenomenon peaks (exorcism, rats following).
   - **Organ or second groove:** public spectacle and crowds.
   - **Dark return of the hook:** the accusation or betrayal, with a match cut onto the accused.
   - **Drums-out bars:** a trial or tense stillness.
   - **Climax:** the consequence (execution, disappearance), shown with restraint, and the strongest visuals.
   - **Major-key twist:** false relief.
   - **Return to minor:** the twist ("but it continued", "they never returned").
   - **Outro:** the strongest synchronised choreography, then a payoff image and the final question or title.
3. Every musical change gets a visual change. Silences are held breaths.
4. **Endings.** Give the final bar a memorable payoff: everyone turns to camera, the candles die, a lone object
   remains. If the music loops, the last frame should match the first composition.

## Opening narration
- One line, about 3–4 s, spoken quickly, for example "In 1632, an entire convent of nuns claimed to be possessed by
  demons." A two-sentence line on a medical episode can run to about 4.5 s. No further narration.
- Generate it with `scripts/narration.py` (Kokoro; `bm_george` is the channel's narrator, and `am_onyx` and
  `bm_fable` have worked) at speed 1.25–1.35 (`CLAUDE.md` §5), or 1.0–1.25 for a two-sentence medical line. Duck the
  music 3–10 dB **only under the line**, then return to full level. Don't delay the music.
- **Always subtitle the narration.** Split it into two-line captions at the measured pauses in the voice. A
  missing opening subtitle was a user complaint.
- If a key word can land on a drop (Danse Macabre's "DEATH" on 3.529 s), adjust the phrase placement or speed
  with rubberband, preserving formants.

## Captions
- About 6–10 captions in total: one per chapter, at most 2 lines and about 8 words, in plain English.
- **Font.** A clean heavy sans for captions: Inter 800 at about 74 px, or Alfa Slab One in caption pills. Titles
  can use Cinzel, but never blackletter or decorative medieval fonts for captions.
- **Contrast.** A white fill with one key word in gold, a 12 px black outline, a drop shadow, and a dark gradient
  band behind the text block.
- **Position.** Centred at about y = 1300 of 1920 (above the TikTok description and right-hand icon column), with
  a maximum line width of about 860 px.
- **Timing.** Enter 0.1–0.25 s after a cut or bar line with a small pop (scale 1.08 → 1) and hold at least 2.5 s
  (about 0.35 s per word). Exit with a fade before the next one.
- **Title card.** Show place and year (for example "LOUDUN, FRANCE — 1632") on the first impact. The final
  question gets its own large treatment over the payoff image.

## History & tone
- Use real names and dates where known (Jeanne des Anges, Urbain Grandier, 1634; Strasbourg 1518; Hamelin 1284).
  Treat legends as legends ("According to legend…"). Visions and supernatural events are dramatisation; say so in
  the README.
- Show violence symbolically: silhouettes, fire, smoke, crowd reactions. Keep medical claims general.
- The fear comes from precision (synchronised heads, stillness, a town that keeps dancing), not from gore or
  jump-scares.

## What the December 2026 episodes added
### Medical, psychological and modern stories
Tetanus, Hantavirus, Hydrophobia, The Stroke, Alzheimer's, Cotard, PTSD, ADHD, COVID-19 and Stockholm 1973 use this
pipeline too. What the user asked for on them:
- **Tell it through one fictional family or lead,** and open on a genuine moment before the illness. Tetanus: Emil's
  genuine smile when his daughter Lena runs in, then the same face as an involuntary risus. The hero must not
  already be smiling at frame 0.
- **Never imply a cure.**
  - "Do not imply that the historical character was suddenly cured by modern medicine" (Tetanus): a modern
    prevention coda is shown as a visually separate world (a cold clinical grade, "TODAY").
  - "Avoid implying that a single hug cures PTSD": his hand still trembles at the end.
  - An end card says so plainly: "A fictional story. Alzheimer's affects every person differently."
- **Dramatisation rules** (Stockholm, The Stroke):
  - fictional stand-ins for real people;
  - no invented romance;
  - popular terms are not presented as diagnoses;
  - no statistics, unless sourced and scoped on screen ("documented patients, Bali 2008–2010", Hydrophobia);
  - no promised recovery.
- **The user checks the history.** Label uncertain origin theories as uncertain, and get the dates exact.
  Captions must be accurate: "CASES REPORTED ON EVERY CONTINENT" became "GLOBAL SPREAD" (COVID V5).
- **No literal metaphors** (Hantavirus: "The drowning concept is a metaphor for pulmonary edema"). No dancing in a
  tragic scene, and "Do not make the sick character dance" (Tetanus). The music still drives the sick character:
  his spasms land on the track's hits.
- **A recurring object** carries the story across time without words: PTSD's red wristband → balloon → ribbon;
  Black Death's bread; Alzheimer's music-box couple and dance step. A **callback in the same framing** pays it off
  (COVID's palms, The Stroke's mug).

### Opening
- **The incident starts by about 1 s.** The Stroke V1 drew "slow opening, weak ending". The fix was the grip lost at
  0.5 s, the mug hitting on the 1.0 s accent and the symptom close-up at 2 s.
- **No fade from black on frame 0** (Tetanus V2: "remove the dark opening fade").
- **The title stays readable for at least 2–2.5 s** (Ten Plagues), and its animation never hides the hook caption
  (The Boy Who Changed Medicine).
- **The opening image reads without subtitles,** and the hook line ends within about 2.5 s where the brief allows
  (Hydrophobia).

### Narration on these episodes
- **Use the user's exact line,** which is often not the "In YEAR" formula:
  - "He couldn't stop smiling." (Tetanus);
  - "She was alive. But she believed she was dead." (Cotard);
  - "He came home from war five years ago. / But part of him never left." (PTSD).

  A two-sentence line can run to about 4.5 s at speed 1.0–1.25 ("Allow sufficient time for natural
  pronunciation").
- **After the hook line there is no voice at all:** no closing narrator, no voiced dialogue, no breaths. Dialogue
  appears as silent subtitles in quotes. Verify it in the mix: the narration track must be silent after the hook,
  and the music bit-identical to the locked track after the drop (Alzheimer's `tools/az_final_mix.py`).
- **A spoken line's subtitle fades out before the cut to the listener** (Alzheimer's).
- **Loudness:** the user said the narrator was too quiet on four episodes. See `production.md`, "Narration
  loudness".

### Captions
- **Move captions per shot** to keep them off faces and hands: up to y ≈ 330 when a hand rises through the usual
  band (Cotard V2). Cotard also used a low band at y ≈ 1700–1740, but that sits under the TikTok/Shorts description,
  so prefer the top. End a caption before a cut that brings a hand in. Keep key impacts out of
  the caption band: Tetanus V2's cup impact was first hidden by a caption.
- **One steady caption band** that holds through gaps under 0.6 s and draws above whips and flashes keeps the
  subtitles "readable during transitions" (The Boy Who Changed Medicine).
- **The ending gets time.** The final quote holds at least 2.5 s (`CLAUDE.md` §5), and recent briefs asked for
  4 s (Stockholm). Use no fast captions in the last section. The climax beat (an embrace, a reunion) runs at least
  2.5 s (COVID V5, ADHD, Stockholm).
- Keep clocks, deadlines and props consistent between shots and captions (the ADHD laptop deadline moved from 8:30 to
  11:59 PM).

### Transitions, endings and loops
- **Signature transitions keep the same screen position, lens and floor line** across the cut: candles → fires,
  confetti → ash, figurines → a couple, a young face → an old one, a photo → a living memory, a child's hand → a
  friend's hand (PTSD, Alzheimer's). The PTSD eye-reflection transition was praised: "It is excellent".
- **Endings** close on a human beat or a lone object, never on repeated set-ups. Sleeping Village V2 replaced its
  repeated village shots with a family leaving home and a last look back.
- **Loops.**
  - Iris loop: in the last 0.5 s a circle opens from a glow in the final shot onto a re-render of frame 0, at a scale
    of at least 1 and never shrinking frame 0 (Black Death).
  - Redraw loop: the last ~1.6 s redraws shot 1 at t − T (Cotard).
  - If frame 0 rises out of a dark overlay, ramp the same overlay in over the last frames, and send expression keys
    that only the closing face uses back to rest (Ten Plagues).
  - Props stay continuous to the end and leave only inside the blend (PTSD V4).
  - Measure the last frame against frame 0.
