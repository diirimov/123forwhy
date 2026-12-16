// ============================================================================ V4 helpers (this file only)
// E11 gives its last beat to E12, so the crown has time to be taken off, carried and set down in one continuous shot
const PV4B_T = { crown: PE_T.crown - BM.beat };
const pv4bSt = (t, a, b) => smooth(clamp((t - a) / (b - a)));
const pv4bLin = (t, a, b) => clamp((t - a) / (b - a));
// a damped spring kick starting at t0 (for hair, collars, a settling head): 0 before, rings and dies after
function pv4bRing(t, t0, f = 9, d = 5) { const x = t - t0; return x < 0 ? 0 : Math.sin(x * f) * Math.exp(-x * d); }
// a point of a figure's torso space -> the layer's coordinates (what peFig drew under the camera)
function pv4bW(res, p) { return st2Pt(res.f, p[0], p[1]); }
function pv4bInv(res, X, Y) { return st2Inv(res.f, X, Y); }
// draw in a figure's own torso space (after peFig), under the same camera
function pv4bOn(ctx, cam, res, fn) { layer(ctx, cam, 1, () => { const F = res.f; ctx.save(); ctx.translate(F.x, F.y); ctx.rotate(F.lean || 0); ctx.scale(F.s, F.s); fn(ctx); ctx.restore(); }); }
// the paper crown: one size everywhere (a child's crown: it is small on him). (x, y) = the middle of its base band
const PV4B_CROWN_S = 0.95;
function pv4bCrown(ctx, cam, x, y, rot, t, s = PV4B_CROWN_S, Lt = PT_LT.party) { layer(ctx, cam, 1, () => peCrownAt(ctx, x, y, s, rot, Lt, t)); }
// where the crown sits: on her head and on his (layer coordinates), following the head's roll, pitch and bob
function pv4bCrownOnMia(M, ex) { const p = peFacePt(M, PE_MIA0, ex, 10 + (ex.yaw || 0) * 30, -262); return pv4bW(M, p); }
function pv4bCrownOnDad(D, ex) { const p = peFacePt(D, PT_DAD, ex, 4 + (ex.yaw || 0) * 30, -236); return pv4bW(D, p); }
// the crown worn by him in a shot (drawn after his body pass): a little crooked, it rides the head
function pv4bDadCrown(ctx, cam, D, ex, t, o = {}) { const c = pv4bCrownOnDad(D, ex), k = D.f.s / 1.05; pv4bCrown(ctx, cam, c[0] + (o.dx || 0), c[1] + (o.dy || 0), 0.1 + (ex.roll || 0) + (D.f.lean || 0) + (o.rot || 0), t, PV4B_CROWN_S * k, o.Lt); return c; }
// ---------------------------------------------------------------- Mia's hand (ONE painter for every 2D hand of hers in this
// section): a seven-year-old's hand seen from the back or the palm. A nearly square palm, four short plump fingers with
// round tips (about 0.75 of the palm), a short thick thumb; no joint stripes, no tendons: three soft knuckle dimples and
// one short crease per finger when it is bent. Her face's skin and warm shading.
//   o = { x, y: the wrist; ang: wrist -> fingertips; s; flip: thumb on the +y side; curl: 0..1 or [4] (0 flat, 1 a fist:
//         the fingers fold toward the lens, so they shorten); hook: in-plane bend of the fingertips (rad, toward the thumb
//         side); thumb: 0 lying along the palm .. 1 out; spread; part: 'all' | 'base' (wrist, palm, thumb) | 'fingers';
//         lit: -1 | 1 which edge takes the light; dim: 0..1 darker (a hand in shade) }
// Length wrist -> middle fingertip = 124 * s (flat).
const PV4B_PAW = { L: [45, 52, 48, 37], r: [10.6, 11, 10.6, 9.4], by: [-25, -8.5, 8.5, 24], bx: [66, 70, 68, 62] };
function pv4bPaw(ctx, o) {
    const S0 = o.skin || PT_SKIN_KID, dm = o.dim || 0, dc = o.dimCol || '#8a4a1c', S = dm ? { base: ttHex(mix(S0.base, dc, dm)), dark: ttHex(mix(S0.dark, dc, dm * 0.6)), light: ttHex(mix(S0.light, dc, dm)), lip: S0.lip } : S0, part = o.part || 'all', cu = Array.isArray(o.curl) ? o.curl : [0, 1, 2, 3].map(() => o.curl || 0), sp = o.spread ?? 0, th = o.thumb ?? 0.35, hook = o.hook || 0;
    const base = [], fing = [], creases = [], tips = [], fl = o.fl || 1;
    base.push([-4, 0, 24, 20, 0, 28], [20, 0, 30, 50, 0, 33], [48, -6, 26, 58, -9, 22], [48, 8, 26, 56, 10, 21]);
    { const a1 = -lerp(0.3, 1.05, th), a2 = a1 + lerp(0.22, 0.3, th), b = [20, -24], m = [b[0] + Math.cos(a1) * 25, b[1] + Math.sin(a1) * 25], e = [m[0] + Math.cos(a2) * 19, m[1] + Math.sin(a2) * 19];
      if (!o.noThumb) base.push([b[0], b[1], 14, m[0], m[1], 12], [m[0], m[1], 12, e[0], e[1], 10.4]); tips.push(e); }
    for (let i = 0; i < 4; i++) { const c = clamp(cu[i]), L = PV4B_PAW.L[i] * fl, r = PV4B_PAW.r[i], a = (PV4B_PAW.by[i] / 30) * (0.07 + 0.16 * sp) , l1 = L * 0.5 * Math.cos(c * 1.15), l2 = L * 0.5 * Math.cos(Math.min(1.5, c * 1.9)) * (c > 0.8 ? 0.3 : 1);
        const b = [PV4B_PAW.bx[i], PV4B_PAW.by[i] * (1 + 0.12 * sp)], m = [b[0] + Math.cos(a) * l1, b[1] + Math.sin(a) * l1], a2 = a - hook * (0.6 + 0.4 * c), e = [m[0] + Math.cos(a2) * Math.max(2, l2), m[1] + Math.sin(a2) * Math.max(2, l2)];
        fing.push([b[0] - 6, b[1], r, m[0], m[1], r, i], [m[0], m[1], r, e[0], e[1], r * 0.93, i]); if (c > 0.3) creases.push([m, a, r, clamp((c - 0.3) / 0.4)]); tips.push(e); }
    ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(o.ang || 0); ctx.scale(o.s || 1, (o.s || 1) * (o.sy || 1) * (o.flip ? -1 : 1));
    const caps = (part === 'fingers' ? [] : base).concat(part === 'base' ? [] : fing), lit = o.lit ?? -1, ink = ST2_INK;
    ctx.fillStyle = ink; for (const q of caps) { b5Cap(ctx, q[0], q[1], q[2], q[3], q[4], q[5], 2.6); ctx.fill(); }
    const dk = ttHex(mix(S.base, S.dark, 0.3)), g = lg(ctx, 0, -40 * lit * -1, 0, 40 * lit * -1, [[0, dk], [0.42, S.base], [0.8, ttHex(mix(S.base, S.light, 0.6))], [1, S.light]]);
    ctx.fillStyle = g; for (const q of caps) { b5Cap(ctx, q[0], q[1], q[2], q[3], q[4], q[5]); ctx.fill(); }
    ctx.lineCap = 'round';
    if (part !== 'base') {
        // where two fingers lie together: a thin warm line between them, fading toward the knuckles
        for (let i = 0; i < 3; i++) { const A = fing[i * 2], B = fing[i * 2 + 2], A2 = fing[i * 2 + 1], B2 = fing[i * 2 + 3], p0 = [(A[0] + B[0]) / 2 + 10, (A[1] + B[1]) / 2], p1 = [(A[3] + B[3]) / 2, (A[4] + B[4]) / 2], sh = Math.hypot(A2[3] - A[0], A2[4] - A[1]) < Math.hypot(B2[3] - B[0], B2[4] - B[1]) ? A2 : B2, p2 = [(A2[3] + B2[3]) / 2 * 0.5 + sh[3] * 0.5 - 4, (A2[4] + B2[4]) / 2];
            ctx.strokeStyle = col(mix(S.base, S.dark, 0.62), 0.8); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.quadraticCurveTo(p1[0], p1[1], p2[0], p2[1]); ctx.stroke(); }
        for (const [m, a, r, k] of creases) { ctx.strokeStyle = col(mix(S.base, S.dark, 0.55), 0.55 * k); ctx.lineWidth = 1.8; ctx.beginPath(); ctx.arc(m[0] - r * 0.9, m[1], r * 1.15, a - 0.55, a + 0.55); ctx.stroke(); }
        // soft knuckle dimples and a little warmth in the fingertips
        for (let i = 0; i < 4; i++) { ctx.fillStyle = col(mix(S.base, S.dark, 0.5), 0.2); ctx.beginPath(); ctx.ellipse(PV4B_PAW.bx[i] - 3, PV4B_PAW.by[i], 3.2, 4.2, 0, 0, TAU); ctx.fill(); }
        for (let i = 1; i < tips.length; i++) { const e = tips[i]; ctx.fillStyle = col(S.lip, 0.16); ctx.beginPath(); ctx.arc(e[0] - 1, e[1], 6.5, 0, TAU); ctx.fill(); }
    }
    if (part !== 'fingers' && !o.noThumb) { ctx.strokeStyle = col(mix(S.base, S.dark, 0.5), 0.45); ctx.lineWidth = 1.8; ctx.beginPath(); ctx.arc(22, -22, 15, 0.5, 1.7); ctx.stroke(); }     // the fold at the thumb's root
    ctx.restore();
    return { len: 124 * (o.s || 1) };
}
const PV4B_PAW_S = 0.94;      // 116 torso units wrist -> middle fingertip: 0.4 of her face height
// Mia's arm: a child's proportions (shorter bones, a small hand). The KNUCKLES go to the layer point `grip`; the hand lies
// along the line from her shoulder, so the wrist stops a palm short of it. The elbow is given explicitly: hanging-side
// solution while the hand is below the shoulder, outward-and-up solution when it is raised, blended in between (the
// elbow swings toward the lens on the way: a foreshortened arm, never a flip)
const PV4B_KID = { l1: 262, l2: 244, hs: 0.66 };
function pv4bArmTo(M, side, grip, o = {}) {
    const j = side < 0 ? M.G.L.joint : M.G.R.joint, g = pv4bInv(M, grip[0], grip[1]), hs = o.hs ?? PV4B_KID.hs, hl = o.palm ?? 62;
    let ux = g[0] - j[0], uy = g[1] - j[1]; const d = Math.hypot(ux, uy) || 1, tn = o.turn || 0, c = Math.cos(tn), s_ = Math.sin(tn); ux /= d; uy /= d; [ux, uy] = [ux * c - uy * s_, ux * s_ + uy * c];
    const w = [g[0] - ux * hl, g[1] - uy * hl], l1 = o.l1 ?? PV4B_KID.l1, l2 = o.l2 ?? PV4B_KID.l2;
    const A = st2Ik(j[0], j[1], w[0], w[1], l1, l2, -side), B = st2Ik(j[0], j[1], w[0], w[1], l1, l2, side), kA = smooth(clamp((j[1] + 60 - w[1]) / 240)), k = o.upMix ? lerp(kA, o.upMix[0], o.upMix[1]) : (o.up ?? kA);
    const arm = { hand: [A.wx, A.wy], elbow: [lerp(A.ex, B.ex, k), lerp(A.ey, B.ey, k)], ang: Math.atan2(uy, ux) + (o.dAng || 0), hs };
    for (const n of ['behind', 'tremor', 'noCap', 'sleeve']) if (o[n] !== undefined) arm[n] = o[n];
    // her hand: the child's hand painter at the wrist (o.paw = its pose; o.pawPart = 'fingers' when the palm and thumb were
    // already drawn behind something she holds), on a short bare wrist out of the cuff
    const paw = Object.assign({ s: PV4B_PAW_S }, o.paw || {}); arm.paw = paw; arm.bareWrist = false; if (arm.sleeve === undefined) arm.sleeve = PE_MIA_SLEEVE;
    arm.custom = (c, g, jx, jy) => { const S = PT_SKIN_KID, x0 = g.wx - Math.cos(g.fa) * 34, y0 = g.wy - Math.sin(g.fa) * 34;
        if (o.pawPart !== 'fingers') { c.fillStyle = ST2_INK; b5Cap(c, x0, y0, 21, g.wx + jx, g.wy + jy, 22, 2.6); c.fill(); c.fillStyle = ttHex(mix(S.base, S.dark, 0.12 + 0.5 * (paw.dim || 0))); b5Cap(c, x0, y0, 21, g.wx + jx, g.wy + jy, 22); c.fill(); }
        pv4bPaw(c, Object.assign({ x: g.wx + jx, y: g.wy + jy, ang: arm.ang }, paw, o.pawPart ? { part: o.pawPart } : {})); };
    return arm;
}
// the two-shot of the ending (same set-up as peTwoShot) with hooks between the passes:
//   o.mid(D, M): after both bodies, before the arms; o.miaArms(D, M): figure options of her 'arms' pass
function pv4bTwoShot(ctx, cam, t, o) {
    pv3PartyBg(ctx, cam, t, o.key, { warm: 1, blur: o.blur ?? 5, depth: 0.45, dx: 40, dy: 120, sc: 1.35, room: { guests: [0, 1, 2, 3] } });
    layer(ctx, cam, 0.9, () => peChairBack(ctx, o.mx - 60, 1020, 1.05));
    const df = Object.assign({ Lt: PT_LT.party, t, cx: 760, cy: 780, s: 1.05, twist: -0.36, lean: -0.03, breathK: 1, armL: null, armR: null }, o.dad);
    const mf = Object.assign({ P: PE_MIA0, Lt: PT_LT.partyR, t, cx: o.mx, cy: 820, s: 0.95, twist: 0.36, lean: 0.06, breathK: 1.1, armL: null, armR: null }, o.mia);
    const D = peFig(ctx, cam, Object.assign({}, df, { pass: 'body' }));
    const M = peFig(ctx, cam, Object.assign({}, mf, { pass: 'body' }));
    if (o.mid) o.mid(D, M);
    if (o.miaArms) { const a = o.miaArms(D, M); peFig(ctx, cam, Object.assign({}, mf, a, { pass: 'arms' })); }
    if (o.top) o.top(D, M);
    soft(ctx, o.key + 'fg', 4, x => layer(x, cam, 1.2, () => { x.save(); x.translate(0, 360); ptTable(x, t, { warm: 1, lit: 7, cakeX: 140 }); x.restore(); }));
    bd2Light(ctx, '#e0c8b0', [{ x: 200, y: 1500, r: 1300, c: '#ffb060', k: 0.55 * bd2Flick(t, 3, 1) }, { x: 620, y: 560, r: 700, c: '#ffd8b0', k: 0.1 }], { bloom: false });
    glow(ctx, 160, 1560, 700, '#ffb060', 0.22 * bd2Flick(t, 3, 1));
    return { D, M };
}

