# What was reviewed and changed before delivery

The complete 3600-frame draft was looked at shot by shot by four independent reviewers (48 numbered faults), the repaired final render by two more (9 faults). They were repaired and the affected pieces rendered again.

Lessons for the next film on this engine
- A sweet between finger and thumb must be placed by a grip solved for its radius (`o.grip`, `o.gr` in `seHand`), not between two fixed poses: otherwise the thumb never touches.
- Sleeves of shirts, dresses and coats need one cloth from the neck over the joint (`bkCap`); the armhole seam must follow the arm (`seOver` with arms).
- A forearm that points at the viewer reads as a stump on a phone: keep at least 60 % of its length in the picture, let the elbow go first.
- Things held round their body: palm on one side, fingers in front, thumb BEHIND the thing (`zb: { th: -600 }` and the thing as an item in `KH.draw`).
- Never let the roll of a hand or of a cone pass through its edge-on view while it is carried.
- Check who a face belongs to: a head copied for a passer-by looked like the dead boy.
- popcheck compares whole-frame change: a large dark layer that switches off can stay under its threshold. Look at strips of neighbouring frames for every layer that ends inside a shot.
- Two captions need 0.13 s between them, the fade included.
