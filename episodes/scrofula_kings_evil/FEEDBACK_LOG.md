# SCROFULA - THE KING'S EVIL (1660): feedback log

## 2026-12-25, phase 1: three 15 s music previews
- Brief: `BRIEF_MUSIC.md` (word for word). Music only; no animation until one version is approved.
- Delivered: V1 Royal Touch, V2 The King's Evil, V3 Golden Curse (`music/previews/`). Waiting for the user's choice.

### Lessons from this build
- A harpsichord or lyre lead in its bare upper octave is heard as "video game / MIDI"; the same tune an octave lower with the 4-foot stop (or the psaltery) singing at pitch is not. Answers in low strings beat answers in violins.
- `scrof.soloist`: one solo violin is recognised as a violin at 83 %; the same line doubled in octaves is heard as an organ or a car horn. Close brass chords with a trumpet on top are heard as a car horn; low open fifths are not.
- Put the drop at bar 5, not at bar 9: a fill in bar 8 and a crash on bar 9 make the cut at 15 s sound like an ending, even if the file is a plain excerpt.
- 15.000 s falls exactly on a 16th at 132, 134 and 136 BPM: strokes that start a few ms early leave a sliver before the cut (`scrof.Court` moves them).
