// CAPTIONS · the house style (Inter 800, white, one word in gold or red). What the narrator says, then the four lines of the brief, each on an accent of the music. Drawn after the grade
'use strict';
const HK_R = '#ff5a46', HK_G = '#f2c063';
cap(0.08, 1.02, ['IMAGINE SWEATING'], ['SWEATING'], { hlCol: HK_G, size: 84, y: 1420 }); cap(1.08, 2.06, ['ON ONLY ONE SIDE'], ['ONE', 'SIDE'], { hlCol: HK_R, size: 84, y: 1420 }); cap(2.12, 2.96, ['OF YOUR FACE.'], ['FACE'], { hlCol: HK_G, size: 84, y: 1420 });
cap(hB(7.5), hB(9) - 0.05, ['ONLY HALF HIS FACE'], ['HALF'], { hlCol: HK_R, size: 90, y: 1450 }); cap(hB(9), hB(11) - 0.08, ['COULD SWEAT'], ['SWEAT'], { hlCol: HK_G, size: 104, y: 1450 });
cap(hB(12), hB(16), ['THE MORE', 'HE DANCED...'], ['DANCED'], { hlCol: HK_G, size: 88, y: 1500 }); cap(hB(19), hB(23.5), ['THE MORE', 'ONE SIDE SWEATED'], ['ONE', 'SIDE'], { hlCol: HK_R, size: 88, y: 1500 });
async function hqFonts() { await Promise.all([['Cinzel', 'Cinzel-VF.ttf'], ['Inter', 'Inter-VF.ttf']].map(async ([n, f]) => { const F = new FontFace(n, `url(assets/fonts/${f})`, { weight: '100 900' }); await F.load(); document.fonts.add(F); })); }
{ const k0 = kpFrame; kpFrame = function (cv, t) { k0(cv, t); const x = cv.getContext('2d'); if (typeof hqTitle === 'function') hqTitle(x, t); for (const c of CAPS) drawCaption(x, t, c); }; }
