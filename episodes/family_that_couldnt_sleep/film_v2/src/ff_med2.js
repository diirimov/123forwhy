// ============================================================================
// THE FAMILY THAT COULDN'T SLEEP · film V2 · the medical scenes, rebuilt (user: "the medical scenes look cheap,
// they must look expensive"). A medical-visualisation look: a glass head with a fresnel rim, an anatomical sagittal
// brain (embossed gyri, corpus callosum, cerebellar folia, brainstem) cached once as a texture, light fibres that
// fire from the thalamus on every kick, a glossy thalamus, HUD rings, bokeh, amyloid ribbons for the prion; and a
// real-looking CT film on a lightbox (skull, grey/white matter, ventricles by level, film labels, a grease-pencil
// circle). Everything is a pure function of t; the static layers are cached by ffTex (deterministic seeds).
// ============================================================================
'use strict';
// sagittal outline of the cerebrum (face to the right), the thalamus centre and the fibre ends
const MB_CEREB = [[800, 1000], [885, 935], [925, 820], [905, 690], [845, 580], [745, 500], [612, 458], [470, 463], [340, 508], [242, 598], [192, 718], [200, 840], [250, 930], [330, 985], [420, 995], [482, 965], [545, 992], [640, 1035], [735, 1035]];
const MB_TH = [528, 808];
function mxh(a, b, t) { return '#' + mix(a, b, t).map(v => v.toString(16).padStart(2, '0')).join(''); }
const MB_KICKS = (BM.events.kick || []).map(e => e.t);
function mbPath(ctx, pts, close = true) { smoothPath(ctx, pts, close, 0.75); }
function mbInside(x, y) { // point-in-polygon on the outline
    let c = false; for (let i = 0, j = MB_CEREB.length - 1; i < MB_CEREB.length; j = i++) { const [xi, yi] = MB_CEREB[i], [xj, yj] = MB_CEREB[j];
        if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) c = !c; } return c; }
// the fibre ends on the cortex (fixed, seeded), sorted by angle
const MB_ENDS = (() => { const r = rngFrom(404), out = []; let g = 0;
    while (out.length < 34 && g++ < 4000) { const a = -Math.PI * 1.05 + r() * Math.PI * 1.25, d = 180 + r() * 210, x = MB_TH[0] + Math.cos(a) * d * 1.15, y = MB_TH[1] - 30 + Math.sin(a) * d * 0.95;
        if (mbInside(x, y)) out.push([x, y, a, r()]); }
    return out.sort((p, q) => p[2] - q[2]); })();
function mbFibre(i) { const [ex, ey, a, h] = MB_ENDS[i], mx = (MB_TH[0] + ex) / 2 + Math.sin(i * 1.7) * 50, my = (MB_TH[1] + ey) / 2 - 40 - h * 40; return [MB_TH[0], MB_TH[1] - 10, mx, my, ex, ey]; }
function qpt(f, u) { const [x0, y0, x1, y1, x2, y2] = f, v = 1 - u; return [v * v * x0 + 2 * v * u * x1 + u * u * x2, v * v * y0 + 2 * v * u * y1 + u * u * y2]; }

