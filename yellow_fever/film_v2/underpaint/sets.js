// underpaint/sets.js — the painted locations, each as layers (canvases) to bake.
// Every set returns { layers: {name: canvas}, meta: {...} }. meta holds the horizon / vanishing point and
// ground scale so live characters can be placed with the right size: scaleAt(y) = (y - vpY) / (refY - vpY) * refS.
const BW = 1350, BH = 2400;        // bake size: 1.25x the frame, room for camera moves

function wallWithHaze(cv, q, haze, hz, light) {
    // q as warpWall; haze = colour, hz = 0..1 strength at the far end; light = [color, alpha] wash
    const l = mkCanvas(BW, BH), c = l.getContext('2d');
    warpWall(c, cv, q);
    c.globalCompositeOperation = 'source-atop';
    if (light) { c.fillStyle = col(light[0], light[1]); c.globalCompositeOperation = light[2] || 'source-atop'; c.fillRect(0, 0, BW, BH); c.globalCompositeOperation = 'source-atop'; }
    c.fillStyle = lg(c, q.x0, 0, q.x1, 0, [[0, col(haze, 0)], [0.55, col(haze, hz * 0.35)], [1, col(haze, hz)]]); c.fillRect(0, 0, BW, BH);
    return l;
}
function linePt(vp, p0, x) { const k = (x - vp[0]) / (p0[0] - vp[0]); return [x, vp[1] + (p0[1] - vp[1]) * k]; }

