// ============================================================================
// PTSD V4 (from V3) · 22.154-36.923 s: THE FLASHBACK (bars 13-20 of "The Haunted Dance": the drop, hook A, then hook B).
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
//   F11 35.077  bar 19     V4: HIS POV: low and close in the dust, the friend reaches straight toward the lens (open hand
//                          large, red band on the wrist, face soft behind it); the dust thickens -> MATCH CUT on 36.000:
//                          the same hand position/size/angle is Mia's small hand reaching toward him across the
//                          tablecloth (cuff where the band was), her face soft behind it, happy turning uncertain
// V4 also: F1/F2 laughter in individual bursts (pv3fBursts / pv3fLaughEx / pv3fLaughBody); F3 the cake seated on the
// cloth (pv3fCakeSeated, pv3fCakeTable); F5/F9c blinks, darts, uneven breath.
// HELPER for the ending: window.pv3fMiaReachScene(ctx, t, { lt, warm, ex, reach, grip, cam }) draws the whole F11b frame
//   (room, cloth, Mia soft, her hand sharp, his fist soft in the foreground) and returns { cam, wrist:[x,y],
//   face:{cx,cy,s}, fist:[x,y] }. Options also o.grip (his fist). See its definition.
//   (window.pv3fMiaHandScene, the V3 top-down table helper, is still exported unchanged.)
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

