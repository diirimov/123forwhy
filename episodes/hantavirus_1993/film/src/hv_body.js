// ============================================================================
// HANTAVIRUS 1993 · body: the Dead Queen V2 dance body (mg_body.js) dressed for the American Southwest, 1993.
//
// Same skeleton, IK legs, contrapposto, planted feet and one-pass spring follow-through (mgSecondary) as mgFig;
// faces come from the shared rig (drawFace). What is new here is the wardrobe and the heads:
//   tops:  tee, tank, flannel (plaid), western (snap shirt with yoke), denim jacket, velvet blouse (Navajo
//          women's dress of the period), scrubs, lab coat (over a shirt + tie), Tyvek coverall, hospital gown
//   legs:  jeans, shorts (bare shins), scrubs, long tiered skirt, Tyvek legs
//   feet:  boots, sneakers, Tyvek boot covers, moccasins
//   heads: ponytail, long straight hair, short, crew, bun, braid, perm curls; cowboy hat, ball cap, surgical cap,
//          Tyvek hood; glasses, headband, turquoise earrings, squash-blossom necklace, stethoscope, half-face
//          respirator, surgical mask, nitrile gloves, ID badge
// Units are the rig's: head ≈ 100, standing height ≈ 780, origin = the ground point between the feet.
// Globals are prefixed hv / HV (CLAUDE.md: const clashes silently empty the shot list).
// ============================================================================
'use strict';

// ---------------------------------------------------------------- pattern cache (plaid, denim twill)
const HV_PAT = {};
function hvPlaid(ctx, base, line, line2) {
    const k = base + line + line2; if (HV_PAT[k]) return ctx.createPattern(HV_PAT[k], 'repeat');
    const s = 64, c = mkCanvas(s, s), x = c.getContext('2d');
    x.fillStyle = base; x.fillRect(0, 0, s, s);
    x.globalAlpha = 0.55; x.fillStyle = line; x.fillRect(0, 20, s, 14); x.fillRect(20, 0, 14, s);
    x.globalAlpha = 0.35; x.fillStyle = '#000'; x.fillRect(20, 20, 14, 14);
    x.globalAlpha = 0.6; x.fillStyle = line2; x.fillRect(0, 50, s, 3); x.fillRect(50, 0, 3, s);
    x.globalAlpha = 0.18; x.fillStyle = '#fff'; x.fillRect(0, 6, s, 2); x.fillRect(6, 0, 2, s);
    HV_PAT[k] = c; return ctx.createPattern(c, 'repeat');
}
function hvTwill(ctx, base) {
    const k = 'tw' + base; if (HV_PAT[k]) return ctx.createPattern(HV_PAT[k], 'repeat');
    const s = 24, c = mkCanvas(s, s), x = c.getContext('2d');
    x.fillStyle = base; x.fillRect(0, 0, s, s); x.strokeStyle = 'rgba(255,255,255,0.07)'; x.lineWidth = 2;
    for (let i = -s; i < s * 2; i += 6) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i + s, s); x.stroke(); }
    HV_PAT[k] = c; return ctx.createPattern(c, 'repeat');
}
// fill a path with a pattern locked to the figure (so the plaid moves with the body)
function hvPatFill(ctx, pathFn, pat, scale = 1) { ctx.save(); pathFn(); ctx.clip(); ctx.scale(scale, scale); ctx.fillStyle = pat; ctx.fillRect(-2000, -2000, 4000, 4000); ctx.restore(); }

