# THE PLAGUE OF GALEN: feedback log

## 2026-12-27, phase 1: three 20 s music previews with narration (no verdict yet)
- Brief: `BRIEF_MUSIC.md` (word for word). Line: "In 166 AD, a terrifying plague struck ancient Rome." (166 = "one sixty-six"). No choir and no other voice of any kind.
- Delivered: `music/previews/GALEN_V1_IMPERIAL_GROOVE.wav`, `GALEN_V2_THE_BLACK_FEVER.wav`, `GALEN_V3_ROME_IS_FALLING.wav`. Waiting for the user's choice; no animation before it.

### Lessons from this build
- The second-agent score review caught a recycled tune again: the first V1 hook (A D D F E D) was the hook of Dark Christmas Legends, a V3 phrase that of Scurvy V1. It also found that V1 and V3 shared one rhythm at bar 8. All three were rewritten.
- A cut at 20.000 s must not fall just after a downbeat, or it sounds like a last hit: choose the length of the opening (9 or 10 beats) so that it falls inside a bar.
- Short bright open fifths on trombones were heard as a car horn by the listener network; longer, darker and with a tuba an octave below, much less.
- A drum roll and a run of the lute in the last beat covered the word "Rome": thin the music there and lift the word by about 2 dB.
- The spectrogram showed a hole of 60 ms in the narrator's pause that no level meter had reported; `gaps.py` now looks for them.
- Partial clones: `git checkout` and `git ls-tree -l` fetch files one by one (minutes); a list of blob ids piped into `git fetch --stdin` takes seconds.

## 2026-12-27, phase 2: V2 THE BLACK FEVER approved; the 60 s song and the first 15 s of animation ordered
- Brief: `BRIEF_OPENING.md` (word for word). "MUSIC VERSION 2 - THE BLACK FEVER - APPROVED". Strictly 2D, Rome in crimson, bronze, marble and dust; no fade, no ending, no musical resolution at 15 s; no sound effects; captions in English in the established system.
- Delivered: `GALEN_THE_BLACK_FEVER_FULL_60S.wav` and `GALEN_OPENING_PREVIEW_15S_1080P60.mp4`. Waiting for the verdict; the brief says to stop here.
- "DEMONIC FACES", named in the brief as a style reference, is on no branch of this repository; KURU, TETANUS, SWEATING SICKNESS, SCURVY, JIAO QI and WORKING AFTER DEATH were used instead.

### Lessons from this build
- A longer song from the same score code does not come out bit-identical (-42 dB: ducking and master see other music later on). The approved samples are therefore laid over the first 20 s with a crossfade of 10 ms.
- 15.000 s is beat 34 at 136 BPM: the last frame lies just before a downbeat, so the cut cannot sound or look like an ending.
- Sleeves: ink must not run across the shoulder end, or the sleeve looks like a cushion; the shade on the arm belongs under the sleeve.
- A tiled road needs smaller copies of its picture for the distance, or it flickers there.
- Shoulder plates of the lorica curl into claws when the arm goes up: limit how far they wrap with the height of the arm.
- A swinging arm changes place with the chest in one frame unless `arms[i].behind` is set in the pose.
- Canvas `blur()` is counted in screen pixels, not in the scaled drawing: in an extreme close-up a soft red spot becomes a hard polygon. Use a radial gradient.
- `scripts.js` loads only the sets of the stretch that is rendered: a shot that borrows helpers from another scene needs that scene's time range widened, or single pieces crash.

## 2026-12-27, phase 3: opening approved, music "fully approved", the complete film ordered
> OPENING PREVIEW APPROVED. MUSIC V2 FULLY APPROVED. Proceed directly to the complete 60-second animation. Do not create another preview.
- Brief: `BRIEF_FULL.md` (word for word). Criticism of the opening: lesions "resemble circular stickers", "unnaturally thin neck after helmet removal", helmet removal must be physically convincing, more distressed face, title 10 % smaller, "avoid identical synchronized character clones" in the army. The market was approved as it is.
- Their worry again: "NO QUALITY DROP AFTER THE OPENING".
- "DEMONIC FACES" was named again as a reference; it is on no branch of this repository.
- 2026-12-27 delivered: `GALEN_FULL_V1_1080P60.mp4` (3600 frames, 96 MB). Not yet approved by the user.
- Faults found and repaired in the review of the rendered film: skin of the throat covered by a strip of shirt when he draws himself up (day ten), rash painted on a sleeve, bare thighs and missing neck when he sits bent over, vessels of the lungs that ended in a straight cut (diaphragm added), a mother without a body in the view from the basin, flat curls of the boy, Galen's eyes too narrow.

## 2026-12-27, phase 4: the complete film V1 judged, V2 ordered
> The current full video is approximately 7.5/10. The foundation is good, but several sequences need significant improvements before publication.
- Brief: `BRIEF_V2.md` (word for word). First: atmosphere ("sometimes feels too comfortable, bright, clean and emotionally neutral for a devastating epidemic"). Second: bodies ("mechanical, puppet-like or physically impossible"): the collapse at 16-18 s, arms and blanket in the fever, the family's help, the coughing, the recovery ("stretched vertically into a standing position").
- Approved and to be kept: music, narrator, hook wording, captions' style, medical pictures, Galen (43-46 s), helmets at sunset, marble statue, loop.
- Measured in V1 with the new `film_full_v2/tools/limbs.js`: in the collapse an arm was asked to reach 1.34 of its length, an elbow jumped 37 cm in one frame, the father's feet slid 11 cm per frame.
- 2026-12-27 delivered: `GALEN_FULL_V2_1080P60.mp4` (`film_full_v2/`). Not yet approved by the user. V1 is untouched.
- Faults found and repaired in the review of the rendered V2: the coughing hand hid behind the chin, a bare thigh under the opened tunic in the fall, sweat drops that looked like pearls, the lower third of the fever night too dark for a phone, a patch of light that ran across the shutter stripes on day nine, the brother's hands closed on air beside the arm, a painted bird that looked out behind his head.

### Lessons from this build
- Measure bodies, do not judge them by stills: `tools/limbs.js` (reach of arms and legs, cm per frame of hands, elbows, knees and hips, sliding of the standing foot, layer flips) found every "puppet" the client had named, with its time.
- A collapse needs an order of forces: grip, trembling, palm slides, knee, forearm, things fall under gravity, hips, the others arrive late. One body function of t for both camera sides keeps it continuous over the cut.
- Standing up: trunk forward first, hips late, knees never locked; clothes as one closed panel over both thighs, or bare skin shows.
- Unease comes from the light and the onlookers: one source, much shade around it, stripes through shutters, a silent figure cut by the frame. Never from a dark overlay.
- A mirror image must be drawn from the same state function as the man before it.
- Ageing of the room (smoke stains, plaster falling, withered garlands, used cloths) and of the family (eyes, posture) tells the days without a word.
- A hand that comes up to the mouth must be drawn over the face (`top: 1`) from the moment it passes the chin.
