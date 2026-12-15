// ============================================================================
// PTSD · the cast, on the tt_face / st2_body rig (Tetanus -> Black Death -> Stroke -> Alzheimer's lineage).
//   PT_DAD   the father, about 36: dark brown hair that never quite lies flat (ptMessy), a short natural beard,
//            heavy expressive brows, warm tired brown eyes, a long face with a strong chin; a dark teal casual shirt,
//            collar open, sleeves pushed up (garment 'ptShirt').
//   PT_DAD5  the same man five years earlier, at the wheel: no beard yet (stubble), no tired eyes, a grey jacket.
//   PT_MIA   his daughter, seven today: warm brown hair in two small high ponytails (ptTails), a soft fringe, hazel
//            eyes like his, a yellow birthday dress with a white collar, a small paper crown.
// Hair and clothes are added the way az_hair.js / az_body.js do it: ttHair / ttHairBack / st2Torso / st2Neck are
// wrapped, the rig files are not touched.
// ============================================================================
'use strict';
const PT_SKIN = { base: '#e8b894', dark: '#7c4a38', light: '#ffdcc0', lip: '#b8706a', lipL: '#d49088', gum: '#c88480' };
const PT_SKIN_KID = { base: '#f2c8aa', dark: '#8c5846', light: '#ffe6d4', lip: '#d27a72', lipL: '#e69c92', gum: '#e09a98' };
const PT_DAD = { name: 'Dad', skin: PT_SKIN, hair: 'ptMessy', hairCol: '#33211a', female: false, w: 0.93, jawW: 1.02, chin: 1.16, eyeS: 1.1, eyeTilt: -0.02,
    noseW: 1.02, noseLong: 0.55, noseBump: 0.35, lipT: 0.86, age: 0.2, smooth: 0.35, neck: 1.08, beard: 0.01, ptBeard: 0.92, stubble: 0.55, eyeBag: 0.42, lidHood: 0.3,
    iris: '#7a4c26', browW: 1.42, browK: 1.7, mouthK: 1.4, lashW: 2.4, lashC: '#1a100c', depth: 1, seed: 331, modern: true, asymSide: 1, earS: 1.04,
    knit: '#1f5a5e', collar: '#1f5a5e', sleeve: '#1f5a5e', garment: 'ptShirt', tee: '#d8d2c6', bodyW: 1.0 };
const PT_DAD5 = Object.assign({}, PT_DAD, { name: 'Dad, five years earlier', beard: 0, ptBeard: 0, stubble: 0.62, eyeBag: 0.12, age: 0.1, smooth: 0.6, lidHood: 0.18,
    knit: '#4a5058', collar: '#4a5058', sleeve: '#4a5058', garment: 'ptJacket', tee: '#8c9aa6', seed: 331,
    skin: Object.assign({}, PT_SKIN, { lip: '#b08672', lipL: '#c79c88' }), hairCol: '#2c1a13' });
const PT_MIA = { name: 'Mia', skin: PT_SKIN_KID, hair: 'ptTails', hairCol: '#7a4a2c', female: true, child: true, w: 1.02, jawW: 0.88, chin: 0.84, eyeS: 1.5, eyeH: 1.14,
    noseW: 0.74, noseLong: -0.25, lipT: 0.66, age: 0, smooth: 1, neck: 0.74, freckles: 0.3, iris: '#7a5a2a', browW: 0.9, browK: 1.5, lashW: 2.3, mouthK: 1.12, depth: 1,
    headSY: 0.9, headSX: 1.03, headDY: 30, seed: 517, modern: true, knit: '#f2c53c', collar: '#fbf6ea', sleeve: '#f2c53c', garment: 'ptDress', bodyW: 0.7,
    tie: '#f08a3c', crown: true };
// light rigs: the candle-lit party (key low and warm, from the cake), the car at night (dash glow from below, cold),
// the oncoming headlights, the drained present (he is somewhere else)
const PT_LT = {
    party:  { x: -0.45, key: '#ffc890', amb: '#2c1814', rim: '#ffdca8', rimK: 1.0, k: 1.04 },
    partyR: { x: 0.45, key: '#ffc890', amb: '#2c1814', rim: '#ffdca8', rimK: 1.0, k: 1.04 },
    car:    { x: 0.4, key: '#8fb4d8', amb: '#0a1220', rim: '#bfe2ff', rimK: 0.95, k: 0.86 },
    beams:  { x: -0.2, key: '#eaf4ff', amb: '#101a2c', rim: '#ffffff', rimK: 1.2, k: 1.18 },
    numb:   { x: -0.4, key: '#c4cfdc', amb: '#161c26', rim: '#cfe0f4', rimK: 0.8, k: 0.9 },
};
function ptLt(a, b, u) { const o = {}; for (const k in a) o[k] = typeof a[k] === 'number' ? lerp(a[k], b[k], u) : ttHex(mix(a[k], b[k], u)); return o; }

