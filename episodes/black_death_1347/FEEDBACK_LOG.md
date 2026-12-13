# The Black Death — feedback log

Log every message from the user about this episode **as it arrives**: date, version reviewed, their words
(translated to English; keep short Russian originals in quotes), and what was changed in which commit. At approval,
distil it into PRODUCTION_MEMORY.md (§0 rule) and run `bash tools/check_memory.sh`.

| Date | Version | User said | Change (commit) |
|---|---|---|---|

## 2026-12-11 — brief
Full 90 s soundtrack requested directly (136 BPM, D minor, hurdy-gurdy/lute lead, recorder responses, church bells in
the rhythm, dance drums; seven-section arrangement 0:00/0:04/0:18/0:34/0:50/1:06/1:22). No voices, no grinding, no
trailer music, no slow intro. Animation must wait for music approval.
V1 delivered for review (music/README.md).

## 2026-12-11 — V1 reviewed: complete musical redesign requested (V2)
User on V1: "The current soundtrack is too melancholic, dramatic, and cinematic. It feels like background music for
a historical tragedy rather than an addictive standalone dance song." Asked for: study Kuru V2 and Tetanus (source +
audio); "a medieval dance festival transformed into an infectious modern electronic dance track, with a subtle
sinister undertone"; 65 % dance / 25 % medieval folk / 10 % sinister; 134–138 BPM, any key; a new playful, bouncy,
slightly sinister signature melody from short rhythmic phrases with call-and-response, several ideas tried before
choosing; "the listener should want to move their head and dance within the first three seconds"; a bass with its
own personality; exactly 90 s, groove within 4 s, something new every 4–8 bars, a final section more addictive than
the first. Avoid sad/funeral/trailer music, slow melodies, excessive bells, oppressive drones, generic EDM presets,
vocalizations, grinding, long breakdowns. "Do not confuse darkness with sadness." V1 preserved; no animation yet.
V2 delivered for review (music_v2/README.md): 136 BPM G Dorian, hook F_plague chosen from 5 candidates.

## 2026-12-11 — V2 reviewed: three V3 concept previews requested
User on V2: "still not good enough. It is more energetic than V1, but it lacks the immediate musical appeal,
addictive groove, and memorable identity of our Kuru V2 and Tetanus soundtracks. Stop treating this project as a
medieval tragedy soundtrack. Treat it as a potential viral dance hit." Asked for: analyse Kuru V2 and Tetanus audio
and code, reuse their techniques with an entirely original melody; a first-3-seconds ladder (0.00 signature melody +
impact, 0.50 movement, 1.00 bass + percussion groove, 2.00 melodic response, 3.00 full dance energy); "No atmospheric
introduction. No lonely church bells. No slow buildup. No waiting for the drop. The opening itself must be the hook."
Three genuinely different concepts: A Medieval Bounce, B Dark Folk Dance, C Medieval Eurodance; 132–140 BPM; can be
"surprisingly cheerful with a subtle mysterious undertone"; avoid sad/funeral/cinematic/generic medieval, voices,
grinding, lifeless MIDI, long intros, slow breakdowns. Only three polished 12 s previews; no 90 s track, no animation.
"Our goal is another Kuru-level musical hit."
V3 previews delivered for review (music_v3/README.md): A4_bounce (136 E Dorian), B4_spell2 (134 D minor),
C4_anthem2 (140 A minor/Dorian), chosen from 12 lab sketches.

## 2026-12-12 — during film production (verbatim)
> продолжай делать, и давай обойдемчя без шапочек на мужчинах , выглядят странно

Action: all men are bare-headed (no hood, coif, cap or cowl): BD_PERS piero/sailor/doc/priest and bdTownsperson males
use `head: 'none'`. Women keep veils/kerchiefs.

## 2026-12-12 — "Major Animation Rework V2" (user brief, summary)
Not satisfied with the delivered film: looks like an educational presentation, lacks atmosphere, emotional depth,
visual sophistication and a compelling opening. Benchmarks: Kuru V2 and Tetanus. New hook line: "In 1347, a ship
brought death to Europe." Open on an ECU of a sick sailor in darkness, reveal ship and harbour with camera movement.
Fix stiff characters, oval shadows, clean cheerful repetitive sets, slide-like medical inserts; build the family as
the emotional core; music drives pacing. First rebuild/render the opening 8–10 s + representative frames (market,
infected father, family interior, medical, devastated city) and compare with Kuru V2/Tetanus before any full render.
Keep V1. Work in film_v2/.