// ============================================================================ E11: their hands. His opens and takes hers; the band; the other hand still shakes
shot(PE_T.hold, PV4B_T.crown, (ctx, lt, t, dur) => {
    const u = lt / dur, warm = 1, cam = stCam([[0, { x: -470, y: 150, z: 1.28, r: 0 }], [dur, { x: -450, y: 140, z: 1.36, r: 0 }]], lt, t, 0.002);
    pv3PartyBg(ctx, cam, t, 'pe11bg', { warm, blur: 7, depth: 0.5, dy: -300, room: { guests: [0, 1, 2] } });
    const open = peSt(lt, 0.0, 0.72), grip = peSt(lt, 0.62, 1.2);
    layer(ctx, cam, 1, () => {
        ptPovTable(ctx, t, { warm, far: 560, plateDx: 2000, edge: 2600 });
        const V = azbView(pwR3Cam());
        const { Sd } = peDadFist(V, t, lerp(0.42, 0.08, open), (0.55 - 0.35 * u) * (0.5 + 1.2 * pv3hTrem(t)));
        const pc = V.P([14, 0, 8]); ctx.save(); ctx.translate(pc[0], pc[1]); ctx.scale(1, 0.62); ptBalloonScrap(ctx, 0, 0, 1.2 * pc[3] / V.s); ctx.restore();
        peDadHand(ctx, V, Sd, t, 0.25, 0);
        // her hand slides from the back of his hand down between his fingers; his fingers close a little round it
        const K = Sd.PL.m([6.2, 0, 2.4]), a = h3.add(K, [6.2, 1.2, 0.6]), b = h3.add(K, [9.5, 0.8, 1.6]), W0 = h3.lerp(a, b, open);
        peMiaHand(ctx, V, W0, { flex: lerp(0.42, 0.62, grip), ext: lerp(-0.35, -0.2, open), yaw: lerp(-0.1, 0.1, open), roll: 0.05, elbow: h3.add(W0, [44, 16, -12]), shadow: false });
    });
    bd2Light(ctx, '#c8a888', [{ x: 420, y: 430, r: 1300, c: '#ffc078', k: 0.7 * bd2Flick(t, 5, 0.7) }, { x: 700, y: 1000, r: 800, c: '#ffd8b0', k: 0.3 }], { bloom: false });
}, { post: { grade: t => peGrade(t, 0.24), vig: 0.92, grain: 0.07, bloom: 0.12 }, name: 'E11 their hands; the wristband; his other hand still trembles' });