// ---------------------------------------------------------------- V4: the two men laugh each in his own way
// Laughter comes in bursts with an inhale (a gasp) after each; each man has his own burst schedule, his own shaking rate
// and his own style, so their faces and shoulders are never in the same phase:
//   the soldier ('wheeze'): silent, eyes squeezed shut, brows knitting, small open mouth, shoulders shaking fast
//   the friend ('roar'): big open mouth, the head thrown back at the start of a burst and folding forward through it
// B = [[start, length, strength], ...] in shot time; returns { amp, pr (progress in the burst), inh (the gasp), osc }
function pv3fBursts(lt, B, rate, ph) {
    let amp = 0, pr = 0, inh = 0;
    for (const [a, d, k = 1] of B) { const u = lt - a; if (u < -0.02) continue;
        const on = smooth(clamp(u / 0.07)) * (1 - smooth(clamp((u - d) / 0.16))) * k; if (on > amp) { amp = on; pr = clamp(u / d); }
        const g = u - d - 0.05; if (g > 0 && g < 0.28) inh = Math.max(inh, Math.sin(Math.PI * g / 0.28) * k); }
    const osc = 0.7 * Math.sin(TAU * rate * lt + ph) + 0.3 * Math.sin(TAU * rate * 1.63 * lt + 2 * ph);
    return { amp, pr, inh, osc };
}
// irregular blinks (0..1), a pure function of t and a seed
function pv3fBlink(t, seed) { const k = Math.floor(t / 1.7 + hash(seed)), a = (k - hash(seed)) * 1.7 + 0.2 + 1.2 * hash(k * 3.1 + seed), d = t - a; return d > 0 && d < 0.13 ? Math.sin(Math.PI * d / 0.13) : 0; }
// small eye darts (saccades) held between jumps
function pv3fDart(t, seed, k = 0.1) { const n = Math.floor(t * 2.6 + hash(seed) * 3); return [(hash(n * 1.7 + seed) - 0.5) * 2 * k, (hash(n * 2.9 + seed + 5) - 0.5) * k]; }
function pv3fLaughEx(ex, L, style, t, seed) {
    const a = L.amp, w = 0.5 + 0.5 * L.osc;
    ex.smile = Math.max(ex.smile || 0, 0.9 * a); ex.cheek = Math.max(ex.cheek || 0, a);
    if (style === 'wheeze') {
        ex.squint = lerp(ex.squint || 0, 1, a); ex.jaw = lerp(ex.jaw || 0, 0.1 + 0.12 * w, a) + 0.24 * L.inh; ex.browIn = (ex.browIn || 0) + 0.45 * a; ex.browUp = (ex.browUp || 0) + 0.35 * L.inh;
        ex.pitch = (ex.pitch || 0) + 0.12 * a - 0.07 * L.inh; ex.tear = Math.max(ex.tear || 0, 0.45 * a); ex.flare = Math.max(ex.flare || 0, 0.5 * L.inh);
    } else {
        ex.squint = lerp(ex.squint || 0, 0.88, a); ex.jaw = lerp(ex.jaw || 0, 0.42 + 0.16 * w, a) + 0.16 * L.inh; ex.browUp = (ex.browUp || 0) + 0.25 * a * (1 - L.pr);
        ex.pitch = (ex.pitch || 0) + a * lerp(-0.3, 0.12, L.pr) - 0.05 * L.inh;
    }
    const b = pv3fBlink(t, seed); if (a < 0.4) ex.blink = Math.max(ex.blink || 0, b * (1 - a * 2));
    const dz = pv3fDart(t, seed); ex.lookX = (ex.lookX || 0) + dz[0] * (1 - a); ex.lookY = (ex.lookY || 0) + dz[1] * (1 - a);
    return ex;
}
// shoulder shake / head bob that goes with each style (torso units and shrug amounts)
function pv3fLaughBody(L, style) {
    const w = 0.5 + 0.5 * L.osc;
    return style === 'wheeze' ? { shrug: 0.34 * L.amp * w + 0.3 * L.inh, dy: 7 * L.amp * L.osc + 8 * L.amp - 6 * L.inh, lean: 0.035 * L.amp }
        : { shrug: 0.24 * L.amp * w + 0.18 * L.inh, dy: L.amp * lerp(-16, 10, L.pr) + 4 * L.amp * L.osc - 5 * L.inh, lean: L.amp * lerp(-0.03, 0.03, L.pr) };
}
// ---------------------------------------------------------------- the two of them, his arm round the soldier (pwDuo), at any scale
// o = { sx, sy, ss (the soldier's notch and scale), fx, fy, fs (the friend's), es, ef, sol, fri (extra figure options), lift, press, Lt }
function pv3fPair(ctx, t, o) {
    // round 2: both heads about 7-8 % smaller against the shoulders (they read as adult men, not bobble-heads)
    const A = Object.assign({ x: o.sx, y: o.sy, s: o.ss, P: PV3F_SOL }, o.sol || {}), B = Object.assign({ x: o.fx, y: o.fy, s: o.fs, P: PV3F_FRI }, o.fri || {});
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
    // V4: each laughs in his own bursts (the friend first, the soldier after his coughing fit, each setting the other off)
    const LS = pv3fBursts(lt, [[P + 0.55, 0.34, 0.9], [1.5, 0.5, 1]], 8.6, 0.4), LF = pv3fBursts(lt, [[P + 0.38, 0.5, 1], [1.3, 0.3, 0.7], [1.72, 0.3, 0.8]], 5.3, 2.1);
    const laughS = LS.amp, laughF = LF.amp, bodS = pv3fLaughBody(LS, 'wheeze'), bodF = pv3fLaughBody(LF, 'roar');
    const choke = hit(lt, P + 0.03, 0.03, 0.32), coughs = lt > P ? pv3fEnv([0, 0.15, 0.29, 0.46].map(x => PV3F_T.a + P + 0.05 + x), t, 0.018, 0.09) : 0;
    const exS = azEx(PV3F_F1_S, lt, [0.62]), exF = azEx(PV3F_F1_F, lt, [0.3]);
    pv3fLaughEx(exS, LS, 'wheeze', t, 11); pv3fLaughEx(exF, LF, 'roar', t, 23); exF.lookX = lerp(exF.lookX, -0.6, LS.inh * 0.8);   // the friend watches him gasp
    // the soldier: the canteen up at his lips (0.1-0.35), yanked away on the choke; his near hand comes up as a fist to his mouth, then to his chest
    const twS = 0.26, hdS = { dx: 8 * choke, dy: 20 * choke + 12 * coughs + bodS.dy }, up = pv3fSt(lt, 0.06, 0.34), yank = pv3fSt(lt, P + 0.01, P + 0.16);
    const armSL = pv3fMugArm(up * (1 - yank), yank, t);
    const fist = pv3fSt(lt, P + 0.06, P + 0.22) * (1 - pv3fSt(lt, P + 0.6, P + 0.85)), chest = pv3fSt(lt, P + 0.6, P + 0.85), M = pv3fMouth(exS, hdS, twS);
    const armSR = { hand: [lerp(lerp(200, M[0] + 40, fist), 40, chest), lerp(lerp(620, M[1] + 50, fist), 300, chest)], ang: lerp(lerp(1.7, -2.3, fist), -2.6, chest), curl: [0, 1, 2, 3].map(i => lerp(lerp(0.4, 1.25, fist), 0.2 + 0.04 * i, chest)), tcurl: lerp(0.3, 0.7, fist) - 0.2 * chest, tang: 0.3, bend: -1 };
    // the friend: his free hand tells the story on the 8ths, opens wide on the punchline, then points at him, then to his own chest
    const tell = Math.sin(lt * TAU * 2.17), tell2 = Math.sin(lt * TAU * 2.17 + 1.9), wide = pv3fSt(lt, P - 0.1, P + 0.04) * (1 - pv3fSt(lt, P + 0.24, P + 0.42)), point = pv3fSt(lt, P + 0.24, P + 0.42) * (1 - pv3fSt(lt, P + 0.75, P + 1.05)), slap = pv3fSt(lt, P + 0.75, P + 1.05);
    let hx = 250 + 40 * tell, hy = -20 + 46 * tell2, ha = -1.25 + 0.4 * tell; hx = lerp(hx, 330, wide); hy = lerp(hy, -150, wide); ha = lerp(ha, -0.9, wide);
    const belly = pv3fSt(lt, P + 0.3, P + 0.6); hx = lerp(hx, 60, belly); hy = lerp(hy, 520, belly); ha = lerp(ha, Math.PI - 0.15, belly);
    const armFR = { hand: [hx, hy], ang: ha, curl: [0, 1, 2, 3].map(i => lerp(0.15 + 0.05 * i, 0.25 + 0.04 * i, belly)), tcurl: 0.2, tang: 0.5, bend: -1, spread: 0.12 * wide, noBand: true };
    const breS = 0.5 + 0.5 * Math.sin(lt * 7.1 + 0.6 * Math.sin(lt * 2.3)), breF = 0.5 + 0.5 * Math.sin(lt * 5.9 + 1.8);
    layer(ctx, cam, 1, () => {
        pv3fPair(ctx, t, { sx: 345 + 14 * choke, sy: 1200 + 34 * choke + 8 * coughs, ss: 0.68, fx: 660, fy: 1160 + 10 * slap, fs: 0.72, es: exS, ef: exF, press: 0.3 + 0.4 * point + 0.25 * bodS.shrug,
            sol: { lean: 0.05 + 0.08 * choke + 0.05 * coughs + bodS.lean, twist: twS, armL: armSL, armR: armSR, shrugL: 0.35 * choke + 0.4 * coughs + bodS.shrug, shrugR: 0.35 * choke + 0.4 * coughs + bodS.shrug * 0.8, head: hdS, breath: breS, breathK: 1.3 },
            fri: { lean: -0.04 + bodF.lean + 0.03 * slap, twist: -0.3, armR: armFR, shrugL: 0.22 * wide + bodF.shrug * 0.85, shrugR: 0.22 * wide + bodF.shrug, head: { dx: 0, dy: bodF.dy }, breath: breF, breathK: 1.2 } });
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
    // V4: own bursts, own rates. The friend roars first; the soldier wheezes, gasps, looks at him (0.55-0.8) and is set
    // off again; the shove; the friend's head goes back on the long note; then the soldier sags onto his shoulder
    const LS = pv3fBursts(lt, [[0, 0.36, 0.9], [0.82, 0.42, 1], [1.42, 0.16, 0.4]], 8.6, 1.1), LF = pv3fBursts(lt, [[-0.1, 0.36, 0.85], [0.5, 0.64, 1], [1.24, 0.22, 0.5]], 5.2, 0.3);
    const bodS = pv3fLaughBody(LS, 'wheeze'), bodF = pv3fLaughBody(LF, 'roar'), laugh = Math.max(LS.amp, LF.amp);
    const shove = hit(lt, S, 0.035, 0.3), rock = hit(lt, S + 0.04, 0.06, 0.4), back = hit(lt, B, 0.06, 0.45), lean = pv3fSt(lt, 1.05, 1.55), sq = hit(lt, PT_BB(13, 3) - PV3F_T.cu, 0.04, 0.16) + hit(lt, PT_BB(13, 3, 2) - PV3F_T.cu, 0.04, 0.16);
    const exS = azEx(PV3F_F2_S, lt, [1.48]), exF = azEx(PV3F_F2_F, lt, [1.7]);
    exS.jaw *= 0.4; exS.squint *= 0.6; exF.jaw *= 0.45; exF.squint = (exF.squint || 0) * 0.65;   // the keys give the smile; the bursts the laugh
    pv3fLaughEx(exS, LS, 'wheeze', t, 31); pv3fLaughEx(exF, LF, 'roar', t, 47);
    { const g = pv3fSt(lt, 0.55, 0.66) * (1 - pv3fSt(lt, 0.86, 0.98)); exS.lookX = lerp(exS.lookX, 0.7, g); exS.yaw = lerp(exS.yaw, 0.32, g); exS.squint *= 1 - 0.6 * g; }   // he looks over: set off again
    { const g = pv3fSt(lt, 1.1, 1.25); exF.lookX = lerp(exF.lookX, -0.62, g); }
    // the shove: his near hand, flat, to his friend's chest, and back down to his own chest
    const reach = pv3fSt(lt, S - 0.12, S - 0.01) * (1 - pv3fSt(lt, S + 0.16, S + 0.45)), sx = 290 - 10 * rock + 4 * lean + 26 * shove, sy = 1400 + 14 * back * 0.5 - 6 * lean, sS = 1.28;
    const fx = 830 + 34 * rock - 4 * lean + 30 * pv3fSt(lt, S + 0.03, S + 0.12) * (1 - pv3fSt(lt, S + 0.2, S + 0.6)), fy = 1330 - 8 * back, fS = 1.34;
    const tgt = st2Inv({ x: sx, y: sy, s: sS, lean: 0.03 }, fx - 140 * fS, fy + 130 * fS);
    const armSR = { hand: [lerp(150, tgt[0] - 60, reach), lerp(720, tgt[1], reach)], ang: lerp(1.5, -0.15, reach), curl: [0.15, 0.18, 0.22, 0.26], tcurl: 0.2, tang: 0.5, bend: -1 };
    layer(ctx, cam, 1, () => pv3fPair(ctx, t, { sx, sy, ss: sS, fx, fy, fs: fS, es: exS, ef: exF, press: 0.3 + 0.5 * rock + 0.3 * lean + 0.35 * sq + 0.25 * bodF.shrug,
        sol: { lean: 0.03 - 0.03 * rock + 0.05 * lean + bodS.lean, twist: 0.24 + 0.08 * shove, armL: null, armR: null, shrugL: bodS.shrug, shrugR: bodS.shrug * 0.85 + 0.2 * shove, head: { dx: 22 * lean, dy: bodS.dy + 14 * lean }, breath: 0.5 + 0.5 * Math.sin(lt * 7.3 + 0.5 * Math.sin(lt * 2.1)), breathK: 1.4 },
        fri: { lean: -0.03 + 0.07 * rock + bodF.lean - 0.02 * lean, twist: -0.28, armR: null, shrugL: bodF.shrug * 0.9, shrugR: bodF.shrug, head: { dx: -6 * lean, dy: bodF.dy - 6 * back + 4 * lean }, breath: 0.5 + 0.5 * Math.sin(lt * 5.6 + 2), breathK: 1.4 } }));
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
function pv3fCloth(ctx, t, y0, warm, cake) {
    ctx.fillStyle = lg(ctx, 0, y0, 0, H, [[0, ttHex(mix('#8c8a8e', '#b49a80', warm))], [0.25, ttHex(mix('#c4c2c4', '#e6d2b6', warm))], [1, ttHex(mix('#9a989c', '#c4ae92', warm))]]); ctx.fillRect(-100, y0, W + 200, H - y0 + 100);
    ctx.save(); ctx.strokeStyle = cake ? 'rgba(110,90,80,0.07)' : 'rgba(70,80,110,0.16)'; ctx.lineWidth = 2;
    for (let i = -14; i <= 14; i++) { ctx.beginPath(); ctx.moveTo(540 + i * 60, y0); ctx.lineTo(540 + i * 210, H + 60); ctx.stroke(); }
    for (let k = 0; k < 9; k++) { const yy = y0 + Math.pow(k / 8, 1.7) * (H - y0 + 60); ctx.beginPath(); ctx.moveTo(-100, yy); ctx.lineTo(W + 100, yy); ctx.stroke(); }
    if (cake) {   // V4: the table's far edge (a lit lip of cotton and the dark gap behind it), a woven-cotton feel and the candle-lit pool
        ctx.fillStyle = 'rgba(255,236,206,0.55)'; ctx.fillRect(-100, y0 - 3, W + 200, 5); ctx.fillStyle = lg(ctx, 0, y0 - 40, 0, y0 - 2, [[0, 'rgba(10,6,8,0)'], [1, 'rgba(10,6,8,0.5)']]); ctx.fillRect(-100, y0 - 40, W + 200, 38);
        ctx.fillStyle = ctx.createRadialGradient(540, 1760, 40, 540, 1760, 620); ctx.fillStyle.addColorStop(0, 'rgba(255,214,150,0.28)'); ctx.fillStyle.addColorStop(1, 'rgba(255,214,150,0)'); ctx.save(); ctx.translate(540, 1760); ctx.scale(1, 0.32); ctx.translate(-540, -1760); ctx.fillRect(-100, 1000, W + 200, 1600); ctx.restore();
        ctx.strokeStyle = 'rgba(120,90,60,0.12)'; ctx.lineWidth = 3; for (const [a, b, c] of [[60, 1610, 0.12], [820, 1660, -0.08], [300, 1890, 0.05]]) { ctx.beginPath(); ctx.moveTo(a, b); ctx.quadraticCurveTo(a + 140, b + 18 * c * 10, a + 300, b + 6); ctx.stroke(); }
    }
    const r = rngFrom(515); for (let i = 0; i < 40; i++) { const x = r() * W, y = y0 + 20 + r() * (H - y0), sz = 4 + 6 * r() * (y - y0) / 400; ctx.save(); ctx.translate(x, y); ctx.rotate(r() * TAU); ctx.scale(1, 0.45); ctx.fillStyle = col(PT_ROOM_PARTY[i % 6], 0.85); ctx.fillRect(-sz, -sz * 0.6, sz * 2, sz * 1.2); ctx.restore(); }
    ctx.restore();
}
// V4: the cake stands ON the cloth. ptCake (pt_room.js, not mine) paints a hard dark disk under the foot that read
// as a hovering shadow; pv3fCakeSeated skips that one fill and paints the contact itself: a soft wide occlusion pool
// under the plate, a tight dark contact line where the foot rim meets the cotton, the foot's thickness, a cloth dimple,
// and the candle-lit pool around it. Flame positions are untouched (PV3F_FLAMES stays valid for the match cut).
function pv3fCakeSeated(ctx, x, y, s, t, o) {
    // under the cake: soft occlusion of the plate above, then the dimple and tight contact under the foot
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    let g = ctx.createRadialGradient(0, 0, 10, 0, 0, 200); g.addColorStop(0, 'rgba(40,18,6,0.34)'); g.addColorStop(0.45, 'rgba(40,18,6,0.2)'); g.addColorStop(1, 'rgba(40,18,6,0)');
    ctx.save(); ctx.scale(1, 0.17); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(4, 6 / 0.17, 200, 0, TAU); ctx.fill(); ctx.restore();
    ctx.strokeStyle = 'rgba(60,34,18,0.08)'; ctx.lineWidth = 1.2;          // the cotton pulled a little under the weight
    for (let k = 0; k < 9; k++) { const a = Math.PI * (0.08 + 0.84 * k / 8), r0 = 84, r1 = 104 + 16 * hash(k * 5.1); ctx.beginPath(); ctx.moveTo(Math.cos(a) * r0, -3 + Math.sin(a) * 13.5); ctx.quadraticCurveTo(Math.cos(a + 0.05) * (r0 + r1) / 2, -3 + Math.sin(a + 0.05) * 16, Math.cos(a) * r1, -3 + Math.sin(a) * 17.5); ctx.stroke(); }
    ctx.filter = 'blur(2.4px)'; ctx.fillStyle = 'rgba(22,10,2,0.62)'; ctx.beginPath(); ctx.ellipse(2, -1.5, 86, 14.5, 0, 0, TAU); ctx.fill(); ctx.filter = 'none';
    ctx.restore();
    // the cake itself, minus ptCake's own first fill (its hard shadow disk)
    const f0 = ctx.fill; let n = 0; ctx.fill = function () { if (n++ === 0) return; return f0.apply(this, arguments); };
    try { ptCake(ctx, x, y, s, t, o); } finally { delete ctx.fill; if (ctx.fill !== f0) ctx.fill = f0; }
    // the foot's rim: a thin band of thickness below the top ellipse, and the contact line where it meets the cloth
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = ptRoomLg(ctx, -80, 0, 80, 0, [[0, 'rgba(150,132,118,1)'], [0.4, 'rgba(206,194,180,1)'], [1, 'rgba(120,104,92,1)']]);
    ctx.beginPath(); ctx.ellipse(0, -4, 80, 13, 0, 0, Math.PI); ctx.lineTo(-80, -1); ctx.ellipse(0, -1, 80, 13, 0, Math.PI, 0, true); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(255,246,230,0.55)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.ellipse(0, -4, 79, 12.4, 0, 0.15, Math.PI - 0.15); ctx.stroke();
    ctx.strokeStyle = 'rgba(28,12,4,0.85)'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.ellipse(0, -1, 80.5, 13.3, 0, 0.02, Math.PI - 0.02); ctx.stroke();
    ctx.restore();
}
// party things lying on the cloth in front of the cake: scale and a real table top
function pv3fCakeTable(ctx, t, warm) {
    ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    // a side plate with a fork, bottom left, running out of frame
    { const cx = 120, cy = 1880, rx = 250, ry = 52;
      ctx.fillStyle = 'rgba(40,20,8,0.3)'; ctx.beginPath(); ctx.ellipse(cx + 10, cy + 8, rx + 6, ry + 6, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = lg(ctx, cx - rx, 0, cx + rx, 0, [[0, '#cfc3ae'], [0.6, '#fbf4e8'], [1, '#d9cab2']]); ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, TAU); ctx.fill();
      ctx.strokeStyle = '#5a4434'; ctx.lineWidth = 3.5; ctx.stroke();
      ctx.strokeStyle = 'rgba(130,100,70,0.4)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.ellipse(cx - 4, cy + 3, rx * 0.72, ry * 0.66, 0, 0, TAU); ctx.stroke();
      ctx.fillStyle = 'rgba(244,226,196,0.95)'; ctx.beginPath(); ctx.ellipse(cx + 40, cy - 4, 62, 13, 0.05, 0, TAU); ctx.fill();
      { const r = rngFrom(919); for (let k = 0; k < 26; k++) { const a = r() * TAU, d = Math.sqrt(r()), z = 2 + 4 * r(); ctx.fillStyle = r() < 0.6 ? '#6a3a22' : '#c99a62'; ctx.beginPath(); ctx.ellipse(cx + 30 + Math.cos(a) * d * 120, cy - 2 + Math.sin(a) * d * 24, z, z * 0.6, 0, 0, TAU); ctx.fill(); } }
      // the fork, lying across the rim
      ctx.strokeStyle = 'rgba(40,20,8,0.3)'; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(cx + 160, cy + 14); ctx.lineTo(cx + 330, cy - 8); ctx.stroke();
      ctx.strokeStyle = '#8a8680'; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(cx + 150, cy + 4); ctx.lineTo(cx + 320, cy - 18); ctx.stroke();
      ctx.strokeStyle = '#e8e4dc'; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(cx + 152, cy + 1); ctx.lineTo(cx + 318, cy - 21); ctx.stroke();
      for (let k = 0; k < 4; k++) { ctx.strokeStyle = '#8a8680'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(cx + 150, cy + 4 + (k - 1.5) * 4); ctx.lineTo(cx + 96, cy + 10 + (k - 1.5) * 6); ctx.stroke(); } }
    // a party hat on its side, right
    ptRoomHat(ctx, 960, 1745, 0.95, 1.9, '#4aa8e0', '#f0c040', 3);
    // a curled ribbon
    ctx.strokeStyle = 'rgba(40,20,8,0.25)'; ctx.lineWidth = 6; ctx.beginPath(); for (let k = 0; k <= 40; k++) { const u = k / 40, px = 700 + 220 * u + 22 * Math.sin(u * 14), py = 1862 + 10 * u + 7 * Math.cos(u * 14); k ? ctx.lineTo(px + 4, py + 6) : ctx.moveTo(px + 4, py + 6); } ctx.stroke();
    ctx.strokeStyle = '#e07ab0'; ctx.lineWidth = 5; ctx.beginPath(); for (let k = 0; k <= 40; k++) { const u = k / 40, px = 700 + 220 * u + 22 * Math.sin(u * 14), py = 1862 + 10 * u + 7 * Math.cos(u * 14); k ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.stroke();
    // confetti lying flat, each with its own small shadow
    { const r = rngFrom(4343), C = ['#f2c53c', '#3d9bb8', '#e07ab0', '#7ac36a', '#f08a3c', '#9a7ad8', '#fbf6ea'];
      for (let k = 0; k < 46; k++) { const px = r() * 1080, py = 1500 + Math.pow(r(), 0.9) * 420, z = 4 + 9 * (py - 1500) / 420, a = r() * TAU, c = C[k % C.length];
        if (Math.abs(px - 540) < 330 && py < 1800) continue;
        ctx.save(); ctx.translate(px, py); ctx.scale(1, 0.4); ctx.rotate(a); ctx.fillStyle = 'rgba(40,20,8,0.22)'; ctx.fillRect(-z + 2, -z * 0.6 + 4, 2 * z, 1.2 * z); ctx.fillStyle = c; ctx.fillRect(-z, -z * 0.6, 2 * z, 1.2 * z); ctx.restore(); } }
    ctx.restore();
}
shot(PV3F_T.cake, PV3F_T.fire, (ctx, lt, t, dur) => {
    const cam = camAt(lt, PV3F_F3_CAM), warm = 0.62, bl = pv3fDraught(t);
    pv3PartyBg(ctx, cam, t, 'pv3f3bg', { warm, blur: 9, depth: 0.45, dy: -380, sc: 1.4, room: { guests: [0, 1, 2, 3] } });
    // the dark of the room behind the cake top, so the flames read
    ctx.fillStyle = lg(ctx, 0, 400, 0, 1300, [[0, 'rgba(12,10,16,0)'], [0.5, 'rgba(12,10,16,0.42)'], [1, 'rgba(12,10,16,0.2)']]); ctx.fillRect(0, 0, W, H);
    layer(ctx, cam, 1, () => {
        pv3fCloth(ctx, t, 1480, warm, true);
        pv3fCakeTable(ctx, t, warm);
        pv3fCakeSeated(ctx, PV3F_CAKE.x, PV3F_CAKE.y, PV3F_CAKE.s, t, { lit: 7, warm: 0.9, blow: bl });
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
// a town house at night, partly broken: walls, floors, gutted windows (some glowing from fires inside), a missing
// roof corner on one side, the edge toward the fire lit. o.roof 'gable' | 'flat'; o.brk -1 | 1 (which corner is gone)
function pv3fBlock(ctx, x0, x1, top, bot, seed, c0, c1, o = {}) {
    const r = rngFrom(seed), w = x1 - x0, fh = Math.max(60, w * 0.36), brk = o.brk ?? (r() < 0.5 ? -1 : 1), gable = o.roof === 'gable', bw = w * (0.3 + 0.2 * r()), bd = fh * (0.7 + 0.8 * r());
    const pts = [[x0, bot]];
    if (brk < 0) { pts.push([x0, top + bd], [x0 + bw * 0.4, top + bd - fh * 0.2], [x0 + bw * 0.55, top + bd * 0.5], [x0 + bw, top + fh * 0.25]); }
    else pts.push([x0, top]);
    if (gable) { pts.push([x0 + w * 0.5, top - w * 0.32]); }
    if (brk > 0) { pts.push([x1 - bw, top + fh * 0.25], [x1 - bw * 0.55, top + bd * 0.5], [x1 - bw * 0.4, top + bd - fh * 0.2], [x1, top + bd]); }
    else pts.push([x1, top]);
    pts.push([x1, bot]);
    ctx.fillStyle = lg(ctx, 0, top, 0, bot, [[0, c0], [1, c1]]); pwWarPoly(ctx, pts); ctx.fill();
    ctx.save(); pwWarPoly(ctx, pts); ctx.clip();
    // floor lines and a cornice
    ctx.fillStyle = 'rgba(0,0,0,0.25)'; for (let y = top + fh; y < bot; y += fh) ctx.fillRect(x0, y - 4, w, 5);
    ctx.fillStyle = 'rgba(255,255,255,0.04)'; ctx.fillRect(x0, top, w, 8);
    // windows: dark holes; some burn inside
    const nc = Math.max(2, Math.round(w / fh * 1.2)), cw = w / nc;
    for (let y = top + fh * 0.28; y < bot - fh * 0.5; y += fh) for (let k = 0; k < nc; k++) {
        const wx = x0 + cw * (k + 0.28), ww = cw * 0.44, wh = fh * 0.5, q = r(), burn = q < (o.glow ?? 0.15);
        if (burn) { const f = 0.6 + 0.4 * bd2Flick(o.t + k + y * 0.01, seed + k, 2); ctx.fillStyle = lg(ctx, 0, y, 0, y + wh, [[0, col('#ffb050', 0.9 * f)], [1, col('#d04810', 0.9 * f)]]); ctx.fillRect(wx, y, ww, wh); glow(ctx, wx + ww / 2, y + wh / 2, cw * 0.9, '#ff7a2a', 0.25 * f); }
        else { ctx.fillStyle = 'rgba(8,6,12,0.8)'; ctx.fillRect(wx, y, ww, wh); ctx.fillStyle = 'rgba(255,140,70,0.08)'; ctx.fillRect(wx, y + wh - 3, ww, 3); }
    }
    // the side toward the fire catches its light
    if (o.lit) { ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = lg(ctx, o.lit[0], 0, o.lit[1], 0, [[0, col('#ff7a30', 0.32 * (o.litK ?? 1))], [1, 'rgba(255,122,48,0)']]); ctx.fillRect(x0 - 10, top - w, w + 20, bot - top + w); ctx.globalCompositeOperation = 'source-over'; }
    // the top edge catches the glow of the sky
    ctx.restore();
    ctx.strokeStyle = col('#ff9a50', 0.35 * (o.litK ?? 0.6)); ctx.lineWidth = 2.5; ctx.beginPath(); for (let i = 1; i < pts.length - 1; i++) i === 1 ? ctx.moveTo(pts[i][0], pts[i][1]) : ctx.lineTo(pts[i][0], pts[i][1]); ctx.stroke();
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
    // the far town: low blue-black blocks, a church tower without its spire
    const r = rngFrom(5151);
    for (let i = 0; i < 9; i++) { const x0 = -80 + i * 140 + 20 * r(), w = 120 + 70 * r(), top = 650 + 60 * r(); pv3fBlock(ctx, x0, x0 + w, top, 1300, 600 + i, '#1c1e30', '#121220', { t, glow: 0.06, roof: r() < 0.5 ? 'gable' : 'flat', litK: 0.3 }); }
    pv3fBlock(ctx, 640, 720, 520, 1300, 690, '#1c1e30', '#121220', { t, glow: 0, brk: 1, litK: 0.3 });
    // smoke columns from every fire, leaning with the wind (thin, dark, lit from below)
    F.forEach((p, i) => pwWarColumn(ctx, t, { x: p[0] + 10, y: p[1] - 50, h: 560 + 160 * hash(i * 2.2), w: 60 + 26 * (p[2] + 1), lean: 200, seed: 640 + i, speed: 0.04, a: 0.4, cl: '#6a3e34', cm: '#2c2430', cd: '#121320', n: 7 }));
    // the fires: each burns out of the top of a house; the fire is drawn first so the roofline cuts its base
    const order = F.map((p, i) => i).sort((a, b) => F[a][1] - F[b][1]);
    for (const i of order) {
        const p = F[i], near = clamp((p[1] - 740) / 160), s = 0.6 + 0.4 * near, w = 170 + 60 * near + 30 * hash(i * 9.1), top = p[1] + 34 * s, off = 0.3 + 0.4 * hash(i * 3.3);
        pv3fFire(ctx, p[0], p[1], s, t, i + 1, wind, 1);
        const c0 = ttHex(mix('#2e2636', '#40262a', near)), c1 = ttHex(mix('#17151f', '#1c1318', near));
        pv3fBlock(ctx, p[0] - w * off, p[0] + w * (1 - off), top, 1320, 700 + i, c0, c1, { t, glow: 0.1, roof: 'flat', brk: i % 2 ? 1 : -1, lit: [p[0], p[0] + (i < 3 ? -w : w)], litK: 0.8 + 0.4 * near });
        // flames still licking over the broken roofline in front
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(ctx, p[0], top + 4, 70 * s, '#ffb060', 0.5 * bd2Flick(t, i + 5, 1.6)); ctx.restore();
    }
    // the street: a wide cobbled road toward a far square; the wet stones hold the fires
    const VP = [540, 1180];
    ctx.fillStyle = lg(ctx, 0, 1290, 0, H, [[0, '#2a1e22'], [0.35, '#1a1418'], [1, '#0c0a10']]); ctx.fillRect(-200, 1290, W + 400, H);
    ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 2; for (let i = -12; i <= 12; i++) { ctx.beginPath(); ctx.moveTo(VP[0] + i * 40, 1300); ctx.lineTo(VP[0] + i * 190, H + 40); ctx.stroke(); }
    for (let k = 0; k < 14; k++) { const yy = 1300 + Math.pow(k / 13, 1.8) * 640; ctx.beginPath(); ctx.moveTo(-100, yy); ctx.lineTo(W + 100, yy); ctx.stroke(); }
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (const p of F) { const near = clamp((p[1] - 740) / 160); for (let j = 0; j < 5; j++) { const yy = 1330 + j * 70 + 30 * near, a = 0.16 * (1 - j / 5) * (0.6 + 0.4 * Math.sin(t * 5 + j + p[0])); ctx.fillStyle = col('#ff8a3a', a * fk); ctx.fillRect(p[0] - 14 + 6 * Math.sin(t * 3 + j * 2), yy, 28, 26); } glow(ctx, p[0], 1360, 90, '#ff7a2a', 0.18 * fk); }
    ctx.restore();
    // rubble on both sides of the road
    const rr = rngFrom(5252); for (let i = 0; i < 70; i++) { const side = i % 2 ? 1 : -1, d = rr(), x = 540 + side * (250 + 420 * d + 60 * rr()), y = 1300 + 620 * d * d + 40 * rr(), sz = 10 + 46 * d * (0.5 + rr());
        ctx.fillStyle = ttHex(mix('#3a2a2a', '#140e14', d)); ctx.beginPath(); ctx.moveTo(x - sz, y); ctx.lineTo(x - sz * 0.5, y - sz * 0.6); ctx.lineTo(x + sz * 0.4, y - sz * 0.7); ctx.lineTo(x + sz, y); ctx.closePath(); ctx.fill();
        ctx.fillStyle = 'rgba(255,140,70,0.3)'; ctx.fillRect(x - sz * 0.5, y - sz * 0.66, sz * 0.9, 2.5); }
    // near rubble mounds out of focus at the bottom corners, rimmed by the fire
    soft(ctx, 'pv3f4fg', 4, x => { for (const [mx, my, rw, rh] of [[150, 1880, 420, 260], [960, 1900, 380, 230], [560, 2010, 300, 140]]) { const rq = rngFrom(mx), pts = []; for (let i = 0; i <= 10; i++) { const a = Math.PI * (1 - i / 10); pts.push([mx + Math.cos(a) * rw * (0.8 + 0.3 * rq()), my - Math.sin(a) * rh * (0.75 + 0.35 * rq())]); }
        x.fillStyle = '#0c080c'; pwWarPoly(x, pts); x.fill(); x.strokeStyle = 'rgba(255,130,60,0.45)'; x.lineWidth = 4; x.beginPath(); pts.slice(2, 8).forEach((q, i) => i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1])); x.stroke(); } });
    // the near houses framing the street, dark, their inner edges catching the firelight
    pv3fBlock(ctx, -260, 150, 300, 2000, 781, '#1a1218', '#08060a', { t, glow: 0, brk: 1, lit: [150, 0], litK: 0.45 });
    pv3fBlock(ctx, 940, 1340, 380, 2000, 782, '#1a1218', '#08060a', { t, glow: 0.04, brk: -1, lit: [940, 1080], litK: 0.45 });
}
// round 2: a distant, layered ruined skyline instead of the street of blocks. Three depth layers of broken silhouettes
// (gables, a gable with its rafters bare, flat roofs with ragged breaks, chimneys, a broken generic tower and a water
// tower; no flags, no insignia), hazier and lighter with distance; the horizon glows from below; smoke columns rise
// from every fire, their undersides lit orange; dark rubble in the foreground. Each fire still burns on the exact
// screen point of its candle flame, out of a broken roof in the layer that matches its height on screen.
function pv3fFireS(p) { return 0.6 + 0.4 * clamp((p[1] - 740) / 160); }
const PV3F_SKY_L = [   // [top range, width range, colour top, colour bottom, rim strength]
    { y: [690, 760], w: [46, 104], c0: '#4a3446', c1: '#2a1e2e', rim: 0.35, win: 0 },
    { y: [790, 860], w: [80, 150], c0: '#2c1e2a', c1: '#18121c', rim: 0.6, win: 0.5 },
    { y: [870, 940], w: [120, 210], c0: '#1a1218', c1: '#0c080c', rim: 0.85, win: 0.8 }];
function pv3fFireLayer(p) { return p[1] < 800 ? 0 : p[1] < 870 ? 1 : 2; }
function pv3fRoofs(li, fires) {
    const L = PV3F_SKY_L[li], r = rngFrom(8100 + li * 37), out = [];
    let x = -160 - 40 * r();
    while (x < W + 160) {
        const w = lerp(L.w[0], L.w[1], r()), a = x, b = x + w;
        const f = fires.find(p => p[0] > a + 10 && p[0] < b - 10);
        let top = lerp(L.y[0], L.y[1], r()), type;
        if (f) { top = f[1] + 30 * pv3fFireS(f) - 3; type = 'fire'; }
        else { const q = r(); type = q < 0.3 ? 'gable' : q < 0.45 ? 'rafters' : q < 0.62 ? 'chimney' : 'flat'; }
        out.push({ a, b, top, type, f, j: r(), k: r() });
        x = b;
    }
    return out;
}
function pv3fRoofPts(B) {
    const pts = [];
    for (const q of B) {
        const w = q.b - q.a, m = (q.a + q.b) / 2, T = q.top;
        if (q.type === 'gable') { const e = T + w * 0.42; pts.push([q.a, e], [m, T], [q.b, e]); }
        else if (q.type === 'rafters') { const e = T + w * 0.42; pts.push([q.a, e], [m - w * 0.04, T + 2], [m + w * 0.06, T + w * 0.12], [m + w * 0.14, T + w * 0.3], [m + w * 0.26, T + w * 0.22], [q.b - w * 0.1, T + w * 0.5], [q.b, e]); }
        else if (q.type === 'chimney') { const cx = q.a + w * (0.2 + 0.5 * q.j); pts.push([q.a, T], [cx - 7, T], [cx - 7, T - 26], [cx + 7, T - 26], [cx + 7, T], [q.b, T]); }
        else if (q.type === 'fire') { const fx = q.f[0]; pts.push([q.a, T - 10], [fx - 46, T - 6], [fx - 28, T + 4], [fx - 12, T - 2], [fx, T + 6], [fx + 14, T], [fx + 30, T + 8], [fx + 48, T - 4], [q.b, T - 12]); }
        else { pts.push([q.a, T], [q.a + w * 0.35, T]); if (q.j < 0.6) pts.push([q.a + w * 0.45, T + 10 + 14 * q.k], [q.a + w * 0.55, T + 4], [q.a + w * 0.66, T + 18 + 10 * q.j]); pts.push([q.a + w * 0.76, T + 2], [q.b, T]); }
    }
    return pts;
}
function pv3fSkyLayer(ctx, t, li, fires, bottom) {
    const L = PV3F_SKY_L[li], B = pv3fRoofs(li, fires), top = pv3fRoofPts(B), poly = [[-200, bottom]].concat(top, [[W + 200, bottom]]);
    ctx.fillStyle = lg(ctx, 0, L.y[0] - 60, 0, bottom, [[0, L.c0], [0.4, L.c1], [1, L.c1]]); pwWarPoly(ctx, poly); ctx.fill();
    ctx.save(); pwWarPoly(ctx, poly); ctx.clip();
    // bare rafters over the broken roofs, a few windows (dark, or lit by fire inside), the glow of the fires behind
    for (const q of B) { const w = q.b - q.a;
        if (q.type === 'rafters') { ctx.strokeStyle = L.c1; ctx.lineWidth = 3; }
        if (L.win > 0 && q.type !== 'fire') { const r = rngFrom(Math.round(q.a * 7) + li), fh = 34 + 10 * li, n = Math.max(1, Math.floor(w / 40));
            for (let y = q.top + 20; y < bottom - 30; y += fh) for (let k = 0; k < n; k++) { const v = r(); if (v > 0.55 * L.win) continue; const wx = q.a + (k + 0.3) * w / n, ww = 0.4 * w / n, wh = fh * 0.45;
                if (v < 0.06) { ctx.fillStyle = col('#ff9a40', 0.55 + 0.3 * bd2Flick(t + k, Math.round(q.a) + k, 2)); } else ctx.fillStyle = 'rgba(6,4,8,0.55)'; ctx.fillRect(wx, y, ww, wh); } } }
    ctx.globalCompositeOperation = 'lighter';
    for (const p of fires) { const d = Math.abs(pv3fFireLayer(p) - li); ctx.fillStyle = rg(ctx, p[0], p[1] + 60, 10, 300, [[0, col('#ff7a30', 0.28 / (1 + d))], [1, 'rgba(255,120,48,0)']]); ctx.fillRect(p[0] - 320, p[1] - 200, 640, 620); }
    ctx.globalCompositeOperation = 'source-over';
    ctx.restore();
    // bare rafters standing up out of the broken roofs
    for (const q of B) if (q.type === 'rafters') { const w = q.b - q.a, m = (q.a + q.b) / 2; ctx.strokeStyle = L.c1; ctx.lineWidth = 3.5;
        for (let k = 0; k < 4; k++) { const x0 = m + w * (0.08 + 0.09 * k), y0 = q.top + w * (0.14 + 0.08 * k); ctx.beginPath(); ctx.moveTo(x0, y0 + 14); ctx.lineTo(x0 + w * 0.05, y0 - 16 - 6 * (k % 2)); ctx.stroke(); } }
    // the roofline catches the fire: a soft rim, strongest near each fire of this layer
    ctx.strokeStyle = col('#ff9a50', 0.08 * L.rim); ctx.lineWidth = 2; ctx.beginPath(); top.forEach((q, i) => i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])); ctx.stroke();
    for (const p of fires) if (pv3fFireLayer(p) === li) { ctx.save(); ctx.beginPath(); ctx.arc(p[0], p[1] + 40, 190, 0, TAU); ctx.clip(); ctx.strokeStyle = col('#ffb060', 0.75 * L.rim); ctx.lineWidth = 3.5; ctx.beginPath(); top.forEach((q, i) => i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])); ctx.stroke(); ctx.restore(); }
}
function pv3fWaterTower(ctx, x, base, top, c) {   // a plain water tank on four legs (silhouette)
    ctx.strokeStyle = c; ctx.lineWidth = 5; ctx.beginPath(); for (const dx of [-30, -11, 11, 30]) { ctx.moveTo(x + dx * 0.8, top + 50); ctx.lineTo(x + dx, base); } ctx.stroke();
    ctx.lineWidth = 2.5; ctx.beginPath(); for (let y = top + 70; y < base - 10; y += 34) { ctx.moveTo(x - 28, y); ctx.lineTo(x + 28, y + 30); ctx.moveTo(x + 28, y); ctx.lineTo(x - 28, y + 30); } ctx.stroke();
    ctx.fillStyle = c; ctx.beginPath(); ctx.roundRect(x - 40, top + 10, 80, 46, 8); ctx.fill(); ctx.beginPath(); ctx.moveTo(x - 44, top + 12); ctx.lineTo(x, top - 12); ctx.lineTo(x + 44, top + 12); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = col('#ff9a50', 0.25); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - 44, top + 12); ctx.lineTo(x, top - 12); ctx.lineTo(x + 44, top + 12); ctx.stroke();
}
function pv3fBrokenTower(ctx, x, w, base, top, c) {   // a plain square tower (a mill or a school's), its top broken off
    ctx.fillStyle = c; pwWarPoly(ctx, [[x - w / 2, base], [x - w / 2, top + 30], [x - w * 0.3, top + 8], [x - w * 0.1, top + 26], [x + w * 0.05, top], [x + w * 0.22, top + 34], [x + w / 2, top + 18], [x + w / 2, base]]); ctx.fill();
    ctx.fillStyle = 'rgba(4,2,6,0.6)'; for (let y = top + 60; y < base - 60; y += 70) { ctx.fillRect(x - w * 0.22, y, w * 0.14, 34); ctx.fillRect(x + w * 0.08, y, w * 0.14, 34); }
    ctx.fillStyle = col('#ff8a3a', 0.35); ctx.fillRect(x + w * 0.08, top + 130, w * 0.14, 34);
    ctx.strokeStyle = col('#ff9a50', 0.3); ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(x - w / 2, top + 30); ctx.lineTo(x - w * 0.3, top + 8); ctx.lineTo(x - w * 0.1, top + 26); ctx.lineTo(x + w * 0.05, top); ctx.lineTo(x + w * 0.22, top + 34); ctx.lineTo(x + w / 2, top + 18); ctx.stroke();
}
function pv3fSkyline(ctx, t, cam) {
    const F = PV3F_FLAMES, wind = 0.38, fk = bd2Flick(t, 7, 1.4), L1 = fn => layer(ctx, cam, 1, fn);
    // the sky and the smoke are drawn soft (out of focus, at half resolution under the same camera)
    soft(ctx, 'pv3f4sky', 3, x => layer(x, cam, 1, () => {
        pv3fNightSky(x, t);
        // the horizon glows from below: the whole far edge of the town is burning
        x.save(); x.globalCompositeOperation = 'lighter';
        x.fillStyle = lg(x, 0, 460, 0, 1000, [[0, 'rgba(255,110,50,0)'], [0.65, `rgba(255,110,50,${0.32 * (0.85 + 0.15 * fk)})`], [1, 'rgba(255,140,70,0.42)']]); x.fillRect(-300, 460, W + 600, 560);
        x.restore();
    }));
    // one column per fire, leaning with the wind, the underside lit orange by the fire (softer still)
    soft(ctx, 'pv3f4smoke', 6, x => layer(x, cam, 1, () => F.forEach((p, i) => pwWarColumn(x, t, { x: p[0] + 6, y: p[1] - 40, h: 660 + 200 * hash(i * 2.2), w: 70 + 26 * pv3fFireS(p), lean: 230, seed: 640 + i, speed: 0.045, a: 0.62, cl: '#d08050', cm: '#5a3a3a', cd: '#201a26', n: 10 }))));
    const byL = [0, 1, 2].map(li => F.filter(p => pv3fFireLayer(p) === li));
    L1(() => {
        // far layer (with a broken tower and a water tower), then the middle, then the near; each layer's fires go in first
        // so the roofline cuts the base of the flames
        for (const li of [0, 1, 2]) {
            for (const p of byL[li]) pv3fFire(ctx, p[0], p[1], pv3fFireS(p), t, F.indexOf(p) + 1, wind, 1);
            if (li === 0) { pv3fBrokenTower(ctx, 668, 62, 800, 572, '#43303f'); pv3fWaterTower(ctx, 1004, 760, 612, '#45323f'); }
            pv3fSkyLayer(ctx, t, li, byL[li], 1500);
            for (const p of byL[li]) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(ctx, p[0], p[1] + 30 * pv3fFireS(p), 70 * pv3fFireS(p), '#ffb060', 0.45 * bd2Flick(t, F.indexOf(p) + 5, 1.6)); ctx.restore(); }
            if (li < 2) { const y0 = PV3F_SKY_L[li + 1].y[0] - 120; ctx.fillStyle = lg(ctx, 0, y0, 0, y0 + 360, [[0, 'rgba(120,60,50,0)'], [1, `rgba(120,60,50,${0.22 - 0.08 * li})`]]); ctx.fillRect(-200, y0, W + 400, 360); }
        }
        // the open ground before the town: a field of rubble and broken brick, wet in places, holding the fires' light
        ctx.fillStyle = lg(ctx, 0, 1000, 0, H, [[0, '#24161a'], [0.4, '#100a0e'], [1, '#060408']]); ctx.fillRect(-200, 1010, W + 400, H);
        ctx.fillStyle = lg(ctx, 0, 980, 0, 1040, [[0, 'rgba(14,8,12,0)'], [0.6, 'rgba(14,8,12,0.7)'], [1, 'rgba(14,8,12,0)']]); ctx.fillRect(-200, 980, W + 400, 60);
        ctx.save(); ctx.globalCompositeOperation = 'lighter';
        for (const p of F) { const q = rngFrom(Math.round(p[0])); for (let j = 0; j < 7; j++) { const yy = 1030 + j * 34 + 8 * q(), a = 0.2 * (1 - j / 7) * (0.6 + 0.4 * Math.sin(t * 5 + j + p[0])); ctx.fillStyle = col('#ff8a3a', a * fk); ctx.fillRect(p[0] - 10 - 8 * j * 0.3 + 5 * Math.sin(t * 3 + j * 2), yy, 20 + 3 * j, 12); } }
        ctx.fillStyle = lg(ctx, 0, 1010, 0, 1620, [[0, `rgba(255,120,50,${0.2 * fk})`], [0.5, 'rgba(200,90,50,0.1)'], [1, 'rgba(255,120,50,0)']]); ctx.fillRect(-200, 1010, W + 400, 610);
        ctx.restore();
        const rr = rngFrom(5252);
        for (let i = 0; i < 150; i++) { const d = Math.pow(rr(), 1.3), x = -60 + rr() * (W + 120), y = 1020 + 560 * d, sz = 6 + 40 * d * (0.5 + rr()), a = rr() * 0.6 - 0.3;
            ctx.save(); ctx.translate(x, y); ctx.rotate(a * 0.3);
            ctx.fillStyle = ttHex(mix('#3a2626', '#100a0e', d)); ctx.beginPath(); ctx.moveTo(-sz, 0); ctx.lineTo(-sz * 0.6, -sz * 0.55); ctx.lineTo(sz * 0.3, -sz * 0.7); ctx.lineTo(sz, -sz * 0.2); ctx.lineTo(sz * 0.9, 0); ctx.closePath(); ctx.fill();
            ctx.fillStyle = col('#ff9a50', 0.35 * (1 - d * 0.6)); ctx.fillRect(-sz * 0.6, -sz * 0.66, sz * 0.9, Math.max(1.5, sz * 0.06)); ctx.restore(); }
    });
    // foreground rubble: broken slabs, a wall stub with an empty window on the left, a fallen beam on the right, black
    // against the glow, their top edges rimmed by it (soft: out of focus)
    soft(ctx, 'pv3f4fg', 3, x => layer(x, cam, 1, () => {
        const rim = (pts, a) => { x.strokeStyle = col('#ff8a40', a); x.lineWidth = 5; x.beginPath(); pts.forEach((q, i) => i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1])); x.stroke(); };
        for (const [mx, my, rw, rh, sd] of [[120, 1720, 460, 330, 11], [980, 1780, 420, 280, 12], [560, 2000, 520, 200, 13]]) { const rq = rngFrom(sd), pts = [];
            for (let i = 0; i <= 12; i++) { const a = Math.PI * (1 - i / 12); pts.push([mx + Math.cos(a) * rw * (0.85 + 0.25 * rq()), my - Math.sin(a) * rh * (0.6 + 0.5 * rq())]); }
            x.fillStyle = '#040306'; pwWarPoly(x, [[mx - rw * 1.2, H + 200]].concat(pts, [[mx + rw * 1.2, H + 200]])); x.fill(); rim(pts.slice(2, 10), 0.4); }
        const wall = [[-40, H + 100], [-40, 1180], [60, 1150], [110, 1210], [150, 1190], [200, 1330], [250, 1360], [270, H + 100]];
        x.fillStyle = '#09070c'; pwWarPoly(x, wall); x.fill(); rim(wall.slice(1, 7), 0.6);
        x.fillStyle = 'rgba(255,120,50,0.3)'; x.fillRect(60, 1300, 70, 110);
        x.strokeStyle = '#07050a'; x.lineWidth = 34; x.lineCap = 'round'; x.beginPath(); x.moveTo(760, 1580); x.lineTo(1120, 1440); x.stroke(); x.strokeStyle = col('#ff8a40', 0.45); x.lineWidth = 5; x.beginPath(); x.moveTo(770, 1563); x.lineTo(1120, 1424); x.stroke();
    }));
}
// heat haze over the fires: thin horizontal strips of the frame shifted a few pixels, a pure function of t
function pv3fHeatHaze(ctx, t, y0, y1, amp) {
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); const src = ctx.canvas;
    for (let y = Math.max(0, Math.floor(y0)); y < Math.min(H, y1); y += 6) { const f = Math.sin(Math.PI * (y - y0) / (y1 - y0)), dx = amp * f * (Math.sin(y * 0.085 + t * 10.5) + 0.5 * Math.sin(y * 0.21 - t * 15.1));
        if (Math.abs(dx) > 0.2) ctx.drawImage(src, 0, y, W, 6, dx, y, W, 6); }
    ctx.restore();
}
shot(PV3F_T.fire, PV3F_T.conf, (ctx, lt, t, dur) => {
    const cam = camAt(lt, [[0, { x: 0, y: 0, z: 1, r: 0 }], [dur, { x: 6, y: -24, z: 1.06, r: -0.004 }, u => u]]), fk = bd2Flick(t, 3, 1.5);
    pv3fSkyline(ctx, t, cam);
    pv3fHeatHaze(ctx, t, 520, 960, 2.2);
    pwWarAsh(ctx, t, { n: 50, seed: 4141, k: 0.8, wind: 40, embers: 3.2, calm: 1 });
    const L = PV3F_FLAMES.map((p, i) => { const q = bd2Scr(cam, 1, p[0], p[1]); return { x: q[0], y: q[1] + 40, r: 520, c: '#ff8a3a', k: 0.55 * bd2Flick(t, i + 2, 1.5) }; });
    bd2Light(ctx, '#6a6a96', L.concat([{ x: 540, y: 1500, r: 900, c: '#ff7a30', k: 0.3 * fk }]), { bloom: false });
    // the bridge: for 3 frames the candle-gold still sits inside each fire
    pv3fBridge(ctx, lt, PV3F_FLAMES.map(p => [p[0], p[1], 90]), '#ffd890', 1, 0.05);
}, { post: { grade: 'rgba(255,110,50,0.16)', vig: 0.95, grain: 0.085, bloom: 0.2 }, name: 'F4 match cut: the seven flames become fires along the street at night' });