// ---------------------------------------------------------------- the figure (pose p, same channels as mgFig)
function hvPerson(ctx, ch, poseFn, t, o = {}) {
    const p = mgSecondary(poseFn, t);
    if (o.shadow !== false) { ctx.save(); ctx.translate(p.x, p.y); ctx.scale(1, 0.17); ctx.fillStyle = rg(ctx, 0, 0, 0, 150 * p.s, [[0, `rgba(0,0,0,${o.shA ?? 0.5})`], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(-160 * p.s, -160 * p.s, 320 * p.s, 320 * p.s); ctx.restore(); }
    hvFig(ctx, ch, p);
    return p;
}
function hvFig(ctx, ch, p) {
    const L = p.light || LT.torch, sil = p.sil, S2 = p.sec || {};
    const female = !ch.male, Hh = ch.h || 1;
    const top = ch.top || 'tee', legs = ch.legs || 'jeans', tyvek = top === 'tyvek';
    ctx.save();
    ctx.translate(p.x, p.y); ctx.rotate(p.tilt || 0); ctx.scale(p.s * Hh * (p.sx ?? 1), p.s * Hh * (p.sy ?? 1)); if (p.flip) ctx.scale(-1, 1);
    const lw = 2.6 / Math.max(0.35, p.s * Hh);
    const ink = (o = {}) => Object.assign({ lw, lineCol: sil && p.silLine === false ? sil : undefined, rim: L.rim, rimA: (sil ? 0.4 : 0.55) * (L.k ?? 1), rimDx: (L.x || 0) * 5, rimDy: -2.5, rimW: 7 }, o);
    const far = 0.18;
    const shadeBox = (x0, y0, x1, y1, k = 0.55) => sil ? null : shadeGrad(ctx, L, x0, y0, x1, y1, k);
    // ---------------- skeleton (as mgFig)
    const bob = p.bob || 0, hipRot = p.hipRot || 0, lean = p.lean || 0, spineA = lean + (p.spine || 0);
    const pelvis = [p.hipX || 0, -398 + bob];
    const hw = female ? 40 : 36;
    const hipJ = s => V.add(pelvis, V.rot([s * hw, 24], hipRot));
    const waist = V.add(pelvis, V.rot([0, -82], lean * 0.5 + hipRot * 0.3));
    const chest = V.add(V.add(pelvis, V.rot([0, -178], lean)), [p.chestX || 0, p.chestY || 0]);
    const chestRot = (p.chestRot || 0), twist = p.twist || 0, ct = Math.cos(twist);
    const neckB = V.add(chest, V.rot([0, -98], spineA));
    const shW = (female ? 60 : 72) * (0.75 + 0.25 * ct) * (ch.build || 1);
    const shL = V.add(neckB, V.rot([-shW, 22 - (p.shL || 0) * 18], spineA + chestRot));
    const shR = V.add(neckB, V.rot([shW, 22 - (p.shR || 0) * 18], spineA + chestRot));
    const headA = spineA + (p.neck || 0) + (p.head || 0);
    const headC = V.add(neckB, V.rot([0, -70], spineA + (p.neck || 0) * 0.6));
    const fL = p.footL || [-34, 0], fR = p.footR || [34, 0];
    const leg = (s, f, heel) => {
        const h = hipJ(s), ank = [f[0], f[1] - MGB.ank - (heel || 0) * 20];
        const e = ik(h[0], h[1], ank[0], ank[1], MGB.thigh, MGB.shin, -s);
        const straight = V.lerp(h, [e[2], e[3]], MGB.thigh / (MGB.thigh + MGB.shin));
        const knee = V.lerp(straight, [e[0], e[1]], p.kneeOut ?? 0.55);
        return { hip: h, knee, ank: [e[2], e[3]], foot: f, heel: heel || 0, s };
    };
    const LL = leg(-1, fL, p.heelL), LR = leg(1, fR, p.heelR);
    const lightSide = (L.x || 0) >= 0 ? 1 : -1;
    const bodyW = (female ? 52 : 60) * (ch.build || 1);
    const topC = sil || ch.topCol || '#8a2a24', legC = sil || (legs === 'tyvek' ? '#e9edf0' : ch.legCol || '#3a5a86');
    const skin = ch.face.skin;

    // ================= BACK LAYER: long hair behind the shoulders, lab-coat / tyvek back
    const hairBack = () => {
        if (!['long', 'pony', 'braid', 'grey_bun_long'].includes(ch.hair) || p.hood) return;
        const hc = sil || ch.hairCol || '#120c0a', sw = clamp((S2.lam || 0), -70, 70) * 0.5;
        ctx.save(); ctx.translate(headC[0], headC[1]); ctx.rotate(headA);
        if (ch.hair === 'long') {
            const ln = ch.hairLen || 230;
            const hb = () => { ctx.beginPath(); ctx.moveTo(-56, -40); ctx.bezierCurveTo(-74, 40, -80 - sw * 0.3, ln * 0.6, -66 - sw, ln); ctx.quadraticCurveTo(0 - sw, ln + 22, 66 - sw, ln); ctx.bezierCurveTo(80 - sw * 0.3, ln * 0.6, 74, 40, 56, -40); ctx.closePath(); };
            inked(ctx, hb, hc, ink({ shade: shadeBox(-80, -40, 80, ln, 0.5), rimA: 0.45 }));
            if (!sil) { ctx.strokeStyle = 'rgba(255,230,200,0.10)'; ctx.lineWidth = 2; for (let i = -4; i <= 4; i++) { ctx.beginPath(); ctx.moveTo(i * 12, 0); ctx.quadraticCurveTo(i * 16 - sw * 0.4, ln * 0.5, i * 15 - sw, ln - 6); ctx.stroke(); } }
        } else if (ch.hair === 'pony' || ch.hair === 'braid') {   // a tail from the nape, swinging a beat late
            const ln = ch.hairLen || 210, swing = clamp(S2.roll || 0, -0.6, 0.6) * 120 + sw * 0.8;
            const tx = -swing, ty = ln;
            const tl = () => { ctx.beginPath(); ctx.moveTo(-18, -30); ctx.bezierCurveTo(-34, 60, -26 + tx * 0.5, ty * 0.7, -10 + tx, ty); ctx.quadraticCurveTo(tx, ty + 18, 10 + tx, ty); ctx.bezierCurveTo(26 + tx * 0.5, ty * 0.7, 34, 60, 18, -30); ctx.closePath(); };
            inked(ctx, tl, hc, ink({ rimA: 0.5 }));
            if (!sil && ch.hair === 'braid') { ctx.strokeStyle = 'rgba(0,0,0,0.45)'; ctx.lineWidth = 2; for (let k = 1; k < 9; k++) { const u = k / 9, x = lerp(0, tx, u * u), y = lerp(-20, ty, u); ctx.beginPath(); ctx.moveTo(x - 14, y - 6); ctx.quadraticCurveTo(x, y + 6, x + 14, y - 6); ctx.stroke(); } }
            if (!sil) { ctx.fillStyle = ch.tieCol || '#c8282a'; ctx.fillRect(-14 + tx * 0.04, 28, 28, 10); }
        }
        ctx.restore();
    };
    hairBack();
    if ((top === 'labcoat' || tyvek || top === 'gown') && !sil) {
        // the back panel of a long garment, visible between the legs and behind the arms
        const bl = top === 'labcoat' ? Math.max(LL.knee[1], LR.knee[1]) + 34 : top === 'gown' ? Math.max(LL.knee[1], LR.knee[1]) - 10 : 0;
        if (top !== 'tyvek') {
            const bk = () => { ctx.beginPath(); ctx.moveTo(shL[0] + 6, shL[1] + 20); ctx.lineTo(shR[0] - 6, shR[1] + 20); ctx.lineTo(waist[0] + bodyW + 26 + (S2.skirt || 0) * 0.5, bl); ctx.lineTo(waist[0] - bodyW - 26 + (S2.skirt || 0) * 0.5, bl); ctx.closePath(); };
            inked(ctx, bk, col(mix(ch.coatCol || ch.topCol || '#f2f0ea', '#203040', 0.35)), ink({ rimA: 0.2 }));
        }
    }

    // ================= LEGS
    const drawLeg = (Lg, k) => {
        const { hip, knee, ank } = Lg, s = Lg.s;
        const pant = legs === 'jeans' || legs === 'scrubs' || legs === 'tyvek' || legs === 'slacks';
        if (pant) {
            const wA = legs === 'tyvek' ? 84 : legs === 'scrubs' ? 76 : 68, wB = legs === 'tyvek' ? 66 : legs === 'scrubs' ? 58 : 50, wC = legs === 'tyvek' ? 60 : legs === 'jeans' ? 46 : 52;
            const pth = () => limbPath(ctx, V.add(hip, [0, -20]), knee, V.add(ank, [0, 6]), wA, wB, wC, legs === 'tyvek' ? 4 : 6);
            const base = col(mix(legC, '#000', k));
            inked(ctx, pth, base, ink({ shade: shadeBox(knee[0] - 40, hip[1], knee[0] + 40, ank[1], 0.5) }));
            if (!sil) {
                if (legs === 'jeans') { hvPatFill(ctx, pth, hvTwill(ctx, 'rgba(0,0,0,0)')); ctx.strokeStyle = 'rgba(230,190,120,0.35)'; ctx.lineWidth = 1.6; ctx.setLineDash([5, 4]); ctx.beginPath(); ctx.moveTo(hip[0] + s * 24, hip[1] - 6); ctx.lineTo(knee[0] + s * 20, knee[1]); ctx.lineTo(ank[0] + s * 18, ank[1] - 4); ctx.stroke(); ctx.setLineDash([]);
                    ctx.fillStyle = 'rgba(255,255,255,0.10)'; ellipse(ctx, knee[0], knee[1] - 6, 16, 26, Math.atan2(ank[0] - hip[0], hip[1] - ank[1])); ctx.fill(); }
                // folds at the knee and the hem break over the shoe
                ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(knee[0] - 16, knee[1] + 10); ctx.quadraticCurveTo(knee[0], knee[1] + 18, knee[0] + 16, knee[1] + 8); ctx.stroke();
                if (legs === 'tyvek') { ctx.strokeStyle = 'rgba(120,140,170,0.35)'; ctx.lineWidth = 2.5; for (let q = 0; q < 3; q++) { const m = V.lerp(hip, knee, 0.3 + q * 0.25); ctx.beginPath(); ctx.moveTo(m[0] - 26, m[1]); ctx.quadraticCurveTo(m[0], m[1] + 10, m[0] + 24, m[1] - 4); ctx.stroke(); } }
            }
        } else if (legs === 'shorts') {
            const fill = skinFill(ctx, ch, L, knee, ank, sil, k);
            const calf = () => limbPath(ctx, V.lerp(hip, knee, 0.6), knee, ank, 46, 36, 24, 6);
            inked(ctx, calf, fill, ink({ rimA: 0.35 * (L.k ?? 1) }));
            if (!sil) { ctx.fillStyle = col(mix(skin, '#fff2dc', 0.25), 0.35); ellipse(ctx, knee[0] + s * 2, knee[1] - 4, 10, 14); ctx.fill(); }
            const sh = () => limbPath(ctx, V.add(hip, [0, -22]), V.lerp(hip, knee, 0.55), V.lerp(hip, knee, 0.62), 72, 64, 62, 2);
            inked(ctx, sh, col(mix(legC, '#000', k)), ink({ shade: shadeBox(hip[0] - 40, hip[1], hip[0] + 40, knee[1], 0.45) }));
            if (!sil) { ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 4; const a = V.lerp(hip, knee, 0.5); ctx.beginPath(); ctx.moveTo(a[0] + s * 28, hip[1]); ctx.lineTo(a[0] + s * 30, a[1] + 14); ctx.stroke(); }
        } else if (legs === 'skirt') {
            const fill = skinFill(ctx, ch, L, knee, ank, sil, k);
            inked(ctx, () => limbPath(ctx, V.lerp(knee, ank, 0.4), V.lerp(knee, ank, 0.7), ank, 30, 26, 22, 0), fill, ink({ rimA: 0.3 }));
        }
        // ---------------- shoes
        const air = clamp(-Lg.foot[1] / 40), rot = s * (-Lg.heel * 0.8 - air * 0.4);
        ctx.save(); ctx.translate(ank[0], ank[1]); ctx.rotate(rot); ctx.scale(s, 1);
        const shoes = ch.shoes || 'sneakers';
        if (shoes === 'boots') {
            const bt = () => { ctx.beginPath(); ctx.moveTo(-22, -40); ctx.lineTo(20, -40); ctx.lineTo(22, 6); ctx.quadraticCurveTo(50, 8, 66, 22); ctx.quadraticCurveTo(70, 32, 58, 33); ctx.lineTo(-20, 33); ctx.lineTo(-26, 22); ctx.quadraticCurveTo(-28, -10, -22, -40); ctx.closePath(); };
            inked(ctx, bt, sil || ch.shoeCol || '#5a3420', ink({ shade: shadeBox(-26, -40, 70, 33, 0.4), rimA: 0.45 }));
            if (!sil) { ctx.fillStyle = '#20140c'; ctx.fillRect(-24, 26, 30, 8); ctx.strokeStyle = 'rgba(255,220,170,0.3)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-14, -30); ctx.quadraticCurveTo(0, -10, 14, -30); ctx.stroke(); }
        } else if (shoes === 'tyvek') {
            const bt = () => { ctx.beginPath(); ctx.moveTo(-30, -36); ctx.lineTo(28, -36); ctx.quadraticCurveTo(34, 4, 58, 16); ctx.quadraticCurveTo(70, 34, 50, 34); ctx.lineTo(-26, 34); ctx.quadraticCurveTo(-36, 0, -30, -36); ctx.closePath(); };
            inked(ctx, bt, sil || '#e8ecef', ink({ shade: shadeBox(-36, -36, 70, 34, 0.35) }));
        } else if (shoes === 'moc') {
            const ft = () => { ctx.beginPath(); ctx.moveTo(-18, -22); ctx.lineTo(16, -22); ctx.quadraticCurveTo(22, 8, 50, 18); ctx.quadraticCurveTo(62, 30, 46, 32); ctx.lineTo(-18, 32); ctx.quadraticCurveTo(-26, 4, -18, -22); ctx.closePath(); };
            inked(ctx, ft, sil || '#8a5a34', ink({ rimA: 0.35 }));
            if (!sil) { ctx.fillStyle = '#e8e0d0'; for (let i = 0; i < 4; i++) { ellipse(ctx, 20 + i * 7, 10 + i * 2, 2.5, 2.5); ctx.fill(); } }
        } else {   // sneakers (white with a coloured swoosh-free stripe; the 90s high-top for the runner)
            const ft = () => { ctx.beginPath(); ctx.moveTo(-20, -26); ctx.lineTo(18, -26); ctx.quadraticCurveTo(24, 2, 52, 12); ctx.quadraticCurveTo(68, 20, 64, 34); ctx.lineTo(-22, 34); ctx.quadraticCurveTo(-30, 6, -20, -26); ctx.closePath(); };
            inked(ctx, ft, sil || ch.shoeCol || '#ecebe6', ink({ shade: shadeBox(-30, -26, 68, 34, 0.35), rimA: 0.4 }));
            if (!sil) { ctx.fillStyle = '#c9c6bc'; ctx.fillRect(-22, 26, 88, 8); ctx.strokeStyle = ch.shoeStripe || '#2a5ab0'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-6, 18); ctx.quadraticCurveTo(18, 4, 40, 18); ctx.stroke(); }
        }
        ctx.restore();
    };
    const legsOrder = lightSide > 0 ? [[LL, far], [LR, 0]] : [[LR, far], [LL, 0]];
    if (!p.noLegs) legsOrder.forEach(([Lg, k]) => drawLeg(Lg, k));

    // ================= SKIRT (long tiered skirt of the Navajo women's dress) / gown / coat skirts
    const skirt = (S2.skirt || 0) * 0.9, skirtY = clamp(S2.skirtY || 0, -30, 30);
    if (legs === 'skirt' && !p.noLegs) {
        const hemY = (Lg) => Math.min(-30, Lg.ank[1] - 34) + skirtY * 0.4;
        const hl = hemY(LL), hr = hemY(LR), cx = (LL.knee[0] + LR.knee[0]) / 2 * 0.5 + pelvis[0] * 0.5 + skirt;
        const x0 = Math.min(cx - 120, LL.knee[0] - 60), x1 = Math.max(cx + 120, LR.knee[0] + 60);
        const hp = u => [lerp(x0, x1, u) + skirt * 0.3, lerp(hl, hr, u) + Math.sin(u * Math.PI) * 10 + Math.sin(u * 14 + (p.t || 0) * 5) * 4];
        const sk = () => { const wl = V.add(waist, [-bodyW, 0]), wr = V.add(waist, [bodyW, 0]); ctx.beginPath(); ctx.moveTo(wl[0], wl[1]); ctx.bezierCurveTo(wl[0] - 40, wl[1] + 90, x0 - 10, hl - 160, x0, hl);
            for (let i = 1; i <= 10; i++) { const a = hp(i / 10 - 0.05), b = hp(i / 10); ctx.quadraticCurveTo(a[0], a[1] + 10, b[0], b[1]); }
            ctx.bezierCurveTo(x1 + 10, hr - 160, wr[0] + 40, wr[1] + 90, wr[0], wr[1]); ctx.closePath(); };
        inked(ctx, sk, sil || ch.skirtCol || '#6a2a5a', ink({ shade: shadeBox(x0, waist[1], x1, Math.max(hl, hr), 0.55) }));
        if (!sil) { ctx.save(); sk(); ctx.clip();
            for (const yy of [0.38, 0.7]) { const y = lerp(waist[1], Math.max(hl, hr), yy); ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x0 - 20, y); ctx.quadraticCurveTo(cx, y + 16, x1 + 20, y); ctx.stroke();
                ctx.strokeStyle = ch.skirtTrim || 'rgba(255,220,160,0.5)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x0 - 20, y + 6); ctx.quadraticCurveTo(cx, y + 22, x1 + 20, y + 6); ctx.stroke(); }
            for (let i = 0; i < 9; i++) { const u = (i + 0.5) / 9, b = hp(u); ctx.strokeStyle = 'rgba(0,0,0,0.2)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(lerp(waist[0] - bodyW, waist[0] + bodyW, u), waist[1] + 20); ctx.quadraticCurveTo(lerp(x0, x1, u) + skirt * 0.4, (waist[1] + b[1]) / 2, b[0], b[1]); ctx.stroke(); }
            ctx.restore(); }
    }

    // ================= TORSO
    const R = a => V.rot(a, spineA + chestRot * 0.5);
    const tor = (bw, hemDrop, sideFlare = 0) => {
        // neck -> shoulders -> armpits -> waist -> hip hem (shirt hangs over the belt line)
        const hem = V.add(pelvis, [0, hemDrop]);
        const nbL = V.add(neckB, R([-22, 8])), nbR = V.add(neckB, R([22, 8]));
        const apL = V.add(chest, R([-shW * 0.86, -38])), apR = V.add(chest, R([shW * 0.86, -38]));
        const wl = V.add(waist, V.rot([-bw, 0], hipRot * 0.6)), wr = V.add(waist, V.rot([bw, 0], hipRot * 0.6));
        const hl = V.add(hem, V.rot([-bw - 6 - sideFlare + skirt * 0.2, 0], hipRot)), hr = V.add(hem, V.rot([bw + 6 + sideFlare + skirt * 0.2, 0], hipRot));
        ctx.beginPath(); ctx.moveTo(nbL[0], nbL[1]);
        ctx.quadraticCurveTo(V.lerp(nbL, shL, 0.55)[0], V.lerp(nbL, shL, 0.55)[1] - 6, shL[0], shL[1]);
        ctx.quadraticCurveTo(shL[0] - 8, shL[1] + 30, apL[0], apL[1]);
        ctx.bezierCurveTo(apL[0] - 6, apL[1] + 46, wl[0] - 4, wl[1] - 60, wl[0], wl[1]);
        ctx.quadraticCurveTo(wl[0] - 4, (wl[1] + hl[1]) / 2, hl[0], hl[1]);
        ctx.quadraticCurveTo(hem[0] + skirt * 0.3, hem[1] + 8, hr[0], hr[1]);
        ctx.quadraticCurveTo(wr[0] + 4, (wr[1] + hr[1]) / 2, wr[0], wr[1]);
        ctx.bezierCurveTo(wr[0] + 4, wr[1] - 60, apR[0] + 6, apR[1] + 46, apR[0], apR[1]);
        ctx.quadraticCurveTo(shR[0] + 8, shR[1] + 30, shR[0], shR[1]);
        ctx.quadraticCurveTo(V.lerp(nbR, shR, 0.55)[0], V.lerp(nbR, shR, 0.55)[1] - 6, nbR[0], nbR[1]);
        ctx.quadraticCurveTo(neckB[0], neckB[1] + (top === 'tank' ? 50 : 22), nbL[0], nbL[1]);
        ctx.closePath();
    };
    // belt + buckle under shirts that are tucked (western, slacks)
    const tucked = top === 'western' || legs === 'slacks';
    let hemDrop = tucked ? 6 : top === 'gown' ? 140 : top === 'labcoat' ? 0 : tyvek ? 40 : top === 'denim' ? 14 : 4;
    if (tucked && !sil && !p.noLegs) { ctx.fillStyle = '#2a1a10'; const bl = () => { ctx.beginPath(); ctx.rect(pelvis[0] - bodyW - 6, pelvis[1] - 18, (bodyW + 6) * 2, 18); }; inked(ctx, bl, '#3a2414', ink({ rimA: 0.3 }));
        if (ch.buckle !== false) { const bk = () => { ctx.beginPath(); ctx.ellipse(pelvis[0], pelvis[1] - 9, 18, 13, 0, 0, TAU); }; inked(ctx, bk, '#c8c8c0', ink({ lw: lw * 0.8 })); ctx.fillStyle = '#3aa8a0'; ellipse(ctx, pelvis[0], pelvis[1] - 9, 6, 6); ctx.fill(); } }
    const torsoFill = top === 'flannel' ? (sil ? sil : topC) : topC;
    if (top === 'labcoat') {
        // shirt + tie underneath, then the open coat
        const sc = ch.shirtCol || '#d8e0ea';
        inked(ctx, () => tor(bodyW - 6, 30), sil || sc, ink({ shade: shadeBox(shL[0], neckB[1], shR[0], pelvis[1], 0.4) }));
        if (!sil && ch.tie) { const tie = () => { ctx.beginPath(); ctx.moveTo(neckB[0] - 6, neckB[1] + 18); ctx.lineTo(neckB[0] + 6, neckB[1] + 18); ctx.lineTo(waist[0] + 12, waist[1] + 10); ctx.lineTo(waist[0], waist[1] + 24); ctx.lineTo(waist[0] - 12, waist[1] + 10); ctx.closePath(); }; inked(ctx, tie, ch.tie, ink({ lw: lw * 0.8 })); }
        const cl = Math.max(LL.knee[1], LR.knee[1]) + 30;
        const coatSide = (sg) => { const S_ = sg < 0 ? shL : shR, nb = V.add(neckB, R([sg * 18, 6])), lap = V.add(chest, R([sg * 26, 30])), hemIn = V.add(pelvis, [sg * 24 + skirt * 0.5, cl - pelvis[1]]), hemOut = V.add(pelvis, [sg * (bodyW + 30) + skirt * 0.6, cl - pelvis[1] - 6]);
            ctx.beginPath(); ctx.moveTo(nb[0], nb[1]); ctx.quadraticCurveTo(V.lerp(nb, S_, 0.5)[0], V.lerp(nb, S_, 0.5)[1] - 6, S_[0], S_[1]);
            ctx.quadraticCurveTo(S_[0] + sg * 10, S_[1] + 60, V.add(waist, [sg * (bodyW + 6), 0])[0], waist[1]); ctx.quadraticCurveTo(hemOut[0], (waist[1] + hemOut[1]) / 2, hemOut[0], hemOut[1]);
            ctx.lineTo(hemIn[0], hemIn[1]); ctx.lineTo(V.add(waist, [sg * 26, 30])[0], waist[1] + 30); ctx.lineTo(lap[0], lap[1]); ctx.closePath(); };
        const cc = sil || ch.coatCol || '#f4f3ee';
        [-1, 1].forEach(sg => inked(ctx, () => coatSide(sg), cc, ink({ shade: shadeBox(shL[0] - 20, neckB[1], shR[0] + 20, cl, 0.45) })));
        if (!sil) { ctx.strokeStyle = 'rgba(80,100,130,0.35)'; ctx.lineWidth = 3; [-1, 1].forEach(sg => { ctx.beginPath(); ctx.moveTo(waist[0] + sg * 40, waist[1] + 70); ctx.lineTo(waist[0] + sg * 70, waist[1] + 70); ctx.stroke(); });   // pockets
            if (ch.pens) { ctx.fillStyle = '#2a4a8a'; ctx.fillRect(chest[0] - 46, chest[1] - 30, 4, 26); ctx.fillStyle = '#b02a2a'; ctx.fillRect(chest[0] - 38, chest[1] - 28, 4, 24); } }
    } else if (tyvek) {
        const tv = () => tor(bodyW + 10, 60, 8);
        inked(ctx, tv, sil || '#eef1f3', ink({ shade: shadeBox(shL[0] - 20, neckB[1], shR[0] + 20, pelvis[1] + 60, 0.5) }));
        if (!sil) { ctx.save(); tv(); ctx.clip(); ctx.strokeStyle = 'rgba(110,130,160,0.32)'; ctx.lineWidth = 3;
            for (let q = 0; q < 3; q++) { const y = neckB[1] + 90 + q * 90; ctx.beginPath(); ctx.moveTo(chest[0] - 60 + q * 8, y); ctx.quadraticCurveTo(chest[0] - 20, y + 30, chest[0] + 10 - q * 6, y + 50); ctx.stroke(); ctx.beginPath(); ctx.moveTo(chest[0] + 64 - q * 6, y + 10); ctx.quadraticCurveTo(chest[0] + 40, y + 36, chest[0] + 22, y + 60); ctx.stroke(); }
            ctx.strokeStyle = 'rgba(90,100,120,0.55)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(neckB[0] + 4, neckB[1] + 14); ctx.lineTo(pelvis[0] + 4, pelvis[1] + 30); ctx.stroke(); ctx.restore();
            ctx.strokeStyle = 'rgba(110,130,160,0.4)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(pelvis[0] - bodyW - 8, waist[1] + 4); ctx.quadraticCurveTo(pelvis[0], waist[1] + 18, pelvis[0] + bodyW + 8, waist[1] + 4); ctx.stroke(); }
    } else if (top === 'gown') {
        const gw = () => tor(bodyW + 4, 160, 10);
        inked(ctx, gw, sil || '#a9c4d6', ink({ shade: shadeBox(shL[0], neckB[1], shR[0], pelvis[1] + 160, 0.5) }));
        if (!sil) { ctx.save(); gw(); ctx.clip(); ctx.fillStyle = 'rgba(40,70,110,0.35)'; for (let i = 0; i < 40; i++) { const x = -90 + (i % 8) * 26 + (Math.floor(i / 8) % 2) * 13, y = neckB[1] + 30 + Math.floor(i / 8) * 60; ellipse(ctx, chest[0] + x, y, 4, 4); ctx.fill(); } ctx.restore(); }
    } else {
        const T0 = () => tor(bodyW, hemDrop);
        inked(ctx, T0, top === 'flannel' && !sil ? topC : torsoFill, ink({ shade: shadeBox(shL[0] - 20, neckB[1], shR[0] + 20, pelvis[1] + hemDrop, 0.5) }));
        if (!sil) {
            if (top === 'flannel') { hvPatFill(ctx, T0, hvPlaid(ctx, topC, ch.plaid || '#1a1418', ch.plaid2 || '#e8d8a0'), 1.2); inked(ctx, T0, 'rgba(0,0,0,0)', ink({ shade: shadeBox(shL[0] - 20, neckB[1], shR[0] + 20, pelvis[1] + hemDrop, 0.45) }));
                ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(neckB[0] + 6, neckB[1] + 30); ctx.lineTo(pelvis[0] + 6, pelvis[1] + hemDrop); ctx.stroke();
                ctx.fillStyle = '#e8e0d0'; for (let i = 0; i < 5; i++) { ellipse(ctx, lerp(neckB[0], pelvis[0], i / 5) + 12, lerp(neckB[1] + 40, pelvis[1] + 10, i / 5), 3, 3); ctx.fill(); } }
            if (top === 'western') { ctx.strokeStyle = ch.yokeCol || 'rgba(255,240,220,0.6)'; ctx.lineWidth = 4; [-1, 1].forEach(sg => { ctx.beginPath(); ctx.moveTo((sg < 0 ? shL : shR)[0] + sg * -4, (sg < 0 ? shL : shR)[1] + 30); ctx.quadraticCurveTo(neckB[0] + sg * 40, neckB[1] + 70, neckB[0] + sg * 8, neckB[1] + 52); ctx.stroke(); });
                ctx.fillStyle = '#f0e8d8'; for (let i = 0; i < 5; i++) { ellipse(ctx, lerp(neckB[0], pelvis[0], i / 5) + 4, lerp(neckB[1] + 40, pelvis[1] - 10, i / 5), 3.6, 3.6); ctx.fill(); } }
            if (top === 'denim') { hvPatFill(ctx, T0, hvTwill(ctx, 'rgba(0,0,0,0)')); ctx.strokeStyle = 'rgba(230,190,120,0.45)'; ctx.lineWidth = 2; ctx.setLineDash([5, 4]);
                [-1, 1].forEach(sg => { ctx.strokeRect(chest[0] + sg * 46 - 20, chest[1] - 30, 40, 34); }); ctx.beginPath(); ctx.moveTo(chest[0] - 80, chest[1] - 46); ctx.quadraticCurveTo(chest[0], chest[1] - 36, chest[0] + 80, chest[1] - 46); ctx.stroke(); ctx.setLineDash([]);
                // open front showing a tee
                const tf = () => { ctx.beginPath(); ctx.moveTo(neckB[0] - 22, neckB[1] + 8); ctx.lineTo(neckB[0] + 22, neckB[1] + 8); ctx.lineTo(waist[0] + 18, pelvis[1] + 30); ctx.lineTo(waist[0] - 18, pelvis[1] + 30); ctx.closePath(); };
                inked(ctx, tf, ch.shirtCol || '#ece6da', ink({ lw: lw * 0.8 })); }
            if (top === 'velvet') { ctx.fillStyle = 'rgba(255,255,255,0.08)'; ctx.save(); T0(); ctx.clip(); ctx.fillStyle = rg(ctx, chest[0] + (L.x || 0) * 40, chest[1] - 20, 4, 90, [[0, 'rgba(255,230,255,0.25)'], [1, 'rgba(255,230,255,0)']]); ctx.fillRect(-300, -900, 600, 900); ctx.restore();
                ctx.fillStyle = '#d8d8d0'; for (let i = 0; i < 6; i++) { ctx.strokeStyle = INK; ctx.lineWidth = 1; ellipse(ctx, neckB[0] - 30 + i * 12, neckB[1] + 50 - Math.sin(i / 5 * Math.PI) * 6, 5, 5); ctx.fill(); ctx.stroke(); } }   // silver buttons on the yoke
            if (top === 'scrubs') { ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(neckB[0] - 22, neckB[1] + 10); ctx.lineTo(neckB[0], neckB[1] + 52); ctx.lineTo(neckB[0] + 22, neckB[1] + 10); ctx.stroke(); ctx.strokeRect(chest[0] - 60, chest[1] + 6, 34, 30); }
            if (top === 'tee' && ch.print) { ctx.save(); ctx.translate(chest[0], chest[1] - 6); ctx.fillStyle = ch.print; ctx.font = '700 24px Inter'; ctx.textAlign = 'center'; ctx.fillText(ch.printText || '', 0, 0); if (ch.printText2) ctx.fillText(ch.printText2, 0, 26); ctx.restore(); }
            if (top === 'tank') { ctx.strokeStyle = 'rgba(255,255,255,0.65)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(shL[0] + 18, shL[1] + 4); ctx.quadraticCurveTo(chest[0], chest[1] + 30, shR[0] - 18, shR[1] + 4); ctx.stroke();
                if (ch.bib) { ctx.fillStyle = '#f4f2ea'; ctx.fillRect(chest[0] - 46, chest[1] + 20, 92, 64); ctx.strokeStyle = INK; ctx.lineWidth = 1.5; ctx.strokeRect(chest[0] - 46, chest[1] + 20, 92, 64); ctx.fillStyle = '#1a1a1a'; ctx.font = '800 36px Inter'; ctx.textAlign = 'center'; ctx.fillText(ch.bib, chest[0], chest[1] + 64); } }
            // fabric folds from the armpits
            ctx.strokeStyle = 'rgba(0,0,0,0.18)'; ctx.lineWidth = 3; [-1, 1].forEach(sg => { ctx.beginPath(); ctx.moveTo(chest[0] + sg * (shW * 0.7), chest[1] - 20); ctx.quadraticCurveTo(chest[0] + sg * 30, waist[1] - 10, chest[0] + sg * 10, waist[1] + 10); ctx.stroke(); });
        }
    }
    // necklaces: squash blossom (silver + turquoise), a turquoise strand
    if (ch.necklace && !sil && !tyvek) { const nk = ch.necklace;
        for (let i = 0; i <= 12; i++) { const a = 0.3 + i / 12 * (Math.PI - 0.6), px = neckB[0] + Math.cos(a) * 42, py = neckB[1] + 14 + Math.sin(a) * (nk === 'squash' ? 54 : 34);
            ctx.fillStyle = nk === 'squash' && i % 2 ? '#d8dcdc' : '#3cb0a8'; ctx.strokeStyle = INK; ctx.lineWidth = 1; ellipse(ctx, px, py, nk === 'squash' && i % 2 ? 5 : 6.5, nk === 'squash' && i % 2 ? 8 : 6); ctx.fill(); ctx.stroke(); }
        if (nk === 'squash') { const nj = () => { ctx.beginPath(); ctx.moveTo(neckB[0], neckB[1] + 70); ctx.bezierCurveTo(neckB[0] - 26, neckB[1] + 74, neckB[0] - 20, neckB[1] + 104, neckB[0], neckB[1] + 98); ctx.bezierCurveTo(neckB[0] + 20, neckB[1] + 104, neckB[0] + 26, neckB[1] + 74, neckB[0], neckB[1] + 70); ctx.closePath(); }; inked(ctx, nj, '#d8dcdc', ink({ lw: lw * 0.8, rimA: 0.6 })); ctx.fillStyle = '#3cb0a8'; ellipse(ctx, neckB[0], neckB[1] + 86, 6, 7); ctx.fill(); } }
    if (ch.badge && !sil) { const b = V.add(chest, [shW * 0.42, -10]); ctx.save(); ctx.translate(b[0], b[1]); ctx.fillStyle = '#f4f4f0'; ctx.strokeStyle = INK; ctx.lineWidth = 1.5; ctx.fillRect(-16, -22, 32, 44); ctx.strokeRect(-16, -22, 32, 44); ctx.fillStyle = ch.badge; ctx.fillRect(-16, -22, 32, 10); ctx.fillStyle = '#7a8a9a'; ctx.fillRect(-10, -4, 12, 14); ctx.restore(); }
    if (ch.steth && !sil && !tyvek) {   // stethoscope around the neck: tubing over the shoulders, the chest piece hanging
        ctx.strokeStyle = '#1a1c22'; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(neckB[0] - 40, neckB[1] + 6); ctx.bezierCurveTo(neckB[0] - 56, neckB[1] + 70, neckB[0] - 30, chest[1] + 40, neckB[0] - 20, chest[1] + 60); ctx.moveTo(neckB[0] + 40, neckB[1] + 6); ctx.bezierCurveTo(neckB[0] + 56, neckB[1] + 70, neckB[0] + 30, chest[1] + 30, neckB[0] + 26, chest[1] + 40); ctx.stroke();
        ctx.fillStyle = '#c8ccd0'; ctx.strokeStyle = INK; ctx.lineWidth = 1.5; ellipse(ctx, neckB[0] - 20, chest[1] + 70, 12, 12); ctx.fill(); ctx.stroke();
    }

    // ================= ARMS + HANDS
    const sleeveKind = tyvek ? 'tyvek' : top === 'labcoat' ? 'coat' : (top === 'tee' || top === 'scrubs' || top === 'gown') ? 'short' : top === 'tank' ? 'none' : 'long';
    const sleeveC = sil || (top === 'labcoat' ? (ch.coatCol || '#f4f3ee') : tyvek ? '#eef1f3' : topC);
    const arm = (S, spec, hp, side, k) => {
        const tgt = V.add(chest, V.rot(spec.ik || [side * 40, 140], spineA));
        const e = ik(S[0], S[1], tgt[0], tgt[1], MGB.up, MGB.fore, spec.bend ?? -side);
        const el = [e[0], e[1]], hd = [e[2], e[3]], wrist = V.add(hd, V.mul(V.sub(el, hd), 0.1));
        const skF = skinFill(ctx, ch, L, el, wrist, sil, k);
        if (sleeveKind === 'none' || sleeveKind === 'short') {
            inked(ctx, () => limbPath(ctx, S, el, wrist, 40, 30, 22, 6), skF, ink({ rimA: 0.35 }));
            if (sleeveKind === 'short') { const sv = () => limbPath(ctx, V.add(S, V.mul(V.sub(el, S), -0.15)), V.lerp(S, el, 0.4), V.lerp(S, el, 0.5), 56, 50, 48, 0);
                inked(ctx, sv, col(mix(sleeveC, '#000', k)), ink({ shade: shadeBox(S[0] - 40, S[1] - 30, el[0] + 40, el[1] + 30, 0.45) })); }
        } else {
            const wA = sleeveKind === 'tyvek' ? 54 : sleeveKind === 'coat' ? 50 : 46, wB = sleeveKind === 'tyvek' ? 42 : 34, wC = sleeveKind === 'coat' ? 32 : 26;
            const pth = () => limbPath(ctx, S, el, wrist, wA, wB, wC, 6);
            inked(ctx, pth, col(mix(sleeveC, '#000', k)), ink({ shade: shadeBox(Math.min(S[0], hd[0]) - 40, Math.min(S[1], hd[1]) - 40, Math.max(S[0], hd[0]) + 40, Math.max(S[1], hd[1]) + 40, 0.5) }));
            if (!sil && top === 'flannel') { hvPatFill(ctx, pth, hvPlaid(ctx, sleeveC, ch.plaid || '#1a1418', ch.plaid2 || '#e8d8a0'), 1.2); inked(ctx, pth, 'rgba(0,0,0,0)', ink({ shade: shadeBox(Math.min(S[0], hd[0]) - 40, Math.min(S[1], hd[1]) - 40, Math.max(S[0], hd[0]) + 40, Math.max(S[1], hd[1]) + 40, 0.45) })); }
            if (!sil && top === 'denim') hvPatFill(ctx, pth, hvTwill(ctx, 'rgba(0,0,0,0)'));
            if (!sil) { ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 3; ctx.beginPath(); const m = V.lerp(el, wrist, 0.4); ctx.moveTo(el[0], el[1]); ctx.quadraticCurveTo(m[0] + 6, m[1] + 6, wrist[0], wrist[1]); ctx.stroke(); }
        }
        if (sleeveKind !== 'none') {   // the deltoid: a round cap of sleeve over the joint, inked only on the outside
            // an ellipse along the upper arm (not a ball): it hides the joint wedge and reads as the sleeve's shoulder seam
            const capC = col(mix(sleeveC, '#000', k)), ua = Math.atan2(el[1] - S[1], el[0] - S[0]), ry = (sleeveKind === 'tyvek' ? 54 : sleeveKind === 'coat' ? 50 : 46) / 2 + 1;
            const cp = V.add(S, V.mul(V.sub(el, S), 0.12)), rx = MGB.up * 0.3;
            const capP = () => { ctx.beginPath(); ctx.ellipse(cp[0], cp[1], rx, ry, ua, 0, TAU); };
            ctx.fillStyle = capC; capP(); ctx.fill();
            if (!sil) { ctx.save(); capP(); ctx.clip(); ctx.fillStyle = shadeGrad(ctx, L, cp[0] - rx, cp[1] - rx, cp[0] + rx, cp[1] + rx, 0.4); ctx.fillRect(cp[0] - rx, cp[1] - rx, rx * 2, rx * 2); ctx.restore(); }
            const oside = Math.sign((S[0] - chest[0]) * Math.cos(ua + Math.PI / 2) + (S[1] - chest[1]) * Math.sin(ua + Math.PI / 2)) || 1;
            ctx.strokeStyle = sil && p.silLine === false ? sil : INK; ctx.lineWidth = lw; ctx.beginPath(); ctx.ellipse(cp[0], cp[1], rx, ry, ua, oside > 0 ? Math.PI * 0.05 : Math.PI * 1.05, oside > 0 ? Math.PI * 0.95 : Math.PI * 1.95); ctx.stroke();
        }
        const ang = Math.atan2(hd[1] - el[1], hd[0] - el[0]);
        { const m = ctx.getTransform(), fx = V.add(hd, V.mul(V.sub(hd, el), 0.55)); (p._hands || (p._hands = {}))[side] = [m.a * fx[0] + m.c * fx[1] + m.e, m.b * fx[0] + m.d * fx[1] + m.f]; }
        if (ch.watch && side === -1 && !sil && sleeveKind !== 'tyvek') { ctx.save(); ctx.translate(wrist[0], wrist[1]); ctx.rotate(ang); ctx.fillStyle = '#20242a'; ctx.fillRect(-8, -12, 12, 24); ctx.fillStyle = '#c8d0d8'; ellipse(ctx, -2, 0, 6, 6); ctx.fill(); ctx.restore(); }
        if (ch.bracelet && !sil) { ctx.save(); ctx.translate(wrist[0], wrist[1]); ctx.rotate(ang); ctx.fillStyle = '#d8dcdc'; ctx.fillRect(-6, -14, 9, 28); ctx.fillStyle = '#3cb0a8'; ellipse(ctx, -2, 0, 4, 6); ctx.fill(); ctx.restore(); }
        ctx.save(); ctx.translate(hd[0], hd[1]); ctx.rotate(ang + ((hp && hp.rot) || 0));
        if (hp && hp.prop) hvProp(ctx, hp.prop, side, p, ch);
        const gl = ch.gloves || tyvek;
        drawHand(ctx, gl ? Object.assign({}, ch, { face: Object.assign({}, ch.face, { skin: ch.gloveCol || '#5a8ad0' }) }) : ch, p, hp || H_REL, L, side === 1 ? 1 : -1);
        if (hp && hp.propFront) hvProp(ctx, hp.propFront, side, p, ch);
        ctx.restore();
        return { hd, el };
    };
    const armBehind = s => { const a = s < 0 ? p.armL : p.armR; return a && a.behind; };
    const drawArms = (behind) => {
        const order = lightSide > 0 ? [[-1, far], [1, 0]] : [[1, far], [-1, 0]];
        order.forEach(([s, k]) => { if (!!armBehind(s) !== behind) return; s < 0 ? arm(shL, p.armL || {}, p.handL, -1, k) : arm(shR, p.armR || {}, p.handR, 1, k); });
    };
    const drawHeadAll = () => hvHead(ctx, ch, p, headC, headA, L, sil, ink, lw);
    drawArms(true);
    const raised = (a => a && a.ik && a.ik[1] < -110);
    if (p.handsFront) { drawHeadAll(); drawArms(false); }
    else if (raised(p.armL) || raised(p.armR)) { drawHeadAll(); drawArms(false); }
    else { drawArms(false); drawHeadAll(); }
    if (p.after) p.after(ctx, { chest, neckB, headC, headA, waist, shL, shR, pelvis });
    ctx.restore();
}

// ---------------------------------------------------------------- heads: neck, ears, the rig's face, modern hair and hats
function hvHead(ctx, ch, p, headC, headA, L, sil, ink, lw) {
    ctx.save(); ctx.translate(headC[0], headC[1]); ctx.rotate(headA);
    const skin = ch.face.skin, cx = (p.yaw || 0) * 12, hc = sil || ch.hairCol || '#120c0a';
    const hood = p.hood ?? (ch.top === 'tyvek' && ch.hood !== false);
    // neck (with a collar shadow)
    ctx.fillStyle = sil || skin; ctx.fillRect(-18, 30, 36, 60);
    if (!sil) { ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(-18, 54, 36, 10); }
    if (hood) {   // Tyvek hood: elastic oval around the face, a soft dome
        const hd = () => { ctx.beginPath(); ctx.moveTo(cx - 70, 70); ctx.bezierCurveTo(cx - 92, -30, cx - 66, -118, cx, -120); ctx.bezierCurveTo(cx + 66, -118, cx + 92, -30, cx + 70, 70); ctx.closePath(); };
        inked(ctx, hd, sil || '#eef1f3', ink({ shade: sil ? null : shadeGrad(ctx, L, -92, -120, 92, 70, 0.45) }));
    }
    // ears
    if (!hood) [-1, 1].forEach(s => { ctx.fillStyle = sil || skin; ellipse(ctx, s * 42 * (1 - Math.abs(p.yaw || 0) * (s * (p.yaw || 0) > 0 ? -0.1 : 0.4)) + (p.yaw || 0) * 6, 2, 7, 13); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.5; ctx.stroke();
        if (ch.earrings && !sil) { const ex = s * 42 * (1 - Math.abs(p.yaw || 0) * 0.3) + (p.yaw || 0) * 6; ctx.fillStyle = '#d8dcdc'; ellipse(ctx, ex, 20, 3, 3); ctx.fill(); ctx.fillStyle = '#3cb0a8'; ctx.strokeStyle = INK; ctx.lineWidth = 1; ellipse(ctx, ex, 31, 5, 7); ctx.fill(); ctx.stroke(); } });
    // hair under the face (a back cap so the face sits inside the hair mass)
    const hairBackCap = ['long', 'curly', 'perm'].includes(ch.hair) && !hood && !(p.hat ?? ch.hat);
    if (hairBackCap) { const cap = () => { ctx.beginPath(); ctx.moveTo(cx - 60, 40); ctx.bezierCurveTo(cx - 76, -60, cx - 46, -110, cx, -110); ctx.bezierCurveTo(cx + 46, -110, cx + 76, -60, cx + 60, 40); ctx.closePath(); }; inked(ctx, cap, hc, ink({ rimA: 0.4 })); }
    if ((ch.hair === 'bun' || ch.hair === 'grey_bun') && !hood && !(p.hat ?? ch.hat === 'cowboy')) { const bn = () => { ctx.beginPath(); ctx.ellipse(cx - (p.yaw || 0) * 30, -84, 24, 20, 0, 0, TAU); }; inked(ctx, bn, ch.hair === 'grey_bun' ? (sil || '#a8a49c') : hc, ink({ rimA: 0.4 })); }
    drawFace(ctx, ch, p, L);
    // front hair
    if (!hood) {
        const H = ch.hair;
        if (H === 'pony' || H === 'long' || H === 'braid' || H === 'bun' || H === 'grey_bun') {   // centre-parted, pulled back smooth
            const hcF = H === 'grey_bun' ? (sil || '#a8a49c') : hc;
            const hf = () => { ctx.beginPath(); ctx.moveTo(cx - 52, 6); ctx.bezierCurveTo(cx - 66, -88, cx + 66, -94, cx + 52, 6); ctx.bezierCurveTo(cx + 46, -34, cx + 22, -58, cx + 2, -62); ctx.bezierCurveTo(cx - 18, -58, cx - 44, -34, cx - 52, 6); ctx.closePath(); };
            inked(ctx, hf, hcF, ink({ rimA: 0.45 }));
            if (!sil) { ctx.strokeStyle = 'rgba(255,230,200,0.16)'; ctx.lineWidth = 2; [-1, 1].forEach(sd => { for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(cx + sd * 3, -62 + k * 2); ctx.bezierCurveTo(cx + sd * (26 + k * 6), -70 + k * 8, cx + sd * (48 - k * 2), -40 + k * 10, cx + sd * (50 - k * 3), -2 + k * 4); ctx.stroke(); } }); }
            if (H === 'long' && !sil) { [-1, 1].forEach(sd => { const fr = () => { ctx.beginPath(); ctx.moveTo(cx + sd * 50, -10); ctx.quadraticCurveTo(cx + sd * 64, 60, cx + sd * 58, 120); ctx.lineTo(cx + sd * 40, 110); ctx.quadraticCurveTo(cx + sd * 46, 40, cx + sd * 40, -10); ctx.closePath(); }; inked(ctx, fr, hc, ink({ rimA: 0.4 })); }); }
        } else if (H === 'short' || H === 'crew' || H === 'grey') {
            const top_ = H === 'crew' ? -82 : -92, col_ = H === 'grey' ? (sil || '#9a948c') : hc;
            const hf = () => { ctx.beginPath(); ctx.moveTo(cx - 52, -4); ctx.bezierCurveTo(cx - 60, top_ - 4, cx + 60, top_ - 8, cx + 52, -4); ctx.bezierCurveTo(cx + 46, -44, cx + 26, -60, cx + 10, -62); ctx.quadraticCurveTo(cx - 20, -52, cx - 40, -56); ctx.quadraticCurveTo(cx - 48, -34, cx - 52, -4); ctx.closePath(); };
            inked(ctx, hf, col_, ink({ rimA: 0.45 }));
            if (!sil) { ctx.strokeStyle = 'rgba(255,230,200,0.14)'; ctx.lineWidth = 2; for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.moveTo(cx - 40 + k * 14, top_ + 10); ctx.quadraticCurveTo(cx - 34 + k * 14, -60, cx - 44 + k * 16, -48); ctx.stroke(); } }
        } else if (H === 'curly' || H === 'perm') {
            const hf = () => { ctx.beginPath(); ctx.moveTo(cx - 56, 20); for (let i = 0; i <= 14; i++) { const a = Math.PI * (1.0 + i / 14), r = 66 + (i % 2) * 8; ctx.quadraticCurveTo(cx + Math.cos(a - 0.08) * (r + 8), -26 + Math.sin(a - 0.08) * (r + 6), cx + Math.cos(a) * r, -26 + Math.sin(a) * r); } ctx.quadraticCurveTo(cx + 44, -30, cx + 36, -48); ctx.quadraticCurveTo(cx, -38, cx - 36, -48); ctx.quadraticCurveTo(cx - 46, -28, cx - 56, 20); ctx.closePath(); };
            inked(ctx, hf, hc, ink({ rimA: 0.45 }));
            if (!sil) { ctx.strokeStyle = 'rgba(255,220,170,0.18)'; ctx.lineWidth = 2; for (let i = 0; i < 11; i++) { const a = Math.PI * (1.08 + i / 11 * 0.84); ctx.beginPath(); ctx.arc(cx + Math.cos(a) * 52, -26 + Math.sin(a) * 50, 8, 0, Math.PI * 1.3); ctx.stroke(); } }
        }
    }
    // accessories on the face
    if (ch.glasses && !sil) { const gy = -4 + (p.pitch || 0) * 4, gx = (p.yaw || 0) * 13 * 0.35; ctx.strokeStyle = ch.glassesCol || '#2a2420'; ctx.lineWidth = 3.2;
        [-1, 1].forEach(s => { ctx.beginPath(); ctx.roundRect(gx + s * 21 - 15, gy - 11, 30, 23, 7); ctx.stroke(); ctx.fillStyle = 'rgba(220,235,255,0.14)'; ctx.fill(); });
        ctx.beginPath(); ctx.moveTo(gx - 6, gy - 2); ctx.quadraticCurveTo(gx, gy - 7, gx + 6, gy - 2); ctx.stroke(); }
    const mask = p.mask ?? ch.mask;
    if (mask && !sil) {
        if (mask === 'resp') {   // half-face respirator with two pink HEPA cartridges (the CDC field kit, 1993)
            const my = 30 + (p.pitch || 0) * 4, mx = (p.yaw || 0) * 6;
            const mk = () => { ctx.beginPath(); ctx.moveTo(mx - 34, my - 22); ctx.quadraticCurveTo(mx, my - 36, mx + 34, my - 22); ctx.quadraticCurveTo(mx + 42, my + 14, mx, my + 30); ctx.quadraticCurveTo(mx - 42, my + 14, mx - 34, my - 22); ctx.closePath(); };
            inked(ctx, mk, '#3a3e46', ink({ lw: lw, rimA: 0.5 }));
            [-1, 1].forEach(s => { const cr = () => { ctx.beginPath(); ctx.ellipse(mx + s * 40, my + 8, 17, 20, s * 0.3, 0, TAU); }; inked(ctx, cr, '#d8708a', ink({ lw: lw, rimA: 0.6 })); ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(mx + s * 40, my + 8, 9, 11, s * 0.3, 0, TAU); ctx.stroke(); });
            ctx.strokeStyle = '#2a2a30'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(mx - 34, my - 14); ctx.lineTo(-54, -2); ctx.moveTo(mx + 34, my - 14); ctx.lineTo(54, -2); ctx.stroke();
        } else {   // surgical mask
            const my = 32, mx = (p.yaw || 0) * 6;
            const mk = () => { ctx.beginPath(); ctx.moveTo(mx - 40, my - 20); ctx.quadraticCurveTo(mx, my - 28, mx + 40, my - 20); ctx.lineTo(mx + 36, my + 18); ctx.quadraticCurveTo(mx, my + 30, mx - 36, my + 18); ctx.closePath(); };
            inked(ctx, mk, mask === 'green' ? '#9ac8b8' : '#b8d0e8', ink({ lw: lw * 0.9, rimA: 0.4 }));
            ctx.strokeStyle = 'rgba(0,0,0,0.2)'; ctx.lineWidth = 2; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(mx - 36, my - 10 + k * 10); ctx.lineTo(mx + 36, my - 10 + k * 10); ctx.stroke(); }
        }
    }
    if (ch.headband && !sil && !hood) { ctx.fillStyle = ch.headband; ctx.strokeStyle = INK; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(cx - 54, -30); ctx.quadraticCurveTo(cx, -62, cx + 54, -30); ctx.lineTo(cx + 52, -16); ctx.quadraticCurveTo(cx, -46, cx - 52, -16); ctx.closePath(); ctx.fill(); ctx.stroke(); }
    // hats
    const hat = p.hat ?? ch.hat;
    if (hat && !hood) {
        const hcol = sil || ch.hatCol || '#c8a878';
        if (hat === 'cowboy') {   // cattleman crease, curled brim, a band
            const tilt = -0.05 + (p.yaw || 0) * 0.05;
            const brim = () => { ctx.beginPath(); ctx.moveTo(cx - 118, -52); ctx.quadraticCurveTo(cx - 110, -78, cx - 70, -64); ctx.quadraticCurveTo(cx, -52, cx + 70, -64); ctx.quadraticCurveTo(cx + 110, -78, cx + 118, -52); ctx.quadraticCurveTo(cx + 60, -32, cx, -34); ctx.quadraticCurveTo(cx - 60, -32, cx - 118, -52); ctx.closePath(); };
            const crown = () => { ctx.beginPath(); ctx.moveTo(cx - 52, -60); ctx.bezierCurveTo(cx - 58, -120, cx - 46, -150, cx - 22, -144); ctx.quadraticCurveTo(cx, -132, cx + 22, -144); ctx.bezierCurveTo(cx + 46, -150, cx + 58, -120, cx + 52, -60); ctx.closePath(); };
            ctx.save(); ctx.rotate(tilt);
            inked(ctx, crown, hcol, ink({ shade: sil ? null : shadeGrad(ctx, L, -60, -150, 60, -50, 0.5), rimA: 0.5 }));
            if (!sil) { ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx, -134); ctx.quadraticCurveTo(cx - 4, -110, cx, -92); ctx.stroke(); ctx.fillStyle = ch.hatBand || '#3a2414'; ctx.fillRect(cx - 53, -78, 106, 14); }
            inked(ctx, brim, hcol, ink({ shade: sil ? null : shadeGrad(ctx, L, -118, -78, 118, -32, 0.5), rimA: 0.55 }));
            ctx.restore();
        } else if (hat === 'cap') {   // ball cap
            const cp = () => { ctx.beginPath(); ctx.moveTo(cx - 54, -40); ctx.bezierCurveTo(cx - 60, -110, cx + 60, -112, cx + 54, -40); ctx.closePath(); };
            const bill = () => { ctx.beginPath(); ctx.moveTo(cx - 50, -44); ctx.quadraticCurveTo(cx + (p.yaw || 0) * 30, -24, cx + 58, -44); ctx.quadraticCurveTo(cx + 70, -36, cx + 40, -30); ctx.quadraticCurveTo(cx, -22, cx - 44, -32); ctx.closePath(); };
            inked(ctx, cp, hcol, ink({ shade: sil ? null : shadeGrad(ctx, L, -60, -110, 60, -40, 0.45) }));
            inked(ctx, bill, sil || ch.billCol || col(mix(hcol, '#000', 0.25)), ink({ rimA: 0.5 }));
            if (!sil && ch.capText) { ctx.fillStyle = ch.capTextCol || '#f0e8d8'; ctx.font = '800 22px Inter'; ctx.textAlign = 'center'; ctx.fillText(ch.capText, cx, -64); }
        } else if (hat === 'scrubcap') {
            const sc = () => { ctx.beginPath(); ctx.moveTo(cx - 56, -24); ctx.bezierCurveTo(cx - 64, -114, cx + 64, -114, cx + 56, -24); ctx.quadraticCurveTo(cx, -44, cx - 56, -24); ctx.closePath(); };
            inked(ctx, sc, sil || ch.capCol || '#7ab0c8', ink({ shade: sil ? null : shadeGrad(ctx, L, -64, -114, 64, -24, 0.4) }));
        }
    }
    ctx.restore();
}

