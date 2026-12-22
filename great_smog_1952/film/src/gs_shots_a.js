// ============================================================================
// THE GREAT SMOG OF LONDON · OPENING (0 - 15 s), shots 1-2: the cough and the soot.
// Times on the music clock: bar 1 = 0.000, bar 2 = 1.791, bar 3 = 3.582, bar 4 = 5.373 ... (134 BPM).
// ============================================================================
'use strict';
const GSP = {
    street: { grade: 'rgba(60,80,120,0.16)', vig: 0.7, grain: 0.07 }, smog: { grade: 'rgba(120,100,40,0.2)', vig: 0.85, grain: 0.08 },
    cough: { grade: 'rgba(110,96,40,0.16)', vig: 0.9, grain: 0.08 }, family: { grade: 'rgba(130,80,30,0.18)', vig: 0.8, grain: 0.078 },
    cold: { grade: 'rgba(50,80,140,0.2)', vig: 0.75, grain: 0.07 } };
// a hit envelope: a small anticipation (negative) before the impact, a fast attack, an exponential settle
function gsHit(d, ant = 0.12, att = 0.07, tau = 0.22) { if (d < -ant) return 0; if (d < 0) return -0.35 * smooth((d + ant) / ant); if (d < att) return lerp(-0.35, 1, smooth(d / att)); return Math.exp(-(d - att) / tau); }
// ---------------------------------------------------------------- S1 · 0.000 - 1.567 · THE COUGH (extreme close-up)
// Three coughs from the recording (0.04, 0.59, 1.02 s; the third, smaller one under "In 1952"): each one an
// inhale (head lifts, shoulders rise), the spasm (head pitched down into the fist, lids screwed shut, the cap peak
// dips, the fist presses and shakes), then a watery-eyed recovery. On the last beat his eyes open and drop to the cloth.
const GS_COUGHS = [[0.04, 1], [0.59, 0.95], [1.02, 0.5]];
function gsCoughSpasm(t) { let s = 0; for (const [c, a] of GS_COUGHS) s += a * gsHit(t - c, 0.14, 0.06, 0.2); return s; }
const GS_S1BG = { done: false, c: null };
shot(0, GS_T(1, 4) + 0.224, (ctx, lt, t, dur) => {
    const sp = gsCoughSpasm(lt), spP = Math.max(0, sp), look = smooth(span(lt, 1.24, 1.5));
    const cam = { x: Math.sin(lt * 1.3) * 4, y: -spP * 20, z: 1 + 0.035 * lt / dur + 0.03 * spP, r: -0.015 + fbm(lt * 3, 4) * 0.004 };
    // the background (the smog street, rendered once, thrown far out of focus) drifting with the platform's sway
    if (!GS_S1BG.done) { const c = GS_S1BG.c = mkCanvas(W, H), x = c.getContext('2d');
        const gv = Object.assign({}, GSV); Object.assign(GSV, { camX: -1.2, vy: 1080 }); let L = [];
        gsStreet(x, 0, { smog: 1, vis: 16, street: c2 => { L = gsStreetLife(c2, 0, { smog: 1 }); } }); gsHalos(x, L, 1); Object.assign(GSV, gv); GS_S1BG.done = true; }
    layer(ctx, cam, 0.4, () => { ctx.save(); ctx.filter = 'blur(9px)'; ctx.drawImage(GS_S1BG.c, -160 - lt * 30, -420, W * 1.35, H * 1.35); ctx.filter = 'none'; ctx.restore(); gsDriftSmog(ctx, lt, 0.22, 11); });
    layer(ctx, cam, 0.8, () => soft(ctx, 'cpole', 3, c => { c.fillStyle = lg(c, 900, 0, 1080, 0, [[0, 'rgba(120,40,30,0)'], [0.3, '#5a1c16'], [1, '#2a0c0a']]); c.fillRect(900, -100, 220, H + 200);
        c.fillStyle = lg(c, 960, 0, 1080, 0, [[0, '#d8c8a0'], [1, '#8a7a58']]); c.fillRect(985, -100, 135, H + 200); glow(c, 1030, 380, 260, '#ffc070', 0.6);
        c.fillStyle = lg(c, 896, 0, 950, 0, [[0, '#4a4a50'], [0.35, '#f4f4f0'], [0.6, '#9a9aa0'], [1, '#3a3a40']]); c.fillRect(896, -100, 54, H + 200);
        c.fillStyle = '#c82820'; c.beginPath(); c.roundRect(880, 880, 86, 60, 10); c.fill(); c.fillStyle = '#e8e0d0'; ellipse(c, 923, 910, 16, 16); c.fill(); }));
    const H_ = gsHarry({ eyeTilt: -0.45 });
    const ex = Object.assign({}, TT_EX.cough, { yaw: -0.1 + fbm(lt * 2, 9) * 0.03, roll: -0.06 + sp * 0.085, pitch: 0.26 + sp * 0.2 - look * 0.06, lookX: 0, lookY: look * 0.7,
        tear: 0.6 + 0.3 * clamp(lt / 1.2), blink: lerp(clamp(0.5 + spP * 0.8), 0.35, look), squint: lerp(clamp(0.8 + spP * 0.4), 0.55, look), strain: 0.3 + 0.3 * spP,
        browIn: 1, browDown: lerp(0.5 + 0.4 * spP, 0.2, look), browUp: lerp(0.2, 0.55, look), cheek: 0.15 + 0.2 * spP, frown: 1, asym: 0.4, pallor: 0.25, flush: 0.3 + 0.25 * clamp(lt / 1.2) + 0.1 * spP,
        sweat: 0.45, veins: 0.35 + 0.25 * spP, shoulders: 0.4 + 0.95 * spP, breath: Math.sin(lt * 9) * 0.3 * (1 - spP) });
    const tr = [fbm(lt * 14, 2) * 7 * (0.3 + spP), fbm(lt * 14, 3) * 7 * (0.3 + spP)];
    layer(ctx, cam, 1, () => {
        const fx0 = 520 - 16 * sp + tr[0], fy0 = 742 + 100 * sp + tr[1], fs = 2.05;
        ttFace(ctx, fx0, fy0, fs, H_, ex, GS_LT_COUGH, t);
        ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = lg(ctx, 300, 0, 900, 0, [[0, 'rgba(255,255,255,1)'], [0.55, 'rgba(250,246,236,1)'], [1, 'rgba(160,150,140,1)']]); ctx.fillRect(-200, -200, 1500, 2400); ctx.restore();
        ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = lg(ctx, 0, fy0 - 260, 0, fy0 - 90, [[0, 'rgba(150,134,118,1)'], [1, 'rgba(255,255,255,1)']]); ctx.beginPath(); ctx.ellipse(fx0, fy0 - 270, 300, 190, -0.05, 0, Math.PI); ctx.fill(); ctx.restore();
        // the fist with the handkerchief follows the head (pressed into the mouth), shaking on each spasm
        const press = 14 * spP, mx = fx0 + 46 * fs * 0.6 - 10, my = fy0 + 120 * fs - press, fist = [mx + 60 + tr[0] * 0.6, my + 330 + tr[1]], fa = -0.42 + sp * 0.1;
        b5Sleeve(ctx, 1150, 2150, fist[0] + 20, fist[1] + 30, 200, 112, GS_NAVY, '#141c30', 0);
        gsHankySheet(ctx, mx, my, fs * 0.84 * (1 - 0.02 * spP), { grip: [fist[0] - 70, fist[1] - 250], soot: 0.22, lx: -0.5, seed: 29 });
        gsHankyTail(ctx, { x: fist[0] + 40, y: fist[1] - 150, s: 1.2, ang: -0.35 + Math.sin(lt * 5) * 0.04 + spP * 0.06, lx: -0.5, sway: -0.3 + Math.sin(lt * 4) * 0.15 });
        gsFist(ctx, fist[0], fist[1], 1.75 * (1 + 0.012 * spP), fa, GS_SKIN.harry, { lx: -0.5 });
    });
    bd2Light(ctx, '#8a8064', [{ x: 160, y: 600, r: 1500, c: '#e8dcae', k: 0.7 }, { x: 1080, y: 600, r: 900, c: '#ffb860', k: 0.45 }]);
    // the cough's breath: a faint grey plume escaping round the cloth on each spasm
    for (const [c, a] of GS_COUGHS) { const d = lt - c; if (d > 0 && d < 0.7) gsPuff(ctx, 760 + d * 220, 1060 - d * 160, 60 + d * 260, 0.16 * a * Math.exp(-d / 0.3) * smooth(d / 0.05), '#8a8270', c * 10); }
    gsSootSpecks(ctx, t, 80);
}, { post: GSP.cough });
// a slow, soft, drifting smog layer (big soft lobes, independently moving): used over blurred plates
function gsDriftSmog(ctx, t, a, seed, colr = '120,104,58') {
    const r = rngFrom(seed); ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    for (let k = 0; k < 9; k++) { const x = (r() * 1.6 - 0.3) * W + t * (20 + r() * 40) * (r() < 0.5 ? 1 : -1), y = r() * H, rad = 260 + r() * 420, g = ctx.createRadialGradient(x, y, 0, x, y, rad);
        const aa = a * (0.5 + r() * 0.5) * (0.75 + 0.25 * Math.sin(t * (0.6 + r()) + k)); g.addColorStop(0, `rgba(${colr},${aa})`); g.addColorStop(1, `rgba(${colr},0)`); ctx.fillStyle = g; ctx.fillRect(x - rad, y - rad, rad * 2, rad * 2); }
    ctx.restore();
}
function gsPuff(ctx, x, y, rad, a, colr, seed) { if (a < 0.004) return; const r = rngFrom(seed | 0); ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    for (let k = 0; k < 5; k++) { const px = x + (r() - 0.5) * rad * 0.8, py = y + (r() - 0.5) * rad * 0.5, rr = rad * (0.4 + r() * 0.5), g = ctx.createRadialGradient(px, py, 0, px, py, rr); g.addColorStop(0, col(colr, a)); g.addColorStop(1, col(colr, 0)); ctx.fillStyle = g; ctx.fillRect(px - rr, py - rr, rr * 2, rr * 2); }
    ctx.restore(); }
