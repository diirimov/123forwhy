// ============================================================================
// HANTAVIRUS 1993 · shot kit: pose factories, run/walk/gasp styles, close-up framing, transitions, text.
// ============================================================================
'use strict';
const HV_HEAD = 744;                     // feet -> head centre in figure units (scaled by s * ch.h)
const hvHeadY = (cy, s, ch) => cy + HV_HEAD * s * (ch.h || 1);   // the p.y that puts the head centre at cy
// a pose factory: o.pose = object or fn(tt) -> partial pose; o.emo preset / fn; o.seed for life(); o.look
function hvP(o) {
    const PP = pers(o.seed || 1);
    return tt => {
        const base = typeof o.pose === 'function' ? o.pose(tt) : (o.pose || {});
        const p = P_(Object.assign({ x: o.x, y: o.y, s: o.s, light: o.light || LT.dusk, handL: HV_HANG, handR: HV_HANG, armL: { ik: [-60, 170], bend: 1 }, armR: { ik: [60, 170], bend: -1 } }, base));
        if (typeof o.x === 'function') p.x = o.x(tt);
        if (typeof o.y === 'function') p.y = o.y(tt);
        if (o.life !== false) life(p, tt, PP, { lookAt: typeof o.look === 'function' ? o.look(tt) : o.look });
        const em = typeof o.emo === 'function' ? o.emo(tt) : o.emo;
        if (em) emote(p, em, o.emoK ?? 1);
        if (o.after) o.after(p, tt);
        p.t = tt; return p;
    };
}
// a jog: one footfall per beat on the kick, arms bent and pumping opposite, a forward lean
STY.run = (t, P, k, o) => {
    const C = beatGrid(BEAT / (o.rate || 1), o.off ?? 0), s = o.s || 1;
    const st = stepper(t, C, { width: 16, lift: 70 * k, us: 0.2, transfer: 0.25, shape: 'stamp', swingIn: 20, travel: (tc) => o.vx ? ((tc) - t) * o.vx / s : 0 });
    const p = bodyFrom(st, k, { shift: 10, depth: 30, riseAmt: 22, hipRot: 0.1, chestRot: 0.14, counter: 0.9, nod: 0.06 });
    const sw = swingSide(st), g = Math.sin(st.u * Math.PI) * sw;
    p.armL = A(-70 + 60 * g, 40 - 50 * g, -1, 1); p.armR = A(70 + 60 * g, 40 + 50 * g, 1, -1);
    p.handL = { curl: [0.5, 0.6, 0.65, 0.7, 0.5], spread: 0, rot: -0.4 }; p.handR = { curl: [0.5, 0.6, 0.65, 0.7, 0.5], spread: 0, rot: 0.4 };
    p.lean += 0.1 * (o.dir || 1); p.pitch = (p.pitch || 0) + 0.02;
    p.handDrag = 0.6; p.headLoose = 0.7;
    return p;
};
// a walk (one step per beat, travels with o.vx px/s), arms swing low
STY.walk = (t, P, k, o) => {
    const C = beatGrid(BEAT * (o.per || 1), o.off ?? 0), s = o.s || 1, vx = o.vx || 0;
    const st = stepper(t, C, { width: 26, lift: 26 * k, us: 0.3, transfer: 0.4, travel: (tc) => vx ? (tc - t) * vx / s : 0 });
    const p = bodyFrom(st, k, { shift: 14, depth: 16, riseAmt: 8 });
    const sw = swingSide(st), g = Math.sin(st.u * Math.PI) * sw;
    if (!o.keepArms) { p.armL = A(-66 + 34 * g, 168, -1, 1); p.armR = A(66 + 34 * g, 168, 1, -1); p.handL = HV_HANG; p.handR = HV_HANG; }
    p.lean += Math.sign(vx) * 0.03;
    return p;
};
// lockstep: the CDC team, every boot on the kick (no sway)
STY.lock = (t, P, k, o) => { const p = STY.walk(t, P, k * 1.2, Object.assign({}, o, { off: 0 })); p.head = 0; return p; };
// a laboured breath: shoulders rise, chest heaves on every beat (o.rate), the head tips back on the inhale
function hvGasp(p, t, k = 1, per = BEAT) {
    const ph = (t % per) / per, inh = ph < 0.35 ? easeOut(ph / 0.35, 2) : 1 - easeInOut((ph - 0.35) / 0.65, 2);
    p.chestY = (p.chestY || 0) - inh * 10 * k; p.shL = (p.shL || 0) + inh * 0.5 * k; p.shR = (p.shR || 0) + inh * 0.5 * k; p.pitch = (p.pitch || 0) - inh * 0.12 * k;
    p.mouthOpen = Math.max(p.mouthOpen || 0, 0.25 + 0.4 * inh * k); p.browIn = Math.max(p.browIn || 0, 0.7 * k);
    return inh;
}
// a person standing in frame: shorthand for hvPerson + hvP
function hvFigure(ctx, ch, o, t, ro = {}) { return hvPerson(ctx, ch, hvP(o), t, ro); }
// a lit dancer row from dz
function hvRow(ctx, t, seeds, y, s, o = {}) {
    seeds.forEach((sd, i) => { const n = seeds.length, x = (o.x0 ?? -120) + (i + 0.5) / n * ((o.x1 ?? W + 120) - (o.x0 ?? -120)) + (hash(sd) - 0.5) * 50;
        hvPerson(ctx, o.chars ? o.chars[i] : hvTown(sd), dz(sd, Object.assign({ style: o.style || 'line', thumbs: i % 3 === 0, x, y: y + (hash(sd * 3) - 0.5) * 14, s, light: o.light || LT.dusk, k: o.k ?? 0.8, emo: o.emo || 'calm', look: o.look }, o.dz || {})), t, { shA: o.shA ?? 0.45 }); });
}
// cut helpers: a white flash on a cut (kept soft), a fade from black, a whip smear
function hvFlash(ctx, tl, len = 0.12, a = 0.5, c = '255,250,240') { const k = 1 - tl / len; if (k > 0) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = `rgba(${c},${a * k * k})`; ctx.fillRect(0, 0, W, H); ctx.restore(); } }
function hvFade(ctx, a, c = '0,0,0') { if (a <= 0) return; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = `rgba(${c},${a})`; ctx.fillRect(0, 0, W, H); ctx.restore(); }
// underwater caustics over the frame (the "drowning on dry land" motif): rippling light bands + a blue-green tint
function hvCaustics(ctx, t, a = 0.5, o = {}) {
    if (a <= 0.003) return;
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = col(o.tint || '#4aa0b8', 0.55 * a); ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'lighter';
    for (let k = 0; k < 16; k++) { const y0 = (k / 16) * (H + 200) - 100 + Math.sin(t * 0.7 + k) * 20; ctx.strokeStyle = col('#c8fff8', 0.09 * a); ctx.lineWidth = 10 + hash(k) * 16; ctx.beginPath();
        for (let x = -40; x <= W + 40; x += 40) { const y = y0 + Math.sin(x * 0.012 + t * 2.1 + k * 1.7) * 30 + Math.sin(x * 0.031 - t * 1.4 + k) * 14; x < 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } ctx.stroke(); }
    // light rays from above
    for (let k = 0; k < 5; k++) { const x = 140 + k * 220 + Math.sin(t * 0.5 + k) * 60; ctx.fillStyle = lg(ctx, x, 0, x - 200, H, [[0, col('#d8fff8', 0.16 * a)], [1, col('#d8fff8', 0)]]); ctx.beginPath(); ctx.moveTo(x - 30, 0); ctx.lineTo(x + 30, 0); ctx.lineTo(x - 120, H); ctx.lineTo(x - 300, H); ctx.closePath(); ctx.fill(); }
    ctx.restore();
}
// rising bubbles from a point (mouth), deterministic per index; o.burst = extra on an event
function hvBubbles(ctx, t, x, y, n, a = 1, o = {}) {
    ctx.save();
    for (let i = 0; i < n; i++) { const per = 1.4 + hash(i * 3) * 1.2, ph = ((t + hash(i) * per) % per) / per, r = (4 + hash(i * 7) * 14) * (o.s || 1) * (0.6 + ph * 0.6);
        const bx = x + Math.sin(ph * 8 + i) * 18 * ph + (hash(i * 5) - 0.5) * 40 * ph * (o.spread || 1), by = y - ph * (o.rise || 900);
        const al = a * Math.sin(Math.min(1, ph * 1.3) * Math.PI) * 0.9; if (al <= 0.01) continue;
        ctx.strokeStyle = `rgba(230,255,255,${al})`; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(bx, by, r, 0, TAU); ctx.stroke();
        ctx.fillStyle = `rgba(200,250,255,${al * 0.25})`; ctx.fill(); ctx.fillStyle = `rgba(255,255,255,${al})`; ctx.beginPath(); ctx.arc(bx - r * 0.35, by - r * 0.35, r * 0.25, 0, TAU); ctx.fill(); }
    ctx.restore();
}
// desaturate + darken the frame for the freeze (applied after the scene, before post)
function hvFreezeLook(ctx, k) { if (k <= 0) return; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'saturation'; ctx.fillStyle = `rgba(128,128,128,${0.85 * k})`; ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = `rgba(140,170,190,${0.6 * k})`; ctx.fillRect(0, 0, W, H); ctx.restore(); }

