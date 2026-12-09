// ============================================================================
// YELLOW FEVER V2 · heads and faces.
// The head is a stack of 3-D cross-sections; its silhouette is computed per row for any yaw/pitch, so a 3/4 turn
// shows the far cheek contour, the near ear and the nose breaking the profile, like a drawn turnaround.
// Features are 3-D points projected with the same rotation. Units: eye line y = 0, crown ≈ -118, chin ≈ +94.
// ============================================================================
'use strict';
const EX0 = {
    browIn: 0, browOut: 0, browDown: 0, browAsym: 0, lid: 1, lidL: null, lidR: null, low: 0, gx: 0, gy: 0, pupil: 1,
    open: 0, wide: 0, smile: 0, frown: 0, teeth: 0, tremble: 0, tear: 0, stream: 0, sweat: 0, sick: 0, flush: 0, pale: 0,
    tired: 0, yaw: 0, pitch: 0, roll: 0, blink: 0, cry: 0, oh: 0, sneer: 0, glow: 0,
};
const EXP = {
    neutral: {},
    smile: { smile: 0.75, low: 0.25, browOut: 0.15 },
    laugh: { smile: 1, open: 0.45, teeth: 0.8, low: 0.45, browIn: 0.15 },
    joy: { smile: 0.9, open: 0.18, teeth: 0.6, low: 0.35, browIn: 0.2, browOut: 0.25 },
    worry: { browIn: 0.7, browDown: 0.15, frown: 0.25, lid: 0.95 },
    fear: { browIn: 0.95, browOut: 0.3, lid: 1.25, open: 0.25, wide: -0.2, frown: 0.2, pupil: 0.75 },
    terror: { browIn: 1, browOut: 0.5, lid: 1.35, open: 0.6, wide: 0.15, teeth: 0.3, pupil: 0.6, frown: 0.3 },
    pain: { browIn: 0.8, browDown: 0.6, lid: 0.45, low: 0.5, open: 0.25, wide: 0.35, teeth: 0.7, frown: 0.5 },
    grief: { browIn: 1, browDown: 0.2, lid: 0.6, low: 0.3, frown: 0.8, open: 0.1, tremble: 0.6, tear: 0.8 },
    sob: { browIn: 1, browDown: 0.35, lid: 0.35, low: 0.6, frown: 0.9, open: 0.4, wide: 0.2, tremble: 1, tear: 1, stream: 0.8 },
    exhausted: { browIn: 0.35, lid: 0.55, low: 0.1, frown: 0.25, tired: 0.8 },
    fever: { browIn: 0.55, browDown: 0.25, lid: 0.5, low: 0.2, open: 0.12, frown: 0.2, sweat: 0.8, flush: 0.5, tired: 0.6 },
    confused: { browIn: 0.4, browAsym: 0.5, frown: 0.15, gx: 0.2 },
    stern: { browDown: 0.6, frown: 0.25, lid: 0.85 },
    determined: { browDown: 0.45, smile: -0.05, lid: 0.9, frown: 0.1 },
    shock: { browIn: 0.6, browOut: 0.7, lid: 1.4, open: 0.55, wide: -0.3, oh: 1, pupil: 0.55 },
    hope: { browIn: 0.55, browOut: 0.25, smile: 0.45, lid: 1.05, tear: 0.4 },
    pray: { browIn: 0.55, lid: 0.15, frown: 0.2 },
    asleep: { lid: 0.02, smile: 0.05 },
    dead: { lid: 0.08, open: 0.12, pale: 1 },
    doubt: { browIn: 0.5, browDown: 0.35, browAsym: 0.4, frown: 0.3, lid: 0.8, gx: -0.4, gy: 0.2 },
};
function E(name, extra = {}) { return Object.assign({}, EX0, EXP[name] || {}, extra); }
function blendEx(a, b, u) { const o = {}; for (const k in EX0) { const x = a[k] ?? EX0[k], y = b[k] ?? EX0[k]; o[k] = (typeof x === 'number' && typeof y === 'number') ? lerp(x, y, u) : (u < .5 ? x : y); } return o; }
// a blink schedule: pure function of t and a seed
function blinkAt(t, seed = 1, rate = 1) {
    const per = 3.2 / rate; const k = Math.floor(t / per + hash(seed)), ph = t - (k - hash(seed)) * per - hash(seed * 3 + k) * per * 0.6;
    return ph >= 0 && ph < 0.16 ? Math.sin(Math.PI * ph / 0.16) : 0;
}

