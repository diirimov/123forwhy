// ============================================================================
// THE GREAT SMOG OF LONDON · THE TRAP, THE GOODBYE, THE POISON (12.537 - 21.492)
// ============================================================================
'use strict';
Object.assign(GSP, { trap: { grade: 'rgba(110,96,60,0.12)', vig: 0.75, grain: 0.07 }, murk: { grade: 'rgba(120,96,30,0.22)', vig: 0.95, grain: 0.085 }, hall: { grade: 'rgba(130,90,40,0.16)', vig: 0.8, grain: 0.075 } });
// ---------------------------------------------------------------- T1 · 12.537 - 14.776 · THE TRAP (a cut through the city)
// A terrace sliced open: a fire in every grate. The smoke climbs into the cold air; then warm air slides over like a lid
// (it closes on the A2 downbeat, 14.328): the smoke hits it, spreads flat and sinks back toward the street.
const GS_LID = 640;
function gsCutHouse(c, t, x, w, seed) { const r = rngFrom(seed), y0 = 1130, fl = 172, b = ['#7a4030', '#6a382c', '#84503a', '#5e3a34'][seed % 4];
    c.fillStyle = '#3a2620'; c.beginPath(); c.moveTo(x, y0); c.lineTo(x + w / 2, y0 - 108); c.lineTo(x + w, y0); c.closePath(); c.fill(); c.strokeStyle = '#4a5464'; c.lineWidth = 16; c.lineJoin = 'round'; c.beginPath(); c.moveTo(x - 6, y0 + 4); c.lineTo(x + w / 2, y0 - 108); c.lineTo(x + w + 6, y0 + 4); c.stroke(); c.strokeStyle = 'rgba(226,236,246,0.5)'; c.lineWidth = 4; c.stroke();
    c.fillStyle = '#6a5a48'; c.beginPath(); c.roundRect(x + w * 0.36, y0 - 46, 46, 40, 4); c.fill(); c.fillStyle = '#8a6a44'; c.fillRect(x + w * 0.58, y0 - 34, 34, 28);   // trunks in the loft
    const walls = ['#a8b49a', '#c4a888', '#9aa8b4', '#c0a0a0', '#b8b088'];
    for (let f = 0; f < 3; f++) { const y = y0 + f * fl, wc = walls[(seed + f * 2) % 5]; c.fillStyle = lg(c, 0, y, 0, y + fl, [[0, gsCol(shade(wc, 0.35))], [1, gsCol(shade(wc, 0.12))]]); c.fillRect(x, y, w, fl);
        c.fillStyle = 'rgba(255,255,255,0.07)'; for (let k = 0; k < w; k += 18) c.fillRect(x + k, y, 7, fl); c.fillStyle = '#4a3020'; c.fillRect(x, y + fl - 12, w, 12);
        // the grate, on the chimney wall
        const gx = x + 48, gy = y + fl - 14, fk = 0.8 + 0.2 * Math.sin(t * 11 + seed + f); c.fillStyle = '#d8ccb0'; c.fillRect(gx - 34, gy - 84, 68, 84); c.fillStyle = '#140c0a'; c.beginPath(); c.roundRect(gx - 22, gy - 60, 44, 60, [18, 18, 0, 0]); c.fill();
        for (let q = 0; q < 3; q++) { const h = (26 + 10 * Math.sin(t * 13 + q * 2 + seed)) * fk; c.fillStyle = ['#ff8a2a', '#ffc04a', '#fff0a8'][q]; c.beginPath(); c.moveTo(gx - 14 + q * 5, gy - 6); c.quadraticCurveTo(gx - 12 + q * 4, gy - h * (1 - q * 0.2), gx + Math.sin(t * 9 + q) * 4, gy - 10 - h * (1.2 - q * 0.25)); c.quadraticCurveTo(gx + 12 - q * 4, gy - h * (1 - q * 0.2), gx + 14 - q * 5, gy - 6); c.fill(); }
        c.fillStyle = '#1a1414'; for (let q = 0; q < 4; q++) { c.beginPath(); c.arc(gx - 13 + q * 9, gy - 5, 6, 0, TAU); c.fill(); }
        glow(c, gx, gy - 24, 170, '#ffa040', 0.5 * fk);
        // furniture and people keeping close to the fire
        const px = x + w - 62; if (f === 2) { c.fillStyle = '#7a3a34'; c.beginPath(); c.roundRect(px - 34, gy - 74, 74, 74, 12); c.fill(); c.fillStyle = '#5a2824'; c.beginPath(); c.roundRect(px - 34, gy - 36, 62, 36, 8); c.fill(); } else if (f === 0) { c.fillStyle = '#5a3a24'; c.fillRect(px - 50, gy - 50, 100, 8); c.fillRect(px + 44, gy - 78, 8, 78); c.fillStyle = '#c8c0b0'; c.beginPath(); c.roundRect(px - 48, gy - 42, 92, 26, 8); c.fill(); } else { c.fillStyle = '#5a3a22'; c.fillRect(px - 40, gy - 52, 84, 8); c.fillRect(px - 34, gy - 46, 7, 46); c.fillRect(px + 32, gy - 46, 7, 46); }
        if (f !== 0 || seed % 2) { const kid = f === 1 && seed % 2, P = f === 2 && seed === 3 ? gsHarry({ ltCap: false, outfit: 'smith', colors: { shirt: '#dfe4ea', trousers: '#1c2438', boots: '#0e0c0c', apron: '#1c2438', scarf: '#14161e' } }) : gsLondoner(200 + seed * 5 + f, { P: { trilby: false, bowler: false, flatCap: false, headscarf: false, ladyHat: false, scarf: 0 } });
            ttFigure(c, x + 134 + r() * 16, gy + 2, (kid ? 0.1 : 0.132) * (0.96 + r() * 0.08), P, { dir: -1, turn: 0.4, lean: 0.08, hy: Math.sin(t * 2 + seed + f) * 6, footN: [36, 0], footF: [-36, 0], handN: [170, 190 + Math.sin(t * 6 + seed) * 12], handF: [150, 210 - Math.sin(t * 6 + seed) * 12], curlN: 0.2, curlF: 0.2, ex: { smile: 0.2 } }, { x: 0.5, key: '#ffd8a0', amb: '#4a3428', rim: '#ffcf90', rimK: 0.8, k: 1 }, t); } }
    // the party wall with the flues running up inside it, the stack and pots
    c.fillStyle = b; c.fillRect(x - 13, y0 - 8, 26, fl * 3 + 8); c.fillStyle = 'rgba(20,10,8,0.4)'; for (let k = 0; k < 34; k++) c.fillRect(x - 13, y0 + k * 15, 26, 2);
    c.fillStyle = b; c.fillRect(x + 24, y0 - 172, 58, 140); c.fillStyle = gsCol(tint(b, 0.15)); c.fillRect(x + 18, y0 - 178, 70, 14); for (const q of [36, 53, 70]) { c.fillStyle = '#b86a44'; c.beginPath(); c.moveTo(x + q - 8, y0 - 178); c.lineTo(x + q - 6, y0 - 212); c.lineTo(x + q + 6, y0 - 212); c.lineTo(x + q + 8, y0 - 178); c.fill(); }
    return [x + 53, y0 - 214]; }