// ---------------------------------------------------------------- S2 · 1.567 - 2.687 · THE SOOT (his point of view)
// He lowers the cloth from his mouth and opens it between his hands: a black-brown stain where he coughed, flecks
// sprayed round it. Below, out of focus, the platform's slatted floor and the road. The hands tremble as he understands.
shot(GS_T(1, 4) + 0.224, GS_T(2, 2), (ctx, lt, t, dur) => {
    const up = easeOut(clamp(lt / 0.24), 3), spread = lerp(0.72, 1, easeInOut(clamp(lt / 0.36), 2)), fear = smooth(span(lt, 0.25, 0.6));
    const cam = { x: 0, y: lerp(30, 0, up), z: 1 + 0.1 * easeInOut(clamp((lt - 0.12) / 0.6), 2), r: 0.02 };
    layer(ctx, cam, 0.5, () => gsPlatformFloorPOV(ctx, lt));
    layer(ctx, cam, 1, () => {
        const sh = k => fbm(lt * 16, k) * (1.2 + 5 * fear);
        gsPalmCloth(ctx, 545 + sh(1), lerp(1500, 1040, up) + sh(2), 1, { open: spread, t: lt, fear, skin: GS_SKIN.harry, seed: 29 });
    });
    bd2Light(ctx, '#7a7050', [{ x: 300, y: 300, r: 1400, c: '#e8dcae', k: 0.6 }, { x: 1000, y: 900, r: 900, c: '#ffb860', k: 0.35 }]);
    gsSootSpecks(ctx, t, 60);
}, { post: GSP.cough });
// the rear platform's floor seen from above, far out of focus: slatted treads, the edge strip, the road beyond, his boots
function gsPlatformFloorPOV(ctx, lt) {
    soft(ctx, 'povFloor', 4, c => {
        c.fillStyle = lg(c, 0, 0, 0, H, [[0, '#4a4234'], [0.5, '#3a3226'], [1, '#2a241a']]); c.fillRect(-100, -100, W + 200, H + 200);
        for (let k = -6; k < 30; k++) { const y = k * 70; c.fillStyle = k % 2 ? '#5a4c38' : '#4a3e2e'; c.beginPath(); c.moveTo(-100, y); c.lineTo(W + 100, y - 120); c.lineTo(W + 100, y - 92); c.lineTo(-100, y + 28); c.closePath(); c.fill(); }
        // the platform edge (a yellow-white nosing) and the road beyond, smoggy, with a lamp's bokeh
        c.fillStyle = '#c8b880'; c.beginPath(); c.moveTo(-100, 640); c.lineTo(W + 100, 300); c.lineTo(W + 100, 330); c.lineTo(-100, 672); c.closePath(); c.fill();
        c.fillStyle = '#5a5444'; c.beginPath(); c.moveTo(-100, -100); c.lineTo(W + 100, -100); c.lineTo(W + 100, 300); c.lineTo(-100, 640); c.closePath(); c.fill();
        glow(c, 860, 120, 160, '#ffd890', 0.5);
        // his boots and the navy trouser legs, at the bottom of the frame
        for (const [x, a] of [[330, 0.2], [700, -0.15]]) { c.save(); c.translate(x, 1700); c.rotate(a); c.fillStyle = '#141820'; c.fillRect(-90, -300, 180, 300); c.fillStyle = '#0c0a0a'; ellipse(c, 0, 40, 120, 80); c.fill(); c.fillStyle = 'rgba(255,230,180,0.2)'; ellipse(c, -30, 10, 50, 18); c.fill(); c.restore(); }
        // a dropped ticket
        c.save(); c.translate(820, 1180); c.rotate(-0.4); c.fillStyle = '#d8c070'; c.fillRect(-30, -50, 60, 100); c.restore();
    });
    gsDriftSmog(ctx, lt, 0.2, 5);
}
// the handkerchief held open by its two top corners (thumbs on the front, fingers behind), hanging in soft folds,
// the soot stain where the mouth was. L, R: the two held corners.
function gsHankyHeld(ctx, L, R, o = {}) {
    const lt = o.t || 0, sp = o.spread ?? 1, r = rngFrom(o.seed || 1), S = o.skin;
    const mid = [(L[0] + R[0]) / 2, (L[1] + R[1]) / 2], wdt = Math.hypot(R[0] - L[0], R[1] - L[1]), hang = 600 * (0.8 + 0.2 * sp), sw = Math.sin(lt * 3.1) * 14;
    const BL = [L[0] + 40 + sw * 0.6, L[1] + hang], BR = [R[0] - 40 + sw, R[1] + hang + 20];
    // the hands behind the cloth: the heels of the hands and the wrists below each corner, the sleeves from the frame edge
    for (const [P, sd] of [[L, -1], [R, 1]]) {
        b5Sleeve(ctx, P[0] + sd * 260, 2100, P[0] + sd * 70, P[1] + 330, 150, 96, GS_NAVY, '#141c30', 0);
        ctx.save(); ctx.translate(P[0], P[1]);
        const g = lg(ctx, sd * -40, 0, sd * 100, 0, [[0, gsCol(shade(S.base, 0.12))], [1, gsCol(shade(S.base, 0.45))]]);
        ctx.beginPath(); ctx.moveTo(sd * -20, -20); ctx.bezierCurveTo(sd * 50, -50, sd * 105, -10, sd * 98, 80); ctx.bezierCurveTo(sd * 92, 200, sd * 84, 300, sd * 74, 340); ctx.lineTo(sd * -10, 340); ctx.bezierCurveTo(sd * 0, 200, sd * -30, 60, sd * -20, -20); ctx.closePath();
        ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = TT_INK; ctx.lineWidth = 4; ctx.stroke();
        // the index and middle fingers curling over the top edge from behind
        for (const [fx, fl] of [[sd * 18, 22], [sd * 56, 16]]) { b5Cap(ctx, fx, 0, 21, fx + sd * 10, -10 - fl, 19); ctx.fillStyle = TT_INK; ctx.fill(); b5Cap(ctx, fx, 0, 18, fx + sd * 10, -10 - fl, 16); ctx.fillStyle = lg(ctx, fx - 18, 0, fx + 18, 0, [[0, gsCol(tint(S.base, 0.06))], [1, gsCol(shade(S.base, 0.28))]]); ctx.fill();
            }
        ctx.restore();
    }
    // the cloth: sagging top edge between the corners, the two free corners hanging, a hem all round
    const top = [L, [lerp(L[0], R[0], 0.33), lerp(L[1], R[1], 0.33) + 50 * (1.15 - sp)], [lerp(L[0], R[0], 0.66), lerp(L[1], R[1], 0.66) + 46 * (1.15 - sp)], R];
    const pts = [...top, [R[0] + 14, R[1] + hang * 0.5], BR, [lerp(BL[0], BR[0], 0.5), BL[1] + 30 + sw * 0.3], BL, [L[0] - 14, L[1] + hang * 0.5]];
    const path = () => smoothPath(ctx, pts, true, 0.2);
    ctx.fillStyle = TT_INK; ctx.save(); path(); ctx.lineWidth = 7; ctx.strokeStyle = TT_INK; ctx.stroke(); ctx.restore();
    path(); ctx.fillStyle = lg(ctx, 0, L[1], 0, BL[1], [[0, '#f6f2e8'], [0.6, '#ece6d6'], [1, '#d4ccb8']]); ctx.fill();
    ctx.save(); path(); ctx.clip();
    // tension folds radiating from each held corner, and the hanging folds below
    for (const [P, sd] of [[L, 1], [R, -1]]) for (let k = 0; k < 4; k++) { const a = 0.35 + k * 0.28, len = 220 + k * 90;
        ctx.strokeStyle = 'rgba(120,108,84,0.32)'; ctx.lineWidth = 10 - k * 1.5; ctx.beginPath(); ctx.moveTo(P[0] + sd * 10, P[1] + 10); ctx.quadraticCurveTo(P[0] + sd * Math.cos(a) * len * 0.6, P[1] + Math.sin(a) * len * 0.5 + 20, P[0] + sd * Math.cos(a) * len, P[1] + Math.sin(a) * len); ctx.stroke();
        ctx.strokeStyle = 'rgba(255,255,250,0.5)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(P[0] + sd * 16, P[1] + 4); ctx.quadraticCurveTo(P[0] + sd * Math.cos(a) * len * 0.6 + sd * 8, P[1] + Math.sin(a) * len * 0.5 + 12, P[0] + sd * Math.cos(a) * len + sd * 8, P[1] + Math.sin(a) * len - 6); ctx.stroke(); }
    for (let k = 0; k < 5; k++) { const x = lerp(BL[0], BR[0], 0.12 + k * 0.19) + sw * 0.4; ctx.strokeStyle = 'rgba(110,98,76,0.28)'; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(x - 10, mid[1] + 220); ctx.quadraticCurveTo(x + 8, mid[1] + 420, x + (k - 2) * 10, BL[1] + 40); ctx.stroke(); }
    // the stain: where his mouth was (upper middle), a dense black-brown core feathering out, flecks sprayed round it
    const sx = mid[0] + 10, sy = mid[1] + 200, so = o.soot ?? 1;
    for (let k = 0; k < 26; k++) { const ang = r() * TAU, d = Math.pow(r(), 1.6) * 130, rr = 30 + r() * 70, x = sx + Math.cos(ang) * d * 1.3, y = sy + Math.sin(ang) * d * 0.8, g = ctx.createRadialGradient(x, y, 0, x, y, rr);
        g.addColorStop(0, `rgba(44,34,20,${0.28 * so})`); g.addColorStop(0.6, `rgba(70,56,34,${0.12 * so})`); g.addColorStop(1, 'rgba(90,76,50,0)'); ctx.fillStyle = g; ctx.fillRect(x - rr, y - rr, rr * 2, rr * 2); }
    ctx.save(); ctx.filter = 'blur(5px)'; ctx.fillStyle = `rgba(40,30,18,${0.5 * so})`; ctx.beginPath(); for (let k = 0; k <= 24; k++) { const a = k / 24 * TAU, rr = 50 + gsN2(Math.cos(a) * 2 + 3, Math.sin(a) * 2 + 3, 7) * 40; k ? ctx.lineTo(sx + Math.cos(a) * rr * 1.35, sy + Math.sin(a) * rr * 0.75) : ctx.moveTo(sx + Math.cos(a) * rr * 1.35, sy + Math.sin(a) * rr * 0.75); } ctx.closePath(); ctx.fill();
    ctx.fillStyle = `rgba(16,12,8,${0.45 * so})`; ellipse(ctx, sx - 10, sy + 4, 40, 18, 0.1); ellipse(ctx, sx + 30, sy - 6, 22, 12, -0.3); ctx.fill(); ctx.restore();
    ctx.save(); ctx.filter = 'blur(7px)'; ctx.fillStyle = `rgba(50,38,22,${0.3 * so})`; ellipse(ctx, sx + 60, sy + 34, 70, 26, 0.35); ctx.fill(); ellipse(ctx, sx - 70, sy + 20, 50, 20, -0.3); ctx.fill(); ctx.restore();
    ctx.fillStyle = `rgba(120,110,90,${0.3 * so})`; ellipse(ctx, sx - 24, sy - 8, 22, 6, 0.1); ctx.fill();   // a wet sheen
    for (let k = 0; k < 70; k++) { const ang = r() * TAU, d = 90 + Math.pow(r(), 0.7) * 200, x = sx + Math.cos(ang) * d * 1.3, y = sy + Math.sin(ang) * d * 0.75; ctx.fillStyle = `rgba(30,24,14,${(0.25 + r() * 0.5) * so})`; ellipse(ctx, x, y, 1.5 + r() * 5, 1.5 + r() * 4); ctx.fill(); }
    // the hem and the embroidered initial in the far corner
    ctx.restore(); ctx.save(); path(); ctx.strokeStyle = 'rgba(150,140,118,0.8)'; ctx.lineWidth = 3; ctx.setLineDash([10, 7]); ctx.translate(0, 0); ctx.stroke(); ctx.restore();
    ctx.save(); ctx.translate(BR[0] - 70, BR[1] - 60); ctx.rotate(-0.1); ctx.fillStyle = 'rgba(40,70,140,0.75)'; ctx.font = 'italic 700 54px Cormorant Garamond'; ctx.textAlign = 'center'; ctx.fillText('H', 0, 0); ctx.restore();
    path(); ctx.strokeStyle = TT_INK; ctx.lineWidth = 3.5; ctx.stroke();
    // the thumbs on the front, pressing the corners (nail toward us)
    for (const [P, sd] of [[L, 1], [R, -1]]) { ctx.save(); ctx.translate(P[0] + sd * 6, P[1] + 22); ctx.rotate(sd * 0.95);
        b5Cap(ctx, -sd * 30, 40, 27, sd * 30, -14, 23); ctx.fillStyle = TT_INK; ctx.fill(); b5Cap(ctx, -sd * 30, 40, 24, sd * 30, -14, 20); ctx.fillStyle = lg(ctx, -30, 0, 30, 0, [[0, gsCol(tint(S.base, 0.1))], [1, gsCol(shade(S.base, 0.25))]]); ctx.fill();
        ctx.fillStyle = '#efd2c4'; ellipse(ctx, sd * 22, -8, 15, 12, sd * 0.4); ctx.fill(); ctx.strokeStyle = 'rgba(120,70,60,0.5)'; ctx.lineWidth = 2; ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,0.4)'; ellipse(ctx, sd * 18, -12, 5, 4); ctx.fill();
        ctx.strokeStyle = gsCol(shade(S.base, 0.3), 0.6); ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(-sd * 4, 18); ctx.lineTo(sd * 8, 10); ctx.stroke(); ctx.restore(); }
}