// ---------------------------------------------------------------- the sculpted head model
// cross-section key rows: [y, halfWidth, frontDepth, backDepth]; interpolated to fine rows; each row has a polar
// profile with anatomical bumps (cheekbones, jaw angle, brow ridge, temple hollow) so a turned head shows real contours.
const HEADKEYS = [
    [-122, 0, 30, 40], [-117, 32, 42, 50], [-107, 52, 56, 64], [-92, 65, 64, 74], [-72, 73, 70, 82], [-48, 76, 73, 84],
    [-22, 75, 75, 80], [0, 74, 75, 72], [16, 73, 74, 64], [32, 68, 73, 52], [46, 61, 72, 40], [58, 53, 71, 30],
    [69, 44, 70, 20], [79, 34, 67, 12], [87, 24, 63, 6], [93, 14, 58, 3], [96.5, 0, 52, 0],
];
const HMODEL = {};
function headModel(C) {
    const key = C.name + (C.seed || 0); if (HMODEL[key]) return HMODEL[key];
    const F = C.face || {};
    const fw = F.w ?? 1, jw = F.jaw ?? 1, ch = F.chin ?? 1, ck = F.cheek ?? 1, cr = F.crown ?? 1;
    const K = HEADKEYS.map(([y, a, zf, zb]) => {
        let s = fw;
        if (y > 20) s *= lerp(1, jw, smooth((y - 20) / 50));
        let yy = y > 40 ? 40 + (y - 40) * ch : y;
        if (y < -60) yy = -60 + (y + 60) * cr;
        return [yy, a * s, zf * (y > 40 ? lerp(1, ch, 0.5) : 1), zb];
    });
    const rows = [];
    for (let i = 0; i < K.length - 1; i++) {
        const n = Math.max(2, Math.round((K[i + 1][0] - K[i][0]) / 2.5));
        for (let k = 0; k < n; k++) {
            const u = k / n, p0 = K[Math.max(0, i - 1)], p1 = K[i], p2 = K[i + 1], p3 = K[Math.min(K.length - 1, i + 2)];
            const cr = j => 0.5 * ((2 * p1[j]) + (-p0[j] + p2[j]) * u + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * u * u + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * u * u * u);
            rows.push([cr(0), Math.max(0, cr(1)), cr(2), cr(3)]);
        }
    }
    rows.push(K[K.length - 1]);
    // bumps (multiplicative on radius), by row y and polar angle phi (0 = front)
    const bump = (y, ph) => {
        const ap = Math.abs(ph); let b = 1;
        b += 0.07 * ck * Math.exp(-((y - 14) ** 2) / 260) * Math.exp(-((ap - 0.95) ** 2) / 0.09);      // cheekbone
        b -= 0.05 * Math.exp(-((y + 26) ** 2) / 300) * Math.exp(-((ap - 1.25) ** 2) / 0.06);           // temple hollow
        b += 0.045 * Math.exp(-((y + 22) ** 2) / 50) * Math.exp(-((ap - 0.5) ** 2) / 0.12);            // brow ridge
        b += (jw - 0.9) * 0.12 * Math.exp(-((y - 56) ** 2) / 120) * Math.exp(-((ap - 1.35) ** 2) / 0.08); // jaw angle
        b -= 0.035 * Math.exp(-((y - 42) ** 2) / 200) * Math.exp(-((ap - 0.8) ** 2) / 0.08);           // cheek hollow under the bone
        b += 0.05 * Math.exp(-((y - 86) ** 2) / 40) * Math.exp(-(ap ** 2) / 0.15) * ch;                // chin ball
        return b;
    };
    return HMODEL[key] = { rows, bump };
}
// project a head-space 3D point (x right, y down, z toward viewer) with yaw/pitch
function hp(x, y, z, yaw, pitch) {
    const cy = Math.cos(yaw), sy = Math.sin(yaw);
    const X = x * cy + z * sy, Z1 = -x * sy + z * cy;
    const cp = Math.cos(pitch), sp = Math.sin(pitch);
    const Y = y * cp + Z1 * sp, Z = -y * sp + Z1 * cp;
    return [X, Y, Z];
}
function surf(M, row, ph) {
    const [y, a, zf, zb] = row, b = M.bump(y, ph), c = Math.cos(ph);
    return [a * Math.sin(ph) * b, y, (c > 0 ? zf : zb) * c * b];
}
const NPH = 56;
// per-row projected samples (cached per frame call)
function headSamples(M, yaw, pitch) {
    const out = [];
    for (const row of M.rows) {
        const r = [];
        for (let k = 0; k < NPH; k++) { const ph = -Math.PI + (k / NPH) * TAU; r.push(hp(...surf(M, row, ph), yaw, pitch)); }
        out.push(r);
    }
    return out;
}
function silhouetteFrom(S) {
    const L = [], R = [];
    for (const r of S) { let mn = r[0], mx = r[0]; for (const p of r) { if (p[0] < mn[0]) mn = p; if (p[0] > mx[0]) mx = p; } L.push([mn[0], mn[1]]); R.push([mx[0], mx[1]]); }
    const pts = [...L, ...R.reverse()];
    const o = []; for (const p of pts) if (!o.length || Math.hypot(p[0] - o[o.length - 1][0], p[1] - o[o.length - 1][1]) > 1.2) o.push(p);
    return o;
}
// legacy helpers used by hair.js
function headRows(C) { return headModel(C).rows; }
function headSilhouette(rows, yaw, pitch) {
    const L = [], R = [];
    for (const [y, a, zf, zb] of rows) {
        let mn = [1e9, y], mx = [-1e9, y];
        for (let k = 0; k < 40; k++) { const ph = (k / 40) * TAU; const p = hp(a * Math.sin(ph), y, Math.cos(ph) > 0 ? zf * Math.cos(ph) : zb * Math.cos(ph), yaw, pitch); if (p[0] < mn[0]) mn = p; if (p[0] > mx[0]) mx = p; }
        L.push([mn[0], mn[1]]); R.push([mx[0], mx[1]]);
    }
    return { L, R };
}
// painted form shading: per-pixel lambert on the model at low resolution, banded into painted tones, upscaled
function shadeBuffer(M, S, yaw, pitch, L3, cols, bounds) {
    const res = 2.5, [x0, y0, x1, y1] = bounds, bw = Math.ceil((x1 - x0) / res) + 1, bh = Math.ceil((y1 - y0) / res) + 1;
    const cv = pooled('hshade', bw, bh), cx = cv.getContext('2d'), id = cx.createImageData(bw, bh), d = id.data;
    const rowsN = M.rows.length, R = [];
    for (let i = 0; i < rowsN; i++) {
        const r = S[i], pr = S[Math.max(0, i - 1)], nx = S[Math.min(rowsN - 1, i + 1)], a = [];
        for (let k = 0; k < NPH; k++) {
            const p = r[k]; if (p[2] < 0) continue;
            const pa = r[(k + 1) % NPH], pb = r[(k - 1 + NPH) % NPH], qa = nx[k], qb = pr[k];
            const tx = [pa[0] - pb[0], pa[1] - pb[1], pa[2] - pb[2]], ty = [qa[0] - qb[0], qa[1] - qb[1], qa[2] - qb[2]];
            let n = [ty[1] * tx[2] - ty[2] * tx[1], ty[2] * tx[0] - ty[0] * tx[2], ty[0] * tx[1] - ty[1] * tx[0]];
            const m = Math.hypot(...n) || 1; n = n.map(v => v / m); if (n[2] < 0) n = n.map(v => -v);
            a.push({ x: p[0], y: p[1], z: p[2], v: n[0] * L3[0] + n[1] * L3[1] + n[2] * L3[2] });
        }
        a.sort((u, w) => u.x - w.x);
        let ym = 0; for (const q of a) ym += q.y; R.push({ y: a.length ? ym / a.length : M.rows[i][0], a });
    }
    const valAt = (row, X) => {
        const a = row.a; if (!a.length) return null;
        if (X <= a[0].x) return a[0].v; if (X >= a[a.length - 1].x) return a[a.length - 1].v;
        let lo = 0, hi = a.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (a[m].x <= X) lo = m; else hi = m; }
        const u = (X - a[lo].x) / Math.max(1e-6, a[hi].x - a[lo].x); return lerp(a[lo].v, a[hi].v, u);
    };
    const C0 = cols.sh, C1 = cols.mid, C2 = cols.base, C3 = cols.hi;
    for (let j = 0; j < bh; j++) {
        const Y = y0 + j * res;
        let ri = 0; while (ri < R.length - 2 && R[ri + 1].y < Y) ri++;
        const ra = R[ri], rb = R[Math.min(R.length - 1, ri + 1)], u = clamp((Y - ra.y) / Math.max(1e-6, rb.y - ra.y));
        for (let i = 0; i < bw; i++) {
            const X = x0 + i * res, o = (j * bw + i) * 4;
            const va = valAt(ra, X), vb = valAt(rb, X); const v = va == null ? vb : vb == null ? va : lerp(va, vb, u);
            if (v == null) { d[o + 3] = 0; continue; }
            const b1 = smoothstep(-0.02, 0.12, v), b2 = smoothstep(0.22, 0.36, v), b3 = smoothstep(0.84, 0.94, v);
            let c = mixArr(C0, C1, b1); c = mixArr(c, C2, b2); c = mixArr(c, C3, b3 * 0.75);
            d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = 255;
        }
    }
    cx.putImageData(id, 0, 0);
    return { cv, res };
}
function smoothstep(a, b, x) { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); }
function mixArr(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }

