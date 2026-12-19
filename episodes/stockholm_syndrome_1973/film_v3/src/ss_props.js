// ============================================================================
// STOCKHOLM SYNDROME — 1973 · props. Drawn at an origin with a scale s in pixels per centimetre-ish unit noted on
// each, lit by a light rig Lt ({x, key, amb, rim, k}). Period objects only (August 1973, Sweden):
//   ssGun          a 1940s-pattern submachine gun: perforated barrel jacket, tube receiver, box magazine, folding stock
//   ssNote         a banknote (generic "100 KRONOR" design: an oval portrait vignette, guilloche, a value numeral)
//   ssCup          a cup and saucer of coffee (cream porcelain, a brown rim line), and its shards
//   ssRotary       a rotary telephone (ivory or mustard), handset on the cradle, a coiled cord
//   ssTypewriter   a portable office typewriter (olive grey), a sheet in the platen
//   ssClock        a round office wall clock (hands to a given time)
//   ssAlarmBell    a red alarm bell with its hammer (vibrating), on a wall plate
//   ssPendant      a 70s pendant lamp (an opal globe on a brass rod), lit or not
//   ssPaper        a sheet of paper (typed lines), flat or tumbling
// ============================================================================
'use strict';
// a gun, unit = 1 cm, origin at the pistol grip, barrel toward +x (rot rotates it); o.flash 0..1 muzzle flash
function ssGun(ctx, x, y, s, rot, Lt, o = {}) {
    const lx = Lt.x ?? 0.5, metal = o.metal || '#2a2c30', mHi = mix(metal, Lt.key || '#ffffff', 0.35), wood = '#4a2e1c';
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s * (o.flip ? -1 : 1));
    const tube = (x0, x1, yc, r, c) => { ctx.fillStyle = lg(ctx, 0, yc - r, 0, yc + r, [[0, col(mix(c, Lt.key || '#fff', 0.3))], [0.35, col(c)], [1, col(_dk(c, 0.5))]]); ctx.beginPath(); ctx.roundRect(x0, yc - r, x1 - x0, r * 2, r * 0.6); ctx.fill(); };
    // folding stock (tubular, folded along the left side) and the shoulder pad
    ctx.strokeStyle = col(_dk(metal, 0.2)); ctx.lineWidth = 1.6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-6, -2); ctx.lineTo(-30, -1); ctx.lineTo(-31, 7); ctx.lineTo(-6, 5); ctx.stroke();
    ctx.fillStyle = col(_dk(metal, 0.3)); ctx.beginPath(); ctx.roundRect(-33, -2.5, 3.4, 11, 1.2); ctx.fill();
    // receiver (a tube) and the perforated barrel jacket
    tube(-8, 32, -4.2, 2.6, metal);
    tube(30, 56, -4.2, 2.0, metal);
    ctx.fillStyle = 'rgba(0,0,0,0.75)'; for (let k = 0; k < 7; k++) { ctx.beginPath(); ctx.ellipse(33 + k * 3.2, -4.4, 0.9, 0.7, 0, 0, TAU); ctx.fill(); }
    tube(55, 60, -4.2, 1.1, metal);   // muzzle
    // the cocking handle and the front sight
    ctx.fillStyle = col(metal); ctx.fillRect(20, -8.4, 2.2, 2.2); ctx.fillRect(56, -7, 1.2, 1.6);
    // box magazine, angled slightly forward
    ctx.save(); ctx.translate(14, -2); ctx.rotate(0.06); ctx.fillStyle = lg(ctx, -3, 0, 3, 0, [[0, col(_dk(metal, 0.3))], [0.4, col(mHi)], [1, col(_dk(metal, 0.4))]]); ctx.beginPath(); ctx.roundRect(-2.6, 0, 5.2, 21, 1); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.lineWidth = 0.4; for (let k = 1; k < 5; k++) { ctx.beginPath(); ctx.moveTo(-2.6, k * 4.2); ctx.lineTo(2.6, k * 4.2); ctx.stroke(); } ctx.restore();
    // pistol grip and the trigger guard
    ctx.fillStyle = lg(ctx, -4, 0, 4, 0, [[0, col(_dk(wood, 0.3))], [0.5, col(wood)], [1, col(_dk(wood, 0.45))]]); ctx.beginPath(); ctx.moveTo(-4, -2); ctx.lineTo(3, -2); ctx.lineTo(1.5, 11); ctx.lineTo(-4.5, 10); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = col(metal); ctx.lineWidth = 0.9; ctx.beginPath(); ctx.moveTo(3, -1.6); ctx.quadraticCurveTo(9, 3, 7, -1.6); ctx.stroke();
    // a glint along the receiver from the key
    ctx.strokeStyle = col(Lt.key || '#ffffff', 0.35 * (Lt.k ?? 1)); ctx.lineWidth = 0.6; ctx.beginPath(); ctx.moveTo(-6, -6.2); ctx.lineTo(54, -5.6); ctx.stroke();
    if ((o.flash || 0) > 0.01) {   // the muzzle flash: a hot core, a star of tongues, a halo
        const f = o.flash; ctx.save(); ctx.translate(61, -4.2); ctx.globalCompositeOperation = 'lighter';
        ctx.fillStyle = rg(ctx, 6, 0, 0, 34 * f, [[0, col('#fff8e0', 0.95 * f)], [0.3, col('#ffc860', 0.7 * f)], [1, col('#ff6a20', 0)]]); ctx.beginPath(); ctx.arc(6, 0, 34 * f, 0, TAU); ctx.fill();
        const r = rngFrom(Math.floor((o.seed || 1) * 31)); ctx.fillStyle = col('#fff2c0', 0.9 * f);
        for (let k = 0; k < 7; k++) { const a = (k / 7 - 0.5) * 1.9 + (r() - 0.5) * 0.3, L = (12 + r() * 16) * f * (k === 3 ? 1.6 : 1); ctx.beginPath(); ctx.moveTo(0, -1.5); ctx.lineTo(Math.cos(a) * L, Math.sin(a) * L); ctx.lineTo(0, 1.5); ctx.closePath(); ctx.fill(); }
        ctx.restore(); }
    ctx.restore();
}
// a banknote, unit = 1 px at s = 1; w x h about 150 x 74; o.col the paper tint, o.bend -1..1 (a curl, drawn as a gradient)
function ssNote(ctx, x, y, s, rot, Lt, o = {}) {
    const c = o.col || '#a8c0a8', ink = mix(c, '#1a2a2a', 0.65), w = 150, h = 74;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s * (o.sy ?? 1));
    ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.fillRect(-w / 2 + 3, -h / 2 + 4, w, h);
    ctx.fillStyle = lg(ctx, -w / 2, 0, w / 2, 0, [[0, col(mix(c, '#ffffff', 0.25))], [0.5, col(c)], [1, col(mix(c, '#000000', 0.08 + 0.12 * (o.bend || 0)))]]); ctx.fillRect(-w / 2, -h / 2, w, h);
    if (s > 0.25) {
        ctx.strokeStyle = col(ink, 0.5); ctx.lineWidth = 1.2; ctx.strokeRect(-w / 2 + 5, -h / 2 + 5, w - 10, h - 10);
        ctx.strokeStyle = col(ink, 0.22); ctx.lineWidth = 0.7; for (let k = 0; k < 9; k++) { ctx.beginPath(); for (let i = 0; i <= 30; i++) { const u = i / 30, px = lerp(-w / 2 + 8, w / 2 - 8, u), py = -h / 2 + 12 + k * 6 + Math.sin(u * 18 + k) * 2.2; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.stroke(); }
        ctx.fillStyle = col(mix(c, '#ffffff', 0.4)); ctx.beginPath(); ctx.ellipse(28, 0, 20, 25, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = col(ink, 0.55); ctx.lineWidth = 1.2; ctx.stroke();
        ctx.fillStyle = col(ink, 0.55); ctx.beginPath(); ctx.arc(28, -6, 7, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.ellipse(28, 12, 12, 9, 0, Math.PI, TAU); ctx.fill();   // a portrait in the oval
        ctx.font = '800 22px Inter'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillStyle = col(ink, 0.8); ctx.fillText('100', -w / 2 + 12, -h / 2 + 20);
        ctx.font = '700 9px Inter'; ctx.fillText('KRONOR', -w / 2 + 12, h / 2 - 14);
    }
    if (o.bend) { ctx.fillStyle = lg(ctx, -w / 2, 0, w / 2, 0, [[0, 'rgba(255,255,255,0)'], [0.6, col('#ffffff', 0.12 * Math.abs(o.bend))], [1, col('#000000', 0.2 * Math.abs(o.bend))]]); ctx.fillRect(-w / 2, -h / 2, w, h); }
    ctx.restore();
}
// a cup and saucer, unit = 1 px at s = 1 (cup about 80 wide); tilt rotates the cup off the saucer; o.saucer false to omit
function ssCup(ctx, x, y, s, tilt, Lt, o = {}) {
    const pc = '#f2ead8', sh = mix(pc, Lt.amb || '#6a5040', 0.45), lx = Lt.x ?? 0.5;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    if (o.saucer !== false) { ctx.fillStyle = 'rgba(40,24,12,0.25)'; ctx.beginPath(); ctx.ellipse(4, 6, 74, 16, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = lg(ctx, -70, 0, 70, 0, [[0, col(lx > 0 ? sh : pc)], [1, col(lx > 0 ? pc : sh)]]); ctx.beginPath(); ctx.ellipse(0, 0, 72, 15, 0, 0, TAU); ctx.fill();
        ctx.strokeStyle = col('#8a5a2a', 0.6); ctx.lineWidth = 1.6; ctx.beginPath(); ctx.ellipse(0, -1, 62, 11, 0, 0, TAU); ctx.stroke(); }
    if (o.cup !== false) { ctx.save(); ctx.translate(o.cx || 0, o.cy || 0); ctx.rotate(tilt);
        // the body: a tapered bowl, the handle on the right, the rim ellipse with coffee inside
        ctx.fillStyle = lg(ctx, -40, 0, 40, 0, [[0, col(lx > 0 ? sh : pc)], [0.6, col(pc)], [1, col(lx > 0 ? pc : sh)]]); ctx.beginPath(); ctx.moveTo(-40, -58); ctx.bezierCurveTo(-40, -10, -26, -2, 0, -2); ctx.bezierCurveTo(26, -2, 40, -10, 40, -58); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = col(pc); ctx.lineWidth = 7; ctx.beginPath(); ctx.ellipse(46, -36, 12, 13, 0, -1.7, 1.7); ctx.stroke();
        ctx.fillStyle = col(_lt(pc, 0.1)); ctx.beginPath(); ctx.ellipse(0, -58, 40, 9, 0, 0, TAU); ctx.fill();
        if (o.coffee !== false) { ctx.fillStyle = lg(ctx, -30, -58, 30, -58, [[0, '#3a2010'], [1, '#5a3418']]); ctx.beginPath(); ctx.ellipse(0, -56, 35, 7, 0, 0, TAU); ctx.fill(); ctx.fillStyle = 'rgba(255,230,200,0.35)'; ctx.beginPath(); ctx.ellipse(-10, -57, 9, 2, 0, 0, TAU); ctx.fill(); }
        ctx.strokeStyle = col('#8a5a2a', 0.7); ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(0, -58, 40, 9, 0, 0, TAU); ctx.stroke();
        ctx.restore(); }
    ctx.restore();
}
// a rotary telephone, unit = 1 px at s = 1 (about 220 wide); o.lift 0..1 the handset off the cradle (moved by the caller)
function ssRotary(ctx, x, y, s, Lt, o = {}) {
    const c = o.col || '#e8dcc0', lx = Lt.x ?? 0.5, sh = mix(c, Lt.amb || '#3a2a20', 0.5), hi = mix(c, '#ffffff', 0.3);
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = 'rgba(30,18,10,0.3)'; ctx.beginPath(); ctx.ellipse(6, 8, 122, 22, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = lg(ctx, -110, 0, 110, 0, [[0, col(lx > 0 ? sh : hi)], [0.5, col(c)], [1, col(lx > 0 ? hi : sh)]]);
    ctx.beginPath(); ctx.moveTo(-110, 0); ctx.bezierCurveTo(-104, -70, -70, -96, 0, -98); ctx.bezierCurveTo(70, -96, 104, -70, 110, 0); ctx.closePath(); ctx.fill();
    // the dial: a ring with ten finger holes, the centre card, the finger stop
    ctx.save(); ctx.translate(0, -38); ctx.scale(1, 0.62); ctx.fillStyle = col(_dk(c, 0.12)); ctx.beginPath(); ctx.arc(0, 0, 50, 0, TAU); ctx.fill();
    ctx.rotate(o.dial || 0); ctx.fillStyle = col(_lt(c, 0.2)); ctx.beginPath(); ctx.arc(0, 0, 46, 0, TAU); ctx.fill();
    for (let k = 0; k < 10; k++) { const a = -1.1 - k * 0.47; ctx.fillStyle = col(_dk(c, 0.35)); ctx.beginPath(); ctx.arc(Math.cos(a) * 33, Math.sin(a) * 33, 8.5, 0, TAU); ctx.fill(); }
    ctx.rotate(-(o.dial || 0)); ctx.fillStyle = '#f6f0e0'; ctx.beginPath(); ctx.arc(0, 0, 16, 0, TAU); ctx.fill(); ctx.restore();
    // the cradle and the handset across it
    if (!o.handsetOff) { ctx.fillStyle = lg(ctx, 0, -130, 0, -96, [[0, col(hi)], [1, col(sh)]]); ctx.beginPath(); ctx.moveTo(-118, -104); ctx.quadraticCurveTo(-110, -128, -84, -126); ctx.lineTo(84, -126); ctx.quadraticCurveTo(110, -128, 118, -104); ctx.quadraticCurveTo(100, -96, 80, -106); ctx.lineTo(-80, -106); ctx.quadraticCurveTo(-100, -96, -118, -104); ctx.fill(); }
    ctx.restore();
}
// an office typewriter, unit = 1 px at s = 1 (about 260 wide)
function ssTypewriter(ctx, x, y, s, Lt, t, o = {}) {
    const c = o.col || '#6a6a58', lx = Lt.x ?? 0.5, sh = mix(c, '#000000', 0.4), hi = mix(c, '#ffffff', 0.25);
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = 'rgba(20,12,8,0.3)'; ctx.beginPath(); ctx.ellipse(4, 6, 140, 20, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#f4f0e6'; ctx.beginPath(); ctx.moveTo(-70, -96); ctx.lineTo(70, -96); ctx.lineTo(66, -170); ctx.lineTo(-66, -170); ctx.closePath(); ctx.fill();   // the sheet
    ctx.strokeStyle = 'rgba(40,40,60,0.35)'; ctx.lineWidth = 1.2; for (let k = 0; k < 6; k++) { const yy = -160 + k * 9; ctx.beginPath(); ctx.moveTo(-58, yy); ctx.lineTo(-58 + 90 + 20 * Math.sin(k * 3), yy); ctx.stroke(); }
    ctx.fillStyle = lg(ctx, 0, -110, 0, -84, [[0, col(hi)], [1, col(sh)]]); ctx.beginPath(); ctx.roundRect(-120, -108, 240, 20, 8); ctx.fill();   // the platen and carriage
    ctx.fillStyle = col(c); ctx.beginPath(); ctx.moveTo(-130, 0); ctx.lineTo(-110, -88); ctx.lineTo(110, -88); ctx.lineTo(130, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = lg(ctx, -130, 0, 130, 0, [[0, col(lx > 0 ? sh : hi, 0.5)], [0.5, 'rgba(0,0,0,0)'], [1, col(lx > 0 ? hi : sh, 0.5)]]); ctx.fill();
    // keys: four staggered rows of round keys
    for (let row = 0; row < 4; row++) for (let k = 0; k < 11 - (row === 3 ? 2 : 0); k++) { const kx = -100 + k * 20 + row * 6, ky = -66 + row * 15, press = o.typing && hash(Math.floor(t * 9) * 13 + row * 11 + k) > 0.93 ? 2 : 0;
        ctx.fillStyle = '#1c1a18'; ctx.beginPath(); ctx.ellipse(kx, ky + press, 7, 5, 0, 0, TAU); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.ellipse(kx - 1.5, ky - 1.5 + press, 3, 1.6, 0, 0, TAU); ctx.fill(); }
    ctx.restore();
}
// a round wall clock, unit = radius in px; time h (hours, decimal)
function ssClock(ctx, x, y, r, h, Lt, o = {}) {
    ctx.save(); ctx.translate(x, y);
    ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.arc(r * 0.06, r * 0.08, r * 1.05, 0, TAU); ctx.fill();
    ctx.fillStyle = lg(ctx, -r, -r, r, r, [[0, '#e8e0cc'], [1, '#8a7a60']]); ctx.beginPath(); ctx.arc(0, 0, r * 1.05, 0, TAU); ctx.fill();
    ctx.fillStyle = o.face || '#f6f0e2'; ctx.beginPath(); ctx.arc(0, 0, r * 0.92, 0, TAU); ctx.fill();
    ctx.fillStyle = '#2a2420'; for (let k = 0; k < 12; k++) { const a = k / 12 * TAU; ctx.save(); ctx.rotate(a); ctx.fillRect(-r * 0.025, -r * 0.86, r * 0.05, r * (k % 3 ? 0.1 : 0.18)); ctx.restore(); }
    const hand = (a, L, w, c) => { ctx.save(); ctx.rotate(a); ctx.fillStyle = c; ctx.fillRect(-w / 2, -L, w, L * 1.15); ctx.restore(); };
    hand((h % 12) / 12 * TAU, r * 0.5, r * 0.07, '#1a1614'); hand((h % 1) * TAU, r * 0.76, r * 0.05, '#1a1614'); if (o.sec !== undefined) hand(o.sec / 60 * TAU, r * 0.8, r * 0.02, '#b8241e');
    ctx.fillStyle = '#1a1614'; ctx.beginPath(); ctx.arc(0, 0, r * 0.05, 0, TAU); ctx.fill();
    ctx.fillStyle = lg(ctx, 0, -r, 0, r * 0.3, [[0, 'rgba(255,255,255,0.3)'], [1, 'rgba(255,255,255,0)']]); ctx.beginPath(); ctx.ellipse(-r * 0.1, -r * 0.35, r * 0.7, r * 0.45, -0.3, 0, TAU); ctx.fill();   // the glass
    ctx.restore();
}
// an alarm bell on a wall plate, unit = radius of the gong (px); ring 0..1 (the hammer blur and the vibration)
function ssAlarmBell(ctx, x, y, r, t, ring, Lt, o = {}) {
    ctx.save(); ctx.translate(x + (ring > 0.05 ? Math.sin(t * 190) * r * 0.012 * ring : 0), y);
    ctx.fillStyle = lg(ctx, 0, -r * 1.3, 0, r * 1.3, [[0, '#5a5a5e'], [1, '#2a2a2e']]); ctx.beginPath(); ctx.roundRect(-r * 0.5, -r * 1.35, r * 1.0, r * 2.7, r * 0.1); ctx.fill();
    ctx.fillStyle = '#1a1a1c'; ctx.beginPath(); ctx.roundRect(-r * 0.32, r * 0.95, r * 0.64, r * 0.3, r * 0.05); ctx.fill();   // the motor box
    // the gong: a red dome, its rim, a highlight
    ctx.fillStyle = rg(ctx, -r * 0.3, -r * 0.35, r * 0.1, r * 1.05, [[0, '#ff8a70'], [0.35, '#d8281e'], [0.8, '#8a1410'], [1, '#4a0806']]); ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#5a0a08'; ctx.lineWidth = r * 0.05; ctx.beginPath(); ctx.arc(0, 0, r * 0.97, 0, TAU); ctx.stroke();
    ctx.fillStyle = '#c8c8cc'; ctx.beginPath(); ctx.arc(0, 0, r * 0.12, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.beginPath(); ctx.ellipse(-r * 0.38, -r * 0.42, r * 0.28, r * 0.12, -0.7, 0, TAU); ctx.fill();
    // the hammer: a striker on an arm at the bottom edge, blurred across its throw while ringing
    const n = ring > 0.05 ? 5 : 1; for (let k = 0; k < n; k++) { const a = -0.3 + (ring > 0.05 ? (k / (n - 1) - 0.5) * 0.5 * ring : 0); ctx.save(); ctx.rotate(a); ctx.globalAlpha = ring > 0.05 ? 0.35 : 1;
        ctx.fillStyle = '#3a3a3e'; ctx.fillRect(-r * 0.04, r * 0.7, r * 0.08, r * 0.5); ctx.fillStyle = '#9a9aa0'; ctx.beginPath(); ctx.arc(0, r * 0.98, r * 0.11, 0, TAU); ctx.fill(); ctx.restore(); }
    if (ring > 0.05) { ctx.globalCompositeOperation = 'lighter'; for (let k = 1; k <= 3; k++) { ctx.strokeStyle = col('#ff9a7a', 0.18 * ring / k); ctx.lineWidth = r * 0.04; ctx.beginPath(); ctx.arc(0, 0, r * (1.1 + 0.18 * k + 0.1 * ((t * 22) % 1)), 0, TAU); ctx.stroke(); } }
    ctx.restore();
}
// a pendant lamp: an opal globe on a brass rod from the ceiling (x, yTop), length L, globe radius r (px); swing angle a
function ssPendant(ctx, x, yTop, L, r, a, Lt, o = {}) {
    ctx.save(); ctx.translate(x, yTop); ctx.rotate(a);
    ctx.strokeStyle = '#8a6a30'; ctx.lineWidth = Math.max(1, r * 0.07); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, L - r * 0.9); ctx.stroke();
    ctx.fillStyle = '#a07a38'; ctx.beginPath(); ctx.roundRect(-r * 0.3, L - r * 1.05, r * 0.6, r * 0.22, r * 0.06); ctx.fill();
    const on = o.on ?? 1; ctx.fillStyle = rg(ctx, -r * 0.25, L - r * 0.25, r * 0.1, r, [[0, col('#fffaf0', 0.98)], [0.6, col(mix('#efe6d2', '#fff4d8', on), 0.96)], [1, col(mix('#c8bca4', '#ffe8b8', on), 0.95)]]); ctx.beginPath(); ctx.arc(0, L, r, 0, TAU); ctx.fill();
    if (on > 0.05) glow(ctx, 0, L, r * 3.4, '#fff0c8', 0.35 * on);
    ctx.restore();
}
// a sheet of paper (typed), size w x h px, at (x, y) rotated, with a 3D tumble (flip -1..1 squashes it), shade by its tilt
function ssPaper(ctx, x, y, w, h, rot, flip, Lt, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(1, flip);
    const c = o.col || '#f4efe4', k = Math.abs(flip); ctx.fillStyle = col(mix(c, Lt.amb || '#5a4a3a', 0.4 * (1 - k))); ctx.fillRect(-w / 2, -h / 2, w, h);
    if (w > 40) { ctx.fillStyle = col('#2a2a3a', 0.35 * k); for (let i = 0; i < 9; i++) ctx.fillRect(-w * 0.38, -h * 0.38 + i * h * 0.085, w * (0.5 + 0.25 * hash(i * 3 + (o.seed || 1))), Math.max(1, h * 0.022)); }
    ctx.restore();
}
