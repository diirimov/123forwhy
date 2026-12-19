// ============================================================================
// STOCKHOLM SYNDROME — 1973 · full film V3, section F (21.8182–29.0909 s, bars 13–16): UNEXPECTED KINDNESS
// Night in the vault. Elin (the hostage in the mustard turtleneck) is shivering; the gunman notices, takes off his
// leather jacket and lays it over her shoulders; Karin watches, confused. Practical, not romantic: no lingering
// touch, no smiles traded, his gun stays in view and within his reach.
//   F1 21.818 night falls: the lamp turned down, high wide; F2 22.727 Elin shivering, close; F3 23.636 he notices,
//   takes the jacket off; F4 25.000 the jacket laid over her shoulders (settles on 25.4545, A major 9); F5 26.364
//   over Karin's shoulder: Elin closes the lapels, he steps back to his gun; F6 27.273 Karin, E7#9: confusion;
//   F7 28.636 the fill: Elin in the collar, the shivering stops.
// Reusable (G/H/I): sFJacketDrape (the jacket over a seated person's shoulders), sFSitter (a person sitting on the
// floor, knees up, arms crossed or holding the lapels, optionally in the jacket), SF_POS (night-1 positions).
// ============================================================================
'use strict';
ssSection(21.8182, 29.0909, 'F');
const SF_LEATHER = '#5e3a22', SF_LINING = '#6e3036', SF_STITCH = '#b08a60', SF_PANTS = '#46352a', SF_SHOE = '#2a1a10';
// night 1 in the vault (metres; the door is at the back, x 0.45): who sleeps where
// (gun: where he stands by the door; rifle: his gun propped against the back wall, the butt on the floor; gunKneel:
// where he knelt to lay the jacket on Elin)
const SF_POS = { gun: [-0.3, 4.4], rifle: [-0.98, 4.74], elin: [-0.62, 2.7], maj: [-1.22, 3.0], sven: [-1.98, 3.05], karin: [1.0, 3.45], gunKneel: [-0.47, 2.98] };
const SF_SETTLE = 25.4545;   // the jacket settles on her shoulders (A major 9, the string swell)
// the lamp: turned down for the night on the downbeat (21.818), two flickers, then a low warm glow
function sFLamp(t) { const u = clamp((t - 21.8182) / 0.3), fl = t > 21.82 && t < 22.12 ? 0.35 * Math.max(0, Math.sin((t - 21.82) * 52)) : 0; return lerp(0.9, 0.3, easeOut(u, 2)) - fl * (1 - u) * 0.6; }
const SF_BK = 0.55;   // the beacon outside, weaker at night (fewer police cars)
const sFE = (base, add) => sAMerge(base, add);
const sFDbg = () => typeof window !== 'undefined' && window.__SFDBG;
function sFDot(ctx, p, c, r = 7) { if (!sFDbg() || !p) return; ctx.save(); ctx.fillStyle = c; ctx.beginPath(); ctx.arc(p[0], p[1], r, 0, TAU); ctx.fill(); ctx.restore(); }

// ---------------------------------------------------------------- shiver, breath, rub
// k 0..1: the shivering's strength. tr: the whole bust's tremor (px at scale s=1: multiply), the jaw's chatter, the
// breath (irregular, a catch now and then), the rub of her hands on her upper arms (two phases)
function sFShiver(t, k, seed = 61) {
    const B = ssFearBreath(t, seed, 1.85, 0.65), a = k * 7;
    const tr = { x: a * (noise1(t * 11.3 + seed, seed) * 0.6 + noise1(t * 19.7, seed + 7) * 0.4), y: a * 0.55 * (noise1(t * 10.1, seed + 3) * 0.6 + noise1(t * 17.9, seed + 11) * 0.4), r: k * 0.006 * noise1(t * 9.1, seed + 5) };
    const chat = k * Math.max(0, noise1(t * 13, seed + 9)) * 0.035, rub = Math.sin(t * TAU * 2.1 + 0.7 * noise1(t * 0.8, seed + 13)), rub2 = Math.sin(t * TAU * 2.1 + 2.4 + 0.7 * noise1(t * 0.8, seed + 17));
    return { tr, chat, rub, rub2, br: B.br, catch: B.catch };
}
// Elin's face when she is cold: the jaw set, the lips pressed, the brows drawn in and up a little, the shoulders up
function sFColdEx(t, k, S) {
    return { fearBrow: 0.25 * k, browIn: 0.55 * k, browUp: 0.12 * k, sad: 0.3, press: 0.5 * k, jaw: S.chat, lipQ: 0.35 * k, browTw: 0.3, shoulders: 0.5 * k + 0.12 * S.br,
        breath: 0.25 + 0.45 * S.br + 0.2 * S.catch, open: 0.82, still: true };
}

