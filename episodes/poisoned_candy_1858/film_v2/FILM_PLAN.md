# THE POISONED CANDY — 1858 · 15 s opening preview · film plan

1080×1920, 60 fps, 900 frames. Canvas 2D, strictly our 2D style. The approved audio is set 2 V3
`../music/previews_v2/POISONED_CANDY_V3_SWEET_LITTLE_DEATH_SET2.wav`; it is never re-timed or re-mixed (only AAC).
136 BPM: beat JB = 0.441176 s = 26.47 frames. Drop `PCD` = 3.9706 s (frame 238). `bt(n)` = beat n counted from the drop.
Full frame tables: `BEATMAP.md`; in code `PCB` (src/pc_beats.js): kick, clap, bass, choir, melody, words, env.

## The story (the client's brief, condensed)
Bradford, England, Saturday 30 October 1858. A beautifully detailed Victorian industrial town: cobbles, brick, mill chimneys
and moving smoke, wooden market stalls, glass jars of sweets, striped awnings, period clothing, warm lantern light,
horse-drawn carriages, a crowded market, rich foreground and background layers. Childhood innocence against a deeply
unsettling hidden danger. Palette: warm gold, burgundy, dark brown, muted green, cold blue shadows. The sweets must look
delicious. The sweet seller is completely unaware of the poison.

## Shot table (every shot starts exactly on its time)
| shot | t (s) | frames | beats | owner | content |
|---|---|---|---|---|---|
| H1 | 0 – 3.9706 | 0–238 | −9..0 | director (pc_hook) | the girl, her peppermint, the horror turn |
| M1 | 3.9706 – 5.7353 | 238–344 | 0..4 | painter A (pc_market) | the market: moving camera through depth layers |
| M2 | 5.7353 – 7.5000 | 344–450 | 4..8 | painter B (pc_merchant) | reveal of the sweet seller behind his stall |
| C1 | 7.5000 – 9.2647 | 450–556 | 8..12 | painter B | he picks up a discoloured peppermint and examines it |
| C2 | 9.2647 – 11.0294 | 556–662 | 12..16 | painter B | looks back at the batch, shrugs, cuts the price, welcomes |
| S1 | 11.0294 – 11.9118 | 662–715 | 16..18 | painter C (pc_montage) | a metal scoop plunges into striped sweets |
| S2 | 11.9118 – 12.7941 | 715–768 | 18..20 | painter C | sweets tumble into a paper bag |
| S3 | 12.7941 – 13.2353 | 768–794 | 20..21 | painter C | coins land on the wooden counter |
| S4 | 13.2353 – 13.6765 | 794–821 | 21..22 | painter C | his hand gives the bag, a customer's hand takes it |
| S5 | 13.6765 – 14.1176 | 821–847 | 22..23 | painter C | excited children receive their sweets |
| G  | 14.1176 – 15.0 | 847–900 | 23..25 | director | back to the girl with her peppermint (no fade, no ending) |

Claps + snaps (frames): 265 318 371 424 476 529 582 635 688 741 794 847 (beats 2 and 4 of every bar). Kick on every beat.
Choir "ah" (frames): 331 371 543 635 754 794. Reversed bells swell INTO 7.50 s (frame 450) and 12.79 s (frame 768).
From 3.97 to about 4.45 s the director's overlay (the candy's spiral opening) lies on top of M1.

## Captions (already written: src/pc_text.js — do not draw any other text captions)
They stand centred around y ≈ 1400 (band y 1300–1500) during 4.50–7.02, 7.62–9.18, 9.36–10.96, 11.12–13.95. Keep faces,
hands and the decisive action OUT of that band while a caption stands; the picture continues beneath it.
TikTok safe: nothing important above y 150, below y 1600, or right of x 960 between y 900 and 1700.

## Shared painted things (read the file headers, use them, never edit them)
- `src/pc_base.js`: PC palette, PCLT face lights (warm day cold shop), PCL litLayer lights, envelopes `kickE clapE choirE melE envE`,
  easing `pcSettle pcSnap pcTo`, `sh()` shot registry, grades 'warm' | 'day' | 'cold'.
- `src/pc_candy.js`: `pcCandy` (hero sweet, turnable), `pcCandySprite` (cheap, for piles), bad batch with `bad: 0.75`.
- `src/pc_stall.js`: THE STALL (pcStallBack / pcStallCounter in stall space) with jars, scale, tray of the bad batch, price board;
  `pcCandyPile pcJar pcLantern pcBag pcCoin pcScoop pcPriceBoard`. M2, C1, C2 and the montage are all this stall.
- `src/pc_cast.js`: the sweet seller's head `pcBillyHead` + faces `PCB_` + clothes colours `PCBC`.
- Interface from painter A (used by B, C and the director): `pcMarketPlate()` returns a cached 1080×1920 canvas, the Bradford
  market street behind (no near figures, horizon ≈ y 900), and `pcMarketFolk(ctx, t, o)` draws small background people walking
  (o.y ground line, o.scale, o.a). Both must be cheap to call.
