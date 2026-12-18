// ============================================================================
// COVID-19 V2 · the montage reshots (10.909 – 14.091): the news, the empty shelves, the mask going on, the airport.
// The V1 review asked for a presenter with a neck, shoulders, professional clothes, a news desk and a studio; shelves
// with recognisable products and labels; fingers that grip the mask's elastic and place it round the ears; and an
// airport passenger with real anatomy and posture. Timing, captions and the music sync are V1's.
// ============================================================================
'use strict';

// ---------------------------------------------------------------- 9 · the news (10.909 – 11.818)
// a flat world map for the studio's video wall, drawn once from the Natural Earth rings
let CV_MAPC = null;
function cvWorldMapCanvas() {
    if (CV_MAPC) return CV_MAPC;
    const c = mkCanvas(1200, 600), g = c.getContext('2d'), X = lon => (lon + 180) / 360 * 1200, Y = lat => (90 - lat) / 180 * 600;
    g.fillStyle = 'rgba(120,190,255,0.08)'; for (let y = 6; y < 600; y += 12) for (let x = 6; x < 1200; x += 12) g.fillRect(x - 1, y - 1, 2, 2);
    g.fillStyle = 'rgba(150,210,255,0.55)'; for (const ring of CV_LAND) { g.beginPath(); ring.forEach(([lo, la], i) => i ? g.lineTo(X(lo), Y(la)) : g.moveTo(X(lo), Y(la))); g.closePath(); g.fill(); }
    g.strokeStyle = 'rgba(190,230,255,0.7)'; g.lineWidth = 1.2; for (const ring of CV_LAND) { if (ring.length < 30) continue; g.beginPath(); ring.forEach(([lo, la], i) => i ? g.lineTo(X(lo), Y(la)) : g.moveTo(X(lo), Y(la))); g.closePath(); g.stroke(); }
    g.strokeStyle = 'rgba(120,190,255,0.16)'; g.lineWidth = 1; for (let lo = -180; lo <= 180; lo += 30) { g.beginPath(); g.moveTo(X(lo), 0); g.lineTo(X(lo), 600); g.stroke(); } for (let la = -60; la <= 60; la += 30) { g.beginPath(); g.moveTo(0, Y(la)); g.lineTo(1200, Y(la)); g.stroke(); }
    return CV_MAPC = c;
}
// the anchor: a newsreader in a navy blazer over a white shirt, hair in a low bun, small gold earrings, a lapel mic
const CV_ANCHOR2 = Object.assign({}, cvPerson(77, { female: true, child: false, age: 0.35 }), { hair: 'bun', hairCol: '#2a1a12', top: 'blazer', blazer: '#1f2d48', shirtCol: '#eef2f7', glasses: undefined, facemask: null, v2: true });
function cvNewsTV2(ctx, t, o = {}) {
    const sx = 60, sy = 600, sw = 960, sh = 540, hl = o.headline || 'VIRUS SPREADS WORLDWIDE';
    soft(ctx, 'tvroom', 8, x => { x.fillStyle = lg(x, 0, 0, 0, H, [[0, '#d8c0a0'], [1, '#8a6a4a']]); x.fillRect(0, 0, W, H); x.fillStyle = '#8a5a3a'; x.fillRect(0, sy + sh + 60, W, 40); x.fillStyle = '#5a3a24'; x.fillRect(0, sy + sh + 100, W, 500);
        x.fillStyle = '#c8603e'; x.fillRect(840, sy + sh - 40, 90, 100); x.fillStyle = '#3a6a34'; for (let k = 0; k < 9; k++) { ellipse(x, 885 + Math.cos(k) * 50, sy + sh - 60 - Math.sin(k * 1.7) * 60, 30, 18, k); x.fill(); } });
    // the set: a thin bezel, a stand
    ctx.fillStyle = '#0e1012'; ctx.beginPath(); ctx.roundRect(sx - 18, sy - 18, sw + 36, sh + 36, 14); ctx.fill(); ctx.strokeStyle = '#2a2d32'; ctx.lineWidth = 2; ctx.stroke(); ctx.fillStyle = '#2a2c30'; ctx.fillRect(W / 2 - 90, sy + sh + 18, 180, 46);
    ctx.save(); ctx.beginPath(); ctx.rect(sx, sy, sw, sh); ctx.clip(); ctx.translate(sx, sy);
    // the studio: a deep blue set, a video wall of six panels showing the world, light columns, a soft floor glow
    ctx.fillStyle = lg(ctx, 0, 0, sw, sh, [[0, '#071a3c'], [0.55, '#0e2f66'], [1, '#06122c']]); ctx.fillRect(0, 0, sw, sh);
    { const wx = 30, wy = 34, ww = 900, wh = 360, m = cvWorldMapCanvas(), drift = (t * 8) % 40;
      ctx.fillStyle = '#04102a'; ctx.fillRect(wx - 6, wy - 6, ww + 12, wh + 12);
      ctx.save(); ctx.beginPath(); ctx.rect(wx, wy, ww, wh); ctx.clip(); ctx.fillStyle = lg(ctx, 0, wy, 0, wy + wh, [[0, '#0d3a7c'], [1, '#0a2552']]); ctx.fillRect(wx, wy, ww, wh);
      ctx.globalAlpha = 0.9; ctx.drawImage(m, wx - 120 - drift, wy - 40, 1200, 600 * 0.75 * 1.05); ctx.globalAlpha = 1;
      for (const [px, py] of [[0.33, 0.27], [0.53, 0.24], [0.77, 0.3], [0.24, 0.36], [0.6, 0.42], [0.84, 0.55], [0.47, 0.3]]) { const x0 = wx - 120 - drift + px * 1200, y0 = wy - 40 + py * 472, pu = 0.5 + 0.5 * Math.sin(t * 6 + px * 20);
          glow(ctx, x0, y0, 26 + 10 * pu, '#ff4a3a', 0.55); ctx.fillStyle = '#ff6a5a'; ellipse(ctx, x0, y0, 4, 4); ctx.fill(); }
      ctx.restore();
      ctx.fillStyle = '#030a1c'; for (let k = 1; k < 3; k++) ctx.fillRect(wx + ww * k / 3 - 3, wy, 6, wh); ctx.fillRect(wx, wy + wh / 2 - 3, ww, 6);
      ctx.fillStyle = 'rgba(255,255,255,0.05)'; ctx.fillRect(wx, wy, ww, wh * 0.48); }
    for (const x of [6, sw - 22]) { ctx.fillStyle = lg(ctx, x, 0, x + 16, 0, [[0, 'rgba(140,200,255,0)'], [0.5, 'rgba(170,220,255,0.55)'], [1, 'rgba(140,200,255,0)']]); ctx.fillRect(x, 0, 16, sh); }
    glow(ctx, sw * 0.28, sh * 0.42, 300, '#3a7aff', 0.25);
    // the inset: the virus graphic in a red frame
    { const ix = sw * 0.56, iy = 70, iw = sw * 0.38, ih = sh * 0.42; ctx.fillStyle = '#04121a'; ctx.fillRect(ix, iy, iw, ih); ctx.save(); ctx.beginPath(); ctx.rect(ix, iy, iw, ih); ctx.clip(); cvVirion(ctx, ix + iw / 2, iy + ih / 2, ih * 0.28, t, { glowK: 0.6 }); ctx.restore();
      ctx.strokeStyle = '#d8241e'; ctx.lineWidth = 5; ctx.strokeRect(ix, iy, iw, ih); ctx.fillStyle = '#d8241e'; ctx.fillRect(ix, iy + ih, iw, 34); ctx.fillStyle = '#ffffff'; ctx.font = '800 22px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('GLOBAL OUTBREAK', ix + iw / 2, iy + ih + 17); }
    // the anchor, from the head to below the chest; key light from the left, a cool rim from the wall
    const ax = sw * 0.27, ay = sh * 0.3, as = 0.5, P = o.anchor || CV_ANCHOR2;
    const nod = Math.sin(t * Math.PI * 2 / (BM.beat * 2)) * 0.5 + 0.5, talk = hxTalk(t, 1, 3);
    const ex = Object.assign({}, hx('speaking', 'concern', 0.45), { jaw: talk, blink: hxBlink(t, 77), browUp: 0.25 + 0.2 * Math.sin(t * 3.1), browIn: 0.25, pitch: 0.03 * nod - 0.01, roll: 0.025 * Math.sin(t * 1.7), yaw: 0.06 + 0.03 * Math.sin(t * 1.3), lookX: 0.02, lookY: 0.05, smile: 0, breath: 0.4 + 0.3 * Math.sin(t * 2.2) });
    hvFace(ctx, ax, ay, as, P, ex, { x: 0.32, key: '#f4f6ff', amb: '#1a2a4a', rim: '#8ab8ff', rimK: 1, k: 1 }, t, { arms: { L: { swing: 0.12 }, R: { swing: -0.12 } } });
    // a lapel mic on the blazer
    { const mx = ax + as * 95, my = ay + as * 380; ctx.fillStyle = '#0a0b0e'; ctx.beginPath(); ctx.roundRect(mx - 5, my - 9, 10, 18, 4); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(mx - 3, my - 7, 2, 10); ctx.strokeStyle = '#0a0b0e'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(mx, my + 9); ctx.quadraticCurveTo(mx + 6, my + 40, mx - 4, my + 80); ctx.stroke(); }
    // the anchor desk: a glossy dark top with papers and a closed laptop, a curved front with a lit strip
    { const dy = sh * 0.72, x0 = -40, x1 = sw * 0.62;
      ctx.fillStyle = lg(ctx, 0, dy - 16, 0, dy + 26, [[0, '#2a3a5a'], [0.3, '#16213a'], [1, '#0c1426']]); ctx.beginPath(); ctx.moveTo(x0, dy + 26); ctx.lineTo(x0 + 30, dy - 16); ctx.quadraticCurveTo((x0 + x1) / 2, dy - 24, x1 - 30, dy - 16); ctx.lineTo(x1, dy + 26); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(200,225,255,0.7)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x0 + 30, dy - 16); ctx.quadraticCurveTo((x0 + x1) / 2, dy - 24, x1 - 30, dy - 16); ctx.stroke();
      ctx.fillStyle = 'rgba(160,200,255,0.12)'; ctx.beginPath(); ctx.ellipse(ax, dy - 4, 120, 8, 0, 0, TAU); ctx.fill();   // her reflection in the varnish
      ctx.fillStyle = '#f4f6f8'; ctx.beginPath(); ctx.moveTo(ax - 60, dy - 6); ctx.lineTo(ax + 40, dy - 8); ctx.lineTo(ax + 52, dy + 8); ctx.lineTo(ax - 54, dy + 10); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#d8dee6'; ctx.beginPath(); ctx.moveTo(ax - 56, dy - 2); ctx.lineTo(ax + 44, dy - 4); ctx.lineTo(ax + 56, dy + 12); ctx.lineTo(ax - 50, dy + 14); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#9aa2ae'; ctx.beginPath(); ctx.moveTo(ax + 110, dy - 10); ctx.lineTo(ax + 200, dy - 12); ctx.lineTo(ax + 214, dy + 4); ctx.lineTo(ax + 116, dy + 6); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#6a7280'; ctx.fillRect(ax + 116, dy + 4, 98, 4);
      ctx.fillStyle = lg(ctx, 0, dy + 26, 0, sh, [[0, '#14244a'], [1, '#08122a']]); ctx.beginPath(); ctx.moveTo(x0, dy + 26); ctx.lineTo(x1, dy + 26); ctx.lineTo(x1 + 30, sh); ctx.lineTo(x0 - 30, sh); ctx.closePath(); ctx.fill();
      ctx.fillStyle = lg(ctx, x0, 0, x1, 0, [[0, 'rgba(80,200,255,0)'], [0.5, 'rgba(110,215,255,0.9)'], [1, 'rgba(80,200,255,0)']]); ctx.fillRect(x0, dy + 40, x1 - x0, 5); glow(ctx, (x0 + x1) / 2, dy + 42, 200, '#4ac8ff', 0.18); }
    // the lower third: BREAKING NEWS, the headline, the ticker; the LIVE bug
    const by = sh - 128, slide = easeOut(clamp((o.tl ?? t) / 0.3), 3);
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillStyle = '#d8241e'; ctx.fillRect(0, by, sw * 0.42 * slide, 46); ctx.fillStyle = '#ffffff'; ctx.font = '900 30px Inter'; ctx.fillText('BREAKING NEWS', 20 - (1 - slide) * 300, by + 24);
    ctx.fillStyle = 'rgba(250,250,250,0.96)'; ctx.fillRect(0, by + 46, sw, 50); ctx.fillStyle = '#121a2a'; ctx.font = '800 32px Inter'; ctx.fillText(hl, 20, by + 72);
    ctx.fillStyle = '#0c1a34'; ctx.fillRect(0, by + 96, sw, 32); ctx.fillStyle = '#f2c84a'; ctx.font = '700 20px Inter'; const tick = 'SCHOOLS CLOSE  •  FLIGHTS CANCELLED  •  STAY AT HOME  •  HOSPITALS ON ALERT  •  MARKETS FALL  •  ';
    ctx.fillText(tick + tick, 20 - ((t * 160) % ctx.measureText(tick).width), by + 113);
    ctx.fillStyle = '#d8241e'; ctx.beginPath(); ctx.roundRect(24, 22, 74, 30, 4); ctx.fill(); ctx.fillStyle = '#ffffff'; ctx.font = '900 18px Inter'; ctx.fillText('LIVE', 38, 38); ctx.fillStyle = `rgba(255,60,50,${0.5 + 0.5 * Math.sin(t * 8)})`; ellipse(ctx, 112, 37, 7, 7); ctx.fill();
    // the screen: a faint line structure and the room's window reflected across the glass
    ctx.fillStyle = 'rgba(0,0,0,0.08)'; for (let y = 0; y < sh; y += 4) ctx.fillRect(0, y, sw, 1.2);
    ctx.fillStyle = lg(ctx, 0, 0, sw * 0.6, sh, [[0, 'rgba(255,255,255,0.1)'], [0.3, 'rgba(255,255,255,0.025)'], [0.31, 'rgba(255,255,255,0)'], [1, 'rgba(255,255,255,0)']]); ctx.fillRect(0, 0, sw, sh);
    ctx.restore();
    glow(ctx, W / 2, sy + sh / 2, 900, '#3a7aff', 0.22);
}
cvReshot(10.909, 11.818, (ctx, lt, t) => {
    const push = 1 + 0.07 * easeInOut(lt / 0.909, 2), fl = 0.6 + 0.4 * Math.sin(t * 23) * Math.sin(t * 7), look = smooth(span(t, 11.36, 11.6));
    ctx.save(); ctx.translate(540, 870); ctx.scale(push, push); ctx.translate(-540, -870);
    cvNewsTV2(ctx, t, { headline: 'GLOBAL PANDEMIC DECLARED', tl: lt });
    soft(ctx, 's9wall', 6, c => {
        c.fillStyle = '#f4ece0'; c.beginPath(); c.arc(820, 330, 92, 0, TAU); c.fill(); c.strokeStyle = '#3a2a20'; c.lineWidth = 12; c.stroke(); c.strokeStyle = '#3a2a20'; c.lineWidth = 7; c.lineCap = 'round';
        c.beginPath(); c.moveTo(820, 330); c.lineTo(820 - 40, 330 - 30); c.moveTo(820, 330); c.lineTo(820 + 8, 330 - 66); c.stroke(); const sa = Math.floor((t - 10.909) / BM.beat) * 0.105 + 1.2; c.strokeStyle = '#c8342c'; c.lineWidth = 3; c.beginPath(); c.moveTo(820, 330); c.lineTo(820 + Math.sin(sa) * 76, 330 - Math.cos(sa) * 76); c.stroke();
        c.fillStyle = '#5a3a24'; c.fillRect(150, 230, 230, 290); c.fillStyle = '#f2e6d0'; c.fillRect(168, 248, 194, 254); c.fillStyle = '#8ab8d8'; c.fillRect(180, 260, 170, 160); c.fillStyle = '#7aa05a'; c.fillRect(180, 400, 170, 90);
        c.fillStyle = '#3a2418'; ellipse(c, 238, 370, 30, 34); c.fill(); ellipse(c, 298, 392, 22, 24); c.fill(); c.fillStyle = '#e0a888'; ellipse(c, 238, 376, 20, 24); c.fill(); ellipse(c, 298, 396, 15, 17); c.fill(); c.fillStyle = '#b8603e'; c.fillRect(214, 402, 48, 88); c.fillStyle = '#b9a2e0'; c.fillRect(282, 412, 34, 78); });
    ctx.restore();
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rg(ctx, 540, 870, 100, 900, [[0, `rgba(60,110,220,${0.18 * fl})`], [1, 'rgba(60,110,220,0)']]); ctx.fillRect(0, 0, W, H); ctx.restore();
    soft(ctx, 's9fg', 3, c => cvWatchers(c, t, fl, look));
}, { post: { grade: 'rgba(30,60,140,0.2)', vig: 0.9 }, name: 'S09 breaking news (V2)' });