## 2026-12-12 — V2 opening preview feedback
- User approved the overall V2 visual direction, atmosphere, lighting and composition of the new opening.
- Main issue: the sick sailor looked too similar to the Tetanus protagonist. Keep the shot design; redesign only the
  sailor (face shape, jaw, cheeks, nose, eyes, hairline/hairstyle, silhouette; older, thinner, gaunt, hollow-eyed,
  messy hair, uneven stubble, dry lips, asymmetry). Slightly improve the hand gesture. Re-render the 10 s preview.
- Done: new parameters in film_v2 `tt_face.js` (gaunt head shape, cheek/temple hollows, eye bags, eye tilt/height,
  hooded lids, humped crooked long nose, dry lips, lank receding hair with hanks, patchy stubble, scar, earring,
  brow/eye/mouth asymmetry); sailor persona rebuilt; fist-to-mouth cough, then the hand clutches the chest.
  Preview B: THE_BLACK_DEATH_V2_OPENING_PREVIEW_10S_B.mp4.

## 2026-12-12 — preview B approved (verbatim key parts)
> The updated opening preview B is approved... I especially like the messy hair, earring, facial details, and
> exhausted appearance. Preserve this visual direction throughout the entire film. Make only a few minor refinements
> during production: Slightly shorten and soften the sailor's overly elongated chin. Improve the naturalness of his
> hand movement. Add subtle rim lighting to the ship's sail for better readability. Slightly reduce the excessive
> foreground blur around 0:06–0:07. Do not redesign the opening again. No additional preview is required. Proceed
> directly with the full 90-second animation. Maintain this level of visual quality throughout the entire film...

Action: chin narrowed/shortened, hand anticipation + overshoot + cough jolts, sail glow rim, O3 DOF reduced
(committed). Family redesigned (Piero curly hair + beard + flour; Agnese long face, freckles; Bianca braids).
New V2 environments (`bd2_env.js`): timber-framed street lively→devastated, bakery interior, bed.

## 2026-12-13 — V3 approved; final surgical polish (film_v4/ -> THE_BLACK_DEATH_FINAL_MASTER.mp4)
"V3 is approved. The film looks significantly better. Do one final surgical polish pass. Do NOT rebuild the film or change any approved creative decisions."
1. 27–29 s: the baker's collapse — torso and head still rigid; realistic loss of balance, collapsing knees, head movement, believable support from his wife.
2. 32–36 s and 61–63 s: disconnected shoulders, unnatural elbow angles, visible gaps between body parts. Preserve the acting and the bread callback.
3. 86–87 s: replace the hospital shot with an illustrated close-up of a doctor's hand passing the medicine to a patient's hand (correct fingers, wrists, real contact, soft clinical light, blurred hospital background).
4. Improve the final transition into the opening shot for a seamless loop.
Keep everything else unchanged (music, narration, captions, duration, designs, timing). Verify native 1080x1920 60 fps. Export as THE_BLACK_DEATH_FINAL_MASTER.mp4.

## 2026-12-13 — final master reviewed: four shots to fix (verbatim, screenshots at 0:32, 0:47, 0:49, 0:54)
> в первом там почему то на фоне короче удваивается исправь, во втором не понятно, что в руках держит доктор, в 3
> доктор мешает но у него почему то две палки доя мешания испоавь, в 4 исправь как человек колокол делает, странно
> выглядит, сделай более натуральнее

(0:32 lymph-node diagram: the background doubles; 0:47 physician: unclear what he holds; 0:49 apothecary: two
stirring sticks; 0:54 bell ringer: unnatural pose.) Work in film_v5/; film_v4 and its master stay as backup.

## 2026-12-13 — sound effects (verbatim)
> а что если добавить какие то эффекты, вплане звуковые чтобы живее выглядело, например кашель в начале у моряка
> я могу сгенерировать что надо в эвен лабс
> давай такие эффекты как монеты и тд которые ты можешь сам сгенеритт, я сгенерю чисто человеческие
> вот держи не делай из этого бит чисто чтобы ролик казался живее   (three ElevenLabs coughs supplied)

Action: film_v5/tools/make_sfx.py — synthesised non-vocal SFX (water, ship creaks, basket and knees, flask, pestle,
coins, rope, box hand-off, lantern snuff, hatch) + the user's three coughs, each placed once on the picture's cough
(sailor 2.24 s under the narration at −11 dB, lane man 43.0 s, distant woman 45.4 s), not sliced on the beat.
Music and narration untouched apart from a −0.09 dB overall trim. THE_BLACK_DEATH_FINAL_MASTER_V3_SFX.mp4.