// ============================================================================ F5 / F6 · confetti -> ash (27.692-29.538)
// One particle field in screen space runs through both shots without a break: at the party the pieces are confetti,
// after the cut on 28.615 the very same pieces, on the same paths, are ash. The father's face and the young soldier's
// face sit at the same place and size: the same man, five years apart. Both watch one piece fall past (the hero).
const PV3F_FACE = { cx: 540, cy: 840, s: 1.9, twist: -0.12 };
function pv3fFlakeField() {
    if (pv3fFlakeField.c) return pv3fFlakeField.c;
    const r = rngFrom(2828), P = [];
    for (let i = 0; i < 74; i++) { const d = Math.pow(r(), 1.1); P.push({ x0: -60 + r() * 1200, y0: -900 + r() * 2600, d, v: 60 + 120 * d, sw: 20 + 50 * r(), ph: r() * TAU, fl: 1.2 + 2 * r(), sz: 8 + 26 * d * d + 4 * r(), c: Math.floor(r() * 6), k: r(), rot: r() * TAU }); }
    P.push({ hero: 1, x0: 215, y0: 420, d: 0.78, v: 140, sw: 34, ph: 1.2, fl: 1.6, sz: 19, c: 0, k: 0.1, rot: 0.5 });
    return pv3fFlakeField.c = P;
}
function pv3fFlakePos(p, tt) { const y = p.y0 + p.v * tt, yy = p.hero ? y : ((y + 300) % 2300 + 2300) % 2300 - 300; return [p.x0 + p.sw * Math.sin(tt * 0.6 + p.ph), yy]; }
// ash: 0 confetti, 1 ash. Big near pieces stay off the face.
function pv3fFlakes(ctx, t, ash, o = {}) {
    const tt = t - PV3F_T.conf, F = PV3F_FACE;
    ctx.save();
    for (const p of pv3fFlakeField()) {
        if (o.hero ? !p.hero : (p.hero || !!o.near !== (p.d > 0.82))) continue;
        const [x, y] = pv3fFlakePos(p, tt), ex = (x - F.cx) / 250, ey = (y - (F.cy - 80)) / 320, keep = p.hero ? 1 : clamp((ex * ex + ey * ey - 0.6) / 0.6 + (1 - p.d) * 0.8);
        if (keep <= 0.02 || y < -80 || y > H + 80) continue;
        const flip = Math.cos(tt * p.fl + p.ph), sz = p.sz;
        ctx.save(); ctx.translate(x, y); ctx.rotate(p.rot + tt * (0.4 + p.k)); ctx.scale(1, 0.2 + 0.8 * Math.abs(flip)); ctx.globalAlpha = keep * (0.5 + 0.5 * p.d) * (o.a ?? 1);
        if (!ash) { ctx.fillStyle = PT_ROOM_PARTY[p.c]; if (p.k < 0.65) ctx.fillRect(-sz, -sz * 0.6, sz * 2, sz * 1.2); else { ctx.beginPath(); ctx.arc(0, 0, sz * 0.8, 0, TAU); ctx.fill(); }
            ctx.fillStyle = flip > 0 ? 'rgba(255,255,255,0.3)' : 'rgba(0,0,0,0.12)'; ctx.fillRect(-sz, -sz * 0.6, sz * 2, sz * 0.4); }
        else { const g = ['#d8d4cc', '#a9a6a2', '#6a6866', '#c8bca8', '#3e3c3e', '#e2dccf'][p.c];
            ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-sz, -sz * 0.2); ctx.lineTo(-sz * 0.3, -sz * 0.62); ctx.lineTo(sz * 0.7, -sz * 0.45); ctx.lineTo(sz, sz * 0.24); ctx.lineTo(sz * 0.1, sz * 0.6); ctx.lineTo(-sz * 0.7, sz * 0.38); ctx.closePath(); ctx.fill();
            if (p.k < 0.28 || p.hero) { ctx.strokeStyle = `rgba(255,140,60,${0.8 * (0.6 + 0.4 * Math.sin(tt * 7 + p.ph))})`; ctx.lineWidth = Math.max(1.5, sz * 0.14); ctx.stroke(); glow(ctx, 0, 0, sz * 2.2, '#ff8a3a', 0.25); } }
        ctx.restore();
    }
    ctx.restore();
}
// the hero piece: where both men look
function pv3fHero(t) { const p = pv3fFlakeField().find(q => q.hero); return pv3fFlakePos(p, t - PV3F_T.conf); }
function pv3fLookAt(t, F) { const h = pv3fHero(t); return { lookX: clamp((h[0] - F.cx) / 420, -0.6, 0.6), lookY: clamp((h[1] - (F.cy - 120)) / 520, -0.55, 0.5) }; }
const PV3F_F5_DAD = [[0, { browIn: 0.3, browUp: 0.25, wide: 0.08, jaw: 0.05, smile: 0.06, pallor: 0.18, yaw: -0.1, pitch: 0.02, roll: -0.02 }], [0.9, { browIn: 0.4, browUp: 0.3, jaw: 0.07, pitch: 0.05 }]];
shot(PV3F_T.conf, PV3F_T.ash, (ctx, lt, t, dur) => {
    const cam = camAt(lt, [[0, { x: 0, y: 0, z: 1.02, r: 0 }], [dur, { x: 0, y: 10, z: 1.06, r: 0 }, u => u]]), F = PV3F_FACE;
    pv3PartyBg(ctx, cam, t, 'pv3f5bg', { warm: 0.42, blur: 8, depth: 0.45, dy: -240, sc: 1.35, room: { guests: [0, 1, 2, 3] } });
    pv3fFlakes(ctx, t, 0);
    const ex = Object.assign(azEx(PV3F_F5_DAD, lt, []), pv3fLookAt(t, F));
    // V4: alive but far away: one slow, heavy blink (0.42-0.68), a held breath let out unevenly, a slight head drift late
    { const d = lt - 0.42; if (d > 0 && d < 0.26) ex.blink = Math.max(ex.blink || 0, Math.sin(Math.PI * Math.min(1, d / 0.26)) ** 0.7); const dv = pv3fDart(t, 51, 0.05); ex.lookX = (ex.lookX || 0) + dv[0] * 0.6; ex.lookY = (ex.lookY || 0) + dv[1]; }
    stCU(ctx, cam, { P: PT_DAD, ex, Lt: ptLt(PT_LT.numb, PT_LT.party, 0.4), t, cx: F.cx, cy: F.cy, s: F.s, twist: F.twist, lean: 0, armL: null, armR: null, breath: 0.5 + 0.5 * Math.sin(lt * 3.2 + 0.7 * Math.sin(lt * 1.9)), breathK: 0.6, head: { dx: 3 * pv3fSt(lt, 0.5, 0.9) + 1.5 * Math.sin(lt * 2.3), dy: 2 * Math.sin(lt * 3.2) } });
    soft(ctx, 'pv3f5near', 5, x => pv3fFlakes(x, t, 0, { near: 1 }));
    pv3fFlakes(ctx, t, 0, { hero: 1 });
    bd2Light(ctx, '#7c8296', [{ x: 200, y: 1400, r: 1100, c: '#ffc078', k: 0.5 * bd2Flick(t, 5, 0.7) }, { x: 760, y: 300, r: 1200, c: '#c8d4ec', k: 0.4 }], { bloom: false });
}, { post: { grade: 'rgba(130,150,190,0.2)', vig: 0.92, grain: 0.08, bloom: 0.08 }, name: 'F5 confetti drifts past his still face, slow' });
const PV3F_F6_S = [[0, { browIn: 0.55, browUp: 0.45, wide: 0.15, jaw: 0.1, open: 1.1, sweat: 0.3, yaw: -0.1, pitch: 0.02, roll: -0.02 }],
    [PT_BB(15, 3) - PV3F_T.ash - 0.06, { blink: 0 }], [PT_BB(15, 3) - PV3F_T.ash, { blink: 1, browIn: 0.7 }, { shape: 'snap' }], [PT_BB(15, 3) - PV3F_T.ash + 0.1, { blink: 0, pitch: -0.07, browUp: 0.65, wide: 0.3 }, { shape: 'settle' }]];
shot(PV3F_T.ash, PV3F_T.ribbon, (ctx, lt, t, dur) => {
    const cam = camAt(lt, [[0, { x: 0, y: 10, z: 1.06, r: 0 }], [dur, { x: 0, y: 16, z: 1.1, r: 0 }, u => u]]), F = PV3F_FACE, up = pv3fSt(t, PT_BB(15, 3), PT_BB(15, 3) + 0.2);
    pwBg(ctx, cam, t, 'pv3f6bg', { blur: 6, depth: 0.5, dy: 80, war: { dust: 0.2 } });
    pv3fFlakes(ctx, t, 1);
    const lk = pv3fLookAt(t, F), ex = Object.assign(azEx(PV3F_F6_S, lt, [0.3]), { lookX: lerp(lk.lookX, 0.05, up), lookY: lerp(lk.lookY, -0.5, up) });
    stCU(ctx, cam, { P: PW_SOLDIER, ex, Lt: ptLt(PW_LT.dust, PW_LT.fire, 0.3), t, cx: F.cx, cy: F.cy, s: F.s, twist: F.twist, lean: 0, armL: null, armR: null, breath: 0.5 + 0.5 * Math.sin(lt * 5), breathK: 0.9, head: { dx: 0, dy: -6 * up } });
    soft(ctx, 'pv3f6near', 5, x => pv3fFlakes(x, t, 1, { near: 1 }));
    pv3fFlakes(ctx, t, 1, { hero: 1 });
    pwAsh(ctx, t, { n: 30, seed: 99, k: 0.5, pale: 1, avoid: [[F.cx, F.cy - 80, 260, 320]] });
    pwDayLight(ctx, t, { px: F.cx, py: F.cy - 60, face: 0.18 });
    // the colour of the party for the first 2 frames
    if (lt < 0.035) { ctx.fillStyle = `rgba(255,210,150,${0.25 * (1 - lt / 0.035)})`; ctx.fillRect(0, 0, W, H); }
}, { post: { grade: PW_GRADE, vig: 0.88, grain: 0.08, bloom: 0.1 }, name: 'F6 match cut: the same pieces fall as ash over the young soldier' });