// his right hand, palm up, seen from his own eyes (fingers away from us, the thumb on the right), the crumpled
// handkerchief lying open across it: the four fingertips peep over the far edge, the thumb pins the near right side,
// the cloth's free corners droop over the sides of the hand. The stain is in the middle, where his mouth was.
function gsPalmCloth(ctx, x, y, s, o = {}) {
    const S = o.skin, lt = o.t || 0, op = o.open ?? 1, r = rngFrom(o.seed || 3), base = S.base, dk = gsCol(shade(base, 0.35)), lt_ = gsCol(tint(base, 0.12));
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    // the sleeve and the white cuff from the bottom of the frame
    b5Sleeve(ctx, 60, 1100, 10, 330, 230, 170, GS_NAVY, '#141c30', 0);
    ctx.fillStyle = '#e8e2d4'; ctx.beginPath(); ctx.ellipse(10, 330, 150, 46, 0.05, 0, TAU); ctx.fill(); ctx.strokeStyle = TT_INK; ctx.lineWidth = 4; ctx.stroke();
    // the palm (the heel of the hand nearest us, broad) and the fingers foreshortened away from us
    const cur = lerp(0.35, 0.1, op);   // the fingers straighten as he opens the hand
    const F = [[-150, -350, 30, 0.12], [-55, -405, 32, 0.04], [42, -398, 31, -0.03], [128, -335, 27, -0.12]];   // tip x, tip y, radius, lean
    const palm = () => { ctx.beginPath(); ctx.moveTo(-160, 300); ctx.bezierCurveTo(-230, 160, -215, -120, -170, -200); ctx.lineTo(160, -190); ctx.bezierCurveTo(205, -90, 215, 150, 150, 300); ctx.bezierCurveTo(70, 350, -80, 350, -160, 300); ctx.closePath(); };
    ctx.lineJoin = 'round';
    ctx.save(); ctx.lineWidth = 9; ctx.strokeStyle = TT_INK; palm(); ctx.stroke(); ctx.restore();
    for (const [fx, fy, fr] of F) { b5Cap(ctx, fx * 0.9, -170, fr + 4, fx, fy * (1 - cur) - 170 * cur, fr * 0.86 + 4); ctx.fillStyle = TT_INK; ctx.fill(); }
    palm(); ctx.fillStyle = rg(ctx, -40, 40, 10, 330, [[0, lt_], [0.6, base], [1, dk]]); ctx.fill();
    for (const [fx, fy, fr] of F) { b5Cap(ctx, fx * 0.9, -170, fr, fx, fy * (1 - cur) - 170 * cur, fr * 0.86); ctx.fillStyle = lg(ctx, fx - fr, 0, fx + fr, 0, [[0, lt_], [0.5, base], [1, dk]]); ctx.fill();
        // the finger pads and creases (palm side)
        const ty = fy * (1 - cur) - 170 * cur; ctx.strokeStyle = gsCol(shade(base, 0.4), 0.5); ctx.lineWidth = 3; for (const u of [0.35, 0.68]) { const yy = lerp(-170, ty, u); ctx.beginPath(); ctx.moveTo(lerp(fx * 0.9, fx, u) - fr * 0.6, yy); ctx.quadraticCurveTo(lerp(fx * 0.9, fx, u), yy + 6, lerp(fx * 0.9, fx, u) + fr * 0.6, yy); ctx.stroke(); }
        ctx.fillStyle = gsCol(tint(base, 0.2), 0.5); ellipse(ctx, fx - fr * 0.2, ty + fr * 0.4, fr * 0.45, fr * 0.6); ctx.fill(); }
    // palm lines (they show between the cloth's edges near the wrist)
    ctx.strokeStyle = gsCol(shade(base, 0.45), 0.55); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-150, 120); ctx.quadraticCurveTo(-20, 60, 140, 150); ctx.moveTo(-60, 250); ctx.quadraticCurveTo(-30, 140, 60, 40); ctx.stroke();
    // the cloth: an irregular crumpled square, draped over the palm and the fingers' roots, corners drooping off both sides
    const sw = Math.sin(lt * 3.3) * 10, N = 30, pts = [];
    for (let k = 0; k < N; k++) { const a = k / N * TAU, ca = Math.cos(a), sa = Math.sin(a), sq = 1 / Math.max(Math.abs(ca), Math.abs(sa)) ** 0.55;
        let rx = 300 * op + 40, ry = 300; let px = ca * rx * sq, py = sa * ry * sq * 0.9 - 30;
        if (sa > 0.3) py += 40 * sa;                                  // the near edge sags toward the wrist
        if (Math.abs(ca) > 0.45) { py += 150 * (Math.abs(ca) - 0.45) * 2.6; px += Math.sign(ca) * 20 + sw * Math.sign(ca) * 0.6; }   // the sides droop over the hand's edges
        px += gsN2(k * 0.7, 3, 11) * 70 - 35; py += gsN2(k * 0.7, 7, 11) * 60 - 30; pts.push([px, py]); }
    const cp = () => smoothPath(ctx, pts, true, 0.35);
    ctx.save(); cp(); ctx.lineWidth = 8; ctx.strokeStyle = TT_INK; ctx.stroke(); ctx.restore();
    cp(); ctx.fillStyle = lg(ctx, -300, -300, 300, 300, [[0, '#f8f4ea'], [0.55, '#ebe4d2'], [1, '#c8bea6']]); ctx.fill();
    ctx.save(); cp(); ctx.clip();
    // soft crumple folds: curved ridges (light) with shadowed valleys, following the mounds of the hand
    ctx.save(); ctx.filter = 'blur(10px)';
    for (let k = 0; k < 14; k++) { const ax = (r() - 0.5) * 560, ay = (r() - 0.5) * 480 - 20, rx = 50 + r() * 90, ry = 22 + r() * 40, an = (r() - 0.5) * 2;
        ctx.fillStyle = 'rgba(96,82,58,0.22)'; ellipse(ctx, ax + 10, ay + 14, rx, ry, an); ctx.fill();
        ctx.fillStyle = 'rgba(255,254,248,0.55)'; ellipse(ctx, ax - 6, ay - 8, rx * 0.7, ry * 0.5, an); ctx.fill(); }
    ctx.restore();
    // a few crisp crease valleys where the cloth folds sharply (short, tapered)
    for (let k = 0; k < 6; k++) { const ax = (r() - 0.5) * 460, ay = (r() - 0.5) * 380, an = r() * TAU, l = 40 + r() * 70;
        ctx.strokeStyle = 'rgba(100,86,60,0.35)'; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.quadraticCurveTo(ax + Math.cos(an) * l * 0.5 + 8, ay + Math.sin(an) * l * 0.5 + 8, ax + Math.cos(an) * l, ay + Math.sin(an) * l); ctx.stroke(); }
    // the drooping sides fall into shadow; the far edge catches the light
    ctx.fillStyle = lg(ctx, -380, 0, 380, 0, [[0, 'rgba(70,60,40,0.35)'], [0.2, 'rgba(70,60,40,0)'], [0.8, 'rgba(70,60,40,0)'], [1, 'rgba(70,60,40,0.45)']]); ctx.fillRect(-500, -500, 1000, 1000);
    // the stain
    const sx = -10, sy = -60, so = 1;
    for (let k = 0; k < 26; k++) { const ang = r() * TAU, d = Math.pow(r(), 1.6) * 110, rr = 28 + r() * 60, px = sx + Math.cos(ang) * d * 1.3, py = sy + Math.sin(ang) * d * 0.85, g = ctx.createRadialGradient(px, py, 0, px, py, rr);
        g.addColorStop(0, `rgba(44,34,20,${0.26 * so})`); g.addColorStop(0.6, `rgba(70,56,34,${0.1 * so})`); g.addColorStop(1, 'rgba(90,76,50,0)'); ctx.fillStyle = g; ctx.fillRect(px - rr, py - rr, rr * 2, rr * 2); }
    ctx.save(); ctx.filter = 'blur(5px)'; ctx.fillStyle = 'rgba(36,26,14,0.55)'; ctx.beginPath(); for (let k = 0; k <= 24; k++) { const a = k / 24 * TAU, rr = 46 + gsN2(Math.cos(a) * 2 + 3, Math.sin(a) * 2 + 3, 7) * 38; k ? ctx.lineTo(sx + Math.cos(a) * rr * 1.35, sy + Math.sin(a) * rr * 0.8) : ctx.moveTo(sx + Math.cos(a) * rr * 1.35, sy + Math.sin(a) * rr * 0.8); } ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(16,12,8,0.5)'; ellipse(ctx, sx - 8, sy + 4, 38, 17, 0.1); ellipse(ctx, sx + 28, sy - 6, 20, 11, -0.3); ctx.fill();
    ctx.fillStyle = 'rgba(50,38,22,0.3)'; ellipse(ctx, sx + 64, sy + 32, 66, 24, 0.35); ctx.fill(); ellipse(ctx, sx - 70, sy + 18, 48, 18, -0.3); ctx.fill(); ctx.restore();
    ctx.fillStyle = 'rgba(130,120,96,0.35)'; ellipse(ctx, sx - 22, sy - 10, 20, 6, 0.1); ctx.fill();
    for (let k = 0; k < 60; k++) { const ang = r() * TAU, d = 80 + Math.pow(r(), 0.7) * 170, px = sx + Math.cos(ang) * d * 1.3, py = sy + Math.sin(ang) * d * 0.8; ctx.fillStyle = `rgba(30,24,14,${0.2 + r() * 0.5})`; ellipse(ctx, px, py, 1.5 + r() * 4.5, 1.5 + r() * 3.5); ctx.fill(); }
    ctx.restore();
    // the hem: a stitched edge just inside the outline; the blue initial in the drooping corner
    ctx.save(); cp(); ctx.clip(); ctx.strokeStyle = 'rgba(150,138,112,0.75)'; ctx.lineWidth = 3; ctx.setLineDash([9, 7]); ctx.save(); ctx.scale(0.93, 0.93); cp(); ctx.stroke(); ctx.restore(); ctx.restore();
    ctx.save(); ctx.translate(-250, 150); ctx.rotate(0.5); ctx.fillStyle = 'rgba(40,70,140,0.7)'; ctx.font = 'italic 700 52px Cormorant Garamond'; ctx.textAlign = 'center'; ctx.fillText('H', 0, 0); ctx.restore();
    cp(); ctx.strokeStyle = TT_INK; ctx.lineWidth = 3.5; ctx.stroke();
    // a shadow line where the cloth's far edge lies over the fingers
    // the thumb, on the right, lying over the cloth and pinning it: seen from above (the nail toward us)
    ctx.save(); ctx.translate(230, 80); ctx.rotate(-0.55 + (1 - op) * 0.2);
    b5Cap(ctx, 30, 190, 66, -10, -112, 36); ctx.fillStyle = TT_INK; ctx.fill(); b5Cap(ctx, 30, 190, 62, -10, -112, 32);
    ctx.fillStyle = lg(ctx, -40, 0, 60, 0, [[0, lt_], [0.55, base], [1, dk]]); ctx.fill();
    ctx.fillStyle = '#efd0c2'; ctx.beginPath(); ctx.ellipse(-8, -112, 24, 30, 0.05, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(120,70,60,0.55)'; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.45)'; ellipse(ctx, -14, -120, 7, 10); ctx.fill();
    ctx.strokeStyle = gsCol(shade(base, 0.35), 0.6); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-14, -30); ctx.quadraticCurveTo(10, -24, 30, -32); ctx.stroke();
    ctx.restore();
    ctx.restore();
}