// ---------------------------------------------------------------- static textures
function mbBrainTex() {
    return ffTex('mbBrain', W, H, (c) => {
        // cerebellum + brainstem first (behind the cerebrum)
        const cb = [340, 1045];
        c.save(); c.fillStyle = (() => { const g = c.createRadialGradient(cb[0] - 30, cb[1] - 40, 10, cb[0], cb[1], 170); g.addColorStop(0, '#e9a6b8'); g.addColorStop(1, '#6e2c48'); return g; })();
        c.beginPath(); c.ellipse(cb[0], cb[1], 150, 92, 0.12, 0, TAU); c.fill(); c.save(); c.clip();
        for (let i = 0; i < 16; i++) { c.strokeStyle = 'rgba(70,16,40,0.55)'; c.lineWidth = 4; c.beginPath(); c.ellipse(cb[0] + 40, cb[1] - 70, 60 + i * 13, 40 + i * 9, 0.25, 1.2, 3.6); c.stroke();
            c.strokeStyle = 'rgba(255,215,228,0.28)'; c.lineWidth = 2; c.beginPath(); c.ellipse(cb[0] + 38, cb[1] - 73, 60 + i * 13, 40 + i * 9, 0.25, 1.2, 3.6); c.stroke(); }
        c.restore(); c.restore();
        // brainstem (pons bulge, medulla tapering into the cord)
        c.fillStyle = (() => { const g = c.createLinearGradient(470, 0, 600, 0); g.addColorStop(0, '#6e2c48'); g.addColorStop(0.45, '#d78ea4'); g.addColorStop(1, '#5a2238'); return g; })();
        c.beginPath(); c.moveTo(478, 930); c.bezierCurveTo(470, 1020, 455, 1060, 470, 1110); c.bezierCurveTo(485, 1180, 505, 1260, 505, 1420); c.lineTo(570, 1420); c.bezierCurveTo(570, 1260, 590, 1180, 610, 1110); c.bezierCurveTo(628, 1050, 600, 990, 590, 930); c.closePath(); c.fill();
        c.strokeStyle = 'rgba(60,14,34,0.5)'; c.lineWidth = 3; for (let k = 0; k < 6; k++) { c.beginPath(); c.moveTo(478, 1040 + k * 12); c.quadraticCurveTo(540, 1056 + k * 12, 612, 1040 + k * 12); c.stroke(); }
        // the cerebrum: subsurface gradient
        c.save(); mbPath(c, MB_CEREB); const g = c.createRadialGradient(600, 690, 30, 560, 760, 470); g.addColorStop(0, '#f6c4d0'); g.addColorStop(0.45, '#d9899f'); g.addColorStop(1, '#6a2846'); c.fillStyle = g; c.fill(); c.clip();
        // the gyri: a field of embossed sulci. Each stroke follows a smooth direction field (so neighbours line up
        // into bands, like the cortex), its length and bend jittered; three passes (shadow, groove, highlight).
        const r = rngFrom(31), cx = 560, cy = 770;
        const field = (x, y) => fbm(x * 0.0042 + 3.1, 11) * 4.2 + fbm(y * 0.0047 + 7.3, 17) * 4.2 + Math.atan2(y - cy, x - cx) + Math.PI / 2;
        const strokes = [];
        for (let gy = 450; gy < 1050; gy += 26) for (let gx = 180; gx < 940; gx += 26) {
            const x = gx + (r() - 0.5) * 22, y = gy + (r() - 0.5) * 22; if (!mbInside(x, y)) continue;
            const dTh = Math.hypot(x - MB_TH[0], (y - MB_TH[1]) * 1.3); if (dTh < 150 && r() < 0.75) continue;
            const pts = [[x, y]]; let px = x, py = y; const Ln = 4 + Math.floor(r() * 4), bend = (r() - 0.5) * 0.9;
            for (let s2 = 0; s2 < Ln; s2++) { const a2 = field(px, py) + bend * s2 * 0.4; px += Math.cos(a2) * 11; py += Math.sin(a2) * 11; if (!mbInside(px, py)) break; pts.push([px, py]); }
            if (pts.length > 2) strokes.push(pts); }
        c.lineCap = 'round'; c.lineJoin = 'round';
        for (const pts of strokes) { c.save(); c.translate(2.5, 3.5); c.strokeStyle = 'rgba(70,14,40,0.42)'; c.lineWidth = 9; smoothPath(c, pts, false, 0.7); c.stroke(); c.restore(); }
        for (const pts of strokes) { c.strokeStyle = 'rgba(96,26,56,0.85)'; c.lineWidth = 3.2; smoothPath(c, pts, false, 0.7); c.stroke(); }
        for (const pts of strokes) { c.save(); c.translate(-2.5, -3); c.strokeStyle = 'rgba(255,226,236,0.38)'; c.lineWidth = 3.2; smoothPath(c, pts, false, 0.7); c.stroke(); c.restore(); }
        // the corpus callosum: a pale C-shaped band over the thalamus; the lateral sulcus (Sylvian fissure)
        c.lineCap = 'round'; c.strokeStyle = 'rgba(60,12,36,0.55)'; c.lineWidth = 46; c.beginPath(); c.moveTo(380, 812); c.bezierCurveTo(400, 650, 680, 640, 712, 790); c.stroke();
        c.strokeStyle = '#f0d0d8'; c.lineWidth = 34; c.beginPath(); c.moveTo(382, 806); c.bezierCurveTo(402, 652, 678, 642, 708, 786); c.stroke();
        c.strokeStyle = 'rgba(255,255,255,0.5)'; c.lineWidth = 6; c.beginPath(); c.moveTo(392, 790); c.bezierCurveTo(410, 660, 670, 650, 698, 772); c.stroke();
        c.strokeStyle = 'rgba(52,8,30,0.85)'; c.lineWidth = 10; c.beginPath(); c.moveTo(860, 930); c.bezierCurveTo(780, 880, 700, 880, 610, 860); c.stroke();
        // inner occlusion at the bottom, a soft top light
        const sh = c.createLinearGradient(0, 600, 0, 1040); sh.addColorStop(0, 'rgba(40,6,24,0)'); sh.addColorStop(1, 'rgba(40,6,24,0.5)'); c.fillStyle = sh; c.fillRect(0, 400, W, 700);
        c.restore();
        // fresnel rim along the top of the cerebrum
        c.save(); mbPath(c, MB_CEREB); c.lineWidth = 10; const rimG = c.createLinearGradient(0, 450, 0, 900); rimG.addColorStop(0, 'rgba(255,230,240,0.85)'); rimG.addColorStop(1, 'rgba(255,230,240,0)'); c.strokeStyle = rimG; c.stroke();
        c.lineWidth = 3; c.strokeStyle = 'rgba(60,10,34,0.8)'; c.stroke(); c.restore();
    });
}
function mbHeadTex() {
    return ffTex('mbHead', W, H, (c) => {
        const head = () => { c.beginPath(); c.moveTo(250, 1700); c.bezierCurveTo(200, 1450, 150, 1250, 150, 1050); c.bezierCurveTo(120, 760, 170, 500, 360, 360); c.bezierCurveTo(520, 250, 760, 250, 880, 380);
            c.bezierCurveTo(985, 490, 1000, 620, 985, 720); c.bezierCurveTo(1010, 800, 1040, 870, 1050, 905); c.lineTo(1000, 925); c.bezierCurveTo(1016, 975, 1012, 1010, 990, 1040);
            c.bezierCurveTo(1004, 1080, 990, 1110, 960, 1125); c.bezierCurveTo(970, 1190, 940, 1235, 880, 1240); c.bezierCurveTo(830, 1250, 800, 1290, 800, 1360); c.lineTo(800, 1700); };
        head(); const g = c.createRadialGradient(560, 820, 100, 560, 820, 760); g.addColorStop(0, 'rgba(60,90,200,0.02)'); g.addColorStop(0.75, 'rgba(70,110,230,0.07)'); g.addColorStop(1, 'rgba(120,160,255,0.2)'); c.fillStyle = g; c.fill();
        c.save(); c.filter = 'blur(14px)'; head(); c.strokeStyle = 'rgba(110,150,255,0.45)'; c.lineWidth = 26; c.stroke(); c.restore();
        head(); c.strokeStyle = 'rgba(170,200,255,0.55)'; c.lineWidth = 3; c.stroke();
        // a specular streak on the glass skull
        c.save(); c.filter = 'blur(3px)'; c.strokeStyle = 'rgba(230,240,255,0.55)'; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(330, 440); c.bezierCurveTo(470, 330, 650, 320, 760, 370); c.stroke();
        c.lineWidth = 3; c.beginPath(); c.moveTo(960, 640); c.quadraticCurveTo(975, 700, 970, 760); c.stroke(); c.restore();
    });
}
// ---------------------------------------------------------------- the brain scene
// o.k: damage 0..1 · o.pr: prion amount 0..1 · o.hl: the gate's glow · o.label: show the THALAMUS call-out (0..1)
function ffBrain2(ctx, t, cam, o = {}) {
    const k = o.k ?? 0, hl = o.hl ?? 1, lit = (1 - k) * hl;
    layer(ctx, cam, 0.55, () => {
        const bg = ctx.createRadialGradient(560, 820, 50, 560, 820, 1500); bg.addColorStop(0, mxh('#1a2050', '#2a0c18', o.pr ?? 0)); bg.addColorStop(0.5, '#070a1c'); bg.addColorStop(1, '#010208');
        ctx.fillStyle = bg; ctx.fillRect(-1500, -1500, 4200, 5000);
        // big soft bokeh discs drifting slowly (deterministic)
        const r = rngFrom(9); for (let i = 0; i < 26; i++) { const x = -200 + r() * 1500 + Math.sin(t * 0.2 + i) * 30, y = -100 + r() * 2200 - t * 6 * (0.5 + r()), s = 30 + r() * 90;
            ctx.fillStyle = col(r() < 0.5 ? '#5a7aff' : '#c87aff', 0.04 + r() * 0.05); ellipse(ctx, x, ((y % 2300) + 2300) % 2300 - 200, s, s); ctx.fill(); }
        stars(ctx, t * 0.2, 0.45, 9, 160, [-200, -200, 1500, 2300], '#9ab0ff');
    });
    layer(ctx, cam, 1.0, () => {
        ctx.drawImage(mbHeadTex(), 0, 0);
        // the brain's ambient glow behind it
        glow(ctx, 560, 760, 620, mxh('#ff7aa8', '#5a3a6a', k), 0.18 + 0.12 * lit);
        ctx.drawImage(mbBrainTex(), 0, 0);
        // damage: the tissue greys and darkens around the centre
        if (k > 0.01) { ctx.save(); mbPath(ctx, MB_CEREB); ctx.clip(); const dg = ctx.createRadialGradient(MB_TH[0], MB_TH[1], 30, MB_TH[0], MB_TH[1], 520); dg.addColorStop(0, `rgba(14,8,20,${0.75 * k})`); dg.addColorStop(1, `rgba(20,14,30,${0.35 * k})`); ctx.fillStyle = dg; ctx.fillRect(0, 300, W, 900); ctx.restore(); }
        // HUD: rotating dashed rings and ticks around the thalamus (the "scan")
        const hud = (o.hud ?? 1) * (0.5 + 0.5 * lit);
        ctx.save(); ctx.translate(MB_TH[0], MB_TH[1]); ctx.strokeStyle = `rgba(150,200,255,${0.35 * hud})`; ctx.lineWidth = 2;
        ctx.setLineDash([14, 10]); ctx.lineDashOffset = -t * 40; ctx.beginPath(); ctx.arc(0, 0, 150, 0, TAU); ctx.stroke(); ctx.setLineDash([3, 9]); ctx.lineDashOffset = t * 25; ctx.beginPath(); ctx.arc(0, 0, 190, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
        for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + t * 0.3; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 200, Math.sin(a) * 200); ctx.lineTo(Math.cos(a) * 225, Math.sin(a) * 225); ctx.stroke(); }
        ctx.restore();
        // fibres: thalamus -> cortex. Glow pass (additive, wide) + a fine bright core. Dead fibres grey out with damage.
        const sinceK = Math.min(9, t - lastEvent(MB_KICKS, t));
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
        for (let i = 0; i < MB_ENDS.length; i++) { const f = mbFibre(i), dead = hash(i * 3.1 + 0.7) < k, h = MB_ENDS[i][3];
            const a = dead ? 0.04 : (0.12 + 0.22 * lit) * (0.7 + 0.3 * h);
            ctx.strokeStyle = `rgba(255,190,110,${a * 0.6})`; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(f[0], f[1]); ctx.quadraticCurveTo(f[2], f[3], f[4], f[5]); ctx.stroke();
            ctx.strokeStyle = dead ? 'rgba(120,110,140,0.15)' : `rgba(255,236,190,${0.25 + 0.5 * lit})`; ctx.lineWidth = 1.6; ctx.stroke();
            if (dead) continue;
            // the pulse of this kick travelling out (staggered by fibre), and the end node flashing as it arrives
            const u = clamp((sinceK - h * 0.08) / 0.34); if (u > 0 && u < 1) { const [px, py] = qpt(f, easeOut(u, 1.6)); glow(ctx, px, py, 24, '#fff0c0', 0.8 * lit); glow(ctx, px, py, 70, '#ffb060', 0.18 * lit); }
            const arr = Math.exp(-Math.max(0, sinceK - h * 0.08 - 0.34) / 0.12) * (sinceK > h * 0.08 + 0.3 ? 1 : 0);
            glow(ctx, f[4], f[5], 12 + 22 * arr, '#ffe6b0', (0.2 + 0.5 * arr) * lit); }
        ctx.restore();
        // the thalamus: two glossy ovoids with an inner light and a specular highlight; damage = vacuoles + dimming
        for (const sd of [-1, 1]) { const tx = MB_TH[0] + sd * 27, ty = MB_TH[1];
            glow(ctx, tx, ty, 260, '#ffa040', (0.5 + 0.12 * Math.sin(t * 4)) * lit + 0.25 * lit * Math.exp(-sinceK / 0.15));
            ctx.save(); ctx.translate(tx, ty); ctx.rotate(sd * 0.22);
            const g = ctx.createRadialGradient(-8 * sd, -16, 4, 0, 0, 56); g.addColorStop(0, mxh('#fff6d8', '#5a4a58', k)); g.addColorStop(0.45, mxh('#ffc850', '#3a2a38', k)); g.addColorStop(1, mxh('#b8601c', '#1a1220', k));
            ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, 0, 36, 50, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = col(mxh('#ffe8b0', '#2a2028', k), 0.9); ctx.lineWidth = 2.5; ctx.stroke();
            if (k > 0.04) { const rr = rngFrom(sd + 13); for (let v = 0; v < 26 * k; v++) { const vx = (rr() - 0.5) * 54, vy = (rr() - 0.5) * 80, vr = 3 + rr() * 8 * k; if ((vx * vx) / 900 + (vy * vy) / 1900 > 1) continue;
                ctx.fillStyle = '#0a0810'; ellipse(ctx, vx, vy, vr, vr * 0.85); ctx.fill(); ctx.strokeStyle = 'rgba(255,200,180,0.25)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(vx, vy, vr, 3.6, 5.8); ctx.stroke(); } }
            ctx.fillStyle = `rgba(255,255,255,${0.65 * (1 - k)})`; ellipse(ctx, -10 * sd, -22, 9, 14, -0.4 * sd); ctx.fill();
            ctx.restore(); }
        // the call-out label
        const la = o.label ?? 0; if (la > 0.01) { ctx.save(); ctx.globalAlpha = la; ctx.strokeStyle = 'rgba(200,225,255,0.8)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(MB_TH[0] + 30, MB_TH[1] - 52); ctx.lineTo(640, 400); ctx.lineTo(640 + 230 * smooth(la), 400); ctx.stroke();
            ctx.fillStyle = '#eaf2ff'; ellipse(ctx, MB_TH[0] + 30, MB_TH[1] - 52, 5, 5); ctx.fill(); ctx.font = '700 30px Inter'; ctx.textAlign = 'center'; spacedText(ctx, 'THALAMUS', 760, 385, 5);
            ctx.font = '500 20px Inter'; ctx.fillStyle = 'rgba(190,210,255,0.8)'; spacedText(ctx, 'SLEEP GATE', 760, 432, 4); ctx.restore(); }
        // the prion: amyloid aggregates (red folded ribbons) gathering on the thalamus, multiplying on the kicks
        const pr = o.pr ?? 0; if (pr > 0.01) { const rr = rngFrom(77), nK = (BM.events.kick || []).filter(e => e.t <= t && e.t > 41.0).length;
            const n = Math.floor(12 + 46 * pr + 3 * nK);
            for (let i = 0; i < n; i++) { const a = rr() * TAU, d0 = 110 + rr() * 380, cl = smooth(clamp(pr * 1.5 - rr() * 0.5)), d = lerp(d0, 40 + rr() * 90, cl), z = rr();
                const px = MB_TH[0] + Math.cos(a + t * 0.15 * (0.5 + z)) * d * 1.1, py = MB_TH[1] + Math.sin(a + t * 0.15 * (0.5 + z)) * d * 0.85;
                ffAmyloid(ctx, px, py, 0.35 + z * 0.55, t * (0.8 + rr()) + i * 1.3, 0.5 + 0.5 * z, z < 0.3 ? 2.5 : 0); } }
    });
    // foreground: out-of-focus motes passing the lens
    layer(ctx, cam, 1.35, () => { const r = rngFrom(19); ctx.save(); ctx.filter = 'blur(10px)'; for (let i = 0; i < 7; i++) { const x = r() * 1300 - 100 + Math.sin(t * 0.4 + i) * 60, y = r() * 2100 - 100; ctx.fillStyle = col(o.pr ? '#ff6a6a' : '#9ab8ff', 0.12 + r() * 0.1); ellipse(ctx, x, y, 22 + r() * 30, 22 + r() * 30); ctx.fill(); } ctx.restore(); });
}
// an amyloid aggregate: a twisted ribbon (the misfolded protein), dark rim, crimson body, hot core, a glow
function ffAmyloid(ctx, x, y, s, ph, a = 1, blur = 0) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(ph * 0.6); ctx.scale(s, s); if (blur) ctx.filter = `blur(${blur}px)`;
    glow(ctx, 0, 0, 46, '#ff2a3a', 0.3 * a);
    const pts = []; for (let k = 0; k <= 7; k++) pts.push([-28 + k * 8, (k % 2 ? 9 : -9) + Math.sin(ph * 2.4 + k) * 3]);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.strokeStyle = `rgba(70,4,14,${0.9 * a})`; ctx.lineWidth = 11; smoothPath(ctx, pts, false, 0.5); ctx.stroke();
    ctx.strokeStyle = `rgba(220,40,58,${a})`; ctx.lineWidth = 7; smoothPath(ctx, pts, false, 0.5); ctx.stroke();
    ctx.strokeStyle = `rgba(255,170,160,${0.8 * a})`; ctx.lineWidth = 2; smoothPath(ctx, pts, false, 0.5); ctx.stroke();
    ctx.restore();
}

