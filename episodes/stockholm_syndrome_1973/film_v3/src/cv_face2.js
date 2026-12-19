// ============================================================================
// COVID-19 V2 · the lead faces (cvFace2). Written after the V1 review: "the daughter looks like a miniature adult
// woman", "softer jawline, expressive eyes, nose, lips and cheek shading". It is built the way KURU V2's face()
// was (one soft silhouette filled with a radial skin gradient, then soft form layers clipped to it, then features),
// with new anatomy:
//   * the head: a U-shaped jaw with no corners and a rounded chin (adult), or the round face of a child (full
//     cheeks low on the face, a short small chin, a large cranium, the eye line low on the head);
//   * the eyes: a real lid structure (crease, lash line thickening outward, lower lid and waterline), a large iris
//     with a limbal ring, fibres, a lower-half glow, a pupil, the upper lid's shadow, a key catchlight and a fill
//     catchlight, optional coloured reflections (e.reflect: the ambulance lights); child eyes larger and rounder;
//     eyes can close softly (e.closed) with the cheeks pushing the closed lid into a contented arch;
//   * brows: tapered brush shapes with hair strokes (a child's thinner, lighter, higher);
//   * the nose: soft side-plane shading, a rounded tip with a highlight, alar wings drawn as soft forms, small
//     nostrils, a cast shadow toward the lip (a child's a small button);
//   * the mouth: a cupid's bow, a fuller lower lip with a highlight, soft corners, smiles that lift the cheeks,
//     an open smile with the upper teeth, sad corners (e.sad); a child's small and soft.
// Same coordinate frame as ttFace (eye line y = 0, crown ~ -240, chin ~ +200 at s = 1), the same bust, hair,
// masks and glasses (ttBust / ttHair / hvFaceFront), so every existing costume still fits.
// Personas opt in with P.v2 = true; hvFace() then draws cvFace2 instead of ttFace.
// ============================================================================
'use strict';
const CV2_EX0 = { sad: 0, closed: 0, squish: 0, pupil: 0, reflect: null, talk: 0, pout: 0 };
const _dk = (c, k) => mix(c, '#000000', k), _lt = (c, k) => mix(c, '#ffffff', k);
// the head silhouette: two superellipse halves (crown and face) meeting at the widest line yW, sampled evenly so the
// contour never kinks. A child: a round face, widest at the cheeks, a short round chin. An adult woman: a softly
// tapering oval, the persona's jaw width narrowing only the lower third. Returns the closed point list and chinY.
function cv2HeadPts(P, e, j, ck, fx, far) {
    const hw = 146 * P.w, kid = P.child ? 1 : 0, jw = P.jawW * P.w, jk = 0.62 + 0.38 * jw / 0.8, sq = e.squish || 0;
    const crown = kid ? 252 : 242, yW = kid ? 26 : -6, chin = kid ? 180 : 186 * (0.6 + 0.4 * P.chin), nTop = 2.25, nBot = kid ? 2.35 : 2.05;
    const N = 20, half = [];
    for (let i = 0; i <= N; i++) {   // from the crown (i = 0) to the chin (i = N) along the right side, by angle
        const u = i / N; let x, y;
        if (u < 0.5) { const th = u * Math.PI; y = yW - (crown + yW) * Math.pow(Math.cos(th), 2 / nTop); x = hw * Math.pow(Math.sin(th), 2 / nTop); }
        else { const th = (u - 0.5) * Math.PI, v = Math.pow(Math.sin(th), 2 / nBot); y = yW + (chin - yW) * v; x = hw * Math.pow(Math.cos(th), 2 / nBot) * lerp(1, kid ? 0.96 : jk, Math.pow(v, 1.6));
            y += 62 * j * clamp((y - 60) / (chin - 60)); }
        x += ck * 6 * Math.sin(clamp((y + 20) / 200) * Math.PI);   // cheeks lifted by a smile widen the face a little
        half.push([x, y]);
    }
    const side = sd => half.map(([x, y]) => { let px = sd * x + fx(y > 80 ? 6 : -10) * (sd === far ? 1.4 : 0.6);
        if (sq > 0 && sd === (e.squishSide || 1)) px -= sd * sq * 16 * Math.sin(clamp((y + 60) / 220) * Math.PI);   // a cheek pressed against something flattens
        return [px, y]; });
    const r = side(1), l = side(-1), pts = r.slice();
    for (let i = N - 1; i >= 1; i--) pts.push(l[i]);
    return { pts, chinY: r[N][1] };
}
let CV2_BASE = new DOMMatrix();
function cvFace2(ctx, x, y, s, P, ex, Lt, t = 0, o = {}) {
    CV2_BASE = ctx.getTransform();   // the shot's space: what arm targets given 'on screen' (o.arms[].w, .elbow) are in
    const e = Object.assign({}, TT_EX0, CV2_EX0, ex); e.tt = t;
    if (!o.still && !e.still) { const sd = ((P.seed || 1) * 7.31 + (P.name ? P.name.length * 3.7 : 0)) % 97 + 1;
        if (!ex || ex.blink === undefined) { const rate = 2.9 + (sd % 9) * 0.22, ph = (t + hash(sd) * rate) % rate; e.blink = ph < 0.15 ? Math.sin(ph / 0.15 * Math.PI) : 0; }
        const per = 0.7 + (sd % 5) * 0.17, q = Math.floor((t + hash(sd + 2) * per) / per), sw = clamp(((t + hash(sd + 2) * per) % per) / 0.05);
        const jx = (hash(q * 13.1 + sd) - 0.5) * 0.09, jy = (hash(q * 7.7 + sd + 3) - 0.5) * 0.06, px = (hash((q - 1) * 13.1 + sd) - 0.5) * 0.09, py = (hash((q - 1) * 7.7 + sd + 3) - 0.5) * 0.06;
        e.lookX += lerp(px, jx, sw); e.lookY += lerp(py, jy, sw);
        e.browUp += 0.04 * fbm(t * 0.4, sd + 5); e.breath += 0.12 * Math.sin(TAU * t / (3.0 + (sd % 4) * 0.35) + sd); }
    const S = ttSkinMod(P.skin, e), PP = S === P.skin ? P : Object.assign({}, P, { skin: S });
    const yaw = clamp(e.yaw, -0.5, 0.5), lx = Lt.x ?? 0.5, kid = P.child ? 1 : 0;
    const j = clamp(e.jaw), sm = clamp(e.smile), ck = clamp(e.cheek + sm * 0.45);
    const fx = k => yaw * k * 3.0, far = yaw > 0 ? -1 : 1;
    ctx.save(); ctx.translate(x, y); ctx.rotate(e.roll); ctx.scale(s, s); ctx.translate(0, -e.pitch * 6 + e.bob * 14);
    const pf = e.pitch * 30;
    if (o.bust !== false) ttBust(ctx, PP, e, Lt, t, o);
    if (o.backHair !== false) ttHairBack(ctx, PP, e, Lt, t, fx);
    // ---------------- ears (a child's sit a little lower and stand out a little more). P.earsFront: the hair is tucked
    // behind them (they are drawn over it, outside the head's contour)
    const drawEars = () => { for (const sd of [-1, 1]) {
        if (sd === far && Math.abs(yaw) > 0.32) continue;
        const w_ = sd === far ? 0.7 : 1, ex_ = sd * (148 + kid * 6) * P.w - fx(sd === far ? 30 : 10), ey = 22 + kid * 12, eh = 44 - kid * 4;
        ctx.fillStyle = lg(ctx, ex_ - sd * 18, 0, ex_ + sd * 22, 0, [[0, col(_dk(S.base, 0.22))], [0.55, col(_dk(S.base, 0.08))], [1, col(_dk(S.base, 0.2))]]); ellipse(ctx, ex_ + sd * 2, ey, 22 * w_, eh); ctx.fill();
        ctx.fillStyle = col('#e07060', 0.12 + 0.1 * kid); ellipse(ctx, ex_ + sd * 6, ey + 4, 13 * w_, eh * 0.7); ctx.fill();   // light through the ear
        ctx.strokeStyle = col(_dk(S.base, 0.42), 0.8); ctx.lineWidth = 2.6; ctx.beginPath(); ctx.ellipse(ex_ + sd * 5, ey - 2, 11 * w_, eh * 0.66, 0, sd > 0 ? -1.9 : -1.2, sd > 0 ? 1.4 : 2.2 + 3.14, sd < 0); ctx.stroke();
        ctx.fillStyle = col(S.dark, 0.3); ellipse(ctx, ex_ + sd * 3, ey + 6, 5 * w_, 9); ctx.fill();
        ctx.strokeStyle = col(_dk(S.base, 0.5), 0.45); ctx.lineWidth = 1.8; ellipse(ctx, ex_ + sd * 2, ey, 22 * w_, eh); ctx.stroke();
    } };
    if (!P.earsFront && !P.noEars) drawEars();   // Stockholm: P.noEars when long hair covers them
    // ---------------- the head
    const HP = cv2HeadPts(P, e, j, ck, fx, far), headPts = HP.pts, chinY = HP.chinY;
    const headPath = () => smoothPath(ctx, headPts, true, 0.9);
    headPath();
    ctx.fillStyle = rg(ctx, lx * 60 + fx(30), -30 + kid * 20, 16, 330, [[0, col(S.light)], [0.42, col(S.base)], [0.86, col(_dk(S.base, 0.12))], [1, col(S.dark)]]); ctx.fill();
    ctx.save(); headPath(); ctx.clip(); ctx.translate(0, pf);
    // the shadow side: soft and wide (no hard split)
    { const sg = lx >= 0 ? 1 : -1, ak = 0.35 + 0.65 * clamp(Math.abs(lx) / 0.6); ctx.fillStyle = lg(ctx, sg * 170, 0, -sg * 175, 0, [[0, 'rgba(0,0,0,0)'], [0.45, 'rgba(0,0,0,0)'], [1, col(Lt.amb, 0.42 * ak)]]); ctx.fillRect(-300, -320, 600, 640); }
    // temples, the sides of the forehead
    for (const sd of [-1, 1]) { ctx.fillStyle = rg(ctx, sd * 136 + fx(-8), -112, 4, 64, [[0, col(S.dark, 0.18)], [1, col(S.dark, 0)]]); ctx.fillRect(-300, -320, 600, 640); }
    // the form turning away at every edge (an elliptical falloff that follows the head), strongest under the jaw
    ctx.save(); ctx.translate(fx(18), -10 + kid * 6); ctx.scale(1, (chinY + 250) / 2 / (146 * P.w)); ctx.fillStyle = rg(ctx, 0, 0, 0, 146 * P.w * 1.04, [[0, 'rgba(0,0,0,0)'], [0.7, 'rgba(0,0,0,0)'], [0.9, col(S.dark, kid ? 0.1 : 0.14)], [1, col(S.dark, kid ? 0.26 : 0.32)]]); ctx.fillRect(-400, -400, 800, 800); ctx.restore();
    ctx.fillStyle = lg(ctx, 0, chinY - 90, 0, chinY, [[0, 'rgba(0,0,0,0)'], [1, col(S.dark, kid ? 0.12 : 0.2)]]); ctx.fillRect(-300, chinY - 90, 600, 100);
    // an adult's soft plane under the cheekbone
    if (!kid) for (const sd of [-1, 1]) { ctx.save(); ctx.translate(sd * 104 + fx(-4), 104 + 10 * j); ctx.scale(0.7, 1.1); ctx.fillStyle = rg(ctx, 0, 0, 4, 62, [[0, col(S.dark, 0.14 - 0.06 * ck)], [1, col(S.dark, 0)]]); ctx.fillRect(-200, -200, 400, 400); ctx.restore(); }
    // eye sockets (soft)
    for (const sd of [-1, 1]) { ctx.fillStyle = rg(ctx, sd * 64 + fx(38), -10, 8, 60, [[0, col(S.dark, kid ? 0.12 : 0.2)], [1, col(S.dark, 0)]]); ctx.fillRect(-300, -320, 600, 640); }
    // cheeks: the lit apple, the blush; a child's are big, round and low
    for (const sd of [-1, 1]) {
        const cx = sd * (kid ? 88 : 82 + 6 * ck) + fx(36), cy = (kid ? 74 : 62) - 22 * ck, cr = kid ? 66 : 52;
        ctx.fillStyle = rg(ctx, cx - sd * 4, cy - 6, 2, cr, [[0, col(S.light, (kid ? 0.3 : 0.18) + 0.3 * ck * (sd * lx > 0 ? 1 : 0.5))], [1, col(S.light, 0)]]); ctx.fillRect(-300, -320, 600, 640);
        ctx.fillStyle = rg(ctx, cx, cy + 12, 2, cr + 12, [[0, col('#e0605a', (kid ? 0.22 : 0.12) + 0.2 * e.flush + 0.06 * ck)], [1, col('#e0605a', 0)]]); ctx.fillRect(-300, -320, 600, 640);
    }
    if (P.freckles) { const r = rngFrom(P.seed || 5); ctx.fillStyle = col(_dk(S.base, 0.35), 0.38 * P.freckles); for (let k = 0; k < 40; k++) { const sd = k % 2 ? 1 : -1, px = sd * (26 + r() * 74) + fx(42), py = (kid ? 30 : 24) + r() * 46 - Math.abs(px) * 0.12; ellipse(ctx, px, py, 1.8 + r(), 1.6 + r() * 0.8); ctx.fill(); } }
    // forehead and nose-bridge sheen; the chin catches the key
    ctx.fillStyle = rg(ctx, lx * 30 + fx(20), -150 + kid * 6, 4, 120, [[0, col(S.light, 0.32)], [1, col(S.light, 0)]]); ctx.fillRect(-300, -320, 600, 640);
    ctx.fillStyle = rg(ctx, fx(16) + lx * 12, chinY - 30, 2, kid ? 34 : 38, [[0, col(S.light, 0.26)], [1, col(S.light, 0)]]); ctx.fillRect(-300, -320, 600, 640);
    // an adult's faint smile folds (never on a child) and the faint worry lines of a frightened brow
    if (!kid) { const a = 0.2 * clamp(sm - 0.35) / 0.65;
        if (a > 0.01) for (const sd of [-1, 1]) { ctx.save(); ctx.filter = 'blur(2px)'; ctx.strokeStyle = col(S.dark, a * (P.foldK ?? 1)); ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(sd * 40 + fx(48), 86); ctx.quadraticCurveTo(sd * (66 + 16 * sm) + fx(44), 98, sd * (64 + 18 * sm) + fx(42), 124 + 8 * j); ctx.stroke(); ctx.restore(); }
        const fl = clamp(e.browIn * 0.7 + e.browUp * 0.4 + (e.fearBrow || 0) * 0.6) * (P.foreheadK ?? 0.5);
        if (fl > 0.05) for (let k = 0; k < 2; k++) { ctx.strokeStyle = col(S.dark, 0.22 * fl); ctx.lineWidth = 2.4; ctx.beginPath(); const yy = -100 - k * 18; ctx.moveTo(-50 + fx(20), yy + 4); ctx.quadraticCurveTo(fx(20), yy - 8 * e.browIn, 50 + fx(20), yy + 4); ctx.stroke(); } }
    // sweat
    if (e.sweat > 0.02) { const r = rngFrom(7); for (let k = 0; k < 16; k++) { const px = (r() - 0.5) * 220 + fx(20), py = -170 + r() * 130; ctx.fillStyle = `rgba(255,244,228,${0.45 * e.sweat})`; ellipse(ctx, px, py, 2.4, 3.6); ctx.fill(); } }
    ctx.restore();
    // rim light on the key's far edge
    { const rs_ = lx >= 0 ? -1 : 1; ctx.save(); headPath(); ctx.clip(); ctx.beginPath(); ctx.rect(rs_ > 0 ? 30 : -400, -400, 370, 800); ctx.clip();
      ctx.globalCompositeOperation = 'screen'; const rk = (Lt.rimK ?? 0.6) * (1 - 1.1 * Math.abs(yaw));
      for (const [lw, a_] of [[30, 0.07], [14, 0.12], [5, 0.22]]) { ctx.lineWidth = lw; ctx.strokeStyle = lg(ctx, 0, -240, 0, 200, [[0, col(Lt.rim, a_ * 0.3 * rk)], [0.35, col(Lt.rim, a_ * rk)], [0.8, col(Lt.rim, a_ * 0.4 * rk)], [1, col(Lt.rim, 0)]]); headPath(); ctx.stroke(); }
      ctx.restore(); }
    // a fine warm line around the head: never a hard black edge
    ctx.strokeStyle = col(_dk(S.dark, 0.3), 0.42); ctx.lineWidth = 2.2 / Math.max(0.5, s * 0.6); headPath(); ctx.stroke();
    // ---------------- hair, brows, eyes, nose, mouth
    ttHair(ctx, PP, e, Lt, t, fx);
    if (P.earsFront) { ctx.save(); ctx.beginPath(); ctx.rect(-600, -600, 1200, 1200); headPts.forEach((q, k) => k ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])); ctx.closePath(); ctx.clip('evenodd'); drawEars(); ctx.restore(); }
    ctx.save(); ctx.translate(0, pf * 0.8);
    for (const sd of [-1, 1]) cv2Brow(ctx, PP, e, sd, fx, sd === far ? 0.86 : 1);
    for (const sd of [-1, 1]) cv2Eye(ctx, PP, e, sd, fx, Lt, t, sd === far ? Math.max(0.62, 1 - Math.abs(yaw) * 0.9) : 1);
    ctx.translate(0, pf * 0.25);
    cv2Nose(ctx, PP, e, fx, Lt);
    cv2Mouth(ctx, PP, e, fx, Lt, t, j, sm);
    ctx.translate(0, -pf * 0.25);
    if (e.tear > 0.02 || e.stream > 0.02) ttTears(ctx, PP, e, fx, t);
    ctx.restore();
    ctx.restore();
}
// ---------------------------------------------------------------- brows: tapered brush strokes
function cv2Brow(ctx, P, e, sd, fx, w) {
    const kid = P.child ? 1 : 0, fb = e.fearBrow || 0, sad = e.sad || 0;
    // V2 (Stockholm): e.browAsym (+ lifts the screen-right brow and lowers the left, - the reverse), e.browL / e.browR
    // (extra lift of one brow, browUp units), e.browTw (a small irregular twitch of the inner ends, 0..1)
    const asy = (e.browAsym || 0) * sd + (sd < 0 ? (e.browL || 0) : (e.browR || 0)), tw = (e.browTw || 0) * (noise1((e.tt || 0) * 9 + sd * 3, 41) * 4);
    const up = e.browUp * 10 + e.browIn * 3 + fb * 4 + sad * 3 + asy * 7, inn = e.browIn * 16 - e.browDown * 10 + fb * 24 + sad * 16 + asy * 4 + tw, out = e.browDown * 4 - e.browUp * 2 + fb * 10 + sad * 6 - asy * 2;
    const by = kid ? -54 : -44, xi = sd * (24 - e.browIn * 4) + fx(40), xo = sd * (kid ? 100 : 106) * w + fx(34), xm = sd * 66 * w + fx(38);
    const yi = by + 6 - inn - up + e.squint * 4, ym = by - 10 - up + e.browIn * 2 + e.squint * 4, yo = by + 8 - up + out + e.squint * 3;
    const bw = (P.browW || 1) * (kid ? 0.66 : 0.98), bc = mix(P.hairCol || '#2a1a12', '#0c0806', P.female ? 0.2 : 0.35), bcol = kid ? mix(bc, '#c08a6a', 0.25) : bc;
    // the body of the brow: thick at the head, thinning to a point at the tail
    ctx.fillStyle = lg(ctx, xi, 0, xo, 0, [[0, col(bcol, kid ? 0.45 : 0.55)], [0.35, col(bcol, kid ? 0.75 : 0.85)], [1, col(bcol, kid ? 0.6 : 0.7)]]);
    ctx.beginPath(); ctx.moveTo(xi, yi + 7 * bw); ctx.quadraticCurveTo(xi + sd * 6, yi - 3 * bw, lerp(xi, xm, 0.5), lerp(yi, ym, 0.6) - 5 * bw);
    ctx.quadraticCurveTo(xm, ym - 5 * bw, xo, yo); ctx.quadraticCurveTo(xm + sd * 6, ym + 4 * bw, lerp(xi, xm, 0.5), lerp(yi, ym, 0.6) + 6 * bw); ctx.quadraticCurveTo(xi + sd * 4, yi + 10 * bw, xi, yi + 7 * bw); ctx.closePath(); ctx.fill();
    // hairs: upward-slanting at the head, lying flat along the tail
    ctx.lineCap = 'round'; const r = rngFrom((P.seed || 1) * 5 + (sd > 0 ? 1 : 2));
    for (let k = 0; k < 22; k++) { const u = k / 21, px = lerp(xi, xo, u) + (r() - 0.5) * 3, py = lerp(yi + 4, yo, u) - Math.sin(u * Math.PI) * (lerp(yi, yo, 0.5) - ym) * 0.95, ang = lerp(-1.1, -0.25, u);
        const L_ = (kid ? 5 : 7) * (1 - 0.4 * u); ctx.strokeStyle = col(r() < 0.3 ? _lt(bcol, 0.25) : _dk(bcol, 0.2), kid ? 0.32 : 0.42); ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(px, py + 5 * bw); ctx.lineTo(px + sd * Math.cos(ang) * L_, py + 5 * bw + Math.sin(ang) * L_); ctx.stroke(); }
    // worry: a soft knot between the brows
    if (sd === 1 && e.browIn + sad > 0.25 && !kid) { ctx.strokeStyle = col(P.skin.dark, 0.3 * clamp(e.browIn + sad)); ctx.lineWidth = 2.6; for (const k of [-1, 1]) { ctx.beginPath(); ctx.moveTo(k * 9 + fx(40), -58); ctx.quadraticCurveTo(k * 12 + fx(40), -44, k * 7 + fx(40), -32); ctx.stroke(); } }
}
// ---------------------------------------------------------------- eyes
function cv2Eye(ctx, P, e, sd, fx, Lt, t, w) {
    const S = P.skin, kid = P.child ? 1 : 0, sz = P.eyeS, lx = Lt.x ?? 0.5;
    const cx = sd * (kid ? 68 : 64) + fx(38), cy = (kid ? 4 : -2) - 5 * e.cheek;
    const blink = clamp(e.blink), cl = clamp(Math.max(e.closed || 0, blink));
    const sq = clamp(e.squint + e.cheek * 0.35 + e.smile * 0.18);
    const op = Math.max(0, ((sd < 0 ? (e.openL ?? e.open) : (e.openR ?? e.open)) * (1 - 0.3 * sq) + e.wide * 0.45));
    const eh = (P.eyeH || 1) * (kid ? 1.12 : 1);
    const ew = (kid ? 31 : 31) * sz * w, top = (kid ? -22 : -19.5) * sz * eh * op, bot = ((kid ? 14 : 12.5) * op - sq * 8) * sz * eh;
    const sad = e.sad || 0, tilt = (P.eyeTilt || 0) * 6 - sad * 4;
    const xi = cx - sd * ew * 0.94, xo = cx + sd * ew, yi = cy + 3, yo = cy - 1 + tilt + sq * 2;
    // the aperture closes from the top: the upper lid edge slides down toward the lower lid line
    const lowY = u => cy + Math.max(bot, top * 0.15 + 2) * (0.95 + 0.1 * u);
    const tY = lerp(top * 1.25, Math.max(bot, top * 0.15 + 2) * 1.0, cl);
    const upper = () => { ctx.moveTo(xi, yi); ctx.bezierCurveTo(cx - sd * ew * 0.42, cy + tY + sad * 4, cx + sd * ew * 0.42, cy + tY - sad * 2, xo, yo); };
    const lower = () => { ctx.bezierCurveTo(cx + sd * ew * 0.42, lowY(1) * 1.0 + 1, cx - sd * ew * 0.45, lowY(0), xi, yi); };
    if (cl < 0.97) {
        ctx.save(); ctx.beginPath(); upper(); lower(); ctx.closePath();
        ctx.fillStyle = col('#f2e9e0'); ctx.fill(); ctx.clip();
        // sclera shading: the corners and the lid's shadow along the top
        ctx.fillStyle = rg(ctx, cx, cy + 4, 4, ew * 1.15, [[0, 'rgba(0,0,0,0)'], [0.7, 'rgba(80,50,40,0.08)'], [1, 'rgba(80,50,40,0.3)']]); ctx.fillRect(cx - 60, cy - 40, 120, 80);
        ctx.fillStyle = lg(ctx, 0, cy + tY - 2, 0, cy + tY + 18, [[0, 'rgba(50,25,15,0.55)'], [1, 'rgba(50,25,15,0)']]); ctx.fillRect(cx - 60, cy - 40, 120, 80);
        ctx.fillStyle = col('#d88a84', 0.55); ellipse(ctx, xi + sd * 4, yi - 1, 5, 4.5); ctx.fill();   // the caruncle at the inner corner
        // the iris: large (larger in a child), a dark limbal ring, radial fibres, a glow in the lower half
        const ir = (kid ? 18.5 : 16) * sz * Math.min(1, w + 0.12), ix = cx + e.lookX * 11 * w + fx(4), iy = cy + e.lookY * 6 + (top + bot) * 0.08 + 2 + 3 * clamp(e.wide - 0.3);
        const ic = P.iris || '#5a3216', pu = clamp(0.36 + 0.14 * (e.pupil || 0) - 0.12 * clamp(e.wide - 0.2), 0.2, 0.62);
        ctx.fillStyle = rg(ctx, ix, iy, 1, ir, [[0, col(_dk(ic, 0.3))], [pu + 0.06, col(ic)], [0.78, col(_dk(ic, 0.15))], [0.9, col(_dk(ic, 0.55))], [1, col(_dk(ic, 0.75))]]); ellipse(ctx, ix, iy, ir, ir); ctx.fill();
        ctx.save(); ellipse(ctx, ix, iy, ir, ir); ctx.clip();
        ctx.fillStyle = rg(ctx, ix - lx * 3, iy + ir * 0.55, 1, ir * 0.9, [[0, col(_lt(ic, 0.42), 0.75)], [1, col(_lt(ic, 0.42), 0)]]); ctx.fillRect(ix - ir, iy - ir, ir * 2, ir * 2);
        const r = rngFrom((P.seed || 1) * 3 + sd); ctx.lineWidth = 0.9; for (let k = 0; k < 26; k++) { const a = k / 26 * TAU + r() * 0.2; ctx.strokeStyle = col(r() < 0.5 ? _lt(ic, 0.35) : _dk(ic, 0.35), 0.35); ctx.beginPath(); ctx.moveTo(ix + Math.cos(a) * ir * (pu + 0.04), iy + Math.sin(a) * ir * (pu + 0.04)); ctx.lineTo(ix + Math.cos(a) * ir * 0.86, iy + Math.sin(a) * ir * 0.86); ctx.stroke(); }
        ctx.restore();
        ctx.fillStyle = '#0a0605'; ellipse(ctx, ix, iy, ir * pu, ir * pu); ctx.fill();
        // the upper lid's shadow across the top of the iris
        ctx.save(); ellipse(ctx, ix, iy, ir, ir); ctx.clip(); ctx.fillStyle = lg(ctx, 0, iy - ir, 0, iy - ir * 0.2, [[0, 'rgba(20,8,4,0.5)'], [1, 'rgba(20,8,4,0)']]); ctx.fillRect(ix - ir, iy - ir, ir * 2, ir * 0.9); ctx.restore();
        // catchlights: the key (soft, upper, toward the light) and a small fill below
        const kx = ix + (lx >= 0 ? 1 : -1) * ir * 0.34, ky = iy - ir * 0.38;
        ctx.fillStyle = 'rgba(255,250,242,0.95)'; ellipse(ctx, kx, ky, ir * 0.2, ir * 0.17, -0.3); ctx.fill();
        ctx.fillStyle = 'rgba(255,250,242,0.45)'; ellipse(ctx, ix - (lx >= 0 ? 1 : -1) * ir * 0.28, iy + ir * 0.42, ir * 0.09, ir * 0.07); ctx.fill();
        // coloured reflections (an emergency light bar, a TV): curved window highlights across the cornea
        if (e.reflect) for (const rf of e.reflect) { if (!rf || rf.a <= 0.01) continue; const rx = ix + (rf.x ?? 0) * ir * 0.6, ry = iy + (rf.y ?? -0.1) * ir;
            ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rg(ctx, rx, ry, 1, ir * 0.55, [[0, col(rf.col, rf.a)], [0.5, col(rf.col, rf.a * 0.45)], [1, col(rf.col, 0)]]); ellipse(ctx, rx, ry, ir * 0.55, ir * 0.38, -0.3); ctx.fill();
            ctx.fillStyle = col(_lt(rf.col, 0.6), rf.a * 0.9); ctx.beginPath(); ctx.ellipse(rx, ry, ir * 0.26, ir * 0.09, -0.35, 0, TAU); ctx.fill(); ctx.restore(); }
        if (e.tear > 0.05) { ctx.strokeStyle = `rgba(255,250,240,${0.7 * e.tear})`; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(xo, yo); lower(); ctx.stroke(); }
        ctx.restore();
    }
    // the upper lid: skin above the lash line, the crease, the lash line (thickening outward), a few lashes
    const creaseY = cy + tY - (kid ? 10 : 13) - 4 * op;
    ctx.fillStyle = col(_dk(S.base, 0.1), 0.9);
    ctx.beginPath(); upper(); ctx.bezierCurveTo(cx + sd * ew * 0.5, creaseY - 1, cx - sd * ew * 0.45, creaseY, xi, yi); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = col(S.dark, kid ? 0.28 : 0.42); ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(xi + sd * 6, yi - 6); ctx.bezierCurveTo(cx - sd * ew * 0.4, creaseY - 2 - sad * 3, cx + sd * ew * 0.48, creaseY - 1, xo + sd * 2, yo - 6 + sad * 2); ctx.stroke();
    const lash = mix('#1a0c08', P.hairCol || '#1a0c08', 0.2);
    ctx.lineCap = 'round';
    for (let k = 0; k < 3; k++) { ctx.strokeStyle = col(lash, k === 0 ? 0.95 : 0.6); ctx.lineWidth = (kid ? 3.2 : 3.8) * (1 - k * 0.3); ctx.beginPath(); ctx.moveTo(lerp(xi, xo, k * 0.2), k === 0 ? yi : lerp(yi, cy + tY, 0.6)); ctx.bezierCurveTo(cx - sd * ew * 0.42 + sd * k * 8, cy + tY - k * 0.5, cx + sd * ew * 0.42, cy + tY - 0.5, xo, yo); ctx.stroke(); }
    if (P.female || kid) { const nL = kid ? 4 : 6; ctx.strokeStyle = col(lash, 0.85); ctx.lineWidth = 1.6;
        for (let k = 0; k < nL; k++) { const u = 0.5 + k / nL * 0.5, bx = lerp(cx, xo, (u - 0.5) * 2), by = lerp(cy + tY * 0.9, yo, (u - 0.5) * 2) - 1, L = (kid ? 5 : 7) + u * 4;
            ctx.beginPath(); ctx.moveTo(bx, by); ctx.quadraticCurveTo(bx + sd * L * 0.6, by - L * (0.5 + cl * -0.9), bx + sd * L, by - L * (0.4 - cl * 1.2)); ctx.stroke(); } }
    // the lower lid: a soft line, the waterline catching light, the lift of a smile
    if (cl < 0.97) {
        ctx.strokeStyle = col(S.dark, kid ? 0.22 : 0.3); ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(xo, yo); lower(); ctx.stroke();
        ctx.strokeStyle = col('#fff0e4', 0.35); ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(lerp(xo, xi, 0.15), lowY(0.85) - 2); ctx.quadraticCurveTo(cx, lowY(0.5) - 1, lerp(xo, xi, 0.85), lowY(0.15) - 2); ctx.stroke();
    } else {   // eyes closed: when the cheeks are raised (a contented smile) the closed lid line arches upward
        ctx.strokeStyle = col(lash, 0.9); ctx.lineWidth = kid ? 3.4 : 3.6; ctx.beginPath(); ctx.moveTo(xi, yi + 1); ctx.quadraticCurveTo(cx, cy + 9 - sq * 16, xo, yo + 1); ctx.stroke();
        ctx.strokeStyle = col(S.dark, 0.22); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(xi + sd * 6, yi + 8); ctx.quadraticCurveTo(cx, cy + 18 - sq * 12, xo - sd * 6, yo + 7); ctx.stroke();
    }
    // the soft lift under the eye (fuller on a smile); an adult's faint fold, none on a child
    ctx.strokeStyle = col(S.dark, (kid ? 0.0 : 0.07) + (kid ? 0.07 : 0.14) * sq); ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(xi + sd * 3, cy + 12 + bot * 0.35); ctx.quadraticCurveTo(cx, cy + 22 + bot * 0.45 - sq * 3, xo - sd * 3, cy + 9 + bot * 0.3); ctx.stroke();
}
// ---------------------------------------------------------------- nose
function cv2Nose(ctx, P, e, fx, Lt) {
    const S = P.skin, kid = P.child ? 1 : 0, nw = P.noseW * (kid ? 0.78 : 1), lx = Lt.x ?? 0.5, nx = fx(54), k = kid ? 0.76 : 1, ty = kid ? 54 : 66;
    const fl = 1 + 0.18 * clamp(e.flare + e.jaw * 0.3 + e.smile * 0.25), sg = lx > 0 ? -1 : 1;
    // the side plane of the bridge away from the key, fading up into the brow
    ctx.save(); ctx.translate(nx + sg * 14 * k, ty * 0.42); ctx.scale(0.28, 1); ctx.fillStyle = rg(ctx, 0, 0, 2, 66 * k, [[0, col(S.dark, kid ? 0.1 : 0.2)], [0.6, col(S.dark, kid ? 0.04 : 0.08)], [1, col(S.dark, 0)]]); ellipse(ctx, 0, 0, 70 * k, 70 * k); ctx.fill(); ctx.restore();
    ctx.save(); ctx.translate(nx - sg * 8, ty * 0.32); ctx.scale(0.22, 1); ctx.fillStyle = rg(ctx, 0, 0, 2, 58 * k, [[0, col(S.light, 0.24)], [1, col(S.light, 0)]]); ellipse(ctx, 0, 0, 60, 60 * k); ctx.fill(); ctx.restore();
    const ay = Math.abs(e.yaw); if (ay > 0.12) { const s2 = e.yaw > 0 ? 1 : -1, q = clamp((ay - 0.12) * 3);   // turned: the bridge edge
        ctx.save(); ctx.filter = 'blur(1.6px)'; ctx.strokeStyle = col(S.dark, 0.17 * q * k); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(nx - s2 * 4, 0); ctx.quadraticCurveTo(nx + s2 * 8, ty * 0.5, nx + s2 * 24 * nw, ty - 2); ctx.stroke(); ctx.restore(); }   // soft: an edge of form, not a line
    // the cast shadow of the nose toward the upper lip (opposite the key)
    ctx.fillStyle = rg(ctx, nx + sg * 10, ty + 26 * k, 2, 30 * k, [[0, col(S.dark, kid ? 0.14 : 0.2)], [1, col(S.dark, 0)]]); ellipse(ctx, nx + sg * 10, ty + 26 * k, 34 * k * nw, 16 * k); ctx.fill();
    // the tip: shaped by the shadow under it, a soft round highlight on it (no outline, no disc)
    ctx.fillStyle = rg(ctx, nx + sg * 4, ty + 12 * k, 2, 30 * k * nw, [[0, col(S.dark, kid ? 0.16 : 0.24)], [0.6, col(S.dark, kid ? 0.07 : 0.1)], [1, col(S.dark, 0)]]); ellipse(ctx, nx + sg * 4, ty + 12 * k, 34 * k * nw, 14 * k); ctx.fill();
    ctx.fillStyle = rg(ctx, nx - sg * 3, ty - 4 * k, 2, 20 * k, [[0, col(S.light, kid ? 0.55 : 0.5)], [1, col(S.light, 0)]]); ellipse(ctx, nx - sg * 3, ty - 4 * k, 20 * k * nw, 17 * k); ctx.fill();
    ctx.fillStyle = 'rgba(255,242,226,0.42)'; ellipse(ctx, nx - sg * 4 * k, ty - 8 * k, 4.6 * k, 3.4 * k); ctx.fill();
    // alar wings: a soft crescent of shade along the outer edge of each wing (the crease), the far wing darker
    if (!kid || true) for (const sd of [-1, 1]) { const ax = nx + sd * 24 * nw * fl * k, ay_ = ty + 8 * k, dk = (sd === sg ? 1.25 : 0.8) * (kid ? 0.55 : 1);
        ctx.save(); ctx.filter = 'blur(1.5px)'; ctx.strokeStyle = col(S.dark, 0.3 * dk); ctx.lineWidth = 3.2 * k; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.arc(ax - sd * 6 * k, ay_ + 2 * k, 13 * nw * k, sd > 0 ? -1.1 : Math.PI + 1.1, sd > 0 ? 0.9 : Math.PI - 0.9, sd < 0); ctx.stroke(); ctx.restore(); }
    // nostrils: small, warm-dark, soft-edged, partly hidden under the tip
    for (const sd of [-1, 1]) { const qx = nx + sd * 12 * nw * fl * k, qy = ty + 17 * k; ctx.fillStyle = rg(ctx, qx, qy, 0.5, 8 * k, [[0, col(_dk(S.dark, 0.4), kid ? 0.45 : 0.68)], [0.7, col(_dk(S.dark, 0.2), kid ? 0.25 : 0.4)], [1, col(S.dark, 0)]]); ctx.beginPath(); ctx.ellipse(qx, qy, 8 * nw * fl * k, 4 * k, sd * 0.35, 0, TAU); ctx.fill(); }
    // under the tip: the columella's soft shadow; the philtrum (adults)
    if (!kid) { ctx.fillStyle = rg(ctx, nx * 0.8, ty + 40, 2, 16, [[0, col(S.dark, 0.12)], [1, col(S.dark, 0)]]); ellipse(ctx, nx * 0.8, ty + 40, 11, 14); ctx.fill();
        for (const sd of [-1, 1]) { ctx.strokeStyle = col(S.light, 0.16); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(nx * 0.8 + sd * 9, ty + 28); ctx.lineTo(nx * 0.75 + sd * 12, ty + 52); ctx.stroke(); } }
}
// ---------------------------------------------------------------- mouth
function cv2Mouth(ctx, P, e, fx, Lt, t, j, sm) {
    const S = P.skin, kid = P.child ? 1 : 0, lt = P.lipT * (kid ? 0.82 : 1), lx = Lt.x ?? 0.5, mx = fx(46);
    const my = (kid ? 110 : 124) + 6 * j, mw = (kid ? 34 : 50) * (P.mouthW || 1) * (1 + 0.24 * sm - 0.16 * (e.pout || 0)), sad = e.sad || 0, shut = clamp(e.shut ?? 0);
    const op = clamp(j * (1 - shut) + (e.talk || 0) * 0.35 + sm * sm * (1 - shut) * 0.38), gap = op * (kid ? 26 : 32);
    const cy = my - 14 * sm + 8 * sad, lipC = kid ? mix(S.lip, S.base, 0.45) : hex2rgb(S.lip), lipL = kid ? mix(S.lipL, S.base, 0.4) : hex2rgb(S.lipL);
    const XL = mx - mw, XR = mx + mw, dip = 9 * sm - 4 * sad;   // corners up on a smile, down when sad
    // V2 (Stockholm): e.lipQ, a trembling lower lip (0..1): the lower lip's lower edge shivers irregularly, a little
    // more on one side, and is drawn down a touch; the chin (mentalis) tightens under it
    const lq = clamp(e.lipQ || 0), qn = (k) => lq * (noise1(t * 23 + k * 7.1, 53) * 0.65 + noise1(t * 47 + k * 3.3, 59) * 0.35);
    const qL = qn(0) * 5.5, qR = qn(1) * 4.0, qD = lq * 3.0 + Math.abs(qn(2)) * 2.0;
    // the line where the lips meet (two lines when open): a smile curves it, sadness bows it
    const ml = (dy) => { ctx.moveTo(XL, cy); ctx.bezierCurveTo(mx - mw * 0.45, cy + dip + 7 * sm + dy, mx + mw * 0.45, cy + dip + 7 * sm + dy, XR, cy); };
    const ulTop = (kid ? 13 : 18) * lt * (1 - 0.22 * sm), llBot = (kid ? 14 : 22) * lt * (1 - 0.12 * sm);
    // the upper lip: a cupid's bow
    ctx.beginPath(); ctx.moveTo(XL - 2, cy); ctx.bezierCurveTo(mx - mw * 0.7, cy - ulTop * 0.4, mx - mw * 0.36, my - ulTop - 2, mx - 9, my - ulTop + 1); ctx.quadraticCurveTo(mx, my - ulTop + 6, mx + 9, my - ulTop + 1);
    ctx.bezierCurveTo(mx + mw * 0.36, my - ulTop - 2, mx + mw * 0.7, cy - ulTop * 0.4, XR + 2, cy);
    ctx.bezierCurveTo(mx + mw * 0.45, cy + dip + 7 * sm - gap * 0.35, mx - mw * 0.45, cy + dip + 7 * sm - gap * 0.35, XL - 2, cy); ctx.closePath();
    ctx.fillStyle = lg(ctx, 0, my - ulTop, 0, cy + 6, [[0, col(_dk(lipC, 0.06))], [1, col(_dk(lipC, 0.22))]]); ctx.fill();
    // the opening (teeth, the dark of the mouth)
    if (gap > 1.5) {
        ctx.save(); ctx.beginPath(); ml(-gap * 0.35); ctx.bezierCurveTo(mx + mw * 0.45, cy + dip + 7 * sm + gap, mx - mw * 0.45, cy + dip + 7 * sm + gap, XL, cy); ctx.closePath();
        ctx.fillStyle = '#3a1416'; ctx.fill(); ctx.clip();
        ctx.fillStyle = col('#b8545a', 0.7); ellipse(ctx, mx, cy + dip + 7 * sm + gap * 0.85, mw * 0.55, gap * 0.4); ctx.fill();   // tongue
        if (sm > 0.2 || op > 0.3) { ctx.fillStyle = lg(ctx, 0, cy - gap * 0.4, 0, cy + gap * 0.3, [[0, '#fbf6ee'], [1, '#d8cfc4']]); ctx.beginPath(); ctx.moveTo(XL + 6, cy - 6); ctx.bezierCurveTo(mx - mw * 0.4, cy + dip + 7 * sm - gap * 0.4, mx + mw * 0.4, cy + dip + 7 * sm - gap * 0.4, XR - 6, cy - 6);
            ctx.lineTo(XR - 8, cy + 2); ctx.bezierCurveTo(mx + mw * 0.4, cy + dip + 7 * sm + gap * 0.12, mx - mw * 0.4, cy + dip + 7 * sm + gap * 0.12, XL + 8, cy + 2); ctx.closePath(); ctx.fill();
            ctx.strokeStyle = 'rgba(150,120,110,0.35)'; ctx.lineWidth = 1.2; for (let k = -2; k <= 2; k++) { const tx = mx + k * mw * 0.2 + (kid && k === 0 ? 3 : 0); ctx.beginPath(); ctx.moveTo(tx, cy + dip + 7 * sm - gap * 0.35); ctx.lineTo(tx, cy + dip + 7 * sm + gap * 0.1); ctx.stroke(); } }
        ctx.restore();
    }
    // the lower lip: fuller, with a soft highlight
    ctx.beginPath(); ctx.moveTo(XL, cy); ctx.bezierCurveTo(mx - mw * 0.45, cy + dip + 7 * sm + gap * 0.65, mx + mw * 0.45, cy + dip + 7 * sm + gap * 0.65, XR, cy);
    ctx.bezierCurveTo(mx + mw * 0.6, cy + llBot + gap * 0.9 + 2 * sm + qD + qR, mx - mw * 0.6, cy + llBot + gap * 0.9 + 2 * sm + qD + qL, XL, cy); ctx.closePath();
    ctx.fillStyle = lg(ctx, 0, cy, 0, cy + llBot + gap, [[0, col(_dk(lipL, 0.12))], [0.6, col(lipL)], [1, col(_dk(lipL, 0.1))]]); ctx.fill();
    if (lq > 0.02) { ctx.fillStyle = rg(ctx, mx, cy + llBot + gap + 30, 2, 30, [[0, col(S.dark, 0.16 * lq)], [1, col(S.dark, 0)]]); ellipse(ctx, mx + (qL - qR) * 0.6, cy + llBot + gap + 30 + qD * 0.4, mw * 0.55, 14); ctx.fill();
        ctx.strokeStyle = col(S.dark, 0.12 * lq); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(mx - mw * 0.5, cy + llBot + gap + 16 + qD); ctx.quadraticCurveTo(mx, cy + llBot + gap + 22 + qD + (qL + qR) * 0.3, mx + mw * 0.5, cy + llBot + gap + 16 + qD); ctx.stroke(); }
    ctx.fillStyle = rg(ctx, mx + lx * 8, cy + llBot * 0.5 + gap * 0.8, 1, mw * 0.4, [[0, 'rgba(255,240,232,0.32)'], [1, 'rgba(255,240,232,0)']]); ellipse(ctx, mx + lx * 8, cy + llBot * 0.5 + gap * 0.8, mw * 0.38, llBot * 0.3); ctx.fill();
    // the line between the lips, soft at the corners; small corner shadows; the shadow under the lower lip
    ctx.strokeStyle = col(_dk(lipC, 0.55), gap > 1.5 ? 0.35 : 0.7); ctx.lineWidth = kid ? 2.2 : 2.6; ctx.lineCap = 'round'; ctx.beginPath(); ml(gap > 1.5 ? -gap * 0.35 : 0); ctx.stroke();
    for (const sd of [-1, 1]) { const r_ = kid ? 5 : 7; ctx.fillStyle = rg(ctx, mx + sd * (mw + 1), cy - 1, 0.5, r_, [[0, col(S.dark, kid ? 0.16 : 0.24)], [1, col(S.dark, 0)]]); ellipse(ctx, mx + sd * (mw + 1), cy - 1, r_, r_); ctx.fill(); }
    if (!kid && sm > 0.45) for (const sd of [-1, 1]) { ctx.strokeStyle = col(S.dark, 0.22 * (sm - 0.45)); ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(mx + sd * (mw + 2), cy + 1); ctx.quadraticCurveTo(mx + sd * (mw + 9), cy - 3, mx + sd * (mw + 8), cy - 12); ctx.stroke(); }
    if (kid && sm > 0.4) for (const sd of [-1, 1]) { ctx.fillStyle = col(S.dark, 0.14 * (sm - 0.4)); ellipse(ctx, mx + sd * (mw + 14), cy + 6, 4, 5); ctx.fill(); }   // dimples
    ctx.fillStyle = rg(ctx, mx, cy + llBot + gap + 12, 2, 26, [[0, col(S.dark, 0.18)], [1, col(S.dark, 0)]]); ellipse(ctx, mx, cy + llBot + gap + 12, mw * 0.7, 12); ctx.fill();
}
// ---------------------------------------------------------------- hook into the cast: V2 personas use cvFace2
{ const _hvFace1 = hvFace;
  hvFace = function (ctx, x, y, s, P, ex, Lt, t, o = {}) { if (!P.v2) return _hvFace1(ctx, x, y, s, P, ex, Lt, t, o); cvFace2(ctx, x, y, s, P, ex, Lt, t, o); hvFaceFront(ctx, x, y, s, P, ex, Lt, t); }; }
