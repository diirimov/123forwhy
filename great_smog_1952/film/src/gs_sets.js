// ============================================================================
// THE GREAT SMOG OF LONDON (1952) · sets. A London street, December 1952, in true one-point perspective:
//   · a pinhole camera (GSV): world X right, Y down from the eye, Z depth; the ground is at Y = eye height
//   · facades are painted once into textures (brick / stucco / Portland stone / a pub's glazed tiles, shopfronts
//     with signwriting, sash windows, cornices, chimney stacks with pots) with the house tiles (ttBrickTile,
//     ttGrime) and laid into the street plane in thin vertical strips, so every one recedes correctly
//   · the air is applied per primitive by its own depth: colour -> fog colour by 1 - exp(-Z / visibility), so a
//     building 300 m away vanishes while the kerb at 3 m keeps every detail (the smog is not a filter over the frame)
//   · street furniture and vehicles as textured perspective boxes: the RT double-decker, the Austin FX3 taxi, the
//     K6 telephone box, lamp columns, Belisha beacons on a zebra crossing (new in 1951), the Elizabeth Tower
// The same street with { smog: 0 } (a cold clear morning) and { smog: 1 } (Friday 5 December, the smog).
// ============================================================================
'use strict';
const GSV = { vx: 520, vy: 1230, f: 1000, eye: 1.6, camX: -2.4, camZ: 0 };   // camZ: the camera's own depth (a dolly)
const gsZv = Z => Math.max(0.05, Z - GSV.camZ);                 // view depth
const gsX = (X, Z) => GSV.vx + (X - GSV.camX) * GSV.f / gsZv(Z);
const gsY = (h, Z) => GSV.vy + (GSV.eye - h) * GSV.f / gsZv(Z);     // h = height above the ground (m)
const gsS = Z => GSV.f / gsZv(Z);                                     // pixels per metre at depth Z
// ---------------------------------------------------------------- the air
let GSAIR = { col: '#b8c4d0', vis: 700, k: 1 };
function gsFogA(Z) { return clamp(1 - Math.exp(-Math.max(0, Z - GSV.camZ) / GSAIR.vis)) * GSAIR.k; }
// draw fn into a scratch layer, fog it by depth (zOf(x) gives the depth of a screen column, or a constant), composite
function gsFogged(ctx, zOf, fn, o = {}) {
    const c = pooled('gsfog' + (o.slot || 0), W, H), x = c.getContext('2d');
    x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; x.filter = 'none'; x.clearRect(0, 0, W, H);
    fn(x);
    x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-atop';
    if (o.tint) { x.fillStyle = o.tint; x.fillRect(0, 0, W, H); }
    if (typeof zOf === 'number') { const a = gsFogA(zOf); if (a > 0.003) { x.globalAlpha = a; x.fillStyle = GSAIR.col; x.fillRect(0, 0, W, H); } }
    else for (const [x0, x1, z] of zOf) { const a = gsFogA(z); if (a > 0.003) { x.globalAlpha = a; x.fillStyle = GSAIR.col; x.fillRect(Math.floor(x0), 0, Math.ceil(x1 - x0) + 1, H); } }
    x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = o.alpha ?? 1; ctx.drawImage(c, 0, 0); ctx.restore();
}
// ---------------------------------------------------------------- facade textures (px per metre GS_PPM)
const GS_PPM = 44, GS_TEX = {};
function gsTex(key, w, h, fn) { if (GS_TEX[key]) return GS_TEX[key]; const c = mkCanvas(Math.ceil(w), Math.ceil(h)), x = c.getContext('2d'); fn(x, c.width, c.height); return GS_TEX[key] = c; }
const GS_SIGN_FONT = n => `700 ${n}px Cinzel`;
// a sash window (2 over 2) in a stone or painted surround; interior: net curtains, a blind, sometimes a lamp lit
function gsSash(x, X, Y, w, h, r, o = {}) {
    const fr = o.frame || '#e8e0d0', surround = o.surround;
    if (surround) { x.fillStyle = surround; x.fillRect(X - w * 0.12, Y - h * 0.08, w * 1.24, h * 1.12); x.fillStyle = 'rgba(0,0,0,0.25)'; x.fillRect(X - w * 0.12, Y + h * 1.02, w * 1.24, h * 0.04); }
    if (o.pediment) { x.fillStyle = surround || '#d8ccb4'; x.beginPath(); x.moveTo(X - w * 0.2, Y - h * 0.08); x.lineTo(X + w / 2, Y - h * 0.26); x.lineTo(X + w * 1.2, Y - h * 0.08); x.closePath(); x.fill(); x.fillStyle = 'rgba(0,0,0,0.3)'; x.fillRect(X - w * 0.2, Y - h * 0.09, w * 1.4, 3); }
    // the glass: the sky reflected (cool, brighter at the top), the room behind in the lower panes
    const lit = o.lit ?? (r() < 0.12);
    x.fillStyle = lg(x, 0, Y, 0, Y + h, lit ? [[0, '#e8b870'], [1, '#a86a30']] : [[0, o.sky || '#8a98a8'], [0.45, '#3a4048'], [1, '#1a1c20']]); x.fillRect(X, Y, w, h);
    const cur = r();
    if (cur < 0.55) { x.fillStyle = `rgba(240,236,226,${lit ? 0.55 : 0.4})`; x.fillRect(X + 2, Y + h * 0.5, w - 4, h * 0.48); x.strokeStyle = 'rgba(200,196,186,0.5)'; x.lineWidth = 1; for (let k = 0; k < 6; k++) { x.beginPath(); x.moveTo(X + w * (k + 0.5) / 6, Y + h * 0.5); x.lineTo(X + w * (k + 0.5) / 6, Y + h); x.stroke(); } }
    else if (cur < 0.8) { x.fillStyle = ['#c8b07a', '#8a6a48', '#d8d0b8', '#6a7a6a'][Math.floor(r() * 4)]; x.fillRect(X + 2, Y + 2, w - 4, h * (0.15 + r() * 0.35)); x.fillStyle = 'rgba(0,0,0,0.25)'; x.fillRect(X + 2, Y + 2 + h * 0.15, w - 4, 2); }
    else { x.fillStyle = ['#7a2a2a', '#3a5a4a', '#6a5a3a', '#4a4a6a'][Math.floor(r() * 4)]; x.fillRect(X + 2, Y + 2, w * 0.24, h - 4); x.fillRect(X + w * 0.76 - 2, Y + 2, w * 0.24, h - 4); }
    x.fillStyle = 'rgba(255,255,255,0.12)'; x.beginPath(); x.moveTo(X, Y + h * 0.3); x.lineTo(X + w * 0.6, Y); x.lineTo(X + w * 0.85, Y); x.lineTo(X, Y + h * 0.62); x.closePath(); x.fill();
    x.strokeStyle = fr; x.lineWidth = Math.max(2, w * 0.06); x.strokeRect(X, Y, w, h); x.lineWidth = Math.max(1.5, w * 0.035);
    x.beginPath(); x.moveTo(X + w / 2, Y); x.lineTo(X + w / 2, Y + h); x.moveTo(X, Y + h / 2); x.lineTo(X + w, Y + h / 2); x.stroke();
    x.fillStyle = fr; x.fillRect(X, Y + h / 2 - 3, w, 6);
    x.fillStyle = o.sill || '#cfc4ae'; x.fillRect(X - w * 0.1, Y + h, w * 1.2, Math.max(4, h * 0.05)); x.fillStyle = 'rgba(0,0,0,0.35)'; x.fillRect(X - w * 0.1, Y + h + h * 0.05, w * 1.2, 3);
    if (o.lintel !== false) { x.fillStyle = o.lintel || '#d4c8b0'; x.fillRect(X - w * 0.06, Y - h * 0.09, w * 1.12, h * 0.08); }
}
// soot: London's buildings in 1952 were black with a century of coal smoke: streaks run down from every ledge
function gsSootStreaks(x, X, Y, w, h, a, r) {
    for (let k = 0; k < w / 6; k++) { const px = X + r() * w, py = Y + r() * h * 0.6, L = 20 + r() * 140, ww = 2 + r() * 8;
        x.fillStyle = lg(x, 0, py, 0, py + L, [[0, `rgba(10,8,8,${a * (0.25 + r() * 0.3)})`], [1, 'rgba(10,8,8,0)']]); x.fillRect(px, py, ww, L); }
}
// the building: { w, h (m), kind: 'brick' | 'stucco' | 'stone' | 'pub' | 'bank', floors, brick, paint, shop: { kind, sign, col }, seed }
function gsBuildingTex(B) {
    const P = GS_PPM, key = 'bld' + JSON.stringify(B);
    const chim = 3.2;   // metres of chimney stacks above the parapet
    return gsTex(key, B.w * P, (B.h + chim) * P, (x, Wd, Ht) => {
        const r = rngFrom(B.seed || 1), top = chim * P, h = B.h * P, w = Wd, gf = 4.3 * P, floors = B.floors || Math.max(2, Math.round((B.h - 5.4) / 3.1));
        const fh = (h - gf - 1.3 * P) / floors, bays = B.bays || Math.max(2, Math.round(B.w / 3.2));
        // chimney stacks with clay pots on the party walls (and one mid-roof), behind the parapet
        const stacks = B.stacks || [0.04, 0.96].concat(B.w > 9 ? [0.5] : []);
        for (const u of stacks) { const cw = (1.6 + r() * 0.8) * P, chh = (1.6 + r() * 1.2) * P, cx = u * w - cw / 2, cy = top - chh + 0.2 * P;
            x.fillStyle = B.kind === 'stucco' || B.kind === 'stone' || B.kind === 'bank' ? '#6a5446' : shade(B.brick || '#6e3a2a', 0.1); x.fillRect(cx, cy, cw, chh + 2);
            ttFillTile(x, ttBrickTile(B.brick || '#6e3a2a'), cx, cy, cw, chh, 0.18); x.fillStyle = 'rgba(12,10,10,0.55)'; x.fillRect(cx, cy, cw, chh);
            x.fillStyle = '#4a3a32'; x.fillRect(cx - 4, cy - 6, cw + 8, 8);
            const np = Math.max(2, Math.round(cw / (0.42 * P))); for (let k = 0; k < np; k++) { const px = cx + (k + 0.5) * cw / np, ph = (0.5 + r() * 0.4) * P; x.fillStyle = r() < 0.5 ? '#9a5a3a' : '#7a4a32'; x.beginPath(); x.moveTo(px - 0.16 * P, cy - 4); x.lineTo(px - 0.11 * P, cy - ph); x.lineTo(px + 0.11 * P, cy - ph); x.lineTo(px + 0.16 * P, cy - 4); x.closePath(); x.fill(); x.fillStyle = '#1a1210'; x.fillRect(px - 0.12 * P, cy - ph - 3, 0.24 * P, 4); x.fillStyle = 'rgba(0,0,0,0.5)'; x.fillRect(px + 0.02 * P, cy - ph, 0.09 * P, ph - 4); } }
        // the wall
        const Y0 = top;
        if (B.kind === 'brick' || B.kind === 'pub') { ttFillTile(x, ttBrickTile(B.brick || '#7a3e2a'), 0, Y0, w, h, 0.2, B.seed * 13, 0); }
        else { const pc = B.kind === 'stone' || B.kind === 'bank' ? '#b8ae98' : (B.paint || '#d8ccb0'); x.fillStyle = pc; x.fillRect(0, Y0, w, h);
            x.strokeStyle = 'rgba(60,50,40,0.25)'; x.lineWidth = 1.5; for (let yy = Y0 + 0.5 * P; yy < Y0 + h; yy += 0.5 * P) { x.beginPath(); x.moveTo(0, yy); x.lineTo(w, yy); x.stroke(); }
            if (B.kind !== 'stucco') for (let yy = Y0; yy < Y0 + h; yy += 0.5 * P) for (let xx = ((yy / (0.5 * P)) % 2) * 0.6 * P; xx < w; xx += 1.2 * P) { x.beginPath(); x.moveTo(xx, yy); x.lineTo(xx, yy + 0.5 * P); x.stroke(); } }
        ttGrime(x, 0, Y0, w, h, B.grime ?? 0.85, B.seed || 1, 0.6);
        // a heavy coat of soot: darker high up and under the cornice, streaks down from each ledge
        x.fillStyle = lg(x, 0, Y0, 0, Y0 + h, [[0, `rgba(14,12,12,${B.soot ?? 0.45})`], [0.5, `rgba(14,12,12,${(B.soot ?? 0.45) * 0.4})`], [1, 'rgba(14,12,12,0.1)']]); x.fillRect(0, Y0, w, h);
        // the parapet and cornice with dentils
        const cc = B.kind === 'brick' || B.kind === 'pub' ? '#bcae94' : ttHex(mix(B.paint || '#c8bea8', '#000000', 0.05));
        x.fillStyle = cc; x.fillRect(0, Y0 + 0.75 * P, w, 0.42 * P); x.fillStyle = 'rgba(0,0,0,0.45)'; x.fillRect(0, Y0 + 1.17 * P, w, 0.16 * P);
        x.fillStyle = shade(cc, 0.25); for (let k = 0; k < w / (0.36 * P); k++) x.fillRect(k * 0.36 * P + 2, Y0 + 1.17 * P, 0.18 * P, 0.14 * P);
        x.fillStyle = tint(cc, 0.2); x.fillRect(0, Y0 + 0.75 * P, w, 4);
        gsSootStreaks(x, 0, Y0 + 1.3 * P, w, 3 * P, 0.7, r);
        // the upper floors
        const ww = Math.min(1.2 * P, w / bays * 0.42), wh = Math.min(fh * 0.66, 2.1 * P);
        for (let f = 0; f < floors; f++) { const fy = Y0 + 1.33 * P + f * fh;
            if (B.kind !== 'brick' && B.kind !== 'pub') { x.fillStyle = 'rgba(0,0,0,0.25)'; x.fillRect(0, fy + fh - 4, w, 4); x.fillStyle = 'rgba(255,250,240,0.2)'; x.fillRect(0, fy + fh - 10, w, 6); }
            else { x.fillStyle = '#c8bca4'; x.fillRect(0, fy + fh - 0.22 * P, w, 0.18 * P); x.fillStyle = 'rgba(0,0,0,0.35)'; x.fillRect(0, fy + fh - 0.04 * P, w, 3); }
            for (let i = 0; i < bays; i++) { const X = (i + 0.5) * w / bays - ww / 2, Y = fy + (fh - wh) * (f === floors - 1 ? 0.55 : 0.4), h_ = f === floors - 1 && B.kind !== 'stone' ? wh * 0.82 : wh;
                gsSash(x, X, Y, ww, h_, r, { surround: B.kind === 'stucco' ? tint(B.paint || '#d8ccb0', 0.1) : B.kind === 'stone' || B.kind === 'bank' ? '#c8bea8' : null, pediment: (B.kind === 'stucco' || B.kind === 'bank') && f === floors - 1 - (floors > 2 ? 1 : 0) && false, sky: B.sky, lit: B.litAll ? r() < 0.55 : undefined });
                if (B.kind === 'stucco' && f === 0) { x.fillStyle = '#1a1614'; x.fillRect(X - ww * 0.2, Y + h_ + 0.12 * P, ww * 1.4, 4); for (let k = 0; k < 9; k++) x.fillRect(X - ww * 0.2 + k * ww * 1.4 / 8, Y + h_ + 0.12 * P, 2.5, 0.5 * P); }   // a cast-iron balconette
            }
            gsSootStreaks(x, 0, fy + fh * 0.4, w, fh * 0.8, 0.5, r);
        }
        // the ground floor
        const gy = Y0 + h - gf;
        gsShopfront(x, 0, gy, w, gf, B, r);
        // a drainpipe down one party wall, the neighbours' party line
        x.fillStyle = '#26221e'; x.fillRect(w - 0.2 * P, Y0 + 1.1 * P, 0.11 * P, h - 1.1 * P - gf); x.fillStyle = 'rgba(0,0,0,0.6)'; x.fillRect(0, Y0, 3, h); x.fillRect(w - 3, Y0, 3, h);
    });
}
// the shopfront: pilasters with console brackets, a fascia with signwriting, a plate-glass window with goods, a
// recessed door, a stall riser; or a pub's glazed tiles and etched glass; or a bank's rusticated stone and arches
function gsShopfront(x, X, Y, w, h, B, r) {
    const P = GS_PPM, S = B.shop || {}, sc = S.col || '#1e3a2a', kind = B.kind;
    if (kind === 'bank') {
        x.fillStyle = '#a89e88'; x.fillRect(X, Y, w, h); x.strokeStyle = 'rgba(40,34,28,0.4)'; x.lineWidth = 2; for (let yy = Y; yy < Y + h; yy += 0.45 * P) { x.beginPath(); x.moveTo(X, yy); x.lineTo(X + w, yy); x.stroke(); }
        const n = Math.max(2, Math.round(w / (2.6 * P))); for (let i = 0; i < n; i++) { const cx = X + (i + 0.5) * w / n, aw = 1.3 * P, ah = h * 0.62;
            x.fillStyle = '#c4baa4'; x.beginPath(); x.moveTo(cx - aw / 2 - 10, Y + h); x.lineTo(cx - aw / 2 - 10, Y + h - ah); x.arc(cx, Y + h - ah, aw / 2 + 10, Math.PI, 0); x.lineTo(cx + aw / 2 + 10, Y + h); x.closePath(); x.fill();
            x.fillStyle = lg(x, 0, Y + h - ah - aw / 2, 0, Y + h, [[0, '#6a7480'], [1, '#141618']]); x.beginPath(); x.moveTo(cx - aw / 2, Y + h - 0.3 * P); x.lineTo(cx - aw / 2, Y + h - ah); x.arc(cx, Y + h - ah, aw / 2, Math.PI, 0); x.lineTo(cx + aw / 2, Y + h - 0.3 * P); x.closePath(); x.fill();
            x.strokeStyle = '#d8d0bc'; x.lineWidth = 3; x.beginPath(); x.moveTo(cx, Y + h - ah - aw / 2); x.lineTo(cx, Y + h - 0.3 * P); x.moveTo(cx - aw / 2, Y + h - ah); x.lineTo(cx + aw / 2, Y + h - ah); x.stroke();
            x.fillStyle = '#cfc6b0'; x.fillRect(cx - aw / 2 - 16, Y + h - ah - aw / 2 - 18, aw + 32, 10); }
        x.fillStyle = '#2a2620'; x.font = GS_SIGN_FONT(Math.round(0.36 * P)); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(S.sign || 'THE LONDON & COUNTIES BANK', X + w / 2, Y + 0.32 * P);
        ttGrime(x, X, Y, w, h, 0.6, 7, 0.5); return;
    }
    if (kind === 'pub') {   // glazed tiles (dark green), gilt letters, etched-glass windows lit warm, a hanging lantern
        x.fillStyle = lg(x, 0, Y, 0, Y + h, [[0, shade(sc, 0.1)], [1, shade(sc, 0.4)]]); x.fillRect(X, Y, w, h);
        x.strokeStyle = 'rgba(255,255,255,0.08)'; x.lineWidth = 1; for (let yy = Y; yy < Y + h; yy += 0.15 * P) { x.beginPath(); x.moveTo(X, yy); x.lineTo(X + w, yy); x.stroke(); }
        x.fillStyle = shade(sc, 0.5); x.fillRect(X, Y, w, 0.9 * P); x.fillStyle = '#d8b060'; x.fillRect(X, Y + 0.08 * P, w, 3); x.fillRect(X, Y + 0.8 * P, w, 3);
        x.font = GS_SIGN_FONT(Math.round(0.5 * P)); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#1a0e06'; x.fillText(S.sign || 'THE RED LION', X + w / 2 + 2, Y + 0.47 * P + 2); x.fillStyle = lg(x, 0, Y + 0.2 * P, 0, Y + 0.7 * P, [[0, '#fff0c0'], [0.5, '#e0b050'], [1, '#9a6a20']]); x.fillText(S.sign || 'THE RED LION', X + w / 2, Y + 0.47 * P);
        const n = Math.max(2, Math.round(w / (2.2 * P))); for (let i = 0; i < n; i++) { const wx = X + (i + 0.5) * w / n - 0.8 * P, wy = Y + 1.25 * P, ww = 1.6 * P, wh_ = h - 2.2 * P;
            x.fillStyle = lg(x, 0, wy, 0, wy + wh_, [[0, '#f0c070'], [1, '#a05a20']]); x.fillRect(wx, wy, ww, wh_);
            x.fillStyle = 'rgba(255,250,235,0.55)'; x.fillRect(wx, wy + wh_ * 0.45, ww, wh_ * 0.55); x.strokeStyle = 'rgba(180,150,110,0.6)'; x.lineWidth = 1.5; for (let k = 0; k < 4; k++) { x.beginPath(); x.arc(wx + ww / 2, wy + wh_ * 0.72, 8 + k * 8, 0, TAU); x.stroke(); }
            x.strokeStyle = '#2a1a0c'; x.lineWidth = 4; x.strokeRect(wx, wy, ww, wh_); x.beginPath(); x.moveTo(wx, wy + wh_ * 0.45); x.lineTo(wx + ww, wy + wh_ * 0.45); x.stroke(); }
        x.fillStyle = '#140c08'; x.fillRect(X + w - 1.3 * P, Y + 1.1 * P, 0.9 * P, h - 1.1 * P); x.fillStyle = 'rgba(255,200,120,0.4)'; x.fillRect(X + w - 1.2 * P, Y + 1.3 * P, 0.7 * P, 0.9 * P);
        return;
    }
    // ordinary shop: pilasters, fascia, window, door
    x.fillStyle = shade(sc, 0.2); x.fillRect(X, Y, w, h);
    x.fillStyle = sc; x.fillRect(X, Y, 0.32 * P, h); x.fillRect(X + w - 0.32 * P, Y, 0.32 * P, h);
    for (const px of [X, X + w - 0.32 * P]) { x.fillStyle = tint(sc, 0.2); x.fillRect(px + 3, Y + 4, 4, h - 8); x.fillStyle = shade(sc, 0.4); x.beginPath(); x.moveTo(px - 4, Y + 0.95 * P); x.lineTo(px + 0.36 * P, Y + 0.95 * P); x.lineTo(px + 0.28 * P, Y + 1.25 * P); x.lineTo(px + 0.04 * P, Y + 1.25 * P); x.closePath(); x.fill(); }
    // fascia and lettering (shaded gilt on a dark ground)
    x.fillStyle = lg(x, 0, Y, 0, Y + P, [[0, shade(sc, 0.15)], [1, shade(sc, 0.45)]]); x.fillRect(X + 0.32 * P, Y + 0.1 * P, w - 0.64 * P, 0.85 * P);
    x.strokeStyle = '#c8a24e'; x.lineWidth = 2; x.strokeRect(X + 0.45 * P, Y + 0.2 * P, w - 0.9 * P, 0.65 * P);
    const txt = S.sign || 'GROCER', fs = Math.min(0.5 * P, (w - 1.2 * P) / (txt.length * 0.72));
    x.font = GS_SIGN_FONT(Math.round(fs)); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = 'rgba(0,0,0,0.7)'; x.fillText(txt, X + w / 2 + 2, Y + 0.54 * P + 2);
    x.fillStyle = lg(x, 0, Y + 0.3 * P, 0, Y + 0.8 * P, [[0, '#fff2c8'], [0.5, '#e8c060'], [1, '#a87428']]); x.fillText(txt, X + w / 2, Y + 0.54 * P);
    // the window (goods on shelves) and the recessed door
    const dw = 1.0 * P, dLeft = S.doorLeft ?? (r() < 0.5), dx = dLeft ? X + 0.45 * P : X + w - 0.45 * P - dw, gx = dLeft ? dx + dw + 0.15 * P : X + 0.45 * P, gw = w - 0.9 * P - dw - 0.15 * P, gy = Y + 1.15 * P, gh = h - 1.15 * P - 0.75 * P;
    x.fillStyle = lg(x, 0, gy, 0, gy + gh, S.lit ? [[0, '#e8c890'], [1, '#8a6038']] : [[0, '#6a6a68'], [0.3, '#3a3430'], [1, '#1e1a16']]); x.fillRect(gx, gy, gw, gh);
    gsGoods(x, gx, gy, gw, gh, S.kind || 'grocer', r);
    x.fillStyle = 'rgba(255,255,255,0.14)'; x.beginPath(); x.moveTo(gx + gw * 0.05, gy); x.lineTo(gx + gw * 0.25, gy); x.lineTo(gx + gw * 0.05, gy + gh); x.lineTo(gx - gw * 0.12, gy + gh); x.closePath(); x.fill();
    x.strokeStyle = shade(sc, 0.5); x.lineWidth = 5; x.strokeRect(gx, gy, gw, gh); x.lineWidth = 3; const nm = Math.max(1, Math.round(gw / (1.3 * P))); for (let k = 1; k < nm; k++) { x.beginPath(); x.moveTo(gx + gw * k / nm, gy); x.lineTo(gx + gw * k / nm, gy + gh); x.stroke(); }
    x.fillStyle = shade(sc, 0.35); x.fillRect(gx, gy + gh, gw, 0.75 * P); x.strokeStyle = shade(sc, 0.6); x.lineWidth = 2; x.strokeRect(gx + 6, gy + gh + 6, gw - 12, 0.75 * P - 12);
    x.fillStyle = '#100c0a'; x.fillRect(dx, gy - 0.1 * P, dw, h - 1.05 * P); x.fillStyle = shade(sc, 0.3); x.fillRect(dx + 0.12 * P, gy + 0.1 * P, dw - 0.24 * P, h - 1.5 * P);
    x.fillStyle = lg(x, 0, gy, 0, gy + P, [[0, '#5a5a5a'], [1, '#2a2622']]); x.fillRect(dx + 0.2 * P, gy + 0.2 * P, dw - 0.4 * P, 1.1 * P); x.fillStyle = '#c8a050'; ellipse(x, dx + dw - 0.25 * P, gy + 1.7 * P, 4, 4); x.fill();
    x.fillStyle = '#e8e0d0'; x.font = `700 ${Math.round(0.13 * P)}px Inter`; x.fillText(r() < 0.5 ? 'OPEN' : 'PUSH', dx + dw / 2, gy + 0.9 * P);
    // a canvas blind rolled into its box under the fascia (or pulled out, striped)
    if (S.awning) { const ac = S.awning; x.fillStyle = 'rgba(0,0,0,0.35)'; x.fillRect(X + 0.3 * P, Y + 0.95 * P, w - 0.6 * P, 0.6 * P); for (let k = 0; k < (w - 0.6 * P) / (0.32 * P); k++) { x.fillStyle = k % 2 ? ac : '#e8dcc4'; x.fillRect(X + 0.3 * P + k * 0.32 * P, Y + 0.95 * P, 0.32 * P, 0.42 * P); } x.fillStyle = 'rgba(0,0,0,0.2)'; x.fillRect(X + 0.3 * P, Y + 1.25 * P, w - 0.6 * P, 0.12 * P); }
    ttGrime(x, X, Y, w, h, 0.45, (B.seed || 1) + 3, 0.5);
}
function gsGoods(x, X, Y, w, h, kind, r) {
    const P = GS_PPM;
    if (kind === 'grocer' || kind === 'tea') { for (let s = 0; s < 3; s++) { const sy = Y + h * (0.35 + s * 0.25); x.fillStyle = '#5a4030'; x.fillRect(X + 4, sy, w - 8, 4);
        for (let k = 0; k < w / (0.22 * P); k++) { const px = X + 8 + k * 0.22 * P, bh = (0.22 + r() * 0.16) * P, c = ['#c84a2a', '#e8c050', '#3a6a9a', '#e8e0d0', '#5a8a4a', '#8a2a4a'][Math.floor(r() * 6)]; x.fillStyle = c; x.fillRect(px, sy - bh, 0.17 * P, bh); x.fillStyle = 'rgba(255,255,255,0.35)'; x.fillRect(px + 2, sy - bh + 3, 3, bh - 6); } } }
    else if (kind === 'chemist') { for (let k = 0; k < 3; k++) { const px = X + w * (0.2 + k * 0.3), py = Y + h * 0.55, c = ['#2a7a4a', '#a82a3a', '#2a4aa8'][k]; x.fillStyle = col(c, 0.9); x.beginPath(); x.moveTo(px - 0.2 * P, py - 0.4 * P); x.lineTo(px + 0.2 * P, py - 0.4 * P); x.lineTo(px + 0.32 * P, py + 0.25 * P); x.quadraticCurveTo(px, py + 0.5 * P, px - 0.32 * P, py + 0.25 * P); x.closePath(); x.fill(); x.fillStyle = 'rgba(255,255,255,0.4)'; x.fillRect(px - 0.12 * P, py - 0.3 * P, 4, 0.5 * P); } }
    else if (kind === 'butcher') { for (let k = 0; k < w / (0.45 * P); k++) { const px = X + 0.3 * P + k * 0.45 * P, py = Y + 0.3 * P; x.strokeStyle = '#8a8a8a'; x.lineWidth = 2; x.beginPath(); x.moveTo(px, Y + 4); x.lineTo(px, py); x.stroke(); x.fillStyle = r() < 0.5 ? '#a8343a' : '#c85a4a'; ellipse(x, px, py + 0.4 * P, 0.15 * P, 0.4 * P); x.fill(); x.fillStyle = '#f0e0d0'; ellipse(x, px, py + 0.2 * P, 0.08 * P, 0.1 * P); x.fill(); } x.fillStyle = '#e8e8e0'; x.fillRect(X + 4, Y + h * 0.75, w - 8, h * 0.25); }
    else if (kind === 'news') { for (let k = 0; k < w / (0.4 * P); k++) { const px = X + 6 + k * 0.4 * P, py = Y + h * (0.3 + (k % 2) * 0.25); x.fillStyle = ['#e8e4d8', '#d8d0c0', '#f0ece0'][k % 3]; x.fillRect(px, py, 0.34 * P, 0.46 * P); x.fillStyle = '#1a1a1a'; x.fillRect(px + 3, py + 4, 0.34 * P - 6, 4); for (let l = 0; l < 4; l++) x.fillRect(px + 3, py + 12 + l * 6, (0.34 * P - 6) * (0.5 + r() * 0.5), 2); } }
    else if (kind === 'bakery') { for (let k = 0; k < w / (0.3 * P); k++) { x.fillStyle = ['#c8883a', '#b06a2a', '#d8a050'][k % 3]; ellipse(x, X + 0.2 * P + k * 0.3 * P, Y + h * 0.6 + (k % 2) * 0.3 * P, 0.14 * P, 0.09 * P); x.fill(); x.fillStyle = 'rgba(255,240,200,0.4)'; ellipse(x, X + 0.17 * P + k * 0.3 * P, Y + h * 0.58 + (k % 2) * 0.3 * P, 0.07 * P, 0.03 * P); x.fill(); } }
    else if (kind === 'hardware') { for (let k = 0; k < w / (0.35 * P); k++) { const px = X + 0.2 * P + k * 0.35 * P; x.fillStyle = ['#6a6a6a', '#8a5a3a', '#3a5a7a', '#9a9a8a'][k % 4]; x.fillRect(px, Y + h * 0.4, 0.25 * P, 0.4 * P); x.fillStyle = '#4a4a4a'; x.beginPath(); x.arc(px + 0.12 * P, Y + h * 0.28, 0.1 * P, Math.PI, 0); x.fill(); } }
    else if (kind === 'tobacco') { x.fillStyle = '#3a2a1a'; x.fillRect(X + 4, Y + h * 0.5, w - 8, 4); for (let k = 0; k < w / (0.2 * P); k++) { x.fillStyle = ['#c8a050', '#a83a2a', '#e8e0c8', '#2a4a8a'][k % 4]; x.fillRect(X + 8 + k * 0.2 * P, Y + h * 0.5 - 0.16 * P, 0.15 * P, 0.16 * P); } }
}
// lay a texture on a street-parallel facade plane at X, from depth z0 (near) to z1 (far), base at the ground
function gsFacade(ctx, tex, Xf, z0, z1, o = {}) {
    const P = GS_PPM, Ht = tex.height / P, xs0 = gsX(Xf, z0), xs1 = gsX(Xf, z1), dir = Math.sign(xs1 - xs0), cols = [];
    const lo = Math.max(-40, Math.min(xs0, xs1)), hi = Math.min(W + 40, Math.max(xs0, xs1)); if (hi <= lo) return;
    gsFogged(ctx, cols, x => {
        const step = 2; for (let sx = lo; sx < hi; sx += step) {
            const za = (Xf - GSV.camX) * GSV.f / (sx - GSV.vx) + GSV.camZ, zb = (Xf - GSV.camX) * GSV.f / (sx + step - GSV.vx) + GSV.camZ, zn = Math.min(za, zb), zf = Math.max(za, zb);
            if (zf < z0 - 0.01 || zn > z1 + 0.01) continue;
            let u0 = (za - z0) / (z1 - z0), u1 = (zb - z0) / (z1 - z0); if (o.flip) { u0 = 1 - u0; u1 = 1 - u1; }
            const ua = clamp(Math.min(u0, u1)) * tex.width, ub = clamp(Math.max(u0, u1)) * tex.width, zm = (za + zb) / 2;
            const y0 = gsY(Ht, zm), y1 = gsY(0, zm);
            x.drawImage(tex, ua, 0, Math.max(1, ub - ua), tex.height, sx, y0, step + 0.6, y1 - y0);
            cols.push([sx, sx + step, zm]);
        }
    }, { tint: o.tint, slot: 1 });
}
// a camera-facing plane (parallel to the image) at depth Z: the texture's base centre at world (X, ground)
function gsFront(ctx, tex, X, Z, wM, hM, o = {}) {
    const s = gsS(Z), x0 = gsX(X - wM / 2, Z), y0 = gsY(hM, Z);
    gsFogged(ctx, Z, x => { x.drawImage(tex, x0, y0, wM * s, hM * s); if (o.after) o.after(x, s); }, { tint: o.tint, slot: 2 });
}
// ---------------------------------------------------------------- the street surface (tarmac, kerbs, pavements, a zebra)
function gsRoad(ctx, t, o = {}) {
    const zn = GSV.camZ + 1.6, wet = o.wet ?? 0.5, sm = o.smog || 0, kerbL = -6.2, kerbR = 6.2, faceL = -9.6, faceR = 9.6;
    const c = pooled('gsroad', W, H), x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W, H);
    // per scanline (each row is one depth)
    for (let sy = Math.ceil(GSV.vy + 1); sy < H; sy += 2) {
        const Z = GSV.eye * GSV.f / (sy - GSV.vy) + GSV.camZ, xl = gsX(faceL, Z), xkl = gsX(kerbL, Z), xkr = gsX(kerbR, Z), xr = gsX(faceR, Z);
        const tar = mix('#3a3a3c', '#262628', clamp(1 - 10 / Z)); x.fillStyle = col(tar); x.fillRect(xkl, sy, xkr - xkl, 2);
        x.fillStyle = col(mix('#8a8680', '#6a6662', clamp(Z / 60))); x.fillRect(xl, sy, xkl - xl, 2); x.fillRect(xkr, sy, xr - xkr, 2);
    }
    // kerbstones (granite, a lit top and a shadowed face), pavement flags in perspective, gutters, the road's camber shine
    const Zs = [2, 3, 4, 6, 8, 11, 15, 20, 28, 40, 60, 90, 140, 220, 400];
    x.lineCap = 'butt';
    for (const k of [kerbL, kerbR]) { const sd = Math.sign(k);
        x.fillStyle = '#b4aea4'; x.beginPath(); x.moveTo(gsX(k, zn), gsY(0.13, zn)); x.lineTo(gsX(k, 600), gsY(0.13, 600)); x.lineTo(gsX(k + sd * 0.3, 600), gsY(0.13, 600)); x.lineTo(gsX(k + sd * 0.3, zn), gsY(0.13, zn)); x.closePath(); x.fill();
        x.fillStyle = '#5e5a56'; x.beginPath(); x.moveTo(gsX(k, zn), gsY(0.13, zn)); x.lineTo(gsX(k, 600), gsY(0.13, 600)); x.lineTo(gsX(k, 600), gsY(0, 600)); x.lineTo(gsX(k, zn), gsY(0, zn)); x.closePath(); x.fill();
        x.strokeStyle = 'rgba(30,28,26,0.6)'; x.lineWidth = 1.2; for (let z = 1.8; z < 200; z += 0.9) { x.beginPath(); x.moveTo(gsX(k, z), gsY(0.13, z)); x.lineTo(gsX(k + sd * 0.3, z), gsY(0.13, z)); x.stroke(); }
        // the gutter: a darker wet strip
        x.fillStyle = 'rgba(10,10,12,0.35)'; x.beginPath(); x.moveTo(gsX(k, zn), gsY(0, zn)); x.lineTo(gsX(k, 600), gsY(0, 600)); x.lineTo(gsX(k - sd * 0.45, 600), gsY(0, 600)); x.lineTo(gsX(k - sd * 0.45, zn), gsY(0, zn)); x.closePath(); x.fill();
    }
    // pavement flags: lines across (every 0.9 m) and along
    x.strokeStyle = 'rgba(40,38,36,0.45)'; x.lineWidth = 1;
    for (const [a, b] of [[faceL, kerbL - 0.3], [kerbR + 0.3, faceR]]) { for (let z = zn; z < 300; z += 0.9) { x.beginPath(); x.moveTo(gsX(a, z), gsY(0.13, z)); x.lineTo(gsX(b, z), gsY(0.13, z)); x.stroke(); }
        for (let xx = a; xx <= b; xx += 0.9) { x.beginPath(); x.moveTo(gsX(xx, zn), gsY(0.13, zn)); x.lineTo(gsX(xx, 600), gsY(0.13, 600)); x.stroke(); } }
    { const r = rngFrom(5); for (let k = 0; k < 900; k++) { const z = zn + Math.pow(r(), 2) * 60, xx = (r() < 0.5 ? lerp(faceL, kerbL, r()) : lerp(kerbR, faceR, r())), s = gsS(z); x.fillStyle = `rgba(${r() < 0.5 ? '20,18,16' : '230,226,216'},${0.12 + r() * 0.12})`; x.fillRect(gsX(xx, z), gsY(0.13, z), Math.max(1, s * 0.12 * r()), Math.max(1, s * 0.05)); } }
    // the centre line (dashed white), the zebra crossing (black and white stripes, studs), tram-era setts at the edge
    x.fillStyle = 'rgba(232,230,222,0.85)'; for (let z = 3 + Math.max(0, Math.ceil((GSV.camZ - 2) / 6)) * 6; z < 400; z += 6) { const a = z, b = z + 3; x.beginPath(); x.moveTo(gsX(-0.06, a), gsY(0, a)); x.lineTo(gsX(0.06, a), gsY(0, a)); x.lineTo(gsX(0.06, b), gsY(0, b)); x.lineTo(gsX(-0.06, b), gsY(0, b)); x.closePath(); x.fill(); }
    if (o.zebra && o.zebra[1] > GSV.camZ + 1.2) { const zb = o.zebra[1], za = Math.max(o.zebra[0], GSV.camZ + 0.8); for (let k = 0; k < 14; k++) { const xa = kerbL + k * (kerbR - kerbL) / 14 + 0.05, xb = xa + (kerbR - kerbL) / 14 - 0.1; x.fillStyle = k % 2 ? 'rgba(24,24,26,0.95)' : 'rgba(236,234,228,0.92)'; x.beginPath(); x.moveTo(gsX(xa, za), gsY(0.005, za)); x.lineTo(gsX(xb, za), gsY(0.005, za)); x.lineTo(gsX(xb, zb), gsY(0.005, zb)); x.lineTo(gsX(xa, zb), gsY(0.005, zb)); x.closePath(); x.fill(); }
        x.fillStyle = '#d8d4c8'; for (const z of [za - 0.4, zb + 0.4]) for (let xx = kerbL + 0.3; xx < kerbR; xx += 0.5) { ellipse(x, gsX(xx, z), gsY(0, z), gsS(z) * 0.06, gsS(z) * 0.02); x.fill(); } }
    // tarmac texture and the wet sheen (reflections of the sky and lamps are added by the scene)
    { const r = rngFrom(9); for (let k = 0; k < 2600; k++) { const z = zn + Math.pow(r(), 2.2) * 80, xx = lerp(kerbL, kerbR, r()), s = gsS(z); x.fillStyle = `rgba(${r() < 0.5 ? '10,10,12' : '120,120,126'},${0.1 + r() * 0.15})`; x.fillRect(gsX(xx, z), gsY(0, z), Math.max(1, s * 0.08 * r()), Math.max(1, s * 0.02)); }
      for (let k = 0; k < 40; k++) { const z = zn + 0.4 + Math.pow(r(), 1.5) * 40, xx = lerp(kerbL + 0.3, kerbR - 0.3, r()), s = gsS(z), pw = s * (0.4 + r() * 1.6); x.fillStyle = `rgba(150,160,175,${0.12 * wet})`; ellipse(x, gsX(xx, z), gsY(0, z), pw, pw * 0.06 * (GSV.eye * 2 / z + 0.2)); x.fill(); } }
    x.fillStyle = lg(x, 0, GSV.vy, 0, H, [[0, `rgba(170,180,195,${0.25 * wet})`], [0.25, `rgba(170,180,195,${0.08 * wet})`], [1, 'rgba(170,180,195,0)']]); x.fillRect(gsX(kerbL, 3), GSV.vy, gsX(kerbR, 3) - gsX(kerbL, 3), H - GSV.vy);
    // fog by row
    x.globalCompositeOperation = 'source-atop'; for (let sy = Math.ceil(GSV.vy + 1); sy < H; sy += 2) { const Z = GSV.eye * GSV.f / (sy - GSV.vy) + GSV.camZ, a = gsFogA(Z); x.globalAlpha = a; x.fillStyle = GSAIR.col; x.fillRect(0, sy, W, 2); }
    x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(c, 0, 0); ctx.restore();
}
// ---------------------------------------------------------------- the RT double-decker (8.38 x 2.29 x 4.37 m)
const GS_RED = '#b31c1c', GS_CREAM = '#e6d8b4';
function gsBusFrontTex(o = {}) {
    const P = 70; return gsTex('busF' + (o.lamps ? 1 : 0) + (o.route || 11), 2.29 * P, 4.37 * P, (x, w, h) => {
        const r = rngFrom(3);
        // body outline: a rounded dome at the top, the lower deck a little narrower at the skirt
        const body = () => { x.beginPath(); x.moveTo(4, h - 0.32 * P); x.lineTo(2, 0.55 * P); x.quadraticCurveTo(4, 0.06 * P, 0.5 * P, 0.03 * P); x.lineTo(w - 0.5 * P, 0.03 * P); x.quadraticCurveTo(w - 4, 0.06 * P, w - 2, 0.55 * P); x.lineTo(w - 4, h - 0.32 * P); x.closePath(); };
        body(); x.fillStyle = lg(x, 0, 0, w, 0, [[0, shade(GS_RED, 0.25)], [0.4, tint(GS_RED, 0.1)], [1, shade(GS_RED, 0.35)]]); x.fill();
        x.fillStyle = 'rgba(255,255,255,0.12)'; x.beginPath(); x.ellipse(w * 0.45, 0.25 * P, w * 0.38, 0.12 * P, 0, Math.PI, TAU); x.fill();
        // upper deck: two front windows divided by a pillar, rounded corners; passengers' heads behind
        for (const sd of [0, 1]) { const wx = sd ? w * 0.52 : 0.16 * P, ww = w * 0.46 - 0.16 * P, wy = 0.42 * P, wh = 0.78 * P;
            x.fillStyle = lg(x, 0, wy, 0, wy + wh, o.lamps ? [[0, '#e8c888'], [1, '#a07848']] : [[0, '#9aa8b6'], [0.6, '#4a525c'], [1, '#2a2e34']]); x.beginPath(); x.roundRect(wx, wy, ww, wh, 0.12 * P); x.fill();
            for (let k = 0; k < 2; k++) { const hx = wx + ww * (0.3 + k * 0.42), hy = wy + wh * 0.72; x.fillStyle = o.lamps ? 'rgba(60,40,30,0.7)' : 'rgba(20,20,26,0.55)'; ellipse(x, hx, hy, 0.12 * P, 0.15 * P); x.fill(); x.fillRect(hx - 0.2 * P, hy + 0.1 * P, 0.4 * P, 0.3 * P); }
            x.fillStyle = 'rgba(255,255,255,0.2)'; x.beginPath(); x.moveTo(wx + 6, wy + wh * 0.6); x.lineTo(wx + ww * 0.45, wy + 4); x.lineTo(wx + ww * 0.6, wy + 4); x.lineTo(wx + 6, wy + wh); x.closePath(); x.fill();
            x.strokeStyle = '#1a1414'; x.lineWidth = 3; x.beginPath(); x.roundRect(wx, wy, ww, wh, 0.12 * P); x.stroke(); }
        // the cream band between decks, the route number box and the destination blind (lit in fog)
        x.fillStyle = GS_CREAM; x.fillRect(2, 1.3 * P, w - 4, 0.2 * P); x.fillStyle = 'rgba(0,0,0,0.3)'; x.fillRect(2, 1.5 * P, w - 4, 3);
        x.fillStyle = '#121012'; x.fillRect(0.3 * P, 1.58 * P, w - 0.6 * P, 0.62 * P);
        x.fillStyle = o.lamps ? '#fff6dc' : '#e8e4d8'; x.fillRect(0.36 * P, 1.63 * P, w * 0.56, 0.26 * P); x.fillRect(w * 0.62, 1.63 * P, w * 0.3, 0.52 * P);
        x.fillStyle = '#121012'; x.font = `800 ${Math.round(0.2 * P)}px Inter`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(o.dest || 'VICTORIA', 0.36 * P + w * 0.28, 1.765 * P);
        x.font = `900 ${Math.round(0.42 * P)}px Inter`; x.fillText(String(o.route || 11), w * 0.77, 1.9 * P);
        x.font = `700 ${Math.round(0.1 * P)}px Inter`; x.fillText('WHITEHALL · VICTORIA STN', 0.36 * P + w * 0.28, 2.02 * P);
        // lower deck: the nearside bulkhead window (left), the radiator in the middle, the driver's cab (right)
        x.fillStyle = lg(x, 0, 2.35 * P, 0, 3.2 * P, [[0, '#8a98a6'], [1, '#2a2e34']]); x.beginPath(); x.roundRect(0.14 * P, 2.35 * P, w * 0.34, 0.72 * P, 6); x.fill(); x.strokeStyle = '#1a1414'; x.lineWidth = 3; x.stroke();
        x.fillStyle = lg(x, 0, 2.3 * P, 0, 3.1 * P, [[0, o.lamps ? '#c8b088' : '#a8b6c4'], [1, '#2a3038']]); x.beginPath(); x.roundRect(w * 0.58, 2.28 * P, w * 0.38, 0.8 * P, 6); x.fill(); x.stroke();
        x.fillStyle = 'rgba(20,20,26,0.65)'; ellipse(x, w * 0.76, 2.82 * P, 0.14 * P, 0.17 * P); x.fill(); x.fillRect(w * 0.66, 2.95 * P, w * 0.22, 0.2 * P);   // the driver
        // the radiator: chrome shell, the vertical slats, the AEC triangle
        const rx = w * 0.38, rw = w * 0.2, ry = 2.75 * P, rh = 1.05 * P;
        x.fillStyle = lg(x, rx, 0, rx + rw, 0, [[0, '#5a5e66'], [0.4, '#e8ecf0'], [1, '#4a4e56']]); x.beginPath(); x.roundRect(rx, ry, rw, rh, 8); x.fill();
        x.fillStyle = '#141418'; x.fillRect(rx + 6, ry + 10, rw - 12, rh - 20); x.strokeStyle = '#6a6e76'; x.lineWidth = 2; for (let k = 1; k < 9; k++) { x.beginPath(); x.moveTo(rx + 6 + k * (rw - 12) / 9, ry + 10); x.lineTo(rx + 6 + k * (rw - 12) / 9, ry + rh - 10); x.stroke(); }
        x.fillStyle = '#c8202c'; x.beginPath(); x.moveTo(rx + rw / 2, ry + 0.16 * P); x.lineTo(rx + rw / 2 + 0.08 * P, ry + 0.02 * P); x.lineTo(rx + rw / 2 - 0.08 * P, ry + 0.02 * P); x.closePath(); x.fill();
        // headlamps (round, chrome rims), sidelights, the mudguards; the number plate
        for (const hx of [w * 0.17, w * 0.83]) { x.fillStyle = '#7a7e86'; ellipse(x, hx, 3.55 * P, 0.16 * P, 0.16 * P); x.fill(); x.fillStyle = o.lamps ? '#fffbe8' : lg(x, hx - 10, 3.45 * P, hx + 10, 3.65 * P, [[0, '#f0f4f8'], [1, '#6a7480']]); ellipse(x, hx, 3.55 * P, 0.12 * P, 0.12 * P); x.fill(); }
        x.fillStyle = '#121012'; x.fillRect(2, h - 0.5 * P, w * 0.3, 0.2 * P); x.fillRect(w * 0.7, h - 0.5 * P, w * 0.3 - 2, 0.2 * P);
        x.fillStyle = '#121012'; x.fillRect(w * 0.36, h - 0.62 * P, w * 0.28, 0.2 * P); x.fillStyle = '#e8e4d8'; x.font = `800 ${Math.round(0.12 * P)}px Inter`; x.fillText('JXC 214', w * 0.5, h - 0.52 * P);
        // the black skirt and the wheels under it
        x.fillStyle = '#141212'; x.fillRect(0, h - 0.32 * P, w, 0.32 * P); for (const wx of [0.06 * P, w - 0.4 * P]) { x.fillStyle = '#0a0a0a'; x.fillRect(wx, h - 0.36 * P, 0.34 * P, 0.36 * P); }
        ttGrime(x, 0, 0, w, h, 0.35, 5, 0.4); x.fillStyle = 'rgba(30,20,16,0.25)'; x.fillRect(0, h * 0.75, w, h * 0.25);
        x.globalCompositeOperation = 'destination-in'; x.fillStyle = '#000'; body(); x.rect(0, h - 0.4 * P, w, 0.4 * P); x.fill(); x.globalCompositeOperation = 'source-over';
    });
}
function gsBusSideTex(o = {}) {
    const P = 70; return gsTex('busS' + (o.lamps ? 1 : 0), 8.38 * P, 4.37 * P, (x, w, h) => {
        const r = rngFrom(7);
        const body = () => { x.beginPath(); x.moveTo(0.3 * P, h - 0.32 * P); x.lineTo(0.06 * P, 0.6 * P); x.quadraticCurveTo(0.1 * P, 0.04 * P, 0.7 * P, 0.03 * P); x.lineTo(w - 0.7 * P, 0.03 * P); x.quadraticCurveTo(w - 0.1 * P, 0.04 * P, w - 0.06 * P, 0.6 * P); x.lineTo(w - 0.2 * P, h - 0.32 * P); x.closePath(); };
        body(); x.fillStyle = lg(x, 0, 0, 0, h, [[0, tint(GS_RED, 0.06)], [0.5, GS_RED], [1, shade(GS_RED, 0.3)]]); x.fill();
        // upper and lower deck windows (5 bays each), the cream band, the between-decks advert, the fleetname
        for (const [wy, wh, n] of [[0.42, 0.78, 6], [2.3, 0.86, 5]]) for (let i = 0; i < n; i++) { const wx = 0.5 * P + i * (w - 1.2 * P) / n, ww = (w - 1.2 * P) / n - 0.16 * P;
            x.fillStyle = lg(x, 0, wy * P, 0, (wy + wh) * P, o.lamps ? [[0, '#f0d090'], [1, '#a87840']] : [[0, '#a6b2c0'], [0.6, '#48505a'], [1, '#262a30']]); x.beginPath(); x.roundRect(wx, wy * P, ww, wh * P, 0.1 * P); x.fill();
            if (r() < 0.7) { x.fillStyle = o.lamps ? 'rgba(70,46,30,0.75)' : 'rgba(20,20,26,0.5)'; const hx = wx + ww * (0.3 + r() * 0.4), hy = (wy + wh * 0.62) * P; ellipse(x, hx, hy, 0.12 * P, 0.15 * P); x.fill(); x.fillRect(hx - 0.2 * P, hy + 0.1 * P, 0.4 * P, 0.3 * P); if (r() < 0.4) { x.fillStyle = ['#2a2a30', '#4a3a2a', '#3a4a5a'][Math.floor(r() * 3)]; x.fillRect(hx - 0.14 * P, hy - 0.2 * P, 0.28 * P, 0.08 * P); } }
            x.fillStyle = 'rgba(255,255,255,0.16)'; x.beginPath(); x.moveTo(wx + 4, (wy + wh * 0.6) * P); x.lineTo(wx + ww * 0.45, wy * P + 4); x.lineTo(wx + ww * 0.6, wy * P + 4); x.lineTo(wx + 4, (wy + wh) * P); x.closePath(); x.fill();
            x.strokeStyle = '#1a1414'; x.lineWidth = 3; x.beginPath(); x.roundRect(wx, wy * P, ww, wh * P, 0.1 * P); x.stroke(); }
        x.fillStyle = GS_CREAM; x.fillRect(0.1 * P, 1.3 * P, w - 0.2 * P, 0.2 * P); x.fillStyle = 'rgba(0,0,0,0.3)'; x.fillRect(0.1 * P, 1.5 * P, w - 0.2 * P, 3);
        x.fillStyle = '#efe6cc'; x.fillRect(1.2 * P, 1.62 * P, w - 2.4 * P, 0.5 * P); x.strokeStyle = '#6a2a1a'; x.lineWidth = 3; x.strokeRect(1.2 * P, 1.62 * P, w - 2.4 * P, 0.5 * P);
        x.fillStyle = '#7a1c14'; x.font = `800 ${Math.round(0.3 * P)}px Cinzel`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText("DAWSON'S TEA · ALWAYS REFRESHING", w / 2, 1.88 * P);
        x.fillStyle = '#d8b050'; x.font = `700 ${Math.round(0.15 * P)}px Inter`; x.fillText('LONDON  TRANSPORT', w * 0.42, 3.45 * P);
        // wheel arches and wheels (hub caps), the black skirt
        for (const wxc of [1.3, 6.5]) { const cx = wxc * P, cy = h - 0.5 * P; x.fillStyle = '#100e0e'; x.beginPath(); x.arc(cx, cy, 0.62 * P, Math.PI, 0); x.lineTo(cx + 0.62 * P, h); x.lineTo(cx - 0.62 * P, h); x.closePath(); x.fill();
            x.fillStyle = '#1a1a1c'; ellipse(x, cx, cy, 0.5 * P, 0.5 * P); x.fill(); x.fillStyle = '#8a1a1a'; ellipse(x, cx, cy, 0.3 * P, 0.3 * P); x.fill(); x.fillStyle = '#c8ccd2'; ellipse(x, cx, cy, 0.12 * P, 0.12 * P); x.fill(); }
        x.fillStyle = '#141212'; x.fillRect(0.3 * P, h - 0.32 * P, w - 0.5 * P, 0.1 * P);
        ttGrime(x, 0, 0, w, h, 0.3, 6, 0.5); x.fillStyle = lg(x, 0, h * 0.7, 0, h, [[0, 'rgba(30,20,16,0)'], [1, 'rgba(30,20,16,0.4)']]); x.fillRect(0, h * 0.7, w, h * 0.3);
        x.globalCompositeOperation = 'destination-in'; x.fillStyle = '#000'; body(); x.rect(0, h - 0.45 * P, w, 0.45 * P); x.fill(); x.globalCompositeOperation = 'source-over';
    });
}
// the bus: front face at depth zf, its left side (as we see it) at X = xL; width 2.29
function gsBus(ctx, t, xL, zf, o = {}) {
    const front = gsBusFrontTex(o), side = gsBusSideTex(o);
    gsFacadeQuad(ctx, side, xL, zf, zf + 8.38, 4.37, { flip: true });
    gsFront(ctx, front, xL + 1.145, zf, 2.29, 4.37);
}
// a street-parallel quad (any height) laid in strips; texture u from z0 to z1
function gsFacadeQuad(ctx, tex, Xf, z0, z1, hM, o = {}) {
    const xs0 = gsX(Xf, z0), xs1 = gsX(Xf, z1), cols = [];
    const lo = Math.max(-40, Math.min(xs0, xs1)), hi = Math.min(W + 40, Math.max(xs0, xs1)); if (hi - lo < 0.5) return;
    gsFogged(ctx, cols, x => { const step = 1.5; for (let sx = lo; sx < hi; sx += step) {
        const za = (Xf - GSV.camX) * GSV.f / (sx - GSV.vx) + GSV.camZ, zb = (Xf - GSV.camX) * GSV.f / (sx + step - GSV.vx) + GSV.camZ;
        let u0 = clamp((za - z0) / (z1 - z0)), u1 = clamp((zb - z0) / (z1 - z0)); if (o.flip) { u0 = 1 - u0; u1 = 1 - u1; }
        const zm = (za + zb) / 2, y0 = gsY(hM + (o.base || 0), zm), y1 = gsY(o.base || 0, zm);
        x.drawImage(tex, Math.min(u0, u1) * tex.width, 0, Math.max(1, Math.abs(u1 - u0) * tex.width), tex.height, sx, y0, step + 0.6, y1 - y0); cols.push([sx, sx + step, zm]); } }, { slot: 3, tint: o.tint });
}
// ---------------------------------------------------------------- the Austin FX3 taxi (4.4 x 1.7 x 1.75), seen from behind-left, parked
function gsTaxiSideTex() {
    const P = 70; return gsTex('taxiS', 4.4 * P, 1.75 * P, (x, w, h) => {
        const k = '#0e0e10', body = () => { x.beginPath(); x.moveTo(0.1 * P, h - 0.25 * P); x.quadraticCurveTo(0, h * 0.55, 0.35 * P, h * 0.5); x.lineTo(1.0 * P, h * 0.47); x.quadraticCurveTo(1.25 * P, 0.05 * P, 1.7 * P, 0.04 * P); x.lineTo(3.2 * P, 0.04 * P); x.quadraticCurveTo(3.55 * P, 0.06 * P, 3.7 * P, 0.55 * P); x.quadraticCurveTo(4.38 * P, 0.62 * P, 4.36 * P, h - 0.3 * P); x.lineTo(4.3 * P, h - 0.2 * P); x.lineTo(0.12 * P, h - 0.2 * P); x.closePath(); };
        body(); x.fillStyle = lg(x, 0, 0, 0, h, [[0, '#3a3c42'], [0.45, k], [0.55, '#2a2c30'], [1, '#050506']]); x.fill();
        x.fillStyle = 'rgba(200,210,225,0.22)'; x.fillRect(0.4 * P, h * 0.52, 3.8 * P, 4);   // the shoulder line catching the sky
        x.fillStyle = lg(x, 0, 0.12 * P, 0, 0.6 * P, [[0, '#9aa6b4'], [1, '#2a2e34']]); x.beginPath(); x.moveTo(1.35 * P, 0.6 * P); x.quadraticCurveTo(1.5 * P, 0.14 * P, 1.8 * P, 0.12 * P); x.lineTo(2.45 * P, 0.12 * P); x.lineTo(2.45 * P, 0.6 * P); x.closePath(); x.fill(); x.beginPath(); x.moveTo(2.55 * P, 0.12 * P); x.lineTo(3.15 * P, 0.12 * P); x.quadraticCurveTo(3.4 * P, 0.16 * P, 3.5 * P, 0.6 * P); x.lineTo(2.55 * P, 0.6 * P); x.closePath(); x.fill();
        x.strokeStyle = '#2a2a2e'; x.lineWidth = 2; for (const dx of [1.4, 2.5, 3.55]) { x.beginPath(); x.moveTo(dx * P, 0.6 * P); x.lineTo(dx * P, h - 0.3 * P); x.stroke(); }
        x.fillStyle = '#c8ccd2'; x.fillRect(2.3 * P, 0.78 * P, 0.14 * P, 0.04 * P); x.fillRect(3.4 * P, 0.78 * P, 0.14 * P, 0.04 * P);
        x.fillStyle = '#0a0a0c'; x.fillRect(1.2 * P, h - 0.42 * P, 2.6 * P, 0.14 * P); x.fillStyle = 'rgba(200,200,210,0.2)'; x.fillRect(1.2 * P, h - 0.42 * P, 2.6 * P, 2);   // the running board
        for (const cx of [0.75 * P, 3.75 * P]) { x.fillStyle = '#060606'; ellipse(x, cx, h - 0.32 * P, 0.34 * P, 0.34 * P); x.fill(); x.fillStyle = '#c0c4ca'; ellipse(x, cx, h - 0.32 * P, 0.16 * P, 0.16 * P); x.fill(); x.fillStyle = '#2a2a2e'; ellipse(x, cx, h - 0.32 * P, 0.07 * P, 0.07 * P); x.fill(); }
        x.fillStyle = '#e8c060'; x.fillRect(3.25 * P, 0.0, 0.3 * P, 0.1 * P); x.fillStyle = '#141414'; x.font = `800 ${Math.round(0.06 * P)}px Inter`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('TAXI', 3.4 * P, 0.05 * P);
        x.globalCompositeOperation = 'destination-in'; x.fillStyle = '#000'; body(); x.fill(); x.globalCompositeOperation = 'source-over';
    });
}
function gsTaxiRearTex() {
    const P = 70; return gsTex('taxiR', 1.7 * P, 1.75 * P, (x, w, h) => {
        const body = () => { x.beginPath(); x.moveTo(0.04 * P, h - 0.2 * P); x.quadraticCurveTo(0, 0.6 * P, 0.25 * P, 0.4 * P); x.quadraticCurveTo(0.35 * P, 0.04 * P, w / 2, 0.03 * P); x.quadraticCurveTo(w - 0.35 * P, 0.04 * P, w - 0.25 * P, 0.4 * P); x.quadraticCurveTo(w, 0.6 * P, w - 0.04 * P, h - 0.2 * P); x.closePath(); };
        body(); x.fillStyle = lg(x, 0, 0, w, 0, [[0, '#050506'], [0.45, '#2e3036'], [1, '#050506']]); x.fill();
        x.fillStyle = lg(x, 0, 0.12 * P, 0, 0.45 * P, [[0, '#9aa6b4'], [1, '#2a2e34']]); x.beginPath(); x.roundRect(w * 0.3, 0.14 * P, w * 0.4, 0.3 * P, 10); x.fill();
        x.fillStyle = '#0a0a0c'; x.fillRect(w * 0.28, 1.0 * P, w * 0.44, 0.18 * P); x.fillStyle = '#e8e4d8'; x.font = `800 ${Math.round(0.09 * P)}px Inter`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('LXH 908', w / 2, 1.09 * P);
        for (const sd of [0.12, 0.88]) { x.fillStyle = '#5a0808'; ellipse(x, w * sd, 0.9 * P, 0.07 * P, 0.07 * P); x.fill(); x.fillStyle = '#d02020'; ellipse(x, w * sd, 0.9 * P, 0.05 * P, 0.05 * P); x.fill(); }
        x.fillStyle = '#c0c4ca'; x.fillRect(0.02 * P, h - 0.36 * P, w - 0.04 * P, 0.06 * P);
        x.fillStyle = '#060606'; x.fillRect(0.06 * P, h - 0.3 * P, 0.28 * P, 0.3 * P); x.fillRect(w - 0.34 * P, h - 0.3 * P, 0.28 * P, 0.3 * P);
        x.globalCompositeOperation = 'destination-in'; x.fillStyle = '#000'; body(); x.rect(0, h - 0.3 * P, w, 0.3 * P); x.fill(); x.globalCompositeOperation = 'source-over';
    });
}
function gsTaxi(ctx, xR, zb) {   // right side at X = xR, rear face at depth zb, the car extends away to zb + 4.4
    gsFacadeQuad(ctx, gsTaxiSideTex(), xR, zb, zb + 4.4, 1.75, { flip: false });
    gsFront(ctx, gsTaxiRearTex(), xR - 0.85, zb, 1.7, 1.75);
}
// ---------------------------------------------------------------- the K6 telephone kiosk (0.91 x 0.91 x 2.51), the lamp column, Belisha beacons
function gsK6Tex(lit) {
    const P = 90; return gsTex('k6' + (lit ? 1 : 0), 0.91 * P, 2.51 * P, (x, w, h) => {
        const red = '#b81c1c';
        x.fillStyle = lg(x, 0, 0, w, 0, [[0, shade(red, 0.25)], [0.5, tint(red, 0.08)], [1, shade(red, 0.3)]]);
        x.beginPath(); x.moveTo(0, h); x.lineTo(0, 0.32 * P); x.quadraticCurveTo(w / 2, 0.04 * P, w, 0.32 * P); x.lineTo(w, h); x.closePath(); x.fill();
        x.fillStyle = shade(red, 0.35); x.fillRect(0, 0.3 * P, w, 0.06 * P);
        // the crown (embossed, unpainted gold-ish in relief) and the TELEPHONE fascia (lit)
        x.fillStyle = '#e0c060'; x.beginPath(); x.arc(w / 2, 0.22 * P, 0.07 * P, Math.PI, 0); x.fill(); x.fillRect(w / 2 - 0.07 * P, 0.21 * P, 0.14 * P, 0.03 * P);
        x.fillStyle = lit ? '#fff4d8' : '#e8e4d8'; x.fillRect(0.08 * P, 0.4 * P, w - 0.16 * P, 0.13 * P); x.fillStyle = '#141414'; x.font = `800 ${Math.round(0.085 * P)}px Inter`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('TELEPHONE', w / 2, 0.468 * P);
        // the door: 8 rows of 3 panes, a brass handle
        const gx = 0.12 * P, gy = 0.62 * P, gw = w - 0.24 * P, gh = 1.62 * P;
        x.fillStyle = lit ? lg(x, 0, gy, 0, gy + gh, [[0, '#f8e2a8'], [1, '#c89858']]) : lg(x, 0, gy, 0, gy + gh, [[0, '#a8b4c0'], [1, '#3a4048']]); x.fillRect(gx, gy, gw, gh);
        x.fillStyle = 'rgba(20,20,24,0.55)'; x.fillRect(gx + gw * 0.55, gy + gh * 0.18, gw * 0.3, gh * 0.25);   // the telephone and its box inside
        x.strokeStyle = red; x.lineWidth = 0.05 * P; for (let k = 1; k < 3; k++) { x.beginPath(); x.moveTo(gx + gw * k / 3, gy); x.lineTo(gx + gw * k / 3, gy + gh); x.stroke(); } x.lineWidth = 0.035 * P; for (let k = 1; k < 8; k++) { x.beginPath(); x.moveTo(gx, gy + gh * k / 8); x.lineTo(gx + gw, gy + gh * k / 8); x.stroke(); }
        x.strokeStyle = shade(red, 0.4); x.lineWidth = 0.06 * P; x.strokeRect(gx, gy, gw, gh);
        x.fillStyle = 'rgba(255,255,255,0.15)'; x.beginPath(); x.moveTo(gx, gy + gh * 0.3); x.lineTo(gx + gw * 0.7, gy); x.lineTo(gx + gw, gy); x.lineTo(gx, gy + gh * 0.55); x.closePath(); x.fill();
        x.fillStyle = '#c8a050'; x.fillRect(w - 0.2 * P, gy + gh * 0.5, 0.05 * P, 0.16 * P);
        x.fillStyle = shade(red, 0.4); x.fillRect(0, h - 0.18 * P, w, 0.18 * P); x.fillStyle = '#3a3a3a'; x.fillRect(-2, h - 0.06 * P, w + 4, 0.06 * P);
        x.globalCompositeOperation = 'source-atop'; ttGrime(x, 0, 0, w, h, 0.25, 4, 0.3); x.globalCompositeOperation = 'source-over';
    });
}
function gsK6(ctx, X, Z, o = {}) {   // a box with its front facing the street (X side) and its near end facing us
    const tex = gsK6Tex(o.lit);
    gsFacadeQuad(ctx, tex, X + (X < GSV.camX ? 0.455 : -0.455), Z - 0.455, Z + 0.455, 2.51, { flip: X > GSV.camX, tint: 'rgba(0,0,0,0.18)' });
    gsFront(ctx, tex, X, Z - 0.455, 0.91, 2.51);
}
function gsLampPost(ctx, t, X, Z, o = {}) {   // a 1950s concrete column with a swan neck and a lantern, its arm over the road
    const s = gsS(Z), x = gsX(X, Z), y = gsY(0, Z), arm = (X < GSV.camX + 0 ? 1 : -1) * (o.armDir ?? 1);
    gsFogged(ctx, Z, c => { c.save(); c.translate(x, y); c.scale(s, s);
        c.fillStyle = lg(c, -0.12, 0, 0.12, 0, [[0, '#4a4a48'], [0.4, '#a8a6a0'], [1, '#3a3a38']]); c.beginPath(); c.moveTo(-0.14, 0); c.lineTo(-0.09, -6.6); c.lineTo(0.09, -6.6); c.lineTo(0.14, 0); c.closePath(); c.fill();
        c.fillStyle = '#5a5a58'; c.fillRect(-0.18, -1.0, 0.36, 1.0); c.fillStyle = '#e8e4d8'; c.fillRect(-0.16, -0.9, 0.32, 0.12);   // the base door, a white band (wartime blackout markings left on)
        c.strokeStyle = '#6a6a66'; c.lineWidth = 0.09; c.beginPath(); c.moveTo(0, -6.5); c.quadraticCurveTo(0, -7.6, arm * 1.0, -7.5); c.stroke();
        c.fillStyle = '#2a2a2a'; c.beginPath(); c.moveTo(arm * 0.7, -7.55); c.lineTo(arm * 1.4, -7.55); c.lineTo(arm * 1.3, -7.3); c.lineTo(arm * 0.8, -7.3); c.closePath(); c.fill();
        c.fillStyle = o.on ? '#fff2c8' : 'rgba(220,226,232,0.8)'; c.beginPath(); c.moveTo(arm * 0.8, -7.3); c.lineTo(arm * 1.3, -7.3); c.lineTo(arm * 1.15, -7.12); c.lineTo(arm * 0.95, -7.12); c.closePath(); c.fill();
        c.restore(); }, { slot: 4 });
    return [x + arm * 1.05 * s, gsY(7.2, Z)];   // the lamp's position for halos
}
function gsBelisha(ctx, t, X, Z, on) {   // a black-and-white striped pole with an amber globe (flashing)
    const s = gsS(Z), x = gsX(X, Z), y = gsY(0, Z);
    gsFogged(ctx, Z, c => { c.save(); c.translate(x, y); c.scale(s, s);
        for (let k = 0; k < 8; k++) { c.fillStyle = k % 2 ? '#141414' : '#ecebe6'; c.fillRect(-0.05, -0.3 * (k + 1), 0.1, 0.3); }
        c.fillStyle = on ? '#ffb030' : '#d8862a'; ellipse(c, 0, -2.6, 0.17, 0.17); c.fill(); c.fillStyle = 'rgba(255,255,255,0.5)'; ellipse(c, -0.05, -2.66, 0.05, 0.04); c.fill(); c.restore(); }, { slot: 4 });
    return [x, y - 2.6 * s];
}
// ---------------------------------------------------------------- the Elizabeth Tower (Big Ben) and the Palace roofline, far away
function gsBigBenTex() {
    const P = 10; return gsTex('bigben', 18 * P, 98 * P, (x, w, h) => {
        const stone = '#b8a47a', sd = '#7a6a4c', cx = w / 2, sh = (a, b, c) => lg(x, cx - a, 0, cx + a, 0, [[0, shade(stone, 0.35)], [0.55, tint(stone, 0.1)], [1, shade(stone, 0.45)]]);
        // shaft (12 m square) with vertical gothic panelling
        const sw = 12 * P / 2; x.fillStyle = sh(sw); x.fillRect(cx - sw, 40 * P, sw * 2, h - 40 * P);
        x.strokeStyle = col(sd, 0.6); x.lineWidth = 1; for (let k = -5; k <= 5; k++) { x.beginPath(); x.moveTo(cx + k * sw / 5.5, 42 * P); x.lineTo(cx + k * sw / 5.5, h); x.stroke(); } for (let yy = 44 * P; yy < h; yy += 3.2 * P) { x.beginPath(); x.moveTo(cx - sw, yy); x.lineTo(cx + sw, yy); x.stroke(); }
        // the clock stage: slightly wider, the dial (7 m), gilded surround
        const cs = 7.4 * P; x.fillStyle = sh(cs); x.fillRect(cx - cs, 26 * P, cs * 2, 15 * P);
        x.fillStyle = '#c8a050'; x.fillRect(cx - cs + 3, 27 * P, cs * 2 - 6, 13 * P); x.fillStyle = '#efe8d4'; ellipse(x, cx, 33.4 * P, 3.4 * P, 3.4 * P); x.fill();
        x.strokeStyle = '#1a1410'; x.lineWidth = 1.5; ellipse(x, cx, 33.4 * P, 3.4 * P, 3.4 * P); x.stroke(); for (let k = 0; k < 12; k++) { const a = k / 12 * TAU; x.beginPath(); x.moveTo(cx + Math.cos(a) * 2.8 * P, 33.4 * P + Math.sin(a) * 2.8 * P); x.lineTo(cx + Math.cos(a) * 3.3 * P, 33.4 * P + Math.sin(a) * 3.3 * P); x.stroke(); }
        x.lineWidth = 2.5; x.beginPath(); x.moveTo(cx, 33.4 * P); x.lineTo(cx + 1.2 * P, 32.0 * P); x.moveTo(cx, 33.4 * P); x.lineTo(cx - 0.4 * P, 30.6 * P); x.stroke();   // ~ 8:55
        // the belfry (open arches), the gabled lantern stage, the spire with pinnacles
        x.fillStyle = sh(cs * 0.95); x.fillRect(cx - cs * 0.95, 19 * P, cs * 1.9, 7 * P); x.fillStyle = '#2a2418'; for (let k = 0; k < 4; k++) { x.beginPath(); x.moveTo(cx - cs * 0.8 + k * cs * 0.42, 25.5 * P); x.lineTo(cx - cs * 0.8 + k * cs * 0.42, 21.5 * P); x.arc(cx - cs * 0.8 + k * cs * 0.42 + cs * 0.15, 21.5 * P, cs * 0.15, Math.PI, 0); x.lineTo(cx - cs * 0.8 + k * cs * 0.42 + cs * 0.3, 25.5 * P); x.closePath(); x.fill(); }
        x.fillStyle = sh(cs * 0.8); x.beginPath(); x.moveTo(cx - cs * 0.95, 19 * P); x.lineTo(cx - cs * 0.6, 12 * P); x.lineTo(cx + cs * 0.6, 12 * P); x.lineTo(cx + cs * 0.95, 19 * P); x.closePath(); x.fill();
        x.fillStyle = '#5a5a5e'; x.beginPath(); x.moveTo(cx - cs * 0.55, 12.2 * P); x.lineTo(cx, 0.4 * P); x.lineTo(cx + cs * 0.55, 12.2 * P); x.closePath(); x.fill();
        x.fillStyle = 'rgba(255,240,200,0.25)'; x.beginPath(); x.moveTo(cx - cs * 0.1, 12.2 * P); x.lineTo(cx, 0.4 * P); x.lineTo(cx + cs * 0.2, 12.2 * P); x.closePath(); x.fill();
        for (const sx_ of [-1, 1]) { x.fillStyle = sh(1); x.beginPath(); x.moveTo(cx + sx_ * cs * 0.98, 26 * P); x.lineTo(cx + sx_ * cs * 0.92, 17 * P); x.lineTo(cx + sx_ * cs * 0.86, 26 * P); x.closePath(); x.fill(); }
        x.strokeStyle = '#c8a050'; x.lineWidth = 2; x.beginPath(); x.moveTo(cx, 0.4 * P); x.lineTo(cx, -0.5); x.stroke();
        x.globalCompositeOperation = 'source-atop'; ttGrime(x, 0, 0, w, h, 0.5, 3, 0.2); x.globalCompositeOperation = 'source-over';
    });
}
function gsPalaceTex() {
    const P = 10; return gsTex('palace', 160 * P, 30 * P, (x, w, h) => {
        const stone = '#b0a07c'; x.fillStyle = lg(x, 0, 0, 0, h, [[0, tint(stone, 0.05)], [1, shade(stone, 0.3)]]); x.fillRect(0, 8 * P, w, h - 8 * P);
        x.fillStyle = shade(stone, 0.2); for (let k = 0; k < w / (4 * P); k++) { x.fillRect(k * 4 * P, 4 * P + (k % 3) * P, 1.2 * P, 6 * P); x.beginPath(); x.moveTo(k * 4 * P - 0.3 * P, 4 * P + (k % 3) * P); x.lineTo(k * 4 * P + 0.6 * P, 1.5 * P + (k % 3) * P); x.lineTo(k * 4 * P + 1.5 * P, 4 * P + (k % 3) * P); x.closePath(); x.fill(); }
        x.fillStyle = 'rgba(40,34,26,0.55)'; for (let yy = 11; yy < 28; yy += 5) for (let k = 0; k < w / (2.4 * P); k++) x.fillRect(k * 2.4 * P + 0.6 * P, yy * P, 0.9 * P, 2.6 * P);
        ttGrime(x, 0, 0, w, h, 0.5, 8, 0.2);
    });
}
// bare plane trees (Parliament Square), far
function gsTree(ctx, X, Z, hM, seed) {
    const s = gsS(Z), x0 = gsX(X, Z), y0 = gsY(0, Z), r = rngFrom(seed);
    gsFogged(ctx, Z, c => { c.save(); c.translate(x0, y0); c.scale(s, s); c.strokeStyle = '#2e2a26'; c.lineCap = 'round';
        const br = (x, y, a, L, w, d) => { const x2 = x + Math.cos(a) * L, y2 = y + Math.sin(a) * L; c.lineWidth = w; c.beginPath(); c.moveTo(x, y); c.lineTo(x2, y2); c.stroke(); if (d > 0) for (let k = 0; k < 2 + (r() < 0.4); k++) br(x2, y2, a + (r() - 0.5) * 1.2, L * (0.62 + r() * 0.15), w * 0.62, d - 1); };
        br(0, 0, -Math.PI / 2, hM * 0.35, hM * 0.035, 6); c.restore(); }, { slot: 4 });
}
// ---------------------------------------------------------------- people in the street (house figures, 1952 dress)
function gsWalker(ctx, t, P, X, Z, o = {}) {
    const s = gsS(Z) * 1.74 / 990;   // a figure is ~990 units tall at s = 1
    const ph = (t + (o.ph || 0)) * (o.cad ?? 0.95), sw_ = Math.sin(ph * TAU), tw = o.turn ?? 0.35, so = 0.42 * 128 * clamp(0.5 + 1.2 * tw, 0.5, 1.05);
    // arms hang from their own shoulders and swing opposite the legs (the rig's default converges the hands in front)
    const hN = P.bag ? [so + 30, 300] : [so - 10 - sw_ * 80, 372 - Math.abs(sw_) * 22], hF = [-so + 4 + sw_ * 70, 368 - Math.abs(sw_) * 20];
    const pose = Object.assign(ttWalkPose(t + (o.ph || 0), { cad: o.cad ?? 0.95, step: P.female ? 150 : 175, hy: -14, handN: hN, handF: hF, over: { headY: 16, bag: !!P.bag, curlN: P.bag ? 0.9 : 0.45, curlF: 0.5 } }), o.pose || {});
    if (o.dir) pose.dir = o.dir; if (o.turn != null) pose.turn = o.turn;
    gsFogged(ctx, Z, c => { contactShadow(c, gsX(X, Z), gsY(0, Z), 0.5 * gsS(Z), 0.35); ttFigure(c, gsX(X, Z), gsY(0, Z), s, P, pose, o.Lt || GS_LT_STREET, t); if (o.after) o.after(c, s); }, { slot: 5 });
}
const GS_LT_STREET = { x: 0.45, key: '#f4ecdc', amb: '#3a4050', rim: '#dfe8f4', rimK: 0.6, k: 1 };
// ---------------------------------------------------------------- the street, assembled
// o.smog 0..1. Layout (camera in the near-side lane, looking down the street towards Parliament Square):
//   left  (X -9.6): a long terrace near -> far     right (X +9.6): another terrace
//   a zebra crossing at Z 5.2 - 8.2 with Belisha beacons; the RT bus waiting behind it on the right; a taxi
//   parked on the left; a K6 kiosk; lamp columns along both kerbs; Big Ben at the end
const GS_LEFT = [
    { z: 5, len: 9.5, B: { w: 9.5, h: 19.5, kind: 'brick', brick: '#7a3e2a', shop: { kind: 'tobacco', sign: 'H. WILKINS · TOBACCONIST', col: '#2a1e3a', awning: '#6a2a2a' }, seed: 11, floors: 4 } },
    { z: 14.5, len: 11, B: { w: 11, h: 17, kind: 'pub', brick: '#6e3626', shop: { sign: 'THE RED LION', col: '#1e3a2a' }, seed: 12, floors: 3 } },
    { z: 25.5, len: 8.5, B: { w: 8.5, h: 21, kind: 'stucco', paint: '#d6caa8', shop: { kind: 'chemist', sign: 'BOOTH · CHEMIST', col: '#1e2e4a', lit: true }, seed: 13, floors: 4 } },
    { z: 34, len: 12, B: { w: 12, h: 24, kind: 'bank', seed: 14, floors: 5, shop: { sign: 'LONDON & COUNTIES BANK' } } },
    { z: 46, len: 9, B: { w: 9, h: 18, kind: 'brick', brick: '#844430', shop: { kind: 'grocer', sign: 'J. COOPER & SON · GROCERS', col: '#3a2a1a', awning: '#2a4a3a' }, seed: 15 } },
    { z: 55, len: 10, B: { w: 10, h: 20, kind: 'stucco', paint: '#cfc2a2', shop: { kind: 'news', sign: 'NEWSAGENT', col: '#3a1a1a' }, seed: 16 } },
    { z: 65, len: 14, B: { w: 14, h: 23, kind: 'stone', seed: 17, shop: { kind: 'hardware', sign: 'GOVERNMENT OFFICES', col: '#2a2a2a' } } },
    { z: 79, len: 11, B: { w: 11, h: 19, kind: 'brick', brick: '#7a4230', shop: { kind: 'bakery', sign: 'BAKER', col: '#4a2a1a' }, seed: 18 } },
    { z: 90, len: 16, B: { w: 16, h: 25, kind: 'stone', seed: 19, shop: { kind: 'hardware', sign: 'MINISTRY', col: '#222' } } },
    { z: 106, len: 30, B: { w: 30, h: 22, kind: 'stone', seed: 20 } }, { z: 136, len: 34, B: { w: 34, h: 24, kind: 'stone', seed: 21 } }, { z: 170, len: 40, B: { w: 40, h: 22, kind: 'stone', seed: 22 } }, { z: 210, len: 30, B: { w: 30, h: 20, kind: 'stone', seed: 23 } },
];
const GS_RIGHT = [
    { z: 14, len: 10, B: { w: 10, h: 18, kind: 'stucco', paint: '#d2c6a6', shop: { kind: 'tea', sign: 'TEA ROOMS', col: '#3a1e2a', awning: '#8a2a2a', lit: true }, seed: 31 } },
    { z: 24, len: 9, B: { w: 9, h: 20, kind: 'brick', brick: '#7e402c', shop: { kind: 'butcher', sign: 'R. HALE · FAMILY BUTCHER', col: '#5a1a1a' }, seed: 32, floors: 4 } },
    { z: 33, len: 12, B: { w: 12, h: 22, kind: 'stone', seed: 33, shop: { kind: 'hardware', sign: 'IRONMONGER', col: '#1a2a2a' } } },
    { z: 45, len: 10, B: { w: 10, h: 17, kind: 'brick', brick: '#6e3a2a', shop: { kind: 'grocer', sign: 'DAIRY', col: '#2a4a5a', awning: '#2a5a7a' }, seed: 34 } },
    { z: 55, len: 13, B: { w: 13, h: 21, kind: 'stucco', paint: '#ccc0a0', shop: { kind: 'chemist', sign: 'OPTICIAN', col: '#1a2a3a' }, seed: 35 } },
    { z: 68, len: 16, B: { w: 16, h: 24, kind: 'stone', seed: 36 } }, { z: 84, len: 24, B: { w: 24, h: 22, kind: 'stone', seed: 37 } }, { z: 108, len: 32, B: { w: 32, h: 25, kind: 'stone', seed: 38 } }, { z: 140, len: 40, B: { w: 40, h: 22, kind: 'stone', seed: 39 } }, { z: 180, len: 50, B: { w: 50, h: 24, kind: 'stone', seed: 40 } },
];
function gsSky(ctx, t, sm) {
    const c0 = mix('#7d96b4', '#3e3624', sm), c1 = mix('#c8d2dc', '#6a5c36', sm), c2 = mix('#e8e2d6', '#8a7a48', sm);
    ctx.fillStyle = lg(ctx, 0, 0, 0, GSV.vy, [[0, col(c0)], [0.6, col(c1)], [1, col(c2)]]); ctx.fillRect(0, 0, W, GSV.vy + 2);
    // a pale winter sun low over the roofs (clear) / a dull copper disc (smog)
    const sx = 860, sy = 430; glow(ctx, sx, sy, 520, sm > 0.5 ? '#c09040' : '#fff2d8', 0.35 * (1 - 0.6 * sm)); ctx.fillStyle = sm > 0.5 ? `rgba(220,150,60,${0.0})` : 'rgba(255,250,236,0.9)'; if (sm < 0.5 && !GSV.noSun) { ellipse(ctx, sx, sy, 26, 26); ctx.fill(); }
    if (sm < 0.5) gsStratus(ctx, t);
}
// a winter sky over London: long stratocumulus bands, lit on top by the low sun, grey underneath, thinning toward the
// horizon (perspective: bands get thinner and closer together as they recede). Drawn sharp, then softened once.
function gsStratus(ctx, t) {
    const c = pooled('gsSky', W, H), x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W, H); x.filter = 'none';
    const r = rngFrom(77), drift = t * 6;
    for (let k = 0; k < 46; k++) { const u = Math.pow(r(), 0.8), y = lerp(40, GSV.vy - 260, u), th = lerp(46, 8, u), len = lerp(520, 160, u) * (0.6 + r() * 0.8), cx = r() * (W + 400) - 200 + drift * (1 - u);
        const n = 3 + Math.floor(r() * 4);
        for (let j = 0; j < n; j++) { const px = cx + (j - n / 2) * len * 0.32 + (r() - 0.5) * 40, py = y + (r() - 0.5) * th * 0.8, rx = len * (0.22 + r() * 0.18), ry = th * (0.6 + r() * 0.6);
            x.fillStyle = `rgba(98,110,130,${0.22 + r() * 0.12})`; ellipse(x, px + 6, py + ry * 0.45, rx, ry * 0.8); x.fill();
            x.fillStyle = `rgba(246,240,228,${0.3 + r() * 0.3})`; ellipse(x, px, py - ry * 0.15, rx * 0.92, ry * 0.62); x.fill(); } }
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.filter = 'blur(12px)'; ctx.drawImage(c, 0, 0); ctx.filter = 'blur(3px)'; ctx.globalAlpha = 0.4; ctx.drawImage(c, 0, 0); ctx.filter = 'none'; ctx.restore();
}
function gsStreet(ctx, t, o = {}) {
    const sm = o.smog || 0;
    GSAIR = sm > 0 ? { col: o.air || '#8a7c52', vis: lerp(700, o.vis || 20, sm), k: 1 } : { col: '#c4ccd6', vis: 520, k: 0.85 };
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    gsSky(ctx, t, sm);
    // the far end: Westminster, the tower, the square's bare trees
    gsFront(ctx, gsPalaceTex(), 30, 380, 160, 30);
    if (o.ben) { // the pull-back: the tower as a looming silhouette with its lit dial, a denser shape in the murk
        const s_ = gsS(340) * 1.5, x0 = gsX(16, 340), y0 = GSV.vy, tw = 18 * s_, th = 98 * s_, c = pooled('gsBen', W, H), x = c.getContext('2d'); x.drawImage(gsBigBenTex(), x0 - tw / 2, y0 - th, tw, th); x.globalCompositeOperation = 'source-atop'; x.fillStyle = 'rgba(70,58,28,0.8)'; x.fillRect(0, 0, W, H);
        ctx.save(); ctx.globalAlpha = 0.85 * o.ben; ctx.filter = 'blur(1.6px)'; ctx.drawImage(c, 0, 0); ctx.restore(); glow(ctx, x0, y0 - th * 0.655, tw * 0.9, '#ffe2a0', 0.55 * o.ben); glow(ctx, x0, y0 - th * 0.655, tw * 0.22, '#fff4d0', 0.8 * o.ben); }
    else gsFront(ctx, gsBigBenTex(), 10, 340, 18, 98);
    for (let k = 0; k < 7; k++) gsTree(ctx, -14 + k * 6.5, 255 + (k % 3) * 12, 16 + (k % 2) * 5, k + 3);
    // the road
    gsRoad(ctx, t, { zebra: [2.7, 5.9], wet: sm > 0.5 ? 0.9 : 0.55, smog: sm });
    // facades far -> near (left and right interleaved by depth)
    const F = []; for (const b of GS_LEFT) F.push({ side: -1, ...b }); for (const b of GS_RIGHT) F.push({ side: 1, ...b }); F.sort((a, b) => b.z - a.z);
    const shadeL = sm > 0.5 ? null : 'rgba(255,236,200,0.06)', shadeR = sm > 0.5 ? null : 'rgba(30,40,70,0.22)';
    const r = rngFrom(77);
    for (const b of F) { const tex = gsBuildingTex(Object.assign({ sky: sm > 0.5 ? '#6a6040' : '#9aa8b8', litAll: sm > 0.5 }, b.B)); gsFacade(ctx, tex, b.side * 9.6, b.z, b.z + b.len, { flip: b.side > 0, tint: b.side < 0 ? shadeL : shadeR });
        // chimney smoke from this roof (the cause), drawn at its depth so nearer roofs cover it
        if (o.smoke !== false) for (const u of [0.04, 0.5, 0.96]) { if (r() < 0.4) continue; const Z = b.z + b.len * u, X = b.side * 9.8, hT = b.B.h + 2.8, x = gsX(X, Z), y = gsY(hT, Z), s_ = gsS(Z);
            if (x < -100 || x > W + 100) continue;
            gsFogged(ctx, Z, c => ttSmoke(c, t, x, y, sm > 0.5 ? '#2e281e' : '#6a6660', sm > 0.5 ? 0.3 : 0.16, Math.round(Z * 7 + b.side), 7, Math.max(30, s_ * 1.6), Math.max(0.12, s_ / 70)), { slot: 6 }); } }
    if (o.street) o.street(ctx, t);
    ctx.restore();
}
// ---------------------------------------------------------------- the street's life: furniture, vehicles, people (sorted far -> near)
// o.smog: lamps lit, headlights on, faces masked with scarves and handkerchiefs
function gsStreetLife(ctx, t, o = {}) {
    const sm = o.smog || 0, items = [], lights = [];
    const add = (z, fn) => { if (z - GSV.camZ > 0.6) items.push({ z, fn }); };
    // lamp columns along both kerbs; Belisha beacons at the zebra (2.2 - 5.2)
    for (let k = 0; k < 9; k++) { const z = 9 + k * 16; add(z, () => { const p = gsLampPost(ctx, t, -6.7, z, { on: sm > 0.5 }); lights.push({ x: p[0], y: p[1], z, c: '#ffd890', k: 1 }); }); }
    for (let k = 0; k < 8; k++) { const z = 17 + k * 16; add(z, () => { const p = gsLampPost(ctx, t, 6.7, z, { on: sm > 0.5 }); lights.push({ x: p[0], y: p[1], z, c: '#ffd890', k: 1 }); }); }
    for (const [X, Z] of [[-6.55, 2.8], [6.55, 2.8], [-6.55, 6.3], [6.55, 6.3]]) add(Z, () => { const p = gsBelisha(ctx, t, X, Z, true); lights.push({ x: p[0], y: p[1], z: Z, c: '#ffa030', k: 0.7, small: 1 }); });
    // the K6 kiosk and a pillar box on the left pavement; the taxi parked; a second bus far down; the RT waiting
    add(10.2, () => gsK6(ctx, -7.4, 10.2, { lit: sm > 0.5 }));
    add(19, () => gsTaxi(ctx, -4.4, 19));
    add(62, () => gsBus(ctx, t, 1.2, 62, { lamps: sm > 0.5, route: 24, dest: 'PIMLICO' }));
    if (o.mainBus !== false) add(7.2, () => { gsBus(ctx, t, -0.1, 7.2, { lamps: sm > 0.5 }); if (sm > 0.5) for (const hx of [-0.1 + 2.29 * 0.17, -0.1 + 2.29 * 0.83]) lights.push({ x: gsX(hx, 7.2), y: gsY(0.82, 7.2), z: 7.2, c: '#fff0c8', k: 0.75, head: 1 }); });
    // pavement people (seeded Londoners, walking both ways)
    const r = rngFrom(31);
    for (let k = 0; k < 12; k++) { const left = k % 2 === 0, Z = 11 + Math.pow(r(), 0.8) * 60, X = left ? -7.2 - r() * 1.8 : 7.2 + r() * 1.8, toward = r() < 0.5, P = gsLondoner(100 + k, { P: sm > 0.5 && r() < 0.6 ? { mask: true } : {} });
        add(Z, () => gsWalker(ctx, t, P, X, Z, { ph: r() * 3, dir: toward ? (left ? 1 : -1) : (left ? -1 : 1), turn: toward ? 0.75 : 0.2 })); }
    // on the zebra: a man in a trilby crossing right to left (nearest), a woman with a headscarf and a basket going the
    // other way, a city gent in a bowler with a furled umbrella, a workman in a flat cap
    const crossers = [
        { P: gsLondoner(7, { sex: 'm', P: { trilby: true, bowler: false, flatCap: false, hatCol: '#4a3e32', colors: { coat: '#4a4440', vest: '#2a2624', shirt: '#e8e2d4', trousers: '#3a3634', shoes: '#120e0c' }, moustache: 0, mask: sm > 0.5 } }), X: -3.0, Z: 3.05, dir: -1, ph: 0.2 },
        { P: gsLondoner(12, { sex: 'f', P: { headscarf: true, ladyHat: false, hatCol: '#8a3a3a', colors: { coat: '#3a4a6a', vest: '#3a4a6a', shirt: '#e8e0d4', trousers: '#a88a78', shoes: '#1a100c', scarfCol: '#d8c8a8' }, mask: sm > 0.5 } }), X: -1.1, Z: 3.9, dir: 1, ph: 0.9 },
        { P: gsLondoner(21, { sex: 'm', P: { bowler: true, trilby: false, flatCap: false, hatCol: '#16141a', colors: { coat: '#26282c', vest: '#1a1a1e', shirt: '#f0ece4', trousers: '#2a2a2e', shoes: '#0e0c0c' }, mask: sm > 0.5 } }), X: -4.2, Z: 4.7, dir: -1, ph: 0.55 },
        { P: gsLondoner(33, { sex: 'm', P: { flatCap: true, trilby: false, bowler: false, hatCol: '#5a5046', colors: { coat: '#5a4a3a', vest: '#3a3024', shirt: '#d8ccb4', trousers: '#3a3430', shoes: '#1a120c' }, mask: sm > 0.5 } }), X: -0.4, Z: 5.4, dir: 1, ph: 1.4 },
    ];
    if (o.crossers !== false) for (const c of crossers) add(c.Z, () => gsWalker(ctx, t, c.P, c.X, c.Z, { ph: c.ph, dir: c.dir, turn: 0.15, pose: sm > 0.5 ? { lean: 0.13, headY: 24, ex: { squint: 0.55, browIn: 0.8, browDown: 0.35, pitch: 0.12 } } : {} }));
    if (o.banks) add(o.banksZ ?? 6.1, () => o.banks(ctx));
    if (o.extra) for (const it of o.extra) add(it.z, () => it.fn(ctx, lights));
    items.sort((a, b) => b.z - a.z); for (const it of items) it.fn();
    return lights;
}
// light in the air: halos around every lamp (bigger and softer the thicker the smog), headlight beams, wet reflections
function gsHalos(ctx, lights, sm) {
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    for (const L of lights) { if (L.x < -300 || L.x > W + 300) continue; const s = gsS(L.z), vis = Math.exp(-L.z / GSAIR.vis);
        if (sm > 0.5) { glow(ctx, L.x, L.y, s * (L.small ? 0.9 : 2.2) * (L.head ? 1.6 : 1), L.c, 0.55 * L.k * (0.35 + 0.65 * vis)); glow(ctx, L.x, L.y, s * (L.small ? 0.25 : 0.5), '#ffffff', 0.7 * L.k * vis);
            if (!L.small) { glow(ctx, L.x, GSV.vy + GSV.eye * s * 1.05, s * 1.2, L.c, 0.18 * L.k * vis); } }   // the reflection on the wet road
        else if (L.small) glow(ctx, L.x, L.y, s * 0.35, L.c, 0.35); }
    // the headlight beams: soft cones into the smog
    if (sm > 0.5) for (const L of lights) if (L.head) { const s = gsS(L.z); ctx.save(); ctx.globalCompositeOperation = 'screen'; const g = ctx.createRadialGradient(L.x, L.y, 2, L.x, L.y + s * 1.2, s * 5); g.addColorStop(0, 'rgba(255,240,200,0.35)'); g.addColorStop(1, 'rgba(255,240,200,0)'); ctx.fillStyle = g;
        ctx.beginPath(); ctx.moveTo(L.x, L.y); ctx.lineTo(L.x - s * 3.2, L.y + s * 2.5); ctx.lineTo(L.x + s * 1.4, L.y + s * 3.4); ctx.closePath(); ctx.fill(); ctx.restore(); }
    ctx.restore();
}
// ---------------------------------------------------------------- smog banks: the air is not uniform. Layers of denser
// sulphurous murk drift across the street at different depths (each a band of 2D value noise, stretched sideways,
// fogged by its depth so far banks merge into the wall); soot flakes hang in the light near the camera.
function gsN2(x, y, sd) { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
    const h = (a, b) => hash(a * 127.1 + b * 311.7 + sd * 74.7); return lerp(lerp(h(xi, yi), h(xi + 1, yi), u), lerp(h(xi, yi + 1), h(xi + 1, yi + 1), u), v); }