// ---------------------------------------------------------------- the CT film on a lightbox
// a cached axial slice (grey-scale, 1984 CT look): skull ring, scalp, grey/white matter mottling, sulci, ventricles
function ffCTTex(i) {
    return ffTex('ct' + i, 300, 300, (c) => {
        const r = rngFrom(200 + i), cx = 150, cy = 152, lev = i / 5;
        c.fillStyle = '#050607'; c.fillRect(0, 0, 300, 300);
        const sx = 104 - Math.abs(lev - 0.4) * 30, sy = 128 - Math.abs(lev - 0.4) * 30;
        c.fillStyle = '#3a3c3e'; ellipse(c, cx, cy, sx + 9, sy + 9); c.fill();                 // scalp
        c.fillStyle = '#eef0f0'; ellipse(c, cx, cy, sx, sy); c.fill();                          // skull
        c.fillStyle = '#7d8183'; ellipse(c, cx, cy, sx - 9, sy - 10); c.fill();                 // brain (grey matter)
        c.fillStyle = '#9a9ea0'; ellipse(c, cx, cy + 4, sx - 30, sy - 34); c.fill();            // white matter, a shade lighter
        for (let k = 0; k < 900; k++) { const a = r() * TAU, d = Math.sqrt(r()), x = cx + Math.cos(a) * d * (sx - 10), y = cy + Math.sin(a) * d * (sy - 10); c.fillStyle = `rgba(${r() < 0.5 ? '255,255,255' : '0,0,0'},${0.05 + r() * 0.07})`; c.fillRect(x, y, 2, 2); }
        // cortical sulci: short irregular dark wiggles just inside the skull
        c.strokeStyle = 'rgba(40,42,44,0.45)'; c.lineWidth = 1.4; for (let k = 0; k < 40; k++) { const a = r() * TAU, d0 = 0.78 + r() * 0.12, l = 6 + r() * 12; c.beginPath();
            c.moveTo(cx + Math.cos(a) * (sx - 10) * d0, cy + Math.sin(a) * (sy - 11) * d0); c.quadraticCurveTo(cx + Math.cos(a + 0.05) * (sx - 10) * (d0 - 0.05) + (r() - 0.5) * 8, cy + Math.sin(a + 0.05) * (sy - 11) * (d0 - 0.05), cx + Math.cos(a + 0.02) * ((sx - 10) * d0 - l), cy + Math.sin(a + 0.02) * ((sy - 11) * d0 - l)); c.stroke(); }
        c.strokeStyle = 'rgba(200,204,206,0.45)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(cx, cy - sy + 12); c.lineTo(cx, cy - 46); c.moveTo(cx, cy + 82); c.lineTo(cx, cy + sy - 12); c.stroke();   // falx
        // ventricles (dark CSF): frontal horns, the third ventricle slit between the thalami, the occipital horns
        const vs = 0.6 + Math.sin(lev * Math.PI) * 0.5; c.fillStyle = '#16181a'; c.strokeStyle = '#16181a';
        for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(cx + sd * 3, cy - 44 * vs); c.bezierCurveTo(cx + sd * 22 * vs, cy - 48 * vs, cx + sd * 20 * vs, cy - 16, cx + sd * 6, cy - 8); c.lineTo(cx + sd * 3, cy - 8); c.closePath(); c.fill();
            c.lineWidth = 5 * vs; c.lineCap = 'round'; c.beginPath(); c.moveTo(cx + sd * 26, cy + 52); c.quadraticCurveTo(cx + sd * 36 * vs, cy + 66, cx + sd * 30 * vs, cy + 80); c.stroke(); }
        c.lineWidth = 3; c.beginPath(); c.moveTo(cx, cy + 2); c.lineTo(cx, cy + 34); c.stroke();
        c.fillStyle = 'rgba(210,214,216,0.8)'; c.font = '600 11px Inter'; c.fillText('SL ' + (40 + i * 8) + ' mm', 12, 290); c.fillText(i % 2 ? 'L' : 'R', 280, 20);
    });
}
// o.hl: thalamus highlight 0..1 · o.circle: grease-pencil circle progress 0..1 (on the centre-top slice)
function ffLightbox2(ctx, x, y, s, t, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    // the box: brushed steel frame, a deep shadow on the wall, the panel's even cold glow with a falloff
    ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.filter = 'blur(30px)'; ctx.fillRect(-470, -310, 960, 690); ctx.filter = 'none';
    ctx.fillStyle = lg(ctx, 0, -340, 0, 340, [[0, '#5a6066'], [0.5, '#2e3236'], [1, '#1e2226']]); ctx.beginPath(); ctx.roundRect(-480, -340, 960, 680, 18); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.18)'; ctx.lineWidth = 2; ctx.stroke();
    const pg = ctx.createRadialGradient(0, -40, 60, 0, 0, 640); pg.addColorStop(0, '#ffffff'); pg.addColorStop(0.7, '#dfeefa'); pg.addColorStop(1, '#a8c0d4'); ctx.fillStyle = pg; ctx.fillRect(-452, -312, 904, 624);
    // the film: a blue-grey base, slightly crooked, clipped corner, labels along the top
    ctx.save(); ctx.rotate(-0.012); ctx.fillStyle = 'rgba(20,28,40,0.92)'; ctx.fillRect(-430, -296, 860, 592);
    ctx.fillStyle = 'rgba(220,230,240,0.75)'; ctx.font = '700 15px Inter'; ctx.letterSpacing = '2px'; ctx.textAlign = 'left'; ctx.fillText('TC ENCEFALO  ·  BOLOGNA  ·  1984', -412, -270); ctx.textAlign = 'right'; ctx.fillText('W 80  L 35', 412, -270); ctx.letterSpacing = '0px';
    for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) { const cx = -284 + i * 284, cy = -116 + j * 276, idx = i + j * 3;
        ctx.drawImage(ffCTTex(idx), cx - 135, cy - 135, 270, 270);
        // thalami: brighter on each stab, a warm cast
        const hl = o.hl ?? 0, sc = 270 / 300; for (const sd of [-1, 1]) { const tx = cx + sd * 15 * sc, ty = cy + 18 * sc;
            ctx.fillStyle = col(mxh('#a8acae', '#ffd27a', clamp(hl - 0.15) * 0.95)); ellipse(ctx, tx, ty, 10, 14); ctx.fill(); if (hl > 0.3) glow(ctx, tx, ty, 46, '#ffb040', 0.5 * (hl - 0.3)); } }
    // the grease-pencil circle on the centre-top slice, drawn by hand (a wobbly ellipse that overshoots its start)
    const cp = o.circle ?? 0; if (cp > 0) { ctx.save(); ctx.translate(0, -116 + 16); ctx.strokeStyle = 'rgba(230,40,40,0.95)'; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath();
        const n = Math.floor(60 * cp); for (let k = 0; k <= n; k++) { const a = -2.2 + k / 60 * TAU * 1.08, rr = 1 + 0.06 * Math.sin(k * 0.5); const px = Math.cos(a) * 56 * rr, py = Math.sin(a) * 44 * rr; k ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.stroke(); ctx.restore(); }
    ctx.restore();
    // glass sheen + bloom
    ctx.save(); ctx.beginPath(); ctx.rect(-452, -312, 904, 624); ctx.clip(); ctx.fillStyle = lg(ctx, -450, -300, 200, 300, [[0, 'rgba(255,255,255,0.14)'], [0.45, 'rgba(255,255,255,0)'], [0.55, 'rgba(255,255,255,0.06)'], [1, 'rgba(255,255,255,0)']]); ctx.fillRect(-452, -312, 904, 624); ctx.restore();
    glow(ctx, 0, 0, 900, '#cfe6ff', 0.22);
    ctx.restore();
}
