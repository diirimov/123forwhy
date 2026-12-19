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
        ctx.setTransform(L.M); cvHand2(ctx, q.wx, q.wy, 1, ed * (Math.PI / 2 - 0.55), sd === 'L' ? -1 : 1, P.skin, Lt, { pose: { f: [0.16 + 0.14 * g, 0.2 + 0.14 * g, 0.25 + 0.14 * g, 0.3 + 0.14 * g], sp: 0.06, th: { abd: 0.35, opp: 0.2, flex: 0.2 } }, roll: 0.45, size: 0.85 }); ctx.restore(); }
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
            cvHand2(ctx, q.wx, q.wy, 1, a + Math.PI / 2 + (sd === 'L' ? -0.35 : 0.35), sd === 'L' ? -1 : 1, P.skin, Lt, { poseA: 'clasp', poseB: 'fist', k: 0.3 + 0.3 * (o.close ?? 1), roll: 0.7, size: 0.85 });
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
    const Lt = { x: -0.45, key: '#e0c8b0', amb: '#0c1020', rim: '#8aa6ff', rimK: 1.0, k: 0.7 };
    cvBlurLayer(ctx, 'sf2fg', 5 * rack, cf => sALit(cf, 'sf2el', c => sFSitter(c, C, -0.62, 2.7, ssV3Cast('elin', t), ex, Lt, t, { arms: 'cross', rub: S.rub, rub2: S.rub2, grip: 0.6, trem: S.tr }),
        { shade: ['#3a4262', [{ x: 300, y: 500, r: 700, c: '#ffd2a8', a: 0.35 * lk + 0.1 }, { x: 900, y: 420, r: 600, c: '#b8c8ff', a: 0.25 + 0.4 * b }]],
          rims: [{ dx: -5, dy: 2, c: SA_BLUE2, a: 0.2 + 0.5 * b, blur: 3 }, { dx: 4, dy: 3, c: '#ffc890', a: 0.2 * lk + 0.06, blur: 2.5 }] }));
}, { post: { grade: 'rgba(40,60,130,0.2)', vig: 1.0 }, name: 'F2 Elin shivering' });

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
    ctx.strokeStyle = tone(lc, -0.6); ctx.globalAlpha = 0.6; ctx.lineWidth = Math.max(1, 3.5 * s);
    for (let k = 1; k < 6; k++) { const i = Math.round(k / 6 * N), p = C[i], a = L[i], b = R[i], bend = (k % 2 ? 1 : -1) * 10 * s; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(p[0] + bend, p[1] + 12 * s, b[0], b[1]); ctx.stroke(); }
    ctx.globalAlpha = 1;
    // the sheen along the lit side
    ctx.filter = `blur(${Math.max(1, 6 * s).toFixed(1)}px)`; ctx.strokeStyle = col(mix(lc, Lt.key || '#fff', 0.55), 0.3); ctx.lineWidth = 14 * s; ctx.beginPath(); const S_ = litL ? L : R; S_.forEach((p, i) => { const q = [lerp(p[0], C[i][0], 0.4), lerp(p[1], C[i][1], 0.4)]; i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); }); ctx.stroke(); ctx.filter = 'none';
    ctx.restore();
    // the cuff: its stitched band; the open end dark inside once the hand is out of it
    { const i = N, a = L[i], b = R[i]; ctx.strokeStyle = tone(lc, -0.65); ctx.lineWidth = Math.max(1, 6 * s); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
      if (o.empty) { ctx.fillStyle = col('#140a06', 0.9); ctx.beginPath(); ctx.ellipse((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.hypot(a[0] - b[0], a[1] - b[1]) / 2 * 0.9, 9 * s, Math.atan2(b[1] - a[1], b[0] - a[0]), 0, TAU); ctx.fill(); } }
    if (a0 > 0.04) { const a = L[0], b = R[0]; ctx.strokeStyle = tone(lc, -0.5); ctx.lineWidth = Math.max(1, 5 * s); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 14 * s, b[0], b[1]); ctx.stroke(); }
}
// a leather jacket hanging from one hand by its collar (we see its back: the yoke, the centre seam); (px, py) the fist,
// ang its swing (radians, + to the right), o.sl the sleeves' extra swing; s the face scale of the man holding it
function sFJacketHang(ctx, px, py, s, ang, Lt, t, o = {}) {
    const lc = o.col || mix(SF_LEATHER, '#9a6a40', 0.3), lx = Lt.x ?? 0.5, tone = (c_, q) => col(mix(c_, q >= 0 ? (Lt.key || '#ffffff') : '#05060c', Math.abs(q)));
    ctx.save(); ctx.translate(px, py); ctx.rotate(ang); ctx.scale(s, s);
    // the sleeves behind the body, hanging from the shoulders, swinging a little more than it
    for (const sd of [-1, 1]) { const a = (o.sl || 0) * (sd > 0 ? 1 : 0.8) + sd * 0.05; ctx.save(); ctx.translate(sd * 218, 170); ctx.rotate(a);
        ctx.fillStyle = lg(ctx, -80, 0, 80, 0, [[0, tone(lc, sd * lx > 0 ? -0.2 : -0.55)], [1, tone(lc, sd * lx > 0 ? -0.05 : -0.5)]]); ctx.beginPath(); ctx.moveTo(-82, 0); ctx.lineTo(-64, 980); ctx.quadraticCurveTo(0, 1000, 64, 980); ctx.lineTo(80, 0); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = tone(lc, -0.7); ctx.lineWidth = 3; ctx.stroke(); ctx.globalAlpha = 0.3; for (const yy of [420, 700]) { ctx.beginPath(); ctx.moveTo(-72, yy); ctx.quadraticCurveTo(0, yy + 18, 70, yy - 6); ctx.stroke(); } ctx.globalAlpha = 1;
        ctx.fillStyle = '#140a06'; ctx.beginPath(); ctx.ellipse(0, 984, 56, 10, 0, 0, TAU); ctx.fill(); ctx.restore(); }
    // the body: the collar bunched in the fist, the shoulders falling away from it, the back panel down to the hem
    const body = () => { ctx.beginPath(); ctx.moveTo(-44, 10); ctx.quadraticCurveTo(-120, 60, -228, 150); ctx.quadraticCurveTo(-252, 190, -244, 260); ctx.lineTo(-222, 1130); ctx.quadraticCurveTo(0, 1160, 222, 1130); ctx.lineTo(244, 260); ctx.quadraticCurveTo(252, 190, 228, 150); ctx.quadraticCurveTo(120, 60, 44, 10); ctx.closePath(); };
    body(); ctx.fillStyle = lg(ctx, -240, 0, 240, 0, [[0, tone(lc, lx < 0 ? 0.06 : -0.5)], [0.5, tone(lc, -0.12)], [1, tone(lc, lx >= 0 ? 0.06 : -0.5)]]); ctx.fill();
    ctx.save(); body(); ctx.clip();
    ctx.fillStyle = lg(ctx, 0, 300, 0, 1140, [[0, col('#000', 0)], [1, col('#000', 0.2)]]); ctx.fillRect(-300, 300, 600, 900);
    ctx.strokeStyle = tone(lc, -0.65); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-236, 330); ctx.quadraticCurveTo(0, 360, 236, 330); ctx.stroke();   // the yoke
    ctx.beginPath(); ctx.moveTo(0, 350); ctx.lineTo(4, 1140); ctx.stroke();   // the centre seam
    ctx.globalAlpha = 0.3; for (const [x0, x1] of [[-60, -110], [70, 120]]) { ctx.beginPath(); ctx.moveTo(x0 * 0.4, 40); ctx.quadraticCurveTo(x0, 500, x1, 1120); ctx.stroke(); } ctx.globalAlpha = 1;   // the drag folds from the fist
    ctx.save(); ctx.setLineDash([8, 7]); ctx.strokeStyle = col(SF_STITCH, 0.45); ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(-232, 344); ctx.quadraticCurveTo(0, 374, 232, 344); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-210, 1100); ctx.quadraticCurveTo(0, 1128, 210, 1100); ctx.stroke(); ctx.restore();
    ctx.filter = 'blur(7px)'; ctx.strokeStyle = col(mix(lc, Lt.key || '#fff', 0.6), 0.45); ctx.lineWidth = 26; ctx.beginPath(); ctx.moveTo(lx >= 0 ? 120 : -120, 200); ctx.quadraticCurveTo(lx >= 0 ? 170 : -170, 600, lx >= 0 ? 150 : -150, 1000); ctx.stroke(); ctx.filter = 'none';
    ctx.restore();
    ctx.strokeStyle = col(_dk(lc, 0.75), 0.7); ctx.lineWidth = 3; body(); ctx.stroke();
    // the collar standing up out of the fist
    ctx.fillStyle = tone(lc, -0.3); ctx.beginPath(); ctx.moveTo(-60, 30); ctx.quadraticCurveTo(-70, -30, -30, -50); ctx.lineTo(30, -50); ctx.quadraticCurveTo(70, -30, 60, 30); ctx.closePath(); ctx.fill(); ctx.strokeStyle = tone(lc, -0.7); ctx.stroke();
    ctx.restore();
}
// the state of the removal over F3: P bare (the rig's jacket) or shirt; slip (0..1 off the shoulders), open (the
// lapels pulled out), slide L/R (the sleeves down the arms and off the hands), the wrist targets and hand poses
function sF3State(t) {
    const up = easeInOut(span(t, 23.80, 23.93), 2), slip = easeInOut(span(t, 23.94, 24.2), 2), opn = easeInOut(span(t, 23.94, 24.16), 2), down = easeInOut(span(t, 24.17, 24.34), 2);
    const sR = easeIn(span(t, 24.27, 24.5), 1.6) * 1.55, sL = easeIn(span(t, 24.36, 24.58), 1.6) * 1.55, grab = easeInOut(span(t, 24.5, 24.62), 2), fwd = easeInOut(span(t, 24.6, 24.8), 2);
    return { up, slip, opn, down, sR, sL, grab, fwd, bare: t < 23.94, hang: t >= 24.56 };
}
// ---------------------------------------------------------------- F3 · he notices; the jacket comes off (23.636 – 25.0)
// Seen from the floor where Elin sits. He has seen her shivering (F2, behind her); a beat: his eyes on her, a blink,
// they drop (deciding), back up. 23.80 his hands to the lapels; 23.94 the shrug: the shoulders roll back, the jacket
// slips off them, the hands pull the lapels open; 24.17 the arms go down and back, the sleeves slide down over his
// hands (the right one first, 24.27, the string swell on 24.546 as the second comes off); his free hand catches the
// collar behind him and brings the jacket round (24.6), hanging from his fist, swinging; 24.8 he turns to her and
// starts toward her. His gun stays propped on the wall beside him, in frame.
shot2(23.6364, 25.0, (ctx, lt, t) => {
    const hh = ssHand(t, 3, 29), BB = sABeam(t, 0.1), b = BB.b * SF_BK, lk = sFLamp(t), S = sF3State(t);
    const Cb = cvCam({ f: 1500, cx: 720 + hh.x, hy: 760 + hh.y, X: -0.05, Y: 1.05 }); Cb.near = 0.6;
    cvBlurLayer(ctx, 'sf3bg', 6, c => { sAVault(c, t, Cb, { ajar: 0.42, far: true, lamp: lk, beaconK: SF_BK }); sAVaultFinish(c, t, Cb, { amb: '#1c2340', lamp: lk, beaconK: SF_BK }); });
    const Lt = { x: 0.5, key: '#c8cef0', amb: '#080a14', rim: '#b0c8ff', rimK: 1.5, k: 0.62 };
    // his gun propped on the wall beside him (screen left), the muzzle up
    // (its soft shadow on the wall it leans on, thrown left by the key from the right: it rests on something)
    const LtR = Object.assign({}, Lt, { key: '#8a92b8', k: 0.45 });   // the gun in the shadow at his side: dull steel, no glare
    cvBlurLayer(ctx, 'sf3gsh', 9, c => { c.save(); c.translate(-26, 12); sFRifle(c, 120 + hh.x, 2140 + hh.y, 0.66 * 13, 0.09, LtR, { sling: 0.8 }); c.restore();
        c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-in'; c.fillStyle = 'rgba(0,0,0,0.55)'; c.fillRect(0, 0, c.canvas.width, c.canvas.height); c.restore(); });
    sALit(ctx, 'sf3gun', c => sFRifle(c, 120 + hh.x, 2140 + hh.y, 0.66 * 13, 0.09, LtR, { sling: 0.8 }), { rims: [{ dx: -3, dy: 0, c: SA_BLUE2, a: 0.2 + 0.4 * b, blur: 1.5 }] });
    // ---- the acting
    const blink1 = t > 23.69 && t < 23.79 ? Math.sin((t - 23.69) / 0.1 * Math.PI) : 0, dropE = smooth(span(t, 23.74, 23.8)) * (1 - smooth(span(t, 23.84, 23.9)));
    const work = smooth(span(t, 23.86, 23.95)) * (1 - smooth(span(t, 24.52, 24.6))), look2 = smooth(span(t, 24.55, 24.62)) * (1 - smooth(span(t, 24.7, 24.76))), turn = easeInOut(span(t, 24.74, 24.96), 2);
    const shrug = Math.sin(clamp((t - 23.94) / 0.24) * Math.PI) * 0.55 - 0.15 * smooth(span(t, 24.12, 24.22)) * (1 - smooth(span(t, 24.3, 24.45)));
    const exh = ssGasp(t, 23.71, 0.08, 0.3), step = easeInOut(span(t, 24.8, 25.0), 2);
    const ex = { yaw: lerp(-0.12, -0.3, turn) + 0.06 * work, pitch: 0.1 + 0.2 * work - 0.04 * look2, roll: 0.02 * work, lookX: lerp(-0.28, -0.55, turn) + 0.12 * work - 0.15 * look2, lookY: 0.25 + 0.35 * dropE + 0.3 * work - 0.2 * look2,
        browIn: 0.32 + 0.1 * dropE, browDown: 0.18, browUp: 0.08 * dropE, press: 0.15 + 0.1 * work, jaw: 0.02 + 0.02 * exh, breath: 0.35 - 0.3 * exh + 0.1 * Math.sin(t * 2.3), shoulders: shrug,
        blink: Math.max(blink1, hxBlink(t, 313, 3.7) * (t > 24.0 ? 1 : 0)), still: true };
    const P = ssV3Cast(S.bare ? 'gunmanBare' : 'gunmanShirt', t), s = 0.72, ax = 590 + hh.x - 50 * step, ay = 400 + hh.y + 35 * step;
    const fo = { bodyYaw: -0.06 - 0.1 * turn, weight: -0.3, ex, legs: { L: { th: 0.0, kn: 0.03, ab: 0.05, fd: -0.4 }, R: { th: 0.06 + 0.1 * step, kn: 0.12 + 0.15 * step, ab: 0.03, fa: 0.05, fd: 0.35 } } };
    const SV = cvFig2Solve(P, fo), floorY = ay + SV.low * s, eB = Object.assign({}, ex, { bodyYaw: SV.by }), B = cv2Body(ax, ay, s, P, eB, { kind: 'manFull' });
    // the wrists (face units from the anchor) through the phases
    const L2 = (a, b_, u) => [lerp(a[0], b_[0], u), lerp(a[1], b_[1], u)];
    const W_ = sd => { const T_ = { hang: [sd * 392, 1420], grip: [sd * 168, 660], open: [sd * 318, 800], down: [sd * 372, 1350] };
        let p = T_.hang; p = L2(p, T_.grip, S.up); p = L2(p, T_.open, S.opn); p = L2(p, T_.down, S.down);
        if (sd > 0) { p = L2(p, [318, 1230], S.grab); p = L2(p, [400, 1150 + 20 * Math.sin((t - 24.8) * 9) * S.fwd], S.fwd); }
        return [ax + p[0] * s, ay + p[1] * s]; };
    // the elbows stay low and by his sides (no flaring): placed while the hands work, the rig's IK otherwise
    const E_ = sd => { const k = S.up * (1 - S.down * 0.999); if (k < 0.01 || (sd > 0 && S.grab > 0.01)) return undefined; let p = [sd * 360, 850]; p = L2(p, [sd * 410, 860], S.opn);
        const ik = ikArm(sd, sd < 0 ? wL : wR).el, q = [ax + p[0] * s, ay + p[1] * s]; return L2(ik, q, k); };
    const ikArm = (sd, w) => { const sh = sd < 0 ? B.L : B.R, L1 = 600 * s, L2_ = 520 * s, d = Math.hypot(w[0] - sh[0], w[1] - sh[1]), g = Math.max(1, d / ((L1 + L2_) * 0.98)); return { sh, el: cv2Ik(sh[0], sh[1], w[0], w[1], L1 * g, L2_ * g, sd > 0 ? -1 : 1), wr: w }; };
    const wL = W_(-1), wR = W_(1), behindR = t > 24.53 && t < 24.63, eL = E_(-1), eR = E_(1);
    // where the arms will be (the rig's own IK), for what hangs behind him before he is drawn
    const sl = { L: 0.38 * S.slip + S.sL, R: 0.38 * S.slip + S.sR };
    // the jacket hanging from his right fist (from 24.56): its collar in the fist, swinging out from behind him
    const hangA = S.hang ? (0.55 * Math.exp(-(t - 24.56) / 0.3) * Math.cos((t - 24.56) * 6.2) - 0.2 * Math.exp(-(t - 24.56) / 0.3) + 0.05 * Math.sin((t - 24.8) * 7) * S.fwd) : 0;
    const fist = [wR[0] + 14 * s, wR[1] + 110 * s];
    const late = {}, keep = sd => (c, q) => { late[sd] = { M: c.getTransform(), q }; return null; };
    const oa = {};
    sALit(ctx, 'sf3gm', c => {
        // behind him: the jacket hanging from his arms as the sleeves slide (P3), or from his fist while it is behind him
        if (!S.bare && S.down > 0.15) for (const sd of [-1, 1]) { const sv = sd < 0 ? S.sL : S.sR; if (sv > 1.3 || (S.hang && sd > 0)) continue;
            const A = ikArm(sd, sd < 0 ? wL : wR), a = sFChain(A, Math.min(1.2, 0.38 * S.slip + sv)), hy = a[1] + (560 - 200 * clamp(sv - 0.8)) * s, sw = 0.04 * Math.sin(t * 8 + sd);
            // the body of the jacket hanging behind him from the sleeve's top: a sheet of leather just past his arm
            c.fillStyle = lg(c, a[0] - sd * 120 * s, 0, a[0] + sd * 40 * s, 0, [[0, col(_dk(SF_LEATHER, 0.55))], [1, col(_dk(SF_LEATHER, 0.25))]]);
            c.beginPath(); c.moveTo(a[0] - sd * 110 * s, a[1] - 20 * s); c.lineTo(a[0] + sd * 38 * s, a[1] + 10 * s); c.lineTo(a[0] + sd * 30 * s + sw * 500 * s, hy); c.quadraticCurveTo(a[0] - sd * 50 * s, hy + 26 * s, a[0] - sd * 150 * s + sw * 500 * s, hy - 10 * s); c.closePath(); c.fill();
            c.strokeStyle = col(_dk(SF_LEATHER, 0.75), 0.6); c.lineWidth = 2.5; c.stroke(); }
        if (S.hang && behindR) sFJacketHang(c, fist[0], fist[1], s, hangA, Lt, t, { sl: hangA * 0.6 });
        const armO = sd => { const free = (sd < 0 ? S.sL : S.sR) > 1.1;
            return { w: sd < 0 ? wL : wR, elbow: sd < 0 ? eL : eR, handFn: keep(sd < 0 ? 'L' : 'R'), behind: sd > 0 && behindR }; };
        cvFig2(c, ax, floorY, s, P, Object.assign({}, fo, { arms: { L: armO(-1), R: armO(1) }, outArms: oa }), Lt, t);
        // in front: the panels slipping off his shoulders (P2), the leather sleeves over his arms, the hands
        if (!S.bare && S.down < 0.6) sFGunPanels(c, ax, ay, s, P, eB, Lt, t, S, oa, wL, wR);
        const hand = sd => { const L = late[sd]; if (!L) return; const q = L.q, a = Math.atan2(q.fwdy, q.fwdx), grip = clamp(S.up * 1.2) * (1 - S.down), coll = sd === 'R' ? S.grab : 0;
            c.save(); c.setTransform(L.M);
            if (coll > 0.3) cvHand2(c, q.wx, q.wy, 1, -Math.PI / 2 + 0.3 + hangA * 0.3, 1, P.skin, Lt, { poseA: 'clasp', poseB: 'fist', k: 0.8, roll: 0.25, size: 1.05 });
            else if (grip > 0.3) cvHand2(c, q.wx, q.wy, 1, (sd === 'L' ? 1 : -1) * (Math.PI / 2 - 0.35), sd === 'L' ? -1 : 1, P.skin, Lt, { poseA: 'clasp', poseB: 'fist', k: 0.7, roll: 0.3, size: 1.05 });
            else cvHand2(c, q.wx, q.wy, 1, a + Math.PI / 2 + (sd === 'L' ? 0.15 : -0.15), sd === 'L' ? -1 : 1, P.skin, Lt, { poseA: 'relaxed', poseB: 'open', k: 0.2 * S.down * (1 - S.down) * 4, roll: 1.2, size: 1.05 });
            c.restore(); };
        if (!behindR) hand('R'); hand('L');
        // the leather sleeves (over the shirt), sliding down the arms and off the hands
        if (!S.bare) for (const sd of ['L', 'R']) { const A = oa[sd]; if (!A) continue; const sv = sd === 'L' ? S.sL : S.sR, a0 = 0.38 * S.slip + sv; if (a0 > 1.36 || (sd === 'R' && behindR)) continue;
            sFLeatherSleeve(c, A, a0, 1 + sv, s, Lt, { droop: clamp((sv - 0.3) / 0.7), empty: sv > 0.4, sd: sd === 'L' ? -1 : 1 }); }
        if (S.hang && !behindR) { sFJacketHang(c, fist[0], fist[1], s, hangA, Lt, t, { sl: hangA * 0.6 }); hand('R'); }
    }, { shade: ['#323a5a', [{ x: ax + 260, y: ay + 200, r: 900, c: '#c8d0ff', a: 0.3 + 0.35 * b }, { x: ax - 400, y: ay - 100, r: 800, c: '#ffd0a0', a: 0.3 * lk }]],
         rims: [{ dx: -5, dy: 0, c: SA_BLUE2, a: 0.22 + 0.5 * b, blur: 2.4 }, { dx: 4, dy: 2, c: '#ffc890', a: 0.15 * lk + 0.05, blur: 2 }] });
    ssCatch(ctx, cvEyes(ax, ay, s, P, ex), s, '#cfe0ff', 0.35 + 0.4 * b, { dx: 4, dy: 5, open: 1 - clamp(ex.blink || 0) });
    if (sFDbg()) { for (const [p, c] of [[B.L, '#f00'], [B.R, '#f00'], [wL, '#0f0'], [wR, '#0f0'], [[ax, ay], '#fff']]) sFDot(ctx, p, c); }
}, { post: { grade: 'rgba(40,60,130,0.2)', vig: 1.0 }, name: 'F3 the jacket comes off' });
// the jacket's front panels slipping off his shoulders: over the shirt, under its dagger collar (cut round it), the
// front edges in his fists as he pulls them open (P2)
function sFGunPanels(ctx, x, y, s, P, e, Lt, t, S, oa, wL, wR) {
    const kind = 'manFull', F = cv2BodyFrame(P, e, { kind }), B = F.B, BB = cv2Body(x, y, s, P, e, { kind }), nb = F.nb + F.sh * 0.8, nk = B.nk * (P.neck || 1), u = S.slip, op = S.opn, gone = S.down;
    const T = (xf, yy) => cv2BodyPt(x, y, s, P, e, { kind }, cv2Tp(F, xf, nb + yy, Math.max(Math.abs(xf) * 1.02, B.shX))[0], nb + yy);
    const lc = SF_LEATHER, lx = Lt.x ?? 0.5, tone = (c_, q) => col(mix(c_, q >= 0 ? (Lt.key || '#ffffff') : '#05060c', Math.abs(q)));
    ctx.save();
    // keep the shirt's collar on top: everything but the two collar points
    ctx.beginPath(); ctx.rect(-4000, -4000, 9000, 9000);
    for (const sd of [-1, 1]) { const q = [T(0, -20), T(sd * (nk + 6), -60), T(sd * (nk + 92), 70), T(sd * (nk + 192), 250), T(sd * (nk + 66), 190), T(sd * 20, 150)]; ctx.moveTo(q[0][0], q[0][1]); for (const p of q.slice(1)) ctx.lineTo(p[0], p[1]); ctx.closePath(); }
    ctx.clip('evenodd');
    ctx.globalAlpha = 1 - smooth(clamp(gone / 0.6));
    for (const sd of [-1, 1]) { const A = oa[sd < 0 ? 'L' : 'R'], w = sd < 0 ? wL : wR; if (!A) continue;
        const ah = sFChain(A, 0.06 + 0.36 * u), an = [A.el[1] - A.sh[1], -(A.el[0] - A.sh[0])], al = Math.hypot(an[0], an[1]) || 1, aout = [ah[0] + sd * Math.abs(an[0] / al) * 70 * s, ah[1]];
        const grip = [w[0] - sd * 40 * s, w[1] + 30 * s], hold = clamp(S.up * 1.4), us = smooth(u);
        const L2 = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
        // off the shoulders (u -> 1) the panel hangs between his fist and his elbow: its top drops to that line, its outer
        // edge follows the arm down (no longer the torso's outline), so it stays a sheet of leather, never a sliver
        const cp = L2(T(sd * (nk + 14 + 50 * op), -30 + 300 * u), [grip[0] + sd * 10 * s, grip[1] - 110 * s], us), rg = L2(T(sd * (B.shX - 40 + 30 * u), 40 + 330 * u), [aout[0] - sd * 30 * s, aout[1] - 50 * s], us);
        const fe1 = [lerp(T(sd * 112, 380)[0], grip[0], hold), lerp(T(sd * 112, 380)[1] + 250 * u * s, grip[1], hold)], fe2 = T(sd * (120 + 160 * op), 860 + 80 * u), fe3 = T(sd * (124 + 200 * op), 1210);
        const o1 = L2(BB.at(sd, 520), [aout[0] + sd * 12 * s, aout[1] + 140 * s], us), o2 = L2(BB.at(sd, 1000), [Math.max(sd * BB.at(sd, 1000)[0], sd * (fe2[0] + sd * 170 * s)) * sd, BB.at(sd, 1000)[1]], us), o3 = L2(T(sd * (B.shX - 20 + 40 * op), 1210), [fe3[0] + sd * 160 * s, fe3[1]], us);
        const sil = [cp, rg, aout, [o1[0] + sd * 14 * s, o1[1] + 60 * u * s], [o2[0] + sd * 18 * s, o2[1]], o3, fe3, fe2, fe1];
        smoothPath(ctx, sil, true, 0.3); ctx.fillStyle = lg(ctx, fe1[0], 0, aout[0], 0, [[0, tone(lc, sd * lx > 0 ? 0.0 : -0.35)], [0.6, tone(lc, sd * lx > 0 ? 0.08 : -0.25)], [1, tone(lc, sd * lx > 0 ? -0.15 : -0.5)]]); ctx.fill();
        ctx.strokeStyle = col(_dk(lc, 0.75), 0.65); ctx.lineWidth = Math.max(1, 2.6 * s); ctx.stroke();
        // its folds pulled toward the fist, the sheen
        ctx.save(); smoothPath(ctx, sil, true, 0.3); ctx.clip(); ctx.strokeStyle = tone(lc, -0.6); ctx.globalAlpha *= 0.6; ctx.lineWidth = Math.max(1, 4 * s);
        for (const k of [0.3, 0.6]) { const a = [lerp(rg[0], aout[0], k), lerp(rg[1], aout[1], k)]; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(lerp(a[0], fe1[0], 0.5), lerp(a[1], fe1[1], 0.5) + 40 * s, fe1[0] + sd * 30 * s, fe1[1] + 20 * s); ctx.stroke(); }
        ctx.filter = `blur(${Math.max(1, 7 * s).toFixed(1)}px)`; ctx.strokeStyle = col(mix(lc, Lt.key || '#fff', 0.55), sd * lx > 0 ? 0.35 : 0.12); ctx.lineWidth = 18 * s; ctx.beginPath(); ctx.moveTo(lerp(cp[0], rg[0], 0.5), lerp(cp[1], rg[1], 0.5) + 30 * s); ctx.quadraticCurveTo(o1[0] - sd * 60 * s, o1[1], o2[0] - sd * 70 * s, o2[1]); ctx.stroke();
        ctx.restore();
        // the lapel, folded back along the front edge
        ctx.save(); ctx.globalAlpha *= 1 - us;   // the lapel goes round his side with the collar as it slips (out of sight)
        const l1 = T(sd * (nk + 74 + 40 * op), 130 + 260 * u), l2 = T(sd * (nk + 190 + 50 * op), 280 + 250 * u), l3 = [lerp(fe1[0], fe2[0], 0.35), lerp(fe1[1], fe2[1], 0.35)];
        ctx.beginPath(); ctx.moveTo(cp[0], cp[1]); ctx.lineTo(l1[0], l1[1]); ctx.lineTo(l2[0], l2[1]); ctx.quadraticCurveTo(lerp(l2[0], l3[0], 0.4) + sd * 20 * s, lerp(l2[1], l3[1], 0.5), l3[0], l3[1]); ctx.lineTo(fe1[0], fe1[1]); ctx.closePath();
        ctx.fillStyle = tone(lc, sd * lx > 0 ? 0.1 : -0.2); ctx.fill(); ctx.strokeStyle = col(_dk(lc, 0.75), 0.6); ctx.lineWidth = Math.max(1, 2.2 * s); ctx.stroke(); ctx.restore();
    }
    ctx.restore();
}

// ---------------------------------------------------------------- a man down on one knee (the legs only; F4)
// (X, Z) his hips (world, metres); the screen-left knee on the floor with its shin back along it, the screen-right
// knee up with that foot flat in front; o.hip the hips' height; drawn before his bust (cut at the belt)
function sFKneel(ctx, C, X, Z, Lt, o = {}) {
    const P3 = q => cvP(C, X + q[0], q[1], Z - q[2]), Sz = dz => C.f / (Z - dz), lx = Lt.x ?? 0.5, pants = o.pants || SF_PANTS, shoe = o.shoe || SF_SHOE, hy = o.hip ?? 0.5;
    const tone = (c, q) => col(mix(c, q >= 0 ? (Lt.key || '#ffffff') : '#06080e', Math.abs(q)));
    const legs = [{ hip: [-0.09, hy, 0.0], kn: [-0.12, 0.075, 0.16], an: [-0.11, 0.07, -0.26], down: true }, { hip: [0.09, hy, 0.0], kn: [0.3, 0.44, 0.24], an: [0.31, 0.085, 0.28] }];
    // the shadows: under the knee on the floor, under the near foot
    { const k0 = P3(legs[0].kn), a1 = P3([0.32, 0, 0.3]); contactShadow(ctx, k0[0], k0[1] + 0.03 * Sz(0.16), 0.13 * Sz(0.16), 0.7); contactShadow(ctx, a1[0], a1[1], 0.14 * Sz(0.3), 0.75);
      const h0 = P3([0, 0, 0]); contactShadow(ctx, h0[0], h0[1], 0.3 * Sz(0), 0.45); }
    for (const g of legs) { const H = P3(g.hip), K = P3(g.kn), N = P3(g.an), sh = Sz(g.hip[2]), sk = Sz(g.kn[2]), sa = Sz(g.an[2]);
        const lit = (g.hip[0] > 0) === (lx >= 0);
        // the thigh (a tapered quad, hip to knee), the shin (knee to ankle), the knee's round
        const quad = (a, b, wa, wb, c0) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
            ctx.fillStyle = lg(ctx, a[0] - nx * wa, a[1] - ny * wa, a[0] + nx * wa, a[1] + ny * wa, [[0, tone(c0, lx >= 0 ? -0.55 : 0.05)], [0.55, tone(c0, -0.25)], [1, tone(c0, lx >= 0 ? 0.05 : -0.55)]]);
            ctx.beginPath(); ctx.moveTo(a[0] + nx * wa, a[1] + ny * wa); ctx.lineTo(b[0] + nx * wb, b[1] + ny * wb); ctx.lineTo(b[0] - nx * wb, b[1] - ny * wb); ctx.lineTo(a[0] - nx * wa, a[1] - ny * wa); ctx.closePath(); ctx.fill(); };
        quad(H, K, 0.085 * sh, 0.065 * sk, pants); ctx.fillStyle = tone(pants, lit ? -0.2 : -0.45); ctx.beginPath(); ctx.ellipse(K[0], K[1], 0.068 * sk, 0.062 * sk, 0, 0, TAU); ctx.fill();
        quad(K, N, 0.06 * sk, 0.05 * sa, pants);
        // a crease across the knee, the shoe (the toe toward us on the near foot; the sole up behind on the kneeling leg)
        ctx.strokeStyle = tone(pants, -0.7); ctx.lineWidth = Math.max(1, 0.006 * sk); ctx.beginPath(); ctx.moveTo(K[0] - 0.05 * sk, K[1] + 0.01 * sk); ctx.quadraticCurveTo(K[0], K[1] + 0.04 * sk, K[0] + 0.05 * sk, K[1]); ctx.stroke();
        if (g.down) { ctx.fillStyle = tone(shoe, -0.2); ctx.beginPath(); ctx.ellipse(N[0], N[1] - 0.03 * sa, 0.045 * sa, 0.04 * sa, 0, 0, TAU); ctx.fill(); }
        else { const toe = P3([g.an[0] + 0.01, 0.035, g.an[2] + 0.13]), heel = P3([g.an[0], 0.04, g.an[2] - 0.03]), so = Sz(g.an[2] + 0.06);
            ctx.fillStyle = tone(pants, -0.4); ctx.beginPath(); ctx.moveTo(N[0] - 0.05 * sa, N[1] - 0.02 * sa); ctx.lineTo(N[0] - 0.065 * sa, N[1] + 0.025 * sa); ctx.lineTo(N[0] + 0.065 * sa, N[1] + 0.025 * sa); ctx.lineTo(N[0] + 0.05 * sa, N[1] - 0.02 * sa); ctx.closePath(); ctx.fill();
            ctx.fillStyle = tone(shoe, -0.1); ctx.beginPath(); ctx.ellipse((toe[0] + heel[0]) / 2, (toe[1] + heel[1]) / 2, 0.058 * so, Math.abs(toe[1] - heel[1]) / 2 + 0.03 * so, 0, 0, TAU); ctx.fill();
            ctx.fillStyle = tone(shoe, 0.3); ctx.beginPath(); ctx.ellipse(toe[0] + 0.01 * so * (lx >= 0 ? 1 : -1), toe[1] - 0.02 * so, 0.024 * so, 0.011 * so, 0, 0, TAU); ctx.fill(); } }
    // the seat of the trousers between the hips (the belt line is the bust's)
    const h0 = P3([-0.15, hy + 0.06, 0]), h1 = P3([0.15, hy + 0.06, 0]), hb = P3([0, hy - 0.05, 0.02]);
    ctx.fillStyle = tone(pants, -0.35); ctx.beginPath(); ctx.moveTo(h0[0], h0[1]); ctx.lineTo(h1[0], h1[1]); ctx.quadraticCurveTo(h1[0], hb[1], hb[0], hb[1]); ctx.quadraticCurveTo(h0[0], hb[1], h0[0], h0[1]); ctx.closePath(); ctx.fill();
}
// the state of the placing over F4
function sF4State(t) {
    const crouch = easeOut(span(t, 25.0, 25.18), 2), lower = easeInOut(span(t, 25.02, 25.34), 2.2), wrap = easeOut(span(t, 25.33, 25.47), 2);
    const tc = t - 25.34, flinch = tc > 0 ? (1 - Math.exp(-tc / 0.03)) * Math.exp(-tc / 0.17) : 0;
    const press = smooth(span(t, 25.42, 25.48)) * (1 - smooth(span(t, 25.56, 25.66))), rel = smooth(span(t, 25.56, 25.7)), off = easeInOut(span(t, 25.66, 26.02), 2), rise = easeInOut(span(t, 26.0, 26.4), 2);
    const up = smooth(span(t, 25.7, 25.8)) * (1 - smooth(span(t, 26.05, 26.18))), meet = smooth(span(t, 25.8, 25.86)) * (1 - smooth(span(t, 25.94, 26.0)));
    const k = lerp(1, 0.1, smooth(span(t, 25.34, 25.4))) + 0.2 * smooth(span(t, 25.95, 26.35));   // her shivering stops dead at the touch, then a little comes back
    return { crouch, lower, lift: 1.05 * (1 - lower), tilt: -0.16, wrap, flinch, press, rel, off, rise, up, meet, k, swing: 0.07 * Math.sin((t - 25.0) * 9) * (1 - lower) * Math.min(1, (t - 24.95) * 8), slSwing: 0.12 * Math.sin((t - 25.0) * 7.5 + 0.8) * (1 - lower) };
}
// ---------------------------------------------------------------- F4 · the jacket laid over her shoulders (25.0 – 26.364)
// A slow push-in on the two of them. He is down on one knee behind her right (screen-right) side, the jacket held open
// by its shoulders above and behind her; he lowers it (25.04–25.34); it touches (25.34: her flinch, her shivering stops
// dead), the fronts swing over her shoulders and it settles on the A major 9 (25.4545) with a bounce through the
// leather; his hands rest a moment, the fingers open (25.62), lift away (25.86) and he starts to get up. Her eyes go to
// her shoulder, then up to him (25.7); his meet hers for a beat (25.8) and drop. Nobody smiles.
const SF4 = { el: [-0.62, 2.7], gm: [-0.47, 2.98] };
shot2(25.0, 26.3636, (ctx, lt, t) => {
    const hh = ssHand(t, 2.5, 41), BB = sABeam(t, 0.1), b = BB.b * SF_BK, lk = sFLamp(t), S = sF4State(t), push = easeInOut(span(t, 25.0, 26.3636), 1.6);
    const f = lerp(3300, 3900, push), C = cvCam({ f, cx: 560 + 0.036 * f + hh.x, hy: 690 - 0.03 * f + hh.y, X: -0.5, Y: 0.95 }); C.near = 0.5;
    cvBlurLayer(ctx, 'sf4bg', 5, c => { sAVault(c, t, C, { ajar: 0.42, far: true, lamp: lk, beaconK: SF_BK }); sAVaultFinish(c, t, C, { amb: '#1c2340', lamp: lk, beaconK: SF_BK }); });
    const LtE = { x: -0.45, key: '#e0c8b0', amb: '#0c1020', rim: '#8aa6ff', rimK: 1.0, k: 0.7 }, LtG = { x: -0.5, key: '#d8c4b0', amb: '#0a0e1c', rim: '#9ab0ff', rimK: 1.3, k: 0.62 };
    // ---- her
    const Sh = sFShiver(t, S.k, 61), fl = S.flinch, gaze = smooth(span(t, 25.4, 25.5)) * (1 - S.up);
    const exE = sFE(sFColdEx(t, S.k, Sh), { yaw: -0.12 + 0.14 * S.up + 0.06 * gaze, pitch: 0.14 - 0.06 * fl - 0.1 * S.up, roll: 0.03 - 0.03 * fl, lookX: lerp(lerp(-0.25, 0.45, gaze), 0.62, S.up), lookY: lerp(lerp(0.45, 0.55, gaze), -0.55, S.up),
        shoulders: 0.5 * S.k + 0.12 * Sh.br + 0.42 * fl, open: 0.82 + 0.3 * fl + 0.08 * S.up, browUp: 0.12 + 0.35 * fl + 0.12 * S.up, jaw: Sh.chat + 0.08 * fl, breath: 0.25 + 0.45 * Sh.br * S.k + 0.35 * fl, sad: 0.3 + 0.15 * S.up,
        blink: Math.max(hxBlink(t, 611, 2.6) * (1 - fl) * (1 - S.up), t > 26.2 && t < 26.3 ? Math.sin((t - 26.2) / 0.1 * Math.PI) : 0) });
    const PE = ssV3Cast('elin', t), X = SF4.el[0], Z = SF4.el[1], k = 1, A = ssAt(C, X - 0.02 * k, 0.7, Z + 0.04 * k), sE = A.s;
    const jk = { lift: S.lift, tilt: S.tilt, wrap: S.wrap, land: SF_SETTLE, dy: 14 * S.press, swing: S.swing, slSwing: S.slSwing };
    const J = sFJacketPts(A.x, A.y, sE, Object.assign({ P: PE, ex: exE, t }, jk));
    // ---- him: down on one knee behind her, leaning in
    const gY = 1.04 - 0.06 * S.crouch + 0.05 * S.rise, G = ssAt(C, SF4.gm[0], gY, SF4.gm[1]), gs = G.s, PG = ssV3Cast('gunmanShirt', t);
    const exG = { yaw: -0.3 + 0.08 * S.rise, bodyYaw: -0.25, pitch: 0.3 - 0.12 * S.meet - 0.15 * S.rise, roll: -0.04, lookX: -0.45 + 0.1 * S.meet, lookY: 0.6 - 0.35 * S.meet - 0.2 * S.rise, browIn: 0.32 + 0.1 * S.meet, browDown: 0.15, browUp: 0.05 * S.meet,
        press: 0.22, jaw: 0.02, breath: 0.35 + 0.1 * Math.sin(t * 2.1), shoulders: 0.1, blink: Math.max(hxBlink(t, 419, 3.1), t > 25.97 && t < 26.07 ? Math.sin((t - 25.97) / 0.1 * Math.PI) : 0), still: true };
    // his wrists: over the jacket's shoulder seams (the fingers curl over the shoulder toward us), then lifted off and back
    const grip = (S2, sd) => [S2.sm[0] - sd * 18 * gs, S2.sm[1] - 112 * gs - 70 * gs * S.rel];
    const rest = sd => [G.x + (sd < 0 ? -60 : 300) * gs, G.y + (sd < 0 ? 1150 : 1080) * gs];
    const wOf = sd => { const g = grip(sd < 0 ? J.L : J.R, sd), r = rest(sd); return [lerp(g[0], r[0], S.off), lerp(g[1], r[1], S.off) - 60 * gs * Math.sin(S.off * Math.PI)]; };
    const wL = wOf(-1), wR = wOf(1), late = {}, keep = sd => (c, q) => { late[sd] = { M: c.getTransform(), q }; return null; };
    // the elbows: nearly straight arms reaching forward round her (foreshortened), a soft sag; the rig's own once he lets go
    const BG = cv2Body(G.x, G.y, gs, PG, exG, {}), elb = (sh, w) => S.off > 0.5 ? undefined : [lerp(sh[0], w[0], 0.55), lerp(sh[1], w[1], 0.55) + 70 * gs];
    const eL = elb(BG.L, wL), eR = elb(BG.R, wR);
    const hands = c => { for (const sd of ['L', 'R']) { const L = late[sd]; if (!L) continue; const q = L.q, sg = sd === 'L' ? -1 : 1;
        c.save(); c.setTransform(L.M);
        // letting go: the fingers uncurl a little and the hand tips back (the fingertips leave the leather last)
        const rot = lerp(Math.PI + sg * 0.12 - sg * 0.5 * S.rel, Math.atan2(q.fwdy, q.fwdx) + Math.PI / 2, S.off), hold = 1 - S.rel;
        cvHand2(c, q.wx, q.wy, 1, rot, sg, PG.skin, LtG, { pose: { f: [lerp(0.3, 0.5, hold), lerp(0.32, 0.55, hold), lerp(0.36, 0.6, hold), lerp(0.4, 0.64, hold)], sp: 0.04, th: { abd: 0.4, opp: 0.25, flex: 0.3 } }, roll: lerp(0.25, 1.1, S.off), pitch: 0.5 * S.rel * (1 - S.off), size: 1.0 });
        c.restore(); } };
    sALit(ctx, 'sf4gm', c => {
        const hipY = gY - 0.5; sFKneel(c, C, SF4.gm[0] + 0.02, SF4.gm[1] + 0.06, LtG, { hip: hipY });
        const belt = Math.min(G.y + 960 * gs, cvP(C, SF4.gm[0], hipY + 0.07, SF4.gm[1] + 0.06)[1]); c.save(); c.beginPath(); c.rect(-400, -400, W + 800, belt + 400); c.clip();
        hvFace(c, G.x, G.y, gs, PG, exG, LtG, t, { arms: { L: { w: wL, elbow: eL, handFn: keep('L') }, R: { w: wR, elbow: eR, handFn: keep('R') } } }); c.restore();
        // the trousers' waistband and belt over the cut
        { const a = BG.waistL, b_ = BG.waistR, y0 = belt - 14 * gs, x0 = Math.min(a[0], BG.hipL[0]) - 12 * gs, x1 = Math.max(b_[0], BG.hipR[0]) + 12 * gs; c.fillStyle = col(mix(SF_PANTS, '#06080e', 0.35)); c.beginPath(); c.roundRect(x0, y0, x1 - x0, 90 * gs, 20 * gs); c.fill();
          c.fillStyle = col('#1a120c'); c.fillRect(x0, y0, x1 - x0, 34 * gs); c.fillStyle = col(mix('#a08a60', LtG.key, 0.3), 0.8); c.fillRect(lerp(x0, x1, 0.42), y0 + 4 * gs, 40 * gs, 26 * gs); }
        if (S.off >= 0.45) hands(c);
        ssCatch(c, cvEyes(G.x, G.y, gs, PG, exG), gs, '#cfe0ff', 0.25 + 0.4 * b, { dx: 4, dy: 5, open: 1 - clamp(exG.blink || 0) });
    }, { shade: ['#323a5a', [{ x: G.x - 300, y: G.y - 100, r: 700, c: '#ffd2a8', a: 0.3 * lk + 0.08 }, { x: G.x + 300, y: G.y + 200, r: 700, c: '#b8c8ff', a: 0.25 + 0.35 * b }]],
         rims: [{ dx: -5, dy: 0, c: SA_BLUE2, a: 0.18 + 0.45 * b, blur: 2.4 }, { dx: 4, dy: 2, c: '#ffc890', a: 0.15 * lk + 0.05, blur: 2 }] });
    sALit(ctx, 'sf4el', c => {
        const M0 = c.getTransform();
        sFSitter(c, C, X, Z, PE, exE, LtE, t, { arms: 'cross', rub: Sh.rub * S.k, rub2: Sh.rub2 * S.k, grip: 0.6 + 0.3 * fl, trem: Sh.tr, jacket: jk,
            under: cc => { if (S.wrap < 0.5) { cc.save(); cc.setTransform(M0); hands(cc); cc.restore(); } },
            over: cc => { if (S.wrap >= 0.5 && S.off < 0.45) { cc.save(); cc.setTransform(M0); hands(cc); cc.restore(); } } });
    }, { shade: ['#3a4262', [{ x: A.x - 300, y: A.y - 200, r: 700, c: '#ffd2a8', a: 0.35 * lk + 0.1 }, { x: A.x + 500, y: A.y, r: 700, c: '#b8c8ff', a: 0.25 + 0.4 * b }]],
         rims: [{ dx: -5, dy: 2, c: SA_BLUE2, a: 0.2 + 0.5 * b, blur: 3 }, { dx: 4, dy: 3, c: '#ffc890', a: 0.2 * lk + 0.06, blur: 2.5 }] });
    ssCatch(ctx, cvEyes(A.x, A.y, sE, PE, exE), sE, '#cfe0ff', 0.3 + 0.4 * b, { dx: 4, dy: 5, open: 1 - clamp(exE.blink || 0) });
    if (sFDbg()) for (const [p, c] of [[J.L.sm, '#f00'], [J.R.sm, '#f00'], [wL, '#0f0'], [wR, '#0f0']]) sFDot(ctx, p, c);
}, { post: { grade: 'rgba(40,60,130,0.2)', vig: 1.0 }, name: 'F4 the jacket over her shoulders' });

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
    const LtH = { x: -0.4, key: col(mix('#8a90b8', '#ffd2a2', lk)), amb: '#101628', rim: '#8aa6ff', rimK: 1.0, k: 0.7 + 0.2 * lk };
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
}, { post: { grade: 'rgba(40,60,130,0.22)', vig: 1.05 }, name: 'F1 night falls: the lamp turned down' });

