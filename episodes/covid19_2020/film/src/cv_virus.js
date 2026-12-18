// ============================================================================
// COVID-19 · the virion macro (S05): a SARS-CoV-2 particle (stylised, after the published structure: a lipid
// envelope ~100 nm studded with club-shaped spike trimers, plus small membrane and envelope proteins), turning slowly
// in a dark fluid with other particles drifting out of focus. Kuru's medical palette: teal body, crimson crown.
//   cvVirion(ctx, x, y, R, t, o)   o: { rot, tilt, spikes, pulse (0..1, the spikes flex on the hit), glowK }
//   cvVirusField(ctx, t, o)        the whole shot: medium, bokeh particles, the hero virion
// ============================================================================
'use strict';
const CV_SPK = (() => { const P = [], n = 46, ga = Math.PI * (3 - Math.sqrt(5)); for (let i = 0; i < n; i++) { const y = 1 - (i + 0.5) / n * 2, r = Math.sqrt(1 - y * y), a = i * ga; P.push([Math.cos(a) * r, y, Math.sin(a) * r, hash(i * 3.1) ]); } return P; })();
function cvMembraneTile() { return ttTex('cvmemb', 256, 256, (x, w, h) => { x.fillStyle = '#7aa6ae'; x.fillRect(0, 0, w, h); const r = rngFrom(13);
    for (let k = 0; k < 220; k++) { const px = r() * w, py = r() * h, s = 4 + r() * 16; x.fillStyle = r() < 0.5 ? `rgba(20,50,60,${0.1 + r() * 0.15})` : `rgba(220,250,250,${0.08 + r() * 0.12})`; x.beginPath(); x.ellipse(px, py, s, s * (0.6 + r() * 0.6), r() * 3, 0, TAU); x.fill(); }
    for (let k = 0; k < 90; k++) { x.fillStyle = `rgba(250,220,150,${0.25 + r() * 0.3})`; x.beginPath(); x.arc(r() * w, r() * h, 1.5 + r() * 2.5, 0, TAU); x.fill(); } }); }