// ---------------------------------------------------------------- text: the narration statement, the place/year title, captions, the end card
const HV_NARR = [   // measured word onsets (s) of the opening line (Kokoro bm_george 1.3x, voice start 0.12)
    { w: 'In', t: 0.13 }, { w: '1993,', t: 0.43 }, { w: 'people', t: 1.46 }, { w: 'started', t: 1.86 }, { w: 'drowning', t: 2.21, hl: 1 }, { w: 'on', t: 2.6 }, { w: 'dry', t: 2.7, hl: 1 }, { w: 'land.', t: 2.95, hl: 1 },
];
function hvStatement(ctx, t) {
    if (t > 4.05) return;
    const out = easeIn(span(t, 3.7, 4.0), 2);
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    const y0 = CAP_Y - 40;
    ctx.globalAlpha = 1 - out; ctx.fillStyle = vgr(ctx, y0 - 170, y0 + 210, [[0, 'rgba(0,0,0,0)'], [0.3, 'rgba(4,8,14,0.55)'], [0.7, 'rgba(4,8,14,0.55)'], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(0, y0 - 170, W, 380);
    // line 1 "In 1993," then lines 2-3 replace it
    const phase2 = t >= 1.42;
    const lines = phase2 ? [HV_NARR.slice(2, 5), HV_NARR.slice(5)] : [HV_NARR.slice(0, 2)];
    lines.forEach((ln, li) => {
        const size = phase2 ? 76 : 96; ctx.font = `800 ${size}px Inter`;
        const ws = ln.map(o => ctx.measureText(o.w).width), sp = size * 0.28, tot = ws.reduce((a, b) => a + b, 0) + sp * (ln.length - 1);
        let x = W / 2 - tot / 2; const y = phase2 ? y0 - 50 + li * 100 : y0;
        ln.forEach((o, i) => { const k = easeOut(span(t, o.t - 0.06, o.t + 0.12), 3); if (k <= 0) { x += ws[i] + sp; return; }
            const pop = o.hl ? 1 + 0.25 * (1 - k) : 1 + 0.08 * (1 - k);
            ctx.save(); ctx.translate(x + ws[i] / 2, y + 16 * (1 - k)); ctx.scale(pop, pop); ctx.globalAlpha = (1 - out) * k;
            ctx.lineWidth = 13; ctx.strokeStyle = 'rgba(0,0,0,0.92)'; ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 16; ctx.shadowOffsetY = 4; ctx.strokeText(o.w, 0, 0); ctx.shadowColor = 'transparent';
            ctx.fillStyle = o.hl ? '#8ae8ff' : '#ffffff'; ctx.fillText(o.w, 0, 0); ctx.restore(); x += ws[i] + sp; });
    });
    ctx.restore();
}
// the place/year title at the top of the frame
function hvPlaceTitle(ctx, t, t0, t1) {
    if (t < t0 || t > t1 + 0.4) return;
    const a = easeOut(span(t, t0, t0 + 0.25), 3) * (1 - easeIn(span(t, t1, t1 + 0.35), 2));
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.globalAlpha = a;
    ctx.fillStyle = vgr(ctx, 120, 560, [[0, 'rgba(0,0,0,0)'], [0.35, 'rgba(8,4,10,0.5)'], [0.65, 'rgba(8,4,10,0.5)'], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(0, 120, W, 440);
    ctx.font = '800 60px Inter'; ctx.lineWidth = 10; ctx.strokeStyle = 'rgba(0,0,0,0.9)'; ctx.fillStyle = '#f4ead8';
    const sp = 10 + 14 * (1 - easeOut(span(t, t0, t0 + 1.2), 3));
    ctx.strokeText('FOUR CORNERS, USA', W / 2, 270); spacedFill(ctx, 'FOUR CORNERS, USA', W / 2, 270, sp, false);
    const k2 = easeOut(span(t, t0 + 0.12, t0 + 0.45), 3); ctx.save(); ctx.translate(W / 2, 400); ctx.scale(1 + 0.15 * (1 - k2), 1 + 0.15 * (1 - k2)); ctx.globalAlpha = a * k2;
    ctx.font = '700 150px Cinzel'; ctx.lineWidth = 14; ctx.strokeText('1993', 0, 0); const g = ctx.createLinearGradient(0, -80, 0, 60); g.addColorStop(0, '#fff4d8'); g.addColorStop(0.5, '#f0c070'); g.addColorStop(1, '#9a5a1a'); ctx.fillStyle = g; ctx.fillText('1993', 0, 0); ctx.restore();
    const rw = 300 * easeOut(span(t, t0 + 0.1, t0 + 0.7), 3); ctx.strokeStyle = '#e8b45a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(W / 2 - rw, 326); ctx.lineTo(W / 2 + rw, 326); ctx.stroke();
    ctx.restore();
}
function spacedFill(ctx, str, x, y, sp, stroke) { const ws = [...str].map(c => ctx.measureText(c).width), tot = ws.reduce((a, b) => a + b, 0) + sp * (str.length - 1); let cx = x - tot / 2; [...str].forEach((c, i) => { if (stroke) ctx.strokeText(c, cx + ws[i] / 2, y); ctx.fillText(c, cx + ws[i] / 2, y); cx += ws[i] + sp; }); }
// the end card: HANTAVIRUS / It's still out there.
function hvEndCard(ctx, t, t0, t1) {
    if (t < t0) return;
    const a = easeOut(span(t, t0, t0 + 0.3), 3) * (1 - easeIn(span(t, t1 - 0.25, t1), 2));
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    const y = 1300; ctx.globalAlpha = a;
    ctx.fillStyle = vgr(ctx, y - 260, y + 240, [[0, 'rgba(0,0,0,0)'], [0.3, 'rgba(4,2,6,0.6)'], [0.7, 'rgba(4,2,6,0.6)'], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(0, y - 260, W, 500);
    const k1 = easeOut(span(t, t0, t0 + 0.35), 3), hit = decayFrom('impact', t, 0.4);
    ctx.save(); ctx.translate(W / 2, y - 80); ctx.scale(1 + 0.06 * (1 - k1) + hit * 0.04, 1 + 0.06 * (1 - k1) + hit * 0.04);
    ctx.font = '700 118px Cinzel'; ctx.lineWidth = 16; ctx.strokeStyle = 'rgba(0,0,0,0.92)';
    const sp = 6 + 16 * (1 - easeOut(span(t, t0, t0 + 1.4), 3)); const g = ctx.createLinearGradient(0, -70, 0, 60); g.addColorStop(0, '#fff4d8'); g.addColorStop(0.5, '#f0c070'); g.addColorStop(1, '#9a5a1a'); ctx.fillStyle = g;
    spacedFill(ctx, 'HANTAVIRUS', 0, 0, sp, true); ctx.restore();
    const k2 = easeOut(span(t, t0 + 0.55, t0 + 0.9), 3); ctx.globalAlpha = a * k2;
    ctx.font = '800 78px Inter'; ctx.lineWidth = 13; ctx.strokeStyle = 'rgba(0,0,0,0.92)'; ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 16; ctx.shadowOffsetY = 4;
    ctx.strokeText('It’s still out there.', W / 2, y + 70); ctx.shadowColor = 'transparent'; ctx.fillStyle = '#ff5a46'; ctx.fillText('It’s still out there.', W / 2, y + 70);
    ctx.restore();
}
