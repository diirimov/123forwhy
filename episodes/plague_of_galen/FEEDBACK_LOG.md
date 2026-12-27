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