function cvVirion(ctx, x, y, R, t, o = {}) {
    const rot = o.rot ?? t * 0.35, tilt = o.tilt ?? 0.35, pulse = o.pulse ?? 0, gk = o.glowK ?? 1;
    const ca = Math.cos(rot), sa = Math.sin(rot), ct = Math.cos(tilt), st = Math.sin(tilt);
    const S = CV_SPK.map(([a, b, c, h]) => { const x1 = a * ca + c * sa, z1 = -a * sa + c * ca, y2 = b * ct - z1 * st, z2 = b * st + z1 * ct; return [x1, y2, z2, h]; });
    const spike = ([nx, ny, nz, h], front) => {
        const L = R * (0.42 + 0.06 * h) * (1 + pulse * 0.12 * Math.sin(h * 20 + t * 30)), bx = x + nx * R * 0.97, by = y + ny * R * 0.97, tx = x + nx * (R + L), ty = y + ny * (R + L);
        const ang = Math.atan2(ny, nx), fore = Math.sqrt(Math.max(0.02, 1 - nz * nz));   // how much of its length we see
        const dark = front ? 0 : 0.45, cS = mix('#c8303e', '#2a0a14', dark), cH = mix('#ff7a7a', '#5a1a24', dark);
        // the stalk
        { const ex_ = lerp(bx, tx, 0.74), ey_ = lerp(by, ty, 0.74), px = -Math.sin(ang), py = Math.cos(ang), w0 = R * 0.012, w1 = R * 0.03;   // a tapered stalk, lit on one side
          ctx.fillStyle = lg(ctx, bx + px * w1, by + py * w1, bx - px * w1, by - py * w1, [[0, col(mix('#b03040', '#1a0810', dark))], [1, col(mix('#5a1420', '#0a0408', dark))]]);
          ctx.beginPath(); ctx.moveTo(bx + px * w0, by + py * w0); ctx.lineTo(ex_ + px * w1, ey_ + py * w1); ctx.lineTo(ex_ - px * w1, ey_ - py * w1); ctx.lineTo(bx - px * w0, by - py * w0); ctx.closePath(); ctx.fill(); }
        // the club head: three lobes (the trimer), foreshortened toward the lens
        ctx.save(); ctx.translate(lerp(bx, tx, 0.82), lerp(by, ty, 0.82)); ctx.rotate(ang); ctx.scale(Math.max(0.55, fore), 1);
        const hw = R * 0.13, hl = R * 0.14;
        ctx.fillStyle = rg(ctx, -hl * 0.3, -hw * 0.3, 1, hl * 1.4, [[0, col(cH)], [0.6, col(cS)], [1, col(mix(cS, '#000000', 0.4))]]);
        ctx.strokeStyle = col(mix(cS, '#000000', 0.6), 0.35); ctx.lineWidth = R * 0.006;
        for (const [dx, dy] of [[0.2, -0.55], [0.2, 0.55], [0.55, 0]]) { ctx.beginPath(); ctx.ellipse(dx * hl, dy * hw, hl * 0.62, hw * 0.55, 0, 0, TAU); ctx.fill(); ctx.stroke(); }
        ctx.fillStyle = col('#ffd0c8', front ? 0.35 : 0.08); ctx.beginPath(); ctx.ellipse(0.4 * hl, -0.35 * hw, hl * 0.22, hw * 0.14, -0.4, 0, TAU); ctx.fill();
        ctx.restore();
    };
    // a soft halo, the spikes behind, the envelope, the spikes in front
    if (gk > 0) glow(ctx, x, y, R * 2.6, '#4ac8c8', 0.22 * gk);
    for (const s_ of S) if (s_[2] < 0) spike(s_, false);
    ctx.save(); ctx.beginPath(); ctx.arc(x, y, R, 0, TAU); ctx.clip();
    ctx.fillStyle = rg(ctx, x - R * 0.35, y - R * 0.4, R * 0.1, R * 1.15, [[0, '#cfeef0'], [0.45, '#6a9aa4'], [0.85, '#24505a'], [1, '#0e2a32']]); ctx.fillRect(x - R, y - R, R * 2, R * 2);
    ctx.globalAlpha = 0.55; ctx.globalCompositeOperation = 'overlay'; ctx.translate(x, y); ctx.rotate(rot * 0.6); const pat = ctx.createPattern(cvMembraneTile(), 'repeat'); ctx.fillStyle = pat; ctx.scale(R / 180, R / 180); ctx.fillRect(-400, -400, 800, 800);
    ctx.restore();
    // small membrane proteins (yellow dots) on the visible face, foreshortened toward the rim
    { const r = rngFrom(41); for (let k = 0; k < 46; k++) { const a = r() * TAU, d = Math.sqrt(r()), nx = Math.cos(a + rot * 0.6) * d, ny = Math.sin(a + rot * 0.6) * d, f = Math.sqrt(1 - d * d);
        ctx.fillStyle = col('#e8c86a', 0.32 * f + 0.06); ellipse(ctx, x + nx * R * 0.96, y + ny * R * 0.96, R * 0.016 * (0.4 + f), R * 0.016, a); ctx.fill(); } }
    // the rim light (cyan) and the terminator shade
    ctx.save(); ctx.beginPath(); ctx.arc(x, y, R, 0, TAU); ctx.clip(); ctx.strokeStyle = col('#9af0ff', 0.55); ctx.lineWidth = R * 0.06; ctx.filter = `blur(${R * 0.03}px)`; ctx.beginPath(); ctx.arc(x + R * 0.04, y + R * 0.05, R * 0.98, -2.6, 0.2); ctx.stroke(); ctx.restore();
    for (const s_ of S) if (s_[2] >= 0) spike(s_, true);
}
function cvVirusField(ctx, t, o = {}) {
    const cx = o.x ?? 540, cy = o.y ?? 900, R = o.R ?? 300;
    // the medium: deep teal-black with a warm glow behind the particle
    ctx.fillStyle = rg(ctx, cx, cy, 40, 1400, [[0, '#123a44'], [0.5, '#071a22'], [1, '#02070a']]); ctx.fillRect(0, 0, W, H);
    glow(ctx, cx + 120, cy - 200, 900, '#c8303e', 0.12);
    // far particles out of focus (bokeh), drifting
    soft(ctx, 'vfar', 6, x => { const r = rngFrom(9); for (let k = 0; k < 9; k++) { const px = (r() * 1300 - 100 + t * (10 + r() * 12)) % 1300 - 100, py = r() * 1900, rr = 40 + r() * 70; cvVirion(x, px, py, rr, t * 0.7 + k, { rot: t * 0.3 + k, glowK: 0.5 }); } });
    soft(ctx, 'vmid', 3, x => { const r = rngFrom(19); for (let k = 0; k < 3; k++) { const px = [160, 900, 860][k] + Math.sin(t * 0.4 + k) * 20, py = [380, 1500, 360][k] + t * 8, rr = [110, 140, 70][k]; cvVirion(x, px, py, rr, t + k * 2, { rot: t * 0.4 + k * 3, glowK: 0.6 }); } });
    // specks in the fluid
    ttMotes(ctx, t, 0, 0, W, H, 70, '#9ae0e0', 0.35, 3);
    cvVirion(ctx, cx, cy, R, t, o);
    // a foreground particle sliding past, very soft
    soft(ctx, 'vfg', 10, x => cvVirion(x, 980 - t * 40, 1650, 260, t, { rot: -t * 0.4, glowK: 0.3 }), 0.7);
}