// ---------------------------------------------------------------- a person sitting on the floor, knees drawn up
// (a variant of sAFloorSitter without the shawl, for Elin): hips at world (X, Z), the shins down to the shoes in front
// of the seat (o.legs: knee and ankle points [x, y, toward-us] in metres before o.k). The bust shivers as a group
// (o.trem {x, y, r}: px at s=1 and radians, about the waist). o.arms:
//   'cross' her arms crossed over her chest, each hand on the other upper arm (o.rub, o.rub2 -1..1 slide them; o.grip)
//   'lapels' her forearms crossed under the jacket, the hands out over its front edges holding them closed (o.close)
// o.jacket: sFJacketDrape's options (drawn round the bust: the lining and collar behind her, the front over her);
// o.under(ctx, A, s): drawn after the jacket's back, before her (e.g. the hands of the man laying it on her);
// o.over(ctx, A, s, J): drawn after the jacket's front (his hands on her shoulders), in the bust's frame.
// Returns {A, s, F, B (her body points), jk (the jacket's points), hands}.
function sFSitter(ctx, C, X, Z, P, ex, Lt, t, o = {}) {
    const k = o.k ?? 1, W3 = q => cvP(C, X + k * q[0], k * q[1], Z - k * q[2]), Sz = dz => C.f / (Z - k * dz) * k, lx = Lt.x ?? 0.5;
    const A = ssAt(C, X - 0.02 * k, k * (o.seat ?? 0.7), Z + 0.04 * k), s = A.s * k, F = W3([0, 0, 0]), sf = Sz(0);
    const pants = o.pants || SF_PANTS, shoe = o.shoe || SF_SHOE, top = P.knitCol || P.knit || '#c8902c';
    const tone = (c, q) => col(mix(c, q >= 0 ? (Lt.key || '#ffffff') : '#06080e', Math.abs(q)));
    const L0 = o.legs || { kn: { L: [-0.13, 0.31, 0.33], R: [0.15, 0.3, 0.34] }, an: { L: [-0.11, 0.085, 0.47], R: [0.15, 0.085, 0.48] } }, kn = L0.kn, an = L0.an, hp = { L: [-0.1, 0.13, 0.03], R: [0.1, 0.13, 0.03] };
    const tr = o.trem || { x: 0, y: 0, r: 0 }, out = { A, s, F };
    // ---- the seat's shadow on the floor
    contactShadow(ctx, F[0], F[1], sf * 0.4, 0.8); contactShadow(ctx, F[0] - sf * 0.04, F[1] - sf * 0.02, sf * 0.24, 0.55);
    // ---- the bust (it shivers about the waist)
    const piv = [A.x, A.y + 600 * s];
    ctx.save(); ctx.translate(piv[0] + tr.x * s, piv[1] + tr.y * s); ctx.rotate((o.lean || 0) + tr.r); ctx.translate(-piv[0], -piv[1]);
    const exF = Object.assign({}, ex);
    out.B = cv2Body(A.x, A.y, s, P, exF, {});
    // the jacket's lining and collar, behind her
    if (o.jacket) out.jk = sFJacketDrape(ctx, A.x, A.y, s, Lt, t, Object.assign({ P, ex: exF, layer: 'back' }, o.jacket));
    if (o.under) o.under(ctx, A, s);
    // the lower torso down to the seat (the knit), the hips
    { const b0 = A.y + 560 * s, wT = 170 * s, hl = W3([-0.18, 0.1, 0.0]), hr = W3([0.18, 0.1, 0.0]);
      ctx.fillStyle = lg(ctx, A.x - wT, 0, A.x + wT, 0, [[0, tone(top, lx >= 0 ? -0.55 : -0.15)], [0.55, tone(top, -0.3)], [1, tone(top, lx >= 0 ? -0.15 : -0.55)]]);
      ctx.beginPath(); ctx.moveTo(A.x - wT, b0); ctx.lineTo(hl[0], hl[1]); ctx.quadraticCurveTo(F[0], F[1] + 0.03 * sf, hr[0], hr[1]); ctx.lineTo(A.x + wT, b0); ctx.closePath(); ctx.fill();
      ctx.fillStyle = tone(pants, -0.6); ctx.beginPath(); ctx.ellipse(F[0], F[1] - 0.06 * sf, 0.14 * sf, 0.05 * sf, 0, 0, TAU); ctx.fill(); }
    // the head, the neck, the turtleneck and her arms
    const late = {}, keep = sd => (c, q) => { late[sd] = { M: c.getTransform(), q }; return null; };
    let arms = { L: false, R: false };
    if (o.arms === 'cross') { const g = o.grip ?? 0.5, r1 = (o.rub || 0) * 26 * s, r2 = (o.rub2 || 0) * 26 * s;
        arms = { L: { w: [A.x + 150 * s, A.y + 575 * s + r1], elbow: [A.x - 238 * s, A.y + 770 * s + r1 * 0.3], handFn: keep('L') },
                 R: { w: [A.x - 150 * s, A.y + 592 * s + r2], elbow: [A.x + 238 * s, A.y + 790 * s + r2 * 0.3], handFn: keep('R') } }; }
    else if (o.arms === 'lapels') { const c = o.close ?? 1;
        arms = { L: { w: [A.x + lerp(190, 70, c) * s, A.y + lerp(600, 560, c) * s], elbow: [A.x - 250 * s, A.y + 880 * s], handFn: keep('L') },
                 R: { w: [A.x - lerp(190, 60, c) * s, A.y + lerp(615, 585, c) * s], elbow: [A.x + 250 * s, A.y + 900 * s], handFn: keep('R') } }; }
    const hemY = o.hem ?? (piv[1] - A.y) / s + 40;
    const oa = {}; hvFace(ctx, A.x, A.y, s, P, exF, Lt, t, { arms, hem: hemY, out: oa }); out.arms = oa;
    // the hands on her upper arms (under the jacket when it is on her): the back of the hand and the knuckles on the
    // front of the arm, the fingers together, curling round its outside (cut at the arm's outer edge)
    if (o.arms === 'cross') for (const sd of ['L', 'R']) { const L = late[sd], other = oa[sd === 'L' ? 'R' : 'L']; if (!L || !other) continue; const q = L.q, g = o.grip ?? 0.5;
        const ed = sd === 'L' ? 1 : -1, e0 = other.sh[0] + ed * 86 * s, e1 = other.el[0] + ed * 86 * s, BIG = 5000;
        ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.beginPath(); ctx.moveTo(e0, -BIG); ctx.lineTo(e0, other.sh[1]); ctx.lineTo(e1, other.el[1]); ctx.lineTo(e1, BIG); ctx.lineTo(-ed * BIG, BIG); ctx.lineTo(-ed * BIG, -BIG); ctx.closePath(); ctx.clip();
        ctx.setTransform(L.M); cvHand2(ctx, q.wx, q.wy, 1, ed * (Math.PI / 2 - 0.55), sd === 'L' ? -1 : 1, sFHandSkin(P.skin, Lt), Lt, { pose: { f: [0.16 + 0.14 * g, 0.22 + 0.14 * g, 0.28 + 0.14 * g, 0.34 + 0.14 * g], sp: 0.11, th: { abd: 0.35, opp: 0.2, flex: 0.2 } }, roll: 0.45, size: 0.85 }); ctx.restore(); }
    // the jacket over her
    if (o.jacket) out.jk = sFJacketDrape(ctx, A.x, A.y, s, Lt, t, Object.assign({ P, ex: exF, layer: 'front' }, o.jacket));
    if (o.over) o.over(ctx, A, s, out.jk);
    const Mb = ctx.getTransform();
    ctx.restore();
    // ---- the legs: thighs up to the knees, the shins down to the shoes; far (shadow-side) leg first
    for (const sd of (lx >= 0 ? ['L', 'R'] : ['R', 'L'])) { const K = W3(kn[sd]), N = W3(an[sd]), Hh = W3(hp[sd]), sk = Sz(kn[sd][2]), sa = Sz(an[sd][2]), lit = (sd === 'R') === (lx >= 0);
        ctx.strokeStyle = tone(pants, lit ? -0.25 : -0.55); ctx.lineCap = 'round'; ctx.lineWidth = 0.15 * sk; ctx.beginPath(); ctx.moveTo(Hh[0], Hh[1]); ctx.lineTo(K[0], K[1]); ctx.stroke();
        ctx.fillStyle = lg(ctx, K[0] - 0.065 * sk, 0, K[0] + 0.065 * sk, 0, [[0, tone(pants, lx >= 0 ? -0.55 : 0.1)], [0.6, tone(pants, -0.2)], [1, tone(pants, lx >= 0 ? 0.12 : -0.55)]]);
        ctx.beginPath(); ctx.moveTo(K[0] - 0.065 * sk, K[1]); ctx.lineTo(N[0] - 0.05 * sa, N[1]); ctx.lineTo(N[0] + 0.05 * sa, N[1]); ctx.lineTo(K[0] + 0.065 * sk, K[1]); ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.ellipse(K[0], K[1], 0.07 * sk, 0.06 * sk, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = tone(pants, 0.15); ctx.beginPath(); ctx.ellipse(K[0] + 0.012 * sk * (lx >= 0 ? 1 : -1), K[1] - 0.032 * sk, 0.036 * sk, 0.016 * sk, 0, 0, TAU); ctx.fill();
        ctx.strokeStyle = tone(pants, -0.65); ctx.lineWidth = Math.max(1, 0.006 * sk); ctx.beginPath(); ctx.moveTo(K[0] + 0.01 * sk, K[1] + 0.06 * sk); ctx.lineTo(N[0], N[1] - 0.02 * sa); ctx.stroke();
        // the flared hem over the shoe, the shoe flat on the floor (toe toward us), its shadow
        const toe = W3([an[sd][0] + (sd === 'R' ? 0.02 : -0.01), 0.03, an[sd][2] + 0.12]), heel = W3([an[sd][0], 0.035, an[sd][2] - 0.02]), so = Sz(an[sd][2] + 0.06);
        contactShadow(ctx, (toe[0] + heel[0]) / 2, Math.max(toe[1], heel[1]) + 0.03 * so, 0.12 * so, 0.75);
        ctx.fillStyle = tone(shoe, -0.1); ctx.beginPath(); ctx.ellipse((toe[0] + heel[0]) / 2, (toe[1] + heel[1]) / 2, 0.055 * so, Math.abs(toe[1] - heel[1]) / 2 + 0.033 * so, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = tone(shoe, 0.35); ctx.beginPath(); ctx.ellipse(toe[0] + 0.01 * so * (lx >= 0 ? 1 : -1), toe[1] - 0.025 * so, 0.023 * so, 0.011 * so, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = tone(pants, -0.4); ctx.beginPath(); ctx.moveTo(N[0] - 0.05 * sa, N[1] - 0.03 * sa); ctx.lineTo(N[0] - 0.07 * sa, N[1] + 0.02 * sa); ctx.lineTo(N[0] + 0.07 * sa, N[1] + 0.02 * sa); ctx.lineTo(N[0] + 0.05 * sa, N[1] - 0.03 * sa); ctx.closePath(); ctx.fill(); }
    // ---- her hands over the jacket's front edges (on top of everything, in the bust's shivering frame)
    if (o.arms === 'lapels') { ctx.save(); ctx.setTransform(Mb);
        for (const sd of ['L', 'R']) { const L = late[sd]; if (!L) continue; const q = L.q, a = Math.atan2(q.fwdy, q.fwdx), fl = Math.hypot(q.fwdx, q.fwdy) || 1, fx = q.fwdx / fl, fy = q.fwdy / fl;
            ctx.save(); ctx.setTransform(L.M);
            { const cl = o.close ?? 1; cvHand2(ctx, q.wx, q.wy, 1, a + Math.PI / 2 + (sd === 'L' ? -0.35 : 0.35), sd === 'L' ? -1 : 1, sFHandSkin(P.skin, Lt), Lt, { pose: { f: [0.5 + 0.2 * cl, 0.56 + 0.2 * cl, 0.62 + 0.2 * cl, 0.68 + 0.2 * cl], sp: 0.09, th: { abd: 0.3, opp: 0.45, flex: 0.4 } }, roll: 0.6, size: 0.85 }); }
            // the leather over her wrist: the hand comes out from under the jacket's front edge, holding it
            { ctx.save(); ctx.translate(q.wx, q.wy); ctx.rotate(a); ctx.fillStyle = tone(SF_LEATHER, sd === 'L' ? -0.25 : -0.4); ctx.beginPath(); ctx.moveTo(-110, -78); ctx.lineTo(4, -70); ctx.quadraticCurveTo(18, 0, 6, 74); ctx.lineTo(-110, 80); ctx.closePath(); ctx.fill();
              ctx.strokeStyle = tone(SF_LEATHER, -0.7); ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(4, -70); ctx.quadraticCurveTo(18, 0, 6, 74); ctx.stroke();
              ctx.setLineDash([7, 6]); ctx.strokeStyle = col(SF_STITCH, 0.4); ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(-10, -68); ctx.quadraticCurveTo(4, 0, -8, 70); ctx.stroke(); ctx.restore(); }
            ctx.restore(); }
        ctx.restore(); }
    out.hands = late;
    if (sFDbg() && out.B) { const B = out.B; for (const [p, c] of [[B.L, '#f00'], [B.R, '#f00'], [B.chestL, '#0f0'], [B.chestR, '#0f0'], [B.waistL, '#00f'], [B.waistR, '#00f'], [B.at(-1, 0), '#ff0'], [B.at(1, 0), '#ff0'], [B.at(-1, 60), '#f0f'], [B.at(1, 60), '#f0f'], [[A.x, A.y], '#fff']]) sFDot(ctx, p, c); }
    return out;
}

// ---------------------------------------------------------------- the jacket over someone's shoulders
// sFJacketDrape(ctx, x, y, s, Lt, t, o) -> points
//   (x, y, s): the wearer's hvFace anchor and scale (call it inside the same transform as the wearer's bust).
//   o.P, o.ex: the wearer's cast entry and expression (the jacket fits her body points: cv2Body).
//   o.layer: 'back' (the collar standing behind the neck, the lining: draw BEFORE her bust) or 'front' (the
//            shoulders, the front panels and lapels, the empty sleeves: draw AFTER her bust and arms).
//   o.lift 0..1: held above her shoulders (1: ~0.2 m up, the panels hanging straight) .. resting on them (0).
//   o.land: the time it settled (a damped bounce through the leather after it); o.close 0..1: the front edges pulled
//   together by her hands; o.held: [[x, y], [x, y]] the shoulder seams held there (overrides the lift's position);
//   o.swing: radians, the hanging panels and sleeves swinging; o.col: the leather.
// Returns {seamL, seamR, edgeL, edgeR, collar}: screen points (seams: the jacket's shoulder points; edges: the front
// edges at chest height, where her hands hold them).
// the jacket's points in the wearer's torso frame (units of her face; nb the neck base): per side sd (-1 screen left)
//   cp the collar point at the neck, sh the top of her shoulder, sm the jacket's shoulder seam (a man's jacket: past
//   hers, drooping), lp the lapel's peak, nt the notch (where the lapel ends on the chest), fe the front edge at the hem,
//   oe the outer edge at the elbow, oh at the hem; the collar stands behind the neck (cb top, at the back)
const SF_JK = { cp: [96, -16], sh: [215, 52], sm: [318, 112], lp: [198, 118], nt: [70, 310], fe: [84, 1010], oe: [336, 520], oh: [326, 1010], ct: [118, -128], cb: [0, -150], cn: [62, -70], len: 1010 };
function sFJacketPts(x, y, s, o = {}) {
    const P = o.P || SS.elin, ex = Object.assign({}, TT_EX0, CV2_EX0, o.ex || {}), F = cv2BodyFrame(P, ex, {}), B = F.B, nb = F.nb + F.sh * 0.8;
    const lift = o.lift || 0, c = o.close || 0, land = o.land ?? -9, tau = t_ => t_ - land;
    const t = o.t ?? 0, bt = tau(t), bounce = bt > 0 ? Math.exp(-bt / 0.13) * Math.sin(bt * TAU * 3.3) : 0, sway = (bt > 0 ? Math.exp(-bt / 0.32) * Math.sin(bt * TAU * 2.1 + 0.4) * 0.05 : 0) + (o.swing || 0);
    const str0 = clamp(o.lift || 0), kW = (B.shX / 272) * (o.fit ?? 1) * (1 + 0.16 * str0);   // a man's jacket on a man is wider still; held up, it is spread by the shoulders
    const dy = -lift * 430 + bounce * 12 + (o.dy || 0), str = str0;   // str: the shape straightens as it is lifted off her
    const T = (xf, yy, half) => { const lx = cv2Tp(F, xf, nb + yy, Math.max(Math.abs(xf) * 1.02, half ?? B.shX))[0]; return cv2BodyPt(x, y, s, P, ex, {}, lx, nb + yy); };
    const tl = (o.tilt || 0) * str0, ct_ = Math.cos(tl), st_ = Math.sin(tl), py_ = SF_JK.cb[1], HANG = { nt: 1, fe: 1, oe: 1, oh: 1 };
    const Rt = p => tl ? [p[0] * ct_ - (p[1] - py_) * st_, py_ + p[0] * st_ + (p[1] - py_) * ct_] : [p[0], p[1]];
    const S = {}; for (const sd of [-1, 1]) { const q = (k, dyk = 0) => [sd * SF_JK[k][0] * kW, SF_JK[k][1] + dyk];
        // the shoulder line rests on her (curved) or hangs straight when lifted
        const cp = q('cp'), sm = q('sm'), sh = q('sh'), shS = [lerp(sh[0], lerp(cp[0], sm[0], 0.55), str), lerp(sh[1], lerp(cp[1], sm[1], 0.55) - 20, str)];
        const nt = [lerp(sd * SF_JK.nt[0], -sd * 14, c), SF_JK.nt[1] - 25 * c], fe = [lerp(sd * SF_JK.fe[0] * kW, -sd * 30, c * 0.85), SF_JK.fe[1]];
        const oe = [lerp(sd * SF_JK.oe[0] * kW, sm[0] + sd * 8, str), SF_JK.oe[1]], oh = [lerp(sd * SF_JK.oh[0] * kW, sm[0] + sd * 46, str), SF_JK.oh[1]];
        const lp = [lerp(sd * SF_JK.lp[0] * kW, sd * (SF_JK.lp[0] + 10) * kW, str) + (nt[0] - sd * SF_JK.nt[0]) * 0.4, SF_JK.lp[1]];
        // the hanging parts sway about the shoulder line (the settle's follow-through)
        const sw = p => { const r = p[1] - sm[1]; return [p[0] + Math.sin(sway * (sd > 0 ? 1 : 0.8)) * r, p[1]]; };
        const sag = 80 * str, all = { cp: [cp[0], cp[1] + sag], sh: [shS[0], shS[1] + sag * 0.45], sm, lp: [lp[0], lp[1] + sag * 0.6], nt: sw(nt), fe: sw(fe), oe: sw(oe), oh: sw(oh) };
        // held up unevenly (o.tilt): the shoulder line turns about the collar; what hangs below follows its shoulder down or up
        const dS = Rt(sm); dS[0] -= sm[0]; dS[1] -= sm[1];
        const out = {}; for (const k in all) { const r = HANG[k] ? [all[k][0] + dS[0], all[k][1] + dS[1]] : Rt(all[k]); out[k] = T(r[0], r[1] + dy); } S[sd < 0 ? 'L' : 'R'] = out; }
    const col_ = {}; for (const k of ['ct', 'cb', 'cn']) for (const sd of [-1, 1]) { const r = Rt([sd * SF_JK[k][0], SF_JK[k][1] + 80 * str]); col_[k + (sd < 0 ? 'L' : 'R')] = T(r[0], r[1] + dy, 120); }
    // the empty sleeves: from the seam down, a little out, swinging
    const sl = {}; for (const sd of [-1, 1]) { const sm0 = [sd * SF_JK.sm[0] * kW, SF_JK.sm[1]], r = Rt(sm0), sm = [r[0], r[1] + dy], a = sway * 1.4 + sd * (0.04 + 0.11 * str) + (o.slSwing || 0) * (sd > 0 ? 1 : -0.75), L = 880 - 60 * str;
        sl[sd < 0 ? 'L' : 'R'] = [T(sm[0] + sd * (6 + 40 * str), sm[1] + 10), T(sm[0] + sd * (22 + 50 * str) + Math.sin(a) * L * 0.5, sm[1] + L * 0.5), T(sm[0] + sd * (30 + 60 * str) + Math.sin(a) * L, sm[1] + L)]; }
    return { L: S.L, R: S.R, col: col_, sl, s, lift, c, bounce, F, nb, dy };
}
function sFJacketDrape(ctx, x, y, s, Lt, t, o = {}) {
    const J = sFJacketPts(x, y, s, Object.assign({ t }, o)), lc = o.col || '#6a4228', lx = Lt.x ?? 0.5, wrap = o.wrap ?? (o.lift > 0.01 ? 0 : 1);
    const tone = (c_, q) => col(mix(c_, q >= 0 ? (Lt.key || '#ffffff') : '#05060c', Math.abs(q)));
    const L = J.L, R = J.R, C_ = J.col, sw = Math.max(1, 3.2 * s);
    const panel = (S, sd) => { const p = [S.cp, S.sh, S.sm, S.oe, S.oh, S.fe, S.nt]; smoothPath(ctx, p, true, 0.35); };
    const lit = sd => (sd > 0) === (lx >= 0);
    const stitch = (pts, a = 0.55) => { ctx.save(); ctx.setLineDash([7 * s, 6 * s]); ctx.strokeStyle = col(SF_STITCH, a); ctx.lineWidth = Math.max(0.8, 2.4 * s); ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke(); ctx.restore(); };
    const inset = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
    if (o.layer === 'back' || o.layer === 'both') {
        // the lining between the front panels (seen inside the jacket), the collar standing up at the back
        ctx.save();
        ctx.fillStyle = lg(ctx, 0, C_.cbL[1], 0, L.fe[1], [[0, tone(SF_LINING, -0.1)], [0.4, tone(SF_LINING, -0.35)], [1, tone(SF_LINING, -0.6)]]);
        smoothPath(ctx, [C_.ctL, C_.cbL, C_.ctR, R.sm, R.oh, L.oh, L.sm], true, 0.3); ctx.fill();
        ctx.strokeStyle = col(_dk(SF_LINING, 0.4), 0.5); ctx.lineWidth = Math.max(1, 3 * s); for (const u of [0.3, 0.5, 0.7]) { const a = inset(L.sm, R.sm, u), b = inset(L.oh, R.oh, u); ctx.beginPath(); ctx.moveTo(a[0], a[1] + 40 * s); ctx.quadraticCurveTo(lerp(a[0], b[0], 0.5) + 10 * s, lerp(a[1], b[1], 0.5), b[0], b[1]); ctx.stroke(); }
        // the collar: its inside (the lining's darker edge) and its stand behind the neck
        ctx.fillStyle = lg(ctx, 0, C_.cbL[1], 0, L.cp[1], [[0, tone(lc, lit(1) ? -0.05 : -0.25)], [1, tone(lc, -0.5)]]);
        smoothPath(ctx, [L.cp, C_.ctL, C_.cbL, C_.ctR, R.cp, C_.cnR, C_.cnL], true, 0.4); ctx.fill();
        ctx.strokeStyle = tone(lc, 0.25); ctx.globalAlpha = 0.5; ctx.lineWidth = Math.max(1, 3 * s); ctx.beginPath(); ctx.moveTo(C_.ctL[0], C_.ctL[1]); ctx.quadraticCurveTo(C_.cbL[0], C_.cbL[1] - 12 * s, C_.ctR[0], C_.ctR[1]); ctx.stroke(); ctx.globalAlpha = 1;
        // while it is held up behind her the front panels hang behind her too
        // (we see its inside: the lining, the leather facings along the front edges and the collar's underside)
        if (wrap < 0.999) for (const [S, sd] of [[L, -1], [R, 1]]) { panel(S, sd); ctx.fillStyle = lg(ctx, S.cp[0], 0, S.sm[0], 0, [[0, tone(SF_LINING, lit(sd) ? 0.1 : -0.22)], [1, tone(SF_LINING, lit(sd) ? 0.2 : -0.35)]]); ctx.fill();
            ctx.save(); ctx.clip();
            // the quilting: a diamond grid stitched through the lining
            ctx.strokeStyle = col(_dk(SF_LINING, 0.45), 0.45); ctx.lineWidth = Math.max(1, 2 * s); const g = 70 * s, x0 = Math.min(S.cp[0], S.oh[0]) - 200 * s, x1 = Math.max(S.cp[0], S.oh[0]) + 200 * s, y0 = S.cp[1] - 100 * s, y1 = S.fe[1] + 50 * s;
            ctx.beginPath(); for (let xx = x0 - (y1 - y0); xx < x1; xx += g) { ctx.moveTo(xx, y0); ctx.lineTo(xx + (y1 - y0), y1); ctx.moveTo(xx + (y1 - y0), y0); ctx.lineTo(xx, y1); } ctx.stroke();
            ctx.fillStyle = lg(ctx, 0, S.sm[1], 0, S.fe[1], [[0, col('#000', 0)], [1, col('#000', 0.3)]]); ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
            // the leather facing inside the front edge, and the hem band
            ctx.strokeStyle = tone(lc, lit(sd) ? 0.05 : -0.25); ctx.lineWidth = 110 * s; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(S.cp[0], S.cp[1]); ctx.lineTo(S.lp[0], S.lp[1]); ctx.lineTo(S.nt[0], S.nt[1]); ctx.lineTo(S.fe[0], S.fe[1]); ctx.stroke();
            ctx.lineWidth = 70 * s; ctx.beginPath(); ctx.moveTo(S.fe[0], S.fe[1] - 20 * s); ctx.lineTo(S.oh[0], S.oh[1] - 20 * s); ctx.stroke();
            ctx.restore(); ctx.strokeStyle = col(_dk(lc, 0.7), 0.7); ctx.lineWidth = Math.max(1, 2.5 * s); panel(S, sd); ctx.stroke(); }
        if (wrap < 0.999) sFJacketSleeves(ctx, J, lc, Lt, s, tone, lit, 0.15 * clamp(J.lift));
        ctx.restore();
    }
    if (o.layer === 'front' || o.layer === 'both') { if (wrap <= 0.001) return J;
        ctx.save();
        // the front panels swing over her shoulders (wrap: the share of their length that has come round to the front)
        if (wrap < 0.999) { const yTop = Math.min(L.sm[1], R.sm[1]) - 40 * s, yb = lerp(yTop + 90 * s, L.fe[1] + 60 * s, easeOut(wrap, 1.6)), x0 = L.oe[0] - 160 * s, x1 = R.oe[0] + 160 * s, xm = (L.nt[0] + R.nt[0]) / 2;
            // the fronts come round the shoulders: the outer edges and sleeves first, the front edges last (a soft arc)
            ctx.beginPath(); ctx.moveTo(-4000, -4000); ctx.lineTo(4000, -4000); ctx.lineTo(4000, yb + 40 * s); ctx.lineTo(x1, yb + 40 * s); ctx.bezierCurveTo(x1 - 120 * s, yb + 40 * s, xm + 120 * s, yb - 110 * s * (1 - wrap), xm, yb - 110 * s * (1 - wrap));
            ctx.bezierCurveTo(xm - 120 * s, yb - 110 * s * (1 - wrap), x0 + 120 * s, yb + 40 * s, x0, yb + 40 * s); ctx.lineTo(-4000, yb + 40 * s); ctx.closePath(); ctx.clip(); }
        sFJacketSleeves(ctx, J, lc, Lt, s, tone, lit);
        for (const [S, sd] of [[L, -1], [R, 1]]) {
            // the panel: lit toward the key, its front edge rolling under (a dark line), the drape folds from the shoulder
            panel(S, sd); ctx.save(); ctx.fillStyle = lg(ctx, S.nt[0], 0, S.oe[0], 0, [[0, tone(lc, lit(sd) ? 0.02 : -0.32)], [0.55, tone(lc, lit(sd) ? 0.1 : -0.2)], [1, tone(lc, lit(sd) ? -0.12 : -0.5)]]); ctx.fill(); ctx.clip();
            ctx.fillStyle = lg(ctx, 0, S.sm[1] - 40 * s, 0, S.fe[1], [[0, col('#000000', 0)], [0.55, col('#000000', 0.12)], [1, col('#000000', 0.38)]]); ctx.fillRect(Math.min(S.nt[0], S.oh[0]) - 300 * s, S.cp[1] - 200 * s, Math.abs(S.oh[0] - S.nt[0]) + 600 * s, S.fe[1] - S.cp[1] + 400 * s);
            // the shoulder: a soft highlight where the leather turns over the top of her shoulder
            ctx.save(); ctx.filter = `blur(${Math.max(1, 9 * s).toFixed(1)}px)`; ctx.strokeStyle = col(mix(lc, Lt.key || '#fff', 0.55), lit(sd) ? 0.55 : 0.22); ctx.lineWidth = 26 * s; ctx.beginPath(); ctx.moveTo(S.cp[0], S.cp[1] + 30 * s); ctx.quadraticCurveTo(S.sh[0], S.sh[1] + 18 * s, S.sm[0] - sd * 20 * s, S.sm[1] + 26 * s); ctx.stroke();
            // the sheen down the panel (leather catches the light in long soft streaks)
            ctx.lineWidth = 18 * s; ctx.strokeStyle = col(mix(lc, Lt.key || '#fff', 0.5), lit(sd) ? 0.28 : 0.1); const m0 = inset(S.sh, S.nt, 0.35), m1 = inset(S.oh, S.fe, 0.55); ctx.beginPath(); ctx.moveTo(m0[0], m0[1] + 60 * s); ctx.quadraticCurveTo(lerp(m0[0], m1[0], 0.5) + sd * 14 * s, lerp(m0[1], m1[1], 0.5), m1[0], m1[1] - 80 * s); ctx.stroke(); ctx.restore();
            // drape folds: from the shoulder seam toward the hem and across the front where the leather bends round her
            ctx.strokeStyle = tone(lc, -0.6); ctx.globalAlpha = 0.55; ctx.lineWidth = Math.max(1, 4 * s); ctx.lineCap = 'round';
            for (const [u0, u1, bend] of [[0.62, 0.7, 18], [0.85, 0.9, -14]]) { const a = inset(S.cp, S.sm, u0), b = inset(S.fe, S.oh, u1); ctx.beginPath(); ctx.moveTo(a[0], a[1] + 50 * s); ctx.quadraticCurveTo(lerp(a[0], b[0], 0.45) + sd * bend * s, lerp(a[1], b[1], 0.45), b[0], b[1] - 30 * s); ctx.stroke(); }
            { const a = inset(S.sm, S.oe, 0.25), b = inset(S.nt, S.fe, 0.2); ctx.lineWidth = Math.max(1, 3 * s); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(lerp(a[0], b[0], 0.5), lerp(a[1], b[1], 0.5) + 36 * s, b[0] + sd * 30 * s, b[1]); ctx.stroke(); }
            ctx.globalAlpha = 1; ctx.restore();
            // the front edge rolled under (a dark edge) and the topstitching along it
            ctx.strokeStyle = tone(lc, -0.7); ctx.lineWidth = Math.max(1.2, 5 * s); ctx.beginPath(); ctx.moveTo(S.nt[0], S.nt[1]); ctx.lineTo(S.fe[0], S.fe[1]); ctx.stroke();
            stitch([inset(S.nt, S.oe, 0.04), inset(S.fe, S.oh, 0.04)]);
            // the lapel lying back on the panel: lighter on its fold, its edge stitched
            ctx.beginPath(); ctx.moveTo(S.cp[0], S.cp[1]); ctx.quadraticCurveTo(lerp(S.cp[0], S.lp[0], 0.6), S.cp[1] + 20 * s, S.lp[0], S.lp[1]); ctx.quadraticCurveTo(lerp(S.lp[0], S.nt[0], 0.4), lerp(S.lp[1], S.nt[1], 0.6), S.nt[0], S.nt[1]); ctx.closePath();
            ctx.fillStyle = lg(ctx, S.cp[0], S.cp[1], S.lp[0], S.lp[1], [[0, tone(lc, lit(sd) ? 0.12 : -0.15)], [1, tone(lc, lit(sd) ? 0.0 : -0.35)]]); ctx.fill();
            ctx.save(); ctx.clip(); ctx.strokeStyle = tone(lc, -0.6); ctx.lineWidth = Math.max(1, 6 * s); ctx.filter = `blur(${Math.max(0.5, 3 * s).toFixed(1)}px)`; ctx.beginPath(); ctx.moveTo(S.lp[0], S.lp[1]); ctx.quadraticCurveTo(lerp(S.lp[0], S.nt[0], 0.4), lerp(S.lp[1], S.nt[1], 0.6), S.nt[0], S.nt[1]); ctx.stroke(); ctx.restore();
            ctx.strokeStyle = tone(lc, -0.55); ctx.lineWidth = Math.max(1, 2.5 * s); ctx.beginPath(); ctx.moveTo(S.lp[0], S.lp[1]); ctx.quadraticCurveTo(lerp(S.lp[0], S.nt[0], 0.4), lerp(S.lp[1], S.nt[1], 0.6), S.nt[0], S.nt[1]); ctx.stroke();
            stitch([inset(S.lp, S.cp, 0.08), inset(S.nt, S.cp, 0.06)], 0.45);
            // the shoulder seam (a short stitched line over the top of the shoulder)
            stitch([inset(S.sh, S.sm, 0.55), inset(S.oe, S.sm, 0.86)], 0.35);
            // a pocket flap low on the panel
            { const a = inset(S.fe, S.oh, 0.3), b = inset(S.fe, S.oh, 0.78), yy = lerp(S.sm[1], S.fe[1], 0.62); ctx.strokeStyle = tone(lc, -0.6); ctx.lineWidth = Math.max(1, 3 * s); ctx.beginPath(); ctx.moveTo(a[0], yy); ctx.lineTo(b[0], yy + sd * 6 * s); ctx.stroke(); stitch([[a[0], yy + 8 * s], [b[0], yy + 8 * s + sd * 6 * s]], 0.35); }
        }
        ctx.restore();
    }
    return J;
}
// the empty sleeves hanging from the seams (behind the panels' outer edges)
function sFJacketSleeves(ctx, J, lc, Lt, s, tone, lit, up = 0) {
    for (const sd of [-1, 1]) { const q = J.sl[sd < 0 ? 'L' : 'R'], w0 = 92 * s, w1 = 74 * s;
        const n = (a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [-dy / l, dx / l]; }, n0 = n(q[0], q[2]);
        const pts = [[q[0][0] + n0[0] * w0, q[0][1] + n0[1] * w0], [q[1][0] + n0[0] * (w0 + w1) / 2 + sd * 6 * s, q[1][1]], [q[2][0] + n0[0] * w1, q[2][1] + n0[1] * w1], [q[2][0] - n0[0] * w1, q[2][1] - n0[1] * w1], [q[1][0] - n0[0] * (w0 + w1) / 2, q[1][1]], [q[0][0] - n0[0] * w0, q[0][1] - n0[1] * w0]];
        smoothPath(ctx, pts, true, 0.3); ctx.fillStyle = lg(ctx, q[0][0] - sd * w0, 0, q[0][0] + sd * w0, 0, [[0, tone(lc, -0.5 + up)], [0.6, tone(lc, (lit(sd) ? -0.12 : -0.38) + up)], [1, tone(lc, (lit(sd) ? -0.02 : -0.55) + up)]]); ctx.fill();
        ctx.save(); ctx.clip(); ctx.strokeStyle = tone(lc, -0.65); ctx.globalAlpha = 0.5; ctx.lineWidth = Math.max(1, 3.5 * s);
        const hu = clamp(J.lift);   // held up: the sleeve hangs free, its creases run down from the seam, not across
        for (const u of [0.35, 0.5, 0.68]) { const a = [lerp(q[0][0], q[2][0], u), lerp(q[0][1], q[2][1], u)]; ctx.globalAlpha = 0.5 * (1 - hu); ctx.beginPath(); ctx.moveTo(a[0] - w0, a[1] - 12 * s); ctx.quadraticCurveTo(a[0], a[1] + 16 * s, a[0] + w0, a[1] - 8 * s); ctx.stroke(); }
        if (hu > 0.01) { ctx.globalAlpha = 0.5 * hu; for (const [k0, k1] of [[-0.45, 0.1], [0.35, -0.2]]) { ctx.beginPath(); ctx.moveTo(q[0][0] + k0 * w0, q[0][1] + 40 * s); ctx.quadraticCurveTo(q[1][0] + (k0 + k1) * 0.5 * w0 + sd * 10 * s, q[1][1], q[2][0] + k1 * w1, q[2][1] - 90 * s); ctx.stroke(); } }
        // a long soft sheen down the sleeve, the cuff's band and its dark opening
        ctx.globalAlpha = 1; ctx.filter = `blur(${Math.max(1, 6 * s).toFixed(1)}px)`; ctx.strokeStyle = col(mix(lc, Lt.key || '#fff', 0.5), lit(sd) ? 0.32 : 0.12); ctx.lineWidth = 16 * s; ctx.beginPath(); ctx.moveTo(q[0][0] + sd * 30 * s, q[0][1] + 60 * s); ctx.quadraticCurveTo(q[1][0] + sd * 34 * s, q[1][1], q[2][0] + sd * 26 * s, q[2][1] - 60 * s); ctx.stroke(); ctx.filter = 'none';
        ctx.strokeStyle = tone(lc, -0.6); ctx.lineWidth = Math.max(1, 5 * s); ctx.beginPath(); ctx.moveTo(q[2][0] - w1, q[2][1] - 40 * s); ctx.lineTo(q[2][0] + w1, q[2][1] - 40 * s); ctx.stroke();
        ctx.restore(); ctx.globalAlpha = 1;
        // the cuff's open end (dark inside), seen a little from below when it hangs free
        { const da = Math.atan2(q[2][1] - q[1][1], q[2][0] - q[1][0]) - Math.PI / 2; ctx.fillStyle = col('#120806', 0.85); ctx.beginPath(); ctx.ellipse(q[2][0], q[2][1] - 6 * s, w1 * 0.86, (5 + 9 * clamp(J.lift)) * s, da, 0, TAU); ctx.fill(); }
        ctx.strokeStyle = col(_dk(lc, 0.7), 0.6); ctx.lineWidth = Math.max(1, 2.4 * s); smoothPath(ctx, pts, true, 0.3); ctx.stroke(); }
}
// ---------------------------------------------------------------- F2 · Elin shivering (22.727 – 23.636)
shot2(22.7273, 23.6364, (ctx, lt, t) => {
    const hh = ssHand(t, 3, 23), BB = sABeam(t, 0.1), b = BB.b * SF_BK, lk = sFLamp(t);
    // the vault behind her, out of focus: the deposit boxes, the door and its blue gap far off
    // ... and him by the door: the focus racks to him as he turns his head to her (23.12–23.36), he notices; back to her
    const rack = smooth(span(t, 23.12, 23.3)) * (1 - smooth(span(t, 23.5, 23.62))), turn = smooth(span(t, 23.16, 23.34));
    const Cb = cvCam({ f: 1500, cx: 600 + hh.x, hy: 760 + hh.y, X: -0.95, Y: 0.85 }); Cb.near = 0.6;
    cvBlurLayer(ctx, 'sf2bg', lerp(9, 1.2, rack), c => { sAVault(c, t, Cb, { ajar: 0.42, far: true, lamp: lk, beaconK: SF_BK });
        sFRifleAt(c, Cb, { x: -0.4, key: '#a8b0d0', amb: '#0a0e1c' });
        const [X, Z] = SF_POS.gun, F = ssAt(Cb, X, 0, Z), P = ssV3Cast('gunmanBare', t);
        const ex = { yaw: lerp(0.15, -0.38, turn), lookX: lerp(0.3, -0.75, turn), lookY: lerp(0, 0.4, turn), pitch: 0.05 + 0.08 * turn, browDown: 0.3, browIn: 0.2 + 0.15 * turn, blink: hxBlink(t, 311, 3.1), breath: 0.35 + 0.1 * Math.sin(t * 2) };
        sALit(c, 'sf2g', cc => cvFig2(cc, F.x, F.y, F.s, P, { bodyYaw: 0.1, weight: -0.6, ex, legs: { L: { th: 0.0, kn: 0.02, ab: 0.06, fd: -0.4 }, R: { th: 0.08, kn: 0.16, ab: 0.03, fa: 0.06, fd: 0.35 } } }, { x: 0.7, key: '#8aa0e8', amb: '#05070d', rim: '#b0c8ff', rimK: 2.4 * (0.55 + 0.45 * b), k: 0.3 + 0.2 * lk }, t),
            { rims: [{ dx: -3, dy: 0, c: SA_BLUE2, a: 0.25 + 0.6 * b, blur: 1.4 }] });
        sAVaultFinish(c, t, Cb, { amb: '#1c2340', lamp: lk, beaconK: SF_BK }); });
    const C = cvCam({ f: 4300, cx: 560 + hh.x, hy: 300 + hh.y, X: -0.62, Y: 0.95 }); C.near = 0.6;
    const S = sFShiver(t, 1, 61), ex = sFE(sFColdEx(t, 1, S), { yaw: -0.18, pitch: 0.12, roll: 0.03, lookX: -0.35 + 0.05 * Math.sin(t * 1.3), lookY: 0.45, blink: hxBlink(t, 611, 2.6) });
    const Lt = { x: -0.45, key: '#f0d4b8', amb: '#141a2c', rim: '#8aa6ff', rimK: 1.0, k: 0.8 };
    cvBlurLayer(ctx, 'sf2fg', 5 * rack, cf => sALit(cf, 'sf2el', c => sFSitter(c, C, -0.62, 2.7, ssV3Cast('elin', t), ex, Lt, t, { arms: 'cross', rub: S.rub, rub2: S.rub2, grip: 0.6, trem: S.tr }),
        { shade: ['#4e5880', [{ x: 430, y: 640, r: 760, c: '#ffd4a8', a: 0.36 + 0.15 * lk }, { x: 900, y: 420, r: 600, c: '#b8c8ff', a: 0.25 + 0.4 * b }, { x: 560, y: 1140, r: 420, c: '#ffcfa0', a: 0.3 }]],
          rims: [{ dx: -5, dy: 2, c: SA_BLUE2, a: 0.2 + 0.5 * b, blur: 3 }, { dx: 4, dy: 3, c: '#ffc890', a: 0.2 * lk + 0.06, blur: 2.5 }] }));
    sFLift(ctx, 0.5);
}, { post: { grade: 'rgba(40,60,130,0.16)', vig: 0.95 }, name: 'F2 Elin shivering' });

// ---------------------------------------------------------------- his gun, propped against the wall (muzzle up)
// (x, y) the butt on the floor (screen), gs the gun's scale (face scale × 13), lean radians from vertical (+ right)
function sFRifle(ctx, x, y, gs, lean, Lt, o = {}) {
    contactShadow(ctx, x + 6 * gs, y + 2 * gs, 22 * gs, 0.7);
    const rot = -Math.PI / 2 + lean, ox = x + Math.cos(rot) * 33 * gs, oy = y + Math.sin(rot) * 33 * gs;   // the pad is 33 units behind the grip
    // the sling hanging in a loop from the barrel jacket to the stock
    { const a = [ox + Math.cos(rot) * 40 * gs, oy + Math.sin(rot) * 40 * gs], b = [ox + Math.cos(rot) * -26 * gs, oy + Math.sin(rot) * -26 * gs];
      // (slack webbing: it falls from the upper swivel, sags into a loop at the side and comes back up to the stock)
      const sl_ = o.sling ?? 1; ctx.strokeStyle = col(mix('#2a1c12', Lt.key || '#fff', 0.06)); ctx.lineWidth = Math.max(1.2, 2.2 * gs); ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(a[0] + 3 * gs, a[1]);
      ctx.bezierCurveTo(a[0] + 14 * gs * sl_, a[1] + 30 * gs, b[0] + 30 * gs * sl_, Math.max(a[1], b[1]) + 22 * gs, b[0] + 4 * gs, b[1]); ctx.stroke(); }
    ssGun(ctx, ox, oy, gs, rot, Lt, { flip: o.flip });
}
// ---------------------------------------------------------------- the jacket coming off him (F3)
// The leather sleeve as a tube over the arm chain sh -> el -> wr (screen points), covering the arc a0..a1 (0 the
// shoulder, 1 the wrist; past 1 the empty sleeve runs on past the hand and droops)
function sFChain(A, u, droop = 0) {
    const l1 = Math.hypot(A.el[0] - A.sh[0], A.el[1] - A.sh[1]), l2 = Math.hypot(A.wr[0] - A.el[0], A.wr[1] - A.el[1]), L = l1 + l2, d = u * L;
    if (d <= l1) { const k = d / Math.max(1, l1); return [lerp(A.sh[0], A.el[0], k), lerp(A.sh[1], A.el[1], k)]; }
    if (d <= L) { const k = (d - l1) / Math.max(1, l2); return [lerp(A.el[0], A.wr[0], k), lerp(A.el[1], A.wr[1], k)]; }
    const ex = d - L, dx = (A.wr[0] - A.el[0]) / Math.max(1, l2), dy = (A.wr[1] - A.el[1]) / Math.max(1, l2), g = clamp(droop);
    const ux = lerp(dx, 0, g), uy = lerp(dy, 1, g), n = Math.hypot(ux, uy) || 1; return [A.wr[0] + ux / n * ex, A.wr[1] + uy / n * ex];
}
function sFLeatherSleeve(ctx, A, a0, a1, s, Lt, o = {}) {
    if (a1 - a0 < 0.02) return;
    const lc = o.col || SF_LEATHER, lx = Lt.x ?? 0.5, N = 18, L = [], R = [], C = [], sd = o.sd || 1, droop = o.droop || 0;
    const w = u => (u < 0.5 ? lerp(102, 88, u / 0.5) : u < 1 ? lerp(88, 72, (u - 0.5) / 0.5) : lerp(72, 62, clamp(u - 1))) * s;
    for (let i = 0; i <= N; i++) { const u = lerp(a0, a1, i / N), p = sFChain(A, u, droop), q = sFChain(A, Math.min(a1 + 0.01, u + 0.02), droop), dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, ww = w(u);
        C.push(p); L.push([p[0] + nx * ww, p[1] + ny * ww]); R.push([p[0] - nx * ww, p[1] - ny * ww]); }
    const tone = (c_, q) => col(mix(c_, q >= 0 ? (Lt.key || '#ffffff') : '#05060c', Math.abs(q)));
    ctx.save(); ctx.beginPath(); L.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); for (let i = R.length - 1; i >= 0; i--) ctx.lineTo(R[i][0], R[i][1]); ctx.closePath();
    const m = C[Math.floor(N / 2)], nn = [L[Math.floor(N / 2)][0] - m[0], L[Math.floor(N / 2)][1] - m[1]], litL = (nn[0] * lx) > 0;
    ctx.fillStyle = lg(ctx, m[0] + nn[0], m[1] + nn[1], m[0] - nn[0], m[1] - nn[1], [[0, tone(lc, litL ? 0.08 : -0.5)], [0.45, tone(lc, -0.12)], [1, tone(lc, litL ? -0.5 : 0.08)]]); ctx.fill();
    ctx.strokeStyle = col(_dk(lc, 0.75), 0.6); ctx.lineWidth = Math.max(1, 2.4 * s); ctx.stroke(); ctx.clip();
    // the creases: across the elbow and bunched where the sleeve is being pushed down
    ctx.strokeStyle = tone(lc, -0.55); ctx.globalAlpha = 0.45; ctx.lineWidth = Math.max(1, 3 * s); ctx.lineCap = 'round';
    for (let k = 1; k < 7; k++) { const i = Math.round(k / 7 * N), fl = k % 2, a = fl ? L[i] : R[i], o_ = fl ? R[i] : L[i], b = [lerp(a[0], o_[0], 0.5 + 0.1 * (k % 3)), lerp(a[1], o_[1], 0.5 + 0.1 * (k % 3))];
        ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(lerp(a[0], b[0], 0.5), lerp(a[1], b[1], 0.5) + 16 * s, b[0], b[1] + 10 * s); ctx.stroke(); }
    ctx.globalAlpha = 1;
    // the sheen along the lit side
    ctx.filter = `blur(${Math.max(1, 6 * s).toFixed(1)}px)`; ctx.strokeStyle = col(mix(lc, Lt.key || '#fff', 0.55), 0.3); ctx.lineWidth = 14 * s; ctx.beginPath(); const S_ = litL ? L : R; S_.forEach((p, i) => { const q = [lerp(p[0], C[i][0], 0.4), lerp(p[1], C[i][1], 0.4)]; i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); }); ctx.stroke(); ctx.filter = 'none';
    ctx.restore();
    // the cuff: its stitched band; the open end dark inside once the hand is out of it
    { const i = N, a = L[i], b = R[i]; ctx.strokeStyle = tone(lc, -0.65); ctx.lineWidth = Math.max(1, 6 * s); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
      if (o.empty) { ctx.fillStyle = col('#140a06', 0.9); ctx.beginPath(); ctx.ellipse((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.hypot(a[0] - b[0], a[1] - b[1]) / 2 * 0.9, 9 * s, Math.atan2(b[1] - a[1], b[0] - a[0]), 0, TAU); ctx.fill(); } }
    if (a0 > 0.04) { const a = L[0], b = R[0]; ctx.strokeStyle = tone(lc, -0.5); ctx.lineWidth = Math.max(1, 5 * s); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 14 * s, b[0], b[1]); ctx.stroke(); }
}
// ---------------------------------------------------------------- the jacket as one garment (F3)
// The same object as sFJacketDrape's (the same brown leather, quilted wine lining, wide lapels, topstitching), built from
// key points in screen space so that it can sit on his shoulders, slide down his arms, hang behind him and hang from
// his fist. A panel's points (as SF_JK): cp the collar point at the neck, sh over the shoulder, sm the shoulder seam,
// lp the lapel's peak, nt where the lapel ends on the front edge, fe the front edge at the hem, oe the outer edge
// under the arm, oh the outer edge at the hem.
const SF_JKC = '#6a4228';
const sFL = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
function sFTone(Lt) { const key = Lt.key || '#ffffff'; return (c_, q) => col(mix(c_, q >= 0 ? key : '#05060c', Math.abs(q))); }
function sFStitch(ctx, pts, s, a = 0.5) { ctx.save(); ctx.setLineDash([7 * s, 6 * s]); ctx.strokeStyle = col(SF_STITCH, a); ctx.lineWidth = Math.max(0.8, 2.4 * s); ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke(); ctx.restore(); }
// the quilted wine lining: fills the current path, then the diamond quilting inside it
function sFQuilt(ctx, s, Lt, x0, y0, x1, y1, k0 = -0.05) {
    const tone = sFTone(Lt); ctx.fillStyle = lg(ctx, 0, y0, 0, y1, [[0, tone(SF_LINING, k0)], [0.5, tone(SF_LINING, k0 - 0.2)], [1, tone(SF_LINING, k0 - 0.42)]]); ctx.fill();
    ctx.save(); ctx.clip(); ctx.strokeStyle = col(_dk(SF_LINING, 0.5), 0.5); ctx.lineWidth = Math.max(1, 2 * s); const g = 62 * s, h = Math.max(10, y1 - y0);
    ctx.beginPath(); for (let xx = x0 - h; xx < x1 + h; xx += g) { ctx.moveTo(xx, y0); ctx.lineTo(xx + h, y1); ctx.moveTo(xx + h, y0); ctx.lineTo(xx, y1); } ctx.stroke(); ctx.restore();
}
const sFBox = pts => { const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]); return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]; };
// a front panel seen from outside: the leather lit toward the key, its drape folds and sheen, the rolled front edge
// and its topstitching, the lapel lying back on it (o.lap: its share, it rolls away as the jacket slips off), the
// shoulder seam and a pocket flap. (sFJacketDrape's front layer, for a jacket on anybody or in a hand.)
function sFPanelFront(ctx, S, sd, s, Lt, o = {}) {
    const lc = o.col || SF_JKC, tone = sFTone(Lt), lit = sd * (Lt.x ?? 0.5) > 0, inset = sFL, lap = o.lap ?? 1, pts = [S.cp, S.sh, S.sm, S.oe, S.oh, S.fe, S.nt];
    const panel = () => smoothPath(ctx, pts, true, 0.3), [bx0, by0, bx1, by1] = sFBox(pts);
    ctx.save(); if (o.alpha != null) ctx.globalAlpha *= o.alpha;
    panel(); ctx.fillStyle = lg(ctx, S.nt[0], 0, S.oe[0], 0, [[0, tone(lc, lit ? 0.04 : -0.28)], [0.55, tone(lc, lit ? 0.12 : -0.16)], [1, tone(lc, lit ? -0.1 : -0.46)]]); ctx.fill();
    ctx.save(); ctx.clip();
    ctx.fillStyle = lg(ctx, 0, by0, 0, by1, [[0, col('#000000', 0)], [0.55, col('#000000', 0.08)], [1, col('#000000', 0.3)]]); ctx.fillRect(bx0 - 60, by0 - 60, bx1 - bx0 + 120, by1 - by0 + 120);
    ctx.save(); ctx.filter = `blur(${Math.max(1, 9 * s).toFixed(1)}px)`; ctx.lineCap = 'round';
    ctx.strokeStyle = col(mix(lc, Lt.key || '#fff', 0.55), lit ? 0.55 : 0.24); ctx.lineWidth = 26 * s; ctx.beginPath(); ctx.moveTo(S.cp[0], S.cp[1] + 30 * s); ctx.quadraticCurveTo(S.sh[0], S.sh[1] + 18 * s, S.sm[0] - sd * 20 * s, S.sm[1] + 26 * s); ctx.stroke();
    ctx.lineWidth = 18 * s; ctx.strokeStyle = col(mix(lc, Lt.key || '#fff', 0.5), lit ? 0.32 : 0.12); const m0 = inset(S.sh, S.nt, 0.35), m1 = inset(S.oh, S.fe, 0.55); ctx.beginPath(); ctx.moveTo(m0[0], m0[1] + 60 * s); ctx.quadraticCurveTo(lerp(m0[0], m1[0], 0.5) + sd * 14 * s, lerp(m0[1], m1[1], 0.5), m1[0], m1[1] - 80 * s); ctx.stroke(); ctx.restore();
    ctx.strokeStyle = tone(lc, -0.6); ctx.globalAlpha *= 0.55; ctx.lineWidth = Math.max(1, 4 * s); ctx.lineCap = 'round';
    for (const [u0, u1, bend] of [[0.62, 0.7, 18], [0.85, 0.9, -14]]) { const a = inset(S.cp, S.sm, u0), b = inset(S.fe, S.oh, u1); ctx.beginPath(); ctx.moveTo(a[0], a[1] + 50 * s); ctx.quadraticCurveTo(lerp(a[0], b[0], 0.45) + sd * bend * s, lerp(a[1], b[1], 0.45), b[0], b[1] - 30 * s); ctx.stroke(); }
    for (const f of o.folds || []) { ctx.globalAlpha = 0.55 * (f[3] ?? 1) * (o.alpha ?? 1); ctx.beginPath(); ctx.moveTo(f[0][0], f[0][1]); ctx.quadraticCurveTo(f[1][0], f[1][1], f[2][0], f[2][1]); ctx.stroke(); }
    ctx.restore();
    // the front edge rolled under, the topstitching, the hem's stitched band
    ctx.strokeStyle = tone(lc, -0.7); ctx.lineWidth = Math.max(1.2, 5 * s); ctx.beginPath(); ctx.moveTo(S.nt[0], S.nt[1]); ctx.lineTo(S.fe[0], S.fe[1]); ctx.stroke();
    sFStitch(ctx, [inset(S.nt, S.oe, 0.04), inset(S.fe, S.oh, 0.04)], s, 0.5);
    { const a = inset(S.fe, S.nt, 0.06), b = inset(S.oh, S.oe, 0.06); sFStitch(ctx, [a, b], s, 0.35); }
    // the lapel lying back on the panel
    if (lap > 0.01) { ctx.save(); ctx.globalAlpha *= lap;
        const lp = () => { ctx.beginPath(); ctx.moveTo(S.cp[0], S.cp[1]); ctx.quadraticCurveTo(lerp(S.cp[0], S.lp[0], 0.6), S.cp[1] + 20 * s, S.lp[0], S.lp[1]); ctx.quadraticCurveTo(lerp(S.lp[0], S.nt[0], 0.4), lerp(S.lp[1], S.nt[1], 0.6), S.nt[0], S.nt[1]); ctx.closePath(); };
        ctx.save(); ctx.filter = `blur(${Math.max(1, 6 * s).toFixed(1)}px)`; ctx.globalAlpha *= 0.4; ctx.translate(sd * 4 * s, 9 * s); lp(); ctx.fillStyle = '#140a04'; ctx.fill(); ctx.restore();
        lp(); ctx.fillStyle = lg(ctx, S.cp[0], S.cp[1], S.lp[0], S.lp[1], [[0, tone(lc, lit ? 0.16 : -0.1)], [1, tone(lc, lit ? 0.03 : -0.3)]]); ctx.fill();
        ctx.strokeStyle = tone(lc, -0.6); ctx.lineWidth = Math.max(1, 2.6 * s); ctx.stroke();
        sFStitch(ctx, [inset(S.lp, S.cp, 0.08), inset(S.nt, S.cp, 0.06)], s, 0.45); ctx.restore(); }
    sFStitch(ctx, [inset(S.sh, S.sm, 0.55), inset(S.oe, S.sm, 0.86)], s, 0.35);
    { const a = inset(S.fe, S.oh, 0.3), b = inset(S.fe, S.oh, 0.78), yy = lerp(S.sm[1], S.fe[1], 0.64), y2 = lerp(S.sm[1], S.oh[1], 0.64); ctx.strokeStyle = tone(lc, -0.62); ctx.lineWidth = Math.max(1, 3 * s); ctx.beginPath(); ctx.moveTo(a[0], lerp(yy, y2, 0.3)); ctx.lineTo(b[0], lerp(yy, y2, 0.78)); ctx.stroke(); }
    ctx.strokeStyle = col(_dk(lc, 0.72), 0.65); ctx.lineWidth = Math.max(1, 2.4 * s); panel(); ctx.stroke();
    ctx.restore();
}
// a front panel seen from inside: the quilted wine lining, the wide leather facing along the front edge and the collar,
// the leather band at the hem (sFJacketDrape's lifted 'back' layer)
function sFPanelInside(ctx, S, sd, s, Lt, o = {}) {
    const lc = o.col || SF_JKC, tone = sFTone(Lt), lit = sd * (Lt.x ?? 0.5) > 0, pts = [S.cp, S.sh, S.sm, S.oe, S.oh, S.fe, S.nt], [x0, y0, x1, y1] = sFBox(pts);
    ctx.save(); if (o.alpha != null) ctx.globalAlpha *= o.alpha;
    smoothPath(ctx, pts, true, 0.3); sFQuilt(ctx, s, Lt, x0, y0, x1, y1, lit ? 0.06 : -0.14);
    ctx.save(); smoothPath(ctx, pts, true, 0.3); ctx.clip();
    ctx.strokeStyle = tone(lc, lit ? 0.04 : -0.24); ctx.lineJoin = 'round'; ctx.lineWidth = 96 * s; ctx.beginPath(); ctx.moveTo(S.cp[0], S.cp[1]); ctx.lineTo(S.lp[0], S.lp[1]); ctx.lineTo(S.nt[0], S.nt[1]); ctx.lineTo(S.fe[0], S.fe[1]); ctx.stroke();
    ctx.lineWidth = 62 * s; ctx.beginPath(); ctx.moveTo(S.fe[0], S.fe[1] - 20 * s); ctx.lineTo(S.oh[0], S.oh[1] - 20 * s); ctx.stroke();
    sFStitch(ctx, [sFL(S.lp, S.nt, 0.0), sFL(S.nt, S.fe, 0.0), S.fe].map((p, i) => [p[0] + sd * 46 * s, p[1]]), s, 0.3);
    ctx.restore(); ctx.strokeStyle = col(_dk(lc, 0.72), 0.7); ctx.lineWidth = Math.max(1, 2.5 * s); smoothPath(ctx, pts, true, 0.3); ctx.stroke();
    ctx.restore();
}
// an empty sleeve hanging free: q [seam, elbow, cuff] (screen); o.turned 0..1: the share of it from the cuff up that is
// inside out (the wine lining outside, a rolled leather band where it turns)
function sFSleeveFree(ctx, q, sd, s, Lt, o = {}) {
    const lc = o.col || SF_JKC, tone = sFTone(Lt), w0 = 92 * s, w1 = 70 * s, tu = clamp(o.turned || 0), N = 16, C = [], Lp = [], Rp = [];
    for (let i = 0; i <= N; i++) { const u = i / N; C.push(sFL(sFL(q[0], q[1], u), sFL(q[1], q[2], u), u)); }
    for (let i = 0; i <= N; i++) { const n = C[Math.min(N, i + 1)], m = C[Math.max(0, i - 1)], dx = n[0] - m[0], dy = n[1] - m[1], l = Math.hypot(dx, dy) || 1, w = lerp(w0, w1, i / N) * (1 + 0.06 * Math.sin(i * 1.7)); Lp.push([C[i][0] - dy / l * w, C[i][1] + dx / l * w]); Rp.push([C[i][0] + dy / l * w, C[i][1] - dx / l * w]); }
    const path = (i0, i1) => { ctx.beginPath(); for (let i = i0; i <= i1; i++) i === i0 ? ctx.moveTo(Lp[i][0], Lp[i][1]) : ctx.lineTo(Lp[i][0], Lp[i][1]); for (let i = i1; i >= i0; i--) ctx.lineTo(Rp[i][0], Rp[i][1]); ctx.closePath(); };
    const m = C[N >> 1], nn = [Lp[N >> 1][0] - m[0], Lp[N >> 1][1] - m[1]], litL = nn[0] * (Lt.x ?? 0.5) > 0, iT = Math.round(N * (1 - tu));
    ctx.save(); if (o.alpha != null) ctx.globalAlpha *= o.alpha;
    path(0, N); ctx.fillStyle = lg(ctx, m[0] + nn[0], m[1] + nn[1], m[0] - nn[0], m[1] - nn[1], [[0, tone(lc, litL ? 0.08 : -0.48)], [0.45, tone(lc, -0.12)], [1, tone(lc, litL ? -0.48 : 0.08)]]); ctx.fill();
    ctx.save(); ctx.clip(); ctx.strokeStyle = tone(lc, -0.62); ctx.globalAlpha *= 0.45; ctx.lineWidth = Math.max(1, 3.5 * s); ctx.lineCap = 'round';
    for (const [k0, k1] of [[-0.45, 0.1], [0.35, -0.2]]) { ctx.beginPath(); for (let i = 1; i < N; i++) { const p = sFL(Lp[i], Rp[i], 0.5 + 0.5 * lerp(k0, k1, i / N)); i === 1 ? ctx.moveTo(p[0], p[1]) : ctx.lineTo(p[0], p[1]); } ctx.stroke(); }
    ctx.globalAlpha = (o.alpha ?? 1); ctx.filter = `blur(${Math.max(1, 6 * s).toFixed(1)}px)`; ctx.strokeStyle = col(mix(lc, Lt.key || '#fff', 0.5), 0.28); ctx.lineWidth = 16 * s; ctx.beginPath();
    for (let i = 1; i < N; i++) { const p = sFL(C[i], litL ? Lp[i] : Rp[i], 0.5); i === 1 ? ctx.moveTo(p[0], p[1]) : ctx.lineTo(p[0], p[1]); } ctx.stroke(); ctx.filter = 'none'; ctx.restore();
    if (iT < N) { path(iT, N); const [x0, y0, x1, y1] = sFBox(C.slice(iT)); sFQuilt(ctx, s, Lt, x0 - w0, y0, x1 + w0, y1 + w0, -0.02);
        ctx.strokeStyle = tone(lc, 0.08); ctx.lineWidth = 14 * s; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(Lp[iT][0], Lp[iT][1]); ctx.quadraticCurveTo(C[iT][0], C[iT][1] + 10 * s, Rp[iT][0], Rp[iT][1]); ctx.stroke(); }
    { const a = Math.atan2(Rp[N][1] - Lp[N][1], Rp[N][0] - Lp[N][0]); ctx.fillStyle = col('#120806', 0.9); ctx.beginPath(); ctx.ellipse(C[N][0], C[N][1], w1 * 0.86, 11 * s, a, 0, TAU); ctx.fill(); }
    ctx.strokeStyle = col(_dk(lc, 0.72), 0.6); ctx.lineWidth = Math.max(1, 2.4 * s); path(0, N); ctx.stroke();
    ctx.restore();
}
// the collar standing round the neck opening: from cpL up over the back (top) to cpR, its fold a little lighter
function sFCollar(ctx, cpL, top, cpR, s, Lt, o = {}) {
    const lc = o.col || SF_JKC, tone = sFTone(Lt), h = (o.h ?? 64) * s, mid = [(cpL[0] + cpR[0]) / 2, (cpL[1] + cpR[1]) / 2];
    const inn = [sFL(cpL, top, 0.5), top, sFL(cpR, top, 0.5)].map(p => [lerp(p[0], mid[0], 0.25), p[1] + h * 0.55]);
    ctx.save(); if (o.alpha != null) ctx.globalAlpha *= o.alpha;
    ctx.beginPath(); ctx.moveTo(cpL[0], cpL[1]); ctx.quadraticCurveTo(cpL[0] - 6 * s, top[1] - h * 0.2, top[0], top[1] - h * 0.25); ctx.quadraticCurveTo(cpR[0] + 6 * s, top[1] - h * 0.2, cpR[0], cpR[1]);
    ctx.quadraticCurveTo(inn[2][0], inn[2][1], inn[1][0], inn[1][1]); ctx.quadraticCurveTo(inn[0][0], inn[0][1], cpL[0], cpL[1]); ctx.closePath();
    ctx.fillStyle = lg(ctx, 0, top[1] - h, 0, cpL[1], [[0, tone(lc, 0.06)], [1, tone(lc, -0.42)]]); ctx.fill(); ctx.strokeStyle = col(_dk(lc, 0.72), 0.65); ctx.lineWidth = Math.max(1, 2.4 * s); ctx.stroke();
    sFStitch(ctx, [[cpL[0] + 10 * s, cpL[1] - 14 * s], [top[0], top[1] - h * 0.08], [cpR[0] - 10 * s, cpR[1] - 14 * s]], s, 0.35);
    ctx.restore();
}
// the jacket hanging from a fist by its collar: (px, py) the collar's top in the fist; o.view 'front' (the lapels and
// the leather fronts, the lining between them) or 'inside' (all wine lining, the leather facings); o.ang its swing about
// the fist, o.lag the hem's extra swing, o.sl [L, R] the sleeves' extra swing, o.sx 0..1 its width (0: edge-on, mid
// turn), o.turned the screen-right sleeve's inside-out share; o.k its size. Returns the panels' points.
const SF_HK = { cp: [72, 46], sh: [150, 98], sm: [224, 156], lp: [176, 266], nt: [56, 446], fe: [62, 1100], oe: [250, 540], oh: [258, 1104] };
function sFJacketHeld(ctx, px, py, s, Lt, t, o = {}) {
    const ang = o.ang || 0, lag = o.lag || 0, sx = Math.max(0.04, o.sx ?? 1), k = (o.k ?? 1) * s, view = o.view || 'front', sl = o.sl || [0, 0];
    const R = (x, y, extra = 0) => { const a = ang + lag * Math.pow(clamp(y / 1100), 1.3) + extra, c = Math.cos(a), n = Math.sin(a), xx = x * sx; return [px + (xx * c - y * n) * k, py + (xx * n + y * c) * k]; };
    const S = {}; for (const sd of [-1, 1]) { const q = {}; for (const key in SF_HK) { const v = SF_HK[key]; q[key] = R(sd * v[0] * (key === 'oh' ? 1 + 0.04 * Math.sin(t * 5 + sd) : 1), v[1]); } S[sd] = q; }
    const top = R(0, -36);
    ctx.save(); if (o.alpha != null) ctx.globalAlpha *= o.alpha;
    // the back panel: its lining shows between the fronts (front view) or is all we see of it (inside)
    { const pts = [S[-1].cp, top, S[1].cp, S[1].sm, S[1].oh, R(0, 1120), S[-1].oh, S[-1].sm]; smoothPath(ctx, pts, true, 0.25); const [x0, y0, x1, y1] = sFBox(pts); sFQuilt(ctx, k, Lt, x0, y0, x1, y1, -0.08); }
    for (const sd of [-1, 1]) (view === 'front' ? sFPanelFront : sFPanelInside)(ctx, S[sd], sd, k, Lt, { lap: 1, folds: o.folds && o.folds[sd < 0 ? 0 : 1] });
    sFCollar(ctx, S[-1].cp, top, S[1].cp, k, Lt, { h: 70 });
    // the sleeves from the seams, hanging along the sides over the fronts' outer edges, swinging about the seams a
    // little more than the body does
    for (const sd of [-1, 1]) { const a0 = ang + lag * 0.15 + sl[sd < 0 ? 0 : 1], a1 = a0 + lag * 0.6 + sl[sd < 0 ? 0 : 1] * 0.6, q0 = R(sd * 236, 150), dir = a => [-Math.sin(a), Math.cos(a)];
        const d0 = dir(a0 - sd * 0.06 * sx), d1 = dir(a1 - sd * 0.02 * sx), q1 = [q0[0] + d0[0] * 440 * k + sd * 26 * k * sx, q0[1] + d0[1] * 440 * k], q2 = [q1[0] + d1[0] * 420 * k + sd * 4 * k * sx, q1[1] + d1[1] * 420 * k];
        if (sx > 0.3) sFSleeveFree(ctx, [q0, q1, q2], sd, k * 0.92, Lt, { turned: sd > 0 ? o.turned || 0 : 0, alpha: smooth((sx - 0.3) / 0.3) }); }
    ctx.restore();
    return S;
}

