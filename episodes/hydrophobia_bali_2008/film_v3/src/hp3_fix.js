// ============================================================================
// HYDROPHOBIA V3 — fixes on the V1 film after the user's review (screenshots 2026-12-07):
// hands that read as part of a body (sleeved forearms that run back to the shoulder), patients lying in their
// beds (head on the pillow, body under the blanket), pressed praying hands (sembah), helpers for the hospital.
// ============================================================================
'use strict';
// a hand whose forearm disappears into a sleeve: the arm runs from the palm along +y (local) to armLen
// o: {curl, spread, armLen, sleeve (colour), sleeveFrom (local y where the cuff starts), sleeveW, back}
function hpHandS(ctx, x, y, s, rot, side, S, Lt, o = {}) {
    const len = o.armLen ?? 420, from = o.sleeveFrom ?? 150;
    hand(ctx, x, y, s, rot, side, S, Lt, Object.assign({}, o, { armLen: from + 40 }));
    if (!o.sleeve) return;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s * side, s);
    const w0 = o.sleeveW ?? 66, w1 = w0 * (o.flare ?? 1.35);
    const sl = () => { ctx.beginPath(); ctx.moveTo(-w0, from); ctx.quadraticCurveTo(0, from + 14, w0, from); ctx.lineTo(w1, len + 60); ctx.lineTo(-w1, len + 60); ctx.closePath(); };
    sl(); ctx.fillStyle = lg(ctx, -w1, 0, w1, 0, [[0, shade(o.sleeve, 0.35)], [0.55, o.sleeve], [1, shade(o.sleeve, 0.2)]]); ctx.fill();
    ctx.strokeStyle = 'rgba(20,10,10,0.75)'; ctx.lineWidth = 3.5; ctx.stroke();
    ctx.strokeStyle = 'rgba(0,0,0,0.18)'; ctx.lineWidth = 3; for (const k of [-0.4, 0.2]) { ctx.beginPath(); ctx.moveTo(k * w0, from + 30); ctx.quadraticCurveTo(k * w0 + 10, from + 160, k * w1, len + 50); ctx.stroke(); }
    if (o.lace) { ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 2; for (let k = 0; k < 7; k++) { const px = -w0 + k * w0 / 3; ctx.beginPath(); ctx.arc(px, from + 6, 6, 0, Math.PI); ctx.stroke(); } }
    ctx.restore();
}
// two hands pressed palm to palm (sembah), fingertips up, a frangipani between them; forearms in sleeves run
// down-and-out to the elbows. (x, y) = the heel of the hands.
function hpPrayHands(ctx, x, y, s, S, Lt, sleeve, t, o = {}) {
    const el = o.elbows ?? [[-170, 330], [190, 320]];
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    // forearms (sleeves) from the wrists to the elbows
    for (const [k, [ex, ey]] of el.entries()) {
        const sd = k ? 1 : -1, wx = sd * 22, wy = 40;
        const ang = Math.atan2(ey - wy, ex - wx), nx = -Math.sin(ang), ny = Math.cos(ang);
        const w0 = 46, w1 = 56;
        ctx.beginPath(); ctx.moveTo(wx + nx * w0, wy + ny * w0); ctx.lineTo(ex + nx * w1, ey + ny * w1); ctx.lineTo(ex - nx * w1, ey - ny * w1); ctx.lineTo(wx - nx * w0, wy - ny * w0); ctx.closePath();
        ctx.fillStyle = lg(ctx, wx, wy, ex, ey, [[0, sleeve], [1, shade(sleeve, 0.3)]]); ctx.fill(); ctx.strokeStyle = 'rgba(20,10,10,0.7)'; ctx.lineWidth = 3; ctx.stroke();
        ctx.strokeStyle = 'rgba(0,0,0,0.15)'; ctx.beginPath(); ctx.moveTo(wx, wy + 10); ctx.lineTo(ex * 0.9, ey * 0.9); ctx.stroke();
    }
    // the joined palms seen from the side: one long rounded shape, the thumbs folded in front, finger lines
    const P = () => { ctx.beginPath(); ctx.moveTo(-58, 50); ctx.bezierCurveTo(-74, -20, -62, -130, -22, -196); ctx.quadraticCurveTo(-4, -222, 14, -198); ctx.bezierCurveTo(60, -130, 72, -20, 58, 50); ctx.closePath(); };
    P(); ctx.fillStyle = lg(ctx, -45, 0, 45, 0, [[0, shade(S.base, 0.3)], [0.45, S.light], [1, S.base]]); ctx.fill(); ctx.strokeStyle = 'rgba(40,20,12,0.85)'; ctx.lineWidth = 3; ctx.stroke();
    ctx.strokeStyle = col(S.dark, 0.45); ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(0, -200); ctx.lineTo(0, 30); ctx.stroke();
    for (const fy of [-150, -110, -70]) { ctx.beginPath(); ctx.moveTo(-50, fy + 8); ctx.quadraticCurveTo(-16, fy, -2, fy + 2); ctx.stroke(); ctx.beginPath(); ctx.moveTo(50, fy + 8); ctx.quadraticCurveTo(26, fy, 2, fy + 2); ctx.stroke(); }
    // thumbs
    ctx.strokeStyle = 'rgba(40,20,12,0.55)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(-40, 30); ctx.quadraticCurveTo(-24, -30, -8, -70); ctx.stroke();
    // the two sets of fingertips meeting at the top (two lobes) and a shadow down the seam between the palms
    ctx.fillStyle = col(S.dark, 0.25); ctx.beginPath(); ctx.moveTo(-3, -205); ctx.lineTo(4, -205); ctx.lineTo(6, 40); ctx.lineTo(-4, 40); ctx.closePath(); ctx.fill();
        // the flower held at the fingertips
    if (o.flower !== false) { const fx = 0, fy = -212; ctx.fillStyle = '#fff6e0'; ctx.strokeStyle = 'rgba(80,60,40,0.5)'; ctx.lineWidth = 1.5;
        for (let k = 0; k < 5; k++) { const a = k * TAU / 5 - Math.PI / 2 + Math.sin(t * 1.5) * 0.05; ctx.beginPath(); ctx.ellipse(fx + Math.cos(a) * 15, fy + Math.sin(a) * 15, 16, 9, a, 0, TAU); ctx.fill(); ctx.stroke(); }
        ctx.fillStyle = '#f2c040'; ellipse(ctx, fx, fy, 8, 8); ctx.fill(); }
    ctx.restore();
}
// a patient lying in a ward bed (drawn in the bed's own frame: hpHospBed's x, y, s, dir). Head on the pillow at the
// wall end, the body a mound under a blanket, one arm lying on the blanket (hand relaxed, fingers together).
function hpWardPatient(ctx, x, y, s, t, P, o = {}) {
    const dir = o.dir ?? 1, br = Math.sin(t * (o.rate ?? 5) + (o.seed || 0)) * 0.5 + 0.5;
    ctx.save(); ctx.translate(x, y); ctx.scale(s * dir, s);
    // pillow
    ctx.fillStyle = '#f4f4ee'; ctx.beginPath(); ctx.ellipse(-225, -66, 88, 34, -0.05, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(60,70,70,0.4)'; ctx.lineWidth = 3; ctx.stroke();
    ctx.restore();
    // the head lying on its side on the pillow (face towards the camera, a little up)
    const hx = x - dir * 210 * s, hy = y - 112 * s;
    face(ctx, hx, hy, 0.4 * s, P, Object.assign({ roll: -dir * 1.35, blink: 0, lid: 0.55, browIn: 0.7, sweat: 0.8 }, o.ex || {}), o.light || HL.neon, t, { bust: false });
    ctx.save(); ctx.translate(x, y); ctx.scale(s * dir, s);
    // body under the blanket: shoulder, hip and knee mounds; the chest rises and falls
    const bl = () => { ctx.beginPath(); ctx.moveTo(-170, -36); ctx.bezierCurveTo(-170, -120 - br * 6, -60, -118 - br * 8, 10, -98); ctx.bezierCurveTo(80, -84, 120, -104, 180, -88); ctx.bezierCurveTo(240, -74, 280, -70, 320, -52); ctx.lineTo(326, 22); ctx.lineTo(-176, 22); ctx.closePath(); };
    bl(); ctx.fillStyle = lg(ctx, 0, -120, 0, 20, [[0, o.blanket || '#c8d8dc'], [1, shade(o.blanket || '#c8d8dc', 0.3)]]); ctx.fill(); ctx.strokeStyle = 'rgba(30,40,45,0.6)'; ctx.lineWidth = 3; ctx.stroke();
    ctx.save(); bl(); ctx.clip(); ctx.strokeStyle = 'rgba(40,60,70,0.22)'; ctx.lineWidth = 4;
    for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.moveTo(-140 + k * 80, -110); ctx.quadraticCurveTo(-120 + k * 80, -40, -150 + k * 80, 20); ctx.stroke(); }
    ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(-176, -50, 520, 10); ctx.restore();
    // the folded top edge of the sheet under the chin
    ctx.fillStyle = '#f2f4f0'; ctx.beginPath(); ctx.moveTo(-178, -46); ctx.quadraticCurveTo(-160, -126 - br * 6, -120, -122 - br * 6); ctx.lineTo(-100, -50); ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(30,40,45,0.4)'; ctx.lineWidth = 2; ctx.stroke();
    // an arm lying along the blanket: a sleeve of the hospital gown, a relaxed hand
    if (o.arm !== false) {
        const S = P.skin; ctx.fillStyle = o.gown || '#9ab8c0'; ctx.beginPath(); ctx.moveTo(-130, -108 - br * 6); ctx.quadraticCurveTo(-60, -118, -20, -106); ctx.lineTo(-24, -86); ctx.quadraticCurveTo(-70, -92, -128, -86); ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(30,40,45,0.5)'; ctx.lineWidth = 2.5; ctx.stroke();
        ctx.fillStyle = S.base; ctx.beginPath(); ctx.moveTo(-22, -104); ctx.quadraticCurveTo(30, -110, 66, -100); ctx.quadraticCurveTo(70, -90, 62, -86); ctx.quadraticCurveTo(30, -88, -22, -88); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = shade(S.base, 0.1); ctx.beginPath(); ctx.ellipse(84, -94, 26, 12, 0.08, 0, TAU); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = col(S.dark, 0.5); ctx.lineWidth = 1.5; for (const k of [-4, 2]) { ctx.beginPath(); ctx.moveTo(76, -94 + k); ctx.lineTo(106, -94 + k); ctx.stroke(); }
    }
    ctx.restore();
}
// a ward bed with a proper frame: head and foot boards, a mattress, wheels (drawn in the hpHospBed frame)
function hpWardBed(ctx, x, y, s, t, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s * (o.dir ?? 1), s);
    ctx.fillStyle = 'rgba(0,0,0,0.25)'; ellipse(ctx, 0, 150, 360, 26); ctx.fill();
    ctx.strokeStyle = '#7a868c'; ctx.lineWidth = 12; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-320, -170); ctx.lineTo(-320, 130); ctx.moveTo(320, -80); ctx.lineTo(320, 130); ctx.moveTo(-320, 70); ctx.lineTo(320, 70); ctx.stroke();
    ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(-320, -170); ctx.quadraticCurveTo(-290, -180, -290, -150); ctx.moveTo(-320, -110); ctx.lineTo(-290, -110); ctx.moveTo(320, -80); ctx.lineTo(296, -80); ctx.stroke();
    for (const wx of [-300, 300]) { ctx.fillStyle = '#2a2e30'; ellipse(ctx, wx, 146, 18, 18); ctx.fill(); }
    ctx.fillStyle = '#e8ece8'; ctx.beginPath(); ctx.moveTo(-316, -36); ctx.lineTo(316, -36); ctx.lineTo(320, 34); ctx.lineTo(-320, 34); ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = 'rgba(0,0,0,0.12)'; ctx.fillRect(-316, 14, 636, 20);
    if (o.iv) { ctx.strokeStyle = '#9aa4a8'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-380, 140); ctx.lineTo(-380, -520); ctx.lineTo(-330, -520); ctx.stroke(); ctx.fillStyle = '#5a6064'; ctx.fillRect(-420, 132, 80, 10);
        ctx.fillStyle = 'rgba(220,240,250,0.8)'; ctx.fillRect(-360, -510, 50, 80); ctx.strokeStyle = 'rgba(120,150,160,0.9)'; ctx.lineWidth = 2; ctx.strokeRect(-360, -510, 50, 80);
        ctx.strokeStyle = 'rgba(160,190,200,0.8)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-335, -430); ctx.quadraticCurveTo(-300, -200, -150, -100); ctx.stroke();
        const d = t - lastEv('water', t); if (d < 0.3) hpDrop(ctx, -335, -425 + d * 120, 4, 0.5, 1 - d / 0.3); }
    ctx.restore();
}
