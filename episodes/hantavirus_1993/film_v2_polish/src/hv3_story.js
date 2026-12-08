// ============================================================================
// HANTAVIRUS 1993 · V2 polish · the re-staged shots. Each reshot(a, …) replaces the V2 shot that starts at `a`
// (the V2 versions stay in hv2_story_*.js for reference). Same cut points, same captions, same soundtrack.
// What changed and why (user notes on the delivered film):
//   * acting: every face gets a performance from HX (hv3_ex.js) that moves through the beat: joy, concern, fever,
//     effort, panic, grief, realisation, resolve; no more default raised brows + open mouth;
//   * arms are attached: hvArm() draws shoulder -> sleeve -> elbow -> forearm -> hand from the body's own shoulder;
//   * the emotional spine is staged as moments the audience can feel: the two of them laughing at the hogan, her weak
//     smile through the fever, the night drive with her head on his shoulder, their hands and the flatline, the
//     funeral cars at dusk, his collapse at the wheel; and the doctors' moment of realisation.
// ============================================================================
'use strict';
function reshot(a, b, fn, o = {}) { for (let i = SHOTS.length - 1; i >= 0; i--) if (Math.abs(SHOTS[i].a - a) < 1e-3) SHOTS.splice(i, 1); shot(a, b, fn, o); }
// an arm that belongs to a body: the upper arm in its sleeve from the shoulder (sx, sy) to the elbow, the forearm to
// the wrist, the hand. sleeve: { col, len (0..1 of the forearm covered: 1 = long sleeve, 0 = short) }
function hvArm(ctx, sx, sy, ex, ey, wx, wy, s, P, Lt, o = {}) {
    const S = P.skin, sc = o.sleeve, lx = Lt.x ?? 0.5, w0 = (o.w ?? 1) * 64 * s, w1 = (o.w ?? 1) * 56 * s;
    const limb = (ax, ay, bx, by, wa, wb, c) => { const a = Math.atan2(by - ay, bx - ax), nx = -Math.sin(a), ny = Math.cos(a);
        ctx.beginPath(); ctx.moveTo(ax + nx * wa, ay + ny * wa); ctx.lineTo(bx + nx * wb, by + ny * wb); ctx.arc(bx, by, wb, a + Math.PI / 2, a - Math.PI / 2, true); ctx.lineTo(ax - nx * wa, ay - ny * wa); ctx.arc(ax, ay, wa, a - Math.PI / 2, a + Math.PI / 2, true); ctx.closePath();
        ctx.fillStyle = lg(ctx, ax + nx * wa, ay + ny * wa, ax - nx * wa, ay - ny * wa, [[0, shade(c, o.soft ? 0.2 : 0.45)], [0.5 + lx * 0.25, c], [1, shade(c, o.soft ? 0.28 : 0.5)]]); ctx.fill(); ctx.strokeStyle = col(shade(c, 0.7), 0.55); ctx.lineWidth = 2.4; ctx.stroke(); };
    // upper arm (sleeve or skin)
    limb(sx, sy, ex, ey, w0, w1, sc ? sc.col : S.base);
    if (sc) { ctx.strokeStyle = col(shade(sc.col, 0.6), 0.35); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(lerp(sx, ex, 0.4), lerp(sy, ey, 0.4)); ctx.quadraticCurveTo(lerp(sx, ex, 0.7) + 10, lerp(sy, ey, 0.7), ex, ey); ctx.stroke(); }
    // forearm + hand
    hvForearm(ctx, ex, ey, wx, wy, (o.w ?? 1) * s * 0.95, S, Lt, Object.assign({ hs: 0.95 * (o.hs ?? 1) }, o.hand || {}));
    if (sc && (sc.len ?? 0) > 0) { const k = sc.len, cx = lerp(ex, wx, k), cy = lerp(ey, wy, k); limb(ex, ey, cx, cy, w1 * 1.02, w1 * 0.86, sc.col);
        ctx.strokeStyle = col(shade(sc.col, 0.75), 0.7); ctx.lineWidth = 4; const a = Math.atan2(wy - ey, wx - ex), nx = -Math.sin(a), ny = Math.cos(a); ctx.beginPath(); ctx.moveTo(cx + nx * w1 * 0.86, cy + ny * w1 * 0.86); ctx.lineTo(cx - nx * w1 * 0.86, cy - ny * w1 * 0.86); ctx.stroke(); }
}
// the shoulder joint of a bust drawn with hvFace(ctx, x, y, s, P, …): side -1 = the character's right (screen left)
function hvShoulder(x, y, s, P, side, ex = {}) { const w = (P.female ? 300 : 340); return [x + side * w * s, y + (370 - (ex.shoulders || 0) * 34) * s]; }
// warm, cold and alarm light rigs used by the new shots
const LT_MORN = { x: 0.6, key: '#fff0d8', amb: '#3a3040', rim: '#ffe2b0', rimK: 0.9, k: 1 };
const LT_DASH = { x: 0.2, key: '#b8d8ff', amb: '#0a1020', rim: '#ffd8a0', rimK: 1.1, k: 0.7 };
const LT_ALARM = { x: -0.6, key: '#ffd0c8', amb: '#2a0c10', rim: '#ff5a46', rimK: 1.4, k: 0.85 };
// a Pendleton-style blanket wrapped round a bust's shoulders (drawn after the bust)
function hvShawl(ctx, x, y, s, t, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(o.roll || 0);
    const path = () => { ctx.beginPath(); ctx.moveTo(-420, 360); ctx.quadraticCurveTo(-330, 230, -150, 250); ctx.quadraticCurveTo(-40, 330, 60, 470); ctx.quadraticCurveTo(150, 300, 230, 250); ctx.quadraticCurveTo(380, 250, 430, 380); ctx.lineTo(460, 1200); ctx.lineTo(-460, 1200); ctx.closePath(); };
    ctx.save(); path(); ctx.clip(); hvPendleton(ctx, -500, 200, 1000, 1100, t, { base: o.base || '#7a2a28' });
    ctx.fillStyle = lg(ctx, -460, 0, 460, 0, [[0, 'rgba(0,0,0,0.45)'], [0.55, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,0.5)']]); ctx.fillRect(-500, 200, 1000, 1100);
    ctx.strokeStyle = 'rgba(20,8,8,0.35)'; ctx.lineWidth = 12; for (const [a, b, c, d] of [[-300, 300, -200, 900], [250, 300, 300, 900], [-60, 480, 0, 1000]]) { ctx.beginPath(); ctx.moveTo(a, b); ctx.quadraticCurveTo((a + c) / 2 + 40, (b + d) / 2, c, d); ctx.stroke(); } ctx.restore();
    path(); ctx.strokeStyle = 'rgba(30,10,10,0.6)'; ctx.lineWidth = 4; ctx.stroke();
    ctx.restore();
}
// distant settlement: a few HUD houses, a trailer, a water tank on legs, a windmill turning on the beat, power poles;
// placed on a horizon line, scaled small (atmospheric: tinted toward the haze)
function hvSettlement(ctx, x, y, s, T, t, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); const hz = c => col(mix(c, T.haze || T.far, o.haze ?? 0.45));
    const r = rngFrom(o.seed || 4);
    // power line
    ctx.strokeStyle = hz('#2a2420'); ctx.lineWidth = 5; for (let k = 0; k < 4; k++) { const px = -700 + k * 480; ctx.beginPath(); ctx.moveTo(px, 0); ctx.lineTo(px, -170); ctx.moveTo(px - 26, -160); ctx.lineTo(px + 26, -160); ctx.stroke(); }
    ctx.lineWidth = 1.5; ctx.beginPath(); for (let k = 0; k < 3; k++) { const a = -700 + k * 480; ctx.moveTo(a, -160); ctx.quadraticCurveTo(a + 240, -135, a + 480, -160); } ctx.stroke();
    // houses
    for (let k = 0; k < (o.n ?? 4); k++) { const hx_ = -520 + k * 300 + r() * 80, w = 150 + r() * 60, h = 70 + r() * 20, wall = ['#c8b89a', '#b8a08a', '#d0c4a8', '#a89a8a'][k % 4], roof = ['#5a4a44', '#6a3a2a', '#4a4a4e'][k % 3];
        contactShadow(ctx, hx_, 0, w * 0.8, 0.3);
        ctx.fillStyle = hz(wall); ctx.fillRect(hx_ - w / 2, -h, w, h); ctx.fillStyle = hz(shade(wall, 0.25)); ctx.fillRect(hx_ + w * 0.15, -h, w * 0.35, h);
        ctx.fillStyle = hz(roof); ctx.beginPath(); ctx.moveTo(hx_ - w / 2 - 10, -h); ctx.lineTo(hx_, -h - 46); ctx.lineTo(hx_ + w / 2 + 10, -h); ctx.closePath(); ctx.fill();
        ctx.fillStyle = o.night ? 'rgba(255,200,120,0.95)' : hz('#3a4250'); ctx.fillRect(hx_ - w * 0.32, -h * 0.65, 26, 22); ctx.fillRect(hx_ + w * 0.1, -h * 0.65, 26, 22);
        if (o.night) glow(ctx, hx_ - w * 0.32 + 13, -h * 0.55, 60, '#ffc070', 0.35); }
    // a trailer home
    ctx.fillStyle = hz('#d8d4c8'); ctx.beginPath(); ctx.roundRect(620, -66, 260, 62, 8); ctx.fill(); ctx.fillStyle = hz('#7a8a9a'); ctx.fillRect(620, -40, 260, 8); ctx.fillStyle = hz('#3a4250'); for (let k = 0; k < 4; k++) ctx.fillRect(640 + k * 60, -58, 30, 16);
    // the water tank on legs
    ctx.strokeStyle = hz('#4a4440'); ctx.lineWidth = 6; ctx.beginPath(); for (const lx of [-30, 30]) { ctx.moveTo(-760 + lx, 0); ctx.lineTo(-760 + lx * 0.5, -180); } ctx.stroke(); ctx.fillStyle = hz('#8a8a8a'); ctx.beginPath(); ctx.roundRect(-810, -280, 100, 100, 10); ctx.fill();
    // the windmill: lattice tower, a turning wheel (turns faster on the kicks)
    if (o.windmill !== false) { const wx = 1000; ctx.strokeStyle = hz('#3a3430'); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(wx - 40, 0); ctx.lineTo(wx - 6, -260); ctx.moveTo(wx + 40, 0); ctx.lineTo(wx + 6, -260); for (let k = 1; k < 5; k++) { const yy = -k * 52, ww = 40 - k * 7; ctx.moveTo(wx - ww, yy); ctx.lineTo(wx + ww, yy); } ctx.stroke();
        ctx.save(); ctx.translate(wx, -270); ctx.rotate(t * 1.8 + 0.6 * (HK.filter(q => q <= t).length)); ctx.strokeStyle = hz('#4a4440'); ctx.lineWidth = 5; for (let k = 0; k < 14; k++) { ctx.rotate(TAU / 14); ctx.beginPath(); ctx.moveTo(10, 0); ctx.lineTo(70, 0); ctx.stroke(); } ctx.restore();
        ctx.fillStyle = hz('#4a4440'); ctx.beginPath(); ctx.moveTo(wx, -270); ctx.lineTo(wx + 110, -290); ctx.lineTo(wx + 110, -250); ctx.closePath(); ctx.fill(); }
    // a corral with two horses
    if (o.horses !== false) { ctx.strokeStyle = hz('#5a4a3a'); ctx.lineWidth = 4; for (let k = 0; k < 7; k++) { ctx.beginPath(); ctx.moveTo(-300 + k * 50, 60); ctx.lineTo(-300 + k * 50, 20); ctx.stroke(); } ctx.beginPath(); ctx.moveTo(-300, 30); ctx.lineTo(0, 30); ctx.moveTo(-300, 45); ctx.lineTo(0, 45); ctx.stroke();
        for (const [hx_, sd] of [[-230, 1], [-90, -1]]) { const gz = Math.sin(t * 1.3 + hx_) * 4; ctx.save(); ctx.translate(hx_, 50); ctx.scale(sd, 1); ctx.fillStyle = hz(sd > 0 ? '#5a3424' : '#2a201c'); ctx.beginPath(); ctx.ellipse(0, -40, 42, 18, 0, 0, TAU); ctx.fill(); ctx.fillRect(-34, -40, 7, 40); ctx.fillRect(-18, -40, 7, 40); ctx.fillRect(18, -40, 7, 40); ctx.fillRect(30, -40, 7, 40);
            ctx.beginPath(); ctx.moveTo(34, -50); ctx.lineTo(62, -34 + gz); ctx.lineTo(70, -20 + gz); ctx.lineTo(58, -18 + gz); ctx.lineTo(28, -36); ctx.fill(); ctx.restore(); } }
    ctx.restore();
}
// ---------------------------------------------------------------- G2 · 8.824 she meets him at the hogan (joy)
// A two-shot at the hogan door in the morning. He jogs in from the right still breathing hard, grinning; on the clap at
// 9.265 she bursts out laughing at the state of him; he laughs too; at 9.75 she reaches up (her own arm, from her
// shoulder) and on the clap at 10.147 wipes the sweat off his brow; he closes his eyes into it, a tender beat.
reshot(8.824, 10.588, (ctx, lt, t) => {
    const T = HV_TOD.day, cam = { x: -10 + lt * 16, y: 0, z: 1.02 + lt * 0.02, r: 0 };
    soft(ctx, 'g2bg', 5, c => { hvLand(c, t, cam, { tod: 'day', hz: 1150, sunX: 900, sunY: 300, seed: 6, clusters: 8, devil: false, rays: false, life: true, ravX: 700, ravY: 300 });
        L(c, cam, 0.7, () => hvSettlement(c, 760, 1148, 0.42, T, t, { seed: 6, n: 3 }));
        L(c, cam, 0.85, () => { hvHogan(c, 250, 1260, 1.05, T, t, { sunL: 1, open: 0.4 }); hvJuniper(c, 960, 1240, 0.9, T, t, 6); }); });
    const arrive = easeOut(clamp((t - 8.824) / 0.4), 3), laugh = smooth(span(t, 9.22, 9.36)) * (1 - 0.6 * smooth(span(t, 9.75, 10.0)));
    const reach = smooth(span(t, 9.7, 10.12)), wipe = smooth(span(t, 10.12, 10.3)) * (1 - smooth(span(t, 10.42, 10.588))), kick = hvPls(HK, t, 0.1), clap = hvPls(HC, t, 0.14);
    // him (right): out of breath, grinning; laughs with her; leans into her hand, eyes closing
    const rx = lerp(1180, 770, arrive), ry = 790 + 5 * kick;
    const exR = hx(hx('joy', 'laughing', smooth(span(t, 9.3, 9.45)) * (1 - reach)), 'tender', reach, {
        breath: 0.7 * (1 - lt / 2) + 0.25 * Math.sin(t * 9), sweat: 0.85, yaw: -0.18 - 0.06 * reach, lookX: -0.4 - 0.2 * reach, lookY: 0.05 + 0.4 * reach, roll: 0.03 + 0.05 * wipe + 0.02 * laugh, pitch: 0.06 * wipe, shoulders: 0.2 * clap, blink: hxBlink(t, 7) });
    
    // her (left): turned to him; a laugh on the clap; then the small tender smile as she reaches up
    const fx = 300 + 90 * reach, fy = 860 + 4 * Math.sin(t * 2) + 50 * reach;
    const exF = hx(hx('tender', 'laughing', laugh), 'tender', reach, { yaw: 0.2, lookX: 0.4, lookY: -0.08 - 0.12 * reach, roll: -0.03 - 0.05 * laugh + 0.2 * reach, pitch: 0.04 * reach, open: 1 - 0.6 * reach, blink: hxBlink(t, 11) });
    hvFace(ctx, fx, fy, 0.92, FIA_B, exF, LT_MORN, t);
    hvFace(ctx, rx, ry, 0.98, Object.assign({}, HV.runner, { top: 'singlet' }), exR, LT_MORN, t);
}, { post: { grade: 'rgba(70,40,30,0.08)', vig: 0.8 }, name: 'G2 at the hogan (joy)' });
// ---------------------------------------------------------------- G3 · 10.588 the fever (her weak smile)
// From above the bed at night. She shivers, eyes heavy and glassy; his hand (his arm, his grey tee sleeve, from the
// right edge) comes to rest on her forehead on the kick at 11.03. On the clap at 11.47 she opens her eyes to him and
// manages a small smile, to reassure him; on 12.0 a cough takes it away.
reshot(10.588, 12.353, (ctx, lt, t) => {
    const cam = { x: 0, y: -40 + lt * 30, z: 1.0 + lt * 0.05, r: 0.02 };
    const touch = easeOut(clamp((t - 10.9) / 0.4), 3), look = smooth(span(t, 11.4, 11.6)) * (1 - smooth(span(t, 11.95, 12.1))), cough = hvPls([12.0, 12.21], t, 0.1);
    let ex = hx('fever', hx('fever', 'tender', 0.55), look, { shiver: 1 });
    Object.assign(ex, { open: lerp(0.45, 0.85, look), lookX: 0.35 * look - 0.1, lookY: -0.12 * look + 0.15, yaw: 0.1, roll: 0.12, tear: 0.15 + 0.3 * look, jaw: 0.08 + 0.25 * cough + 0.04 * Math.sin(t * 7), squint: 0.7 * cough, browIn: 0.35 + 0.5 * cough, breath: 0.6, sweat: 1, pallor: 0.3, blink: look > 0.5 ? 0 : hxBlink(t, 5, 1.6) });
    hvBedroom(ctx, t, cam, HV.fian, ex, LT_LAMP, { shiver: 1, rate: 7.5 });
    // his forearm and hand from the right edge onto her forehead; the thumb strokes on the beat
    if (touch > 0.01) { const wx = lerp(1180, 690, touch) + 6 * Math.sin(t * 4.4) * touch, wy = lerp(820, 530, touch);
        hvArm(ctx, 1260, 1150, 1080, 860 + 40 * (1 - touch), wx, wy, 1.05, RUN_TEE, LT_LAMP, { sleeve: { col: '#3a4a5a', len: 0 }, hand: { curl: 0.18, spread: 0.08, side: -1, back: true } }); }
    // the lamp flickers a little with each kick (an old bulb)
    glow(ctx, 60, 300, 700, '#ffb070', 0.08 + 0.05 * hvPls(HK, t, 0.15), 'screen');
}, { post: { grade: 'rgba(60,40,90,0.18)', vig: 0.95 }, name: 'G3 fever (her weak smile)' });
// ---------------------------------------------------------------- G4 · 12.353 the night drive (her head on his shoulder)
// Through the windshield of the pickup at night: he drives, jaw set, eyes on the road; she is wrapped in the
// Pendleton blanket, her head on his shoulder, eyes closed, breathing fast. Oncoming headlights sweep across the glass
// on the kicks; on the clap at 13.676 he glances down at her (concern), then back at the road (determined). The
// hospital sign slides over the glass as a reflection near the end.
reshot(12.353, 14.118, (ctx, lt, t) => {
    const kick = hvPls(HK, t, 0.18), clap = hvPls(HC, t, 0.2), glance = smooth(span(t, 12.8, 12.95)) * (1 - smooth(span(t, 13.3, 13.5))) + smooth(span(t, 13.68, 13.8)) * 0.8;
    const bump = Math.sin(t * 11) * 2 + Math.sin(t * 23) * 1, cam = { x: 0, y: bump, z: 1.0 + lt * 0.035, r: 0.004 * Math.sin(t * 3) };
    L(ctx, cam, 1, () => {
        // the cab interior behind them: dark, the back window with the night desert receding, the gun rack
        ctx.fillStyle = vgr(ctx, 0, 1920, [[0, '#0c0e18'], [1, '#05060a']]); ctx.fillRect(-200, -200, 1500, 2400);
        ctx.fillStyle = vgr(ctx, 420, 760, [[0, '#1a2240'], [0.7, '#2a3050'], [1, '#141a2a']]); ctx.beginPath(); ctx.roundRect(120, 430, 840, 300, 40); ctx.fill();
        ctx.fillStyle = 'rgba(200,210,255,0.5)'; ellipse(ctx, 820, 500, 20, 20); ctx.fill(); glow(ctx, 820, 500, 120, '#a9bcff', 0.35);
        ctx.fillStyle = '#0a0c14'; ctx.beginPath(); ctx.moveTo(120, 690); for (let k = 0; k <= 12; k++) ctx.lineTo(120 + k * 70, 650 - 30 * hash(k + 3)); ctx.lineTo(960, 730); ctx.lineTo(120, 730); ctx.fill();
        // two red tail-light streaks far behind (a car following)
        const tl = (t * 0.3) % 1; for (const sd of [-1, 1]) { ctx.fillStyle = 'rgba(255,60,40,0.8)'; ellipse(ctx, 540 + sd * 30 - 200 * tl, 690, 5, 3); ctx.fill(); }
        // the bench seat back
        ctx.fillStyle = vgr(ctx, 760, 1920, [[0, '#2a2026'], [1, '#120c10']]); ctx.beginPath(); ctx.roundRect(-100, 760, 1280, 1300, 50); ctx.fill();
        ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.lineWidth = 6; for (let k = 0; k < 9; k++) { ctx.beginPath(); ctx.moveTo(-100 + k * 160, 780); ctx.lineTo(-100 + k * 160, 1900); ctx.stroke(); }
    });
    // her: leaning on his shoulder, eyes closed, blanket to the chin; shallow fast breaths
    const fx = 720, fy = 900 + 6 * Math.sin(t * 8);
    const exF = hx('exhausted', 'fever', 0.5, { open: 0.05, roll: -0.32, yaw: -0.12, pitch: 0.12, breath: 0.6 + 0.3 * Math.sin(t * 8), jaw: 0.1 + 0.05 * Math.sin(t * 8), sweat: 0.9, pallor: 0.35, cyan: 0.2 });
    hvFace(ctx, fx, fy, 0.86, FIA_B, exF, LT_DASH, t); hvShawl(ctx, fx, fy, 0.86, t, { roll: -0.2 });
    // him: driving; worry -> the glance at her -> resolve
    const exR = hx(hx('worry', 'determined', smooth(span(t, 13.0, 13.4))), 'concern', glance, { yaw: 0.12 * glance - 0.04, lookX: 0.5 * glance, lookY: 0.25 * glance, pitch: 0.05 * glance, roll: 0.02, breath: 0.3, blink: hxBlink(t, 13, 2.6) });
    hvFace(ctx, 330, 780, 0.95, RUN_TEE, exR, LT_DASH, t);
    // the steering wheel in front of him, his hands at ten and two (his own forearms from below the frame)
    ctx.save(); ctx.translate(330, 1420); ctx.rotate(0.03 * Math.sin(t * 2.1)); ctx.strokeStyle = '#0e0a0c'; ctx.lineWidth = 40; ellipse(ctx, 0, 0, 360, 130); ctx.stroke(); ctx.strokeStyle = 'rgba(160,190,255,0.25)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(0, -6, 368, 136, 0, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); ctx.restore();
    hvArm(ctx, 60, 2050, 20, 1660, 80, 1390, 0.9, RUN_TEE, LT_DASH, { hand: { curl: 0.8, spread: 0, side: -1 } });
    hvArm(ctx, 620, 2050, 640, 1660, 580, 1390, 0.9, RUN_TEE, LT_DASH, { hand: { curl: 0.8, spread: 0, side: 1 } });
    // the windshield: frame, glass streaks, headlight sweeps on the kicks, the sign reflection
    ctx.save(); ctx.globalCompositeOperation = 'screen';
    for (const k of HK) { const d = t - k; if (d < 0 || d > 0.5) continue; const n = Math.round(k / BM.beat), x = lerp(1300, -300, d / 0.5), a = Math.sin(d / 0.5 * Math.PI) * (n % 2 ? 0.35 : 0.22);
        ctx.fillStyle = rg(ctx, x, 700, 10, 600, [[0, `rgba(255,245,220,${a})`], [1, 'rgba(255,245,220,0)']]); ctx.fillRect(x - 600, 100, 1200, 1300); }
    const sg = clamp((t - 13.35) / 0.7); if (sg > 0 && sg < 1) { const sx = lerp(1300, -400, sg); ctx.fillStyle = `rgba(80,160,255,${0.22 * Math.sin(sg * Math.PI)})`; ctx.beginPath(); ctx.roundRect(sx, 200, 380, 180, 12); ctx.fill(); ctx.fillStyle = `rgba(255,255,255,${0.3 * Math.sin(sg * Math.PI)})`; ctx.font = '800 90px Inter'; ctx.textAlign = 'center'; ctx.fillText('H', sx + 90, 330); }
    ctx.fillStyle = 'rgba(160,180,220,0.06)'; ctx.beginPath(); ctx.moveTo(100, 150); ctx.lineTo(300, 150); ctx.lineTo(-100, 1500); ctx.lineTo(-300, 1500); ctx.fill(); ctx.beginPath(); ctx.moveTo(700, 150); ctx.lineTo(760, 150); ctx.lineTo(400, 1500); ctx.lineTo(340, 1500); ctx.fill();
    ctx.restore();
    // A-pillars, roof and the hood edge (dark) frame the glass
    ctx.fillStyle = '#05060a'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(1080, 0); ctx.lineTo(1080, 120); ctx.lineTo(0, 140); ctx.fill();
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(60, 0); ctx.lineTo(-20, 1920); ctx.lineTo(0, 1920); ctx.fill(); ctx.beginPath(); ctx.moveTo(1080, 0); ctx.lineTo(1020, 0); ctx.lineTo(1100, 1920); ctx.fill();
    ctx.fillStyle = vgr(ctx, 1640, 1920, [[0, '#14161e'], [1, '#05060a']]); ctx.beginPath(); ctx.moveTo(0, 1680); ctx.quadraticCurveTo(540, 1630, 1080, 1680); ctx.lineTo(1080, 1920); ctx.lineTo(0, 1920); ctx.fill();
    ctx.strokeStyle = 'rgba(170,190,255,0.3)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, 1680); ctx.quadraticCurveTo(540, 1630, 1080, 1680); ctx.stroke();
    // the dashboard light from below
    glow(ctx, 330, 1500, 500, '#6aa8ff', 0.12 + 0.04 * kick, 'screen');
}, { post: { grade: 'rgba(20,30,80,0.24)', vig: 1.0 }, name: 'G4 night drive' });
// ---------------------------------------------------------------- G5 · 14.118 the ICU: she cannot breathe (panic)
reshot(14.118, 15.882, (ctx, lt, t) => {
    const cam = { x: 0, y: 60 - lt * 20, z: 1.0 + lt * 0.04, r: 0 }, kick = hvPls(HK, t, 0.1), clap = hvPls(HC, t, 0.14);
    const exF = hx('pleading', 'panic', 0.4 + 0.4 * smooth(span(t, 14.9, 15.3)), { pallor: 0.35, cyan: 0.5, jaw: 0.25 + 0.1 * kick, breath: 0.8, neck: 0.8, lookX: 0.45, lookY: -0.2, yaw: 0.2, shoulders: 0.4 * kick + 0.3 * clap, o2rate: 7, blink: 0 });
    hvICUClose(ctx, t, cam, Object.assign({}, HV.fian, { top: 'gown' }), exF,
        { staff: false, hr: 148, spo2: 74 - Math.round(lt * 4), alarm: 1, far: (c, LTI) => {
            // him behind her: holding it together, then the fear breaks through on the clap
            hvFace(c, 830, 640, 0.95, RUN_TEE, hx('concern', 'worry', smooth(span(t, 14.9, 15.2)), { yaw: -0.2, lookX: -0.45, lookY: 0.3, blink: hxBlink(t, 17) }), LTI, t);
            hvFace(c, 170, 1010, 0.8, HV.rn, hx('focus', 'concern', 0.4, { yaw: 0.2, lookX: 0.4, lookY: 0.35 }), LTI, t); } });
    // the alarm light pulses red on the kicks
    glow(ctx, 330, 380, 700, '#ff3a2a', 0.06 + 0.1 * kick, 'screen');
}, { post: { grade: 'rgba(20,50,70,0.18)', vig: 0.95 }, name: 'G5 ICU her' });
// ---------------------------------------------------------------- G6 · 15.882 their hands; the line goes flat; grief
// 15.882 – 16.88: the monitor above their hands: her hand limp on the sheet with the pulse-oximeter glowing on her
// finger, his hand closed over hers; the ECG beats on the kicks, the numbers fall; at 16.765 the line goes flat and red.
// 16.88 – 17.647: his face as it breaks (shock -> sob); the nurse's hand on his shoulder at 17.2; he bows his head.
reshot(15.882, 17.647, (ctx, lt, t) => {
    const flat = smooth(span(t, 16.765, 16.82)), kick = hvPls(HK, t, 0.1);
    if (t < 16.88) {
        const cam = { x: 0, y: 0, z: 1.0 + (t - 15.882) * 0.05, r: 0 };
        soft(ctx, 'g6bg', 6, c => hvICU(c, t, cam, {}));
        ctx.fillStyle = 'rgba(6,10,14,0.45)'; ctx.fillRect(0, 0, W, H);
        // the monitor, large and sharp, upper frame
        ctx.save(); ctx.translate(560, 430); ctx.scale(1.55, 1.55);
        ctx.fillStyle = lg(ctx, -190, 0, 190, 0, [[0, '#6a665c'], [0.4, '#b4afa0'], [1, '#7a7668']]); ctx.beginPath(); ctx.roundRect(-200, -150, 400, 300, 18); ctx.fill();
        ctx.fillStyle = '#040a08'; ctx.beginPath(); ctx.roundRect(-170, -124, 300, 230, 24); ctx.fill();
        ctx.save(); ctx.beginPath(); ctx.roundRect(-170, -124, 300, 230, 24); ctx.clip();
        const red = flat > 0.5, gc = red ? '#ff5040' : '#4af08a';
        ctx.lineWidth = 2.6; ctx.strokeStyle = gc; ctx.shadowColor = gc; ctx.shadowBlur = 10; ctx.beginPath();
        for (let k = 0; k <= 140; k++) { const xx = -160 + k * 2, tt = t - (140 - k) * 0.006; let v = 0;
            if (tt < 16.765) for (const h of HK) { const d = tt - h; if (d > -0.02 && d < 0.12) v += (d < 0.02 ? -1.6 : d < 0.04 ? 0.6 : 0.15 * Math.sin((d - 0.04) / 0.08 * Math.PI)) * 40; }
            const y = -40 - v; k ? ctx.lineTo(xx, y) : ctx.moveTo(xx, y); } ctx.stroke();
        ctx.shadowBlur = 6; ctx.textAlign = 'right'; ctx.font = '800 40px Inter'; ctx.fillStyle = gc; ctx.fillText(red ? '0' : String(Math.round(lerp(64, 38, clamp((t - 15.88) / 0.88)))), 115, 50); ctx.font = '700 14px Inter'; ctx.fillText('HR', 115, 4);
        ctx.fillStyle = '#4ad8f0'; ctx.font = '800 26px Inter'; ctx.fillText(red ? '--' : String(Math.round(lerp(61, 48, clamp((t - 15.88) / 0.88)))), 115, 92);
        if (red && Math.floor(t * 6) % 2 === 0) { ctx.fillStyle = '#ff5040'; ctx.font = '800 18px Inter'; ctx.textAlign = 'left'; ctx.fillText('ASYSTOLE', -150, -96); }
        ctx.shadowBlur = 0; for (let yy = -124; yy < 106; yy += 3) { ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.fillRect(-170, yy, 300, 1); } ctx.restore(); ctx.restore();
        glow(ctx, 560, 430, 600, flat > 0.5 ? '#ff4030' : '#40ff9a', 0.1 + 0.12 * (flat > 0.5 ? 0.5 + 0.5 * Math.sin(t * 14) : kick), 'screen');
        // the sheet and their hands, large, in the middle of the frame (above the caption)
        ctx.fillStyle = vgr(ctx, 780, 1920, [[0, '#c8d4dc'], [1, '#8a9aa8']]); ctx.beginPath(); ctx.moveTo(0, 820); ctx.bezierCurveTo(300, 790, 760, 830, 1080, 780); ctx.lineTo(1080, 1920); ctx.lineTo(0, 1920); ctx.fill();
        ctx.strokeStyle = 'rgba(80,100,120,0.22)'; ctx.lineWidth = 8; for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.moveTo(60 + k * 190, 860); ctx.quadraticCurveTo(140 + k * 190, 1300, 40 + k * 210, 1900); ctx.stroke(); }
        const LTh = { x: -0.5, key: '#e0f0ff', amb: '#14202a', rim: flat > 0.5 ? '#ff6050' : '#80ffb0', rimK: 1.0, k: 0.95 };
        contactShadow(ctx, 520, 1180, 420, 0.35);
        // her forearm (gown sleeve) from the lower left, the hand limp, palm down; the oximeter clip on her finger
        const hw = [330, 1120], he = [-260, 1430], fa = Math.atan2(hw[1] - he[1], hw[0] - he[0]);
        hvForearm(ctx, he[0], he[1], hw[0], hw[1], 1.9, HV.fian.skin, LTh, { curl: 0.25, spread: 0.12, hs: 1.05, side: 1, back: true });
        ctx.fillStyle = vgr(ctx, 1150, 1600, [[0, '#b8ccdc'], [1, '#7a90a4']]); ctx.save(); ctx.translate(he[0], he[1]); ctx.rotate(fa); ctx.beginPath(); ctx.roundRect(-40, -130, 330, 260, 40); ctx.fill(); ctx.restore();
        const fxp = hw[0] + Math.cos(fa) * 330, fyp = hw[1] + Math.sin(fa) * 330;
        ctx.save(); ctx.translate(fxp, fyp); ctx.rotate(fa + Math.PI / 2); ctx.fillStyle = '#e2e6ea'; ctx.beginPath(); ctx.roundRect(-34, -46, 68, 86, 16); ctx.fill(); ctx.fillStyle = '#9aa2aa'; ctx.fillRect(-34, -6, 68, 10); ctx.restore(); glow(ctx, fxp, fyp, 110, '#ff3020', 0.55);
        // his hand closes over hers from the right (he squeezes when the line goes flat)
        const grip = 0.4 + 0.35 * smooth(span(t, 16.765, 16.85)), mw = [700, 1130], me = [1380, 1460];
        hvForearm(ctx, me[0], me[1], mw[0], mw[1], 2.05, RUN.skin, LTh, { curl: grip, spread: 0.02, hs: 1.05, side: -1, back: true });
        const ma = Math.atan2(mw[1] - me[1], mw[0] - me[0]); ctx.fillStyle = vgr(ctx, 1200, 1700, [[0, '#3a4a5a'], [1, '#1a2430']]); ctx.save(); ctx.translate(me[0], me[1]); ctx.rotate(ma); ctx.beginPath(); ctx.roundRect(-60, -150, 260, 300, 40); ctx.fill(); ctx.restore();
    } else {
        const u = t - 16.88, cam = { x: 0, y: 0, z: 1.0 + u * 0.06, r: 0 }, crumble = smooth(span(t, 16.9, 17.35)), bow = smooth(span(t, 17.3, 17.6));
        soft(ctx, 'g6bg2', 7, c => hvICU(c, t, cam, {}));
        let ex = hx('shock', 'sob', crumble, { yaw: -0.1, lookX: 0.1 - 0.1 * crumble, lookY: 0.1 + 0.35 * bow, pitch: 0.22 * bow, shoulders: 0.3 * crumble + 0.3 * hvPls(HC, t, 0.2), strain: 0.4 * crumble });
        hvFace(ctx, 560, 820 + 40 * bow, 1.72, RUN_TEE, ex, LT_ALARM, t);
        glow(ctx, 0, 700, 800, '#ff4a3a', 0.16 + 0.1 * (0.5 + 0.5 * Math.sin(t * 12)), 'screen');
        // the nurse's hand settles on his shoulder (her arm from the left edge)
        const hn = easeOut(clamp((t - 17.15) / 0.3), 3); if (hn > 0.01) hvArm(ctx, -260, 900, -60, lerp(1050, 1000, hn), lerp(60, 230, hn), lerp(1300, 1290, hn), 1.05, HV.rn, LT_ALARM, { sleeve: { col: '#4a8a96', len: 0 }, w: 0.85, hand: { curl: 0.45, spread: 0.04, side: 1, back: true } });
    }
}, { post: { grade: 'rgba(20,40,60,0.2)', vig: 1.0 }, name: 'G6 hands, flatline, grief' });
// ---------------------------------------------------------------- G7 · 17.647 the funeral cars at dusk
// Wide, low, the sun setting behind: a slow line of cars with their headlights on crosses the plain toward a small
// family cemetery on a rise (white crosses, a juniper); his red pickup last in the line. Fence posts and sage in the
// foreground; the dust of the cars hangs in the low sun; the power poles tick past on the kicks.
reshot(17.647, 19.412, (ctx, lt, t) => {
    const T = HV_TOD.dusk, cam = { x: -40 + lt * 40, y: 0, z: 1.02 + lt * 0.02, r: 0 };
    hvLand(ctx, t, cam, { tod: 'dusk', hz: 1060, disc: true, sunX: 300, sunY: 1030, seed: 18, clusters: 6, scatter: 16, devil: false, rayK: 0.7 });
    // the cemetery on the rise at the right: a low mound, white crosses, a juniper, a few people already there
    L(ctx, cam, 0.8, () => {
        ctx.fillStyle = col(mix(T.ground, T.far, 0.35)); ctx.beginPath(); ctx.moveTo(560, 1066); ctx.quadraticCurveTo(820, 940, 1200, 960); ctx.lineTo(1300, 1070); ctx.closePath(); ctx.fill();
        for (let k = 0; k < 7; k++) { const x = 700 + k * 62, y = 990 - 12 * Math.sin(k * 0.8) - (k > 3 ? 8 : 0), h = 44 + 8 * hash(k); ctx.fillStyle = col(mix('#f4ece0', T.far, 0.25)); ctx.fillRect(x - 3, y - h, 6, h); ctx.fillRect(x - 13, y - h + 12, 26, 5); }
        hvJuniper(ctx, 1060, 975, 0.45, T, t, 21, { sunL: -1 });
        for (let k = 0; k < 5; k++) { const x = 760 + k * 34, y = 992; ctx.fillStyle = col(mix('#14101a', T.far, 0.2)); ctx.beginPath(); ctx.roundRect(x - 7, y - 36, 14, 36, 5); ctx.fill(); ellipse(ctx, x, y - 42, 6, 7); ctx.fill(); }
    });
    // the highway (side view) and the line of cars, headlights on, moving right at walking pace
    L(ctx, cam, 1, () => { hvHighway(ctx, T, 1140, 1230, false); });
    const drive = (lt / 1.765) * 260;
    L(ctx, cam, 1, () => { const cars = [['#1e1e24', 760], ['#3a3a40', 330], ['#7a2a24', -110]];
        for (const [c, x0] of cars) hvPickup(ctx, x0 + drive, 1206, 0.4, T, t, { speed: 0.25, dir: 1, sunL: -1, lights: true, col: c }); });
    // the fence and the foreground scrub (parallax), a gust of dust on the clap
    L(ctx, { x: cam.x * 1.5, y: 0, z: 1, r: 0 }, 1, () => { for (let k = 0; k < 7; k++) { const x = -200 + k * 260; ctx.fillStyle = '#2a1e1a'; ctx.fillRect(x - 7, 1560, 14, 220); }
        ctx.strokeStyle = 'rgba(40,30,28,0.8)'; ctx.lineWidth = 2; for (const y of [1600, 1650, 1700]) { ctx.beginPath(); ctx.moveTo(-200, y); for (let k = 1; k < 7; k++) ctx.quadraticCurveTo(-200 + k * 260 - 130, y + 14, -200 + k * 260, y); ctx.stroke(); }
        hvSage(ctx, 140, 1900, 1.5, T, t, 61, { sunL: -1 }); hvTuft(ctx, 700, 1880, 1.6, T, t, 63, true); hvSage(ctx, 1000, 1910, 1.3, T, t, 65, { sunL: -1 }); });
    for (const c of HC) hlGust(ctx, t, c, 1200, T, 0.8, 1);
    glow(ctx, 300, 1030, 600, '#ffa868', 0.28, 'screen');
}, { post: { grade: 'rgba(90,30,60,0.16)', vig: 0.95 }, name: 'G7 funeral cars' });
// ---------------------------------------------------------------- G8 · 19.412 at the wheel: numb grief -> the cough
// -> the fight for air -> the drift and white-out
reshot(19.412, 21.176, (ctx, lt, t) => {
    const T = HV_TOD.dusk, cough = hvPls([19.853, 20.294, 20.735], t, 0.12), air = smooth(span(t, 20.1, 20.4)), pan = smooth(span(t, 20.6, 20.85)), drift = smooth(span(t, 20.5, 21.1));
    const sh = shake(t, 3 + 8 * cough + 6 * drift, 9, 11), cam = { x: sh.x, y: sh.y, z: 1.0 + lt * 0.03, r: -0.05 * drift + sh.r };
    hvCab(ctx, t, cam, c => { const c2 = { x: cam.x * 0.5 + 200 * drift, y: -350, z: 1, r: cam.r * 2 }; hvLand(c, t, c2, { tod: 'dusk', hz: 1250, disc: true, sunX: 520, sunY: 1180, seed: 8, clusters: 4, scatter: 10, devil: false, life: false });
        L(c, c2, 1, () => { c.save(); c.fillStyle = '#2a2628'; c.beginPath(); c.moveTo(300, 1250); c.lineTo(760, 1250); c.lineTo(1800, 2000); c.lineTo(-800, 2000); c.fill(); c.fillStyle = '#d8b048'; for (let k = 0; k < 6; k++) { const u = ((k / 6) + t * 1.6) % 1, yy = lerp(1252, 2000, u * u), w = lerp(4, 40, u * u); c.fillRect(530 - w / 2, yy, w, 30 * u * u + 3); } c.restore(); }); }, { T, paper: true });
    let ex = hx('numb', 'effort', air); ex = hx(ex, 'panic', pan, {});
    Object.assign(ex, { yaw: -0.25, lookX: 0.15 - 0.1 * pan, lookY: 0.05 - 0.1 * air, pitch: -0.1 * air, jaw: (ex.jaw || 0) + 0.35 * cough, squint: (ex.squint || 0) + 0.7 * cough, shoulders: 0.8 * cough + 0.4 * air, cyan: 0.3 * air, sweat: 0.4 + 0.5 * air, stream: 0.4 });
    hvFace(ctx, 330, 900 + 10 * cough, 1.25, RUN_SH, ex, { x: -0.8, key: '#ffa868', amb: '#1a1424', rim: '#ffb070', rimK: 1.2, k: 0.85 }, t);
    // the wheel and his arms (shirt sleeves): the near hand leaves the wheel for his chest as the breath fails
    ctx.save(); ctx.translate(440, 1760); ctx.rotate(-0.1 - 0.35 * drift); ctx.strokeStyle = '#1a1416'; ctx.lineWidth = 46; ellipse(ctx, 0, 0, 420, 300); ctx.stroke(); ctx.strokeStyle = 'rgba(255,170,110,0.25)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.ellipse(0, 0, 430, 312, 0, Math.PI * 1.1, Math.PI * 1.7); ctx.stroke(); ctx.restore();
    const LTc = { x: -0.8, key: '#ffa868', amb: '#1a1424', rim: '#ffb070', rimK: 1.2, k: 0.85 };
    hvArm(ctx, -60, 2100, -40, 1820, 110, 1600, 1.0, RUN_SH, LTc, { sleeve: { col: '#1c1a20', len: 0.75 }, hand: { curl: 0.85, side: -1 } });
    const hc = smooth(span(t, 20.2, 20.6)); hvArm(ctx, 760, 2150, lerp(860, 700, hc), lerp(1860, 1700, hc), lerp(760, 420, hc), lerp(1560, 1330, hc), 1.0, RUN_SH, LTc, { sleeve: { col: '#1c1a20', len: 0.75 }, hand: { curl: lerp(0.85, 0.55, hc), side: 1 } });
    hvAirHunger(ctx, t, 0.15 + 0.5 * air, { x: 330, y: 900 });
    flash(ctx, 0.9 * smooth(span(t, 20.95, 21.176)), '255,246,236');
}, { post: { grade: 'rgba(90,40,60,0.12)', vig: 0.95 }, name: 'G8 cab' });