// ---------------------------------------------------------------- Lily's hair, V2: a soft wispy fringe and pigtails that swing
// e.hairSwing: the pigtails' swing (radians, + = toward screen right), from the shot's head motion (cvFollow);
// e.hairBounce: a vertical bounce of the tails (units); both default to a small idle sway.
function cv2Pigtails(ctx, P, e, Lt, t, fx) {
    const hc = P.hairCol, yaw = clamp(e.yaw || 0, -0.5, 0.5), lx = Lt.x ?? 0.5, sd0 = P.seed || 1;
    const idle = 0.05 * fbm(t * 0.7, sd0) + 0.03 * Math.sin(t * 2.1);
    for (const sd of [-1, 1]) {
        const far = sd === (yaw > 0 ? -1 : 1), k = far ? 1 - Math.abs(yaw) * 0.75 : 1, bx = sd * 150 * k + fx(-10), by = -186;
        const sw = (e.hairSwing || 0) * (sd > 0 ? 1 : 0.85) + idle * (sd > 0 ? 1 : -0.8), bo = (e.hairBounce || 0) + (e.hairLag || 0) * 18;
        // the rest shape: out from the scrunchie, a full curve over and down, the ends curling under
        const rest = [[0, 0], [sd * 40, -10], [sd * 78, 22], [sd * 98, 84], [sd * 96, 150], [sd * 82, 206], [sd * 60, 246], [sd * 44, 262]];
        const pts = rest.map(([x, y], i) => { const u = i / (rest.length - 1), a = sw * Math.pow(u, 1.25) * 1.1, ca = Math.cos(a), sa = Math.sin(a), yy = y + bo * u * u;
            return [bx + x * ca - yy * sa, by + x * sa + yy * ca]; });
        const lit = sd * lx > 0 ? 1 : 0.6;
        // three locks: a back lock (darker), the main body, a front lock that splits off near the end
        ctx.save(); if (far) ctx.globalAlpha = 0.98;
        cvRibbon(ctx, hc, pts.map(([x, y], i) => [x + sd * 6, y + 6]), [14, 28, 36, 38, 34, 26, 16, 6], Lt.key || '#ffe0b0', lit * 0.6, { lx: lx * sd, seed: sd0 + (sd > 0 ? 11 : 17), n: 14, dark: 0.2 });
        cvRibbon(ctx, hc, pts, [16, 30, 40, 42, 38, 30, 18, 6], Lt.key || '#ffe0b0', lit, { lx: lx * sd, seed: sd0 + (sd > 0 ? 3 : 7), n: 22, dark: 0.05 });
        const fl = pts.slice(2).map(([x, y], i) => [x - sd * (6 + i * 3), y + i * 3]);
        cvRibbon(ctx, hc, fl, [12, 16, 16, 13, 9, 3], Lt.key || '#ffe0b0', lit, { lx: lx * sd, seed: sd0 + (sd > 0 ? 5 : 9), n: 8, dark: 0.0 });
        // wisps at the tips, flicking with the swing
        const tp = pts[pts.length - 2]; ctx.strokeStyle = col(hc, 0.55); ctx.lineCap = 'round';
        for (let q = 0; q < 7; q++) { ctx.lineWidth = 1.2 + (q % 3) * 0.4; ctx.beginPath(); ctx.moveTo(tp[0] - sd * (10 - q * 3), tp[1] - 26); ctx.quadraticCurveTo(tp[0] + sd * (q * 2 - 4) + sw * 10, tp[1] + 6, tp[0] + sd * (q * 4 - 10) + sw * 24, tp[1] + 16 + (q % 4) * 4); ctx.stroke(); }
        ctx.restore();
    }
}
// the hair over the skull, combed from a centre part down and out to the two bunches (it reads as pulled-up hair)
function cv2LilyCap(ctx, P, e, Lt, t, fx) {
    const hc = P.hairCol, lx = Lt.x ?? 0.5, key = Lt.key || '#ffe0b0', yaw = clamp(e.yaw || 0, -0.5, 0.5);
    const sh = (x, y) => [x + (Math.abs(x) > 110 && x * yaw < 0 ? fx(-16) * 1.3 : fx(y < -200 ? -14 : 4)), y];
    const pts = [[-150, -46], [-166, -130], [-160, -200], [-120, -270], [-50, -304], [0, -308], [50, -304], [120, -270], [160, -200], [166, -130], [150, -46], [140, -80], [128, -112], [96, -126], [50, -132], [0, -130], [-50, -132], [-96, -126], [-128, -112], [-140, -80]].map(([x, y]) => sh(x, y));
    const path = () => smoothPath(ctx, pts, true, 0.85);
    ctx.save(); ctx.filter = 'blur(6px)'; ctx.globalAlpha = 0.3; ctx.translate(0, 10); path(); ctx.fillStyle = col(P.skin.dark); ctx.fill(); ctx.restore();   // its shadow on the head
    ctx.save(); path(); ctx.clip();
    ctx.fillStyle = rg(ctx, lx * 70 + fx(-8), -250, 10, 260, [[0, col(_lt(hc, 0.12))], [0.65, col(hc)], [1, col(_dk(hc, 0.4))]]); ctx.fillRect(-240, -340, 480, 360);
    const px = fx(-6), r = rngFrom((P.seed || 1) * 9 + 1); ctx.lineCap = 'round';
    for (let i = 0; i < 150; i++) { const sd = i % 2 ? 1 : -1, y0 = lerp(-300, -210, r()), bx = sd * 152 + fx(-10), by = -190 + (r() - 0.5) * 30, lite = r() < 0.32;
        ctx.strokeStyle = lite ? col(_lt(hc, 0.32), (0.14 + 0.14 * r()) * (sd * lx > 0 ? 1 : 0.6)) : col(_dk(hc, 0.3), 0.16 + 0.16 * r()); ctx.lineWidth = 0.8 + r() * 1.2;
        ctx.beginPath(); ctx.moveTo(px + sd * 2, y0); ctx.quadraticCurveTo(px + sd * (50 + r() * 40), y0 + (r() - 0.3) * 30, bx - sd * (r() * 10), by); ctx.stroke(); }
    ctx.save(); ctx.filter = 'blur(8px)'; for (const sd of [-1, 1]) { ctx.strokeStyle = col(_lt(hc, 0.42), (sd * lx > 0 ? 0.3 : 0.14) * (Lt.k ?? 1)); ctx.lineWidth = 26; ctx.beginPath(); ctx.moveTo(px + sd * 20, -284); ctx.quadraticCurveTo(px + sd * 90, -270, sd * 140 + fx(-8), -214); ctx.stroke(); } ctx.restore();
    ctx.fillStyle = rg(ctx, lx * 60, -220, 4, 150, [[0, col(key, 0.12 * (Lt.k ?? 1))], [1, col(key, 0)]]); ctx.fillRect(-240, -340, 480, 360);
    ctx.restore();
    ctx.save(); ctx.filter = 'blur(1px)'; ctx.strokeStyle = col(mix(P.skin.base, hc, 0.45), 0.5); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(px, -306); ctx.lineTo(px + 1, -262); ctx.stroke(); ctx.restore();   // the part
    ctx.save(); ctx.filter = 'blur(2.5px)'; ctx.strokeStyle = col(hc, 0.5); ctx.lineWidth = 4; path(); ctx.stroke(); ctx.restore();
    cv2HairRim(ctx, Lt, path);
}
function cv2Fringe(ctx, P, e, Lt, t, fx) {
    const hc = P.hairCol, lx = Lt.x ?? 0.5, r = rngFrom((P.seed || 1) * 3 + 41), wob = (e.hairLag || 0) * 6 + fbm(t * 0.8, 4) * 1.5;
    // clumps from a hairline arc, each a tapered lock ending at its own length; skin shows between a few of them
    const N = 11, clumps = [];
    for (let k = 0; k < N; k++) { const u = k / (N - 1), xb = lerp(-128, 128, u) + (r() - 0.5) * 10, edge = Math.pow(Math.abs(u - 0.5) * 2, 2.4);
        clumps.push({ xb, yb: -80 - edge * 40 - r() * 8 + (k === 4 || k === 7 ? 5 : 0), w: 17 + r() * 7 - edge * 4, bend: (u - 0.5) * 20 + (r() - 0.5) * 8, lite: r() });
    }
    ctx.save(); ctx.lineCap = 'round';
    // the soft mass under the clumps (so the hairline never shows a hard edge)
    // cast shadow of the fringe on the forehead (soft)
    ctx.save(); ctx.filter = 'blur(7px)'; ctx.fillStyle = col(P.skin.dark, 0.26); ctx.beginPath(); ctx.moveTo(clumps[0].xb + fx(4), clumps[0].yb - 18);
    for (const c of clumps) ctx.lineTo(c.xb + c.bend + fx(4) + 2, c.yb + 6); ctx.lineTo(clumps[N - 1].xb + fx(4), clumps[N - 1].yb - 18); ctx.lineTo(0, -140); ctx.closePath(); ctx.fill(); ctx.restore();
    for (const c of clumps) {
        const edge = Math.pow(Math.abs(c.xb) / 128, 2), xt = c.xb * (0.45 + 0.4 * edge) + fx(-6), yt = -232 + edge * 80, xe = c.xb + c.bend + fx(4) + wob * (0.4 + Math.abs(c.xb) / 200), ye = c.yb, w = c.w;
        const hcl = c.lite < 0.3 ? _lt(hc, 0.12) : hc;   // tops fade into the cap, so no seam shows where the fringe starts
        const g = lg(ctx, 0, yt, 0, ye, [[0, col(hcl, 0)], [0.3, col(hcl, 0.9)], [0.75, col(hcl)], [1, col(_dk(hc, 0.05))]]);
        ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(xt - w * 0.6, yt);
        ctx.bezierCurveTo(lerp(xt, xe, 0.4) - w * 1.1, lerp(yt, ye, 0.45), xe - w * 0.9, ye - 22, xe - w * 0.14, ye - 1);   // a soft tip, slightly pointed
        ctx.quadraticCurveTo(xe + w * 0.04, ye + 2, xe + w * 0.2, ye - 3);
        ctx.bezierCurveTo(xe + w * 0.7, ye - 24, lerp(xt, xe, 0.4) + w * 1.1, lerp(yt, ye, 0.45), xt + w * 0.6, yt); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = col(_dk(hc, 0.35), 0.35); ctx.lineWidth = 1.3; ctx.beginPath(); ctx.moveTo(xt + w * 0.5, yt + 10); ctx.bezierCurveTo(lerp(xt, xe, 0.4) + w * 0.8, lerp(yt, ye, 0.45), xe + w * 0.4, ye - 20, xe + 1, ye - 2); ctx.stroke();
    }
    // fine strands over the clumps; a few stray hairs past the tips
    for (let q = 0; q < 70; q++) { const c = clumps[Math.floor(r() * N)], v = (r() - 0.5) * c.w * 1.2, xe = c.xb + c.bend + fx(4) + v * 0.4 + wob * 0.5, ye = c.yb - 4 - r() * 14;
        ctx.strokeStyle = r() < 0.4 ? col(_lt(hc, 0.4), 0.3) : col(_dk(hc, 0.4), 0.3); ctx.lineWidth = 0.7 + r() * 1.0;
        ctx.beginPath(); ctx.moveTo(c.xb * 0.34 + fx(-6) + v * 0.5, -222); ctx.quadraticCurveTo(lerp(c.xb * 0.34, c.xb, 0.6) + v, -150, xe, ye); ctx.stroke(); }
    for (let q = 0; q < 9; q++) { const c = clumps[Math.floor(r() * N)], xe = c.xb + c.bend + fx(4); ctx.strokeStyle = col(hc, 0.4); ctx.lineWidth = 0.9;
        ctx.beginPath(); ctx.moveTo(xe - 4, c.yb - 16); ctx.quadraticCurveTo(xe + (r() - 0.5) * 12, c.yb + 2, xe + (r() - 0.5) * 18, c.yb + 6 + r() * 8); ctx.stroke(); }
    // the sheen band across the fringe
    ctx.save(); ctx.filter = 'blur(6px)'; ctx.strokeStyle = col(_lt(hc, 0.45), 0.3 * (lx > 0 ? 1 : 0.6)); ctx.lineWidth = 20; ctx.beginPath(); ctx.moveTo(-96 + fx(4), -170); ctx.quadraticCurveTo(fx(-2), -198, 96 + fx(4), -170); ctx.stroke(); ctx.restore();
    // baby hairs at the temples
    ctx.strokeStyle = col(hc, 0.5); ctx.lineWidth = 1;
    for (const sd of [-1, 1]) for (let q = 0; q < 6; q++) { const x0 = sd * (134 + q * 2) + fx(-6), y0 = -112 + q * 9; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(x0 + sd * 6, y0 + 10, x0 + sd * 3, y0 + 20); ctx.stroke(); }
    ctx.restore();
}
{ const _hb = ttHairBack, _h = ttHair;
  ttHairBack = function (ctx, P, e, Lt, t, fx) { if (P.v2 && P.hair === 'bunches') return cv2Pigtails(ctx, P, e, Lt, t, fx); return _hb(ctx, P, e, Lt, t, fx); };
  ttHair = function (ctx, P, e, Lt, t, fx) {
      if (!(P.v2 && P.hair === 'bunches')) return _h(ctx, P, e, Lt, t, fx);
      const yaw = clamp(e.yaw || 0, -0.5, 0.5);
      cv2LilyCap(ctx, P, e, Lt, t, fx);
      cv2Fringe(ctx, P, e, Lt, t, fx);
      for (const sd of [-1, 1]) { const far = sd === (yaw > 0 ? -1 : 1), k = far ? 1 - Math.abs(yaw) * 0.75 : 1, bx = sd * 152 * k + fx(-10), by = -188, sc = P.scrunch || '#f2c230';   // scrunchies: gathered fabric
          if (far && Math.abs(yaw) > 0.35) continue;
          ctx.fillStyle = col(_dk(sc, 0.35)); ellipse(ctx, bx, by + 2, 27, 30); ctx.fill();
          for (let q = 0; q < 9; q++) { const a = q / 9 * TAU + 0.2, px = bx + Math.cos(a) * 14, py = by + Math.sin(a) * 17; ctx.fillStyle = lg(ctx, px - 8, py - 8, px + 8, py + 8, [[0, col(_lt(sc, 0.25))], [1, col(_dk(sc, 0.2))]]); ellipse(ctx, px, py, 12, 10, a); ctx.fill(); }
          ctx.fillStyle = rg(ctx, bx - 6, by - 8, 2, 20, [[0, col(_lt(sc, 0.45), 0.8)], [1, col(sc, 0)]]); ellipse(ctx, bx - 4, by - 6, 14, 12); ctx.fill();
          ctx.strokeStyle = col(_dk(sc, 0.45), 0.5); ctx.lineWidth = 1.4; for (let q = 0; q < 9; q++) { const a = q / 9 * TAU + 0.55; ctx.beginPath(); ctx.moveTo(bx + Math.cos(a) * 8, by + Math.sin(a) * 9); ctx.lineTo(bx + Math.cos(a) * 24, by + Math.sin(a) * 27); ctx.stroke(); } }
  }; }