// ---------------------------------------------------------------- 12 · the empty shelves (12.727 – 13.182)
// A three-quarter view along one gondola of a supermarket aisle, stripped bare: the last pack of toilet roll pushed to
// the back, a loose roll, a few bags of pasta and rice, tins, a flour bag; shelf lips with price tags and red OUT OF
// STOCK strips; pegboard backs, uprights, a kick plate; section headers; LED strips overhead; LIMIT 2 PER CUSTOMER
// hanging over the aisle; a masked shopper with a trolley far down. Generic packaging, no brands.
// local frame: s along the shelf (away from the lens), y up, q into the shelf (0 at the shelf's front edge)
function cvShFrame(C, o) {
    const ps = o.psi, a = [-Math.sin(ps), Math.cos(ps)], inn = [Math.cos(ps), Math.sin(ps)];
    const W3 = (s, y, q) => [o.X + s * a[0] + q * inn[0], y, o.Z + s * a[1] + q * inn[1]];
    const P = (s, y, q) => { const w = W3(s, y, q); return cvP(C, w[0], w[1], w[2]); };
    return { P, W3, a, inn, scale: (s, y, q) => C.f / W3(s, y, q)[2] };
}
const SH_K = 700;   // texture pixels per metre
const SH_KINDS = {
    tp: { w: 0.36, h: 0.24, d: 0.24, side: '#e6ebf2', top: '#f4f6fa', paint(g, w, h) {   // a 12-roll pack: 3 wide, 2 deep, 2 high
        g.fillStyle = '#dfe4ea'; g.fillRect(0, 0, w, h);
        for (let r = 0; r < 2; r++) for (let k = 0; k < 3; k++) { const x0 = k * w / 3, y0 = r * h / 2, rw = w / 3, rh = h / 2; g.fillStyle = lg(g, x0, 0, x0 + rw, 0, [[0, '#b4bcc8'], [0.28, '#ffffff'], [0.62, '#eef1f5'], [1, '#a8b0bc']]); g.fillRect(x0 + 1.5, y0 + 2, rw - 3, rh - 4);
            g.fillStyle = 'rgba(150,160,176,0.35)'; for (let e = 0; e < 3; e++) g.fillRect(x0 + 1.5, y0 + 2 + rh * (0.25 + e * 0.25), rw - 3, 1); }
        g.fillStyle = '#2a64c8'; g.fillRect(0, h * 0.34, w, h * 0.32); g.fillStyle = '#ffffff'; g.font = `900 ${h * 0.17}px Inter`; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText('SOFT', w * 0.06, h * 0.5);
        g.fillStyle = '#f2c84a'; g.beginPath(); g.arc(w * 0.8, h * 0.5, h * 0.2, 0, TAU); g.fill(); g.fillStyle = '#1a3a7a'; g.font = `900 ${h * 0.17}px Inter`; g.textAlign = 'center'; g.fillText('12', w * 0.8, h * 0.46); g.font = `800 ${h * 0.065}px Inter`; g.fillText('ROLLS', w * 0.8, h * 0.6);
        g.fillStyle = 'rgba(255,255,255,0.55)'; g.fillRect(w * 0.08, h * 0.08, w * 0.3, 2); g.fillRect(w * 0.6, h * 0.78, w * 0.25, 2); },
      paintTop(g, w, h) { g.fillStyle = '#d8dee6'; g.fillRect(0, 0, w, h); for (let r = 0; r < 2; r++) for (let k = 0; k < 3; k++) { const cx = (k + 0.5) * w / 3, cy = (r + 0.5) * h / 2, R = Math.min(w / 3, h / 2) * 0.48;
            g.fillStyle = rg(g, cx, cy, 0, R, [[0, '#ffffff'], [0.8, '#f4f6f8'], [1, '#c4ccd6']]); g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.fill();
            g.strokeStyle = 'rgba(170,178,190,0.5)'; g.lineWidth = 1; for (let e = 0.5; e < 0.95; e += 0.15) { g.beginPath(); g.arc(cx, cy, R * e, 0, TAU); g.stroke(); }
            g.fillStyle = '#b89a70'; g.beginPath(); g.arc(cx, cy, R * 0.34, 0, TAU); g.fill(); g.fillStyle = '#5a4430'; g.beginPath(); g.arc(cx, cy, R * 0.27, 0, TAU); g.fill(); }
        g.fillStyle = 'rgba(255,255,255,0.35)'; g.save(); g.rotate(-0.4); g.fillRect(w * 0.05, h * 0.4, w * 0.6, h * 0.06); g.restore(); },
      paintSide(g, w, h) { g.fillStyle = '#d4dae2'; g.fillRect(0, 0, w, h); for (let r = 0; r < 2; r++) for (let k = 0; k < 2; k++) { const x0 = k * w / 2, y0 = r * h / 2; g.fillStyle = lg(g, x0, 0, x0 + w / 2, 0, [[0, '#a8b0bc'], [0.3, '#f4f6f8'], [1, '#9aa2ae']]); g.fillRect(x0 + 1.5, y0 + 2, w / 2 - 3, h / 2 - 4); }
        g.fillStyle = '#2a64c8'; g.fillRect(0, h * 0.34, w, h * 0.32); } },
    pasta: { w: 0.15, h: 0.25, d: 0.07, side: '#1d4f9c', top: '#2a5ab0', bag: 1, paint(g, w, h) {
        g.fillStyle = '#1d4f9c'; g.beginPath(); g.roundRect(0, 0, w, h, w * 0.06); g.fill(); g.fillStyle = '#f2c84a'; g.fillRect(0, h * 0.3, w, h * 0.04);
        g.fillStyle = '#fff8e8'; g.beginPath(); g.roundRect(w * 0.12, h * 0.42, w * 0.76, h * 0.36, w * 0.05); g.fill();
        const r = rngFrom(3); for (let k = 0; k < 26; k++) { const x = w * (0.18 + r() * 0.62), y = h * (0.46 + r() * 0.28), a = r() * 3; g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = r() < 0.5 ? '#e8b048' : '#d89a30'; g.fillRect(-w * 0.07, -w * 0.025, w * 0.14, w * 0.05); g.restore(); }
        g.fillStyle = '#ffffff'; g.font = `900 ${w * 0.2}px Inter`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('PENNE', w / 2, h * 0.18); g.font = `800 ${w * 0.11}px Inter`; g.fillText('500 g', w / 2, h * 0.88); } },
    rice: { w: 0.17, h: 0.24, d: 0.08, side: '#e8e4dc', top: '#f0ece4', bag: 1, paint(g, w, h) {
        g.fillStyle = '#f6f2ea'; g.beginPath(); g.roundRect(0, 0, w, h, w * 0.08); g.fill(); g.fillStyle = '#c62a22'; g.fillRect(0, h * 0.08, w, h * 0.06); g.fillRect(0, h * 0.84, w, h * 0.06);
        g.fillStyle = '#c62a22'; g.font = `900 ${w * 0.26}px Inter`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('RICE', w / 2, h * 0.32);
        g.fillStyle = '#3a6aa8'; g.beginPath(); g.ellipse(w / 2, h * 0.62, w * 0.28, w * 0.12, 0, 0, Math.PI); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(w / 2, h * 0.6, w * 0.26, w * 0.08, 0, Math.PI, TAU); g.fill(); g.font = `800 ${w * 0.1}px Inter`; g.fillStyle = '#5a5a5a'; g.fillText('1 kg', w / 2, h * 0.77); } },
    flour: { w: 0.15, h: 0.24, d: 0.09, side: '#e4d8c0', top: '#ece2cc', paint(g, w, h) {
        g.fillStyle = '#efe4cc'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(120,90,50,0.12)'; for (let y = 4; y < h; y += 7) g.fillRect(0, y, w, 1);
        g.fillStyle = '#1f4c9e'; g.font = `900 ${w * 0.21}px Inter`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('FLOUR', w / 2, h * 0.3); g.font = `700 ${w * 0.1}px Inter`; g.fillText('PLAIN', w / 2, h * 0.43);
        g.strokeStyle = '#c89a3a'; g.lineWidth = w * 0.025; g.beginPath(); g.moveTo(w / 2, h * 0.9); g.lineTo(w / 2, h * 0.55); g.stroke(); g.fillStyle = '#d8a848'; for (let k = 0; k < 5; k++) for (const sd of [-1, 1]) { g.beginPath(); g.ellipse(w / 2 + sd * w * 0.05, h * (0.58 + k * 0.055), w * 0.045, w * 0.02, sd * 0.6, 0, TAU); g.fill(); } } },
    oats: { w: 0.2, h: 0.29, d: 0.07, side: '#c85a20', top: '#d8682a', paint(g, w, h) {
        g.fillStyle = '#e8742a'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffffff'; g.font = `900 ${w * 0.22}px Inter`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('OATS', w / 2, h * 0.18);
        g.fillStyle = '#f6f0e4'; g.beginPath(); g.ellipse(w / 2, h * 0.62, w * 0.36, w * 0.18, 0, 0, TAU); g.fill(); g.fillStyle = '#d8b878'; g.beginPath(); g.ellipse(w / 2, h * 0.6, w * 0.3, w * 0.12, 0, 0, TAU); g.fill(); g.fillStyle = '#3a6aa8'; g.beginPath(); g.ellipse(w / 2, h * 0.68, w * 0.36, w * 0.1, 0, 0, Math.PI); g.fill(); } },
    water: { w: 0.24, h: 0.3, d: 0.16, side: '#bcd4e8', top: '#d0e2f2', paint(g, w, h) {
        g.clearRect(0, 0, w, h);
        for (let k = 0; k < 3; k++) { const x0 = k * w / 3 + w * 0.02, bw = w / 3 - w * 0.04; g.fillStyle = lg(g, x0, 0, x0 + bw, 0, [[0, '#8ab4d8'], [0.35, '#e8f4ff'], [1, '#7aa4c8']]); g.beginPath(); g.moveTo(x0 + bw * 0.35, 0); g.lineTo(x0 + bw * 0.65, 0); g.lineTo(x0 + bw * 0.7, h * 0.1); g.quadraticCurveTo(x0 + bw, h * 0.18, x0 + bw, h * 0.3); g.lineTo(x0 + bw, h); g.lineTo(x0, h); g.lineTo(x0, h * 0.3); g.quadraticCurveTo(x0, h * 0.18, x0 + bw * 0.3, h * 0.1); g.closePath(); g.fill();
            g.fillStyle = '#2a5ab0'; g.fillRect(x0 + bw * 0.33, 0, bw * 0.34, h * 0.05); g.fillStyle = '#2a7ac8'; g.fillRect(x0, h * 0.45, bw, h * 0.22); g.fillStyle = '#ffffff'; g.font = `800 ${bw * 0.22}px Inter`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('WATER', x0 + bw / 2, h * 0.56); }
        g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(0, h * 0.75, w, 3); } },
};
function shTexF(kind, key, w, h, fn) { const D = SH_KINDS[kind], k = 'tex' + key; if (D[k]) return D[k]; const c = mkCanvas(Math.ceil(w * SH_K), Math.ceil(h * SH_K)); fn(c.getContext('2d'), c.width, c.height); return D[k] = c; }
function shTex(kind) {
    const D = SH_KINDS[kind]; if (D.tex) return D.tex;
    const c = mkCanvas(Math.ceil(D.w * SH_K), Math.ceil(D.h * SH_K)); D.paint(c.getContext('2d'), c.width, c.height); return D.tex = c;
}
const SH_CAN = { tom: { lab: '#c62a22', txt: 'TOMATOES', ic: '#e8442a' }, bean: { lab: '#2a5ab0', txt: 'BEANS', ic: '#e8a040' }, soup: { lab: '#e8b030', txt: 'SOUP', ic: '#c84a2a' } };
function shCanTex(k) {
    const D = SH_CAN[k]; if (D.tex) return D.tex;
    const c = mkCanvas(220, 160), g = c.getContext('2d'); g.fillStyle = D.lab; g.fillRect(0, 0, 220, 160); g.fillStyle = '#ffffff'; g.fillRect(0, 18, 220, 6); g.fillRect(0, 136, 220, 6);
    g.fillStyle = D.ic; g.beginPath(); g.arc(110, 64, 30, 0, TAU); g.fill(); g.fillStyle = '#3a8a3a'; g.beginPath(); g.ellipse(110, 36, 14, 6, 0, 0, TAU); g.fill();
    g.fillStyle = '#ffffff'; g.font = '900 24px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(D.txt, 110, 116); return D.tex = c;
}
// one packaged product: the near side, the top (or bottom), then the printed front
function shBox(g, F, C, it) {
    const D = SH_KINDS[it.k], s0 = it.s, s1 = it.s + D.w, y0 = it.y, y1 = it.y + D.h, q0 = it.q, q1 = it.q + D.d;
    const quad = (L, c) => { g.beginPath(); L.forEach((p, i) => { const q = F.P(...p); i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); }); g.closePath(); g.fillStyle = c; g.fill(); };
    // the contact shadow on the shelf
    { g.save(); g.filter = `blur(${Math.max(1, F.scale(s0, y0, q0) * 0.012)}px)`; quad([[s0 - 0.02, y0, q0 - 0.03], [s1 + 0.03, y0, q0 - 0.03], [s1 + 0.05, y0, q1 + 0.02], [s0 - 0.02, y0, q1 + 0.02]], 'rgba(30,36,44,0.35)'); g.restore(); }
    const face = (O, X1, Y1, T, dark) => { g.save(); g.transform((X1[0] - O[0]) / T.width, (X1[1] - O[1]) / T.width, (Y1[0] - O[0]) / T.height, (Y1[1] - O[1]) / T.height, O[0], O[1]); g.drawImage(T, 0, 0); if (dark) { g.fillStyle = `rgba(30,38,48,${dark})`; g.fillRect(0, 0, T.width, T.height); } g.restore(); };
    if (D.paintSide) face(F.P(s0, y1, q0), F.P(s0, y1, q1), F.P(s0, y0, q0), shTexF(it.k, 'S', D.d, D.h, D.paintSide), 0.3);
    else quad([[s0, y0, q0], [s0, y0, q1], [s0, y1, q1], [s0, y1, q0]], col(mix(D.side, '#2a3038', 0.32)));
    if (C.Y > y1) { if (D.paintTop) face(F.P(s1, y1, q1), F.P(s0, y1, q1), F.P(s1, y1, q0), shTexF(it.k, 'T', D.w, D.d, D.paintTop), 0); else quad([[s0, y1, q0], [s1, y1, q0], [s1, y1, q1], [s0, y1, q1]], col(mix(D.top, '#ffffff', 0.1))); }
    else if (C.Y < y0) quad([[s0, y0, q0], [s1, y0, q0], [s1, y0, q1], [s0, y0, q1]], col(mix(D.side, '#1a2028', 0.5)));
    const O = F.P(s1, y1, q0), X1 = F.P(s0, y1, q0), Y1 = F.P(s1, y0, q0), T = shTex(it.k);
    g.save(); g.transform((X1[0] - O[0]) / T.width, (X1[1] - O[1]) / T.width, (Y1[0] - O[0]) / T.height, (Y1[1] - O[1]) / T.height, O[0], O[1]); g.drawImage(T, 0, 0);
    // the store's light from above: a soft top-down falloff over the print, a sheen on plastic
    g.fillStyle = lg(g, 0, 0, 0, T.height, [[0, 'rgba(255,255,255,0.12)'], [1, 'rgba(20,30,40,0.18)']]); g.globalCompositeOperation = 'source-atop'; g.fillRect(0, 0, T.width, T.height); g.restore();
    { const e = (L) => { g.beginPath(); L.forEach((p, i) => { const q = F.P(...p); i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); }); g.stroke(); }; g.strokeStyle = 'rgba(40,48,58,0.45)'; g.lineWidth = Math.max(0.8, F.scale(s0, y0, q0) * 0.0035); g.lineJoin = 'round';
      e([[s1, y0, q0], [s0, y0, q0], [s0, y0, q1]]); e([[s0, y0, q0], [s0, y1, q0]]); if (C.Y > y1) e([[s1, y1, q0], [s1, y1, q1], [s0, y1, q1], [s0, y1, q0], [s1, y1, q0]]); else e([[s1, y1, q0], [s0, y1, q0], [s0, y1, q1]]); e([[s1, y0, q0], [s1, y1, q0]]); }
    if (D.bag) { const a = F.P(s0 + D.w * 0.15, y1, q0), b = F.P(s0 + D.w * 0.85, y1, q0); g.strokeStyle = 'rgba(0,0,0,0.25)'; g.lineWidth = Math.max(1, F.scale(s0, y1, q0) * 0.006); g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); }
}
// a tin: a cylinder with a printed label, a silver lid and a shading band
function shCan(g, F, C, it) {
    const r = 0.04, h = 0.115, c0 = F.P(it.s, it.y, it.q + r), c1 = F.P(it.s, it.y + h, it.q + r), sc = F.scale(it.s, it.y, it.q + r), rp = r * sc, T = shCanTex(it.k);
    const eY = (y) => rp * clamp(Math.abs(C.Y - y) / F.W3(it.s, y, it.q + r)[2] * 1.1, 0.06, 0.5);
    g.fillStyle = 'rgba(30,36,44,0.3)'; ellipse(g, c0[0] + rp * 0.1, c0[1], rp * 1.2, eY(it.y) * 1.2); g.fill();
    g.save(); g.beginPath(); g.moveTo(c1[0] - rp, c1[1]); g.lineTo(c0[0] - rp, c0[1]); g.ellipse(c0[0], c0[1], rp, eY(it.y), 0, Math.PI, 0, true); g.lineTo(c1[0] + rp, c1[1]); g.ellipse(c1[0], c1[1], rp, eY(it.y + h), 0, 0, Math.PI, true); g.closePath(); g.clip();
    g.drawImage(T, (it.rot || 0) * 60, 0, 140, 160, c0[0] - rp, c1[1] - eY(it.y + h), rp * 2, c0[1] - c1[1] + eY(it.y + h) + eY(it.y));
    g.fillStyle = lg(g, c0[0] - rp, 0, c0[0] + rp, 0, [[0, 'rgba(20,24,30,0.55)'], [0.3, 'rgba(255,255,255,0.18)'], [0.45, 'rgba(255,255,255,0)'], [0.85, 'rgba(20,24,30,0.3)'], [1, 'rgba(20,24,30,0.6)']]); g.fillRect(c0[0] - rp, c1[1] - rp, rp * 2, c0[1] - c1[1] + rp * 2); g.restore();
    if (C.Y > it.y + h) { g.fillStyle = lg(g, c1[0] - rp, 0, c1[0] + rp, 0, [[0, '#8a9098'], [0.4, '#eef0f4'], [1, '#7a8088']]); ellipse(g, c1[0], c1[1], rp, eY(it.y + h)); g.fill(); g.strokeStyle = 'rgba(60,66,74,0.6)'; g.lineWidth = Math.max(0.8, rp * 0.08); ellipse(g, c1[0], c1[1], rp * 0.82, eY(it.y + h) * 0.82); g.stroke(); }
}
// the gondola: back panels (pegboard), uprights, shelves with lips, tags and strips, the kick plate and headers
const SH_LEVELS = [0.14, 0.54, 0.94, 1.34, 1.74];
function shBack(F) {
    if (shBack.tex) return shBack.tex;
    const c = mkCanvas(1250, 1000), g = c.getContext('2d'); g.fillStyle = '#d6dadc'; g.fillRect(0, 0, 1250, 1000); g.fillStyle = 'rgba(70,78,86,0.45)';
    for (let y = 25; y < 1000; y += 25) for (let x = 25; x < 1250; x += 25) { g.beginPath(); g.arc(x, y, 3.2, 0, TAU); g.fill(); }
    g.fillStyle = '#8a9298'; g.fillRect(0, 0, 26, 1000); g.fillStyle = 'rgba(30,34,40,0.5)'; for (let y = 10; y < 1000; y += 30) g.fillRect(9, y, 8, 16);   // the slotted upright
    return shBack.tex = c;
}
function cvShelves2(ctx, t, o = {}) {
    const C = cvCam({ f: 1000, cx: 700, hy: 860, Y: 1.32, X: o.camX ?? 0 }), F = cvShFrame(C, { psi: 0.45, X: 0.62, Z: 1.42 }), P = F.P, SMAX = 15, QW = -3.4;
    // polygons and lines are clipped against a near plane (Z >= 0.25) in world space before projection
    const ZN = 0.25, prj = (w) => cvP(C, w[0], w[1], w[2]), cut = (a, b) => { const u = (ZN - a[2]) / (b[2] - a[2]); return [lerp(a[0], b[0], u), lerp(a[1], b[1], u), ZN]; };
    const clipPoly = (L) => { const V = L.map(p => F.W3(...p)), out = []; for (let i = 0; i < V.length; i++) { const a = V[i], b = V[(i + 1) % V.length], ia = a[2] >= ZN, ib = b[2] >= ZN; if (ia) out.push(a); if (ia !== ib) out.push(cut(a, b)); } return out.map(prj); };
    const quad = (L, c) => { const Q = clipPoly(L); ctx.beginPath(); Q.forEach((q, i) => i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])); ctx.closePath(); if (c && Q.length > 2) { ctx.fillStyle = c; ctx.fill(); } };
    const line = (a, b, c, w) => { let A = F.W3(...a), B = F.W3(...b); if (A[2] < ZN && B[2] < ZN) return; if (A[2] < ZN) A = cut(A, B); else if (B[2] < ZN) B = cut(A, B); const p = prj(A), q = prj(B); ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.stroke(); };
    const card = (O, X1, Y1, w, h, fn) => { ctx.save(); ctx.transform((X1[0] - O[0]) / w, (X1[1] - O[1]) / w, (Y1[0] - O[0]) / h, (Y1[1] - O[1]) / h, O[0], O[1]); fn(); ctx.restore(); };
    // ---- the store: a suspended ceiling with tiles and long LED troffers, the far end wall (chillers), the aisle floor
    ctx.fillStyle = '#9ea8b0'; ctx.fillRect(0, 0, W, H);
    { quad([[-3, 4.2, QW - 1], [SMAX, 4.2, QW - 1], [SMAX, 4.2, 1], [-3, 4.2, 1]]); const a = P(0, 4.2, -1), b = P(SMAX, 4.2, -1); ctx.fillStyle = lg(ctx, a[0], a[1], b[0], b[1], [[0, '#2a3038'], [1, '#4a525a']]); ctx.fill();
      for (let s = -2; s <= SMAX; s += 1.2) line([s, 4.2, QW - 1], [s, 4.2, 1], 'rgba(10,14,20,0.4)', 2);   // joists
      for (const [q, r] of [[-2.0, 0.22], [0.2, 0.16]]) { quad([[-3, 3.95, q - r], [SMAX, 3.95, q - r], [SMAX, 3.95, q + r], [-3, 3.95, q + r]], '#6a737c'); const p0 = P(2, 3.95, q - r), p1 = P(2, 3.95, q + r); ctx.fillStyle = lg(ctx, p0[0], p0[1], p1[0], p1[1], [[0, 'rgba(255,255,255,0.18)'], [0.5, 'rgba(255,255,255,0)'], [1, 'rgba(0,0,0,0.25)']]); quad([[-3, 3.95, q - r], [SMAX, 3.95, q - r], [SMAX, 3.95, q + r], [-3, 3.95, q + r]]); ctx.fill(); } }   // ducts
    for (const q of [-2.3, -0.75]) { line([-3, 3.32, q], [SMAX, 3.32, q], '#e8eef4', 1); for (let s = -2.4; s < SMAX; s += 1.8) { for (const ds of [0.15, 1.05]) line([s + ds, 3.32, q], [s + ds, 4.2, q], 'rgba(30,34,40,0.8)', 1);
        quad([[s, 3.3, q - 0.07], [s + 1.2, 3.3, q - 0.07], [s + 1.2, 3.3, q + 0.07], [s, 3.3, q + 0.07]], '#ffffff'); quad([[s, 3.3, q - 0.07], [s + 1.2, 3.3, q - 0.07], [s + 1.2, 3.38, q - 0.07], [s, 3.38, q - 0.07]], '#5a626a'); const p = P(s + 0.6, 3.3, q); glow(ctx, p[0], p[1], F.scale(s + 0.6, 3.3, q) * 0.8, '#eef6ff', 0.32); } }
    // the aisle marker hanging across the aisle: AISLE 7 and what is in it
    { const s = 7.2, q0 = -2.0, q1 = -0.3, y0 = 2.55, y1 = 3.05; for (const q of [q0 + 0.2, q1 - 0.2]) line([s, y1, q], [s, 4.2, q], '#4a4e54', 1.4);
      card(P(s, y1, q0), P(s, y1, q1), P(s, y0, q0), 680, 200, () => { ctx.fillStyle = '#1f4c9e'; ctx.fillRect(0, 0, 680, 200); ctx.fillStyle = '#f2c84a'; ctx.fillRect(0, 0, 170, 200); ctx.fillStyle = '#1a1a1a'; ctx.font = '900 120px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('7', 85, 104);
        ctx.fillStyle = '#ffffff'; ctx.textAlign = 'left'; ctx.font = '800 40px Inter'; ctx.fillText('TOILET ROLL', 200, 52); ctx.fillText('PASTA \u00b7 RICE', 200, 102); ctx.fillText('TINNED FOOD', 200, 152); }); }
    // the end wall: a run of glowing chillers under a green DAIRY & CHILLED band
    { quad([[SMAX, 0, QW], [SMAX, 0, 0.6], [SMAX, 3.2, 0.6], [SMAX, 3.2, QW]], '#d8d2c4');
      quad([[SMAX - 0.01, 2.3, QW], [SMAX - 0.01, 2.3, 0.6], [SMAX - 0.01, 2.75, 0.6], [SMAX - 0.01, 2.75, QW]], '#1f8a4a');
      card(P(SMAX - 0.02, 2.75, QW + 0.4), P(SMAX - 0.02, 2.75, 0.2), P(SMAX - 0.02, 2.3, QW + 0.4), 600, 70, () => { ctx.fillStyle = '#ffffff'; ctx.font = '900 46px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('DAIRY & CHILLED', 300, 37); });
      for (let q = QW + 0.1; q < 0.5; q += 0.82) { quad([[SMAX - 0.02, 0.1, q], [SMAX - 0.02, 0.1, q + 0.78], [SMAX - 0.02, 2.05, q + 0.78], [SMAX - 0.02, 2.05, q]], '#eef6f8');
        for (let y = 0.5; y < 2; y += 0.4) line([SMAX - 0.03, y, q], [SMAX - 0.03, y, q + 0.78], 'rgba(120,140,150,0.5)', 1.5);
        const r = rngFrom(Math.round(q * 100) + 9); for (let y = 0.12; y < 1.9; y += 0.4) for (let k = 0; k < 6; k++) if (r() < 0.45) { const qq = q + 0.05 + k * 0.12; quad([[SMAX - 0.03, y, qq], [SMAX - 0.03, y, qq + 0.09], [SMAX - 0.03, y + 0.2, qq + 0.09], [SMAX - 0.03, y + 0.2, qq]], ['#f4f4f0', '#3a7ac8', '#f2c84a', '#e8442a'][Math.floor(r() * 4)]); }
        line([SMAX - 0.03, 0.1, q], [SMAX - 0.03, 2.05, q], '#8a949a', 2); } }
    // the floor: glossy vinyl with tile joints and the reflections of the troffers
    quad([[-3, 0, QW], [SMAX, 0, QW], [SMAX, 0, 0.02], [-3, 0, 0.02]], '#c6ccce');
    { const a = P(1, 0, -1), b = P(1, 0, QW); ctx.save(); quad([[-3, 0, QW], [SMAX, 0, QW], [SMAX, 0, 0.02], [-3, 0, 0.02]]); ctx.clip(); ctx.fillStyle = lg(ctx, 0, 860, 0, H, [[0, 'rgba(255,255,255,0.12)'], [1, 'rgba(40,50,60,0.22)']]); ctx.fillRect(0, 0, W, H);
      for (let s = -3; s < SMAX; s += 0.6) line([s, 0, QW], [s, 0, 0], 'rgba(90,98,104,0.2)', 1.2); for (let q = QW; q < 0; q += 0.6) line([-3, 0, q], [SMAX, 0, q], 'rgba(90,98,104,0.2)', 1.2);
      ctx.filter = 'blur(6px)'; for (const q of [-2.3, -0.75]) for (let s = -2.4; s < SMAX; s += 1.8) { const p = P(s + 0.6, 0, q), k = F.scale(s + 0.6, 0, q); ctx.fillStyle = 'rgba(255,255,255,0.3)'; ellipse(ctx, p[0], p[1], k * 0.5, k * 0.06, -0.45); ctx.fill(); } ctx.filter = 'none';
      // the gondola's reflection: a soft band of its kick plate and lowest shelf
      ctx.fillStyle = 'rgba(70,80,90,0.18)'; quad([[-3, 0, 0], [SMAX, 0, 0], [SMAX, 0, -0.25], [-3, 0, -0.25]]); ctx.fill(); ctx.restore(); }
    // a social-distancing decal on the floor, and a second one further down the aisle
    for (const [ds, dq] of [[0.9, -0.85], [3.6, -0.85]]) { const R = 0.32;
        card(P(ds + R, 0, dq - R), P(ds + R, 0, dq + R), P(ds - R, 0, dq - R), 400, 400, () => { ctx.fillStyle = '#f2c230'; ctx.beginPath(); ctx.arc(200, 200, 198, 0, TAU); ctx.fill(); ctx.fillStyle = '#1a1a1a'; ctx.beginPath(); ctx.arc(200, 200, 176, 0, TAU); ctx.fill(); ctx.fillStyle = '#f2c230'; ctx.beginPath(); ctx.arc(200, 200, 168, 0, TAU); ctx.fill();
            ctx.fillStyle = '#1a1a1a'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = '900 40px Inter'; ctx.fillText('PLEASE KEEP', 200, 112); ctx.font = '900 112px Inter'; ctx.fillText('2m', 200, 205); ctx.font = '900 46px Inter'; ctx.fillText('APART', 200, 296);
            ctx.strokeStyle = '#1a1a1a'; ctx.lineWidth = 12; ctx.lineCap = 'round'; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(200 + sd * 70, 205); ctx.lineTo(200 + sd * 140, 205); ctx.moveTo(200 + sd * 140, 205); ctx.lineTo(200 + sd * 118, 185); ctx.moveTo(200 + sd * 140, 205); ctx.lineTo(200 + sd * 118, 225); ctx.stroke(); } }); }
    // ---- the gondola's back, strip by strip (pegboard in perspective)
    { const T = shBack(F), bayW = 1.25;
      for (let b = Math.floor(SMAX / bayW); b >= 0; b--) { const sa = b * bayW, sb = sa + bayW, n = Math.max(4, Math.ceil(Math.abs(P(sa, 1, 0.5)[0] - P(sb, 1, 0.5)[0]) / 3));
        for (let j = n - 1; j >= 0; j--) { const s_ = sa + (sb - sa) * j / n, s2 = sa + (sb - sa) * (j + 1.05) / n, sx = (1 - (j + 1.05) / n) * 1250, sw = 1.05 / n * 1250, x0 = Math.max(0, sx), ww = Math.min(sw, 1250 - x0);
            card(P(s2, 2.12, 0.5), P(s_, 2.12, 0.5), P(s2, 0.12, 0.5), sw, 1000, () => ctx.drawImage(T, x0, 0, ww, 1000, 0, 0, ww, 1000)); } } }
    // shadows under each shelf on the back; the kick plate
    for (const y of SH_LEVELS) { ctx.save(); quad([[-0.6, y, 0.5], [SMAX, y, 0.5], [SMAX, y - 0.22, 0.5], [-0.6, y - 0.22, 0.5]]); ctx.clip(); const a = P(2, y, 0.5); ctx.fillStyle = 'rgba(30,36,44,0.18)'; ctx.fillRect(0, 0, W, H); ctx.restore(); }
    quad([[-0.6, 0, 0.03], [SMAX, 0, 0.03], [SMAX, 0.13, 0.03], [-0.6, 0.13, 0.03]], '#4a5258');
    // shelf decks (top or underside), with the light falling off toward the back
    for (const y of SH_LEVELS) { const above = C.Y < y;
        quad([[-0.6, y, 0], [SMAX, y, 0], [SMAX, y, 0.5], [-0.6, y, 0.5]], above ? '#8e969c' : '#e6eaec');
        if (!above) { const a = P(2, y, 0), b = P(2, y, 0.5); ctx.fillStyle = lg(ctx, a[0], a[1], b[0], b[1], [[0, 'rgba(255,255,255,0)'], [1, 'rgba(40,48,56,0.3)']]); quad([[-0.6, y, 0], [SMAX, y, 0], [SMAX, y, 0.5], [-0.6, y, 0.5]]); ctx.fill(); } }
    for (let b = 0; b * 1.25 < SMAX - 0.6; b++) { const s = b * 1.25; quad([[s - 0.015, 0.13, 0.47], [s + 0.015, 0.13, 0.47], [s + 0.015, 2.12, 0.47], [s - 0.015, 2.12, 0.47]], '#7a848a'); }
    // ---- what is left, far to near
    for (const it of cvShItems().filter(i => i.s < SMAX - 0.6).sort((a, b) => b.s - a.s)) { if (it.can) shCan(ctx, F, C, it); else shBox(ctx, F, C, it); }
    // ---- shelf lips: a grey channel with a clear strip, price tags, red OUT OF STOCK strips
    for (let li = 0; li < SH_LEVELS.length; li++) { const y = SH_LEVELS[li];
        quad([[-0.6, y - 0.05, -0.012], [SMAX, y - 0.05, -0.012], [SMAX, y + 0.008, -0.012], [-0.6, y + 0.008, -0.012]], '#8a939a');
        quad([[-0.6, y + 0.002, -0.013], [SMAX, y + 0.002, -0.013], [SMAX, y + 0.008, -0.013], [-0.6, y + 0.008, -0.013]], 'rgba(255,255,255,0.75)');
        for (const tg of CV_SH_TAGS[li]) { if (tg.s > SMAX - 0.6) continue; const s0 = tg.s, s1 = tg.s + (tg.out ? 0.34 : 0.11);
            quad([[s0, y - 0.044, -0.014], [s1, y - 0.044, -0.014], [s1, y + 0.002, -0.014], [s0, y + 0.002, -0.014]], tg.out ? '#d8241e' : '#fbfbf6'); if (F.scale(s0, y, 0) < 110) continue;
            card(P(s1, y + 0.002, -0.014), P(s0, y + 0.002, -0.014), P(s1, y - 0.044, -0.014), 100, 40, () => { ctx.textBaseline = 'middle'; ctx.textAlign = 'center';
                if (tg.out) { ctx.fillStyle = '#ffffff'; ctx.font = '900 20px Inter'; ctx.fillText('OUT OF STOCK', 50, 21); }
                else { ctx.fillStyle = '#f2c84a'; ctx.fillRect(44, 4, 54, 32); ctx.fillStyle = '#1a1a1a'; ctx.font = '900 22px Inter'; ctx.fillText(tg.p, 71, 21); ctx.font = '700 9px Inter'; ctx.fillText(tg.n, 22, 14); ctx.fillStyle = '#5a5a5a'; ctx.fillRect(6, 24, 32, 2); ctx.fillRect(6, 29, 24, 2); } }); } }
    // the gondola's end: the uprights' front edges at each bay, the top cap; section headers on top
    quad([[-0.6, 2.12, 0], [SMAX, 2.12, 0], [SMAX, 2.12, 0.5], [-0.6, 2.12, 0.5]], '#6a7278');
    const HDR = ['TOILET ROLL', 'PASTA & RICE', 'TINNED FOOD', 'BAKING', 'BREAKFAST', 'WATER', 'HOUSEHOLD', 'CLEANING', 'PAPER', 'SNACKS', 'SAUCES', 'TEA & COFFEE'];
    for (let b = 0; b * 1.25 < SMAX - 1; b++) { const s0 = b * 1.25 + 0.03, s1 = s0 + 1.19; quad([[s0, 2.13, 0.02], [s1, 2.13, 0.02], [s1, 2.38, 0.02], [s0, 2.38, 0.02]], '#1f4c9e');
        card(P(s1, 2.38, 0.015), P(s0, 2.38, 0.015), P(s1, 2.13, 0.015), 500, 100, () => { ctx.fillStyle = '#ffffff'; ctx.font = '900 46px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(HDR[b % HDR.length], 250, 50); ctx.fillStyle = '#f2c84a'; ctx.fillRect(0, 88, 500, 12); }); }
    // the end of the gondola nearest the lens: a white end panel and a hand-written notice taped to it
    quad([[-0.02, 0, -0.02], [-0.02, 0, 0.5], [-0.02, 2.38, 0.5], [-0.02, 2.38, -0.02]], '#b8c0c6');
    // ---- a masked shopper far down the aisle reaching for the last pack, her trolley behind her
    { const ss = 6.2, qs = -0.55, w = F.W3(ss, 0, qs), p = cvP(C, w[0], 0, w[2]), sc = 1.7 * C.f / w[2] / 1030;
      cvShTrolley(ctx, F, C, ss + 0.55, qs - 0.25, t);
      const Pp = CV_SHOPPER, tg = P(ss - 0.24, 1.38, 0.0), reach = easeOut(clamp((t - 12.727) / 0.3)), fs = C.f / w[2] * 0.00053;
      const ex = Object.assign({}, hx('concern'), { blink: hxBlink(t, 404), yaw: 0.3, lookX: 0.45, lookY: -0.25, pitch: -0.06 });
      const sk = cvFig2Socket(p[0], p[1], fs, Pp, { bodyYaw: 0.5, ex }, 1), aim = [lerp(sk[0] + 40 * fs, tg[0], 0.75 + 0.25 * reach), lerp(sk[1] + 600 * fs, tg[1], 0.75 + 0.25 * reach)];
      cvFig2(ctx, p[0], p[1], fs, Pp, { bodyYaw: 0.5, weight: -1, ex, legs: { L: { th: -0.05, kn: 0.02, ab: -0.03, fd: 0.5 }, R: { th: 0.18, kn: 0.3, ab: 0.06, fa: 0.1, fd: 0.8 } },
          arms: { R: { w: aim, hand: { pose: 'hold', roll: 1.0 }, bend: 1 }, L: { behind: true, swing: 0.03 } } }, { x: 0.3, key: '#f0f8ff', amb: '#5a6470', rim: '#ffffff', rimK: 0.8, k: 1 }, t); }
    // the LIMIT 2 sign hanging over the aisle on two wires, turning a little in the air
    { const s = 2.4, q0 = -1.25, q1 = -0.35, y0 = 2.3, y1 = 2.62, sw = Math.sin(t * 1.4) * 0.025;
      for (const q of [q0 + 0.12, q1 - 0.12]) line([s, y1, q], [s, 3.2, q], '#5a5e64', 1.6);
      const O = P(s, y1, q0), X1 = P(s, y1, q1), Y1 = P(s, y0, q0); ctx.save(); ctx.translate((O[0] + X1[0]) / 2, O[1]); ctx.rotate(sw); ctx.translate(-(O[0] + X1[0]) / 2, -O[1]);
      card(O, X1, Y1, 400, 150, () => { ctx.shadowColor = 'rgba(0,0,0,0.25)'; ctx.shadowBlur = 12; ctx.fillStyle = '#d8241e'; ctx.beginPath(); ctx.roundRect(0, 0, 400, 150, 8); ctx.fill(); ctx.shadowColor = 'transparent'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 5; ctx.beginPath(); ctx.roundRect(8, 8, 384, 134, 6); ctx.stroke();
        ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = '900 64px Inter'; ctx.fillText('LIMIT 2', 200, 58); ctx.font = '800 34px Inter'; ctx.fillText('PER CUSTOMER', 200, 112); }); ctx.restore(); }
}
const CV_SHOPPER = Object.assign({}, cvPerson(404, { female: true, child: false, age: 0.4 }), { name: 'shopper', v2: true, top: 'cardigan', knit: '#6a3a5a', tee: '#e8e2d6', facemask: 'surgical', maskCol: '#a8cce4', hair: 'pony', hairCol: '#3a2418', glasses: undefined, legs: '#2a3448', shoeCol: '#e8e4dc', earsFront: true });
// a wire shopping trolley in the shelf frame (s along the aisle, q across): basket, child seat, handle, wheels
function cvShTrolley(ctx, F, C, s0, q0, t) {
    const L = 0.85, Wd = 0.55, P = F.P, ln = (a, b, w, c = '#8a949c') => { const p = P(...a), q = P(...b); ctx.strokeStyle = c; ctx.lineWidth = Math.max(1, w * F.scale(...a)); ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.stroke(); };
    const yb = 0.42, yt = 0.98, sh = 0.06;   // basket bottom / top; the basket tapers toward the front (larger s = back)
    // shadow and wheels
    { const a = P(s0 + L / 2, 0, q0 + Wd / 2), k = F.scale(s0 + L / 2, 0, q0 + Wd / 2); ctx.fillStyle = 'rgba(30,36,44,0.3)'; ellipse(ctx, a[0], a[1], k * 0.55, k * 0.12, -0.45); ctx.fill(); }
    for (const [s, q] of [[s0 + 0.06, q0 + 0.06], [s0 + 0.06, q0 + Wd - 0.06], [s0 + L - 0.05, q0 + 0.04], [s0 + L - 0.05, q0 + Wd - 0.04]]) { ln([s, 0.05, q], [s, yb - 0.05, q], 0.018, '#6a747c'); const p = P(s, 0.05, q), k = F.scale(s, 0.05, q); ctx.fillStyle = '#26282c'; ellipse(ctx, p[0], p[1], k * 0.036, k * 0.026); ctx.fill(); }
    ln([s0 + 0.06, yb - 0.05, q0 + 0.06], [s0 + L - 0.05, yb - 0.05, q0 + 0.04], 0.016); ln([s0 + 0.06, yb - 0.05, q0 + Wd - 0.06], [s0 + L - 0.05, yb - 0.05, q0 + Wd - 0.04], 0.016);
    // the basket: a translucent fill, then the wire grid on its faces
    const B = (s, y, q) => [s, y, q], fr = [s0, s0 + L], top = (s) => [B(s, yt, q0), B(s, yt, q0 + Wd)];
    ctx.save(); ctx.fillStyle = 'rgba(150,160,170,0.12)'; ctx.beginPath(); for (const p of [[s0 + sh, yb, q0 + 0.04], [s0 + L, yb, q0], [s0 + L, yt, q0], [s0, yt, q0]].map(v => P(...v))) ctx.lineTo(p[0], p[1]); ctx.closePath(); ctx.fill(); ctx.restore();
    for (let k = 0; k <= 9; k++) { const s = s0 + L * k / 9; ln([s + sh * (1 - k / 9), yb, q0 + 0.04], [s, yt, q0], 0.006); ln([s + sh * (1 - k / 9), yb, q0 + Wd - 0.04], [s, yt, q0 + Wd], 0.006); }
    for (let k = 0; k <= 5; k++) { const y = lerp(yb, yt, k / 5); ln([s0 + sh * (1 - k / 5), y, q0], [s0 + L, y, q0], 0.006); ln([s0 + sh * (1 - k / 5), y, q0 + Wd], [s0 + L, y, q0 + Wd], 0.006); }
    for (let k = 0; k <= 5; k++) { const q = q0 + Wd * k / 5; ln([s0, yt, q], [s0 + sh, yb, q], 0.006); ln([s0 + L, yt, q], [s0 + L, yb, q], 0.006); }
    ln([s0, yt, q0], [s0 + L, yt, q0], 0.014, '#a8b0b8'); ln([s0, yt, q0 + Wd], [s0 + L, yt, q0 + Wd], 0.014, '#a8b0b8'); ln([s0, yt, q0], [s0, yt, q0 + Wd], 0.014, '#a8b0b8'); ln([s0 + L, yt, q0], [s0 + L, yt, q0 + Wd], 0.014, '#a8b0b8');
    // the handle (blue plastic grip) at the back
    ln([s0 + L, yt, q0], [s0 + L + 0.1, 1.05, q0], 0.012); ln([s0 + L, yt, q0 + Wd], [s0 + L + 0.1, 1.05, q0 + Wd], 0.012); ln([s0 + L + 0.1, 1.05, q0 - 0.01], [s0 + L + 0.1, 1.05, q0 + Wd + 0.01], 0.03, '#2a64c8');
    // two packs of water and a bag of rice in the basket (a modest shop)
    shBox(ctx, F, C, { k: 'water', s: s0 + 0.15, y: yb + 0.01, q: q0 + 0.1 }); shBox(ctx, F, C, { k: 'rice', s: s0 + 0.5, y: yb + 0.01, q: q0 + 0.2 });
}
// what is left on the shelves (deterministic): the near bays by hand, the rest sparse
const CV_SH_TAGS = SH_LEVELS.map((y, li) => { const r = rngFrom(70 + li), out = []; const names = ['SOFT 9', 'PENNE', 'TOMATO', 'FLOUR', 'OATS', 'WATER', 'RICE', 'BEANS'], prices = ['4.50', '0.89', '0.65', '1.15', '1.79', '2.40', '1.35', '0.72'];
    for (let s = 0.05; s < 22; s += 0.42 + r() * 0.25) { const bay = Math.floor(s / 1.25) % 8; out.push(r() < (bay === 0 || bay === 3 ? 0.55 : 0.28) ? { s, out: true } : { s, p: prices[bay], n: names[bay] }); if (out[out.length - 1].out) s += 0.3; }
    return out; });
function cvShItems() {
    if (cvShItems.L) return cvShItems.L;
    const L = [], y = SH_LEVELS, add = (k, s, li, q = 0.03, ex = {}) => L.push(Object.assign({ k, s, y: y[li] + 0.003, q }, ex)), can = (k, s, li, q = 0.04, rot = 0) => L.push({ can: 1, k, s, y: y[li] + 0.003, q, rot });
    // bay 0 · toilet roll: one pack pushed to the back of the bottom shelf, another high up, a loose roll
    add('tp', 0.62, 0, 0.16); add('tp', 0.28, 3, 0.14);
    // bay 1 · pasta & rice
    add('rice', 1.32, 0, 0.05); add('rice', 1.52, 0, 0.2); add('pasta', 1.7, 2, 0.06); add('pasta', 1.88, 2, 0.24); add('pasta', 2.22, 1, 0.1); add('flour', 2.05, 4, 0.12); add('pasta', 5.83, 3, 0.0);
    // bay 2 · tins
    for (const [s, li, q, k] of [[2.6, 0, 0.05, 'tom'], [2.7, 0, 0.05, 'tom'], [2.66, 0, 0.16, 'tom'], [3.1, 0, 0.1, 'bean'], [2.9, 1, 0.22, 'soup'], [3.4, 1, 0.06, 'bean'], [3.5, 3, 0.1, 'bean'], [3.58, 3, 0.1, 'bean'], [2.75, 2, 0.3, 'tom']]) can(k, s, li, q, (s * 7) % 1);
    // bay 3 · baking: one flour bag; bay 4 · breakfast; bay 5 · water
    add('flour', 4.1, 1, 0.1); add('oats', 5.2, 2, 0.08); add('oats', 5.75, 0, 0.18); add('water', 6.5, 0, 0.06); add('water', 7.2, 3, 0.1);
    const r = rngFrom(91); for (let s = 7.6; s < 21; s += 0.35 + r() * 0.5) { if (r() < 0.55) continue; const li = Math.floor(r() * 5), k = ['pasta', 'rice', 'oats', 'flour', 'water', 'tp'][Math.floor(r() * 6)]; add(k, s, li, 0.05 + r() * 0.2); }
    return cvShItems.L = L;
}
cvReshot(12.727, 13.182, (ctx, lt, t) => {
    cvShelves2(ctx, t, { camX: -0.08 + lt * 0.22 });
}, { post: { grade: 'rgba(60,80,110,0.16)', vig: 0.9 }, name: 'S12 empty shelves (V2)' });

// ---------------------------------------------------------------- 14 · the airport (13.636 – 14.091)
// The same terminal and departures board (rows flipping to CANCELLED); the traveller is rebuilt as a V2 full figure:
// a man in a travel blazer and a mask, three-quarter to the board, weight on his back leg, the free knee eased, one
// hand on the pulled-up handle of his case, the other hanging; his head tips up to the board and his brows knit as
// the rows flip, and his grip tightens on the handle when TOKYO goes.
const CV_TRAVELLER = Object.assign({}, cvPerson(512, { female: false, child: false, age: 0.4 }), { name: 'traveller', top: 'blazer', blazer: '#3a4250', shirtCol: '#e8eef4', facemask: 'surgical', maskCol: '#a8cce4',
    hair: 'side', hairCol: '#2a1c14', glasses: undefined, beard: null, v2: true, legs: '#2c3038', shoeCol: '#4a2e1c', earsFront: true });
function cvCase2(ctx, x, y, s, t, o = {}) {   // a hard-shell cabin case three-quarter on, handle up; (x, y) its front-bottom wheel; s face scale
    const w = 330 * s, h = 640 * s, d = 190 * s, dx = d * 0.62, dy = -d * 0.32, col0 = o.col || '#2f4a6e';
    // shadow, the far wheels, the back face, the side, the front with the shell's ribs, the corner guards, the handle
    ctx.save(); ctx.filter = `blur(${12 * s}px)`; ctx.fillStyle = 'rgba(0,0,0,0.4)'; ellipse(ctx, x + w * 0.5 + dx * 0.5, y + 6 * s, w * 0.75, 40 * s); ctx.fill(); ctx.restore();
    ctx.fillStyle = '#121214'; for (const [ax, ay] of [[dx + w - 30 * s, dy], [dx + 30 * s, dy]]) { ellipse(ctx, x + ax, y + ay + 8 * s, 26 * s, 22 * s); ctx.fill(); }
    ctx.fillStyle = col(_dk(col0, 0.45)); ctx.beginPath(); ctx.moveTo(x + w, y - 30 * s); ctx.lineTo(x + w + dx, y + dy - 30 * s); ctx.lineTo(x + w + dx, y + dy - h); ctx.quadraticCurveTo(x + w + dx, y + dy - h - 20 * s, x + w + dx - 20 * s, y + dy - h - 20 * s); ctx.lineTo(x + w - 20 * s, y - h - 20 * s); ctx.closePath(); ctx.fill();
    ctx.fillStyle = col(_lt(col0, 0.12)); ctx.beginPath(); ctx.moveTo(x + 20 * s, y - h - 20 * s); ctx.lineTo(x + dx + 20 * s, y + dy - h - 20 * s); ctx.lineTo(x + w + dx - 20 * s, y + dy - h - 20 * s); ctx.lineTo(x + w - 20 * s, y - h - 20 * s); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.roundRect(x, y - h - 20 * s, w, h - 10 * s, 26 * s); ctx.fillStyle = lg(ctx, x, 0, x + w, 0, [[0, col(_lt(col0, 0.1))], [0.5, col0], [1, col(_dk(col0, 0.3))]]); ctx.fill(); ctx.strokeStyle = 'rgba(10,14,20,0.7)'; ctx.lineWidth = 3 * s; ctx.stroke();
    ctx.save(); ctx.clip(); for (let i = 1; i < 5; i++) { const xx = x + w * i / 5; ctx.fillStyle = 'rgba(255,255,255,0.1)'; ctx.fillRect(xx - 6 * s, y - h, 5 * s, h); ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.fillRect(xx, y - h, 5 * s, h); }
      ctx.fillStyle = 'rgba(255,255,255,0.16)'; ctx.fillRect(x + w * 0.08, y - h, w * 0.06, h); ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(x, y - h * 0.52 - 20 * s, w, 8 * s); ctx.restore();   // the zip line
    ctx.fillStyle = '#16181c'; for (const [ax, ay] of [[0, 0], [w, 0]]) ctx.fillRect(x + ax - 12 * s, y + ay - 70 * s, 24 * s, 50 * s);
    ctx.fillStyle = '#121214'; for (const ax of [30 * s, w - 30 * s]) { ellipse(ctx, x + ax, y + 4 * s, 28 * s, 24 * s); ctx.fill(); ctx.fillStyle = '#3a3e44'; ellipse(ctx, x + ax, y + 4 * s, 10 * s, 10 * s); ctx.fill(); ctx.fillStyle = '#121214'; }
    const hx0 = x + w * 0.5 + dx * 0.5, hy0 = y + dy * 0.5 - h - 18 * s, ext = o.ext ?? 420 * s;   // the telescopic handle
    ctx.strokeStyle = '#8a9298'; ctx.lineWidth = 12 * s; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(hx0 + sd * 70 * s, hy0); ctx.lineTo(hx0 + sd * 70 * s, hy0 - ext); ctx.stroke(); }
    ctx.fillStyle = '#1c1e22'; ctx.beginPath(); ctx.roundRect(hx0 - 96 * s, hy0 - ext - 30 * s, 192 * s, 42 * s, 18 * s); ctx.fill();
    // a luggage tag on the side handle
    ctx.save(); ctx.translate(x + w + dx * 0.5, y + dy * 0.5 - h * 0.62); ctx.rotate(0.2 + 0.04 * Math.sin(t * 3)); ctx.fillStyle = '#f2c84a'; ctx.fillRect(-14 * s, 0, 46 * s, 70 * s); ctx.fillStyle = '#1a1a1a'; ctx.fillRect(-6 * s, 14 * s, 30 * s, 5 * s); ctx.restore();
    return { grip: [hx0, hy0 - ext - 9 * s] };
}
cvReshot(13.636, 14.091, (ctx, lt, t) => {
    cvAirport(ctx, lt, { flipT: [0.0, 0.11, 0.23, 0.34, 0.06, 0.17], noTraveller: true });
    const s = 0.27, x = 560, y = 1830, Lt = { x: -0.35, key: '#e8eef4', amb: '#2a3036', rim: '#c8e0ff', rimK: 1, k: 1 };
    const flip = smooth(span(lt, 0.02, 0.2)), grip = smooth(span(lt, 0.34, 0.42));
    const ex = Object.assign({}, hx('worry'), { yaw: -0.32, pitch: -0.2 - 0.05 * flip, roll: 0.04, lookY: -0.55, lookX: -0.25, browIn: 0.35 + 0.35 * flip, browUp: 0.2 + 0.2 * flip, blink: hxBlink(t, 512), breath: 0.4 });
    const fo = { bodyYaw: -0.38, weight: 1, ex, hem: CV2_BODY.manFull.hip[1] + 40,
        legs: { L: { th: 0.2, kn: 0.36, ab: 0.07, fa: 0.1, fd: -0.8 }, R: { th: -0.06, kn: 0.02, ab: -0.035, fa: 0, fd: -0.4 } } };
    // the case stands just behind his right hand: its handle pulled up to the height his hand hangs at
    const Sf = cvFig2Solve(CV_TRAVELLER, fo), fy = y - Sf.low * s, sock = cvFig2Socket(x, y, s, CV_TRAVELLER, fo, 1);
    const gx = sock[0] + 150 * s, gy = fy + 1560 * s, cs = 0.27, cx = gx - 224 * cs, cy = y - 30, ext = (cy - 61 * cs * 0.5 - 640 * cs - 18 * cs) - (gy + 9 * cs);
    const C2 = cvCase2(ctx, cx, cy, cs, t, { ext });
    fo.arms = { L: { behind: true, swing: 0.04, hand: { pose: 'relaxed', roll: 1.35 } }, R: { w: [C2.grip[0] - 4, C2.grip[1] - 118 * s], hand: { pose: 'clasp', roll: 1.25 + 0.15 * grip, pitch: 0.25 }, bend: -1 } };
    cvFig2(ctx, x, y, s, CV_TRAVELLER, fo, Lt, t);
}, { post: { grade: 'rgba(40,60,110,0.22)', vig: 0.95 }, name: 'S14 airport (V2)' });

// ---------------------------------------------------------------- 13 · the mask goes on (13.182 – 13.636)
// The V1 hid the hands behind the ears. Now the fingers do the work: each hand pinches an ear loop between thumb and
// index finger beside the cheek while the mask rises onto the nose; the hands carry the loops out and up over the top
// of each ear (the right hand a beat-fraction ahead of the left), the elastic hooks behind the ear and the fingers let
// go; the hands then slide down to press the mask's edges against the cheeks. The loops are drawn from the mask's
// corners to the measured pinch point of each hand, so the elastic is always in the fingers.
const CV_MASK2 = Object.assign({}, CV_MASKMAN, { name: 'maskgirl', v2: true, earsFront: true, sleeveCol: '#2f5a6a', hair: 'bun' });
function cvMaskTrack(u, sd) {   // the pinch path in face units (u: 0..1 through the shot, already offset per hand)
    const K = [[0, 205, 118, 0.38, 0, 0], [0.22, 222, 34, 0.25, 0, 0], [0.45, 252, -72, 0.08, 0, 0], [0.62, 238, -36, 0.02, 0.5, 0.05], [0.74, 216, 2, -0.06, 1, 0.3], [1, 230, 52, 0.0, 1, 0.55]];
    let i = 0; while (i < K.length - 2 && u > K[i + 1][0]) i++; const a = K[i], b = K[i + 1], k = smooth(clamp((u - a[0]) / (b[0] - a[0])));
    const g = j => lerp(a[j], b[j], k); return { u: sd * g(1), v: g(2), rot: -sd * g(3), hook: g(4), rel: g(5) };
}
cvReshot(13.182, 13.636, (ctx, lt, t) => {
    soft(ctx, 's13bg', 8, c => { const C = cvCam({ X: 5.5, Y: 1.6, hy: 860, f: 800 }); cvStreet(c, t, C, { mood: 'empty', light: 0, zNear: 5, shutters: 0.5 }); });
    const P = CV_MASK2, x = 540, y = 800, s = 1.3, Lt = { x: 0.4, key: '#e4ecf4', amb: '#2a3040', rim: '#c8d8ea', rimK: 0.9, k: 0.95 }, D = 0.4545;
    const on = lerp(0.62, 1, easeOut(clamp(lt / 0.11), 2));
    const tr = { [-1]: cvMaskTrack(clamp((lt - 0.03) / D), -1), [1]: cvMaskTrack(clamp(lt / D), 1) };
    const hookAll = Math.min(tr[-1].hook, tr[1].hook), lead = tr[1].hook - tr[-1].hook;
    const ex = Object.assign({}, hx('concern'), { maskOn: on, yaw: 0.04, pitch: 0.02 + 0.05 * smooth(span(lt, 0.12, 0.26)) - 0.04 * smooth(span(lt, 0.3, 0.42)), roll: -0.035 * lead + 0.015 * Math.sin(t * 3),
        lookX: -0.06 + 0.1 * smooth(span(lt, 0.28, 0.4)), lookY: 0.22 * (1 - smooth(span(lt, 0.2, 0.36))), browIn: 0.42, browUp: 0.22, blink: Math.max(0, Math.sin(clamp((lt - 0.31) / 0.09) * Math.PI)), breath: 0.3,
        loopPinch: { [-1]: tr[-1].hook < 1 ? [tr[-1].u, tr[-1].v] : null, [1]: tr[1].hook < 1 ? [tr[1].u, tr[1].v] : null }, loopHook: { [-1]: tr[-1].hook, [1]: tr[1].hook } });
    // the mask's frame on screen (as hvFaceFront sets it up), to turn the face-unit pinch path into screen points
    const pf = ex.pitch * 34, oy = -ex.pitch * 6 + pf * 0.8, cr = Math.cos(ex.roll), sr = Math.sin(ex.roll);
    const toScr = (u, v) => [x + (u * cr - (v + oy) * sr) * s, y + (u * sr + (v + oy) * cr) * s];
    // the arms: elbows down and forward, forearms rising in front of the shoulders to the hands; each hand is placed by
    // its measured pinch (or the middle fingertip once it lets go). The whole arm is drawn behind the trunk first (so
    // the upper arm grows from under the hoodie's shoulder), then the forearm and hand again on top, clipped to a band
    // round the forearm and the hand.
    const scr = pooled('s13arm', W, H).getContext('2d'), A = {};
    for (const sd of [1, -1]) { const T = tr[sd], tgt = toScr(T.u, T.v), sock = cv2Socket(x, y, s, P, ex, {}, sd);
        const elb = [x + sd * s * lerp(480, 440, T.rel), y + s * lerp(560, 690, T.rel)];
        const ho = { poseA: 'pinch', poseB: 'relaxed', k: T.rel, roll: lerp(1.15, 1.05, T.rel), pitch: 0.15, size: 1.0 };
        const arm = (c, w) => cvArm2(c, sock[0], sock[1], w[0], w[1], s, sd, P, Lt, { sleeve: 'hoodie', col: P.hoodCol, elbow: elb, handRot: T.rot, hand: ho, ease: 6 });
        let w = [tgt[0] - sd * 40 * s, tgt[1] + 280 * s]; const r0 = arm(scr, w), ka = smooth(clamp(T.rel / 0.6)), anc = [lerp(r0.hand.pinch[0], r0.hand.tips[1][0], ka), lerp(r0.hand.pinch[1], r0.hand.tips[1][1], ka)];
        w = [w[0] + tgt[0] - anc[0], w[1] + tgt[1] - anc[1]]; A[sd] = { arm, w, elb, tgt };
        arm(ctx, w); }
    hvFace(ctx, x, y, s, P, ex, Lt, t, { arms: false });
    for (const sd of [1, -1]) { const a = A[sd], e0 = a.elb, w0 = a.w, dx = w0[0] - e0[0], dy = w0[1] - e0[1], L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L, hw = 150 * s;
        ctx.save(); ctx.beginPath(); const b0 = [e0[0] - dx / L * 120 * s, e0[1] - dy / L * 120 * s], b1 = [w0[0] + dx / L * 600 * s, w0[1] + dy / L * 600 * s];
        ctx.moveTo(b0[0] + nx * hw, b0[1] + ny * hw); ctx.lineTo(b1[0] + nx * hw * 2.4, b1[1] + ny * hw * 2.4); ctx.lineTo(b1[0] - nx * hw * 2.4, b1[1] - ny * hw * 2.4); ctx.lineTo(b0[0] - nx * hw, b0[1] - ny * hw); ctx.closePath(); ctx.clip();
        a.arm(ctx, a.w); ctx.restore(); }
}, { post: { grade: 'rgba(60,70,110,0.22)', vig: 0.95 }, name: 'S13 mask on (V2)' });
