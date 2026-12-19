// ============================================================================
// STOCKHOLM SYNDROME — 1973 · the opening, 0–15 s
// ============================================================================
'use strict';
const SS_LT_VB = { x: 0.55, key: '#c4d0ff', amb: '#121830', rim: '#7a9aff', rimK: 1.3, k: 0.85 };    // the vault: key from the door's blue
const SS_LT_VW = { x: -0.45, key: '#ffd2a2', amb: '#141a30', rim: '#7a9aff', rimK: 1.1, k: 0.95 };   // the vault: under the lamp, blue rim
// ---------------------------------------------------------------- S03 · the vault, wide (3.636 – 5.455): the title
shot(3.6364, 5.4545, (ctx, lt, t) => {
    const hh = ssHand(t, 4, 31), z = easeInOut(clamp(lt / 1.818), 2);
    const C = cvCam({ f: lerp(760, 805, z), cx: 560 + hh.x, hy: 980 + hh.y, X: -0.3, Y: 1.0 }); C.near = 0.6;
    const b = ssBeacon(t, 0.1, 2).b, hit = Math.exp(-Math.max(0, t - 3.6364) / 0.25);
    ssVault(ctx, t, C, {}); ssVaultProps(ctx, t, C, {});
    // back row: Sven and Maj against the deposit boxes, Elin asleep on the floor
    ssSitter(ctx, C, -1.88, 3.3, SS.sven, { lookX: 0.5, yaw: 0.25, browIn: 0.3, blink: hxBlink(t, 501, 3.3), pitch: 0.05 }, SS_LT_VW, t, { blanket: { col: '#5a5e4c', stripe: '#b84a30', seed: 3, kx: 0.4 }, rate: 1.8 });
    ssSitter(ctx, C, -1.85, 2.35, SS.maj, { lookX: 0.7, yaw: 0.3, fearBrow: 0.4, browIn: 0.4, blink: hxBlink(t, 503, 2.7), shoulders: 0.15 }, SS_LT_VW, t, { blanket: { col: '#6a4a36', stripe: '#d0a050', seed: 5, kx: 0.5 }, rate: 2.4 });
    ssLyer(ctx, C, -0.35, 3.05, SS.elin, {}, SS_LT_VW, t, { col: '#5a6450', rim: '#7a9aff' });
    // the gunman at the door, in the blue from the gap; he turns his head to the door on the beat (4.091)
    const turn = smooth(span(t, 4.05, 4.3)) * (1 - smooth(span(t, 5.0, 5.3)));
    ssGunmanFig(ctx, C, 0.42, 4.2, { x: 0.85, key: '#8aa0e8', amb: '#06080f', rim: '#b0c8ff', rimK: 2.6, k: 0.32 }, t, { P: SS.gunmanBare, yaw: lerp(0.1, 0.3, turn), ex: { yaw: lerp(-0.15, 0.4, turn), lookX: lerp(-0.3, 0.9, turn), browDown: 0.35 } });
    // a foreground pile at the left edge (a folded blanket, a coat), out of focus
    cvBlurLayer(ctx, 's03fg', 7, c => { c.fillStyle = '#2a2622'; smoothPath(c, [[-60, 1560], [120, 1500], [330, 1560], [420, 1700], [380, 1980], [-60, 1980]], true, 0.6); c.fill();
        c.fillStyle = '#4a3020'; smoothPath(c, [[-60, 1640], [160, 1610], [300, 1700], [260, 1980], [-60, 1980]], true, 0.6); c.fill();
        c.strokeStyle = 'rgba(200,120,60,0.5)'; c.lineWidth = 8; c.beginPath(); c.moveTo(-40, 1700); c.quadraticCurveTo(140, 1660, 280, 1740); c.stroke(); });
    // Karin in the foreground, right, close to the lens: the blanket round her shoulders; she watches him
    const flinch = ssGasp(t, 3.64, 0.06, 0.5);
    ssSitter(ctx, C, -0.06, 0.72, SS.karin, { yaw: -0.24, lookX: -0.8, lookY: -0.1, fearBrow: 0.6, browIn: 0.55, browUp: 0.2 + 0.3 * flinch, wide: 0.25 + 0.3 * flinch, shoulders: 0.25 + 0.3 * flinch, blink: hxBlink(t, 505, 2.9), roll: 0.04 },
        { x: -0.5, key: '#ffd8b0', amb: '#0e1428', rim: '#8aa6ff', rimK: 1.6, k: 0.75 }, t, { blanket: { col: '#5a5e66', stripe: '#c86a2a', seed: 9, kx: -0.6, kh: 0.2, rim: '#8aa6ff', rimK: 0.7 }, rate: 3.0 });
    ssVaultFinish(ctx, t, C, { lights: [] });
    flash(ctx, 0.3 * hit * (0.5 + 0.5 * b), '150,180,255');
}, { post: { grade: 'rgba(40,60,120,0.18)', vig: 0.95 }, name: 'S03 the vault, wide: STOCKHOLM SYNDROME' });
// the beacon's light sweeping across the frame: a soft vertical band of blue, travelling left to right once per turn
function ssSweep(ctx, t, ph, k = 1, o = {}) {
    const bc = ssBeacon(t, ph, 2), u = (bc.u + 0.25) % 1, x = lerp(-500, W + 500, u), a = k * Math.pow(Math.sin(u * Math.PI), 0.6);
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = lg(ctx, x - 380, 0, x + 380, 0, [[0, col(SS_BLUE, 0)], [0.5, col(o.c || '#6a8cff', 0.42 * a)], [1, col(SS_BLUE, 0)]]); ctx.fillRect(0, 0, W, H); ctx.restore();
    return { x, a, b: bc.b };
}
// Karin's face at night: the shared expression of fear with the trembling (iris micro-jitter, a quiver in the lip)
function ssKarinNight(t, ex) {
    const j = 0.035 * noise1(t * 31, 3) + 0.02 * noise1(t * 53, 5), q = 0.5 + 0.5 * noise1(t * 22, 7);
    return Object.assign({ fearBrow: 0.6, browIn: 0.55, browUp: 0.25, wide: 0.3, tear: 0.45, press: 0.15 * q, asym: 0.1, sad: 0.2 }, ex, { lookX: (ex.lookX || 0) + j, lookY: (ex.lookY || 0) + j * 0.6 });
}
// ---------------------------------------------------------------- S01 · her eyes (0 – 1.818)
// Frame 0 is already inside the vault: Karin in close-up, the blue of the police beacon sweeping across her face,
// the gunman's shape in the doorway behind her, out of focus. The ring at 0.000 jolts her (the lids fly open, the
// shoulders lift); the breath quickens; on 0.909 a thump overhead (the police on the roof): her eyes go up and right;
// on the clap at 1.364 they snap left, to him, and hold.
shot(0, 1.8182, (ctx, lt, t) => {
    const hh = ssHand(t, 3, 11), pull = easeInOut(clamp(t / 1.818), 2), s = lerp(2.7, 2.0, pull), fx = lerp(660, 690, pull), fy = lerp(740, 800, pull);
    ctx.save(); ctx.translate(hh.x, hh.y); ctx.rotate(hh.r);
    // the vault behind her, toward the door, with him in it: a soft blur
    cvBlurLayer(ctx, 's01bg', 16, c => { const C = cvCam({ f: 1150, cx: 120, hy: 690, X: 0.05, Y: 1.05 }); C.near = 0.6; ssVault(c, t, C, { ajar: 0.42 });
        ssGunmanFig(c, C, 0.12, 3.5, { x: 0.8, key: '#8aa0e8', amb: '#05070d', rim: '#b0c8ff', rimK: 2.8, k: 0.25 }, t, { P: SS.gunmanBare, yaw: 0.15, ex: { yaw: 0.1, lookX: 0.4 } });
        ssVaultFinish(c, t, C, {}); });
    // her face: the blue key from the door side (screen left), the lamp warm on her far cheek, a cold rim
    const ring = ssGasp(t, 0.0, 0.05, 0.6), up = smooth(span(t, 0.93, 1.05)) * (1 - smooth(span(t, 1.36, 1.42))), left = smooth(span(t, 1.36, 1.43));
    const br = 0.45 + 0.35 * Math.sin(t * lerp(5.5, 8.5, clamp(t / 1.8))), ex = ssKarinNight(t, { yaw: lerp(0.05, -0.1, left), roll: 0.03, wide: 0.3 + 0.45 * ring + 0.2 * up, browUp: 0.25 + 0.5 * ring + 0.25 * up,
        lookX: lerp(0.15, 0.55, up) * (1 - left) - 0.85 * left, lookY: lerp(0.05, -0.55, up) * (1 - left) + 0.05 * left, pitch: -0.06 * up, shoulders: 0.2 + 0.4 * ring + 0.1 * br, breath: br, blink: t > 0.4 && t < 0.52 ? Math.sin((t - 0.4) / 0.12 * Math.PI) : 0, jaw: 0.05 + 0.06 * ring });
    const Lt = { x: -0.6, key: '#b4c6ff', amb: '#0c1228', rim: '#ffc890', rimK: 0.9, k: 0.85 };
    ctx.save(); ctx.beginPath(); ctx.rect(-100, -100, W + 200, fy + 900 * s); ctx.clip(); hvFace(ctx, fx, fy, s, SS.karin, ex, Lt, t, { arms: { L: false, R: false } }); ctx.restore();
    ssBlanket(ctx, fx + 10, fy + 296 * s - ex.shoulders * 30 * s, 3000, 345 * s, Lt, t, { col: '#585c66', stripe: null, seed: 9, kx: -0.4, rim: '#8aa6ff', rimK: 0.5, breath: br });
    // the light on her: the door's blue from the left, the lamp warm and low from the right, the far side in shadow
    ssLightPass(ctx, '#323a58', [{ x: fx - 260 * s, y: fy - 60 * s, r: 420 * s, c: '#c8d4ff', a: 0.72, core: 0.35 }, { x: fx + 280 * s, y: fy + 140 * s, r: 240 * s, c: '#ffc080', a: 0.5 }]);
    const sw = ssSweep(ctx, t, 0.1, 1.5);
    ssCatch(ctx, cvEyes(fx, fy, s, SS.karin, ex), s, '#cfe0ff', 0.35 + 0.65 * clamp(1 - Math.abs(sw.x - fx) / 420) * sw.a);
    ctx.restore();
}, { post: { grade: 'rgba(40,60,130,0.2)', vig: 1.0 }, name: 'S01 her eyes: the beacon, the ring, the thump overhead, she looks to him' });
// ---------------------------------------------------------------- S02 · the rack focus (1.818 – 3.636)
// Karin in three-quarter at the right, close; the gunman at the door, out of focus. She breathes, listening; on the
// stop at 3.182 her eyes cut to him and the focus pulls from her to him: he has turned his head toward her.
shot(1.8182, 3.6364, (ctx, lt, t) => {
    const hh = ssHand(t, 3, 17), rack = smooth(span(t, 3.18, 3.42)), z = 1 + 0.04 * easeInOut(clamp(lt / 1.818), 2);
    ctx.save(); ctx.translate(540 + hh.x, 900 + hh.y); ctx.scale(z, z); ctx.translate(-540, -900);
    const turn = smooth(span(t, 3.2, 3.42)), C = cvCam({ f: 1250, cx: 380, hy: 640, X: -0.1, Y: 1.2 }); C.near = 0.6;
    cvBlurLayer(ctx, 's02bg', lerp(9, 0.3, rack), c => { ssVault(c, t, C, { ajar: 0.42 });
        ssGunmanFig(c, C, -0.05, 2.55, { x: 0.75, key: '#9ab0f0', amb: '#06080f', rim: '#b8ccff', rimK: 2.6, k: 0.42 }, t, { P: SS.gunmanBare, yaw: lerp(0.0, 0.3, turn), aim: 0.15, ex: { yaw: lerp(-0.2, 0.42, turn), lookX: lerp(-0.4, 0.85, turn), browDown: 0.45, browIn: 0.2, blink: 0 } });
        ssVaultFinish(c, t, C, {}); });
    // Karin, three-quarter, turned toward him: blurred as the focus pulls away from her
    const cut = smooth(span(t, 3.18, 3.26)), br = 0.5 + 0.4 * Math.sin(t * 7.5), s = 1.12, fx = 790, fy = 930;
    const ex = ssKarinNight(t, { yaw: -0.24, roll: -0.04, lookX: lerp(-0.25, -0.95, cut), lookY: lerp(0.25, -0.05, cut), wide: 0.25 + 0.35 * cut, browUp: 0.2 + 0.35 * cut, shoulders: 0.25 + 0.2 * cut, breath: br, blink: hxBlink(t, 71, 2.2) * (1 - cut), jaw: 0.04 + 0.04 * cut });
    const Lt = { x: -0.7, key: '#b8c8ff', amb: '#0a1024', rim: '#ffbf80', rimK: 1.0, k: 0.85 };
    cvBlurLayer(ctx, 's02fg', lerp(0.2, 7, rack), c => {
        c.save(); c.beginPath(); c.rect(0, 0, W, fy + 900 * s); c.clip(); hvFace(c, fx, fy, s, SS.karin, ex, Lt, t, { arms: { L: false, R: false } }); c.restore();
        ssBlanket(c, fx - 30, fy + 296 * s - ex.shoulders * 30 * s, 2400, 345 * s, Lt, t, { col: '#585c66', stripe: '#c86a2a', seed: 9, kx: -0.5, rim: '#8aa6ff', rimK: 0.5, breath: br });
        ssLightPass(c, '#3e4868', [{ x: fx - 240 * s, y: fy - 40 * s, r: 400 * s, c: '#c8d4ff', a: 0.6 }, { x: fx + 260 * s, y: fy + 120 * s, r: 280 * s, c: '#ffc890', a: 0.45 }, { x: fx, y: fy, r: 200 * s, c: '#8890b0', a: 0.35 }], { atop: true });
        ssCatch(c, cvEyes(fx, fy, s, SS.karin, ex), s, '#cfe0ff', 0.5); });
    ssSweep(ctx, t, 0.1, 1.2);
    ctx.restore();
}, { post: { grade: 'rgba(40,60,130,0.2)', vig: 1.0 }, name: 'S02 rack focus: she looks to him, he turns' });
// ---------------------------------------------------------------- the bank at 10 in the morning
const SS_LT_DAY = { x: -0.55, key: '#fff0dc', amb: '#6a5040', rim: '#ffe2b0', rimK: 0.8, k: 1 };
// a teller behind the counter at depth Z (a bust: the counter hides the rest), facing the customers' side
function ssTeller(ctx, C, Z, P, ex, Lt, t, o = {}) { const A = ssAt(C, o.X ?? 3.05, o.Y ?? 1.52, Z - (C.Z0 || 0)); hvFace(ctx, A.x, A.y, A.s, P, Object.assign({ yaw: -0.4, lookX: -0.5, blink: hxBlink(t, P.seed || 3, 3.3), breath: 0.3 + 0.2 * Math.sin(t * 2 + Z) }, ex), Lt, t, { arms: o.arms || { L: false, R: false } }); return A; }
// a customer standing in front of the counter, full length, turned toward it (screen right). o.pose: 'relaxed' (the
// arms down), 'counter' (the near hand resting on the counter's edge), 'paper' (an open newspaper held at the chest)
function ssCustomer(ctx, C, X, Z, P, Lt, t, o = {}) {
    const F = ssAt(C, X, 0, Z - (C.Z0 || 0)), sF = F.s, d = o.duck || 0;
    const fo = { bodyYaw: o.yaw ?? 0.5, weight: o.weight ?? 0.5, ex: Object.assign({ yaw: 0.42, lookX: 0.6, blink: hxBlink(t, (P.seed || 5) + 9, 3.0), breath: 0.3 + 0.2 * Math.sin(t * 2.1 + Z) }, o.ex || {}), hem: CV2_BODY[P.female ? 'adultFull' : 'manFull'].hip[1] + (o.hem ?? 40),
        legs: o.legs || { L: { th: 0.02 + 1.15 * d, kn: 0.04 + 1.95 * d, ab: 0.05 + 0.12 * d, fd: 0.5 }, R: { th: 0.08 + 0.75 * d, kn: 0.14 + 1.6 * d, ab: 0.02 + 0.08 * d, fa: 0.05, fd: 0.7 } } };
    if (d) { fo.ex.pitch = 0.4 * d; fo.ex.shoulders = 0.8 * d; fo.ex.browUp = 0.6 * d; fo.ex.wide = 0.5 * d; fo.ex.fearBrow = 0.5 * d; fo.ex.lookY = 0.2 * d; }
    const sL = cvFig2Socket(F.x, F.y, sF, P, fo, -1), sR = cvFig2Socket(F.x, F.y, sF, P, fo, 1), pose = o.pose || 'relaxed', sw = Math.sin(t * 1.3 + Z) * 8 * sF;
    const down = (S, sd) => ({ w: [S[0] + sd * 30 * sF + sw, S[1] + 1010 * sF], elbow: [S[0] + sd * 40 * sF, S[1] + 520 * sF], hand: { pose: 'drape', roll: 0.2, size: 0.86 } });
    fo.arms = { L: down(sL, -1), R: down(sR, 1) };
    if (pose === 'counter') { const c = ssAt(C, SS_HALL.cX - 0.05, SS_HALL.cH + 0.02, Z - 0.15 - (C.Z0 || 0)); fo.arms.R = { w: [c.x - 40 * sF, c.y - 10 * sF], elbow: [sR[0] + 140 * sF, sR[1] + 520 * sF], hand: { pose: 'flat', roll: 0.4 } }; }
    let paper = null;   // an open broadsheet held at the chest: the arms behind it, the fingers curled over its edges
    if (pose === 'paper') { const fl = Math.sin(t * 2.2 + Z * 3) * 6 * sF;
        fo.arms.L = { w: [sL[0] - 70 * sF, sL[1] + 430 * sF], elbow: [sL[0] - 150 * sF, sL[1] + 560 * sF], hand: { pose: 'hold', roll: 1.2 } }; fo.arms.R = { w: [sR[0] + 70 * sF, sR[1] + 430 * sF], elbow: [sR[0] + 150 * sF, sR[1] + 560 * sF], hand: { pose: 'hold', roll: 1.6 } };
        paper = { x0: sL[0] - 170 * sF, x1: sR[0] + 170 * sF, y0: Math.min(sL[1], sR[1]) + 110 * sF, h: 700 * sF, fl }; }
    if (pose === 'bag') fo.arms.L = { w: [sL[0] - 10 * sF, sL[1] + 900 * sF], elbow: [sL[0] - 70 * sF, sL[1] + 470 * sF], hand: { pose: 'hold', roll: 1.3 }, handFn: (c, q) => { c.save(); c.translate(q.wx, q.wy + 50); c.fillStyle = '#5a2a16'; c.beginPath(); c.roundRect(-120, 0, 240, 180, 30); c.fill(); c.fillStyle = '#c8a050'; c.fillRect(-20, 20, 40, 18); c.strokeStyle = 'rgba(20,10,4,0.55)'; c.lineWidth = 8; c.stroke(); c.beginPath(); c.moveTo(-70, 4); c.quadraticCurveTo(0, -100, 70, 4); c.stroke(); c.restore(); } };
    if (d) { const hx = (sL[0] + sR[0]) / 2, hy = Math.min(sL[1], sR[1]) - 330 * sF;   // hands over the head: the wrists meet on the crown, the elbows out
        const mixA = (a, b) => ({ w: [lerp(a.w[0], b.w[0], d), lerp(a.w[1], b.w[1], d)], elbow: [lerp(a.elbow[0], b.elbow[0], d), lerp(a.elbow[1], b.elbow[1], d)], hand: d > 0.5 ? b.hand : a.hand });
        fo.arms.L = mixA(fo.arms.L, { w: [hx - 40 * sF, hy], elbow: [sL[0] - 190 * sF, sL[1] - 60 * sF], hand: { pose: 'flat', roll: 0.8 } }); fo.arms.R = mixA(fo.arms.R, { w: [hx + 50 * sF, hy - 10 * sF], elbow: [sR[0] + 190 * sF, sR[1] - 50 * sF], hand: { pose: 'flat', roll: 0.8 } }); }
    contactShadow(ctx, F.x, F.y, 260 * sF * 2.2, 0.35);
    cvFig2(ctx, F.x, F.y, sF, P, fo, Lt, t);
    if (paper) ssHeldPaper(ctx, paper, P, Lt, sF);
    return F;
}
// the back of an open newspaper held in two hands (shot space): two leaves folded a little toward the reader along the
// crease, columns, a headline bar and a photograph; four fingertips curl over each outer edge
function ssHeldPaper(ctx, p, P, Lt, sF) {
    const { x0, x1, y0, h, fl } = p, xm = (x0 + x1) / 2, sk = P.skin || TT_SKIN.p1, sh = Lt.amb || '#6a6070';
    const leaf = (xa, xb, dy, k) => { ctx.fillStyle = col(mix('#efe8d6', sh, k)); ctx.beginPath(); ctx.moveTo(xa, y0 + dy); ctx.lineTo(xb, y0); ctx.lineTo(xb, y0 + h); ctx.lineTo(xa, y0 + h + dy * 0.6); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(60,50,40,0.35)'; ctx.lineWidth = 2; ctx.stroke();
        const L = Math.min(xa, xb), w = Math.abs(xb - xa); ctx.fillStyle = 'rgba(30,28,30,0.75)'; ctx.fillRect(L + w * 0.1, y0 + h * 0.07 + dy * 0.5, w * 0.8, h * 0.07);
        ctx.fillStyle = col(mix('#8a8478', sh, 0.2)); ctx.fillRect(L + w * (xa < xb ? 0.12 : 0.5), y0 + h * 0.2 + dy * 0.4, w * 0.38, h * 0.28);
        ctx.fillStyle = 'rgba(40,40,46,0.4)'; for (let k2 = 0; k2 < 9; k2++) for (let c = 0; c < 3; c++) { const cx = L + w * (0.1 + c * 0.28); if (k2 < 4 && (xa < xb ? c === 0 : c === 2)) continue; ctx.fillRect(cx, y0 + h * (0.22 + k2 * 0.08) + dy * 0.3, w * 0.24, Math.max(1.5, h * 0.018)); } };
    leaf(x0, xm, 26 * sF + fl, 0.28); leaf(x1, xm, 26 * sF - fl, 0.12);
    ctx.strokeStyle = 'rgba(60,50,40,0.5)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(xm, y0); ctx.lineTo(xm, y0 + h); ctx.stroke();
    for (const [x, sd, dy] of [[x0, -1, 26 * sF + fl], [x1, 1, 26 * sF - fl]]) for (let k = 0; k < 4; k++) {
        const y = y0 + dy + h * 0.32 + k * 34 * sF, fw = 40 * sF, fh = 28 * sF;
        ctx.fillStyle = lg(ctx, x - sd * fw, 0, x + sd * fw * 0.3, 0, [[0, col(sk.base)], [1, col(sk.light || sk.base)]]); ctx.beginPath(); ctx.roundRect(x - fw * (sd < 0 ? 0.3 : 0.7) + 0, y, fw, fh, fh / 2); ctx.fill();
        ctx.strokeStyle = col(sk.dark || '#6a3c2a', 0.55); ctx.lineWidth = 1.8; ctx.stroke(); }
}
// a customer walking across the hall at depth Z (screen-horizontal, dir = +1 to the right): one step per beat, the
// stance foot planted (its travel on screen equals the body's), the swing foot lifting, the arms swinging against the legs
function ssWalker70(ctx, C, X0, Z, P, Lt, t, o = {}) {
    const dir = o.dir ?? 1, v = o.v ?? 1.2, X = X0 + dir * v * (t - (o.t0 ?? 0)), zr = Z - (C.Z0 || 0); if (zr < 0.8) return;
    const F = ssAt(C, X, 0, zr), sF = F.s, by = 0.58 * dir, sxv = Math.abs(Math.sin(by * 1.15)), G = CV2_FULL[P.female ? 'adult' : 'man'];
    const step = v * BM.beat, A = Math.asin(clamp(step / 1.72 * 1030 / ((G.L1 + G.L2) * 2 * sxv), 0, 0.9));
    const ph = (t - (o.t0 ?? 0)) / BM.beat * 0.5 + (o.ph || 0), leg = sd => { let c = ((ph + (sd > 0 ? 0.5 : 0)) % 1 + 1) % 1, th, kn;
        if (c < 0.5) { const u = c / 0.5; th = lerp(A, -A, u); kn = 0.06 + 0.06 * Math.sin(u * Math.PI); }
        else { const u = (c - 0.5) / 0.5, e = 0.5 - 0.5 * Math.cos(u * Math.PI); th = lerp(-A, A, e); kn = 0.1 + 0.62 * Math.sin(u * Math.PI); }
        return { th, kn, ab: 0.03, fa: c >= 0.5 ? 0.25 * Math.sin((c - 0.5) / 0.5 * Math.PI) : 0, fd: dir * 0.85 }; };
    const bob = Math.abs(Math.cos(ph * TAU)) * 10 * sF, sw = Math.sin(ph * TAU);
    const fo = { bodyYaw: by, weight: 0.15 * sw, ex: Object.assign({ yaw: 0.45 * dir, lookX: 0.4 * dir, blink: hxBlink(t, (P.seed || 5) + 3, 2.8), breath: 0.4 }, o.ex || {}), hem: CV2_BODY[P.female ? 'adultFull' : 'manFull'].hip[1] + 40,
        legs: dir > 0 ? { L: leg(-1), R: leg(1) } : { L: leg(1), R: leg(-1) } };
    const sL = cvFig2Socket(F.x, F.y, sF, P, fo, -1), sR = cvFig2Socket(F.x, F.y, sF, P, fo, 1);
    const arm = (S, sd, k) => ({ w: [S[0] + sd * 20 * sF + dir * k * 210 * sF, S[1] + 980 * sF - Math.abs(k) * 60 * sF], elbow: [S[0] + sd * 30 * sF + dir * k * 90 * sF, S[1] + 510 * sF], hand: { pose: 'drape', roll: 0.2, size: 0.86 } });
    fo.arms = { L: arm(sL, -1, -sw), R: arm(sR, 1, sw) };
    if (o.bag) fo.arms.R = { w: [sR[0] + 20 * sF, sR[1] + 960 * sF], elbow: [sR[0] + 40 * sF, sR[1] + 500 * sF], hand: { pose: 'hold', roll: 1.4 }, handFn: (c, q) => { c.save(); c.translate(q.wx, q.wy + 60); c.fillStyle = o.bag; c.beginPath(); c.roundRect(-110, 0, 220, 170, 26); c.fill(); c.strokeStyle = 'rgba(20,10,4,0.5)'; c.lineWidth = 8; c.stroke(); c.beginPath(); c.moveTo(-60, 4); c.quadraticCurveTo(0, -90, 60, 4); c.stroke(); c.restore(); } };
    contactShadow(ctx, F.x, F.y, 250 * sF * 2.2, 0.3);
    cvFig2(ctx, F.x, F.y - bob, sF, P, fo, Lt, t); return F;
}
// the hall people: tellers and customers (fixed seeds: the same people in every shot of the hall)
const SS_HALL_PPL = { c6: ssPerson70(7307, { female: false }), c7: ssPerson70(7308, { female: true }), c1: ssPerson70(7301, { female: true }), c2: ssPerson70(7302, { female: false }), c3: ssPerson70(7303, { female: true }), c4: ssPerson70(7304, { female: false }), c5: ssPerson70(7305, { female: true }), fg: ssPerson70(7306, { female: true, over: { top: 'knit70', knitCol: '#c8902c', legs: '#5a3a22', hair: 'feather70', hairCol: '#6a4426', hairHi: '#c89a62', hairLo: '#3a2210' } }) };
function ssHallScene(ctx, t, C, o = {}) {
    ssHall(ctx, t, C, o);
    const Lt = o.Lt || SS_LT_DAY;
    // the tellers, far to near
    const T = [[11.1, SS.elin, { lookX: -0.7 }], [8.5, SS.maj, { lookX: -0.4, lookY: 0.4 }], [5.9, SS.sven, { lookX: -0.6 }], [3.3, SS.karin, Object.assign({}, CVX.smile, { lookX: -0.7, yaw: -0.42 })]];
    for (const [z, P, ex] of T) if (z - (C.Z0 || 0) > 0.8) ssTeller(ctx, C, z, P, Object.assign({}, ex, (o.tellerEx && o.tellerEx(z)) || {}), Lt, t, { Y: 1.52 - (o.tellerDuck ? o.tellerDuck(z) : 0) });
    ssCounter(ctx, t, C, o);
    // the customers at the windows and in the queue, far to near
    const Q = [[1.25, 11.3, SS_HALL_PPL.c5, { pose: 'counter' }], [0.55, 10.2, SS_HALL_PPL.c4, { yaw: 0.3, pose: 'paper', ex: { yaw: 0.3, lookX: 0.3, lookY: 0.4, pitch: 0.1 } }], [1.3, 8.7, SS_HALL_PPL.c3, { pose: 'counter' }], [0.7, 7.4, SS_HALL_PPL.c6, { yaw: 0.35 }], [1.25, 6.1, SS_HALL_PPL.c2, { pose: 'counter' }], [1.3, 3.55, SS_HALL_PPL.c1, { pose: 'counter' }]];
    for (const [x, z, P, oo] of Q) if (z - (C.Z0 || 0) > 1.0) ssCustomer(ctx, C, x, z, P, Lt, t, Object.assign({}, oo || {}, { duck: o.duck ? o.duck(z) : 0 }));
}
// ---------------------------------------------------------------- S05 · the hall, wide (7.273 – 9.091)
// A slow dolly in along the queue: a woman in a mustard knit close in the foreground waiting her turn (she glances at
// the clock on the beat), the customers' desk with the calendar on 23 AUGUSTI, a man crossing the hall with a
// briefcase, the queue at the four windows, the tellers behind the glass; the morning sun in long shafts.
shot(7.2727, 9.0909, (ctx, lt, t) => {
    const hh = ssHand(t, 2, 41), u = easeInOut(clamp(lt / 1.818), 2);
    const C = { f: 780, cx: 500 + hh.x, hy: 880 + hh.y, X: lerp(-0.62, -0.42, u), Y: 1.15, Z0: lerp(-1.2, -0.85, u) };
    ssHallScene(ctx, t, C, {});
    // mid-ground: the writing desk by the window with a rubber plant; a woman crossing with her bag
    ssPlant(ctx, C, -3.75, 6.0, t, { h: 1.7, seed: 4 });
    ssWritingDesk(ctx, t, C, -3.35, -2.05, 4.3, 5.0, SS_LT_DAY);
    ssWalker70(ctx, C, -3.2, 6.4, SS_HALL_PPL.c7, SS_LT_DAY, t, { dir: 1, v: 1.05, t0: 7.2727, bag: '#7a2a1a' });
    ssPlant(ctx, C, -2.2, 2.2, t, { h: 1.55, seed: 9, stems: 4 });
    // the foreground: she waits in the queue, close to the lens; on the beat at 8.18 she glances back at the doors
    const g = smooth(span(t, 8.1, 8.32)) * (1 - smooth(span(t, 8.75, 8.95)));
    ssStanchions(ctx, C, [[0.15, 1.9], [0.15, 3.3], [0.15, 4.7]], t);
    ssCustomer(ctx, C, -0.5, 0.45, SS_HALL_PPL.fg, SS_LT_DAY, t, { yaw: 0.5, pose: 'bag', ex: Object.assign({}, CVX.smile, { yaw: lerp(0.45, -0.25, g), lookX: lerp(0.55, -0.6, g), lookY: lerp(0.1, -0.1, g) }) });
    // the near posts of the queue barrier, out of focus across the bottom of the frame
    cvBlurLayer(ctx, 's05fg', 9, c => ssStanchions(c, C, [[0.15, -0.55], [0.15, 0.7], [0.15, 1.9]], t));
    ssHallFinish(ctx, t, C, {});
}, { post: { grade: 'rgba(150,110,60,0.14)', vig: 0.8 }, name: 'S05 the hall, wide: the morning' });
// scaffold for the rest
// ---------------------------------------------------------------- S04 · Norrmalmstorg, the morning (5.455 – 7.273)
// The cut from the night vault to the morning of 23 August: the square in the low sun, the Kreditbanken building
// closing the street; the traffic of 1973 crossing (right-hand since 1967), a bus, people on the zebra and on the
// square, pigeons; a man reading his paper by the café's table, a planter and a bicycle at the kerb; a woman with a
// shopping bag passes close to the lens, then a man the other way. The camera (waist height) drifts right and settles.
const SS_LT_ST = { x: 0.6, key: '#fff0d4', amb: '#6a6070', rim: '#ffe2b0', rimK: 1.0, k: 1 };
const SS_ST_PPL = [7401, 7402, 7403, 7404, 7405, 7406, 7407, 7408].map((sd, i) => ssPerson70(sd, { female: i % 2 === 0 }));
shot(5.4545, 7.2727, (ctx, lt, t) => {
    const hh = ssHand(t, 2, 37), u = easeInOut(clamp(lt / 1.818), 2), d = t - 5.4545;
    const C = cvCam({ f: 820, cx: 540 + hh.x, hy: 1000 + hh.y, X: lerp(-1.25, -0.8, u), Y: lerp(1.45, 1.3, u) });
    const ex = [];
    const car = (X, Z, dir, c) => ex.push({ z: Z, f: () => { const p = cvP(C, X, 0, Z); ssCar70(ctx, p[0], p[1], C.f / Z, dir, { col: c, roll: X }); } });
    car(-22 + d * 10, 4.6, 1, '#c8782a'); car(-9 + d * 10, 4.6, 1, '#6a7a3a'); car(30 - d * 9, 7.3, -1, '#8aa8c8'); car(-1 - d * 9, 7.3, -1, '#7a2a24');
    ex.push({ z: 27, f: () => { const p = cvP(C, 24 - d * 5, 0, 27); ssBus70(ctx, p[0], p[1], C.f / 27, -1, {}); } });
    // people: on the zebra, on the square, on the far sidewalk; the seeds fixed
    const walk = (X0, Z, P, dir, v, o) => ex.push({ z: Z, f: () => ssWalker70(ctx, C, X0, Z, P, SS_LT_ST, t, Object.assign({ dir, v, t0: 5.4545 }, o || {})) });
    walk(-4.4, 9.3, SS_ST_PPL[1], 1, 1.25); walk(1.4, 9.7, SS_ST_PPL[2], -1, 1.1, { bag: '#3a2a1a' });
    walk(4.5, 11.5, SS_ST_PPL[3], 1, 1.0); walk(11, 12.5, SS_ST_PPL[4], -1, 1.15, { bag: '#c8902c' }); walk(7, 20, SS_ST_PPL[5], 1, 1.0); walk(-7.2, 14, SS_ST_PPL[6], 1, 1.1); walk(9.5, 16, SS_ST_PPL[7], -1, 0.9);
    for (let k = 0; k < 6; k++) { const Z = 10.5 + k * 0.6, X = 3.6 + (k % 3) * 0.8; ex.push({ z: Z, f: () => { const p = cvP(C, X, 0, Z); cvPigeon(ctx, p[0], p[1], C.f / Z * 0.0045, t, 31 + k, { shade: '#5a5a78' }); } }); }
    // on the near sidewalk: a man reading his paper by the postbox; she passes close to the lens
    ex.push({ z: 2.95, f: () => ssCustomer(ctx, C, -2.45, 2.95, SS_ST_PPL[5], SS_LT_ST, t, { yaw: 0.3, pose: 'paper', ex: { yaw: 0.2, lookY: 0.45, lookX: 0.2, pitch: 0.12 } }) });
    // the café's table and board at the corner; a planter and a bicycle by the kerb on the right
    ex.push({ z: 2.35, f: () => ssCafeTable(ctx, C, -2.0, 2.35, t, SS_LT_ST) });
    ex.push({ z: 3.0, f: () => ssMenuBoard(ctx, C, -0.55, 3.0, SS_LT_ST) });
    ex.push({ z: 2.6, f: () => ssPlanter(ctx, C, 0.3, 2.6, t, SS_LT_ST, { seed: 5 }) });
    ex.push({ z: 3.05, f: () => ssBike70(ctx, C, 0.55, 3.05, SS_LT_ST, { col: '#2a6a5a', dir: -1, flowers: true }) });
    ex.push({ z: 3.3, f: () => ssMorningShadows(ctx, C, t) });
    ssSquare(ctx, t, C, { extra: ex });
    if (d < 1.3) cvBlurLayer(ctx, 's04fg', 9, c => ssWalker70(c, C, -2.2, 1.6, SS_ST_PPL[0], SS_LT_ST, t, { dir: 1, v: 1.4, t0: 5.4545, bag: '#8a2a1a' }));
    if (d > 0.85) cvBlurLayer(ctx, 's04fg2', 8, c => ssWalker70(c, C, 0.95, 1.75, SS_ST_PPL[7], SS_LT_ST, t, { dir: -1, v: 1.35, t0: 6.3, bag: '#2a2218' }));
    ssMotes(ctx, t, 0, 0, W, H, 40, '#fff2d8', 0.25, 37, { rise: 0.1 });
}, { post: { grade: 'rgba(170,130,70,0.1)', vig: 0.75 }, name: 'S04 Norrmalmstorg, the morning of 23 August 1973' });
