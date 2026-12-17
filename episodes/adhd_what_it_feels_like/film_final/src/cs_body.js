// ============================================================================
// COTARD SYNDROME · bodies: the bust under the cs_face head, and the hand seen from the back.
//   csBust(ctx, x, y, s, P, o): shoulders, chest and upper arms in the face rig's units (eye line y = 0, chin ~162,
//   the neck base ~235). Outfits: 'knit' (Elise: cream cable knit, rolled crew neck), 'coat' (Elise outside: dusty-blue
//   wool coat, notched lapels, a cream scarf), 'cardigan' (Mom: terracotta cardigan over a cream blouse),
//   'labcoat' (the doctor: white coat, pale-blue shirt, navy tie). o = { outfit, twist (-1..1), breath, shrugL/R,
//   Lt (light rig), ghost (0..1), alpha }.
//   csFig(ctx, x, y, s, P, ex, Lt, t, o): bust + head in one call (the head turns, the torso follows by o.twist).
//   csHandBack(ctx, o): the dorsal hand (ported from the Alzheimer's V2 az_hand rig), fingers toward -y.
// ============================================================================
'use strict';
const CS_OUTFIT = {
    knit:     { c: '#e9dcc4', hi: '#fff6e6', d: '#a8967a', neck: 'roll' },
    coat:     { c: '#6c869c', hi: '#a6bccc', d: '#34485a', neck: 'scarf', scarf: '#efe4cf' },
    cardigan: { c: '#b4643e', hi: '#e09a6c', d: '#6a3220', neck: 'vee', under: '#f2e6d2' },
    labcoat:  { c: '#f2f2ee', hi: '#ffffff', d: '#a4aab2', neck: 'tie', under: '#bcd2e6', tie: '#24304e' },
};
function csBustPts(P, o) {
    const fem = !!P.female, sw = (fem ? 246 : 280) * (P.bodyW || 1), tw = o.twist || 0, br = o.breath || 0;
    const cx = tw * 34, up = sd => ((sd < 0 ? o.shrugL : o.shrugR) || 0) * 40 + br * 5;
    const k = sd => (sd * tw > 0 ? 1 - 0.22 * Math.abs(tw) : 1 + 0.06 * Math.abs(tw)), noArm = sd => !!(sd < 0 ? o.noArmL : o.noArmR);
    const side = sd => ({
        nk: [cx * 0.6 + sd * (fem ? 48 : 60), 196 - up(sd) * 0.2],
        trap: [cx + sd * k(sd) * sw * 0.6, 250 - up(sd) * 0.8],
        sh: [cx + sd * k(sd) * sw * 0.97, 296 - up(sd)],
        // V2: a side whose arm is drawn by the arm rig (csArm) has no hanging sleeve in the silhouette: the torso side only
        delt: [cx + sd * k(sd) * (noArm(sd) ? sw - 6 : sw + 18), 400 - up(sd) * 0.6],
        a1: [cx + sd * k(sd) * (noArm(sd) ? sw - 58 : sw + 16), 720],
        a2: [cx + sd * k(sd) * (noArm(sd) ? sw - 54 : sw + 4), 1160],
        pit: [cx + sd * k(sd) * (sw - 46), 520],
    });
    return { L: side(-1), R: side(1), sw, cx, fem };
}
function csBustPath(ctx, G, bottom = 1500) {
    const { L, R } = G; ctx.beginPath(); ctx.moveTo(L.nk[0], L.nk[1]);
    const half = (S, sd, rev) => {
        const seq = [
            () => ctx.bezierCurveTo(S.nk[0] - sd * 8, S.nk[1] + 40, S.trap[0] + sd * -60, S.trap[1] - 18, S.trap[0], S.trap[1]),
            () => ctx.bezierCurveTo(S.trap[0] + sd * 50, S.trap[1] + 12, S.sh[0] - sd * 40, S.sh[1] - 12, S.sh[0], S.sh[1]),
            () => ctx.bezierCurveTo(S.sh[0] + sd * 34, S.sh[1] + 10, S.delt[0], S.delt[1] - 60, S.delt[0], S.delt[1]),
            () => ctx.bezierCurveTo(S.delt[0], S.delt[1] + 110, S.a1[0], S.a1[1] - 140, S.a1[0], S.a1[1]),
            () => ctx.bezierCurveTo(S.a1[0], S.a1[1] + 160, S.a2[0], S.a2[1] - 160, S.a2[0], S.a2[1]),
            () => ctx.lineTo(S.a2[0], bottom)];
        seq.forEach(f => f());
    };
    half(L, -1);
    ctx.lineTo(R.a2[0], bottom); ctx.lineTo(R.a2[0], R.a2[1]);
    ctx.bezierCurveTo(R.a2[0], R.a2[1] - 160, R.a1[0], R.a1[1] + 160, R.a1[0], R.a1[1]);
    ctx.bezierCurveTo(R.a1[0], R.a1[1] - 140, R.delt[0], R.delt[1] + 110, R.delt[0], R.delt[1]);
    ctx.bezierCurveTo(R.delt[0], R.delt[1] - 60, R.sh[0] + 34, R.sh[1] + 10, R.sh[0], R.sh[1]);
    ctx.bezierCurveTo(R.sh[0] - 40, R.sh[1] - 12, R.trap[0] + 50, R.trap[1] + 12, R.trap[0], R.trap[1]);
    ctx.bezierCurveTo(R.trap[0] - 60, R.trap[1] - 18, R.nk[0] + 8, R.nk[1] + 40, R.nk[0], R.nk[1]);
    ctx.closePath();
}
function csOutCols(O, g) { return { c: csGhostCol(O.c, g), hi: csGhostCol(O.hi, g), d: csGhostCol(O.d, g), under: O.under && csGhostCol(O.under, g), scarf: O.scarf && csGhostCol(O.scarf, g), tie: O.tie && csGhostCol(O.tie, g) }; }
function csBust(ctx, x, y, s, P, o = {}) {
    const O = CS_OUTFIT[o.outfit || 'knit'], g = clamp(o.ghost || 0), C = csOutCols(O, g), Lt = o.Lt || CS_LT.sun, lx = Lt.x;
    const G = csBustPts(P, o), { L, R, sw, cx } = G;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    // body: ink, fill (form-lit from the key side), shading inside
    csBustPath(ctx, G); ctx.strokeStyle = CS_INK; ctx.lineWidth = 6; ctx.stroke();
    ctx.fillStyle = lgr(ctx, cx - sw - 20, 0, cx + sw + 20, 0, lx > 0 ? [[0, C.d], [0.3, csMix(C.c, C.d, 0.3)], [0.62, C.c], [1, C.hi]] : [[0, C.hi], [0.38, C.c], [0.7, csMix(C.c, C.d, 0.3)], [1, C.d]]);
    ctx.fill();
    ctx.save(); ctx.clip();
    // light falls off down the body; ambient from below
    ctx.fillStyle = lgr(ctx, 0, 300, 0, 1300, [[0, 'rgba(0,0,0,0)'], [1, csA(Lt.amb, 0.6)]]); ctx.fillRect(-800, 200, 1600, 1400);
    // the arms read against the chest: a shade line from the armpit down each side
    for (const S of [L, R]) { const sd = Math.sign(S.sh[0] - cx) || 1;
        ctx.strokeStyle = csA(C.d, 0.55); ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(S.pit[0] + sd * 6, S.pit[1] - 60); ctx.bezierCurveTo(S.pit[0], S.pit[1] + 80, S.pit[0] - sd * 6, S.pit[1] + 300, S.pit[0] + sd * 4, 1500); ctx.stroke();
        ctx.strokeStyle = csA(C.hi, 0.18); ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(S.pit[0] + sd * 18, S.pit[1] - 40); ctx.bezierCurveTo(S.pit[0] + sd * 14, S.pit[1] + 80, S.pit[0] + sd * 8, S.pit[1] + 300, S.pit[0] + sd * 14, 1500); ctx.stroke(); }
    // under the jaw/neck: a contact shadow on the chest
    ctx.fillStyle = rgr(ctx, cx * 0.6, 210, 10, 180, [[0, csA(C.d, 0.55)], [1, csA(C.d, 0)]]); ellipse(ctx, cx * 0.6, 222, 190, 90); ctx.fill();
    const out = o.outfit || 'knit', r = rngFrom((P.seed || 1) * 7 + 3);
    ctx.save(); ctx.translate(0, -40);
    if (out === 'knit') {
        // cable knit: two braided cables down the front, ribbed texture, soft folds at the arms
        for (const sd of [-1, 1]) { const bx = cx + sd * 92;
            for (let yy = 330; yy < 1500; yy += 46) { ctx.strokeStyle = csA(C.d, 0.32); ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(bx - 22, yy); ctx.bezierCurveTo(bx - 22, yy + 20, bx + 22, yy + 26, bx + 22, yy + 46); ctx.stroke(); ctx.beginPath(); ctx.moveTo(bx + 22, yy); ctx.bezierCurveTo(bx + 22, yy + 16, bx + 8, yy + 22, bx + 2, yy + 26); ctx.stroke();
                ctx.strokeStyle = csA(C.hi, 0.35); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(bx - 18, yy + 4); ctx.bezierCurveTo(bx - 18, yy + 20, bx + 18, yy + 24, bx + 18, yy + 40); ctx.stroke(); }
            ctx.strokeStyle = csA(C.d, 0.25); ctx.lineWidth = 3; for (const dx of [-36, 36]) { ctx.beginPath(); ctx.moveTo(bx + dx, 330); ctx.lineTo(bx + dx, 1500); ctx.stroke(); } }
        ctx.strokeStyle = csA(C.d, 0.12); ctx.lineWidth = 2; for (let xx = -320; xx < 320; xx += 12) { if (Math.abs(Math.abs(xx - cx) - 92) < 44) continue; ctx.beginPath(); ctx.moveTo(cx + xx, 330); ctx.lineTo(cx + xx + 4, 1500); ctx.stroke(); }
    } else if (out === 'coat') {
        // notched lapels, a seam, two buttons
        for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(cx + sd * 70, 250); ctx.lineTo(cx + sd * 150, 340); ctx.lineTo(cx + sd * 120, 360); ctx.lineTo(cx + sd * 150, 420); ctx.lineTo(cx + sd * 10, 760); ctx.lineTo(cx + sd * 4, 300); ctx.closePath();
            ctx.fillStyle = csMix(C.c, C.hi, lx * sd > 0 ? 0.25 : 0); ctx.fill(); ctx.strokeStyle = csA(CS_INK, 0.7); ctx.lineWidth = 3.5; ctx.stroke();
            ctx.strokeStyle = csA(C.d, 0.5); ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(cx + sd * 150, 420); ctx.lineTo(cx + sd * 14, 760); ctx.stroke(); }
        for (const yy of [820, 1020]) { ctx.fillStyle = csMix(C.d, '#000000', 0.3); ellipse(ctx, cx + 16, yy, 13, 13); ctx.fill(); ctx.fillStyle = csA(C.hi, 0.5); ellipse(ctx, cx + 12, yy - 4, 4, 4); ctx.fill(); }
        ctx.strokeStyle = csA(C.d, 0.4); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx + 4, 760); ctx.lineTo(cx + 2, 1500); ctx.stroke();
        // wool speckle
        for (let i = 0; i < 260; i++) { ctx.fillStyle = r() < 0.5 ? csA(C.hi, 0.12) : csA(C.d, 0.14); ctx.fillRect(cx - 300 + r() * 600, 260 + r() * 1200, 2, 2); }
    } else if (out === 'cardigan') {
        // the blouse in the V, then the cardigan's front edges with buttons
        ctx.beginPath(); ctx.moveTo(cx - 64, 236); ctx.lineTo(cx + 64, 236); ctx.lineTo(cx + 40, 640); ctx.lineTo(cx - 40, 640); ctx.closePath();
        ctx.fillStyle = lgr(ctx, cx - 60, 0, cx + 60, 0, [[0, csMix(C.under, '#000000', 0.12)], [1, C.under]]); ctx.fill();
        ctx.fillStyle = csA(C.d, 0.25); ctx.beginPath(); ctx.moveTo(cx - 64, 236); ctx.quadraticCurveTo(cx, 300, cx + 64, 236); ctx.lineTo(cx + 64, 250); ctx.quadraticCurveTo(cx, 320, cx - 64, 250); ctx.fill();
        for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(cx + sd * 66, 228); ctx.lineTo(cx + sd * 6, 640); ctx.lineTo(cx + sd * 6, 1500); ctx.lineTo(cx + sd * 40, 1500); ctx.lineTo(cx + sd * 40, 640); ctx.lineTo(cx + sd * 100, 236); ctx.closePath();
            ctx.fillStyle = csMix(C.c, C.d, 0.15); ctx.fill(); ctx.strokeStyle = csA(CS_INK, 0.7); ctx.lineWidth = 3.2; ctx.stroke();
            ctx.strokeStyle = csA(C.hi, 0.3); ctx.lineWidth = 2; for (let yy = 260; yy < 1500; yy += 14) { const u = clamp((yy - 228) / 412); ctx.beginPath(); ctx.moveTo(lerp(cx + sd * 66, cx + sd * 6, u), yy); ctx.lineTo(lerp(cx + sd * 100, cx + sd * 40, u), yy); ctx.stroke(); } }
        for (const yy of [700, 860, 1020]) { ctx.fillStyle = csGhostCol('#ecdcc0', g); ellipse(ctx, cx - 24, yy, 11, 11); ctx.fill(); ctx.strokeStyle = csA(CS_INK, 0.5); ctx.lineWidth = 2; ctx.stroke(); }
        ctx.strokeStyle = csA(C.d, 0.14); ctx.lineWidth = 2; for (let yy = 280; yy < 1500; yy += 10) { ctx.beginPath(); ctx.moveTo(cx - 340, yy); ctx.lineTo(cx + 340, yy + 3); ctx.stroke(); }
    } else if (out === 'hoodie') { adHoodieBust(ctx, G, C, Lt, cx, o);
    } else if (out === 'labcoat') {
        ctx.beginPath(); ctx.moveTo(cx - 80, 230); ctx.lineTo(cx + 80, 230); ctx.lineTo(cx + 50, 700); ctx.lineTo(cx - 50, 700); ctx.closePath(); ctx.fillStyle = C.under; ctx.fill();
        // shirt collar points and the tie
        for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(cx + sd * 66, 222); ctx.lineTo(cx + sd * 6, 300); ctx.lineTo(cx + sd * 40, 330); ctx.lineTo(cx + sd * 86, 250); ctx.closePath(); ctx.fillStyle = csMix(C.under, '#ffffff', 0.35); ctx.fill(); ctx.strokeStyle = csA(CS_INK, 0.6); ctx.lineWidth = 2.6; ctx.stroke(); }
        ctx.beginPath(); ctx.moveTo(cx - 16, 296); ctx.lineTo(cx + 16, 296); ctx.lineTo(cx + 24, 330); ctx.lineTo(cx + 40, 700); ctx.lineTo(cx - 40, 700); ctx.lineTo(cx - 24, 330); ctx.closePath();
        ctx.fillStyle = lgr(ctx, cx - 40, 0, cx + 40, 0, [[0, csMix(C.tie, '#000000', 0.3)], [0.5, C.tie], [1, csMix(C.tie, '#ffffff', 0.15)]]); ctx.fill(); ctx.strokeStyle = csA(CS_INK, 0.7); ctx.lineWidth = 2.5; ctx.stroke();
        ctx.strokeStyle = csA('#ffffff', 0.12); ctx.lineWidth = 3; for (let k = 0; k < 8; k++) { ctx.beginPath(); ctx.moveTo(cx - 30, 360 + k * 44); ctx.lineTo(cx + 30, 340 + k * 44); ctx.stroke(); }
        ctx.fillStyle = csMix(C.tie, '#000000', 0.2); ctx.beginPath(); ctx.moveTo(cx - 18, 292); ctx.lineTo(cx + 18, 292); ctx.lineTo(cx + 12, 324); ctx.lineTo(cx - 12, 324); ctx.closePath(); ctx.fill();
        // the coat's lapels
        for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(cx + sd * 84, 236); ctx.lineTo(cx + sd * 164, 330); ctx.lineTo(cx + sd * 136, 352); ctx.lineTo(cx + sd * 170, 420); ctx.lineTo(cx + sd * 56, 760); ctx.lineTo(cx + sd * 56, 1500); ctx.lineTo(cx + sd * 330, 1500); ctx.lineTo(cx + sd * 330, 236); ctx.closePath();
            ctx.fillStyle = lgr(ctx, cx, 0, cx + sd * 300, 0, [[0, C.c], [1, csMix(C.c, C.d, lx * sd > 0 ? 0.1 : 0.45)]]); ctx.fill();
            ctx.strokeStyle = csA(CS_INK, 0.55); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx + sd * 84, 236); ctx.lineTo(cx + sd * 164, 330); ctx.lineTo(cx + sd * 136, 352); ctx.lineTo(cx + sd * 170, 420); ctx.lineTo(cx + sd * 56, 760); ctx.lineTo(cx + sd * 56, 1500); ctx.stroke();
            ctx.strokeStyle = csA(C.d, 0.4); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(cx + sd * 170, 420); ctx.lineTo(cx + sd * 60, 740); ctx.stroke(); }
        // a pen in the breast pocket
        ctx.strokeStyle = csA(C.d, 0.6); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx + 150, 620); ctx.lineTo(cx + 250, 620); ctx.stroke();
        ctx.fillStyle = csGhostCol('#30384a', g); ctx.fillRect(cx + 200, 560, 12, 70); ctx.fillStyle = csGhostCol('#c8c8c8', g); ctx.fillRect(cx + 200, 556, 12, 10);
    }
    ctx.restore();
    // rim light on the shoulder facing the key
    { const S = lx > 0 ? R : L; ctx.strokeStyle = csA(Lt.rim, 0.45 * Lt.rimK); ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(S.trap[0], S.trap[1] + 4); ctx.bezierCurveTo(S.trap[0] + Math.sign(S.trap[0] - cx) * 50, S.trap[1] + 16, S.sh[0] - Math.sign(S.sh[0] - cx) * 40, S.sh[1] - 6, S.sh[0], S.sh[1] + 6); ctx.bezierCurveTo(S.sh[0] + Math.sign(S.sh[0] - cx) * 30, S.sh[1] + 16, S.delt[0] - Math.sign(S.delt[0] - cx) * 6, S.delt[1] - 50, S.delt[0] - Math.sign(S.delt[0] - cx) * 6, S.delt[1] + 40); ctx.stroke(); }
    ctx.restore();
    // neckline on top (over the neck of the head rig, which is drawn after: the collar is redrawn by csCollar)
    ctx.restore();
    return G;
}
// the collar/neckline drawn after the head (it overlaps the neck)
function csCollar(ctx, x, y, s, P, o = {}) {
    const O = CS_OUTFIT[o.outfit || 'knit'], g = clamp(o.ghost || 0), C = csOutCols(O, g), G = csBustPts(P, o), cx = G.cx * 0.6, Lt = o.Lt || CS_LT.sun;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.translate(0, -38); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    if (O.neck === 'roll') {
        const arc = () => { ctx.beginPath(); ctx.moveTo(cx - 92, 214); ctx.bezierCurveTo(cx - 80, 290, cx + 80, 290, cx + 92, 214); };
        arc(); ctx.strokeStyle = CS_INK; ctx.lineWidth = 46; ctx.stroke(); arc(); ctx.strokeStyle = lgr(ctx, cx - 90, 0, cx + 90, 0, Lt.x > 0 ? [[0, C.d], [0.6, C.c], [1, C.hi]] : [[0, C.hi], [0.4, C.c], [1, C.d]]); ctx.lineWidth = 40; ctx.stroke();
        ctx.strokeStyle = csA(C.d, 0.45); ctx.lineWidth = 2.5; for (let k = -11; k <= 11; k++) { const u = (k + 11) / 22, bx = (1 - u) ** 3 * (cx - 92) + 3 * (1 - u) ** 2 * u * (cx - 80) + 3 * (1 - u) * u * u * (cx + 80) + u ** 3 * (cx + 92), by = (1 - u) ** 3 * 214 + 3 * (1 - u) ** 2 * u * 290 + 3 * (1 - u) * u * u * 290 + u ** 3 * 214; ctx.beginPath(); ctx.moveTo(bx, by - 16); ctx.lineTo(bx, by + 16); ctx.stroke(); }
    } else if (O.neck === 'hood') { adHoodCollar(ctx, G, C, Lt, cx, o);
    } else if (O.neck === 'scarf') {
        const c = C.scarf, sh = lgr(ctx, cx - 130, 0, cx + 130, 0, Lt.x > 0 ? [[0, csMix(c, '#000000', 0.3)], [0.55, c], [1, csMix(c, '#ffffff', 0.35)]] : [[0, csMix(c, '#ffffff', 0.35)], [0.45, c], [1, csMix(c, '#000000', 0.3)]]);
        const blob = (f) => { ctx.beginPath(); f(); ctx.closePath(); ctx.strokeStyle = CS_INK; ctx.lineWidth = 5; ctx.stroke(); ctx.fillStyle = sh; ctx.fill(); };
        // the two hanging ends (behind the wrap)
        blob(() => { ctx.moveTo(cx - 10, 300); ctx.bezierCurveTo(cx - 40, 420, cx - 60, 560, cx - 50, 680); ctx.lineTo(cx + 30, 690); ctx.bezierCurveTo(cx + 30, 560, cx + 40, 420, cx + 50, 300); });
        blob(() => { ctx.moveTo(cx + 30, 300); ctx.bezierCurveTo(cx + 50, 420, cx + 90, 520, cx + 100, 620); ctx.lineTo(cx + 170, 600); ctx.bezierCurveTo(cx + 150, 480, cx + 110, 380, cx + 100, 290); });
        ctx.strokeStyle = csA(csMix(c, '#000000', 0.45), 0.35); ctx.lineWidth = 2.5; for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.moveTo(cx - 38 + k * 14, 690); ctx.lineTo(cx - 40 + k * 14, 700); ctx.stroke(); }
        // the wrap: two soft rolls around the neck
        blob(() => { ctx.moveTo(cx - 118, 196); ctx.bezierCurveTo(cx - 140, 270, cx - 60, 316, cx + 10, 314); ctx.bezierCurveTo(cx + 90, 312, cx + 146, 266, cx + 120, 196); ctx.bezierCurveTo(cx + 60, 236, cx - 60, 236, cx - 118, 196); });
        blob(() => { ctx.moveTo(cx - 104, 250); ctx.bezierCurveTo(cx - 110, 320, cx - 30, 350, cx + 30, 344); ctx.bezierCurveTo(cx + 96, 336, cx + 130, 300, cx + 116, 250); ctx.bezierCurveTo(cx + 50, 300, cx - 40, 300, cx - 104, 250); });
        ctx.strokeStyle = csA(csMix(c, '#000000', 0.45), 0.3); ctx.lineWidth = 3; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(cx - 96 + k * 30, 236 + k * 8); ctx.quadraticCurveTo(cx - 40 + k * 30, 290, cx + 10 + k * 26, 300 - k * 4); ctx.stroke(); }
    } else if (O.neck === 'tie') {
        // V2: the coat's upper front over the base of the neck (the neck flares out wider than the shirt: without
        // this, skin showed between the collar points and the lapels), with the jaw's soft shadow
        ctx.save(); ctx.translate(0, 38); csBustPath(ctx, G); ctx.translate(0, -38); ctx.clip();   // stay inside the body outline
        for (const sd of [-1, 1]) {
            ctx.beginPath(); ctx.moveTo(cx + sd * 60, 196); ctx.lineTo(cx + sd * 150, 196); ctx.lineTo(cx + sd * 150, 274); ctx.lineTo(cx + sd * 84, 274);
            ctx.lineTo(cx + sd * 164, 368); ctx.lineTo(cx + sd * 40, 368); ctx.closePath();
            ctx.fillStyle = lgr(ctx, cx, 0, cx + sd * 300, 0, [[0, C.c], [1, csMix(C.c, C.d, Lt.x * sd > 0 ? 0.1 : 0.45)]]); ctx.fill();
            ctx.save(); ctx.clip(); ctx.fillStyle = rgr(ctx, cx, 230, 10, 170, [[0, csA(C.d, 0.5)], [1, csA(C.d, 0)]]); ctx.fillRect(cx - 200, 180, 400, 220); ctx.restore();
            ctx.strokeStyle = csA(CS_INK, 0.55); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx + sd * 84, 274); ctx.lineTo(cx + sd * 164, 368); ctx.stroke();
        }
        ctx.restore();
        // the shirt collar band round the neck, its two points and the knot (over the neck)
        const u = C.under;
        ctx.beginPath(); ctx.moveTo(cx - 92, 226); ctx.lineTo(cx + 92, 226); ctx.lineTo(cx + 46, 330); ctx.lineTo(cx - 46, 330); ctx.closePath(); ctx.fillStyle = u; ctx.fill();
        ctx.beginPath(); ctx.moveTo(cx - 74, 200); ctx.bezierCurveTo(cx - 70, 246, cx + 70, 246, cx + 74, 200); ctx.lineTo(cx + 78, 226); ctx.bezierCurveTo(cx + 70, 272, cx - 70, 272, cx - 78, 226); ctx.closePath();
        ctx.fillStyle = csMix(u, '#ffffff', 0.3); ctx.fill(); ctx.strokeStyle = csA(CS_INK, 0.7); ctx.lineWidth = 3; ctx.stroke();
        for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(cx + sd * 72, 214); ctx.lineTo(cx + sd * 8, 262); ctx.lineTo(cx + sd * 40, 318); ctx.lineTo(cx + sd * 96, 246); ctx.closePath(); ctx.fillStyle = csMix(u, '#ffffff', 0.45); ctx.fill(); ctx.strokeStyle = csA(CS_INK, 0.7); ctx.lineWidth = 2.6; ctx.stroke(); }
        ctx.fillStyle = csMix(C.tie, '#000000', 0.15); ctx.beginPath(); ctx.moveTo(cx - 20, 258); ctx.lineTo(cx + 20, 258); ctx.lineTo(cx + 13, 296); ctx.lineTo(cx - 13, 296); ctx.closePath(); ctx.fill(); ctx.strokeStyle = csA(CS_INK, 0.7); ctx.lineWidth = 2.4; ctx.stroke();
    } else if (O.neck === 'vee') {
        // V3: the neck tucks into the clothes. The pearls sit at the base of the throat; the blouse's soft scoop neckline
        // closes over the neck's base, and the cardigan's knit front bands rise a little round the sides of the neck. All of
        // it is laid on the bust's own V (bust cx; the bust draws its outfit at y - 40, so collar y = outfit y - 2), so it continues the bust's edges exactly.
        if (P.pearl) { ctx.strokeStyle = csGhostCol('#ece6dc', g); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx - 47, 206); ctx.quadraticCurveTo(cx, 300, cx + 47, 206); ctx.stroke();
            ctx.fillStyle = rgr(ctx, cx - 2, 252, 1, 9, [[0, '#ffffff'], [0.5, csGhostCol('#ece6dc', g)], [1, csGhostCol('#a89c90', g)]]); ellipse(ctx, cx, 254, 7.5, 7.5); ctx.fill(); }
        const u = C.under, bc = G.cx, inX = y => 66 - 60 * (y - 226) / 412, outX = y => 100 - 60 * (y - 234) / 404;
        // the blouse: a scoop whose edge dips to ~286 in the middle, its sides on the cardigan's inner edges
        const scoop = () => { ctx.moveTo(bc - 70, 254); ctx.quadraticCurveTo(bc, 318, bc + 70, 254); };
        ctx.beginPath(); scoop(); ctx.lineTo(bc + inX(340), 340); ctx.lineTo(bc - inX(340), 340); ctx.closePath();
        ctx.fillStyle = lgr(ctx, bc - 70, 0, bc + 70, 0, Lt.x > 0 ? [[0, csMix(u, '#000000', 0.12)], [1, u]] : [[0, u], [1, csMix(u, '#000000', 0.12)]]); ctx.fill();
        ctx.save(); ctx.clip();
        ctx.strokeStyle = csA(C.d, 0.14); ctx.lineWidth = 2; for (let yy = 288; yy < 345; yy += 10) { ctx.beginPath(); ctx.moveTo(bc - 340, yy); ctx.lineTo(bc + 340, yy + 3); ctx.stroke(); }
        ctx.strokeStyle = csA(csMix(u, '#000000', 0.4), 0.45); ctx.lineWidth = 7; ctx.filter = 'blur(2px)'; ctx.beginPath(); ctx.moveTo(bc - 70, 260); ctx.quadraticCurveTo(bc, 324, bc + 70, 260); ctx.stroke(); ctx.restore();
        ctx.strokeStyle = csA(CS_INK, 0.6); ctx.lineWidth = 2.8; ctx.beginPath(); scoop(); ctx.stroke();
        // the cardigan's front bands, continued up from the bust's V and hugging the sides of the neck
        for (const sd of [-1, 1]) {
            const band = () => { ctx.beginPath(); ctx.moveTo(bc + sd * inX(380), 380); ctx.lineTo(bc + sd * 64, 236); ctx.bezierCurveTo(bc + sd * 60, 226, bc + sd * 56, 220, bc + sd * 50, 214);
                ctx.bezierCurveTo(bc + sd * 72, 208, bc + sd * 92, 220, bc + sd * 100, 234); ctx.lineTo(bc + sd * outX(380), 380); ctx.closePath(); };
            band(); ctx.fillStyle = lgr(ctx, bc + sd * 50, 0, bc + sd * 104, 0, [[0, csMix(C.c, C.d, 0.2)], [0.55, csMix(C.c, C.hi, Lt.x * sd > 0 ? 0.3 : 0.06)], [1, csMix(C.c, C.d, 0.25)]]); ctx.fill();
            ctx.save(); ctx.clip(); ctx.strokeStyle = csA(C.hi, 0.3); ctx.lineWidth = 2; for (let yy = 208; yy < 390; yy += 14) { ctx.beginPath(); ctx.moveTo(bc + sd * 40, yy); ctx.lineTo(bc + sd * 110, yy + 6); ctx.stroke(); } ctx.restore();
            ctx.strokeStyle = csA(CS_INK, 0.7); ctx.lineWidth = 3.2; ctx.beginPath(); ctx.moveTo(bc + sd * inX(380), 380); ctx.lineTo(bc + sd * 64, 236); ctx.bezierCurveTo(bc + sd * 60, 226, bc + sd * 56, 220, bc + sd * 50, 214);
            ctx.bezierCurveTo(bc + sd * 72, 208, bc + sd * 92, 220, bc + sd * 100, 234); ctx.lineTo(bc + sd * outX(380), 380); ctx.stroke();
        }
    }
    ctx.restore();
}
// a figure: bust, head, collar. ex = head expression; o = bust options + { headDy, noBust }
// V2: the acting channels drive the body: ex.shoulders / shrugL / shrugR (lift), ex.breathK (0..1, from csActor), ex.twist,
// ex.headDx / headDy (head shifts, bust units). o.arms = [{ sd: -1 | 1 (screen side of the shoulder), hand: {...csHandBack
// options in screen space}, layer: 'front' | 'back' | 'mid', Lu, Lf, bend, flat, ... }] are solved from the shoulder joint.
function csShoulderPt(x, y, s, P, o, sd) {
    const G = csBustPts(P, o), S = sd < 0 ? G.L : G.R;
    return [x + s * (S.sh[0] + (S.delt[0] - S.sh[0]) * 0.15 - sd * 30), y + s * (S.sh[1] + 52)];
}
function csFig(ctx, x, y, s, P, ex, Lt, t, o = {}) {
    const bo = Object.assign({ Lt, ghost: ex.ghost || 0 }, o), br = ex.breathK != null ? ex.breathK : Math.sin(t * 1.9 + (P.seed || 0)) * 0.5 + 0.5;
    bo.breath = (o.breath ?? 1) * br;
    const shl = (ex.shoulders || 0) + (o.shoulders || 0);
    bo.shrugL = (o.shrugL || 0) + shl + (ex.shrugL || 0); bo.shrugR = (o.shrugR || 0) + shl + (ex.shrugR || 0); bo.twist = (o.twist || 0) + (ex.twist || 0);
    const arms = o.arms || []; for (const A of arms) if (A.hide !== false) bo[A.sd < 0 ? 'noArmL' : 'noArmR'] = true;
    const hx = x + ((o.headDx || 0) + (ex.headDx || 0)) * s, hy = y + ((o.headDy || 0) + (ex.headDy || 0) - bo.breath * 3) * s, ho = o.head || {};
    // an arm with split (default) draws its upper arm before the bust (it comes out from under the shoulder line) and its
    // forearm + hand on top of everything; split: false draws the whole arm in its layer as one outline
    const drawArms = layer => { for (const A of arms) { const base = Object.assign({ s, outfit: o.outfit || 'knit', skin: P.skin, ghost: ex.ghost || 0, lx: Lt.x, sh: csShoulderPt(x, y, s, P, bo, A.sd), mid: x + (bo.twist || 0) * 34 * s, bend: 'out', t }, A), L = A.layer || 'front';
        if (A.defer) { if (layer === 'back' && A.split !== false) csArm(ctx, Object.assign({}, base, { part: 'upper' })); if (layer === 'front') (o.deferred || (o.deferred = [])).push(Object.assign(base, { part: A.split === false ? 'all' : 'fore' })); continue; }   // forearm + hand: the caller draws it later (csArm)
        if (A.split === false) { if (L === layer) csArm(ctx, base); }
        else { if (layer === 'back') csArm(ctx, Object.assign(base, { part: 'upper' })); if (layer === L && L !== 'back') csArm(ctx, Object.assign({}, base, { part: 'fore' })); } } };
    if (o.noBust) return csHead(ctx, hx, hy, s, P, ex, Lt, t, ho);
    csHead(ctx, hx, hy, s, P, ex, Lt, t, Object.assign({}, ho, { stages: 'hb' }));
    drawArms('back');
    csBust(ctx, x, y, s, P, bo);
    drawArms('mid');
    csHead(ctx, hx, hy, s, P, ex, Lt, t, Object.assign({}, ho, { stages: 'nk' }));
    csCollar(ctx, x, y, s, P, bo);
    const F = csHead(ctx, hx, hy, s, P, ex, Lt, t, Object.assign({}, ho, { stages: 'fc,hf' }));
    drawArms('front');
    return F;
}
// ---------------------------------------------------------------- the hand, back view (port of az_hand.js)
function csCapsule(ctx, x0, y0, r0, x1, y1, r1, grow = 0) {
    r0 += grow; r1 += grow; const a = Math.atan2(y1 - y0, x1 - x0), n = [Math.cos(a + Math.PI / 2), Math.sin(a + Math.PI / 2)];
    ctx.beginPath(); ctx.moveTo(x0 + n[0] * r0, y0 + n[1] * r0); ctx.lineTo(x1 + n[0] * r1, y1 + n[1] * r1); ctx.arc(x1, y1, r1, a + Math.PI / 2, a - Math.PI / 2, true);
    ctx.lineTo(x0 - n[0] * r0, y0 - n[1] * r0); ctx.arc(x0, y0, r0, a - Math.PI / 2, a + Math.PI / 2, true); ctx.closePath();
}
const CSH_F = [
    { n: 'index',  b: [-36, 2],  L: [46, 28, 22], w: 20, fan: -0.13 },
    { n: 'middle', b: [-11, -4], L: [52, 31, 24], w: 21, fan: -0.04 },
    { n: 'ring',   b: [13, -1],  L: [48, 29, 22], w: 19, fan: 0.05 },
    { n: 'little', b: [35, 8],   L: [37, 23, 19], w: 16, fan: 0.15 }];
