// ============================================================================
// THE REAL VICE CITY · nt · shots 10-13, film time 19.130 - 26.087. Neon night, 75 tons, two billion, the glass.
// ============================================================================
'use strict';
function ntInit() {
    NT.frond = [ntFrondArt('#2a1c54', '#ff6ab0', '#ffd890'), ntFrondArt('#1c2458', '#5ae0ea', '#ff8ac8'), ntFrondArt('#0c0824', '#7a3a8c', '#4a3a9c')];
    NT.rowL = ntRow([[NT_CLUB], [NT_LIQ, 40], [NT_PAL, 60], [NT_HOTEL, 50], [NT_LIQ, 20], [NT_PAL, 40], [NT_HOTEL]], 1440, 1);
    NT.rowR = ntRow([[NT_PAL, 40], [NT_HOTEL, 60], [NT_LIQ, 30], [NT_PAL, 30], [NT_CLUB, 40], [NT_HOTEL]], 1440, 1);
    NT.p10 = ntPlate10();
}
function ntShot10(ctx, t, u) { ctx.save(); ntPut(ctx, NT.p10); for (const [x, y, s, sd, a] of NT.tops10) ntCrown(ctx, x, y, s, t, sd, NT.frond[a]); ntCarDraw(ctx, ntCarQ(NT10.C, NT10.car[0], NT10.car[1], 0.12), { on: 1 }); ctx.restore(); }
sh(st(12, 0), st(16, 0), ntShot10, { vig: 0.45, grade: 'neon', grain: 0.06 });
