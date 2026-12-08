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
    _hpHandK2(ctx, x, y, s, rot, side, S, Lt, Object.assign({}, o, { armLen: from + 40 }));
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
    if (o.empty) { ctx.fillStyle = '#f4f4ee'; ctx.beginPath(); ctx.ellipse(-225, -60, 88, 30, -0.05, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(60,70,70,0.4)'; ctx.lineWidth = 3; ctx.stroke();
        ctx.fillStyle = '#c8d8dc'; ctx.fillRect(170, -70, 140, 36); ctx.fillStyle = '#b8c8cc'; ctx.fillRect(170, -86, 130, 18); ctx.strokeStyle = 'rgba(30,40,45,0.5)'; ctx.lineWidth = 2; ctx.strokeRect(170, -70, 140, 36); ctx.strokeRect(170, -86, 130, 18); }
    if (o.iv) { ctx.strokeStyle = '#9aa4a8'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-380, 140); ctx.lineTo(-380, -520); ctx.lineTo(-330, -520); ctx.stroke(); ctx.fillStyle = '#5a6064'; ctx.fillRect(-420, 132, 80, 10);
        ctx.fillStyle = 'rgba(220,240,250,0.8)'; ctx.fillRect(-360, -510, 50, 80); ctx.strokeStyle = 'rgba(120,150,160,0.9)'; ctx.lineWidth = 2; ctx.strokeRect(-360, -510, 50, 80);
        ctx.strokeStyle = 'rgba(160,190,200,0.8)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-335, -430); ctx.quadraticCurveTo(-300, -200, -150, -100); ctx.stroke();
        const d = t - lastEv('water', t); if (d < 0.3) hpDrop(ctx, -335, -425 + d * 120, 4, 0.5, 1 - d / 0.3); }
    ctx.restore();
}

