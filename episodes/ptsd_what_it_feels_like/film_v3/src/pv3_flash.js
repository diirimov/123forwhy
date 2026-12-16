// ============================================================================
// PTSD V3 · 22.154-36.923 s: THE FLASHBACK (bars 13-20 of "The Haunted Dance": the drop, hook A, then hook B).
// The visual and musical peak. Out of the pupil's gold flash into the one warm memory, then the present starts to pull
// him back through small things, each one a match cut into the war (see STORYBOARD_V3.md):
//   F1  22.154  DROP       dusk at camp, gold light: sharing a canteen; the friend's story; on the long hook note
//                          (23.077) the soldier chokes on his water laughing; the friend laughs, head back
//   F2  24.000  bar 13     closer: both laughing faces; the shove on the clap (24.462); heads back on the long note
//                          (24.692); they lean together, shoulders shaking on the kicks
//   F3  25.846  bar 14     THE PRESENT: the birthday candles, close, flames swaying in a draught
//   F4  26.769  b3         MATCH CUT: the same seven flames become fires along the street at night
//   F5  27.692  bar 15     confetti drifting down past his still face at the party, in slow motion
//   F6  28.615  b3         MATCH CUT: the same drifting pieces become ash over the young soldier's face
//   F7  29.538  bar 16     hook B: the red ribbon of the broken balloon curls across the tablecloth
//   F8  30.462  b3         MATCH CUT: the friend's red wristband on his swinging wrist; we follow him into the dust
//   F9  31.385  bar 17     the beat-cut run: the guests clap | the street burns | firelight on the father's face in the
//                          room | Mia laughing ...
//   F10 33.231  bar 18     MATCH CUT: ... the friend's face in the same place: the last look back, gold rim light, his
//                          hand raised; the dust closes over him
//   F11 35.077  bar 19     the two hands in the dust as at 11.5 s, gold now -> MATCH CUT on 36.000: Mia's small hand
//                          reaching toward her father's fist on the tablecloth, where the friend's hand lay; hold
// No weapons, flags, insignia, injuries or blood. Every frame a pure function of t.
// ============================================================================
'use strict';
const PV3F_T = { a: PT_BAR(12), cu: PT_BAR(13), cake: PT_BAR(14), fire: PT_BB(14, 2), conf: PT_BAR(15), ash: PT_BB(15, 2), ribbon: PT_BAR(16), band: PT_BB(16, 2),
    run: PT_BAR(17), r2: PT_BB(17, 1), r3: PT_BB(17, 2), r4: PT_BB(17, 3), look: PT_BAR(18), hand: PT_BAR(19), mia: PT_BB(19, 2), end: PT_BAR(20) };
const pv3fSt = (x, a, b) => smooth(clamp((x - a) / (b - a)));
const pv3fEvT = ln => (BM.events[ln] || []).map(e => typeof e === 'number' ? e : e.t).sort((a, b) => a - b);
const PV3F_KICK = pv3fEvT('kick'), PV3F_CLAP = pv3fEvT('clap'), PV3F_LEAD = (BM.events.lead || []).filter(e => typeof e === 'object').slice().sort((a, b) => a.t - b.t);
// an envelope that rises on every event of a list (attack atk, decay rel), each weighted by w(e)
function pv3fEnv(list, t, atk = 0.03, rel = 0.25, w) { let s = 0; for (const e of list) { const x = typeof e === 'number' ? e : e.t, d = t - x; if (d < 0) break; if (d > rel * 7) continue; s += (w ? w(e) : 1) * (1 - Math.exp(-d / atk)) * Math.exp(-d / rel); } return s; }
// the laugh: every hook note is a peal, the long notes the big ones
function pv3fLaugh(t, t0, t1) { return clamp(pv3fEnv(PV3F_LEAD.filter(e => e.t >= t0 - 0.01 && e.t < t1), t, 0.035, 0.22, e => 0.45 + 0.9 * clamp(e.d / 0.6)), 0, 1.4); }
// shoulders bounce on the kicks (and a little on the off-beat 8ths while laughing)
function pv3fBounce(t, k = 1) { return k * (pv3fEnv(PV3F_KICK, t, 0.02, 0.09) + 0.5 * pv3fEnv(PV3F_KICK.map(x => x + BM.beat / 2), t, 0.02, 0.07)); }
// light rigs: dusk gold (the warm memory), the low sun behind the last look, firelight on the father in the room
const PV3F_LT = {
    goldL: { x: 0.55, key: '#ffd59c', amb: '#4a2a24', rim: '#fff0c4', rimK: 1.8, k: 1.04 },
    goldR: { x: -0.55, key: '#ffd59c', amb: '#4a2a24', rim: '#fff0c4', rimK: 1.45, k: 1.02 },
    sunset: { x: 0.35, key: '#f6c290', amb: '#3c2620', rim: '#ffe7b8', rimK: 2.1, k: 0.9 },
    fireOnDad: { x: -0.6, key: '#ff9a52', amb: '#141c2c', rim: '#ffb46a', rimK: 1.3, k: 1.04 },
    ash: { x: 0.45, key: '#e8d8c0', amb: '#2c2622', rim: '#ffd8a8', rimK: 1.0, k: 0.94 },
};
// a short light/colour bridge across a match cut: the light of the outgoing image held over the first frames of the next
function pv3fBridge(ctx, lt, pts, colr, k = 1, dur = 0.05) {
    if (lt > dur || lt < 0) return; const u = 1 - lt / dur;
    for (const p of pts) glow(ctx, p[0], p[1], (p[2] || 120) * (1 + 0.6 * (1 - u)), colr, 0.5 * k * u);
}

