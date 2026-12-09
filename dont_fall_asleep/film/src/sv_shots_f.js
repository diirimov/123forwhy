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
// ---------------------------------------------------------------- Z3 · 54.857 – 56.571: FINALE. The street, wide: the
// Lada drives away down the road, dust rising behind it; the dog runs after it and stops; a neighbour boards a window
// (the hammer on 55.179 55.714 56.357)
shot(54.8571, 56.5714, (ctx, lt, t, dur) => {
    const cam = { x: 0, y: -40 + 30 * lt / dur, z: 1.15 - 0.05 * lt / dur, r: 0 };
    svStreet(ctx, t, cam, { hy: 900, vx: 540, empty: 1, car: false, wind: 30, smoke: false });
    L(ctx, cam, 1, () => {
        // the car recedes toward the vanishing point
        const q = easeIn(clamp(lt / dur), 1.3), z = lerp(1.15, 5.5, q), s = 1 / z, cy = 900 + 900 * s, cx = 540 + 80 * s;
        ctx.save(); ctx.filter = 'blur(14px)'; for (let k = 0; k < 8; k++) { const dz = k * 0.35, s2 = 1 / (z - dz * 0.4 + 0.2); ctx.fillStyle = `rgba(200,186,160,${0.3 - k * 0.03})`; ellipse(ctx, 540 + 80 * s2, 900 + 900 * s2 - 60 * s2, 300 * s2 + k * 20, 120 * s2 + k * 8); ctx.fill(); } ctx.restore();
        svLadaRear(ctx, cx, cy, s * 0.9, t, { roof: true, lights: true });
        // the dog runs after it, slows, stops in the road
        const dq = clamp((t - 55.1) / 1.2), dz2 = lerp(1.3, 2.6, easeOut(dq, 2)), ds = 1 / dz2; svDog(ctx, 540 + 140 * ds, 900 + 900 * ds, 0.5 * ds, dq < 1 ? t : 0, -1);
        // the neighbour (Kenzhe, recovered) hammering a board across a window on the right-hand house
        const hm = svPls([55.1786, 55.7143, 56.3571], t, 0.08); svFig(ctx, 900, 1330, 0.2, KENZHE, { dir: -1, turn: 0.4, lean: 0.1, handN: [-120, -120 - 160 * (1 - hm)], handF: [-150, -40], footN: [40, 0], footF: [-50, 0], ex: {} }, LT_DAYX, t);
    });
    svDust(ctx, t, 50, [0, 800, W, 1600], '#e8e0d0', 0.3, 61, 520);
}, { post: { grade: 'rgba(80,80,100,0.2)' }, name: 'Z3 the Lada drives away' });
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
// ---------------------------------------------------------------- AA · 58.286 – 60.0: the TORRENT. Kalachi at dusk, empty.
// The camera rises over the street; one gate bangs on the accents; a street lamp stutters on
shot(58.2857, 60.0, (ctx, lt, t, dur) => {
    const u = lt / dur, cam = { x: 0, y: lerp(60, -260, easeInOut(u, 2)), z: lerp(1.2, 1.05, u), r: 0 };
    svStreet(ctx, t, cam, { hy: 900, vx: 540, dusk: 1, empty: 1, car: false, wind: 40, smoke: false });
    L(ctx, cam, 1, () => { const bang = svPls([58.7143, 59.1429, 59.5714], t, 0.1); ctx.save(); ctx.translate(250, 1420); ctx.scale(Math.cos(0.9 - 0.9 * bang + Math.sin(t * 2) * 0.1), 1); ctx.fillStyle = '#3a2e24'; ctx.fillRect(0, -230, 170, 16); ctx.fillRect(0, -90, 170, 16); ctx.fillRect(0, -230, 12, 230); for (let k = 0; k < 6; k++) { ctx.fillStyle = k % 2 ? '#5a4a38' : '#4a3c2e'; ctx.beginPath(); ctx.moveTo(8 + k * 28, 0); ctx.lineTo(8 + k * 28, -280); ctx.lineTo(20 + k * 28, -300); ctx.lineTo(32 + k * 28, -280); ctx.lineTo(32 + k * 28, 0); ctx.fill(); } ctx.restore(); ctx.fillStyle = '#2a2018'; ctx.fillRect(236, 1100, 18, 330); });
    const fl = t > 59.3 ? (Math.sin(t * 40) > 0.3 || t > 59.8 ? 1 : 0.2) : 0; if (fl) L(ctx, cam, 1, () => glow(ctx, 540 + 700 / 2.1, 900 + 960 / 2.1 - 1250 / 2.1 + 20, 120, 'rgba(255,200,130,1)', 0.5 * fl));
    svPool(ctx, 540, 1000, 1100, 0.35, '10,6,16');
}, { post: { grade: 'rgba(90,60,90,0.22)' }, name: 'AA empty Kalachi at dusk' });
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
