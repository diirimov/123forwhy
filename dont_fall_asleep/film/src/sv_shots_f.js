// ============================================================================
// THE SLEEPING VILLAGE · 46.29 – 64.63 s: the suspected gases (shown as suspicion, not fact), the unresolved cause,
// families leaving, the empty village at dusk, and the eye that opens on the final hit (and loops to the tea).
//   46.607 47.143 47.571 47.786 48.0 48.321 48.857 49.5 | 49.714 50.036 50.571 51.0 51.429(riser) 51.75 |
//   52.286 52.929 53.143 53.464 54.0(fill) 54.429 54.643 54.857 FINALE | 55.179 55.714 56.357 56.571 56.893 57.429
//   57.857 58.286 TORRENT 58.714 59.143 59.571 60.0 60.321 60.857 61.286 61.5 61.714 ENDING 62.036 62.571 FINAL HIT
// ============================================================================
'use strict';
const LT_MOON = { x: 0.7, key: '#a8c0f0', amb: '#0e1220', rim: '#9ab8ff', rimK: 1, k: 0.7 };
// the suspected gas, made visible as a pale, slow, low-lying haze (it is invisible in life: this is the idea of it)
function svGas(ctx, t, x0, x1, y, h, a, seed = 1, drift = 40) {
    // pale wisps: many thin, soft, curling streaks rather than blobs; they thicken and thin as they drift
    ctx.save(); ctx.filter = 'blur(26px)'; ctx.globalCompositeOperation = 'screen'; const r = rngFrom(seed);
    for (let k = 0; k < 44; k++) { const ph = (t * (0.05 + r() * 0.06) + r()) % 1, x = lerp(x0, x1, (r() + ph * drift / 1000) % 1), yy = y - r() * h, rx = 90 + r() * 200, ry = 10 + r() * 26, rot = (r() - 0.5) * 0.5 + 0.2 * Math.sin(t * 0.6 + k);
        const g = 150 + r() * 40 | 0; ctx.fillStyle = `rgba(${g - 10},${g + 10},${g - 4},${a * 0.85 * Math.sin(ph * Math.PI)})`; ellipse(ctx, x + Math.sin(t * 0.7 + k) * 50, yy + Math.sin(t * 0.5 + k * 2) * 18, rx, ry, rot); ctx.fill(); }
    ctx.restore();
}
// ---------------------------------------------------------------- X1 · 46.286 – 48.0: night, floor level in a bedroom.
// Moonlight on the floorboards. Something pale seeps in under the door and up between the boards; it swells on accents
shot(46.2857, 48.0, (ctx, lt, t, dur) => {
    const cam = { x: -40 + 80 * lt / dur, y: 0, z: 1.05 + 0.06 * lt, r: 0 }, acc = [46.2857, 46.6071, 47.1429, 47.5714, 47.7857], sw = acc.reduce((m, a) => m + svHit(t, a, 0.3), 0);
    ctx.fillStyle = '#06080e'; ctx.fillRect(0, 0, W, H);
    L(ctx, cam, 0.85, () => {
        // wall (dark wallpaper), the door left with a bright gap beneath, a radiator, felt boots (valenki) by the bed
        ctx.fillStyle = lg(ctx, 0, 0, 0, 1200, [[0, '#1a2034'], [1, '#2a3048']]); ctx.fillRect(-300, -100, 1700, 1300);
        ctx.fillStyle = '#1a1612'; ctx.fillRect(-160, 300, 420, 900); ctx.fillStyle = '#2a241c'; ctx.fillRect(-140, 320, 380, 860); ctx.fillStyle = '#6a5a3a'; ellipse(ctx, 200, 780, 12, 12); ctx.fill();
        ctx.fillStyle = 'rgba(200,190,150,0.35)'; ctx.fillRect(-140, 1176, 380, 8);
        // the bed's edge and a hanging blanket corner (right), a chair with clothes
        ctx.fillStyle = '#2a2a3a'; ctx.fillRect(760, 820, 700, 420); ctx.fillStyle = '#3a3a52'; ctx.beginPath(); ctx.moveTo(760, 820); ctx.lineTo(1460, 800); ctx.lineTo(1460, 1180); ctx.quadraticCurveTo(1100, 1230, 780, 1170); ctx.fill();
        ctx.fillStyle = '#0e0c0a'; ctx.fillRect(560, 900, 26, 320); ctx.fillRect(720, 900, 26, 320); ctx.fillRect(540, 880, 230, 26); ctx.fillStyle = '#3a2e3a'; ctx.beginPath(); ctx.moveTo(560, 860); ctx.quadraticCurveTo(640, 760, 740, 870); ctx.lineTo(720, 1000); ctx.lineTo(580, 990); ctx.fill();
    });
    L(ctx, cam, 1, () => {
        // floorboards (painted brown-red, worn), in steep perspective toward us; gaps between them
        ctx.fillStyle = lg(ctx, 0, 1180, 0, H, [[0, '#2a1610'], [1, '#4a2a1a']]); ctx.fillRect(-300, 1180, 1700, 900);
        ctx.strokeStyle = 'rgba(0,0,0,0.7)'; ctx.lineWidth = 4; for (let k = -6; k <= 12; k++) { ctx.beginPath(); ctx.moveTo(540 + k * 70, 1180); ctx.lineTo(540 + k * 260, H + 100); ctx.stroke(); }
        // valenki (felt boots) near the camera
        for (const [bx, r0] of [[760, 0.05], [900, -0.08]]) { ctx.save(); ctx.translate(bx, 1700); ctx.rotate(r0); ctx.fillStyle = lg(ctx, -60, 0, 60, 0, [[0, '#2a2826'], [0.5, '#5a5650'], [1, '#1a1816']]); ctx.beginPath(); ctx.moveTo(-50, 0); ctx.lineTo(-50, -280); ctx.lineTo(50, -280); ctx.lineTo(56, -40); ctx.quadraticCurveTo(160, -30, 150, 20); ctx.lineTo(-50, 30); ctx.fill(); ctx.restore(); }
    });
    // the moonlight through the window (off right), across the floor
    svShaft(ctx, t, [[1200, 300], [1200, 900], [200, 1900], [-200, 1500]], '#a8c0f0', 0.32, 50, 31);
    // the haze: a creeping layer from under the door and up through the board gaps; it thickens and swells on the accents
    const grow = clamp(lt / dur), a = 0.16 + 0.2 * grow + 0.08 * sw;
    svGas(ctx, t, -200, 300 + 900 * grow, 1240, 120, a, 3, 60);
    svGas(ctx, t, -100, 1100, 1500 + 60 * Math.sin(t), 260 * grow, a * 0.8, 7, 80);
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rg(ctx, 40, 1190, 4, 500, [[0, `rgba(200,210,170,${0.2 + 0.1 * sw})`], [1, 'rgba(200,210,170,0)']]); ctx.fillRect(-500, 700, 1100, 900); ctx.restore();
    svPool(ctx, 540, 1300, 1100, 0.3, '2,4,10');
}, { post: { grade: 'rgba(30,50,90,0.22)', vig: 0.9 }, name: 'X1 night: the haze under the door' });
// ---------------------------------------------------------------- X2 · 48.0 – 49.714: Bolat asleep; the haze drifts over his
// face; it is drawn in with each slow breath (on the accents), the alarm clock ticks on the stool beside him
shot(48.0, 49.7143, (ctx, lt, t, dur) => {
    const cam = { x: 0, y: 0, z: 1.08 + 0.06 * lt, r: 0 };
    ctx.fillStyle = '#070912'; ctx.fillRect(0, 0, W, H);
    L(ctx, cam, 0.9, () => { ctx.fillStyle = lg(ctx, 0, 0, 0, 1000, [[0, '#0c1020'], [1, '#161a2c']]); ctx.fillRect(-200, -100, 1500, 1200);
        // the wall carpet above the bed (moonlit), the window cross shadow on it
        ctx.fillStyle = '#2a0a10'; ctx.fillRect(-100, 80, 1300, 760); ctx.fillStyle = '#3a1218'; ctx.fillRect(-60, 120, 1220, 680); for (let i = 0; i < 4; i++) { ctx.fillStyle = '#141838'; ctx.beginPath(); ctx.moveTo(150 + i * 300, 300); ctx.lineTo(250 + i * 300, 460); ctx.lineTo(150 + i * 300, 620); ctx.lineTo(50 + i * 300, 460); ctx.closePath(); ctx.fill(); }
        ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = 'rgba(120,150,220,0.2)'; ctx.beginPath(); ctx.moveTo(500, 100); ctx.lineTo(1200, 160); ctx.lineTo(1200, 900); ctx.lineTo(560, 860); ctx.fill(); ctx.restore();
        ctx.fillStyle = '#0a0c16'; ctx.fillRect(820, 120, 30, 760); ctx.fillRect(500, 470, 700, 26); });
    const breathe = Math.sin((t - 48.0) * 2.6), acc = [48.0, 48.3214, 48.8571, 49.5], inh = acc.reduce((m, a) => m + svHit(t, a, 0.4), 0);
    L(ctx, cam, 1, () => {
        svPillow(ctx, 470, 1180, 720, 230);
        const ex = svSleepEx(1, t); Object.assign(ex, { roll: -1.25, yaw: 0.15, jaw: 0.14 + 0.04 * breathe, breath: breathe * 0.6, pallor: 0.25 });
        ttFace(ctx, 440, 1000, 0.95, BOLAT, ex, LT_MOON, t, { bust: false });
        { const b = Math.sin((t - 48) * 2.6) * 6; ctx.fillStyle = lg(ctx, 0, 1080, 0, H, [[0, '#4a4a6e'], [1, '#14142a']]); ctx.beginPath(); ctx.moveTo(560, 1120 - b); ctx.quadraticCurveTo(800, 1060 - b, 1200, 1100); ctx.lineTo(1200, H); ctx.lineTo(300, H); ctx.quadraticCurveTo(420, 1300, 560, 1120 - b); ctx.fill();
          ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 4; for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.moveTo(600 + k * 110, 1130); ctx.quadraticCurveTo(620 + k * 120, 1500, 560 + k * 140, H); ctx.stroke(); } ctx.fillStyle = '#d8d8e4'; ctx.beginPath(); ctx.moveTo(560, 1120 - b); ctx.quadraticCurveTo(800, 1060 - b, 1200, 1100); ctx.lineTo(1200, 1150); ctx.quadraticCurveTo(800, 1110 - b, 560, 1170 - b); ctx.fill(); }
        // the alarm clock on a stool (left), its hands at 03:14, the second hand ticking on the beat
        ctx.save(); ctx.translate(140, 1500); ctx.fillStyle = '#3a2a1e'; ctx.fillRect(-120, 0, 240, 30); ctx.fillStyle = '#8a2a22'; ellipse(ctx, 0, -110, 100, 100); ctx.fill(); ctx.fillStyle = '#e8e4d8'; ellipse(ctx, 0, -110, 82, 82); ctx.fill();
          ctx.fillStyle = '#c8ccd0'; for (const sd of [-1, 1]) { ellipse(ctx, sd * 66, -200, 30, 22); ctx.fill(); }
          ctx.strokeStyle = '#1a1a1a'; ctx.lineCap = 'round'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(0, -110); ctx.lineTo(Math.cos(-1.4) * 40, -110 + Math.sin(-1.4) * 40); ctx.stroke(); ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, -110); ctx.lineTo(Math.cos(-0.1) * 62, -110 + Math.sin(-0.1) * 62); ctx.stroke();
          const sa = -Math.PI / 2 + Math.floor((t - 48) / 0.4286) * TAU / 60 * 4; ctx.strokeStyle = '#c82a1a'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(0, -110); ctx.lineTo(Math.cos(sa) * 72, -110 + Math.sin(sa) * 72); ctx.stroke(); ctx.restore();
    });
    // the haze curls across the pillow toward his mouth; drawn in on each breath (accents), then out
    svGas(ctx, t, 500, 1200, 1100 + 30 * breathe, 200, 0.14 + 0.08 * inh, 11, 30);
    ctx.save(); ctx.filter = 'blur(16px)'; ctx.fillStyle = `rgba(190,205,170,${0.1 + 0.12 * inh})`; ellipse(ctx, 640 - 60 * inh, 1090, 200 - 60 * inh, 46); ctx.fill(); ctx.restore();
    svShaft(ctx, t, [[1100, 0], [1300, 0], [700, 1900], [200, 1900]], '#a8c0f0', 0.14, 30, 37);
    svPool(ctx, 480, 1050, 900, 0.5, '2,4,10');
}, { post: { grade: 'rgba(30,50,90,0.28)', vig: 1 }, name: 'X2 Bolat asleep, the haze' });
// ---------------------------------------------------------------- Y · 49.714 – 52.0: Dr Ainur at her desk late at night.
// Results, charts, a lamp. Pages turn on the accents; on 51.429 (riser) she looks up to the window: the mine's headframe
// stands black against the last light. The question stays open.
shot(49.7143, 52.0, (ctx, lt, t, dur) => {
    const cam = { x: 20 - 40 * lt / dur, y: 0, z: 1.06 + 0.05 * lt, r: 0 }, up = smooth(span(t, 51.3, 51.55));
    ctx.fillStyle = '#0a0a0e'; ctx.fillRect(0, 0, W, H);
    L(ctx, cam, 0.8, () => { ctx.fillStyle = lg(ctx, 0, 0, 0, 1300, [[0, '#14181c'], [1, '#22262a']]); ctx.fillRect(-200, -100, 1500, 1400);
        // the window (right): the steppe at last light; the headframe on the horizon
        ctx.save(); ctx.beginPath(); ctx.rect(700, 140, 420, 640); ctx.clip(); ctx.fillStyle = lg(ctx, 0, 140, 0, 780, [[0, '#141a30'], [0.7, '#5a3a48'], [1, '#c87a5a']]); ctx.fillRect(700, 140, 420, 640);
          ctx.fillStyle = '#0a080c'; ctx.fillRect(700, 700, 420, 80); ctx.strokeStyle = '#0a080c'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(880, 705); ctx.lineTo(905, 560); ctx.lineTo(930, 705); ctx.moveTo(888, 640); ctx.lineTo(922, 640); ctx.stroke(); ctx.beginPath(); ctx.arc(905, 552, 18, 0, TAU); ctx.stroke();
          ctx.fillStyle = `rgba(255,60,40,${0.5 + 0.5 * Math.sin(t * 3)})`; ellipse(ctx, 905, 534, 4, 4); ctx.fill(); ctx.restore();
        ctx.strokeStyle = '#d8d4c8'; ctx.lineWidth = 18; ctx.strokeRect(700, 140, 420, 640); ctx.beginPath(); ctx.moveTo(910, 140); ctx.lineTo(910, 780); ctx.stroke(); });
    L(ctx, cam, 1, () => {
        const ex = ttMix(TT_EX.focus, TT_EX.worried, 0.5 + 0.3 * up); Object.assign(ex, { yaw: lerp(-0.2, 0.45, up), pitch: lerp(0.3, -0.05, up), lookY: lerp(0.6, -0.15, up), lookX: lerp(-0.1, 0.7, up), blink: Math.max(0, 1 - Math.abs(t - 50.8) / 0.05), browKick: 0.3 * svHit(t, 51.4286, 0.15), press: 0.35 });
        svHead(ctx, 420, 760, 0.92, Object.assign({}, AINUR, { hat: null }), ex, LT_LAMP, t);
        // the desk, the lamp (green glass shade), papers: lab sheets with columns and charts; pages turn on the accents
        ctx.fillStyle = lg(ctx, 0, 1300, 0, H, [[0, '#4a3020'], [1, '#1a100a']]); ctx.fillRect(-100, 1300, 1300, 700);
        ctx.fillStyle = '#1a4a2a'; ctx.beginPath(); ctx.moveTo(760, 980); ctx.lineTo(1040, 980); ctx.lineTo(980, 880); ctx.lineTo(820, 880); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#c8a040'; ctx.fillRect(895, 990, 10, 310); ctx.fillRect(840, 1290, 120, 20);
        const pages = [50.0357, 50.5714, 51.0]; let ix = 0; for (const p of pages) if (t >= p) ix++;
        for (let k = 0; k < 3; k++) { ctx.save(); ctx.translate(300 + k * 30, 1460 - k * 6); ctx.rotate(-0.08 + k * 0.04); ctx.fillStyle = '#ece8dc'; ctx.fillRect(-200, -120, 400, 280); ctx.fillStyle = '#3a3a3a'; for (let j = 0; j < 8; j++) ctx.fillRect(-170, -90 + j * 26, 150 + ((j + k + ix) * 37) % 140, 6);
            ctx.strokeStyle = '#2a5a9a'; ctx.lineWidth = 3; ctx.beginPath(); for (let i = 0; i < 20; i++) ctx.lineTo(40 + i * 7, 100 - 60 * Math.exp(-((i - 6 - (ix + k) % 3 * 3) ** 2) / 6)); ctx.stroke(); ctx.restore(); }
        for (const p of pages) { const q = (t - p) / 0.22; if (q > 0 && q < 1) { ctx.save(); ctx.translate(500, 1400); ctx.scale(Math.cos(q * Math.PI), 1); ctx.fillStyle = '#f4f0e4'; ctx.fillRect(0, -130, 380, 280); ctx.restore(); } }
        svArmIK(ctx, [420 + 240, 760 + 360], [620 + 60 * svPls(pages, t, 0.2), 1380], 0.92, -1, AINUR.skin, LT_LAMP, { curl: 0.5, sleeve: '#eef0ee', side: 1, wrist: -0.6 });
    });
    svPractical(ctx, 900, 1100, 900, '#ffd890', 0.28); svPool(ctx, 600, 1100, 900, 0.55, '4,4,8');
}, { post: { grade: 'rgba(40,50,80,0.22)' }, name: 'Y Ainur at night: no answer' });
// ---------------------------------------------------------------- Z1 · 52.0 – 53.143: the kitchen. Hands unhook the red wall
// carpet; on 52.286 it drops, slumps and folds, leaving its pale shadow on the wallpaper; dust in the window beam
shot(52.0, 53.1429, (ctx, lt, t, dur) => {
    const cam = { x: -60, y: 30, z: 1.12 + 0.03 * lt, r: 0 }, te = 52.2857, d = t - te;
    svKitchen(ctx, t, cam, { noCarpet: true, clock0: 9.1 * 3600 });
    const crp = svCache('kitchen', 1280, 1500, (x, w, h) => svKitchenStatic(x, w, h));
    L(ctx, cam, 0.92, () => {
        // the carpet (cut from the painted kitchen): hanging, one nail freed, then the fall
        const cx = -120, cy = 120, cw = 540, ch = 820; ctx.save();
        if (d < 0) { const tilt = smooth(span(t, 52.0, te)) * 0.05; ctx.translate(cx, cy); ctx.rotate(tilt); ctx.drawImage(crp, 0, 120, 540, 820, 0, 0, cw, ch); }
        else { const fall = Math.min(1, d / 0.2), y = cy + 300 * fall * fall, squash = lerp(1, 0.35, smooth(clamp((d - 0.25) / 0.3)));
            ctx.translate(cx + 20 * fall, y + ch * (1 - squash)); ctx.rotate(0.05 + 0.1 * fall); ctx.drawImage(crp, 0, 120, 540, 820, 0, 0, cw, ch * squash);
            ctx.fillStyle = `rgba(0,0,0,${0.3 * (1 - squash)})`; for (let k = 0; k < 4; k++) ctx.fillRect(0, ch * squash * (k + 1) / 5, cw, 10); }
        ctx.restore();
        // the hands that took it down (Daulet's, from the left, then gone)
        if (d < 0.1) { for (const [hx, side] of [[-80, -1], [380, 1]]) svArmIK(ctx, [hx - 200 * (side < 0 ? 1 : -0.2), -200], [hx + 40, 140 + 30 * smooth(span(t, 52.0, te))], 1.0, side, DAULET.skin, LT_KIT, { curl: 0.8, sleeve: '#2a2e3a', side, wrist: 0.2 }); }
        if (d > 0.25) { ctx.save(); ctx.filter = 'blur(20px)'; ctx.fillStyle = `rgba(230,220,200,${0.4 * Math.exp(-(d - 0.25) / 0.5)})`; ellipse(ctx, 160, 1260, 300 + 400 * (d - 0.25), 100 + 100 * (d - 0.25)); ctx.fill(); ctx.restore(); }
    });
    L(ctx, cam, 1, () => { svTable(ctx, t, -160, 1240, 1290, 1640); contactShadow(ctx, 760, 1452, 160, 0.6); svPiala(ctx, 760, 1450, 1.15, 0, 0.6); svTeapot(ctx, 300, 1420, 0.9, t); });
    svShaft(ctx, t, [[1000, 260], [1000, 880], [-100, 1600], [-200, 900]], '#e8f0ff', 0.18, 60, 41); svPool(ctx, 400, 900, 1000, 0.35);
}, { post: { grade: 'rgba(60,84,120,0.22)' }, name: 'Z1 the carpet comes down' });
// ---------------------------------------------------------------- Z2 · 53.143 – 54.857: the yard. The Lada loaded; Bolat
// ties the rolled carpet on the roof; Apa with a bundle; the boot slams on the 54.0 fill; Apa looks back at the house
shot(53.1429, 54.8571, (ctx, lt, t, dur) => {
    const cam = { x: 40 - 60 * lt / dur, y: 120, z: 1.1, r: 0 }, slam = 54.0, sl = svHit(t, slam, 0.12), sh = shake(t, 6 * sl, 9, 20);
    ctx.save(); ctx.translate(sh.x, sh.y);
    soft(ctx, 'z2', 3, c => svYard(c, t, cam, { seed: 8, wall: '#e4dccc', trim: '#2a6a9a' }));
    // Bolat behind the car, pulling the rope tight on the accents (53.464, 53.143)
    const pull = svPls([53.1429, 53.4643], t, 0.15), exB = ttMix(TT_EX.focus, TT_EX.worried, 0.4); Object.assign(exB, { yaw: 0.35, pitch: 0.2, lookY: 0.45, press: 0.4 + 0.3 * pull, browDown: 0.2 + 0.3 * pull });
    svHead(ctx, 360, 640 + 10 * pull, 0.82, BOLAT, exB, LT_DAYX, t);
    const roofY = 1200;
    for (const [sd, hx2] of [[1, 560], [-1, 220]]) svArmIK(ctx, [360 + sd * 230, 640 + 310], [hx2 + 20 * pull * sd, 1500 - 40 * pull], 0.82, -sd, BOLAT.skin, LT_DAYX, { curl: 0.85, sleeve: BOLAT.plaid[0], plaid: '#2a2a3a', side: sd, wrist: 0.3 * sd });
    // Apa (right), a bundle (a tied tablecloth) in her arms; on 54.429 she turns to look back at the house
    const back = smooth(span(t, 54.35, 54.6)), exA = ttMix(TT_EX.worried, TT_EX.neutral, 0.2); Object.assign(exA, { yaw: lerp(-0.3, 0.75, back), lookX: lerp(-0.3, 0.8, back), pitch: 0.1, browIn: 0.6 + 0.2 * back, press: 0.4, tear: 0.4 * back, hairLag: 0.4 * svHit(t, 54.4286, 0.15) });
    svHead(ctx, 900, 760, 0.88, APA, exA, LT_DAYX, t);
    ctx.fillStyle = '#d8c8a0'; ctx.beginPath(); ctx.ellipse(900, 1260, 200, 150, 0.1, 0, TAU); ctx.fill(); ctx.fillStyle = '#a83a2a'; ctx.beginPath(); ctx.moveTo(840, 1120); ctx.quadraticCurveTo(900, 1060, 960, 1120); ctx.lineTo(930, 1150); ctx.lineTo(870, 1150); ctx.fill();
    for (const sd of [-1, 1]) svArmIK(ctx, [900 + sd * 230, 760 + 340], [900 + sd * 150, 1300], 0.88, -sd, APA.skin, LT_DAYX, { curl: 0.7, sleeve: APA.colors.dress, side: sd, wrist: 0.2 * sd });
    // the Lada in the foreground (nose to the right), roof rack with the rolled carpet; boot lid closes on 54.0
    const tr = 1 - svStep(t, slam, 0.08, 0.2) * (t >= slam ? 1 : 0), bounce = 14 * sl * Math.sin((t - slam) * 40);
    svLada(ctx, 560, 1960, 1.05, t, { col: '#c8c2b0', roof: true, trunk: clamp(tr), bounce });
    ctx.restore();
    svShaft(ctx, t, [[1200, 0], [1200, 400], [0, 1900], [-300, 1500]], '#fff0d8', 0.12, 30, 43);
}, { post: { grade: 'rgba(60,80,110,0.2)' }, name: 'Z2 loading the Lada' });
// the Lada seen from behind (driving away down the street)
function svLadaRear(ctx, x, y, s, t, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); const c = o.col || '#c8c2b0';
    contactShadow(ctx, 0, 4, 420, 0.6);
    ctx.fillStyle = '#121214'; ctx.fillRect(-300, -100, 90, 100); ctx.fillRect(210, -100, 90, 100);
    ctx.fillStyle = lg(ctx, 0, -320, 0, -80, [[0, ttLt(c, 0.1)], [1, ttD(c, 0.35)]]); ctx.beginPath(); ctx.moveTo(-320, -90); ctx.lineTo(-320, -240); ctx.lineTo(-230, -260); ctx.lineTo(-190, -380); ctx.lineTo(190, -380); ctx.lineTo(230, -260); ctx.lineTo(320, -240); ctx.lineTo(320, -90); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#1a1e24'; ctx.beginPath(); ctx.moveTo(-200, -268); ctx.lineTo(-170, -366); ctx.lineTo(170, -366); ctx.lineTo(200, -268); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(20,16,14,0.85)'; for (const px of [-80, 80]) { ellipse(ctx, px, -320, 40, 44); ctx.fill(); }
    ctx.fillStyle = '#ff3a2a'; ctx.fillRect(-300, -220, 90, 50); ctx.fillRect(210, -220, 90, 50); if (o.lights) { glow(ctx, -255, -195, 120, 'rgba(255,60,40,1)', 0.5); glow(ctx, 255, -195, 120, 'rgba(255,60,40,1)', 0.5); }
    ctx.fillStyle = '#e8e4d8'; ctx.fillRect(-70, -170, 140, 44); ctx.fillStyle = '#1a1a1a'; ctx.fillRect(-60, -160, 120, 24);
    ctx.fillStyle = '#b8bcc0'; ctx.fillRect(-330, -110, 660, 26);
    if (o.roof) { ctx.fillStyle = '#7a2a22'; ctx.beginPath(); ctx.ellipse(0, -412, 210, 36, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#3a4a6a'; ctx.fillRect(-150, -500, 120, 90); }
    ctx.restore();
}
// ---------------------------------------------------------------- Z3 · 54.857 – 56.571: LEAVING HOME. The front door
// of Bolat's house from the yard. Apa stands on the threshold looking back into the emptied hall, her palm on the
// door-frame (the old farewell to a house); on 55.179 her hand presses the frame and a tear runs; on 55.714 she turns
// away and steps out past the camera; the door is swung shut (the clap, 56.143) and a padlock snaps on the hasp (56.357)
function svZ3Door(ctx, a, t) {   // the door leaf hinged at the left jamb (x 260), swung outward by angle a (0 shut)
    const f = 1600, cx = 540, cy = 1030, Wd = 560, xl = Wd * Math.cos(a), z = Wd * Math.sin(a), k = f / (f - z);
    const ex = cx + (260 + xl - cx) * k, et = cy + (420 - cy) * k, eb = cy + (1640 - cy) * k, inside = Math.cos(a) < -0.05;
    const quad = () => { ctx.beginPath(); ctx.moveTo(260, 420); ctx.lineTo(ex, et); ctx.lineTo(ex, eb); ctx.lineTo(260, 1640); ctx.closePath(); };
    const P = (u, v) => { const xx = lerp(260, ex, u), yt = lerp(420, et, u), yb = lerp(1640, eb, u); return [xx, lerp(yt, yb, v)]; };
    ctx.save(); quad();
    if (inside) {   // the inner face: brown dermantin padding buttoned with brass tacks in a diamond quilt
        ctx.fillStyle = lg(ctx, 260, 0, ex, 0, [[0, '#2a1610'], [1, '#5a2e20']]); ctx.fill(); ctx.clip();
        for (let i = 1; i < 7; i++) for (let j = 1; j < 12; j++) { if ((i + j) % 2) continue; const [px, py] = P(i / 7, j / 12), sc = lerp(1, k, i / 7);
            ctx.fillStyle = 'rgba(0,0,0,0.35)'; ellipse(ctx, px, py, 18 * sc * Math.abs(Math.cos(a)) + 4, 40 * sc); ctx.fill(); ctx.fillStyle = '#c8a050'; ellipse(ctx, px, py, 4 * sc, 4 * sc); ctx.fill(); }
        ctx.strokeStyle = 'rgba(255,220,180,0.12)'; ctx.lineWidth = 3; for (let j = 0; j <= 12; j++) { const A = P(0, j / 12), B = P(1, (j + 2) / 12), C = P(1, (j - 2) / 12); ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.lineTo(B[0], B[1]); ctx.moveTo(A[0], A[1]); ctx.lineTo(C[0], C[1]); ctx.stroke(); }
    } else {        // the outer face: vertical planks painted blue-green, the paint worn to grey wood; a diagonal brace, an iron hasp
        ctx.fillStyle = lg(ctx, 260, 0, ex, 0, [[0, '#2a5a66'], [1, '#3e7a86']]); ctx.fill(); ctx.clip();
        for (let i = 1; i < 6; i++) { const A = P(i / 6, 0), B = P(i / 6, 1); ctx.strokeStyle = 'rgba(10,20,24,0.55)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.lineTo(B[0], B[1]); ctx.stroke(); }
        svStains(ctx, Math.min(260, ex), 420, Math.abs(ex - 260) + 1, 1220, 6, '#8a8478', 41);
        for (const v of [0.12, 0.88]) { const A = P(0, v), B = P(1, v); ctx.strokeStyle = '#24505a'; ctx.lineWidth = 40 * lerp(1, k, 0.5); ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.lineTo(B[0], B[1]); ctx.stroke(); }
        const A = P(0.05, 0.86), B = P(0.95, 0.14); ctx.strokeStyle = '#24505a'; ctx.lineWidth = 34; ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.lineTo(B[0], B[1]); ctx.stroke();
        const h0 = P(0.82, 0.52), h1 = P(1.0, 0.52); ctx.strokeStyle = '#1a1a1c'; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(h0[0], h0[1]); ctx.lineTo(h1[0] + 30, h1[1]); ctx.stroke();
        ctx.fillStyle = '#2a2a2c'; const hd = P(0.9, 0.58); ellipse(ctx, hd[0], hd[1], 14, 30); ctx.fill();
    }
    ctx.fillStyle = lg(ctx, 260, 0, ex, 0, [[0, 'rgba(0,0,0,0.35)'], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(-400, 0, 2000, 2000);
    ctx.restore();
    if (inside) { ctx.fillStyle = '#1a0e0a'; ctx.fillRect(ex - 22 * k, et, 22 * k, eb - et); }   // the leaf's thickness
    return ex;
}
shot(54.8571, 56.5714, (ctx, lt, t, dur) => {
    const T_TURN = 55.7143, T_SHUT = 56.1429, T_LOCK = 56.3571;
    const slam = svHit(t, T_SHUT, 0.12), lock = svHit(t, T_LOCK, 0.1), sh = shake(t, 10 * slam + 4 * lock, 19, 22);
    // two set-ups cut on the accent 55.714: a close shot of Apa at the jamb, then the wide door as she steps out
    const cu = t < T_TURN, z = cu ? 1.72 + 0.1 * clamp((t - 54.857) / 0.86) : 1.04 + 0.05 * (t - T_TURN) / 0.86, fx = cu ? 590 : 540, fy = cu ? 860 : 1000;
    const camT = c => { c.translate(540 + sh.x, 960 + sh.y); c.scale(z, z); c.translate(-fx, -fy); };
    ctx.save(); camT(ctx);
    // the hall inside (blurred, deep): faded wallpaper, the pale square where the tus kiiz hung, empty hooks, a cool
    // shaft from the inner room falling across the bare boards
    soft(ctx, 'z3in', cu ? 4 : 2, c => { c.save(); camT(c);
        c.fillStyle = lg(c, 0, 420, 0, 1640, [[0, '#2a2420'], [0.7, '#3a302a'], [1, '#2a201a']]); c.fillRect(240, 400, 600, 1260);
        c.fillStyle = '#4a4036'; c.fillRect(360, 560, 380, 760); svNoise(c, 360, 560, 380, 760, 120, '#6a5a48', 0.25, 71, 6);
        c.fillStyle = 'rgba(150,130,100,0.45)'; c.fillRect(420, 640, 250, 330); c.strokeStyle = 'rgba(30,20,14,0.6)'; c.lineWidth = 3; c.strokeRect(420, 640, 250, 330);
        c.fillStyle = '#1a1412'; for (let k = 0; k < 5; k++) { c.fillRect(400 + k * 70, 1040, 10, 26); } c.fillStyle = '#a83a2a'; c.beginPath(); c.moveTo(540, 1060); c.lineTo(530, 1200); c.lineTo(556, 1200); c.closePath(); c.fill();   // a forgotten red scarf on one hook
        c.fillStyle = '#5a4a3a'; c.beginPath(); c.moveTo(260, 1640); c.lineTo(360, 1320); c.lineTo(740, 1320); c.lineTo(820, 1640); c.closePath(); c.fill();
        c.strokeStyle = 'rgba(20,14,10,0.6)'; c.lineWidth = 3; for (let k = 0; k <= 8; k++) { c.beginPath(); c.moveTo(lerp(360, 740, k / 8), 1320); c.lineTo(lerp(240, 840, k / 8), 1640); c.stroke(); }
        c.globalCompositeOperation = 'screen'; c.fillStyle = 'rgba(150,170,200,0.35)'; c.beginPath(); c.moveTo(740, 700); c.lineTo(740, 1100); c.lineTo(560, 1640); c.lineTo(380, 1640); c.lineTo(600, 1320); c.closePath(); c.fill(); c.restore(); });
    // the house wall (the same whitewash and blue trim as the yard), plaster patches, the base course; the step
    ctx.fillStyle = lg(ctx, 0, 0, W, 0, [[0, '#cfc6b4'], [0.5, '#e4dccc'], [1, '#c4baa6']]);
    ctx.beginPath(); ctx.rect(-200, -200, 1480, 1850); ctx.rect(260, 420, 560, 1220); ctx.fill('evenodd');
    svStains(ctx, -100, 0, 1300, 1600, 10, '#7a6a52', 81); svDrips(ctx, -100, 60, 1300, 600, 14, '#6a5e4e', 83);
    ctx.fillStyle = 'rgba(138,96,74,0.55)'; ellipse(ctx, 980, 560, 70, 40, 0.2); ctx.fill(); ellipse(ctx, 120, 1300, 60, 34, -0.1); ctx.fill();
    ctx.fillStyle = '#5a5450'; ctx.fillRect(-200, 1560, 460, 100); ctx.fillRect(820, 1560, 460, 100);
    ctx.fillStyle = lg(ctx, 0, 1650, 0, 2100, [[0, '#7a6450'], [1, '#3a2c22']]); ctx.fillRect(-200, 1650, 1480, 500); svNoise(ctx, -200, 1750, 1480, 300, 160, '#2a2018', 0.5, 85, 5);
    ctx.fillStyle = lg(ctx, 0, 1640, 0, 1760, [[0, '#a8a296'], [1, '#6a645a']]); ctx.fillRect(180, 1640, 720, 110); ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(180, 1640, 720, 10);
        // the carved casing (nalichnik): blue boards with a fretwork pediment, a horseshoe nailed over the door for luck
    ctx.fillStyle = '#2a6a9a'; ctx.fillRect(214, 380, 46, 1262); ctx.fillRect(820, 380, 46, 1262); ctx.fillRect(214, 370, 652, 50);
    ctx.beginPath(); ctx.moveTo(190, 372); ctx.lineTo(540, 230); ctx.lineTo(890, 372); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#e4dccc'; for (let k = 0; k < 7; k++) { ellipse(ctx, 330 + k * 70, 340 - (k < 4 ? k : 6 - k) * 26, 12, 12); ctx.fill(); }
    ctx.fillStyle = '#4a8aba'; for (let k = 0; k < 18; k++) { ctx.beginPath(); ctx.arc(232 + k * 35.5, 420, 14, 0, Math.PI); ctx.fill(); }
    ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 3; ctx.strokeRect(214, 370, 652, 1272);
    ctx.save(); ctx.translate(540, 300); ctx.strokeStyle = '#3a3634'; ctx.lineWidth = 16; ctx.beginPath(); ctx.arc(0, 0, 34, 0.15 * Math.PI, 0.85 * Math.PI, true); ctx.stroke(); ctx.restore();
    // Kalachi details on the wall: the yellow gas meter box and its pipe, the house number
    ctx.fillStyle = '#d8b028'; ctx.fillRect(940, 900, 80, 110); ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(940, 1000, 80, 10); ctx.strokeStyle = '#c8a818'; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(980, 1010); ctx.lineTo(980, 1300); ctx.lineTo(1200, 1300); ctx.stroke();
    ctx.fillStyle = '#2a4a8a'; ctx.fillRect(930, 600, 110, 64); ctx.fillStyle = '#e8e8e4'; ctx.fillRect(938, 608, 94, 48); ctx.fillStyle = '#1a2a5a'; ctx.font = 'bold 36px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('14', 985, 646);
    // the hasp staple on the right jamb
    ctx.fillStyle = '#2a2a2c'; ctx.fillRect(826, 1000, 30, 70); ctx.strokeStyle = '#3a3a3c'; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(866, 1035, 18, -Math.PI / 2, Math.PI / 2); ctx.stroke();
    // APA on the threshold, looking back into the house; her palm on the jamb
    const turn = smooth(span(t, T_TURN - 0.26, T_TURN - 0.02)), go = cu ? 0 : 0.35 + 0.65 * easeIn(clamp((t - T_TURN) / 0.26), 1.4), press = svPls([55.1786], t, 0.25);
    if (go < 1) {
        const ax = lerp(575, 1240, go), ay = lerp(720, 760, go), as = lerp(0.86, 1.25, go);
        const ex = ttMix(TT_EX.worried, TT_EX.neutral, 0.15); Object.assign(ex, { yaw: lerp(0.85, -0.25, turn), lookX: lerp(0.9, -0.2, turn), lookY: lerp(0.05, 0.5, turn), pitch: lerp(-0.05, 0.18, turn), roll: lerp(0.05, -0.08, turn),
            browIn: 0.7 + 0.2 * press, browUp: 0.55, press: 0.5, frown: 0.3, tear: t > 55.15 ? 0.8 : 0.3, stream: clamp((t - 55.18) / 0.4) * (1 - turn * 0.3), blink: Math.max(0, press * 0.9 - 0.1, t > 55.2 && t < 55.5 ? 0.45 : 0), open: lerp(0.8, 0.55, turn), breath: 0.4 * press, hairLag: 0.5 });
        ctx.save(); if (cu) { ctx.beginPath(); ctx.rect(260, 0, 1400, 1640); ctx.clip(); } if (go > 0) ctx.filter = `blur(${(4 + 10 * go).toFixed(1)}px)`;
        svHead(ctx, ax, ay, as, APA, ex, LT_DAYX, t);
        ctx.restore();
        if (cu) {   // the palm laid flat on the blue casing; it presses on the accent and slides down as she turns away
            const hand = [838, 660 + 24 * press + 110 * turn]; ctx.save(); ctx.filter = 'blur(6px)'; ctx.fillStyle = 'rgba(20,30,50,0.4)'; ellipse(ctx, hand[0] - 14, hand[1] - 40, 40, 70); ctx.fill(); ctx.restore();
            svArmIK(ctx, [ax + 285 * as, ay + 330 * as], hand, as, 1, APA.skin, LT_DAYX, { curl: 0.5 + 0.25 * press + 0.2 * turn, sleeve: APA.colors.shawl, side: 1, wrist: -0.35 - 0.2 * turn });
        }
    }
    // the door swings shut (pulled from outside, past the camera), bangs on the clap and shivers on its hinges
    const cl = easeIn(clamp((t - (T_SHUT - 0.2)) / 0.2), 2.4), a = t < T_SHUT ? lerp(1.75, 0, cl) : 0.05 * slam * Math.sin((t - T_SHUT) * 60);
    const ex2 = svZ3Door(ctx, Math.max(0, a), t);
    if (t >= T_SHUT) { // dust shaken out of the casing and the eave
        const r = rngFrom(93); for (let k = 0; k < 40; k++) { const age = t - T_SHUT, px = 220 + r() * 680, py = 380 + r() * 60 + age * (200 + r() * 300), al = 0.5 * Math.exp(-age / 0.35);
            ctx.fillStyle = `rgba(230,220,200,${al})`; ellipse(ctx, px + Math.sin(age * 8 + k) * 10, py, 3 + r() * 4, 3 + r() * 4); ctx.fill(); }
        ctx.save(); ctx.filter = 'blur(18px)'; ctx.fillStyle = `rgba(220,210,190,${0.4 * slam})`; ctx.fillRect(220, 360, 660, 60); ctx.fillRect(220, 1600, 660, 60); ctx.restore(); }
    // the padlock: Bolat's hand brings it up to the hasp and snaps the shackle shut on the accent
    const lin = smooth(span(t, T_SHUT + 0.02, T_LOCK - 0.02)), shut = t >= T_LOCK, sw = shut ? 0.35 * lock * Math.sin((t - T_LOCK) * 30) : 0;
    if (t > T_SHUT) {
        const lx = lerp(1150, 868, lin), ly = lerp(1500, 1060, lin);
        ctx.save(); ctx.translate(lx, ly); ctx.rotate(sw + (1 - lin) * 0.5);
        ctx.strokeStyle = '#b8b8bc'; ctx.lineWidth = 12; ctx.beginPath(); ctx.arc(0, shut ? 18 : 2, 26, Math.PI, TAU); ctx.lineTo(26, shut ? 40 : 18); ctx.stroke();
        ctx.fillStyle = lg(ctx, -44, 0, 44, 0, [[0, '#4a4440'], [0.4, '#8a827a'], [1, '#2a2624']]); ctx.beginPath(); ctx.roundRect(-44, 36, 88, 96, 10); ctx.fill();
        ctx.fillStyle = '#141210'; ellipse(ctx, 0, 90, 7, 7); ctx.fill(); ctx.fillRect(-3, 90, 6, 20); ctx.restore();
        if (shut) glow(ctx, 880, 1060, 90, 'rgba(255,240,210,1)', 0.5 * lock);
        const hx = lin < 1 || t < T_LOCK + 0.08 ? 1 : 1 - clamp((t - T_LOCK - 0.08) / 0.12);
        if (hx > 0) svArmIK(ctx, [1260 + 200 * (1 - hx), 1820 + 200 * (1 - hx)], [lx + 30 + 260 * (1 - hx), ly + 120 + 260 * (1 - hx)], 1.0, 1, BOLAT.skin, LT_DAYX, { curl: 0.8, sleeve: BOLAT.plaid[0], plaid: BOLAT.plaid[1], side: 1, wrist: -0.6 });
    }
    // a soft foreground: the tied bundle (a red-printed tablecloth) left on the step, out of focus
    ctx.save(); ctx.filter = 'blur(10px)'; ctx.fillStyle = '#d8c8a0'; ellipse(ctx, 160, 1840, 240, 150, 0.1); ctx.fill(); ctx.fillStyle = '#a83a2a'; for (let k = 0; k < 6; k++) { ellipse(ctx, 60 + k * 45, 1800 + (k % 2) * 40, 18, 14); ctx.fill(); }
    ctx.fillStyle = '#a83a2a'; ctx.beginPath(); ctx.moveTo(110, 1700); ctx.quadraticCurveTo(170, 1640, 230, 1700); ctx.lineTo(200, 1730); ctx.lineTo(140, 1730); ctx.closePath(); ctx.fill(); ctx.restore();
    ctx.restore();
    // overcast key from behind the camera, the shade of the eave across the top
    ctx.fillStyle = lg(ctx, 0, 0, 0, 520, [[0, 'rgba(20,16,14,0.55)'], [1, 'rgba(20,16,14,0)']]); ctx.fillRect(0, 0, W, 520);
    svPool(ctx, 540, 1000, 1150, 0.35);
    svDust(ctx, t, 30, [0, 300, W, 1500], '#f0e8d8', 0.22, 61, 160);
}, { post: { grade: 'rgba(70,80,100,0.18)' }, name: 'Z3 leaving home: the door, the padlock' });
// ---------------------------------------------------------------- Z4 · 56.571 – 58.286: the empty kitchen. The pale shape
// of the carpet on the wall, the clock stopped, the last piala on the bare table; the tulle billows through the open
// fortochka on the accents; a calendar page lifts
shot(56.5714, 58.2857, (ctx, lt, t, dur) => {
    const u = lt / dur, cam = { x: 40 + 40 * u, y: 40, z: 1.15 + 0.12 * easeInOut(u, 2), r: 0 }, acc = [56.5714, 56.8929, 57.4286, 57.8571], g = acc.reduce((m, a) => m + svHit(t, a, 0.25), 0);
    svKitchen(ctx, 56.5, cam, { noCarpet: true, clock0: 9.1 * 3600, clockK: 0, gust: 40 * g });
    L(ctx, cam, 1, () => { svTable(ctx, t, -160, 1240, 1290, 1640); contactShadow(ctx, 600, 1452, 180, 0.6); svPiala(ctx, 600, 1450, 1.2, 0, 0.3); });
    svShaft(ctx, t, [[1000, 260], [1000, 880], [-100, 1700], [-200, 1000]], '#e8f0ff', 0.2 + 0.05 * g, 60, 47);
    svDust(ctx, t, 40, [0, 300, W, 1500], '#ffffff', 0.25, 63, 200); svPool(ctx, 600, 1100, 1000, 0.4);
}, { post: { grade: 'rgba(60,84,120,0.24)' }, name: 'Z4 the empty kitchen' });
// ---------------------------------------------------------------- AA · 58.286 – 60.0: LOOKING BACK. Inside the Lada,
// through the rear window: the road unrolls behind the car toward Kalachi, small and dark against the sunset (the silo,
// the headframe); not one lit window. The dust plume boils up on every pothole (the accents 58.286 58.714 59.143
// 59.571); the dog runs after the car and gives up on 59.143; Apa, seen from behind, lays her palm on the glass on 59.571
shot(58.2857, 60.0, (ctx, lt, t, dur) => {
    const u = lt / dur, acc = [58.2857, 58.7143, 59.1429, 59.5714], bump = acc.reduce((m, a) => m + (t >= a ? Math.exp(-(t - a) / 0.12) * Math.sin((t - a) * 55) : 0), 0);
    const by = 14 * bump + Math.sin(t * 19) * 2, vx = 540, hy = 700, win = (np) => { if (!np) ctx.beginPath(); ctx.moveTo(170, 340); ctx.quadraticCurveTo(540, 300, 910, 340); ctx.quadraticCurveTo(990, 680, 1030, 1050); ctx.quadraticCurveTo(540, 1090, 50, 1050); ctx.quadraticCurveTo(90, 680, 170, 340); ctx.closePath(); };
    // ---- the view (moves less than the car body: the horizon is far)
    ctx.save(); ctx.translate(0, by * 0.3); win(); ctx.clip();
    svSky(ctx, t, -100, -100, 1300, hy + 120, { top: '#1e2038', hor: '#f09a5a', warm: '#ffb070', low: '#f8b070', cloud: '#5a4a60', shadow: '#2a2438', seed: 23, n: 12, wind: 20, sunX: 0.4 });
    glow(ctx, 380, hy - 30, 260, 'rgba(255,190,110,1)', 0.55); glow(ctx, 380, hy - 20, 80, 'rgba(255,240,200,1)', 0.7);
    ctx.fillStyle = lg(ctx, 0, hy, 0, 1100, [[0, '#6a4a48'], [0.3, '#5a3e34'], [1, '#2a1c18']]); ctx.fillRect(-100, hy, 1300, 500);
    { const r = rngFrom(29); for (let k = 0; k < 60; k++) { const py = hy + Math.pow(r(), 1.7) * 400, sc = (py - hy) / 400; ctx.fillStyle = `rgba(${r() < 0.5 ? '230,170,120' : '40,26,24'},${0.25 * (0.3 + sc)})`; ellipse(ctx, r() * 1100, py, (30 + r() * 200) * (0.2 + sc * 2), 2 + sc * 6); ctx.fill(); } }
    // Kalachi on the horizon, shrinking as the car pulls away: roofs, poles, the silo and the mine's headframe
    const S = lerp(1, 0.5, easeOut(u, 1.6)), vS = (x, y) => [vx + (x - vx) * S, hy + (y - hy) * S];
    ctx.save(); ctx.translate(vx, hy); ctx.scale(S, S); ctx.translate(-vx, -hy); ctx.fillStyle = '#2a2030';
    { const r = rngFrom(31); for (let k = 0; k < 22; k++) { const x = 60 + k * 46 + r() * 20, w = 40 + r() * 40, h = 16 + r() * 20, d = Math.abs(x - vx) < 60 ? 0 : 1; if (!d) continue; ctx.fillRect(x - w / 2, hy - h, w, h + 2); ctx.beginPath(); ctx.moveTo(x - w / 2 - 4, hy - h); ctx.lineTo(x, hy - h - 16 - r() * 10); ctx.lineTo(x + w / 2 + 4, hy - h); ctx.closePath(); ctx.fill(); } }
    ctx.fillRect(820, hy - 130, 44, 130); ctx.fillRect(868, hy - 96, 38, 96); ctx.beginPath(); ctx.ellipse(842, hy - 130, 22, 10, 0, Math.PI, TAU); ctx.fill();
    ctx.strokeStyle = '#2a2030'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(176, hy); ctx.lineTo(196, hy - 150); ctx.lineTo(224, hy); ctx.moveTo(182, hy - 50); ctx.lineTo(218, hy - 50); ctx.moveTo(188, hy - 100); ctx.lineTo(212, hy - 100); ctx.stroke(); ctx.beginPath(); ctx.arc(200, hy - 156, 14, 0, TAU); ctx.stroke();
    for (let k = 0; k < 6; k++) { const px = vx + 90 + k * 30; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(px, hy + 2); ctx.lineTo(px, hy - 40 + k * 2); ctx.stroke(); }
    ctx.restore();
    // the road behind: two ruts converging to the village; its near end scrolls toward us
    ctx.fillStyle = lg(ctx, 0, hy, 0, 1100, [[0, '#b08060'], [1, '#5a4032']]); ctx.beginPath(); ctx.moveTo(vx - 14, hy); ctx.lineTo(vx + 14, hy); ctx.lineTo(vx + 700, 1100); ctx.lineTo(vx - 700, 1100); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(20,12,10,0.5)'; ctx.lineWidth = 6; for (const o of [-0.5, -0.25, 0.25, 0.5]) { ctx.beginPath(); ctx.moveTo(vx + o * 28, hy); ctx.lineTo(vx + o * 1400, 1100); ctx.stroke(); }
    for (let k = 0; k < 12; k++) { const q = ((k / 12 + t * 0.9) % 1), y = hy + (1100 - hy) * Math.pow(q, 2.2), w = 8 + 260 * Math.pow(q, 2.2); ctx.fillStyle = `rgba(20,12,10,${0.35 * q})`; ellipse(ctx, vx + (k % 3 - 1) * w * 0.8, y, w * 0.2, 2 + 6 * q); ctx.fill(); }
    // the dog: runs after the car, falls behind and stops on 59.143, sits in the road
    { const dq = clamp((t - 58.29) / 0.85), zd = lerp(0.85, 2.6, easeOut(dq, 1.5)) + (t > 59.1429 ? (t - 59.1429) * 1.4 : 0), sd = 1 / zd, dy = hy + 400 * sd;
      svDog(ctx, vx - 30 * sd, dy, 0.55 * sd, t < 59.1429 ? t : 0, -1); }
    // the dust plume, rolling up behind the car; a fresh boil on each pothole
    { const r = rngFrom(37); ctx.save(); ctx.filter = 'blur(16px)'; for (let k = 0; k < 18; k++) { const ph = (k / 18 + t * 0.35) % 1, x = vx + (r() - 0.5) * 900 * (0.5 + ph), y = 1120 - ph * 380 - r() * 60, rr = 80 + ph * 260 + r() * 60;
        const p = acc.reduce((m, a) => m + svHit(t, a, 0.35), 0); ctx.fillStyle = `rgba(232,170,120,${(0.32 + 0.18 * p) * (1 - ph) * (0.6 + 0.4 * r())})`; ellipse(ctx, x, y, rr, rr * 0.55); ctx.fill(); } ctx.restore(); }
    // the glass: dust film, the defroster's thin lines, one long reflection
    ctx.fillStyle = 'rgba(200,170,140,0.12)'; ctx.fillRect(0, 300, W, 800); ctx.strokeStyle = 'rgba(60,30,20,0.3)'; ctx.lineWidth = 1.5; for (let k = 0; k < 12; k++) { ctx.beginPath(); ctx.moveTo(150, 520 + k * 40); ctx.lineTo(930, 520 + k * 40); ctx.stroke(); }
    ctx.fillStyle = 'rgba(255,240,220,0.08)'; ctx.beginPath(); ctx.moveTo(600, 300); ctx.lineTo(720, 300); ctx.lineTo(360, 1100); ctx.lineTo(260, 1100); ctx.closePath(); ctx.fill();
    ctx.restore();
    // ---- the car's interior (moves with the bumps): headliner, C-pillars, the parcel shelf, the velour seat back
    ctx.save(); ctx.translate(0, by);
    ctx.fillStyle = '#16120f'; ctx.beginPath(); ctx.rect(-50, -100, 1180, 2100); win(true); ctx.fill('evenodd');
    ctx.fillStyle = lg(ctx, 0, 0, 0, 340, [[0, '#2a2622'], [1, '#3a3430']]); ctx.beginPath(); ctx.moveTo(-50, -100); ctx.lineTo(1130, -100); ctx.lineTo(1130, 300); ctx.quadraticCurveTo(540, 260, -50, 300); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(255,200,150,0.25)'; ctx.lineWidth = 6; win(); ctx.stroke();
    ctx.fillStyle = lg(ctx, 0, 1050, 0, 1200, [[0, '#2e2622'], [1, '#14100e']]); ctx.beginPath(); ctx.moveTo(-50, 1040); ctx.quadraticCurveTo(540, 1080, 1130, 1040); ctx.lineTo(1130, 1200); ctx.lineTo(-50, 1200); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#0c0a08'; for (const sx of [190, 890]) { ellipse(ctx, sx, 1120, 70, 24); ctx.fill(); }
    // on the shelf: a framed photograph lying face-down, a bag of baursak, a child's knitted mitten
    ctx.fillStyle = '#6a4a2a'; ctx.fillRect(600, 1070, 150, 22); ctx.fillStyle = 'rgba(240,230,210,0.5)'; ctx.beginPath(); ctx.moveTo(380, 1090); ctx.quadraticCurveTo(420, 1020, 470, 1050); ctx.quadraticCurveTo(500, 1080, 470, 1096); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#c83a32'; ellipse(ctx, 800, 1082, 34, 14, 0.2); ctx.fill();
    // the seat back: brown velour with stripes; the rolled carpet and a tied bundle on the seat
    ctx.fillStyle = lg(ctx, 0, 1200, 0, 1920, [[0, '#4a3226'], [1, '#2a1a14']]); ctx.beginPath(); ctx.moveTo(-50, 1210); ctx.quadraticCurveTo(540, 1170, 1130, 1210); ctx.lineTo(1130, 2000); ctx.lineTo(-50, 2000); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(120,80,50,0.35)'; ctx.lineWidth = 10; for (let k = 0; k < 14; k++) { ctx.beginPath(); ctx.moveTo(k * 84, 1220); ctx.lineTo(k * 84 + 10, 2000); ctx.stroke(); }
    ctx.save(); ctx.translate(760, 1400); ctx.rotate(-0.08); ctx.fillStyle = lg(ctx, 0, -90, 0, 90, [[0, '#a83a2a'], [0.5, '#c8503a'], [1, '#5a1a14']]); ctx.fillRect(-420, -90, 840, 180);
    ctx.strokeStyle = '#e8c070'; ctx.lineWidth = 6; for (let k = -6; k <= 6; k++) { ctx.beginPath(); ctx.moveTo(k * 60, -90); ctx.lineTo(k * 60 + 30, 0); ctx.lineTo(k * 60, 90); ctx.stroke(); }
    ctx.fillStyle = '#3a1a14'; ellipse(ctx, 420, 0, 40, 90); ctx.fill(); ctx.strokeStyle = '#e8c070'; ctx.lineWidth = 4; for (let j = 1; j < 4; j++) { ellipse(ctx, 420, 0, 10 * j, 22 * j); ctx.stroke(); } ctx.fillStyle = '#d8c8a0'; ctx.fillRect(-200, -94, 24, 188); ctx.fillRect(160, -94, 24, 188); ctx.restore();
    // APA from behind, her kerchief backlit; she leans toward the glass, and on 59.571 lays her palm on it
    const reach = smooth(span(t, 59.2, 59.5714)), touch = svHit(t, 59.5714, 0.2), hx = 330, hy2 = 1060 - 20 * reach;
    ctx.save(); ctx.translate(hx, hy2); ctx.rotate(-0.08 + 0.04 * Math.sin(t * 2));
    ctx.fillStyle = '#2a1820'; ctx.beginPath(); ctx.moveTo(-260, 900); ctx.quadraticCurveTo(-250, 260, -170, 200); ctx.quadraticCurveTo(0, 150, 170, 200); ctx.quadraticCurveTo(250, 260, 260, 900); ctx.closePath(); ctx.fill();
    // the kerchief seen from behind: cream cotton with a blue print, its folded corner hanging to the nape; backlit
    const kf = () => { ctx.beginPath(); ctx.moveTo(0, -150); ctx.bezierCurveTo(132, -152, 156, -30, 146, 70); ctx.quadraticCurveTo(140, 170, 40, 250); ctx.lineTo(0, 300); ctx.lineTo(-40, 250); ctx.quadraticCurveTo(-140, 170, -146, 70); ctx.bezierCurveTo(-156, -30, -132, -152, 0, -150); ctx.closePath(); };
    kf(); ctx.fillStyle = lg(ctx, -150, -150, 150, 200, [[0, '#9a9080'], [0.45, '#7a7062'], [1, '#4a4238']]); ctx.fill(); ctx.save(); kf(); ctx.clip();
    { const r = rngFrom(43); for (let k = 0; k < 46; k++) { const px = (r() - 0.5) * 300, py = -150 + r() * 440; ctx.fillStyle = r() < 0.6 ? 'rgba(50,64,110,0.55)' : 'rgba(150,40,40,0.4)'; ellipse(ctx, px, py, 5 + r() * 4, 5 + r() * 4); ctx.fill(); } }
    ctx.strokeStyle = 'rgba(30,24,20,0.18)'; ctx.lineWidth = 4; for (let k = -1; k <= 1; k++) { ctx.beginPath(); ctx.moveTo(k * 40, -130); ctx.quadraticCurveTo(k * 46, 80, k * 10, 280); ctx.stroke(); }
    ctx.fillStyle = 'rgba(20,16,14,0.35)'; ctx.beginPath(); ctx.moveTo(-150, 90); ctx.quadraticCurveTo(0, 150, 150, 90); ctx.lineTo(150, 320); ctx.lineTo(-150, 320); ctx.closePath(); ctx.fill(); ctx.restore();
    ctx.strokeStyle = '#5a5246'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(-138, 100); ctx.quadraticCurveTo(0, 150, 138, 100); ctx.stroke();   // the hem where the corner folds
    ctx.fillStyle = '#2a2026'; ctx.beginPath(); ctx.moveTo(-170, 200); ctx.quadraticCurveTo(-40, 240, -20, 260); ctx.lineTo(20, 260); ctx.quadraticCurveTo(40, 240, 170, 200); ctx.lineTo(170, 230); ctx.lineTo(-170, 230); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(80,50,70,0.5)'; ctx.lineWidth = 4; for (let k = 0; k < 9; k++) { ctx.beginPath(); ctx.moveTo(-220 + k * 55, 260); ctx.lineTo(-230 + k * 58, 900); ctx.stroke(); }
    ctx.globalCompositeOperation = 'screen'; ctx.strokeStyle = 'rgba(255,190,120,0.75)'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(-120, -110); ctx.bezierCurveTo(-60, -158, 60, -158, 120, -110); ctx.stroke(); ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(146, -20); ctx.quadraticCurveTo(152, 80, 130, 170); ctx.stroke();
    ctx.lineWidth = 7; ctx.strokeStyle = 'rgba(255,170,110,0.45)'; ctx.beginPath(); ctx.moveTo(170, 205); ctx.quadraticCurveTo(245, 260, 258, 600); ctx.moveTo(-170, 205); ctx.quadraticCurveTo(-245, 260, -258, 600); ctx.stroke(); ctx.restore();
    // her hand: rises from below the shelf and spreads on the glass; a faint mist of breath round it
    if (reach > 0) { const px = lerp(560, 600, reach), py = lerp(1300, 860, reach); svArmIK(ctx, [hx + 175, hy2 + 280], [px, py], 1.0, 1, APA.skin, LT_DAYX, { curl: 0.15 - 0.1 * touch, sleeve: '#3a2030', side: 1, wrist: -0.15 });
        if (t >= 59.5714) { ctx.save(); ctx.filter = 'blur(10px)'; ctx.fillStyle = `rgba(240,220,200,${0.25 * (1 - Math.exp(-(t - 59.5714) / 0.2))})`; ellipse(ctx, px, py - 90, 120, 90); ctx.fill(); ctx.restore(); } }
    ctx.restore();
    // the sunset floods in through the glass; deep warm shadow in the cabin
    svPractical(ctx, 400, 700, 1100, '#ff9a60', 0.25); svPool(ctx, 540, 900, 1100, 0.45, '14,6,10');
    svDust(ctx, t, 50, [0, 300, W, 1200], '#ffd0a0', 0.35, 69, 120);
}, { post: { grade: 'rgba(90,50,70,0.18)' }, name: 'AA looking back through the rear window' });
// ---------------------------------------------------------------- BB · 60.0 – 61.714: Apa's bench by the boarded house.
// The ball of red wool she dropped is still there; the wind unwinds it across the yard on the accents
shot(60.0, 61.7143, (ctx, lt, t, dur) => {
    const cam = { x: 40 - 60 * lt / dur, y: 200, z: 1.2, r: 0 }, acc = [60.0, 60.3214, 60.8571, 61.2857, 61.5];
    soft(ctx, 'bb', 3, c => { L(c, cam, 0.3, () => svSky(c, t, -400, -300, 1900, 900, { top: '#1e2038', hor: '#e8905a', warm: '#ffb070', low: '#f0a060', cloud: '#5a4a60', shadow: '#2a2438', seed: 18, n: 10, wind: 30 }));
        L(c, cam, 0.85, () => { svHouse(c, -260, 1300, 1500, 760, { seed: 8, wall: '#c8b8a8', trim: '#2a6a9a', gable: false, windows: 2, shutters: true, empty: 'boarded', dish: 1, chimney: false, rh: 260 }); c.fillStyle = '#4a3a34'; c.fillRect(-300, 1300, 1700, 40); });
        L(c, cam, 1, () => { c.fillStyle = lg(c, 0, 1330, 0, 1920, [[0, '#6a4a3c'], [1, '#2a1c18']]); c.fillRect(-400, 1330, 1900, 700); }); });
    L(ctx, cam, 1, () => {
        svBench(ctx, 200, 1500, 560, 1.4); ctx.fillStyle = '#6a5a4a'; ctx.fillRect(230, 1290, 20, 70);
        // the knitting left on the bench, the needles; the yarn runs off it to the ball, which rolls in hops on the accents
        ctx.fillStyle = '#8a1a1e'; ctx.fillRect(330, 1270, 200, 34); ctx.strokeStyle = '#c8ccd0'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(300, 1250); ctx.lineTo(560, 1290); ctx.stroke();
        const roll = acc.reduce((m, a) => m + svStep(t, a, 0.2, 0.05), 0), bx = 700 + 120 * roll, by = 1720 - 30 * acc.reduce((m, a) => m + (t > a && t < a + 0.2 ? Math.sin((t - a) / 0.2 * Math.PI) : 0), 0), br = 50 - 3 * roll;
        ctx.strokeStyle = '#c83a32'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(500, 1300); ctx.quadraticCurveTo(560, 1600, bx - 40, by); ctx.stroke();
        contactShadow(ctx, bx, 1730, 70, 0.6); ctx.save(); ctx.translate(bx, by - br); ctx.rotate(roll * 2); ctx.fillStyle = rg(ctx, -14, -14, 4, br + 10, [[0, '#e85a4a'], [1, '#6a1414']]); ellipse(ctx, 0, 0, br, br); ctx.fill(); ctx.strokeStyle = 'rgba(80,10,10,0.5)'; ctx.lineWidth = 2; for (let k = 0; k < 5; k++) { ellipse(ctx, 0, 0, br * 0.9, br * 0.3, k * 0.6); ctx.stroke(); } ctx.restore();
        svGrass(ctx, t, -200, 1300, 1345, 30, 80, 5, '#a8825e', 2);
    });
    ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = 'rgba(180,120,150,0.55)'; ctx.fillRect(0, 0, W, H); ctx.restore(); svPractical(ctx, 1100, 600, 1200, '#ff9a60', 0.2);
    svDust(ctx, t, 40, [0, 1000, W, 900], '#f0c8a0', 0.3, 67, 520); svPool(ctx, 540, 1300, 1000, 0.4, '12,6,14');
}, { post: { grade: 'rgba(100,60,80,0.2)' }, name: 'BB the ball of wool, unwinding' });
// ---------------------------------------------------------------- CC · 61.714 – end: ECU on Bolat's closed eye in the dark.
// A breath. On the FINAL HIT (62.571) the eye snaps open; cold light floods in; it stays open; the film dissolves into
// the tea (frame 0) - the loop: he wakes, and the morning starts again
shot(61.7143, 64.7, (ctx, lt, t, dur) => {
    const te = 62.5714, open = t >= te ? svStep(t, te, 0.07, 0.25) : 0, cam = { x: 0, y: 0, z: 1 + 0.02 * lt, r: 0 };
    ctx.fillStyle = '#05060a'; ctx.fillRect(0, 0, W, H);
    const ex = svSleepEx(t < te ? 1 : 0, t); Object.assign(ex, { blink: 0, open: lerp(0, 1.15, Math.min(open, 1.2)), wide: 0.4 * open * Math.exp(-(t - te) / 0.5), browUp: 0.6 * open, yaw: 0.05, roll: 0.02, lookX: 0.05 * Math.sin(t * 2) * open, breath: Math.sin(t * 1.6) * 0.3 * (1 - open) });
    const s = 3.4 + 0.15 * lt;
    ctx.save(); ctx.translate(Math.sin(t * 0.7) * 4, 0); ttFace(ctx, 640, 1240, s, BOLAT, ex, t < te ? LT_MOON : LT_KIT, t, { bust: false }); ctx.restore();
    // the light: moonlit dark before, then a flood of cold morning when he wakes (as in the first shot)
    const lit = t >= te ? 1 - Math.exp(-(t - te) / 0.15) : 0;
    ctx.fillStyle = `rgba(4,6,12,${0.55 * (1 - lit)})`; ctx.fillRect(0, 0, W, H);
    svShaft(ctx, t, [[1200, -100], [1200, 600], [0, 1900], [-300, 1300]], '#e8f0ff', 0.25 * lit, 40, 71);
    flash(ctx, 0.25 * svHit(t, te, 0.07), '236,240,255');
}, { post: { grade: 'rgba(40,60,100,0.24)' }, name: 'CC the eye opens (loop)' });