// ---------------------------------------------------------------- props in hand (hand space: wrist at 0, hand along +x)
function hvProp(ctx, prop, side, p, ch) {
    ctx.save();
    const up = () => { const m = ctx.getTransform(); const det = m.a * m.d - m.b * m.c; ctx.rotate(-Math.atan2(m.b, m.a) * (det < 0 ? -1 : 1)); };
    if (prop === 'broom') {   // held across the body: a long handle through the fist, straw head at the far end
        ctx.rotate(side * 0.2); const L_ = 420;
        ctx.strokeStyle = INK; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(30, -L_ * 0.35); ctx.lineTo(30, L_ * 0.65); ctx.stroke(); ctx.strokeStyle = '#b08a52'; ctx.lineWidth = 8; ctx.stroke();
        const hd = () => { ctx.beginPath(); ctx.moveTo(10, L_ * 0.62); ctx.lineTo(50, L_ * 0.62); ctx.lineTo(90, L_ * 0.62 + 110); ctx.lineTo(-30, L_ * 0.62 + 110); ctx.closePath(); };
        inked(ctx, hd, '#d8b060', { lw: 2.4 }); ctx.strokeStyle = 'rgba(120,80,30,0.6)'; ctx.lineWidth = 2; for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.moveTo(18 + i * 4, L_ * 0.64); ctx.lineTo(-24 + i * 14, L_ * 0.62 + 108); ctx.stroke(); }
        ctx.fillStyle = '#a03a2a'; ctx.fillRect(8, L_ * 0.62 + 10, 46, 8);
    } else if (prop === 'clipboard') {
        up(); ctx.translate(30, -10);
        const cb = () => { ctx.beginPath(); ctx.rect(-50, -70, 100, 134); }; inked(ctx, cb, '#9a7448', { lw: 2.4 });
        ctx.fillStyle = '#f4f2ea'; ctx.fillRect(-42, -56, 84, 112); ctx.fillStyle = '#9aa0a8'; ctx.fillRect(-18, -76, 36, 14);
        ctx.strokeStyle = 'rgba(40,40,60,0.5)'; ctx.lineWidth = 2; for (let i = 0; i < 8; i++) { ctx.beginPath(); ctx.moveTo(-34, -40 + i * 12); ctx.lineTo(-34 + 50 + (i * 13) % 20, -40 + i * 12); ctx.stroke(); }
    } else if (prop === 'xray') {   // a chest film held up to the light
        up(); ctx.translate(60, -110);
        ctx.fillStyle = 'rgba(20,26,34,0.92)'; ctx.fillRect(-90, -110, 180, 220); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.strokeRect(-90, -110, 180, 220);
        hvXrayLungs(ctx, 0, 0, 0.5, p.xrayFill ?? 0.9, p.t || 0);
    } else if (prop === 'trap') {   // Sherman live trap: a folded aluminium box
        up(); ctx.translate(40, 10);
        const tb = () => { ctx.beginPath(); ctx.rect(-70, -24, 140, 48); }; inked(ctx, tb, '#c8ccd0', { lw: 2.4, rim: '#ffffff', rimA: 0.5, rimDx: 2, rimDy: -2 });
        ctx.strokeStyle = 'rgba(60,70,80,0.6)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-70, -6); ctx.lineTo(70, -6); ctx.stroke(); ctx.fillStyle = '#20242a'; ctx.fillRect(56, -20, 10, 40);
    } else if (prop === 'flashlight') {
        ctx.translate(26, 0); const fl = () => { ctx.beginPath(); ctx.rect(0, -10, 70, 20); ctx.rect(66, -16, 18, 32); }; inked(ctx, fl, '#2a2c30', { lw: 2.2 });
        ctx.fillStyle = '#fff6d0'; ctx.fillRect(82, -13, 4, 26);
    } else if (prop === 'cup') {   // a glass of water
        up(); ctx.translate(36, -30);
        ctx.fillStyle = 'rgba(200,225,240,0.35)'; ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-22, -40); ctx.lineTo(22, -40); ctx.lineTo(18, 34); ctx.lineTo(-18, 34); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = 'rgba(120,170,210,0.45)'; ctx.fillRect(-19, -6 + (p.cupSlosh || 0), 38, 38);
    } else if (prop === 'thermo') {   // glass thermometer
        up(); ctx.rotate(-0.6); ctx.translate(30, -20); ctx.fillStyle = 'rgba(230,240,250,0.9)'; ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.roundRect(-4, -60, 8, 74, 4); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#c8202a'; ctx.fillRect(-1.5, -44, 3, 54); ellipse(ctx, 0, 12, 4, 4); ctx.fill();
    } else if (prop === 'tube') {   // a test tube / sample vial
        up(); ctx.translate(34, -40); ctx.fillStyle = 'rgba(220,235,245,0.6)'; ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.roundRect(-8, -44, 16, 84, 8); ctx.fill(); ctx.stroke(); ctx.fillStyle = 'rgba(190,40,50,0.8)'; ctx.fillRect(-7, 4, 14, 30); ctx.fillStyle = '#e8b02a'; ctx.fillRect(-10, -50, 20, 10);
    } else if (prop === 'keys') {
        ctx.translate(28, 6); ctx.fillStyle = '#c8c8c0'; ctx.strokeStyle = INK; ctx.lineWidth = 1.2; ellipse(ctx, 0, 0, 9, 9); ctx.stroke(); ctx.fillRect(4, 4, 22, 5); ctx.fillRect(2, 8, 5, 22);
    }
    ctx.restore();
}

