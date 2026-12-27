# CHOLERA (1854) · opening V2, 0-15 s (reworked animation)

Music: first 15 s of `../CHOLERA_FULL_SOUNDTRACK_V1.wav`, unchanged. 134 BPM, beat n at n x 0.44776 s, drop = beat 9 = 4.030 s.
V1 stays in `../film/` and `../CHOLERA_OPENING_PREVIEW_15S_1080P60.mp4`. Every V1 shot is switched off here (`window.CHV1`); its sets and props are still used.

| Time | Beats | Shot | File | The action | Words |
|---|---|---|---|---|---|
| 0.000-1.567 | 0-3.5 | Tom lifts the glass; it is at his side, his face is clear | `ch2_hook.js` | eyes on the glass, fingers let go and close again, elbow and shoulder together, rim to the lip, head back | In 1854, |
| 1.567-2.239 | 3.5-5 | the throat, drawn for this shot | `ch2_hook.js` | two swallows: Adam's apple, jaw, neck muscle; water down the chin and into the kerchief | drinking water |
| 2.239-3.134 | 5-7 | he lowers the glass | `ch2_hook.js` | breathes out, content; "kill": a twitch, eyes wide; "you": the first cramp folds him over | could kill you |
| 3.134-4.030 | 7-9 | bed, night | `ch2_sick.js` | eyes snap open; he pushes himself up | within hours. |
| 4.030-4.925 | 9-11 | the drop: title on the lunge | `ch2_sick.js`, `ch_text.js` | hand shoots out to the glass, slips, strikes it; cramp | CHOLERA |
| 4.925-5.821 | 11-13 | the glass tips and falls | `ch2_sick.js` | he drops back into the pillow; the falling glass knocks the letters apart; the splash covers the lens | |
| 5.821-7.164 | 13-16 | the water runs off: the pump, low camera | `ch2_pump.js` | Ann's whole body on the lever, down on beats 13 and 15; hansom trots past; a boy runs | THE WATER LOOKED CLEAN |
| 7.164-8.060 | 16-18 | at the rim of the pail | `ch2_pump.js` | the surge lands on beat 17 and comes over the edge | |
| 8.060-8.955 | 18-20 | she heaves the full pail | `ch2_pump.js` | knees, back, slop on beat 19; the pail swings into the lens | |
| 8.955-9.851 | 20-22 | Ned at the anvil | `ch2_drink.js` | last gulps, cup away, hammer up, strikes just before the cut | BUT IT WAS CONTAMINATED |
| 9.851-10.746 | 22-24 | Liza, from above | `ch2_drink.js` | turns from the shelf to us, hip against the weight of the pitcher, pours | |
| 10.746-12.090 | 24-27 | Abel, close, facing the other way | `ch2_drink.js` | finishes, lowers the cup, wipes his mouth with his sleeve; a drop lets go on beat 27 | |
| 12.090-12.537 | 27-28 | falling with the drop | `ch2_micro.js` | it wobbles and fills the picture | |
| 12.537-15.000 | 28-33.5 | between the bacteria, on into the gut | `ch2_micro.js` | each on its own curved course, whips trail along the bend; villi from beat 30, through the first ring near beat 31. The move goes on past 15 s | VIBRIO CHOLERAE |

*Vibrio cholerae*: a curved rod with one flagellum at one pole. No eyes, no faces.

    export NODE_PATH=$(npm root -g)
    node tools/look.js film.html out.jpg "0.5,1.2" 380 5                       # stills
    WORKERS=4 bash tools/render_segments.sh film.html 900 NEW_EMPTY_DIR 15     # always a new folder: old segments look like a good render
    bash tools/deliver.sh NEW_EMPTY_DIR out.mp4 mix15.wav                      # mix15.wav = first 15.000 s of the soundtrack