// ============================================================================ F7 · hook B: the red ribbon slides across the tablecloth (29.538-30.462)
// Low across the cloth. The broken balloon lies on the right; its red curling ribbon, caught by the draught from the
// door, uncurls and slides to the left. Its free end comes to rest, a small curled loop, exactly where the friend's
// wristband is in the first frame of F8.
const PV3F_BAND = { x: 768, y: 1040 };   // V4: screen right = his right wrist seen from behind in F8
// the burst balloon without its string (pv3BalloonScrap's drawing; the ribbon is drawn separately)
function pv3fScrap(ctx, x, y, s, flip = 1) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s * flip, s); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    ctx.fillStyle = 'rgba(40,20,10,0.26)'; ctx.beginPath(); ctx.ellipse(-10, 24, 150, 22, 0, 0, TAU); ctx.fill();
    const p = () => { ctx.beginPath(); ctx.moveTo(84, 4); ctx.lineTo(52, -14); ctx.bezierCurveTo(20, -30, -10, -22, -24, -34); ctx.lineTo(-40, -12); ctx.lineTo(-66, -40); ctx.lineTo(-84, -14); ctx.lineTo(-128, -30);
        ctx.bezierCurveTo(-150, -10, -160, 12, -140, 22); ctx.lineTo(-108, 12); ctx.lineTo(-92, 30); ctx.bezierCurveTo(-50, 22, -20, 34, 20, 26); ctx.bezierCurveTo(44, 22, 60, 18, 84, 4); ctx.closePath(); };
    ctx.strokeStyle = '#3a0c0a'; ctx.lineWidth = 6; p(); ctx.stroke(); ctx.fillStyle = lg(ctx, 0, -40, 0, 34, [[0, '#e8483a'], [0.55, '#c0261e'], [1, '#7c1412']]); p(); ctx.fill();
    ctx.strokeStyle = 'rgba(90,12,12,0.55)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-120, 0); ctx.quadraticCurveTo(-70, -8, -30, 6); ctx.moveTo(-50, -14); ctx.quadraticCurveTo(-10, -4, 40, -2); ctx.moveTo(-20, 16); ctx.quadraticCurveTo(20, 10, 56, 8); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,196,176,0.45)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-112, -16); ctx.quadraticCurveTo(-96, -20, -84, -10); ctx.moveTo(0, -18); ctx.quadraticCurveTo(24, -16, 44, -8); ctx.stroke();
    ctx.fillStyle = '#9c1c18'; ctx.strokeStyle = '#3a0c0a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(92, 6, 12, 9, 0.3, 0, TAU); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(100, 0); ctx.lineTo(116, -6); ctx.lineTo(114, 12); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
}
// round 2: the burst balloon as it really lies after a pop: a soft, crumpled scrap of rubber (rounded lobes, folds that
// run into the neck, glossy rubber highlights, the paler torn rim), the rolled lip of the neck and the knot on the left.
// Returns the knot point (where the ribbon is tied).
function pv3fBurst(ctx, x, y, s) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    ctx.fillStyle = rg(ctx, 34, 34, 10, 190, [[0, 'rgba(40,14,8,0.4)'], [1, 'rgba(40,14,8,0)']]); ctx.beginPath(); ctx.ellipse(34, 30, 190, 40, 0, 0, TAU); ctx.fill();
    const body = [[-80, -7], [-62, -24], [-34, -30], [-6, -48], [24, -36], [52, -54], [88, -46], [116, -30], [146, -14], [150, 6], [128, 20], [104, 38], [70, 30], [38, 44], [6, 32], [-26, 30], [-56, 16], [-80, 8]];
    // the neck under the body
    ctx.fillStyle = '#3a0c0a'; ctx.beginPath(); ctx.moveTo(-70, -13); ctx.quadraticCurveTo(-88, -8, -100, -9); ctx.lineTo(-100, 9); ctx.quadraticCurveTo(-88, 9, -70, 14); ctx.closePath(); ctx.fill();
    ctx.fillStyle = lg(ctx, 0, -10, 0, 10, [[0, '#e2483c'], [1, '#8c1814']]); ctx.beginPath(); ctx.moveTo(-70, -10); ctx.quadraticCurveTo(-88, -6, -99, -6); ctx.lineTo(-99, 6); ctx.quadraticCurveTo(-88, 6, -70, 11); ctx.closePath(); ctx.fill();
    smoothPath(ctx, body, true, 0.5); ctx.strokeStyle = '#3a0c0a'; ctx.lineWidth = 5; ctx.stroke();
    smoothPath(ctx, body, true, 0.5); ctx.fillStyle = lg(ctx, 0, -54, 0, 44, [[0, '#f0584a'], [0.45, '#c8281e'], [1, '#741210']]); ctx.fill();
    ctx.save(); smoothPath(ctx, body, true, 0.5); ctx.clip();
    // the folds: darker valleys running from the lobes into the neck, each with a lit ridge beside it
    for (const [ex, ey, c] of [[30, -34, 0.5], [86, -40, 0.45], [140, -6, 0.4], [100, 30, 0.45], [36, 38, 0.4], [60, -4, 0.35]]) {
        ctx.strokeStyle = `rgba(80,8,8,${c})`; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(-74, 0); ctx.quadraticCurveTo((ex - 74) * 0.5, ey * 0.2, ex, ey); ctx.stroke();
        ctx.strokeStyle = 'rgba(255,140,120,0.28)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-70, -3); ctx.quadraticCurveTo((ex - 74) * 0.5, ey * 0.2 - 6, ex, ey - 7); ctx.stroke(); }
    ctx.fillStyle = 'rgba(60,6,6,0.25)'; ctx.beginPath(); ctx.ellipse(40, 26, 120, 18, 0, 0, TAU); ctx.fill();
    ctx.restore();
    // glossy rubber: a few soft specular streaks on the lobes
    ctx.strokeStyle = 'rgba(255,226,214,0.8)'; ctx.lineWidth = 4;
    for (const q of [[-40, -22, -16, -30], [8, -38, 22, -32], [60, -44, 82, -40], [112, -22, 128, -14], [58, 18, 74, 16]]) { ctx.beginPath(); ctx.moveTo(q[0], q[1]); ctx.quadraticCurveTo((q[0] + q[2]) / 2, Math.min(q[1], q[3]) - 4, q[2], q[3]); ctx.stroke(); }
    ctx.fillStyle = 'rgba(255,240,232,0.85)'; for (const q of [[-28, -26, 3], [70, -44, 2.6], [120, -18, 2.2]]) { ctx.beginPath(); ctx.arc(q[0], q[1], q[2], 0, TAU); ctx.fill(); }
    // the torn far end: the inside of the rubber shows paler, a soft curled lip
    ctx.strokeStyle = 'rgba(255,150,136,0.75)'; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(118, -28); ctx.quadraticCurveTo(150, -16, 148, 4); ctx.quadraticCurveTo(140, 16, 126, 20); ctx.stroke();
    ctx.fillStyle = '#e8584a'; ctx.strokeStyle = '#3a0c0a'; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.ellipse(150, -2, 9, 13, 0.3, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffa094'; ctx.beginPath(); ctx.ellipse(151, -3, 4, 7, 0.3, 0, TAU); ctx.fill();
    // the rolled lip of the neck and the knot
    ctx.fillStyle = '#c42c22'; ctx.strokeStyle = '#3a0c0a'; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.ellipse(-102, 0, 7, 11, 0, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,190,176,0.7)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(-102, 0, 5, -2.2, -0.6); ctx.stroke();
    ctx.fillStyle = '#9c1c18'; ctx.strokeStyle = '#3a0c0a'; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.ellipse(-114, 2, 10, 8, 0.2, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,170,150,0.6)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(-116, 0, 5, -2.4, -1.0); ctx.stroke();
    ctx.restore();
    return [x - 118 * s, y + 3 * s];
}
// the table around it: the edge of a cake plate with crumbs and a smear of frosting, a striped paper cup, a party hat
// lying on its side, confetti lying flat on the cloth
function pv3fTableLife(ctx, t, warm) {
    ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    // plate (top left, running out of frame)
    ctx.fillStyle = 'rgba(40,20,10,0.3)'; ctx.beginPath(); ctx.ellipse(110, 712, 250, 96, -0.05, 0, TAU); ctx.fill();
    ctx.fillStyle = lg(ctx, -100, 0, 340, 0, [[0, '#d8ccb8'], [0.6, '#fffaf0'], [1, '#e2d2b8']]); ctx.beginPath(); ctx.ellipse(100, 696, 250, 94, -0.05, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#5a4434'; ctx.lineWidth = 4; ctx.stroke();
    ctx.strokeStyle = 'rgba(130,100,70,0.4)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(96, 700, 178, 62, -0.05, 0, TAU); ctx.stroke();
    // frosting smear and crumbs
    ctx.fillStyle = 'rgba(248,214,222,0.95)'; ctx.beginPath(); ctx.moveTo(40, 690); ctx.bezierCurveTo(90, 664, 170, 676, 210, 700); ctx.bezierCurveTo(170, 716, 110, 718, 60, 708); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(200,140,150,0.6)'; ctx.lineWidth = 2; ctx.stroke();
    { const r = rngFrom(733); for (let k = 0; k < 34; k++) { const a = r() * TAU, d = Math.sqrt(r()), px = 110 + Math.cos(a) * d * 200, py = 700 + Math.sin(a) * d * 70, z = 2 + r() * 5;
        ctx.fillStyle = r() < 0.6 ? '#8a5a32' : (r() < 0.5 ? '#c99a62' : '#f6e8d2'); ctx.beginPath(); ctx.ellipse(px, py, z, z * 0.7, r() * 3, 0, TAU); ctx.fill(); } }
    // paper cup (top right, behind the balloon)
    { const cx = 930, by = 650, h = 170, w0 = 62, w1 = 46;
      ctx.fillStyle = 'rgba(40,20,10,0.3)'; ctx.beginPath(); ctx.ellipse(cx + 26, by + 6, 74, 18, 0, 0, TAU); ctx.fill();
      const cup = () => { ctx.beginPath(); ctx.moveTo(cx - w0, by - h); ctx.lineTo(cx - w1, by); ctx.ellipse(cx, by, w1, 12, 0, Math.PI, 0, true); ctx.lineTo(cx + w0, by - h); ctx.closePath(); };
      cup(); ctx.fillStyle = lg(ctx, cx - w0, 0, cx + w0, 0, [[0, '#d8cfc0'], [0.4, '#fbf6ee'], [1, '#bfb4a4']]); ctx.fill();
      ctx.save(); cup(); ctx.clip(); ctx.fillStyle = '#3d9bb8'; for (let k = -3; k <= 3; k++) { ctx.beginPath(); ctx.moveTo(cx + k * 34 - 8, by - h - 10); ctx.lineTo(cx + k * 26 - 6, by + 14); ctx.lineTo(cx + k * 26 + 6, by + 14); ctx.lineTo(cx + k * 34 + 8, by - h - 10); ctx.closePath(); ctx.fill(); }
      ctx.fillStyle = lg(ctx, cx - w0, 0, cx + w0, 0, [[0, 'rgba(0,0,0,0.25)'], [0.4, 'rgba(255,250,240,0.15)'], [1, 'rgba(0,0,0,0.3)']]); ctx.fillRect(cx - w0, by - h, 2 * w0, h + 14); ctx.restore();
      cup(); ctx.strokeStyle = '#4a3a30'; ctx.lineWidth = 4; ctx.stroke();
      ctx.fillStyle = '#6a3a24'; ctx.beginPath(); ctx.ellipse(cx, by - h, w0, 15, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = '#f6efe2'; ctx.lineWidth = 5; ctx.stroke(); ctx.strokeStyle = '#4a3a30'; ctx.lineWidth = 2; ctx.stroke(); }
    // party hat on its side (lower right)
    ptRoomHat(ctx, 905, 1130, 1.25, 1.95, '#4aa8e0', '#f0c040', 3);
    // confetti lying flat (foreshortened)
    { const r = rngFrom(4242), C = ['#f2c53c', '#3d9bb8', '#e07ab0', '#7ac36a', '#f08a3c', '#9a7ad8', '#fbf6ea'];
      for (let k = 0; k < 64; k++) { const px = r() * 1080, py = 600 + Math.pow(r(), 0.8) * 720, z = 7 + 9 * (py - 600) / 720, a = r() * TAU;
        if (Math.hypot(px - 790, (py - 800) * 1.8) < 230) continue;
        ctx.save(); ctx.translate(px, py); ctx.scale(1, 0.5); ctx.rotate(a); ctx.fillStyle = 'rgba(30,14,8,0.22)'; ctx.fillRect(-z + 2, -z * 0.45 + 3, 2 * z, z * 0.9);
        ctx.fillStyle = C[k % C.length]; ctx.fillRect(-z, -z * 0.45, 2 * z, z * 0.9); ctx.restore(); } }
    ctx.restore();
}
// the curling ribbon: K = the knot, E = the free end, u = how far it has slid and uncurled (0..1)
function pv3fRibbonPts(K, E, u, t, sc = 1) {
    const n = 140, pts = [], loops = lerp(4.2, 3.0, u), L = Math.hypot(E[0] - K[0], E[1] - K[1]), bx = (E[1] - K[1]) / L, by = -(E[0] - K[0]) / L;
    for (let i = 0; i <= n; i++) { const v = i / n, ph = v * loops * TAU - 0.6 - t * 0.9 * (1 - u), A = sc * (46 - 10 * u) * Math.sin(Math.PI * Math.pow(v, 0.8)) * (0.55 + 0.45 * v) + 6;
        const bulge = Math.sin(Math.PI * v) * (70 - 30 * u) * sc;
        pts.push({ x: lerp(K[0], E[0], v) + bx * bulge + A * Math.cos(ph), y: lerp(K[1], E[1], v) + by * bulge + A * 0.42 * Math.sin(ph), sh: Math.sin(ph) }); }
    return pts;
}
function pv3fRibbon(ctx, pts, w, o = {}) {
    // its shadow on the cloth, then the satin strip (a twisted ribbon: the sheen follows the curl)
    ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.strokeStyle = 'rgba(50,20,14,0.22)'; ctx.lineWidth = w + 4; ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p.x + 7, p.y + 12) : ctx.moveTo(p.x + 7, p.y + 12)); ctx.stroke();
    for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], k = 0.5 + 0.5 * b.sh, ww = w * (0.45 + 0.55 * Math.abs(Math.cos(Math.atan2(b.y - a.y, b.x - a.x))));
        ctx.strokeStyle = '#4a0a08'; ctx.lineWidth = ww + 3; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
    for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], k = 0.5 + 0.5 * b.sh, ww = w * (0.45 + 0.55 * Math.abs(Math.cos(Math.atan2(b.y - a.y, b.x - a.x))));
        ctx.strokeStyle = ttHex(mix(mix('#8a1410', '#d8281e', k), '#ff8a76', Math.pow(k, 6) * 0.7)); ctx.lineWidth = ww; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
    ctx.restore();
}
shot(PV3F_T.ribbon, PV3F_T.band, (ctx, lt, t, dur) => {
    const u = easeInOut(clamp(lt / dur), 2), warm = 0.75, cam = camAt(lt, [[0, { x: 60, y: 0, z: 1.04, r: 0 }], [dur, { x: 0, y: 0, z: 1, r: 0 }, v => v]]);
    // the ribbon slides on the kicks: little jerks along an eased path
    const jerk = pv3fEnv(PV3F_KICK, t, 0.02, 0.12) * 0.04, uu = clamp(u + jerk * (1 - u));
    pv3PartyBg(ctx, cam, t, 'pv3f7bg', { warm, blur: 10, depth: 0.45, dy: -640, sc: 1.5, room: { guests: [0, 1, 2] } });
    // low over the cloth: the table plane magnified, the table's life, the scrap and the ribbon drawn at that scale
    layer(ctx, { x: cam.x, y: 150 + cam.y, z: 1.3 * cam.z, r: 0 }, 1, () => ptPovTable(ctx, t, { warm, far: 560, plateDx: 2000, edge: 2600 }));
    ctx.fillStyle = lg(ctx, 0, 0, 0, 560, [[0, 'rgba(10,8,14,0.35)'], [1, 'rgba(10,8,14,0)']]); ctx.fillRect(0, 0, W, 560);
    layer(ctx, { x: cam.x * 0.6, y: 0, z: 1, r: 0 }, 1, () => pv3fTableLife(ctx, t, warm));
    const sx = 790 - cam.x * 0.6, K = pv3fBurst(ctx, sx, 806, 1.9), E0 = [K[0] - 150, 860], E = [lerp(E0[0], PV3F_BAND.x, uu), lerp(E0[1], PV3F_BAND.y, uu)];
    pv3fRibbon(ctx, pv3fRibbonPts(K, E, uu, t, 1.7), 24);
    ptConfetti(ctx, t, { n: 12, seed: 919, warm, area: [0, 600, W, 1300], a: 0.85 });
    // a warm hint of the candles from the far side of the table
    glow(ctx, 520, 470, 700, '#ffb868', 0.22 * bd2Flick(t, 5, 0.8));
    bd2Light(ctx, '#9a8e8c', [{ x: 600, y: 420, r: 1300, c: '#ffc078', k: 0.6 * bd2Flick(t, 5, 0.7) }, { x: 300, y: 1100, r: 700, c: '#ffd8b0', k: 0.25 }], { bloom: false });
    // the frame drains to grey around the red in the last 0.3 s, as at 12.9 s
    const dz = pv3fSt(lt, dur - 0.32, dur - 0.04); if (dz > 0) { pvDesat(ctx, 0.7 * dz); ctx.globalAlpha = dz; pv3fRibbon(ctx, pv3fRibbonPts(K, E, uu, t, 1.7), 24); ctx.globalAlpha = 1; }
}, { post: { grade: 'rgba(200,150,120,0.14)', vig: 0.92, grain: 0.08, bloom: 0.06 }, name: 'F7 hook B: the red ribbon slides across the tablecloth' });

