// ============================================================================
// THE GREAT SMOG OF LONDON (1952) · the four approval stills (no animation): #cough #family #street #smog
// Rendered through the house post (grade, vignette, grain) exactly as a film frame would be.
// ============================================================================
'use strict';
const GS_STILLS = {};
GS_STILLS.street = (ctx, t) => { let L = []; gsStreet(ctx, t, { smog: 0, street: c => { L = gsStreetLife(c, t, { smog: 0 }); } }); gsHalos(ctx, L, 0); };
GS_STILLS.smog = (ctx, t) => { let L = []; gsStreet(ctx, t, { smog: 1, street: c => { L = gsStreetLife(c, t, { smog: 1, banks: c2 => gsSmogBanks(c2, t) }); } }); gsHalos(ctx, L, 1); };
// ---------------------------------------------------------------- 1 · the cough (opening ECU, 0 - 1.5 s)
// The conductor on the rear platform of his RT, the smog street behind him far out of focus (lamp halos, the next
// bus's headlamps become bokeh). Lit by the dirty-yellow daylight from screen left (cool-sulphur key), a warm rim from
// the bus's saloon lamps on the right. He doubles into the cough: lids screwed shut, brows knotted, a tear, the head
// pitched down into the fist; the white handkerchief bunched against his mouth already greys where he coughed.
const GS_LT_COUGH = { x: -0.5, key: '#e4d6a8', amb: '#2a2416', rim: '#ffc27a', rimK: 1.0, k: 1 };
GS_STILLS.cough = (ctx, t) => {
    const cam = { x: 0, y: 0, z: 1, r: -0.015 };
    // the background: the smog street, rendered whole, pushed in and thrown far out of focus
    { const c = pooled('gsCoughBg', W, H), x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W, H);
      const gv = Object.assign({}, GSV); Object.assign(GSV, { camX: -1.2, vy: 1080 }); let L = [];
      gsStreet(x, t, { smog: 1, vis: 16, street: c2 => { L = gsStreetLife(c2, t, { smog: 1 }); } }); gsHalos(x, L, 1); Object.assign(GSV, gv);
      ctx.save(); ctx.filter = 'blur(9px)'; ctx.drawImage(c, -160, -420, W * 1.35, H * 1.35); ctx.filter = 'none'; ctx.restore(); }
    // the platform: the chrome grab pole (right) with its bell push, the saloon's cream bulkhead edge glowing warm
    soft(ctx, 'cpole', 3, c => { c.fillStyle = lg(c, 900, 0, 1080, 0, [[0, 'rgba(120,40,30,0)'], [0.3, '#5a1c16'], [1, '#2a0c0a']]); c.fillRect(900, 0, 180, H);
        c.fillStyle = lg(c, 960, 0, 1080, 0, [[0, '#d8c8a0'], [1, '#8a7a58']]); c.fillRect(985, 0, 95, H); glow(c, 1030, 380, 260, '#ffc070', 0.6);
        c.fillStyle = lg(c, 896, 0, 950, 0, [[0, '#4a4a50'], [0.35, '#f4f4f0'], [0.6, '#9a9aa0'], [1, '#3a3a40']]); c.fillRect(896, 0, 54, H);
        c.fillStyle = '#c82820'; c.beginPath(); c.roundRect(880, 880, 86, 60, 10); c.fill(); c.fillStyle = '#e8e0d0'; ellipse(c, 923, 910, 16, 16); c.fill(); });
    const H_ = gsHarry({ eyeTilt: -0.45 }), ex = Object.assign({}, TT_EX.cough, { yaw: -0.1, roll: -0.06, pitch: 0.3, lookX: 0, tear: 0.8, blink: 1, squint: 1, strain: 0.4, browIn: 1, browDown: 0.8, browUp: 0.2, cheek: 0.2, frown: 1, asym: 0.4, pallor: 0.25, flush: 0.35, sweat: 0.45, veins: 0.45 });
    layer(ctx, cam, 1, () => {
        const fx0 = 520, fy0 = 760, fs = 2.05;
        ttFace(ctx, fx0, fy0, fs, H_, ex, GS_LT_COUGH, t);
        // form: the far side of the face turns into cold shadow
        ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = lg(ctx, 300, 0, 900, 0, [[0, 'rgba(255,255,255,1)'], [0.55, 'rgba(250,246,236,1)'], [1, 'rgba(160,150,140,1)']]); ctx.fillRect(-200, -200, 1500, 2400); ctx.restore();
        // the cap peak's shadow over the brow and eyes (the cap is drawn before the eyes in the face pass)
        ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = lg(ctx, 0, fy0 - 260, 0, fy0 - 90, [[0, 'rgba(150,134,118,1)'], [1, 'rgba(255,255,255,1)']]); ctx.beginPath(); ctx.ellipse(fx0, fy0 - 270, 300, 190, -0.05, 0, Math.PI); ctx.fill(); ctx.restore();
        // the handkerchief over the mouth, pressed there by his right fist (back of the hand to us), the sleeve rising
        // from the lower right; the free corners spill out under the little finger
        const mx = fx0 + 46 * fs * 0.6 - 10, my = fy0 + 120 * fs, fist = [mx + 60, my + 330], fs_ = 1.75, fa = -0.42;
        b5Sleeve(ctx, 1150, 2150, fist[0] + 20, fist[1] + 30, 200, 112, GS_NAVY, '#141c30', 0);
        gsHankySheet(ctx, mx, my, fs * 0.84, { grip: [fist[0] - 70, fist[1] - 250], soot: 0.22, lx: -0.5, seed: 29 });
        gsHankyTail(ctx, { x: fist[0] + 40, y: fist[1] - 150, s: 1.2, ang: -0.35, lx: -0.5, sway: -0.3 });
        gsFist(ctx, fist[0], fist[1], fs_, fa, GS_SKIN.harry, { lx: -0.5 });
    });
    // light: the dirty daylight from the left, the warm platform lamp from the right, a deep shadow below
    bd2Light(ctx, '#8a8064', [{ x: 160, y: 600, r: 1500, c: '#e8dcae', k: 0.7 }, { x: 1080, y: 600, r: 900, c: '#ffb860', k: 0.45 }]);
    gsSootSpecks(ctx, t, 80);
};
function gsSootSpecks(ctx, t, n) { const r = rngFrom(19); ctx.save(); for (let i = 0; i < n; i++) { const x = (r() * W + t * 10) % W, y = (r() * H + t * 6) % H, s_ = 1 + r() * 3.5; ctx.fillStyle = `rgba(${r() < 0.3 ? '230,190,120' : '36,30,20'},${0.2 + r() * 0.35})`; ellipse(ctx, x, y, s_, s_ * 0.7, r() * 3); ctx.fill(); } ctx.restore(); }
// ---------------------------------------------------------------- 2 · the family by the fire (the evening before)
// Harry home from his shift (cap off, jacket on, the straps hung up) in the wing chair; Rosie at his side showing him
// her crayon drawing of his bus, his arm round her; Meg behind the chair, leaning in, her hand on his shoulder, looking
// down at the two of them. The coal fire (right) is the key; the smog-yellow window (left) a cold fill.
const GS_LT_FIRE = { x: 0.62, key: '#ffcc94', amb: '#2c1e1a', rim: '#ffd8a8', rimK: 0.9, k: 1 };
function gsWingChair(ctx, x0, x1, top, bottom) {
    const c = '#7a3428', w = x1 - x0, cx = (x0 + x1) / 2;
    const back = () => { ctx.beginPath(); ctx.moveTo(x0, bottom); ctx.lineTo(x0, top + 120); ctx.quadraticCurveTo(x0, top - 10, x0 + 90, top - 30); ctx.quadraticCurveTo(cx, top - 70, x1 - 90, top - 30); ctx.quadraticCurveTo(x1, top - 10, x1, top + 120); ctx.lineTo(x1, bottom); ctx.closePath(); };
    back(); ctx.fillStyle = lg(ctx, x0, 0, x1, 0, [[0, shade(c, 0.55)], [0.55, c], [1, tint(c, 0.12)]]); ctx.fill(); ctx.strokeStyle = TT_INK; ctx.lineWidth = 3; ctx.stroke();
    ctx.save(); back(); ctx.clip();
    // moquette pile: a fine cut-velvet diamond pattern; deep-buttoned tufts
    ctx.strokeStyle = gsCol(shade(c, 0.4), 0.35); ctx.lineWidth = 1.5; for (let k = -20; k < 30; k++) { ctx.beginPath(); ctx.moveTo(x0 + k * 40, top - 80); ctx.lineTo(x0 + k * 40 + 900, top + 820); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x0 + k * 40, top - 80); ctx.lineTo(x0 + k * 40 - 900, top + 820); ctx.stroke(); }
    for (let r_ = 0; r_ < 3; r_++) for (let k = 0; k < 5; k++) { const bx = x0 + 80 + k * (w - 160) / 4 + (r_ % 2) * 40, by = top + 60 + r_ * 130; ctx.fillStyle = 'rgba(30,10,6,0.45)'; ellipse(ctx, bx, by, 8, 7); ctx.fill(); ctx.strokeStyle = 'rgba(30,10,6,0.25)'; ctx.lineWidth = 2; for (const a of [0.8, 2.3, 3.9, 5.5]) { ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx + Math.cos(a) * 40, by + Math.sin(a) * 30); ctx.stroke(); } }
    ctx.fillStyle = 'rgba(255,190,130,0.18)'; ctx.fillRect(x1 - 70, top, 70, bottom - top);
    // the crocheted antimacassar draped over the top of the back
    ctx.fillStyle = '#f2ecdc'; ctx.beginPath(); ctx.moveTo(cx - 120, top - 46); ctx.quadraticCurveTo(cx, top - 78, cx + 120, top - 46); ctx.lineTo(cx + 110, top + 90); for (let k = 0; k <= 7; k++) { const xx = cx + 110 - k * 31.4; ctx.quadraticCurveTo(xx - 16, top + 120, xx - 32, top + 90); } ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(150,130,100,0.5)'; ctx.lineWidth = 1.5; for (let k = 0; k < 6; k++) for (let j = 0; j < 3; j++) { ctx.beginPath(); ctx.arc(cx - 100 + k * 40, top - 20 + j * 34, 12, 0, TAU); ctx.stroke(); }
    ctx.restore();
}
// fingers of a hand resting on a shoulder from behind: four fingertips draped over the cloth, seen from the front
function gsDrapedFingers(ctx, x, y, s, ang, S, Lt) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s, s);
    const F = [[-36, 0, 50, 13], [-12, 4, 60, 14], [13, 3, 56, 13.5], [36, -2, 44, 12]];
    for (const [fx, fy, l, r] of F) {     // ink pass then skin
        b5Cap(ctx, fx, fy - 20, r + 3, fx + 2, fy + l, r * 0.9 + 3); ctx.fillStyle = TT_INK; ctx.fill(); }
    for (const [fx, fy, l, r] of F) {
        b5Cap(ctx, fx, fy - 20, r, fx + 2, fy + l, r * 0.9);
        ctx.fillStyle = lg(ctx, fx - r, 0, fx + r, 0, [[0, gsCol(tint(S.base, 0.08))], [0.5, S.base], [1, gsCol(shade(S.base, 0.3))]]); ctx.fill();
        ctx.fillStyle = gsCol(shade(S.base, 0.25), 0.5); ctx.fillRect(fx - r * 0.6, fy + l * 0.35, r * 1.2, 2);      // knuckle crease
        ctx.fillStyle = '#f0d0c4'; ellipse(ctx, fx + 2, fy + l - r * 0.45, r * 0.55, r * 0.62); ctx.fill();               // nail
        ctx.fillStyle = 'rgba(255,255,255,0.35)'; ellipse(ctx, fx, fy + l - r * 0.6, r * 0.2, r * 0.28); ctx.fill();
        ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.beginPath(); ctx.ellipse(fx + 4, fy + l + r * 0.9, r * 0.9, 4, 0, 0, TAU); ctx.fill();   // contact shadow
    }
    ctx.restore();
}
GS_STILLS.family = (ctx, t) => {
    gsRosieOn();
    const cam = { x: 0, y: 0, z: 1, r: 0 };
    soft(ctx, 'famBg', 2, c => gsParlour(c, t));
    const Lt = GS_LT_FIRE;
    // Meg stands behind the chair, leaning in, looking down at the two of them
    const mg = gsMeg({ age: 0.04, w: 0.97, jawW: 0.9, gsSoftNose: true, neck: 1.05 }), mgx = 640, mgy = 560, mgs = 0.74;
    const mgE = Object.assign({}, TT_EX.adore, { yaw: -0.3, pitch: 0.12, roll: -0.08, lookX: -0.55, lookY: 0.45, smile: 0.38, cheek: 0.4, squint: 0, lidHood: 0, browUp: 0.15, browIn: 0.2, blink: 0, jaw: 0, press: 0.35 });
    layer(ctx, cam, 1, () => ttFace(ctx, mgx, mgy, mgs, mg, mgE, Lt, t));
    // her near arm reaches down behind his head to his shoulder (the sleeve, mostly hidden by him)
    const H_ = gsHarry({ ltCap: false, offDuty: true, neck: 1.15 }), hx = 330, hy = 900, hs = 0.88;
    const shTop = [hx + 175 * hs, hy + 262 * hs];
    layer(ctx, cam, 1, () => mhLimb(ctx, [mgx - 200 * mgs, mgy + 330 * mgs], [shTop[0] + 10, shTop[1] - 30], 190, 190, 'low', 44, 38, 30, mg.knit, Lt));
    // the wing chair
    gsWingChair(ctx, 40, 610, 790, 1900);
    // Harry: cap off, collar loosened, smiling at his daughter's drawing
    const hE = Object.assign({}, TT_EX.warm, { yaw: 0.26, pitch: 0.16, roll: 0.06, lookX: 0.55, lookY: 0.65, smile: 0.6, cheek: 0.5, squint: 0.15, browUp: 0.4, browIn: 0.2, lidHood: 0.1, blink: 0 });
    layer(ctx, cam, 1, () => {
        ttFace(ctx, hx, hy, hs, H_, hE, Lt, t);
        gsDrapedFingers(ctx, shTop[0] + 40, shTop[1] + 20, 0.78, -0.2, GS_SKIN.meg, Lt);
        // Rosie, on the chair arm, leaning into her father, holding her drawing up to him
        const rx = 700, ry = 1290, rs = 0.66;
        mhKidBust(ctx, rx, ry, rs, { yaw: -0.36, roll: -0.12, breath: 0.2 }, Lt, t, { head: false });
        const rE = { yaw: -0.48, roll: -0.12, pitch: -0.2, smile: 0.9, cheek: 0.65, squint: 0.25, jaw: 0.05, open: 0.35, browUp: 0.5, lookX: -1, lookY: -0.7, blink: 0, blinkSet: 1, hairLag: 0.1, hat: 0 };
        mhKidHead(ctx, rx, ry, rs, rE, Lt, t, { hat: false });
        // her drawing: a red double-decker in crayon, "DADDY'S BUS", a stick-figure daddy waving from the platform
        const px = rx - 60, py = ry + 470;
        ctx.save(); ctx.translate(px, py); ctx.rotate(-0.12); ctx.scale(0.9, 0.9);
        ctx.fillStyle = 'rgba(0,0,0,0.28)'; ctx.fillRect(-172, -110, 364, 252);
        ctx.fillStyle = lg(ctx, -180, 0, 180, 0, [[0, '#e8e0cc'], [1, '#fbf7ec']]); ctx.beginPath(); ctx.moveTo(-180, -124); ctx.lineTo(180, -120); ctx.lineTo(182, 128); ctx.quadraticCurveTo(0, 120, -178, 126); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(120,110,90,0.5)'; ctx.lineWidth = 2; ctx.stroke();
        ctx.strokeStyle = 'rgba(140,120,90,0.25)'; ctx.beginPath(); ctx.moveTo(0, -122); ctx.lineTo(2, 124); ctx.stroke();     // the fold
        ctx.lineJoin = 'round'; ctx.lineCap = 'round';
        const wob = (k) => Math.sin(k * 7.3) * 2.5;
        ctx.fillStyle = 'rgba(210,50,40,0.5)'; ctx.strokeStyle = '#c42a22'; ctx.lineWidth = 7;
        ctx.beginPath(); ctx.moveTo(-120, 60); ctx.lineTo(-124 + wob(1), -60); ctx.quadraticCurveTo(-118, -86, -90, -84); ctx.lineTo(96, -80 + wob(2)); ctx.quadraticCurveTo(120, -78, 118, -50); ctx.lineTo(122, 62); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = 'rgba(200,40,34,0.6)'; ctx.lineWidth = 3; for (let k = 0; k < 14; k++) { ctx.beginPath(); ctx.moveTo(-114 + k * 16, 56); ctx.lineTo(-104 + k * 16, -70); ctx.stroke(); }   // crayon hatching
        ctx.strokeStyle = '#2a3a8a'; ctx.lineWidth = 4; ctx.fillStyle = 'rgba(200,220,240,0.8)';
        for (let k = 0; k < 4; k++) for (const wy of [-66, -6]) { ctx.save(); ctx.translate(-104 + k * 54 + 18, wy + 15); ctx.rotate(wob(k + wy) * 0.02); ctx.fillRect(-18, -15, 36, 30); ctx.strokeRect(-18, -15, 36, 30); ctx.restore(); }
        ctx.strokeStyle = '#1a1414'; ctx.lineWidth = 6; ctx.fillStyle = '#2a2420'; for (const wx_ of [-70, 74]) { ellipse(ctx, wx_, 66, 24, 24); ctx.fill(); }
        ctx.strokeStyle = '#d8a020'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(150, -92, 18, 0, TAU); ctx.stroke(); for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; ctx.beginPath(); ctx.moveTo(150 + Math.cos(a) * 26, -92 + Math.sin(a) * 26); ctx.lineTo(150 + Math.cos(a) * 36, -92 + Math.sin(a) * 36); ctx.stroke(); }
        ctx.strokeStyle = '#3a8a3a'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-176, 96); for (let k = 0; k <= 12; k++) ctx.lineTo(-176 + k * 30, 94 + Math.sin(k * 2.1) * 4); ctx.stroke();
        ctx.fillStyle = '#3a3a8a'; ctx.font = '700 28px Cormorant Garamond'; ctx.textAlign = 'center'; ctx.fillText("DADDY'S BUS", 0, 120);
        ctx.strokeStyle = '#1a2a6a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(-140, -12, 10, 0, TAU); ctx.moveTo(-140, -2); ctx.lineTo(-140, 32); ctx.lineTo(-150, 54); ctx.moveTo(-140, 32); ctx.lineTo(-130, 54); ctx.moveTo(-140, 10); ctx.lineTo(-158, -12); ctx.moveTo(-140, 10); ctx.lineTo(-124, 20); ctx.stroke();
        ctx.restore();
        // her small hands pinching the bottom corners
        gsFist(ctx, px - 150, py + 150, 0.46, 0.5, GS_SKIN.rosie, { lx: 0.5 });
        gsFist(ctx, px + 140, py + 120, 0.46, -0.45, GS_SKIN.rosie, { lx: 0.5, mirror: true });
        // the chair's near rolled arm (bottom left)
        ctx.fillStyle = lg(ctx, 0, 1640, 0, 1920, [[0, '#8a4030'], [0.3, '#7a3428'], [1, '#3a1410']]); ctx.beginPath(); ctx.moveTo(-40, 1920); ctx.lineTo(-40, 1720); ctx.quadraticCurveTo(70, 1640, 290, 1690); ctx.quadraticCurveTo(340, 1730, 320, 1920); ctx.closePath(); ctx.fill(); ctx.strokeStyle = TT_INK; ctx.lineWidth = 3; ctx.stroke();
    });
    // light: the fire (key, right, low), the window (cold fill, left), a falloff to the corners
    bd2Light(ctx, '#7a6058', [{ x: 1000, y: 1380, r: 1600, c: '#ffb870', k: 0.95 }, { x: 140, y: 650, r: 800, c: '#d8d0a0', k: 0.3 }, { x: 560, y: 1000, r: 700, c: '#ffe0c0', k: 0.22 }]);
    ttMotes(ctx, t, 700, 700, 480, 900, 30, '#ffd8a0', 0.35, 23);
};
const GS_POST = { street: { grade: 'rgba(60,80,120,0.16)', vig: 0.7, grain: 0.07 }, smog: { grade: 'rgba(120,100,40,0.2)', vig: 0.85, grain: 0.08 }, cough: { grade: 'rgba(110,96,40,0.16)', vig: 0.9, grain: 0.08 }, family: { grade: 'rgba(130,80,30,0.18)', vig: 0.8, grain: 0.078 } };
window.renderFrame = function (t) {
    const page = location.hash.slice(1) || 'street';
    sctx.setTransform(1, 0, 0, 1, 0, 0); sctx.fillStyle = '#000'; sctx.fillRect(0, 0, W, H);
    sctx.save(); GS_STILLS[page](sctx, t); sctx.restore();
    octx.setTransform(1, 0, 0, 1, 0, 0); octx.globalAlpha = 1; octx.globalCompositeOperation = 'source-over'; octx.filter = 'none'; octx.drawImage(SCENE, 0, 0);
    post(octx, t, Object.assign({ grade: 'rgba(70,60,60,0.14)', grain: 0.078, vig: 0.85 }, GS_POST[page] || {}));
};