function gsSmogBanks(ctx, t, o = {}) {
    const lw = 270, lh = 480, c = pooled('gsBanks', lw, lh), x = c.getContext('2d'), img = x.createImageData(lw, lh), d = img.data, k = o.k ?? 1;
    const col0 = hex2rgb(o.col || '#6e6236'), drift = t * 0.05;
    for (let py = 0; py < lh; py++) { const sy = py * 4, below = sy > GSV.vy;
        // depth of this row on the ground (below the horizon) or a notional depth for the air above it
        const Z = (below ? Math.max(2, GSV.eye * GSV.f / (sy - GSV.vy + 1)) : 30 + (GSV.vy - sy) * 0.04) + GSV.camZ;
        for (let px = 0; px < lw; px++) { const sx = px * 4;
            const nx = below ? (sx - GSV.vx) / GSV.f * Z * 0.22 + drift : sx * 0.0028 + drift, ny = below ? Z * 0.35 : sy * 0.011;
            let n = gsN2(nx, ny, 3) * 0.55 + gsN2(nx * 2.3, ny * 2.1, 7) * 0.3 + gsN2(nx * 5.1, ny * 4.7, 11) * 0.15;
            n = clamp((n - 0.42) * 2.2); const a = n * (below ? clamp((Z - 2.5) / 8) * 0.55 : 0.32) * k;
            const i = (py * lw + px) * 4; d[i] = col0[0]; d[i + 1] = col0[1]; d[i + 2] = col0[2]; d[i + 3] = a * 255; } }
    x.putImageData(img, 0, 0);
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingQuality = 'high'; ctx.drawImage(c, 0, 0, W, H);
    // soot flakes: small, dark, a few lit by the lamps
    const r = rngFrom(91); for (let i = 0; i < 260; i++) { const fx_ = (r() * W + t * (8 + r() * 14)) % W, fy = (r() * H + t * (4 + r() * 6)) % H, s_ = 0.8 + r() * 2.2;
        ctx.fillStyle = `rgba(${r() < 0.2 ? '200,170,110' : '30,26,18'},${0.25 + r() * 0.35})`; ctx.beginPath(); ctx.ellipse(fx_, fy, s_, s_ * 0.7, r() * 3, 0, TAU); ctx.fill(); }
    ctx.restore();
}