function cshParts(o) {
    const g = clamp(o.grip ?? 0), sp = o.spread ?? 0, P = [];
    CSH_F.forEach((f, i) => {
        const tr = o.trem ? o.trem * noise1((o.t || 0) * 11 + i * 3.7, 40 + i) : 0, tr2 = o.trem ? o.trem * noise1((o.t || 0) * 9 + i * 5.1, 60 + i) : 0;
        const gi = clamp((o.grips ? o.grips[i] : g) + tr * 0.14), k = [1 - 0.42 * gi, 1 - 0.8 * gi, 1 - 0.97 * gi];
        let a = -Math.PI / 2 + f.fan * (1 + sp) + (o.fa || 0) + (o.fans ? o.fans[i] || 0 : 0) + tr2 * 0.05, x = f.b[0], y = f.b[1]; const ch = [[x, y]];
        for (let j = 0; j < 3; j++) { a += (j ? 0.04 : 0) * (i - 1.5); x += Math.cos(a) * f.L[j] * k[j]; y += Math.sin(a) * f.L[j] * k[j]; ch.push([x, y]); }
        const w = [f.w, f.w * 0.92, f.w * 0.84, f.w * 0.74];
        for (let j = 0; j < 3; j++) if (k[j] > 0.12) P.push({ seg: true, f: i, j, a: ch[j], b: ch[j + 1], r0: w[j] / 2, r1: w[j + 1] / 2 });
        P.push({ joints: true, f: i, ch, w, k });
    });
    const ta = -2.05 + (o.tang || 0), tl = [40, 30, 26].map(v => v * (1 - 0.3 * g)); let x = -40, y = 72, a = ta; const tc = [[x, y]];
    for (let j = 0; j < 3; j++) { x += Math.cos(a) * tl[j]; y += Math.sin(a) * tl[j]; tc.push([x, y]); a += 0.18 * (o.tcurl ?? 0.4); }
    P.push({ thumb: true, ch: tc });
    return P;
}
// o = { x, y, s, rot, skin (CS_SKIN.*), grip, grips[4], spread, tang, tcurl, ring, cuff (colour), armLen, ghost, lx, warm, mirror (left hand) }
function csHandBack(ctx, o) {
    const g = clamp(o.ghost || 0), S0 = o.skin || CS_SKIN.elise, S = { base: csGhostCol(S0.base, g), light: csGhostCol(S0.light, g), dark: csGhostCol(S0.dark, g) };
    // V2: o.turn 0..1 rolls the forearm half a turn (back -> palm): the hand narrows edge-on at 0.5, then shows the other side
    const tnF = (o.turn || 0) > 0.5, tnS = o.turn ? Math.max(0.42, Math.abs(Math.cos(Math.PI * o.turn))) : 1;   // never a sliver: flips at its narrowest
    const P = cshParts(o), lx = o.lx ?? -0.6, palm = !!o.palm !== tnF, mirr = !!o.mirror !== tnF;
    if (palm) { S.base = csMix(S.base, csGhostCol('#f2b4a4', g), 0.22); S.light = csMix(S.light, csGhostCol('#ffe4dc', g), 0.2); }
    const base = S.base, light = S.light, dark = S.dark;
    ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(o.rot || 0); ctx.scale(o.s * (mirr ? -1 : 1) * tnS, o.s); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    const backPath = c => { c.beginPath(); c.moveTo(-46, 12); c.bezierCurveTo(-54, 44, -50, 88, -38, 124); c.lineTo(36, 132); c.bezierCurveTo(50, 96, 58, 56, 50, 16); c.bezierCurveTo(40, 0, 18, -10, -2, -9); c.bezierCurveTo(-22, -8, -40, -4, -46, 12); c.closePath(); };
    const ak = clamp(((o.armLen ?? 430) - 120) / 310), arm = (c, grow) => { csCapsule(c, 0, 120, 36, 58 * ak, 120 + 310 * ak, lerp(36, 45, ak), grow); };
    const thumbCaps = (c, grow) => { const ch = P.find(p => p.thumb).ch; csCapsule(c, ch[0][0], ch[0][1], 20, ch[1][0], ch[1][1], 14, grow); c.fill(); csCapsule(c, ch[1][0], ch[1][1], 13, ch[2][0], ch[2][1], 11.5, grow); c.fill(); csCapsule(c, ch[2][0], ch[2][1], 11.5, ch[3][0], ch[3][1], 9.5, grow); c.fill(); };
    const cl = o.cuffLen ?? 305, cuffCap = (c, g) => csCapsule(c, 14, 215, 50, 14 + 56 * cl / 305, 215 + cl, lerp(50, 60, Math.min(1, cl / 305)), g), cuffPath = c => cuffCap(c, 0);
    // ink
    ctx.fillStyle = CS_INK; arm(ctx, 3); ctx.fill(); backPath(ctx); ctx.lineWidth = 6; ctx.strokeStyle = CS_INK; ctx.stroke(); ctx.fill();
    thumbCaps(ctx, 3); for (const p of P) if (p.seg) { csCapsule(ctx, p.a[0], p.a[1], p.r0, p.b[0], p.b[1], p.r1, 3); ctx.fill(); }
    // skin
    const gx = lx < 0 ? -1 : 1, sk = lgr(ctx, -70 * gx, -60, 70 * gx, 140, [[0, light], [0.45, base], [1, csMix(base, dark, 0.35)]]);
    ctx.fillStyle = sk; arm(ctx, 0); ctx.fill(); backPath(ctx); ctx.fill(); thumbCaps(ctx, 0);
    for (const p of P) if (p.seg) { csCapsule(ctx, p.a[0], p.a[1], p.r0, p.b[0], p.b[1], p.r1); ctx.fill(); }
    // the cuff (a knit or coat sleeve)
    if (o.cuff) { const cc = csGhostCol(o.cuff, g); ctx.save(); ctx.fillStyle = CS_INK; cuffCap(ctx, 3); ctx.fill(); ctx.fillStyle = lgr(ctx, -40, 0, 110, 0, [[0, csMix(cc, '#ffffff', 0.15)], [0.6, cc], [1, csMix(cc, '#000000', 0.35)]]); cuffPath(ctx); ctx.fill();
        ctx.clip(); ctx.strokeStyle = csA(csMix(cc, '#000000', 0.35), 0.6); ctx.lineWidth = 3; for (let i = -6; i <= 6; i++) { ctx.beginPath(); ctx.moveTo(18 + i * 9, 205); ctx.lineTo(26 + i * 9, 262); ctx.stroke(); }
        ctx.strokeStyle = csA(csMix(cc, '#000000', 0.3), 0.6); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-40, 268); ctx.quadraticCurveTo(30, 285, 110, 262); ctx.stroke(); ctx.restore(); }
    if (palm) { cshPalmDetail(ctx, P, S, o, backPath, gx => gx); ctx.restore(); return; }
    // tendons, a faint vein, the far-side shade
    ctx.save(); backPath(ctx); ctx.clip();
    ctx.fillStyle = rgr(ctx, -20 * gx, 30, 4, 90, [[0, csA(light, 0.35)], [1, csA(light, 0)]]); ctx.fillRect(-80, -40, 160, 200);
    for (const f of CSH_F) { const wx = f.b[0] * 0.35, wy = 122; ctx.strokeStyle = csA(light, 0.12); ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(wx, wy); ctx.quadraticCurveTo(f.b[0] * 0.8, 60, f.b[0], f.b[1] + 6); ctx.stroke();
        ctx.strokeStyle = csA(dark, 0.08); ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(wx + 5, wy); ctx.quadraticCurveTo(f.b[0] * 0.8 + 6, 60, f.b[0] + 6, f.b[1] + 8); ctx.stroke(); }
    const vk = 0.1 + (o.veins || 0) * 0.5;
    ctx.save(); ctx.filter = 'blur(1.5px)'; ctx.strokeStyle = `rgba(110,126,170,${vk})`; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-28, 120); ctx.bezierCurveTo(-30, 80, -8, 70, -14, 40); ctx.bezierCurveTo(-18, 22, 2, 16, 10, 6); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(26, 124); ctx.bezierCurveTo(22, 90, 34, 60, 24, 30); ctx.stroke(); ctx.restore();
    ctx.fillStyle = lgr(ctx, 60 * gx, 0, 10 * gx, 0, [[0, csA(dark, 0.28)], [1, csA(dark, 0)]]); ctx.fillRect(-80, -40, 160, 200);
    ctx.restore();
    // knuckles, finger creases, nails
    for (const p of P) if (p.joints) { const [m, pip, dip, tip] = p.ch, w = p.w[0];
        ctx.fillStyle = csA(light, 0.4); ctx.beginPath(); ctx.ellipse(m[0] - 2, m[1] + 2, w * 0.42, w * 0.3, 0, 0, TAU); ctx.fill();
        ctx.strokeStyle = csA(dark, 0.22); ctx.lineWidth = 1.8; for (const d of [-5, 3]) { ctx.beginPath(); ctx.moveTo(m[0] - w * 0.32, m[1] + d); ctx.quadraticCurveTo(m[0], m[1] + d - 4, m[0] + w * 0.32, m[1] + d); ctx.stroke(); }
        if (p.k[1] < 0.6) { const ang = Math.atan2(pip[1] - m[1], pip[0] - m[0]), g2 = clamp((0.6 - p.k[1]) / 0.4);
            ctx.fillStyle = csA(light, 0.55 * g2); ctx.beginPath(); ctx.ellipse(pip[0] - Math.cos(ang) * 2, pip[1] - Math.sin(ang) * 2, w * 0.36, w * 0.3, ang, 0, TAU); ctx.fill();
            ctx.strokeStyle = csA(dark, 0.3 * g2); ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(pip[0], pip[1], w * 0.33, ang - 0.9, ang + 0.9); ctx.stroke(); }
        if (p.k[1] >= 0.6) { const ang = Math.atan2(pip[1] - m[1], pip[0] - m[0]), nx = -Math.sin(ang), ny = Math.cos(ang);
            ctx.strokeStyle = csA(dark, 0.25); ctx.lineWidth = 1.8; for (const d of [-4, 2]) { const cx = pip[0] + Math.cos(ang) * d, cy = pip[1] + Math.sin(ang) * d, hw_ = w * 0.34; ctx.beginPath(); ctx.moveTo(cx - nx * hw_, cy - ny * hw_); ctx.quadraticCurveTo(cx + Math.cos(ang) * 3, cy + Math.sin(ang) * 3, cx + nx * hw_, cy + ny * hw_); ctx.stroke(); } }
        if (p.k[2] > 0.45) { const ang = Math.atan2(tip[1] - dip[1], tip[0] - dip[0]), len = Math.hypot(tip[0] - dip[0], tip[1] - dip[1]), cx = lerp(dip[0], tip[0], 0.62), cy = lerp(dip[1], tip[1], 0.62);
            ctx.save(); ctx.translate(cx, cy); ctx.rotate(ang + Math.PI / 2); ctx.fillStyle = csGhostCol(csMix('#f4d8cc', '#fff6f2', clamp(o.press || 0)), g); ctx.strokeStyle = csA(dark, 0.55); ctx.lineWidth = 1.5; const nw = w * 0.3 * (1 + 0.12 * (o.press || 0)), nh = len * 0.42; ctx.beginPath(); ctx.roundRect(-nw, -nh, nw * 2, nh * 2, nw * 0.8); ctx.fill(); ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.beginPath(); ctx.ellipse(-nw * 0.3, -nh * 0.3, nw * 0.3, nh * 0.45, 0, 0, TAU); ctx.fill(); ctx.restore(); }
        if (o.ring && p.f === 2) { const a = p.ch[0], b = p.ch[1], cx = lerp(a[0], b[0], 0.3), cy = lerp(a[1], b[1], 0.3), ang = Math.atan2(b[1] - a[1], b[0] - a[0]), nx = -Math.sin(ang), ny = Math.cos(ang), hw_ = w * 0.56;
            ctx.lineCap = 'butt'; ctx.strokeStyle = CS_INK; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(cx - nx * hw_, cy - ny * hw_); ctx.lineTo(cx + nx * hw_, cy + ny * hw_); ctx.stroke();
            ctx.strokeStyle = lgr(ctx, cx - nx * hw_, cy - ny * hw_, cx + nx * hw_, cy + ny * hw_, [[0, '#5e3f10'], [0.3, '#b98a2c'], [0.5, '#fff0b4'], [0.7, '#d4a23a'], [1, '#6a4612']]); ctx.lineWidth = 6.5; ctx.stroke(); ctx.lineCap = 'round'; }
    }
    { const ch = P.find(p => p.thumb).ch, a = Math.atan2(ch[3][1] - ch[2][1], ch[3][0] - ch[2][0]); ctx.strokeStyle = csA(dark, 0.3); ctx.lineWidth = 1.8; for (const d of [-3, 3]) { const cx = ch[2][0] + Math.cos(a) * d, cy = ch[2][1] + Math.sin(a) * d; ctx.beginPath(); ctx.moveTo(cx + Math.sin(a) * 9, cy - Math.cos(a) * 9); ctx.lineTo(cx - Math.sin(a) * 9, cy + Math.cos(a) * 9); ctx.stroke(); }
      ctx.save(); ctx.translate(lerp(ch[2][0], ch[3][0], 0.62), lerp(ch[2][1], ch[3][1], 0.62)); ctx.rotate(a + Math.PI / 2); ctx.fillStyle = csGhostCol('#f4d8cc', g); ctx.strokeStyle = csA(dark, 0.55); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.roundRect(-7, -9, 14, 16, 6); ctx.fill(); ctx.stroke(); ctx.restore(); }
    if (o.warm) { ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rgr(ctx, 0, -60, 4, 160, [[0, `rgba(255,180,110,${0.35 * o.warm})`], [1, 'rgba(255,180,110,0)']]); backPath(ctx); ctx.fill(); for (const p of P) if (p.seg) { csCapsule(ctx, p.a[0], p.a[1], p.r0, p.b[0], p.b[1], p.r1); ctx.fill(); } ctx.globalCompositeOperation = 'source-over'; }
    ctx.restore();
}