// ============================================================================ F8 · MATCH CUT: the wristband on his swinging wrist; we follow him (30.462-31.385)
// From behind, close: the friend walks away from us into the bright dust, his left arm (screen left) swinging; the faded
// red wristband sits where the ribbon's end lay. He steps on the kicks and draws ahead of us: the frame widens to his
// whole back, the pack, the curls, and the glare he walks into.
// the friend from behind. Local units: origin = the centre of the back of his head; the band's wrist (his right, screen right) at (+250, 840).
function pv3fBackFriend(ctx, t, o) {
    const s = o.s, P = PW_FRIEND, S = pwDusted(PW_SKIN_FRIEND, 0.3), jc = P.sleeve, ink = '#1c1610', ph = o.ph || 0, sw = Math.sin(ph), rim = o.rim ?? 0.8;
    ctx.save(); ctx.translate(o.x, o.y); ctx.scale(s, s); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    const neckY = 150, hipX = 16 * sw, tu = clamp(o.turn || 0);
    // round 2: weight shift. The pelvis drops toward the swinging leg and slides over the planted one; the shoulders
    // counter-tilt and lag; the arms swing wider with the elbows bending on the forward swing
    ctx.save(); ctx.translate(0, neckY + 800); ctx.rotate(0.035 * sw); ctx.translate(0, -(neckY + 800));
    // legs: olive trousers, one forward, one pushing back (its knee bent, the heel up)
    for (const sd of [-1, 1]) { const f = sd * sw, kx = sd * 88 + hipX, ky = neckY + 1150 - 50 * f, fx = sd * 86 + hipX, fy = neckY + 1540 - 150 * Math.max(0, f) + 30 * Math.max(0, -f);
        ctx.fillStyle = ink; b5Cap(ctx, sd * 95 + hipX, neckY + 800, 96, kx, ky, 78, 4); ctx.fill(); b5Cap(ctx, kx, ky, 76, fx, fy, 64 - 10 * Math.max(0, f), 4); ctx.fill();
        const c = pwHex('#4e5440', '#000000', 0.1 + 0.2 * Math.max(0, f)); ctx.fillStyle = lg(ctx, sd * 95 - 90, 0, sd * 95 + 90, 0, [[0, pwHex(c, '#000', 0.3)], [0.4, c], [1, pwHex(c, '#000', 0.4)]]);
        b5Cap(ctx, sd * 95 + hipX, neckY + 800, 96, kx, ky, 78); ctx.fill(); b5Cap(ctx, kx, ky, 76, fx, fy, 64 - 10 * Math.max(0, f)); ctx.fill();
        // the boot: the heel of the back foot lifts and shows its sole
        const bk = Math.max(0, -f); ctx.fillStyle = '#2a2018'; ctx.beginPath(); ctx.ellipse(fx, fy + 40, 70 - 14 * Math.max(0, f), 46 + 30 * bk, 0, 0, TAU); ctx.fill(); if (bk > 0.1) { ctx.fillStyle = col('#4a3a2c', bk); ctx.beginPath(); ctx.ellipse(fx, fy + 60, 56, 30 * bk, 0, 0, TAU); ctx.fill(); }
        ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(kx - 40, ky - 10); ctx.quadraticCurveTo(kx, ky + 14, kx + 40, ky - 10); ctx.stroke(); }
    ctx.restore();
    pv3fUpperXf(ctx, sw);
    // the jacket's back: shoulders, the yoke, the centre seam, the hem over the belt
    const back = () => { ctx.beginPath(); ctx.moveTo(-96, neckY - 10); ctx.bezierCurveTo(-170, neckY + 10, -250, neckY + 30, -262, neckY + 110); ctx.bezierCurveTo(-262, neckY + 400, -214, neckY + 640, -226, neckY + 880);
        ctx.quadraticCurveTo(0, neckY + 900, 226, neckY + 880); ctx.bezierCurveTo(214, neckY + 640, 262, neckY + 400, 262, neckY + 110); ctx.bezierCurveTo(250, neckY + 30, 170, neckY + 10, 96, neckY - 10); ctx.closePath(); };
    ctx.strokeStyle = ink; ctx.lineWidth = 7; back(); ctx.stroke();
    ctx.fillStyle = lg(ctx, -270, 0, 270, 0, [[0, pwHex(jc, '#000', 0.35)], [0.25, pwHex(jc, '#000', 0.08)], [0.55, jc], [1, pwHex(jc, '#000', 0.45)]]); back(); ctx.fill();
    ctx.save(); back(); ctx.clip(); ctx.strokeStyle = col('#ffe2a8', 0.4 * rim); ctx.lineWidth = 16; back(); ctx.stroke(); ctx.restore();
    ctx.save(); back(); ctx.clip();
    ctx.strokeStyle = 'rgba(20,24,12,0.4)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-250, neckY + 170); ctx.quadraticCurveTo(0, neckY + 200, 250, neckY + 170); ctx.moveTo(0, neckY + 200); ctx.lineTo(4, neckY + 880); ctx.stroke();
    ctx.fillStyle = 'rgba(20,24,12,0.28)'; ctx.fillRect(-260, neckY + 820, 520, 70);
    ctx.fillStyle = col('#e6dcc0', 0.16); for (let i = 0; i < 60; i++) { const q = hash(i * 7.1), w2 = hash(i * 3.3); ctx.beginPath(); ctx.arc(-240 + 480 * q, neckY + 40 + 300 * w2 * w2, 2 + 3 * hash(i), 0, TAU); ctx.fill(); }
    // folds pulled by the walk
    ctx.strokeStyle = 'rgba(20,24,12,0.3)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-200, neckY + 700 + 20 * sw); ctx.quadraticCurveTo(-120, neckY + 650, -60, neckY + 690 - 20 * sw); ctx.moveTo(200, neckY + 700 - 20 * sw); ctx.quadraticCurveTo(120, neckY + 650, 60, neckY + 690 + 20 * sw); ctx.stroke();
    ctx.restore();
    // the pack: a worn canvas rucksack, a lid with two buckled straps, a front pocket; its straps run over the shoulders
    const pk = '#5c5a42', pack = (g = 0) => { ctx.beginPath(); ctx.roundRect(-178 - g, neckY + 90 - g, 356 + 2 * g, 560 + 2 * g, 60 + g); };
    ctx.fillStyle = 'rgba(10,8,4,0.35)'; ctx.beginPath(); ctx.roundRect(-176, neckY + 110, 370, 570, 60); ctx.fill();
    ctx.fillStyle = ink; pack(5); ctx.fill(); ctx.fillStyle = lg(ctx, -180, 0, 180, 0, [[0, pwHex(pk, '#000', 0.3)], [0.4, pk], [1, pwHex(pk, '#000', 0.42)]]); pack(); ctx.fill();
    ctx.save(); pack(); ctx.clip();
    ctx.fillStyle = pwHex(pk, '#000', 0.12); ctx.beginPath(); ctx.roundRect(-182, neckY + 70, 364, 190, 50); ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,0.45)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-178, neckY + 258); ctx.quadraticCurveTo(0, neckY + 272, 178, neckY + 258); ctx.stroke();
    ctx.fillStyle = pwHex(pk, '#000', 0.2); ctx.beginPath(); ctx.roundRect(-130, neckY + 380, 260, 230, 30); ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.lineWidth = 4; ctx.stroke();
    ctx.strokeStyle = 'rgba(230,220,190,0.25)'; ctx.setLineDash([9, 7]); ctx.lineWidth = 2.5; ctx.beginPath(); ctx.roundRect(-118, neckY + 392, 236, 206, 24); ctx.stroke(); ctx.setLineDash([]);
    for (const sx of [-70, 70]) { ctx.fillStyle = '#3e3c2c'; ctx.fillRect(sx - 16, neckY + 120, 32, 300); ctx.fillStyle = '#8a8670'; ctx.fillRect(sx - 20, neckY + 300, 40, 26); ctx.fillStyle = '#2a281e'; ctx.fillRect(sx - 12, neckY + 306, 24, 14); }
    ctx.fillStyle = col('#e6dcc0', 0.22); ctx.fillRect(-180, neckY + 90, 360, 40);
    ctx.restore();
    for (const sd of [-1, 1]) { ctx.strokeStyle = ink; ctx.lineWidth = 52; ctx.beginPath(); ctx.moveTo(sd * 120, neckY + 110); ctx.quadraticCurveTo(sd * 150, neckY + 20, sd * 210, neckY + 40); ctx.stroke(); ctx.strokeStyle = '#46442f'; ctx.lineWidth = 42; ctx.stroke(); }
    // neck, ears and the back of his head: tight black curls with faded sides, a little skin at the nape
    ctx.fillStyle = ink; ctx.beginPath(); ctx.roundRect(-66, 40, 132, 130, 30); ctx.fill(); ctx.fillStyle = lg(ctx, -60, 0, 60, 0, [[0, S.dark], [0.4, S.base], [1, pwHex(S.base, S.dark, 0.6)]]); ctx.beginPath(); ctx.roundRect(-60, 44, 120, 124, 26); ctx.fill();
    ctx.fillStyle = 'rgba(30,14,8,0.35)'; ctx.beginPath(); ctx.ellipse(0, 70, 40, 18, 0, 0, TAU); ctx.fill();
    // the collar: a stand collar round the neck
    ctx.fillStyle = ink; ctx.beginPath(); ctx.moveTo(-104, neckY + 4); ctx.quadraticCurveTo(-90, 108, -62, 104); ctx.quadraticCurveTo(0, 116, 62, 104); ctx.quadraticCurveTo(90, 108, 104, neckY + 4); ctx.quadraticCurveTo(0, neckY + 26, -104, neckY + 4); ctx.fill();
    ctx.fillStyle = pwHex(jc, '#000', 0.12); ctx.beginPath(); ctx.moveTo(-96, neckY); ctx.quadraticCurveTo(-84, 114, -60, 110); ctx.quadraticCurveTo(0, 122, 60, 110); ctx.quadraticCurveTo(84, 114, 96, neckY); ctx.quadraticCurveTo(0, neckY + 20, -96, neckY); ctx.fill();
    for (const sd of [-1, 1]) { ctx.save(); ctx.translate(sd * 104, 8); ctx.scale(sd, 1); ctx.fillStyle = ink; ctx.beginPath(); ctx.ellipse(6, 0, 30, 44, 0.15, 0, TAU); ctx.fill(); ctx.fillStyle = lg(ctx, -20, 0, 30, 0, [[0, S.dark], [0.6, S.base], [1, S.light]]); ctx.beginPath(); ctx.ellipse(6, 0, 26, 40, 0.15, 0, TAU); ctx.fill();
        ctx.strokeStyle = col(S.dark, 0.6); ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(10, -2, 15, -1.2, 1.5); ctx.stroke(); ctx.restore(); }
    // the head; o.turn turns it toward his right (screen right): the skull rotates, the far ear slides in, and we glimpse
    // the line of his cheek and jaw, an eyebrow and the tip of his nose past the cheek (a lost profile)
    ctx.save(); ctx.translate(0, 60); ctx.rotate(0.06 * tu); ctx.translate(0, -60);
    if (tu > 0.01) {   // cheek and jaw line just past the skull's contour, the brow ridge, the nose tip peeking out
        const e = 24 * tu;
        ctx.fillStyle = ink; ctx.beginPath(); ctx.moveTo(60, -70); ctx.bezierCurveTo(104 + e, -60, 116 + e, -20, 114 + e, 10); ctx.lineTo(122 + 1.6 * e, 30); ctx.lineTo(113 + e, 42);
        ctx.bezierCurveTo(110 + e, 84, 94 + 0.6 * e, 116, 56, 134); ctx.lineTo(30, 110); ctx.closePath(); ctx.fill();
        ctx.fillStyle = lg(ctx, 40, 0, 130, 0, [[0, S.dark], [0.75, S.base], [1, pwHex(S.base, '#ffe2a8', 0.3)]]); ctx.beginPath(); ctx.moveTo(62, -64); ctx.bezierCurveTo(100 + e, -55, 110 + e, -20, 109 + e, 10); ctx.lineTo(116 + 1.6 * e, 30); ctx.lineTo(108 + e, 39);
        ctx.bezierCurveTo(105 + e, 80, 90 + 0.6 * e, 110, 56, 128); ctx.lineTo(34, 108); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = col('#ffe2a8', 0.7 * tu); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(100 + e, -40); ctx.bezierCurveTo(110 + e, -20, 110 + e, 0, 110 + e, 10); ctx.lineTo(118 + 1.6 * e, 30); ctx.stroke();
        ctx.strokeStyle = col('#140c08', 0.85 * tu); ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(86 + e * 0.6, -28); ctx.quadraticCurveTo(100 + e, -32, 110 + e, -24); ctx.stroke(); }
    const hx = -8 * tu;
    const head = () => { ctx.beginPath(); ctx.ellipse(hx, -4, 112 - 6 * tu, 132, 0, 0, TAU); };
    ctx.fillStyle = ink; ctx.beginPath(); ctx.ellipse(hx, -4, 118 - 6 * tu, 138, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = lg(ctx, -110, 0, 110, 0, [[0, '#0e0a08'], [0.5, '#1e1612'], [1, '#0c0808']]); head(); ctx.fill();
    ctx.save(); head(); ctx.clip();
    // the faded sides and nape: skin showing through short hair
    ctx.fillStyle = lg(ctx, 0, 40, 0, 136, [[0, 'rgba(70,44,30,0)'], [1, col(S.dark, 0.85)]]); ctx.fillRect(-120 + hx, 40, 240, 100);
    const r = rngFrom(4729); for (let i = 0; i < 260; i++) { const a = r() * TAU, rr = Math.sqrt(r()), x = hx + Math.cos(a) * 104 * rr, y = -4 + Math.sin(a) * 124 * rr; if (y > 70 && Math.abs(x - hx) < 60) continue;
        ctx.strokeStyle = r() < 0.5 ? 'rgba(70,52,40,0.5)' : 'rgba(0,0,0,0.5)'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.arc(x, y, 4 + 3 * r(), r() * TAU, r() * TAU + 3.6); ctx.stroke(); }
    // the low sun catches the top of the curls
    ctx.strokeStyle = 'rgba(255,214,150,0.35)'; ctx.lineWidth = 10; ctx.beginPath(); ctx.ellipse(hx, -4, 108, 128, 0, -2.6, -0.5); ctx.stroke();
    ctx.restore();
    ctx.restore();
    // the arms with the rolled sleeves and the bare forearms, swinging; the band on his right (screen right from behind)
    const arm = (sd, a0, band) => {
        const g = pv3fArmGeo(sd, a0);
        pwSleeve(ctx, jc, g.el[0], g.el[1], 48, g.sh[0], g.sh[1], 60, sd, { roll: true, dust: 0.4, seed: 30 + sd });
        pwForearm(ctx, S, g.el[0] + Math.cos(g.fa) * 40, g.el[1] + Math.sin(g.fa) * 40, 40, g.wr[0], g.wr[1], 30, sd, 0.3);
        pv3fBackHand(ctx, g, sd, S, a0);
        ctx.strokeStyle = col('#ffe2a8', 0.3 * rim); ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(g.sh[0] + sd * 58, g.sh[1] + 20); ctx.lineTo(g.el[0] + sd * 46, g.el[1]); ctx.stroke();
        if (band) pwWristband(ctx, g.wr[0], g.wr[1], 64, g.fa, { t, dust: 0.35, knot: 0.45, len: 0.55 });
        return g.wr;
    };
    arm(-1, 0.7 * sw, false); const wl = arm(1, -0.7 * sw, true);   // V4: the band on his right wrist (screen right from behind)
    ctx.restore();
    // a gold rim from the glare ahead: a soft halo round the head and shoulders
    if (rim > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(ctx, o.x, o.y - 40 * s, 200 * s, '#fff0c8', 0.22 * rim); glow(ctx, o.x - 240 * s, o.y + 260 * s, 120 * s, '#ffe4b0', 0.16 * rim); glow(ctx, o.x + 240 * s, o.y + 260 * s, 120 * s, '#ffe4b0', 0.16 * rim); ctx.restore(); }
    return [o.x + wl[0] * s, o.y + wl[1] * s];
}
// the upper body's counter-move to the pelvis (shared by the figure and the band redraw)
function pv3fUpperXf(ctx, sw) { ctx.translate(-8 * sw, 0); ctx.translate(0, 850); ctx.rotate(-0.028 * sw); ctx.translate(0, -850); }
// his hand hanging from the swinging arm, seen from behind: the 3D hand rig, fingers loosely curled and together, the
// back of the hand turned out toward us, the thumb forward (mostly hidden); it follows the forearm's angle
function pv3fBackHand(ctx, g, sd, S, a0) {
    const fa = g.fa, F = [Math.cos(fa), -Math.sin(fa), 0], n = [sd * Math.sin(fa), sd * Math.cos(fa)], bl = Math.hypot(n[0], n[1], 0.45);
    const B = [n[0] / bl, n[1] / bl, 0.45 / bl];
    let T = [0, 0, -1]; { const dF = T[0] * F[0] + T[1] * F[1] + T[2] * F[2]; T = [T[0] - dF * F[0], T[1] - dF * F[1], T[2] - dF * F[2]]; const dB = T[0] * B[0] + T[1] * B[1] + T[2] * B[2]; T = [T[0] - dB * B[0], T[1] - dB * B[1], T[2] - dB * B[2]]; const l = Math.hypot(T[0], T[1], T[2]) || 1; T = [T[0] / l, T[1] / l, T[2] / l]; }
    // (pv3HandDraw clips its work buffer to the frame rectangle in the current space, so draw it around (540, 540) and
    // move the space there; the figure's local coordinates can be negative)
    const k = 11.5 * g.fsh, ox = g.wr[0] - Math.cos(fa) * 6 - 540, oy = g.wr[1] - Math.sin(fa) * 6 - 540, V = azbView({ az: 0, el: 0, f: 60, s: k, x: 540, y: 540 });
    ctx.save(); ctx.translate(ox, oy);
    const c = 0.15 * Math.max(0, a0);
    const H = pwH3Pose({ flex: [[0.28 + c, 0.36 + c, 0.2], [0.32 + c, 0.4 + c, 0.22], [0.36 + c, 0.44 + c, 0.24], [0.42 + c, 0.5 + c, 0.26]], spread: 0.02, th: { abd: 0.35, flex: [0.2, 0.25, 0.2], palm: 0.25 } });
    const PL = pwH3Place(V, { at: [0, 0, 0], base: [[F[0], T[0], B[0]], [F[1], T[1], B[1]], [F[2], T[2], B[2]]], mirror: sd > 0 });
    pv3HandDraw(ctx, V, { H, PL }, { skin: S, rim: '#ffe0b0', light: [0.1, -1] });
    ctx.restore();
}
// the arm: a0 > 0 swings it back toward us (the hand comes out and down), a0 < 0 forward (up, foreshortened)
function pv3fArmGeo(sd, a0) {
    const neckY = 150, sh = [sd * 226, neckY + 112], La = 300, Lf = 280, sa = Math.PI / 2 - sd * (0.02 + 0.3 * Math.max(0, a0)), fsh = 1 - 0.45 * Math.max(0, -a0) + 0.08 * Math.max(0, a0);
    const el = [sh[0] + Math.cos(sa) * La * (1 - 0.22 * Math.max(0, -a0)), sh[1] + Math.sin(sa) * La * (1 - 0.22 * Math.max(0, -a0))], fa = sa + sd * (0.2 - 0.25 * a0);
    return { sh, el, fa, fsh, wr: [el[0] + Math.cos(fa) * Lf * fsh, el[1] + Math.sin(fa) * Lf * fsh] };
}
const PV3F_WR0 = pv3fArmGeo(1, 0).wr;
// the glance back: on the kick at 30.923 his head turns a little toward his right shoulder, holds, and turns away again
function pv3fF8Turn(t) { const a = PV3F_T.band + BM.beat; return smooth(clamp((t - a + 0.06) / 0.16)) * (1 - smooth(clamp((t - a - 0.36) / 0.2))); }
// where the friend is in F8 at a time (the band lands on PV3F_BAND on frame 0)
function pv3fF8Pose(lt, dur) {
    const u = easeIn(clamp(lt / dur), 1.4), s = lerp(1.6, 0.85, u), ph = (lt / BM.beat) * Math.PI, dip = pv3fEnv(PV3F_KICK, PV3F_T.band + lt, 0.03, 0.12);
    return { s, ph, x: lerp(PV3F_BAND.x - PV3F_WR0[0] * 1.6, 560, u), y: lerp(PV3F_BAND.y - PV3F_WR0[1] * 1.6, 330, u) + 24 * dip * s };
}
shot(PV3F_T.band, PV3F_T.run, (ctx, lt, t, dur) => {
    const cam = camAt(lt, [[0, { x: 0, y: 0, z: 1, r: 0 }], [dur, { x: 0, y: -10, z: 1.02, r: 0 }, v => v]]);
    // the glare: inside the dust, the sun low ahead of him (gold, not grey: it is the last of the memory's warm light)
    layer(ctx, cam, 0.6, () => pwWarDustScene(ctx, t, { clear: 0.55, part: 'back' }));
    ctx.save(); ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = 'rgba(255,190,110,0.5)'; ctx.fillRect(0, 0, W, H); ctx.restore();
    glow(ctx, 640, 560, 520, '#fff0c8', 0.45);
    const P0 = pv3fF8Pose(lt, dur);
    const c = pooled('pv3f8fig', W, H);
    { const x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W, H);
        layer(x, cam, 1, () => pv3fBackFriend(x, t, { x: P0.x, y: P0.y, s: P0.s, ph: P0.ph, rim: 0, turn: pv3fF8Turn(t) }));
        // backlit: the figure falls toward a warm dark, more as he walks into the glare; the edges catch the gold
        x.globalCompositeOperation = 'source-atop'; x.fillStyle = `rgba(48,32,20,${lerp(0.35, 0.62, clamp(lt / dur))})`; x.fillRect(0, 0, W, H);
        x.fillStyle = rg(x, 640, 520, 0, 900, [[0, 'rgba(255,214,150,0.32)'], [1, 'rgba(255,214,150,0)']]); x.fillRect(0, 0, W, H); x.globalCompositeOperation = 'source-over';
        ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.filter = 'blur(10px)'; ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.35; ctx.drawImage(c, 0, 0); ctx.restore();
        ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(c, 0, 0); ctx.restore();
        layer(ctx, cam, 1, () => pv3fBackFriendBand(ctx, t, P0)); }
    // the near dust: drawn over the figure but held off its body (the legs stay solid; only a thin veil crosses them)
    soft(ctx, 'pv3f8front', 1.5, x => { pwWarDustScene(x, t, { clear: 0.55, part: 'front' }); x.save(); x.globalCompositeOperation = 'destination-out'; x.globalAlpha = 0.8; x.drawImage(c, 0, 0); x.restore(); }, 0.5);
    bd2Light(ctx, '#a89070', [{ x: 640, y: 560, r: 1300, c: '#fff0d0', k: 0.7 }, { x: 200, y: 1500, r: 900, c: '#ffc890', k: 0.3 }], { bloom: false });
    // the red stays: for the first frames everything else is grey, then the colour comes back up
    const dz = 1 - pv3fSt(lt, 0.04, 0.3); if (dz > 0) { pvDesat(ctx, 0.7 * dz); layer(ctx, cam, 1, () => { const P = pv3fF8Pose(lt, dur); ctx.globalAlpha = dz; const w = pv3fBackFriendBand(ctx, t, P); ctx.globalAlpha = 1; }); }
}, { post: { grade: 'rgba(255,190,120,0.18)', vig: 0.9, grain: 0.08, bloom: 0.12 }, name: 'F8 match cut: the wristband on his swinging wrist; we follow him into the dust' });
// redraw only the band (for the colour hold across the cut)
function pv3fBackFriendBand(ctx, t, P) {
    const g = pv3fArmGeo(1, -0.7 * Math.sin(P.ph));
    ctx.save(); ctx.translate(P.x, P.y); ctx.scale(P.s, P.s); pv3fUpperXf(ctx, Math.sin(P.ph)); pwWristband(ctx, g.wr[0], g.wr[1], 64, g.fa, { t, dust: 0.35, knot: 0.45, len: 0.55 }); ctx.restore();
    return [P.x + g.wr[0] * P.s, P.y + g.wr[1] * P.s];
}

// ============================================================================ F9 · the beat-cut run (31.385-33.231): present and past on every second beat
// a 31.385 the guests clap (the clap of the track lands on their hands) | b 31.846 the street burns | c 32.308 firelight on
// the father's face in the room | d 32.769 Mia laughing, her face exactly where the friend's face will be at 33.231
const PV3F_FRIEND_FACE = { cx: 470, cy: 840, s: 1.5 };
const PV3F_FRI = Object.assign({}, PW_FRIEND, { headSX: 0.91, headSY: 0.91, pwBand: -1 }),   // V4: the band on HIS RIGHT wrist (screen left, frontal), as in the opening
    PV3F_SOL = Object.assign({}, PW_SOLDIER, { headSX: 0.93, headSY: 0.93 });
// round 2: the aunt and the cousin are drawn here (not from the room's sprites) so their hands can really clap: palms
// meeting, fingers together, at a slight angle (pv3fClapPlace/Draw). Her palms meet on the downbeat (31.385) and again
// on the track's clap at the cut (31.846); the boy claps twice as fast and a little late, as before.
function pv3fGuestClap(x, t, i, open, o) {
    const g = PT_ROOM_GUESTS[i], P = ptRoomCast()[g.id], ny = g.eye + 300 * g.s;
    x.save(); x.translate(g.x + o.dx, 1300 + o.dy); x.rotate(o.rot); x.translate(-g.x, -1300);
    const hw = (P.female ? 272 : 318) * (P.bodyW || 1) * g.s * 0.8;
    x.fillStyle = o.bottoms; x.beginPath(); x.moveTo(g.x - hw * 0.92, ny + 430 * g.s); x.quadraticCurveTo(g.x - hw * 1.12, ny + 640 * g.s, g.x - hw * 1.1, 1340); x.lineTo(g.x + hw * 1.1, 1340); x.quadraticCurveTo(g.x + hw * 1.12, ny + 640 * g.s, g.x + hw * 0.92, ny + 430 * g.s); x.fill();
    const C = pv3fClapPlace({ x: o.cx, y: o.cy, k: o.k, open, az: o.az, lean: 0.3, E: [11, -10, -8] });
    const arm = (h, sd) => ({ hand: [h.Wr[0], h.Wr[1]], elbow: [h.Wr[0] + sd * (175 + 30 * open), h.Wr[1] + 150], ang: -Math.PI / 2, custom: () => {}, bareWrist: false });
    stFig(x, { P, t, x: g.x, y: ny, s: g.s, breath: 0.5, Lt: AZ_LT.goldL, twist: o.twist, ex: o.ex, armL: arm(C.hands[0], -1), armR: arm(C.hands[1], 1) });
    x.translate(g.x, ny); x.scale(g.s, g.s); pv3fClapDraw(x, C, { skin: P.skin, light: [-0.6, -0.8] });
    x.restore();
}
shot(PV3F_T.run, PV3F_T.r2, (ctx, lt, t, dur) => {
    const cam = camAt(lt, [[0, { x: -20, y: 0, z: 1.0, r: 0.01 }], [dur, { x: 20, y: -10, z: 1.06, r: 0.004 }, v => v]]);
    const RM = { dx: -342, dy: 190, sc: 1.9 };
    pv3PartyBg(ctx, cam, t, 'pv3f9abg', { warm: 0.85, blur: 1.6, depth: 1, dx: RM.dx, dy: RM.dy, sc: RM.sc, room: { guests: [1] } });
    // the aunt: palms together on every beat of the shot; the cousin: double time, a little late, hopping
    const ph = (((t - PV3F_T.run) / BM.beat) % 1 + 1) % 1, openW = Math.pow(Math.sin(Math.PI * clamp((ph - 0.05) / 0.9)), 0.7);
    const ph2 = (((t - PV3F_T.run - 0.05) / (BM.beat / 2)) % 1 + 1) % 1, openB = Math.pow(Math.sin(Math.PI * clamp((ph2 - 0.08) / 0.84)), 0.7);
    const sway = Math.sin(t * 0.95 + 1.3), hop = Math.abs(Math.sin(Math.PI * ptRoomBeatPh(t, 0.27, 2)));
    soft(ctx, 'pv3f9agu', 1.2, x => layer(x, cam, 1, () => {
        x.save(); x.translate(540 + RM.dx, 800 + RM.dy); x.scale(RM.sc, RM.sc); x.translate(-540, -800);
        pv3fGuestClap(x, t, 2, openW, { dx: 9 * sway, dy: 3 * Math.cos(t * 1.9 + 1), rot: 0.02 * sway, bottoms: '#4a3a2c', twist: -0.12, cx: -14, cy: 410, k: 15, az: 0.38,
            ex: { smile: 0.62, cheek: 0.5, jaw: 0.05 + 0.14 * openW, squint: 0.25, browUp: 0.3, yaw: -0.16, lookX: -0.25, lookY: 0.25, blink: 0 } });
        pv3fGuestClap(x, t, 3, openB, { dx: 6 * Math.sin(t * 1.3), dy: -13 * hop, rot: 0.035 * Math.sin(t * 1.3 + 0.5), bottoms: '#33405a', twist: 0.06, cx: 0, cy: 395, k: 12.5, az: -0.3,
            ex: { smile: 0.95, cheek: 0.8, jaw: 0.24 + 0.12 * openB, squint: 0.3, browUp: 0.45, yaw: 0.12, lookX: 0.2, lookY: -0.1, blink: 0 } });
        x.restore();
        // like the room's own guest sprites: a touch darker and warmer than the leads, falling into the shadow below
        x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-atop'; x.fillStyle = 'rgba(52,24,10,0.26)'; x.fillRect(0, 0, W, H);
        x.fillStyle = lg(x, 0, 1290, 0, 1830, [[0, 'rgba(14,6,2,0)'], [1, 'rgba(14,6,2,0.7)']]); x.fillRect(0, 0, W, H); x.restore();
    }));
    soft(ctx, 'pv3f9aconf', 3, x => ptConfetti(x, t, { n: 22, seed: 5151, warm: 0.9, a: 0.9 }));
    bd2Light(ctx, '#9a8a8a', [{ x: 300, y: 600, r: 1300, c: '#ffc890', k: 0.6 }, { x: 700, y: 1500, r: 900, c: '#ffb070', k: 0.3 * bd2Flick(t, 5, 0.7) }], { bloom: false });
    flash(ctx, 0.25 * Math.exp(-lt / 0.06), '255,230,190');
}, { post: { grade: 'rgba(255,170,100,0.16)', vig: 0.9, grain: 0.08, bloom: 0.12 }, name: 'F9a the guests clap' });
shot(PV3F_T.r2, PV3F_T.r3, (ctx, lt, t, dur) => {
    const cam = camAt(lt, [[0, { x: -40, y: -120, z: 1.32, r: -0.01 }], [dur, { x: 20, y: -130, z: 1.4, r: 0 }, v => v]]);
    pv3fSkyline(ctx, t, cam);
    pv3fHeatHaze(ctx, t, 300, 1000, 2.8);
    pwWarAsh(ctx, t, { n: 60, seed: 4343, k: 0.9, wind: 60, embers: 4, calm: 1 });
    const L = PV3F_FLAMES.map((p, i) => { const q = bd2Scr(cam, 1, p[0], p[1]); return { x: q[0], y: q[1] + 40, r: 640, c: '#ff8a3a', k: 0.6 * bd2Flick(t, i + 2, 1.5) }; });
    bd2Light(ctx, '#6a6a96', L, { bloom: false });
    flash(ctx, 0.3 * Math.exp(-lt / 0.07), '255,140,60');
}, { post: { grade: 'rgba(255,110,50,0.2)', vig: 0.95, grain: 0.085, bloom: 0.22 }, name: 'F9b the street burns' });
const PV3F_F9C_DAD = [[0, { browIn: 0.85, browUp: 0.7, wide: 0.55, pupil: 0.75, open: 1.2, jaw: 0.14, sweat: 0.5, pallor: 0.25, lookX: -0.25, lookY: 0.05, yaw: -0.16, pitch: -0.02, nostril: 0.6 }],
    [0.2, { lookX: -0.12, yaw: -0.12, jaw: 0.18 }, { shape: 'settle' }]];