// ---------------------------------------------------------------- chest X-ray (used by props, the lightbox and the hook)
// fill 0 = clear black lungs, 1 = "white-out" (fluid filling both lungs from the bases up)
function hvXrayLungs(ctx, x, y, s, fill, t, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    // ribs + spine + clavicles in pale grey (behind), lungs dark, heart shadow, then the fluid opacity
    const lung = sd => { ctx.beginPath(); ctx.moveTo(sd * 22, -150); ctx.bezierCurveTo(sd * 70, -170, sd * 140, -110, sd * 150, 20); ctx.bezierCurveTo(sd * 152, 110, sd * 130, 170, sd * 110, 176); ctx.quadraticCurveTo(sd * 60, 150, sd * 26, 170); ctx.bezierCurveTo(sd * (sd > 0 ? 70 : 20), 60, sd * 30, -60, sd * 22, -150); ctx.closePath(); };
    ctx.fillStyle = 'rgba(8,10,14,0.95)'; [-1, 1].forEach(sd => { lung(sd); ctx.fill(); });
    // fluid: a soft white haze rising from the base of each lung (and fluffy blotches = "bat-wing" edema)
    if (fill > 0.01) [-1, 1].forEach(sd => { ctx.save(); lung(sd); ctx.clip(); const lvl = lerp(190, -180, fill);
        const g = ctx.createLinearGradient(0, lvl - 60, 0, lvl + 40); g.addColorStop(0, 'rgba(220,230,240,0)'); g.addColorStop(1, `rgba(220,230,240,${0.85})`); ctx.fillStyle = g; ctx.fillRect(-200, lvl - 60, 400, 400);
        const r = rngFrom(sd > 0 ? 5 : 9); for (let i = 0; i < 26; i++) { const bx = sd * (30 + r() * 110), by = lvl + r() * 200 - 40, br = 16 + r() * 22; ctx.fillStyle = `rgba(230,236,244,${0.25 + 0.3 * fill})`; ellipse(ctx, bx, by, br, br * 0.8); ctx.fill(); }
        ctx.restore(); });
    ctx.strokeStyle = 'rgba(220,226,232,0.55)'; ctx.lineWidth = 7; ctx.lineCap = 'round';
    for (let i = 0; i < 9; i++) { const yy = -140 + i * 36; [-1, 1].forEach(sd => { ctx.beginPath(); ctx.moveTo(sd * 14, yy); ctx.bezierCurveTo(sd * 90, yy - 34, sd * 156, yy + 6, sd * (150 - i * 3), yy + 50); ctx.stroke(); }); }
    ctx.fillStyle = 'rgba(220,226,232,0.6)'; for (let i = 0; i < 11; i++) ctx.fillRect(-11, -180 + i * 34, 22, 26);
    ctx.strokeStyle = 'rgba(230,236,242,0.7)'; ctx.lineWidth = 10; [-1, 1].forEach(sd => { ctx.beginPath(); ctx.moveTo(sd * 14, -176); ctx.quadraticCurveTo(sd * 80, -196, sd * 150, -170); ctx.stroke(); });
    ctx.fillStyle = 'rgba(200,210,220,0.45)'; ctx.beginPath(); ctx.ellipse(28, 90, 70, 60, -0.4, 0, TAU); ctx.fill();   // heart shadow
    ctx.restore();
}

// hand shapes that read well at small sizes: fingers together, gently curled (no fans)
const HV_HANG = { curl: [0.35, 0.42, 0.48, 0.52, 0.5], spread: 0.0 };
const HV_SOFT = { curl: [0.2, 0.25, 0.3, 0.34, 0.3], spread: 0.02 };
