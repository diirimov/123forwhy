// ============================================================================
// THE POISONED CANDY (1858) · base: the clock (from PCB, the approved track), lights, shot table, frame driver.
// Every global of this film starts with pc / PC. Shots register with sh(t0, t1, fn, opts) and tile 0..DUR exactly.
//   sh(a, b, (ctx, t, u, S) => {...}, { grade, vig, grain })        u = t - a
// ============================================================================
'use strict';
const DUR = 15.0;
const PCD = PCB.drop;                                   // the drop: 3.5294 s, frame 212
const bt = n => PCD + n * JB;                           // beat n counted from the drop (negative before it). JB = 60/136 (jf_base.js)
const pcWord = w => PCB.words.find(q => q[0] === w);    // [word, from, to] of the narrator

// V2: the drop comes one beat earlier than in V1. Files that still count V1's absolute seconds register with shV1: they receive t + PCOFF
const PCOFF = 60 / 136;
function shV1(a, b, fn, o = {}) { sh(a - PCOFF, b - PCOFF, (ctx, t, u, S) => fn(ctx, t + PCOFF, u, S), o); }

// ---------------------------------------------------------------- envelopes of the music
const hitEnv = (t, T, d = 0.18, att = 0.02) => { let v = 0; for (const q of T) { const u = t - q; if (u > -att && u < d * 8) v = Math.max(v, u < 0 ? 1 + u / att : Math.exp(-u / d)); } return v; };
const kickE = (t, d = 0.12) => hitEnv(t, PCB.kick, d);
const clapE = (t, d = 0.14) => hitEnv(t, PCB.clap, d);
const choirE = (t, d = 0.30) => hitEnv(t, PCB.choir, d);
const PCMEL = PCB.melody.map(q => q[0]);
const melE = (t, d = 0.12) => hitEnv(t, PCMEL, d);
const envE = t => { const f = clamp(t * 60, 0, PCB.env.length - 1.001), i = Math.floor(f); return lerp(PCB.env[i], PCB.env[i + 1], f - i); };

// ---------------------------------------------------------------- easing with a settle: 0 -> 1 reaching at q + d, a little past, then back
const pcSettle = (t, q, d = 0.22, over = 0.10) => { const u = (t - q) / d; if (u <= 0) return 0; if (u >= 3) return 1; const e = u < 1 ? (1 + over) * (1 - Math.pow(1 - u, 3)) : 1 + over * Math.exp(-(u - 1) * 3.2) * Math.cos((u - 1) * 5.5); return e; };
const pcSnap = (t, q, d = 0.10) => t <= q ? 0 : t >= q + d ? 1 : 1 - (1 - (t - q) / d) ** 3;   // fast out of q
const pcTo = (t, q, d = 0.10) => smoother(span(t, q - d, q));                                   // arrives exactly on q (a contact on the beat)
// keys with per-segment easing: [[t, v, ease?]], values numbers/arrays/objects (mixP)
const pcKeys = track;

// ---------------------------------------------------------------- palette
const PC = { gold: '#f2c063', red: '#ff5a46', cream: '#efe3c8', ink: '#160d10', burgundy: '#6e1c2a', burgHi: '#a8404c', burgDk: '#2c0a12',
    brown: '#3a2214', brownDk: '#1a0d08', green: '#3e5440', greenHi: '#6e8a68', greenDk: '#141e16', brick: '#7a3e2e', cold: '#1a2444', night: '#0c1020' };

