// ============================================================================
// THE BLACK DEATH · V2 Central Asia (7.164 – 10.746). Caption "Years earlier, the plague was spreading through
// Central Asia."
//  A1 7.164 – 8.955  dawn in the Tian Shan foothills: a caravan on the road below snow peaks, haze between the
//                    ranges, sun shafts through dust; a camel's head swings past the lens (out of focus) on the
//                    downbeat; camel bells on the hook notes; the camera cranes down past it.
//  A2 8.955 – 10.746 Issyk-Kul, 1338–39: a merchant at a graveyard of new stones carved with crosses (the real
//                    Nestorian gravestones there record deaths from "pestilence"). He sets down a small stone; the
//                    wind; the camera rises over the rows of fresh graves toward the caravan leaving west.
// ============================================================================
'use strict';
const ASIA_M = Object.assign({}, bdTownsperson(77, { sex: 'm', adult: true }), { medieval: true, skin: BD_SKIN.asia, hairCol: '#16100c', hair: 'tousled', moustache: 1.0, stubble: 0.9, age: 0.45, collar: '#6a2a2a', hood: '#a8783a', iris: '#3a2416', female: false, child: false, w: 1.0, jawW: 1.08, chin: 1.04, eyeS: 0.9 });
function bd2DawnSky(ctx, t, hz) {
    ctx.fillStyle = lg(ctx, 0, hz - 1300, 0, hz + 20, [[0, '#1c2440'], [0.45, '#5a5a78'], [0.78, '#c88a6a'], [1, '#f2c48a']]); ctx.fillRect(-1200, hz - 2400, W + 2400, 2440);
    glow(ctx, 760, hz - 160, 700, '#ffb070', 0.45); glow(ctx, 760, hz - 160, 160, '#fff0c8', 0.6);
    ttClouds(ctx, t, -700, W + 700, hz - 1150, hz - 520, '#8a6a7a', 0.35, 41, 10);
}
function bd2Streaks(c, t, hz) {   // long thin sunset cloud streaks, underlit
    const r = rngFrom(41); for (let k = 0; k < 14; k++) { const y = hz - 1250 + r() * 820, x = -600 + r() * (W + 1200) + t * 8, w = 300 + r() * 700, h = 10 + r() * 22, lowness = clamp((y - (hz - 1250)) / 820);
        c.fillStyle = lg(c, 0, y - h, 0, y + h, [[0, col(mix('#2a2038', '#7a4050', lowness), 0.0)], [0.5, col(mix('#3a2a44', '#c06a50', lowness), 0.7)], [0.8, col(mix('#6a4a5a', '#ffb070', lowness), 0.55)], [1, 'rgba(0,0,0,0)']]);
        ellipse(c, x, y, w, h); c.fill(); } }