// a stateless follow-through: the response of a damped spring to a driving signal f(t), as a convolution over the
// recent past (every frame a pure function of t). Returns the lagging value; drive - follow = the swing.
function cvFollow(f, t, freq = 2.2, zeta = 0.28, T = 1.4, n = 42) {
    const w0 = TAU * freq, wd = w0 * Math.sqrt(1 - zeta * zeta), dt = T / n; let acc = 0, norm = 0;
    for (let i = 0; i <= n; i++) { const tau = i * dt, h = Math.exp(-zeta * w0 * tau) * Math.sin(wd * tau) * (i === 0 ? 0.5 : 1); acc += h * f(t - tau); norm += h; }
    return acc / (norm || 1);
}
// ---------------------------------------------------------------- Maya's hair, V2: one soft mass with a deep side part, the
// crown combed across from the part to the right temple (the sweep is part of the mass, not a separate roll), curtains
// that fall in waves to the shoulder, the left side tucked behind the ear. e.hairLag / e.hairSwing move the ends.
function cv2MayaHair(ctx, P, e, Lt, t, fx) {
    const hc = P.hairCol, lx = Lt.x ?? 0.5, key = Lt.key || '#ffe0b0', yaw = clamp(e.yaw || 0, -0.5, 0.5), sd0 = P.seed || 1;
    const lit = sd => sd * lx > 0 ? 1 : 0.6, sw = fbm(t * 0.5, sd0 * 2) * 6 + (e.hairLag || 0) * 24 + (e.hairSwing || 0) * 60;
    if (P.hoop && !(yaw > 0.3)) { const ex_ = 150 * P.w - fx(10), a = fbm(t * 1.3, 9) * 0.1 + (e.hairLag || 0) * 0.25 + (e.hairSwing || 0) * 0.4;   // a small gold hoop on the tucked ear
        ctx.save(); ctx.translate(ex_ + 4, 66); ctx.rotate(a); ctx.strokeStyle = '#7a5418'; ctx.lineWidth = 5.5; ctx.beginPath(); ctx.arc(0, 14, 13, -1.2, TAU - 1.9); ctx.stroke(); ctx.strokeStyle = '#e8c060'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 14, 13, -1.2, TAU - 1.9); ctx.stroke(); ctx.fillStyle = 'rgba(255,246,210,0.9)'; ellipse(ctx, -8, 8, 2.4, 2); ctx.fill(); ctx.restore(); }
    // the curtain on her right (screen left): over the ear to the shoulder in two waves; a second lock in front
    { const far = (yaw > 0), o = fx(-10) * (far ? 1.3 : 1);
      cvRibbon(ctx, hc, cvWave(-148 + o, -170, -186 + sw, 330, 13, 1.7, 0.3, 9), [30, 36, 42, 46, 48, 48, 46, 40, 32, 18], key, lit(-1), { lx: -lx, seed: 31, n: 24 });
      cvRibbon(ctx, hc, cvWave(-124 + o, -150, -148 + sw * 0.8, 250, 10, 1.9, 1.2, 8), [18, 24, 28, 30, 30, 27, 22, 15, 8], key, lit(-1) * 0.95, { lx: -lx, seed: 33, n: 12, dark: 0.0 }); }
    // the tucked side (screen right): back over the ear, then a short wavy fall behind it
    { const o = fx(-10); ctx.save(); ctx.globalAlpha = 0.96;
      cvRibbon(ctx, hc, cvWave(150 + o, -120, 192 + sw * 0.6, 300, 11, 1.5, 2.4, 9), [16, 24, 30, 34, 38, 38, 36, 30, 24, 14], key, lit(1) * 0.8, { lx, seed: 35, n: 14, dark: 0.16 }); ctx.restore(); }
    // the mass over the skull. Hairline: from the left temple up to the part, then a soft sag across the forehead to the right temple
    const sh = (x, y) => [x + (Math.abs(x) > 110 && x * yaw < 0 ? fx(-16) * 1.3 : fx(y < -200 ? -14 : 4)), y];
    const pts = [[-160, -10], [-172, -110], [-160, -205], [-112, -280], [-34, -314], [56, -308], [130, -268], [168, -192], [174, -104], [160, -30],
                 [148, -62], [136, -100], [108, -128], [68, -146], [24, -156], [-20, -168], [-50, -186], [-74, -150], [-106, -112], [-130, -80], [-146, -40]].map(([x, y]) => sh(x, y));
    const path = () => smoothPath(ctx, pts, true, 0.8);
    ctx.save(); ctx.filter = 'blur(7px)'; ctx.globalAlpha = 0.32; ctx.translate(4, 12); path(); ctx.fillStyle = col(P.skin.dark); ctx.fill(); ctx.restore();   // its soft shadow on the forehead
    const px = -54 + fx(-8);   // the part
    ctx.save(); path(); ctx.clip();
    ctx.fillStyle = rg(ctx, lx * 70 + fx(-6), -250, 10, 280, [[0, col(_lt(hc, 0.1))], [0.6, col(hc)], [1, col(_dk(hc, 0.45))]]); ctx.fillRect(-260, -340, 520, 400);
    // broad soft bands of light following the comb direction (the volume of the sweep)
    ctx.save(); ctx.filter = 'blur(10px)'; ctx.lineCap = 'round';
    ctx.strokeStyle = col(_lt(hc, 0.4), (lx > 0 ? 0.3 : 0.16) * (Lt.k ?? 1)); ctx.lineWidth = 40; ctx.beginPath(); ctx.moveTo(px + 20, -276); ctx.bezierCurveTo(30, -280, 120, -250, 160 + fx(-6), -170); ctx.stroke();
    ctx.strokeStyle = col(_lt(hc, 0.3), (lx > 0 ? 0.2 : 0.1) * (Lt.k ?? 1)); ctx.lineWidth = 26; ctx.beginPath(); ctx.moveTo(px + 30, -220); ctx.bezierCurveTo(10, -200, 90, -180, 150 + fx(-6), -110); ctx.stroke();
    ctx.strokeStyle = col(_lt(hc, 0.32), (lx < 0 ? 0.24 : 0.12) * (Lt.k ?? 1)); ctx.lineWidth = 30; ctx.beginPath(); ctx.moveTo(px - 16, -262); ctx.quadraticCurveTo(-130, -250, -160 + fx(-6), -150); ctx.stroke();
    ctx.restore();
    // strands combed from the part: across the crown and down to the right temple; a shorter fall down the left side
    const r = rngFrom(sd0 * 7 + 3); ctx.lineCap = 'round';
    for (let i = 0; i < 150; i++) { const right = i % 3 !== 0, y0 = lerp(-306, -200, r()), lite = r() < 0.26;
        ctx.strokeStyle = lite ? col(_lt(hc, 0.32), (0.07 + 0.09 * r()) * (right === (lx > 0) ? 1 : 0.6)) : col(_dk(hc, 0.35), 0.16 + 0.16 * r()); ctx.lineWidth = 0.8 + r() * 1.3;
        ctx.beginPath(); ctx.moveTo(px + (right ? 1 : -1) * (2 + r() * 12), y0 + 6);
        if (right) { const ey = lerp(-200, -40, r()), ex = 150 + r() * 26 + fx(-6); ctx.bezierCurveTo(px + 60 + r() * 30, y0 - 14, ex - 40, lerp(y0, ey, 0.3) - 20, ex, ey); }
        else { const ey = lerp(-160, 0, r()), ex = -150 - r() * 22 + fx(-6); ctx.bezierCurveTo(px - 30, y0 - 8, ex + 10, lerp(y0, ey, 0.25), ex, ey); }
        ctx.stroke(); }
    // the front edge of the sweep catches the key, and a fine darker line where the hair turns under at the hairline
    ctx.save(); ctx.filter = 'blur(2px)'; ctx.strokeStyle = col(_dk(hc, 0.5), 0.45); ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(-50 + fx(4), -186); ctx.bezierCurveTo(-10 + fx(4), -168, 90 + fx(4), -146, 150 + fx(4), -60); ctx.stroke(); ctx.restore();
    ctx.fillStyle = rg(ctx, lx * 60, -220, 4, 160, [[0, col(key, 0.12 * (Lt.k ?? 1))], [1, col(key, 0)]]); ctx.fillRect(-260, -340, 520, 400);
    ctx.restore();
    // the part, and a soft edge (no ink)
    ctx.save(); ctx.filter = 'blur(0.8px)'; ctx.strokeStyle = col(mix(P.skin.base, hc, 0.55), 0.5); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(px, -312); ctx.quadraticCurveTo(px + 2, -260, px + 4, -200); ctx.stroke(); ctx.restore();
    ctx.save(); ctx.filter = 'blur(1.6px)'; ctx.strokeStyle = col(hc, 0.6); ctx.lineWidth = 3; path(); ctx.stroke(); ctx.restore();
    cv2HairRim(ctx, Lt, path);
    // a few flyaways
    ctx.strokeStyle = col(_lt(hc, 0.35), 0.3); ctx.lineWidth = 1.1; for (let k = 0; k < 7; k++) { const a0 = -2.5 + k * 0.32, x0 = Math.cos(a0) * 166 + fx(-8), y0 = -130 + Math.sin(a0) * 180; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(x0 * 1.08 + fbm(t + k, k) * 6, y0 - 14, x0 * 1.14 + 6 * Math.sin(k), y0 - 4); ctx.stroke(); }
}
{ const _h = ttHair; ttHair = function (ctx, P, e, Lt, t, fx) { if (P.v2 && P.hair === 'wavy') return cv2MayaHair(ctx, P, e, Lt, t, fx);
    // the V1 caps (side, crop, tousled, curly) were cut for the V1 skull: on the V2 skull they sit a little wide of it
    if (P.v2 && !P.child && ['side', 'crop', 'tousled', 'curly'].includes(P.hair)) { ctx.save(); ctx.translate(0, -40 + (P.hairDY || 0)); ctx.scale(P.hairSX ?? 1.08, P.hairSY ?? 1.04); ctx.translate(0, 40); _h(ctx, P, e, Lt, t, fx); ctx.restore(); return; }
    return _h(ctx, P, e, Lt, t, fx); }; }

// the rim light along a hair mass on the key side: a stroke that fades across the head (never a clipped hard edge)
function cv2HairRim(ctx, Lt, path) {
    if (!Lt.rim || (Lt.rimK ?? 0) <= 0.05) return; const sg = (Lt.x ?? 0.5) >= 0 ? 1 : -1, a = 0.28 * Math.min(1.4, Lt.rimK);
    ctx.save(); ctx.filter = 'blur(4px)'; ctx.strokeStyle = lg(ctx, -sg * 60, 0, sg * 170, 0, [[0, col(Lt.rim, 0)], [0.5, col(Lt.rim, a * 0.6)], [1, col(Lt.rim, a)]]);
    ctx.lineWidth = 8; path(); ctx.stroke(); ctx.restore();
}
