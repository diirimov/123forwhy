// ============================================================================
// WORLD 2 — docks and ships, water, market shambles, sickroom, hospital ward, graveyard, overhead city,
// horses, carts, coffins, candles, cannon, cloth, flies and dust.
// ============================================================================
'use strict';
// ---------------------------------------------------------------- water with sky reflection and ripples
function water(ctx, y0, y1, t, o = {}) {
    const y = o.yel ?? YEL(t);
    ctx.fillStyle = vgr(ctx, y0, y1, [[0, col(mix(o.top || '#a8945a', '#a8a040', y))], [0.4, col(mix(o.mid || '#5a5a3a', '#5a5a20', y))], [1, col(o.deep || '#1e2014')]]); ctx.fillRect(-2000, y0, W + 4000, y1 - y0);
    const r = rngFrom(o.seed || 6);
    for (let i = 0; i < (o.n || 160); i++) {
        const v = r(), yy = lerp(y0, y1, v * v), len = 20 + v * 160, x = ((r() * 2600 + t * (10 + v * 30) * (o.flow ?? 1)) % 2800) - 900;
        ctx.strokeStyle = `rgba(255,240,190,${0.08 + r() * 0.18 * (1 - v * 0.5)})`; ctx.lineWidth = 1 + v * 3; ctx.beginPath(); ctx.moveTo(x, yy + Math.sin(t * 2 + i) * 2); ctx.lineTo(x + len, yy + Math.sin(t * 2 + i) * 2); ctx.stroke();
    }
    if (o.sunX !== undefined) { ctx.save(); ctx.globalCompositeOperation = 'screen'; for (let i = 0; i < 30; i++) { const yy = y0 + i * 9 + i * i * 0.6, w = 30 + i * 6 + Math.sin(t * 3 + i) * 10; ctx.fillStyle = `rgba(255,230,160,${0.45 - i * 0.013})`; ctx.fillRect(o.sunX - w / 2 + Math.sin(t * 2 + i * 1.3) * 8, yy, w, 3 + i * 0.12); } ctx.restore(); }
}
// ---------------------------------------------------------------- a ship (side view): hull, gunport stripe, masts, yards, furled sails, rigging, flags
function ship(ctx, x, yW, s, t, o = {}) {
    ctx.save(); ctx.translate(x, yW); ctx.scale(s * (o.flip ? -1 : 1), s);
    const roll = Math.sin(t * 0.9 + (o.seed || 0)) * 0.012, bob = Math.sin(t * 1.1 + (o.seed || 0)) * 5; ctx.translate(0, bob); ctx.rotate(roll);
    ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.lineJoin = 'round';
    const hull = o.hull || '#3a2618', L = 900;
    // masts + rigging (behind sails)
    const masts = [[-260, 760], [60, 860], [330, 640]];
    ctx.strokeStyle = 'rgba(30,20,12,0.8)'; ctx.lineWidth = 1.5;
    for (const [mx, mh] of masts) { ctx.beginPath(); ctx.moveTo(mx, -mh); ctx.lineTo(mx - 200, -40); ctx.moveTo(mx, -mh); ctx.lineTo(mx + 200, -40); for (let k = 1; k < 6; k++) { ctx.moveTo(mx - 200 + k * 10, -40 - k * mh * 0.16); ctx.lineTo(mx - 20 + k * 2, -40 - k * mh * 0.16); } ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(-260, -760); ctx.lineTo(60, -860); ctx.lineTo(330, -640); ctx.lineTo(L * 0.62, -120); ctx.stroke();
    ctx.strokeStyle = INK; ctx.lineWidth = 3;
    for (const [mx, mh] of masts) {
        ctx.fillStyle = '#5a3a22'; ctx.fillRect(mx - 9, -mh, 18, mh); ctx.strokeRect(mx - 9, -mh, 18, mh);
        for (const [k, yw] of [[0.42, 150], [0.66, 120], [0.86, 86]]) {
            const yy = -mh * k; ctx.fillStyle = '#4a3020'; ctx.fillRect(mx - yw, yy - 5, yw * 2, 10); ctx.strokeRect(mx - yw, yy - 5, yw * 2, 10);
            // furled sail bundle under the yard (or set sail if o.sails)
            if (o.sails) { ctx.fillStyle = col(mix('#e8dcc0', '#d8cc80', YEL(t) * 0.6)); ctx.beginPath(); ctx.moveTo(mx - yw, yy + 5); ctx.lineTo(mx + yw, yy + 5); ctx.quadraticCurveTo(mx + yw + 14 + Math.sin(t * 2) * 6, yy + mh * 0.13, mx + yw * 0.95, yy + mh * 0.2); ctx.lineTo(mx - yw * 0.95, yy + mh * 0.2); ctx.quadraticCurveTo(mx - yw + 8 + Math.sin(t * 2) * 6, yy + mh * 0.1, mx - yw, yy + 5); ctx.fill(); ctx.stroke(); }
            else { ctx.fillStyle = '#d8ccb0'; for (let i = -yw; i < yw; i += 26) { ellipse(ctx, mx + i + 13, yy + 12, 15, 9); ctx.fill(); ctx.stroke(); } }
        }
        // pennant
        const fl = t * 5 + mx; ctx.fillStyle = o.flag || '#8a1a14'; ctx.beginPath(); ctx.moveTo(mx, -mh); for (let i = 0; i <= 8; i++) ctx.lineTo(mx + i * 14, -mh + 6 + Math.sin(fl - i * 0.8) * 6 * i / 8 + i * 0.8); for (let i = 8; i >= 0; i--) ctx.lineTo(mx + i * 14, -mh + 14 - i * 0.7 + Math.sin(fl - i * 0.8) * 6 * i / 8); ctx.closePath(); ctx.fill();
    }
    // bowsprit
    ctx.fillStyle = '#5a3a22'; ctx.save(); ctx.translate(L * 0.5, -130); ctx.rotate(-0.32); ctx.fillRect(0, -7, 300, 14); ctx.strokeRect(0, -7, 300, 14); ctx.restore();
    // hull
    const HP = new Path2D(); HP.moveTo(-L * 0.52, -150); HP.lineTo(L * 0.5, -130); HP.quadraticCurveTo(L * 0.58, -60, L * 0.44, 40); HP.lineTo(-L * 0.42, 40); HP.quadraticCurveTo(-L * 0.54, -40, -L * 0.52, -150); HP.closePath();
    ctx.fillStyle = lg(ctx, 0, -150, 0, 40, [[0, col(shade(hull, 0.15))], [1, col(shade(hull, -0.4))]]); ctx.fill(HP); ctx.save(); ctx.clip(HP);
    ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 2; for (let yy = -140; yy < 40; yy += 16) { ctx.beginPath(); ctx.moveTo(-L, yy); ctx.lineTo(L, yy + 6); ctx.stroke(); }
    ctx.fillStyle = o.stripe || '#c8a050'; ctx.fillRect(-L, -110, L * 2, 26); ctx.fillStyle = '#140c08'; for (let i = -6; i <= 6; i++) ctx.fillRect(i * 60 - 12, -106, 22, 18);
    ctx.restore(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke(HP);
    ctx.fillStyle = '#4a2e1a'; ctx.fillRect(-L * 0.55, -200, 140, 54); ctx.strokeRect(-L * 0.55, -200, 140, 54);       // stern castle
    ctx.fillStyle = col(mix('#2a2018', '#ffc060', o.lit || 0)); for (let i = 0; i < 3; i++) ctx.fillRect(-L * 0.53 + i * 42, -188, 28, 24);
    ctx.restore();
}
// wharf: planks, pilings, bollards, barrels, crates
function wharf(ctx, x0, x1, y, t, o = {}) {
    ctx.save(); ctx.strokeStyle = INK; ctx.lineWidth = 3;
    ctx.fillStyle = '#3a2a1a'; for (let x = x0; x < x1; x += 120) { ctx.fillRect(x, y, 30, 260); ctx.strokeRect(x, y, 30, 260); }
    ctx.fillStyle = vgr(ctx, y - 60, y + 30, [[0, '#7a5a3a'], [1, '#4a3420']]); ctx.fillRect(x0, y - 60, x1 - x0, 80); ctx.strokeRect(x0, y - 60, x1 - x0, 80);
    ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 2; for (let x = x0; x < x1; x += 60) { ctx.beginPath(); ctx.moveTo(x, y - 60); ctx.lineTo(x, y + 20); ctx.stroke(); }
    ctx.restore();
}
function barrel(ctx, x, y, s, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.strokeStyle = INK; ctx.lineWidth = 3;
    const BP = new Path2D(); BP.moveTo(-40, -120); BP.quadraticCurveTo(-56, -60, -40, 0); BP.lineTo(40, 0); BP.quadraticCurveTo(56, -60, 40, -120); BP.closePath();
    ctx.fillStyle = lg(ctx, -50, 0, 50, 0, [[0, '#3a2414'], [0.4, '#7a5030'], [1, '#2a180c']]); ctx.fill(BP); ctx.stroke(BP);
    ctx.strokeStyle = '#2a2a2a'; ctx.lineWidth = 6; for (const yy of [-104, -76, -44, -16]) { ctx.beginPath(); ctx.moveTo(-46 + Math.abs(yy + 60) * 0.1, yy); ctx.quadraticCurveTo(0, yy + 6, 46 - Math.abs(yy + 60) * 0.1, yy); ctx.stroke(); }
    ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.fillStyle = o.open ? '#2a2a1a' : '#5a3a22'; ellipse(ctx, 0, -120, 40, 12); ctx.fill(); ctx.stroke();
    if (o.open) { ctx.save(); ellipse(ctx, 0, -120, 36, 10); ctx.clip(); ctx.fillStyle = col(mix('#6a6a3a', '#8a8a2a', YEL(o.t || 0))); ctx.fillRect(-40, -132, 80, 24); ctx.restore(); }
    ctx.restore();
}
function crate(ctx, x, y, w, h, o = {}) {
    ctx.save(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.fillStyle = o.col || '#8a6a40'; ctx.fillRect(x, y - h, w, h); ctx.strokeRect(x, y - h, w, h);
    ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.beginPath(); ctx.moveTo(x, y - h); ctx.lineTo(x + w, y); ctx.moveTo(x + w, y - h); ctx.lineTo(x, y); ctx.stroke();
    if (o.label) { ctx.fillStyle = 'rgba(30,20,10,0.6)'; ctx.font = `700 ${h * 0.18}px Cinzel`; ctx.textAlign = 'center'; ctx.fillText(o.label, x + w / 2, y - h * 0.45); }
    ctx.restore();
}
// coffee sacks (the rotting coffee on Ball's wharf was blamed for the "miasma")
function sacks(ctx, x, y, n, s = 1) {
    ctx.save(); ctx.strokeStyle = INK; ctx.lineWidth = 3;
    for (let i = 0; i < n; i++) { const sx = x + (i % 4) * 90 * s + (Math.floor(i / 4) % 2) * 45 * s, sy = y - Math.floor(i / 4) * 46 * s; ctx.fillStyle = ['#a08a5a', '#8a7448', '#b09a68'][i % 3]; rr(ctx, sx, sy - 50 * s, 92 * s, 52 * s, 20 * s); ctx.fill(); ctx.stroke(); ctx.fillStyle = 'rgba(60,40,20,0.5)'; ctx.font = `700 ${16 * s}px Cinzel`; ctx.fillText('CAFÉ', sx + 22 * s, sy - 18 * s); }
    ctx.restore();
}
// ---------------------------------------------------------------- market shambles (High Street's covered market)
function shambles(ctx, x0, x1, yG, t, o = {}) {
    ctx.save(); ctx.strokeStyle = INK; ctx.lineWidth = 3;
    const h = o.h || 460;
    ctx.fillStyle = '#4a2e22'; poly(ctx, [[x0 - 40, yG - h], [x1 + 40, yG - h], [x1 + 10, yG - h - 120], [x0 - 10, yG - h - 120]]); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(0,0,0,0.35)'; for (let x = x0; x < x1; x += 22) { ctx.beginPath(); ctx.moveTo(x, yG - h); ctx.lineTo(x + 6, yG - h - 118); ctx.stroke(); } ctx.strokeStyle = INK;
    ctx.fillStyle = '#e4dcc8'; ctx.fillRect(x0 - 40, yG - h - 4, x1 - x0 + 80, 16); ctx.strokeRect(x0 - 40, yG - h - 4, x1 - x0 + 80, 16);
    ctx.fillStyle = vgr(ctx, yG - h, yG, [[0, '#1a120c'], [1, '#3a2a1c']]); ctx.fillRect(x0, yG - h + 12, x1 - x0, h - 12);
    const pat = ctx.createPattern(brickTex('#8a4430', 'pier'), 'repeat');
    for (let x = x0; x <= x1; x += (o.bay || 260)) { ctx.fillStyle = pat; ctx.fillRect(x - 22, yG - h + 12, 44, h - 12); ctx.strokeRect(x - 22, yG - h + 12, 44, h - 12); }
    // stalls: awnings (flutter), goods
    const r = rngFrom(o.seed || 3);
    for (let x = x0 + 30; x < x1 - 60; x += (o.bay || 260)) {
        const aw = (o.bay || 260) - 70, ac = ['#8a2a20', '#c8a050', '#3a5a4a', '#e0d4b8', '#6a3a5a'][Math.floor(r() * 5)];
        ctx.fillStyle = ac; ctx.beginPath(); ctx.moveTo(x, yG - h * 0.62); ctx.lineTo(x + aw, yG - h * 0.62);
        for (let i = 6; i >= 0; i--) ctx.lineTo(x + aw * i / 6, yG - h * 0.5 + Math.sin(t * 4 + i + x) * 5 + (i % 2) * 10); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,0.25)'; for (let i = 0; i < 6; i += 2) ctx.fillRect(x + aw * i / 6, yG - h * 0.62, aw / 6, h * 0.08);
        ctx.fillStyle = '#5a3a22'; ctx.fillRect(x, yG - 150, aw, 24); ctx.strokeRect(x, yG - 150, aw, 24);
        const g = ['#c8502a', '#7a9a3a', '#d8b040', '#8a2a3a', '#e0c890'][Math.floor(r() * 5)];
        for (let i = 0; i < 9; i++) { ctx.fillStyle = col(shade(g, (r() - 0.5) * 0.3)); ellipse(ctx, x + 20 + i * (aw - 40) / 8, yG - 160 - (i % 2) * 10, 16, 14); ctx.fill(); ctx.stroke(); }
        // hanging goods (sway)
        for (let i = 0; i < 3; i++) { const hx = x + aw * (0.2 + i * 0.3), sw = Math.sin(t * 2.4 + i + x) * 0.08; ctx.save(); ctx.translate(hx, yG - h * 0.5); ctx.rotate(sw); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 30); ctx.stroke(); ctx.fillStyle = ['#c8a050', '#8a5a2a', '#6a2a1a'][i]; ellipse(ctx, 0, 52, 13, 24); ctx.fill(); ctx.stroke(); ctx.restore(); }
    }
    ctx.restore();
}
// ---------------------------------------------------------------- horse (side view, walk/trot/gallop cycle) + cart
function horse(ctx, x, y, s, t, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s * (o.dir || 1), s); ctx.strokeStyle = INK; ctx.lineWidth = 3.4; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    const c = o.col || '#5a3a22', cD = col(shade(c, -0.3)), cL = col(shade(c, 0.12)), gal = o.gallop ?? 0.5;
    const ph = (o.ph || 0) + t * (o.rate || 2.4) * TAU, bob = Math.sin(ph * 2) * 6 * (0.4 + gal);
    ctx.translate(0, -bob);
    const leg = (hx, hy, off, front, far) => {
        const a = Math.sin(ph + off) * (0.35 + gal * 0.4), b = Math.max(0, -Math.cos(ph + off)) * (0.9 + gal * 0.5);
        const kx = hx + Math.sin(a) * 86, ky = hy + Math.cos(a) * 86, fa = a + (front ? -b : b) * (front ? 1 : -0.6);
        const fx = kx + Math.sin(fa) * 92, fy = ky + Math.cos(fa) * 92;
        ctx.globalAlpha = far ? 0.75 : 1;
        seg(ctx, hx, hy, kx, ky, 18, 10, far ? cD : col(c), true); seg(ctx, kx, ky, fx, fy, 9, 7, far ? cD : col(c), true);
        ctx.fillStyle = '#1a1210'; rr(ctx, fx - 11, fy - 4, 22, 16, 4); ctx.fill(); ctx.stroke(); ctx.globalAlpha = 1;
    };
    leg(110, -150, Math.PI, true, true); leg(-110, -150, 0.6, false, true);
    // tail
    ctx.fillStyle = o.mane || '#1a1008'; ctx.beginPath(); ctx.moveTo(-150, -200); ctx.quadraticCurveTo(-210 - gal * 20, -150 + Math.sin(ph) * 20, -200 - gal * 40, -60 + Math.sin(ph + 1) * 20); ctx.quadraticCurveTo(-180, -140, -150, -180); ctx.closePath(); ctx.fill(); ctx.stroke();
    // body
    const BP = new Path2D(); BP.moveTo(-160, -210); BP.bezierCurveTo(-120, -260, 80, -260, 140, -230); BP.bezierCurveTo(170, -200, 160, -140, 120, -128); BP.bezierCurveTo(40, -110, -80, -112, -140, -128); BP.bezierCurveTo(-180, -140, -186, -190, -160, -210); BP.closePath();
    ctx.fillStyle = lg(ctx, 0, -260, 0, -110, [[0, cL], [1, cD]]); ctx.fill(BP); ctx.stroke(BP);
    // neck + head (nods with the stride)
    const nod = Math.sin(ph * 2 + 0.5) * 0.06 * (0.5 + gal);
    ctx.save(); ctx.translate(130, -220); ctx.rotate(-0.15 + nod - gal * 0.18);
    const NP = new Path2D(); NP.moveTo(-30, 30); NP.bezierCurveTo(0, -60, 40, -130, 70, -150); NP.bezierCurveTo(90, -160, 150, -110, 170, -80); NP.bezierCurveTo(176, -66, 160, -56, 146, -62); NP.bezierCurveTo(120, -72, 100, -80, 86, -76); NP.bezierCurveTo(70, -40, 50, 0, 30, 40); NP.closePath();
    ctx.fillStyle = col(c); ctx.fill(NP); ctx.stroke(NP);
    ctx.fillStyle = o.mane || '#1a1008'; ctx.beginPath(); ctx.moveTo(-34, 20); ctx.bezierCurveTo(-10, -60, 30, -130, 66, -156); ctx.lineTo(56, -128); ctx.bezierCurveTo(24, -96, 6, -50, -10, 12); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#0a0606'; ellipse(ctx, 96, -124, 6, 5); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.8)'; ellipse(ctx, 97, -126, 2, 2); ctx.fill();
    ctx.fillStyle = col(c); poly(ctx, [[64, -150], [72, -180], [80, -148]]); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#2a1a10'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(90, -100); ctx.lineTo(150, -84); ctx.moveTo(110, -130); ctx.lineTo(120, -80); ctx.stroke();
    if (o.reins) { ctx.strokeStyle = '#2a1a10'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(140, -80); ctx.quadraticCurveTo(0, 40, o.reins[0], o.reins[1]); ctx.stroke(); }
    ctx.restore();
    leg(100, -150, 0, true, false); leg(-120, -150, Math.PI + 0.6, false, false);
    if (o.harness) { ctx.strokeStyle = '#2a1a10'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(-150, -190); ctx.lineTo(120, -200); ctx.stroke(); ctx.fillStyle = '#3a2416'; ellipse(ctx, 120, -200, 26, 34, 0.3); ctx.fill(); ctx.stroke(); }
    ctx.restore();
}
function wheel(ctx, x, y, r, ang, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.strokeStyle = INK; ctx.lineWidth = 3;
    ctx.fillStyle = o.col || '#4a3420'; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.arc(0, 0, r * 0.84, 0, TAU, true); ctx.fill(); ctx.stroke();
    ctx.lineWidth = 6; ctx.strokeStyle = o.col || '#4a3420'; for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; ctx.beginPath(); ctx.moveTo(Math.cos(a) * r * 0.16, Math.sin(a) * r * 0.16); ctx.lineTo(Math.cos(a) * r * 0.86, Math.sin(a) * r * 0.86); ctx.stroke(); }
    ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.fillStyle = '#2a1a10'; ellipse(ctx, 0, 0, r * 0.18, r * 0.18); ctx.fill(); ctx.stroke(); ctx.restore();
}
// a cart with load: 'goods' | 'coffins' | 'family'. dist = distance travelled (for wheel rotation)
function cart(ctx, x, y, s, t, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s * (o.dir || 1), s); ctx.strokeStyle = INK; ctx.lineWidth = 3;
    const bump = Math.abs(Math.sin((o.dist || 0) * 0.03)) * 4;
    ctx.translate(0, -bump);
    const ang = (o.dist || 0) / 95;
    wheel(ctx, -150, -95, 95, ang, { col: '#3a2818' });
    ctx.fillStyle = '#6a4a2a'; ctx.fillRect(-330, -240, 400, 30); ctx.strokeRect(-330, -240, 400, 30);
    ctx.fillStyle = '#5a3c22'; ctx.fillRect(-330, -330, 400, 90); ctx.strokeRect(-330, -330, 400, 90);
    ctx.strokeStyle = 'rgba(0,0,0,0.35)'; for (let i = 1; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-330, -330 + i * 22); ctx.lineTo(70, -330 + i * 22); ctx.stroke(); } ctx.strokeStyle = INK;
    ctx.fillStyle = '#4a3020'; ctx.save(); ctx.translate(70, -225); ctx.rotate(0.05); ctx.fillRect(0, -6, 300, 12); ctx.strokeRect(0, -6, 300, 12); ctx.restore();
    if (o.load === 'coffins') {
        for (let i = 0; i < (o.n || 3); i++) { const cy = -330 - i * 44, cx = -310 + (i % 2) * 20; ctx.fillStyle = ['#3a2416', '#4a2e1a', '#2e1c10'][i % 3]; poly(ctx, [[cx, cy], [cx + 70, cy - 40], [cx + 340, cy - 40], [cx + 360, cy], [cx + 340, cy + 4], [cx + 70, cy + 4]]); ctx.fill(); ctx.stroke(); }
    } else if (o.load === 'goods') {
        ctx.fillStyle = '#8a6a3a'; ctx.fillRect(-300, -420, 120, 90); ctx.strokeRect(-300, -420, 120, 90); ctx.fillStyle = '#a08a5a'; rr(ctx, -170, -400, 110, 70, 20); ctx.fill(); ctx.stroke(); rr(ctx, -60, -390, 110, 60, 20); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#d8ccb0'; ctx.beginPath(); ctx.moveTo(-300, -420); ctx.quadraticCurveTo(-150, -520, 40, -400); ctx.lineTo(40, -380); ctx.quadraticCurveTo(-150, -470 + Math.sin(t * 5) * 8, -300, -400); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#6a2a20'; ctx.fillRect(-120, -470, 70, 60); ctx.strokeRect(-120, -470, 70, 60);
    }
    wheel(ctx, -150, -95, 95, ang, { col: '#4a3420' });
    ctx.restore();
}
// ---------------------------------------------------------------- candle (table/bedside) with flicker and glow
function candle(ctx, x, y, s, t, o = {}) {
    const fl = (o.k ?? 1) * (0.85 + 0.15 * fbm(t * 8, o.seed || 1)) * (1 - (o.gust || 0));
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.strokeStyle = INK; ctx.lineWidth = 2.5;
    ctx.fillStyle = '#8a6a3a'; ellipse(ctx, 0, 4, 34, 10); ctx.fill(); ctx.stroke(); ctx.fillRect(-6, -12, 12, 16);
    ctx.fillStyle = '#efe6cc'; ctx.fillRect(-12, -110, 24, 100); ctx.strokeRect(-12, -110, 24, 100);
    ctx.fillStyle = 'rgba(255,250,230,0.7)'; ctx.beginPath(); ctx.moveTo(-12, -110); ctx.quadraticCurveTo(-14, -90, -10, -80); ctx.lineTo(-8, -110); ctx.fill();
    ctx.strokeStyle = '#1a1008'; ctx.beginPath(); ctx.moveTo(0, -110); ctx.lineTo(1, -118); ctx.stroke();
    if (fl > 0.02) {
        const sway = fbm(t * 3, (o.seed || 1) + 4) * 4 + (o.lean || 0) * 10, fh = 34 * fl;
        ctx.globalCompositeOperation = 'lighter';
        ctx.fillStyle = 'rgba(255,150,60,0.75)'; ctx.beginPath(); ctx.moveTo(-8, -116); ctx.quadraticCurveTo(-10, -116 - fh * 0.6, sway, -116 - fh); ctx.quadraticCurveTo(10, -116 - fh * 0.6, 8, -116); ctx.closePath(); ctx.fill();
        ctx.fillStyle = 'rgba(255,240,200,0.95)'; ctx.beginPath(); ctx.moveTo(-4, -116); ctx.quadraticCurveTo(-5, -116 - fh * 0.4, sway * 0.7, -116 - fh * 0.7); ctx.quadraticCurveTo(5, -116 - fh * 0.4, 4, -116); ctx.closePath(); ctx.fill();
        ctx.globalCompositeOperation = 'source-over';
    }
    ctx.restore();
    if (fl > 0.02) { glow(ctx, x, y - 130 * s, 420 * s * (o.r || 1), '#ff9a40', 0.45 * fl); glow(ctx, x, y - 130 * s, 70 * s, '#fff0c0', 0.8 * fl); }
}
// ---------------------------------------------------------------- the 1793 "purifying" cannon
function cannon(ctx, x, y, s, t, fireT, o = {}) {
    const d = t - fireT, rec = d > 0 && d < 0.6 ? Math.sin(Math.min(1, d / 0.08) * Math.PI / 2) * (1 - span(d, 0.08, 0.6)) : 0;
    ctx.save(); ctx.translate(x, y); ctx.scale(s * (o.dir || 1), s); ctx.strokeStyle = INK; ctx.lineWidth = 3;
    ctx.save(); ctx.translate(-rec * 40, 0);
    ctx.fillStyle = '#4a3420'; poly(ctx, [[-150, -40], [80, -40], [60, -110], [-120, -120]]); ctx.fill(); ctx.stroke();
    ctx.save(); ctx.translate(-20, -130); ctx.rotate(-0.12);
    ctx.fillStyle = lg(ctx, 0, -40, 0, 40, [[0, '#5a5a52'], [0.4, '#2a2a26'], [1, '#141412']]); poly(ctx, [[-170, -38], [230, -24], [230, 24], [-170, 38]]); ctx.fill(); ctx.stroke();
    ctx.fillRect(220, -30, 24, 60); ctx.strokeRect(220, -30, 24, 60); ellipse(ctx, -176, 0, 20, 36); ctx.fill(); ctx.stroke();
    ctx.restore();
    wheel(ctx, -70, -50, 56, -rec * 0.6, { col: '#3a2818' }); ctx.restore();
    ctx.restore();
    // muzzle flash + smoke plume
    if (d > -0.01 && d < 4) {
        const mx = x + 240 * s * (o.dir || 1), my = y - 160 * s;
        if (d < 0.25) { const k = 1 - d / 0.25; glow(ctx, mx, my, 600 * s * k, '#ffb050', 0.9 * k); glow(ctx, mx, my, 160 * s, '#fff4d0', k); }
        for (let i = 0; i < 26; i++) { const u = clamp(d / (1.2 + hash(i) * 2.4)), a = hash(i * 3.7) - 0.5; const px = mx + (o.dir || 1) * u * (300 + hash(i * 5) * 600) * s + Math.sin(i) * 40 * s, py = my + a * u * 400 * s - u * u * 200 * s; puff(ctx, px, py, (60 + u * 320) * s, 0.55 * (1 - u * 0.7) * Math.min(1, d * 12), i % 3 ? '#d8ccb0' : '#a89a80'); }
    }
}
// flies (dust specks and insects in the light), drifting motes
function motes(ctx, t, n, region, o = {}) {
    const r = rngFrom(o.seed || 5);
    for (let i = 0; i < n; i++) {
        const sp = 8 + r() * 30, x = region[0] + ((r() * region[2] + Math.sin(t * (0.3 + r()) + i) * 40 + t * sp * (o.wind ?? 0.5)) % region[2]), y = region[1] + ((r() * region[3] - t * sp * (o.rise ?? 0.3)) % region[3] + region[3]) % region[3];
        const s = (1 + r() * 2.5) * (o.s || 1), tw = 0.5 + 0.5 * Math.sin(t * 5 + i * 2.1);
        ctx.fillStyle = col(o.col || '#fff0c0', (o.a ?? 0.5) * tw); ellipse(ctx, x, y, s, s); ctx.fill();
    }
}
function flies(ctx, t, cx, cy, n, rad, seed = 3) {
    for (let i = 0; i < n; i++) { const a = t * (2 + hash(i + seed) * 3) * (i % 2 ? 1 : -1) + i, rr2 = rad * (0.4 + hash(i * 3 + seed) * 0.6); const x = cx + Math.cos(a) * rr2 + Math.sin(t * 7 + i) * 6, y = cy + Math.sin(a * 1.3) * rr2 * 0.5; ctx.fillStyle = '#100a06'; ellipse(ctx, x, y, 3, 2); ctx.fill(); ctx.fillStyle = 'rgba(230,230,220,0.4)'; ellipse(ctx, x - 1, y - 3, 3, 1.5 + Math.abs(Math.sin(t * 80 + i))); ctx.fill(); }
}
// waving cloth (laundry line, flags, curtains): a strip anchored at the top, wave travels across
function cloth(ctx, x, y, w, h, t, o = {}) {
    const n = 10, amp = o.amp ?? 10, sp = o.speed ?? 3;
    ctx.save(); ctx.fillStyle = o.col || '#e8dcc4'; ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(x, y);
    for (let i = 0; i <= n; i++) ctx.lineTo(x + w * i / n, y + Math.sin(t * sp - i * 0.6) * amp * 0.25 * i / n);
    for (let i = n; i >= 0; i--) ctx.lineTo(x + w * i / n + Math.sin(t * sp * 0.8 - i * 0.5) * amp * 0.6, y + h + Math.sin(t * sp - i * 0.7) * amp);
    ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
}
// ---------------------------------------------------------------- interiors
// sickroom: panelled walls, a window (light shafts), bed with curtains, table, candle. k = lightness (false recovery)
function sickroom(ctx, t, o = {}) {
    const day = o.day || 0, y = o.yel ?? YEL(t);
    ctx.fillStyle = vgr(ctx, 0, H, [[0, col(mix(mix('#2a1c12', '#6a4a2a', day), '#3a3a14', y * 0.4))], [1, col(mix('#140c08', '#3a2614', day))]]); ctx.fillRect(-500, -500, W + 1000, H + 1000);
    // panels
    ctx.strokeStyle = 'rgba(0,0,0,0.45)'; ctx.lineWidth = 4; for (let x = -400; x < W + 400; x += 220) { rr(ctx, x + 20, 900, 180, 380, 6); ctx.stroke(); rr(ctx, x + 20, 300, 180, 520, 6); ctx.stroke(); }
    ctx.fillStyle = 'rgba(255,220,160,0.05)'; ctx.fillRect(-500, 880, W + 1000, 14);
    // window
    const wx = o.wx ?? 760, wy = o.wy ?? 380, ww = 300, wh = 440;
    ctx.fillStyle = vgr(ctx, wy, wy + wh, [[0, col(mix('#4a4a30', '#fff0c0', day))], [1, col(mix('#2a2a1a', '#ffd890', day))]]); ctx.fillRect(wx, wy, ww, wh);
    if (o.view) o.view(ctx, wx, wy, ww, wh, t);
    ctx.strokeStyle = '#d8ccb0'; ctx.lineWidth = 8; ctx.strokeRect(wx, wy, ww, wh); ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(wx + ww / 2, wy); ctx.lineTo(wx + ww / 2, wy + wh); for (let i = 1; i < 4; i++) { ctx.moveTo(wx, wy + wh * i / 4); ctx.lineTo(wx + ww, wy + wh * i / 4); } ctx.stroke();
    // curtains waving
    cloth(ctx, wx - 70, wy - 30, 90, wh + 80, t, { col: mix('#6a2a22', '#b8903a', day * 0.4).length ? col(mix('#6a2a22', '#a05a30', day * 0.5)) : '#6a2a22', amp: 6 + day * 18 + (o.wind || 0) * 20, speed: 2 });
    cloth(ctx, wx + ww - 20, wy - 30, 90, wh + 80, t + 1, { col: col(mix('#6a2a22', '#a05a30', day * 0.5)), amp: 6 + day * 18 + (o.wind || 0) * 20, speed: 2.2 });
    if (day > 0.05) { ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = 0.55 * day; ctx.fillStyle = lg(ctx, wx, wy, wx - 500, wy + 1300, [[0, 'rgba(255,230,160,0.9)'], [1, 'rgba(255,230,160,0)']]); poly(ctx, [[wx, wy], [wx + ww, wy], [wx - 100, wy + 1500], [wx - 700, wy + 1500]]); ctx.fill(); ctx.restore(); motes(ctx, t, 60, [wx - 600, wy, 900, 1200], { a: 0.5 * day, col: '#fff2c8' }); }
    // floor
    ctx.fillStyle = vgr(ctx, 1280, H + 800, [[0, '#3a2414'], [1, '#1a0e08']]); ctx.fillRect(-500, 1280, W + 1000, H + 800);
    ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.lineWidth = 3; for (let i = -10; i < 20; i++) { ctx.beginPath(); ctx.moveTo(W / 2 + i * 40, 1280); ctx.lineTo(W / 2 + i * 220, H + 800); ctx.stroke(); }
}
function bed(ctx, x, y, s, t, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.strokeStyle = INK; ctx.lineWidth = 3;
    ctx.fillStyle = '#4a2a18'; ctx.fillRect(-460, -560, 30, 560); ctx.strokeRect(-460, -560, 30, 560); ctx.fillRect(430, -560, 30, 560); ctx.strokeRect(430, -560, 30, 560);
    ctx.fillStyle = '#5a3420'; rr(ctx, -450, -330, 70, 330, 10); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#5a3a22'; ctx.fillRect(-440, -160, 880, 90); ctx.strokeRect(-440, -160, 880, 90);
    ctx.fillStyle = '#e8e0cc'; rr(ctx, -440, -200, 880, 60, 20); ctx.fill(); ctx.stroke();
    ctx.restore();
}
// sheet over a reclining body (drawn after the head is placed)
function sheet(ctx, x, y, s, t, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.strokeStyle = INK; ctx.lineWidth = 3;
    const br = Math.sin(t * (o.breath || 2.2)) * 6 * (o.breathK ?? 1), sh = o.shiver ? Math.sin(t * 40) * 2 * o.shiver : 0;
    ctx.fillStyle = lg(ctx, 0, -260, 0, 0, [[0, o.col || '#e8e0cc'], [1, col(shade(o.col || '#e8e0cc', -0.3))]]);
    ctx.beginPath(); ctx.moveTo(-300, -150); ctx.quadraticCurveTo(-200, -230 - br + sh, 0, -220 - br); ctx.quadraticCurveTo(200, -200, 360, -190 + sh); ctx.quadraticCurveTo(420, -150, 400, -60); ctx.lineTo(-300, -60); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(0,0,0,0.2)'; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(-200 + i * 120, -200 - br * 0.5); ctx.quadraticCurveTo(-170 + i * 120, -130, -220 + i * 120, -70); ctx.stroke(); }
    ctx.restore();
}
// hospital ward (Bush Hill): rows of cots receding, arches, hanging lanterns
function ward(ctx, t, o = {}) {
    ctx.fillStyle = vgr(ctx, 0, H, [[0, '#1e160e'], [0.5, '#3a2a18'], [1, '#140c06']]); ctx.fillRect(-500, -500, W + 1000, H + 1000);
    const vpx = W / 2 + (o.vpx || 0), vpy = 820;
    for (let i = 8; i >= 0; i--) {   // arches
        const z = 1 / (1 + i * 0.55), aw = 1400 * z, ah = 1500 * z, ay = vpy + (1200 - vpy) * z * 1.2;
        ctx.strokeStyle = col('#6a4a2a', 0.9 - i * 0.07); ctx.lineWidth = 30 * z; ctx.beginPath(); ctx.moveTo(vpx - aw / 2, ay + 200 * z); ctx.lineTo(vpx - aw / 2, ay - ah * 0.55); ctx.quadraticCurveTo(vpx, ay - ah * 0.95, vpx + aw / 2, ay - ah * 0.55); ctx.lineTo(vpx + aw / 2, ay + 200 * z); ctx.stroke();
        lantern(ctx, vpx, ay - ah * 0.6, t, 0.9, i + 3);
    }
    ctx.fillStyle = vgr(ctx, vpy + 200, H, [[0, '#2a1c10'], [1, '#4a3420']]); poly(ctx, [[vpx - 40, vpy + 200], [vpx + 40, vpy + 200], [W + 800, H], [-800, H]]); ctx.fill();
}
function cot(ctx, x, y, s, t, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.strokeStyle = INK; ctx.lineWidth = 3;
    ctx.fillStyle = '#4a3020'; ctx.fillRect(-200, -70, 14, 70); ctx.fillRect(186, -70, 14, 70);
    ctx.fillStyle = '#d8ccb0'; rr(ctx, -210, -110, 420, 50, 10); ctx.fill(); ctx.stroke();
    if (o.body !== false) {
        const sk = col(skinOf({ skin: o.skin || '#d8a882' }, o.sick ?? 0.8));
        ctx.fillStyle = sk; ellipse(ctx, -150, -128, 34, 28); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#e8e0cc'; ctx.beginPath(); ctx.moveTo(-120, -120); ctx.quadraticCurveTo(0, -170 - Math.sin(t * 2 + x) * 4, 200, -120); ctx.lineTo(200, -100); ctx.lineTo(-120, -100); ctx.closePath(); ctx.fill(); ctx.stroke();
        if (o.arm) { ctx.fillStyle = sk; ctx.save(); ctx.translate(-90, -110); ctx.rotate(0.4 + Math.sin(t * 1.3 + x) * 0.05); rr(ctx, 0, -8, 120, 16, 8); ctx.fill(); ctx.stroke(); ctx.restore(); }
    }
    ctx.restore();
}
// ---------------------------------------------------------------- graveyard
function graves(ctx, t, yH, o = {}) {
    const r = rngFrom(o.seed || 8), rows = o.rows || 6;
    for (let j = 0; j < rows; j++) {
        const z = 0.35 + j / rows * 0.9, y = yH + j * j * 22 + j * 60, n = Math.floor(5 + (rows - j));
        for (let i = 0; i < n; i++) {
            const x = (i + 0.5) / n * W * 1.4 - W * 0.2 + (r() - 0.5) * 60 + (j % 2) * 40, fresh = r() < (o.fresh ?? 0.6);
            ctx.save(); ctx.translate(x, y); ctx.scale(z, z); ctx.strokeStyle = INK; ctx.lineWidth = 3;
            if (fresh) { ctx.fillStyle = '#3a2a1a'; ctx.beginPath(); ctx.ellipse(0, 0, 120, 30, 0, Math.PI, TAU); ctx.fill(); ctx.stroke(); }
            if (r() < 0.55) { ctx.fillStyle = '#5a4a3a'; ctx.fillRect(-8, -150, 16, 150); ctx.fillRect(-50, -120, 100, 16); ctx.strokeRect(-8, -150, 16, 150); ctx.strokeRect(-50, -120, 100, 16); }
            else { ctx.fillStyle = '#8a8070'; ctx.beginPath(); ctx.moveTo(-40, 0); ctx.lineTo(-40, -110); ctx.arc(0, -110, 40, Math.PI, 0); ctx.lineTo(40, 0); ctx.closePath(); ctx.fill(); ctx.stroke(); }
            ctx.restore();
        }
    }
}
// overhead city: a grid of roofs between streets (the "greene country towne" grid), chimney smoke, birds
function overheadCity(ctx, t, o = {}) {
    const y = o.yel ?? YEL(t);
    ctx.fillStyle = col(mix('#5a4a32', '#6a6028', y)); ctx.fillRect(-2000, -2000, W + 4000, H + 4000);
    const r = rngFrom(o.seed || 11), bs = 520, st = 70;
    for (let bx = -4; bx < 6; bx++) for (let by = -4; by < 7; by++) {
        const x0 = bx * (bs + st), y0 = by * (bs * 0.8 + st);
        ctx.fillStyle = '#4a3a2a'; ctx.fillRect(x0, y0, bs, bs * 0.8);
        for (let i = 0; i < 8; i++) for (let k = 0; k < 2; k++) {
            const hx = x0 + i * bs / 8, hy = y0 + k * bs * 0.4, hw = bs / 8 - 4, hh = bs * 0.4 - 6;
            const c = ['#6a3a2a', '#5a3428', '#7a4a32', '#4a3a30', '#6a4a3a'][Math.floor(r() * 5)];
            ctx.fillStyle = col(c); ctx.fillRect(hx + 2, hy + 3, hw, hh); ctx.fillStyle = col(shade(c, -0.3)); ctx.fillRect(hx + 2, hy + 3 + hh / 2, hw, hh / 2);
            ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.lineWidth = 2; ctx.strokeRect(hx + 2, hy + 3, hw, hh);
            ctx.fillStyle = '#2a1a12'; ctx.fillRect(hx + hw * 0.6, hy + hh * 0.3, 10, 10);
            if (o.lit && r() < 0.15) glow(ctx, hx + hw / 2, hy + hh / 2, 40, '#ffb050', 0.4 * o.lit);
        }
    }
    if (o.people) for (let i = 0; i < o.people; i++) { const ax = ((hash(i) * 10 | 0) - 4) * (bs + st) - st / 2, ay = ((hash(i * 3) * 2400 + t * (30 + hash(i * 7) * 80) * (i % 2 ? 1 : -1)) % 2600) - 600; ctx.fillStyle = '#1a1410'; ellipse(ctx, ax + (hash(i * 5) - 0.5) * 40, ay, 9, 9); ctx.fill(); ctx.fillStyle = ['#6a2a22', '#e0d4b8', '#2a3a4a', '#4a3a2a'][i % 4]; ellipse(ctx, ax + (hash(i * 5) - 0.5) * 40, ay + 4, 12, 16); ctx.fill(); }
    if (o.smoke) for (let i = 0; i < o.smoke; i++) smokeColumn(ctx, hash(i * 9) * W * 1.4 - 200, hash(i * 13) * H, t, { seed: i, s: 1.6, a: 0.3, wind: 40, rise: 20, col: '#3a3228' });
}