// ---------------------------------------------------------------- F3 · he decides; the jacket comes off (23.636 – 25.0)
// Medium, from low on Elin's side (her eye line, a little below his belt), three-quarter: he stands over her looking
// down. A beat: his eyes on her, a blink, they drop (deciding), back to her. 23.80 his fists take the lapels; 23.94 the
// shrug: the collar and the back slide down behind his shoulders, the fronts hang open from his upper arms, the lapels
// rolling back; 24.15 his arms drop and go back, the sleeves slide down them (the lining shows in the armholes); 24.25
// the right sleeve comes off his hand, 24.34 the left (the jacket now hangs behind him); his right hand reaches back
// for the collar and on 24.556 swings it round from behind him: it turns in the air and hangs from his fist at his
// shoulder, the whole jacket (body, two sleeves, the hem swinging); his free hand smooths its front (24.6–24.76);
// 24.72 he turns to her, 24.8 the first step. His gun is out of this shot (on the wall: F2, F5).
const SF3 = { up: [23.80, 23.93], slip: [23.94, 24.2], opn: [23.94, 24.14], rel: [24.13, 24.21], down: [24.15, 24.34], sR: [24.27, 24.52], sL: [24.36, 24.58],
    reach: [24.44, 24.54], swing: [24.556, 24.7], pull: [24.6, 24.76], turn: [24.72, 24.95], step: [24.8, 25.0] };