// ---------------------------------------------------------------- hair
const PT_TT_HAIR = ttHair, PT_TT_HAIRBACK = ttHairBack;
// one ponytail: a short bouncy tuft springing up and out from a tie high on the side of the head
function ptTail(ctx, P, sd, t, e) {
    const hc = P.hairCol, dk = ttHex(mix(hc, '#000000', 0.42)), lt = ttHex(mix(hc, '#ffffff', 0.25));
    const sw = (fbm(t * 0.9, sd * 5 + 2) - 0.5) * 14 + (e.hairLag || 0) * 46 + (e.bob || 0) * 10, bx = sd * 150, by = -168;
    ctx.save(); ctx.translate(bx - sd * 6, by + 4); ctx.rotate(sd * (0.28 + sw * 0.006)); ctx.scale(0.82, 0.82);
    // the tuft: a teardrop that widens then curls to a point
    const tuft = () => { ctx.beginPath(); ctx.moveTo(-sd * 4, -14); ctx.bezierCurveTo(sd * 46, -50, sd * 104, -30, sd * 106 + sw * 0.5, 30 + Math.abs(sw) * 0.3);
        ctx.bezierCurveTo(sd * 106 + sw, 72, sd * 92 + sw * 1.2, 104, sd * 84 + sw * 1.5, 132); ctx.bezierCurveTo(sd * 72 + sw, 96, sd * 44, 52, sd * 4, 22); ctx.closePath(); };
    tuft(); ctx.strokeStyle = col(dk, 0.9); ctx.lineWidth = 4; ctx.lineJoin = 'round'; ctx.stroke();
    ctx.fillStyle = lg(ctx, 0, -40, sd * 130, 90, [[0, hc], [0.45, lt], [0.75, hc], [1, dk]]); ctx.fill();
    ctx.save(); tuft(); ctx.clip(); const r = rngFrom(sd * 3 + 77); ctx.lineCap = 'round';
    for (let k = 0; k < 26; k++) { const u = r(), v = 0.3 + r() * 0.7; ctx.strokeStyle = r() < 0.4 ? col(lt, 0.4) : col(dk, 0.38); ctx.lineWidth = 1.2 + r() * 1.4;
        ctx.beginPath(); ctx.moveTo(sd * 4, -10 + u * 30); ctx.bezierCurveTo(sd * (40 + u * 16), -44 + u * 54, sd * (96 - u * 26) + sw * 0.5, -6 + u * 40, sd * (lerp(100, 84, v) - u * 22) + sw * v, lerp(30, 126, v) - u * 16); ctx.stroke(); }
    ctx.restore();
    // the hair tie: a soft scrunchie
    const R = P.tie || '#f08a3c', Rd = ttHex(mix(R, '#000000', 0.35)), Rl = ttHex(mix(R, '#ffffff', 0.35));
    ctx.fillStyle = Rd; ctx.beginPath(); ctx.ellipse(sd * 4, 4, 15, 27, sd * 0.18, 0, TAU); ctx.fill();
    ctx.fillStyle = lg(ctx, -12, -20, 14, 24, [[0, Rl], [0.6, R], [1, Rd]]); ctx.beginPath(); ctx.ellipse(sd * 4, 3, 11, 23, sd * 0.18, 0, TAU); ctx.fill();
    ctx.strokeStyle = col(Rd, 0.6); ctx.lineWidth = 1.5; for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.moveTo(sd * 4 - 9, 3 + k * 8); ctx.quadraticCurveTo(sd * 4, 6 + k * 8, sd * 4 + 9, 3 + k * 8); ctx.stroke(); }
    ctx.restore();
}
// the paper birthday crown: gold card with five points and paper gems, sitting a little crooked
function ptCrown(ctx, P, Lt, t, fx) {
    const g = '#f0c040', gd = '#a8741c', gl = '#ffe9a0';
    ctx.save(); ctx.translate(fx(8) + 8, -262); ctx.rotate(-0.07);
    const w = 92, h = 62, N = 5, pts = [[-w, 22]]; for (let k = 0; k < N; k++) { const x0 = lerp(-w, w, k / N), x1 = lerp(-w, w, (k + 1) / N); pts.push([x0 + 2, -8 - 6 * Math.sin((k + 0.5) / N * Math.PI)], [(x0 + x1) / 2, -h + 10 * Math.abs(k - 2) - 6]); } pts.push([w - 2, -8], [w, 22]);
    const path = () => { ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.quadraticCurveTo(0, 40, -w, 22); ctx.closePath(); };
    path(); ctx.lineJoin = 'round'; ctx.strokeStyle = '#3a2410'; ctx.lineWidth = 5; ctx.stroke();
    ctx.fillStyle = lg(ctx, -w, 0, w, 0, [[0, gd], [0.3 + (Lt.x ?? 0) * 0.2, gl], [0.6, g], [1, gd]]); ctx.fill();
    ctx.save(); path(); ctx.clip();
    ctx.strokeStyle = col('#fff6d0', 0.5); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-w, 10); ctx.quadraticCurveTo(0, 28, w, 10); ctx.stroke();
    ctx.strokeStyle = col(gd, 0.7); ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(-w, 2); ctx.quadraticCurveTo(0, 20, w, 2); ctx.stroke();
    const gems = ['#e0445a', '#4aa8e0', '#e0445a', '#5ac878', '#e0445a']; for (let k = 0; k < N; k++) { const x = lerp(-w, w, (k + 0.5) / N), y = -14 + 8 * (1 - Math.abs(k - 2) / 2) * -1 + 6;
        ctx.fillStyle = gems[k]; ctx.beginPath(); ctx.ellipse(x, y, 7.5, 9, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(60,30,10,0.6)'; ctx.lineWidth = 1.5; ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.beginPath(); ctx.ellipse(x - 2, y - 3, 2.2, 2.8, 0, 0, TAU); ctx.fill(); }
    ctx.restore();
    const tw = 0.5 + 0.5 * Math.sin(t * 5.3); glow(ctx, -30 + (Lt.x ?? 0) * 40, -30, 26, '#fff4c0', 0.22 + 0.2 * tw * (Lt.k ?? 1));
    ctx.restore();
}
ttHairBack = function (ctx, P, e, Lt, t, fx) {
    const hc = P.hairCol || '#2a1a12', dk = ttHex(mix(hc, '#000000', 0.4));
    if (P.hair === 'ptTails') {
        const pts = [[-150, -170], [-156, -70], [-142, 6], [142, 6], [156, -70], [150, -170], [96, -268], [-96, -268]].map(([x, y]) => [x + fx(-10), y]);
        ctx.fillStyle = rg(ctx, 0, -120, 20, 240, [[0, hc], [1, dk]]); smoothPath(ctx, pts, true, 0.9); ctx.fill();
        for (const sd of [-1, 1]) ptTail(ctx, P, sd, t, e);
        return;
    }
    if (P.hair === 'ptMessy') {
        const pts = [[-158, -150], [-160, -60], [-150, 4], [150, 4], [160, -60], [158, -150], [104, -282], [-104, -282]].map(([x, y]) => [x + fx(-10), y]);
        ctx.fillStyle = rg(ctx, 0, -120, 20, 240, [[0, hc], [1, dk]]); smoothPath(ctx, pts, true, 0.9); ctx.fill();
        return;
    }
    return PT_TT_HAIRBACK(ctx, P, e, Lt, t, fx);
};
ttHair = function (ctx, P, e, Lt, t, fx) {
    const hc = P.hairCol, lx = Lt.x ?? 0.5;
    if (P.hair === 'ptTails') {
        // hair drawn back to the two ties: a centre parting, a soft side-swept fringe with separated ends
        const fr = [], jg = [0, 5, -2, 7, 1, 8, -1, 6, 2, 9, 0, 5, -2]; for (let k = 0; k <= 12; k++) { const u = k / 12, x = lerp(130, -130, u); fr.push([x + fx(8), -104 + 26 * (1 - Math.sin(u * Math.PI)) + jg[k] + 10 * u]); }
        const pts = [[-146, -40], [-160, -134], [-124, -238], [-52, -276], [52, -276], [124, -238], [160, -134], [146, -40], [140, -70], [135, -100]].concat(fr).concat([[-135, -92], [-140, -66]]).map(([x, y], i) => [x + (i < 7 ? fx(-6) : 0), y]);
        const path = () => smoothPath(ctx, pts, true, 0.75);
        azHairFill(ctx, P, Lt, path, { cy: -210, R: 280, comb: () => {
            // strands pulled from the parting out to each tie, and the fringe falling forward
            azStrands(ctx, hc, 150, (u, v) => { const sd = u < 0.5 ? -1 : 1, uu = Math.abs(u - 0.5) * 2; return [lerp(sd * 6 + fx(4), sd * 150, v) , lerp(-276 + uu * 20, -168 + (uu - 0.5) * 120, v) - 40 * Math.sin(v * Math.PI) * (1 - uu)]; }, { seed: 67, len: 0.8, v0: 0.04, w: 1.2, la: 0.22, da: 0.22 });
            azStrands(ctx, hc, 70, (u, v) => { const x1 = lerp(-128, 128, u); return [lerp(x1 * 0.7 + 20 + fx(4), x1, v), lerp(-236, -96 + 20 * (1 - Math.sin(u * Math.PI)), v)]; }, { seed: 69, len: 0.6, v0: 0.3, w: 1.2, la: 0.2, da: 0.26 }); } });
        azSheen(ctx, u => [lerp(-112, 112, u) + lx * 30, -226 + 44 * Math.abs(u - 0.5)], 12, '#ffe6c8', 18, 0.18, 6);
        azSoftEdge(ctx, hc, path, 4, 0.45);
        // two loose wisps in front of the ears
        ctx.strokeStyle = col(hc, 0.85); ctx.lineWidth = 3; ctx.lineCap = 'round'; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * 140, -70); ctx.quadraticCurveTo(sd * 150 + (e.hairLag || 0) * 14, -10, sd * 136 + (e.hairLag || 0) * 22, 40); ctx.stroke(); }
        if (P.crown) ptCrown(ctx, P, Lt, t, fx);
        return;
    }
    if (P.hair === 'ptMessy') {
        // short at the sides, longer and unruly on top, pushed over to his left (screen right); a broken hairline with
        // a lock that keeps falling onto the forehead; tufts break the silhouette
        const lag = (e.hairLag || 0) * 10;
        const hl = [[136, -92], [128, -128], [104, -150], [70, -140], [44, -158], [14, -146], [-18, -160], [-50, -150], [-84, -160], [-112, -140], [-130, -112], [-138, -84]].map(([x, y]) => [x + fx(8), y]);
        const top = [[-150, -40], [-164, -128], [-150, -214], [-112, -268], [-60, -296], [0, -310], [62, -306], [118, -280], [156, -226], [168, -140], [152, -40], [146, -66]].map(([x, y]) => [x + fx(-6) + (y < -250 ? lag : 0), y]);
        const pts = top.concat(hl).concat([[-144, -64].map((v, i) => i ? v : v + fx(-6))]);
        const path = () => smoothPath(ctx, pts, true, 0.7);
        // tufts outside the silhouette (drawn first, under the mass)
        const r0 = rngFrom(211), dk = ttHex(mix(hc, '#000000', 0.35));
        ctx.fillStyle = dk; for (let k = 0; k < 11; k++) { const u = k / 10, a = lerp(-2.75, -0.38, u), R = 290 + 10 * Math.sin(k * 2.3), cxx = fx(-6) + Math.cos(a) * 158 + lag * 0.6, cyy = -22 + Math.sin(a) * R * 0.99, len = 26 + r0() * 22, da = 0.5 + r0() * 0.5 + u * 0.3;
            if (cyy > -150) continue; ctx.save(); ctx.translate(cxx, cyy + 14); ctx.rotate(a + Math.PI / 2 + da * 0.7); ctx.beginPath(); ctx.moveTo(-14, 8); ctx.quadraticCurveTo(-4, -len * 0.7, 8 + lag * 0.3, -len); ctx.quadraticCurveTo(10, -len * 0.4, 16, 8); ctx.closePath(); ctx.fill(); ctx.restore(); }
        azHairFill(ctx, P, Lt, path, { cy: -220, R: 300, comb: () => {
            // the top: strands sweeping from his right temple up and over to the left
            azStrands(ctx, hc, 230, (u, v) => { const x0 = lerp(-150, 110, u), y0 = -150 - 30 * Math.sin(u * 3.1); const x1 = x0 + 90 + 40 * u, y1 = -300 + 60 * Math.abs(u - 0.45);
                return [lerp(x0, x1, v) + Math.sin(u * 37 + v * 3) * 5 + fx(2), lerp(y0, y1, v) - 46 * Math.sin(v * Math.PI) + Math.sin(u * 19) * 4]; }, { seed: 131, len: 0.75, v0: 0.0, w: 1.5, la: 0.2, da: 0.3 });
            // the short sides: strands combed down and back
            azStrands(ctx, hc, 90, (u, v) => { const sd = u < 0.5 ? -1 : 1, uu = Math.abs(u - 0.5) * 2; return [sd * lerp(126, 160, uu) + fx(-6) + sd * 6 * v, lerp(-210 + uu * 60, -50, v)]; }, { seed: 133, len: 0.5, v0: 0.05, w: 1.1, la: 0.14, da: 0.3 }); } });
        azSheen(ctx, u => [lerp(-70, 120, u) + lx * 30, -262 + 30 * Math.abs(u - 0.5) + 12 * Math.sin(u * 9)], 12, '#ffd9b0', 16, 0.14, 6);
        azSoftEdge(ctx, hc, path, 4, 0.5);
        // the stray locks over the forehead
        const locks = [[44, -158, 64, -104, 17], [12, -156, 22, -122, 11], [-62, -158, -76, -128, 12]];
        for (const [x0, y0, x1, y1, wd] of locks) { const X0 = x0 + fx(8), X1 = x1 + fx(8) + lag * 1.4, mx = lerp(X0, X1, 0.35) + 10 * Math.sign(x1 - x0), my = lerp(y0, y1, 0.6);
            ctx.fillStyle = lg(ctx, X0, y0, X1, y1, [[0, hc], [1, ttHex(mix(hc, '#000000', 0.25))]]); ctx.beginPath(); ctx.moveTo(X0 - wd, y0); ctx.quadraticCurveTo(mx - wd * 0.5, my, X1, y1); ctx.quadraticCurveTo(mx + wd * 0.7, my - 4, X0 + wd, y0); ctx.closePath(); ctx.fill();
            ctx.strokeStyle = col(ttHex(mix(hc, '#ffffff', 0.28)), 0.35); ctx.lineWidth = 1.5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(X0 + 2, y0 + 4); ctx.quadraticCurveTo(mx + 2, my - 2, X1, y1 - 3); ctx.stroke(); }
        return;
    }
    return PT_TT_HAIR(ctx, P, e, Lt, t, fx);
};

