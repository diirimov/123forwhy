// ============================================================================
// THE DANCING CATS · V2 · THE SICKNESS REACHES PEOPLE, AND THE HOSPITAL
// 14.133  D3  ECU: the father's hand round his rice bowl, shaking; grains spill; his wife's hand closes over it
// 15.900  D4  CU: the girl tries to say "okaa-san" and the word will not come; her legs give; her mother catches her
// 17.667  H1  the factory hospital ward (odaiko): beds, patients shaking, a nurse hurrying; the doctor with his report
// 21.200  H3  the doctor at the window; on the sea wall outside a cat staggers; the factory chimneys behind
// 22.967  H4  the lab: a cat in a wooden cage, fed fish from the bay; the doctor's hand; the cat begins to shake
// ============================================================================
'use strict';
DC_TOD.night = { sky: ['#03050c', '#0a1028', '#18224a', '#2a3a66'], sun: '#c8d4ff', sea: '#0a1226', seaL: '#9ab0e0', far: '#121830', haze: '#283050', key: '#a9bcff', amb: '#0b1230', rim: '#c8d8ff', ink: '#05060c', wood: '#2a2a32', roof: '#10121a', wall: '#181a24' };
const LT_NIGHT = { x: 0.3, key: '#a9bcff', amb: '#0b1230', rim: '#c8d8ff', rimK: 1.1, k: 0.8 };
// a rice bowl (chawan) held at (x, y): glaze, rim, rice heaped
function dcChawan(ctx, x, y, s, rot, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    ctx.fillStyle = lg(ctx, -90, 0, 90, 0, [[0, '#2a3446'], [0.35, '#5a6a86'], [0.6, '#3a4a66'], [1, '#141a26']]); ctx.beginPath(); ctx.moveTo(-95, -10); ctx.quadraticCurveTo(-90, 70, -30, 82); ctx.lineTo(30, 82); ctx.quadraticCurveTo(90, 70, 95, -10); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(200,210,230,0.35)'; ctx.lineWidth = 3; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(-70 + k * 40, 10); ctx.quadraticCurveTo(-60 + k * 40, 40, -66 + k * 40, 70); ctx.stroke(); }
    ctx.fillStyle = '#c8b89a'; ctx.fillRect(-34, 80, 68, 12);
    ctx.fillStyle = rg(ctx, -10, -30, 4, 100, [[0, '#ffffff'], [0.7, '#ece6d8'], [1, '#c8c0b0']]); ctx.beginPath(); ctx.ellipse(0, -10, 95, 26, 0, Math.PI, 0); ctx.quadraticCurveTo(40, -60, 0, -58); ctx.quadraticCurveTo(-40, -60, -95, -10); ctx.fill();
    const r = rngFrom(3); ctx.fillStyle = 'rgba(160,150,130,0.5)'; for (let k = 0; k < 70; k++) { ellipse(ctx, (r() - 0.5) * 170, -14 - r() * 38, 4, 2, r() * 3); ctx.fill(); }
    ctx.strokeStyle = '#8a96aa'; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(0, -10, 95, 24, 0, 0, Math.PI); ctx.stroke();
    ctx.restore();
}
// grains falling from a shaking bowl: deterministic, each grain born at a time and falling under gravity
function dcGrains(ctx, t, t0, x, y, rate, floorY, seed = 1) {
    const r = rngFrom(seed), n = Math.floor((t - t0) * rate); ctx.fillStyle = '#f6f0e2';
    for (let k = 0; k < Math.min(n, 80); k++) { const b = t0 + (k + r()) / rate, d = t - b; if (d < 0) continue; const vx = (r() - 0.5) * 120, sx = x + (r() - 0.5) * 140; let yy = y + 900 * d * d, xx = sx + vx * d;
        if (yy > floorY) { yy = floorY - r() * 8; xx = sx + vx * Math.sqrt((floorY - y) / 900); } ellipse(ctx, xx, yy, 5, 2.6, r() * 3 + d * 8); ctx.fill(); }
}
// ---------------------------------------------------------------- D3 · 14.133 the hand, the bowl
shot(14.133, 15.9, (ctx, lt, t, dur) => {
    const Lt = LT_LAMP_D, P = DC_FATHER_HOME, M = DC_MOTHER_HOME, cam = { x: 0, y: 0, z: 1.02 + 0.04 * lt / dur, r: 0 };
    const steady = smooth(span(t, 14.85, 15.2)), shake = (1.3 + 0.5 * noteOn('chu', t, 0.15)) * (1 - 0.55 * steady);
    soft(ctx, 'd3bg', 4, c => dcHome(c, t, { x: 60, y: 120, z: 1.25, r: 0 }, { lampX: 700, lampY: 180, flicker: 1 }));
    ctx.fillStyle = 'rgba(16,8,10,0.45)'; ctx.fillRect(0, 0, W, H);
    // the father, out of focus above: his mouth works on a word that comes out wrong (slurred: lopsided, slow)
    softA(ctx, 'd3face', 6, c => L(c, cam, 0.8, () => hvFace(c, 560, 470, 0.95, P, hx('effort', 'realize', 0.4, { lookX: 0.1, lookY: 0.7, pitch: 0.15, jaw: 0.06 + 0.16 * Math.abs(Math.sin(t * 4.1)), asym: 0.6, sweat: 0.35, blink: hxBlink(t, 5, 2.2) }), Lt, t)));
    L(ctx, cam, 1, () => {
        ctx.fillStyle = lg(ctx, 0, 1500, 0, 1920, [[0, 'rgba(14,8,8,0)'], [0.4, 'rgba(14,8,8,0.9)']]); ctx.fillRect(-100, 1400, 1300, 600);
        const tr = catTrem(t, shake, 31), bx = 520 + tr[0] * 3, by = 1180 + tr[1] * 3, rot = -0.05 + tr[0] * 0.006;
        // rice falling from the rim, onto the table below
        dcGrains(ctx, t, 14.2, bx, by - 40, 22 * (1 - 0.8 * steady), 1700, 7);
        dcChawan(ctx, bx, by, 2.6, rot);
        // his hand under the bowl (left), the thumb over the rim
        dcHand(ctx, bx - 190 + tr[0], by + 110, 2.3, 0.95, 1, P.skin, Lt, { curl: 0.55, spread: 0.1, armLen: 520, sleeve: '#3a4048' });
        // her hand comes in from the right and closes round his wrist on the beat (14.86)
        const mk = easeOut(span(t, 14.75, 15.05), 3), mx = lerp(1400, bx + 60, mk), my = lerp(1500, by + 230, mk);
        if (mk > 0) dcHand(ctx, mx, my, 1.9, -1.2 + 0.15 * mk, -1, M.skin, Lt, { curl: 0.25 + 0.3 * mk, spread: 0.12, armLen: 600, sleeve: '#7a7a82' });
    });
    glow(ctx, 640, 1100, 600, '#ffb860', 0.12);
    ctx.fillStyle = rg(ctx, 540, 1100, 360, 1200, [[0, 'rgba(8,4,8,0)'], [1, 'rgba(8,4,8,0.6)']]); ctx.fillRect(0, 0, W, H);
}, { post: { grade: 'rgba(90,50,40,0.12)', vig: 1.0 }, name: 'D3 the bowl' });
// ---------------------------------------------------------------- D4 · 15.900 the girl cannot say the word
shot(15.9, 17.667, (ctx, lt, t, dur) => {
    const Lt = LT_DAY_DC, G = DC.girl, M = DC_MOTHER_HOME, fall = easeIn(span(t, 16.95, 17.25), 2), catch_ = easeOut(span(t, 17.15, 17.5), 2);
    const sag = fall * (1 - 0.6 * catch_), cam = { x: 0, y: 0, z: 1.0 + 0.05 * lt / dur, r: -0.05 * sag };
    soft(ctx, 'd4bg', 6, c => dcDock(c, t, { x: -120, y: 260, z: 1.2, r: 0 }, { hz: 900, tod: 'day', props: true, sunX: 800 }));
    ctx.fillStyle = 'rgba(30,36,50,0.2)'; ctx.fillRect(0, 0, W, H);
    L(ctx, cam, 1, () => {
        // the mother behind her, kneeling, her face over the girl's shoulder: she sees it before the girl falls
        const mk = smooth(span(t, 16.2, 16.6));
        hvFace(ctx, 820, 560 + 60 * sag, 0.7, M, hx('concern', 'panic', mk * 0.6 + 0.4 * fall, { lookX: -0.5, lookY: 0.4, yaw: -0.3, pitch: 0.12, blink: hxBlink(t, 17) }), Lt, t);
        // the girl: lips trying "o-ka-a-san", the jaw stuck, drool; the head lolls (ataxia)
        const lol = fbm(t * 1.6, 9) * 0.25 + Math.sin(t * 2.3) * 0.08, word = Math.abs(Math.sin(t * 3.1)), gx = 470 + 40 * lol * 3, gy = 780 + 260 * sag;
        hvFace(ctx, gx, gy, 1.02, G, hx('effort', 'pleading', 0.5 + 0.5 * mk, { lookX: 0.25, lookY: -0.05, roll: lol + 0.3 * sag, yaw: 0.15, jaw: 0.05 + 0.13 * word, asym: 0.7, press: 0.2 * (1 - word), tear: 0.3 + 0.5 * mk, sweat: 0.2, still: 0.5, blink: hxBlink(t, 23, 2.4) }), Lt, t);
        // the mother's hands: one on her cheek, one at her back, and they catch her
        const cy = gy + 160 * catch_;
        dcHand(ctx, gx + 230, gy + 470 + 40 * catch_, 1.55, -0.25, -1, M.skin, Lt, { curl: 0.25, spread: 0.12, armLen: 520, sleeve: '#a8a8ac' });
        if (catch_ > 0) dcHand(ctx, lerp(1250, gx + 160, catch_), lerp(1900, cy + 420, catch_), 1.6, -1.1, -1, M.skin, Lt, { curl: 0.4, spread: 0.1, armLen: 640, sleeve: '#a8a8ac' });
    });
    ctx.save(); ctx.globalCompositeOperation = 'screen'; glow(ctx, 900, 300, 700, '#fff0d0', 0.2); ctx.restore();
    ctx.fillStyle = rg(ctx, 520, 860, 420, 1200, [[0, 'rgba(10,14,20,0)'], [1, 'rgba(10,14,20,0.45)']]); ctx.fillRect(0, 0, W, H);
}, { post: { grade: 'rgba(60,70,90,0.1)', vig: 0.9 }, name: 'D4 the word' });
// ---------------------------------------------------------------- H1 · 17.667 the ward
shot(17.667, 19.433, (ctx, lt, t, dur) => {
    const Lt = LT_WARD, cam = { x: 40 - lt * 50, y: 0, z: 1.0 + lt * 0.03, r: 0 }, hit = decayFrom('odaiko', t, 0.5);
    dcWard(ctx, t, cam, { floor: 1180, winX: -120, cabX: 900 });
    // the beds receding down the ward, each with a patient: one sitting and shaking, one lying, one curled
    L(ctx, cam, 0.85, () => {
        const beds = [[860, 1150, 0.42, DC.grand, 'numb'], [250, 1180, 0.5, DC.neigh, 'exhausted']];
        for (const [x, y, s, P, e] of beds) { dcBed(ctx, x, y, s, t, { dir: x < 540 ? 1 : -1 }); const tr = catTrem(t, 0.6, x); hvFace(ctx, x + (x < 540 ? -110 : 110) * s + tr[0], y - 330 * s + tr[1], s * 0.9, P, hx(e, 'worry', 0.3, { lookX: x < 540 ? 0.3 : -0.3, lookY: 0.2, pallor: 0.3 }), Lt, t); }
        // the screen, half drawn round a bed
        dcScreen(ctx, 620, 1170, 0.55, t);
    });
    // a nurse hurrying across with a basin (left to right), in focus at mid-depth
    const nu = clamp((t - 17.7) / 1.7), nx = lerp(-120, 760, nu), bob = Math.abs(Math.sin(t * 9)) * 12;
    L(ctx, cam, 0.95, () => { hvFace(ctx, nx, 880 - bob, 0.62, DC.nurse, hx('concern', 'focus', 0.5, { lookX: 0.5, yaw: 0.35, pitch: 0.05 }), Lt, t); dcBasin(ctx, nx + 160, 1180 - bob, 0.7); });
    // the doctor in the foreground, writing his report as he walks; he looks up on the odaiko
    L(ctx, cam, 1, () => {
        const D = DC.doc, dx = 380, dy = 1060, ds = 1.05, look = smooth(span(t, 18.5, 18.8));
        hvFace(ctx, dx, dy, ds, D, hx('focus', 'concern', look, { lookX: 0.1 + 0.3 * look, lookY: 0.55 - 0.5 * look, pitch: 0.15 - 0.12 * look, yaw: 0.15 }), Lt, t);
        // the clipboard held low in front of him: the report form, brush-written
        ctx.save(); ctx.translate(640, 1640); ctx.rotate(-0.12); ctx.fillStyle = '#6a4a2a'; ctx.fillRect(-190, -250, 380, 500); ctx.fillStyle = '#f2ecdc'; ctx.fillRect(-170, -220, 340, 450);
        ctx.strokeStyle = 'rgba(30,30,40,0.75)'; ctx.lineWidth = 6; ctx.lineCap = 'round'; const r = rngFrom(12), lines = 1 + Math.floor(clamp((t - 17.8) / 1.4) * 7);
        for (let k = 0; k < lines; k++) { let x = 120 - k * 44; ctx.beginPath(); for (let q = 0; q < 8; q++) { const y = -190 + q * 46; ctx.moveTo(x + r() * 10, y); ctx.lineTo(x + (r() - 0.5) * 20, y + 18 + r() * 14); } ctx.stroke(); }
        ctx.strokeStyle = '#b83a2a'; ctx.lineWidth = 5; ctx.strokeRect(-150, 150, 70, 70); ctx.fillStyle = '#c8c0a8'; ctx.fillRect(-60, -246, 120, 30); ctx.restore();
        dcHand(ctx, 760, 1560, 1.3, -0.4, -1, D.skin, Lt, { curl: 0.6, spread: 0.05, armLen: 500, sleeve: '#eceae2' });
    });
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = lg(ctx, 0, 0, 1080, 700, [[0, `rgba(255,244,220,${0.25 + 0.15 * hit})`], [0.6, 'rgba(255,244,220,0)']]); ctx.fillRect(0, 0, W, H); ctx.restore();
}, { post: { grade: 'rgba(60,90,100,0.12)', vig: 0.85 }, name: 'H1 the ward' });
// ---------------------------------------------------------------- H3 · 21.200 the doctor at the window
shot(21.2, 22.967, (ctx, lt, t, dur) => {
    const T = DC_TOD.day, Lt = LT_WARD, cam = { x: 0, y: 0, z: 1.0 + 0.04 * lt / dur, r: 0 };
    // outside: the bay, the sea wall, and the factory with its chimneys; a cat on the wall, staggering
    L(ctx, { x: 0, y: 0, z: 1.0 + 0.06 * lt / dur, r: 0 }, 0.5, () => {
        dcSky(ctx, T, -200, 820, 300, 700, t); dcIslands(ctx, 820, T, 4, 2); dcSea(ctx, t, 816, 1500, T, 300);
        dcFactoryFar(ctx, 300, 830, 1.3, t, T, { smoke: '#8a8a86' }); ctx.fillStyle = lg(ctx, 0, 300, 0, 830, [[0, 'rgba(190,205,215,0.1)'], [1, 'rgba(190,205,215,0.55)']]); ctx.fillRect(-100, 300, 1300, 530);
        ctx.fillStyle = lg(ctx, 0, 1080, 0, 1300, [[0, '#8a8478'], [1, '#4a463e']]); ctx.fillRect(-100, 1100, 1300, 900); ctx.fillStyle = '#a8a296'; ctx.fillRect(-100, 1090, 1300, 22);
        const p = catAtaxia(t, 1.1), cx = 560 + (t - 21.2) * 60; catFig(ctx, cx, 1100, 0.42, CATS.tora, p, LT_DAY_DC, t, { dir: 1 });
    });
    // the window frame: wooden mullions, the glass catching the room
    L(ctx, cam, 1, () => {
        ctx.fillStyle = '#3a2e24'; ctx.beginPath(); ctx.rect(-100, -100, 1300, 2200); ctx.rect(110, 260, 860, 1240); ctx.fill('evenodd');
        ctx.fillStyle = '#4a3a2c'; ctx.fillRect(520, 260, 24, 1240); ctx.fillRect(110, 860, 860, 22);
        ctx.fillStyle = 'rgba(220,235,245,0.06)'; ctx.beginPath(); ctx.moveTo(110, 260); ctx.lineTo(400, 260); ctx.lineTo(110, 900); ctx.fill();
        ctx.fillStyle = lg(ctx, 0, 1500, 0, 1920, [[0, '#d8d0bc'], [1, '#6a6458']]); ctx.fillRect(60, 1500, 960, 60);
        ctx.fillStyle = '#24303a'; ctx.fillRect(-100, 1560, 1300, 400);
        // the doctor in the right foreground, in profile-ish: he has seen it, and he understands
        const D = DC.doc, k = smooth(span(t, 21.6, 22.3));
        softA(ctx, 'h3doc', 1, c => hvFace(c, 900, 1180, 1.2, D, hx('focus', 'realize', k, { lookX: -0.65, lookY: 0.15, yaw: -0.45, pitch: 0.05, blink: hxBlink(t, 41, 2.8) }), { x: -0.9, key: '#f6f0e2', amb: '#1a222c', rim: '#fff4e0', rimK: 1.4, k: 1 }, t));
    });
    ctx.fillStyle = rg(ctx, 400, 900, 400, 1300, [[0, 'rgba(10,14,20,0)'], [1, 'rgba(10,14,20,0.45)']]); ctx.fillRect(0, 0, W, H);
}, { post: { grade: 'rgba(60,90,100,0.1)', vig: 0.9 }, name: 'H3 the window' });
// ---------------------------------------------------------------- H4 · 22.967 the cat in the cage
function dcCage(ctx, x, y, w, h, fn) {
    ctx.save(); ctx.translate(x, y);
    ctx.fillStyle = '#2a1e16'; ctx.fillRect(-w / 2, -h, w, h); ctx.fillStyle = lg(ctx, 0, -h, 0, 0, [[0, '#3a2a1e'], [1, '#1a120c']]); ctx.fillRect(-w / 2 + 20, -h + 20, w - 40, h - 40);
    if (fn) fn(ctx);
    ctx.fillStyle = '#8a6a48'; ctx.fillRect(-w / 2, -h, w, 24); ctx.fillRect(-w / 2, -24, w, 30); ctx.fillRect(-w / 2, -h, 26, h); ctx.fillRect(w / 2 - 26, -h, 26, h);
    ctx.strokeStyle = '#a8a49a'; ctx.lineWidth = 7; for (let k = 1; k < 9; k++) { const xx = -w / 2 + k * w / 9; ctx.beginPath(); ctx.moveTo(xx, -h + 20); ctx.lineTo(xx, -20); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(255,255,255,0.3)'; ctx.lineWidth = 2; for (let k = 1; k < 9; k++) { const xx = -w / 2 + k * w / 9 - 2; ctx.beginPath(); ctx.moveTo(xx, -h + 20); ctx.lineTo(xx, -20); ctx.stroke(); }
    ctx.restore();
}
shot(22.967, 24.733, (ctx, lt, t, dur) => {
    const Lt = LT_WARD, cam = { x: 20 - lt * 20, y: 0, z: 1.0 + 0.05 * lt / dur, r: 0 }, ill = smooth(span(t, 23.6, 24.3));
    soft(ctx, 'h4bg', 4, c => dcWard(c, t, { x: 200, y: 200, z: 1.3, r: 0 }, { floor: 1300, winX: 700, cabX: 100 }));
    ctx.fillStyle = 'rgba(14,20,26,0.35)'; ctx.fillRect(0, 0, W, H);
    L(ctx, cam, 1, () => {
        // the bench, the label on the cage: a number, a date
        ctx.fillStyle = lg(ctx, 0, 1500, 0, 1920, [[0, '#6a5440'], [1, '#2a1e14']]); ctx.fillRect(-100, 1500, 1300, 500);
        dcCage(ctx, 540, 1520, 940, 860, c => {
            ctx.fillStyle = '#d8d0c0'; ellipse(ctx, 250, -60, 90, 22); ctx.fill(); if (t < 23.5) dcFish(ctx, 250, -76, 0.7, 0.1, 1, {}); else { ctx.fillStyle = 'rgba(200,190,170,0.8)'; ellipse(ctx, 250, -70, 40, 10); ctx.fill(); }
            const p = ill > 0.05 ? catTrembleStand(t, 0.4 + 0.8 * ill) : catEat(t); catFig(ctx, -40, -40, 1.25, CATS.tora, p, Lt, t, { dir: 1 });
        });
        ctx.fillStyle = '#f2ecdc'; ctx.fillRect(140, 1560, 260, 120); ctx.strokeStyle = 'rgba(30,30,40,0.8)'; ctx.lineWidth = 5; const r = rngFrom(4);
        ctx.beginPath(); for (let q = 0; q < 6; q++) { ctx.moveTo(170 + q * 36, 1590 + r() * 6); ctx.lineTo(176 + q * 36 + r() * 8, 1620 + r() * 10); ctx.moveTo(168 + q * 36, 1640); ctx.lineTo(186 + q * 36, 1650 + r() * 8); } ctx.stroke();
        // the doctor's hand, setting down the dish, then withdrawing
        const hk = 1 - smooth(span(t, 23.4, 23.8)); if (hk > 0) dcHand(ctx, lerp(1250, 900, hk), 1480 - 60 * hk, 1.6, -1.35, -1, DC.doc.skin, Lt, { curl: 0.45, spread: 0.1, armLen: 600, sleeve: '#eceae2' });
    });
    if (ill > 0.3) { ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = `rgba(200,180,200,${0.3 * ill})`; ctx.fillRect(0, 0, W, H); ctx.restore(); }
    ctx.fillStyle = rg(ctx, 540, 1100, 380, 1200, [[0, 'rgba(10,14,20,0)'], [1, 'rgba(10,14,20,0.55)']]); ctx.fillRect(0, 0, W, H);
}, { post: { grade: 'rgba(60,90,100,0.12)', vig: 0.95 }, name: 'H4 the cage' });