function sF3State(t) {
    const E = (k, p = 2) => easeInOut(span(t, SF3[k][0], SF3[k][1]), p);
    return { up: E('up'), slip: E('slip'), opn: E('opn'), rel: E('rel'), down: E('down'), sR: easeIn(span(t, SF3.sR[0], SF3.sR[1]), 1.4), sL: easeIn(span(t, SF3.sL[0], SF3.sL[1]), 1.4),
        reach: E('reach'), swing: E('swing', 1.7), pull: E('pull'), turn: E('turn'), step: E('step') };
}
// its width as it turns about the vertical in the swing (inside to us, a partial turn, then its front)
const sF3Sx = u => lerp(1, 0.42, smooth(clamp(u / 0.42))) + 0.58 * smooth(clamp((u - 0.42) / 0.45));
// the jacket hanging from his fist after the swing: its swing angle (a damped pendulum kicked by the catch and by the
// steps), the hem's lag, the sleeves' extra swing
function sF3Swing(t) {
    const t1 = SF3.swing[1], st = span(t, SF3.step[0], SF3.step[1]);
    // while the fist sweeps up and round, the hem trails out behind it (to the right); when the fist stops the hem
    // swings on past (to the left) and settles: continuous through the stop
    const A = tt => { const d = tt - t1; return d < 0 ? -0.62 * (1 - smooth(span(tt, SF3.swing[0], t1))) : 0.34 * Math.exp(-d / 0.32) * Math.sin(d * 8.2); };
    const kick = -0.16 * Math.sin(Math.PI * st) - 0.05 * Math.sin(Math.PI * clamp((t - 24.93) / 0.14)), d = t - t1;
    return { ang: A(t) + kick, lag: 0.5 * A(t - 0.05) + 0.6 * kick, sl: [0.12 * Math.sin(t * 9 + 1) * Math.exp(-Math.max(0, d) / 0.4) + 0.5 * kick + 0.3 * A(t - 0.07), 0.12 * Math.sin(t * 9 + 2.2) * Math.exp(-Math.max(0, d) / 0.4) + 0.5 * kick + 0.3 * A(t - 0.07)] };
}
// the skin of hands lit like the face they belong to (cvHand2 paints the skin's daylight base: under the night light map
// they came out paler and bluer than the faces, like gloves): toward the skin's own shadow and a little toward the lamp
function sFHandSkin(S, Lt, k = 1) {
    const warm = '#e8a070', f = (c, d) => mix(mix(c, S.dark, d * k), warm, 0.1 * k);
    return Object.assign({}, S, { base: f(S.base, 0.2), light: f(S.light, 0.18), dark: mix(S.dark, '#2a1410', 0.15 * k) });
}
// lift the midtones of the frame (x + a·x·(1-x): black stays black, white stays white; a night shot that reads on a phone)
function sFLift(ctx, a = 0.5) {
    const cv = ctx.canvas, L = pooled('sfLift', cv.width, cv.height), x = L.getContext('2d');
    x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.filter = 'none'; x.globalCompositeOperation = 'copy'; x.drawImage(cv, 0, 0); x.globalCompositeOperation = 'source-over';
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = a; ctx.filter = 'none'; ctx.drawImage(L, 0, 0); ctx.restore();
}
shot2(23.6364, 25.0, (ctx, lt, t) => {
    const hh = ssHand(t, 3, 29), BB = sABeam(t, 0.1), b = BB.b * SF_BK, lk = sFLamp(t), S = sF3State(t);
    // the vault behind him, seen from low: the ceiling and the lamp's cage over his head, the door's blue gap at the right
    const Cb = cvCam({ f: 1250, cx: 560 + hh.x * 0.6, hy: 1240 + hh.y * 0.6, X: -0.2, Y: 0.8 }); Cb.near = 0.6;
    cvBlurLayer(ctx, 'sf3bg', 7, c => { sAVault(c, t, Cb, { ajar: 0.42, far: true, lamp: lk, beaconK: SF_BK }); sAVaultFinish(c, t, Cb, { amb: '#2a3254', lamp: lk, beaconK: SF_BK }); });
    const Lt = { x: -0.45, key: '#f4d8bc', amb: '#141a2c', rim: '#9ab4ff', rimK: 1.2, k: 0.85 }, tone = sFTone(Lt);
    // ---- the acting: no smile; concern, a decision, then work
    const blink1 = t > 23.69 && t < 23.79 ? Math.sin((t - 23.69) / 0.1 * Math.PI) : 0, dropE = smooth(span(t, 23.74, 23.8)) * (1 - smooth(span(t, 23.86, 23.93)));
    const work = smooth(span(t, 23.9, 23.98)) * (1 - smooth(span(t, 24.3, 24.4))), atJk = smooth(span(t, 24.58, 24.64)) * (1 - smooth(span(t, 24.72, 24.78)));
    const shrug = Math.sin(clamp((t - 23.94) / 0.24) * Math.PI) * 0.6 - 0.18 * smooth(span(t, 24.12, 24.22)) * (1 - smooth(span(t, 24.3, 24.45)));
    const exh = ssGasp(t, 23.71, 0.08, 0.3);
    const ex = { yaw: lerp(-0.26, -0.42, S.turn) + 0.08 * work + 0.34 * atJk, pitch: 0.2 + 0.08 * work + 0.06 * atJk - 0.04 * S.turn, roll: 0.02 * work - 0.02 * atJk,
        lookX: lerp(-0.62, -0.75, S.turn) + 0.15 * work + 0.2 * dropE + 0.95 * atJk, lookY: 0.55 + 0.32 * dropE + 0.1 * work + 0.1 * atJk,
        browIn: 0.34 + 0.1 * dropE + 0.08 * S.turn, browDown: 0.16, browUp: 0.1 * dropE + 0.06 * S.turn, fearBrow: 0.08, press: 0.18 + 0.1 * work, jaw: 0.02 + 0.02 * exh,
        breath: 0.35 - 0.3 * exh + 0.1 * Math.sin(t * 2.3), shoulders: shrug, blink: Math.max(blink1, t > 24.64 && t < 24.72 ? Math.sin((t - 24.64) / 0.08 * Math.PI) : 0), still: true };
    const P = ssV3Cast('gunmanShirt', t), s = 0.8 * (1 + 0.07 * S.step), ax = 590 + hh.x - 150 * S.step, ay = 440 + hh.y + 30 * S.step + 12 * Math.sin(Math.PI * S.step);
    const eB = Object.assign({}, ex, { bodyYaw: -0.3 - 0.15 * S.turn }), e0 = Object.assign({}, TT_EX0, CV2_EX0, eB), Fr = cv2BodyFrame(P, e0, {}), B = cv2Body(ax, ay, s, P, eB, {});
    const nb = Fr.nb + Fr.sh * 0.8, nk = Fr.B.nk * (P.neck || 1), shX = Fr.B.shX;
    const T = (xf, yy) => cv2BodyPt(ax, ay, s, P, eB, {}, cv2Tp(Fr, xf, nb + yy, Math.max(Math.abs(xf) * 1.02, shX))[0], nb + yy);
    const rel = p => [ax + p[0] * s, ay + p[1] * s], L2 = sFL;
    // ---- the jacket hanging from his fist after the swing: where the fist is, where the jacket's points are
    const sw = sF3Swing(t), gotR = t >= SF3.reach[0] + 0.06, fistHold = rel([330 + 8 * Math.sin(t * 3), 600 - 20 * S.step]);
    const heldPts = (fx, fy, ang, lag) => { const S_ = {}; for (const sd of [-1, 1]) { S_[sd] = {}; for (const key in SF_HK) { const v = SF_HK[key], a = ang + lag * Math.pow(clamp(v[1] / 1100), 1.3), c = Math.cos(a), n = Math.sin(a); S_[sd][key] = [fx + (sd * v[0] * c - v[1] * n) * s, fy + (sd * v[0] * n + v[1] * c) * s]; } } return S_; };
    const JH = heldPts(fistHold[0] - 30 * s, fistHold[1] + 40 * s, sw.ang, sw.lag);
    // ---- where his hands go (wrists, screen) and where his elbows go (low, by his sides, while the hands work)
    const smoothA = smooth(clamp(S.pull * 2.2)) * (1 - smooth(span(t, 24.76, 24.86)));
    const W_ = sd => { let p = rel([sd * 372 - 40, 1392]);
        const grip = T(sd * (196 + 110 * S.opn), 250 + 20 * S.opn + 40 * S.slip); p = L2(p, [grip[0] + sd * 16 * s, grip[1] + 40 * s], S.up);
        p = L2(p, rel([sd * 385 - 35, 1330]), S.down);
        const sv = sd < 0 ? S.sL : S.sR; p = L2(p, rel([sd * 350 - 35, 1300]), smooth(clamp(sv * 1.4)));
        if (sd > 0) { const back = rel([200, 1170]), out = rel([480, 860]); p = L2(p, back, S.reach);
            if (S.swing > 0) { const u = S.swing; p = L2(L2(back, out, u), L2(out, fistHold, u), u); } }
        else { const a = L2(JH[-1].lp, JH[-1].nt, 0.2), z = L2(JH[-1].nt, JH[-1].fe, 0.3); p = L2(p, L2(a, z, smooth(span(t, 24.66, 24.76))), smoothA); p = L2(p, rel([-340, 1330]), smooth(span(t, 24.82, 24.97)) * (1 - smoothA)); }
        return p; };
    const wL = W_(-1), wR = W_(1), behindR = gotR && S.swing < 0.08;
    const L1 = 560 * s, L2a = 480 * s, ikA = (sd, w, eX, k) => { const sh = sd < 0 ? B.L : B.R, g = Math.max(1, Math.hypot(w[0] - sh[0], w[1] - sh[1]) / ((L1 + L2a) * 0.98)), ik = cv2Ik(sh[0], sh[1], w[0], w[1], L1 * g, L2a * g, sd > 0 ? -1 : 1);
        return { sh, el: k > 0.001 ? L2(ik, eX, k) : ik, wr: w }; };
    const kGrip = S.up * (1 - S.down), kHold = smooth(clamp((S.swing - 0.45) / 0.4)), kPull = smoothA;
    const AL = ikA(-1, wL, L2(rel([-360, 960]), rel([-250, 1060]), kPull / Math.max(1e-3, kGrip + kPull)), Math.max(kGrip, kPull)), AR = ikA(1, wR, L2(rel([330, 960]), rel([450, 880]), kHold / Math.max(1e-3, kGrip + kHold)), Math.max(kGrip, kHold));
    // ---- the jacket's state: each sleeve's top along his arm (0 the shoulder, 1 the wrist; past 1 it is off the hand)
    const a0 = sd => 0.3 * S.slip + 0.32 * S.down + 0.55 * (sd < 0 ? S.sL : S.sR), onArm = sd => a0(sd) < 1.0, worn = S.slip < 0.004;
    const lap = 1 - smooth(clamp(S.slip * 1.5)), heldA = smooth(span(t, 24.5, 24.54));
    // a front panel on him: worn, slipping off the shoulder onto the upper arm (the fist holding its edge), then hanging
    // beside his hip from the sleeve's top as the sleeve slides down his forearm
    const panelOn = sd => { const A = sd < 0 ? AL : AR, u = smooth(S.slip), op = S.opn, hold = S.up * (1 - S.rel), dn = smooth(S.down), fist = sd < 0 ? wL : wR, a = Math.min(1, a0(sd)), top = sFChain(A, a);
        const sm = L2(T(sd * (shX + 16), 96), [top[0] + sd * 44 * s, top[1] + 6 * s], u);
        let cp = L2(T(sd * (nk + 4), -46), T(sd * (nk + 150 + 40 * op), 330), u); { const hp = B.at(sd, 860); cp = L2(cp, [hp[0] - sd * 10 * s, Math.max(hp[1], top[1] + 50 * s)], dn); }
        const sh = L2(T(sd * (shX - 70), 26), [lerp(cp[0], sm[0], 0.55), lerp(cp[1], sm[1], 0.55) + 26 * s], u), drop = 170 * s * u;
        const at = (yy, dx) => { const q = B.at(sd, yy); return [q[0] + sd * dx * s, q[1] + drop]; }, ae = sFChain(A, Math.min(1, a + 0.22));
        let oe = L2(at(470, 26), [ae[0] + sd * 40 * s, ae[1] + 60 * s], u * 0.8), oh = at(1000, 34 + 40 * u);
        oe = L2(oe, [top[0] + sd * 36 * s, top[1] + 320 * s], dn); oh = L2(oh, [top[0] + sd * 46 * s, top[1] + 860 * s], dn);
        let nt = T(sd * (114 + 120 * op), 330 + 70 * u); nt = [nt[0], nt[1] + drop * 0.5]; nt = L2(nt, [fist[0] - sd * 24 * s, fist[1] + 26 * s], hold); nt = L2(nt, [cp[0] - sd * 6 * s, cp[1] + 260 * s], dn);
        let fe = T(sd * (116 + 150 * op), 1010); fe = [fe[0], fe[1] + drop]; fe = L2(fe, [cp[0] - sd * 10 * s, top[1] + 872 * s], dn);
        const lp = L2(T(sd * (nk + 196 + 30 * op), 282), [lerp(cp[0], nt[0], 0.5) + sd * 60 * s, lerp(cp[1], nt[1], 0.4)], u);
        return { cp, sh, sm, lp, nt, fe, oe, oh }; };
    // a side whose sleeve has come off the hand: its front drops behind him, the empty sleeve hanging from it (inside out)
    const panelOff = (c, sd) => { const sv = sd < 0 ? S.sL : S.sR, k = smooth(clamp((a0(sd) - 1) * 2.5)), K = panelOn(sd), d = 230 * s * k, mv = p => [p[0] + sd * 20 * s * k, p[1] + d];
        const Q = {}; for (const key in K) Q[key] = mv(K[key]); c.save(); c.globalAlpha = 1 - heldA; sFPanelInside(c, Q, sd, s, Lt);
        const q0 = Q.sm, sa = 0.15 * Math.sin((t - 24.4) * 11 + sd) * Math.exp(-Math.max(0, t - SF3[sd < 0 ? 'sL' : 'sR'][1]) / 0.3), q1 = [q0[0] + sd * 40 * s + Math.sin(sa) * 400 * s, q0[1] + 400 * s], q2 = [q1[0] + sd * 10 * s + Math.sin(sa * 1.5) * 400 * s, q1[1] + 380 * s];
        sFSleeveFree(c, [q0, q1, q2], sd, s * 0.92, Lt, { turned: 0.55 }); c.restore(); };
    // the back panel behind him while the jacket hangs from his arms: its lining shows between his arms and his sides,
    // the collar sagging between the two sleeve tops (one garment, not two tubes)
    const backPanel = c => { const k = smooth(span(S.slip, 0.35, 0.8)) * (1 - heldA); if (k < 0.01) return;
        const top = sd => onArm(sd) ? sFChain(sd < 0 ? AL : AR, Math.min(1, a0(sd))) : rel([sd * 330, 1180]), tl = top(-1), tr = top(1), lo = Math.max(tl[1], tr[1]);
        const mid = [(tl[0] + tr[0]) / 2, lo + 120 * s * smooth(S.down)], hl = [tl[0] - 30 * s, tl[1] + 900 * s], hr = [tr[0] + 30 * s, tr[1] + 900 * s], hm = [mid[0], Math.max(hl[1], hr[1]) + 40 * s];
        const pts = [tl, sFL(tl, mid, 0.5), mid, sFL(mid, tr, 0.5), tr, hr, hm, hl]; c.save(); c.globalAlpha = k; smoothPath(c, pts, true, 0.25); const [x0, y0, x1, y1] = sFBox(pts); sFQuilt(c, s, Lt, x0, y0, x1, y1, -0.1);
        c.strokeStyle = tone(SF_JKC, -0.1); c.lineWidth = 34 * s; c.lineCap = 'round'; c.beginPath(); c.moveTo(tl[0], tl[1]); c.quadraticCurveTo(mid[0], mid[1] + 20 * s, tr[0], tr[1]); c.stroke();
        c.strokeStyle = col(_dk(SF_JKC, 0.72), 0.7); c.lineWidth = Math.max(1, 2.4 * s); smoothPath(c, pts, true, 0.25); c.stroke(); c.restore(); };
    // ---- draw him: what is behind him, the trousers, the shirt, the jacket's fronts, his head, his arms, the jacket's
    // sleeves on them, the jacket in his hand, his hands
    const late = {}, keep = sd => (c, q) => { late[sd] = { M: c.getTransform(), q }; return null; };
    const skin = sFHandSkin(P.skin, Lt);
    const arm = (c, sd) => { const A = sd < 0 ? AL : AR; cvArm2(c, A.sh[0], A.sh[1], A.wr[0], A.wr[1], s, sd, P, Lt, { sleeve: worn ? 'blazer' : 'shirt', col: worn ? SF_JKC : P.shirtCol, bend: sd > 0 ? -1 : 1, elbow: A.el, handFn: keep(sd < 0 ? 'L' : 'R') }); };
    const collarAt = () => { const d = [AR.wr[0] - AR.el[0], AR.wr[1] - AR.el[1]], l = Math.hypot(d[0], d[1]) || 1; return [AR.wr[0] + d[0] / l * 70 * s, AR.wr[1] + d[1] / l * 70 * s - 6 * s]; };
    const hand = (c, sd) => { const L = late[sd]; if (!L) return; const q = L.q, a = Math.atan2(q.fwdy, q.fwdx), side = sd === 'L' ? -1 : 1, hold = S.up * (1 - S.rel);
        c.save(); c.setTransform(L.M);
        if (sd === 'R' && (S.swing > 0.02 || (gotR && S.reach > 0.9))) cvHand2(c, q.wx, q.wy, s, a + Math.PI / 2, 1, skin, Lt, { pose: { f: [0.86, 0.9, 0.94, 0.97], sp: 0.05, th: { abd: 0.25, opp: 0.6, flex: 0.55 } }, roll: 1.15, size: 1.08 });
        else if (hold > 0.3) cvHand2(c, q.wx, q.wy, s, a + Math.PI / 2 - side * 0.35, side, skin, Lt, { pose: { f: [0.7, 0.76, 0.82, 0.88], sp: 0.07, th: { abd: 0.25, opp: 0.45, flex: 0.45 } }, roll: 0.5, size: 1.08 });
        else if (sd === 'L' && smoothA > 0.3) cvHand2(c, q.wx, q.wy, s, a + Math.PI / 2 + 0.25, -1, skin, Lt, { pose: { f: [0.1, 0.12, 0.16, 0.2], sp: 0.09, th: { abd: 0.42, opp: 0.1, flex: 0.12 } }, roll: 0.15, size: 1.08 });
        else cvHand2(c, q.wx, q.wy, s, a + Math.PI / 2 + side * 0.12, side, skin, Lt, { pose: 'relaxed', roll: 1.25, size: 1.08 });
        c.restore(); };
    sALit(ctx, 'sf3gm', c => {
        // the jacket's collar standing behind his neck (it drops behind his back as the jacket slides off)
        if (S.slip < 0.9) { const dy = 420 * s * smooth(S.slip), M = q => [q[0], q[1] + dy]; sFCollar(c, M(T(-nk - 22, -34)), M(T(0, -150)), M(T(nk + 22, -34)), s, Lt, { h: 60 }); }
        // what hangs behind him: a front whose sleeve is off, then the whole jacket from his right hand by the collar
        backPanel(c);
        for (const sd of [-1, 1]) if (!onArm(sd) && heldA < 0.999) panelOff(c, sd);
        if (heldA > 0.01 && S.swing < 0.08) { const cl = collarAt(); sFJacketHeld(c, cl[0], cl[1], s, Lt, t, { view: 'inside', ang: 0.3 * (1 - S.swing) + 0.06 * Math.sin((t - 24.5) * 9), lag: 0.25, sx: sF3Sx(S.swing), alpha: heldA }); }
        if (behindR) arm(c, 1);
        // the trousers below the shirt: the hips and thighs to the frame's bottom, the fly, the belt
        { const wl = B.at(-1, 700), wr = B.at(1, 700), hl = B.at(-1, 940), hr = B.at(1, 940), f0 = B.front(0, 760), f1 = B.front(0, 1190), bot = H + 80;
          c.fillStyle = lg(c, wl[0], 0, wr[0], 0, [[0, tone(SF_PANTS, 0.1)], [0.5, tone(SF_PANTS, -0.16)], [1, tone(SF_PANTS, -0.48)]]);
          c.beginPath(); c.moveTo(wl[0], wl[1]); c.quadraticCurveTo(hl[0] - 14 * s, hl[1] - 80 * s, hl[0] - 8 * s, hl[1]); c.lineTo(hl[0] + 30 * s, bot); c.lineTo(hr[0] - 30 * s, bot); c.lineTo(hr[0] + 8 * s, hr[1]); c.quadraticCurveTo(hr[0] + 14 * s, hr[1] - 80 * s, wr[0], wr[1]); c.closePath(); c.fill();
          c.save(); c.clip(); c.strokeStyle = tone(SF_PANTS, -0.7); c.lineWidth = Math.max(1, 3 * s); c.beginPath(); c.moveTo(f0[0], f0[1]); c.quadraticCurveTo(f1[0] + 6 * s, lerp(f0[1], f1[1], 0.6), f1[0], f1[1]); c.stroke();
            c.fillStyle = lg(c, f1[0] - 60 * s, 0, f1[0] + 60 * s, 0, [[0, col('#000', 0)], [0.5, col('#000', 0.5)], [1, col('#000', 0)]]); c.beginPath(); c.moveTo(f1[0], f1[1] - 30 * s); c.lineTo(f1[0] + 40 * s, bot); c.lineTo(f1[0] - 40 * s, bot); c.closePath(); c.fill();
            c.globalAlpha = 0.35; for (const sd of [-1, 1]) { const h0 = sd < 0 ? hl : hr; c.beginPath(); c.moveTo(lerp(h0[0], f1[0], 0.35), f1[1] - 40 * s); c.quadraticCurveTo(lerp(h0[0], f1[0], 0.45), f1[1] + 120 * s, lerp(h0[0], f1[0], 0.3) + sd * 10 * s, bot); c.stroke(); } c.restore();
          const b0 = B.at(-1, 742), b1 = B.at(1, 742), bm = B.front(0, 760); c.fillStyle = tone('#1c130c', 0.05); c.beginPath(); c.moveTo(b0[0] - 6 * s, b0[1] - 18 * s); c.quadraticCurveTo(bm[0], bm[1] - 18 * s, b1[0] + 6 * s, b1[1] - 18 * s); c.lineTo(b1[0] + 6 * s, b1[1] + 22 * s); c.quadraticCurveTo(bm[0], bm[1] + 22 * s, b0[0] - 6 * s, b0[1] + 22 * s); c.closePath(); c.fill();
          c.fillStyle = tone('#b09060', -0.05); c.fillRect(bm[0] - 26 * s, bm[1] - 20 * s, 52 * s, 38 * s); c.fillStyle = tone('#1c130c', 0); c.fillRect(bm[0] - 16 * s, bm[1] - 11 * s, 32 * s, 20 * s); }
        // his shirt (the arms come later, over the jacket's fronts)
        { c.save(); c.translate(ax, ay); c.rotate(e0.roll || 0); c.scale(s, s); c.translate(0, -e0.pitch * 6 + e0.bob * 14); ttBust(c, P, e0, Lt, t, { arms: false, hem: 740 }); c.restore(); }
        // the fronts on him, cut round the shirt's dagger collar
        { c.save(); c.beginPath(); c.rect(-4000, -4000, 9000, 9000);
            for (const sd of [-1, 1]) { const q = [T(0, -20), T(sd * (nk + 4), -66), T(sd * (nk + 70), -40), T(sd * (nk + 178), 238), T(sd * (nk + 60), 176), T(sd * 16, 124)]; c.moveTo(q[0][0], q[0][1]); for (const p of q.slice(1)) c.lineTo(p[0], p[1]); c.closePath(); }
            c.clip('evenodd');
            for (const sd of [-1, 1]) { if (!onArm(sd)) continue; const K = panelOn(sd); sFPanelFront(c, K, sd, s, Lt, { lap, folds: [[sFL(K.sm, K.oe, 0.3), sFL(K.nt, K.oe, 0.5), sFL(K.nt, K.fe, 0.35), S.up * (1 - S.rel)]] });
                // as it rolls back off the shoulder, the inside shows along its top edge: a band of the wine lining
                if (S.slip > 0.05) { c.save(); c.globalAlpha = smooth(clamp(S.slip * 2)); c.lineCap = 'round'; c.strokeStyle = tone(SF_LINING, 0.02); c.lineWidth = 30 * s; c.beginPath(); c.moveTo(K.cp[0], K.cp[1] + 12 * s); c.quadraticCurveTo(K.sh[0], K.sh[1] + 14 * s, K.sm[0] - sd * 16 * s, K.sm[1] + 14 * s); c.stroke();
                    c.strokeStyle = tone(SF_JKC, 0.0); c.lineWidth = 6 * s; c.beginPath(); c.moveTo(K.cp[0], K.cp[1]); c.quadraticCurveTo(K.sh[0], K.sh[1], K.sm[0], K.sm[1]); c.stroke(); c.restore(); } }
            c.restore(); }
        // his head (the hair over the collar)
        hvFace(c, ax, ay, s, P, ex, Lt, t, { bust: false });
        // his arms (in the jacket's sleeves while it is on his shoulders, then in his shirt's), the leather sleeves
        // sliding down them: their tops open, showing the wine lining
        if (!behindR) arm(c, 1); arm(c, -1);
        { const kc = smooth(span(S.slip, 0.6, 0.9)); if (kc > 0.01) { c.save(); c.globalAlpha = kc; cv2Caps(c, ax, ay, s, P, eB, Lt, t, {}, behindR ? [-1] : [-1, 1]); c.restore(); } }
        if (!worn) for (const sd of [-1, 1]) { const A = sd < 0 ? AL : AR, a = a0(sd); if (!onArm(sd) || (sd > 0 && behindR)) continue; const sv = sd < 0 ? S.sL : S.sR, a1 = 1 + 0.75 * sv;
            sFLeatherSleeve(c, A, a, a1, s, Lt, { col: SF_JKC, droop: clamp(sv * 1.5), empty: sv > 0.3, sd });
            if (a > 0.12) { const p = sFChain(A, a), q = sFChain(A, Math.min(1.3, a + 0.04)), an = Math.atan2(q[1] - p[1], q[0] - p[0]), op = smooth(clamp((a - 0.12) * 5)); c.save(); c.translate(p[0], p[1]); c.rotate(an + Math.PI / 2);
                c.fillStyle = tone(SF_LINING, 0.04); c.beginPath(); c.ellipse(0, 0, 96 * s, 26 * s * op, 0, 0, TAU); c.fill(); c.fillStyle = col('#1a0608', 0.7); c.beginPath(); c.ellipse(0, 8 * s * op, 62 * s, 12 * s * op, 0, 0, TAU); c.fill();
                c.strokeStyle = tone(SF_JKC, -0.15); c.lineWidth = 8 * s; c.beginPath(); c.ellipse(0, 0, 96 * s, 26 * s * op, 0, Math.PI, TAU); c.stroke(); c.restore(); } }
        // the jacket hanging from his fist by the collar, in front of him after the swing
        if (S.swing >= 0.08) { const cl = collarAt(); sFJacketHeld(c, cl[0], cl[1], s, Lt, t, { view: S.swing < 0.42 ? 'inside' : 'front', ang: sw.ang, lag: sw.lag, sl: sw.sl, sx: sF3Sx(S.swing) }); }
        hand(c, 'L'); if (!behindR) hand(c, 'R');
    }, { shade: ['#4a5276', [{ x: ax - 380, y: ay + 60, r: 1150, c: '#ffd4a8', a: 0.5 + 0.22 * lk }, { x: ax + 560, y: ay + 700, r: 900, c: '#a8b8f0', a: 0.3 + 0.3 * b },
                                { x: wL[0], y: wL[1] + 60 * s, r: 260, c: '#ffcfa0', a: 0.45 }, { x: wR[0], y: wR[1] + 60 * s, r: 260, c: '#ffcfa0', a: 0.45 * (behindR ? 0 : 1) }]],
         rims: [{ dx: -5, dy: 0, c: SA_BLUE2, a: 0.25 + 0.5 * b, blur: 2.4 }, { dx: 5, dy: 2, c: '#ffc890', a: 0.25 * lk + 0.08, blur: 2 }] });
    ssCatch(ctx, cvEyes(ax, ay, s, P, ex), s, '#ffe0c0', 0.3 + 0.2 * lk, { dx: -4, dy: 5, open: 1 - clamp(ex.blink || 0) });
    sFLift(ctx, 0.5);
}, { post: { grade: 'rgba(40,60,130,0.16)', vig: 0.9 }, name: 'F3 the jacket comes off' });

