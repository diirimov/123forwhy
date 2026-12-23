# Samples used by the three previews

Everything below is a real recording. No speech synthesis, voice model or MIDI sound module is used anywhere.

| Folder | What | Source | Licence |
|---|---|---|---|
| `voices/` | JUMP! AGAIN! HEY!: ten different men per word; for the full track CLAP! (three men) and HELLO! (eight takes, plus three tighter ones for the man who repeats it), 48 kHz | **Multilingual Spoken Words Corpus** (MLCommons), English; words cut from Mozilla Common Voice. File names in `voices/voices.json` | **CC BY 4.0: credit needed** |
| `breath/` | out-breaths, in-breaths, one gasp | **Coswara** (IISc Bangalore, github.com/iiscleap/Coswara-Data @4942c97), as cut for the Sleep Paralysis episode | **CC BY 4.0: credit needed** |
| `vox_cc0/hey1.wav` | one real shouted HEY! | Freesound 345083 (metrostock99), via `vladmihaiP/strudel-samples` | CC0 |
| `accordion/` | Hohner button accordion, 17 notes | FreePats "Button Accordion HN" (Jeff Stauffer, michael02022), `freepats/button-accordion-HN` @d70d164 | CC0 |
| `axe/` | wood and plank impacts, chop | Kenney "Impact Sounds" and "RPG Audio" (GitHub mirrors `Boyquotes/kenney-impact-sounds-for-godot`, `Boyquotes/kenney-rpg-audio-for-godot`) | CC0 |
| `feet/cut/` | leather shoes on floorboards: heel, sole, stomp | Freesound 148466 (conleec), 167685 (cris), Kenney; cut for the Jake Leg episode | CC0 |

Not copied here, because they are large public libraries (all CC0). `jf_inst.py` / `jl_inst.py` read them from `~/.cache/hms`:

| Library | Repository | Used for |
|---|---|---|
| VSCO-2 Community Edition | `sgossner/VSCO-2-CE` @4403009 | solo violin, violin / viola / cello sections (spiccato, pizzicato, sustain) |
| VCSL | `sgossner/VCSL` @c1ea7bc | claps, hats, shaker, tambourine, claves, woodblock, slapstick, log drum, cajon, conga, bongo, frame drum, snare, crash, marimba |
| 1958 Otto Rubner double bass | `sfzinstruments/dsmolken.double-bass` @c2985eb | the string thump on the front of every bass note |
| ganjo (6-string banjo) | `sfzinstruments/ganjo` @ccff5cd | banjo |
| Swirly Drums | `sfzinstruments/karoryfer.swirly-drums` @c40dafe | kick beater click, djembe, darbuka, floor tom, open hat |

Credit line for the video description if a version with voices or breath is used (V2):

> Voices: Multilingual Spoken Words Corpus (MLCommons) / Mozilla Common Voice, CC BY 4.0. Breaths: Project Coswara, IISc Bangalore, CC BY 4.0. Both edited.