// ============================================================== STREET (a residential block of Second Street)
// variant: 'day' | 'dusk' (tar fires, lit windows) | 'empty' (abandoned: shutters closed, marked doors, crepe)
function setStreet(variant = 'day') {
    const day = variant === 'day', empty = variant === 'empty', dusk = variant === 'dusk';
    const cam = { cx: BW * 0.6, cy: BH * 0.58, f: 1100, eye: 1.6 };
    const haze = day ? '#c4ccce' : dusk ? '#b07a60' : '#5a6a6a', zf = day ? 55 : dusk ? 40 : 35;
    const PPM = 57, layers = {};
    const hz = P3(cam, 0, 0, 1e6)[1];
    // ---- far: sky + the end of the street (a block closing the view and Christ Church steeple)
    {
        const cv = mkCanvas(BW, BH), c = cv.getContext('2d');
        sky(c, BW, hz + 40, day ? { top: '#5a7ea8', mid: '#9ab4c8', bot: '#e4dcc4', sun: [BW * 0.95, hz * 0.15], clouds: 7, seed: 21, cloudBand: 0.8 }
            : dusk ? { top: '#2a2a44', mid: '#8a5a58', bot: '#e09a58', cloud: '#e8a070', cloudSh: '#5a3a44', sun: [BW * 0.66, hz], sunC: '#ffb060', clouds: 6, seed: 22, cloudBand: 0.8 }
                : { top: '#2a3a44', mid: '#5a6a68', bot: '#9a9a88', cloud: '#a0a094', cloudSh: '#4a5458', clouds: 9, seed: 23 });
        // steeple at z = 260
        { const Z = 260, b = P3(cam, 3, 0, Z), s = cam.f / Z; c.save(); c.translate(b[0], b[1]); c.scale(s / 20, s / 20);
          c.fillStyle = col('#c2b29a'); c.fillRect(-90, -900, 180, 900); c.fillStyle = col('#e6ded0'); c.fillRect(-70, -1180, 140, 280); c.fillRect(-50, -1380, 100, 200);
          c.beginPath(); c.moveTo(-44, -1380); c.lineTo(0, -1900); c.lineTo(44, -1380); c.fill(); c.fillStyle = col('#4a4a50'); for (const yy of [-700, -1100, -1300]) c.fillRect(-20, yy, 40, 90); c.fillRect(-4, -2000, 8, 120); c.restore(); }
        const far = houseRow([{ w: 260, floors: 3, seed: 401 }, { w: 320, floors: 4, seed: 402, shop: true, shopName: 'MERCHANT', goods: goodsTavern }, { w: 240, floors: 3, seed: 403 }, { w: 300, floors: 3, seed: 404 }, { w: 280, floors: 3, seed: 405 }], { h: 1300 });
        front3(c, far, cam, -6, 150, PPM, { haze, zf, hazeA: 0.72 });
        layers.far = cv;
    }
    // ---- the street: ground, sidewalks, both rows of houses, shadows
    {
        const cv = mkCanvas(BW, BH), c = cv.getContext('2d');
        const cob = cobbles(1600, 1500, { size: 24, seed: 31, puddles: empty ? 5 : 3, straw: empty ? 20 : 90, dirt: empty ? 60 : 40, puddle: dusk ? '#c88a50' : day ? '#8a9aa8' : '#4a5a60' });
        floor3(c, cob, cam, -3.5, 7, 1.0, 150, 150, { haze, zf });
        const bp = brickPaving(600, 900, { seed: 33 });
        floor3(c, bp, cam, -5.6, -3.5, 1.0, 150, 150, { haze, zf });
        floor3(c, bp, cam, 7, 9.1, 1.0, 150, 150, { haze, zf, xOff: 3 });
        // curbs and the kennel (central gutter)
        const line3 = (X, w, color, a = 1) => { const p0 = P3(cam, X, 0, 1.5), p1 = P3(cam, X, 0, 150); c.save(); c.strokeStyle = col(color, a); c.beginPath(); for (let k = 0; k <= 60; k++) { const Z = 1.5 * Math.pow(100, k / 60), p = P3(cam, X, 0, Z); c.lineWidth = Math.max(1, w * cam.f / Z); k ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); c.stroke(); c.beginPath(); c.moveTo(p[0], p[1]); } c.restore(); };
        line3(-3.5, 0.12, '#bdb5a5'); line3(-3.42, 0.04, '#3a3028', 0.8); line3(7, 0.12, '#a8a090'); line3(1.8, 0.35, empty ? '#3a4846' : '#4a4a40', 0.5); line3(1.8, 0.06, '#9aaab0', 0.4);
        // left row (lit), right row (shade)
        const lit = day ? 0 : dusk ? 0.85 : 0;
        const leftSpecs = [
            { w: 300, floors: 3, seed: 100, brick: '#8a4434', shutter: '#3a3a3e', doorAt: 0.7, closedP: empty ? 1 : 0.3 },
            { w: 360, floors: 3, seed: 101, brick: '#9a4a32', shutter: '#2e4a3a', doorAt: 0.25, fan: true, pediment: true, mark: empty ? 'yellow' : null, shutAll: empty },
            { w: 300, floors: 3, seed: 102, shop: true, shopName: 'J. WREN · COOPER', goods: goodsCooper, brick: '#8a4030', doorAt: 0.2, shopColor: '#2a3a30' },
            { w: 280, floors: 3, seed: 103, brick: '#a2563a', shutter: '#5a2a24', doorAt: 0.75, closedP: empty ? 1 : 0.3, mark: empty ? 'white' : null, crepe: empty },
            { w: 320, floors: 4, seed: 104, brick: '#7e3a2c', shutter: '#2a3a4a', doorAt: 0.25, fan: true, closedP: empty ? 0.9 : 0.2 },
            { w: 260, floors: 3, seed: 105, wood: '#6a5a4a', shutter: '#3a3a3e', doorAt: 0.3, closedP: empty ? 1 : 0.2 },
            { w: 320, floors: 3, seed: 106, shop: true, shopName: 'APOTHECARY', goods: goodsApothecary, brick: '#93503c', doorAt: 0.2, shopColor: '#1e2a3a' },
            { w: 300, floors: 3, seed: 107, brick: '#8a4030', doorAt: 0.7 }, { w: 300, floors: 4, seed: 108, brick: '#9a4a32', doorAt: 0.3 },
            { w: 280, floors: 3, seed: 109, brick: '#93503c', doorAt: 0.3 }, { w: 300, floors: 3, seed: 110, brick: '#8a4030', doorAt: 0.7 },
        ].map(s => Object.assign({ lit: lit, broken: empty ? 0.04 : 0, mark: null }, s));
        const left = houseRow(leftSpecs, { h: 1300, after: (ctx, w, h) => {
            hangingSign(ctx, 660 + 8, h - 560, { icon: ICONS.barrel, color: '#2a3a2e', text: 'COOPER', w: 110, h: 84 });
            hangingSign(ctx, 660 + 300 + 280 + 320 + 260 + 8, h - 560, { icon: ICONS.mortar, color: '#1e2a3a', text: 'DRUGS', w: 100, h: 84 });
        } });
        const lw = mkCanvas(BW, BH), lc = lw.getContext('2d');
        wall3(lc, left, cam, -5.6, 1.0, PPM, { haze, zf });
        lc.globalCompositeOperation = 'source-atop'; lc.fillStyle = day ? 'rgba(255,214,160,0.10)' : dusk ? 'rgba(255,140,70,0.18)' : 'rgba(40,60,70,0.25)'; lc.fillRect(0, 0, BW, BH);
        const rightSpecs = [
            { w: 300, floors: 3, seed: 201, brick: '#8a4030', shutter: '#4a4a38', doorAt: 0.7, closedP: empty ? 1 : 0.3, crepe: empty },
            { w: 300, floors: 4, seed: 202, shop: true, shopName: 'THE INDIAN QUEEN', goods: goodsTavern, doorAt: 0.2, shopColor: '#3a1e1a', lit: dusk ? 0.9 : 0 },
            { w: 280, floors: 3, seed: 203, brick: '#9a4a32', doorAt: 0.3, closedP: empty ? 1 : 0.25, mark: empty ? 'yellow' : null },
            { w: 300, floors: 3, seed: 204, brick: '#a2563a', doorAt: 0.7 }, { w: 300, floors: 3, seed: 205, brick: '#7e3a2c', doorAt: 0.3 },
            { w: 300, floors: 3, seed: 206, brick: '#8a4030', doorAt: 0.3 }, { w: 300, floors: 4, seed: 207, brick: '#93503c', doorAt: 0.7 }, { w: 300, floors: 3, seed: 208, doorAt: 0.3 },
        ].map(s => Object.assign({ lit: lit, broken: empty ? 0.04 : 0 }, s)).reverse();
        const right = houseRow(rightSpecs, { h: 1300, after: (ctx, w, h) => { hangingSign(ctx, w - 600 + 8, h - 560, { icon: ICONS.cup, color: '#3a1e1a', text: 'TAVERN', w: 110, h: 84 }); } });
        const rw = mkCanvas(BW, BH), rc = rw.getContext('2d');
        wall3(rc, right, cam, 9.1, 4.0, PPM, { haze, zf });
        rc.globalCompositeOperation = 'source-atop'; rc.fillStyle = day ? 'rgba(60,70,110,0.42)' : dusk ? 'rgba(50,30,70,0.45)' : 'rgba(30,40,50,0.45)'; rc.globalCompositeOperation = 'multiply'; rc.fillRect(0, 0, BW, BH);
        rc.globalCompositeOperation = 'destination-in'; rc.drawImage(rw, 0, 0);   // (keeps alpha)
        // the right row casts its shadow across the right half of the street (sun from the right, high)
        if (!empty) {
            c.save(); c.globalCompositeOperation = 'multiply'; c.fillStyle = day ? 'rgba(90,100,140,0.55)' : 'rgba(80,50,90,0.5)';
            c.beginPath(); const sx = 1.2; let first = true;
            for (let k = 0; k <= 40; k++) { const Z = 1.2 * Math.pow(120, k / 40), p = P3(cam, sx + Math.sin(Z * 0.31) * 0.25, 0, Z); first ? c.moveTo(p[0], p[1]) : c.lineTo(p[0], p[1]); first = false; }
            const pf = P3(cam, 9.2, 0, 150), pn = P3(cam, 9.2, 0, 1.2); c.lineTo(pf[0], pf[1]); c.lineTo(pn[0], pn[1]); c.closePath(); c.fill(); c.restore();
        } else { c.save(); c.globalCompositeOperation = 'multiply'; c.fillStyle = 'rgba(40,60,70,0.35)'; c.fillRect(0, 0, BW, BH); c.restore(); }
        c.drawImage(rw, 0, 0); c.drawImage(lw, 0, 0);
        // contact shadow at the base of each wall
        for (const X of [-5.55, 9.05]) { c.save(); c.globalCompositeOperation = 'multiply'; c.strokeStyle = 'rgba(30,20,20,0.45)'; c.filter = 'blur(6px)'; c.lineWidth = 16; c.beginPath(); for (let k = 0; k <= 30; k++) { const Z = (X < 0 ? 1 : 4) * Math.pow(40, k / 30), p = P3(cam, X, 0, Z); k ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); } c.stroke(); c.restore(); }
        layers.street = cv;
    }
    // ---- near props in the street
    {
        const cv = mkCanvas(BW, BH), c = cv.getContext('2d');
        const at = (X, Z) => P3(cam, X, 0, Z), sc = (Z, px, m) => cam.f / Z * m / px;   // scale for a prop drawn px tall that is m metres
        { const p = at(-3.2, 7.5); lampPost(c, p[0], p[1], sc(7.5, 330, 4.2), { lit: dusk }); }
        { const p = at(-2.2, 4.2); barrel(c, p[0], p[1], sc(4.2, 84, 0.9), { seed: 5, water: true, color: '#7a5032' }); }
        { const p = at(-2.8, 5.6); barrel(c, p[0], p[1], sc(5.6, 84, 0.9), { seed: 6, color: '#8a5a36', lid: true }); }
        if (!empty) { const p = at(4.2, 9); cart(c, p[0], p[1], sc(9, 140, 1.3), { seed: 7, load: (ctx, x, y, s, rr) => { for (let i = 0; i < 3; i++) barrel(ctx, x - 80 * s + i * 70 * s, y, 0.75 * s, { seed: 70 + i }); } }); }
        else { const p = at(-1.4, 4.6); barrel(c, p[0], p[1], sc(4.6, 84, 0.9) * 0.9, { seed: 9, lying: true, rot: 0.04 }); }
        if (day) { const p = at(-3.0, 12); pump(c, p[0], p[1], sc(12, 250, 2.4)); }
        layers.near = cv;
    }
    return { layers, meta: { cam, haze, zf } };
}
// shop window contents
function goodsCooper(ctx, x, y, w, h, rr) { for (let i = 0; i < 5; i++) barrel(ctx, x + 30 + i * (w - 60) / 4, y + h - 6, 0.55, { seed: rr.i(1, 99), color: rr.pick(['#8a5a32', '#7a4a2a', '#9a6a3a']) }); for (let i = 0; i < 3; i++) { ctx.strokeStyle = col('#3a3028'); ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(x + 50 + i * 60, y + 40, 24, 24, 0, 0, TAU); ctx.stroke(); } }
function goodsApothecary(ctx, x, y, w, h, rr) { for (let row = 0; row < 3; row++) { ctx.fillStyle = col('#4a3424'); ctx.fillRect(x, y + 30 + row * h / 3, w, 5); for (let i = 0; i < 8; i++) { const jx = x + 14 + i * (w - 28) / 7, jy = y + 28 + row * h / 3; ctx.fillStyle = col(rr.pick(['#3a6a8a', '#8a3a3a', '#d8c070', '#4a8a5a', '#e8e0d0']), 0.9); ctx.beginPath(); ctx.roundRect(jx - 9, jy - 30, 18, 30, 4); ctx.fill(); ctx.fillStyle = col('#fff', 0.35); ctx.fillRect(jx - 6, jy - 26, 3, 20); } } }
function goodsTavern(ctx, x, y, w, h, rr) { ctx.fillStyle = col('#e8a050', 0.25); ctx.fillRect(x, y, w, h); for (let i = 0; i < 6; i++) { ctx.fillStyle = col('#3a2418'); ctx.beginPath(); ctx.ellipse(x + 20 + i * (w - 40) / 5, y + h * 0.55, 14, 24, 0, 0, TAU); ctx.fill(); } }
