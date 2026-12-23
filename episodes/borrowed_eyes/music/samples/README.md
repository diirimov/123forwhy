# Real recordings used in THE BORROWED EYES

Every animal and human sound in the hooks is a real recording. Nothing is a synthesised voice; the purr is the one exception
(synthesised, see `../hooks/source/be_kit.py`, `purr()`).

## `cats_cc0/`: real cats

Cut from clips of the ESC-50 dataset (github.com/karolpiczak/ESC-50). Its LICENSE file lists the Freesound source and licence of
every clip; only clips marked **CC0** were used.

| File | Freesound sound | Author | ESC-50 clip | Natural pitch | Used in |
|---|---|---|---|---|---|
| `five_1` to `five_4` | 214759 "Cat meowing x5" | peridactyloptrix | 5-214759-A/B | D5 to E5 | V1 (main voice), V2 |
| `tuba_b` | 110011 "cat meow" | tuberatanka | 2-110011-A | E5 falling to D5 | V1, V2 |
| `tuba_a` | 110010 "cat meow II" | tuberatanka | 2-110010-A | D5 | not used yet |
| `phil` | 256452 "Cat meow" | philsapphire | 5-256452-A | D5 | V1 |
| `low` | 120160 "Cat Wants Food" | Oneirophile | 4-120160-A | F#4 | V2, V3 (last call) |
| `ami` | 177614 "02 Cat Miauing" | aminut | 5-177614-A | C5 | V3 (inside the clarinet) |
| `chuff_a`, `chuff_b` | 133047 "MAD CAT !" | temawas | 4-133047-B | unpitched huff | V2 (the reversed breath) |

**Before release:** the source recordings are CC0, but ESC-50 as a collection is offered under CC BY-NC. To leave no doubt, download
the seven originals from their Freesound pages (free account; the site is blocked from this workspace), cut them with
`prep_samples.py` and re-render. The originals are also better quality than the 44.1 kHz OGG-based dataset clips.

## `voice_cc0/`: a real singer

| File | Freesound sound | Author | Licence | Used in |
|---|---|---|---|---|
| `ah_1` to `ah_5` | 161507 "Chopped Vocal Loop 1" | wenter13 | CC0 1.0 | V2 (`ah_5` spare) |
| `ooh` | 337727 "ooh 1.wav" | schroedel | CC0 1.0 | not used yet |

Same files as the Guinea Worm hooks (branch `claude/keen-gauss-kicrqs`, `episodes/guinea_worm/music/samples/vox_cc0/`).

## A better purr

No legally clean purr recording was reachable from here, so the purr is synthesised. To replace it, record or supply 5 to 10 seconds
of a real cat purring (close microphone, quiet room, WAV). It can be time-aligned to the same grid.

`pitch.json` holds the measured F0 of every file (5 ms steps), written by `prep_samples.py`.
