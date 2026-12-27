// ============================================================================
// NODDING SYNDROME · the cast. Northern Uganda, 2009. Everybody is invented; nobody is a portrait of a real person.
//   okel  the boy (9), faded blue T-shirt      ma  his mother (34), orange headscarf, kitenge blouse
//   akel  girl outside her home (10), braided rows, yellow cotton dress       opio  boy in the classroom (12), shaved head, pale blue school shirt
//   lamu  the little one at the family meal (6), wound knots, green top        papa her father, gran her grandmother
//   pA pB pC pD  pupils      ndFig(ctx, cam, F, t)
// ============================================================================
'use strict';
Object.assign(SKD, { nile: { light: '#b57a54', base: '#7c4c34', dark: '#2a130d', blush: '#7a3026' }, ebony: { light: '#a06a4a', base: '#683e2c', dark: '#220f0b', blush: '#6a2a24' }, sorgh: { light: '#c48a60', base: '#8c5a3e', dark: '#34180f', blush: '#8a3a2c' } });
Object.assign(HRD, { ink: ['#0b0707', '#231a18', '#5c4a42'] });
const NP = (o, j) => FP(Object.assign({ nd: 1, hair: HRD.ink, iris: EYE.dark, freckles: 0 }, o), j || { cut: 'fade', old: 0 }), KLIP = ['#8a4c44', '#5a2a28'];
Object.assign(JF, {
    okel: NP({ age: 9, hs: 0.94, skin: SKD.nile, hw: 154, crown: -232, chin: 176, jaw: 0.88, ex: 65, ew: 44, eh: 1.12, ir: 21.5, by: -59, bw: 9, bl: 0.98, ny: 66, nw: 1.26, my: 110, mw: 46, lip: KLIP, lipT: 1.55, lash: 0.55, neck: 41, ear: 0.92, cut: 'crop', hairH: 7 }),
    akel: NP({ age: 10, hs: 0.93, skin: SKD.sorgh, hw: 148, crown: -230, chin: 178, jaw: 0.92, ex: 63, ew: 44, eh: 1.08, ir: 20.5, by: -60, bw: 7, bl: 1.0, ny: 68, nw: 1.0, my: 111, mw: 43, lip: ['#a05850', '#682f2e'], lipT: 1.6, lash: 0.95, neck: 38, ear: 0.82, cut: 'rows', rows: 9, hairH: 4, hl: -142 }),
    opio: NP({ age: 12, hs: 0.93, skin: SKD.ebony, hw: 143, crown: -230, chin: 190, jaw: 0.95, ex: 61, ew: 40, eh: 1.02, ir: 19, by: -54, bw: 11, bl: 0.98, ny: 74, nw: 1.22, my: 121, mw: 49, lip: ['#7c423c', '#4e2422'], lipT: 1.6, lash: 0.4, neck: 44, ear: 1.12, cut: 'shave', hairH: 1, hl: -128 }),
    lamu: NP({ age: 6, hs: 0.95, skin: SKD.nile, hw: 158, crown: -230, chin: 166, jaw: 0.87, ex: 67, ew: 46, eh: 1.18, ir: 23, by: -61, bw: 6.5, bl: 0.94, ny: 62, nw: 0.98, my: 101, mw: 39, lip: ['#96524a', '#5e2e2c'], lipT: 1.6, lash: 0.85, neck: 36, ear: 0.85, cut: 'knots', hairH: 3, hl: -142 }),
    pA: NP({ age: 11, hs: 0.93, skin: SKD.nile, hw: 148, crown: -228, chin: 182, jaw: 0.98, ex: 62, ew: 41, eh: 1.0, ir: 19.5, by: -52, bw: 8, ny: 70, nw: 1.1, my: 114, mw: 45, lip: KLIP, lipT: 1.5, lash: 0.7, neck: 42, cut: 'shave', hairH: 2 }),
    pB: NP({ age: 12, hs: 0.93, skin: SKD.sorgh, hw: 151, crown: -226, chin: 186, jaw: 1.02, ex: 63, ew: 39, eh: 0.94, ir: 18.6, by: -50, bw: 11, ny: 72, nw: 1.24, my: 118, mw: 49, lip: KLIP, lipT: 1.5, lash: 0.3, neck: 46, cut: 'crop', hairH: 6 }),
    pC: NP({ age: 10, hs: 0.93, skin: SKD.ebony, hw: 146, crown: -230, chin: 178, jaw: 0.93, ex: 62, ew: 42, eh: 1.05, ir: 20, by: -55, bw: 7, ny: 68, nw: 1.04, my: 111, mw: 43, lip: ['#8a4844', '#582a2a'], lipT: 1.5, lash: 0.9, neck: 40, cut: 'shave', hairH: 2, hl: -140 }),
    ma: FP({ scarf: ['#d05a28', '#ffb060', '#4e160e', '#f6d8a0'], hl: -128, hairH: 16, nd: 1, age: 34, skin: SKD.nile, hair: HRD.ink, iris: EYE.dark, hw: 137, crown: -222, chin: 196, jaw: 0.88, ex: 60, ew: 37, eh: 0.98, ir: 16.8, by: -52, bw: 8, ny: 80, nw: 1.18, my: 133, mw: 50, lip: ['#96483f', '#5e2826'], lipT: 1.6, lash: 0.85, neck: 50, ear: 0.5 }, { cut: 'scarf', old: 0.12, hat: 'wrap', hatC: ['#c8542a', '#f4a24c', '#54180e'] }),
    papa: FP({ hl: -134, hairH: 4, nd: 1, age: 41, skin: SKD.ebony, hair: HRD.ink, iris: EYE.dark, hw: 144, crown: -218, chin: 210, jaw: 1.0, ex: 61, ew: 34, eh: 0.88, ir: 16, by: -47, bw: 12.5, ny: 84, nw: 1.36, my: 138, mw: 53, lip: ['#74403a', '#482220'], lipT: 1.5, neck: 66}, { cut: 'crop', old: 0.4, stub: 0.7 }),
    gran: FP({ scarf: ['#5a4694', '#a894dc', '#1e1436', '#e8c880'], hl: -126, hairH: 16, nd: 1, age: 68, skin: SKD.nile, hair: HRD.silver, iris: EYE.dark, hw: 140, crown: -216, chin: 200, jaw: 0.93, ex: 59, ew: 32, eh: 0.84, ir: 15.4, by: -50, bw: 6.5, ny: 80, nw: 1.26, my: 133, mw: 54, lip: ['#84423c', '#522422'], lipT: 1.1, lash: 0.3, neck: 50, ear: 0.6 }, { cut: 'scarf', old: 0.95, hat: 'wrap', hatC: ['#5a3f8c', '#a68ad0', '#22163c'] }),
});
// ---------------------------------------------------------------- clothes: what people really wore: second-hand T-shirts, a school shirt, kitenge
const stripes = (cols, h0, h1, step) => (ctx, I) => { for (let h = h0, k = 0; h > h1; h -= step, k++) { const Q = [], z = []; for (let j = 0; j <= 16; j++) { const th = -I.yaw - I.yAt(h) - 1.62 + 3.24 * j / 16; Q.push(I.pr(I.RP(h, th))); z.push(I.pr(I.RP(h - step * 0.52, th))); } poly(ctx, Q.concat(z.reverse())); ctx.fillStyle = cols[k % cols.length]; ctx.fill(); } };
const kitenge = (a, b, c, d) => (ctx, I) => { const s = I.s; for (let r = 0; r < 9; r++) for (let k = 0; k < 14; k++) { const h = 52 - r * 6.2, th = (k + (r % 2) * 0.5) / 14 * TAU; if (I.seen(h, th) < 0.06) continue; const q = I.pr(I.RP(h, th)), f = clamp(I.seen(h, th) * 1.25, 0.2, 1); ctx.save(); ctx.translate(q[0], q[1]); ctx.scale(f, 1); ctx.fillStyle = a; ellipse(ctx, 0, 0, 2.5 * s, 2.5 * s); ctx.fill(); ctx.fillStyle = c; for (let i = 0; i < 8; i++) { const w = i / 8 * TAU; ellipse(ctx, Math.cos(w) * 1.7 * s, Math.sin(w) * 1.7 * s, 0.5 * s, 0.5 * s); ctx.fill(); } ctx.fillStyle = b; ellipse(ctx, 0, 0, 1.05 * s, 1.05 * s); ctx.fill(); ctx.strokeStyle = d; ctx.lineWidth = Math.max(0.7, 0.28 * s); for (const e of [-1, 1]) { ctx.beginPath(); ctx.arc(e * 3.6 * s, 3.1 * s, 1.5 * s, 0, TAU); ctx.stroke(); } ctx.restore(); } };
// a football number, half washed out: a shirt that has had other owners
const chestPrint = (txt, c, sz = 13, o = {}) => (ctx, I) => { if (I.back) return; const s = I.s, a = I.pr(I.RP(o.h ?? 30, -0.4)), b = I.pr(I.RP(o.h ?? 30, 0.4)), m = v2(a, b, 0.5); ctx.save(); ctx.translate(m[0], m[1]); ctx.rotate(Math.atan2(b[1] - a[1], b[0] - a[0])); ctx.scale(clamp(Math.hypot(b[0] - a[0], b[1] - a[1]) / (15 * s), 0.3, 1.1), 1); ctx.font = `800 ${sz * s}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = c; ctx.fillText(txt, 0, 0); const r = rngFrom(5); ctx.fillStyle = col(I.O.c, 0.85); for (let i = 0; i < 46; i++) { const x = (r() - 0.5) * 20 * s, y = (r() - 0.5) * sz * 0.9 * s; ctx.fillRect(x, y, (0.4 + 2.4 * r()) * s, (0.15 + 0.3 * r()) * s); } ctx.restore(); };
Object.assign(JO, {
    okel: Object.assign({}, FT, C3(['#4f86a8', '#a4d2e2', '#183448']), TR(['#7a6448', '#b89a70', '#2e2216']), { tee: 1, roll: 1, crew: 1, rib: '#d8b45c', print: chestPrint('10', '#e6d6a4', 15), under: '#4f86a8', boot: '#6a4430', booth: '#9a6a4c', bootd: '#24120c' }),
    akel: Object.assign({}, FT, C3(['#e2a83a', '#ffe08c', '#7c4a0e']), TR(['#e2a83a', '#ffe08c', '#7c4a0e']), { bare: 1, tee: 1, roll: 1, crew: 1, crewD: 1.5, rib: '#fff0cc', under: '#e2a83a' }),
    opio: Object.assign({}, FT, C3(['#9cc0dc', '#e8f6ff', '#3c5a78']), TR(['#2c3a5c', '#5e729c', '#0e1426']), { tee: 1, roll: 1, under: '#6a3f2c' }),
    lamu: Object.assign({}, FT, C3(['#4c9a5e', '#a8e09a', '#163e26']), TR(['#a8483a', '#e08a70', '#3e120e']), { tee: 1, roll: 1, crew: 1, rib: '#f0e4c0', print: stripes(['rgba(240,228,192,0.85)', 'rgba(0,0,0,0)'], 34, 8, 6), under: '#4c9a5e' }),
    ma: Object.assign({}, FT, C3(['#8c2c4c', '#e07a8c', '#34091a']), TR(['#8c2c4c', '#e07a8c', '#34091a']), { bare: 1, tee: 1, roll: 1, crew: 1, crewD: 2.5, rib: '#f0b040', print: kitenge('#f0b040', '#2c7a70', '#fff0c0', 'rgba(255,196,110,0.7)'), under: '#8c2c4c' }),
    papa: Object.assign({}, FT, C3(['#c8bfa8', '#fff8e4', '#645a48']), TR(['#4a4640', '#84807a', '#1a1816']), { tee: 1, roll: 1, under: '#5a3828' }),
    gran: Object.assign({}, FT, C3(['#4a78a0', '#9cc8e0', '#162c44']), TR(['#4a78a0', '#9cc8e0', '#162c44']), { bare: 1, tee: 1, roll: 1, crew: 1, crewD: 2, rib: '#e8e0c8', print: kitenge('#e8e0c8', '#c8542a', '#f0b040', 'rgba(232,224,200,0.6)'), under: '#4a78a0' }),
}); for (const k of ['pA', 'pB', 'pC']) JO[k] = Object.assign({}, JO.opio);
Object.assign(DSK, { okel: { k: 0.73, hsK: 1.56, bulk: 0.76 }, akel: { k: 0.75, hsK: 1.52, bulk: 0.72 }, opio: { k: 0.82, hsK: 1.42, bulk: 0.78 }, lamu: { k: 0.62, hsK: 1.76, bulk: 0.78 }, pA: { k: 0.78, hsK: 1.48, bulk: 0.76 }, pB: { k: 0.82, hsK: 1.42, bulk: 0.82 }, pC: { k: 0.77, hsK: 1.50, bulk: 0.74 }, ma: { k: 0.94, hsK: 1.07, bulk: 0.90 }, papa: { k: 1.0, hsK: 1.05, bulk: 0.96 }, gran: { k: 0.90, hsK: 1.10, bulk: 0.98 } });
SKD_SK: for (const k of ['ma', 'gran', 'akel']) if (typeof FSK !== 'undefined') { }
// ---------------------------------------------------------------- light
Object.assign(LIGHT, {
    home: mkL('#8c6e74', [170, 520, 1250, '#ffdca0', 1.0], [900, 1300, 900, '#e8926a', 0.42], [[5, 3, '#ffe8b8', 0.66, 1.0], [-4, 1, '#8aa0c8', 0.26, 1.2]]),            // inside: the sun comes through the door on the LEFT; clay walls throw some of it back
    yard: mkL('#a48e86', [820, 380, 1300, '#fff0c4', 1.0], [200, 1350, 1000, '#f0a070', 0.52], [[-5, 4, '#fff4cc', 0.70, 1.0], [4, 1, '#9cc0e8', 0.26, 1.2]]),           // the swept yard: high warm sun from the RIGHT, red earth from below
    school: mkL('#86808e', [160, 460, 1250, '#fff2cc', 1.0], [900, 1200, 900, '#d8a878', 0.36], [[5, 3, '#fff6d8', 0.62, 1.0], [-4, 1, '#88a8d0', 0.26, 1.2]]),          // a row of shutters on the LEFT
    supper: mkL('#7a5a62', [820, 760, 1050, '#ffc27a', 1.0], [160, 520, 1000, '#c87a6a', 0.34], [[-5, 3, '#ffd890', 0.66, 1.0], [4, 1, '#7a8cc8', 0.24, 1.2]]),          // late sun, low on the RIGHT, under the thatch
});
Object.assign(LT, { home: { x: -0.45, rim: '#ffe6b0', rimK: 1.0, amb: '#3a2430', sh: 0.95, glint: '#fff2d0' }, yard: { x: 0.45, rim: '#fff2c8', rimK: 1.0, amb: '#40282a', sh: 0.85, glint: '#fff8e0' }, school: { x: -0.45, rim: '#fff2d0', rimK: 0.9, amb: '#2c2a3c', sh: 1.0, glint: '#ffffff' }, supper: { x: 0.45, rim: '#ffd890', rimK: 1.1, amb: '#38203a', sh: 1.05, glint: '#ffe8b8' } });
Object.assign(GRADE, { home: ['rgba(255,220,150,0.24)', 'rgba(255,150,90,0.10)', 'rgba(60,22,50,0.24)'], yard: ['rgba(255,236,176,0.24)', 'rgba(255,180,110,0.10)', 'rgba(90,30,30,0.18)'], school: ['rgba(255,240,200,0.20)', 'rgba(200,190,170,0.06)', 'rgba(30,30,64,0.22)'], supper: ['rgba(255,190,110,0.26)', 'rgba(255,120,80,0.12)', 'rgba(56,16,70,0.28)'] });
// ---------------------------------------------------------------- faces of this film
Object.assign(PF, {
    dull: { lidU: 0.62, lidL: 0.10, blink: 0.10, open: 0.07, sad: 0.08, browIn: 0.12, lookY: 0.15 },                    // awareness has gone: lids half down, gaze through things, mouth loose
    gone: { lidU: 0.50, lidL: 0.06, blink: 0.34, open: 0.08, sad: 0.0, browIn: 0.52, browOut: -0.05, lookY: 0.35, cheek: -0.05 },
    back: { lidU: 0.92, lidL: 0.08, open: 0.05, sad: 0.14, browIn: 0.42, browPinch: 0.20, lookY: -0.05, wet: 0.25 },     // he comes back and does not know what happened
    look: { lidU: 0.96, lidL: 0.04, open: 0.03, browOut: 0.10, browIn: 0.34 },
    mild: { smile: 0.22, cheek: 0.20, lidU: 0.90, lidL: 0.14 }, notice: { lidU: 1.04, browIn: 0.40, browOut: 0.20, open: 0.06, sad: 0.05 },
    care: { lidU: 1.10, browIn: 0.95, browPinch: 0.55, open: 0.16, sad: 0.34, wet: 0.45, lidL: 0.10 }, alarm: { lidU: 1.24, browIn: 0.85, browPinch: 0.45, browOut: 0.10, open: 0.30, sad: 0.26, wet: 0.40 },
});
const ndFig = (ctx, cam, F, t) => ffFig(ctx, cam, F, t);
