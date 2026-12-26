// ============================================================================
// JIAO QI · full film: THE OTHER PATIENTS AND LIN'S FAMILY (same helpers and rules as ji_cast.js). Everybody is invented.
//   nong  the farmer, 45: sunburnt, lean, strong cheekbones, a week of stubble, bamboo hat (douli); short hemp jacket, trousers rolled to the knee, bare feet
//   weng  the old patient with the swollen legs, 71: white hair, white stubble, no beard (the physician has the beard), ochre robe
//   shou  the weakened man, 27: hollow, pale, undyed robe that has become too wide for him
//   qi    Lin's wife, 28: hair in one high knot, plum-brown jacket, dark red skirt      nu   their daughter, 7: two hair buns, faded yellow jacket      niang  Lin's mother, 61: grey hair, dark blue-grey robe
// ============================================================================
'use strict';
Object.assign(SKD, { jiS: { light: '#d9a06c', base: '#b0764a', dark: '#43210f', blush: '#96432c' }, jiP: { light: '#eed2ae', base: '#d0a884', dark: '#5c3c30', blush: '#a86a5c' } });
Object.assign(JF, {
    nong: JIP({ age: 45, skin: SKD.jiS, hw: 141, crown: -221, chin: 216, jaw: 0.95, ex: 60, ew: 33, eh: 0.76, ir: 15.4, by: -46, bw: 13, bl: 1.0, ny: 90, nw: 1.24, my: 143, mw: 49, lipT: 0.9, neck: 66 }, { hat: 'douli', growth: 1, stub: 0.7, old: 0.75, band: '#4a4032', pin: 0, kn: 0.92 }),
    weng: JIP({ age: 71, skin: SKD.jiO, hair: HRD.jiW, iris: ['#120c0a', '#3a2a20', '#7c6450'], hw: 142, crown: -215, chin: 209, jaw: 0.97, ex: 60, ew: 30, eh: 0.66, ir: 14.4, by: -44, bw: 11, ny: 94, nw: 1.22, my: 147, mw: 45, lipT: 0.6, neck: 60 }, { old: 1.25, white: 1, growth: 1, band: '#6a5a3c', pin: 1, kn: 0.72 }),
    shou: JIP({ age: 27, skin: SKD.jiP, hw: 131, crown: -228, chin: 218, jaw: 0.86, ex: 58, ew: 36, eh: 0.80, ir: 16, by: -47, bw: 9, bl: 1.0, ny: 90, nw: 1.02, my: 142, mw: 44, lip: ['#a8786c', '#6e443e'], lipT: 0.85, neck: 46 }, { fine: 8, growth: 1, band: '#77684c', pin: 1, old: 0.35, kn: 0.95 }),
    qi: JIP({ age: 28, skin: SKD.ji2, hw: 135, crown: -224, chin: 199, jaw: 0.86, ex: 60, ew: 37, eh: 0.90, ir: 17, by: -54, bw: 7, ny: 79, nw: 0.94, my: 130, mw: 44, lip: ['#bc5a50', '#7e3434'], lipT: 1.12, lash: 0.75, neck: 48 }, { cut: 'knot', band: '#8a3a34', pin: 1, kn: 1.0, ky: 12 }),
    nu: JIP({ age: 7, hs: 0.90, skin: SKD.ji2, hw: 149, crown: -230, chin: 180, jaw: 0.90, ex: 64, ew: 39, eh: 0.98, ir: 19, by: -58, bw: 6.5, ny: 66, nw: 0.88, my: 111, mw: 38, lipT: 1.0, lash: 0.5, neck: 40 }, { cut: 'twins', band: '#b8543c' }),
    niang: JIP({ age: 61, skin: SKD.jiO, hair: HRD.jiG, hw: 139, crown: -218, chin: 201, jaw: 0.95, ex: 59, ew: 32, eh: 0.72, ir: 15, by: -49, bw: 9, ny: 86, nw: 1.10, my: 140, mw: 44, lipT: 0.7, neck: 52 }, { cut: 'knot', band: '#39424c', pin: 1, old: 1.0, white: 0.6, kn: 0.88 }),
});
Object.assign(JO, {
    nong: jiC(['#8c7a56', '#c0aa7e', '#372c19'], ['#6a5e46', '#9c8e6e', '#28221a'], { edge: '#5a4a30', sash: ['#4c4030', '#83735a', '#1b160f'], boot: SKD.jiS.base, booth: SKD.jiS.light, bootd: SKD.jiS.dark }),
    weng: jiC(['#8a6a44', '#c09c6c', '#352410'], ['#7a6c54', '#a89a7e', '#2e281e'], { edge: '#54402a', sash: ['#40464a', '#74808a', '#15191c'], boot: SKD.jiO.base, booth: SKD.jiO.light, bootd: SKD.jiO.dark }),
    shou: jiC(['#b0a890', '#dcd6c0', '#4c483a'], ['#9c947c', '#c6bea6', '#403c30'], { edge: '#6c6450', sash: ['#5c5440', '#8e846c', '#221e15'], boot: SKD.jiP.base, booth: SKD.jiP.light, bootd: SKD.jiP.dark }),
    qi: jiC(['#7a4a50', '#b07e80', '#2e171c'], ['#6e2430', '#a84a50', '#2a0b12'], { edge: '#d0b890', sash: ['#b88c48', '#e8c480', '#543a14'], ru: 1 }),
    nu: jiC(['#b89648', '#e8cc80', '#4a3810'], ['#6c4038', '#a06c5c', '#2a1512'], { edge: '#8a3c30', sash: ['#8a3c30', '#c47860', '#360f0b'], ru: 1 }),
    niang: jiC(['#46525e', '#7c8c98', '#181f26'], ['#46525e', '#7c8c98', '#181f26'], { edge: '#b0a48c', sash: ['#6e5c40', '#a48e68', '#292013'] }),
});
Object.assign(DSK, { nong: { k: 0.99, hsK: 1.02, bulk: 0.92 }, weng: { k: 0.94, hsK: 1.04, bulk: 0.96 }, shou: { k: 0.99, hsK: 1.02, bulk: 0.76 }, qi: { k: 0.93, hsK: 1.03, bulk: 0.84 }, nu: { k: 0.68, hsK: 1.34, bulk: 0.86 }, niang: { k: 0.90, hsK: 1.04, bulk: 0.92 } });
Object.assign(JI_HEM, { nong: 62, weng: 14, shou: 12, qi: 5, nu: 8, niang: 9 });
