// ============================================================================
// THE DEAD QUEEN'S DANCE — shot helpers: lights, figures, cameras, transitions, clocks.
// ============================================================================
'use strict';
const B = i => i * BAR;                 // bar start (0-based bar index), exact on the music's grid
const HB = (i, h) => i * BAR + h * BAR / 2;
const LT = {   // rig light rigs
    torch: { x: -0.6, warm: '#ffb060', rim: '#ffc080', k: 1.0, cool: '#160818' },
    torchR: { x: 0.6, warm: '#ffb060', rim: '#ffc080', k: 1.0, cool: '#160818' },
    moon: { x: 0.55, warm: '#a8b4ff', rim: '#c8d2ff', k: 0.75, cool: '#0a0a22' },
    gold: { x: 0.6, warm: '#ffd08a', rim: '#ffe2a8', k: 1.0, cool: '#2a1420' },
    goldL: { x: -0.6, warm: '#ffd08a', rim: '#ffe2a8', k: 1.0, cool: '#2a1420' },
    candle: { x: -0.5, warm: '#ffc27a', rim: '#ffd8a0', k: 1.0, cool: '#14081a' },
    ghost: { x: 0.0, warm: '#b8a8ff', rim: '#d8ccff', k: 0.9, cool: '#0c0620' },
    dusk: { x: -0.65, warm: '#ff9a60', rim: '#ffb080', k: 1.0, cool: '#1a0a20' },
    blood: { x: 0.6, warm: '#ff7a50', rim: '#ff9a70', k: 1.0, cool: '#1a040c' },
};
// a lit figure with a ground shadow
const MG_V2 = ['mlamba', 'queen', 'king', 'officer', 'foreign'];
function person(ctx, ch, poseFn, t, o = {}) {
    const p0 = poseFn(t);
    if (MG_V2.includes(ch.costume) && !(p0.kneel > 0.05) && !o.v1) { mgPerson(ctx, ch, poseFn, t, o); return; }
    if (o.shadow !== false) { ctx.save(); ctx.translate(p0.x, p0.y); ctx.scale(1, 0.18); ctx.fillStyle = rg(ctx, 0, 0, 0, 130 * p0.s, [[0, `rgba(0,0,0,${o.shA ?? 0.45})`], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(-140 * p0.s, -140 * p0.s, 280 * p0.s, 280 * p0.s); ctx.restore(); }
    fig(ctx, ch, poseFn, t);
}
// dancer pose function factory (persona cached)
const _PERS = {};
function pers(seed, o = {}) { const k = seed + JSON.stringify(o); return _PERS[k] || (_PERS[k] = persona(seed, o)); }
const V2_STYLE = { tremble: 'tremble', wings: 'wings', possessed: 'possessed', stamp: 'stamp', carry: 'march', vArms: 'possessed', pump: 'stamp', clap: 'clap', whirl: 'whirl', spin: 'whirl', groove: 'sway', sway: 'sway' };
const V2_MIX = ['stamp', 'possessed', 'wings', 'stamp', 'clap', 'whirl', 'possessed', 'sway'];
function D(seed, x, y, s, light, o = {}) {
    if (!o.v1 && (!o.move || V2_STYLE[o.move])) {
        const st = o.move ? V2_STYLE[o.move] : null;
        let styles = null;
        if (!st) { const ph = BAR * 2, r0 = Math.floor(hash(seed * 1.7) * 8); styles = []; for (let i = 0; i < 40; i++) styles.push([i * ph - 0.001, V2_MIX[(r0 + i * 3 + Math.floor(hash(seed + i) * 2)) % V2_MIX.length]]); }
        return dz(seed, Object.assign({}, o, { style: st, styles, x, y, s, light, carry: o.move === 'carry', k: o.k ?? 1, emo: o.emo ?? (st === 'tremble' ? 'fear' : 'frenzy'), emoK: o.emoK ?? 0.7 }));
    }
    const P0 = pers(seed, o.persona || { moveset: o.moveset || 'possess' });
    return tt => dancer(tt, P0, Object.assign({ x: typeof x === 'function' ? x(tt) : x, y, s, light }, o));
}
function I(seed, x, y, s, light, o = {}) {      // idle listener / spectator
    const P0 = pers(seed, { moveset: 'watcher' });
    return tt => { const p = idle(tt, P0, Object.assign({ x, y, s, light }, o)); if (o.over) Object.assign(p, typeof o.over === 'function' ? o.over(tt, p) : o.over); return p; };
}
// a walking figure (feet planted on the given step grid)
function Wk(seed, X, y, s, light, o = {}) {
    const P0 = pers(seed, { moveset: 'crowd' });
    return tt => { const p = walker(tt, P0, Object.assign({ X, y, s, light, step: BEAT }, o)); if (o.over) Object.assign(p, typeof o.over === 'function' ? o.over(tt, p) : o.over); return p; };
}
// camera keyframes with a beat feel
function cam(keys, tl, t, o = {}) {
    const c = camAt(tl, keys);
    const k = decayFrom('kick', t, 0.09) * (o.kick ?? 0.006), hit = Math.max(decayFrom('crash', t, 0.3), decayFrom('impact', t, 0.35)) * (o.punch ?? 0.03);
    const d = drift(t, o.drift ?? 4, o.seed ?? 3);
    return { x: c.x + d.x, y: c.y + d.y, z: c.z * (1 + k + hit), r: c.r || 0 };
}
// whip-pan transition helper: during [tc - len, tc] the outgoing shot blurs sideways (drawn by the shot itself)
function whipIn(ctx, tl, len = 0.12, dir = 1) {       // incoming: a short smear at the start of a shot
    const a = 1 - clamp(tl / len); if (a <= 0) return;
    const c = pooled('whip', W, H), x = c.getContext('2d'); x.drawImage(ctx.canvas, 0, 0);
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 0.5 * a;
    for (let i = 1; i <= 4; i++) ctx.drawImage(c, dir * i * 30 * a, 0);
    ctx.restore();
}
// light leak / flash on impacts (kept soft: no strobing)
function impactBloom(ctx, t, te, color = '#ffd8a0', a = 0.35, len = 0.35) {
    const u = (t - te) / len; if (u < 0 || u > 1) return;
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = a * Math.pow(1 - u, 2);
    ctx.fillStyle = color; ctx.fillRect(0, 0, W, H); ctx.restore();
}
// letterbox-free vignette + colour wash used by shots
function wash(ctx, color, a, mode = 'soft-light') { grade(ctx, color, a, mode); }
// a soft foreground blur layer: draws fn at low resolution (depth of field)
function fgSoft(ctx, k, key, fn) { soft(ctx, key, k, fn); }
// embers / dust drifting in the air
function airMotes(ctx, t, n, color = '#ffb060', a = 0.6, seed = 5, region = [0, 0, W, H], up = 1) {
    const r = rngFrom(seed);
    for (let i = 0; i < n; i++) {
        const sp = 20 + r() * 50, ph = r();
        const x = region[0] + ((r() * region[2] + Math.sin(t * (0.5 + r()) + i) * 30) % region[2]);
        const y = region[1] + region[3] - (((t * sp * up / region[3]) + ph) % 1) * region[3];
        const s = 1 + r() * 2.5, tw = 0.5 + 0.5 * Math.sin(t * 6 + i * 2.1);
        ctx.fillStyle = col(color, a * tw); ellipse(ctx, x, y, s, s); ctx.fill();
    }
}
// the grade per world: ghost (blue-violet), torch (amber), blood (red)
const GRADES = {
    night: 'rgba(60,40,120,0.18)', torch: 'rgba(120,60,20,0.14)', gold: 'rgba(140,90,30,0.14)', blood: 'rgba(130,20,30,0.16)', ghost: 'rgba(80,60,160,0.2)', interior: 'rgba(120,50,30,0.14)',
};
// the shot that starts exactly at time a (used to resume a shot after an insert)
function findShotAt(a) { return SHOTS.find(s => Math.abs(s.a - a) < 1e-6); }