// the state of the placing over F4
function sF4State(t) {
    const crouch = easeOut(span(t, 25.0, 25.18), 2), lower = easeInOut(span(t, 25.02, 25.34), 2.2), wrap = easeOut(span(t, 25.33, 25.47), 2);
    const tc = t - 25.34, flinch = tc > 0 ? (1 - Math.exp(-tc / 0.03)) * Math.exp(-tc / 0.17) : 0;
    const press = smooth(span(t, 25.42, 25.48)) * (1 - smooth(span(t, 25.56, 25.66))), rel = smooth(span(t, 25.56, 25.7)), rise = easeInOut(span(t, 26.0, 26.4), 2);
    // V4: letting go in three moves: the hands rise off the leather (hup), the fingers slip back over the crest of her
    // shoulders (bk), then the arms come down behind her to his sides (off)
    const hup = easeInOut(span(t, 25.62, 25.72), 2), bk = smooth(span(t, 25.66, 25.78)), off = easeInOut(span(t, 25.78, 26.1), 2);
    const up = smooth(span(t, 25.7, 25.8)) * (1 - smooth(span(t, 26.05, 26.18))), meet = smooth(span(t, 25.8, 25.86)) * (1 - smooth(span(t, 25.94, 26.0)));
    const k = lerp(1, 0.1, smooth(span(t, 25.34, 25.4))) + 0.2 * smooth(span(t, 25.95, 26.35));   // her shivering stops dead at the touch, then a little comes back
    return { crouch, lower, lift: 1.05 * (1 - lower), tilt: -0.16, wrap, flinch, press, rel, hup, bk, off, rise, up, meet, k, swing: 0.07 * Math.sin((t - 25.0) * 9) * (1 - lower) * Math.min(1, (t - 24.95) * 8), slSwing: 0.12 * Math.sin((t - 25.0) * 7.5 + 0.8) * (1 - lower) };
}
// ---------------------------------------------------------------- F4 · the jacket laid over her shoulders (25.0 – 26.364)
// A slow push-in, tight on the two of them. He is down on one knee right behind her (his legs hidden by her; his arms
// come round both sides of her head), the jacket held open
// by its shoulders above and behind her; he lowers it (25.04–25.34); it touches (25.34: her flinch, her shivering stops
// dead), the fronts swing over her shoulders and it settles on the A major 9 (25.4545) with a bounce through the
// leather; his hands rest a moment, the fingers open (25.62), lift away (25.86) and he starts to get up. Her eyes go to
// her shoulder, then up to him (25.7); his meet hers for a beat (25.8) and drop. Nobody smiles.
const SF4 = { el: [-0.62, 2.7], gm: [-0.55, 3.02] };
shot2(25.0, 26.3636, (ctx, lt, t) => {
    const hh = ssHand(t, 2.5, 41), BB = sABeam(t, 0.1), b = BB.b * SF_BK, lk = sFLamp(t), S = sF4State(t), push = easeInOut(span(t, 25.0, 26.3636), 1.6);
    // tight on the two of them (her face held at about (450, 920) through the push-in; his legs are behind her and below)
    const f = lerp(4300, 4750, push), C = cvCam({ f, cx: 450 + 0.0444 * f + hh.x, hy: 920 - 0.0926 * f + hh.y, X: -0.5, Y: 0.95 }); C.near = 0.5;
    cvBlurLayer(ctx, 'sf4bg', 5, c => { sAVault(c, t, C, { ajar: 0.42, far: true, lamp: lk, beaconK: SF_BK }); sAVaultFinish(c, t, C, { amb: '#1c2340', lamp: lk, beaconK: SF_BK }); });
    const LtE = { x: -0.45, key: '#f0d4b8', amb: '#141a2c', rim: '#8aa6ff', rimK: 1.0, k: 0.8 }, LtG = { x: -0.5, key: '#f0d6bc', amb: '#141a2c', rim: '#9ab0ff', rimK: 1.2, k: 0.8 };
    // ---- her
    const Sh = sFShiver(t, S.k, 61), fl = S.flinch, gaze = smooth(span(t, 25.4, 25.5)) * (1 - S.up);
    const exE = sFE(sFColdEx(t, S.k, Sh), { yaw: -0.12 + 0.14 * S.up + 0.06 * gaze, pitch: 0.14 - 0.06 * fl - 0.1 * S.up, roll: 0.03 - 0.03 * fl, lookX: lerp(lerp(-0.25, 0.45, gaze), 0.62, S.up), lookY: lerp(lerp(0.45, 0.55, gaze), -0.55, S.up),
        shoulders: 0.5 * S.k + 0.12 * Sh.br + 0.42 * fl, open: 0.82 + 0.3 * fl + 0.08 * S.up, browUp: 0.12 + 0.35 * fl + 0.12 * S.up, jaw: Sh.chat + 0.08 * fl, breath: 0.25 + 0.45 * Sh.br * S.k + 0.35 * fl, sad: 0.3 + 0.15 * S.up,
        blink: Math.max(hxBlink(t, 611, 2.6) * (1 - fl) * (1 - S.up), t > 26.2 && t < 26.3 ? Math.sin((t - 26.2) / 0.1 * Math.PI) : 0) });
    const PE = ssV3Cast('elin', t), X = SF4.el[0], Z = SF4.el[1], k = 1, A = ssAt(C, X - 0.02 * k, 0.7, Z + 0.04 * k), sE = A.s;
    // V4: the leather settles: pressed under his hands, it springs up a little as they lift off (25.62) and sags the
    // last few mm into place; a small sway runs through the fronts and sleeves after the release
    const tr_ = t - 25.62, reb = tr_ > 0 ? Math.exp(-tr_ / 0.12) * Math.sin(tr_ * TAU * 3.0) : 0, swR = tr_ > 0 ? 0.016 * Math.exp(-tr_ / 0.3) * Math.sin(tr_ * TAU * 2.2) : 0;
    const jk = { lift: S.lift, tilt: S.tilt, wrap: S.wrap, land: SF_SETTLE, dy: 14 * S.press - 6 * reb + 5 * smooth(span(t, 25.66, 26.2)), swing: S.swing + swR, slSwing: S.slSwing + swR * 1.4 };
    const J = sFJacketPts(A.x, A.y, sE, Object.assign({ P: PE, ex: exE, t }, jk));
    // ---- him: down on one knee behind her, leaning in
    const gY = 1.04 - 0.06 * S.crouch + 0.05 * S.rise, G = ssAt(C, SF4.gm[0], gY, SF4.gm[1]), gs = G.s, PG = ssV3Cast('gunmanShirt', t);
    const exG = { yaw: -0.3 + 0.08 * S.rise, bodyYaw: -0.18, pitch: 0.3 - 0.12 * S.meet - 0.15 * S.rise, roll: -0.04, lookX: -0.45 + 0.1 * S.meet, lookY: 0.6 - 0.35 * S.meet - 0.2 * S.rise, browIn: 0.32 + 0.1 * S.meet, browDown: 0.15, browUp: 0.05 * S.meet,
        press: 0.22, jaw: 0.02, breath: 0.35 + 0.1 * Math.sin(t * 2.1), shoulders: 0.1, blink: Math.max(hxBlink(t, 419, 3.1), t > 25.97 && t < 26.07 ? Math.sin((t - 25.97) / 0.1 * Math.PI) : 0), still: true };
    // his wrists: over the jacket's shoulder seams (the fingers curl over the shoulder toward us), then lifted off and back
    const grip = (S2, sd) => [S2.sm[0] - sd * 18 * gs, S2.sm[1] - 112 * gs - 70 * gs * S.rel];
    const rest = sd => [G.x + (sd < 0 ? -250 : 330) * gs, G.y + 1250 * gs];
    const wOf = sd => { const g0 = grip(sd < 0 ? J.L : J.R, sd), g = [g0[0] - sd * (8 * S.hup + 16 * S.bk) * gs, g0[1] - (35 * S.hup + 30 * S.bk) * gs], r = rest(sd); return [lerp(g[0], r[0], S.off), lerp(g[1], r[1], S.off) - 60 * gs * Math.sin(S.off * Math.PI)]; };
    const wL = wOf(-1), wR = wOf(1), late = {}, keep = sd => (c, q) => { late[sd] = { M: c.getTransform(), q }; return null; };
    // the elbows: nearly straight arms reaching forward round her (foreshortened), a soft sag; the rig's own once he lets go
    // V4: the elbows bend out to the sides as he brings the jacket down round her (more while he lowers and presses
    // it), ease in as the hands lift off, and hang by his sides as the arms come back (no straight tubes)
    const BG = cv2Body(G.x, G.y, gs, PG, exG, {}), elb = (sh, w) => { const sd = sh === BG.R ? 1 : -1, out = (150 + 70 * S.lower + 25 * S.press - 45 * S.rel) * gs, dn = (70 + 60 * S.lower) * gs;
        const bent = [lerp(sh[0], w[0], 0.5) + sd * out, lerp(sh[1], w[1], 0.5) + dn], hang = [sh[0] + sd * 60 * gs, sh[1] + 500 * gs]; return [lerp(bent[0], hang[0], S.off), lerp(bent[1], hang[1], S.off)]; };
    const eL = elb(BG.L, wL), eR = elb(BG.R, wR);
    const hands = c => { for (const sd of ['L', 'R']) { const L = late[sd]; if (!L) continue; const q = L.q, sg = sd === 'L' ? -1 : 1;
        c.save(); c.setTransform(L.M);
        // V4: the wrists turn through the move: turned out while the hands hold the jacket up by its shoulders, flat over
        // her shoulders when it lands, rolling in a little as the hands lift off; letting go, the wrist rises first and
        // the fingers straighten together (the fingertips leave the leather last), then the hands go back to his sides
        const turn = sg * (0.38 * (1 - S.lower) + 0.12 - 0.3 * S.rel);
        const rot = lerp(Math.PI + turn, Math.atan2(q.fwdy, q.fwdx) + Math.PI / 2, S.off), hold = 1 - S.rel, press = S.press;
        const ho = { pose: { f: [lerp(0.26, 0.5 + 0.06 * press, hold), lerp(0.28, 0.55 + 0.06 * press, hold), lerp(0.32, 0.6 + 0.05 * press, hold), lerp(0.36, 0.64 + 0.04 * press, hold)], sp: lerp(0.015, 0.04, hold), th: { abd: lerp(0.25, 0.4, hold), opp: 0.25, flex: 0.3 } },
            roll: lerp(lerp(0.55, 0.25, S.lower), 0.4, S.off), pitch: (0.38 * S.rel - 0.1 * press + 0.2 * S.hup) * (1 - S.off), size: 1.0 };
        // where the fingertips touch the leather: a soft shadow under each and a few creases pulled toward them
        const ct = clamp(S.wrap * 2 - 1) * (1 - smooth(span(t, 25.62, 25.74))) * (1 - S.off);
        if (ct > 0.01) { const dry = cvHand2(pooled('sFDryHand', 4, 4).getContext('2d'), q.wx, q.wy, 1, rot, sg, PG.skin, LtG, ho);
            c.save(); c.filter = 'blur(5px)'; c.fillStyle = `rgba(12,6,4,${(0.35 + 0.25 * press) * ct})`; for (const tp of dry.tips || []) { c.beginPath(); c.ellipse(tp[0] + sg * 2, tp[1] + 10, 15, 8, 0, 0, TAU); c.fill(); } c.restore();
            c.save(); c.lineCap = 'round'; c.filter = 'blur(1.5px)'; c.strokeStyle = `rgba(14,8,6,${(0.3 + 0.35 * press) * ct})`; c.lineWidth = 4;
            for (const [i, tp] of (dry.tips || []).entries()) { if (i === 0 || i === 3) continue; c.beginPath(); c.moveTo(tp[0] - sg * 40, tp[1] + 46); c.quadraticCurveTo(tp[0] - sg * 10, tp[1] + 30, tp[0], tp[1] + 12); c.stroke(); } c.restore(); }
        cvHand2(c, q.wx, q.wy, 1, rot, sg, sFHandSkin(PG.skin, LtG), LtG, ho);
        c.restore(); } };
    sALit(ctx, 'sf4gm', c => {
        // kneeling right behind her: his hips and thighs are hidden by her and the jacket (only their dark mass behind
        // her sides), his shirt runs down to the belt, his arms come round both sides of her head to her shoulders
        { const tn = (c_, q) => col(mix(c_, q >= 0 ? LtG.key : '#05060c', Math.abs(q))), wl = BG.at(-1, 700), wr = BG.at(1, 700), hl = BG.at(-1, 900), hr = BG.at(1, 900), bot = H + 80, bm = BG.front(0, 760);
          c.fillStyle = lg(c, wl[0], 0, wr[0], 0, [[0, tn(SF_PANTS, -0.05)], [0.5, tn(SF_PANTS, -0.25)], [1, tn(SF_PANTS, -0.5)]]);
          c.beginPath(); c.moveTo(wl[0], wl[1]); c.quadraticCurveTo(hl[0] - 30 * gs, hl[1], hl[0] - 60 * gs, bot); c.lineTo(hr[0] + 60 * gs, bot); c.quadraticCurveTo(hr[0] + 30 * gs, hr[1], wr[0], wr[1]); c.closePath(); c.fill();
          const b0 = BG.at(-1, 742), b1 = BG.at(1, 742); c.fillStyle = tn('#1c130c', 0.05); c.beginPath(); c.moveTo(b0[0] - 6 * gs, b0[1] - 18 * gs); c.quadraticCurveTo(bm[0], bm[1] - 18 * gs, b1[0] + 6 * gs, b1[1] - 18 * gs); c.lineTo(b1[0] + 6 * gs, b1[1] + 22 * gs); c.quadraticCurveTo(bm[0], bm[1] + 22 * gs, b0[0] - 6 * gs, b0[1] + 22 * gs); c.closePath(); c.fill(); }
        hvFace(c, G.x, G.y, gs, PG, exG, LtG, t, { hem: 740, arms: { L: { w: wL, elbow: eL, handFn: keep('L') }, R: { w: wR, elbow: eR, handFn: keep('R') } } });
        ssCatch(c, cvEyes(G.x, G.y, gs, PG, exG), gs, '#cfe0ff', 0.25 + 0.4 * b, { dx: 4, dy: 5, open: 1 - clamp(exG.blink || 0) });
    }, { shade: ['#4a5276', [{ x: G.x - 300, y: G.y - 100, r: 800, c: '#ffd4a8', a: 0.42 + 0.2 * lk }, { x: G.x + 400, y: G.y + 300, r: 700, c: '#b8c8ff', a: 0.25 + 0.35 * b },
                                { x: wL[0], y: wL[1], r: 300, c: '#ffcfa0', a: 0.4 }, { x: wR[0], y: wR[1], r: 300, c: '#ffcfa0', a: 0.4 }]],
         rims: [{ dx: -5, dy: 0, c: SA_BLUE2, a: 0.18 + 0.45 * b, blur: 2.4 }, { dx: 4, dy: 2, c: '#ffc890', a: 0.15 * lk + 0.05, blur: 2 }] });
    sALit(ctx, 'sf4el', c => {
        const M0 = c.getTransform();
        // V4: once they have gone back over her shoulders his hands are drawn here, behind all of her but in her light
        // layer (the same light as when they lay on her shoulders, so nothing jumps when they pass behind her)
        if (S.off > 0) { c.save(); hands(c); c.restore(); }
        sFSitter(c, C, X, Z, PE, exE, LtE, t, { arms: 'cross', rub: Sh.rub * S.k, rub2: Sh.rub2 * S.k, grip: 0.6 + 0.3 * fl, trem: Sh.tr, jacket: jk,
            under: cc => { if (S.wrap < 0.5) { cc.save(); cc.setTransform(M0); hands(cc); cc.restore(); } },
            over: (cc, A_, s_, JJ) => { if (S.wrap >= 0.5 && S.off <= 0) {
                cc.save(); cc.setTransform(M0);
                // the fingers going back over her shoulders: whatever of the hands is still below the line of her
                // shoulders (lowered by D while they are still in front) is hidden behind them, so nothing pops when
                // the hands move to his layer behind her
                if (S.bk > 0) { const D = (1 - S.bk) * 200 * sE, d = p => [p[0], p[1] + D], BIG = 6000, JD = JJ || J, L = JD.L, R = JD.R, ow = 70 * s_;
                    const pts = [[L.oh[0] - ow, BIG], d([L.oh[0] - ow, L.oh[1]]), d([L.oe[0] - ow, L.oe[1]]), d([L.sm[0] - ow, L.sm[1] + 30 * s_]), d(L.sm), d([lerp(L.sm[0], JD.col.ctL[0], 0.5) - 14 * s_, lerp(L.sm[1], JD.col.ctL[1], 0.5) - 22 * s_]), d(JD.col.ctL), d(JD.col.cbL), d(JD.col.cbR), d(JD.col.ctR), d([lerp(R.sm[0], JD.col.ctR[0], 0.5) + 14 * s_, lerp(R.sm[1], JD.col.ctR[1], 0.5) - 22 * s_]), d(R.sm), d([R.sm[0] + ow, R.sm[1] + 30 * s_]), d([R.oe[0] + ow, R.oe[1]]), d([R.oh[0] + ow, R.oh[1]]), [R.oh[0] + ow, BIG], [BIG, BIG], [BIG, -BIG], [-BIG, -BIG], [-BIG, BIG]];
                    cc.beginPath(); pts.forEach((p, i) => i ? cc.lineTo(p[0], p[1]) : cc.moveTo(p[0], p[1])); cc.closePath(); cc.clip(); }
                hands(cc); cc.restore(); } } });
    }, { shade: ['#4e5880', [{ x: A.x - 140, y: A.y - 60, r: 760, c: '#ffd4a8', a: 0.36 + 0.15 * lk }, { x: A.x, y: A.y + 520 * sE, r: 420, c: '#ffcfa0', a: 0.3 }, { x: A.x + 500, y: A.y, r: 700, c: '#b8c8ff', a: 0.25 + 0.4 * b },
                                { x: wL[0], y: wL[1], r: 280, c: '#ffcfa0', a: 0.4 }, { x: wR[0], y: wR[1], r: 280, c: '#ffcfa0', a: 0.4 }]],
         rims: [{ dx: -5, dy: 2, c: SA_BLUE2, a: 0.2 + 0.5 * b, blur: 3 }, { dx: 4, dy: 3, c: '#ffc890', a: 0.2 * lk + 0.06, blur: 2.5 }] });
    ssCatch(ctx, cvEyes(A.x, A.y, sE, PE, exE), sE, '#cfe0ff', 0.3 + 0.4 * b, { dx: 4, dy: 5, open: 1 - clamp(exE.blink || 0) });
    if (sFDbg()) for (const [p, c] of [[J.L.sm, '#f00'], [J.R.sm, '#f00'], [wL, '#0f0'], [wR, '#0f0']]) sFDot(ctx, p, c);
    sFLift(ctx, 0.5);
}, { post: { grade: 'rgba(40,60,130,0.16)', vig: 0.9 }, name: 'F4 the jacket over her shoulders' });