shot(PV3F_T.r3, PV3F_T.r4, (ctx, lt, t, dur) => {
    const cam = camAt(lt, [[0, { x: 0, y: 0, z: 1.04, r: 0 }], [dur, { x: 0, y: 6, z: 1.1, r: 0 }, v => v]]), F = PV3F_FACE, fk = bd2Flick(t, 3, 1.8);
    pv3PartyBg(ctx, cam, t, 'pv3f9cbg', { warm: 0.3, blur: 9, depth: 0.45, dy: -240, sc: 1.35, room: { guests: [0, 1, 2, 3] } });
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(ctx, -60, 1200, 900, '#ff6a20', 0.35 * fk); ctx.restore();
    // V4: the eyes dart (hunting the fire), the head follows a beat late; the breath fast and catching
    const ex9 = azEx(PV3F_F9C_DAD, lt, []), dv = pv3fDart(t * 1.8, 77, 0.16), dl = pv3fDart(t * 1.8 - 0.12, 77, 0.16); ex9.lookX += dv[0]; ex9.lookY = (ex9.lookY || 0) + dv[1]; ex9.yaw += 0.25 * dl[0];
    stCU(ctx, cam, { P: PT_DAD, ex: ex9, head: { dx: 4 * dl[0] / 0.16, dy: 0 }, Lt: Object.assign({}, PV3F_LT.fireOnDad, { k: PV3F_LT.fireOnDad.k * (0.9 + 0.25 * (fk - 1) * 4) }), t, cx: F.cx, cy: F.cy, s: F.s, twist: F.twist, lean: 0, armL: null, armR: null, breath: 0.5 + 0.5 * Math.sin(lt * 14 + 1.2 * Math.sin(lt * 5)), breathK: 2 });
    pwWarAsh(ctx, t, { n: 16, seed: 777, k: 0.8, wind: 50, embers: 6, avoid: [[F.cx, F.cy - 80, 250, 300]] });
    bd2Light(ctx, '#3a4258', [{ x: -40, y: 1100, r: 1400, c: '#ff8a3a', k: 0.9 * fk }, { x: 900, y: 300, r: 1100, c: '#8aa0d0', k: 0.4 }], { bloom: false });
}, { post: { grade: 'rgba(255,120,60,0.14)', vig: 0.95, grain: 0.085, bloom: 0.12 }, name: 'F9c firelight on his face in the room' });
// round 2: the same warm Mia as in the present (same light rig and grade as her party shots, no extra bloom); a
// child's open laugh: happy half-moon eyes with the lashes visible (open is raised so the squint lifts the lower lid
// instead of closing the eye), a soft smile with the top teeth just showing and the jaw bobbing with the giggle.
// The face rig's squint can only close the eye toward a slit, and its open laugh shows a dark cavity. For this one
// shot Mia's eyes and mouth are drawn by the two functions below, swapped in for the rig's ttEye / ttMouth only for the
// duration of her stCU call (same face-space coordinates, same skin colours; nothing in tt_face.js changes):
//   eyes: happy crescents, the lower lid pushed up into a curve by the cheeks, a sliver of iris with a catchlight,
//         a firm lash line with three lashes at the outer corner;
//   mouth: a soft open child's smile: the top teeth just showing, a pink tongue, warm red interior (not black).
function pv3fHappyEye(ctx, P, e, sd, fx, Lt, t, w) {
    const S = P.skin, sz = P.eyeS || 1, eh = P.eyeH || 1, cx = sd * 64 + fx(38), cy = -2 - 6 * e.cheek, ew = 32 * sz * w;
    const xi = cx - sd * ew * 0.95, xo = cx + sd * ew, hU = 22 * sz * eh, hL = 8 * sz;
    const up = () => { ctx.moveTo(xi, cy + 4); ctx.bezierCurveTo(cx - sd * ew * 0.45, cy - hU, cx + sd * ew * 0.5, cy - hU * 0.95, xo, cy + 1); };
    const lo = () => ctx.bezierCurveTo(cx + sd * ew * 0.45, cy - hL, cx - sd * ew * 0.45, cy - hL * 1.05, xi, cy + 4);
    const bz = (u, a, b, c, d) => { const v = 1 - u; return v * v * v * a + 3 * v * v * u * b + 3 * v * u * u * c + u * u * u * d; };
    // the cheek pushed up under the eye, and the soft fold that shapes the crescent
    ctx.fillStyle = rg(ctx, cx, cy + 26, 2, ew * 1.1, [[0, 'rgba(240,130,110,0.16)'], [1, 'rgba(240,130,110,0)']]); ellipse(ctx, cx, cy + 26, ew * 1.1, 26); ctx.fill();
    ctx.strokeStyle = col(S.dark, 0.22); ctx.lineWidth = 2.4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(xi + sd * 2, cy + 15); ctx.quadraticCurveTo(cx, cy + 2, xo - sd * 2, cy + 13); ctx.stroke();
    // the opening
    ctx.save(); ctx.beginPath(); up(); lo(); ctx.closePath(); ctx.fillStyle = '#e4d8cc'; ctx.fill(); ctx.clip();
    const ix = cx + (e.lookX || 0) * 8 * w, iy = cy - (hU + hL) * 0.36;
    ctx.fillStyle = rg(ctx, ix, iy, 2, 15 * sz, [[0, '#120804'], [0.36, '#120804'], [0.44, P.iris], [0.9, shade(P.iris, -0.3)], [1, '#0a0604']]); ellipse(ctx, ix, iy, 14.5 * sz * Math.min(1, w + 0.1), 14.5 * sz); ctx.fill();
    ctx.fillStyle = lg(ctx, 0, cy - hU * 0.8, 0, cy - hL * 0.3, [[0, 'rgba(40,20,10,0.5)'], [1, 'rgba(40,20,10,0)']]); ctx.fillRect(cx - 60, cy - 40, 120, 50);
    ctx.fillStyle = 'rgba(255,248,236,0.95)'; ellipse(ctx, ix + (Lt.x ?? 0.5) * 6, iy - 4, 3.8, 3.4); ctx.fill();
    ctx.restore();
    // lid crease above, lash line, three lashes at the outer corner, the lower lid edge
    ctx.strokeStyle = col(S.dark, 0.32); ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(xi + sd * 6, cy - 6); ctx.bezierCurveTo(cx - sd * ew * 0.4, cy - hU - 10, cx + sd * ew * 0.5, cy - hU - 9, xo + sd * 2, cy - 5); ctx.stroke();
    ctx.strokeStyle = P.lashC || '#0c0606'; ctx.lineWidth = (P.lashW ?? 3) * 1.2; ctx.beginPath(); up(); ctx.stroke();
    ctx.lineWidth = 2.2;
    for (const [u, L] of [[0.7, 7], [0.84, 9], [0.97, 9]]) {
        const px = bz(u, xi, cx - sd * ew * 0.45, cx + sd * ew * 0.5, xo), py = bz(u, cy + 4, cy - hU, cy - hU * 0.95, cy + 1);
        const a = -Math.PI / 2 + sd * (0.5 + 0.6 * u);
        ctx.beginPath(); ctx.moveTo(px, py); ctx.quadraticCurveTo(px + Math.cos(a) * L * 0.6, py + Math.sin(a) * L * 0.6 - 1, px + Math.cos(a + sd * 0.35) * L, py + Math.sin(a + sd * 0.35) * L); ctx.stroke(); }
    ctx.strokeStyle = col(S.dark, 0.5); ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(xo, cy + 1); lo(); ctx.stroke();
}
function pv3fKidMouth(ctx, P, e, fx, Lt, t, j, sm) {
    const S = P.skin, mx = fx(46), mk = P.mouthK ?? 1, cw = (46 + 22 * sm + 6 * j) * 0.92, cyc = 124 - 14 * sm * mk, op = clamp(j / 0.2, 0, 1.3), dp = 16 + 22 * op;
    const L = [mx - cw, cyc], R = [mx + cw, cyc + 1];
    const top = () => { ctx.moveTo(L[0], L[1]); ctx.bezierCurveTo(mx - cw * 0.55, cyc + 8, mx + cw * 0.55, cyc + 8, R[0], R[1]); };
    const bot = () => ctx.bezierCurveTo(mx + cw * 0.62, cyc + dp * 1.3, mx - cw * 0.62, cyc + dp * 1.3, L[0], L[1]);
    ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    ctx.beginPath(); top(); bot(); ctx.closePath(); ctx.fillStyle = rg(ctx, mx, cyc + dp * 0.6, 4, cw * 1.05, [[0, '#9a3a3c'], [0.7, '#6e2228'], [1, '#4e161c']]); ctx.fill();
    ctx.save(); ctx.clip();
    // the tongue, and a little of the top teeth (a soft band, no gaps)
    ctx.fillStyle = rg(ctx, mx, cyc + dp * 1.05, 4, cw * 0.7, [[0, '#f29a98'], [0.7, '#dc7478'], [1, '#c45e66']]); ellipse(ctx, mx, cyc + dp * 1.05, cw * 0.6, dp * 0.5); ctx.fill();
    ctx.fillStyle = lg(ctx, 0, cyc + 4, 0, cyc + 16, [[0, '#fbf5ec'], [1, '#e8dccc']]); ctx.beginPath(); ctx.moveTo(mx - cw * 0.62, cyc); ctx.bezierCurveTo(mx - cw * 0.3, cyc + 10, mx + cw * 0.3, cyc + 10, mx + cw * 0.62, cyc);
    ctx.lineTo(mx + cw * 0.56, cyc + 12); ctx.bezierCurveTo(mx + cw * 0.25, cyc + 18, mx - cw * 0.25, cyc + 18, mx - cw * 0.56, cyc + 12); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(150,110,96,0.35)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(mx, cyc + 6); ctx.lineTo(mx, cyc + 16); ctx.stroke();
    ctx.fillStyle = lg(ctx, mx - cw, 0, mx + cw, 0, [[0, 'rgba(60,14,18,0.6)'], [0.2, 'rgba(60,14,18,0)'], [0.8, 'rgba(60,14,18,0)'], [1, 'rgba(60,14,18,0.6)']]); ctx.fillRect(mx - cw, cyc - 4, cw * 2, dp * 1.4);
    ctx.restore();
    // upper lip (thin, with the bow), lower lip (fuller, with a highlight), inner edge ink, dimpled corners
    ctx.fillStyle = lg(ctx, 0, cyc - 12, 0, cyc + 6, [[0, S.lip], [1, shade(S.lip, 0.2)]]);
    ctx.beginPath(); ctx.moveTo(L[0], L[1]); ctx.bezierCurveTo(mx - cw * 0.6, cyc - 4, mx - 18, cyc - 10, mx - 8, cyc - 8); ctx.quadraticCurveTo(mx, cyc - 5, mx + 8, cyc - 8);
    ctx.bezierCurveTo(mx + 18, cyc - 10, mx + cw * 0.6, cyc - 4, R[0], R[1]); ctx.bezierCurveTo(mx + cw * 0.55, cyc + 8, mx - cw * 0.55, cyc + 8, L[0], L[1]); ctx.closePath(); ctx.fill();
    const lb = cyc + dp * 0.98;
    ctx.fillStyle = lg(ctx, 0, lb - 4, 0, lb + 14, [[0, shade(S.lip, 0.1)], [0.5, S.lipL || S.lip], [1, S.lip]]);
    ctx.beginPath(); ctx.moveTo(L[0], L[1]); ctx.bezierCurveTo(mx - cw * 0.62, cyc + dp * 1.3, mx + cw * 0.62, cyc + dp * 1.3, R[0], R[1]); ctx.bezierCurveTo(mx + cw * 0.62, lb + 18, mx - cw * 0.62, lb + 18, L[0], L[1]); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,225,210,0.28)'; ellipse(ctx, mx + (Lt.x ?? 0.5) * 8, lb + 7, cw * 0.3, 3.5); ctx.fill();
    ctx.strokeStyle = col(shade(S.lip, 0.5), 0.5); ctx.lineWidth = 1.6; ctx.beginPath(); top(); bot(); ctx.closePath(); ctx.stroke();
    ctx.strokeStyle = col(S.dark, 0.45); ctx.lineWidth = 2.6;
    for (const [sd, p] of [[-1, L], [1, R]]) { ctx.beginPath(); ctx.moveTo(p[0] - sd * 2, p[1]); ctx.quadraticCurveTo(p[0] + sd * 8, p[1] - 4, p[0] + sd * 9, p[1] - 11); ctx.stroke(); }
    ctx.fillStyle = rg(ctx, mx, lb + 24, 2, 30, [[0, col(S.dark, 0.3)], [1, col(S.dark, 0)]]); ellipse(ctx, mx, lb + 24, 34, 10); ctx.fill();
    ctx.restore();
}
function pv3fWithKidFace(fn) { const e0 = ttEye, m0 = ttMouth; ttEye = pv3fHappyEye; ttMouth = pv3fKidMouth; try { return fn(); } finally { ttEye = e0; ttMouth = m0; } }
const PV3F_MIA = Object.assign({}, PT_MIA, { teethIrr: 0, lashW: 3.4 });
const PV3F_F9D_MIA = [[0, { smile: 1, cheek: 0.5, jaw: 0.12, browUp: 0.55, lookX: 0.1, lookY: 0.05, yaw: 0.06, pitch: -0.04, roll: 0.05 }],
    [0.12, { jaw: 0.2, pitch: -0.08, roll: 0.08 }, { shape: 'settle' }], [0.26, { jaw: 0.13, pitch: -0.04 }], [0.38, { jaw: 0.18, lookX: 0, yaw: 0.04 }]];
shot(PV3F_T.r4, PV3F_T.look, (ctx, lt, t, dur) => {
    const cam = camAt(lt, [[0, { x: 0, y: 0, z: 1.0, r: 0 }], [dur, { x: 0, y: 0, z: 1.03, r: 0 }, v => v]]), F = PV3F_FRIEND_FACE, cf = bd2Flick(t, 3, 1);
    pv3PartyBg(ctx, cam, t, 'pv3f9dbg', { warm: 1, blur: 8, depth: 0.45, dy: -200, sc: 1.4, room: { guests: [0, 1, 2] } });
    pv3fWithKidFace(() => stCU(ctx, cam, { P: PV3F_MIA, ex: azEx(PV3F_F9D_MIA, lt, []), Lt: Object.assign({}, PT_LT.partyR, { k: 0.98 + 0.2 * (cf - 1) }), t, cx: F.cx, cy: F.cy - 95 + 8 * pv3fBounce(t, 1), s: 1.5, twist: 0.1, lean: 0.01, armL: null, armR: null, breath: 0.5 + 0.5 * Math.sin(lt * 12), breathK: 1.2 }));
    soft(ctx, 'pv3f9dconf', 4, x => ptConfetti(x, t, { n: 16, seed: 616, warm: 1, a: 0.85 }));
}, { post: { grade: 'rgba(235,145,95,0.26)', vig: 0.9, grain: 0.07, bloom: 0.06 }, name: 'F9d Mia laughing (where the friend\'s face will be)' });

// ============================================================================ F10 · MATCH CUT: the friend's last look back (33.231-35.077)
// The same place as Mia's face. He has turned round in the dust, the low sun behind him, a gold rim on his curls and
// shoulders. He smiles, the lopsided warm smile; on 33.692 his hand comes up, open, fingers together, the wristband on
// it; he holds it. From 34.4 the dust closes over him and he is gone.
const PV3F_F10_F = [[0, { smile: 0.5, cheek: 0.35, browUp: 0.35, lookX: 0.25, lookY: 0.05, yaw: 0.22, pitch: 0.02, roll: 0.02 }],
    [0.32, { smile: 0.78, cheek: 0.62, squint: 0.22, browUp: 0.4, lookX: 0.02, lookY: 0, yaw: 0.06, roll: -0.03 }, { shape: 'settle' }],
    [0.5, { browUp: 0.55, smile: 0.82, jaw: 0.06 }],
    [1.0, { smile: 0.72, cheek: 0.55, browUp: 0.3, pitch: 0.06, squint: 0.3 }, { shape: 'settle' }],
    [1.25, { blink: 1 }, { shape: 'snap' }], [1.36, { blink: 0, smile: 0.7, pitch: 0.03 }],
    [1.8, { smile: 0.66, lookY: 0.04 }]];
function pv3fF10Up(lt) { return easeOut(clamp((lt - (PT_BB(18, 1) - PV3F_T.look - 0.14)) / 0.36), 2); }
shot(PV3F_T.look, PV3F_T.hand, (ctx, lt, t, dur) => {
    const cam = camAt(lt, [[0, { x: 0, y: 0, z: 1.0, r: 0 }], [dur, { x: -10, y: -20, z: 1.08, r: 0 }, v => v]]), F = PV3F_FRIEND_FACE, close = pv3fSt(lt, 1.15, 1.8);
    layer(ctx, cam, 0.6, () => pwWarDustScene(ctx, t, { clear: 0.8, part: 'back', calm: 0.6 }));
    ctx.save(); ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = 'rgba(255,170,80,0.65)'; ctx.fillRect(0, 0, W, H); ctx.restore();
    // the sun low behind him, right of his head
    glow(ctx, 760, 520, 700, '#ffd8a0', 0.5); glow(ctx, 760, 520, 220, '#fff4d8', 0.6);
    const fy = F.cy + 4 * Math.sin(lt * 2.2), up = pv3fF10Up(lt);
    stCU(ctx, cam, { P: PV3F_FRI, ex: azEx(PV3F_F10_F, lt, []), Lt: PV3F_LT.sunset, t, cx: F.cx, cy: fy, s: F.s, twist: -0.08, lean: -0.01, armL: null, armR: null, breath: 0.5 + 0.5 * Math.sin(lt * 4), breathK: 0.8, shrugL: 0.25 * up });
    // his hand comes up, open, the palm to us, beside his face; the band on the wrist
    // V4: his RIGHT hand (screen left in this frontal view), the one with the band, as in the opening
    layer(ctx, cam, 1, () => { const G = st2TorsoPts(PV3F_FRI, { twist: -0.08 }), sh = st2Pt({ x: F.cx, y: fy + 300 * F.s, s: F.s, lean: -0.01 }, G.L.joint[0], G.L.joint[1]);
        if (up > 0.001) pv3fWaveHand(ctx, t, { wx: F.cx - 330, wy: fy + 120, k: 13.5, up, tilt: -0.14, th: 1, mirror: true, sh }); });
    // the gold rim: light wrapping round the head and shoulders from behind
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(ctx, F.cx + 150, F.cy - 220, 260, '#ffdca0', 0.3); glow(ctx, F.cx - 280, F.cy + 380, 240, '#ffd090', 0.14); ctx.restore();
    pwWarAsh(ctx, t, { n: 40, seed: 2121, k: 0.7, wind: 18, embers: 0.6, calm: 0.5, pale: 1, avoid: [[F.cx, F.cy - 60, 240, 300]] });
    bd2Light(ctx, '#8a6e5a', [{ x: 760, y: 520, r: 1400, c: '#ffe0b0', k: 0.75 }, { x: 300, y: 1500, r: 1000, c: '#ffb878', k: 0.3 }], { bloom: false });
    // the dust closes: drifting veils pass in front and thicken until only the glow is left
    if (close > 0) { ctx.fillStyle = col('#d8b888', 0.85 * close); ctx.fillRect(0, 0, W, H);
        pwWarDrift(ctx, t, { y: 900, h: 1800, a: 0.8 * close, n: 6, seed: 991, speed: 90, lumpy: 2, col: '#e6cc9c', colM: '#c4a678', colD: '#a08460', scale: 1.8, x0: -600, x1: 1700 });
        glow(ctx, 760, 520, 600, '#fff0d0', 0.4 * close); }
}, { post: { grade: 'rgba(255,190,110,0.22)', vig: 0.86, grain: 0.07, bloom: 0.2 }, name: 'F10 match cut: the friend\'s last look back in the dust, gold rim, the hand raised' });