// skin colour with illness channels
function skinCols(C, e) {
    const S = C.skin;
    let base = hex2rgb(S.base), sh = hex2rgb(S.shadow || mix(mix(S.base, '#a04050', 0.3), '#1a0a14', 0.2)), lip = hex2rgb(S.lip);
    if (e.sick > 0) { const j = hex2rgb(S.jaundice || mix(S.base, '#d2b448', 0.6)); base = mix(base, j, e.sick * 0.85); sh = mix(sh, mix(sh, '#6a5a1a', 0.45), e.sick * 0.7); }
    if (e.pale > 0) { base = mix(base, mix(base, '#c8c4bc', 0.6), e.pale * 0.6); sh = mix(sh, '#5a5a6a', e.pale * 0.3); lip = mix(lip, '#9a8a90', e.pale * 0.7); }
    const mid = mix(mix(base, sh, 0.5), '#c04040', 0.10);       // a warm, slightly saturated terminator (subsurface)
    return { base, sh, mid, lip, hi: mix(base, '#fff4e4', 0.32), blush: S.blush || '#e07a6a' };
}

// ---------------------------------------------------------------- the head
// x,y = screen position of the eye-line centre; size = head height (crown→chin) in px
function head(ctx, x, y, size, C, ex, L, o = {}) {
    const e = Object.assign({}, EX0, ex);
    const k = size / 218, yaw = clamp((e.yaw || 0) + (o.yaw || 0), -0.95, 0.95), pitch = clamp((e.pitch || 0) + (o.pitch || 0), -0.5, 0.5);
    const det = o.detail ?? clamp((size - 60) / 300, 0, 1);
    const t = o.t || 0, F = C.face || {};
    const M = headModel(C), S = headSamples(M, yaw, pitch), out = silhouetteFrom(S), rows = M.rows;
    const sk = skinCols(C, e);
    const P = (xx, yy, zz) => hp(xx, yy, zz, yaw, pitch);
    const inkW = Math.max(1.0, 2.4 * Math.pow(k, 0.5)) / k;
    const inkC = C.inkSkin || mix(sk.sh, '#2a0c0c', 0.55);
    const L3 = (() => { const v = [L.dx * 0.9, L.dy * 0.7, 1.15]; const m = Math.hypot(...v); return v.map(q => q / m); })();
    ctx.save(); ctx.translate(x, y); ctx.rotate(e.roll || 0); ctx.scale(k, k);
    const trem = e.tremble ? Math.sin(t * 47) * 0.6 * e.tremble : 0;
    C._yaw = yaw;
    if (C.hair && HAIR[C.hair.style] && HAIR[C.hair.style].back) HAIR[C.hair.style].back(ctx, C, e, yaw, pitch, L, t, det, inkW, rows, M);
    if (C.hat && HATS[C.hat.style] && HATS[C.hat.style].back) HATS[C.hat.style].back(ctx, C, e, yaw, pitch, L, t, det, inkW, M);

    // ears (behind the head fill; visible on the near side)
    for (const s of [-1, 1]) {
        const ear = P(s * 73 * (F.w ?? 1), 12, -6);
        if (ear[2] < -45) continue;
        const ew = 12 * (F.ear ?? 1), eh = 29 * (F.ear ?? 1), sq = clamp(Math.abs(Math.sin(yaw)) * 0.7 + 0.42, 0.4, 1);
        const ex0 = ear[0] + s * 3 * Math.cos(yaw);
        const earPath = (c, nob) => { if (!nob) c.beginPath(); c.moveTo(ex0 - s * 2, ear[1] - eh * 0.8); c.bezierCurveTo(ex0 + s * ew * sq * 1.6, ear[1] - eh * 1.05, ex0 + s * ew * sq * 1.5, ear[1] + eh * 0.5, ex0 + s * 1, ear[1] + eh); c.quadraticCurveTo(ex0 - s * 6, ear[1] + eh * 0.6, ex0 - s * 4, ear[1]); c.closePath(); };
        celFill(ctx, earPath, mix(sk.base, sk.mid, 0.25), L, 30, { depth: 0.2, shadow: sk.sh, hi: 0 });
        if (det > 0.15) { ctx.strokeStyle = col(sk.sh, 0.7); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(ex0 + s * 1, ear[1] - eh * 0.55); ctx.bezierCurveTo(ex0 + s * ew * sq, ear[1] - eh * 0.7, ex0 + s * ew * sq * 0.9, ear[1] + eh * 0.3, ex0 + s * 2, ear[1] + eh * 0.55); ctx.stroke(); }
        ink(ctx, earPath, inkW, inkC, 0.8);
    }
    // neck stub (portraits drawn without a body)
    if (o.neck) {
        const nw = 32 * (F.neck ?? 1);
        const neckPath = (c, nob) => { if (!nob) c.beginPath(); c.moveTo(-nw, 40); c.bezierCurveTo(-nw * 1.02, 100, -nw * 1.25, 150, -nw * 1.6, 190); c.lineTo(nw * 1.6, 190); c.bezierCurveTo(nw * 1.25, 150, nw * 1.02, 100, nw, 40); c.closePath(); };
        celFill(ctx, neckPath, sk.base, L, 70, { shadow: sk.sh, depth: 0.3, hi: 0 });
    }
    // jaw shadow on the neck (always: the body draws the neck under the head)
    // head fill: painted form shading
    let bx0 = 1e9, by0 = 1e9, bx1 = -1e9, by1 = -1e9; for (const p of out) { bx0 = Math.min(bx0, p[0]); by0 = Math.min(by0, p[1]); bx1 = Math.max(bx1, p[0]); by1 = Math.max(by1, p[1]); }
    bx0 -= 4; by0 -= 4; bx1 += 4; by1 += 4;
    const SB = shadeBuffer(M, S, yaw, pitch, L3, sk, [bx0, by0, bx1, by1]);
    const headPath = pathOf(out, true, 0.5);
    ctx.save(); headPath(ctx); ctx.clip();
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
    ctx.fillStyle = col(sk.mid); ctx.fillRect(bx0, by0, bx1 - bx0, by1 - by0);
    ctx.drawImage(SB.cv, bx0, by0, SB.cv.width * SB.res, SB.cv.height * SB.res);
    {
        const c = ctx;
        const eyeL = P(-31, 0, 60), eyeR = P(31, 0, 60);
        soft(c, eyeL[0], eyeL[1] - 4, 30, 20, col(sk.sh), 0.22 + e.tired * 0.3);
        soft(c, eyeR[0], eyeR[1] - 4, 30, 20, col(sk.sh), 0.22 + e.tired * 0.3);
        const chL = P(-44, 30, 50), chR = P(44, 30, 50);
        const bl = (F.blush ?? 0.22) + e.flush * 0.45 + e.smile * 0.06;
        soft(c, chL[0], chL[1], 30, 20, sk.blush, bl * (chL[2] > 0 ? 1 : 0.3));
        soft(c, chR[0], chR[1], 30, 20, sk.blush, bl * (chR[2] > 0 ? 1 : 0.3));
        const nz = P(0, 30, 92); soft(c, nz[0], nz[1], 12, 16, sk.blush, 0.18 + e.flush * 0.2);
        if (e.flush > 0) { const fh = P(0, -60, 70); soft(c, fh[0], fh[1], 60, 30, '#e0604a', e.flush * 0.2); }
        if (e.tired > 0 || (F.age ?? 0) > 0.4) { for (const s of [-1, 1]) { const u = P(s * 31, 17, 58); soft(c, u[0], u[1], 20, 8, '#5a3048', 0.1 + e.tired * 0.3); } }
        if (F.stubble) {
            // stubble: a soft blue-brown shadow over jaw and upper lip with a fine grain, not dots
            const sc = C.hair ? mix(shade(C.hair.color, -0.4), '#4a4a5a', 0.4) : '#3a3a44';
            const j0 = P(0, 66, 66), u0 = P(0, 55, 80);
            c.save(); c.globalAlpha = 0.22 * F.stubble; c.fillStyle = col(sc);
            c.beginPath(); c.ellipse(j0[0], j0[1] + 10, 62, 34, 0, 0, Math.PI); c.ellipse(j0[0], j0[1] + 2, 62, 14, 0, Math.PI, TAU); c.fill();
            c.beginPath(); c.ellipse(u0[0], u0[1], 24, 7, 0, 0, TAU); c.fill(); c.restore();
            const r = rngFrom(C.seed || 1); c.fillStyle = col(sc, 0.12 * F.stubble);
            for (let i = 0; i < 600; i++) { const a = r() * Math.PI, rr = Math.sqrt(r()), px = Math.cos(a) * 60 * rr, py = 60 + Math.sin(a) * 36 * rr; const q = P(px, py, 66); if (q[2] < 10) continue; c.fillRect(q[0], q[1], 1, 1); }
        }
        if (F.freckles && det > 0.15) { const r = rngFrom(C.seed || 3); c.fillStyle = col('#b0603a', 0.45 * F.freckles); for (let i = 0; i < 40; i++) { const fx = (r() - .5) * 104, fy = 6 + r() * 30, q = P(fx, fy, 68); if (q[2] < 20) continue; c.beginPath(); c.arc(q[0], q[1], 1.1 + r() * 1.4, 0, TAU); c.fill(); } }
        if (e.sweat > 0) {
            const r = rngFrom(17 + (C.seed || 0));
            for (let i = 0; i < 11; i++) {
                const bxx = (r() - .5) * 120, byy = -80 + r() * 120, q = P(bxx, byy, 72); if (q[2] < 10) continue;
                const run = ((t * 0.12 + r()) % 1) * 18 * e.sweat;
                c.fillStyle = col(sk.sh, 0.3 * e.sweat); c.beginPath(); c.ellipse(q[0] + 0.8, q[1] + run + 1.6, 2.6, 3.4, 0, 0, TAU); c.fill();
                c.fillStyle = col('#fffbe8', 0.75 * e.sweat); c.beginPath(); c.ellipse(q[0] - 0.4, q[1] + run - 0.6, 1.3, 1.8, 0, 0, TAU); c.fill();
            }
            soft(c, P(-20, -62, 75)[0], -62, 46, 14, '#fffbe8', 0.14 * e.sweat, 'screen');
        }
    }
    ctx.restore();
    ink(ctx, headPath, inkW * 1.1, inkC, 0.9, L);

    const lidBase = e.lid * (1 - e.blink);
    eyes(ctx, C, e, P, yaw, sk, inkC, inkW, det, L, t, lidBase);
    nose(ctx, C, e, P, yaw, sk, inkC, inkW, det, L);
    mouth(ctx, C, e, P, yaw, sk, inkC, inkW, det, L, t, trem);
    if ((F.age ?? 0) > 0.3 && det > 0.1) {
        const ag = F.age; ctx.save(); ctx.lineCap = 'round';
        for (const s of [-1, 1]) { const a = P(s * 20, 44, 78), b = P(s * 34, 76, 64); if (a[2] < 20) continue; taperCurve(ctx, a, [a[0] + s * 12, (a[1] + b[1]) / 2], b, 2.4 * ag, 0.4, sk.sh, 0.6); }
        for (let i = 0; i < 2; i++) { const a = P(-26, -58 - i * 9, 74), b = P(26, -58 - i * 9, 74); taperCurve(ctx, a, [yaw * 30, a[1] - 4], b, 0.5, 0.5, sk.sh, 0.4 * ag, 1.8); }
        for (const s of [-1, 1]) { const a = P(s * 48, 2, 50); if (a[2] < 0) continue; for (let i = -1; i <= 1; i++) taperCurve(ctx, [a[0], a[1] + i * 5], [a[0] + s * 6, a[1] + i * 6], [a[0] + s * 11, a[1] + i * 8], 1.5, 0.3, sk.sh, 0.45 * ag); }
        ctx.restore();
    }
    if (C.hair && HAIR[C.hair.style] && HAIR[C.hair.style].front) HAIR[C.hair.style].front(ctx, C, e, yaw, pitch, L, t, det, inkW, rows, out, M);
    if (C.glasses || o.glasses) {
        ctx.save(); ctx.strokeStyle = col('#3a2e22', 0.95); ctx.lineWidth = 2.6;
        const gl = [];
        for (const s of [-1, 1]) { const c = P(s * 30, 4, 72); const vis = Math.cos(Math.atan2(s * 30, 62) + yaw); if (vis < 0.15) continue; gl.push(c);
            ctx.beginPath(); ctx.ellipse(c[0], c[1], 15 * vis, 12, 0, 0, TAU); ctx.stroke();
            ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = col('#ffffff', 0.14); ctx.beginPath(); ctx.ellipse(c[0] - 4, c[1] - 4, 8 * vis, 5, -0.5, 0, TAU); ctx.fill(); ctx.restore(); }
        if (gl.length === 2) { ctx.beginPath(); ctx.moveTo(gl[0][0] + 15 * Math.cos(yaw), gl[0][1] - 2); ctx.quadraticCurveTo((gl[0][0] + gl[1][0]) / 2, gl[0][1] - 8, gl[1][0] - 15 * Math.cos(yaw), gl[1][1] - 2); ctx.stroke(); }
        for (const s of [-1, 1]) { const a = P(s * 45, 2, 50), b = P(s * 72, 4, 0); if (a[2] < 0 && b[2] < -20) continue; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
        ctx.restore();
    }
    if (C.hat && HATS[C.hat.style] && HATS[C.hat.style].front) HATS[C.hat.style].front(ctx, C, e, yaw, pitch, L, t, det, inkW, M);
    ctx.restore();
}

// ---------------------------------------------------------------- eyes & brows
function eyes(ctx, C, e, P, yaw, sk, inkC, inkW, det, L, t, lidBase) {
    const F = C.face || {}, es = F.eye ?? 1, sp = F.eyeSp ?? 1, tilt = F.eyeTilt ?? 0;
    for (const s of [-1, 1]) {
        const cx = s * 30 * sp, c = P(cx, 0, 62), inner = P(cx - s * 15 * es, 2, 64), outer = P(cx + s * 17 * es, -1 - tilt * 6, 54);
        const vis = Math.cos(Math.atan2(cx, 62) + yaw);
        if (vis < 0.12) continue;
        const w2 = Math.abs(outer[0] - inner[0]);
        const lid = clamp(s < 0 ? (e.lidL ?? lidBase) : (e.lidR ?? lidBase), 0, 1.5);
        const hgt = 14.5 * es * (F.eyeH ?? 1);
        const open = hgt * lid, lowR = hgt * 0.55 * (1 - e.low * 0.6);
        // eye shape points
        const ix = inner[0], iy = inner[1], ox = outer[0], oy = outer[1];
        const mx = (ix + ox) / 2 + s * 2 * vis, my = (iy + oy) / 2;
        const upC = [mx - s * 2, my - open * 1.55], loC = [mx + s * 2, my + lowR * 1.2];
        const eyePath = (cc, nob) => { if (!nob) cc.beginPath(); cc.moveTo(ix, iy); cc.quadraticCurveTo(upC[0], upC[1], ox, oy); cc.quadraticCurveTo(loC[0], loC[1], ix, iy); cc.closePath(); };
        // socket / lid skin above
        if (lid > 0.06) {
            ctx.save(); eyePath(ctx); ctx.clip();
            const scl = e.sick > 0 ? mix('#f4efe4', '#dcc248', clamp(e.sick * 1.1)) : '#f1ece2';
            ctx.fillStyle = col(scl); ctx.fillRect(ix - 40, iy - 40, 120, 80);
            if (e.sick > 0.4 || e.tired > 0.5) { ctx.strokeStyle = col('#c0503a', 0.25 * Math.max(e.sick, e.tired)); ctx.lineWidth = 0.8; for (let v = 0; v < 4; v++) { ctx.beginPath(); ctx.moveTo(ox - s * 2, oy + v - 1); ctx.quadraticCurveTo(ox - s * 8, oy + v * 2, ox - s * 13, oy + v * 3 - 2); ctx.stroke(); } }
            // iris
            const gx = clamp(e.gx, -1, 1), gy = clamp(e.gy, -1, 1);
            const ir = 9.6 * es * (F.iris ?? 1), icx = c[0] + gx * w2 * 0.26 + s * 1.5 * (1 - vis), icy = c[1] + gy * 4.5 + 1;
            const irc = C.iris || '#4a3020';
            ctx.fillStyle = rg(ctx, icx, icy, 0, ir, [[0, col(lightOf(irc, 0.35))], [0.6, col(irc)], [1, col(shade(irc, -0.5))]]);
            ctx.beginPath(); ctx.ellipse(icx, icy, ir * Math.max(0.55, vis), ir, 0, 0, TAU); ctx.fill();
            if (det > 0.3) { ctx.strokeStyle = col(shade(irc, -0.4), 0.4); ctx.lineWidth = 0.7; for (let a = 0; a < 12; a++) { const aa = a / 12 * TAU; ctx.beginPath(); ctx.moveTo(icx + Math.cos(aa) * ir * 0.35, icy + Math.sin(aa) * ir * 0.35); ctx.lineTo(icx + Math.cos(aa) * ir * 0.85 * vis, icy + Math.sin(aa) * ir * 0.85); ctx.stroke(); } }
            ctx.fillStyle = '#120a08'; ctx.beginPath(); ctx.ellipse(icx, icy, ir * 0.42 * e.pupil * Math.max(0.6, vis), ir * 0.42 * e.pupil, 0, 0, TAU); ctx.fill();
            // upper lid shadow on the eyeball
            ctx.fillStyle = col('#4a2a2a', 0.35); ctx.beginPath(); ctx.moveTo(ix, iy); ctx.quadraticCurveTo(upC[0], upC[1], ox, oy); ctx.lineTo(ox, oy - 30); ctx.lineTo(ix, iy - 30); ctx.closePath();
            ctx.save(); ctx.translate(0, 4.5); ctx.fill(); ctx.restore();
            // catchlights
            ctx.fillStyle = 'rgba(255,255,255,0.92)'; ctx.beginPath(); ctx.arc(icx - L.dx * -2 - 2.6, icy - 3.2, 2.4 * es, 0, TAU); ctx.fill();
            ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.beginPath(); ctx.arc(icx + 3, icy + 3.2, 1.1 * es, 0, TAU); ctx.fill();
            // tears pooling on the lower lid
            if (e.tear > 0) { ctx.fillStyle = col('#dff2ff', 0.5 * e.tear); ctx.beginPath(); ctx.moveTo(ix, iy); ctx.quadraticCurveTo(loC[0], loC[1] - 2, ox, oy); ctx.quadraticCurveTo(loC[0], loC[1] - 6, ix, iy); ctx.fill(); }
            ctx.restore();
        }
        // the upper eyelid fold: a skin plane between lash line and crease gives the eye depth
        if (lid > 0.06) {
            const cr0 = [mx - s * 1, my - open * 1.55 - 9 - (1 - Math.min(1, lid)) * 3];
            ctx.save(); ctx.fillStyle = col(mix(sk.base, sk.sh, 0.32 + e.tired * 0.2 + e.sick * 0.1));
            ctx.beginPath(); ctx.moveTo(ix, iy); ctx.quadraticCurveTo(upC[0], upC[1], ox, oy); ctx.lineTo(ox - s * 1, oy - 4); ctx.quadraticCurveTo(cr0[0], cr0[1], ix + s * 3, iy - 5); ctx.closePath(); ctx.fill(); ctx.restore();
        }
        // lash line / upper lid (thick, tapered toward the inner corner)
        if (lid > 0.06) {
            const pts = []; for (let i = 0; i <= 10; i++) pts.push(qpt([ix, iy], upC, [ox, oy], i / 10));
            taper(ctx, pts, 1.6, 4.8 * (C.female ? 1.15 : 0.9), inkC, 0.95, 3.6);
            if (C.female && det > 0.15) { const p = pts[10]; taperCurve(ctx, p, [p[0] + s * 5, p[1] - 3], [p[0] + s * 8, p[1] - 6], 2.4, 0.4, inkC, 0.9); }
            // lid crease
            const cr = [mx - s * 1, my - open * 1.55 - 8 - (1 - lid) * 2];
            if (det > 0.1) { const cp = []; for (let i = 1; i <= 9; i++) cp.push(qpt([ix + s * 3, iy - 4], cr, [ox - s * 1, oy - 5], i / 10)); taper(ctx, cp, 0.6, 1.4, sk.sh, 0.7, 1.6); }
            // heavy lid (fever / exhaustion): skin colour fill above the lash line
            // lower lid
            const lp = []; for (let i = 2; i <= 9; i++) lp.push(qpt([ix, iy], loC, [ox, oy], i / 10));
            taper(ctx, lp, 0.5, 1.3, mix(inkC, sk.sh, 0.5), 0.55, 1.4);
        } else {
            // closed eye: a soft curved lash line
            const cl = [[ix, iy], [mx, my + 4 + e.low * 2], [ox, oy]];
            const pts = []; for (let i = 0; i <= 10; i++) pts.push(qpt(cl[0], cl[1], cl[2], i / 10));
            taper(ctx, pts, 1.2, 3.8, inkC, 0.92, 3.4);
            if (C.female) for (let i = 4; i <= 9; i += 2) { const p = pts[i]; taperCurve(ctx, p, [p[0] + s * 1, p[1] + 3], [p[0] + s * 2, p[1] + 5], 1.4, 0.3, inkC, 0.8); }
        }
        // tear stream down the cheek
        if (e.stream > 0) {
            const st = P(cx + s * 6, 10, 60), len = 70 * e.stream;
            ctx.save(); ctx.strokeStyle = col('#e8f6ff', 0.55); ctx.lineWidth = 3; ctx.lineCap = 'round';
            ctx.beginPath(); ctx.moveTo(st[0], st[1]); ctx.bezierCurveTo(st[0] + s * 3, st[1] + len * 0.3, st[0] - s * 2, st[1] + len * 0.7, st[0] + s * 1, st[1] + len); ctx.stroke();
            ctx.fillStyle = col('#ffffff', 0.7); ctx.beginPath(); ctx.ellipse(st[0] + s, st[1] + len + 2, 2.6, 3.6, 0, 0, TAU); ctx.fill(); ctx.restore();
        }
        // brows
        const bIn = e.browIn, bOut = e.browOut, bD = e.browDown, asym = e.browAsym * (s > 0 ? 1 : -0.3);
        const by = -25 * (F.browH ?? 1);
        const b0 = P(cx - s * 16, by + 3 - bIn * 10 + bD * 7 - asym * 6, 66), b1 = P(cx + s * 2, by - 5 - bIn * 4 - bOut * 3 + bD * 3 - asym * 6, 66), b2 = P(cx + s * 21, by + 1 - bOut * 8 + bD * 1 + bIn * 2 - asym * 3, 52);
        const bc = C.brow || (C.hair ? shade(C.hair.color, -0.25) : '#3a2a20');
        const bw = 4.6 * (F.brow ?? 1);
        const bpts = []; for (let i = 0; i <= 10; i++) bpts.push(qpt(b0, [b1[0], b1[1] - 3], b2, i / 10));
        taper(ctx, bpts, bw * 1.25, bw * 0.35, bc, 0.92, bw);
        if (det > 0.35) { ctx.save(); ctx.strokeStyle = col(lightOf(bc, 0.25), 0.4); ctx.lineWidth = 0.8; for (let i = 1; i < 9; i += 1) { const p = bpts[i]; ctx.beginPath(); ctx.moveTo(p[0] - s * 2, p[1] + 2); ctx.lineTo(p[0] + s * 3, p[1] - 2); ctx.stroke(); } ctx.restore(); }
        // worry wrinkles between brows
        if (bIn > 0.5 && det > 0.15 && s > 0) { const m0 = P(0, by - 2, 74); ctx.strokeStyle = col(sk.sh, 0.5 * (bIn - 0.4)); ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(m0[0] - 4, m0[1] - 10); ctx.quadraticCurveTo(m0[0] - 6, m0[1], m0[0] - 3, m0[1] + 7); ctx.moveTo(m0[0] + 4, m0[1] - 10); ctx.quadraticCurveTo(m0[0] + 6, m0[1], m0[0] + 3, m0[1] + 7); ctx.stroke(); }
    }
}
// ---------------------------------------------------------------- nose
function nose(ctx, C, e, P, yaw, sk, inkC, inkW, det, L) {
    const F = C.face || {}, nl = F.noseL ?? 1, nw = F.noseW ?? 1, hook = F.hook ?? 0;
    const br = P(0, -6, 74), tip = P(0, 38 * nl, 94 + 4 * nl + hook * 4), base = P(0, 47 * nl, 80);
    const wl = P(-12 * nw, 42 * nl, 76), wr = P(12 * nw, 42 * nl, 76);
    const side = yaw >= 0 ? -1 : 1;    // the side of the nose facing away
    // shadow plane of the nose (on the side away from the light)
    const ls = L.dx > 0 ? -1 : 1;
    ctx.save(); ctx.fillStyle = col(sk.sh, 0.22);
    const sx = ls * 8 * nw;
    const sp0 = P(sx * 0.3, 0, 72), sp1 = P(sx, 40 * nl, 82);
    const brm = P(0, 14 * nl, 82);
    ctx.beginPath(); ctx.moveTo(brm[0], brm[1]); ctx.quadraticCurveTo(sp0[0] + ls * 3, (brm[1] + tip[1]) / 2, tip[0] + ls * 3, tip[1]); ctx.quadraticCurveTo(sp1[0] + ls * 6, tip[1] + 6, (ls < 0 ? wl : wr)[0], (ls < 0 ? wl : wr)[1]); ctx.quadraticCurveTo(sp0[0], brm[1] + 20, brm[0], brm[1]); ctx.fill(); ctx.restore();
    // bridge highlight
    { const a = P(-L.dx * -2 + (L.dx < 0 ? -2 : 2), 4, 80), b = P((L.dx < 0 ? -2 : 2), 30 * nl, 90); taperCurve(ctx, a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], b, 1, 3.5, lightOf(sk.base, 0.5, L.key), 0.35); }
    // profile line when turned: the bridge breaks the cheek
    if (Math.abs(yaw) > 0.15) {
        const s = yaw > 0 ? 1 : -1, a = Math.min(1, (Math.abs(yaw) - 0.15) * 2.5);
        const pts = [P(0, -10, 72), P(0, 10, 82), P(0, 30 * nl, 92 + hook * 3), tip];
        ctx.save(); ctx.globalAlpha = a * 0.85; ctx.strokeStyle = col(inkC); ctx.lineWidth = inkW * 0.9; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); ctx.bezierCurveTo(pts[1][0] + s * 1, pts[1][1], pts[2][0] + s * 2, pts[2][1], pts[3][0] + s * 3, pts[3][1]); ctx.stroke(); ctx.restore();
    }
    // tip ball highlight and nostrils
    soft(ctx, tip[0] - L.dx * -4 + (L.dx < 0 ? -3 : 3), tip[1] - 4, 9, 7, L.key, 0.35);
    ctx.fillStyle = col(mix(inkC, sk.sh, 0.3), 0.85);
    for (const s of [-1, 1]) { const n = P(s * 7.5 * nw, 47 * nl, 80); if (n[2] < 30) continue; ctx.beginPath(); ctx.ellipse(n[0], n[1], 4.2 * nw * Math.max(.4, Math.cos(yaw + s * .4)), 2.4, s * 0.35, 0, TAU); ctx.fill(); }
    // wing lines
    ctx.save(); ctx.strokeStyle = col(inkC, 0.75); ctx.lineWidth = inkW * 0.8; ctx.lineCap = 'round';
    for (const s of [-1, 1]) { const w0 = P(s * 13 * nw, 36 * nl, 76), w1 = P(s * 6 * nw, 49 * nl, 80); if (w0[2] < 30) continue; ctx.beginPath(); ctx.moveTo(w0[0], w0[1]); ctx.quadraticCurveTo(w0[0] + s * 4, w1[1] - 2, w1[0], w1[1]); ctx.stroke(); }
    ctx.restore();
}
// ---------------------------------------------------------------- mouth
function mouth(ctx, C, e, P, yaw, sk, inkC, inkW, det, L, t, trem) {
    const F = C.face || {}, mw = (F.mouthW ?? 1) * (1 + e.wide * 0.3 + e.smile * 0.12 - e.oh * 0.35), full = F.lips ?? 1;
    const my = 67 + (F.mouthY ?? 0), open = clamp(e.open + (e.oh ? e.oh * 0.2 : 0)) * 26, sm = e.smile - e.frown * 0.8;
    const cL = P(-24 * mw, my - sm * 7 + e.frown * 3, 64), cR = P(24 * mw, my - sm * 7 + e.frown * 3, 64);
    const top = P(0, my - 1 - open * 0.15 + trem, 74), bot = P(0, my + open + trem * 0.5, 72);
    const vis = Math.cos(yaw);
    const ulT = P(0, my - 8 * full, 75), llB = P(0, my + 11 * full + open, 72);
    // lips (fill)
    ctx.save();
    const lipC = sk.lip;
    // upper lip
    ctx.fillStyle = col(shade(lipC, -0.08));
    ctx.beginPath(); ctx.moveTo(cL[0], cL[1]); ctx.quadraticCurveTo(lerp(cL[0], ulT[0], 0.5), ulT[1] - 1, ulT[0] - 4, ulT[1]); ctx.lineTo(ulT[0], ulT[1] + 2.5); ctx.lineTo(ulT[0] + 4, ulT[1]);
    ctx.quadraticCurveTo(lerp(cR[0], ulT[0], 0.5), ulT[1] - 1, cR[0], cR[1]); ctx.quadraticCurveTo(top[0], top[1] + 1, cL[0], cL[1]); ctx.fill();
    // lower lip
    ctx.fillStyle = col(lipC);
    ctx.beginPath(); ctx.moveTo(cL[0], cL[1]); ctx.quadraticCurveTo(bot[0], bot[1] - 1, cR[0], cR[1]); ctx.quadraticCurveTo(llB[0] + 6, llB[1] + 2, llB[0], llB[1]); ctx.quadraticCurveTo(llB[0] - 6, llB[1] + 2, cL[0], cL[1]); ctx.fill();
    soft(ctx, llB[0] - L.dx * -3, llB[1] - 5, 9, 3.5, '#ffffff', 0.25);
    // inside of the mouth
    if (open > 1.5) {
        ctx.fillStyle = '#3a1416';
        ctx.beginPath(); ctx.moveTo(cL[0] + 2, cL[1]); ctx.quadraticCurveTo(top[0], top[1] - 2, cR[0] - 2, cR[1]); ctx.quadraticCurveTo(bot[0], bot[1] + 2, cL[0] + 2, cL[1]); ctx.fill();
        ctx.save(); ctx.clip();
        if (e.teeth > 0) { ctx.fillStyle = col('#f2ead8', 0.95); ctx.beginPath(); ctx.ellipse(top[0], top[1] + 1, 18 * mw * vis, 6 * e.teeth, 0, 0, Math.PI); ctx.fill(); ctx.fillRect(top[0] - 18 * mw * vis, top[1] - 6, 36 * mw * vis, 7); }
        ctx.fillStyle = '#a34a4a'; ctx.beginPath(); ctx.ellipse(bot[0], bot[1] + 2, 14 * mw * vis, 7, 0, 0, TAU); ctx.fill();
        ctx.restore();
    }
    // mouth line
    ctx.strokeStyle = col(mix(inkC, lipC, 0.25), 0.92); ctx.lineWidth = inkW * 0.95; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(cL[0], cL[1]);
    if (open > 1.5) { ctx.quadraticCurveTo(top[0], top[1] - 2, cR[0], cR[1]); ctx.moveTo(cL[0], cL[1]); ctx.quadraticCurveTo(bot[0], bot[1] + 2, cR[0], cR[1]); }
    else ctx.bezierCurveTo(lerp(cL[0], top[0], 0.6), top[1] + 1.5 - sm * 1.5, lerp(cR[0], top[0], 0.6), top[1] + 1.5 - sm * 1.5, cR[0], cR[1]);
    ctx.stroke();
    // corners
    for (const c of [cL, cR]) { ctx.fillStyle = col(inkC, 0.35); ctx.beginPath(); ctx.arc(c[0], c[1] + (sm < 0 ? 1 : -0.5), 1.3, 0, TAU); ctx.fill(); }
    // smile lines / frown creases
    if (Math.abs(sm) > 0.5 && det > 0.1) { ctx.strokeStyle = col(sk.sh, 0.35); ctx.lineWidth = 1.4; for (const [c, s] of [[cL, -1], [cR, 1]]) { ctx.beginPath(); ctx.moveTo(c[0] + s * 4, c[1] - 6 * Math.sign(sm)); ctx.quadraticCurveTo(c[0] + s * 8, c[1], c[0] + s * 4, c[1] + 6 * Math.sign(sm)); ctx.stroke(); } }
    // chin dimple/shadow line under the lower lip
    ctx.strokeStyle = col(sk.sh, 0.45); ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(llB[0] - 9, llB[1] + 5); ctx.quadraticCurveTo(llB[0], llB[1] + 8, llB[0] + 9, llB[1] + 5); ctx.stroke();
    ctx.restore();
}
