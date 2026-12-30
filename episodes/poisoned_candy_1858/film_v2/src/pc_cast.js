// ============================================================================
// THE POISONED CANDY · THE SWEET SELLER (46; the market called him "Humbug Billy"). The face is shared by every merchant shot so he is one man.
//   pcBillyHead(ctx, x, y, s, face, Lt, t, o)    x, y: the middle of his eye line; s: px per head unit (face about 300 px wide at s = 1)
//        face adds to the usual controls:  tw  -1..1 the moustache twitches / tips lift (+) or droop (-)
//   PCB_.*: his faces (friendly, broad, pleased, think, suspect, shrug, sly, welcome)
// Body, arms and hands are the merchant painter's; keep these colours: shirt PCBC.shirt, waistcoat PCBC.vest, apron PCBC.apron, necktie PCBC.tie.
// ============================================================================
'use strict';
Object.assign(SKD, { billy: { light: '#f4c6a2', base: '#d99a74', dark: '#6e2e22', blush: '#c24a38' } });
Object.assign(HRD, { billy: ['#24120a', '#5a3218', '#a8703c'] });
JF.billy = jfP({ hairFn: 'pcbilly', age: 46, hs: 1.0, skin: SKD.billy, hair: HRD.billy, iris: ['#14202c', '#46688a', '#a8c8d8'], hw: 156, crown: -220, chin: 214, jaw: 1.10,
    ex: 62, ew: 33, eh: 0.90, ir: 15.4, by: -46, bw: 15, bl: 1.04, ny: 82, nw: 1.30, my: 140, mw: 54, lip: ['#a8544a', '#74302a'], lipT: 0.85, freckles: 0, lash: 0.1, ear: 1, neck: 92 }, { cut: 'billy', stub: 0.55 });