// ============================================================================ F11 · HIS POV: the friend reaches for him -> MATCH CUT: Mia's hand (35.077-36.923)
// V4 (user note, priority 2): the father's subjective view. a 35.077: out of F10's dust, low and close, his friend
//   reaches straight toward the lens: the forearm foreshortened, the open hand large, the red band on the wrist, his face
//   soft behind it in the dust, eyes on us. The view drifts and breathes; the dust thickens.
// b 36.000 MATCH CUT: the same hand position, size and angle become Mia's small hand reaching toward her father across
//   the tablecloth (her yellow cuff where the band was), the warm room behind, her face soft behind her hand: happy,
//   turning uncertain. The ending takes over at 36.923 (see pv3fMiaReachScene below).
// one reach for both (V4 r2): the arm comes from the shoulder straight at the lens along the depth of the picture,
// the hand low-centre, large, seen three-quarter from a little above, fingers together toward us. The world origin is
// the wrist (screen PV3F_REACH.wx/wy); +z is toward the lens, y up. phi rolls the hand about its own long axis:
// 0 = palm down (back up), pi/2 = handshake (palm facing screen right), pi = palm up. His RIGHT hand / her RIGHT hand.
// sc < 1 shrinks the hand and the world by sc and raises the view scale by 1/sc (kMul trims it), so the wrist point
// and the overall silhouette stay put across the match cut, only the hand is a child's.
const PV3F_REACH = { wx: 560, wy: 960, k: 37, f: 46, dip: 0.32, yaw: 0.42 };
function pv3fReachRig(t, o = {}) {
    const R = Object.assign({}, PV3F_REACH, o), sc = R.sc ?? 1, ph = R.phi ?? 0, d = R.dip, w = R.yaw;
    const V = azbView({ az: 0, el: 0, f: R.f * sc, s: R.k * (R.kMul ?? 1) / sc, x: R.wx + (R.dx || 0), y: R.wy + (R.dy || 0) });
    // the frame with the fingers on +z: B (back) and T (thumb side) rolled by phi; then the fingers dip toward the floor
    // (we look down on them a little) and turn by yaw toward screen centre
    const rot = v => { let [x, y, z] = v; const y1 = y * Math.cos(d) - z * Math.sin(d), z1 = y * Math.sin(d) + z * Math.cos(d); y = y1; z = z1; const x2 = x * Math.cos(w) + z * Math.sin(w), z2 = -x * Math.sin(w) + z * Math.cos(w); return [x2, y, z2]; };
    const F = rot([0, 0, 1]), B = rot([-Math.sin(ph), Math.cos(ph), 0]), T = rot([Math.cos(ph), Math.sin(ph), 0]);
    const det = F[0] * (T[1] * B[2] - T[2] * B[1]) - F[1] * (T[0] * B[2] - T[2] * B[0]) + F[2] * (T[0] * B[1] - T[1] * B[0]);
    const at = [0, 0, (R.z || 0) * sc], base = [[F[0], T[0], B[0]], [F[1], T[1], B[1]], [F[2], T[2], B[2]]], po = { at, base, mirror: det < 0 };
    const PL = sc === 1 ? pwH3Place(V, po) : pv3fPlaceScaled(V, po, sc);
    // elbow and shoulder: behind the wrist (cm), put on screen where the body says (R.elb, R.sh screen points)
    const back = (scr, zc) => { const z = (zc + (R.z || 0)) * sc, kk = V.f / (V.f - z) * V.s; return [(scr[0] - V.o.x) / kk, -(scr[1] - V.o.y) / kk, z]; };
    const S = R.sh ? back(R.sh, -50) : [6 * sc, 18 * sc, -50 * sc], E = R.elb ? back(R.elb, -25) : [3 * sc, 6 * sc, -25 * sc];
    return { V, PL, E, S, sc, Wc: PL.m([-0.6, 0, 0]) };
}
// the grabbing hand (friend): fingers together, extended toward us, a little curled; the thumb apart. A tremble (tr)
// and a strain (st 0..1) that opens and reaches the fingers a touch more. kid: relaxed, fingers together, soft curl
function pv3fReachPose(t, o = {}) {
    const tr = o.tr || 0, st = o.st || 0, n = i => tr * 0.05 * Math.sin(t * (23 + 3 * i) + i * 1.7);
    if (o.kid) {   // a child's hand: fingers ~62 % as long (thicker radii come from pv3fReachDraw), a short thumb
        const fl = [0, 1, 2, 3].map(i => [0.18 + 0.05 * i, 0.26 + 0.05 * i, 0.16 + 0.03 * i]), sp = -0.06;
        const Hk = pwH3Pose({ flex: fl, spread: sp, th: { abd: 0.45, flex: [0.12, 0.2, 0.16], palm: 0.42, len: 0.72 } });
        Hk.fingers = AZH3.F.map((f, i) => azh3Finger(Object.assign({}, f, { s: f.s * (1 + 1.6 * sp), L: f.L.map(l => l * 0.62) }), fl[i]));
        return Hk; }
    return pwH3Pose({ flex: [0, 1, 2, 3].map(i => [0.2 + 0.05 * i - 0.08 * st + n(i), 0.3 + 0.04 * i - 0.06 * st + n(i + 4), 0.2 + 0.02 * i + n(i + 8)]), spread: -0.07,
        th: { abd: 0.62 + 0.08 * st, flex: [0.12, 0.2, 0.14], palm: 0.5 } });
}
// a world point to screen with its scale
function pv3fScr(V, p) { return V.P(p); }
// the arm toward the lens: shoulder (far, small) -> upper arm -> elbow -> forearm sleeve (rolled at the near end for
// him, a cuffed dress sleeve for her) -> skin -> band (his) -> the hand. Overlapping tubes and end ovals grow toward us.
function pv3fReachDraw(ctx, t, G, H, o) {
    const V = G.V, kid = G.sc !== 1, sc = G.sc, Wp = V.P(G.Wc), Ep = V.P(G.E), Sp = V.P(G.S);
    const rU = (kid ? 3.3 : 5.6) * sc, rF = (kid ? 2.9 : 4.9) * sc, cuffU = kid ? 0.3 : 0.62;
    const along = (u, z0) => h3.add(G.Wc, h3.sub(G.E, G.Wc), u), C = V.P(along(cuffU));
    const oval = (p, r, c, ink) => { ctx.fillStyle = ink; ctx.beginPath(); ctx.ellipse(p[0], p[1], r * p[3] + 2.6, r * p[3] * 0.92 + 2.6, 0, 0, TAU); ctx.fill(); ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(p[0], p[1], r * p[3], r * p[3] * 0.92, 0, 0, TAU); ctx.fill(); };
    const sl = o.sleeve;
    // shoulder cap, upper arm, the elbow (an oval), the forearm sleeve
    oval(Sp, rU * 1.15, pwHex(sl, '#000000', 0.25), PW_INK);
    if (kid) pv3fKidSleeve(ctx, sl, Ep[0], Ep[1], rU * Ep[3], Sp[0], Sp[1], rU * 1.1 * Sp[3], true);
    else pwSleeve(ctx, sl, Ep[0], Ep[1], rU * Ep[3], Sp[0], Sp[1], rU * 1.1 * Sp[3], -1, { seed: 24, dust: 0.5 });
    oval(Ep, rU * 1.02, pwHex(sl, '#000000', 0.12), PW_INK);
    if (kid) pv3fKidSleeve(ctx, sl, C[0], C[1], rF * 1.05 * C[3], Ep[0], Ep[1], rU * Ep[3]);
    else pwSleeve(ctx, sl, C[0], C[1], rF * 1.05 * C[3], Ep[0], Ep[1], rU * Ep[3], -1, { seed: 23, dust: 0.5 });
    // the open end of the sleeve, seen nearly end-on. Her: a white cuff. Him: a soft rolled cuff, cloth with folds and
    // a rim of the low sun on its upper edge, the inside in olive shadow (never black)
    const cr = Math.atan2(Ep[1] - Wp[1], Ep[0] - Wp[0]);
    if (kid) { ctx.fillStyle = PW_INK; ctx.beginPath(); ctx.ellipse(C[0], C[1], rF * 1.12 * C[3] + 2.5, rF * 0.98 * C[3] + 2.5, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = '#fbf6ea'; ctx.beginPath(); ctx.ellipse(C[0], C[1], rF * 1.12 * C[3], rF * 0.98 * C[3], 0, 0, TAU); ctx.fill();
        ctx.fillStyle = pwHex(sl, '#000000', 0.45); ctx.beginPath(); ctx.ellipse(C[0], C[1], rF * 0.86 * C[3], rF * 0.74 * C[3], 0, 0, TAU); ctx.fill(); }
    else pv3fRollCuff(ctx, C[0], C[1], rF * 1.18 * C[3], rF * 1.0 * C[3], cr + Math.PI / 2, sl, t);
    // the forearm skin out of the sleeve, the hand
    pv3HandDraw(ctx, V, { H, PL: G.PL }, { skin: o.skin, rim: o.rim, rs: kid ? 0.82 : undefined, fr: kid ? [1.04, 1.0, 1.02, 1.08] : undefined, tr: kid ? 1.12 : undefined, forearm: { elbow: G.E, len: cuffU + 0.06, r0: (kid ? 1.75 : 2.6), r1: (kid ? 2.0 : 3.1) }, light: o.light || [0.45, -0.88] });
    // his band: the same flat woven band as in the earlier hand shots, on the skin between the cuff and the hand
    if (!kid) { const B = V.P(along(0.38)); pwWristband(ctx, B[0], B[1], 5.6 * B[3], cr, { t, dust: 0.3, knot: 0.3, len: 0.55 }); }
    // her knuckle dimples: four soft dents along the back of the hand (only when the back faces us)
    if (kid && V.nz(G.PL.r([0, 0, 1])) > 0.05) { ctx.save(); ctx.globalAlpha = 0.32;
        for (const f of AZH3.F) { const q = V.P(G.PL.m([f.m[0] - 0.1, f.m[1], f.m[2] + 0.75])), r = 0.3 * q[3];
            ctx.fillStyle = 'rgba(150,90,70,0.45)'; ctx.beginPath(); ctx.ellipse(q[0], q[1], r, r * 0.6, cr, 0, TAU); ctx.fill();
            ctx.fillStyle = 'rgba(255,236,220,0.55)'; ctx.beginPath(); ctx.ellipse(q[0] - r * 0.5, q[1] - r * 0.5, r * 0.5, r * 0.3, cr, 0, TAU); ctx.fill(); }
        ctx.restore(); }
    return { Wr: Wp, Ep, Sp };
}
// a rolled sleeve cuff seen nearly end-on: an irregular soft ring of cloth (rx, ry, rotation rot), olive with the
// low sun's rim on its upper edge, a few folds, the inside in shadow
function pv3fRollCuff(ctx, x, y, rx, ry, rot, c, t) {
    const N = 40, ring = (k, ph) => { const pts = []; for (let i = 0; i < N; i++) { const a = i / N * TAU, n = 1 + 0.06 * Math.sin(a * 5 + ph) + 0.04 * Math.sin(a * 9 + 2 * ph); pts.push([Math.cos(a) * rx * k * n, Math.sin(a) * ry * k * n]); } return pts; };
    const path = P => { ctx.beginPath(); P.forEach((q, i) => { const m = P[(i + 1) % N], mx = (q[0] + m[0]) / 2, my = (q[1] + m[1]) / 2; i ? ctx.quadraticCurveTo(q[0], q[1], mx, my) : ctx.moveTo(mx, my); }); ctx.closePath(); };
    const O = ring(1, 0.7), I = ring(0.7, 2.3);
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    path(O); ctx.strokeStyle = PW_INK; ctx.lineWidth = 5; ctx.stroke();
    ctx.fillStyle = lg(ctx, 0, -ry, 0, ry, [[0, pwHex(c, '#fff0c8', 0.35)], [0.35, pwHex(c, '#ffffff', 0.08)], [0.75, pwHex(c, '#000000', 0.18)], [1, pwHex(c, '#000000', 0.35)]]); ctx.fill();
    // folds across the roll
    ctx.save(); path(O); ctx.clip(); const r = rngFrom(4411);
    for (let i = 0; i < 11; i++) { const a = (i + 0.3 * r()) / 11 * TAU, ca = Math.cos(a), sa = Math.sin(a);
        ctx.strokeStyle = pwHex(c, '#000000', 0.45); ctx.globalAlpha = 0.55; ctx.lineWidth = 2.2 + 1.5 * r(); ctx.beginPath(); ctx.moveTo(ca * rx * 0.74, sa * ry * 0.74); ctx.quadraticCurveTo(ca * rx * 0.88 + 6 * sa, sa * ry * 0.88 - 6 * ca, ca * rx * 1.02, sa * ry * 1.02); ctx.stroke();
        ctx.strokeStyle = pwHex(c, '#fff4d8', 0.35); ctx.globalAlpha = 0.4; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(ca * rx * 0.76 + 3, sa * ry * 0.76); ctx.lineTo(ca * rx * 0.98 + 3, sa * ry * 0.98); ctx.stroke(); }
    ctx.globalAlpha = 1;
    // the rim of the sun on the upper outer edge
    ctx.strokeStyle = 'rgba(255,226,170,0.75)'; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.ellipse(0, 0, rx * 0.97, ry * 0.97, 0, Math.PI * 1.1, Math.PI * 1.75); ctx.stroke();
    ctx.restore();
    // the inside: olive shadow, deeper toward the far side
    path(I); ctx.fillStyle = PW_INK; ctx.globalAlpha = 0.6; ctx.fill(); ctx.globalAlpha = 1;
    ctx.save(); ctx.scale(0.94, 0.94); path(I); ctx.fillStyle = lg(ctx, 0, -ry * 0.7, 0, ry * 0.7, [[0, pwHex(c, '#1e1a10', 0.65)], [1, pwHex(c, '#2a2418', 0.4)]]); ctx.fill(); ctx.restore();
    ctx.restore();
}
// a hand from the bottom of the frame, out of focus (his own): rising, fingers up toward the reaching hand (F11a) or a
// fist resting on the cloth (F11b). x, y = wrist on screen; k px/cm.
function pv3fOwnHand(ctx, t, o) {
    const V = azbView({ az: 0, el: 0, f: 60, s: o.k, x: o.x, y: o.y }), ph = o.phi ?? 0.3, up = o.up ?? 1;
    // fingers up the screen and away (into the picture), the back toward us
    const tilt = o.tilt ?? 0.55, F = [Math.sin(ph) * 0.2, Math.cos(tilt), -Math.sin(tilt)], Bk = [0, Math.sin(tilt), Math.cos(tilt)];
    const T = [F[1] * Bk[2] - F[2] * Bk[1], F[2] * Bk[0] - F[0] * Bk[2], F[0] * Bk[1] - F[1] * Bk[0]].map(v => -v);
    const det = F[0] * (T[1] * Bk[2] - T[2] * Bk[1]) - F[1] * (T[0] * Bk[2] - T[2] * Bk[0]) + F[2] * (T[0] * Bk[1] - T[1] * Bk[0]);
    const PL = pwH3Place(V, { at: [0, 0, 0], base: [[F[0], T[0], Bk[0]], [F[1], T[1], Bk[1]], [F[2], T[2], Bk[2]]], mirror: det > 0 });
    const H = o.fist ? pwH3Pose({ flex: [[1.25, 1.35, 0.9], [1.3, 1.4, 0.9], [1.3, 1.4, 0.9], [1.25, 1.35, 0.85]].map(f => f.map(v => v * (o.grip ?? 1))), spread: -0.05, th: { abd: 0.2, flex: [0.4, 0.6, 0.4], palm: 0.8 } })
        : pwH3Pose({ flex: [[0.22, 0.28, 0.16], [0.2, 0.26, 0.15], [0.26, 0.3, 0.18], [0.32, 0.36, 0.2]], spread: -0.04, th: { abd: 0.6, flex: [0.12, 0.2, 0.14], palm: 0.4 } });
    const E = [0, -24, 9];
    pv3HandDraw(ctx, V, { H, PL }, { skin: o.skin, rim: o.rim || '#ffe0b0', forearm: { elbow: E, len: 0.7, r0: 2.6, r1: 3.2 }, light: [0.4, -0.9] });
    const Wr = V.P(PL.m([-0.4, 0, -0.1])), Ep = V.P(E), M_ = [lerp(Wr[0], Ep[0], 0.42), lerp(Wr[1], Ep[1], 0.42)], km = lerp(Wr[3], Ep[3], 0.42);
    pwSleeve(ctx, o.sleeve, M_[0], M_[1], 4.3 * km, Ep[0], Ep[1] + 200, 5.2 * Ep[3], -1, { cuff: !!o.cuff, roll: !o.cuff, seed: o.seed || 9, dust: o.dust ?? 0.3 });
    if (o.band) { const bw = lerp(Wr[0], Ep[0], 0.16), bh = lerp(Wr[1], Ep[1], 0.16); pwWristband(ctx, bw, bh, 6.4 * lerp(Wr[3], Ep[3], 0.16), Math.atan2(Wr[1] - Ep[1], Wr[0] - Ep[0]), { t, dust: o.bandDust ?? 0.6, knot: 0.2, len: 0.4 }); }
}
// Mia's dress sleeve: soft cotton, no hard folds, one gentle crease, a white cuff at the wrist (where the band was)
function pv3fKidSleeve(ctx, c, x0, y0, r0, x1, y1, r1, noCuff) {
    const a = Math.atan2(y1 - y0, x1 - x0), ux = Math.cos(a), uy = Math.sin(a), nx = -uy, ny = ux;
    ctx.save(); ctx.fillStyle = PW_INK; pwTube(ctx, x0, y0, r0, x1, y1, r1, 2.6); ctx.fill();
    ctx.fillStyle = lg(ctx, x0 + nx * r0, y0 + ny * r0, x0 - nx * r0, y0 - ny * r0, [[0, pwHex(c, '#000000', 0.32)], [0.3, pwHex(c, '#000000', 0.08)], [0.62, pwHex(c, '#ffffff', 0.2)], [1, pwHex(c, '#000000', 0.18)]]);
    pwTube(ctx, x0, y0, r0, x1, y1, r1); ctx.fill();
    ctx.save(); pwTube(ctx, x0, y0, r0, x1, y1, r1); ctx.clip();
    ctx.strokeStyle = pwHex(c, '#5a3a00', 0.35); ctx.globalAlpha = 0.45; ctx.lineWidth = 3; ctx.beginPath(); const mx = lerp(x0, x1, 0.55), my = lerp(y0, y1, 0.55), mr = lerp(r0, r1, 0.55);
    ctx.moveTo(mx + nx * mr, my + ny * mr); ctx.quadraticCurveTo(mx + ux * 14, my + uy * 14, mx - nx * mr * 0.3 + ux * 4, my - ny * mr * 0.3 + uy * 4); ctx.stroke(); ctx.globalAlpha = 1;
    // the white cuff band
    const cw = r0 * 0.55; if (noCuff) { ctx.restore(); ctx.restore(); return; } ctx.fillStyle = lg(ctx, x0 + nx * r0, y0 + ny * r0, x0 - nx * r0, y0 - ny * r0, [[0, '#cfc6b8'], [0.55, '#fbf6ea'], [1, '#d8cfc0']]);
    ctx.beginPath(); ctx.moveTo(x0 + nx * r0 * 1.1 - ux * 20, y0 + ny * r0 * 1.1 - uy * 20); ctx.lineTo(x0 + nx * r0 * 1.1 + ux * cw, y0 + ny * r0 * 1.1 + uy * cw); ctx.lineTo(x0 - nx * r0 * 1.1 + ux * cw, y0 - ny * r0 * 1.1 + uy * cw); ctx.lineTo(x0 - nx * r0 * 1.1 - ux * 20, y0 - ny * r0 * 1.1 - uy * 20); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(60,40,20,0.5)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x0 + nx * r0 * 1.1 + ux * cw, y0 + ny * r0 * 1.1 + uy * cw); ctx.lineTo(x0 - nx * r0 * 1.1 + ux * cw, y0 - ny * r0 * 1.1 + uy * cw); ctx.stroke();
    ctx.restore(); ctx.restore();
}
// the face behind the hand (both shots): screen point and size
const PV3F_REACH_FACE = { cx: 640, cy: 470, s: 1.0 };
// urgent and caring: brows up and in, the mouth a little open (saying his name), eyes on us; one blink
const PV3F_F11A_F = [[0, { smile: 0.05, browUp: 0.75, browIn: 0.55, jaw: 0.12, open: 0.3, lookX: -0.12, lookY: -0.05, yaw: 0.1, pitch: 0.1, roll: -0.06, wide: 0.2 }],
    [0.25, { jaw: 0.2, open: 0.5, browUp: 0.85, browIn: 0.65, lookX: -0.1 }, { shape: 'settle' }],
    [0.45, { jaw: 0.08, open: 0.2 }, { shape: 'settle' }], [0.58, { blink: 1 }, { shape: 'snap' }], [0.66, { blink: 0, jaw: 0.16, open: 0.4, browIn: 0.7 }],
    [0.92, { jaw: 0.14, open: 0.35, browUp: 0.9, browIn: 0.7, lookX: -0.12, lookY: -0.06 }, { shape: 'settle' }]];