// ============================================================================ E12: she takes off her crown, stretches up and sets it on his head;
// he lowers his head to help; she nudges it straight; he looks up at it, then at her: a small tired smile
//   0.00-0.30 both her hands go up to her crown (she glances up at it)     0.30-0.55 it lifts off; her hair springs back
//   0.50-1.05 she rises on her knees and leans to him, carrying it over; he sees it coming and lowers his head
//   1.05-1.20 it lands on his hair, crooked     1.25-1.50 her near hand nudges it straight; the far hand has let go
//   1.50-1.95 her hands come away, she sinks back; his head comes up, eyes up to the crown, then to her
//   1.90-2.31 the smile (small, one-sided, tired) and a breath of a laugh through the nose
const PE_E12_DAD = [[0, { browUp: 0.5, browIn: 0.2, smile: 0.2, cheek: 0.16, lookX: -0.45, lookY: 0.1, yaw: -0.26, pitch: 0.0, roll: -0.02, tear: 0.45, stream: 0.5, squint: 0.12, asym: 0.2 }],
    [0.5, { lookY: -0.38, lookX: -0.5, browUp: 0.72, browIn: 0.1 }, { shape: 'snap' }],
    [0.78, { lookY: -0.5, lookX: -0.36, browUp: 0.85, jaw: 0.05, smile: 0.16 }, { shape: 'ease' }],
    [1.08, { lookY: 0.3, lookX: -0.3, pitch: 0.2, browUp: 0.5, open: 0.8, jaw: 0.0, roll: -0.06, yaw: -0.3 }, { shape: 'ease' }],
    [1.5, { lookY: 0.3, pitch: 0.2, press: 0.2, smile: 0.2 }],
    [1.82, { lookY: -0.6, lookX: -0.12, pitch: -0.02, browUp: 0.95, browIn: 0.0, open: 1.08, roll: -0.02, yaw: -0.22, press: 0 }, { shape: 'settle' }],
    [2.0, { lookY: -0.02, lookX: -0.52, browUp: 0.55, browIn: 0.14, smile: 0.4, cheek: 0.36, squint: 0.3, open: 1, asym: 0.34, roll: -0.07, yaw: -0.3, pitch: 0.05 }, { shape: 'ease' }],
    [2.14, { nostril: 0.6, squint: 0.42, smile: 0.46, cheek: 0.44 }], [2.31, { nostril: 0.1, squint: 0.32, smile: 0.42 }]];
const PE_E12_MIA = [[0, { browUp: 0.6, smile: 0.4, cheek: 0.3, lookX: 0.5, lookY: -0.22, yaw: 0.24, pitch: -0.08, press: 0.2, roll: 0.02 }],
    [0.14, { browUp: 0.8, lookX: 0.1, lookY: -0.6, yaw: 0.2 }, { shape: 'snap' }],     // from his face up to her own crown: the idea
    [0.34, { lookX: 0.1, lookY: -0.6, pitch: 0.06, press: 0.35 }], [0.6, { lookX: 0.5, lookY: -0.3, yaw: 0.34, pitch: -0.12, smile: 0.5, press: 0.1, browUp: 0.9 }, { shape: 'snap' }],
    [1.05, { lookY: -0.6, lookX: 0.5, pitch: -0.16, press: 0.4, browIn: 0.2, browUp: 0.95, smile: 0.25, jaw: 0.0, roll: -0.1, yaw: 0.4, open: 1.16 }, { shape: 'ease' }],
    [1.3, { press: 0.55, squint: 0.1 }], [1.56, { press: 0, smile: 0.9, cheek: 0.7, squint: 0.3, jaw: 0.12, browIn: 0, browUp: 0.85, lookY: -0.5, roll: -0.02, open: 1 }, { shape: 'snap' }],
    [1.95, { pitch: -0.08, lookY: -0.3, jaw: 0.05, roll: 0.08, smile: 0.8, squint: 0.24 }, { shape: 'settle' }]];
shot(PV4B_T.crown, PE_T.wide, (ctx, lt, t, dur) => {
    const cam = stCam([[0, { x: 26, y: -150, z: 1.16, r: 0 }], [1.1, { x: 40, y: -176, z: 1.2, r: 0.002 }], [dur, { x: 44, y: -164, z: 1.25, r: 0.003 }]], lt, t, 0.003);
    const upL = easeOut(pv4bLin(lt, -0.5, 0.12), 2), upR = easeOut(pv4bLin(lt, -0.44, 0.18), 2), lift = pv4bSt(lt, 0.32, 0.56), carry = easeInOut(pv4bLin(lt, 0.52, 1.06), 2), set = easeInOut(pv4bLin(lt, 1.04, 1.2), 2);
    const slide = pv4bSt(lt, 0.5, 0.84), nudge = easeInOut(pv4bLin(lt, 1.27, 1.47), 2), offL = pv4bLin(lt, 0.5, 1.0), offR = pv4bSt(lt, 1.52, 1.95);
    const rise = easeInOut(pv4bLin(lt, 0.46, 1.02), 2) * (1 - pv4bSt(lt, 1.56, 2.1)), dip = pv4bSt(lt, 0.7, 1.08) * (1 - easeInOut(pv4bLin(lt, 1.5, 1.84), 2));
    const land = pv4bRing(lt, 1.18, 16, 7), laugh = pv4bRing(lt, 2.02, 15, 5.5), spring = pv4bRing(lt, 0.42, 17, 5);
    const exD = peEx(PE_E12_DAD, lt, [0.28, 1.62]), exM = peEx(PE_E12_MIA, lt, [0.4, 1.74]);
    exD.bob = 0.2 * land + 0.14 * Math.max(0, laugh); exD.hairLag = 0.3 * land;
    exM.bob = -0.25 * spring; exM.hairLag = 0.9 * spring + 0.5 * pv4bRing(lt, 1.0, 12, 5) - 0.3 * rise;
    let C = [0, 0], rot = 0, ARMS = null; const Cs = PV4B_CROWN_S;
    pv4bTwoShot(ctx, cam, t, { key: 'pe12', mx: 292, blur: 5,
        dad: { P: PT_DAD, ex: exD, breath: 0.5 + 0.2 * Math.sin(lt * 2.6) - 0.35 * Math.max(0, laugh), breathK: 1.4, shrugL: 0.05 + 0.1 * dip + 0.16 * Math.max(0, laugh), shrugR: 0.04 + 0.06 * dip + 0.13 * Math.max(0, laugh), lean: -0.03 - 0.05 * dip - 0.012 * land, head: { dx: -4 * dip, dy: 46 * dip + 6 * land }, cx: 760 + 16 * dip, cy: 780 + 18 * dip },
        mia: { ex: exM, cx: 292 - 30 * rise, cy: 820 - 84 * rise + 5 * land, lean: 0.05 + 0.03 * rise, twist: 0.36 + 0.14 * rise, breath: 0.4 + 0.4 * rise, breathK: 1.3, shrugL: 0.5 * upL * (1 - offL), shrugR: 0.5 * upR * (1 - offR) + 0.25 * rise, head: { dy: -14 * rise, dx: -22 * rise } },
        mid: (D, M) => {
            // the crown: on her head -> lifted -> carried in an arc -> down onto his hair (crooked, slipping toward her) -> nudged straight; then it rides his head
            const a = pv4bCrownOnMia(M, exM), b = pv4bCrownOnDad(D, exD), a1 = [a[0], a[1] - 34 * lift], b0 = [b[0] - 40, b[1] - 44], fin = 0.1 + (exD.roll || 0) + (D.f.lean || 0);
            const p = [lerp(a1[0], b0[0], easeOut(pv4bLin(lt, 0.5, 0.98), 1.6)), lerp(a1[1], b0[1], carry) - 12 * Math.sin(Math.PI * carry)];
            C = [lerp(p[0], b[0] - 24 * (1 - nudge), set), lerp(p[1], b[1] + 8 * (1 - nudge), set) + 5 * land];
            rot = lerp(-0.02 + (exM.roll || 0), -0.2, carry) + set * (0.2 + lerp(-0.22, fin, nudge)) + 0.035 * pv4bRing(lt, 1.46, 20, 9);
            // a point on the crown's band (x along it from the middle, y below it)
            const c = Math.cos(rot), s_ = Math.sin(rot), on = (x, y) => [C[0] + x * c - y * s_, C[1] + x * s_ + y * c];
            // her far hand holds the left end until the crown is on its way, then lets go and comes down; her near hand lets the band
            // slide through it from the right end to the left end as she passes the crown across, and is the hand that sets it down.
            // Each hand grips the band from its side: the knuckles at its lower edge, the fingers over its front, the thumb behind
            const gL = on(-84, 18), gR = on(lerp(84, -80, slide), 18), lapL = pv4bW(M, [-190, 700]), lapR = pv4bW(M, [150, 760]);
            const pth = (g, lap, u0, off, sd) => { const o_ = easeInOut(off, 2), fr = pv4bW(M, [sd * 240, 110]), a0 = [lerp(fr[0], g[0], u0) + sd * 20 * Math.sin(Math.PI * u0), lerp(fr[1], g[1], u0)]; return [lerp(a0[0], lap[0], o_) - 60 * Math.sin(Math.PI * o_), lerp(a0[1], lap[1], o_)]; };
            const hL = pth(gL, lapL, upL, 0, -1), outL = pv4bW(M, [-380, -160]), oL = easeInOut(offL, 2);
            // her far hand lets go and comes down round the outside of her head (never across her face)
            if (offL > 0) { const q = 1 - oL; hL[0] = q * q * gL[0] + 2 * q * oL * outL[0] + oL * oL * lapL[0]; hL[1] = q * q * gL[1] + 2 * q * oL * outL[1] + oL * oL * lapL[1]; }
            const hR = pth(gR, lapR, upR, offR, 1), jR = pv4bW(M, M.G.R.joint), chest = [jR[0] + 70, lerp(jR[1], gR[1], 0.35)], oR = easeInOut(offR, 2);
            // coming away, her near hand relaxes into a loose curl and goes down along her own body, out of frame
            if (offR > 0) { const q = 1 - oR; hR[0] = q * q * gR[0] + 2 * q * oR * chest[0] + oR * oR * lapR[0]; hR[1] = q * q * gR[1] + 2 * q * oR * chest[1] + oR * oR * lapR[1]; }
            const kL = pv4bSt(lt, 0.02, 0.16) * (1 - pv4bSt(lt, 0.48, 0.6)), kR = pv4bSt(lt, 0.06, 0.2) * (1 - pv4bSt(lt, 1.48, 1.64));
            const paw = (k, fl, rel) => ({ curl: [0.5, 0.54, 0.58, 0.62].map(v => lerp(lerp(0.36, v + 0.1, rel), v, k)), thumb: lerp(0.3, 0.12, k), hook: 0.18 * k, flip: fl, spread: -0.2, lit: fl ? 1 : -1 });
            ARMS = { armL: pv4bArmTo(M, -1, hL, { turn: 0.5 * kL, paw: paw(kL, false, pv4bSt(lt, 0.5, 0.62)), pawPart: kL > 0.35 ? 'fingers' : undefined }),
                armR: pv4bArmTo(M, 1, hR, { upMix: [0.44, pv4bSt(lt, 0.56, 0.9) * (1 - pv4bSt(lt, 1.5, 1.72))], turn: -0.5 * kR * (1 - slide), paw: paw(kR, true, pv4bSt(lt, 1.5, 1.62)), pawPart: kR > 0.35 ? 'fingers' : undefined }) };
            // palms and thumbs behind the band, then the crown, then (in her arms pass) the fingers over its front
            pv4bOn(ctx, cam, M, cx_ => { for (const [a, k] of [[ARMS.armL, kL], [ARMS.armR, kR]]) if (k > 0.35) pv4bPaw(cx_, Object.assign({ x: a.hand[0], y: a.hand[1], ang: a.ang }, a.paw, { part: 'base' })); });
            pv4bCrown(ctx, cam, C[0], C[1], rot, t, Cs, PT_LT.party);
        },
        miaArms: () => ARMS });
}, { post: { grade: t => peGrade(t, 0.26), vig: 0.88, grain: 0.07, bloom: 0.14 }, name: 'E12 she takes off her crown and sets it on his head; he lowers his head; a small tired smile' });