// ---------------------------------------------------------------- F5 · she closes it round her; he stands back (26.364 – 27.273)
// Medium on the two of them. He comes up off his knee behind her (26.36–26.6) and takes a step back, his hands
// empty; she draws the jacket's fronts together, her hands crossing over them (26.45–26.85), and sinks her chin into
// the collar; his eyes go to Karin, off right (26.95), the cut. His gun is on the wall behind them.
shot2(26.3636, 27.2727, (ctx, lt, t) => {
    const hh = ssHand(t, 2.5, 47), BB = sABeam(t, 0.1), b = BB.b * SF_BK, lk = sFLamp(t), u = easeInOut(span(t, 26.3636, 27.2727), 1.6);
    const C = cvCam({ f: lerp(2150, 2250, u), cx: 520 + hh.x, hy: 760 + hh.y, X: -0.45, Y: 1.05 }); C.near = 0.5;
    cvBlurLayer(ctx, 'sf5bg', 3, c => { sAVault(c, t, C, { ajar: 0.42, far: true, lamp: lk, beaconK: SF_BK }); sAVaultFinish(c, t, C, { amb: '#1c2340', lamp: lk, beaconK: SF_BK }); sFRifleAt(c, C, { x: -0.4, key: '#a8b0d0', amb: '#0a0e1c' }); });
    const LtE = { x: -0.45, key: '#e0c8b0', amb: '#0c1020', rim: '#8aa6ff', rimK: 1.0, k: 0.7 }, LtG = { x: -0.5, key: '#d8c4b0', amb: '#0a0e1c', rim: '#9ab0ff', rimK: 1.4, k: 0.6 };
    // ---- him: up off his knee, a step back, a look to Karin
    const up = easeInOut(span(t, 26.3636, 26.62), 2), st = easeInOut(span(t, 26.6, 26.88), 2), look = smooth(span(t, 26.9, 27.06));
    const PG = ssV3Cast('gunmanShirt', t), X = lerp(-0.2, -0.04, st), Z = lerp(3.25, 3.55, st), F = ssAt(C, X, 0, Z);
    const exG = { yaw: lerp(-0.3, 0.35, look), pitch: lerp(0.25, 0.05, up) - 0.03 * look, lookX: lerp(-0.4, 0.75, look), lookY: lerp(0.5, 0.1, up) + 0.05 * look, browIn: 0.3 + 0.1 * look, browDown: 0.2,
        press: 0.2, jaw: 0.02, breath: 0.35 + 0.1 * Math.sin(t * 2.1), blink: Math.max(hxBlink(t, 419, 3.1), t > 26.88 && t < 26.97 ? Math.sin((t - 26.88) / 0.09 * Math.PI) : 0), still: true };
    const kb = lerp(0.95, 0.04, up), fo = { bodyYaw: -0.2 + 0.25 * look, weight: lerp(0, -0.5, st), ex: exG,
        legs: { L: { th: 0.35 * kb, kn: kb * 1.1, ab: 0.06, fd: -0.4 }, R: { th: 0.08 + 0.4 * kb + 0.12 * Math.sin(st * Math.PI), kn: 0.12 + kb * 1.1 + 0.3 * Math.sin(st * Math.PI), ab: 0.03, fa: 0.05, fd: 0.35 } },
        arms: { L: { swing: -0.05 }, R: { swing: 0.06 - 0.08 * Math.sin(st * Math.PI) } } };
    sALit(ctx, 'sf5g', c => cvFig2(c, F.x, F.y, F.s, PG, fo, LtG, t),
        { shade: ['#323a5a', [{ x: F.x - 300, y: F.y - 1200, r: 700, c: '#ffd2a8', a: 0.3 * lk + 0.08 }, { x: F.x + 300, y: F.y - 1000, r: 700, c: '#b8c8ff', a: 0.25 + 0.35 * b }]],
          rims: [{ dx: -5, dy: 0, c: SA_BLUE2, a: 0.2 + 0.45 * b, blur: 2.4 }, { dx: 4, dy: 2, c: '#ffc890', a: 0.15 * lk + 0.05, blur: 2 }] });
    { const SV = cvFig2Solve(PG, fo), A = [F.x, F.y - SV.low * F.s]; ssCatch(ctx, cvEyes(A[0], A[1], F.s, PG, exG), F.s, '#cfe0ff', 0.25 + 0.4 * b, { dx: 4, dy: 5, open: 1 - clamp(exG.blink || 0) }); }
    // ---- her: the fronts drawn together, the chin down into the collar; the shivering is less
    const cl = easeInOut(span(t, 26.45, 26.85), 2), dn = smooth(span(t, 26.7, 27.0)), k = lerp(0.32, 0.22, cl), Sh = sFShiver(t, k, 61);
    const exE = sFE(sFColdEx(t, k, Sh), { yaw: -0.08 + 0.05 * dn, pitch: 0.12 + 0.14 * dn, roll: 0.03, lookX: lerp(0.3, -0.05, cl), lookY: lerp(0.35, 0.6, dn), sad: 0.4, browIn: 0.35, fearBrow: 0.2, press: 0.3,
        blink: Math.max(hxBlink(t, 611, 2.6), t > 26.5 && t < 26.6 ? Math.sin((t - 26.5) / 0.1 * Math.PI) : 0) });
    const PE = ssV3Cast('elin', t), A = ssAt(C, SF_POS.elin[0] - 0.02, 0.7, SF_POS.elin[1] + 0.04);
    sALit(ctx, 'sf5e', c => sFSitter(c, C, SF_POS.elin[0], SF_POS.elin[1], PE, exE, LtE, t, { arms: 'lapels', close: cl, trem: Sh.tr, jacket: { lift: 0, wrap: 1, close: 0.15 + 0.6 * cl, land: SF_SETTLE } }),
        { shade: ['#3a4262', [{ x: A.x - 300, y: A.y - 200, r: 700, c: '#ffd2a8', a: 0.35 * lk + 0.1 }, { x: A.x + 500, y: A.y, r: 700, c: '#b8c8ff', a: 0.25 + 0.4 * b }]],
          rims: [{ dx: -5, dy: 2, c: SA_BLUE2, a: 0.2 + 0.5 * b, blur: 3 }, { dx: 4, dy: 3, c: '#ffc890', a: 0.2 * lk + 0.06, blur: 2.5 }] });
    ssCatch(ctx, cvEyes(A.x, A.y, A.s, PE, exE), A.s, '#cfe0ff', 0.3 + 0.4 * b, { dx: 4, dy: 5, open: 1 - clamp(exE.blink || 0) });
}, { post: { grade: 'rgba(40,60,130,0.2)', vig: 1.0 }, name: 'F5 she closes the jacket; he steps back' });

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
        { shade: ['#262c48', [{ x: fx - 300 * s, y: fy - 40 * s, r: 380 * s, c: '#ffd0a0', a: 0.45 + 0.2 * lk }, { x: fx - 60 * s, y: fy, r: 240 * s, c: '#9098b8', a: 0.3 }]],
          rims: [{ dx: Math.round(7 * s * 2), dy: 2, c: SA_BLUE2, a: 0.2 + 0.5 * b, blur: 3 }, { dx: -5, dy: 2, c: '#ffc890', a: 0.2, blur: 2 }] });
    ssCatch(ctx, cvEyes(fx, fy, s, ssV3Cast('karin', t), ex), s, '#ffd8a8', 0.35, { dx: -5, dy: 5, open: 1 - clamp(ex.blink || 0) });
}, { post: { grade: 'rgba(40,60,130,0.2)', vig: 1.1 }, name: 'F6 Karin watches: confusion' });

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
    const PE = ssV3Cast('elin', t), Lt = { x: -0.45, key: '#e0c8b0', amb: '#0c1020', rim: '#8aa6ff', rimK: 1.0, k: 0.72 };
    const A = ssAt(C, SF_POS.elin[0] - 0.02, 0.7, SF_POS.elin[1] + 0.04);
    sALit(ctx, 'sf7e', c => sFSitter(c, C, SF_POS.elin[0], SF_POS.elin[1], PE, exE, Lt, t, { arms: 'lapels', close: 1, trem: Sh.tr, jacket: { lift: 0, wrap: 1, close: 0.75, land: SF_SETTLE } }),
        { shade: ['#3a4262', [{ x: 300, y: 500, r: 700, c: '#ffd2a8', a: 0.35 * lk + 0.12 }, { x: 900, y: 420, r: 600, c: '#b8c8ff', a: 0.25 + 0.4 * b }]],
          rims: [{ dx: -5, dy: 2, c: SA_BLUE2, a: 0.2 + 0.5 * b, blur: 3 }, { dx: 4, dy: 3, c: '#ffc890', a: 0.2 * lk + 0.06, blur: 2.5 }] });
    ssCatch(ctx, cvEyes(A.x, A.y, A.s, PE, exE), A.s, '#cfe0ff', 0.3 + 0.4 * b, { dx: 4, dy: 5, open: 1 - clamp(exE.closed || 0) });
}, { post: { grade: 'rgba(40,60,130,0.2)', vig: 1.0 }, name: 'F7 Elin in the collar' });