// the strain: a little further toward us on every beat (an eased step), with a fine tremble
function pv3fStrain(lt) { const bt = lt / BM.beat + 0.15, n = Math.floor(bt); return n + smooth(clamp((bt - n) / 0.35)); }
shot(PV3F_T.hand, PV3F_T.mia, (ctx, lt, t, dur) => {
    // his eyes: a slow drift and the rise and fall of his breathing; nothing jerks
    const br = Math.sin(lt * 5.2 + 0.4), cam = camAt(lt, [[0, { x: -8, y: 10, z: 1.0, r: 0.03 }], [dur, { x: 6, y: -6, z: 1.035, r: 0.018 }, v => v]]);
    cam.y += 7 * br; cam.z += 0.006 * br; cam.x += 4 * (noise1(t * 0.9, 7) - 0.5);
    const thick = pv3fSt(lt, 0.2, dur + 0.1), F = PV3F_REACH_FACE;
    layer(ctx, cam, 0.5, () => pwWarDustScene(ctx, t, { clear: 0.55, part: 'back', calm: 0.7 }));
    ctx.save(); ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = 'rgba(255,170,80,0.65)'; ctx.fillRect(0, 0, W, H); ctx.restore();
    glow(ctx, 860, 380, 640, '#ffd8a0', 0.45); glow(ctx, 860, 380, 200, '#fff4d8', 0.5);
    // the friend: leaning toward us, soft behind his arm and hand (a shallow focus on the hand)
    const stp = pv3fStrain(lt), fx = F.cx + 6 * Math.sin(lt * 1.3) - 3 * stp, fy = F.cy + 5 * Math.sin(lt * 3.1 + 1) + 4 * stp, ex = azEx(PV3F_F11A_F, lt, []);
    soft(ctx, 'pv3f11aface', 3, x => { stCU(x, cam, { P: PV3F_FRI, ex, Lt: PV3F_LT.sunset, t, cx: fx, cy: fy, s: F.s, twist: -0.14, lean: 0.1, armL: null, armR: null, shrugL: 0.35, breath: 0.5 + 0.5 * Math.sin(lt * 6.1), breathK: 1.3 }); });
    let shPt; { const G = st2TorsoPts(PV3F_FRI, { twist: -0.14 }); shPt = st2Pt({ x: fx, y: fy + 300 * F.s, s: F.s, lean: 0.1 }, G.L.joint[0], G.L.joint[1]); }
    // the ground: a bank of dusty earth in front of his chest, out of focus
    soft(ctx, 'pv3f11abank', 4, x => layer(x, cam, 1.05, () => { const r = rngFrom(1171); x.beginPath(); x.moveTo(-100, H + 100); x.lineTo(-100, 1000);
        for (let i = 0; i <= 12; i++) { const px = -100 + i * 110, py = 980 + 40 * Math.sin(i * 1.7) + 30 * r() + (i > 6 ? 20 : 0); x.quadraticCurveTo(px - 55, py - 30 * r(), px, py); }
        x.lineTo(W + 100, H + 100); x.closePath(); x.fillStyle = lg(x, 0, 950, 0, 1700, [[0, '#b08a62'], [0.3, '#8a6848'], [1, '#4a3424']]); x.fill();
        for (let i = 0; i < 26; i++) { x.fillStyle = r() < 0.5 ? 'rgba(60,40,26,0.5)' : 'rgba(220,190,150,0.35)'; x.beginPath(); x.ellipse(r() * W, 1050 + r() * 760, 8 + 26 * r(), 4 + 10 * r(), 0, 0, TAU); x.fill(); } }));
    // a veil of dust between his face and his hand, thickening
    ctx.fillStyle = col('#d8b888', 0.1 + 0.26 * thick); ctx.fillRect(0, 0, W, H);
    pwWarDrift(ctx, t, { y: 650, h: 1300, a: 0.3 + 0.3 * thick, n: 5, seed: 993, speed: 70, lumpy: 2, col: '#e6cc9c', colM: '#c4a678', colD: '#a08460', scale: 1.6, x0: -600, x1: 1700 });
    // the arm and hand, sharp: from his shoulder straight at the lens; strains on each beat and trembles
    layer(ctx, cam, 1, () => {
        const tr = 1, dx = 1.6 * Math.sin(t * 31) + 1.1 * Math.sin(t * 47 + 1), dy = 1.4 * Math.sin(t * 37 + 2) + 2 * Math.sin(lt * 3.3);
        const G = pv3fReachRig(t, { phi: 2.5, z: -2.4 + 1.3 * stp, dx, dy, sh: shPt, elb: [lerp(PV3F_REACH.wx, shPt[0], 0.5) - 130, lerp(PV3F_REACH.wy, shPt[1], 0.5) + 30] });
        const H = pv3fReachPose(t, { tr, st: clamp(stp - Math.floor(stp)) * 0.6 + 0.4 * pv3fSt(lt, 0, dur) });
        pv3fReachDraw(ctx, t, G, H, { skin: pwDusted(PW_SKIN_FRIEND, 0.12), rim: '#ffe0b0', sleeve: PW_FRIEND.sleeve });
    });
    // his own hand (the soldier's), out of focus, lifting from the bottom of the frame toward his friend's
    { const lift = easeOut(pv3fSt(lt, 0.05, dur), 2);
      soft(ctx, 'pv3f11aown', 4, x => layer(x, cam, 1.15, () => pv3fOwnHand(x, t, { x: 330 + 40 * lift, y: lerp(2020, 1760, lift) + 3 * Math.sin(t * 29), k: 28, tilt: 0.95, phi: 0.9, skin: pwDusted(PT_SKIN, 0.45), sleeve: PW_SOLDIER.sleeve || '#4f5a3c', dust: 0.6 })), 0.95); }
    pwWarAsh(ctx, t, { n: 30, seed: 2323, k: 0.7, wind: 14, embers: 0.4, calm: 0.6, pale: 1, avoid: [[540, 1000, 330, 300]] });
    bd2Light(ctx, '#8a6e5a', [{ x: 860, y: 380, r: 1400, c: '#ffe0b0', k: 0.7 }, { x: 520, y: 1050, r: 700, c: '#ffd0a0', k: 0.35 }], { bloom: false });
    // dust in front, thin and moving: thicker toward the cut
    soft(ctx, 'pv3f11afg', 5, x => pwWarDrift(x, t, { y: 1300, h: 1000, a: 0.2 + 0.3 * thick, n: 4, seed: 995, speed: 120, lumpy: 2, col: '#ecd6a8', colM: '#cdb084', colD: '#aa8e68', scale: 1.4, x0: -700, x1: 1800 }));
    // out of F10's dust: the gold veil thins over the first 0.25 s
    const v = 1 - pv3fSt(lt, 0, 0.28); if (v > 0) { ctx.fillStyle = col('#d8b888', 0.85 * v); ctx.fillRect(0, 0, W, H); }
}, { post: { grade: 'rgba(255,186,110,0.24)', vig: 0.92, grain: 0.08, bloom: 0.16 }, name: 'F11a his POV: the friend reaches toward him through the dust' });
// a hand placed like pwH3Place, its geometry scaled about the wrist (a child's hand)
function pv3fPlaceScaled(V, o, sc) {
    const PL = pwH3Place(V, o), m = p => PL.m([p[0] * sc, p[1] * sc, p[2] * sc]);
    return Object.assign({}, PL, { m, P: p => V.P(m(p)), loc: w => PL.loc(w).map(c => c / sc) });
}
// Mia's hand: palm down, reaching from the far right toward her father's fist; u = how far it has come (0..1)
function pv3fMiaHand(V, t, u) {
    const e = easeOut(clamp(u), 2), n = (f, s) => (noise1(t * f, s) - 0.5) * 2;
    const fl = [0, 1, 2, 3].map(i => [lerp(0.3, 0.16 + 0.03 * i, e), lerp(0.5, 0.3 + 0.05 * i, e), lerp(0.3, 0.16 + 0.02 * i, e)]);
    const H = pwH3Pose({ flex: fl, spread: lerp(-0.25, -0.05, e), th: { abd: 0.35, flex: [0.2, 0.3, 0.2], palm: 0.4, len: 0.9 } });
    const at = [lerp(31, 22.5, e) + 0.06 * n(3, 1), 2.4 + 0.5 * (1 - e) + 0.05 * n(4, 2), lerp(-9, -11, e)];
    const PL = pv3fPlaceScaled(V, { at, base: PW_H3_DOWN, yaw: Math.PI - 0.25, ext: 0.08, roll: 0.05, dev: 0, mirror: false }, 0.64);
    return { H, PL, tip: PL.m(H.fingers[1].J[3]) };
}
function pv3fMiaHandScene(ctx, t, o = {}) {
    const V = azbView(pwR3Cam()), F = pwR3Friend(V, t, {}), warm = o.warm ?? 0.62;
    const Sd = pwR3Soldier(V, t, { goal: F.tip, u: 1, tremor: 0.35 + 0.5 * pv3hTrem(t), claw: 1, gap0: 3.2, gap: 5.2 });
    pv3R3Soldier(ctx, V, Sd, t, { skin: PT_SKIN, sleeve: PT_DAD.sleeve, dust: 0, tendons: 1, shadowK: 0.45 });
    pv3ClothBunch(ctx, V, Sd, { k: 1, warm });
    const M = pv3fMiaHand(V, t, o.u ?? 1);
    pwH3Shadow(ctx, V, pwH3Caps(M.PL, M.H), { k: 0.5, lx: 0.5, lz: -0.6 });
    pv3HandDraw(ctx, V, M, { skin: PT_SKIN_KID, rs: 0.64, rim: '#ffe6c8', forearm: { elbow: [40, 6, 6], len: 0.5, r0: 1.7, r1: 2.3 } });
    // her yellow sleeve, the cuff at the wrist
    const Wr = V.P(M.PL.m([-0.4, 0, -0.1])), Ep = V.P([40, 6, 6]), ux = Ep[0] - Wr[0], uy = Ep[1] - Wr[1], L = Math.hypot(ux, uy) || 1, cx = Wr[0] + ux / L * 2.2 * Wr[3], cy = Wr[1] + uy / L * 2.2 * Wr[3];
    pwSleeve(ctx, PT_MIA.sleeve, cx, cy, 2.4 * Wr[3], Ep[0], Ep[1], 3.0 * Ep[3], 1, { cuff: true, seed: 41, dust: 0 });
    return { V, M, Sd };
}
window.pv3fMiaHandScene = pv3fMiaHandScene;
// ---- V4: the reach, present. window.pv3fMiaReachScene(ctx, t, o) draws the WHOLE F11b frame at time t (the ending can
// keep calling it after 36.923): room, tablecloth, Mia soft behind her arm, her hand sharp coming toward us (toward his
// hand), his own fist soft in the bottom foreground (teal sleeve, the faded band) - the thing she reaches for.
//   o.lt    seconds since the match cut (default t - 36.000)
//   o.warm  room warmth 0..1 (default 0.62)
//   o.ex    Mia's expression (an azEx-style object) to override the built-in "happy -> uncertain" (e.g. "Dad?")
//   o.reach how far her hand has come toward him, in cm past the match-cut position (default: 0 -> 4 cm, eased over
//           36.0-37.6 s, then held); pass a larger number to bring it on to his fist
//   o.grip  his fist's grip 0..1 (default 1 = clenched); o.cam camera {x,y,z,r} (default: the slow push of F11b)
// returns { cam, wrist: [x, y], face: {cx, cy, s}, fist: [x, y] } (screen points) so a following shot can match.
const PV3F_F11B_MIA = [[0, { smile: 0.8, cheek: 0.5, jaw: 0.08, browUp: 0.5, lookX: -0.1, lookY: -0.1, yaw: 0.1, pitch: 0.08, roll: -0.06 }],
    [0.3, { smile: 0.65, cheek: 0.42, jaw: 0.05, browUp: 0.55, lookX: -0.12, lookY: -0.08 }, { shape: 'settle' }],
    [0.55, { smile: 0.38, cheek: 0.2, jaw: 0.04, browUp: 0.7, browIn: 0.3, lookX: -0.1, lookY: -0.06, pitch: 0.1, roll: -0.08 }, { shape: 'settle' }],
    [0.92, { smile: 0.16, cheek: 0.08, jaw: 0.05, browUp: 0.75, browIn: 0.45, lookX: -0.1, lookY: -0.06, pitch: 0.1, roll: -0.09 }, { shape: 'settle' }]];
function pv3fMiaReachScene(ctx, t, o = {}) {
    const lt = o.lt ?? (t - PV3F_T.mia), warm = o.warm ?? 0.62, F = PV3F_REACH_FACE;
    const br = Math.sin(lt * 4.4 + 1.1), cam = o.cam || camAt(Math.min(lt, 2), [[0, { x: 6, y: -6, z: 1.035, r: 0.018 }], [0.5, { x: 2, y: -2, z: 1.03, r: 0.006 }, v => easeOut(v, 2)], [2, { x: -6, y: 2, z: 1.05, r: 0 }, v => v]]);
    if (!o.cam) { cam.y += 4 * br; cam.z += 0.003 * br; }
    pv3PartyBg(ctx, cam, t, 'pv3f11bbg', { warm, blur: 9, depth: 0.45, dy: -300, sc: 1.4, room: { guests: [0, 1, 2, 3] } });
    ctx.fillStyle = lg(ctx, 0, 300, 0, 1300, [[0, 'rgba(12,10,16,0)'], [1, 'rgba(12,10,16,0.25)']]); ctx.fillRect(0, 0, W, H);
    // Mia leaning across the table, soft behind her arm: her face where the friend's was
    const ex = o.ex || azEx(PV3F_F11B_MIA, lt, []), fx = F.cx + 4 * Math.sin(lt * 1.7), fy = F.cy + 30 + 4 * Math.sin(lt * 4.4 + 1.1), ms = 1.0;
    soft(ctx, 'pv3f11bface', 4, x => { stCU(x, cam, { P: PV3F_MIA, ex, Lt: Object.assign({}, PT_LT.partyR, { k: 0.98 }), t, cx: fx, cy: fy, s: ms, twist: -0.14, lean: 0.12, armL: null, armR: null, shrugL: 0.3, breath: 0.5 + 0.5 * Math.sin(lt * 4.4), breathK: 1.1 });
        // the tablecloth she leans across (in front of her body, as soft as she is)
        layer(x, cam, 1, () => { ptPovTable(x, t, { warm, far: 930, plateDx: 2000, edge: 2600 }); ptConfetti(x, t, { n: 10, seed: 3131, warm, area: [0, 960, W, 900], a: 0.8 }); }); });
    let shPt; { const G = st2TorsoPts(PV3F_MIA, { twist: -0.14 }); shPt = st2Pt({ x: fx, y: fy + 300 * ms, s: ms, lean: 0.12 }, G.L.joint[0], G.L.joint[1]); }
    ctx.fillStyle = 'rgba(255,214,170,0.08)'; ctx.fillRect(0, 0, W, H);
    // his fist on the cloth, soft in the bottom foreground: what she reaches for; a fine tremble
    const fistX = 640 + 1.5 * Math.sin(t * 33), fistY = 1790 + 1.2 * Math.sin(t * 41 + 1);
    soft(ctx, 'pv3f11bfist', 4, x => layer(x, cam, 1.12, () => pv3fOwnHand(x, t, { x: fistX, y: fistY, k: 34, tilt: 1.0, phi: -0.25, fist: true, grip: o.grip ?? 1, skin: PT_SKIN, sleeve: PT_DAD.sleeve, cuff: true, dust: 0, band: true, bandDust: 0.55, seed: 77 })));
    let out;
    layer(ctx, cam, 1, () => {
        const come = o.reach ?? 4 * pv3fSt(lt, 0, 1.6), dx = 1.5 * Math.sin(lt * 2.1), dy = 2 * Math.sin(lt * 3.1 + 0.4);
        const G = pv3fReachRig(t, { sc: 0.64, kMul: 0.95, phi: 1.0, dip: 0.32, z: 0.7 + come, dx, dy, sh: shPt, elb: [lerp(PV3F_REACH.wx, shPt[0], 0.5) - 130, lerp(PV3F_REACH.wy, shPt[1], 0.5) + 30] });
        const H = pv3fReachPose(t, { kid: true });
        const r = pv3fReachDraw(ctx, t, G, H, { skin: PT_SKIN_KID, rim: '#ffe6c8', sleeve: PT_MIA.sleeve, light: [0.5, -0.85] });
        out = { cam, wrist: [r.Wr[0], r.Wr[1]], face: { cx: fx, cy: fy, s: ms }, fist: [fistX, fistY] };
    });
    const fl = bd2Flick(t, 5, 0.7);
    bd2Light(ctx, '#a0a0b0', [{ x: 800, y: 400, r: 1300, c: '#ffc890', k: 0.55 * fl }, { x: 520, y: 1000, r: 700, c: '#ffe0c0', k: 0.35 }], { bloom: false });
    return out;
}
window.pv3fMiaReachScene = pv3fMiaReachScene;
shot(PV3F_T.mia, PV3F_T.end, (ctx, lt, t, dur) => {
    const warm = lerp(0.5, 0.62, pv3fSt(lt, 0, 0.6));
    pv3fMiaReachScene(ctx, t, { lt, warm });
    // the gold of the memory on the first frames, then the room's own warm light
    const g = 1 - pv3fSt(lt, 0, 0.12); if (g > 0) { ctx.fillStyle = `rgba(255,200,130,${0.3 * g})`; ctx.fillRect(0, 0, W, H); }
}, { post: { grade: 'rgba(255,180,120,0.14)', vig: 0.9, grain: 0.075, bloom: 0.1 }, name: 'F11b match cut: Mia\'s small hand reaches toward her father (toward us)' });

// ---------------------------------------------------------------- captions (this section owns 22.154-36.923)
// none changes on a cut frame (cuts: 24.000 25.846 26.769 27.692 28.615 29.538 30.462 31.385 31.846 32.308 32.769 33.231
// 35.077 36.000); all sit in the lower third, below the faces
{
    const prev = window.ptCaptions;
    window.ptCaptions = () => {
        prev && prev();
        for (let i = CAPS.length - 1; i >= 0; i--) { const c = CAPS[i]; if (c.t0 >= PV3F_T.a - 0.05 && c.t0 < PV3F_T.end - 0.05) CAPS.splice(i, 1); }
        cap(22.60, 25.30, ['They laughed', 'like brothers.'], ['brothers.'], { hlCol: '#f2c063' });
        cap(26.10, 28.70, ['Now, small things', 'pull him back.'], ['small', 'things'], { hlCol: '#f2c063' });
        cap(29.80, 32.40, ['Candles. Confetti.', 'A red balloon.'], ['red', 'balloon.'], { hlCol: '#ff5a46' });
        cap(33.34, 36.10, ['The memory feels', 'like it\'s happening now.'], ['happening', 'now.'], { hlCol: '#ff5a46' });
    };
}
// ---------------------------------------------------------------- the raised open hand (F10): the 3D hand rig, palm to camera
// (wx, wy) = the wrist on screen, k = px per cm, up 0..1 (rises from below the frame), tilt (rad, fingers lean outward)
function pv3fWaveHand(ctx, t, o) {
    const V = azbView({ az: 0, el: 0, f: 60, s: o.k, x: o.wx, y: o.wy }), up = o.up ?? 1, tl = (o.tilt ?? 0.12) + 0.06 * Math.sin(t * 3.1) * up, c = Math.cos(tl), sn = Math.sin(tl);
    const H = pwH3Pose({ flex: [[0.06, 0.08, 0.04], [0.04, 0.06, 0.03], [0.06, 0.08, 0.04], [0.1, 0.12, 0.06]], spread: 0.06, th: { abd: 0.5, flex: [0.1, 0.15, 0.1], palm: 0.2 } });
    const dy = -(1 - up) * 95, base = [[-sn, o.th ?? -1, 0], [c, 0, 0], [0, 0, -1]];
    const PL = pwH3Place(V, { at: [0, dy, 0], base: [[base[0][0] * 1, (o.th ?? -1) * c, 0], [c, (o.th ?? -1) * sn, 0], [0, 0, -1]], mirror: !!o.mirror });
    const E = [5 * sn * 0 + 4, dy - 24, 3];
    const S = pwDusted(PW_SKIN_FRIEND, 0.15), R = { H, PL };
    pv3HandDraw(ctx, V, R, { skin: S, rim: '#ffe0b0', forearm: { elbow: E, len: 0.75, r0: 2.5, r1: 3.4 }, light: [0.6, -0.8] });
    const Wr = V.P(PL.m([-0.4, 0, -0.1])), Ep = V.P(E), M_ = [lerp(Wr[0], Ep[0], 0.6), lerp(Wr[1], Ep[1], 0.6)], km = lerp(Wr[3], Ep[3], 0.6), a = Math.atan2(Wr[1] - Ep[1], Wr[0] - Ep[0]);
    if (o.sh) pwSleeve(ctx, PW_FRIEND.sleeve, Ep[0], Ep[1], 4.8 * Ep[3], o.sh[0], o.sh[1], 5.6 * Ep[3], -1, { seed: 24, dust: 0.5 });
    pwSleeve(ctx, PW_FRIEND.sleeve, M_[0], M_[1], 4.2 * km, Ep[0], Ep[1], 4.8 * Ep[3], -1, { roll: true, seed: 23, dust: 0.5 });
    const bw = lerp(Wr[0], Ep[0], 0.1), bh = lerp(Wr[1], Ep[1], 0.1); pwWristband(ctx, bw, bh, 5.8 * Wr[3], a, { t, dust: 0.3, knot: 0.2, len: 0.5 });
    return { Wr, Ep };
}
// round 2 (F9a): a real clap with the 3D hand rig: two hands, palms facing each other, fingers together and leaning a
// little toward the lens, the pair seen a touch from the side (az) so we read one back and the other's edge. open 0 =
// palms pressed (the hit), 1 = hands apart and hinged open at the wrists. Returns the wrist screen points [L, R]
// (L = screen left) so an arm can be attached. x, y, k are in the caller's space (k = units per cm).
function pv3fClapPlace(o) {
    const V = azbView({ az: o.az ?? 0.42, el: o.el ?? 0.12, f: 60, s: o.k, x: o.x, y: o.y }), op = clamp(o.open ?? 0), h = 0.5 * op, p = o.lean ?? 0.28;
    const out = [];
    for (const sd of [-1, 1]) {
        const F0 = [sd * Math.sin(h), Math.cos(h), 0], B0 = [sd * Math.cos(h), -Math.sin(h), 0], T0 = [0, 0, -1];
        const rx = v => [v[0], v[1] * Math.cos(p) - v[2] * Math.sin(p), v[1] * Math.sin(p) + v[2] * Math.cos(p)];
        const F = rx(F0), B = rx(B0), T = rx(T0);
        const PL = pwH3Place(V, { at: [sd * (1.25 + 2.2 * op), 0, 0], base: [[F[0], T[0], B[0]], [F[1], T[1], B[1]], [F[2], T[2], B[2]]], mirror: sd < 0 });
        const E = o.E ? [sd * o.E[0], o.E[1], o.E[2] - 3 * op] : [sd * 8, -19, -9 - 3 * op];
        out.push({ sd, PL, E, Wr: V.P(PL.m([-0.4, 0, -0.1])), Ep: V.P(E) });
    }
    return { V, hands: out };
}
function pv3fClapDraw(ctx, C, o = {}) {
    const H = pwH3Pose({ flex: [[0.04, 0.06, 0.03], [0.03, 0.05, 0.03], [0.05, 0.07, 0.04], [0.08, 0.1, 0.05]], spread: 0.0, th: { abd: 0.22, flex: [0.12, 0.12, 0.06], palm: 0.12 } });
    const order = (C.V.o.az ?? 0) >= 0 ? [1, 0] : [0, 1];      // the far hand first
    for (const i of order) { const h = C.hands[i];
        pv3HandDraw(ctx, C.V, { H, PL: h.PL }, { skin: o.skin || PT_SKIN, rim: o.rim || '#ffe0b0', forearm: { elbow: h.E, len: 0.42, r0: 2.3, r1: 2.8 }, light: o.light || [-0.6, -0.8] }); }
}
