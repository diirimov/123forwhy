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
- One line, about 4–5 s, spoken quickly, for example "In 1632, an entire convent of nuns claimed to be possessed by
  demons." No further narration.
- Generate it with `scripts/narration.py` (Kokoro; `bm_george`, `am_onyx` and `bm_fable` have worked) at speed
  1.15–1.25. Duck the music about 3–6 dB **only under the line**, then return to full level. Don't delay the music.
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