// ---------------------------------------------------------------- light on faces and figures (pass as Lt to heads; litLayer for whole drawings)
const PCLT = {
    warm:  { x: -0.5, rim: '#ffc27a', rimK: 1.0, amb: '#2e1216', sh: 1.08, glint: '#ffe2b0' },
    day:   { x: -0.45, rim: '#ffd49a', rimK: 0.9, amb: '#2a1a2a', sh: 1.05, glint: '#ffe8c0' },
    cold:  { x: -0.5, rim: '#a8c0ff', rimK: 1.1, amb: '#0c1434', sh: 1.65, glint: '#d8e6ff' },
    shop:  { x: -0.55, rim: '#ffbe70', rimK: 1.05, amb: '#241422', sh: 1.18, glint: '#ffdca0' },
};
// whole-figure light for litLayer: multiply colour, warm pools [x, y, r, colour, a], rims [dx, dy, colour, a, blur]
const PCL = {
    warm: (o = {}) => ({ mul: o.mul || '#a88470', warm: [[o.x ?? 240, o.y ?? 500, o.r ?? 1100, '#ffd8a0', 0.95 * (o.k ?? 1)], [o.x2 ?? 1000, o.y2 ?? 1300, o.r2 ?? 700, '#c86a40', 0.35]], rims: [[5, 3, '#ffc080', 0.45, 1.2], [-4, 2, '#7a90d0', 0.22, 1.2]] }),
    day:  (o = {}) => ({ mul: o.mul || '#b49a92', warm: [[o.x ?? 300, o.y ?? 420, o.r ?? 1300, '#fff0cc', 0.85 * (o.k ?? 1)]], rims: [[5, 3, '#ffd49a', 0.40, 1.2], [-4, 2, '#8098d8', 0.25, 1.2]] }),
    cold: (o = {}) => ({ mul: o.mul || '#3c4870', warm: [[o.x ?? 160, o.y ?? 420, o.r ?? 900, '#b8ccff', 0.55 * (o.k ?? 1)]], rims: [[5, 3, '#a8c4ff', 0.55, 1.0], [-5, 3, '#ff9a60', 0.20, 1.2]] }),
};

// ---------------------------------------------------------------- shot table and frame driver
const SH = [];
function sh(a, b, fn, o = {}) { SH.push({ a, b, fn, o }); SH.sort((p, q) => p.a - q.a); }
const POSTFN = [];                                       // drawn after the grade (transitions that must not be graded twice)
const PCGRADE = {
    warm:  ['rgba(255,188,96,0.20)', 'rgba(190,90,60,0.08)', 'rgba(20,22,70,0.34)'],
    day:   ['rgba(255,206,130,0.20)', 'rgba(150,110,90,0.06)', 'rgba(30,40,90,0.30)'],
    cold:  ['rgba(90,130,200,0.30)', 'rgba(60,70,120,0.16)', 'rgba(8,10,40,0.42)'],
};
function pcFinish(ctx, t, o = {}) {
    ctx.save(); const G = Array.isArray(o.grade) ? o.grade : PCGRADE[o.grade || 'warm'];
    ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = lg(ctx, 0, 0, W, H, [[0, G[0]], [0.55, G[1]], [1, G[2]]]); ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = o.vig ?? 0.62; ctx.drawImage(VIGNETTE, 0, 0);
    const f = Math.floor(t * FPS + 1e-3), g = GRAIN[f % GRAIN.length]; ctx.globalAlpha = o.grain ?? 0.065; ctx.globalCompositeOperation = 'overlay';
    const ox = Math.floor(hash(f) * 540), oy = Math.floor(hash(f + 3) * 540); for (let y = -oy; y < H; y += 540) for (let x = -ox; x < W; x += 540) ctx.drawImage(g, x, y);
    ctx.restore();
}
function pcFrame(cv, t) {
    const ctx = cv.getContext('2d');
    const rs = () => { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none'; ctx.shadowBlur = 0; ctx.shadowColor = 'transparent'; };
    rs(); _litN = 0; const e = t + 1e-4;
    let S = SH[0]; for (const q of SH) if (e >= q.a) S = q;
    ctx.fillStyle = '#0c0608'; ctx.fillRect(0, 0, W, H);
    if (S) { ctx.save(); try { S.fn(ctx, t, t - S.a, S); } finally { ctx.restore(); } rs(); pcFinish(ctx, t, typeof S.o.grade === 'function' ? Object.assign({}, S.o, { grade: S.o.grade(t) }) : S.o); }
    for (const f of POSTFN) { ctx.save(); f(ctx, t); ctx.restore(); rs(); }
    for (const c of CAPS) drawCaption(ctx, t, c);
}
if (!window.LAB) window.renderFrame = t => pcFrame(document.getElementById('c'), t);