// ============================================================================ THE CAMP AT DUSK (F1, F2)
// a quiet corner behind a sandbag wall: a broken brick wall with a lantern on a nail, a washing line with a shirt, the
// corner of a canvas tent, crates, a jacket thrown over the sandbags, distant hills under a gold sky with long clouds
const PV3F_SUN = { x: 850, y: 880 };
function pv3fCloud(ctx, x, y, w, h, top, bot, a) {
    ctx.save(); ctx.translate(x, y); ctx.scale(w / 200, h / 60);
    const r = rngFrom(Math.round(x * 7 + y)); ctx.globalAlpha = a;
    for (let i = 0; i < 9; i++) { const px = -170 + 340 * (i / 8) + (r() - 0.5) * 30, py = (r() - 0.5) * 16 - 6 * Math.sin(i / 8 * Math.PI), rx = 46 + 40 * r(), ry = 18 + 14 * r();
        ctx.fillStyle = lg(ctx, 0, py - ry, 0, py + ry, [[0, top], [0.62, top], [1, bot]]); ctx.beginPath(); ctx.ellipse(px, py, rx, ry, 0, 0, TAU); ctx.fill(); }
    ctx.restore();
}
function pv3fCampSky(ctx, t) {
    ctx.fillStyle = lg(ctx, 0, -300, 0, 980, [[0, '#4e3f68'], [0.28, '#8a5a74'], [0.52, '#d4826a'], [0.74, '#f6b072'], [0.9, '#ffd598'], [1, '#ffe6b4']]); ctx.fillRect(-400, -300, 1900, 1300);
    // the sun, low between them, softened by haze
    glow(ctx, PV3F_SUN.x, PV3F_SUN.y, 760, '#ffb060', 0.55); glow(ctx, PV3F_SUN.x, PV3F_SUN.y, 300, '#ffe0a0', 0.7); glow(ctx, PV3F_SUN.x, PV3F_SUN.y, 90, '#fff6dc', 0.95);
    ctx.fillStyle = '#fff4d8'; ctx.beginPath(); ctx.arc(PV3F_SUN.x, PV3F_SUN.y, 46, 0, TAU); ctx.fill();
    // long clouds, lit gold from below, drifting slowly
    const C = [[-120, 120, 520, 70, 0.9], [420, 70, 380, 52, 0.85], [880, 160, 460, 66, 0.9], [120, 330, 420, 50, 0.8], [700, 380, 380, 44, 0.75], [-60, 520, 360, 36, 0.7], [960, 560, 300, 34, 0.7], [330, 610, 260, 26, 0.55]];
    C.forEach(([x, y, w, h, a], i) => { const dx = ((x + t * (6 + 3 * (i % 3)) + 400) % 1900) - 400, u = clamp((y - 60) / 600);
        pv3fCloud(ctx, dx, y, w, h, ttHex(mix('#8a5a78', '#ffb27a', u)), ttHex(mix('#ffb48a', '#fff0c0', u)), a); });
    // a few birds far off, gliding home
    ctx.strokeStyle = 'rgba(70,40,50,0.55)'; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
    for (let i = 0; i < 5; i++) { const bx = 700 + 150 * hash(i * 3.1) + t * (14 + 4 * i) - 300, by = 250 + 90 * hash(i * 5.7) + 6 * Math.sin(t * 2 + i), f = Math.sin(t * (6 + i) + i * 2) * 5, s = 7 + 4 * hash(i);
        ctx.beginPath(); ctx.moveTo(bx - s, by - f * 0.6); ctx.quadraticCurveTo(bx - s * 0.4, by - 4 - f, bx, by); ctx.quadraticCurveTo(bx + s * 0.4, by - 4 - f, bx + s, by - f * 0.6); ctx.stroke(); }
}
function pv3fHills(ctx, t) {
    const ridge = (y0, amp, seed, c0, c1, trees) => { ctx.beginPath(); ctx.moveTo(-400, 1300); const r = rngFrom(seed);
        for (let x = -400; x <= 1500; x += 30) { const y = y0 - amp * (0.55 * fbm(x * 0.0021 + seed, seed) + 0.45 * fbm(x * 0.006 + seed * 2, seed + 1)); ctx.lineTo(x, y); }
        ctx.lineTo(1500, 1300); ctx.closePath(); ctx.fillStyle = lg(ctx, 0, y0 - amp, 0, y0 + 120, [[0, c0], [1, c1]]); ctx.fill();
        if (trees) { ctx.fillStyle = c0; for (let i = 0; i < trees; i++) { const x = -300 + 1700 * r(), y = y0 - amp * (0.55 * fbm(x * 0.0021 + seed, seed) + 0.45 * fbm(x * 0.006 + seed * 2, seed + 1)) + 4, h = 18 + 22 * r();
            ctx.beginPath(); ctx.ellipse(x, y - h * 0.6, h * 0.32, h * 0.6, 0, 0, TAU); ctx.fill(); ctx.fillRect(x - 1.5, y - h * 0.2, 3, h * 0.3); } } };
    ridge(800, 120, 3, '#c98e86', '#e8b090', 0);
    ridge(842, 100, 7, '#9c6a6c', '#c08a7c', 14);
    ridge(890, 70, 11, '#6e4a50', '#8a5e5a', 22);
    // haze in the valley, catching the sun
    ctx.fillStyle = lg(ctx, 0, 760, 0, 940, [[0, 'rgba(255,214,160,0)'], [0.6, 'rgba(255,214,160,0.35)'], [1, 'rgba(255,214,160,0.1)']]); ctx.fillRect(-400, 760, 1900, 180);
}
// the camp behind the wall: tent corner (right), the broken brick wall (left) with a lantern, a washing line between them
function pv3fCampMid(ctx, t) {
    const ink = '#3a2418', sway = Math.sin(t * 1.3) * 0.5 + Math.sin(t * 2.9) * 0.25;
    // the tent (right): an A-frame of faded canvas, its door flap tied back, guy ropes
    ctx.save(); ctx.lineJoin = 'round'; ctx.save(); ctx.translate(250, 60);
    ctx.fillStyle = lg(ctx, 860, 560, 1200, 560, [[0, '#a8916a'], [1, '#6c5a40']]); ctx.beginPath(); ctx.moveTo(800, 980); ctx.lineTo(1010, 560); ctx.lineTo(1400, 560); ctx.lineTo(1400, 980); ctx.closePath(); ctx.fill();
    ctx.fillStyle = lg(ctx, 760, 560, 1010, 980, [[0, '#d8bf8c'], [1, '#9a8258']]); ctx.beginPath(); ctx.moveTo(1010, 560); ctx.lineTo(800, 980); ctx.lineTo(1150, 980); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#4a3624'; ctx.beginPath(); ctx.moveTo(1010, 600); ctx.lineTo(930, 980); ctx.lineTo(1080, 980); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,190,110,0.35)'; ctx.beginPath(); ctx.moveTo(1010, 640); ctx.lineTo(970, 980); ctx.lineTo(1050, 980); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#b8a070'; ctx.beginPath(); ctx.moveTo(1010, 600); ctx.quadraticCurveTo(960, 760, 900, 980); ctx.lineTo(940, 980); ctx.quadraticCurveTo(975, 780, 1010, 640); ctx.fill();
    ctx.strokeStyle = ink; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(800, 980); ctx.lineTo(1010, 560); ctx.lineTo(1400, 560); ctx.stroke();
    ctx.strokeStyle = 'rgba(70,50,30,0.6)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(1010, 560); ctx.lineTo(720, 900); ctx.moveTo(1100, 560); ctx.lineTo(1220, 420); ctx.stroke(); ctx.restore();
    // the broken brick wall (left): ragged top, a few missing bricks, a nail with a lantern glowing
    ctx.fillStyle = lg(ctx, -100, 0, 260, 0, [[0, '#6a4232'], [1, '#93604a']]); ctx.beginPath(); ctx.moveTo(-120, 1100); ctx.lineTo(-120, 330); ctx.lineTo(30, 330); ctx.lineTo(40, 380); ctx.lineTo(110, 380); ctx.lineTo(120, 450); ctx.lineTo(190, 452); ctx.lineTo(200, 560); ctx.lineTo(240, 566); ctx.lineTo(250, 700); ctx.lineTo(282, 706); ctx.lineTo(290, 1100); ctx.closePath(); ctx.fill();
    ctx.save(); ctx.clip(); const r = rngFrom(12);
    for (let row = 0; row < 26; row++) { const y = 330 + row * 30; for (let k = -2; k < 8; k++) { const x = -120 + k * 64 + (row % 2) * 32;
        ctx.fillStyle = col(mix('#a86c52', '#6a3e2e', r() * 0.6), 0.9); ctx.fillRect(x + 3, y + 3, 58, 24); ctx.fillStyle = 'rgba(255,210,160,0.18)'; ctx.fillRect(x + 3, y + 3, 58, 4); } }
    ctx.fillStyle = 'rgba(30,14,10,0.55)'; ctx.fillRect(60, 610, 64, 26); ctx.fillRect(-10, 790, 60, 26);
    ctx.fillStyle = lg(ctx, 0, 0, 290, 0, [[0, 'rgba(40,18,14,0.5)'], [0.7, 'rgba(40,18,14,0)'], [1, 'rgba(255,190,120,0.25)']]); ctx.fillRect(-120, 300, 420, 820);
    ctx.restore();
    // the washing line from the wall to the tent pole: a shirt and a pair of socks, moving in the evening air
    const p0 = [200, 470], p1 = [1260, 500], sag = 70, lineY = x => { const u = (x - p0[0]) / (p1[0] - p0[0]); return lerp(p0[1], p1[1], u) + sag * 4 * u * (1 - u); };
    ctx.strokeStyle = 'rgba(60,40,30,0.75)'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.quadraticCurveTo((p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2 + sag * 2, p1[0], p1[1]); ctx.stroke();
    const hang = (x, w, h, c, kind) => { const y = lineY(x), sw = sway * (kind ? 6 : 4); ctx.save(); ctx.translate(x, y); ctx.transform(1, 0, sw * 0.004, 1, 0, 0);
        ctx.fillStyle = c; ctx.strokeStyle = ink; ctx.lineWidth = 2.5; ctx.beginPath();
        if (kind === 'shirt') { ctx.moveTo(-w / 2, 0); ctx.lineTo(w / 2, 0); ctx.lineTo(w / 2 + 28, 34); ctx.lineTo(w / 2 + 12, 52); ctx.lineTo(w / 2, 40); ctx.lineTo(w / 2 + sw, h); ctx.lineTo(-w / 2 + sw, h); ctx.lineTo(-w / 2, 40); ctx.lineTo(-w / 2 - 12, 52); ctx.lineTo(-w / 2 - 28, 34); ctx.closePath(); }
        else { ctx.moveTo(-w / 2, 0); ctx.lineTo(w / 2, 0); ctx.lineTo(w / 2 + sw, h * 0.7); ctx.quadraticCurveTo(w / 2 + sw + 20, h, w / 2 + sw - 6, h); ctx.lineTo(-w / 2 + sw, h * 0.9); ctx.closePath(); }
        ctx.fill(); ctx.stroke(); ctx.fillStyle = 'rgba(40,20,10,0.22)'; ctx.fillRect(-w / 2, h * 0.55, w + 30, h); ctx.fillStyle = '#d8c8a8'; ctx.fillRect(-4, -6, 8, 12); ctx.restore(); };
    hang(520, 120, 150, '#c9c2a8', 'shirt'); hang(690, 30, 70, '#7a7460'); hang(735, 30, 66, '#7a7460');
    ctx.restore();
    // the lantern on its nail (left wall): a warm practical
    const lx = 150, ly = 520 + 2 * sway; ctx.strokeStyle = ink; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(150, 486); ctx.lineTo(lx, ly - 30); ctx.stroke();
    ctx.fillStyle = '#3a2c20'; ctx.fillRect(lx - 16, ly - 30, 32, 8); ctx.fillRect(lx - 14, ly + 26, 28, 8);
    ctx.fillStyle = 'rgba(255,214,140,0.9)'; ctx.beginPath(); ctx.ellipse(lx, ly, 13, 24, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = '#3a2c20'; ctx.lineWidth = 2.5; ctx.stroke();
    glow(ctx, lx, ly, 120, '#ffb860', 0.5 * bd2Flick(t, 9, 0.8)); glow(ctx, lx, ly, 34, '#fff2c8', 0.8);
}
// the sandbag wall behind them (top at y ~ wallY): rows of filled bags, sun on their tops, a jacket thrown over them
function pv3fSandbags(ctx, t, wallY, o = {}) {
    const r = rngFrom(31), ink = '#3a2618';
    for (let row = 0; row < 5; row++) { const y = wallY + row * 70; for (let k = -1; k < 9; k++) { const x = -160 + k * 170 + (row % 2) * 85 + (r() - 0.5) * 14, w = 172 + 10 * r(), h = 78 + 6 * r(), c = mix('#b8a07a', '#8c7656', r() * 0.6);
        ctx.save(); ctx.translate(x, y); ctx.rotate((r() - 0.5) * 0.05);
        ctx.fillStyle = ink; ctx.beginPath(); ctx.ellipse(0, 0, w / 2 + 3, h / 2 + 3, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = lg(ctx, 0, -h / 2, 0, h / 2, [[0, col(mix(c, [255, 220, 170], 0.45))], [0.35, col(c)], [1, col(mix(c, [40, 24, 16], 0.55))]]); ctx.beginPath(); ctx.ellipse(0, 0, w / 2, h / 2, 0, 0, TAU); ctx.fill();
        ctx.strokeStyle = col(mix(c, [40, 24, 16], 0.5), 0.5); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-w * 0.36, -h * 0.1); ctx.quadraticCurveTo(0, h * 0.12, w * 0.36, -h * 0.06); ctx.stroke();
        ctx.fillStyle = 'rgba(255,230,180,0.25)'; ctx.beginPath(); ctx.ellipse(-w * 0.1, -h * 0.28, w * 0.3, h * 0.1, 0, 0, TAU); ctx.fill();
        ctx.restore(); } }
    // the jacket thrown over the bags (right): olive, a sleeve hanging down, a chest pocket flap
    if (o.jacket !== false) { const jx = o.jx ?? 900, jy = wallY - 30; ctx.save(); ctx.lineJoin = 'round'; ctx.strokeStyle = ink; ctx.lineWidth = 4;
        ctx.fillStyle = lg(ctx, 0, jy - 30, 0, jy + 200, [[0, '#8e9a6c'], [1, '#4a5236']]); ctx.beginPath(); ctx.moveTo(jx - 150, jy + 10); ctx.quadraticCurveTo(jx - 60, jy - 40, jx + 60, jy - 26); ctx.quadraticCurveTo(jx + 170, jy - 20, jx + 220, jy + 30); ctx.lineTo(jx + 200, jy + 150); ctx.quadraticCurveTo(jx + 60, jy + 120, jx - 40, jy + 160); ctx.lineTo(jx - 150, jy + 120); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = lg(ctx, 0, jy, 0, jy + 260, [[0, '#7a8660'], [1, '#3e462c']]); ctx.beginPath(); ctx.moveTo(jx - 120, jy + 60); ctx.quadraticCurveTo(jx - 150, jy + 170, jx - 128, jy + 270); ctx.lineTo(jx - 70, jy + 272); ctx.quadraticCurveTo(jx - 80, jy + 160, jx - 50, jy + 80); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = 'rgba(40,44,24,0.6)'; ctx.lineWidth = 3; ctx.strokeRect(jx + 40, jy + 10, 70, 50); ctx.beginPath(); ctx.moveTo(jx - 90, jy + 20); ctx.quadraticCurveTo(jx, jy + 50, jx + 160, jy + 40); ctx.stroke();
        ctx.fillStyle = 'rgba(255,220,160,0.28)'; ctx.beginPath(); ctx.ellipse(jx + 20, jy - 22, 120, 12, -0.05, 0, TAU); ctx.fill(); ctx.restore(); }
    // a tin mug on the bags (left) and a deck of cards fanned beside it
    if (o.mug !== false) { const mx = o.mx ?? 120, my = wallY - 44; ctx.save(); ctx.strokeStyle = ink; ctx.lineWidth = 3;
        pv3fPot(ctx, mx, my + 8, 0.9);
        for (let i = 0; i < 4; i++) { ctx.save(); ctx.translate(mx + 90 + i * 10, my + 4); ctx.rotate(-0.5 + i * 0.22); ctx.fillStyle = '#f2ead6'; ctx.fillRect(-14, -40, 28, 40); ctx.strokeStyle = 'rgba(60,40,30,0.7)'; ctx.lineWidth = 1.5; ctx.strokeRect(-14, -40, 28, 40);
            ctx.fillStyle = i % 2 ? '#b83a30' : '#2a2a2a'; ctx.beginPath(); ctx.arc(0, -22, 4, 0, TAU); ctx.fill(); ctx.restore(); }
        ctx.restore(); }
}
// the whole camp behind a shot: sky and hills (far, soft), the camp (soft), the sandbags (near the subjects)
function pv3fCampBack(ctx, cam, t, o = {}) {
    soft(ctx, 'pv3fsky' + (o.key || ''), o.blurFar ?? 3, x => layer(x, cam, o.dFar ?? 0.25, () => { x.save(); x.translate(540, 900); x.scale(o.scFar ?? 1, o.scFar ?? 1); x.translate(-540 + (o.dxFar || 0), -900 + (o.dyFar || 0)); pv3fCampSky(x, t); pv3fHills(x, t); x.restore(); }));
    soft(ctx, 'pv3fmid' + (o.key || ''), o.blurMid ?? 2.5, x => layer(x, cam, o.dMid ?? 0.5, () => { x.save(); x.translate(540, 900); x.scale(o.scMid ?? 1, o.scMid ?? 1); x.translate(-540 + (o.dxMid || 0), -900 + (o.dyMid || 0)); pv3fCampMid(x, t); x.restore(); }));
    const bag = x => layer(x, cam, o.dBag ?? 0.8, () => { x.save(); x.translate(540, 900); x.scale(o.scBag ?? 1, o.scBag ?? 1); x.translate(-540, -900); pv3fSandbags(x, t, o.wallY ?? 960, o); x.restore(); });
    if ((o.blurBag || 0) > 1) soft(ctx, 'pv3fbag' + (o.key || ''), o.blurBag, bag); else bag(ctx);
}
// dust motes in the sunlight (gold specks drifting up slowly)
function pv3fMotes(ctx, t, o = {}) {
    const n = o.n ?? 40, A = o.area || [0, 0, W, H]; ctx.save();
    for (let i = 0; i < n; i++) { const h1 = hash(i * 3.7 + (o.seed || 1)), h2 = hash(i * 7.3 + 2), h3 = hash(i * 1.9 + 5), x = A[0] + ((h1 * A[2] + 18 * Math.sin(t * 0.4 + i) + t * 8 * (h3 - 0.5)) % A[2] + A[2]) % A[2], y = A[1] + ((h2 * A[3] - t * (6 + 10 * h3)) % A[3] + A[3]) % A[3];
        const tw = 0.5 + 0.5 * Math.sin(t * (1 + 2 * h3) + i), s = 1.4 + 2.6 * h3; ctx.fillStyle = `rgba(255,${200 + Math.round(40 * h1)},150,${(o.a ?? 0.45) * tw})`; ctx.beginPath(); ctx.arc(x, y, s, 0, TAU); ctx.fill(); }
    ctx.restore();
}

// ---------------------------------------------------------------- an enamel camp mug (white, a blue rim, a few chips) and its pot
// (x, y) = the middle of the mug's body, rot, s; o.tilt 0..1 = the liquid surface seen more from above; o.fill
function pv3fMug(ctx, x, y, s, rot, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    const ink = '#2a1c14', w = 52, h = 58, ry = 12 + 8 * (o.tilt ?? 0.3);
    // the handle (screen left, where the fingers are)
    ctx.strokeStyle = ink; ctx.lineWidth = 17; ctx.beginPath(); ctx.moveTo(-w + 4, -h * 0.55); ctx.bezierCurveTo(-w - 42, -h * 0.6, -w - 40, h * 0.45, -w + 4, h * 0.4); ctx.stroke();
    ctx.strokeStyle = '#e8e4da'; ctx.lineWidth = 10; ctx.stroke();
    // body
    ctx.fillStyle = ink; ctx.beginPath(); ctx.moveTo(-w - 3, -h); ctx.lineTo(-w * 0.93 - 3, h); ctx.ellipse(0, h, w * 0.93 + 3, ry * 0.8 + 3, 0, Math.PI, 0, true); ctx.lineTo(w + 3, -h); ctx.closePath(); ctx.fill();
    ctx.fillStyle = lg(ctx, -w, 0, w, 0, [[0, '#a8a49a'], [0.3, '#f6f2ea'], [0.55, '#e6e2d8'], [1, '#8c887e']]); ctx.beginPath(); ctx.moveTo(-w, -h); ctx.lineTo(-w * 0.93, h); ctx.ellipse(0, h, w * 0.93, ry * 0.8, 0, Math.PI, 0, true); ctx.lineTo(w, -h); ctx.closePath(); ctx.fill();
    // the blue rim band and a blue base line, chips of black enamel
    ctx.fillStyle = '#2c4a7a'; ctx.beginPath(); ctx.moveTo(-w, -h); ctx.lineTo(-w, -h + 10); ctx.ellipse(0, -h + 10, w, ry, 0, Math.PI, 0, true); ctx.lineTo(w, -h); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(30,24,20,0.8)'; for (const [cx, cy, r] of [[-26, 14, 4], [18, -20, 3], [30, 30, 5], [-8, 40, 2.5]]) { ctx.beginPath(); ctx.ellipse(cx, cy, r, r * 0.8, 0, 0, TAU); ctx.fill(); }
    // the open top: rim, inside, the drink
    ctx.fillStyle = ink; ctx.beginPath(); ctx.ellipse(0, -h, w + 3, ry + 3, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#2c4a7a'; ctx.beginPath(); ctx.ellipse(0, -h, w, ry, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#d8d4ca'; ctx.beginPath(); ctx.ellipse(0, -h + 1.5, w - 5, ry - 3, 0, 0, TAU); ctx.fill();
    if ((o.fill ?? 0.7) > 0) { ctx.fillStyle = o.drink || '#5a3420'; ctx.beginPath(); ctx.ellipse(0, -h + 6, w - 8, Math.max(2, ry - 6), 0, 0, TAU); ctx.fill(); ctx.fillStyle = 'rgba(255,220,170,0.35)'; ctx.beginPath(); ctx.ellipse(-12, -h + 4, 14, 3, 0, 0, TAU); ctx.fill(); }
    ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.fillRect(-w * 0.55, -h + 18, 8, h * 1.5);
    ctx.restore();
}
function pv3fPot(ctx, x, y, s) {   // a blue enamel coffee pot on the sandbags
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineJoin = 'round'; const ink = '#2a1c14';
    ctx.strokeStyle = ink; ctx.lineWidth = 5; ctx.fillStyle = lg(ctx, -46, 0, 46, 0, [[0, '#1e3456'], [0.35, '#4a6ea4'], [1, '#18283e']]);
    ctx.beginPath(); ctx.moveTo(-30, -96); ctx.lineTo(-46, 0); ctx.quadraticCurveTo(0, 12, 46, 0); ctx.lineTo(30, -96); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-44, -20); ctx.lineTo(-78, -78); ctx.lineTo(-70, -84); ctx.lineTo(-38, -50); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(34, -80); ctx.quadraticCurveTo(70, -60, 40, -18); ctx.stroke();
    ctx.lineWidth = 5; ctx.fillStyle = '#d8d6ce'; ctx.beginPath(); ctx.ellipse(0, -98, 32, 9, 0, 0, TAU); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#2a2a2a'; ctx.beginPath(); ctx.arc(0, -110, 8, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.fillRect(-26, -84, 7, 70);
    // a thin curl of steam
    ctx.restore();
}
// water spraying out of his mouth when he chokes: drops and a fine mist along dir, from (x, y), age a (s)
function pv3fSpray(ctx, x, y, a, dir = -0.4, k = 1) {
    if (a <= 0 || a > 0.9) return; ctx.save();
    for (let i = 0; i < 34; i++) { const h1 = hash(i * 2.3 + 1), h2 = hash(i * 4.1 + 2), d0 = 0.05 * h1, tt = a - d0; if (tt <= 0) continue;
        const ang = dir + (h2 - 0.5) * 1.1, v = 520 + 620 * h1, px = x + Math.cos(ang) * v * tt, py = y + Math.sin(ang) * v * tt + 0.5 * 2400 * tt * tt, s = (1.5 + 4.5 * h2) * (1 - 0.4 * tt);
        const al = k * clamp(1 - tt / 0.7) * 0.85; ctx.fillStyle = `rgba(236,246,255,${al})`; ctx.beginPath(); ctx.ellipse(px, py, s, s * 1.25, ang, 0, TAU); ctx.fill();
        ctx.fillStyle = `rgba(255,236,190,${al * 0.8})`; ctx.beginPath(); ctx.arc(px - s * 0.3, py - s * 0.3, s * 0.4, 0, TAU); ctx.fill(); }
    glow(ctx, x + Math.cos(dir) * 70 * a, y + Math.sin(dir) * 70 * a, 80 + 120 * a, '#f4f0e8', 0.25 * k * clamp(1 - a / 0.6));
    ctx.restore();
}

// ---------------------------------------------------------------- the two of them, his arm round the soldier (pwDuo), at any scale
// o = { sx, sy, ss (the soldier's notch and scale), fx, fy, fs (the friend's), es, ef, sol, fri (extra figure options), lift, press, Lt }
function pv3fPair(ctx, t, o) {
    const A = Object.assign({ x: o.sx, y: o.sy, s: o.ss }, o.sol || {}), B = Object.assign({ x: o.fx, y: o.fy, s: o.fs }, o.fri || {});
    return pwDuo(ctx, t, { Lt: o.Lt || PV3F_LT.goldL, sol: A, fri: B, es: o.es, ef: o.ef, press: o.press ?? 0.35, lift: o.lift || 0 });
}
// the mouth of a stFig head in torso units (for props at the lips): follows the head offset, the roll, the yaw and the pitch
function pv3fMouth(ex, hd = {}, twist = 0) { const roll = ex.roll || 0, yaw = ex.yaw || 0, pitch = ex.pitch || 0; return [twist * 24 + (hd.dx || 0) + roll * 70 + yaw * 40 + yaw * 70 - roll * 140, -300 + (hd.dy || 0) + Math.abs(roll) * 10 + 152 + pitch * 40]; }
// the soldier's far hand holding the enamel mug in front of his chest; u 0..1 raises it a little, yank jerks it forward (it slops)
function pv3fMugArm(u, yank, t) {
    return { hand: [lerp(-190, -150, u) + 40 * yank, lerp(360, 250, u) - 30 * yank], ang: -0.12 - 0.3 * yank, curl: [1.0, 1.05, 1.1, 1.15], tcurl: 0.55, tang: 0.15, bend: 1, hs: 1,
        grip: (c, Hh) => { const g = [96, 6], cx = Hh.x + (Math.cos(Hh.ang) * g[0] - Math.sin(Hh.ang) * g[1]) * Hh.s, cy = Hh.y + (Math.sin(Hh.ang) * g[0] + Math.cos(Hh.ang) * g[1]) * Hh.s; pv3fMug(c, cx + 30, cy - 10, 1.25, Hh.ang + 0.08, { tilt: 0.25 }); } };
}
// ---------------------------------------------------------------- F1 (22.154): dusk at camp. Sitting against the sandbags, the friend's
// arm round him; the soldier drinks while the friend tells the story with his free hand; the punchline on the long hook note
// (23.077): he chokes on the water, it sprays, he doubles forward with his fist at his mouth; the friend points at him and
// laughs with his head thrown back; the soldier comes up laughing (the hook notes 23.769, 23.885 are the next peals)
const PV3F_F1_PUNCH = PT_BB(12, 2) - PV3F_T.a;   // 0.923 (23.077)
const PV3F_F1_S = (() => { const P = PV3F_F1_PUNCH; return [
    [0, { smile: 0.2, cheek: 0.15, lookX: 0.6, lookY: -0.1, yaw: 0.18, pitch: -0.12, roll: -0.04, browUp: 0.35, squint: 0.1, press: 0.5 }],
    [0.4, { smile: 0.28, cheek: 0.3, lookX: 0.62, lookY: -0.2, pitch: -0.16, squint: 0.2, press: 0.6, browUp: 0.3 }, { shape: 'settle' }],     // drinking, eyes on his friend over the canteen
    [P - 0.04, { smile: 0.4, press: 0.7, cheek: 0.5, squint: 0.4, pitch: -0.14, browUp: 0.45 }],                                        // trying not to laugh
    [P + 0.07, { smile: 0.7, cheek: 0.8, squint: 1, press: 0, jaw: 0.5, browUp: 0.6, browIn: 0.5, pitch: 0.22, yaw: 0.04, flare: 0.9, lookY: 0.3 }, { shape: 'snap' }],   // the choke
    [P + 0.36, { smile: 0.85, cheek: 0.9, squint: 0.9, jaw: 0.24, pitch: 0.3, browUp: 0.45, roll: -0.06, flare: 0.5 }, { shape: 'settle' }],
    [P + 0.72, { smile: 1, cheek: 0.95, squint: 0.75, jaw: 0.42, pitch: 0.02, roll: 0.07, yaw: 0.18, lookX: 0.5, browUp: 0.4, tear: 0.3 }, { shape: 'settle' }],
    [1.85, { smile: 1, cheek: 0.95, squint: 0.8, jaw: 0.38, pitch: -0.06, roll: 0.09, yaw: 0.2, lookX: 0.55, tear: 0.35 }]]; })();
const PV3F_F1_F = (() => { const P = PV3F_F1_PUNCH; return [
    [0, Object.assign({}, PW_EX.warmF, { smile: 0.55, jaw: 0.22, browUp: 0.7, lookX: -0.5, lookY: 0.08, yaw: -0.24, roll: -0.05 })],
    [0.2, { jaw: 0.05, smile: 0.62, browUp: 0.85, yaw: -0.18, squint: 0.15 }, { shape: 'settle' }],     // telling it: brows up, lips going
    [0.36, { jaw: 0.26, browUp: 0.6, lookX: -0.42 }, { shape: 'settle' }], [0.5, { jaw: 0.06, browUp: 0.92, roll: -0.08 }, { shape: 'settle' }],
    [0.66, { jaw: 0.3, browUp: 0.55, roll: -0.03, yaw: -0.26 }, { shape: 'settle' }],
    [P - 0.06, { jaw: 0.08, smile: 0.7, browUp: 0.95, wide: 0.25, lookX: -0.55 }],
    [P + 0.06, { jaw: 0.36, smile: 0.85, browUp: 1, wide: 0.4, squint: 0, roll: 0.02 }, { shape: 'snap' }],      // the punchline, eyebrows to the sky
    [P + 0.3, { jaw: 0.24, smile: 0.95, cheek: 0.7, squint: 0.45, wide: 0, browUp: 0.55, lookX: -0.65, lookY: 0.25, yaw: -0.28 }, { shape: 'settle' }],   // sees him choke
    [P + 0.6, Object.assign({}, TT_EX.laugh, { smile: 1, cheek: 1, jaw: 0.55, squint: 0.85, browUp: 0.3, pitch: -0.3, roll: 0.08, yaw: -0.1, lookX: -0.3 }), { shape: 'settle' }],   // head thrown back
    [1.85, Object.assign({}, TT_EX.laugh, { smile: 1, cheek: 1, jaw: 0.45, squint: 0.85, pitch: -0.16, roll: 0.05, yaw: -0.16 })]]; })();
shot(PV3F_T.a, PV3F_T.cu, (ctx, lt, t, dur) => {
    const P = PV3F_F1_PUNCH, cam = stCam([[0, { x: 0, y: -14, z: 1.0, r: 0 }], [dur, { x: 8, y: 6, z: 1.07, r: 0 }]], lt, t, 0.003);
    pv3fCampBack(ctx, cam, t, { key: 'f1', wallY: 1060, jx: 860, mx: 110 });
    const laughS = pv3fLaugh(t, PV3F_T.a + P + 0.3, PV3F_T.cu + 2), laughF = pv3fLaugh(t, PV3F_T.a + P + 0.2, PV3F_T.cu + 2), bS = pv3fBounce(t);
    const choke = hit(lt, P + 0.03, 0.03, 0.32), coughs = lt > P ? pv3fEnv([0, 0.15, 0.29, 0.46].map(x => PV3F_T.a + P + 0.05 + x), t, 0.018, 0.09) : 0;
    const exS = azEx(PV3F_F1_S, lt, [0.62]), exF = azEx(PV3F_F1_F, lt, [0.3]);
    exS.jaw = (exS.jaw || 0) + 0.1 * laughS * Math.max(0, Math.sin(lt * 33)); exF.jaw = (exF.jaw || 0) + 0.1 * laughF * Math.max(0, Math.sin(lt * 30 + 1));
    // the soldier: the canteen up at his lips (0.1-0.35), yanked away on the choke; his near hand comes up as a fist to his mouth, then to his chest
    const twS = 0.26, hdS = { dx: 8 * choke, dy: 20 * choke + 12 * coughs - 6 * laughS }, up = pv3fSt(lt, 0.06, 0.34), yank = pv3fSt(lt, P + 0.01, P + 0.16);
    const armSL = pv3fMugArm(up * (1 - yank), yank, t);
    const fist = pv3fSt(lt, P + 0.06, P + 0.22) * (1 - pv3fSt(lt, P + 0.6, P + 0.85)), chest = pv3fSt(lt, P + 0.6, P + 0.85), M = pv3fMouth(exS, hdS, twS);
    const armSR = { hand: [lerp(lerp(200, M[0] + 40, fist), 40, chest), lerp(lerp(620, M[1] + 50, fist), 300, chest)], ang: lerp(lerp(1.7, -2.3, fist), -2.6, chest), curl: [0, 1, 2, 3].map(i => lerp(lerp(0.4, 1.25, fist), 0.2 + 0.04 * i, chest)), tcurl: lerp(0.3, 0.7, fist) - 0.2 * chest, tang: 0.3, bend: -1 };
    // the friend: his free hand tells the story on the 8ths, opens wide on the punchline, then points at him, then to his own chest
    const tell = Math.sin(lt * TAU * 2.17), tell2 = Math.sin(lt * TAU * 2.17 + 1.9), wide = pv3fSt(lt, P - 0.1, P + 0.04) * (1 - pv3fSt(lt, P + 0.24, P + 0.42)), point = pv3fSt(lt, P + 0.24, P + 0.42) * (1 - pv3fSt(lt, P + 0.75, P + 1.05)), slap = pv3fSt(lt, P + 0.75, P + 1.05);
    let hx = 250 + 40 * tell, hy = -20 + 46 * tell2, ha = -1.25 + 0.4 * tell; hx = lerp(hx, 330, wide); hy = lerp(hy, -150, wide); ha = lerp(ha, -0.9, wide);
    const belly = pv3fSt(lt, P + 0.3, P + 0.6); hx = lerp(hx, 60, belly); hy = lerp(hy, 520, belly); ha = lerp(ha, Math.PI - 0.15, belly);
    const armFR = { hand: [hx, hy], ang: ha, curl: [0, 1, 2, 3].map(i => lerp(0.15 + 0.05 * i, 0.25 + 0.04 * i, belly)), tcurl: 0.2, tang: 0.5, bend: -1, spread: 0.12 * wide, noBand: true };
    const sb = 0.45 * bS * (lt > P ? 1 : 0.25), shake = Math.sin(lt * 31) * 0.5 + 0.5;
    layer(ctx, cam, 1, () => {
        pv3fPair(ctx, t, { sx: 345 + 14 * choke, sy: 1200 + 34 * choke + 8 * coughs, ss: 0.68, fx: 660, fy: 1160 + 10 * slap, fs: 0.72, es: exS, ef: exF, press: 0.3 + 0.4 * point + 0.25 * laughF * shake,
            sol: { lean: 0.05 + 0.08 * choke + 0.05 * coughs - 0.02 * laughS, twist: twS, armL: armSL, armR: armSR, shrugL: 0.35 * choke + 0.4 * coughs + sb, shrugR: 0.35 * choke + 0.4 * coughs + sb, head: hdS, breath: 0.5 + 0.5 * Math.sin(lt * 11), breathK: 1.3 },
            fri: { lean: -0.04 - 0.05 * laughF + 0.03 * slap, twist: -0.3, armR: armFR, shrugL: 0.22 * wide + 0.3 * laughF * shake + sb * 0.7, shrugR: 0.22 * wide + 0.3 * laughF * shake + sb * 0.7, head: { dx: 0, dy: -12 * laughF }, breath: 0.5 + 0.5 * Math.sin(lt * 9), breathK: 1.2 } });
        const mo = st2Pt({ x: 345 + 14 * choke, y: 1200 + 34 * choke, s: 0.68, lean: 0.05 + 0.08 * choke }, M[0], M[1]);
        pv3fSpray(ctx, mo[0], mo[1], lt - P - 0.05, -0.15, 1);
    });
    pv3fMotes(ctx, t, { n: 40, a: 0.5 });
    bd2Light(ctx, '#86645a', [{ x: PV3F_SUN.x, y: PV3F_SUN.y, r: 1300, c: '#ffd8a0', k: 0.75 }, { x: 540, y: 250, r: 1100, c: '#ffe4c0', k: 0.55 }, { x: 160, y: 560, r: 760, c: '#ffb468', k: 0.32 * bd2Flick(t, 9, 0.6) }, { x: 520, y: 1600, r: 1100, c: '#ffc890', k: 0.28 }], { bloom: false });
    glow(ctx, PV3F_SUN.x, PV3F_SUN.y, 380, '#ffcc88', 0.22);
    // out of the pupil's gold flash: the frame starts as that light and clears
    if (lt < 0.32) { const u = 1 - lt / 0.32; flash(ctx, 0.92 * Math.pow(u, 1.5), '255,214,160'); glow(ctx, 540, 940, 1500 * u + 200, '#ffd090', 0.5 * u); }
}, { post: { grade: 'rgba(255,176,96,0.26)', vig: 0.8, grain: 0.07, bloom: t => 0.16 + 0.3 * Math.exp(-(t - PV3F_T.a) / 0.25) }, name: 'F1 dusk at camp: the canteen, the story, the choke' });

// ---------------------------------------------------------------- F2 (24.000): closer. Both faces laughing; the soldier shoves him on the
// clap (24.462), the friend rocks back and pulls him along by the shoulders; heads back on the long hook note (24.692);
// the laugh runs down into the two of them leaning together, a squeeze on the shoulder, a quiet smile (cut on 25.846)
const PV3F_F2_SH = PT_BB(13, 1) - PV3F_T.cu, PV3F_F2_BIG = PV3F_LEAD.find(e => e.t > PV3F_T.cu + 0.6).t - PV3F_T.cu;   // 0.462, 0.692
const PV3F_F2_S = (() => { const S = PV3F_F2_SH, B = PV3F_F2_BIG; return [
    [0, { smile: 1, cheek: 0.95, squint: 0.8, jaw: 0.38, pitch: 0.06, roll: 0.06, yaw: 0.2, lookX: 0.5, browUp: 0.35, tear: 0.3 }],
    [S - 0.06, { smile: 1, cheek: 0.9, squint: 0.55, jaw: 0.26, pitch: 0.02, yaw: 0.26, lookX: 0.6, roll: 0.03 }, { shape: 'settle' }],
    [S + 0.08, { smile: 1, cheek: 1, squint: 0.85, jaw: 0.48, browUp: 0.5, pitch: 0.08, yaw: 0.3, roll: 0.06 }, { shape: 'snap' }],          // the shove
    [B + 0.1, { smile: 1, cheek: 1, squint: 0.95, jaw: 0.56, browUp: 0.4, pitch: -0.28, roll: -0.04, yaw: 0.12 }, { shape: 'settle' }],     // head back
    [B + 0.55, { smile: 1, cheek: 0.95, squint: 0.85, jaw: 0.34, pitch: -0.08, roll: 0.1, yaw: 0.2, tear: 0.45 }, { shape: 'settle' }],
    [1.3, { smile: 0.9, cheek: 0.8, squint: 0.6, jaw: 0.14, pitch: 0.04, roll: 0.15, yaw: 0.24, lookX: 0.4, tear: 0.5, browUp: 0.3 }, { shape: 'settle' }],    // leaning in
    [1.62, { smile: 0.78, cheek: 0.6, squint: 0.25, jaw: 0.04, pitch: 0.06, roll: 0.16, yaw: 0.26, lookX: 0.62, lookY: -0.12, tear: 0.5, browUp: 0.35, browIn: 0.1 }, { shape: 'settle' }],   // he looks at him
    [1.85, { smile: 0.76, cheek: 0.58, squint: 0.2, jaw: 0.03, roll: 0.16, yaw: 0.27, lookX: 0.64, lookY: -0.14, tear: 0.5 }]]; })();
const PV3F_F2_F = (() => { const S = PV3F_F2_SH, B = PV3F_F2_BIG; return [
    [0, Object.assign({}, TT_EX.laugh, { smile: 1, cheek: 1, jaw: 0.46, squint: 0.85, pitch: -0.14, roll: 0.05, yaw: -0.16 })],
    [S - 0.05, Object.assign({}, TT_EX.laugh, { smile: 1, cheek: 0.95, jaw: 0.3, squint: 0.6, pitch: 0, roll: -0.04, yaw: -0.24, lookX: -0.5 }), { shape: 'settle' }],
    [S + 0.1, { smile: 1, cheek: 1, jaw: 0.58, squint: 0.95, browUp: 0.55, pitch: -0.24, roll: 0.08, yaw: -0.1 }, { shape: 'snap' }],           // shoved: rocks back, roaring
    [B + 0.12, { smile: 1, cheek: 1, jaw: 0.62, squint: 1, browUp: 0.35, pitch: -0.34, roll: 0.1, yaw: -0.08 }, { shape: 'settle' }],
    [B + 0.6, { smile: 1, cheek: 0.95, jaw: 0.36, squint: 0.85, pitch: -0.06, roll: -0.08, yaw: -0.2, tear: 0.3 }, { shape: 'settle' }],
    [1.3, Object.assign({}, PW_EX.warmF, { smile: 0.95, cheek: 0.8, jaw: 0.12, squint: 0.6, pitch: 0.04, roll: -0.14, yaw: -0.24, lookX: -0.45, lookY: 0.1, tear: 0.35 }), { shape: 'settle' }],
    [1.62, Object.assign({}, PW_EX.warmF, { smile: 0.85, cheek: 0.7, jaw: 0.05, squint: 0.35, pitch: 0.06, roll: -0.15, yaw: -0.26, lookX: -0.58, lookY: 0.12 }), { shape: 'settle' }],
    [1.85, Object.assign({}, PW_EX.warmF, { smile: 0.84, cheek: 0.68, squint: 0.32, roll: -0.15, yaw: -0.27, lookX: -0.6, lookY: 0.12 })]]; })();
shot(PV3F_T.cu, PV3F_T.cake, (ctx, lt, t, dur) => {
    const S = PV3F_F2_SH, B = PV3F_F2_BIG, cam = stCam([[0, { x: -6, y: 0, z: 1.0, r: 0.002 }], [dur, { x: 6, y: 16, z: 1.08, r: -0.002 }]], lt, t, 0.003);
    pv3fCampBack(ctx, cam, t, { key: 'f2', wallY: 1120, scFar: 1.35, dyFar: 40, scMid: 1.45, dxMid: -60, blurMid: 4, blurFar: 4, scBag: 1.5, blurBag: 2.5, jx: 900, mx: -200, dBag: 0.75 });
    const laugh = pv3fLaugh(t, PV3F_T.cu - 0.3, PV3F_T.cake) * (1 - pv3fSt(lt, 1.2, 1.7)), bnc = pv3fBounce(t) * (1 - pv3fSt(lt, 1.2, 1.6)), shake = 0.5 + 0.5 * Math.sin(lt * 30);
    const shove = hit(lt, S, 0.035, 0.3), rock = hit(lt, S + 0.04, 0.06, 0.4), back = hit(lt, B, 0.06, 0.45), lean = pv3fSt(lt, 1.05, 1.55), sq = hit(lt, PT_BB(13, 3) - PV3F_T.cu, 0.04, 0.16) + hit(lt, PT_BB(13, 3, 2) - PV3F_T.cu, 0.04, 0.16);
    const exS = azEx(PV3F_F2_S, lt, [1.48]), exF = azEx(PV3F_F2_F, lt, [1.7]);
    exS.jaw += 0.1 * laugh * Math.max(0, Math.sin(lt * 32)); exF.jaw += 0.1 * laugh * Math.max(0, Math.sin(lt * 29 + 1.3));
    // the shove: his near hand, flat, to his friend's chest, and back down to his own chest
    const reach = pv3fSt(lt, S - 0.12, S - 0.01) * (1 - pv3fSt(lt, S + 0.16, S + 0.45)), sx = 290 - 10 * rock + 4 * lean + 26 * shove, sy = 1400 + 14 * back * 0.5 - 6 * lean, sS = 1.28;
    const fx = 830 + 34 * rock - 4 * lean + 30 * pv3fSt(lt, S + 0.03, S + 0.12) * (1 - pv3fSt(lt, S + 0.2, S + 0.6)), fy = 1330 - 8 * back, fS = 1.34;
    const tgt = st2Inv({ x: sx, y: sy, s: sS, lean: 0.03 }, fx - 140 * fS, fy + 130 * fS);
    const armSR = { hand: [lerp(150, tgt[0] - 60, reach), lerp(720, tgt[1], reach)], ang: lerp(1.5, -0.15, reach), curl: [0.15, 0.18, 0.22, 0.26], tcurl: 0.2, tang: 0.5, bend: -1 };
    layer(ctx, cam, 1, () => pv3fPair(ctx, t, { sx, sy, ss: sS, fx, fy, fs: fS, es: exS, ef: exF, press: 0.3 + 0.5 * rock + 0.3 * lean + 0.35 * sq + 0.2 * laugh * shake,
        sol: { lean: 0.03 - 0.03 * rock + 0.02 * lean, twist: 0.24 + 0.08 * shove, armL: null, armR: null, shrugL: 0.3 * bnc + 0.3 * laugh * shake, shrugR: 0.3 * bnc + 0.3 * laugh * shake + 0.2 * shove, head: { dx: 2 * lean, dy: -10 * back + 8 * lean }, breath: 0.5 + 0.5 * Math.sin(lt * 10), breathK: 1.4 },
        fri: { lean: -0.03 + 0.07 * rock + 0.03 * back - 0.02 * lean, twist: -0.28, armR: null, shrugL: 0.3 * bnc + 0.3 * laugh * shake, shrugR: 0.3 * bnc + 0.3 * laugh * shake, head: { dx: -2 * lean, dy: -14 * back + 6 * lean }, breath: 0.5 + 0.5 * Math.sin(lt * 9), breathK: 1.4 } }));
    pv3fMotes(ctx, t, { n: 30, a: 0.55, seed: 3 });
    bd2Light(ctx, '#7a5a52', [{ x: 600, y: 700, r: 1100, c: '#ffd8a0', k: 0.6 }, { x: 540, y: 150, r: 900, c: '#ffe4c0', k: 0.55 }, { x: 980, y: 900, r: 700, c: '#ffc080', k: 0.35 }, { x: 520, y: 1700, r: 1100, c: '#ffc890', k: 0.25 }], { bloom: false });
    glow(ctx, 560, 760, 300, '#ffcc88', 0.16 + 0.06 * lean);
}, { post: { grade: 'rgba(255,176,96,0.26)', vig: 0.85, grain: 0.07, bloom: 0.12 }, name: 'F2 both laughing: the shove, heads back, leaning together' });

// ============================================================================ F3 · THE PRESENT: the candles, close (25.846-26.769)
// the cake fills the frame; the seven flames sit across the middle third. A draught builds and leans them to the
// right on the clap (26.308): the fires of F4 lean the same way in the same wind.
const PV3F_CAKE = { x: 540, y: 1770, s: 3.15 };
const PV3F_F3_CAM = [[0, { x: 0, y: 30, z: 1.0, r: 0.004 }], [PV3F_T.fire - PV3F_T.cake, { x: 0, y: -10, z: 1.075, r: 0 }, t => t]];
// the flame centres exactly as ptCake places them (pt_room.js: candles sorted left to right)
function pv3fCakeFlames(x, y, s) {
    const R = 150, ry = 25, topY = -203, cxs = [-0.7, -0.47, -0.22, 0.02, 0.26, 0.49, 0.71], cys = [0.15, -0.6, 0.55, -0.7, 0.6, -0.55, 0.2];
    return cxs.map((c, i) => { const hh = 68 + 7 * hash(i * 3.7); return [x + R * c * s, y + (topY + ry * cys[i] - hh - 22) * s, cys[i]]; });
}
// where the flames are on screen in the last frame of F3: F4 puts its fires there
const PV3F_FLAMES = (() => { const c = camAt(PV3F_T.fire - PV3F_T.cake, PV3F_F3_CAM); return pv3fCakeFlames(PV3F_CAKE.x, PV3F_CAKE.y, PV3F_CAKE.s).map(p => { const q = bd2Scr(c, 1, p[0], p[1]); return [q[0], q[1], p[2]]; }); })();
const pv3fDraught = t => 0.06 + 0.22 * pv3fSt(t, PT_BB(14, 1), PT_BB(14, 1, 2)) * (0.8 + 0.2 * Math.sin(t * 7.3)) + 0.04 * fbm(t * 2.1, 9);
// the tablecloth under the cake: cream cotton, a woven check, crumbs and confetti
function pv3fCloth(ctx, t, y0, warm) {
    ctx.fillStyle = lg(ctx, 0, y0, 0, H, [[0, ttHex(mix('#8c8a8e', '#b49a80', warm))], [0.25, ttHex(mix('#c4c2c4', '#e6d2b6', warm))], [1, ttHex(mix('#9a989c', '#c4ae92', warm))]]); ctx.fillRect(-100, y0, W + 200, H - y0 + 100);
    ctx.save(); ctx.strokeStyle = 'rgba(70,80,110,0.16)'; ctx.lineWidth = 2;
    for (let i = -14; i <= 14; i++) { ctx.beginPath(); ctx.moveTo(540 + i * 60, y0); ctx.lineTo(540 + i * 210, H + 60); ctx.stroke(); }
    for (let k = 0; k < 9; k++) { const yy = y0 + Math.pow(k / 8, 1.7) * (H - y0 + 60); ctx.beginPath(); ctx.moveTo(-100, yy); ctx.lineTo(W + 100, yy); ctx.stroke(); }
    const r = rngFrom(515); for (let i = 0; i < 40; i++) { const x = r() * W, y = y0 + 20 + r() * (H - y0), sz = 4 + 6 * r() * (y - y0) / 400; ctx.save(); ctx.translate(x, y); ctx.rotate(r() * TAU); ctx.scale(1, 0.45); ctx.fillStyle = col(PT_ROOM_PARTY[i % 6], 0.85); ctx.fillRect(-sz, -sz * 0.6, sz * 2, sz * 1.2); ctx.restore(); }
    ctx.restore();
}
shot(PV3F_T.cake, PV3F_T.fire, (ctx, lt, t, dur) => {
    const cam = camAt(lt, PV3F_F3_CAM), warm = 0.62, bl = pv3fDraught(t);
    pv3PartyBg(ctx, cam, t, 'pv3f3bg', { warm, blur: 9, depth: 0.45, dy: -380, sc: 1.4, room: { guests: [0, 1, 2, 3] } });
    // the dark of the room behind the cake top, so the flames read
    ctx.fillStyle = lg(ctx, 0, 400, 0, 1300, [[0, 'rgba(12,10,16,0)'], [0.5, 'rgba(12,10,16,0.42)'], [1, 'rgba(12,10,16,0.2)']]); ctx.fillRect(0, 0, W, H);
    layer(ctx, cam, 1, () => {
        pv3fCloth(ctx, t, 1480, warm);
        ptCake(ctx, PV3F_CAKE.x, PV3F_CAKE.y, PV3F_CAKE.s, t, { lit: 7, warm: 0.9, blow: bl });
    });
    // confetti still drifting down in front, out of focus
    soft(ctx, 'pv3f3conf', 4, x => ptConfetti(x, t, { n: 12, seed: 77, warm: 0.9, area: [-40, -60, W + 80, 1500], a: 0.75 }));
    const fl = bd2Flick(t, 5, 0.9);
    bd2Light(ctx, '#5a5870', [{ x: 540, y: 820, r: 1100, c: '#ffc078', k: 0.95 * fl }, { x: 540, y: 1200, r: 900, c: '#ffb060', k: 0.55 * fl }, { x: 540, y: 1700, r: 1000, c: '#ffd0a0', k: 0.35 }], { bloom: false });
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (const p of pv3fCakeFlames(PV3F_CAKE.x, PV3F_CAKE.y, PV3F_CAKE.s)) { const q = bd2Scr(cam, 1, p[0], p[1]); glow(ctx, q[0], q[1], 150, '#ffb060', 0.22 * fl); } ctx.restore();
    // the gold of the memory still on the first frames
    if (lt < 0.06) { ctx.fillStyle = `rgba(255,200,130,${0.35 * (1 - lt / 0.06)})`; ctx.fillRect(0, 0, W, H); }
}, { post: { grade: 'rgba(150,160,200,0.12)', vig: 0.9, grain: 0.075, bloom: 0.16 }, name: 'F3 the present: seven candles, close, leaning in a draught' });

// ============================================================================ F4 · MATCH CUT: the seven flames become fires along the street at night
// The fires sit on the exact screen points of the candle flames in F3's last frame. The high (back) candles are the far
// fires on the skyline, the low (front) candles the near ones on the ruins of the street. Smoke leans with the same wind.
function pv3fFlameTongue(ctx, x, y, w, h, lean, t, seed) {
    const sw = (fbm(t * 3.1 + seed * 5, seed) - 0.5) * w * 1.4 + lean * h * 0.4, hh = h * (0.8 + 0.35 * fbm(t * 4.6 + seed, seed + 3));
    ctx.beginPath(); ctx.moveTo(x - w / 2, y); ctx.bezierCurveTo(x - w * 0.75, y - hh * 0.4, x + sw * 0.6 - w * 0.1, y - hh * 0.72, x + sw, y - hh);
    ctx.bezierCurveTo(x + sw * 0.6 + w * 0.12, y - hh * 0.7, x + w * 0.75, y - hh * 0.4, x + w / 2, y); ctx.quadraticCurveTo(x, y + w * 0.15, x - w / 2, y); ctx.closePath();
}
function pv3fFire(ctx, x, y, s, t, seed, lean = 0.35, k = 1) {
    // x, y = the centre of the flame body (where the candle flame was); s = its size
    const fk = bd2Flick(t, seed * 2.3, 1.6), by = y + 30 * s;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    glow(ctx, x, y + 10 * s, 260 * s, '#ff6a20', 0.32 * fk * k); glow(ctx, x, y, 120 * s, '#ffa040', 0.5 * fk * k);
    ctx.restore();
    const r = rngFrom(900 + seed), n = 6;
    for (let pass = 0; pass < 3; pass++) {
        for (let i = 0; i < n; i++) {
            const ox = (i / (n - 1) - 0.5) * 70 * s + (r() - 0.5) * 10 * s, hh = (80 + 70 * Math.sin(Math.PI * i / (n - 1)) + 30 * r()) * s, ww = (26 + 14 * r()) * s;
            if (pass === 0) { pv3fFlameTongue(ctx, x + ox, by, ww * 1.25, hh * 1.12, lean, t, seed * 10 + i); ctx.fillStyle = lg(ctx, 0, by, 0, by - hh * 1.1, [[0, col('#ff7a2a', 0.95 * k)], [0.6, col('#e04818', 0.8 * k)], [1, col('#a02810', 0)]]); ctx.fill(); }
            else if (pass === 1) { pv3fFlameTongue(ctx, x + ox, by, ww * 0.85, hh * 0.8, lean, t, seed * 10 + i); ctx.fillStyle = lg(ctx, 0, by, 0, by - hh * 0.8, [[0, col('#ffd070', k)], [0.55, col('#ff9a30', 0.9 * k)], [1, col('#ff6a20', 0)]]); ctx.fill(); }
            else if (i > 0 && i < n - 1) { pv3fFlameTongue(ctx, x + ox * 0.7, by, ww * 0.45, hh * 0.45, lean, t, seed * 10 + i); ctx.fillStyle = col('#fff2c8', 0.9 * k); ctx.fill(); }
        }
    }
}
// a ruined block: a jagged broken top, gutted windows (a few glowing), its fire-facing edge lit
function pv3fRuin(ctx, x0, x1, top, bot, seed, c0, c1, o = {}) {
    const r = rngFrom(seed), pts = [[x0, bot], [x0, top + 40 * r()]], n = 5 + Math.floor(r() * 4);
    for (let i = 1; i < n; i++) { const x = x0 + (x1 - x0) * i / n, y = top + (r() < 0.35 ? 60 + 120 * r() : 30 * r()); pts.push([x - 6, y]); if (r() < 0.4) pts.push([x + 8, y + 30 + 60 * r()]); }
    pts.push([x1, top + 50 * r()], [x1, bot]);
    ctx.fillStyle = lg(ctx, 0, top, 0, bot, [[0, c0], [1, c1]]); pwWarPoly(ctx, pts); ctx.fill();
    if (o.win !== false) {
        ctx.save(); pwWarPoly(ctx, pts); ctx.clip();
        const ww = (x1 - x0) / (o.cols || 4), wh = ww * 1.25;
        for (let yy = top + 70; yy < bot - wh; yy += wh * 1.7) for (let xx = x0 + ww * 0.3; xx < x1 - ww * 0.6; xx += ww) {
            const q = r(), g = q < (o.glow ?? 0.18) ? 1 : 0;
            ctx.fillStyle = g ? col('#ff8a3a', 0.55 + 0.35 * Math.sin(xx * 0.1 + o.t * (2 + q * 5))) : 'rgba(6,6,12,0.75)'; ctx.fillRect(xx, yy, ww * 0.55, wh);
        }
        ctx.restore();
    }
    if (o.lit) { ctx.save(); pwWarPoly(ctx, pts); ctx.clip(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = lg(ctx, o.lit[0], 0, o.lit[1], 0, [[0, col('#ff7a30', 0.35 * (o.litK ?? 1))], [1, 'rgba(255,122,48,0)']]); ctx.fillRect(x0 - 10, top - 200, x1 - x0 + 20, bot - top + 220); ctx.restore(); }
}
function pv3fNightSky(ctx, t) {
    ctx.fillStyle = lg(ctx, 0, -200, 0, 1300, [[0, '#090d22'], [0.45, '#1a1a34'], [0.75, '#4a2630'], [1, '#8a3a26']]); ctx.fillRect(-300, -300, W + 600, 1700);
    // a few stars through the smoke, a thin moon
    const r = rngFrom(4747); for (let i = 0; i < 40; i++) { const x = r() * W, y = r() * 520, tw = 0.5 + 0.5 * Math.sin(t * (1 + 2 * r()) + i); ctx.fillStyle = `rgba(220,226,255,${0.35 * tw * r()})`; ctx.fillRect(x, y, 2, 2); }
    glow(ctx, 860, 230, 160, '#a9bcff', 0.18); ctx.fillStyle = 'rgba(232,236,255,0.9)'; ctx.beginPath(); ctx.arc(860, 230, 34, 0, TAU); ctx.fill(); ctx.fillStyle = '#10142a'; ctx.beginPath(); ctx.arc(876, 222, 32, 0, TAU); ctx.fill();
    pwWarDrift(ctx, t, { y: 330, h: 300, a: 0.45, n: 5, seed: 611, speed: 16, lumpy: 1, col: '#3a3448', colM: '#262438', colD: '#14142a', scale: 1.1 });
    pwWarDrift(ctx, t, { y: 600, h: 260, a: 0.5, n: 5, seed: 612, speed: 22, lumpy: 1, col: '#8a4a38', colM: '#4a2c32', colD: '#1e1a2a', scale: 1.0 });
}
// F4's world: everything in the layer at depth 1 (the camera starts at identity, so on frame 0 world = screen)
function pv3fNightStreet(ctx, t, o = {}) {
    const F = PV3F_FLAMES, wind = 0.38, fk = bd2Flick(t, 7, 1.4);
    pv3fNightSky(ctx, t);
    // the far skyline: low blue-black blocks and a broken tower, behind everything
    const r = rngFrom(5151); for (let i = 0; i < 9; i++) { const x0 = -60 + i * 135 + 20 * r(), w = 110 + 80 * r(), top = 640 + 70 * r(); pv3fRuin(ctx, x0, x0 + w, top, 1300, 600 + i, '#1a1c2e', '#14141f', { t, cols: 3, glow: 0.08 }); }
    // smoke columns from every fire, leaning with the wind
    F.forEach((p, i) => pwWarColumn(ctx, t, { x: p[0], y: p[1] - 40, h: 620 + 160 * hash(i * 2.2), w: 70 + 30 * (p[2] + 1), lean: 220, seed: 640 + i, speed: 0.04, a: 0.62, cl: '#8a5038', cm: '#3a2c34', cd: '#15161f', n: 8 }));
    // the fires on their ruins, far (high on screen) first
    const order = F.map((p, i) => i).sort((a, b) => F[a][1] - F[b][1]);
    for (const i of order) {
        const p = F[i], near = clamp((p[1] - 740) / 160), s = 0.62 + 0.42 * near, w = 150 + 70 * near + 40 * hash(i * 9.1), top = p[1] + 26 * s;
        const c0 = ttHex(mix('#2a2234', '#3a2224', near)), c1 = ttHex(mix('#16141f', '#1a1218', near));
        pv3fRuin(ctx, p[0] - w * (0.35 + 0.3 * hash(i * 3.3)), p[0] + w * (0.65 - 0.3 * hash(i * 3.3)), top, 1320, 700 + i, c0, c1, { t, cols: 3, glow: 0.22, lit: [p[0], p[0] + w], litK: 0.6 + 0.4 * near });
        pv3fFire(ctx, p[0], p[1], s, t, i + 1, wind, 1);
    }
    // the street: rubble down both sides, the road wet with the fires in it
    ctx.fillStyle = lg(ctx, 0, 1290, 0, H, [[0, '#2a1c1e'], [0.4, '#1a1418'], [1, '#0c0a10']]); ctx.fillRect(-200, 1290, W + 400, H);
    ctx.save(); ctx.beginPath(); ctx.ellipse(560, 1520, 420, 110, 0, 0, TAU); ctx.clip(); ctx.fillStyle = '#141826'; ctx.fillRect(0, 1380, W, 300);
    for (const p of F) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.translate(p[0], 1300 + (1300 - p[1]) * 0.45 + 120); ctx.scale(1, -0.45); glow(ctx, 0, 0, 90, '#ff8a3a', 0.35 * fk); ctx.fillStyle = 'rgba(255,170,80,0.28)'; ctx.fillRect(-6, -20 + 6 * Math.sin(t * 3 + p[0]), 12, 60); ctx.restore(); }
    ctx.restore();
    const rr = rngFrom(5252); for (let i = 0; i < 60; i++) { const side = i % 2 ? 1 : -1, d = rr(), x = 540 + side * (260 + 400 * d + 60 * rr()), y = 1300 + 600 * d * d + 40 * rr(), sz = 10 + 50 * d * rr();
        ctx.fillStyle = ttHex(mix('#2c2226', '#120e14', d)); ctx.beginPath(); ctx.moveTo(x - sz, y); ctx.lineTo(x - sz * 0.4, y - sz * 0.7); ctx.lineTo(x + sz * 0.6, y - sz * 0.5); ctx.lineTo(x + sz, y); ctx.closePath(); ctx.fill();
        ctx.fillStyle = 'rgba(255,130,60,0.25)'; ctx.fillRect(x - sz * 0.4, y - sz * 0.7, sz, 3); }
    // the near walls framing the street, dark, their edges catching the firelight
    pv3fRuin(ctx, -220, 120, 260, 2000, 781, '#18121a', '#0a080c', { t, cols: 2, glow: 0.12, lit: [120, -60], litK: 0.7 });
    pv3fRuin(ctx, 960, 1300, 360, 2000, 782, '#18121a', '#0a080c', { t, cols: 2, glow: 0.1, lit: [960, 1140], litK: 0.7 });
}
shot(PV3F_T.fire, PV3F_T.conf, (ctx, lt, t, dur) => {
    const cam = camAt(lt, [[0, { x: 0, y: 0, z: 1, r: 0 }], [dur, { x: 6, y: -24, z: 1.06, r: -0.004 }, u => u]]), fk = bd2Flick(t, 3, 1.5);
    layer(ctx, cam, 1, () => pv3fNightStreet(ctx, t));
    pwWarAsh(ctx, t, { n: 50, seed: 4141, k: 0.8, wind: 40, embers: 3.2, calm: 1 });
    const L = PV3F_FLAMES.map((p, i) => { const q = bd2Scr(cam, 1, p[0], p[1]); return { x: q[0], y: q[1] + 40, r: 520, c: '#ff8a3a', k: 0.55 * bd2Flick(t, i + 2, 1.5) }; });
    bd2Light(ctx, '#6a6a96', L.concat([{ x: 540, y: 1500, r: 900, c: '#ff7a30', k: 0.3 * fk }]), { bloom: false });
    // the bridge: for 3 frames the candle-gold still sits inside each fire
    pv3fBridge(ctx, lt, PV3F_FLAMES.map(p => [p[0], p[1], 90]), '#ffd890', 1, 0.05);
}, { post: { grade: 'rgba(255,110,50,0.16)', vig: 0.95, grain: 0.085, bloom: 0.2 }, name: 'F4 match cut: the seven flames become fires along the street at night' });
