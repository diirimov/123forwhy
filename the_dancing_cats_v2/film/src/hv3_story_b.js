// ============================================================================
// HANTAVIRUS 1993 · V2 polish · DROP 1 re-staged (28.235 – 42.353): the hospital rush and the hunt for the cause.
// D1 the gurney POV: ceiling lights streak past on the kicks, the team shouting over him under the red alarm
// D2 the chest film: the doctor's realisation (concern -> clap: he leans in -> clap: hand to mouth, white-out)
// D3 the waiting room at night: a mother with her son's photo, a grandfather lifting his head as the doors swing
// D4 the phone: one pin per kick; he turns to the map on the clap, the jaw sets
// D5 the CDC team arrives (low angle, a settlement on the rise, dust on the crash)
// D6 the lab: she pulls back from the eyepiece on the clap (realise -> resolve)
// D7 the elder speaks; the doctor listens, nods on the claps, then understands
// D8 a piñon branch drops nuts into her hands on the kicks; a deer mouse creeps in on the clap
// ============================================================================
'use strict';
// a stable kick counter with an eased fraction (for things that advance one step per kick)
function hvKickStep(t, t0) { const ks = HK.filter(k => k >= t0 - 1e-6); let n = 0, f = 0; for (const k of ks) if (k <= t + 1e-6) n++; const d = hvSince(ks, t); f = d === Infinity ? 0 : clamp(d / 0.16); return n - 1 + easeOut(f, 3); }
// ---------------------------------------------------------------- D1 · 28.235 the gurney: his point of view
reshot(28.235, 30.0, (ctx, lt, t) => {
    const s0 = 28.235, sp = (t - s0) / BM.beat * 2, alarm = 0.5 + 0.5 * Math.cos((t - s0) / BM.beat * Math.PI), kick = hvPls(HK, t, 0.09), clap = hvPls(HC, t, 0.14);
    const sway = Math.sin((t - s0) * 3.1) * 0.03 + Math.sin((t - s0) * 7.3) * 0.008, VY = -520, F = 2300;
    ctx.save(); ctx.translate(540, 960); ctx.rotate(sway); ctx.scale(1.04 + 0.012 * kick, 1.04 + 0.012 * kick); ctx.translate(-540, -960 + 10 * kick);
    // the ceiling seen from the gurney: acoustic tiles rushing toward his feet (top of the frame is ahead)
    ctx.fillStyle = lg(ctx, 0, 0, 0, H, [[0, '#8a8a80'], [0.5, '#c4c2b4'], [1, '#d8d6c8']]); ctx.fillRect(-200, -200, 1480, 2400);
    const yz = z => VY + F / z, xz = (X, z) => 540 + X * F / z * 0.7;
    ctx.strokeStyle = 'rgba(70,66,58,0.7)'; ctx.lineWidth = 4;
    for (let k = 0; k < 26; k++) { const z = 0.55 + k * 0.5 - (sp * 0.5) % 0.5; if (z <= 0.3) continue; const y = yz(z); if (y < -200 || y > 2200) continue; ctx.beginPath(); ctx.moveTo(-200, y); ctx.lineTo(1280, y); ctx.stroke(); }
    for (let X = -3; X <= 3; X += 0.5) { ctx.beginPath(); ctx.moveTo(xz(X, 40), yz(40)); ctx.lineTo(xz(X, 0.42), yz(0.42)); ctx.stroke(); }
    ttGrime(ctx, -200, -200, 1480, 2400, 0.35, 81, 1.2);
    // fluorescent panels: one passes the middle of the frame on every kick (2 rows per beat), streaking as it nears
    for (let j = 0; j < 9; j++) { const z = 1.6 + j * 2 - (sp % 2); if (z < 0.45) continue; const y0 = yz(z + 0.42), y1 = yz(z), x0 = xz(-0.55, z), x1 = xz(0.55, z), near = clamp(1.2 / z);
        ctx.fillStyle = 'rgba(30,30,30,0.25)'; ctx.fillRect(x0 - 8, y0 - 8, x1 - x0 + 16, y1 - y0 + 16);
        ctx.fillStyle = '#f4fbff'; ctx.fillRect(x0, y0, x1 - x0, y1 - y0); ctx.fillStyle = 'rgba(170,190,200,0.35)'; for (let q = 1; q < 4; q++) ctx.fillRect(lerp(x0, x1, q / 4) - 2, y0, 4, y1 - y0);
        ctx.fillStyle = `rgba(235,248,255,${0.18 * near})`; ctx.fillRect(x0 - 40, y1, x1 - x0 + 80, 160 * near);   // motion smear behind the panel
        glow(ctx, (x0 + x1) / 2, (y0 + y1) / 2, 420 * near + 60, '#e8f6ff', 0.35 * near); }
    // the red alarm beacon passing on the right wall, washing everything
    ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = `rgba(255,${150 - 60 * alarm},${140 - 60 * alarm},1)`; ctx.fillRect(-200, -200, 1480, 2400); ctx.restore();
    glow(ctx, 1080, 300, 900, '#ff3a2a', 0.25 + 0.3 * alarm, 'screen');
    // the IV bag on its pole, swinging with the gurney (it rides with us: fixed in frame, swinging)
    ctx.save(); ctx.translate(150, -40); ctx.rotate(0.12 * Math.sin((t - s0) * 4.4) + 0.08 * kick); ctx.strokeStyle = '#c8ccd0'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(0, -60); ctx.lineTo(0, 60); ctx.stroke();
    ctx.fillStyle = 'rgba(220,235,245,0.55)'; ctx.beginPath(); ctx.roundRect(-70, 60, 140, 250, 24); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = 'rgba(200,225,240,0.6)'; ctx.beginPath(); ctx.roundRect(-64, 130 + 6 * Math.sin((t - s0) * 6), 128, 174, 18); ctx.fill(); ctx.fillStyle = '#f4f4ee'; ctx.fillRect(-46, 160, 92, 70); ctx.fillStyle = '#2a4a8a'; ctx.fillRect(-46, 160, 92, 16);
    ctx.fillStyle = 'rgba(220,235,245,0.6)'; ctx.fillRect(-12, 310, 24, 70); ctx.strokeStyle = 'rgba(230,240,248,0.7)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, 380); ctx.quadraticCurveTo(60, 900, 140, 1400); ctx.stroke(); ctx.restore();
    // the nurse (left) and the doctor (right) lean over him, running, shouting orders; seen from below
    const LTU = { x: 0, key: '#f4f8ff', amb: '#3a1418', rim: '#ff6a50', rimK: 1.3, k: 0.95 }, bob = n => Math.sin(((t - s0) / BM.beat + n) * Math.PI) * 10;
    const docK = smooth(span(t, 29.1, 29.4));
    hvFace(ctx, 170, 930 + bob(0.5), 0.74, RN_B, Object.assign(hx('worry', 'panic', 0.5 * clap), { jaw: hxTalk(t, 1.1, 3) + 0.1, lookX: 0.45, lookY: 0.55, yaw: 0.18, pitch: 0.14, roll: 0.14 + sway, blink: hxBlink(t, 5) }), LTU, t);
    hvFace(ctx, 900, 860 + bob(0), 0.8, DOC_B, Object.assign(hx('determined', 'panic', 0.35 * docK + 0.4 * clap), { jaw: 0.08 + hxTalk(t, 1.4, 1) * (0.6 + 0.6 * docK), lookX: -0.45, lookY: 0.6, yaw: -0.18, pitch: 0.16, roll: -0.12 + sway, sweat: 0.4, blink: hxBlink(t, 2, 2.6) }), LTU, t);
    // his own breath: the oxygen mask rim at the bottom of the frame, fogging on each (fast) breath
    ctx.restore();
    const fog = 0.5 + 0.5 * Math.sin((t - s0) * TAU * 1.6);
    ctx.save(); ctx.beginPath(); ctx.ellipse(540, 2140, 560, 420, 0, 0, TAU); ctx.fillStyle = `rgba(210,235,230,${0.22 + 0.25 * fog})`; ctx.fill(); ctx.lineWidth = 26; ctx.strokeStyle = 'rgba(150,200,190,0.75)'; ctx.stroke(); ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.beginPath(); ctx.ellipse(540, 2140, 540, 400, 0, Math.PI * 1.15, Math.PI * 1.6); ctx.stroke(); ctx.restore();
    // the gurney rails at the edges of his vision, chrome
    for (const sd of [-1, 1]) { const x = 540 + sd * 600; ctx.fillStyle = lg(ctx, x - 40, 0, x + 40, 0, [[0, '#4a4e54'], [0.5, '#e8ecf0'], [1, '#3a3e44']]); ctx.beginPath(); ctx.moveTo(x - 30, 1920); ctx.lineTo(x - 60 * sd, 1500); ctx.lineTo(x - 60 * sd + 40, 1500); ctx.lineTo(x + 30, 1920); ctx.fill(); }
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(0, 0, W, 6 + 0);
    flash(ctx, 0.5 * Math.exp(-(t - s0) / 0.12), '255,90,70');
    hvAirHunger(ctx, t, 0.3, { x: 540, y: 980 });
}, { post: { grade: 'rgba(70,10,20,0.16)', vig: 0.55 }, name: 'D1 gurney POV' });
// ---------------------------------------------------------------- D2 · 30.0 the chest film: the doctor understands
reshot(30.0, 31.765, (ctx, lt, t) => {
    const cam = { x: 0, y: 0, z: 1.0 + lt * 0.035, r: 0 }, clip = easeOut(clamp((t - 30.0) / 0.22), 3), wo = 0.3 + 0.5 * smooth(span(t, 30.3, 31.5));
    const lean = smooth(span(t, 30.44, 30.7)), hand = smooth(span(t, 31.2, 31.45)), c1 = hvPls(HC, t, 0.15);
    ctx.fillStyle = '#10161c'; ctx.fillRect(0, 0, W, H);
    // the reading room: a bank of light boxes, older films clipped up, a desk lamp off, blinds
    L(ctx, cam, 0.8, () => { ctx.fillStyle = lg(ctx, 0, 0, 0, H, [[0, '#1e2832'], [1, '#0c1014']]); ctx.fillRect(-300, -300, 1700, 2500);
        for (const [x, y, s, w2] of [[-120, 540, 0.42, 0.4], [1110, 560, 0.42, 0.2]]) hvXray(ctx, x, y, s, t, { wo: w2 });
        ttGrime(ctx, -300, -300, 1700, 2500, 0.3, 91, 1.3); });
    L(ctx, cam, 0.92, () => hvXray(ctx, 420, 660 - 50 * (1 - clip), 0.8, t, { wo }));
    // the light of the box on him: cold from the left
    glow(ctx, 420, 660, 900, '#cfe8ff', 0.12 + 0.2 * wo, 'screen');
    const LTX = { x: -0.95, key: '#e8f4ff', amb: '#0c1218', rim: '#d8ecff', rimK: 1.5, k: 0.9 };
    const fx = lerp(860, 820, lean), fy = lerp(900, 870, lean), s = 0.92;
    const ex = Object.assign(hand > 0 ? hx('realize', 'shock', hand) : hx('concern', 'realize', lean), { lookX: -0.75, lookY: -0.15, yaw: -0.2, pitch: -0.04 + 0.05 * lean, roll: 0.02, blink: hand > 0 ? 0 : hxBlink(t, 9), pallor: 0.15 * hand });
    hvFace(ctx, fx, fy, s, DOC_B, ex, LTX, t);
    // his hand rises to his mouth, the fingers together (from his own right shoulder)
    if (hand > 0.01) { const [sx, sy] = hvShoulder(fx, fy, s, DOC_B, -1, ex), wx = lerp(sx + 120, fx - 70, hand), wy = lerp(sy + 300, fy + 230, hand), ex_ = lerp(sx + 10, sx - 20, hand), ey_ = lerp(sy + 330, sy + 230, hand);
        hvArm(ctx, sx + 40, sy + 40, ex_, ey_, wx, wy, s * 1.05, DOC_B, LTX, { soft: true, sleeve: { col: '#d8dad6', len: 0.55 }, hand: { curl: 0.35, spread: 0, side: 1 } }); }
    flash(ctx, 0.35 * c1 * (t > 31.2 ? 1 : 0.4), '220,240,255');
}, { post: { grade: 'rgba(20,40,70,0.2)', vig: 0.6 }, name: 'D2 x-ray realise' });
// ---------------------------------------------------------------- D3 · 31.765 the waiting room at night
function hvWaiting(ctx, t, cam) {
    L(ctx, cam, 0.7, () => {
        ctx.fillStyle = lg(ctx, 0, 0, 0, 1500, [[0, '#6a7a70'], [1, '#4a5850']]); ctx.fillRect(-400, -300, 1900, 1900); ttGrime(ctx, -400, -300, 1900, 1900, 0.6, 101, 1.2);
        ctx.fillStyle = '#7a6a54'; ctx.fillRect(-400, 860, 1900, 22);
        // the window: night, the town lights, half-open blinds
        const wx = -120, wy = 160, ww = 560, wh = 600; ctx.fillStyle = '#3a3a34'; ctx.fillRect(wx - 18, wy - 18, ww + 36, wh + 36);
        ctx.save(); ctx.beginPath(); ctx.rect(wx, wy, ww, wh); ctx.clip(); ctx.fillStyle = lg(ctx, 0, wy, 0, wy + wh, [[0, '#060a1e'], [0.8, '#1c2442'], [1, '#2a2440']]); ctx.fillRect(wx, wy, ww, wh);
        ctx.fillStyle = '#0c1020'; ctx.beginPath(); ctx.moveTo(wx, wy + wh); ctx.lineTo(wx, wy + 470); ctx.lineTo(wx + 140, wy + 460); ctx.lineTo(wx + 170, wy + 420); ctx.lineTo(wx + 330, wy + 420); ctx.lineTo(wx + 350, wy + 470); ctx.lineTo(wx + ww, wy + 480); ctx.lineTo(wx + ww, wy + wh); ctx.fill();
        for (let k = 0; k < 16; k++) { ctx.fillStyle = `rgba(255,${190 + k * 3},130,0.9)`; ellipse(ctx, wx + 20 + hash(k * 3) * 520, wy + 500 + hash(k + 4) * 70, 2.5, 2.5); ctx.fill(); }
        ctx.fillStyle = '#e8eef8'; ellipse(ctx, wx + 420, wy + 120, 20, 20); ctx.fill(); glow(ctx, wx + 420, wy + 120, 140, '#9ab0e0', 0.4);
        for (let y = wy; y < wy + wh * 0.55; y += 20) { ctx.fillStyle = lg(ctx, 0, y, 0, y + 10, [[0, '#d0ccc0'], [1, '#8a867a']]); ctx.fillRect(wx, y, ww, 9); }
        ctx.restore();
        // the wall TV on its bracket: late news, the glow on the wall
        const tx = 900, ty = 260; ctx.fillStyle = '#5a5a56'; ctx.fillRect(tx - 12, ty - 130, 24, 80); ctx.fillStyle = '#2a2a28'; ctx.beginPath(); ctx.roundRect(tx - 170, ty - 60, 340, 250, 16); ctx.fill();
        const flick = 0.7 + 0.3 * hash(Math.floor(t * 8)); ctx.fillStyle = `rgb(${60 * flick | 0},${90 * flick | 0},${140 * flick | 0})`; ctx.beginPath(); ctx.roundRect(tx - 150, ty - 42, 260, 200, 22); ctx.fill();
        ctx.fillStyle = 'rgba(220,60,40,0.9)'; ctx.fillRect(tx - 150, ty + 120, 260, 26); ctx.fillStyle = '#fff'; ctx.font = '800 15px Inter'; ctx.textAlign = 'left'; ctx.fillText('MYSTERY ILLNESS', tx - 140, ty + 139);
        ctx.fillStyle = 'rgba(230,220,200,0.6)'; ellipse(ctx, tx - 40, ty + 50, 34, 40); ctx.fill(); glow(ctx, tx - 20, ty + 60, 320, '#7aa0e0', 0.25 * flick);
        // the clock (3:10), a notice board, a water fountain
        ctx.fillStyle = '#f0eee6'; ellipse(ctx, 620, 200, 56, 56); ctx.fill(); ctx.strokeStyle = '#2a2a2a'; ctx.lineWidth = 5; ctx.stroke(); ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(620, 200); ctx.lineTo(620 + 26, 200 + 6); ctx.moveTo(620, 200); ctx.lineTo(620 + 8, 200 + 40); ctx.stroke();
        ctx.fillStyle = '#c8b898'; ctx.fillRect(560, 400, 220, 280); ctx.fillStyle = '#f2eee2'; for (const [a, b, c] of [[574, 418, 90], [680, 430, 80], [590, 540, 120], [700, 560, 60]]) { ctx.save(); ctx.translate(a, b); ctx.rotate(hash(a) * 0.1 - 0.05); ctx.fillRect(0, 0, c, 100); ctx.restore(); }
        ctx.fillStyle = '#c03a2a'; ctx.fillRect(600, 440, 50, 10);
        ctx.fillStyle = '#b8bcc0'; ctx.fillRect(1180, 700, 120, 160); ctx.fillStyle = '#8a8e92'; ctx.fillRect(1180, 860, 120, 300);
        // fluorescent light, a cold pool
        ctx.fillStyle = lg(ctx, 0, -300, 0, 1600, [[0, 'rgba(220,240,255,0.12)'], [1, 'rgba(0,10,30,0.3)']]); ctx.fillRect(-400, -300, 1900, 1900);
    });
    L(ctx, cam, 0.85, () => { ctx.fillStyle = lg(ctx, 0, 1150, 0, 2100, [[0, '#6a6a5e'], [1, '#2a2a24']]); ctx.fillRect(-400, 1150, 1900, 1000); ctx.fillStyle = '#8a8e90'; ctx.fillRect(-400, 1130, 1900, 24);
        hvChairs(ctx, -160, 1340, 0.85, 4, '#6a4a3a'); hvChairs(ctx, 620, 1330, 0.8, 4, '#4a6a8a');
        // a man asleep sitting up across the room (far right, small), a paper cup on the floor
        ctx.fillStyle = '#f2eee6'; ctx.fillRect(560, 1300, 16, 24); });
}
reshot(31.765, 33.529, (ctx, lt, t) => {
    const cam = { x: -16 + lt * 22, y: 0, z: 1.03, r: 0 }, LTC = { x: 0.35, key: '#e8f0ff', amb: '#18222c', rim: '#9ab8ff', rimK: 0.9, k: 0.92 };
    soft(ctx, 'd3wbg', 3, c => { hvWaiting(c, t, cam); });
    // the ICU doors swing open beyond them on the clap at 32.206: a shaft of light, a passing silhouette
    const door = smooth(span(t, 32.2, 32.5)) * (1 - smooth(span(t, 33.1, 33.5))), clap = hvPls(HC, t, 0.2);
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = lg(ctx, 540, 0, 540, 1300, [[0, `rgba(230,245,255,${0.0})`], [1, `rgba(230,245,255,${0.28 * door})`]]); ctx.beginPath(); ctx.moveTo(440, 300); ctx.lineTo(640, 300); ctx.lineTo(900, 1400); ctx.lineTo(180, 1400); ctx.fill(); ctx.restore();
    const lift = smooth(span(t, 32.21, 32.55)), sink = smooth(span(t, 33.0, 33.4));
    // the mother: grief, the photo in both hands; she looks up toward the doors when they open, then sinks back
    const e1 = Object.assign(hx('sorrow', 'pleading', lift * (1 - sink)), { tear: 0.9, stream: 0.8, lookY: lerp(0.45, -0.3, lift * (1 - sink)), lookX: 0.3 * lift, yaw: 0.16, pitch: 0.1 - 0.12 * lift * (1 - sink), blink: hxBlink(t, 13, 2.4) });
    hvFace(ctx, 320, 1030, 1.0, FAM1, e1, LTC, t);
    // the grandfather: numb, then the head comes up hard on the clap, hoping
    const e2 = Object.assign(hx('numb', 'worry', lift), { lookY: lerp(0.35, -0.25, lift), lookX: -0.25, yaw: -0.15, pitch: 0.14 - 0.18 * lift, blink: hxBlink(t, 17, 3.4) });
    hvFace(ctx, 800, 1110 - 12 * clap, 1.04, FAM2, e2, LTC, t);
    // the photograph (her son in a cap and gown), held below the caption
    ctx.save(); ctx.translate(380, 1700); ctx.rotate(-0.1); ctx.fillStyle = '#f2ece0'; ctx.fillRect(-120, -150, 240, 280); ctx.fillStyle = lg(ctx, 0, -130, 0, 70, [[0, '#7a8aa0'], [1, '#4a5a70']]); ctx.fillRect(-100, -130, 200, 200);
    hvFace(ctx, 0, -50, 0.19, Object.assign({}, HV.runner, { band: 0, seed: 77, top: 'tee', teeCol: '#1a1a2a' }), { smile: 0.7, cheek: 0.5 }, LTC, t);
    ctx.fillStyle = '#1a1a22'; ctx.fillRect(-42, -112, 84, 14); ctx.fillRect(-6, -124, 12, 14); ctx.restore();
    ttHand(ctx, 250, 1790, 0.85, 0.5, 1, FAM1.skin, LTC, { arm: true, armLen: 420, curl: 0.6, back: true }); ttHand(ctx, 520, 1770, 0.85, -0.6, -1, FAM1.skin, LTC, { arm: true, armLen: 420, curl: 0.6, back: true });
}, { post: { grade: 'rgba(20,40,60,0.18)', vig: 0.55 }, name: 'D3 waiting room' });
// ---------------------------------------------------------------- D4 · 33.529 the phone and the map
reshot(33.529, 35.294, (ctx, lt, t) => {
    const cam = { x: 0, y: 0, z: 1.0 + lt * 0.04, r: 0 }, LTS = { x: 0.55, key: '#fff0d8', amb: '#1c2028', rim: '#e8f0ff', rimK: 0.9, k: 1 };
    const pf = hvKickStep(t, 33.529) + 1, pins = Math.ceil(pf - 1e-6), turn = smooth(span(t, 33.97, 34.2)), set = smooth(span(t, 34.85, 35.0));
    L(ctx, cam, 0.85, () => { ctx.fillStyle = lg(ctx, 0, 0, 0, H, [[0, '#6a7868'], [1, '#3a4438']]); ctx.fillRect(-300, -300, 1700, 2500); ttGrime(ctx, -300, -300, 1700, 2500, 0.55, 71, 1);
        hvMap(ctx, 540, 470, 0.86, t, { pins: Math.max(0, pins), pinsF: pf });
        // a desk lamp pool on the map's lower edge, a calendar MAY 1993
        ctx.fillStyle = '#efe8d8'; ctx.fillRect(1010, 700, 150, 190); ctx.fillStyle = '#b8302a'; ctx.fillRect(1010, 700, 150, 36); ctx.fillStyle = '#fff'; ctx.font = '800 20px Inter'; ctx.textAlign = 'center'; ctx.fillText('MAY 1993', 1085, 725); });
    glow(ctx, 540 + 120, 470 + 150, 140, '#ff4a3a', 0.4 * hvPls(HK, t, 0.1));   // the newest pin flares on the kick
    const fx = 600, fy = 1030, s = 1.0;
    const ex = Object.assign(hx('concern', 'determined', set), { jaw: 0.05 + hxTalk(t, 0.9 * (1 - set) + 0.2, 4), lookX: lerp(-0.35, -0.1, turn), lookY: lerp(0.25, -0.55, turn), yaw: lerp(-0.18, 0.0, turn), pitch: lerp(0.08, -0.1, turn), blink: hxBlink(t, 21) });
    hvFace(ctx, fx, fy, s, DOC_B, ex, LTS, t);
    // his right arm: the receiver at his ear, the elbow down by his side
    const [sx, sy] = hvShoulder(fx, fy, s, DOC_B, -1, ex), ear = [fx - 230 * s, fy + 40 * s], wx = ear[0] - 30, wy = ear[1] + 150;
    ctx.save(); ctx.translate(wx + 10, wy - 70); ctx.rotate(0.28);   // the handset: earpiece at the ear, mouthpiece at the jaw
    ctx.fillStyle = lg(ctx, -30, 0, 30, 0, [[0, '#9a9282'], [0.5, '#e4dcc6'], [1, '#8a8272']]); ctx.beginPath(); ctx.roundRect(-26, -150, 52, 300, 22); ctx.fill();
    for (const yy of [-150, 150]) { ctx.beginPath(); ctx.ellipse(18 * (yy > 0 ? 1 : 1), yy, 44, 30, 0, 0, TAU); ctx.fill(); } ctx.strokeStyle = 'rgba(60,50,40,0.5)'; ctx.lineWidth = 3; ctx.stroke(); ctx.restore();
    hvArm(ctx, sx + 30, sy + 40, sx - 60, sy + 330, wx, wy, s * 1.05, DOC_B, LTS, { soft: true, sleeve: { col: '#d8dad6', len: 0.6 }, hand: { curl: 0.85, spread: 0, side: 1 } });
    ctx.strokeStyle = '#d8d0b8'; ctx.lineWidth = 6; ctx.beginPath(); for (let k = 0; k <= 50; k++) { const u = k / 50, cx = lerp(wx + 30, 140, u), cy = lerp(wy + 90, 1960, u); const p = [cx + Math.cos(k * 1.9) * 16, cy + Math.sin(k * 1.9) * 16]; k ? ctx.lineTo(...p) : ctx.moveTo(...p); } ctx.stroke();
}, { post: { grade: 'rgba(40,50,40,0.14)', vig: 0.5 }, name: 'D4 phone map' });
// ---------------------------------------------------------------- D5 · 35.294 the CDC team arrives (crash)
reshot(35.294, 37.059, (ctx, lt, t) => {
    const T = HV_TOD.day, cam = { x: -30 + lt * 50, y: 0, z: 1.02 + 0.02 * hvPls(HK, t, 0.1), r: 0 }, LTD = { x: 0.6, key: '#fff2d8', amb: '#3a3040', rim: '#fff0d0', rimK: 0.9, k: 1 };
    hvLand(ctx, t, cam, { tod: 'day', hz: 1000, sunX: 860, sunY: 240, seed: 4, clusters: 12, scatter: 30, devX: 900, ravX: 260, ravY: 420, outX: 140 });
    L(ctx, cam, 0.55, () => hvSettlement(ctx, 640, 1010, 0.42, T, t, { seed: 9, n: 4, haze: 0.5 }));
    L(ctx, cam, 0.8, () => { hvHogan(ctx, 980, 1080, 0.36, T, t, { sunL: 1 }); hvJuniper(ctx, 760, 1090, 0.4, T, t, 3, { sunL: 1 }); });
    L(ctx, cam, 1, () => { hvDirtRoad(ctx, T, 1250, 1400, 11); hvVan(ctx, 250, 1380, 0.8, T, t, {}); hvDustBurst(ctx, t, 35.294, 520, 1360, 1.2, T, 30); });
    // the two scientists in Tyvek walk toward camera-right, cases in hand, the wind pulling the suits; steps on the kicks
    L(ctx, cam, 1, () => { for (let i = 0; i < 2; i++) { const x0 = 560 + i * 230 + lt * 110, y0 = 1700 + i * 70, s = 0.8 + i * 0.06;
        hbFigF(ctx, x0, y0, s, Object.assign({}, CDC_B, { seed: 111 + i * 7, female: i === 0, skin: i ? TT_SKIN.medic : TT_SKIN.cdc }), tt => hbWalk(tt + i * 0.2, { t0: 35.294, turn: 0.35, k: 0.9, over: { aF: { sh: 0.05, el: 0.15, curl: 0.9 }, ex: Object.assign(hx('focus', 'determined', 0.5), { mask: 1, lookX: 0.25, yaw: 0.16 }) } }), LTD, t, { lag: 0.05 });
        const hx_ = x0 - 50 * s, hy = y0 - 430 * s / 0.58 * 0.58; ctx.fillStyle = '#c8c4b8'; ctx.beginPath(); ctx.roundRect(hx_ - 60 * s, hy, 120 * s, 84 * s, 8); ctx.fill(); ctx.strokeStyle = 'rgba(40,40,40,0.5)'; ctx.lineWidth = 2; ctx.stroke(); ctx.fillStyle = '#c83a2a'; ctx.fillRect(hx_ - 14 * s, hy + 20 * s, 28 * s, 28 * s); } });
    // foreground: sage and a fence post at the lower corners (deep framing)
    L(ctx, cam, 1.25, () => { hvSage(ctx, -40, 1960, 1.5, T, t, 7); hvSage(ctx, 1120, 1990, 1.3, T, t, 8); hvTuft(ctx, 960, 1930, 1.2, T, t, 3, true); });
    hlGust(ctx, t, 35.74, 1500, T, 1, 1); hlGust(ctx, t, 36.62, 1450, T, 0.8, 1);
    flash(ctx, 0.4 * Math.exp(-(t - 35.294) / 0.1));
}, { post: { grade: 'rgba(70,50,30,0.1)', vig: 0.42 }, name: 'D5 CDC arrive' });
// ---------------------------------------------------------------- D6 · 37.059 the lab: the find
reshot(37.059, 38.824, (ctx, lt, t) => {
    const cam = { x: 0, y: 0, z: 1.0 + lt * 0.04, r: 0 }, LTL = { x: 0.7, key: '#e8f6ff', amb: '#14202c', rim: '#bfe4ff', rimK: 1.1, k: 0.95 };
    const up = smooth(span(t, 37.5, 37.72)), res = smooth(span(t, 38.38, 38.6)), c = hvPls(HC, t, 0.14);
    soft(ctx, 'd6bg', 4, c2 => hvLab(c2, t, cam));
    // a colleague at the hood behind, turning on the clap at 38.38 (soft, out of focus)
    soft(ctx, 'd6bg2', 3, c2 => { hvFace(c2, 990, 820, 0.52, Object.assign({}, CDC_B, { seed: 131, female: false, hair: 'side', top: 'whitecoat', mask: 0 }), Object.assign(hx('focus', 'listening', res), { lookX: -0.5 * res, yaw: -0.18 * res }), LTL, t); });
    L(ctx, cam, 1, () => hvMicroscope(ctx, 760, 1210, 1.1, LTL));
    const ex = Object.assign(up > 0 ? (res > 0 ? hx('realize', 'determined', res) : hx('focus', 'realize', up)) : HX.focus,
        { lookX: lerp(0.6, 0.15 - 0.4 * res, up), lookY: lerp(0.3, -0.05, up), yaw: lerp(0.18, 0.06 - 0.1 * res, up), pitch: lerp(0.2, 0, up), blink: up > 0 && up < 1 ? 0 : hxBlink(t, 31) });
    hvFace(ctx, 420, lerp(960, 890, up), 1.05, Object.assign({}, HV.cdc, { hair: 'bun', top: 'whitecoat', mask: 0 }), ex, LTL, t);
    // the eyepiece insert: stained lung tissue, and the find: a cluster that pulses on the hook notes
    if (t < 37.65) { const a = smooth(span(t, 37.15, 37.3)) * (1 - smooth(span(t, 37.5, 37.65))); if (a > 0.01) { ctx.save(); ctx.globalAlpha = a; ctx.beginPath(); ctx.arc(760, 520, 260, 0, TAU); ctx.fillStyle = '#000'; ctx.fill(); ctx.clip(); ctx.fillStyle = rg(ctx, 760, 520, 20, 260, [[0, '#f4d8e8'], [1, '#8a4a7a']]); ctx.fillRect(500, 260, 520, 520);
        const r = rngFrom(3); for (let k = 0; k < 40; k++) { const x = 520 + r() * 480, y = 280 + r() * 480; ctx.fillStyle = `rgba(${120 + r() * 60},40,110,0.5)`; ellipse(ctx, x, y, 18 + r() * 20, 12 + r() * 14, r() * 3); ctx.fill(); ctx.fillStyle = 'rgba(60,20,80,0.6)'; ellipse(ctx, x, y, 6, 6); ctx.fill(); }
        const p = 0.6 + 0.4 * hvPls(HK, t, 0.12); for (let k = 0; k < 9; k++) { const x = 790 + Math.cos(k * 2.3) * 40, y = 500 + Math.sin(k * 2.3) * 34; glow(ctx, x, y, 40, '#ff6a8a', 0.4 * p); ctx.fillStyle = '#3a0a2a'; ellipse(ctx, x, y, 9, 9); ctx.fill(); }
        ctx.restore(); ctx.strokeStyle = '#1a1a1e'; ctx.lineWidth = 14; ctx.beginPath(); ctx.arc(760, 520, 262, 0, TAU); ctx.stroke(); ctx.restore(); } }
    flash(ctx, 0.25 * c * (t > 38.3 ? 1 : 0.5), '220,240,255');
}, { post: { grade: 'rgba(20,40,70,0.18)', vig: 0.55 }, name: 'D6 lab find' });
// ---------------------------------------------------------------- D7 · 38.824 the elder speaks
reshot(38.824, 40.588, (ctx, lt, t) => {
    const T = HV_TOD.day, cam = { x: 10 - lt * 24, y: 0, z: 1.02, r: 0 }, LTE = { x: -0.55, key: '#fff0d8', amb: '#3a2a30', rim: '#ffe0b8', rimK: 1.0, k: 1 };
    soft(ctx, 'd7bg', 5, c => { hvLand(c, t, cam, { tod: 'day', hz: 1180, sunX: 200, sunY: 300, seed: 12, clusters: 8, devil: false, rays: false });
        L(c, cam, 0.6, () => hvSettlement(c, 760, 1190, 0.5, T, t, { seed: 14, n: 3, haze: 0.45, horses: true }));
        L(c, cam, 0.85, () => { hvHogan(c, 520, 1330, 0.85, T, t, { sunL: -1 }); hvJuniper(c, 90, 1320, 0.8, T, t, 9, { sunL: -1 }); }); });
    // she talks on the hook phrase, lifting her chin to the hills on the clap (she points with her lips, the Diné way)
    const chin = smooth(span(t, 39.26, 39.5)) * (1 - smooth(span(t, 40.0, 40.3))), und = smooth(span(t, 40.15, 40.4));
    const e1 = Object.assign(hx('speaking', 'knowing', und), { jaw: hxTalk(t, t < 40.1 ? 1 : 0.25, 6) + 0.02, smile: 0.12, lookX: 0.4 + 0.2 * chin, lookY: -0.05 - 0.3 * chin, yaw: 0.17, pitch: -0.1 * chin, roll: -0.03 * chin, grave: 0.5, blink: hxBlink(t, 41, 3.6) });
    hvFace(ctx, 330, 960, 1.12, HV.elder, e1, LTE, t);
    hvShawl(ctx, 330, 960, 1.12, t, { base: '#5a2a4a' });
    const nod = hvPls(HC, t, 0.2);
    const e2 = Object.assign(hx('listening', 'realize', und), { lookX: -0.55 + 0.4 * chin * 0, lookY: 0.02 - 0.2 * chin, yaw: -0.17, pitch: 0.1 * nod, blink: hxBlink(t, 43, 2.9) });
    hvFace(ctx, 840, 1130, 0.96, DOC_B, e2, LTE, t);
}, { post: { grade: 'rgba(70,45,30,0.1)', vig: 0.45 }, name: 'D7 elder' });
// ---------------------------------------------------------------- D8 · 40.588 piñon nuts fall into her hands
function hvPinonBranch(ctx, x, y, s, t, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(o.rot || 0); const sw = Math.sin(t * 2.2) * 0.02 + (o.shake || 0) * 0.05; ctx.rotate(sw);
    ctx.lineCap = 'round'; ctx.strokeStyle = '#3a2a1e'; ctx.lineWidth = 34; ctx.beginPath(); ctx.moveTo(700, -60); ctx.quadraticCurveTo(300, 20, -80, 80); ctx.stroke(); ctx.strokeStyle = 'rgba(160,120,90,0.5)'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(700, -76); ctx.quadraticCurveTo(300, 4, -80, 64); ctx.stroke();
    ctx.strokeStyle = '#3a2a1e'; ctx.lineWidth = 16; for (const [a, b, c, d] of [[380, 10, 260, -140], [220, 40, 120, 190], [520, -30, 480, 120]]) { ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(c, d); ctx.stroke(); }
    // needles in pairs (fascicles of two), dark blue-green, short and curved
    const r = rngFrom(o.seed || 5); for (let k = 0; k < 220; k++) { const u = r(), bx = lerp(700, -80, u) + (r() - 0.5) * 60, by = lerp(-60, 80, u) + Math.sin(u * 3) * 30 + (r() - 0.5) * 80, a = r() * TAU, l = 40 + r() * 30;
        ctx.strokeStyle = r() < 0.5 ? '#2a4a3a' : '#4a6a4a'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(bx, by); ctx.quadraticCurveTo(bx + Math.cos(a) * l * 0.5 + 6, by + Math.sin(a) * l * 0.5, bx + Math.cos(a) * l, by + Math.sin(a) * l); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx + Math.cos(a + 0.25) * l * 0.95, by + Math.sin(a + 0.25) * l * 0.95); ctx.stroke(); }
    // open cones: rosettes of woody scales with nuts showing
    for (const [cx, cy, cs] of [[260, -150, 1], [120, 200, 0.85], [480, 130, 0.9]]) { ctx.save(); ctx.translate(cx, cy); ctx.scale(cs, cs);
        for (let k = 0; k < 14; k++) { const a = k / 14 * TAU; ctx.fillStyle = k % 2 ? '#5a3a22' : '#6e4a2a'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(Math.cos(a - 0.45) * 40, Math.sin(a - 0.45) * 46, Math.cos(a) * 52, Math.sin(a) * 58); ctx.quadraticCurveTo(Math.cos(a + 0.45) * 40, Math.sin(a + 0.45) * 46, 0, 0); ctx.fill(); ctx.strokeStyle = 'rgba(40,20,10,0.5)'; ctx.lineWidth = 2; ctx.stroke(); }
        for (let k = 0; k < 6; k++) { const a = k / 6 * TAU + 0.3; ctx.fillStyle = '#5a3a20'; ellipse(ctx, Math.cos(a) * 30, Math.sin(a) * 30, 9, 6, a); ctx.fill(); }
        ctx.fillStyle = '#4a2a14'; ellipse(ctx, 0, 0, 16, 16); ctx.fill(); ctx.restore(); }
    ctx.restore();
}
reshot(40.588, 42.353, (ctx, lt, t) => {
    const T = HV_TOD.day, cam = { x: 0, y: 0, z: 1.0 + lt * 0.05, r: 0 }, LTE = { x: -0.5, key: '#fff0d8', amb: '#3a2a30', rim: '#ffe0b8', rimK: 1.0, k: 1 };
    soft(ctx, 'd8bg', 7, c => { hvLand(c, t, cam, { tod: 'day', hz: 1050, sunX: 200, sunY: 300, seed: 12, clusters: 6, devil: false, rays: false }); L(c, cam, 0.85, () => { hvHogan(c, 840, 1150, 0.7, T, t, { sunL: -1 }); hlPinon(c, 150, 1200, 1.0, T, t, 5, { sunL: -1 }); }); });
    const kk = HK.filter(k => k >= 40.588 - 1e-6 && k < 42.3), shake = hvPls(HK, t, 0.12);
    hvPinonBranch(ctx, 340, 210, 1.15, t, { seed: 7, shake, rot: 0.08 });
    // her two weathered hands cupped together (velvet sleeves, silver bracelets), palms up
    const P = HV.elder, cup = { curl: 0.55, spread: 0.02 }, breathe = Math.sin(t * 2.4) * 4;
    hvArm(ctx, -260, 1900, -60, 1420, 390, 1200 + breathe, 1.6, P, LTE, { sleeve: { col: '#5a1e4a', len: 0.55 }, hand: Object.assign({ side: 1, back: false }, cup) });
    hvArm(ctx, 1340, 1900, 1140, 1420, 690, 1200 + breathe, 1.6, P, LTE, { sleeve: { col: '#5a1e4a', len: 0.55 }, hand: Object.assign({ side: -1, back: false }, cup) });
    for (const [x, y] of [[230, 1290], [850, 1290]]) { ctx.strokeStyle = '#c8ccd0'; ctx.lineWidth = 12; ctx.beginPath(); ctx.ellipse(x, y, 64, 20, x < 540 ? -0.9 : 0.9, 0, TAU); ctx.stroke(); ctx.fillStyle = '#2aa8a0'; ellipse(ctx, x + (x < 540 ? 26 : -26), y - 30, 14, 10); ctx.fill(); }
    // the nuts already gathered, then one falls on each kick from the cones into her palms
    const heap = rngFrom(41); for (let k = 0; k < 16; k++) { const a = heap() * TAU, d = heap() * 70, x = 540 + Math.cos(a) * d * 1.5, y = 1165 + Math.sin(a) * d * 0.35; ctx.fillStyle = lg(ctx, x - 14, y - 10, x + 14, y + 10, [[0, '#b0804a'], [1, '#5a3a20']]); ellipse(ctx, x, y, 17, 11, heap() * 3); ctx.fill(); ctx.fillStyle = 'rgba(255,230,190,0.4)'; ellipse(ctx, x - 4, y - 4, 5, 3, 0); ctx.fill(); }
    kk.forEach((k0, i) => { const d = t - k0; if (d < 0) return; const x0 = [300, 140, 480, 260][i % 4] + 340 - 300, y0 = [60, 400, 330, 60][i % 4] * 1.15 + 210, xe = 520 + (hash(i) - 0.5) * 120, ye = 1158 + hash(i + 3) * 16, tf = 0.38, u = clamp(d / tf);
        const x = lerp(x0, xe, u), y = u < 1 ? lerp(y0, ye, u * u) : ye - Math.abs(Math.sin(clamp((d - tf) / 0.18) * Math.PI)) * 30 * Math.exp(-(d - tf) * 6);
        ctx.fillStyle = lg(ctx, x - 14, y - 10, x + 14, y + 10, [[0, '#c0905a'], [1, '#5a3a20']]); ellipse(ctx, x, y, 17, 11, d * 9); ctx.fill(); });
    // on the clap at 41.03 a deer mouse creeps along the ground at the lower left, nose working toward the nuts
    const m = smooth(span(t, 41.03, 41.6)); if (m > 0) hvMouse(ctx, lerp(-120, 170, m), 1860, 1.1, t, { dir: 1, sniff: true, look: 0.3 * smooth(span(t, 41.9, 42.1)), up: 0.3 * smooth(span(t, 41.7, 41.9)), Lt: LTE, seed: 3 });
}, { post: { grade: 'rgba(70,45,30,0.1)', vig: 0.5 }, name: 'D8 pinon' });
// ---------------------------------------------------------------- Y1 · 42.353 the seasons: a settlement under the snow
// (the V2 shot kept; a distant settlement and a foreground juniper added so the land is lived in)
(() => { const S = SHOTS.find(q => Math.abs(q.a - 42.353) < 1e-3), f = S.fn; S.fn = (ctx, lt, t, dur) => { f(ctx, lt, t, dur);
    const T = HV_TOD.day, snow = 1 - smooth(span(t, 42.9, 43.25)), cam = { x: 0, y: -30 + lt * 20, z: 1.0 + lt * 0.03, r: 0 };
    L(ctx, cam, 0.6, () => { hvSettlement(ctx, 560, 1088, 0.3, T, t, { seed: 21, n: 4, haze: 0.55, night: false }); if (snow > 0.01) { ctx.fillStyle = `rgba(240,245,250,${0.45 * snow})`; ctx.fillRect(300, 1000, 600, 100); } });
    L(ctx, cam, 1.2, () => hvJuniper(ctx, 1020, 1960, 1.3, T, t, 17, { sunL: 1 })); }; })();