const PCBC = { shirt: ['#d8cdb6', '#f4ecd8', '#8a7e6c'], vest: ['#2f4634', '#567256', '#121e16'], apron: ['#d9ccae', '#f2e8cc', '#8e8066'], tie: ['#7a2030', '#a84450', '#300a12'], trousers: ['#3a2a22', '#66503e', '#16100c'] };
const PCB_ = {
    friendly: { smile: 0.55, cheek: 0.5, open: 0.06, lidL: 0.25, lidU: 0.95, browIn: 0.1, browOut: 0.3 },
    broad:    { smile: 0.95, cheek: 0.9, open: 0.34, upper: 0.4, lidL: 0.55, lidU: 0.85, browOut: 0.55, browIn: 0.2 },
    pleased:  { smile: 0.7, cheek: 0.7, lidL: 0.45, lidU: 0.82, browOut: 0.35, browIn: 0.15, press: 0.15 },
    think:    { smile: -0.02, press: 0.35, lidU: 0.92, lidL: 0.22, browIn: -0.15, browPinch: 0.45, browOutL: 0.15, pupil: 0.85 },
    suspect:  { smile: -0.16, press: 0.55, lidU: 0.80, lidUL: -0.06, lidLR: 0.40, lidLL: 0.12, lidL: 0.12, browIn: -0.25, browPinch: 0.65, browInR: 0.0, browOutL: 1.0, browInL: 0.85, browOutR: -0.45, browInR: -0.35, mR: -0.25, skew: 0.35, pupil: 0.8 },
    shrug:    { smile: 0.06, press: 0.65, lidU: 0.80, lidL: 0.15, browIn: 0.45, browOut: 0.6, sad: 0.25, skew: -0.3 },
    sly:      { smile: 0.42, cheek: 0.4, lidL: 0.40, lidU: 0.76, browOutL: 0.55, browInL: 0.3, browPinch: 0.1, mL: 0.35, mR: -0.05 },
    welcome:  { smile: 1.0, cheek: 0.95, open: 0.55, upper: 0.5, lidL: 0.5, lidU: 0.92, browOut: 0.8, browIn: 0.5 },
};
// ---------------------------------------------------------------- the handlebar moustache: two thick wings with waxed curls
function pcMoustache(ctx, P, C, e, Lt, t) {
    const hc = P.hair, my = P.my, mw = P.mw, tw = (e.tw || 0), sm = Math.max(0, e.smile || 0), lx = Lt.x ?? -0.5, T = (x, y, z = 0) => gzP(C, x, y, gzZ(x, y) * 0.86 + 34 + z);
    for (const s of [-1, 1]) {
        const lift = 6 * sm + 7 * tw * (s < 0 ? 1.2 : 0.8), yb = my - 22 - 4 * sm;
        const top = [T(s * 2, yb - 9), T(s * mw * 0.45, yb - 8 - lift * 0.2), T(s * mw * 0.92, yb + 1 - lift * 0.5), T(s * mw * 1.30, yb + 4 - lift), T(s * mw * 1.62, yb - 8 - lift * 1.5), T(s * mw * 1.68, yb - 24 - lift * 1.7)];
        const bot = [T(s * mw * 1.56, yb - 22 - lift * 1.6), T(s * mw * 1.46, yb - 6 - lift * 1.3), T(s * mw * 1.22, yb + 22 - lift * 0.9), T(s * mw * 0.82, yb + 27 - lift * 0.4), T(s * mw * 0.40, yb + 19), T(s * 1, yb + 8)];
        const path = () => gzPath(ctx, top.concat(bot), true, 0.55);
        ctx.save(); ctx.filter = 'blur(4px)'; ctx.translate(0, 8); path(); ctx.fillStyle = 'rgba(60,20,12,0.32)'; ctx.fill(); ctx.restore();
        path(); ctx.fillStyle = lg(ctx, T(s * 0, yb - 14)[0], T(0, yb - 14)[1], T(s * mw * 0.3, yb + 28)[0], T(0, yb + 28)[1], s * lx > 0 ? [[0, cm(hc[1], hc[2], 0.5)], [0.55, hc[1]], [1, hc[0]]] : [[0, hc[1]], [0.55, cm(hc[0], hc[1], 0.45)], [1, cm(hc[0], '#000000', 0.2)]]); ctx.fill(); ctx.strokeStyle = col(cm(hc[0], '#000000', 0.55), 0.95); ctx.lineWidth = 2.6; ctx.stroke();
        ctx.save(); path(); ctx.clip(); ctx.lineCap = 'round'; const r = rngFrom(s > 0 ? 41 : 43);
        for (let i = 0; i < 34; i++) { const u = r(), a = T(s * (3 + u * mw * 0.55), yb - 7 + r() * 16), b = T(s * (mw * 0.6 + u * mw * 0.95), yb + 2 + r() * 16 - lift * (0.3 + u)), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 7]; ctx.strokeStyle = r() < 0.36 ? col(hc[2], 0.75) : col(cm(hc[0], '#000000', 0.3), 0.7); ctx.lineWidth = 1 + 1.6 * r(); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(m[0], m[1], b[0], b[1]); ctx.stroke(); }
        ctx.restore();
    }
    // the parting under the nose
    line(ctx, [T(0, my - 30), T(0, my - 16)], 2.2, col(cm(hc[0], '#000000', 0.4), 0.9));
}
GZ_HAIR.pcbilly = {
    back(ctx, P, C, e, Lt, t) { const hc = P.hair, w = P.hw, off = -C.sa * 40, lx = Lt.x ?? -0.5;
        const B = [[0, P.crown - 26], [88, P.crown - 16], [w - 2, -168], [w + 10, -90], [w + 8, -10], [w - 14, 34], [w - 62, 52]];
        const L = [...B, ...B.slice(1).reverse().map(([x, y]) => [-x, y])].map(([x, y]) => [x + off, y]); gzPath(ctx, L, true, 0.5); hairFillJ(ctx, [cm(hc[0], '#000000', 0.1), cm(hc[0], hc[1], 0.55), cm(hc[1], hc[2], 0.3)], lx * 150, -240, -lx * 150, 20); ink(ctx, 2.6); },
    front(ctx, P, C, e, Lt, t, H) {
        const hc = P.hair, w = P.hw, cr = P.crown, lx = Lt.x ?? -0.5, S = P.skin, r = rngFrom(61);
        // side-parted, combed over and oiled, with a soft wave at the front
        const top = [[-(w + 1), 10, 34], [-(w + 9), -66, 8], [-(w + 4), -150, 0], [-w * 0.80, -206, 0], [-w * 0.34, cr - 40, 10], [w * 0.20, cr - 34, 10], [w * 0.66, cr - 16, 6], [w * 0.98, -178, 0], [w + 8, -104, 0], [w + 6, -36, 8], [w + 1, 10, 34]];
        const hl = [[w * 0.93, 4, 62], [w * 0.95, -62, 66], [w * 0.84, -126, 96], [w * 0.56, -150, 122], [w * 0.20, -164, 136], [-w * 0.16, -176, 140], [-w * 0.40, -156, 132], [-w * 0.62, -168, 120], [-w * 0.84, -130, 96], [-w * 0.95, -62, 66], [-w * 0.93, 4, 62]];
        const O = top.map(([x, y, z]) => gzH(C, x, y, z)), I = hl.map(([x, y, z]) => gzP(C, x, y, z));
        ctx.save(); ctx.filter = 'blur(8px)'; line(ctx, I.slice(1, -1).map(p => [p[0], p[1] + 12]), 20, col(S.dark, 0.34)); ctx.restore();
        const cap = () => gzPath(ctx, O.concat(I), true, 0.5);
        cap(); ctx.fillStyle = lg(ctx, lx * 170, cr - 40, -lx * 150, 0, [[0, cm(hc[1], hc[2], 0.55)], [0.4, hc[1]], [1, hc[0]]]); ctx.fill(); ink(ctx, 2.8);
        ctx.save(); cap(); ctx.clip(); ctx.lineCap = 'round';
        for (let i = 0; i < 70; i++) { const u = i / 69, a = gzP(C, -w * 0.42 + r() * 14, cr - 24 + u * 80, 112), b = gzP(C, lerp(-w * 0.2, w * 1.06, Math.min(1, u * 1.25)) + r() * 30, lerp(cr - 6, -40, u ** 1.6), 100 - 50 * u), m = [(a[0] + b[0]) / 2 + 6, Math.min(a[1], b[1]) - 26 - 20 * r()]; ctx.strokeStyle = i % 5 === 0 ? col(hc[2], 0.7) : i % 3 === 0 ? col('#140802', 0.6) : col(cm(hc[1], hc[2], 0.2), 0.6); ctx.lineWidth = 1.4 + 2.8 * r(); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(m[0], m[1], b[0], b[1]); ctx.stroke(); }
        for (let i = 0; i < 26; i++) { const u = i / 25, a = gzP(C, -w * 0.46 - r() * 8, cr - 18 + u * 74, 110), b = gzP(C, -w * lerp(0.7, 1.0, u), lerp(-188, -46, u), 80 - 30 * u); ctx.strokeStyle = i % 4 === 0 ? col(hc[2], 0.5) : col('#160a04', 0.55); ctx.lineWidth = 1.4 + 2.4 * r(); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo((a[0] + b[0]) / 2 - 10, (a[1] + b[1]) / 2 - 16, b[0], b[1]); ctx.stroke(); }
        ctx.restore();
        line(ctx, [gzP(C, -w * 0.43, cr + 2, 100), gzP(C, -w * 0.42, -178, 128)], 2.0, col(cm(S.base, S.dark, 0.6), 0.7));
        // silver at the temples and long side-whiskers down the jaw
        for (const s of C.sa > 0 ? [1, -1] : [-1, 1]) { const vis = s * C.sa > 0 ? 1 - Math.abs(C.sa) * 1.6 : 1; if (vis < 0.2) continue;
            const F = [[0.99, -60, 40], [0.93, -40, 76], [0.90, 20, 84], [0.84, 70, 86], [0.66, 116, 90], [0.64, 132, 88], [0.86, 108, 66], [0.99, 60, 40], [1.03, 0, 26]].map(([k, y, z]) => gzP(C, s * w * k, y, z));
            gzPath(ctx, F, true, 0.5); ctx.fillStyle = cm(hc[0], hc[1], 0.55); ctx.fill(); ctx.strokeStyle = col(cm(hc[0], '#000000', 0.5), 0.85); ctx.lineWidth = 2.2; ctx.stroke();
            ctx.save(); gzPath(ctx, F, true, 0.5); ctx.clip(); const q = rngFrom(70 + s); for (let i = 0; i < 70; i++) { const y = -56 + q() * 180, a = gzP(C, s * w * (0.78 + q() * 0.26), y, 70), b = [a[0] - s * (2 + q() * 7), a[1] + 9 + q() * 12]; ctx.strokeStyle = y < 0 && q() < 0.55 ? 'rgba(214,208,196,0.75)' : q() < 0.3 ? col(hc[2], 0.75) : 'rgba(20,8,2,0.6)'; ctx.lineWidth = 1 + q() * 1.5; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); } ctx.restore(); }
        // laughter lines of a man who smiles for a living
        const sm = Math.max(0, e.smile || 0) + (e.cheek || 0) * 0.5; if (sm > 0.2) for (const s of [-1, 1]) { ctx.fillStyle = col(S.dark, 0.34 * Math.min(1, sm)); for (let i = 0; i < 3; i++) gzRib(ctx, [gzP(C, s * 104, -12 + i * 11), gzP(C, s * 116, -18 + i * 14), gzP(C, s * 127, -20 + i * 18)], 0.4, 1.9, 0.4); }
        if (Math.abs(C.sa) > 0.24) jfEar(ctx, P, C, C.sa > 0 ? -1 : 1);
        pcMoustache(ctx, P, C, e, Lt, t);
    }
};
function pcBillyHead(ctx, x, y, s, face, Lt, t, o = {}) { dsHead(ctx, 'billy', x, y, s, face, Lt, t, o); }