// ---------------------------------------------------------------- his beard: short, trimmed close to the jaw, joined to a moustache
const PT_TT_BEARD = ttBeard;
ttBeard = function (ctx, P, e, fx, chinY, jw) {
    if (!P.ptBeard) return PT_TT_BEARD(ctx, P, e, fx, chinY, jw);
    const hc = ttHex(mix(P.hairCol, '#6a4430', 0.42)), j = clamp(e.jaw), bk = P.ptBeard, sm = clamp(e.smile);
    const half = [[127, 2], [129, 58], [117 * jw, 114 + 18 * j], [88 * jw, 170 * P.chin + 44 * j], [38, chinY + 3], [0, chinY + 6]];
    const inner = [[0, 156 + 60 * j], [30, 153 + 56 * j], [58, 136 + 28 * j - 6 * sm], [82, 110 - 8 * sm], [104, 70], [118, 16]];
    const sh = ([x, y]) => [x + fx(Math.abs(x) > 100 ? (x * fx(1) < 0 ? -10 : 4) : lerp(40, 10, Math.abs(x) / 100)), y];
    const pts = half.map(sh).concat(half.slice(0, -1).reverse().map(([x, y]) => sh([-x, y]))).concat(inner.slice().reverse().map(([x, y]) => sh([-x, y])).slice(0, -1)).concat(inner.map(sh));
    const path = () => smoothPath(ctx, pts, true, 0.6);
    ctx.save(); ctx.globalAlpha = bk;
    ctx.save(); ctx.filter = 'blur(3px)'; path(); ctx.fillStyle = rg(ctx, fx(16), 170, 20, 200, [[0, col(hc, 0.92)], [0.55, col(hc, 0.8)], [1, col(hc, 0.25)]]); ctx.fill(); ctx.restore();
    ctx.save(); path(); ctx.clip(); const r = rngFrom((P.seed || 3) + 41); ctx.lineCap = 'round';
    ctx.fillStyle = rg(ctx, fx(16), 190, 20, 200, [[0, col(tint(hc, 0.1), 0.5)], [1, col(shade(hc, 0.4), 0.45)]]); ctx.fillRect(-200, -20, 400, 300);
    for (let k = 0; k < 420; k++) { const x0 = (r() - 0.5) * 290, y0 = r() * 250, a = Math.PI / 2 + x0 * 0.0032 + (r() - 0.5) * 0.5, L = 5 + r() * 7; ctx.strokeStyle = r() < 0.3 ? col(tint(hc, 0.4), 0.4) : col(shade(hc, 0.55), 0.42); ctx.lineWidth = 1.1 + r() * 0.9; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0 + Math.cos(a) * L, y0 + Math.sin(a) * L); ctx.stroke(); }
    ctx.restore();
    // soft broken edges: short hairs along the cheek line and the jaw
    ctx.strokeStyle = col(hc, 0.6); ctx.lineWidth = 1.6; ctx.lineCap = 'round';
    for (let k = 0; k < 130; k++) { const i = Math.floor(r() * (pts.length - 1)), p = pts[i], q = pts[i + 1], u = r(), px = lerp(p[0], q[0], u), py = lerp(p[1], q[1], u); ctx.beginPath(); ctx.moveTo(px + (r() - 0.5) * 6, py - 4); ctx.lineTo(px + (r() - 0.5) * 9, py + 3 + r() * 5); ctx.stroke(); }
    // the moustache, running down past the corners of the mouth into the beard
    const mx = fx(46), w = 52 + 16 * sm, y0 = 102;
    const mp = [[mx - w - 2, 134 - 12 * sm + 8 * j], [mx - w * 0.72, 108 - 4 * sm], [mx - 10, y0 - 5], [mx, y0 - 1], [mx + 10, y0 - 5], [mx + w * 0.72, 108 - 4 * sm], [mx + w + 2, 134 - 12 * sm + 8 * j], [mx + w * 0.62, 121 - 8 * sm], [mx, 112 - 4 * sm], [mx - w * 0.62, 121 - 8 * sm]];
    ctx.save(); ctx.filter = 'blur(2px)'; smoothPath(ctx, mp, true, 0.6); ctx.fillStyle = rg(ctx, mx, 104, 4, 80, [[0, col(tint(hc, 0.12), 0.8)], [1, col(shade(hc, 0.2), 0.7)]]); ctx.fill(); ctx.restore();
    ctx.save(); smoothPath(ctx, mp, true, 0.6); ctx.clip(); for (let k = 0; k < 90; k++) { const x0 = mx + (r() - 0.5) * 2 * (w + 8), y1 = 96 + r() * 46, sd = Math.sign(x0 - mx) || 1; ctx.strokeStyle = r() < 0.3 ? col(tint(hc, 0.4), 0.4) : col(shade(hc, 0.55), 0.45); ctx.lineWidth = 1.2 + r(); ctx.beginPath(); ctx.moveTo(x0, y1); ctx.lineTo(x0 + sd * (3 + r() * 4), y1 + 7 + r() * 5); ctx.stroke(); } ctx.restore();
    ctx.restore();
};
// ---------------------------------------------------------------- clothes
const PT_ST2_TORSO = st2Torso, PT_ST2_NECK = st2Neck;
const PT_GARM = { ptShirt: 1, ptJacket: 1, ptDress: 1 };
st2Torso = function (ctx, P, G, Lt, o) {
    if (!PT_GARM[P.garment]) return PT_ST2_TORSO(ctx, P, G, Lt, o);
    const c = st2Knit(P), lx = Lt.x ?? 0.5, { L, R, shW, nk, cx } = G, g = P.garment;
    ctx.save(); ctx.fillStyle = shadeA(c, 0.5); ctx.beginPath(); ctx.ellipse(cx, -66, nk + 26, 30, 0, Math.PI, TAU); ctx.fill(); ctx.restore();
    ctx.save(); ctx.lineJoin = 'round';
    st2TorsoPath(ctx, G); ctx.strokeStyle = ST2_INK; ctx.lineWidth = 5; ctx.stroke();
    ctx.fillStyle = lg(ctx, cx - shW, 0, cx + shW, 0, [[0, ttHex(mix(c, '#000000', 0.45))], [0.5 + lx * 0.28, ttHex(mix(c, '#ffffff', 0.06))], [1, ttHex(mix(c, '#000000', 0.5))]]); ctx.fill();
    ctx.clip();
    ctx.fillStyle = lg(ctx, 0, 200, 0, 1100, [[0, 'rgba(0,0,0,0)'], [1, col(Lt.amb || '#201818', 0.55)]]); ctx.fillRect(cx - shW - 60, -200, 2 * shW + 120, 1800);
    const fold = (pts, w, a, light) => { ctx.strokeStyle = light ? tintA(c, 0.3, a) : shadeA(c, 0.6, a); ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(pts[0], pts[1]); ctx.quadraticCurveTo(pts[2], pts[3], pts[4], pts[5]); ctx.stroke(); };
    if (g === 'ptDress') {
        // a cotton party dress: a gathered yoke seam, soft gathers falling from it, a white ribbon sash
        const yk = 250; ctx.strokeStyle = shadeA(c, 0.4, 0.55); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(cx - shW, yk - 20); ctx.quadraticCurveTo(cx, yk + 34, cx + shW, yk - 20); ctx.stroke();
        for (let k = -6; k <= 6; k++) { const x0 = cx + k * shW / 6.5; fold([x0, yk + 14 - Math.abs(k) * 3, x0 + k * 4, yk + 200, x0 + k * 10, yk + 430], 3.5, 0.26); fold([x0 + 9, yk + 20, x0 + k * 4 + 9, yk + 190, x0 + k * 10 + 9, yk + 400], 2.5, 0.2, true); }
        const r = rngFrom(71); ctx.fillStyle = 'rgba(255,255,255,0.5)'; for (let k = 0; k < 60; k++) { ellipse(ctx, cx + (r() - 0.5) * 2 * shW, -20 + r() * 900, 4, 4); ctx.fill(); }
        ctx.fillStyle = lg(ctx, cx - shW, 0, cx + shW, 0, [[0, '#cfc6b4'], [0.5 + lx * 0.25, '#fffaf0'], [1, '#c8bfae']]); ctx.beginPath(); ctx.moveTo(cx - shW - 30, 640); ctx.quadraticCurveTo(cx, 676, cx + shW + 30, 640); ctx.lineTo(cx + shW + 30, 700); ctx.quadraticCurveTo(cx, 738, cx - shW - 30, 700); ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(90,70,50,0.5)'; ctx.lineWidth = 2.5; ctx.stroke();
    } else {
        // a woven shirt (or the jacket): the button placket, pulled folds from the shoulders and armpits, a chest pocket
        const pl = cx + 6;
        if (g === 'ptShirt') {
            ctx.fillStyle = shadeA(c, 0.25, 0.35); ctx.fillRect(pl - 24, 30, 48, 1500); ctx.strokeStyle = shadeA(c, 0.6, 0.6); ctx.lineWidth = 2.5; for (const d of [-24, 24]) { ctx.beginPath(); ctx.moveTo(pl + d, 40); ctx.lineTo(pl + d * 1.05, 1500); ctx.stroke(); }
            ctx.strokeStyle = tintA(c, 0.3, 0.22); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(pl - 20, 44); ctx.lineTo(pl - 21, 1500); ctx.stroke();
            for (let k = 0; k < 6; k++) { const y = 150 + k * 168; ctx.fillStyle = 'rgba(0,0,0,0.3)'; ellipse(ctx, pl + 1, y + 2, 10, 10); ctx.fill(); ctx.fillStyle = rg(ctx, pl - 3, y - 3, 1, 11, [[0, '#9cc4c2'], [1, '#2c5e60']]); ellipse(ctx, pl, y, 9, 9); ctx.fill(); ctx.fillStyle = 'rgba(0,0,0,0.5)'; for (const d of [-2.6, 2.6]) { ellipse(ctx, pl + d, y, 1.3, 1.3); ctx.fill(); } }
            // pocket on his left chest
            const px = cx + shW * 0.42, py = 300; ctx.strokeStyle = shadeA(c, 0.6, 0.55); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(px - 60, py); ctx.lineTo(px + 60, py - 6); ctx.lineTo(px + 62, py + 110); ctx.lineTo(px, py + 136); ctx.lineTo(px - 60, py + 114); ctx.closePath(); ctx.stroke();
            ctx.strokeStyle = tintA(c, 0.3, 0.2); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(px - 58, py + 8); ctx.lineTo(px + 58, py + 2); ctx.stroke();
        } else {
            // jacket open over a t-shirt: zip line and the two front edges
            ctx.fillStyle = lg(ctx, cx - 80, 0, cx + 80, 0, [[0, ttHex(mix(P.tee, '#000000', 0.4))], [0.5 + lx * 0.2, P.tee], [1, ttHex(mix(P.tee, '#000000', 0.45))]]); ctx.beginPath(); ctx.moveTo(cx - nk - 30, -70); ctx.lineTo(cx - 70, 1500); ctx.lineTo(cx + 70, 1500); ctx.lineTo(cx + nk + 30, -70); ctx.closePath(); ctx.fill();
            ctx.fillStyle = lg(ctx, 0, -60, 0, 500, [[0, 'rgba(0,0,0,0.35)'], [1, 'rgba(0,0,0,0.1)']]); ctx.fill();
            for (const sd of [-1, 1]) { ctx.strokeStyle = ST2_INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(cx + sd * (nk + 30), -70); ctx.quadraticCurveTo(cx + sd * (nk + 6), 400, cx + sd * 70, 1500); ctx.stroke();
                ctx.strokeStyle = col('#c8ccd2', 0.5); ctx.lineWidth = 2; ctx.setLineDash([4, 5]); ctx.beginPath(); ctx.moveTo(cx + sd * (nk + 37), -66); ctx.quadraticCurveTo(cx + sd * (nk + 13), 400, cx + sd * 77, 1500); ctx.stroke(); ctx.setLineDash([]); }
        }
        // folds: from each shoulder toward the chest, from the armpits down, a pull across the stomach
        for (const sd of [-1, 1]) { const S = sd < 0 ? L : R;
            fold([S.sh[0] - sd * 30, S.sh[1] + 40, cx + sd * shW * 0.55, 190, cx + sd * shW * 0.34, 300], 5, 0.32); fold([S.sh[0] - sd * 22, S.sh[1] + 52, cx + sd * shW * 0.6, 196, cx + sd * shW * 0.4, 296], 3, 0.2, true);
            fold([cx + sd * shW * 0.86, 330, cx + sd * shW * 0.62, 520, cx + sd * shW * 0.5, 760], 6, 0.34); fold([cx + sd * shW * 0.9, 400, cx + sd * shW * 0.74, 560, cx + sd * shW * 0.7, 800], 4, 0.26);
            fold([cx + sd * shW * 0.8, 344, cx + sd * shW * 0.58, 520, cx + sd * shW * 0.46, 740], 3, 0.2, true);
            fold([cx + sd * 40, 540, cx + sd * shW * 0.4, 600, cx + sd * shW * 0.8, 560], 4, 0.22); fold([cx + sd * 50, 700, cx + sd * shW * 0.45, 770, cx + sd * shW * 0.84, 720], 4, 0.2); }
        // a fine weave: faint diagonal threads
        ctx.strokeStyle = shadeA(c, 0.3, 0.05); ctx.lineWidth = 1.5; for (let y = -400; y < 1800; y += 11) { ctx.beginPath(); ctx.moveTo(cx - shW - 60, y); ctx.lineTo(cx + shW + 60, y + 260); ctx.stroke(); }
    }
    const rs = lx > 0 ? R : L; ctx.strokeStyle = col(Lt.rim || '#ffe0c0', 0.34 * (Lt.rimK ?? 0.6)); ctx.lineWidth = 8;
    ctx.beginPath(); ctx.moveTo(rs.neck[0], rs.neck[1] + 10); ctx.quadraticCurveTo(rs.trap[0], rs.trap[1] + 6, rs.sh[0], rs.sh[1] + 6); ctx.quadraticCurveTo(rs.delt[0] - 4 * Math.sign(rs.delt[0] - cx), rs.delt[1] - 30, rs.delt[0] - 6 * Math.sign(rs.delt[0] - cx), rs.delt[1] + 30); ctx.stroke();
    ctx.restore();
};
st2Neck = function (ctx, P, G, hx, hy, s, Lt, e) {
    if (!PT_GARM[P.garment]) return PT_ST2_NECK(ctx, P, G, hx, hy, s, Lt, e);
    const nk = G.nk, cx = G.cx, lx = Lt.x ?? 0.5, c = st2Knit(P), g = P.garment;
    azNeckSkin(ctx, P, G, hx, hy, s, Lt, e);
    if (g === 'ptDress') {   // a white rounded collar
        for (const sd of [-1, 1]) { const cc = P.collar || '#fbf6ea', w = 50, drop = 18; ctx.beginPath(); ctx.moveTo(cx, -30 + drop * 0.4); ctx.quadraticCurveTo(cx + sd * (nk + 10), -70, cx + sd * (nk + w), -54);
            ctx.bezierCurveTo(cx + sd * (nk + w + 26), -20, cx + sd * (nk + w * 0.6), 30 + drop, cx + sd * 18, 16 + drop); ctx.quadraticCurveTo(cx + sd * 4, drop * 0.6, cx, -30 + drop * 0.4); ctx.closePath();
            ctx.fillStyle = lg(ctx, cx - nk - w, 0, cx + nk + w, 0, [[0, ttHex(mix(cc, '#000000', 0.22))], [0.5 + lx * 0.25, cc], [1, ttHex(mix(cc, '#000000', 0.26))]]); ctx.fill(); ctx.strokeStyle = ST2_INK; ctx.lineWidth = 2.6; ctx.stroke(); }
        return;
    }
    // the open neck: a V of t-shirt (shirt) or the tee's crew line (jacket), then the two collar points
    const tee = P.tee || '#d8d2c6';
    if (g === 'ptShirt') { ctx.fillStyle = lg(ctx, cx - 60, 0, cx + 60, 0, [[0, ttHex(mix(tee, '#000000', 0.35))], [0.5 + lx * 0.2, tee], [1, ttHex(mix(tee, '#000000', 0.4))]]);
        ctx.beginPath(); ctx.moveTo(cx - nk * 0.75, -40); ctx.quadraticCurveTo(cx, 6, cx + nk * 0.75, -40); ctx.lineTo(cx + 26, 70); ctx.lineTo(cx - 14, 70); ctx.closePath(); ctx.fill();
        ctx.fillStyle = 'rgba(0,0,0,0.28)'; ctx.beginPath(); ctx.moveTo(cx - nk * 0.75, -40); ctx.lineTo(cx - 14, 70); ctx.lineTo(cx + 6, 70); ctx.lineTo(cx - nk * 0.3, -30); ctx.closePath(); ctx.fill(); }
    else { ctx.strokeStyle = ttHex(mix(tee, '#000000', 0.45)); ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(cx - nk - 12, -58); ctx.quadraticCurveTo(cx, -8, cx + nk + 12, -58); ctx.stroke(); }
    for (const sd of [-1, 1]) { const tipX = cx + sd * (nk * 0.5 + 40), tipY = g === 'ptShirt' ? 52 : 44;
        ctx.beginPath(); ctx.moveTo(cx + sd * (nk * 0.6), -46); ctx.lineTo(cx + sd * (nk + 14), -94); ctx.quadraticCurveTo(cx + sd * (nk + 40), -70, cx + sd * (nk + 44), -34); ctx.lineTo(tipX + sd * 8, tipY); ctx.quadraticCurveTo(cx + sd * (nk * 0.5), 22, cx + sd * (nk * 0.34), -6); ctx.closePath();
        ctx.fillStyle = lg(ctx, cx - nk - 50, 0, cx + nk + 50, 0, [[0, ttHex(mix(c, '#000000', 0.3))], [0.5 + lx * 0.25, ttHex(mix(c, '#ffffff', 0.1))], [1, ttHex(mix(c, '#000000', 0.34))]]); ctx.fill(); ctx.strokeStyle = ST2_INK; ctx.lineWidth = 3; ctx.lineJoin = 'round'; ctx.stroke();
        ctx.strokeStyle = tintA(c, 0.35, 0.3); ctx.lineWidth = 1.6; ctx.setLineDash([5, 4]); ctx.beginPath(); ctx.moveTo(cx + sd * (nk + 30), -62); ctx.lineTo(tipX + sd * 2, tipY - 10); ctx.stroke(); ctx.setLineDash([]); }
};