// ---------------------------------------------------------------- shared night-1 helpers
// his gun propped against the back wall at SF_POS.rifle, in any camera C (the butt on the floor, leaning back)
function sFRifleAt(ctx, C, Lt, o = {}) { const [X, Z] = SF_POS.rifle, F = ssAt(C, X, 0, Z); if (Z < (C.near ?? 0.6)) return; sFRifle(ctx, F.x, F.y, F.s * 13, o.lean ?? 0.07, Lt, { sling: o.sling ?? 0.3 }); }
// Karin awake on night 1 (SF_POS.karin): sitting against the boxes in her blanket; ex her face
function sFKarinSit(ctx, C, Lt, t, ex, o = {}) { const [X, Z] = SF_POS.karin;
    return ssSitter(ctx, C, X, Z, ssV3Cast('karin', t), ex, Lt, t, Object.assign({ seat: 0.84, hands: true, grip: 0.5, blanket: { col: '#585c66', stripe: '#c86a2a', seed: 9, kx: -0.3, kh: 0.2 } }, o)); }

// ---------------------------------------------------------------- F1 · night falls (21.818 – 22.727)
// High and wide from the front right, craning down: on the downbeat the lamp is turned down (two flickers, then a low
// warm glow; the room goes blue). Maj and Sven asleep against the boxes; Elin sitting up, arms wrapped round herself,
// shivering; the gunman by the door, his gun propped on the wall beside him; Karin awake at the right, watching.
shot2(21.8182, 22.7273, (ctx, lt, t) => {
    const hh = ssHand(t, 3, 17), BB = sABeam(t, 0.1), b = BB.b * SF_BK, lk = sFLamp(t), u = easeInOut(span(t, 21.8182, 22.7273), 1.6);
    const C = cvCam({ f: lerp(1280, 1340, u), cx: 540 + hh.x, hy: lerp(285, 305, u) + hh.y, X: -0.2, Y: lerp(2.4, 2.25, u) }); C.near = 0.6;
    sAVault(ctx, t, C, { ajar: 0.42, lamp: lk, beaconK: SF_BK });
    sAProps(ctx, t, C, 'far');
    const LtH = { x: -0.4, key: col(mix('#9aa0c4', '#ffd8ac', lk)), amb: '#161c34', rim: '#8aa6ff', rimK: 1.0, k: 0.7 + 0.2 * lk };
    // the gunman by the door: weight on one leg, arms loose, his head turned toward the room; the gun on the wall
    sALit(ctx, 'sf1r', c => sFRifleAt(c, C, LtH), { rims: [{ dx: -3, dy: 0, c: SA_BLUE2, a: 0.2 + 0.4 * b, blur: 1.2 }] });
    { const [X, Z] = SF_POS.gun, F = ssAt(C, X, 0, Z), P = ssV3Cast('gunmanBare', t);
      const ex = { yaw: -0.22, lookX: -0.45, lookY: 0.3, pitch: 0.06, browDown: 0.3, browIn: 0.2, blink: hxBlink(t, 311, 3.1), breath: 0.35 + 0.1 * Math.sin(t * 2) };
      sALit(ctx, 'sf1g', c => cvFig2(c, F.x, F.y, F.s, P, { bodyYaw: 0.1, weight: -0.6, ex, legs: { L: { th: 0.0, kn: 0.02, ab: 0.06, fd: -0.4 }, R: { th: 0.08, kn: 0.16, ab: 0.03, fa: 0.06, fd: 0.35 } } }, { x: 0.7, key: '#8aa0e8', amb: '#05070d', rim: '#b0c8ff', rimK: 2.4 * (0.55 + 0.45 * b), k: 0.3 + 0.2 * lk }, t),
        { rims: [{ dx: -3, dy: 0, c: SA_BLUE2, a: 0.25 + 0.6 * b, blur: 1.4 }] }); }
    sAProps(ctx, t, C, 'mid');
    // Karin, awake (the right): her eyes go from the lamp to Elin
    { const F = sAKarinFear(t, { seed: 37, rate: 1.8, sh: 0.4 }), to = smooth(span(t, 22.25, 22.4));
      sALit(ctx, 'sf1k', c => sFKarinSit(c, C, LtH, t, sAMerge(F.e, { yaw: -0.3, lookX: lerp(-0.4, -0.75, to) + F.dart[0], lookY: lerp(-0.35, 0.1, to), pitch: 0.04, blink: hxBlink(t, 505, 2.9) })),
        { rims: [{ dx: -3, dy: 1, c: '#a8c0ff', a: 0.3 + 0.4 * b, blur: 1.5 }] }); }
    // Maj asleep, her head fallen against the boxes; Sven asleep, chin on his chest
    { const B = 0.5 + 0.5 * Math.sin(t * 1.4 + 1);
      sALit(ctx, 'sf1s', c => sAFloorSitter(c, C, SF_POS.sven[0], SF_POS.sven[1], SS.sven, { closed: 1, blink: 1, yaw: 0.2, pitch: 0.35, roll: 0.12, sad: 0.1, breath: 0.3 + 0.3 * B, still: true }, LtH, t,
          { k: 1.08, seat: 0.66, lean: -0.06, blanket: { col: '#5a5e4c', stripe: '#b84a30', seed: 3, kx: 0.0, kh: 0.0 }, pants: '#3a3b42', shoe: '#2a1a10', jacket: '#6a4a2c' }), { rims: [{ dx: -3, dy: 1, c: '#a8c0ff', a: 0.3 + 0.4 * b, blur: 1.5 }] });
      sALit(ctx, 'sf1m', c => sAFloorSitter(c, C, SF_POS.maj[0], SF_POS.maj[1], SS.maj, { closed: 1, blink: 1, yaw: 0.25, roll: -0.22, pitch: 0.12, sad: 0.15, breath: 0.3 + 0.3 * (1 - B), still: true }, LtH, t,
          { seat: 0.72, k: 0.97, arms: 'hug', grip: 0.2, lean: -0.08, legs: { kn: { L: [-0.07, 0.46, 0.21], R: [0.08, 0.46, 0.22] }, an: { L: [-0.07, 0.08, 0.3], R: [0.08, 0.08, 0.31] } },
            shawl: 700, pool: true, blanket: { col: '#6a4a36', stripe: '#d0a050', seed: 5, kx: 0.0, kh: 0.0 }, skirt: '#4a3a2a', pants: '#a88a74', shoe: '#5a2a1a', jacket: '#6c6a32', sleeve: '#6c6a32' }), { rims: [{ dx: -3, dy: 1, c: '#a8c0ff', a: 0.3 + 0.4 * b, blur: 1.5 }] }); }
    // Elin: sitting up, arms wrapped round herself, shivering
    { const S = sFShiver(t, 1, 61), ex = sFE(sFColdEx(t, 1, S), { yaw: 0.1, pitch: 0.14, lookX: -0.2, lookY: 0.4, blink: hxBlink(t, 611, 2.6) });
      sALit(ctx, 'sf1e', c => sFSitter(c, C, SF_POS.elin[0], SF_POS.elin[1], ssV3Cast('elin', t), ex, LtH, t, { arms: 'cross', rub: S.rub, rub2: S.rub2, grip: 0.6, trem: S.tr,
            legs: { kn: { L: [-0.13, 0.35, 0.28], R: [0.15, 0.34, 0.29] }, an: { L: [-0.11, 0.085, 0.38], R: [0.15, 0.085, 0.39] } } }),
        { rims: [{ dx: -3, dy: 1, c: '#a8c0ff', a: 0.3 + 0.45 * b, blur: 1.5 }, { dx: 2, dy: 2, c: '#ffc890', a: 0.25 * lk, blur: 1.5 }] }); }
    sAProps(ctx, t, C, 'near');
    const fp = (X, Y, Z, r, c, a) => { const p = cvP(C, X, Y, Z), s = C.f / Z; return { x: p[0], y: p[1], r: r * s, c, a }; };
    sAVaultFinish(ctx, t, C, { amb: '#1c2340', lamp: lk, beaconK: SF_BK, lights: [fp(-0.62, 0.75, 2.7, 0.5, '#ffd8b0', 0.3 + 0.3 * lk), fp(-1.22, 0.75, 3.0, 0.5, '#ffd8b0', 0.2 + 0.3 * lk), fp(1.0, 0.8, 3.45, 0.5, '#b8c8ff', 0.3 + 0.3 * b), fp(-0.3, 1.6, 4.4, 0.5, '#b8c8ff', 0.25 + 0.4 * b)] });
    sFLift(ctx, 0.45);
}, { post: { grade: 'rgba(40,60,130,0.18)', vig: 1.0 }, name: 'F1 night falls: the lamp turned down' });