// ---------------------------------------------------------------- F6 · 58.235 the elder in her doorway at dusk (closer)
// A medium close-up: she stands in the hogan door in her shawl, the last sun rim-lighting her; she looks out to the
// hills where the young man used to run (sorrow); on the clap at 58.68 she draws the shawl closer and breathes; on
// the clap at 59.56 she turns her eyes to us: grave, knowing.
reshot(58.235, 60.0, (ctx, lt, t) => {
    const T = HV_TOD.dusk, cam = { x: -20 + lt * 30, y: 0, z: 1.02 + lt * 0.03, r: 0 }, LTD = { x: 0.85, key: '#ffa868', amb: '#2a1a30', rim: '#ffb060', rimK: 1.5, k: 0.92 };
    soft(ctx, 'f6bg', 6, c => { hvLand(c, t, cam, { tod: 'dusk', hz: 1160, disc: true, sunX: 900, sunY: 1120, seed: 12, clusters: 8, scatter: 20, devil: false }); L(c, cam, 0.6, () => hvSettlement(c, 300, 1170, 0.4, T, t, { seed: 33, n: 3, night: true, haze: 0.4 })); });
    // the door frame of the hogan (logs, a blanket hung as the door, pulled aside), close and to the left
    L(ctx, cam, 1, () => { ctx.fillStyle = lg(ctx, -100, 0, 160, 0, [[0, '#1e140e'], [0.7, '#3a281a'], [1, '#5a3a24']]); ctx.fillRect(-100, -100, 260, 2200);
        for (let k = 0; k < 18; k++) { ctx.strokeStyle = 'rgba(10,6,4,0.5)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-100, 40 + k * 110); ctx.lineTo(160, 60 + k * 110); ctx.stroke(); }
        ctx.save(); ctx.beginPath(); ctx.rect(150, -100, 120, 2200); ctx.clip(); hvPendleton(ctx, 150, -100, 120, 2200, t, { base: '#6a2a2a' }); ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(150, -100, 120, 2200); ctx.restore();
        ctx.fillStyle = lg(ctx, 0, -40, 0, 70, [[0, '#1a1008'], [1, '#3a2818']]); ctx.fillRect(0, -40, 1300, 100); });
    glow(ctx, 900, 1120, 800, '#ffa060', 0.3, 'screen');
    const draw = smooth(span(t, 58.68, 58.95)), look = smooth(span(t, 59.56, 59.85)), br = Math.sin((t - 58.235) * 2.2) * 0.3 + 0.3;
    const ex = Object.assign(hx('sorrow', 'knowing', look), { lookX: lerp(0.7, 0.0, look), lookY: lerp(0.05, -0.02, look), yaw: lerp(0.18, 0.04, look), pitch: lerp(0.04, -0.03, look), breath: br + 0.4 * draw, shoulders: 0.25 * draw, tear: 0.3, grave: 0.8, blink: hxBlink(t, 61, 3.3) });
    hvFace(ctx, 600, 980, 1.08, HV.elder, ex, LTD, t);
    hvShawl(ctx, 600, 980 - 10 * draw, 1.08, t, { base: '#6a2a2a', roll: -0.02 * draw });
    // wind lifting the shawl fringe and dust passing on the claps
    hlGust(ctx, t, 58.68, 1500, T, 0.7, -1); hlGust(ctx, t, 59.56, 1400, T, 0.6, -1);
}, { post: { grade: 'rgba(90,40,60,0.16)', vig: 0.55 }, name: 'F6 elder doorway' });