// ============================================================================ E13: the party goes on round them, and he is in it: she leans into
// his chest and holds on; his arm comes round her back; his cheek comes down onto her hair; a slow rock
//   0.00-0.45 she leans in; her near arm bends up, the hand (already half closed) comes to his chest
//   0.42-0.52 it lands flat on the shirt below the collar     0.52-0.85 the fingers curl and gather the cloth (folds radiate)
//   0.20-0.75 his arm comes round her back from the far side: the forearm and the cuff (the faded band on that wrist) come
//             forward past her far shoulder and his hand closes over her upper arm, four fingers together over the sleeve
//   0.60-1.20 his head comes down, his cheek onto her hair; his eyes close later than hers; one slow breath out
//   0.95-1.25 the squeeze, then a slow rock.            All hands stay above the caption band.
// tension folds in cloth, radiating from a contact point (figure space): k = how hard the cloth is pulled
function pv4bWrinkles(c, x, y, dirs, k, col_ = '#0c2a2c', hi = '#8fd0c0') {
    if (k <= 0.01) return; c.save(); c.lineCap = 'round';
    for (const [a, len, bend] of dirs) { const L = len * (0.55 + 0.45 * k), ex = x + Math.cos(a) * L, ey = y + Math.sin(a) * L, mx = x + Math.cos(a + bend) * L * 0.55, my = y + Math.sin(a + bend) * L * 0.55;
        c.strokeStyle = col(col_, 0.75 * k); c.lineWidth = 5.5; c.beginPath(); c.moveTo(x + Math.cos(a) * 14, y + Math.sin(a) * 14); c.quadraticCurveTo(mx, my, ex, ey); c.stroke();
        c.strokeStyle = col(hi, 0.4 * k); c.lineWidth = 3; c.beginPath(); c.moveTo(x + Math.cos(a) * 14 + 4, y + Math.sin(a) * 14 - 5); c.quadraticCurveTo(mx + 4, my - 5, ex + 3, ey - 4); c.stroke(); }
    c.restore();
}
const PE_E13_DAD = [[0, { smile: 0.3, cheek: 0.3, squint: 0.2, browUp: 0.55, browIn: 0.2, lookX: -0.5, lookY: 0.2, yaw: -0.3, roll: -0.05, pitch: 0.05, tear: 0.3, asym: 0.3 }],
    [0.45, { lookY: 0.45, browUp: 0.62, browIn: 0.34, smile: 0.18, jaw: 0.07, pitch: 0.1 }, { shape: 'ease' }],
    [1.05, { roll: -0.16, pitch: 0.16, yaw: -0.34, open: 0.5, lookY: 0.55, browUp: 0.6, browIn: 0.44, smile: 0.16, cheek: 0.26, squint: 0.2, jaw: 0.09, tear: 0.5 }, { shape: 'slow' }],
    [1.3, { open: 0.0, jaw: 0.05, browIn: 0.42 }, { shape: 'ease' }],
    [1.7, { jaw: 0.0, press: 0.12, smile: 0.2, browIn: 0.36, browUp: 0.55 }, { shape: 'slow' }]];
const PE_E13_MIA = [[0, { smile: 0.5, cheek: 0.4, squint: 0.1, browUp: 0.6, lookX: 0.5, lookY: -0.3, yaw: 0.3, roll: 0.06, jaw: 0.0, press: 0.15 }],
    [0.32, { lookY: 0.3, open: 0.55, smile: 0.36, cheek: 0.3, browUp: 0.45, press: 0.2 }, { shape: 'ease' }],
    [0.5, { roll: 0.15, yaw: 0.36, open: 0.0, smile: 0.3, cheek: 0.2, squint: 0.0, browUp: 0.4, jaw: 0, press: 0.3, pitch: 0.05 }, { shape: 'ease' }],
    [1.2, { smile: 0.34, roll: 0.17, browUp: 0.36 }, { shape: 'slow' }]];