shot(BAR_T(4), BAR_T(5), (ctx, lt, t, dur) => {
    // backlit: the low sun sits on the ridge behind the caravan; dust hangs in the air; layered ranges fade into haze
    const cr = easeInOut(clamp(lt / dur), 2), cam = { x: -30 + lt * 26, y: lerp(-120, 30, cr), z: 1.04 + 0.05 * cr, r: 0 }, hz = 1180;
    const sun = bd2Scr(cam, 0.12, 640, hz - 150);
    soft(ctx, 'a1sky', 2, c => {
        layer(c, cam, 0.08, () => { c.fillStyle = lg(c, 0, hz - 1500, 0, hz, [[0, '#14182c'], [0.4, '#3e3450'], [0.72, '#a05a48'], [0.92, '#e89a5a'], [1, '#f6c27a']]); c.fillRect(-1200, hz - 2600, W + 2400, 2700);
            bd2Streaks(c, t, hz); });
        layer(c, cam, 0.12, () => { glow(c, 640, hz - 150, 900, '#ff9a50', 0.5); glow(c, 640, hz - 150, 260, '#ffd090', 0.8); c.fillStyle = '#fff2d0'; c.beginPath(); c.arc(640, hz - 150, 92, 0, 7); c.fill(); });
        layer(c, cam, 0.16, () => bd2Range(c, -600, hz - 90, W + 1200, 560, 7, { top: '#9a6a78', base: '#c88070', snow: '#f4c0a0', rim: 'rgba(255,220,170,0.7)' }));
        layer(c, cam, 0.24, () => bd2Range(c, -600, hz - 30, W + 1200, 380, 13, { top: '#6a4658', base: '#a06460', rim: 'rgba(255,200,150,0.6)' }));
    });
    bd2Haze(ctx, hz - 420, hz + 60, '#f0a070', 0.45);
    soft(ctx, 'a1mid', 1.5, c => layer(c, cam, 0.45, () => { bd2Range(c, -600, hz + 30, W + 1200, 260, 21, { top: '#4a2e3a', base: '#5a3a3e', rim: 'rgba(255,190,140,0.55)' });
        const r = rngFrom(51); for (let k = 0; k < 9; k++) { c.save(); c.filter = 'brightness(0.35) sepia(0.6) hue-rotate(-30deg)'; bdPoplar(c, -200 + k * 170 + r() * 60, hz + 10 + r() * 30, 160 + r() * 80, t, k); c.restore(); }
        for (let k = 0; k < 3; k++) ttSmoke(c, t, 100 + k * 380, hz - 20, '#c08a70', 0.22, 70 + k, 7, 260, 1.3); }));
    bd2Haze(ctx, hz - 120, hz + 160, '#e08a5a', 0.4);
    // the caravan on the near ridge (silhouette with a warm rim from the sun behind), one step per beat
    const cad = 1 / (2 * BM.beat);
    bd2Silhouette(ctx, 'a1car', '#1e1218', 'rgba(255,190,120,0.95)', 0, c => layer(c, cam, 1, () => {
        c.fillStyle = '#000'; c.beginPath(); c.moveTo(-700, 1960); c.lineTo(-700, hz + 90); for (let x = -700; x <= W + 700; x += 20) c.lineTo(x, hz + 70 - 40 * Math.sin((x + 300) * 0.0021) - 10 * noise1(x * 0.02, 4)); c.lineTo(W + 700, 1960); c.closePath(); c.fill();
        // V3: pacing gait (near legs together, as camels really walk), one stride per 4 beats; the ground speed equals
        // the stance sweep so the hooves stay planted; the drovers' steps are sized to the same speed (no sliding)
        const vC = 100 * 0.5 * cad * 0.5 / 0.6;
        for (let k = 0; k < 7; k++) { const x = -360 + k * 245 + lt * vC, gy = hz + 70 - 40 * Math.sin((x + 300) * 0.0021) + 3, s = 0.5;
            bdCamel(c, x, gy, s, t * cad * 0.5 + k * 0.23, t, { dir: 1, c: '#000', load: k % 3 !== 2, pace: true });
            if (k % 2 === 1) { const st = vC * 0.6 / (0.3 * cad); ttFigure(c, x + 110, gy + 3, 0.3, k === 1 ? BD_MERCHANT : ASIA_M, ttWalkPose(t, { dir: 1, cad, step: st, ph0: k * 0.3, turn: 0, handF: [-150, 60], lean: 0.06 }), BD2_LT.dawn, t);
                // the lead rope from the drover's hand to the camel ahead's halter, sagging and swinging with the stride
                const hxp = x + 110 + 0.3 * 120, hyp = gy - 0.3 * 520, kx = x + 245 * 0 + 0.5 * 205, ky = gy - 0.5 * 470; c.strokeStyle = '#000'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(kx, ky); c.quadraticCurveTo((kx + hxp) / 2, Math.max(ky, hyp) + 30 + 8 * Math.sin(t * cad * TAU), hxp, hyp); c.stroke(); } }
        const rr = rngFrom(77); c.strokeStyle = '#000'; c.lineWidth = 3; for (let k = 0; k < 120; k++) { const gx = rr() * (W + 900) - 450, gy = hz + 74 - 40 * Math.sin((gx + 300) * 0.0021) - 10 * noise1(gx * 0.02, 4), gh = 10 + rr() * 16, sw = Math.sin(t * 2.2 + gx * 0.02) * 6; c.beginPath(); c.moveTo(gx, gy); c.quadraticCurveTo(gx + sw, gy - gh * 0.6, gx + sw * 1.6, gy - gh); c.stroke(); }
    }));
    // ground below the ridge: dark, a hint of cold bounce
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = lg(ctx, 0, hz + 120, 0, H, [[0, 'rgba(40,24,30,0)'], [1, 'rgba(10,6,12,0.6)']]); ctx.fillRect(0, hz + 120, W, H); ctx.restore();
    // dust kicked up by the hooves, lit by the sun
    for (let k = 0; k < 7; k++) { const q = bd2Scr(cam, 1, -360 + k * 245 + lt * 100 * 0.5 * cad * 0.5 / 0.6, hz + 60); glow(ctx, q[0] + 40, q[1], 120, '#ffb070', 0.16, 'screen'); }
    ttShaft(ctx, [[sun[0] - 40, sun[1]], [sun[0] + 40, sun[1]], [sun[0] + 520, 1920], [sun[0] + 160, 1920]], '#ffc080', 0.07);
    ttShaft(ctx, [[sun[0] - 30, sun[1]], [sun[0] + 30, sun[1]], [sun[0] - 380, 1920], [sun[0] - 720, 1920]], '#ffc080', 0.06);
    bd2Specks(ctx, t, 110, '#ffd0a0', 0.5, 51, -6, 2.2);
    glow(ctx, sun[0], sun[1], 520, '#ffb070', 0.18, 'screen');
    soft(ctx, 'a1fgg', 3, c => layer(c, cam, 1.4, () => { const rr = rngFrom(88); c.fillStyle = '#0c070a'; c.beginPath(); c.moveTo(-500, 1960); for (let x = -500; x <= W + 500; x += 30) c.lineTo(x, 1640 - 90 * Math.sin(x * 0.004 + 1) - 20 * noise1(x * 0.03, 2)); c.lineTo(W + 500, 1960); c.closePath(); c.fill();
        c.strokeStyle = '#0c070a'; c.lineCap = 'round'; for (let k = 0; k < 70; k++) { const gx = rr() * (W + 800) - 400, gy = 1650 - 90 * Math.sin(gx * 0.004 + 1), gh = 60 + rr() * 120, sw = Math.sin(t * 1.8 + gx * 0.01) * 14; c.lineWidth = 3 + rr() * 3; c.beginPath(); c.moveTo(gx, gy); c.quadraticCurveTo(gx + sw * 0.5, gy - gh * 0.6, gx + sw * 1.5 + (rr() - 0.5) * 40, gy - gh); c.stroke(); } }));
    // foreground: a camel's head and neck swinging past the lens (silhouette, strong blur)
    const fq = clamp((t - BAR_T(4) + 0.25) / 1.15); if (fq > 0 && fq < 1) soft(ctx, 'a1fg', 4, c => { const x = lerp(-520, 1500, fq), y = 1230 + Math.sin(fq * 9) * 18;
        bd2CamelHeadFG(c, x, y, 2.3, t, Math.sin(fq * 9 + 1) * 0.07); });
}, { post: { grade: 'rgba(90,40,40,0.2)', vig: 1.0 }, name: 'A1 caravan silhouette at dawn' });
// V3: a readable camel head passing the lens: drooping lips, ear, brow ridge, eye catching the sun, a woven halter with
// a lead rope, a bell and wool tassels swinging under the jaw, rim light from the sun behind on the top edges
function bd2CamelHeadFG(c, x, y, s, t, nod) {
    c.save(); c.translate(x, y); c.scale(s, s); c.rotate(nod); c.lineJoin = 'round'; c.lineCap = 'round';
    const body = new Path2D(); body.moveTo(-190, 340); body.quadraticCurveTo(-150, 120, -70, -20); body.quadraticCurveTo(-60, -70, -40, -92);
    body.quadraticCurveTo(-10, -112, 40, -108); body.quadraticCurveTo(96, -104, 128, -86); body.quadraticCurveTo(152, -72, 156, -54);
    body.quadraticCurveTo(160, -40, 150, -34); body.quadraticCurveTo(156, -22, 144, -16); body.quadraticCurveTo(120, -10, 96, -18);
    body.quadraticCurveTo(70, -6, 42, -10); body.quadraticCurveTo(10, -12, -6, 20); body.quadraticCurveTo(-40, 120, -60, 340); body.closePath();
    c.fillStyle = '#150c10'; c.fill(body);
    // ear
    c.beginPath(); c.moveTo(-36, -96); c.quadraticCurveTo(-58, -132, -48, -140); c.quadraticCurveTo(-28, -126, -18, -104); c.fill();
    // rim light along the top of the neck, head and ear (sun behind, upper left)
    c.save(); c.clip(body); c.strokeStyle = 'rgba(255,180,110,0.55)'; c.lineWidth = 7; c.beginPath(); c.moveTo(-180, 300); c.quadraticCurveTo(-142, 116, -66, -22); c.quadraticCurveTo(-56, -72, -38, -94); c.quadraticCurveTo(-8, -114, 40, -110); c.quadraticCurveTo(96, -106, 130, -88); c.stroke(); c.restore();
    c.strokeStyle = 'rgba(255,180,110,0.5)'; c.lineWidth = 3; c.beginPath(); c.moveTo(-50, -138); c.quadraticCurveTo(-30, -124, -20, -104); c.stroke();
    // nostril slit, lip split, eye with a warm catchlight under a heavy brow
    c.strokeStyle = '#2a1a1c'; c.lineWidth = 3; c.beginPath(); c.moveTo(132, -70); c.quadraticCurveTo(142, -64, 146, -56); c.moveTo(150, -36); c.lineTo(132, -30); c.stroke();
    c.fillStyle = '#2a1a1c'; ellipse(c, 30, -84, 11, 8); c.fill(); c.fillStyle = 'rgba(255,190,120,0.9)'; ellipse(c, 33, -86, 3, 2.4); c.fill();
    c.strokeStyle = '#24161a'; c.lineWidth = 6; c.beginPath(); c.moveTo(12, -96); c.quadraticCurveTo(30, -104, 50, -96); c.stroke();
    // halter: noseband, cheek strap, throat strap; lead rope hanging from the chin ring
    c.strokeStyle = '#3a2016'; c.lineWidth = 7; c.beginPath(); c.moveTo(100, -100); c.quadraticCurveTo(116, -56, 104, -16); c.moveTo(-2, -104); c.quadraticCurveTo(10, -60, 20, -14); c.moveTo(20, -30); c.lineTo(104, -40); c.stroke();
    c.strokeStyle = 'rgba(255,170,100,0.45)'; c.lineWidth = 2; c.beginPath(); c.moveTo(100, -100); c.quadraticCurveTo(114, -60, 104, -20); c.stroke();
    const sw = Math.sin(t * 6.4) * 0.35 + nod * 2;
    c.strokeStyle = '#1a0e0c'; c.lineWidth = 5; c.beginPath(); c.moveTo(104, -16); c.quadraticCurveTo(110 + sw * 40, 70, 60 + sw * 60, 170); c.stroke();
    // bell + tassels under the throat
    c.save(); c.translate(-10, 18); c.rotate(sw); c.strokeStyle = '#1a0e0c'; c.lineWidth = 4; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 46); c.stroke();
    c.fillStyle = '#2a1a10'; c.beginPath(); c.moveTo(-14, 46); c.quadraticCurveTo(-12, 30, 0, 28); c.quadraticCurveTo(12, 30, 14, 46); c.lineTo(20, 76); c.lineTo(-20, 76); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(255,190,110,0.6)'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(-10, 40); c.lineTo(-17, 74); c.stroke();
    for (let k = -2; k <= 2; k++) { c.strokeStyle = k % 2 ? '#3a0e10' : '#2a1410'; c.lineWidth = 5; c.beginPath(); c.moveTo(k * 7, 76); c.quadraticCurveTo(k * 8 + sw * 20, 100, k * 9 + sw * 34, 122); c.stroke(); }
    c.restore(); c.restore();
}
// ---------------------------------------------------------------- A2 · the graves at Issyk-Kul (8.955 – 10.746)
function bd2Gravestone(ctx, x, y, s, seed, lit = 0.5) {
    const r = rngFrom(seed), w = (70 + r() * 40) * s, h = (110 + r() * 60) * s, tilt = (r() - 0.5) * 0.12;
    ctx.save(); ctx.translate(x, y); ctx.rotate(tilt);
    ctx.fillStyle = 'rgba(20,14,10,0.45)'; ellipse(ctx, 6 * s, 2, w * 0.8, 10 * s); ctx.fill();
    ctx.fillStyle = lg(ctx, -w / 2, 0, w / 2, 0, [[0, ttHex(mix('#7a7268', '#ffd0a0', lit * 0.3))], [1, '#3a3430']]); smoothPath(ctx, [[-w / 2, 0], [-w / 2 + 6 * s, -h * 0.7], [-w * 0.3, -h], [w * 0.3, -h * 0.98], [w / 2 - 4 * s, -h * 0.7], [w / 2, 0]], true, 0.5); ctx.fill();
    ctx.strokeStyle = 'rgba(20,16,12,0.6)'; ctx.lineWidth = 2; ctx.stroke();
    // a cross with flared ends (as carved on the Chüy valley stones), with a line of Syriac-like script under it
    ctx.strokeStyle = 'rgba(40,32,26,0.85)'; ctx.lineWidth = 4 * s; const cy = -h * 0.62, a = 18 * s;
    ctx.beginPath(); ctx.moveTo(0, cy - a); ctx.lineTo(0, cy + a); ctx.moveTo(-a, cy); ctx.lineTo(a, cy); ctx.stroke();
    for (const [dx, dy] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) { ctx.beginPath(); ctx.moveTo(dx * a - dy * 6 * s, dy * a - dx * 6 * s + cy); ctx.lineTo(dx * a + dy * 6 * s, dy * a + dx * 6 * s + cy); ctx.stroke(); }
    ctx.lineWidth = 2 * s; for (let k = 0; k < 2; k++) { ctx.beginPath(); let xx = -w * 0.32; ctx.moveTo(xx, -h * 0.3 + k * 16 * s); while (xx < w * 0.32) { xx += 5 * s; ctx.lineTo(xx, -h * 0.3 + k * 16 * s + (r() - 0.5) * 6 * s); } ctx.stroke(); }
    ctx.fillStyle = 'rgba(60,70,40,0.35)'; for (let k = 0; k < 6; k++) { ellipse(ctx, (r() - 0.5) * w * 0.8, -r() * h * 0.4, 6 * s, 3 * s); ctx.fill(); }
    ctx.restore();
}
shot(BAR_T(5), BAR_T(6), (ctx, lt, t, dur) => {
    const rise = easeInOut(clamp((lt - 0.7) / 1.1), 2), cam = { x: 10 - lt * 10, y: lerp(0, -120, rise), z: lerp(1.12, 1.0, rise), r: 0 }, hz = 960;
    soft(ctx, 'a2far', 4, c => { layer(c, cam, 0.15, () => bd2DawnSky(c, t, hz)); layer(c, cam, 0.3, () => { bd2Range(c, -600, hz - 40, W + 1200, 560, 7, { top: '#8a6a80', base: '#b88078', snow: '#f0c8b0', rim: 'rgba(255,220,170,0.6)' }); bd2Range(c, -600, hz + 5, W + 1200, 320, 13, { top: '#5a4058', base: '#8a5c60', rim: 'rgba(255,200,150,0.5)' });
        c.fillStyle = lg(c, 0, hz - 30, 0, hz + 60, [[0, '#9ab0c8'], [1, '#5a6a80']]); c.fillRect(-900, hz - 30, W + 1800, 90); });   // the lake
    });
    bd2Haze(ctx, 600, 1200, '#f0b88a', 0.3);
    // rows of fresh graves receding (soft at the back, sharp in front)
    soft(ctx, 'a2rows', 2.2, c => layer(c, cam, 0.7, () => { c.fillStyle = lg(c, 0, hz + 40, 0, 1500, [[0, '#6a5444'], [1, '#3a2c22']]); c.fillRect(-900, hz + 40, W + 1800, 1400);
        const r = rngFrom(404);
        for (let row = 0; row < 5; row++) for (let k = 0; k < 11; k++) { if (r() < 0.18) continue; const y = hz + 100 + row * 70 + (r() - 0.5) * 30, x = -360 + k * 165 + (row % 2) * 80 + (r() - 0.5) * 70, sc = (0.42 + row * 0.11) * (0.8 + r() * 0.45);
            c.fillStyle = 'rgba(60,40,26,0.85)'; ellipse(c, x + 10, y + 4, 70 * sc + 20, 13 + row * 2); c.fill();               // the fresh mound
            if (r() < 0.25) { c.strokeStyle = '#3a2a1e'; c.lineWidth = 7 * sc; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (r() - 0.5) * 10, y - 150 * sc); c.moveTo(x - 34 * sc, y - 110 * sc); c.lineTo(x + 34 * sc, y - 106 * sc); c.stroke(); }   // a wooden cross
            else bd2Gravestone(c, x, y, sc, row * 31 + k * 7, 0.3); }
        // poles with cloth strips that the wind lifts
        for (const [px, py, ph] of [[120, hz + 150, 0], [860, hz + 210, 2]]) { c.strokeStyle = '#2a1e16'; c.lineWidth = 6; c.beginPath(); c.moveTo(px, py); c.lineTo(px, py - 300); c.stroke();
            for (let k = 0; k < 3; k++) { const yy = py - 290 + k * 46; c.fillStyle = ['#b8ac90', '#a89878', '#c8bca0'][k]; c.beginPath(); c.moveTo(px, yy); for (let u = 0; u <= 1.001; u += 0.1) c.lineTo(px + u * (110 - k * 20), yy + 8 * Math.sin(t * 7 + u * 5 + ph + k) * u + u * 10); for (let u = 1; u >= 0; u -= 0.1) c.lineTo(px + u * (110 - k * 20) + (u > 0.9 ? -8 : 0), yy + 10 + 8 * Math.sin(t * 7 + u * 5 + ph + k + 0.4) * u + u * 10); c.closePath(); c.fill(); } }
    }));
    layer(ctx, cam, 1, () => {
        ctx.fillStyle = lg(ctx, 0, 1380, 0, 1920, [[0, '#5a4630'], [1, '#2a1e12']]); ctx.fillRect(-700, 1380, W + 1400, 700);
        ctx.fillStyle = lg(ctx, 0, 1480, 0, 1640, [[0, '#6a4a30'], [1, '#2a1c10']]); ellipse(ctx, 820, 1640, 330, 80); ctx.fill();
        const rr = rngFrom(12); ctx.fillStyle = '#4a3220'; for (let k = 0; k < 40; k++) { ellipse(ctx, 560 + rr() * 520, 1580 + rr() * 90, 6 + rr() * 10, 4 + rr() * 6); ctx.fill(); }   // clods
    });
    // the merchant (bust, 3/4, foreground left): he sets a small stone on the grave on beat 3, lowers his head
    // the merchant (bust, 3/4, foreground left): on beat 3 he lays his palm on the new stone and his head sinks
    const put = smooth(span(t, BAR_T(5) + 0.7, BAR_T(5) + 1.1)), bow = smooth(span(t, BAR_T(5) + 1.0, BAR_T(5) + 1.6)), wind = Math.sin(t * 3.1) * 0.5 + Math.sin(t * 7.3) * 0.2;
    layer(ctx, cam, 1.18, () => {
        const ex = Object.assign({}, TT_EX.grief); ex.tear = 0.6; ex.yaw = 0.35; ex.lookX = 0.5; ex.lookY = 0.3 + 0.35 * bow; ex.pitch = 0.14 * bow; ex.stream = 0.3 * bow; ex.brow = (ex.brow || 0);
        ex.blink = (t > BAR_T(5) + 0.4 && t < BAR_T(5) + 0.52) ? Math.sin((t - BAR_T(5) - 0.4) / 0.12 * Math.PI) : 0;
        const bx = 360, by = 1060 + 14 * bow, LtM = Object.assign({}, BD2_LT.dawn, { x: 0.7 });
        // V3: the new stone sits in HIS depth layer so his hand really touches it
        bd2Gravestone(ctx, 900, 1720, 1.55, 33, 0.8); ctx.fillStyle = '#8a8478'; for (const [sx, sy, sr] of [[880, 1740, 22], [930, 1750, 16], [905, 1732, 12]]) { ellipse(ctx, sx, sy, sr, sr * 0.7); ctx.fill(); }
        const rg = rngFrom(33), gw = (70 + rg() * 40) * 1.55, gh = (110 + rg() * 60) * 1.55, gTop = 1720 - gh * 0.99;
        ex.lookX = lerp(0.5, 0.75, smooth(span(t, BAR_T(5) + 0.35, BAR_T(5) + 0.7)));   // his eyes go to the stone before the hand
        ttFace(ctx, bx, by, 0.9, ASIA_M, ex, LtM, t);
        // the arm: rises from below (anticipation dip), carries a pebble, sets it on the stone's top on beat 3, then the palm
        // stays flat on the stone while his head sinks; a small settle when the pebble lands
        const up = smooth(span(t, BAR_T(5) + 0.15, BAR_T(5) + 0.72)), land = span(t, BAR_T(5) + 0.72, BAR_T(5) + 0.95);
        const tx = 900 + 4, ty = gTop - 26, hx = lerp(720, tx - 20, up), hy = lerp(1900, ty, up) - 60 * Math.sin(up * Math.PI) + 8 * Math.sin(land * Math.PI);
        const placed = t > BAR_T(5) + 0.78, flat = smooth(span(t, BAR_T(5) + 0.85, BAR_T(5) + 1.2));
        if (placed) { ctx.fillStyle = '#a0988a'; ellipse(ctx, tx + 2, gTop + 2, 20, 12); ctx.fill(); ctx.strokeStyle = 'rgba(30,24,20,0.6)'; ctx.lineWidth = 2; ctx.stroke(); }
        b1Arm2(ctx, bx + 175, by + 300 * 0.9 + 20, hx + lerp(0, -18, flat), hy + lerp(0, 44, flat), 0.9, 1, ASIA_M, LtM, { sleeve: '#6a2a2a', bend: 1, curl: lerp(0.55, 0.42, flat), spread: lerp(0.05, 0.02, flat), l1: 320, l2: 300, wrist: lerp(0.25, 0.32, flat) });
        if (!placed) { const hp = [hx + 30, hy + 20]; ctx.fillStyle = '#a0988a'; ellipse(ctx, hp[0], hp[1], 18, 11); ctx.fill(); }
    });
    bd2Light(ctx, '#5a5266', [{ x: 900, y: bd2Scr(cam, 0.15, 760, hz - 160)[1], r: 1300, c: '#ffd0a0', k: 0.9 }, { x: 600, y: 1300, r: 700, c: '#c09080', k: 0.35 }], { bloom: false });
    bd2Fog(ctx, t * 3, 1150, 260, 'rgb(200,170,160)', 0.16, 60, 23, 1.6);
    bd2Fog(ctx, t * 2, 1250, 300, 'rgb(220,180,150)', 0.14, 50, 21, 1.4);
    bd2Specks(ctx, t * 1.5, 50, '#ffe0b0', 0.35, 61, -6, 2.0);
}, { post: { grade: 'rgba(110,70,40,0.22)', vig: 0.95 }, name: 'A2 Issyk-Kul graves' });
BD2_COVER = Math.max(BD2_COVER, BAR_T(6));