shot(GS_T(8, 1), GS_T(9, 2), (ctx, lt, t, dur) => {
    const shut = smooth(span(lt, 0.7, 1.79)), cam = { x: 0, y: lerp(-90, 60, easeInOut(clamp(lt / dur), 2)), z: 1.03, r: 0 };
    layer(ctx, cam, 0.5, () => {
        ctx.fillStyle = lg(ctx, 0, -100, 0, 1500, [[0, '#24406a'], [0.35, '#6a8cb4'], [0.7, '#9cb0c0'], [1, '#8a94a0']]); ctx.fillRect(-100, -200, W + 200, H + 400);
        glow(ctx, 820, 170, 380, '#ffe2a0', 0.5); glow(ctx, 820, 170, 70, '#ffffff', 1);
        // far city
        const r = rngFrom(4); for (let j = 0; j < 2; j++) { ctx.fillStyle = ['#7c8898', '#66707e'][j]; let x = -80; while (x < W + 80) { const w = 40 + r() * 70, h = 60 + r() * 70 - j * 10; ctx.fillRect(x, 1080 + j * 50 - h, w, 500); ctx.fillRect(x + 8, 1080 + j * 50 - h - 26, 13, 28); x += w; } }
        ctx.save(); ctx.globalAlpha = 0.75; ctx.drawImage(gsBigBenTex(), 640, 640, 92, 500); ctx.restore(); });
    // the warm lid slides in from the left
    layer(ctx, cam, 0.8, () => { const x1 = lerp(-420, W + 460, shut); const c = pooled('gsLid', 540, 360), x = c.getContext('2d'); for (let k = 0; k < 40; k++) { const r = rngFrom(900 + k), px = r() * 640 - 50 + Math.sin(t * 0.6 + k) * 8, py = 90 + r() * 150, rr = 70 + r() * 80; x.globalAlpha = 0.3; x.drawImage(gsPuffSprite('#ffb46a', k % 3), px - rr, py - rr * 0.5, rr * 2, rr); } x.globalAlpha = 1;
        x.globalCompositeOperation = 'destination-in'; const m = x.createLinearGradient(0, 0, 540, 0), e = clamp(x1 / W * 0.86); m.addColorStop(0, '#000'); m.addColorStop(clamp(e - 0.12), '#000'); m.addColorStop(clamp(e + 0.12), 'rgba(0,0,0,0)'); x.fillStyle = m; x.fillRect(0, 0, 540, 360); x.globalCompositeOperation = 'source-over';
        ctx.drawImage(c, 0, GS_LID - 400, W, 560);
        if (shut > 0.05) { ctx.strokeStyle = `rgba(255,222,160,${0.75 * shut})`; ctx.lineWidth = 5; ctx.beginPath(); for (let k = 0; k <= 60; k++) { const px = k / 60 * Math.min(W + 40, x1); ctx.lineTo(px, GS_LID + 8 + Math.sin(k * 0.5 + t * 2) * 7); } ctx.stroke(); } });
    let pots = [];
    layer(ctx, cam, 1, () => {
        // the ground: road surface, soil, a gas main and a sewer
        for (let k = 0; k < 5; k++) pots.push(gsCutHouse(ctx, t, -76 + k * 246, 246, k + 1));
        ctx.fillStyle = '#4a4a4e'; ctx.fillRect(-100, 1646, W + 200, 30); ctx.fillStyle = lg(ctx, 0, 1676, 0, 2100, [[0, '#4a3424'], [1, '#1c120c']]); ctx.fillRect(-100, 1676, W + 200, 500); const r = rngFrom(3); for (let k = 0; k < 90; k++) { ctx.fillStyle = r() < 0.5 ? 'rgba(130,100,76,0.45)' : 'rgba(14,8,6,0.4)'; ellipse(ctx, r() * W, 1690 + r() * 300, 4 + r() * 16, 3 + r() * 8); ctx.fill(); }
        ctx.fillStyle = '#6a5a50'; ctx.fillRect(-100, 1740, W + 200, 22); ctx.fillStyle = '#7a4030'; ctx.beginPath(); ctx.arc(780, 1850, 62, 0, TAU); ctx.fill(); ctx.fillStyle = '#120c0a'; ctx.beginPath(); ctx.arc(780, 1850, 48, 0, TAU); ctx.fill();
        // the smoke: up from the pots, flat against the lid, then down. Before the lid shuts it streams freely away.
        for (let h = 0; h < pots.length; h++) for (let k = 0; k < 120; k++) { const r2 = rngFrom(h * 97 + k), u = ((t / 2.7 + k / 120 + r2() * 0.03) % 1), sd = (k + h) % 2 ? 1 : -1, rise = clamp(u / 0.5), top = lerp(-260, GS_LID + 66 + r2() * 60, shut), y = lerp(pots[h][1], top, Math.pow(rise, 0.8)) + (u > 0.5 ? (u - 0.5) * (150 + 260 * r2()) * shut : 0), x = pots[h][0] + (r2() - 0.5) * 46 * Math.sqrt(u) + Math.sin(u * 9 - t * 1.3 + h) * 22 * u + (u > 0.42 ? sd * Math.pow((u - 0.42) / 0.58, 0.8) * (260 + 160 * r2()) * shut : 0) + (1 - shut) * u * u * 130, rad = 30 + 128 * Math.pow(u, 0.7);
            ctx.globalAlpha = 0.5 * smooth(u / 0.05) * Math.pow(1 - u, 0.55); ctx.drawImage(gsPuffSprite(k % 2 ? '#5a5248' : '#766a50', k % 3), x - rad, y - rad * lerp(1, 0.62, shut * clamp(u * 1.6)), rad * 2, rad * 2 * lerp(1, 0.62, shut * clamp(u * 1.6))); }
        ctx.globalAlpha = 1;
        const acc = smooth(span(lt, 1.2, dur + 0.5)); gsFogSprites(ctx, t, { local: 1, n: 44, a: 0.62 * acc, seed: 31, y0: GS_LID + 70, y1: lerp(GS_LID + 130, 1180, acc), r0: 160, r1: 340, v: 26, flat: 0.5, col: '#80703e' });
    });
    // two quiet labels
    const lab = (s, y, c, a) => { ctx.save(); ctx.globalAlpha = a; ctx.font = '800 46px Inter'; ctx.letterSpacing = '8px'; ctx.textAlign = 'center'; ctx.lineWidth = 9; ctx.lineJoin = 'round'; ctx.strokeStyle = 'rgba(10,8,6,0.75)'; ctx.strokeText(s, W / 2, y); ctx.fillStyle = c; ctx.fillText(s, W / 2, y); ctx.restore(); };
    lab('WARM AIR', GS_LID - 110 - cam.y * 0.8, '#ffd9a0', smooth(span(lt, 0.9, 1.3))); lab('COLD AIR', GS_LID + 250 - cam.y, '#cfe4ff', smooth(span(lt, 1.2, 1.6)));
}, { post: GSP.trap });
// ---------------------------------------------------------------- T2 · 14.776 - 16.119 · ABOVE THE LID
// Over the lid it is a beautiful day. London has gone; only its tallest things still stand out of the brown sea. We sink into it.
shot(GS_T(9, 2), GS_T(10, 1), (ctx, lt, t, dur) => {
    const u = lt / dur, sink = easeIn(u, 2.4), hz = lerp(860, 640, u) , rise = lerp(0, 330, sink);
    ctx.fillStyle = lg(ctx, 0, 0, 0, hz, [[0, '#1e4680'], [0.55, '#7aa6d0'], [1, '#f6dcae']]); ctx.fillRect(0, 0, W, H); glow(ctx, 800, hz - 230, 560, '#ffdc90', 0.45); glow(ctx, 800, hz - 230, 86, '#ffffff', 1);
    { const g = ctx.createLinearGradient(0, hz - 120, 0, hz + 60); g.addColorStop(0, 'rgba(246,220,170,0)'); g.addColorStop(0.6, 'rgba(244,216,162,0.9)'); g.addColorStop(1, '#e8cc90'); ctx.fillStyle = g; ctx.fillRect(0, hz - 120, W, 180); }
    ctx.fillStyle = lg(ctx, 0, hz + 50, 0, H, [[0, '#e8cc90'], [0.35, '#a08850'], [1, '#5e4e2a']]); ctx.fillRect(0, hz + 50, W, H);
    // the sea of smog in ranks, far to near, landmarks standing between them
    const rank = (j) => { const q = j / 11, y = hz + 26 + Math.pow(q, 1.8) * 900 + rise * q, rad = 90 + 330 * q * q, r = rngFrom(700 + j), n = Math.ceil(26 - 14 * q); for (let k = 0; k < n; k++) { const sp = (12 + 60 * q) * (0.8 + r() * 0.4), wr = W + rad * 2, x = (((k + r() * 0.7) / n * wr + t * sp) % wr) - rad, yy = y + (r() - 0.5) * rad * 0.35 + Math.sin(t * 0.8 + k) * 6 * q; ctx.globalAlpha = 0.92; ctx.drawImage(gsPuffSprite(k % 4 === 0 ? ['#fff0c8', '#f6dca4', '#dcbc78', '#b89a58'][Math.min(3, Math.floor(q * 4))] : ['#ead09a', '#ccac6c', '#a88a4c', '#86703a'][Math.min(3, Math.floor(q * 4))], k % 3), x - rad, yy - rad * 0.5, rad * 2, rad * 1.15); } ctx.globalAlpha = 1; };
    const bank = (x, y, w) => { for (let k = 0; k < 14; k++) { const r = rngFrom(x * 3 + k), rad = w * (0.34 + 0.3 * r()), px = x + (r() - 0.5) * w * 1.3 + Math.sin(t * 0.9 + k) * 8; ctx.globalAlpha = 0.9; ctx.drawImage(gsPuffSprite(k % 3 ? '#ccac6c' : '#f2d8a0', k % 3), px - rad, y - rad * 0.55 + (r() - 0.3) * 30, rad * 2, rad * 1.2); } ctx.globalAlpha = 1; };
    const sil = '#5a5038';
    for (let j = 0; j < 12; j++) { if (j === 5) { ctx.save(); ctx.drawImage(gsBigBenTex(), 300, hz - 180 + rise * 0.3, 96, 520); ctx.restore(); bank(348, hz + 250 + rise * 0.3, 190); }
        if (j === 4) { const y = hz + 90 + rise * 0.25; ctx.fillStyle = sil; ctx.beginPath(); ctx.moveTo(560, y + 60); ctx.lineTo(560, y - 40); ctx.quadraticCurveTo(566, y - 116, 616, y - 124); ctx.quadraticCurveTo(666, y - 116, 672, y - 40); ctx.lineTo(672, y + 60); ctx.fill(); ctx.fillRect(610, y - 160, 12, 40); ctx.fillRect(613, y - 190, 6, 34); ctx.fillRect(606, y - 180, 20, 4); ctx.fillStyle = 'rgba(255,230,180,0.35)'; ctx.beginPath(); ctx.ellipse(636, y - 66, 18, 44, 0.2, 0, TAU); ctx.fill(); bank(616, y + 40, 170); }
        if (j === 6) for (const px of [850, 902, 954, 1006]) { const y = hz + 200 + rise * 0.4; ctx.fillStyle = lg(ctx, px, 0, px + 26, 0, [[0, '#6a5a48'], [1, '#c8a878']]); ctx.beginPath(); ctx.moveTo(px - 3, y); ctx.lineTo(px + 3, y - 190); ctx.lineTo(px + 23, y - 190); ctx.lineTo(px + 29, y); ctx.fill(); gsPlume(ctx, t, px + 13, y - 192, 16, { seed: px, n: 14, h: 5, wind: 4, col: '#c8b48c', a: 0.6, spread: 2.4, life: 5 }); if (px === 1006) { bank(880, y, 170); bank(1000, y + 6, 180); } }
        rank(j); }
    for (let k = 0; k < 3; k++) { const x = ((t * 90 + k * 60) % 1400) - 150, y = hz - 330 + k * 26 + Math.sin(t * 3 + k) * 8, f = Math.sin(t * 11 + k) * 10; ctx.strokeStyle = '#2a2a34'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x - 18, y - f); ctx.quadraticCurveTo(x - 7, y - 5, x, y); ctx.quadraticCurveTo(x + 7, y - 5, x + 18, y - f); ctx.stroke(); }
    gsFogSprites(ctx, t, { n: 30, a: 0.95 * smooth(span(u, 0.66, 1)), seed: 12, y0: 0, y1: H, r0: 340, r1: 620, v: 50, flat: 0.9, col: '#94804a' });
}, { post: GSP.trap });
// ---------------------------------------------------------------- the family's hall and front door (door: 0 shut .. 1 open)
function gsHall(ctx, t, o = {}) {
    const d = o.door || 0; ctx.save(); ctx.fillStyle = ctx.createPattern(gsWallpaperTile(), 'repeat'); ctx.translate(-200, -200); ctx.scale(1.35, 1.35); ctx.fillRect(0, 0, 1200, 1500); ctx.restore(); ctx.fillStyle = 'rgba(70,40,20,0.25)'; ctx.fillRect(-200, -200, W + 400, H + 400);
    ctx.fillStyle = lg(ctx, 0, 1120, 0, 1640, [[0, '#6a4028'], [1, '#3e2214']]); ctx.fillRect(-200, 1120, W + 400, 560); ctx.fillStyle = '#8a5a38'; ctx.fillRect(-200, 1100, W + 400, 26); for (let k = -2; k < 9; k++) { ctx.strokeStyle = 'rgba(20,8,4,0.5)'; ctx.lineWidth = 4; ctx.strokeRect(k * 150 + 14, 1160, 122, 400); }
    ctx.fillStyle = '#5a3a2c'; ctx.fillRect(-200, 1640, W + 400, 500); for (let j = 0; j < 4; j++) for (let i = -3; i < 14; i++) { const y0 = 1640 + j * 70, k0 = 1 + j * 0.16, k1 = 1 + (j + 1) * 0.16, X = (i_, k_) => 540 + (i_ * 100 - 540) * k_; ctx.fillStyle = (i + j) % 2 ? '#b8a284' : '#5e2a22'; ctx.beginPath(); ctx.moveTo(X(i, k0), y0); ctx.lineTo(X(i + 1, k0), y0); ctx.lineTo(X(i + 1, k1), y0 + 70); ctx.lineTo(X(i, k1), y0 + 70); ctx.fill(); }
    // the door frame, what is outside, then the door itself swinging in on its left hinge
    const x0 = 330, x1 = 850, y0 = 250, y1 = 1640; ctx.fillStyle = '#e4d8bc'; ctx.fillRect(x0 - 46, y0 - 46, x1 - x0 + 92, y1 - y0 + 46); ctx.fillStyle = 'rgba(70,40,20,0.3)'; ctx.fillRect(x0 - 10, y0 - 10, x1 - x0 + 20, y1 - y0 + 10);
    ctx.save(); ctx.beginPath(); ctx.rect(x0, y0, x1 - x0, y1 - y0); ctx.clip(); ctx.fillStyle = lg(ctx, 0, y0, 0, y1, o.smog ? [[0, '#6a5a2c'], [1, '#a08c50']] : [[0, '#a8bccc'], [0.7, '#d4d8d4'], [1, '#8a8c8c']]); ctx.fillRect(x0, y0, x1 - x0, y1 - y0); if (o.smog) { gsFogSprites(ctx, t, { local: 1, n: 20, a: 0.6, seed: 8, y0, y1, r0: 120, r1: 260, v: 50, col: '#b09a58' }); glow(ctx, 640, 560, 260, '#ffd070', 0.6); }
    else { ctx.fillStyle = '#8a9098'; ctx.fillRect(x0, 640, 600, 700); ctx.fillStyle = '#6a4438'; for (let k = 0; k < 4; k++) { ctx.fillRect(x0 + k * 150, 600, 146, 760); ctx.fillStyle = '#d8b070'; ctx.fillRect(x0 + k * 150 + 40, 760, 54, 110); ctx.fillStyle = '#744a3c'; } ctx.fillStyle = '#b8bcc0'; ctx.fillRect(x0, 1360, 600, 300); gsFogSprites(ctx, t, { local: 1, n: 12, a: 0.35, seed: 8, y0: 500, y1, r0: 120, r1: 260, v: 40, col: '#b8b49a' }); }
    ctx.restore();
    const w = (x1 - x0) * Math.cos(d * 1.35), sk = 90 * Math.sin(d * 1.35); if (w > 6) { ctx.save(); ctx.transform(w / (x1 - x0), sk / (x1 - x0) * -0.5, 0, 1, x0, y0); const w0 = x1 - x0, h0 = y1 - y0; ctx.fillStyle = lg(ctx, 0, 0, w0, 0, [[0, '#1e4a3a'], [0.5, '#2a5e4a'], [1, '#173a2e']]); ctx.fillRect(0, 0, w0, h0);
        ctx.strokeStyle = 'rgba(6,20,14,0.7)'; ctx.lineWidth = 6; for (const [a, b, c, e] of [[50, 640, 190, 300], [280, 640, 190, 300], [50, 990, 190, 330], [280, 990, 190, 330]]) { ctx.strokeRect(a, b, c, e); ctx.fillStyle = 'rgba(255,255,255,0.05)'; ctx.fillRect(a + 8, b + 8, c - 16, 8); }
        const gl = o.smog ? '#c8a650' : '#cfe0e8'; ctx.fillStyle = gl; ctx.beginPath(); ctx.roundRect(70, 90, 380, 460, [190, 190, 10, 10]); ctx.fill(); ctx.strokeStyle = '#2a2018'; ctx.lineWidth = 7; ctx.stroke(); ctx.save(); ctx.clip(); const cs = ['#a83a2a', '#d8a030', '#2a6a5a', '#3a5a8a']; for (let k = 0; k < 12; k++) { ctx.save(); ctx.translate(260, 340); ctx.rotate(k / 12 * TAU); ctx.fillStyle = cs[k % 4]; ctx.globalAlpha = 0.55; ctx.beginPath(); ctx.moveTo(0, -60); ctx.quadraticCurveTo(50, -130, 0, -190); ctx.quadraticCurveTo(-50, -130, 0, -60); ctx.fill(); ctx.globalAlpha = 1; ctx.stroke(); ctx.restore(); } ctx.fillStyle = '#d8a030'; ctx.beginPath(); ctx.arc(260, 340, 56, 0, TAU); ctx.fill(); ctx.stroke(); ctx.restore();
        ctx.fillStyle = '#d8b060'; ctx.beginPath(); ctx.arc(w0 - 40, 760, 18, 0, TAU); ctx.fill(); ctx.fillRect(170, 590, 180, 30); ctx.strokeStyle = TT_INK; ctx.lineWidth = 5; ctx.strokeRect(0, 0, w0, h0); ctx.restore(); }
    // coat pegs, a barometer, the hall lamp
    ctx.fillStyle = '#5a341e'; ctx.fillRect(880, 520, 300, 36); for (const [x, c] of [[930, '#4a4438'], [1030, '#5a6a72']]) { ctx.fillStyle = '#d8b060'; ctx.beginPath(); ctx.arc(x, 540, 12, 0, TAU); ctx.fill(); ctx.fillStyle = lg(ctx, x - 60, 0, x + 60, 0, [[0, gsCol(shade(c, 0.4))], [0.5, c], [1, gsCol(shade(c, 0.45))]]); smoothPath(ctx, [[x, 545], [x + 52, 620], [x + 64, 900], [x + 50, 1080], [x - 50, 1085], [x - 60, 900], [x - 46, 620]], true, 0.2); ctx.fill(); ctx.strokeStyle = TT_INK; ctx.lineWidth = 3; ctx.stroke(); }
    ctx.fillStyle = '#6a3a1e'; ctx.beginPath(); ctx.arc(150, 620, 70, 0, TAU); ctx.fill(); ctx.fillRect(130, 460, 40, 110); ctx.fillStyle = '#f0e6cc'; ctx.beginPath(); ctx.arc(150, 620, 52, 0, TAU); ctx.fill(); ctx.strokeStyle = TT_INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(150, 620); ctx.lineTo(180, 586); ctx.stroke();
}
// ---------------------------------------------------------------- F · 16.119 - 17.910 · THE HANDKERCHIEF
// Off to work. Rosie runs him the clean white handkerchief he always forgets; he takes it, and for a moment they both hold it.
shot(GS_T(10, 1), GS_T(11, 1), (ctx, lt, t, dur) => {
    gsRosieOn(); const u = lt / dur, cam = { x: lerp(-10, 10, u), y: 0, z: lerp(1.02, 1.08, u), r: 0 }, give = easeOut(clamp(lt / 0.5), 3), take = smooth(span(lt, 0.45, 0.85)), Lt = { x: 0.35, key: '#f4ecd8', amb: '#3a2c2c', rim: '#dfeaf4', rimK: 0.9, k: 1 };
    layer(ctx, cam, 0.7, () => soft(ctx, 'hallbg', 3, c => gsHall(c, t, { door: 0.62 })));
    layer(ctx, cam, 1, () => {
        const hx = 400, hy = 610 + 14 * take, rx = 800, ry = 1010 - 30 * give + Math.sin(lt * 5) * 3;
        ttFace(ctx, hx, hy, 1.05, gsHarry(), Object.assign({}, TT_EX.warm, { yaw: 0.36, pitch: 0.2, roll: 0.05, lookX: 0.55, lookY: 0.75, smile: 0.5 + 0.35 * take, cheek: 0.45 * take, squint: 0.05 + 0.1 * take, browUp: 0.35, blink: Math.exp(-Math.pow((lt - 1.15) / 0.06, 2)), breath: Math.sin(lt * 3) * 0.4 }), Lt, t);
        mhKidBust(ctx, rx, ry, 0.8, { yaw: -0.3, roll: -0.05, breath: Math.sin(lt * 4) * 0.4 }, Object.assign({}, Lt, { x: -0.5 }), t, { head: false });
        mhKidHead(ctx, rx, ry, 0.8, { yaw: -0.4, roll: -0.07, pitch: -0.14, lookX: -0.7, lookY: -0.7, smile: 0.6 + 0.3 * take, cheek: 0.5, open: 0.25, browUp: 0.5, blink: Math.exp(-Math.pow((lt - 0.7) / 0.05, 2)), blinkSet: 1, hairLag: 0.1 * (1 - give), hat: 0 }, Object.assign({}, Lt, { x: -0.5 }), t, { hat: false });
        const px = lerp(690, 560, give), py = lerp(1290, 1130, give) - 10 * take;
        gsArm(ctx, 900, 1310, px + 92, py + 66, 64, 42, '#c8962e', '#f8f4ec');
        // the folded square, his initial worked in blue
        ctx.save(); ctx.translate(px, py); ctx.rotate(-0.12 + 0.04 * Math.sin(lt * 4)); ctx.fillStyle = lg(ctx, -110, -80, 110, 80, [[0, '#ffffff'], [0.6, '#eee9dc'], [1, '#c4bca8']]); smoothPath(ctx, [[-118, -70], [0, -80], [112, -72], [120, 60], [10, 76], [-112, 70]], true, 0.08); ctx.fill(); ctx.strokeStyle = TT_INK; ctx.lineWidth = 4; ctx.stroke(); ctx.strokeStyle = 'rgba(120,110,90,0.55)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-112, -4); ctx.quadraticCurveTo(0, 8, 114, -6); ctx.moveTo(6, -76); ctx.lineTo(10, 72); ctx.stroke(); ctx.setLineDash([7, 6]); ctx.strokeStyle = 'rgba(90,110,150,0.6)'; ctx.strokeRect(-100, -58, 200, 114); ctx.setLineDash([]); ctx.font = 'italic 700 64px Cormorant Garamond'; ctx.fillStyle = '#3a5a96'; ctx.textAlign = 'center'; ctx.fillText('H', 62, 46); ctx.restore();
        gsFist(ctx, px + 96, py + 84, 0.44, -0.9, GS_SKIN.rosie, { lx: -0.4 });
        const tx = lerp(150, px - 100, take), ty = lerp(1420, py + 60, take); gsArm(ctx, 110, 1560, tx - 14, ty + 34, 128, 66, GS_NAVY, '#e6e2d8'); gsFist(ctx, tx + 16, ty + 6, 0.66, 0.62, GS_SKIN.harry, { lx: 0.4, mirror: true });
    });
    bd2Light(ctx, '#b0a4a0', [{ x: 560, y: 560, r: 1200, c: '#f0ecdc', k: 0.6 }, { x: 500, y: 1100, r: 700, c: '#ffe8c0', k: 0.35 }]); ttMotes(ctx, t, 200, 400, 700, 900, 20, '#fff0d0', 0.3, 5);
}, { post: GSP.hall });
// ---------------------------------------------------------------- P1 · 17.910 - 20.597 · THE POISON
// The approved street, camera locked. The clear morning yellows, browns and closes in; on each beat another pair of lamps goes.
shot(GS_T(11, 1), GS_T(12, 3), (ctx, lt, t, dur) => {
    const k = smooth(span(lt, 0.0, 1.05)), thick = easeInOut(clamp((lt - 0.35) / (dur - 0.35)), 1.5), gone = Math.floor(Math.max(0, lt - GS_BEAT * 1.5) / (GS_BEAT * 0.5)), gv = Object.assign({}, GSV); let L = [];
    if (k < 1) { gsStreet(ctx, t, { smog: 0, street: c => { L = gsStreetLife(c, t, { smog: 0 }); } }); gsHalos(ctx, L, 0); }
    if (k > 0) { let c = ctx, off = null; if (k < 1) { off = pooled('gsMorph', W, H); c = off.getContext('2d'); }
        gsStreet(c, t, { smog: 1, vis: lerp(46, 5.2, thick), air: ttHex(mix('#a89a6a', '#6e5e30', thick)), street: c2 => { L = gsStreetLife(c2, t, { smog: 1, banks: c3 => gsSmogBanks(c3, t * 2, { k: 0.5 + thick }), banksZ: 6.4 }); } });
        const lamps = L.filter(l => !l.small && !l.head).sort((a, b) => b.z - a.z), dead = new Set(lamps.slice(0, gone)); gsHalos(c, L.filter(l => !dead.has(l)), 1);
        if (off) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = k; ctx.drawImage(off, 0, 0); ctx.restore(); } }
    Object.assign(GSV, gv);
    gsFogSprites(ctx, t, { n: 40, a: 0.62 * thick, seed: 44, y0: 200, y1: 1700, r0: 240, r1: 520, v: 70, col: ttHex(mix('#a08e58', '#66562a', thick)) }); gsRollSmog(ctx, t, 1.1 * thick); gsSootSpecks(ctx, t, Math.floor(120 * thick));
}, { post: lt => ({ grade: `rgba(120,96,30,${0.04 + 0.16 * clamp(lt / 2)})`, vig: 0.75 + 0.2 * clamp(lt / 2.6), grain: 0.08 }) });
// ---------------------------------------------------------------- P2 · 20.597 - 21.492 · IT GETS INTO HIS EYES
shot(GS_T(12, 3), GS_T(13, 1), (ctx, lt, t, dur) => {
    const u = lt / dur, cam = { x: 0, y: 0, z: 1 + 0.05 * u, r: -0.01 }, wince = Math.exp(-Math.pow((lt - 0.42) / 0.12, 2));
    gsPlatformBack(ctx, cam, 2 + lt); gsFogSprites(ctx, t, { n: 16, a: 0.5, seed: 5, y0: 300, y1: 1500, r0: 200, r1: 420, v: 120, dir: 1, col: '#8a7840' });
    layer(ctx, cam, 1, () => ttFace(ctx, 540 - 10 * wince, 730 + 8 * wince, 1.55, gsHarry(), Object.assign({}, TT_EX0, { yaw: lerp(-0.3, 0.12, smooth(u)), pitch: 0.04 + 0.1 * wince, lookX: lerp(-0.7, 0.3, smooth(u)), squint: 0.35 + 0.6 * wince, blink: 0.75 * wince, browIn: 0.85, browUp: 0.35, tear: 0.75, nostril: 0.5, frown: 0.6, jaw: 0.08, pallor: 0.2, flush: 0.25, press: 0.2, shoulders: 0.3, breath: Math.sin(lt * 9) * 0.6 }), GS_LT_COUGH, t));
    bd2Light(ctx, '#8a8064', [{ x: 160, y: 600, r: 1500, c: '#e8dcae', k: 0.75 }, { x: 1080, y: 600, r: 900, c: '#ffb860', k: 0.4 }]);
    // tongues of smog curl past, in front of him
    for (let k = 0; k < 26; k++) { const r = rngFrom(300 + k), q = ((lt * 0.7 + r()) % 1), rad = 90 + 190 * r(), x = lerp(-250, W + 250, q), y = 1010 + Math.sin(q * 5 + k) * 160 - 260 * Math.sin(q * Math.PI) * r(); ctx.globalAlpha = 0.42 * Math.sin(q * Math.PI); ctx.drawImage(gsPuffSprite('#a08c4e', k % 3), x - rad, y - rad * 0.6, rad * 2, rad * 1.2); } ctx.globalAlpha = 1; gsSootSpecks(ctx, t, 120);
}, { post: GSP.cough });