// ---------------------------------------------------------------- V3: no bare stick forearms anywhere
// Every hand() in the film now gets the sleeve of whoever it belongs to (found from the skin it is drawn with):
// his shirt, her lace kebaya, the girl's pink kebaya, the nurse's scrubs, the vaccinator's khaki uniform over a glove.
const _hpHandK2 = hand;
function hpSleeveOf(S) {
    const b = S && S.base;
    if (!b) return null;
    if (b === HSK.wife.base) return { sleeve: HP.wife.kebaya, lace: true };
    if (b === HSK.girl.base) return { sleeve: HP.girl.kebaya, lace: true };
    if (b === HSK.nurse.base) return { sleeve: HP.nurse.scrub };
    if (b === '#4a7ac0') return { sleeve: '#b8a878', sleeveFrom: 230 };          // vaccinator: glove to mid-forearm, uniform sleeve
    return { sleeve: HP.made.shirt };                                              // Made (healthy or sick) and the other men
}
hand = function (ctx, x, y, s, rot, side, S, Lt, o = {}) {
    if (o.arm === false || o.sleeve === false) return _hpHandK2(ctx, x, y, s, rot, side, S, Lt, o);
    const sl = o.sleeve ? {} : hpSleeveOf(S);
    if (!sl) return _hpHandK2(ctx, x, y, s, rot, side, S, Lt, o);
    return hpHandS(ctx, x, y, s, rot, side, S, Lt, Object.assign({ sleeveFrom: 150, spread: Math.min(o.spread ?? 0.15, 0.1) }, sl, o));
};
// the glass-holding hand gets its sleeve too (the forearm runs off to the side of the glass)
const _hpGripK2 = hpGripHand;
hpGripHand = function (ctx, cx, cy, w, s, S, Lt, part, o = {}) {
    _hpGripK2(ctx, cx, cy, w, s, S, Lt, part, o);
    if (part !== 'back' || o.sleeve === false) return;
    const sc = o.sleeve || HP.made.shirt;
    ctx.save(); ctx.translate(cx, cy); ctx.scale(s * (o.flip ? -1 : 1), s); if (o.armRot) ctx.rotate(o.armRot);
    const x0 = -w / 2 - 250, x1 = -w / 2 - 640;
    ctx.beginPath(); ctx.moveTo(x0, -92); ctx.quadraticCurveTo(x0 + 16, 10, x0, 136); ctx.lineTo(x1, 190); ctx.lineTo(x1, -130); ctx.closePath();
    ctx.fillStyle = lg(ctx, 0, -130, 0, 190, [[0, col(mix(sc, '#ffffff', 0.15))], [0.5, sc], [1, shade(sc, 0.45)]]); ctx.fill();
    ctx.strokeStyle = 'rgba(20,10,10,0.7)'; ctx.lineWidth = 3.5; ctx.stroke();
    ctx.strokeStyle = 'rgba(0,0,0,0.18)'; ctx.lineWidth = 4; for (const k of [-40, 40]) { ctx.beginPath(); ctx.moveTo(x0 - 20, k); ctx.quadraticCurveTo(x0 - 180, k + 20, x1, k * 1.6); ctx.stroke(); }
    ctx.restore();
};
// a clenched fist seen from the back of the hand, gripping cloth: knuckles on top, folded fingers below them,
// the thumb wrapped over; the forearm (in a sleeve) runs along +y. Fingers stay together: no claws.
function hpFist(ctx, x, y, s, rot, S, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    const ink = 'rgba(40,20,12,0.8)';
    // forearm + sleeve
    ctx.fillStyle = lg(ctx, -50, 0, 50, 0, [[0, shade(S.base, 0.4)], [0.6, S.base], [1, shade(S.base, 0.45)]]); tube(ctx, 0, 60, 0, 200, 46, 52, 4); ctx.fill();
    const sc = o.sleeve || HP.made.shirt;
    ctx.beginPath(); ctx.moveTo(-66, 170); ctx.quadraticCurveTo(0, 184, 66, 170); ctx.lineTo(84, 620); ctx.lineTo(-84, 620); ctx.closePath();
    ctx.fillStyle = lg(ctx, -84, 0, 84, 0, [[0, shade(sc, 0.35)], [0.55, sc], [1, shade(sc, 0.2)]]); ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = 3; ctx.stroke();
    // back of the hand
    const back = () => { ctx.beginPath(); ctx.moveTo(-52, 70); ctx.quadraticCurveTo(-64, 0, -58, -46); ctx.quadraticCurveTo(0, -70, 60, -42); ctx.quadraticCurveTo(66, 0, 50, 70); ctx.closePath(); };
    back(); ctx.fillStyle = rg(ctx, -10, -10, 4, 90, [[0, S.light], [0.6, S.base], [1, shade(S.base, 0.35)]]); ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.strokeStyle = col(S.light, 0.3); ctx.lineWidth = 3; for (const k of [-36, -12, 12, 34]) { ctx.beginPath(); ctx.moveTo(k * 0.5, 50); ctx.lineTo(k, -40); ctx.stroke(); }
    // folded fingers: four rounded segments under the knuckle line, the cloth bunched between them
    for (let i = 0; i < 4; i++) { const fx = -42 + i * 28;
        ctx.fillStyle = shade(S.base, 0.08 + i * 0.03); ctx.beginPath(); ctx.ellipse(fx, -66, 15, 26, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = 2; ctx.stroke();
        ctx.fillStyle = col(S.light, 0.45); ellipse(ctx, fx - 3, -76, 6, 8); ctx.fill(); }
    ctx.strokeStyle = col(S.dark, 0.5); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-58, -48); ctx.quadraticCurveTo(0, -58, 62, -44); ctx.stroke();
    // thumb wrapped across the front of the fingers
    ctx.fillStyle = shade(S.base, 0.12); ctx.beginPath(); ctx.moveTo(-60, -10); ctx.quadraticCurveTo(-70, -60, -30, -84); ctx.quadraticCurveTo(-8, -92, -4, -78); ctx.quadraticCurveTo(-22, -62, -40, -14); ctx.closePath(); ctx.fill(); ctx.strokeStyle = ink; ctx.stroke();
    ctx.restore();
}
// ---------------------------------------------------------------- V3: the isolation ward (a room, not a corridor)
// A wide room seen from the door: the back wall with two louvred windows of morning light and the ward sign,
// green wainscot all round, curtain rails with pale curtains drawn back between the beds, fluorescent tubes that
// stutter on the claps, a ceiling fan, notices, light shafts on the tiled floor.
function setWard(ctx, t, c, o = {}) {
    const vx = 540, top = 520, bot = 1090, hw = 370, fl = o.flicker ?? 0, day = o.day ?? 0;
    L(ctx, c, 0.85, () => {
        // ceiling, floor, side walls
        ctx.fillStyle = '#dfe4dc'; ctx.beginPath(); ctx.moveTo(vx - 1500, -500); ctx.lineTo(vx + 1500, -500); ctx.lineTo(vx + hw, top); ctx.lineTo(vx - hw, top); ctx.closePath(); ctx.fill();
        ctx.fillStyle = hpPat(ctx, 'tile', 1.2); ctx.beginPath(); ctx.moveTo(-700, 2400); ctx.lineTo(1780, 2400); ctx.lineTo(vx + hw, bot); ctx.lineTo(vx - hw, bot); ctx.closePath(); ctx.fill(); ctx.fillStyle = 'rgba(50,60,50,0.22)'; ctx.fill();
        for (const sd of [-1, 1]) {
            const wall = () => { ctx.beginPath(); ctx.moveTo(vx + sd * hw, top); ctx.lineTo(vx + sd * 1500, -500); ctx.lineTo(vx + sd * 1500, 2400); ctx.lineTo(vx + sd * hw, bot); ctx.closePath(); };
            wall(); ctx.fillStyle = sd < 0 ? '#cfd8cc' : '#d6ddd2'; ctx.fill();
            // wainscot band (lower third)
            ctx.fillStyle = '#7a9a88'; ctx.beginPath(); ctx.moveTo(vx + sd * hw, bot - 170); ctx.lineTo(vx + sd * 1500, 1180); ctx.lineTo(vx + sd * 1500, 2400); ctx.lineTo(vx + sd * hw, bot); ctx.closePath(); ctx.fill();
            ctx.strokeStyle = '#5a7a6a'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(vx + sd * hw, bot - 170); ctx.lineTo(vx + sd * 1500, 1180); ctx.stroke();
            // a tall window on each side wall (near), louvres, the light it throws
            const wx0 = vx + sd * 560, wx1 = vx + sd * 760, wy = (x, y0) => y0 + (x - (vx + sd * hw)) * sd * 0;
            ctx.fillStyle = '#e8f4ec'; ctx.beginPath(); ctx.moveTo(wx0, 330); ctx.lineTo(wx1, 230); ctx.lineTo(wx1, 820); ctx.lineTo(wx0, 830); ctx.closePath(); ctx.fill();
            ctx.strokeStyle = '#6a7a74'; ctx.lineWidth = 8; ctx.stroke(); ctx.lineWidth = 3; for (let k = 1; k < 9; k++) { const u = k / 9; ctx.beginPath(); ctx.moveTo(wx0, lerp(330, 830, u)); ctx.lineTo(wx1, lerp(230, 820, u)); ctx.stroke(); }
            // notices
            ctx.save(); ctx.translate(vx + sd * 440, 760); ctx.transform(1, sd * -0.5, 0, 1, 0, 0); ctx.fillStyle = '#f4efe0'; ctx.fillRect(-28, -40, 56, 74); ctx.fillStyle = '#c83a2a'; ctx.fillRect(-22, -32, 44, 12); ctx.fillStyle = 'rgba(40,50,50,0.5)'; for (let r = 0; r < 4; r++) ctx.fillRect(-22, -12 + r * 10, 40 - (r % 2) * 12, 4); ctx.restore();
            // curtain rail and curtains drawn back to the wall between the beds
            ctx.strokeStyle = '#9aa4a4'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(vx + sd * hw, 600); ctx.lineTo(vx + sd * 1500, 40); ctx.stroke();
            for (const u of [0.12, 0.42, 0.92]) { const x = vx + sd * lerp(hw, 1500, u), y0 = lerp(600, 40, u), y1 = lerp(bot - 60, 1900, u), w = lerp(26, 110, u), sw = Math.sin(t * 1.3 + u * 9) * 4 * u + hpWind(t, 0.5) * 6 * u;
                ctx.fillStyle = '#b8d0c4'; ctx.beginPath(); ctx.moveTo(x - w / 2, y0); ctx.lineTo(x + w / 2, y0); ctx.quadraticCurveTo(x + w / 2 + sw, (y0 + y1) / 2, x + w / 2 + sw * 2, y1); ctx.lineTo(x - w / 2 + sw * 2, y1); ctx.quadraticCurveTo(x - w / 2 + sw, (y0 + y1) / 2, x - w / 2, y0); ctx.closePath(); ctx.fill();
                ctx.strokeStyle = 'rgba(60,90,80,0.45)'; ctx.lineWidth = 2; for (let k = 1; k < 4; k++) { const xx = x - w / 2 + k * w / 4; ctx.beginPath(); ctx.moveTo(xx, y0); ctx.quadraticCurveTo(xx + sw, (y0 + y1) / 2, xx + sw * 2, y1); ctx.stroke(); } }
        }
        // back wall: two windows with louvres and morning light, the ward sign, a clock
        ctx.fillStyle = '#e2e8de'; ctx.fillRect(vx - hw, top, hw * 2, bot - top); ctx.fillStyle = '#7a9a88'; ctx.fillRect(vx - hw, bot - 170, hw * 2, 170); ctx.fillStyle = '#5a7a6a'; ctx.fillRect(vx - hw, bot - 176, hw * 2, 8);
        for (const sd of [-1, 1]) { const x = vx + sd * 180; ctx.fillStyle = day ? '#fff4dc' : '#dff4ea'; ctx.fillRect(x - 90, 640, 180, 250); glow(ctx, x, 760, 260, day ? '#ffe8c0' : '#e8fff4', 0.4);
            ctx.strokeStyle = '#6a7a74'; ctx.lineWidth = 7; ctx.strokeRect(x - 90, 640, 180, 250); ctx.lineWidth = 3; for (let k = 1; k < 10; k++) { ctx.beginPath(); ctx.moveTo(x - 90, 640 + k * 25); ctx.lineTo(x + 90, 640 + k * 25); ctx.stroke(); }
            ctx.fillStyle = '#c8ccc4'; ctx.fillRect(x - 104, 890, 208, 14); }
        ctx.fillStyle = '#2a5a4a'; ctx.fillRect(vx - 70, 560, 140, 44); ctx.fillStyle = '#f2f4ee'; ctx.font = '800 17px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('RUANG ISOLASI', vx, 576); ctx.font = '600 11px Inter'; ctx.fillText('ISOLATION WARD', vx, 594);
        ctx.fillStyle = '#c82a2a'; ctx.fillRect(vx - 9, 650, 18, 52); ctx.fillRect(vx - 26, 667, 52, 18);
        ctx.fillStyle = '#f4f4ee'; ellipse(ctx, vx, 770, 26, 26); ctx.fill(); ctx.strokeStyle = '#3a4444'; ctx.lineWidth = 4; ctx.stroke();
        const sec = countEv('kick', 0, t) * TAU / 60; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(vx, 770); ctx.lineTo(vx + Math.sin(sec) * 20, 770 - Math.cos(sec) * 20); ctx.stroke(); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(vx, 770); ctx.lineTo(vx + 10, 760); ctx.stroke();
        // light shafts from the back windows across the floor
        ctx.save(); ctx.globalCompositeOperation = 'screen'; for (const sd of [-1, 1]) { ctx.fillStyle = day ? 'rgba(255,220,170,0.12)' : 'rgba(220,255,240,0.07)'; ctx.beginPath(); ctx.moveTo(vx + sd * 180 - 90, 890); ctx.lineTo(vx + sd * 180 + 90, 890); ctx.lineTo(vx + sd * 420 + 200, 2000); ctx.lineTo(vx + sd * 420 - 200, 2000); ctx.closePath(); ctx.fill(); } ctx.restore();
        // fluorescent tubes across the ceiling (stutter on the claps), a fan
        for (let k = 0; k < 3; k++) { const u = Math.pow((k + 0.4) / 3, 1.4), y = lerp(top - 30, -260, u), w2 = lerp(140, 520, u), on = 1 - fl * decayFrom('clap', t + k * 0.05, 0.06) * (k % 2 ? 1 : 0.3);
            ctx.fillStyle = `rgba(245,255,250,${0.92 * on})`; ctx.fillRect(vx - w2 / 2, y, w2, 10 + 22 * u); ctx.strokeStyle = 'rgba(90,100,100,0.6)'; ctx.lineWidth = 3; ctx.strokeRect(vx - w2 / 2, y, w2, 10 + 22 * u); glow(ctx, vx, y + 10, 200 + 400 * u, '#e8fff4', 0.22 * on); }
        { const x = vx, y = 330, s = 0.9; ctx.strokeStyle = '#4a5454'; ctx.lineWidth = 6 * s; ctx.beginPath(); ctx.moveTo(x, y - 110 * s); ctx.lineTo(x, y); ctx.stroke();
            for (let k = 0; k < 3; k++) { const a = t * 9 + k * TAU / 3, bx = Math.cos(a) * 200 * s; ctx.fillStyle = 'rgba(70,84,84,0.85)'; ctx.beginPath(); ctx.ellipse(x + bx / 2, y + 4 * s, Math.abs(bx / 2) + 6 * s, 9 * s, 0, 0, TAU); ctx.fill(); }
            ctx.fillStyle = '#3a4444'; ellipse(ctx, x, y, 22 * s, 12 * s); ctx.fill(); }
    });
}
// a bedside cabinet with a water jug and a glass (the water the patients cannot drink), in the bed's frame
function hpCabinet(ctx, x, y, s, t, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = '#c8ccc4'; ctx.fillRect(-60, -110, 120, 250); ctx.strokeStyle = 'rgba(40,50,50,0.6)'; ctx.lineWidth = 3; ctx.strokeRect(-60, -110, 120, 250);
    ctx.fillStyle = '#b0b6ae'; ctx.fillRect(-60, -110, 120, 14); ctx.strokeRect(-48, -60, 96, 70); ctx.fillStyle = '#6a7470'; ctx.fillRect(-10, -30, 20, 6);
    // jug
    ctx.fillStyle = 'rgba(210,235,245,0.75)'; ctx.beginPath(); ctx.moveTo(-40, -110); ctx.lineTo(-44, -190); ctx.lineTo(-10, -196); ctx.lineTo(-6, -110); ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(120,150,160,0.9)'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = 'rgba(120,170,200,0.55)'; ctx.fillRect(-42, -160, 34, 50);
    // glass; its surface trembles on the water events
    ctx.fillStyle = 'rgba(210,235,245,0.7)'; ctx.fillRect(14, -160, 30, 50); ctx.strokeStyle = 'rgba(120,150,160,0.9)'; ctx.strokeRect(14, -160, 30, 50);
    const wv = 2 * decayFrom('water', t, 0.3) * Math.sin(t * 40); ctx.fillStyle = 'rgba(120,170,200,0.6)'; ctx.fillRect(15, -140 + wv, 28, 30 - wv);
    ctx.restore();
}
