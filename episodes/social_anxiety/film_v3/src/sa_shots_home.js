// ============================================================================
// WHAT SOCIAL ANXIETY FEELS LIKE · the bedroom mirror (shots 5-9, 5.217-12.174). Warm HOME light; the mirror POV
// is rendered as a real reflection (the frame flipped: his mole is on the other side, the posters read backwards).
// ============================================================================
'use strict';
// his outfits: the white tee he got up in, then the ones he tries in front of the mirror, then the hoodie
const SA_FITS = [
    { top: 'shirt', shirtCol: '#8a3e2c' },                     // a rust overshirt
    { top: 'tee', topCol: '#ece6da', hoodCol: '#ece6da', sleeveCol: '#ece6da' },                          // a plain cream tee
    { top: 'cardigan', knit: '#c8a050', tee: '#f0ece4' },        // a mustard cardigan over a white tee
    { top: 'shirt', shirtCol: '#2a3a5a' },                     // a navy shirt
    {},                                                        // the blue hoodie
];
const SA_NOAH_TEE = Object.assign({}, SA_NOAH, { top: 'tee', topCol: '#eeeae2', hoodCol: '#eeeae2', sleeveCol: '#eeeae2', name: 'NoahTee' });
const saFit = k => Object.assign({}, SA_NOAH, SA_FITS[k], { name: 'NoahFit' + k });
// the mirror POV: a camera standing in the wardrobe mirror, the whole frame flipped; o.P his outfit, o.arms
function saMirrorPOV(ctx, t, cam, ex, o = {}) {
    const C = saCam(Object.assign({ pos: [0.62, 1.5, 0.04], yaw: 0, pitch: -0.22, f: 1500 }, cam));
    ctx.save(); ctx.translate(W, 0); ctx.scale(-1, 1);
    saBlurLayer(ctx, 'room', o.blur ?? 1.6, x => saBedroom(x, C, t, {}));
    const r = saNoahAt(ctx, C, 0.62 + (o.dx || 0), 1.58 + (o.dy || 0), 0.85, Math.PI, ex, LT_SA_ROOM, t, { P: o.P, arms: o.armsFn ? o.armsFn(saP(C, 0.62 + (o.dx || 0), 1.58 + (o.dy || 0), 0.85), saScaleAt(C, 0.62, 1.58, 0.85)) : undefined, pack: o.pack });
    ctx.restore();
    // the mirror: its oak frame just inside the edges, a faint sheen across the glass
    ctx.save(); ctx.fillStyle = lg(ctx, 0, 0, 40, 0, [[0, '#5a3e26'], [0.6, '#8a6440'], [1, 'rgba(90,62,38,0)']]); ctx.fillRect(0, 0, 40, H);
    ctx.fillStyle = lg(ctx, W - 40, 0, W, 0, [[0, 'rgba(90,62,38,0)'], [0.4, '#8a6440'], [1, '#5a3e26']]); ctx.fillRect(W - 40, 0, 40, H);
    ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = 'rgba(255,250,240,0.05)'; ctx.beginPath(); ctx.moveTo(140, 0); ctx.lineTo(420, 0); ctx.lineTo(-80, 900); ctx.lineTo(-80, 400); ctx.fill(); ctx.restore();
    return r;
}
const saBreath = (t, k = 1) => 0.5 * k * Math.sin(t * 1.9);
// ---------------------------------------------------------------- shot 5: morning, the room, the first shirt
// wide from the corner by the mirror: he holds the rust overshirt against himself on its hanger, looks into the
// mirror (off left), lowers it to look at it on the lead note (6.087), and on the clap (6.522) flings it onto the
// heap on the chair; the title is still up until 6.05, so his head sits low in the frame
function saHeldShirt(ctx, cx, cy, s, rot, col0, k) {
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot); ctx.scale(s, s);
    // the hanger
    ctx.strokeStyle = '#4a3a2a'; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(0, -60, 30, -60); ctx.quadraticCurveTo(50, -50, 34, -30); ctx.stroke();
    ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(-300, 70); ctx.quadraticCurveTo(0, -10, 300, 70); ctx.stroke();
    // the shirt: shoulders on the hanger, sleeves hanging, a collar, a placket with buttons, a check pattern
    const body = () => { ctx.beginPath(); ctx.moveTo(-90, 20); ctx.lineTo(-300, 80); ctx.quadraticCurveTo(-340, 300, -330, 640); ctx.lineTo(-250, 650); ctx.lineTo(-250, 300); ctx.lineTo(-262, 1160); ctx.quadraticCurveTo(0, 1190, 262, 1160); ctx.lineTo(250, 300); ctx.lineTo(250, 650); ctx.lineTo(330, 640); ctx.quadraticCurveTo(340, 300, 300, 80); ctx.lineTo(90, 20); ctx.quadraticCurveTo(0, 70, -90, 20); ctx.closePath(); };
    body(); ctx.fillStyle = lg(ctx, -330, 0, 330, 0, [[0, col(_dk(col0, 0.25))], [0.4, col0], [1, col(_dk(col0, 0.3))]]); ctx.fill();
    ctx.save(); body(); ctx.clip(); ctx.strokeStyle = col(_dk(col0, 0.45), 0.55); ctx.lineWidth = 16; for (let x = -340; x < 340; x += 90) { ctx.beginPath(); ctx.moveTo(x, -20); ctx.lineTo(x, 1200); ctx.stroke(); }
    for (let y = 40; y < 1200; y += 90) { ctx.beginPath(); ctx.moveTo(-340, y); ctx.lineTo(340, y); ctx.stroke(); }
    ctx.strokeStyle = col(_lt(col0, 0.3), 0.3); ctx.lineWidth = 4; for (let x = -320; x < 340; x += 90) { ctx.beginPath(); ctx.moveTo(x, -20); ctx.lineTo(x, 1200); ctx.stroke(); }
    ctx.fillStyle = lg(ctx, 0, 0, 0, 1200, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,0.25)']]); ctx.fillRect(-400, -40, 800, 1300); ctx.restore();
    body(); ctx.strokeStyle = 'rgba(30,14,8,0.6)'; ctx.lineWidth = 5; ctx.stroke();
    ctx.fillStyle = col(_dk(col0, 0.15)); ctx.beginPath(); ctx.moveTo(-95, 18); ctx.lineTo(-20, 140); ctx.lineTo(0, 70); ctx.lineTo(20, 140); ctx.lineTo(95, 18); ctx.quadraticCurveTo(0, 50, -95, 18); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(30,14,8,0.45)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-14, 140); ctx.lineTo(-14, 1170); ctx.stroke();
    ctx.fillStyle = '#e8dcc8'; for (let y = 200; y < 1150; y += 150) { ellipse(ctx, 6, y, 10, 10); ctx.fill(); }
    ctx.restore();
}
shot(5.2174, 6.9565, (ctx, lt, t) => {
    const u = easeInOut(clamp(lt / 1.74), 2), Lt = LT_SA_ROOM;
    const C = saCam({ pos: [lerp(1.62, 1.5, u), 1.3, lerp(0.18, 0.3, u)], yaw: lerp(-0.6, -0.66, u), pitch: -0.24, f: lerp(860, 930, u), cy: 1340 });
    saBedroom(ctx, C, t, {});
    const look = t < 6.087 ? 1 : 0, low = easeInOut(clamp((t - 6.087) / 0.25), 2), fling = easeIn(clamp((t - 6.522) / 0.22), 2), drop = easeInOut(clamp((t - 6.54) / 0.3), 2);
    const ex = Object.assign({}, SA_EX.tense, { yaw: lerp(-0.25, -0.05, low) * (1 - drop) + 0.05 * drop, pitch: lerp(0.0, 0.32, low) * (1 - drop) + 0.05, lookX: lerp(-0.6, -0.1, low) * (1 - drop) - 0.4 * drop, lookY: lerp(0.0, 0.55, low) * (1 - drop), roll: 0.05 * (1 - low), browIn: 0.45 + 0.2 * low, press: 0.4 * low, breath: saBreath(t), blink: saBlink(t, [5.55, 6.3, 6.85]) });
    // his right arm holds the hanger up under his chin, the left hangs; the shirt goes out of frame on the fling
    const fo = { weight: 0.6, arms: { R: false, L: { w: null } } };
    const fig = saNoahFig(ctx, C, 0.62, 0.95, Math.PI, ex, Lt, t, { P: SA_NOAH_TEE, fo: { arms: { R: false } } });
    if (!fig) return;
    const s = fig.s, E = fig.eye, sk = cvFig2Socket(saP(C, 0.62, 0, 0.95)[0], saP(C, 0.62, 0, 0.95)[1], s, SA_NOAH_TEE, fig.fo, 1);
    let hook = [E[0] + 60 * s, E[1] + 345 * s + 150 * s * low], rot = 0.05 * Math.sin(t * 2) - 0.15 * low;
    if (fling > 0) { hook = [hook[0] + 1800 * s * fling, hook[1] - 400 * s * fling + 900 * s * fling * fling]; rot += 1.4 * fling; }
    if (t < 6.85) saHeldShirt(ctx, hook[0], hook[1], s, rot, '#8a3e2c', 0);
    const hand = fling > 0.15 ? [lerp(hook[0], sk[0] + 120 * s, drop), lerp(hook[1], sk[1] + 900 * s, drop)] : hook;
    const hw = drop > 0.5 ? hand : [hand[0] + 30 * s, hand[1] + 150 * s];
    cvArm2(ctx, sk[0], sk[1], hw[0], hw[1], s, 1, SA_NOAH_TEE, Lt, { sleeve: 'tee', col: SA_NOAH_TEE.topCol, bend: -1, kind: 'teen', hand: { pose: drop > 0.5 ? 'relaxed' : 'fist', roll: 0.3 }, handRot: drop > 0.5 ? undefined : -0.15 });
}, { post: { grade: SA_GRADE.home, vig: 0.85, grain: 0.06 } });
// ---------------------------------------------------------------- shot 6: outfit match cuts on the 3-against-4 ticks
// the mirror POV holds still; on every tick (every three 16ths from 6.957) he is in another outfit with another
// small action: tugging a collar, a turn to check his profile, looking down at a cardigan, a forced half-smile and a
// shake of the head; on the clap (8.261) the hoodie, and he lets his breath out
const SA_TICK = [6.9565, 7.2826, 7.6087, 7.9348, 8.2609];
shot(6.9565, 8.6957, (ctx, lt, t) => {
    let k = 0; for (let i = 0; i < SA_TICK.length; i++) if (t >= SA_TICK[i] - 1e-6) k = i;
    const lk = t - SA_TICK[k], P = saFit(k), br = saBreath(t);
    const ex = Object.assign({}, SA_EX.tense, { breath: br, blink: saBlink(t, [7.15, 7.75, 8.45]) });
    let armsFn;
    if (k === 0) { const tug = easeInOut(clamp(lk / 0.15), 2); Object.assign(ex, { yaw: 0.08, pitch: 0.12, lookY: 0.35, browIn: 0.6, press: 0.35 });
        armsFn = (hp, s) => ({ R: { w: [hp[0] + 150 * s, hp[1] + 560 * s - 30 * s * tug], elbow: [hp[0] + 330 * s, hp[1] + 960 * s], hand: { pose: 'pinch', roll: 0.5 }, handRot: -0.55 } }); }
    if (k === 1) { const tr = easeOut(clamp(lk / 0.14), 2); Object.assign(ex, { yaw: 0.36 * tr, bodyYaw: 0.42 * tr, lookX: -0.55 * tr, browIn: 0.5, browUp: 0.3, press: 0.2 }); }
    if (k === 2) { Object.assign(ex, { pitch: 0.34, lookY: 0.7, browIn: 0.55, browUp: 0.4 });
    }
    if (k === 3) { const sh = clamp((lk - 0.12) / 0.2); Object.assign(ex, { smile: 0.32 * (1 - sh), cheek: 0.15 * (1 - sh), browIn: 0.4 + 0.3 * sh, browUp: 0.3, yaw: 0.16 * Math.sin(sh * Math.PI * 2) , shut: 1 }); }
    if (k === 4) { const ex2 = easeInOut(clamp(lk / 0.4), 2); Object.assign(ex, { shoulders: 0.45 * (1 - ex2), browIn: 0.5 - 0.15 * ex2, browUp: 0.35 - 0.1 * ex2, pitch: -0.04 + 0.06 * ex2, press: 0.1, breath: br + 0.6 * Math.sin(clamp(lk / 0.5) * Math.PI) }); }
    saMirrorPOV(ctx, t, { f: 1450, pitch: -0.24 }, ex, { P, armsFn });
}, { post: { grade: SA_GRADE.home, vig: 0.9, grain: 0.06 } });
// ---------------------------------------------------------------- shot 7: the fringe
// closer: he pushes the fringe off his brow with his fingers (8.75-9.05), looks up at it; it falls straight back
// (9.2-9.45); the hand drops on the beat
shot(8.6957, 9.5652, (ctx, lt, t) => {
    const up = easeInOut(clamp((t - 8.74) / 0.18), 2), push = easeInOut(clamp((t - 8.86) / 0.2), 2), down = easeInOut(clamp((t - 9.15) / 0.2), 2), fall = easeOut(clamp((t - 9.22) / 0.22), 2);
    const ex = Object.assign({}, SA_EX.tense, { fringe: push * (1 - 0.65 * fall), lookY: -0.45 * up * (1 - down) + 0.1, lookX: 0.05, browUp: 0.4 * up, pitch: -0.06 * up, breath: saBreath(t), blink: saBlink(t, [9.3]), press: 0.3 + 0.2 * fall, browIn: 0.4 + 0.25 * fall });
    const armsFn = (hp, s) => { const a = up * (1 - down); if (a < 0.02) return undefined;
        // the hand rises out at the side (never across the throat): the wrist arcs outward, the fingers follow the
        // forearm until the last third, then turn in over the brow
        const w = [lerp(hp[0] + 300 * s, hp[0] + 250 * s - 40 * s * push, a) + 170 * s * Math.sin(Math.PI * a), lerp(hp[1] + 1000 * s, hp[1] - 40 * s - 60 * s * push, a)];
        const el = [lerp(hp[0] + 360 * s, hp[0] + 470 * s, a) + 60 * s * Math.sin(Math.PI * a), lerp(hp[1] + 820 * s, hp[1] + 300 * s, a)];
        const along = Math.atan2(w[1] - el[1], w[0] - el[0]) + Math.PI / 2, kk = smooth((a - 0.55) / 0.45);
        return { R: { w, elbow: el, hand: { poseA: 'relaxed', poseB: 'stroke', k: a, roll: 0.35 }, handRot: lerp(along, -1.15 - 0.2 * push, kk) } }; };
    saMirrorPOV(ctx, t, { f: 1950, pitch: -0.16 }, ex, { P: saFit(4), armsFn, blur: 2.4 });
}, { post: { grade: SA_GRADE.home, vig: 0.95, grain: 0.06 } });
// ---------------------------------------------------------------- shot 8: DROPOUT, the practised smile, stillness
shot(9.5652, 9.9957, (ctx, lt, t) => {
    const T = 9.6;   // everything frozen: no breath, no blink, no hair motion
    const ex = Object.assign({}, SA_EX.practice, { smile: 0.9, cheek: 0.55, browUp: 0.28, browIn: 0.12, wide: 0.15, lookY: 0.0, breath: 0, blink: 0 });
    saMirrorPOV(ctx, T, { f: 2500, pitch: -0.1 }, ex, { P: saFit(4), blur: 3.2 });
}, { post: { grade: 'rgba(110,80,60,0.12)', vig: 1.15, grain: 0.05 } });
// ---------------------------------------------------------------- shot 9a: rehearsing "hi" in the mirror
// the band slams back on 10.0; he lets the smile go, tries it again and mouths "hi" (10.22-10.5); the smile does not
// hold: it collapses, a swallow, his eyes drop off his own reflection
shot(9.9957, 11.3043, (ctx, lt, t) => {
    const hi = clamp((t - 10.22) / 0.3), coll = easeInOut(clamp((t - 10.72) / 0.25), 2), sw = saSwallow(t, 10.86);
    const talk = hi > 0 && hi < 1 ? Math.sin(hi * Math.PI) * (hi < 0.5 ? 0.9 : 0.5) : 0;
    const ex = Object.assign({}, SA_EX.tense, { smile: 0.4 * (1 - coll) * clamp((t - 10.08) / 0.12), cheek: 0.2 * (1 - coll), jaw: 0.35 * talk, talk: talk * 0.6, browIn: 0.35 + 0.3 * coll, browUp: 0.3 + 0.15 * coll,
        lookY: 0.55 * easeInOut(clamp((t - 11.05) / 0.12), 2), lookX: -0.2 * easeInOut(clamp((t - 11.05) / 0.12), 2), press: sw.press, neck: sw.neck, pitch: sw.pitch + 0.04, breath: saBreath(t), blink: saBlink(t, [10.62, 11.18]), shut: talk > 0.05 ? 0 : 1 });
    saMirrorPOV(ctx, t, { f: 1750, pitch: -0.2 }, ex, { P: saFit(4), blur: 2.0 });
}, { post: { grade: SA_GRADE.home, vig: 0.95, grain: 0.06 } });
// ---------------------------------------------------------------- shot 9b: his real face, the straps
// off the mirror's axis (a gentle 3/4 from his left, the room soft behind him), the backpack on; on the clap (11.739)
// both hands come up and grip the straps at the chest, elbows down; the grip tightens, a held breath, a small nod
shot(11.3043, 12.1739, (ctx, lt, t) => {
    const Lt = LT_SA_ROOM, C = saCam({ pos: [0.9 - 0.02 * lt, 1.5, 0.16 + 0.04 * lt], yaw: -0.3, pitch: -0.06, f: 1450, cy: 860 });
    saBlurLayer(ctx, 'room9b', 5, x => saBedroom(x, C, t, {}));
    const g = easeInOut(clamp((t - 11.56) / 0.18), 2), sq = clamp((t - 11.74) / 0.1) * (1 - 0.3 * clamp((t - 11.95) / 0.2)), nod = Math.sin(clamp((t - 11.98) / 0.25) * Math.PI);
    const ex = Object.assign({}, SA_EX.anxious, { lookY: 0.3 - 0.25 * nod + 0.1 * g, lookX: 0.2, pitch: 0.1 + 0.08 * nod, shoulders: 0.3 + 0.2 * sq, press: 0.45 + 0.2 * sq, breath: saBreath(t, 0.4) * (1 - sq), blink: saBlink(t, [11.42, 12.02]) });
    const X = 0.62, Y = 1.58, Z = 0.9, hp = saP(C, X, Y, Z), s = saScaleAt(C, X, Y, Z);
    const hc = saHead(C.pos[0] - X, C.pos[2] - Z), rel = clamp(-saWrap(Math.PI - hc) * 0.85, -0.4, 0.4), e = Object.assign({}, ex, { yaw: rel * 0.8, bodyYaw: rel * 0.9 });
    saPackTop(ctx, hp[0], hp[1], s, SA_NOAH, e, Lt);
    hvFace(ctx, hp[0], hp[1], s, SA_NOAH, e, Lt, t, { arms: { L: false, R: false } });
    saStraps(ctx, hp[0], hp[1], s, SA_NOAH, e, Lt, t, { pull: { L: 0.5 * sq, R: 0.5 * sq } });
    // the arms: hanging at rest, then up to the straps (elbows down by the ribs, fists round the webbing)
    for (const sd of [-1, 1]) { const G = saStrapGeo(hp[0], hp[1], s, SA_NOAH, e, {}, sd), sk = cv2Socket(hp[0], hp[1], s, SA_NOAH, e, {}, sd);
        const tg = [G.mid[0] + sd * 6 * s, G.mid[1] + 150 * s - 20 * s * sq], rest = [sk[0] + sd * 60 * s, sk[1] + 1050 * s];
        const w = [lerp(rest[0], tg[0], g), lerp(rest[1], tg[1], g)], el = [sk[0] + sd * lerp(40, 120, g) * s, sk[1] + lerp(540, 470, g) * s];
        cvArm2(ctx, sk[0], sk[1], w[0], w[1], s, sd, SA_NOAH, Lt, { sleeve: 'hoodie', col: SA_NOAH.hoodCol, elbow: el, hand: { poseA: 'relaxed', poseB: 'fist', k: g * (0.6 + 0.35 * sq), roll: 0.85 }, handRot: g > 0.01 ? lerp(Math.PI * sd, sd * 0.25, g) : undefined, rootFade: 0.0 }); }
}, { post: { grade: SA_GRADE.home, vig: 1.0, grain: 0.06 } });
