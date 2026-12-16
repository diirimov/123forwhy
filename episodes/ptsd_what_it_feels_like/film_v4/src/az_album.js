// ============================================================================
// ALZHEIMER'S final · the photo album on her lap (F6), seen from just behind her shoulder (her point of view).
// Charcoal pages, photo corners, white-bordered prints, white-pencil captions; the wedding print can live (the
// approved V2 wedding portrait, breathing, petals falling inside the print). The right page can turn (o.flip 0..1).
//   spread A: left  the wedding (June 1968) + the new baby (1984)
//             right the kitchen dance (1989) + the little red shoes on her feet
//   spread B: left  (the back of the turned page) an empty mount where a print came loose
//             right her daughter today, with her (2025)
// ============================================================================
'use strict';
const AZA = { cx: 540, cy: 820, pw: 470, ph: 610, rot: -0.035 };
function azLivePrint(tl, live) {   // the wedding portrait, rendered live and cropped like the memory prints
    const big = pooled('azLiveWed', W, H), bx = big.getContext('2d'); bx.setTransform(1, 0, 0, 1, 0, 0); bx.fillStyle = '#000'; bx.fillRect(0, 0, W, H);
    bx.save(); azWeddingScene(bx, tl, live); bx.restore();
    const c = pooled('azLiveWedS', 300, 360), x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(big, 90, 420, 900, 1080, 0, 0, 300, 360); return c;
}
// one print in its mount: white border, the picture (an image or a key), photo corners, a white-pencil caption
function azAlbPrint(ctx, x, y, w, h, img, rot, cap, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    const b = w * 0.06;
    ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.filter = 'blur(6px)'; ctx.fillRect(-w / 2 - b + 5, -h / 2 - b + 7, w + 2 * b, h + 2 * b + b); ctx.filter = 'none';
    if (img) { ctx.fillStyle = '#f4eee2'; ctx.fillRect(-w / 2 - b, -h / 2 - b, w + 2 * b, h + 2 * b + b);
        ctx.filter = o.filter || 'sepia(0.18) saturate(0.95)'; ctx.drawImage(img, -w / 2, -h / 2, w, h); ctx.filter = 'none';
        ctx.fillStyle = lg(ctx, -w / 2, -h / 2, w / 2, h / 2, [[0, 'rgba(255,250,235,0.14)'], [0.4, 'rgba(255,250,235,0)'], [1, 'rgba(60,40,20,0.12)']]); ctx.fillRect(-w / 2, -h / 2, w, h); }
    else { ctx.strokeStyle = 'rgba(200,190,170,0.12)'; ctx.lineWidth = 2; ctx.setLineDash([6, 6]); ctx.strokeRect(-w / 2 - b, -h / 2 - b, w + 2 * b, h + 2 * b + b); ctx.setLineDash([]);
        ctx.fillStyle = 'rgba(0,0,0,0.12)'; ctx.fillRect(-w / 2 - b, -h / 2 - b, w + 2 * b, h + 2 * b + b); }
    // photo corners (black paper triangles)
    for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const cx = sx * (w / 2 + b), cy = sy * (h / 2 + b) + (sy > 0 ? b : 0), k = w * 0.12;
        ctx.fillStyle = '#121010'; ctx.beginPath(); ctx.moveTo(cx + sx * 4, cy + sy * 4); ctx.lineTo(cx - sx * k, cy + sy * 4); ctx.lineTo(cx + sx * 4, cy - sy * k); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.12)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(cx - sx * k, cy + sy * 4); ctx.lineTo(cx + sx * 4, cy - sy * k); ctx.stroke(); }
    if (cap) { ctx.fillStyle = 'rgba(236,230,214,0.86)'; ctx.font = `italic 600 ${Math.round(w * 0.085)}px Cinzel`; ctx.textAlign = 'center'; ctx.textBaseline = 'top'; ctx.save(); ctx.rotate(-0.02); ctx.fillText(cap, 0, h / 2 + b * 2.6); ctx.restore(); }
    ctx.restore();
}
// a page's content (side 'L' or 'R', of spread 'A' or 'B'), drawn in page space: x from the spine (0) outward (w), y from the top
function azAlbPage(ctx, side, spread, t, o) {
    const pw = AZA.pw, ph = AZA.ph, X = u => side === 'L' ? -pw + u * pw : u * pw;
    ctx.fillStyle = lg(ctx, X(0), 0, X(1), 0, side === 'L' ? [[0, '#2a221e'], [0.85, '#352c26'], [1, '#14100e']] : [[0, '#14100e'], [0.15, '#352c26'], [1, '#2a221e']]); ctx.fillRect(Math.min(X(0), X(1)), 0, pw, ph);
    ttGrime(ctx, Math.min(X(0), X(1)), 0, pw, ph, 0.12, side === 'L' ? 51 : 53, 1);
    const pr = (u, v, w, h, img, rot, cap, oo) => azAlbPrint(ctx, X(u), v * ph, w, h, img, rot, cap, oo);
    if (spread === 'A' && side === 'L') { pr(0.5, 0.36, 290, 348, o.wedImg || azMemThumb('wedding'), -0.03, 'June 1968'); pr(0.42, 0.82, 150, 180, azMemThumb('baby'), 0.05, '1984'); }
    if (spread === 'A' && side === 'R') { pr(0.5, 0.33, 250, 300, azMemThumb('dance'), 0.04, 'our little dancer, 1989'); pr(0.58, 0.8, 160, 192, azMemThumb('feet'), -0.05, ''); }
    if (spread === 'B' && side === 'L') { pr(0.48, 0.34, 220, 264, null, 0.02, ''); pr(0.5, 0.8, 150, 180, azMemThumb('feet'), 0.04, ''); }
    if (spread === 'B' && side === 'R') { pr(0.5, 0.42, 300, 360, azMemThumb('dtr'), -0.02, 'Christmas 2025', { filter: 'saturate(1.05)' }); }
}
// the open album on her lap. o = { flip 0..1, wedImg, lap }
function azAlbum(ctx, t, o = {}) {
    const pw = AZA.pw, ph = AZA.ph;
    // her lap: the dusty-rose cardigan's hem and a soft grey skirt, a crocheted blanket edge, the sofa beyond
    // beyond her knees: the rug on the floor (a warm medallion pattern), soft
    const top = AZA.cy - ph / 2, bot = AZA.cy + ph / 2;
    soft(ctx, 'albRug', 5, x => { x.fillStyle = '#4a2420'; x.fillRect(-300, -300, W + 600, H + 600); const r = rngFrom(77);
        for (let k = 0; k < 40; k++) { x.fillStyle = ['#7a3a2a', '#a8763a', '#2a3a4a', '#6a2a24'][k % 4]; x.beginPath(); x.ellipse(r() * W, r() * (top + 100), 40 + r() * 80, 20 + r() * 30, r() * 3, 0, TAU); x.fill(); }
        x.strokeStyle = 'rgba(220,180,120,0.25)'; x.lineWidth = 6; for (let k = 0; k < 5; k++) { x.beginPath(); x.moveTo(-100, 120 + k * 70); x.lineTo(W + 100, 90 + k * 70); x.stroke(); } });
    // her knees under the book (a soft grey wool skirt)
    ctx.save(); ctx.filter = 'blur(8px)';
    for (const sd of [-1, 1]) { ctx.fillStyle = lg(ctx, 0, top - 140, 0, top + 120, [[0, '#5a5660'], [0.5, '#46424c'], [1, '#2e2a34']]); ctx.beginPath(); ctx.ellipse(AZA.cx + sd * 240, top + 40, 270, 150, sd * 0.05, 0, TAU); ctx.fill();
        ctx.fillStyle = 'rgba(255,220,180,0.1)'; ctx.beginPath(); ctx.ellipse(AZA.cx + sd * 240 + 50, top - 70, 150, 40, 0, 0, TAU); ctx.fill(); }
    ctx.fillStyle = 'rgba(20,16,22,0.6)'; ctx.beginPath(); ctx.ellipse(AZA.cx, top - 10, 50, 140, 0, 0, TAU); ctx.fill(); ctx.restore();
    const cardigan = () => {   // nearest: the front of her cardigan, out of focus, rising into the bottom of the frame
        ctx.save(); ctx.filter = 'blur(9px)'; ctx.fillStyle = lg(ctx, 0, bot + 40, 0, bot + 700, [[0, '#7a5658'], [0.35, '#b08688'], [1, '#6a4a4c']]); ctx.beginPath(); ctx.moveTo(-300, bot + 150); ctx.quadraticCurveTo(540, bot + 50, W + 300, bot + 150); ctx.lineTo(W + 300, H + 600); ctx.lineTo(-300, H + 600); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(60,30,34,0.25)'; ctx.lineWidth = 5; for (let k = -10; k < 30; k++) { ctx.beginPath(); ctx.moveTo(k * 50, bot + 110); ctx.lineTo(k * 50 - 30, H + 600); ctx.stroke(); } ctx.restore(); };
    ctx.save(); ctx.translate(AZA.cx, AZA.cy); ctx.rotate(AZA.rot);
    // the cover (dark green cloth) and the page block's edges
    ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.filter = 'blur(22px)'; ctx.fillRect(-pw - 30, -ph / 2 - 10, 2 * pw + 80, ph + 70); ctx.filter = 'none';
    ctx.fillStyle = '#23382c'; ctx.fillRect(-pw - 26, -ph / 2 - 22, 2 * pw + 52, ph + 44);
    ctx.fillStyle = '#d8cfbe'; for (const sd of [-1, 1]) for (let k = 0; k < 4; k++) ctx.fillRect(sd < 0 ? -pw - 10 + k * 2 : pw + 2 + k * 2, -ph / 2 - 6 + k, 6, ph + 10);
    ctx.translate(0, -ph / 2);
    const flip = clamp(o.flip || 0), th = flip * Math.PI;
    // the pages that lie flat: the left of A (or of B once the page is over); the right of B under the turning page
    if (flip < 0.999) azAlbPage(ctx, 'L', 'A', t, o);
    if (flip > 0.001) azAlbPage(ctx, 'R', 'B', t, o); else azAlbPage(ctx, 'R', 'A', t, o);
    if (flip >= 0.999) azAlbPage(ctx, 'L', 'B', t, o);
    // the turning page: front (A right) while it rises, back (B left) as it comes down on the left; a lift shadow
    if (flip > 0.001 && flip < 0.999) {
        const cw = Math.cos(th), lift = Math.sin(th);
        ctx.fillStyle = `rgba(0,0,0,${0.35 * lift})`; ctx.filter = 'blur(18px)'; ctx.fillRect(cw > 0 ? 0 : cw * pw, 10, Math.abs(cw) * pw + 60 * lift, ph); ctx.filter = 'none';
        ctx.save(); ctx.scale(cw, 1 + 0.04 * lift); ctx.translate(0, -ph * 0.02 * lift);
        if (cw > 0) azAlbPage(ctx, 'R', 'A', t, o); else { ctx.scale(-1, 1); azAlbPage(ctx, 'L', 'B', t, o); }
        ctx.fillStyle = cw > 0 ? lg(ctx, 0, 0, pw, 0, [[0, 'rgba(0,0,0,0.0)'], [1, `rgba(0,0,0,${0.5 * lift})`]]) : lg(ctx, 0, 0, -pw, 0, [[0, 'rgba(255,240,220,0.0)'], [1, `rgba(255,240,220,${0.2 * lift})`]]); ctx.fillRect(cw > 0 ? 0 : -pw, 0, pw, ph);
        ctx.restore();
    }
    // the gutter: the pages curve down into the spine
    ctx.fillStyle = lg(ctx, -60, 0, 60, 0, [[0, 'rgba(0,0,0,0)'], [0.45, 'rgba(0,0,0,0.55)'], [0.5, 'rgba(0,0,0,0.75)'], [0.55, 'rgba(0,0,0,0.55)'], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(-60, 0, 120, ph);
    ctx.restore();
    cardigan();
    // warm lamp light from the upper right, falling off across the book
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rg(ctx, 900, 200, 40, 1300, [[0, 'rgba(255,200,140,0.32)'], [1, 'rgba(255,200,140,0)']]); ctx.fillRect(0, 0, W, H); ctx.restore();
}