// ---------------------------------------------------------------- F5 · she closes it round her; he stands back (26.364 – 27.273)
// Medium on the two of them. He comes up off his knee behind her (26.36–26.6) and takes a step back, his hands
// empty; she draws the jacket's fronts together, her hands crossing over them (26.45–26.85), and sinks her chin into
// the collar; his eyes go to Karin, off right (26.95), the cut. His gun is on the wall behind them.
shot2(26.3636, 27.2727, (ctx, lt, t) => {
    const hh = ssHand(t, 2.5, 47), BB = sABeam(t, 0.1), b = BB.b * SF_BK, lk = sFLamp(t), u = easeInOut(span(t, 26.3636, 27.2727), 1.6);
    const C = cvCam({ f: lerp(2150, 2250, u), cx: 520 + hh.x, hy: 760 + hh.y, X: -0.45, Y: 1.05 }); C.near = 0.5;
    cvBlurLayer(ctx, 'sf5bg', 3, c => { sAVault(c, t, C, { ajar: 0.42, far: true, lamp: lk, beaconK: SF_BK }); sAVaultFinish(c, t, C, { amb: '#1c2340', lamp: lk, beaconK: SF_BK }); sFRifleAt(c, C, { x: -0.4, key: '#a8b0d0', amb: '#0a0e1c' }); });
    const LtE = { x: -0.45, key: '#f0d4b8', amb: '#141a2c', rim: '#8aa6ff', rimK: 1.0, k: 0.8 }, LtG = { x: -0.5, key: '#f0d6bc', amb: '#141a2c', rim: '#9ab0ff', rimK: 1.3, k: 0.78 };
    // ---- him: up off his knee, a step back, a look to Karin
    const up = easeInOut(span(t, 26.3636, 26.62), 2), st = easeInOut(span(t, 26.6, 26.88), 2), look = smooth(span(t, 26.9, 27.06));
    const PG = ssV3Cast('gunmanShirt', t), X = lerp(-0.2, -0.04, st), Z = lerp(3.25, 3.55, st), F = ssAt(C, X, 0, Z);
    const exG = { yaw: lerp(-0.3, 0.35, look), pitch: lerp(0.25, 0.05, up) - 0.03 * look, lookX: lerp(-0.4, 0.75, look), lookY: lerp(0.5, 0.1, up) + 0.05 * look, browIn: 0.3 + 0.1 * look, browDown: 0.2,
        press: 0.2, jaw: 0.02, breath: 0.35 + 0.1 * Math.sin(t * 2.1), blink: Math.max(hxBlink(t, 419, 3.1), t > 26.88 && t < 26.97 ? Math.sin((t - 26.88) / 0.09 * Math.PI) : 0), still: true };
    const kb = lerp(0.95, 0.04, up), fo = { bodyYaw: -0.2 + 0.25 * look, weight: lerp(0, -0.5, st), ex: exG,
        legs: { L: { th: 0.35 * kb, kn: kb * 1.1, ab: 0.06, fd: -0.4 }, R: { th: 0.08 + 0.4 * kb + 0.12 * Math.sin(st * Math.PI), kn: 0.12 + kb * 1.1 + 0.3 * Math.sin(st * Math.PI), ab: 0.03, fa: 0.05, fd: 0.35 } },
        arms: { L: { swing: -0.05 }, R: { swing: 0.06 - 0.08 * Math.sin(st * Math.PI) } } };
    sALit(ctx, 'sf5g', c => cvFig2(c, F.x, F.y, F.s, PG, fo, LtG, t),
        { shade: ['#4a5276', [{ x: F.x - 300, y: F.y - 1200, r: 800, c: '#ffd4a8', a: 0.42 + 0.2 * lk }, { x: F.x + 300, y: F.y - 1000, r: 700, c: '#b8c8ff', a: 0.25 + 0.35 * b }]],
          rims: [{ dx: -5, dy: 0, c: SA_BLUE2, a: 0.2 + 0.45 * b, blur: 2.4 }, { dx: 4, dy: 2, c: '#ffc890', a: 0.15 * lk + 0.05, blur: 2 }] });
    { const SV = cvFig2Solve(PG, fo), A = [F.x, F.y - SV.low * F.s]; ssCatch(ctx, cvEyes(A[0], A[1], F.s, PG, exG), F.s, '#cfe0ff', 0.25 + 0.4 * b, { dx: 4, dy: 5, open: 1 - clamp(exG.blink || 0) }); }
    // ---- her: the fronts drawn together, the chin down into the collar; the shivering is less
    const cl = easeInOut(span(t, 26.45, 26.85), 2), dn = smooth(span(t, 26.7, 27.0)), k = lerp(0.32, 0.22, cl), Sh = sFShiver(t, k, 61);
    const exE = sFE(sFColdEx(t, k, Sh), { yaw: -0.08 + 0.05 * dn, pitch: 0.12 + 0.14 * dn, roll: 0.03, lookX: lerp(0.3, -0.05, cl), lookY: lerp(0.35, 0.6, dn), sad: 0.4, browIn: 0.35, fearBrow: 0.2, press: 0.3,
        blink: Math.max(hxBlink(t, 611, 2.6), t > 26.5 && t < 26.6 ? Math.sin((t - 26.5) / 0.1 * Math.PI) : 0) });
    const PE = ssV3Cast('elin', t), A = ssAt(C, SF_POS.elin[0] - 0.02, 0.7, SF_POS.elin[1] + 0.04);
    sALit(ctx, 'sf5e', c => sFSitter(c, C, SF_POS.elin[0], SF_POS.elin[1], PE, exE, LtE, t, { arms: 'lapels', close: cl, trem: Sh.tr, jacket: { lift: 0, wrap: 1, close: 0.15 + 0.6 * cl, land: SF_SETTLE } }),
        { shade: ['#4e5880', [{ x: A.x - 140, y: A.y - 60, r: 600, c: '#ffd4a8', a: 0.38 + 0.15 * lk }, { x: A.x + 500, y: A.y, r: 700, c: '#b8c8ff', a: 0.25 + 0.4 * b }, { x: A.x, y: A.y + 300 * A.s, r: 300, c: '#ffcfa0', a: 0.3 }]],
          rims: [{ dx: -5, dy: 2, c: SA_BLUE2, a: 0.2 + 0.5 * b, blur: 3 }, { dx: 4, dy: 3, c: '#ffc890', a: 0.2 * lk + 0.06, blur: 2.5 }] });
    ssCatch(ctx, cvEyes(A.x, A.y, A.s, PE, exE), A.s, '#cfe0ff', 0.3 + 0.4 * b, { dx: 4, dy: 5, open: 1 - clamp(exE.blink || 0) });
    sFLift(ctx, 0.5);
}, { post: { grade: 'rgba(40,60,130,0.16)', vig: 0.95 }, name: 'F5 she closes the jacket; he steps back' });