shot(PE_T.wide, PE_T.tag, (ctx, lt, t, dur) => {
    // the table sits lower in this framing and the cake stands to the right, so their arms are in view above the caption
    const cam = stCam([[0, { x: 76, y: 90, z: 1.52, r: 0.004 }], [dur, { x: 60, y: 98, z: 1.43, r: 0 }]], lt, t, 0.003), TY = 290;
    const room = { warm: 1, popT: 0, lit: 7, t, guests: true, cakeX: 930 };
    soft(ctx, 'pe13bg', 2, x => layer(x, cam, 0.6, () => ptRoomBack(x, t, room)));
    const inU = easeOut(pv4bLin(lt, -0.2, 0.5), 2), armM = easeInOut(pv4bLin(lt, -0.12, 0.44), 2), land = pv4bSt(lt, 0.42, 0.52), gk = pv4bSt(lt, 0.52, 0.85), armD = easeInOut(pv4bLin(lt, 0.2, 0.75), 2), wrap = pv4bSt(lt, 0.66, 0.92), headD = easeInOut(pv4bLin(lt, 0.6, 1.2), 2);
    const sq = pv4bSt(lt, 0.95, 1.25) * (1 - 0.35 * pv4bSt(lt, 1.45, 1.8)), rock = Math.sin(TAU * (lt - 0.9) / (BM.beat * 4)) * pv4bSt(lt, 0.9, 1.4), settle = pv4bRing(lt, 0.5, 13, 6), exh = pv4bSt(lt, 1.0, 1.7);
    const exD = peEx(PE_E13_DAD, lt, [0.3]), exM = peEx(PE_E13_MIA, lt, []);
    exM.hairLag = 0.5 * settle; exD.hairLag = 0.2 * pv4bRing(lt, 1.18, 12, 6);
    const br = 0.55 + 0.25 * Math.sin(lt * 2.9) + 0.25 * sq - 0.5 * exh;
    const df = { P: PT_DAD, ex: exD, Lt: PT_LT.party, t, cx: 832 - 5 * inU + 5 * rock, cy: 815 + 3 * sq + 4 * exh, s: 0.76, twist: -0.3 - 0.06 * armD, lean: -0.03 - 0.04 * headD + 0.012 * rock - 0.012 * settle, armL: null, armR: null, breath: br, breathK: 1.4,
        shrugL: 0.1 * armD + 0.14 * sq - 0.08 * exh, shrugR: 0.08 * sq - 0.06 * exh, head: { dx: -6 * headD, dy: 10 * headD } };
    // her cheek against his chest: the head gives a little where it presses (wider, lower), then holds
    const press = pv4bSt(lt, 0.36, 0.56) + 0.3 * sq, PM = Object.assign({}, PE_MIA0, { headSX: PE_MIA0.headSX * (1 + 0.02 * press), headSY: PE_MIA0.headSY * (1 - 0.012 * press) });
    const mf = { P: PM, ex: exM, Lt: PT_LT.partyR, t, cx: lerp(548, 584, inU) + 5 * rock + 4 * settle, cy: lerp(940, 956, inU) - 3 * sq, s: 0.66, twist: 0.3 + 0.12 * inU, lean: lerp(0.03, 0.09, inU) + 0.012 * rock + 0.02 * settle, armL: null, armR: null, breath: 0.5 + 0.3 * Math.sin(lt * 3.6 + 1), breathK: 1.2, shrugR: 0.35 * armM + 0.15 * sq, shrugL: 0.2 * wrap + 0.1 * sq };
    // his arm round her back, part 1 (behind her): from his shoulder down to the elbow that comes out past her far side
    { const fD = { x: df.cx, y: df.cy + 300 * df.s, s: df.s, lean: df.lean }, fM = { x: mf.cx, y: mf.cy + 300 * mf.s, s: mf.s, lean: mf.lean }, j = st2Pt(fM, -196, 6), u = [j[0] - 6, j[1] + 26];
      const w = [lerp(u[0] - 300, u[0] - 101, armD), lerp(u[1] + 230, u[1] + 29, armD) - 36 * Math.sin(Math.PI * armD)];
      df.armL = { hand: st2Inv(fD, w[0] - 40, w[1] + 30), elbow: st2Inv(fD, w[0] - 185, w[1] + 135), behind: true, custom: () => {}, bareWrist: false, noCap: true }; }
    const D = peFig(ctx, cam, Object.assign({}, df, { pass: 'body' }));
    pv4bDadCrown(ctx, cam, D, exD, t);
    const M = peMiaFig(ctx, cam, Object.assign({}, mf, { pass: 'body' }));
    // a soft shadow where her head lies on his shirt
    pv4bOn(ctx, cam, M, c => { const p = peFacePt(M, PM, exM, 150, 60); c.save(); c.globalAlpha = 0.22 * press; c.fillStyle = '#06181a'; c.beginPath(); c.ellipse(p[0] + 40, p[1], 46, 120, 0.25, 0, TAU); c.fill(); c.restore(); });
    // her far arm hangs at her side (the hand below the table's edge); his hand will close over its upper part
    const JL = pv4bW(M, M.G.L.joint), JR = pv4bW(M, M.G.R.joint), sM = 0.66;
    const farHand = [JL[0] - 22 + 10 * wrap, JL[1] + 300], armFar = pv4bArmTo(M, -1, farHand, { up: 0, paw: { curl: 0.4, thumb: 0.2 } });
    peMiaFig(ctx, cam, Object.assign({}, mf, { pass: 'arms', armL: armFar, armR: null }));
    // ---- his arm round her back: the upper arm is behind her; the elbow comes out past her far side, the forearm lies forward
    // along her arm and the hand closes over her sleeve. Drawn over her, but only where it is not behind her head and back
    const U = [JL[0] - 6, JL[1] + 26], hAng = lerp(-0.6, -0.3, armD) + 0.03 * sq, Wd0 = [U[0] - 300, U[1] + 230], Wd1 = [U[0] - 101 + 5 * sq, U[1] + 29 - 3 * sq];
    const Wd = [lerp(Wd0[0], Wd1[0], armD), lerp(Wd0[1], Wd1[1], armD) - 36 * Math.sin(Math.PI * armD)], Ed = [Wd[0] - 185, Wd[1] + 135];
    const tr = (0.5 + 0.5 * pv3hTrem(t)) * (0.5 + 0.5 * (1 - wrap)), jx = 0.9 * tr * Math.sin(t * 41), jy = 0.9 * tr * Math.sin(t * 53 + 2);
    // what his hand does to her sleeve: a soft shadow under it and folds pushed up either side of the fingers
    pv4bOn(ctx, cam, M, c => { const p = pv4bInv(M, U[0], U[1]); c.save(); c.globalAlpha = 0.3 * wrap; c.fillStyle = '#5a3a08'; c.beginPath(); c.ellipse(p[0] + 6, p[1] + 34, 80, 44, -0.3, 0, TAU); c.fill(); c.restore();
        pv4bWrinkles(c, p[0] + 44, p[1] - 44, [[-1.3, 60, 0.3], [-0.6, 74, -0.25], [0.1, 70, 0.2]], wrap * (0.6 + 0.4 * sq), '#6a4606', '#ffe28a');
        pv4bWrinkles(c, p[0] + 24, p[1] + 70, [[1.3, 84, 0.25], [1.9, 70, -0.2], [0.7, 70, 0.2]], wrap * (0.6 + 0.4 * sq), '#6a4606', '#ffe28a'); });
    layer(ctx, cam, 1, () => { const fa = Math.atan2(Wd[1] - Ed[1], Wd[0] - Ed[0]), ux = Math.cos(fa), uy = Math.sin(fa), C = [Wd[0] - ux * 30 + jx, Wd[1] - uy * 30 + jy], S = PT_SKIN, k = 0.76;
        // the forearm in his sleeve (as wide as his other one), a fold at the elbow, the cuff
        pwSleeve(ctx, ttHex(mix(PT_DAD.sleeve, '#bfe6d8', 0.16)), C[0], C[1], 29, Ed[0], Ed[1], 37, -1, { cuff: true, seed: 57, dust: 0 });
        ctx.save(); ctx.lineCap = 'round'; for (const [o_, l] of [[0.74, 30], [0.84, 38], [0.93, 30]]) { const q = [lerp(C[0], Ed[0], o_), lerp(C[1], Ed[1], o_)]; ctx.strokeStyle = 'rgba(6,30,30,0.55)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(q[0] + uy * l, q[1] - ux * l); ctx.quadraticCurveTo(q[0] - ux * 10, q[1] - uy * 10, q[0] - uy * l * 0.5, q[1] + ux * l * 0.5); ctx.stroke(); } ctx.restore();
        // the bare wrist, the faded band on it (the same wrist as in the inserts), then the hand: the back of it toward us, the
        // four fingers together over her sleeve, the thumb behind her arm
        ctx.fillStyle = ST2_INK; b5Cap(ctx, C[0], C[1], 21, Wd[0] + jx, Wd[1] + jy, 22, 2.4); ctx.fill(); ctx.fillStyle = ttHex(mix(S.base, S.dark, 0.3)); b5Cap(ctx, C[0], C[1], 21, Wd[0] + jx, Wd[1] + jy, 22); ctx.fill();
        pwWristband(ctx, C[0] + ux * 12, C[1] + uy * 12, 50, fa, { t, dust: 0.35, knot: 0.5, len: 0.4 });
        pv4bPaw(ctx, { x: Wd[0] + jx, y: Wd[1] + jy, ang: hAng, s: 1.5 * k, sy: 0.9, fl: 1.22, skin: PT_SKIN, noThumb: true, flip: true, lit: 1, dim: 0.2, dimCol: '#7a3a14', spread: lerp(0.5, -0.1, wrap),
            curl: [0.18, 0.2, 0.24, 0.3].map(v => lerp(0.06, v + 0.2, wrap) + 0.1 * sq), hook: lerp(0, 0.14, wrap) }); });
    // ---- her near arm: bent, the elbow low, the forearm up his chest; the hand comes in half closed, lies flat on the shirt
    // below the collar, then the fingers curl and gather the cloth (folds radiate from under them, the collar is pulled)
    const tgt = pv4bW(D, [-22, 96]), st0 = [JR[0] + 60, JR[1] + 250], g = [lerp(st0[0], tgt[0], armM), lerp(st0[1], tgt[1], armM) + 4 * sq];
    const aR = pv4bArmTo(M, 1, g, { up: 1, turn: lerp(0.5, 0.2, armM), paw: { flip: true, lit: 1, thumb: lerp(0.3, 0.55, land) - 0.3 * gk, spread: 0.3 * land * (1 - gk), dim: 0.12,
        curl: [0.5, 0.56, 0.62, 0.66].map(v => lerp(lerp(0.45, 0.14, land), v + 0.14 * sq, gk)), hook: 0.14 * gk } });
    const kn = pv4bW(M, [aR.hand[0] + Math.cos(aR.ang) * 78, aR.hand[1] + Math.sin(aR.ang) * 78]);
    pv4bOn(ctx, cam, D, c => { const p = pv4bInv(D, kn[0], kn[1]), k = gk * (0.5 + 0.5 * sq), a0 = aR.ang;
        pv4bWrinkles(c, p[0], p[1], [[a0 - 0.9, 150, 0.25], [a0 - 0.3, 175, -0.2], [a0 + 0.3, 170, 0.22], [a0 + 0.95, 140, -0.25], [a0 - 1.6, 110, 0.3], [a0 + 1.6, 110, 0.2]], k);
        c.strokeStyle = col('#0c2a2c', 0.5 * k); c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(D.G.cx + 30, -46); c.quadraticCurveTo(lerp(D.G.cx + 30, p[0], 0.5) + 14, lerp(-46, p[1], 0.5) - 8, p[0] + 10, p[1] - 30); c.stroke(); });
    peMiaFig(ctx, cam, Object.assign({}, mf, { pass: 'arms', armL: null, armR: aR }));
    layer(ctx, cam, 1, () => { ctx.save(); ctx.translate(0, TY); ptTable(ctx, t, room); ctx.restore(); });
    ptConfetti(ctx, t, { warm: 1, n: 24, a: 0.9 });
    bd2Light(ctx, '#3a2c26', ptRoomLights(cam, room));
    soft(ctx, 'pe13fg', 4, x => layer(x, cam, 1.4, () => { x.save(); x.translate(0, TY); ptRoomFg(x, t, room); x.restore(); }));
}, { post: { grade: t => peGrade(t, 0.24), vig: 0.88, grain: 0.07, bloom: 0.12 }, name: 'E13 the party goes on; she holds on to him, his arm comes round her, his cheek on her hair' });

// ============================================================================ E14: TAG. She ties the burst balloon's ribbon round his wrist, beside the band
//   0.00-0.40 the ribbon is already under his wrist; her two hands (one from the far side, one from the near side) bring the
//             ends up and over and cross them on top            0.40-0.55 the tuck: a half knot
//   0.55-0.92 she pulls it snug (the loop closes on the wrist, the skin dimples, the cuff creases, his hand gives a little)
//   0.92-1.30 back in to the knot; two loops grow between her fingers     1.30-1.45 the bow is pulled tight
//   1.45-1.85 she lets go; her near hand slips into his, under the palm; his fingers and thumb close gently over hers
//             (still a slight tremor)
function peRibbon(ctx, pts, w, a = 1) {
    if (pts.length < 2) return;
    ctx.save(); ctx.globalAlpha = a; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const path = () => { ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length - 1; i++) { const m = [(pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2]; ctx.quadraticCurveTo(pts[i][0], pts[i][1], m[0], m[1]); } const L = pts[pts.length - 1]; ctx.lineTo(L[0], L[1]); };
    ctx.strokeStyle = '#3a0c0a'; ctx.lineWidth = w + 3.5; path(); ctx.stroke();
    ctx.strokeStyle = '#c0261e'; ctx.lineWidth = w; path(); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,150,130,0.55)'; ctx.lineWidth = w * 0.3; path(); ctx.stroke();
    ctx.restore();
}
function peRubberKnot(ctx, x, y, s, rot = 0) {   // the balloon's red knotted neck, still on the ribbon's end
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.lineJoin = 'round';
    ctx.fillStyle = '#3a0c0a'; ctx.beginPath(); ctx.ellipse(0, 0, 9, 7, 0.4, 0, TAU); ctx.fill();
    ctx.fillStyle = lg(ctx, -6, -6, 6, 6, [[0, '#f06050'], [0.6, '#c0261e'], [1, '#7c1412']]); ctx.beginPath(); ctx.ellipse(0, 0, 7, 5.2, 0.4, 0, TAU); ctx.fill();
    ctx.fillStyle = '#c0261e'; ctx.strokeStyle = '#3a0c0a'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(4, -2); ctx.lineTo(16, -8); ctx.lineTo(14, 4); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.beginPath(); ctx.ellipse(-2, -2.4, 2, 1.2, 0.4, 0, TAU); ctx.fill();
    ctx.restore();
}
// Mia's 3D hand with a free pose; the point `to` (world) is where its pinch (between the index tip and the thumb tip) or, with
// o.byTip, its index tip goes: the wrist is solved from that. o = { flex, th, spread, yaw (absolute, about world y), ext, roll,
// dev, mirror, elbow: offset of the elbow from the wrist }
// (the 3D painter lights a hand harder than the face painter: a slightly deeper base keeps her hands the colour of her face)
const PV4B_KID_SKIN3 = Object.assign({}, PT_SKIN_KID, { base: '#ecb690', light: '#fad4b6' });
function pv4bKidHand(ctx, V0, to, o) {
    // (the hand painter's buffers end a little left of the layer's origin: paint it shifted right and move it back)
    const DX = 700, V = Object.assign({}, V0, { P: q => { const r = V0.P(q); r[0] += DX; return r; } }); ctx.save(); ctx.translate(-DX, 0);
    const SC = PE_KID_SC, H = pwH3Pose({ flex: o.flex, spread: o.spread ?? -0.2, th: o.th });
    const place = at => pwH3Place(peKidView(V, at, SC), { at, base: PW_H3_DOWN, yaw: o.yaw, ext: o.ext ?? -0.2, roll: o.roll || 0, dev: o.dev || 0, mirror: o.mirror });
    const P0 = place([0, 0, 0]), it = P0.m(H.fingers[0].J[3]), tt = P0.m(H.thumb[3]), loc = o.byTip ? it : h3.lerp(it, tt, 0.5), W0 = h3.add(to, loc, -SC);
    const KV = peKidView(V, W0, SC), PL = place(W0), E = h3.add(W0, o.elbow || [26, 10, 0]), Ek = h3.add(W0, h3.sub(E, W0), 1 / SC);
    if (o.shadow === true) pwH3Shadow(ctx, V, pwH3Caps({ m: p => { const q = PL.m(p); return h3.add(W0, h3.sub(q, W0), SC); } }, H), { k: o.shadowK ?? 0.45, lx: 0.5, lz: -0.6 });
    pv3HandDraw(ctx, KV, { H, PL }, { skin: PV4B_KID_SKIN3, forearm: { elbow: Ek, len: 0.4, r0: 2.6, r1: 3.0 }, rim: '#ffcf9c' });
    const w0 = PL.m([-0.4, 0, -0.1]), Ep = KV.P(h3.lerp(w0, Ek, 1.0)), Cs = KV.P(h3.lerp(w0, Ek, 0.2));
    pwSleeve(ctx, PT_MIA.sleeve, Cs[0], Cs[1], 3.3 * Cs[3], Ep[0], Ep[1], 3.9 * Ep[3], -1, { cuff: true, seed: o.seed || 41, dust: 0 });
    ctx.restore(); return { W0 };
}
const PV4B_PINCH = { flex: [[0.55, 0.8, 0.4], [1.0, 1.2, 0.6], [1.1, 1.25, 0.6], [1.15, 1.25, 0.6]], th: { abd: 0.22, flex: [0.3, 0.42, 0.3], palm: 0.8 } };
const PV4B_OPEN = { flex: [[0.2, 0.28, 0.18], [0.24, 0.32, 0.2], [0.28, 0.36, 0.22], [0.32, 0.4, 0.24]], th: { abd: 0.45, flex: [0.12, 0.22, 0.18], palm: 0.4 } };
function pv4bPose(a, b, u) { return { flex: a.flex.map((f, i) => f.map((v, j) => lerp(v, b.flex[i][j], u))), th: { abd: lerp(a.th.abd, b.th.abd, u), flex: a.th.flex.map((v, j) => lerp(v, b.th.flex[j], u)), palm: lerp(a.th.palm, b.th.palm, u) } }; }
shot(PE_T.tag, PE_T.fin, (ctx, lt, t, dur) => {
    const cam = stCam([[0, { x: -568, y: 150, z: 1.2, r: 0 }], [dur, { x: -560, y: 156, z: 1.26, r: 0 }]], lt, t, 0.002);
    pv3PartyBg(ctx, cam, t, 'pe14bg', { warm: 1, blur: 8, depth: 0.5, dy: -300, room: { guests: [0, 1, 2] } });
    const wrap = easeInOut(pv4bLin(lt, -0.06, 0.4), 2), tuck = pv4bSt(lt, 0.4, 0.55), pull = easeOut(pv4bLin(lt, 0.55, 0.9), 2.5), back = pv4bSt(lt, 0.92, 1.06);
    const loop = easeInOut(pv4bLin(lt, 1.04, 1.3), 2), setb = easeOut(pv4bLin(lt, 1.3, 1.42), 2), rel = pv4bSt(lt, 1.45, 1.62), slide = easeInOut(pv4bLin(lt, 1.6, 1.8), 2), close = pv4bSt(lt, 1.66, 1.84);
    const tugP = peEnv(lt - 0.86, 0.02, 0.16) + 0.6 * peEnv(lt - 1.38, 0.02, 0.12), under = lt >= 1.6;
    layer(ctx, cam, 1, () => {
        ptPovTable(ctx, t, { warm: 1, far: 560, plateDx: 2000, edge: 2600 });
        const V = azbView(pwR3Cam()), { Sd } = peDadFist(V, t, 0.06 + 0.2 * close, (0.16 + 0.3 * tugP) * (0.5 + pv3hTrem(t)));
        const pc = V.P([14, 0, 8]); ctx.save(); ctx.translate(pc[0], pc[1]); ctx.scale(1, 0.62); ptBalloonScrap(ctx, 0, 0, 1.2 * pc[3] / V.s); ctx.restore();
        // the frame of his wrist: d along the forearm (toward the elbow), u up, s toward the lens; the ribbon's loop at Rc
        const E = PW_R3_TUNE.eS || [-44, 6, 14], w0 = Sd.PL.m([-0.2, 0, 0.1]), d = h3.nm(h3.sub(E, w0)), u0 = [0, 1, 0], u = h3.nm(h3.add(u0, d, -h3.dot(u0, d))), s = h3.cr(d, u), sN = s[2] < 0 ? h3.add([0, 0, 0], s, -1) : s;
        const snug = tuck > 0.5 ? pull : 0, r = lerp(3.55, 2.95, snug) + 0.12 * (1 - setb) * loop, Rc = h3.add(h3.add(w0, d, 1.05), u, -0.15 * snug), px = Sd.PL.P([0, 0, 0])[3];
        const at = (th, rr = r) => h3.add(h3.add(Rc, sN, -Math.cos(th) * rr), u, Math.sin(th) * rr), tan = th => h3.add(h3.add([0, 0, 0], sN, Math.sin(th)), u, Math.cos(th));
        const S2 = p => { const q = V.P(p); return [q[0], q[1]]; }, W = 0.78 * V.P(Rc)[3];
        const arc = (a, b, n = 10) => { const o_ = []; for (let i = 0; i <= n; i++) o_.push(S2(at(lerp(a, b, i / n)))); return o_; };
        const K = h3.add(at(Math.PI / 2), u, 0.2), hov = 0.25 * Math.sin(lt * 9) * (1 - snug);
        // where her two pinches are (A: the far hand, B: the near hand)
        const thA = lerp(0.5, Math.PI / 2 + 0.2, wrap), thB = lerp(2.25, Math.PI / 2 - 0.2, wrap), La = lerp(3.6, 1.5, wrap);
        let PA = h3.add(h3.add(at(thA), tan(thA), La), d, 0.45), PB = h3.add(h3.add(at(thB), tan(thB), -La), d, -0.45);
        const L3 = lerp(lerp(1.5, 4.5, pull), 1.3, back), PA3 = h3.add(h3.add(h3.add(K, sN, -0.3 * L3), u, 0.6 + 0.5 * L3 + hov * 0.3), d, 0.75 * L3), PB3 = h3.add(h3.add(h3.add(K, sN, -0.1 * L3), u, 0.5 + 0.45 * L3 - hov * 0.3), d, -0.75 * L3);
        PA = h3.lerp(PA, PA3, tuck); PB = h3.lerp(PB, PB3, tuck);
        const G = 2.5 * loop * (1 + 0.16 * setb), dA = h3.nm(h3.add(h3.add([0, 0, 0], d, 0.86), u, 0.5)), dB = h3.nm(h3.add(h3.add([0, 0, 0], d, -0.86), u, 0.42)), TA = h3.add(K, dA, G), TB = h3.add(K, dB, G);
        const toLoop = pv4bSt(lt, 1.04, 1.14); PA = h3.lerp(PA, TA, toLoop); PB = h3.lerp(PB, TB, toLoop);
        // letting go: the far hand lifts away; the near hand comes round to the thumb side of his hand and slips in under the palm
        const PAf = h3.add(h3.add(h3.add(PA, sN, -2.6), u, 2.2), d, -1.5), mid = h3.add(h3.add(h3.add(K, sN, 7.5), u, -0.5), d, -5.5), Q = Sd.PL.m([6.2, 0.6, -1.7]);
        const PAx = h3.lerp(PA, PAf, rel), PBx = h3.lerp(h3.lerp(PB, mid, rel), Q, slide);
        const poseA = pv4bPose(PV4B_PINCH, PV4B_OPEN, 0.8 * rel + 0.25 * (1 - wrap) * 0), poseB = pv4bPose(PV4B_PINCH, PV4B_OPEN, rel);
        const handB = () => pv4bKidHand(ctx, V, PBx, Object.assign({ yaw: Math.PI / 2 + lerp(0.55, 0.9, rel), ext: lerp(-0.3, -0.05, rel), roll: lerp(-0.25, 0, rel), mirror: true, elbow: [lerp(15, 20, slide), lerp(16, 6, slide), lerp(-17, 22, slide)], seed: 43, byTip: rel > 0.5, shadowK: 0.4 }, poseB));
        if (under) handB();
        peDadHand(ctx, V, Sd, t, 0.2);
        // the skin dimples either side of the ribbon and the cuff creases when it is pulled
        if (snug > 0.02) { ctx.save(); ctx.lineCap = 'round';
            for (const [k, th] of [[-1, 1.0], [-1, 1.7], [-1, 2.4], [1, 1.2], [1, 2.0]]) { const a = S2(h3.add(at(th, r + 0.05), d, k * 0.55)), b = S2(h3.add(at(th + 0.12, r + 0.1), d, k * (1.3 + 0.5 * tugP)));
                ctx.strokeStyle = `rgba(110,52,34,${0.42 * snug})`; ctx.lineWidth = 0.09 * px; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
            for (const th of [0.9, 1.5, 2.1, 2.7]) { const a = S2(h3.add(at(th, 3.35), d, 4.3)), m = S2(h3.add(at(th + 0.1, 3.5), d, 5.6)), b = S2(h3.add(at(th - 0.06, 3.45), d, 7.2 + 0.8 * tugP));
                ctx.strokeStyle = `rgba(8,34,36,${0.6 * snug})`; ctx.lineWidth = 0.13 * px; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(m[0], m[1], b[0], b[1]); ctx.stroke();
                ctx.strokeStyle = `rgba(120,190,176,${0.3 * snug})`; ctx.lineWidth = 0.06 * px; ctx.beginPath(); ctx.moveTo(a[0] + 2, a[1] - 3); ctx.quadraticCurveTo(m[0] + 2, m[1] - 3, b[0] + 2, b[1] - 3); ctx.stroke(); }
            ctx.restore(); }
        // the ribbon: before the knot, two ends coming up round the wrist to her fingers; after it, the closed loop, the knot,
        // the two free ends (the balloon's rubber neck still on one) and the bow's loops
        const kA = lerp(1, 0, tuck), endB = h3.add(PB, h3.nm(h3.sub(PB, K)), 1.5);
        if (tuck < 0.5) {
            peRibbon(ctx, arc(0.32, thA).concat([S2(PA)]), W);
            peRibbon(ctx, arc(Math.PI + 0.3, thB).concat([S2(PB), S2(h3.add(PB, tan(thB), -1.3))]), W);
            const e = S2(h3.add(PB, tan(thB), -1.5)); peRubberKnot(ctx, e[0], e[1], 0.07 * px, -0.6);
        } else {
            peRibbon(ctx, arc(0.32, Math.PI + 0.3, 16), W);
            const kS = S2(K), freeA = 1 - toLoop, hang = toLoop;
            // the free ends: held (taut to her fingers) until the bow, then lying down either side of the wrist
            const fa1 = h3.lerp(PA3, h3.add(h3.add(h3.add(K, sN, 1.7), u, -0.6), d, 0.9), hang), fa2 = h3.lerp(h3.add(PA3, dA, 0.9), h3.add(h3.add(h3.add(K, sN, 3.2), u, -2.5), d, 1.5), hang);
            const fb1 = h3.lerp(PB3, h3.add(h3.add(h3.add(K, sN, 1.8), u, -0.7), d, -0.9), hang), fb2 = h3.lerp(h3.add(PB3, dB, 1.4), h3.add(h3.add(h3.add(K, sN, 3.4), u, -2.3), d, -1.6), hang);
            peRibbon(ctx, [kS, S2(fa1), S2(fa2)], W); peRibbon(ctx, [kS, S2(fb1), S2(fb2)], W);
            { const e = S2(fb2), e0 = S2(fb1); peRubberKnot(ctx, e[0], e[1], 0.07 * px, Math.atan2(e[1] - e0[1], e[0] - e0[0])); }
            if (loop > 0.02) for (const [dd, T] of [[dA, TA], [dB, TB]]) { const n = h3.nm(h3.cr(dd, sN)), wv = 0.42 * G, m1 = h3.add(h3.lerp(K, T, 0.62), n, wv), m2 = h3.add(h3.lerp(K, T, 0.62), n, -wv), tp = h3.add(K, dd, G * 1.12);
                peRibbon(ctx, [kS, S2(m1), S2(h3.add(tp, n, wv * 0.5)), S2(tp), S2(h3.add(tp, n, -wv * 0.5)), S2(m2), kS], W * 0.92); }
            // the knot
            ctx.save(); ctx.translate(kS[0], kS[1]); ctx.scale(px / 30, px / 30); ctx.fillStyle = '#3a0c0a'; ctx.beginPath(); ctx.ellipse(0, 0, 15 - 2 * snug, 12 - 1.5 * snug, 0.2, 0, TAU); ctx.fill();
            ctx.fillStyle = lg(ctx, -8, -8, 8, 8, [[0, '#e8523f'], [0.6, '#c0261e'], [1, '#86150f']]); ctx.beginPath(); ctx.ellipse(0, 0, 12 - 2 * snug, 9.5 - 1.5 * snug, 0.2, 0, TAU); ctx.fill();
            ctx.strokeStyle = 'rgba(60,10,8,0.6)'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(-6, -6); ctx.quadraticCurveTo(2, 0, -3, 8); ctx.stroke(); ctx.restore();
        }
        // her hands: the far one comes from beyond his wrist, the near one from this side; fingers together, pinching
        pv4bKidHand(ctx, V, PAx, Object.assign({ yaw: -Math.PI / 2 - lerp(0.55, 0.3, rel), ext: lerp(-0.3, -0.12, rel), roll: lerp(0.25, 0.1, rel), mirror: false, elbow: [-5, 16, -20], seed: 41, shadowK: 0.3 }, poseA));
        if (!under) handB();
    });
    bd2Light(ctx, '#c8a888', [{ x: 420, y: 430, r: 1300, c: '#ffc078', k: 0.7 * bd2Flick(t, 5, 0.7) }, { x: 600, y: 900, r: 800, c: '#ffd8b0', k: 0.3 }], { bloom: false });
}, { post: { grade: t => peGrade(t, 0.24), vig: 0.92, grain: 0.07, bloom: 0.12 }, name: 'E14 TAG: she ties the ribbon round his wrist, beside the band; his hand closes over hers' });

// ============================================================================ E15: FINAL. His face; she takes her crown back for the candles;
// he smiles down at her. Everything converges on A1 (frame 0): the shot is drawn at tau = t - PT_END, so every
// time-driven thing (flicker, guests, kick zoom, the life layer) continues into frame 0, and the pose, the camera and the
// expression blend into A1's own at tau = 0
const PE_E15_DAD = [[0, { smile: 0.3, cheek: 0.25, squint: 0.2, browUp: 0.5, browIn: 0.18, lookX: -0.4, lookY: 0.2, yaw: -0.2, roll: -0.05, pitch: 0.05, tear: 0.4, stream: 0.3, jaw: 0.02 }],
    [0.4, { lookY: 0.5, lookX: -0.5, pitch: 0.26, roll: -0.13, yaw: -0.24, browUp: 0.55, smile: 0.34, squint: 0.26 }, { shape: 'settle' }],     // he bows his head to her
    [0.84, { lookY: 0.5, lookX: -0.5, pitch: 0.27, roll: -0.13, yaw: -0.24, browUp: 0.6, smile: 0.36, squint: 0.24 }],
    [1.2, { lookY: 0.42, lookX: -0.5, pitch: 0.1, browUp: 0.42, browIn: 0.15, smile: 0.36, cheek: 0.3, jaw: 0.03, squint: 0.16, roll: -0.07, yaw: -0.18, tear: 0.15, stream: 0.0 }, { shape: 'slow' }]];
// The crown goes back to her ON SCREEN: the shot opens with it on his head; he bows his head toward her (0.05-0.4); her two
// small hands come up from the lower left (0.12-0.56), take it by its band (0.56-0.66), lift it off (0.66-0.84: his hair
// springs back) and carry it down and out to her (0.8-1.16); his head comes back up and he smiles down at her
function pv4bKidArm(ctx, x, y, ang, o) {     // a side-view child's hand at (x, y) (the wrist), fingers along ang, with her yellow sleeve behind it
    const s = o.s, bx = x - Math.cos(ang + (o.bend || 0)) * 900 * s, by = y - Math.sin(ang + (o.bend || 0)) * 900 * s, cx = x - Math.cos(ang) * 30 * s, cy = y - Math.sin(ang) * 30 * s;
    pwSleeve(ctx, PT_MIA.sleeve, cx, cy, 44 * s, bx, by, 62 * s, -1, { cuff: true, seed: o.seed || 41, dust: 0 });
    b5Hand(ctx, { x, y, ang, s: s * 0.56, flip: o.flip, skin: PT_SKIN_KID, curl: o.curl, tcurl: o.tcurl ?? 0.3, tang: o.tang ?? 0.7, spread: o.spread ?? 0.05 });
}
shot(PE_T.fin, PE_T.end + 0.5, (ctx, lt, t, dur) => {
    const tau = t - PE_T.end, D = PE_T.end - PE_T.fin, w = smooth(peSt(lt, D - 0.66, D));
    const c1 = stCam([[0, { x: -10, y: 160, z: 0.9, r: 0.004 }], [D, { x: 4, y: 130, z: 0.95, r: -0.004 }]], lt, tau, 0.004), c0 = stCam([[0, { x: 10, y: 0, z: 1.06, r: -0.006 }], [0.9, { x: -6, y: 6, z: 1.13, r: 0 }]], tau, tau, 0.004);
    const cam = { x: lerp(c1.x, c0.x, w), y: lerp(c1.y, c0.y, w), z: lerp(c1.z, c0.z, w), r: lerp(c1.r, c0.r, w) };
    ptPartyBg(ctx, cam, tau, 'a1bg');
    const e1 = peEx(PE_E15_DAD, lt, [0.74]), e0 = azEx(PT_A1_DAD, tau, []), ex = {};
    for (const k of new Set([...Object.keys(e1), ...Object.keys(e0)])) { const a = e1[k] ?? TT_EX0[k] ?? 0, b = e0[k] ?? TT_EX0[k] ?? 0; ex[k] = typeof a === 'number' && typeof b === 'number' ? lerp(a, b, w) : (w > 0.5 ? b : a); }
    const cf = bd2Flick(tau, 3, 1), Lt = Object.assign({}, PT_LT.party, { k: PT_LT.party.k * (0.96 + 0.06 * (cf - 1) * 6) });
    const bow = easeInOut(pv4bLin(lt, 0.05, 0.4), 2) * (1 - easeInOut(pv4bLin(lt, 0.86, 1.19), 2)), reach = easeOut(pv4bLin(lt, 0.12, 0.56), 2), grip = pv4bSt(lt, 0.54, 0.66), u1 = easeInOut(pv4bLin(lt, 0.66, 0.86), 2), u2 = Math.pow(pv4bLin(lt, 0.8, 1.16), 1.7), gone = lt > 1.17;
    ex.bob = (ex.bob || 0) + 0.5 * pv4bRing(lt, 0.7, 16, 6) * (1 - w); ex.hairLag = (ex.hairLag || 0) + 0.6 * pv4bRing(lt, 0.7, 13, 5) * (1 - w);
    const fo = { P: PT_DAD, ex, Lt, t: tau, cx: 585 - 26 * bow, cy: 835 + 40 * bow, s: 1.92, twist: -0.22, lean: -0.02 - 0.03 * bow + 0.012 * Math.sin(tau * 5) * w + 0.01 * (1 - w) * Math.sin(lt * 2), armR: null, armL: null, breathK: 1.2 };
    let R;
    ptWithEyeFx((c, ix, iy, Rr) => ptEyeCandles(c, ix, iy, Rr, tau, 1), () => { R = peFig(ctx, cam, Object.assign({ pass: 'body' }, fo)); });
    if (!gone) {
        const c = pv4bCrownOnDad(R, ex), k = 1.92 / 1.05, Dx = -46 * u1 - 1150 * u2, Dy = -84 * u1 + 60 * Math.sin(u2 * Math.PI) * 0 + 760 * u2, rot = 0.1 + (ex.roll || 0) + fo.lean - 0.1 * u1 - 0.45 * u2;
        const cx = c[0] + Dx, cy = c[1] + Dy, ca = Math.cos(rot), sa = Math.sin(rot), on = (px, py) => [cx + (px * ca - py * sa) * k, cy + (px * sa + py * ca) * k];
        // where her hands hold it: the far hand on the band toward the middle, the near one on its near (left) end
        const gF = on(-64, 2), gN = on(-126, 16), from = [c[0] - 900, c[1] + 760], hov = 3 * Math.sin(lt * 21) * grip * (1 - u2);
        // up beside his head first (never across his face), then in to the band
        const via = (a, m, b, u) => { const v = 1 - u; return [v * v * a[0] + 2 * v * u * m[0] + u * u * b[0], v * v * a[1] + 2 * v * u * m[1] + u * u * b[1]]; };
        const pF = via([from[0] + 420, from[1] + 80], [c[0] - 520, c[1] - 40], [gF[0] - 40, gF[1] + 34], reach), pN = via([from[0] + 330, from[1] + 160], [c[0] - 600, c[1] + 60], [gN[0] - 64, gN[1] + 46], reach);
        const hF = [lerp(pF[0], gF[0] - 58, grip), lerp(pF[1], gF[1] + 40 + hov, grip)], hN = [lerp(pN[0], gN[0] - 70, grip), lerp(pN[1], gN[1] + 52 - hov, grip)];
        const cl = lerp(0.3, 0.62, grip), aN = lerp(-1.4, -0.7, reach * reach) + 0.25 * u2, aF = lerp(-1.45, -0.78, reach * reach) + 0.25 * u2;
        layer(ctx, cam, 1, () => pv4bKidArm(ctx, hF[0], hF[1], aF, { s: 1.75, curl: [cl, cl + 0.04, cl + 0.06, cl + 0.08], tcurl: 0.2 + 0.3 * grip, tang: 0.8, seed: 43, bend: 0.12 }));
        pv4bCrown(ctx, cam, cx, cy, rot, t, PV4B_CROWN_S * k, Lt);
        layer(ctx, cam, 1, () => pv4bKidArm(ctx, hN[0], hN[1], aN, { s: 1.75, curl: [cl, cl + 0.04, cl + 0.06, cl + 0.08], tcurl: 0.25 + 0.3 * grip, tang: 0.75, seed: 41, bend: 0.2 }));
    }
    glow(ctx, 200, 1700, 900, '#ffb060', 0.2 * cf); glow(ctx, 585, 835, 520, '#ffd9a0', 0.06);
}, { post: { grade: 'rgba(255,160,70,0.3)', vig: 0.9, grain: 0.07, bloom: 0.14 }, name: 'E15 FINAL: he bows his head, she takes her crown back; he smiles down at her (loops into A1)' });

// ---------------------------------------------------------------- captions (this section owns 36.923-64.615)
{
    const prev = window.ptCaptions;
    window.ptCaptions = () => {
        prev && prev();
        for (let i = CAPS.length - 1; i >= 0; i--) { const c = CAPS[i]; if (c.t0 >= PE_T.a - 0.05) CAPS.splice(i, 1); }
        cap(37.20, 39.90, ['To everyone else,', 'it\'s a birthday party.'], ['birthday', 'party']);
        cap(44.60, 47.30, ['She doesn\'t fix it.', 'She stays.'], ['stays']);
        cap(48.20, 50.90, ['Some days,', 'the past is louder.'], ['louder']);
        cap(53.90, 56.60, ['Slowly, the room', 'comes back.'], ['comes', 'back']);
        cap(57.00, 60.00, ['Healing takes time.', 'And people who stay.'], ['time', 'stay']);
        cap(61.20, 63.90, ['Some wounds', 'can\'t be seen.'], ['cant', 'be', 'seen'], { size: 84 });
    };
}
