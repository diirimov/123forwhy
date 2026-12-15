// ============================================================================
// COTARD SYNDROME V2 · passers-by. A side-view walker with a real walk cycle (V1 used scissoring silhouettes):
//   each leg is a 2-bone IK chain; the stance foot stays planted and slides back at walking speed, the swing foot
//   arcs forward with a lift; the hips are lowest at heel contact and highest at mid-stance (two bobs per stride),
//   the pelvis and shoulders counter-rotate (the arms swing against the legs), the head rides the bob a beat late.
//   Clothing varies per walker: coat (to the knee), jacket, dress/skirt, trousers, scarf, hat (beanie or brimmed),
//   bag (shoulder or tote), hair (short, long, bun). Feet at y = 0; the figure is ~640 units tall; dir +1 faces +x.
//   o.sil: draw it all in one colour (a backlit silhouette).
// ============================================================================
'use strict';
const CS_PED_COLS = {
    coat: ['#4a5a6e', '#6e4a3e', '#2e3a4a', '#7a6a52', '#5a3a4a', '#3e4e3e', '#8a5a3a'],
    top: ['#c8b8a0', '#a83a3a', '#3a5a7a', '#e0c070', '#5a7a5a', '#7a4a6a', '#d8d0c4'],
    pants: ['#2a2e3a', '#3a3430', '#4a4e5a', '#5a4a3a', '#1e2228'],
    hair: ['#2a1c14', '#5a3a22', '#8a6a3a', '#1a1a1e', '#6a5a50', '#a8a098'],
    skin: ['#efcdb6', '#d9ad90', '#b88866', '#8a5e40', '#f2d6c4', '#6e4a34'],
    acc: ['#c84a3a', '#e0b050', '#3a6a8a', '#efe4cf', '#6a3a5a', '#2a6a5a'],
};
// a seeded wardrobe
function csPedLook(seed) {
    const r = rngFrom(seed * 7.13 + 3), pick = a => a[Math.floor(r() * a.length)];
    const kind = r(), dress = kind < 0.22, coat = !dress && kind < 0.58;
    return { dress, coat, jacket: !dress && !coat, top: pick(CS_PED_COLS.top), coatC: pick(CS_PED_COLS.coat), pants: pick(CS_PED_COLS.pants), hair: pick(CS_PED_COLS.hair), skin: pick(CS_PED_COLS.skin),
        hairStyle: dress ? (r() < 0.6 ? 'long' : 'bun') : (r() < 0.65 ? 'short' : r() < 0.5 ? 'long' : 'bun'), hat: r() < 0.28 ? (r() < 0.5 ? 'beanie' : 'brim') : null, hatC: pick(CS_PED_COLS.acc),
        scarf: r() < 0.35 ? pick(CS_PED_COLS.acc) : null, bag: r() < 0.4 ? (r() < 0.5 ? 'shoulder' : 'tote') : null, bagC: pick(CS_PED_COLS.coat), shoes: r() < 0.5 ? '#1a1414' : '#5a3a2a',
        h: 0.92 + r() * 0.16, w: 0.9 + r() * 0.2, stride: 0.9 + r() * 0.2 };
}
function csPed(ctx, x, y, s, ph, dir, L, o = {}) {
    const sil = o.sil, C = c => sil || c, u0 = ((ph / TAU) % 1 + 1) % 1, hh = L.h, S = 64 * L.stride;
    const hipY = -312 * hh + 7 * Math.cos(TAU * 2 * (u0 - 0.05)), lean = 0.05;
    ctx.save(); ctx.translate(x, y); ctx.scale(s * dir, s); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const ink = sil ? null : 'rgba(26,18,22,0.85)';
    const foot = off => { const u = (u0 + off) % 1; if (u < 0.6) { const v = u / 0.6; return [lerp(S, -S, v), 0, 0]; }
        const v = (u - 0.6) / 0.4; return [lerp(-S, S, smooth(v)), -34 * Math.sin(Math.PI * v), Math.sin(Math.PI * v)]; };
    const leg = (off, far) => {
        const [fx, fy, sw] = foot(off), hip = [far ? -4 : 6, hipY], th = 152 * hh, sh = 150 * hh;
        const ank = [fx, fy - 18], [kx, ky] = ik(hip[0], hip[1], ank[0], ank[1], th, sh, -1);   // the knee bends forward (+x)
        const col = far ? csMix(C(L.dress ? L.skin : L.pants), '#000000', sil ? 0 : 0.25) : C(L.dress ? L.skin : L.pants);
        const lw = L.dress ? 22 : 34;
        if (ink) { ctx.strokeStyle = ink; ctx.lineWidth = lw + 6; ctx.beginPath(); ctx.moveTo(...hip); ctx.lineTo(kx, ky); ctx.lineTo(...ank); ctx.stroke(); }
        ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(...hip); ctx.lineTo(kx, ky); ctx.lineTo(...ank); ctx.stroke();
        // the shoe: toes up on the swing, flat in stance, heel lifting at push-off
        const pu = (u0 + off) % 1, heel = pu > 0.45 && pu < 0.6 ? (pu - 0.45) / 0.15 : 0, toeA = sw > 0 ? -0.25 * sw : heel * 0.5;
        ctx.save(); ctx.translate(ank[0], ank[1] + 10); ctx.rotate(-toeA); ctx.fillStyle = far && !sil ? csMix(C(L.shoes), '#000', 0.2) : C(L.shoes);
        ctx.beginPath(); ctx.roundRect(-16, -8, 62, 22, 10); ctx.fill(); if (ink) { ctx.strokeStyle = ink; ctx.lineWidth = 3; ctx.stroke(); } ctx.restore();
    };
    const arm = (off, far) => {   // swings against the same-side leg
        const a = -0.42 * Math.cos(TAU * (u0 + off)) * L.stride, sh = [far ? -8 : 10, hipY - 228 * hh], e = [sh[0] + Math.sin(a) * 130 * hh, sh[1] + Math.cos(a) * 130 * hh];
        const a2 = a + 0.25 + 0.2 * Math.max(0, a), w = [e[0] + Math.sin(a2) * 120 * hh, e[1] + Math.cos(a2) * 120 * hh];
        const col = far ? csMix(C(L.coat ? L.coatC : L.jacket ? L.coatC : L.top), '#000000', sil ? 0 : 0.25) : C(L.coat ? L.coatC : L.jacket ? L.coatC : L.top);
        if (ink) { ctx.strokeStyle = ink; ctx.lineWidth = 34; ctx.beginPath(); ctx.moveTo(...sh); ctx.lineTo(...e); ctx.lineTo(...w); ctx.stroke(); }
        ctx.strokeStyle = col; ctx.lineWidth = 28; ctx.beginPath(); ctx.moveTo(...sh); ctx.lineTo(...e); ctx.lineTo(...w); ctx.stroke();
        ctx.fillStyle = far && !sil ? csMix(C(L.skin), '#000', 0.2) : C(L.skin); ctx.beginPath(); ctx.ellipse(w[0] + Math.sin(a2) * 18, w[1] + Math.cos(a2) * 18, 13, 17, -a2, 0, TAU); ctx.fill();
        return w;
    };
    // far side first
    if (L.bag === 'tote' && !o.noBag) { /* carried on the far arm: drawn with it */ }
    const wf = arm(0.5, true);
    if (L.bag === 'tote') { ctx.fillStyle = csMix(C(L.bagC), '#000', sil ? 0 : 0.15); ctx.beginPath(); ctx.roundRect(wf[0] - 30, wf[1] + 6, 64, 70, 8); ctx.fill(); if (ink) { ctx.strokeStyle = ink; ctx.lineWidth = 3; ctx.stroke(); } }
    leg(0.5, true);
    // the torso + skirt/coat, leaning a little into the walk
    ctx.save(); ctx.translate(0, hipY); ctx.rotate(lean);
    const tw = 62 * L.w, topC = C(L.coat || L.jacket ? L.coatC : L.top), sway = 4 * Math.sin(TAU * u0);
    if (L.dress) { ctx.fillStyle = C(L.top); ctx.beginPath(); ctx.moveTo(-tw * 0.7, -40); ctx.lineTo(tw * 0.75, -40); ctx.lineTo(tw * 1.15 + sway, 120 * hh); ctx.lineTo(-tw * 1.1 + sway, 120 * hh); ctx.closePath(); ctx.fill(); if (ink) { ctx.strokeStyle = ink; ctx.lineWidth = 3; ctx.stroke(); } }
    ctx.fillStyle = topC; ctx.beginPath(); ctx.moveTo(-tw * 0.62, -248 * hh); ctx.quadraticCurveTo(-tw * 0.85, -120 * hh, -tw * 0.7, L.coat ? 150 * hh : 10); ctx.lineTo(tw * 0.78 + (L.coat ? sway * 2 : 0), L.coat ? 150 * hh : 10); ctx.quadraticCurveTo(tw * 0.9, -130 * hh, tw * 0.55, -250 * hh); ctx.closePath(); ctx.fill();
    if (ink) { ctx.strokeStyle = ink; ctx.lineWidth = 3; ctx.stroke(); }
    if (!sil) {   // a fold line, a belt or the coat's edge, the collar
        ctx.strokeStyle = csA(csMix(topC, '#000', 0.4), 0.5); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(tw * 0.5, -230 * hh); ctx.lineTo(tw * 0.62, L.coat ? 140 * hh : 0); ctx.stroke();
        if (L.jacket) { ctx.fillStyle = C(L.top); ctx.beginPath(); ctx.moveTo(tw * 0.3, -246 * hh); ctx.lineTo(tw * 0.62, -246 * hh); ctx.lineTo(tw * 0.6, -150 * hh); ctx.closePath(); ctx.fill(); }
    }
    if (L.scarf) { ctx.fillStyle = C(L.scarf); ctx.beginPath(); ctx.roundRect(-tw * 0.5, -262 * hh, tw * 1.1, 34, 14); ctx.fill(); ctx.beginPath(); ctx.moveTo(tw * 0.35, -240 * hh); ctx.lineTo(tw * 0.62 - sway, -150 * hh); ctx.lineTo(tw * 0.38 - sway, -150 * hh); ctx.closePath(); ctx.fill(); }
    if (L.bag === 'shoulder') { ctx.strokeStyle = C(csMix(L.bagC, '#000', 0.3)); ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(tw * 0.3, -246 * hh); ctx.lineTo(-tw * 0.6, -40); ctx.stroke(); ctx.fillStyle = C(L.bagC); ctx.beginPath(); ctx.roundRect(-tw * 1.05, -60, 70, 66, 10); ctx.fill(); if (ink) { ctx.strokeStyle = ink; ctx.lineWidth = 3; ctx.stroke(); } }
    // head: neck, skull, hair, hat (the head rides the bob a little late)
    const hb = 2 * Math.cos(TAU * 2 * (u0 - 0.12));
    ctx.translate(4, -250 * hh + hb);
    ctx.fillStyle = C(L.skin); ctx.fillRect(-10, -40, 26, 46);
    ctx.beginPath(); ctx.ellipse(10, -78, 36, 44, 0.08, 0, TAU); ctx.fill(); if (ink) { ctx.strokeStyle = ink; ctx.lineWidth = 3; ctx.stroke(); }
    if (!sil) { ctx.fillStyle = csMix(C(L.skin), '#000', 0.25); ctx.beginPath(); ctx.ellipse(44, -70, 6, 9, 0, 0, TAU); ctx.fill(); }   // the nose
    ctx.fillStyle = C(L.hair);
    if (L.hairStyle === 'long') { ctx.beginPath(); ctx.moveTo(-28, -112); ctx.quadraticCurveTo(14, -134, 44, -100); ctx.lineTo(18, -96); ctx.quadraticCurveTo(-10, -60, -34 - sway, 20); ctx.lineTo(-44 - sway, -20); ctx.quadraticCurveTo(-48, -80, -28, -112); ctx.fill(); }
    else if (L.hairStyle === 'bun') { ctx.beginPath(); ctx.moveTo(-26, -100); ctx.quadraticCurveTo(10, -136, 44, -98); ctx.lineTo(16, -94); ctx.quadraticCurveTo(-14, -84, -24, -56); ctx.closePath(); ctx.fill(); ctx.beginPath(); ctx.arc(-28, -102, 20, 0, TAU); ctx.fill(); }
    else { ctx.beginPath(); ctx.moveTo(-26, -96); ctx.quadraticCurveTo(10, -134, 46, -98); ctx.lineTo(20, -96); ctx.quadraticCurveTo(-6, -90, -22, -60); ctx.closePath(); ctx.fill(); }
    if (L.hat === 'beanie') { ctx.fillStyle = C(L.hatC); ctx.beginPath(); ctx.ellipse(8, -104, 42, 30, 0.08, Math.PI, TAU); ctx.fill(); ctx.fillRect(-34, -110, 84, 14); }
    else if (L.hat === 'brim') { ctx.fillStyle = C(L.hatC); ctx.fillRect(-36, -118, 92, 10); ctx.beginPath(); ctx.roundRect(-18, -152, 58, 38, 8); ctx.fill(); }
    ctx.restore();
    // near side
    leg(0, false);
    arm(0, false);
    ctx.restore();
}
// a lane of walkers crossing at depth: o = { y (feet), s, n, speed (px/s at s), seed, dir (0 = both), smear, a, sil, blur }
function csPedLane(ctx, t, o) {
    const r = rngFrom(o.seed || 1), span_ = o.span || 2600;
    const list = [];
    for (let i = 0; i < o.n; i++) {
        const dir = o.dir || (r() < 0.5 ? 1 : -1), sp = o.speed * (0.8 + r() * 0.4), x0 = r() * span_, s = o.s * (0.9 + r() * 0.2), L = csPedLook((o.seed || 1) * 31 + i);
        const x = ((x0 + dir * t * sp) % span_ + span_) % span_ - (span_ - W) / 2, cyc = 2 * 128 * L.stride * s;   // one stride (two steps) per 2S of travel
        list.push({ x, s, dir, L, ph: TAU * (t * sp / cyc) + i * 1.7, dy: (r() - 0.5) * 30 * s });
    }
    list.sort((a, b) => a.s - b.s);
    for (const p of list) {
        for (let k = (o.smear || 1) - 1; k >= 0; k--) { ctx.globalAlpha = (o.a ?? 1) * (k === 0 ? 1 : 0.28 / k); csPed(ctx, p.x - p.dir * k * 26 * p.s, o.y + p.dy, p.s, p.ph - k * 0.12, p.dir, p.L, { sil: o.sil }); }
    }
    ctx.globalAlpha = 1;
}