// the smog street thrown out of focus, shared by the platform close-ups
function gsPlatformBack(ctx, cam, lt) {
    if (!GS_S1BG.done) { const c = GS_S1BG.c = mkCanvas(W, H), x = c.getContext('2d'); const gv = Object.assign({}, GSV); Object.assign(GSV, { camX: -1.2, vy: 1080 }); let L = [];
        gsStreet(x, 0, { smog: 1, vis: 16, street: c2 => { L = gsStreetLife(c2, 0, { smog: 1 }); } }); gsHalos(x, L, 1); Object.assign(GSV, gv); GS_S1BG.done = true; }
    layer(ctx, cam, 0.4, () => { ctx.save(); ctx.filter = 'blur(9px)'; ctx.drawImage(GS_S1BG.c, -160 - lt * 30, -420, W * 1.35, H * 1.35); ctx.filter = 'none'; ctx.restore(); gsDriftSmog(ctx, lt, 0.22, 11); });
}
// ---------------------------------------------------------------- S2b · 2.239 - 3.134 · FEAR (close-up)
// Watery eyes on the cloth; a blink; they come up and past us into the street, and widen: he understands what he is breathing.
shot(GS_T(2, 2), GS_T(2, 4), (ctx, lt, t, dur) => {
    const rise = smooth(span(lt, 0.2, 0.5)), fear = smooth(span(lt, 0.25, 0.7)), bl = Math.exp(-Math.pow((lt - 0.2) / 0.05, 2)), br = Math.sin(lt * 8) * 0.5;
    const cam = { x: 0, y: 0, z: 1.02 - 0.13 * easeIn(clamp(lt / dur), 1.6), r: -0.01 };
    gsPlatformBack(ctx, cam, 1.5 + lt);
    layer(ctx, cam, 0.8, () => soft(ctx, 'cpole', 3, c => { c.fillStyle = lg(c, 900, 0, 1080, 0, [[0, 'rgba(120,40,30,0)'], [0.3, '#5a1c16'], [1, '#2a0c0a']]); c.fillRect(930, -200, 400, H + 400);
        c.fillStyle = lg(c, 985, 0, 1200, 0, [[0, '#d8c8a0'], [1, '#8a7a58']]); c.fillRect(1000, -200, 300, H + 400); glow(c, 1030, 380, 260, '#ffc070', 0.6);
        c.fillStyle = lg(c, 926, 0, 980, 0, [[0, '#4a4a50'], [0.35, '#f4f4f0'], [0.6, '#9a9aa0'], [1, '#3a3a40']]); c.fillRect(926, -200, 54, H + 400); }));
    layer(ctx, cam, 1, () => {
        const ex = Object.assign({}, TT_EX0, { yaw: lerp(0.02, -0.16, rise), roll: -0.03 + fbm(lt * 3, 5) * 0.01, pitch: lerp(0.34, -0.03, rise), lookX: lerp(0.05, -0.35, rise), lookY: lerp(0.85, -0.1, rise),
            open: lerp(0.42, 1.12, fear), wide: 0.75 * fear, blink: clamp(bl), browIn: lerp(0.5, 0.95, fear), browUp: lerp(0.15, 0.9, fear), browDown: 0.2 * (1 - fear), jaw: 0.05 + 0.16 * fear + br * 0.015, frown: lerp(0.5, 0.7, fear), tear: 0.7, pallor: lerp(0.2, 0.5, fear), sweat: 0.45, nostril: 0.5 * fear, shoulders: 0.15 + 0.1 * br, breath: br });
        const fx = 520 + fbm(lt * 9, 2) * 2, fy = 720 - 14 * rise, fs = 1.9;
        ttFace(ctx, fx, fy, fs, gsHarry(), ex, GS_LT_COUGH, t);
        ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = lg(ctx, 300, 0, 900, 0, [[0, '#ffffff'], [0.55, 'rgb(250,246,236)'], [1, 'rgb(165,155,145)']]); ctx.fillRect(-300, -300, 1700, 2600); ctx.restore();
    });
    bd2Light(ctx, '#8a8064', [{ x: 160, y: 600, r: 1500, c: '#e8dcae', k: 0.75 }, { x: 1080, y: 600, r: 900, c: '#ffb860', k: 0.45 }]);
    gsSootSpecks(ctx, t, 90);
}, { post: GSP.cough });
// ---------------------------------------------------------------- S3 · 3.134 - 6.716 · THE PULL-BACK (main title)
// A true dolly: the camera leaves him on the rear platform of his bus and climbs backwards over the crossing. The bus,
// the lamps with their halos, the terraces, then Big Ben fading in the murk; smog rolls in between, at several depths.
const GS_S3 = { xL: -3.75, Z: 9 };
shot(GS_T(2, 4), GS_T(4, 4), (ctx, lt, t, dur) => {
    const u = easeOut(clamp(lt / dur), 2.1), q = GS_S3, gv = Object.assign({}, GSV);
    Object.assign(GSV, { camZ: lerp(q.Z - 1.4, -1.5, u), eye: lerp(1.95, 3.0, u), camX: lerp(-3.2, -2.2, u), vx: lerp(500, 520, u), vy: lerp(800, 1130, u) });
    let L = []; const P = gsHarryFig(), X = q.xL + 0.5, Z = q.Z + 0.22, look = smooth(span(lt, 0.3, 1.2)), br = Math.sin(t * 7) * 0.5;
    const bus = (c, lights) => {
        let F = null; const s = gsS(Z) * 1.55 / 990, sway = Math.sin(t * 1.7) * 3;
        const pose = { dir: 1, turn: 0.3, lean: 0.0, hy: br * 2, tilt: 0.02 * Math.sin(t * 1.3), footN: [40, 0], footF: [-40, 0], handN: [205, 10], handF: [-70 + sway, 330], curlN: 1.25, curlF: 1.1, headTurn: lerp(0.2, -0.3, look),
            ex: { squint: 0.1, browIn: 0.9, browUp: 0.75, wide: 0.5, jaw: 0.12, lookX: -0.4, pitch: -0.05, frown: 0.6, pallor: 0.4 } };
        gsFogged(c, q.Z, x => gsBusRear(x, t, q.xL, q.Z, { lights, figure: x2 => { F = ttFigure(x2, gsX(X, Z), gsY(GS_PLAT.h, Z), s, P, pose, { x: -0.3, key: '#f0dcae', amb: '#3a3020', rim: '#ffc27a', rimK: 0.9, k: 1 }, t); 
            if (F && F.handF) { x2.save(); x2.translate(F.handF[0], F.handF[1]); x2.scale(s, s); x2.fillStyle = '#e8e0cc'; x2.strokeStyle = TT_INK; x2.lineWidth = 4; smoothPath(x2, [[-26, 6], [10, -4], [34, 14], [40, 90], [18, 74], [4, 118], [-14, 78], [-34, 92]], true, 0.3); x2.fill(); x2.stroke(); x2.fillStyle = 'rgba(50,38,22,0.6)'; ellipse(x2, 6, 46, 16, 12); x2.fill(); x2.restore(); } } }), { slot: 7 });
    };
    const walk = (P, X, Z, dir, ph) => ({ z: Z, fn: c => gsWalker(c, t, P, X, Z, { ph, dir, turn: 0.75, pose: { lean: 0.1, ex: { squint: 0.5, browIn: 0.8 } } }) });
    const ppl = [walk(gsLondoner(41, { sex: 'm', P: { mask: true } }), -7.6, 11.5 - lt * 0.5, 1, 0.1), walk(gsLondoner(52, { sex: 'f', P: { mask: true } }), -8.4, 13.5 - lt * 0.45, 1, 0.6), walk(gsLondoner(63, { sex: 'm', P: { mask: true } }), 7.4, 14 - lt * 0.5, -1, 0.3), walk(gsLondoner(74, { sex: 'f' }), 8.2, 17 - lt * 0.5, -1, 0.9), walk(gsLondoner(85, { sex: 'm' }), 7.3, 21 + lt * 0.5, -1, 0.5)];
    gsStreet(ctx, t, { smog: 1, vis: lerp(40, 23, smooth(lt / dur)), ben: 1, street: c => { L = gsStreetLife(c, t, { smog: 1, mainBus: false, crossers: false, banks: c2 => gsSmogBanks(c2, t), banksZ: 14, extra: [{ z: q.Z, fn: bus }, ...ppl] }); } });
    // lamps beyond the bus are hidden by it: no halo over its body
    const bx0 = gsX(q.xL, q.Z), bx1 = gsX(q.xL + 2.29, q.Z), by0 = gsY(4.37, q.Z), by1 = gsY(0, q.Z);
    gsHalos(ctx, L.filter(l => l.z <= q.Z || l.x < bx0 || l.x > bx1 || l.y < by0 || l.y > by1), 1);
    Object.assign(GSV, gv);
    gsRollSmog(ctx, t, smooth(span(lt, 0.2, dur)));
    gsSootSpecks(ctx, t, 110);
}, { post: GSP.smog });
// smog rolling in past the camera: ragged-edged banks low on both sides and overhead, each moving at its own speed
function gsRollSmog(ctx, t, k) {
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    for (let b = 0; b < 4; b++) { const r = rngFrom(300 + b), sd = b % 2 ? 1 : -1, y0 = [1500, 1660, 160, 980][b], a = [0.55, 0.62, 0.45, 0.34][b] * k;
        for (let j = 0; j < 12; j++) { const x = ((j / 12 + r() * 0.06) * 1.8 - 0.4) * W + sd * ((t * (26 + b * 14)) % 160), y = y0 + (r() - 0.5) * 220 + Math.sin(t * (0.5 + r()) + j) * 22, rad = 150 + r() * 210, g = ctx.createRadialGradient(x, y, 0, x, y, rad), c = b === 2 ? '66,54,24' : '142,122,70';
            g.addColorStop(0, `rgba(${c},${a * (0.5 + 0.5 * r())})`); g.addColorStop(0.55, `rgba(${c},${a * 0.3})`); g.addColorStop(1, `rgba(${c},0)`); ctx.fillStyle = g; ctx.fillRect(x - rad, y - rad, rad * 2, rad * 2); } }
    ctx.restore();
}
