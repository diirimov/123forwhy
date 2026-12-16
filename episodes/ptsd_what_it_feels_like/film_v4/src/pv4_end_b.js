// ============================================================================ E11: their hands. His opens and takes hers; the band; the other hand still shakes
shot(PE_T.hold, PE_T.crown, (ctx, lt, t, dur) => {
    const u = lt / dur, warm = 1, cam = stCam([[0, { x: -470, y: 150, z: 1.28, r: 0 }], [dur, { x: -450, y: 140, z: 1.36, r: 0 }]], lt, t, 0.002);
    pv3PartyBg(ctx, cam, t, 'pe11bg', { warm, blur: 7, depth: 0.5, dy: -300, room: { guests: [0, 1, 2] } });
    const open = peSt(lt, 0.0, 0.9), grip = peSt(lt, 0.8, 1.5);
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

// ============================================================================ E12: her crown on his head; he laughs, softly
const PE_E12_DAD = [[0, { browUp: 0.55, browIn: 0.15, smile: 0.32, cheek: 0.28, lookX: -0.45, lookY: -0.2, yaw: -0.26, pitch: -0.04, tear: 0.45, stream: 0.5, squint: 0.2, asym: 0.2 }],
    [0.55, { lookY: -0.5, pitch: -0.1, browUp: 0.8, smile: 0.4 }, { shape: 'settle' }],
    [0.95, { smile: 0.7, cheek: 0.6, squint: 0.42, jaw: 0.14, lookY: 0.05, lookX: -0.5, pitch: 0.06, roll: -0.07, asym: 0.1 }, { shape: 'snap' }],
    [1.25, { jaw: 0.05 }], [1.42, { jaw: 0.12 }], [1.65, { jaw: 0.04, smile: 0.66 }]];
const PE_E12_MIA = [[0, { browUp: 0.8, smile: 0.55, cheek: 0.4, lookX: 0.4, lookY: -0.45, yaw: 0.3, pitch: -0.1, press: 0.3 }],
    [0.6, { lookY: -0.2, press: 0 }], [0.95, { smile: 0.95, cheek: 0.8, squint: 0.55, jaw: 0.1, lookY: -0.05, roll: 0.1 }, { shape: 'snap' }], [1.5, { jaw: 0.02 }]];
shot(PE_T.crown, PE_T.wide, (ctx, lt, t, dur) => {
    const cam = stCam([[0, { x: 30, y: -150, z: 1.2, r: 0 }], [dur, { x: 40, y: -160, z: 1.26, r: 0.003 }]], lt, t, 0.003);
    const place = backOut(peSt(lt, 0.0, 0.32)), laugh = lt > 0.95 ? Math.max(0, Math.sin((lt - 0.95) * 15)) * Math.exp(-(lt - 0.95) * 1.6) : 0;
    const dadP = Object.assign({}, PE_DADC, { peCrownDy: -70 * (1 - place), peCrownRot: -0.12 * (1 - place) });
    // her hands up at the crown while she places it, then down to his arm
    const reach = peSt(lt, 0, 0.12) * (1 - peSt(lt, 0.7, 1.05));
    const r = peTwoShot(ctx, cam, t, lt, { key: 'pe12', mx: 292, blur: 5,
        dad: { P: dadP, ex: Object.assign(peEx(PE_E12_DAD, lt, []), { bob: 0.12 * laugh }), breath: 0.5 + 0.25 * laugh, breathK: 1.4, shrugL: 0.2 * laugh, shrugR: 0.2 * laugh, lean: -0.05 - 0.02 * laugh },
        mia: { P: PE_MIA0, ex: Object.assign(peEx(PE_E12_MIA, lt, []), { bob: 0.08 * laugh }), Lt: PT_LT.party, lean: 0.02 + 0.03 * (1 - peSt(lt, 0, 0.5)) } });
    return r;
}, { post: { grade: t => peGrade(t, 0.26), vig: 0.88, grain: 0.07, bloom: 0.14 }, name: 'E12 her crown on his head; he laughs softly' });

// ============================================================================ E13: wide again (mirrors E1): the party goes on, and he is in it
const PE_E13_DAD = [[0, { smile: 0.5, cheek: 0.45, squint: 0.3, browUp: 0.5, lookX: -0.5, lookY: 0.2, yaw: -0.3, roll: -0.05, pitch: 0.05, tear: 0.3 }],
    [0.92, { lookX: -0.2, lookY: -0.05, yaw: -0.1, smile: 0.6, jaw: 0.08 }, { shape: 'settle' }], [1.5, { lookX: -0.5, lookY: 0.25, yaw: -0.32, jaw: 0.02 }, { shape: 'settle' }]];
const PE_E13_MIA = [[0, { smile: 0.8, cheek: 0.65, squint: 0.45, browUp: 0.6, lookX: -0.3, lookY: -0.1, yaw: -0.2, roll: 0.05 }], [0.8, { lookX: 0.45, yaw: 0.26, roll: 0.1, jaw: 0.08 }, { shape: 'settle' }]];
shot(PE_T.wide, PE_T.tag, (ctx, lt, t, dur) => {
    const cam = stCam([[0, { x: 40, y: -80, z: 1.36, r: 0.004 }], [dur, { x: 0, y: -84, z: 1.28, r: 0 }]], lt, t, 0.003);
    const room = { warm: 1, popT: 0, lit: 7, t, guests: true };
    soft(ctx, 'pe13bg', 2, x => layer(x, cam, 0.6, () => ptRoomBack(x, t, room)));
    // Mia beside him on the chair, leaning on his arm; their joined hands are under the table's edge
    const sway = Math.sin(TAU * (t - PE_T.wide) / (BM.beat * 2));
    peFig(ctx, cam, { P: PE_DADC, ex: peEx(PE_E13_DAD, lt, []), Lt: PT_LT.party, t, cx: 826, cy: 815, s: 0.76, twist: -0.3, lean: -0.05 + 0.01 * sway, armL: null, armR: null, breath: 0.5 + 0.2 * Math.sin(lt * 3), breathK: 1 });
    peFig(ctx, cam, { P: PE_MIA0, ex: peEx(PE_E13_MIA, lt, []), Lt: PT_LT.partyR, t, cx: 785, cy: 925, s: 0.6, twist: 0.3, lean: 0.1 + 0.02 * sway, armL: null, armR: null, breathK: 1 });
    layer(ctx, cam, 1, () => ptTable(ctx, t, room));
    ptConfetti(ctx, t, { warm: 1, n: 24, a: 0.9 });
    bd2Light(ctx, '#3a2c26', ptRoomLights(cam, room));
    soft(ctx, 'pe13fg', 4, x => layer(x, cam, 1.4, () => ptRoomFg(x, t, room)));
}, { post: { grade: t => peGrade(t, 0.24), vig: 0.88, grain: 0.07, bloom: 0.12 }, name: 'E13 wide: the party goes on, and he is in it' });

// ============================================================================ E14: TAG. She ties the balloon's ribbon round his wrist, beside the band
function peRibbon(ctx, pts, w, a = 1) {
    ctx.save(); ctx.globalAlpha = a; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const path = () => { ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length - 1; i++) { const m = [(pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2]; ctx.quadraticCurveTo(pts[i][0], pts[i][1], m[0], m[1]); } const L = pts[pts.length - 1]; ctx.lineTo(L[0], L[1]); };
    ctx.strokeStyle = '#3a0c0a'; ctx.lineWidth = w + 3; path(); ctx.stroke();
    ctx.strokeStyle = '#c0261e'; ctx.lineWidth = w; path(); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,150,130,0.55)'; ctx.lineWidth = w * 0.3; path(); ctx.stroke();
    ctx.restore();
}
function peRubberKnot(ctx, x, y, s) {   // the balloon's red knotted neck, still on the ribbon
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineJoin = 'round';
    ctx.fillStyle = '#3a0c0a'; ctx.beginPath(); ctx.ellipse(0, 0, 9, 7, 0.4, 0, TAU); ctx.fill();
    ctx.fillStyle = lg(ctx, -6, -6, 6, 6, [[0, '#f06050'], [0.6, '#c0261e'], [1, '#7c1412']]); ctx.beginPath(); ctx.ellipse(0, 0, 7, 5.2, 0.4, 0, TAU); ctx.fill();
    ctx.fillStyle = '#c0261e'; ctx.beginPath(); ctx.moveTo(4, -2); ctx.lineTo(16, -8); ctx.lineTo(14, 4); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.beginPath(); ctx.ellipse(-2, -2.4, 2, 1.2, 0.4, 0, TAU); ctx.fill();
    ctx.restore();
}
shot(PE_T.tag, PE_T.fin, (ctx, lt, t, dur) => {
    const cam = stCam([[0, { x: -690, y: 90, z: 1.5, r: 0 }], [dur, { x: -700, y: 96, z: 1.58, r: 0 }]], lt, t, 0.002);
    pv3PartyBg(ctx, cam, t, 'pe14bg', { warm: 1, blur: 8, depth: 0.5, dy: -300, room: { guests: [0, 1, 2] } });
    const b = BM.beat, wrap = easeInOut(peSt(lt, 0.05, b * 1.9), 2), tug = easeOut(peSt(lt, b * 2.0, b * 2.3), 2), tug2 = easeOut(peSt(lt, b * 3.0, b * 3.25), 2);
    layer(ctx, cam, 1, () => {
        ptPovTable(ctx, t, { warm: 1, far: 560, plateDx: 2000, edge: 2600 });
        const V = azbView(pwR3Cam()), { Sd } = peDadFist(V, t, 0.06, 0.18 * (0.5 + pv3hTrem(t)));
        const pc = V.P([14, 0, 8]); ctx.save(); ctx.translate(pc[0], pc[1]); ctx.scale(1, 0.62); ptBalloonScrap(ctx, 0, 0, 1.2 * pc[3] / V.s); ctx.restore();
        peDadHand(ctx, V, Sd, t, 0.2);
        // the ribbon goes round his wrist between the hand and the band: slack and wide while she wraps it, then pulled tight
        // in two tugs; its knot on top, the balloon's red knotted neck still on it
        const E = PW_R3_TUNE.eS || [-44, 6, 14], w0 = Sd.PL.m([-0.2, 0, 0.1]), Wr = V.P(w0), Ep = V.P(E), a = Math.atan2(Wr[1] - Ep[1], Wr[0] - Ep[0]);
        const at = 0.028, bx = lerp(Wr[0], Ep[0], at), by = lerp(Wr[1], Ep[1], at), loose = 1 - 0.75 * tug - 0.25 * tug2, bw = (5.0 + 1.4 * loose) * Wr[3];
        ctx.save(); ctx.globalAlpha = clamp(wrap * 1.5); pwWristband(ctx, bx, by, bw, a + 0.12 * loose, { t, col: '#c8302a', knot: 0, len: 0.2 }); ctx.restore();
        const ua = a + 0.12 * loose, e1 = [bx + Math.sin(ua) * 0.5 * bw, by - Math.cos(ua) * 0.5 * bw], e2 = [bx - Math.sin(ua) * 0.5 * bw, by + Math.cos(ua) * 0.5 * bw];
        const kn = e1[1] < e2[1] ? e1 : e2, w = 0.8 * Wr[3];
        const d = h3.nm(h3.sub(E, w0)), kw = h3.add(h3.add(w0, d, 0.6), [0, 2.6, 0]);
        const pull = 1 + 0.5 * tug + 0.25 * tug2;
        const A = h3.add(kw, [4.2 * pull, 1.4, -3.4 - 0.6 * pull]), Bq = h3.add(kw, [4.6 * pull, 0.8, 2.6 + 0.6 * pull]), pa = V.P(A), pb = V.P(Bq);
        const sag = 0.5 * Wr[3] * loose;
        peRibbon(ctx, [[kn[0], kn[1]], [lerp(kn[0], pa[0], 0.5), lerp(kn[1], pa[1], 0.5) + sag], [pa[0], pa[1]]], w);
        peRibbon(ctx, [[kn[0], kn[1]], [lerp(kn[0], pb[0], 0.5), lerp(kn[1], pb[1], 0.5) + sag], [pb[0], pb[1]]], w);
        if (tug > 0.4) { const L = Wr[3]; peRibbon(ctx, [[kn[0], kn[1]], [kn[0] - 0.9 * L, kn[1] - 1.0 * L], [kn[0] - 0.1 * L, kn[1] - 1.7 * L], [kn[0] + 0.5 * L, kn[1] - 0.3 * L]], w, clamp((tug - 0.4) * 3)); }
        peRubberKnot(ctx, kn[0] + 0.2 * Wr[3], kn[1] + 0.1 * Wr[3], 0.075 * Wr[3]);
        // her hands pinch the ends (fingers toward the knot)
        peMiaHand(ctx, V, h3.add(A, [2.6, 0.9, -0.3]), { flex: 0.6, spread: -0.25, yaw: 0.2, ext: -0.1, roll: 0.1, elbow: h3.add(A, [40, 16, -16]), shadow: false });
        peMiaHand(ctx, V, h3.add(Bq, [2.6, 0.7, 0.3]), { flex: 0.6, spread: -0.25, yaw: -0.15, ext: -0.1, roll: -0.1, elbow: h3.add(Bq, [40, 12, 2]), shadow: false });
    });
    bd2Light(ctx, '#c8a888', [{ x: 420, y: 430, r: 1300, c: '#ffc078', k: 0.7 * bd2Flick(t, 5, 0.7) }, { x: 600, y: 900, r: 800, c: '#ffd8b0', k: 0.3 }], { bloom: false });
}, { post: { grade: t => peGrade(t, 0.24), vig: 0.92, grain: 0.07, bloom: 0.12 }, name: 'E14 TAG: the ribbon round his wrist, beside the band' });

// ============================================================================ E15: FINAL. His face; she takes her crown back for the candles;
// he smiles down at her. Everything converges on A1 (frame 0): the shot is drawn at tau = t - PT_END, so every
// time-driven thing (flicker, guests, kick zoom, the life layer) continues into frame 0, and the pose, the camera and the
// expression blend into A1's own at tau = 0
const PE_E15_DAD = [[0, { smile: 0.3, cheek: 0.25, squint: 0.2, browUp: 0.5, browIn: 0.18, lookX: -0.4, lookY: 0.2, yaw: -0.2, roll: -0.05, pitch: 0.05, tear: 0.4, stream: 0.3, jaw: 0.02 }],
    [0.5, { lookY: -0.1, lookX: -0.5, pitch: 0.0, browUp: 0.55, smile: 0.32 }, { shape: 'settle' }],
    [1.0, { lookY: 0.42, lookX: -0.5, pitch: 0.1, browUp: 0.42, browIn: 0.15, smile: 0.36, cheek: 0.3, jaw: 0.03, squint: 0.16, roll: -0.07, yaw: -0.18, tear: 0.15, stream: 0.0 }, { shape: 'slow' }]];
// main-session review: the arm gesture read as a long detached sleeve; the crown is taken off during the E14 insert
// (an ellipsis on the cutaway), so E15 opens with him bare-headed and nothing crosses the frame
const PE_E15_NOCROWN = true;
shot(PE_T.fin, PE_T.end + 0.5, (ctx, lt, t, dur) => {
    const tau = t - PE_T.end, D = PE_T.end - PE_T.fin, w = smooth(peSt(lt, D - 0.66, D));
    const c1 = stCam([[0, { x: -10, y: 160, z: 0.9, r: 0.004 }], [D, { x: 4, y: 130, z: 0.95, r: -0.004 }]], lt, tau, 0.004), c0 = stCam([[0, { x: 10, y: 0, z: 1.06, r: -0.006 }], [0.9, { x: -6, y: 6, z: 1.13, r: 0 }]], tau, tau, 0.004);
    const cam = { x: lerp(c1.x, c0.x, w), y: lerp(c1.y, c0.y, w), z: lerp(c1.z, c0.z, w), r: lerp(c1.r, c0.r, w) };
    ptPartyBg(ctx, cam, tau, 'a1bg');
    const e1 = peEx(PE_E15_DAD, lt, []), e0 = azEx(PT_A1_DAD, tau, []), ex = {};
    for (const k of new Set([...Object.keys(e1), ...Object.keys(e0)])) { const a = e1[k] ?? TT_EX0[k] ?? 0, b = e0[k] ?? TT_EX0[k] ?? 0; ex[k] = typeof a === 'number' && typeof b === 'number' ? lerp(a, b, w) : (w > 0.5 ? b : a); }
    const cf = bd2Flick(tau, 3, 1), Lt = Object.assign({}, PT_LT.party, { k: PT_LT.party.k * (0.96 + 0.06 * (cf - 1) * 6) });
    // the crown: on his head; her hand (out of frame, top left) lifts it away on the beat after the hit and takes it down to her
    // his own left hand comes up (0.05-0.45), takes the crown by its side (0.45-0.55), lifts it off (0.55-0.8) and lowers it
    // down and out of frame bottom left, to her (0.8-1.13); the arm follows it down and out
    const reachA = easeInOut(peSt(lt, 0.05, 0.3), 2), reachB = easeInOut(peSt(lt, 0.3, 0.47), 2), reach = reachA, u1 = easeInOut(peSt(lt, 0.55, 0.8), 2), u2 = Math.pow(peSt(lt, 0.8, 1.13), 1.6), gone = PE_E15_NOCROWN || lt > 1.13;
    const Dx = -150 * u1 - 380 * u2, Dy = -60 * u1 + 1060 * u2, P = gone ? PT_DAD : Object.assign({}, PE_DADC, { peCrownDy: Dy, peCrownDx: Dx, peCrownRot: -0.25 * u1 - 0.5 * u2 });
    const fo = { P, ex, Lt, t: tau, cx: 585, cy: 835, s: 1.92, twist: -0.22, lean: -0.02 + 0.012 * Math.sin(tau * 5) * w + 0.01 * (1 - w) * Math.sin(lt * 2), armR: null, breathK: 1.2, shrugL: PE_E15_NOCROWN ? 0 : 0.25 * reach * (1 - u2) };
    let R; fo.armL = null;
    ptWithEyeFx((c, ix, iy, Rr) => ptEyeCandles(c, ix, iy, Rr, tau, 1), () => { R = peFig(ctx, cam, Object.assign({ pass: 'body' }, fo)); });
    if (!PE_E15_NOCROWN && lt < 1.4) {
        const grip = peFacePt(R, PT_DAD, ex, 6 + Dx - 100, -214 + Dy), side = peFacePt(R, PT_DAD, ex, -470, -300), rest = [-170, 560], out = peSt(lt, 1.1, 1.4);
        // up beside his head first (never across the face), then in to the crown's side
        const p1 = [lerp(rest[0], side[0], reachA), lerp(rest[1], side[1], reachA)], hd = [lerp(p1[0], grip[0], reachB) - 200 * out, lerp(p1[1], grip[1], reachB) + 500 * out], S = R.G.L.joint, el = peIk(S, hd, 300, 300);
        fo.armL = { hand: hd, elbow: el, curl: [0.62, 0.66, 0.7, 0.72].map(c => c * lerp(0.35, 1, peSt(lt, 0.4, 0.55))), tcurl: 0.6, tang: 0.6, spread: -0.25 };
        const g = peFig(ctx, cam, Object.assign({ pass: 'arms' }, fo))['arm-1'];
        // the wristband and her red ribbon on his wrist
        if (g) layer(ctx, cam, 1, () => { const F = R.f; ctx.save(); ctx.translate(F.x, F.y); ctx.rotate(F.lean || 0); ctx.scale(F.s, F.s);
            const at = k => [lerp(g.wx, g.ex, k), lerp(g.wy, g.ey, k)], b1 = at(0.0), b2 = at(0.1);
            pwWristband(ctx, b2[0], b2[1], 66, g.fa, { t, dust: 0.35, knot: 0.5, len: 0.45 }); pwWristband(ctx, b1[0], b1[1], 62, g.fa, { t, col: '#c8302a', knot: 0, len: 0.2 }); ctx.restore(); });
    }
    glow(ctx, 200, 1700, 900, '#ffb060', 0.2 * cf); glow(ctx, 585, 835, 520, '#ffd9a0', 0.06);
}, { post: { grade: 'rgba(255,160,70,0.3)', vig: 0.9, grain: 0.07, bloom: 0.14 }, name: 'E15 FINAL: she takes her crown back; he smiles down at her (loops into A1)' });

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
        cap(57.40, 60.40, ['Healing takes time.', 'And people who stay.'], ['time', 'stay']);
        cap(61.20, 63.90, ['Some wounds', 'can\'t be seen.'], ['cant', 'be', 'seen'], { size: 84 });
    };
}