// ---------------------------------------------------------------- lab: model sheet
function ptSheetFig(ctx, P, ex, Lt, cx, cy, s, t, o = {}) { stCU(ctx, { x: 0, y: 0, z: 1, r: 0 }, Object.assign({ P, ex, Lt, t, cx, cy, s }, o)); }
PT_LAB.dad = (ctx, t, a) => { ctx.fillStyle = lg(ctx, 0, 0, 0, H, [[0, '#2a1c18'], [1, '#120c0c']]); ctx.fillRect(0, 0, W, H);
    ptSheetFig(ctx, a.young ? PT_DAD5 : PT_DAD, Object.assign({}, TT_EX[a.ex || 'neutral'] || AZ_EX[a.ex] || {}, a.e || {}), PT_LT[a.lt || 'party'], 540, a.cy ?? 800, a.s ?? 1.5, t); };
PT_LAB.mia = (ctx, t, a) => { ctx.fillStyle = lg(ctx, 0, 0, 0, H, [[0, '#2a1c18'], [1, '#120c0c']]); ctx.fillRect(0, 0, W, H);
    ptSheetFig(ctx, Object.assign({}, a.az ? AZ_KID : PT_MIA, a.p || {}), Object.assign({}, a.ex ? TT_EX[a.ex] : {}, a.e || {}), PT_LT[a.lt || 'partyR'], 540, a.cy ?? 820, a.s ?? 1.5, t); };