// ---------------------------------------------------------------- F6 · Karin watching (27.273 – 28.636): E7#9
// A close three-quarter on Karin, half her face in the dark (the lamp low on her left, the blue of the gap rimming the
// other side). Her eyes go between them: to him (27.40), the countermelody slips G#->G (27.624) and her brow knits;
// back to Elin (27.85); a slow blink (28.08); her lips part a little (28.3); to him again (28.48). Confusion and
// unease, not admiration: no softening, no smile.
shot2(27.2727, 28.6364, (ctx, lt, t) => {
    const hh = ssHand(t, 2.5, 53), BB = sABeam(t, 0.1), b = BB.b * SF_BK, lk = sFLamp(t), u = easeInOut(span(t, 27.2727, 28.6364), 1.5);
    const Cb = cvCam({ f: 1500, cx: 380 + hh.x, hy: 720 + hh.y, X: 0.8, Y: 1.0 }); Cb.near = 0.6;
    cvBlurLayer(ctx, 'sf6bg', 10, c => { sAVault(c, t, Cb, { ajar: 0.42, far: true, lamp: lk, beaconK: SF_BK }); sAVaultFinish(c, t, Cb, { amb: '#1c2340', lamp: lk, beaconK: SF_BK }); });
    const F = sAKarinFear(t, { seed: 37, rate: 1.6, sh: 0.36, lipQ: 0.45 });
    const toHim = smooth(span(t, 27.36, 27.46)) * (1 - smooth(span(t, 27.8, 27.9))) + smooth(span(t, 28.44, 28.52)), knit = smooth(span(t, 27.6, 27.72)), part = smooth(span(t, 28.26, 28.4));
    const blink = t > 28.06 && t < 28.24 ? Math.sin((t - 28.06) / 0.18 * Math.PI) : 0;
    const ex = sAMerge(F.e, { yaw: -0.34 + 0.04 * toHim, pitch: 0.04 - 0.04 * toHim, roll: -0.03, lookX: lerp(-0.8, -0.62, toHim) + F.dart[0] * 0.5, lookY: lerp(0.12, -0.28, toHim) + F.dart[1] * 0.5,
        browIn: 0.5 + 0.35 * knit, browDown: 0.1 + 0.3 * knit, fearBrow: 0.45 - 0.15 * knit, browUp: 0.12, browAsym: 0.3 * knit, wide: 0.15, sad: 0.15, press: 0.15 * (1 - part), jaw: 0.03 + 0.05 * part,
        lipQ: 0.3, blink: Math.max(blink, hxBlink(t, 505, 2.9) * 0), still: true });
    const s = lerp(1.02, 1.08, u), fx = 590 + hh.x - 10 * u, fy = 700 + hh.y;
    const Lt = { x: -0.7, key: col(mix('#8a90b8', '#ffc890', 0.5 * lk + 0.2)), amb: '#060a18', rim: SA_BLUE2, rimK: 1.4, k: 0.72 };
    sALit(ctx, 'sf6k', c => { c.save(); c.beginPath(); c.rect(-200, -200, W + 400, fy + 900 * s); c.clip(); hvFace(c, fx, fy, s, ssV3Cast('karin', t), ex, Lt, t, { arms: { L: false, R: false } }); c.restore();
            ssBlanket(c, fx - 20 * s, fy + 296 * s - ex.shoulders * 30 * s, H + 200, 345 * s, Lt, t, { col: '#585c66', stripe: '#c86a2a', seed: 9, kx: -0.6, kh: 0.2, rim: '#8aa6ff', rimK: 0.3 + 0.4 * b, breath: ex.breath }); },
        { shade: ['#363e62', [{ x: fx - 300 * s, y: fy - 40 * s, r: 420 * s, c: '#ffd0a0', a: 0.5 + 0.2 * lk }, { x: fx - 60 * s, y: fy, r: 260 * s, c: '#a0a8c8', a: 0.32 }]],
          rims: [{ dx: Math.round(7 * s * 2), dy: 2, c: SA_BLUE2, a: 0.2 + 0.5 * b, blur: 3 }, { dx: -5, dy: 2, c: '#ffc890', a: 0.2, blur: 2 }] });
    ssCatch(ctx, cvEyes(fx, fy, s, ssV3Cast('karin', t), ex), s, '#ffd8a8', 0.35, { dx: -5, dy: 5, open: 1 - clamp(ex.blink || 0) });
    sFLift(ctx, 0.45);
}, { post: { grade: 'rgba(40,60,130,0.18)', vig: 1.05 }, name: 'F6 Karin watches: confusion' });

// ---------------------------------------------------------------- F7 · Elin in the collar (28.636 – 29.091): the fill
// Close on her, low: the leather up round her jaw, her hands holding the fronts closed under her chin. The shivering
// has stopped; her eyes close; a slow breath out. No smile. The string rip runs into G's first downbeat.
shot2(28.6364, 29.0909, (ctx, lt, t) => {
    const hh = ssHand(t, 2.5, 59), BB = sABeam(t, 0.1), b = BB.b * SF_BK, lk = sFLamp(t), u = easeInOut(span(t, 28.6364, 29.0909), 1.4);
    const Cb = cvCam({ f: 1500, cx: 560 + hh.x, hy: 740 + hh.y, X: -0.3, Y: 0.85 }); Cb.near = 0.6;
    cvBlurLayer(ctx, 'sf7bg', 9, c => { sAVault(c, t, Cb, { ajar: 0.42, far: true, lamp: lk, beaconK: SF_BK }); sAVaultFinish(c, t, Cb, { amb: '#1c2340', lamp: lk, beaconK: SF_BK }); });
    const C = cvCam({ f: lerp(5100, 5300, u), cx: 540 + hh.x, hy: 130 + hh.y, X: -0.62, Y: 0.95 }); C.near = 0.5;
    const cls = easeInOut(span(t, 28.7, 28.92), 2), ex_ = ssGasp(t, 28.78, 0.12, 0.35), Sh = sFShiver(t, 0.06, 61);
    const exE = sFE(sFColdEx(t, 0.15, Sh), { yaw: -0.1, pitch: 0.2 + 0.04 * cls, roll: 0.04, lookX: -0.1, lookY: 0.55, closed: 0.85 * cls, blink: 0, sad: 0.45, browIn: 0.3 - 0.1 * cls, fearBrow: 0.15, press: 0.25 * (1 - ex_), jaw: 0.02 + 0.03 * ex_,
        shoulders: 0.2 - 0.12 * ex_, breath: 0.4 - 0.3 * ex_ });
    const PE = ssV3Cast('elin', t), Lt = { x: -0.45, key: '#f0d4b8', amb: '#141a2c', rim: '#8aa6ff', rimK: 1.0, k: 0.8 };
    const A = ssAt(C, SF_POS.elin[0] - 0.02, 0.7, SF_POS.elin[1] + 0.04);
    sALit(ctx, 'sf7e', c => sFSitter(c, C, SF_POS.elin[0], SF_POS.elin[1], PE, exE, Lt, t, { arms: 'lapels', close: 1, trem: Sh.tr, jacket: { lift: 0, wrap: 1, close: 0.75, land: SF_SETTLE } }),
        { shade: ['#4e5880', [{ x: A.x - 140, y: A.y - 60, r: 800, c: '#ffd4a8', a: 0.38 + 0.15 * lk }, { x: 900, y: 420, r: 600, c: '#b8c8ff', a: 0.25 + 0.4 * b }, { x: A.x, y: A.y + 380 * A.s, r: 420, c: '#ffcfa0', a: 0.3 }]],
          rims: [{ dx: -5, dy: 2, c: SA_BLUE2, a: 0.2 + 0.5 * b, blur: 3 }, { dx: 4, dy: 3, c: '#ffc890', a: 0.2 * lk + 0.06, blur: 2.5 }] });
    ssCatch(ctx, cvEyes(A.x, A.y, A.s, PE, exE), A.s, '#cfe0ff', 0.3 + 0.4 * b, { dx: 4, dy: 5, open: 1 - clamp(exE.closed || 0) });
    sFLift(ctx, 0.5);
}, { post: { grade: 'rgba(40,60,130,0.16)', vig: 0.95 }, name: 'F7 Elin in the collar' });
