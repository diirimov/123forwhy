// ============================================================================
// THE GREAT SMOG OF LONDON · the RT seen from behind: the open rear platform (the conductor's place), the stair, the
// lit saloon beyond. Drawn as vectors in metres (x right from the nearside corner, y up), so it stays sharp at any camera distance.
// ============================================================================
'use strict';
const gsEl = (c, x, y, rx, ry) => { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); };   // core's ellipse() clamps radii to 0.1: too big in metres
const GS_PLAT = { h: 0.42, depth: 1.25, x0: 0.07, x1: 1.12 };
function gsPlane(ctx, X, Z, fn) { ctx.save(); ctx.translate(gsX(X, Z), gsY(0, Z)); const s = gsS(Z); ctx.scale(s, -s); fn(ctx, s); ctx.restore(); }
function gsMText(ctx, str, x, y, h, font, c) { ctx.save(); ctx.translate(x, y); ctx.scale(h / 100, -h / 100); ctx.font = font.replace('$', '100px'); ctx.fillStyle = c; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(str, 0, 0); ctx.restore(); }
function gsBusRear(ctx, t, xL, Z, o = {}) {
    const A = GS_PLAT, rr = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); }, ink = '#1a1012';
    // the shadow under the bus
    { const s = gsS(Z), g = ctx.createLinearGradient(0, gsY(0.1, Z), 0, gsY(0, Z) + s * 0.16); g.addColorStop(0, 'rgba(6,5,4,0.85)'); g.addColorStop(1, 'rgba(6,5,4,0)'); ctx.fillStyle = g; ctx.fillRect(gsX(xL - 0.05, Z), gsY(0.36, Z), s * 2.4, s * 0.52); }
    // --- the platform recess: the bulkhead, the saloon's lit doorway, the seats beyond
    ctx.save(); ctx.beginPath(); ctx.rect(gsX(xL + A.x0, Z), gsY(2.12, Z), (A.x1 - A.x0) * gsS(Z), (2.12 - A.h) * gsS(Z)); ctx.clip();
    gsPlane(ctx, xL, Z + A.depth, c => {
        c.fillStyle = lg(c, 0, 0, 0, 2.5, [[0, '#5a2018'], [0.42, '#7a3022'], [0.43, '#c8a468'], [1, '#e8cf94']]); c.fillRect(-0.5, 0, 3.2, 3);
        c.fillStyle = lg(c, 0, 0.45, 0, 2.1, [[0, '#8a6432'], [0.5, '#e0b060'], [1, '#ffe6a8']]); rr(c, 0.42, 0.45, 0.62, 1.62, 0.06); c.fill();
        // the saloon through the doorway: a row of seat backs either side of the gangway, passengers, the ceiling lamps
        for (const [x, w] of [[0.44, 0.2], [0.82, 0.2]]) { c.fillStyle = '#5a3a2a'; rr(c, x, 0.5, w, 0.62, 0.05); c.fill(); c.fillStyle = 'rgba(255,230,170,0.25)'; c.fillRect(x + 0.02, 1.07, w - 0.04, 0.02); }
        c.fillStyle = '#3a2a24'; gsEl(c, 0.54, 1.24, 0.07, 0.09); c.fill(); rr(c, 0.46, 1.08, 0.16, 0.1, 0.04); c.fill(); gsEl(c, 0.92, 1.22, 0.065, 0.085); c.fill(); c.fillStyle = '#2a2024'; c.beginPath(); c.ellipse(0.92, 1.3, 0.1, 0.03, 0, 0, TAU); c.fill();
        c.fillStyle = '#fff6d8'; for (const y of [1.98, 1.9, 1.85]) { gsEl(c, 0.73, y, 0.035, 0.018); c.fill(); }
        c.strokeStyle = '#6a4a20'; c.lineWidth = 0.025; rr(c, 0.42, 0.45, 0.62, 1.62, 0.06); c.stroke();
        c.fillStyle = '#c8281e'; rr(c, 0.2, 1.42, 0.1, 0.1, 0.02); c.fill(); c.fillStyle = '#f0e6d0'; gsEl(c, 0.25, 1.47, 0.025, 0.025); c.fill();
    });
    // the platform floor: slatted treads running fore and aft
    for (let k = 0; k < 9; k++) { const xa = xL + lerp(A.x0, A.x1, k / 9), xb = xL + lerp(A.x0, A.x1, (k + 0.82) / 9); ctx.fillStyle = k % 2 ? '#6a5438' : '#5c482e'; ctx.beginPath(); ctx.moveTo(gsX(xa, Z), gsY(A.h, Z)); ctx.lineTo(gsX(xb, Z), gsY(A.h, Z)); ctx.lineTo(gsX(xb, Z + A.depth), gsY(A.h, Z + A.depth)); ctx.lineTo(gsX(xa, Z + A.depth), gsY(A.h, Z + A.depth)); ctx.closePath(); ctx.fill(); }
    // the stair climbing away on the offside: treads with brass nosings, the curved handrail
    gsPlane(ctx, xL, Z + 0.7, c => { for (let k = 0; k < 7; k++) { const x = 0.82 + k * 0.055, y = A.h + 0.05 + k * 0.24; c.fillStyle = k % 2 ? '#6a2a20' : '#7a3226'; c.fillRect(x, y, 0.6, 0.24); c.fillStyle = '#d8b060'; c.fillRect(x, y + 0.215, 0.6, 0.025); }
        c.strokeStyle = '#e8e4d8'; c.lineWidth = 0.032; c.lineCap = 'round'; c.beginPath(); c.moveTo(0.78, A.h + 0.5); c.quadraticCurveTo(0.84, 1.5, 1.1, 2.3); c.stroke(); });
    { const x = gsX(xL + 0.6, Z + 0.5), y = gsY(2.0, Z + 0.5), s = gsS(Z + 0.5); glow(ctx, x, y, s * 1.1, '#ffd48a', 0.55); }
    if (o.figure) o.figure(ctx);
    ctx.restore();
    // --- the rear face
    gsPlane(ctx, xL, Z, (c, s) => {
        const red = lg(c, 0, 0, 2.29, 0, [[0, '#8a1414'], [0.12, '#b81e1c'], [0.6, '#a81a1a'], [1, '#6a0e10']]);
        const face = () => { c.beginPath(); c.moveTo(0, 0.3); c.lineTo(0, 3.86); c.bezierCurveTo(0.02, 4.22, 0.3, 4.36, 0.62, 4.37); c.lineTo(1.67, 4.37); c.bezierCurveTo(1.99, 4.36, 2.27, 4.22, 2.29, 3.86); c.lineTo(2.29, 0.3); c.closePath(); c.roundRect(A.x0, A.h, A.x1 - A.x0, 2.12 - A.h, [0.02, 0.02, 0.12, 0.12]); };
        face(); c.fillStyle = red; c.fill('evenodd'); c.save(); face(); c.clip('evenodd');
        c.fillStyle = lg(c, 0, 3.7, 0, 4.4, [[0, 'rgba(255,200,170,0)'], [1, 'rgba(255,210,180,0.28)']]); c.fillRect(0, 3.7, 2.3, 0.7);
        c.fillStyle = lg(c, 0, 0, 2.29, 0, [[0, '#b8a478'], [0.3, '#ecdcb0'], [1, '#8a7850']]); c.fillRect(0, 2.17, 2.3, 0.2); c.fillStyle = 'rgba(30,10,8,0.6)'; c.fillRect(0, 2.155, 2.3, 0.018); c.fillRect(0, 2.37, 2.3, 0.018);
        c.fillStyle = 'rgba(30,8,8,0.35)'; c.fillRect(0, 3.72, 2.3, 0.012); c.fillRect(1.14, 0.3, 0.01, 1.85); c.fillRect(1.14, 1.0, 1.2, 0.012);
        c.fillStyle = lg(c, 0, 0.3, 0, 1.0, [[0, 'rgba(20,12,6,0.6)'], [1, 'rgba(20,12,6,0)']]); c.fillRect(0, 0.3, 2.3, 0.7);   // road dirt
        const r = rngFrom(41); for (let k = 0; k < 40; k++) { c.fillStyle = `rgba(20,12,8,${0.04 + r() * 0.1})`; c.fillRect(1.1 + r() * 1.2, 0.3 + r() * 1.7, 0.008 + r() * 0.012, 0.1 + r() * 0.4); }
        c.restore();
        // the upper-deck emergency window: a warm, tobacco-hazed interior with the backs of passengers' heads
        for (const [x, w] of [[0.24, 0.86], [1.19, 0.86]]) { rr(c, x - 0.035, 2.67, w + 0.07, 0.95, 0.13); c.fillStyle = '#5a0c0e'; c.fill(); rr(c, x, 2.7, w, 0.89, 0.11); c.fillStyle = lg(c, 0, 2.7, 0, 3.6, [[0, '#8a5e2a'], [0.55, '#dcae5e'], [1, '#ffe2a0']]); c.fill(); c.save(); rr(c, x, 2.7, w, 0.89, 0.11); c.clip();
            c.fillStyle = '#fff4d0'; for (const u of [0.25, 0.75]) { gsEl(c, x + w * u, 3.5, 0.05, 0.025); c.fill(); }
            const hats = x < 1 ? [[0.22, 0], [0.62, 1]] : [[0.3, 2], [0.7, 0]]; for (const [u, h] of hats) { const hx = x + w * u + Math.sin(t * 2.1 + u * 9) * 0.006; c.fillStyle = ['#4a3a34', '#33302e', '#5a4238'][h]; c.beginPath(); c.moveTo(hx - 0.24, 2.6); c.quadraticCurveTo(hx - 0.22, 2.84, hx - 0.07, 2.88); c.lineTo(hx + 0.07, 2.88); c.quadraticCurveTo(hx + 0.22, 2.84, hx + 0.24, 2.6); c.fill(); c.fillStyle = '#8a5c40'; c.fillRect(hx - 0.045, 2.84, 0.09, 0.1); gsEl(c, hx - 0.09, 2.99, 0.02, 0.032); c.fill(); gsEl(c, hx + 0.09, 2.99, 0.02, 0.032); c.fill(); c.fillStyle = '#3a2820'; gsEl(c, hx, 3.0, 0.085, 0.115); c.fill(); if (h === 1) { c.beginPath(); c.ellipse(hx, 3.07, 0.15, 0.028, 0, 0, TAU); c.fill(); rr(c, hx - 0.085, 3.07, 0.17, 0.11, 0.05); c.fill(); } if (h === 2) { c.fillStyle = '#6a2a24'; gsEl(c, hx, 3.04, 0.105, 0.105); c.fill(); } }
            c.fillStyle = 'rgba(90,60,30,0.6)'; c.fillRect(x, 2.7, w, 0.1);
            c.fillStyle = 'rgba(255,250,230,0.13)'; c.beginPath(); c.moveTo(x + 0.1, 2.7); c.lineTo(x + 0.3, 2.7); c.lineTo(x + 0.62, 3.6); c.lineTo(x + 0.42, 3.6); c.fill(); c.restore(); }
        // the lower panel: route box, number plate, lamps, the lifeguard and bumper
        rr(c, 1.36, 1.5, 0.72, 0.46, 0.03); c.fillStyle = '#141012'; c.fill(); rr(c, 1.4, 1.54, 0.64, 0.38, 0.02); c.fillStyle = '#f2e6bc'; c.fill(); gsMText(c, '11', 1.72, 1.72, 0.36, '800 $ Inter', '#141012');
        rr(c, 1.36, 0.62, 0.74, 0.17, 0.02); c.fillStyle = '#0e0c0c'; c.fill(); gsMText(c, 'KGU 417', 1.73, 0.703, 0.125, '700 $ Inter', '#e8e4d8');
        for (const [x, y, q] of [[1.24, 0.9, 0.055], [2.18, 0.9, 0.055]]) { c.fillStyle = '#2a0808'; gsEl(c, x, y, q * 1.3, q * 1.3); c.fill(); c.fillStyle = '#ff4a30'; gsEl(c, x, y, q, q); c.fill(); c.fillStyle = '#ff9a78'; gsEl(c, x, y, q * 0.4, q * 0.4); c.fill(); }
        c.fillStyle = '#1a1414'; c.fillRect(0, 0.27, 2.29, 0.07); c.fillStyle = '#e8d8a0'; c.fillRect(A.x0, A.h - 0.045, A.x1 - A.x0, 0.045);
        c.fillStyle = '#100e0e'; rr(c, 0.2, 0, 0.3, 0.3, 0.05); c.fill(); rr(c, 1.8, 0, 0.3, 0.3, 0.05); c.fill();
        // seams and the outline
        c.strokeStyle = ink; c.lineWidth = Math.max(0.014, 2.4 / s); face(); c.stroke();
    });
    // the platform's white-metal pole, in front of everything
    gsPlane(ctx, xL, Z - 0.02, c => { const x = 0.86; c.fillStyle = lg(c, x - 0.022, 0, x + 0.022, 0, [[0, '#54504a'], [0.35, '#fbf6e6'], [0.65, '#b0a890'], [1, '#48443e']]); c.fillRect(x - 0.022, A.h, 0.044, 2.12 - A.h); });
    if (o.poleHand) o.poleHand(ctx);
    for (const x of [1.24, 2.18]) glow(ctx, gsX(xL + x, Z), gsY(0.9, Z), gsS(Z) * 0.36, '#ff2a14', 0.6);
}
// Harry as a full figure: the navy uniform jacket (the overcoat rig cut short), his own head and cap
function gsHarryFig(o = {}) { return gsHarry(Object.assign({ outfit: 'coat', gsCoat: true, uniform: true, coatLen: -140, legW: 0.95, colors: { coat: '#222c44', vest: '#1a2236', shirt: '#dfe4ea', tie: '#14161e', trousers: '#1c2438', shoes: '#0e0c0c' } }, o)); }
