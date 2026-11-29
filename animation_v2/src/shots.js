// ============================================================================
// V2 SHOTS — eight chapters, 45 shots. Timings come only from the beat map (BAR/ST/events).
// ============================================================================
'use strict';
const LC = (x = -0.6, k = 1) => ({ x, warm: '#ffc27a', rim: '#ffd8a0', k, cool: '#0b1230' });          // candle
const LM = (x = 0.7, k = 0.9) => ({ x, warm: '#a9bcff', rim: '#bcd0ff', k, cool: '#05081a' });         // moon
const LF = (x = 0, k = 1.1) => ({ x, warm: '#ff8a3a', rim: '#ffb060', k, cool: '#1a0508' });           // fire
const LD = (x = 0.5, k = 0.9) => ({ x, warm: '#fff0dc', rim: '#fff4e0', k, cool: '#3a4058' });          // day
const C = k => CAST[k];
const NUNS = ['sophie', 'claire', 'louise', 'marthe', 'isabeau', 'agnes'];
function fig(ctx, ch, pf, t) { drawChar(ctx, ch, withSecondary(pf, t)); }
function bg(ctx, c) { ctx.fillStyle = c; ctx.fillRect(-2000, -2000, 5000, 6000); }
function dim(ctx, a) { ctx.fillStyle = `rgba(3,3,10,${a})`; ctx.fillRect(-2000, -2000, 5000, 6000); }
function flash(ctx, a, c = '255,230,200') { if (a > 0.005) { ctx.fillStyle = `rgba(${c},${a})`; ctx.fillRect(0, 0, W, H); } }
function bokehL(ctx, t, n, seed, color = '#ffb060', a = 0.3) { const r = rngFrom(seed); for (let i = 0; i < n; i++) { const x = r() * W, y = 200 + r() * 1500, s = 40 + r() * 120; glow(ctx, x + Math.sin(t * 0.4 + i) * 20, y, s, color, a * (0.5 + 0.5 * fbm(t * 2 + i, i))); } }
function vig(ctx, a = 0.6, cy = 900) { const g = ctx.createRadialGradient(W / 2, cy, 250, W / 2, cy, 1300); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${a})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
function shadowEll(ctx, x, y, w, a = 0.5) { ctx.fillStyle = `rgba(0,0,0,${a})`; ellipse(ctx, x, y, w, w * 0.16); ctx.fill(); }
// head-and-shoulders framing helper: places a character so its face centre is at (cx, cy) on screen
function faceAt(ch, cx, cy, s) { return { x: cx, y: cy + 748 * (ch.h || 1) * s }; }

// top-down nun (for the overhead shot)
function topNun(ctx, x, y, s, ang, arms, t, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s, s);
    // robe pool
    const rp = () => { ctx.beginPath(); ctx.ellipse(0, 30, 120, 95, 0, 0, TAU); };
    inked(ctx, rp, o.white ? '#d8d0c0' : '#17141c', { lw: 3, shade: 'rgba(0,0,10,0.35)' });
    // sleeves / arms reaching out
    [-1, 1].forEach(sd => {
        const a = arms * sd;
        ctx.save(); ctx.rotate(a);
        const sl = () => { ctx.beginPath(); ctx.moveTo(sd * 40, -10); ctx.quadraticCurveTo(sd * 130, -40, sd * 200, -30); ctx.lineTo(sd * 200, 20); ctx.quadraticCurveTo(sd * 130, 20, sd * 40, 30); ctx.closePath(); };
        inked(ctx, sl, '#1d1a23', { lw: 3 });
        ctx.fillStyle = '#ecd2bb'; ellipse(ctx, sd * 222, -5, 22, 14); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
        ctx.restore();
    });
    // veil (teardrop toward the back) + wimple edge at the front
    const vl = () => { ctx.beginPath(); ctx.moveTo(0, -70); ctx.bezierCurveTo(70, -70, 80, 20, 0, 110 + Math.sin(t * 3) * 6); ctx.bezierCurveTo(-80, 20, -70, -70, 0, -70); ctx.closePath(); };
    inked(ctx, vl, o.white ? '#e8e0cf' : '#120f16', { lw: 3, rim: '#ffd8a0', rimA: 0.5, rimDx: 0, rimDy: 4, rimW: 6 });
    ctx.strokeStyle = '#ece3d0'; ctx.lineWidth = 9; ctx.beginPath(); ctx.arc(0, -10, 56, -2.6, -0.54); ctx.stroke();
    ctx.restore();
}

const SHOTS = [];
function shot(a, b, fn, o = {}) { SHOTS.push(Object.assign({ a, b, fn }, o)); }
const kneelRow = (t, sl, poseOf) => sl.map(([k, x, y, s], i) => ({ ch: C(k), x, y, s, pf: tt => P(Object.assign({ x, y, s, kneel: 1, light: x < 540 ? LC(0.6) : LC(-0.6), lidL: 0, lidR: 0, pitch: 0.3, seed: i }, poseOf(i, tt, k))) }));
function drawGroup(ctx, t, members) { members.slice().sort((a, b) => a.y - b.y).forEach(m => { shadowEll(ctx, m.x, m.y, 170 * m.s, 0.5); fig(ctx, m.ch, m.pf, t); }); }

// ======================================================================== HOOK (0 – 4.55)
// S1 praying, fingers twitch on the wood hits
shot(0, ST(0, 8), (ctx, lt, t, d) => {
    const cam = { x: 0, y: lerp(30, 0, lt / d), z: 1.08 + 0.05 * lt / d };
    withCam(ctx, cam, 0.4, () => { setChapel(ctx, t, { k: 0.9 }); dim(ctx, 0.35); });
    withCam(ctx, cam, 1, () => drawGroup(ctx, t, kneelRow(t, [['marthe', 250, 1250, 0.7], ['isabeau', 830, 1250, 0.7], ['louise', 120, 1500, 0.9], ['claire', 540, 1470, 0.9], ['sophie', 960, 1500, 0.9]], (i, tt, k) => k === 'claire' ? { browIn: 0.4 * layerPulse('wood', tt, {}, 0, 1) } : {})));
    withCam(ctx, cam, 1.6, () => { candle(ctx, 60, 1980, 1.5, t, { seed: 1, h: 230 }); candle(ctx, 1010, 2020, 1.6, t, { seed: 2, h: 260 }); });
});
// S2 Claire arches backward on the accent (beat 3), moonlit silhouette
shot(ST(0, 8), BAR(1), (ctx, lt, t, d) => {
    const te = ST(0, 8) + 0.02;
    const cam = { x: 0, y: 0, z: lerp(1.12, 1.04, lt / d) + 0.04 * hitPulse(t, te) };
    withCam(ctx, cam, 0.5, () => { bg(ctx, '#05050b'); gothicWindow(ctx, 540, 760, 520, 1150, t, { k: 1, seed: 11, c0: '#a8b8ee', c1: '#3a4888' }); lightShaft(ctx, 540, 760, 480, 540, 2200, 900, '#9fb0ff', 0.2, t); });
    withCam(ctx, cam, 1, () => fig(ctx, C('claire'), tt => { const a = hitEnv(tt, te, { antic: 0.14, dip: 0.25, over: 0.1 }); return P({ x: 560, y: 1700, s: 1.25, kneel: 1, light: LM(0.8, 1), spine: -0.45 * a, lean: -0.25 * a, head: -0.6 * a, pitch: -0.6 * a, pray: false, armL: { ik: [-130 - 60 * a, 40 - 140 * a] }, armR: { ik: [130 + 60 * a, 40 - 140 * a] }, handL: { curl: [0.1, 0.1, 0.2, 0.3, 0.4], spread: a }, handR: { curl: [0.1, 0.1, 0.2, 0.3, 0.4], spread: a }, ...ex('terror', clamp(a)) }); }, t));
}, { grade: 'rgba(30,50,120,0.35)' });
// S3 the rosary slips from Isabeau's hands and hits the floor on beat 2
shot(BAR(1), ST(1, 6), (ctx, lt, t, d) => {
    const rel = BAR(1) + 0.03, hitT = ST(1, 4);
    const cam = { x: 0, y: lerp(-40, 120, easeIn(span(lt, 0.1, d))), z: 1.0 };
    bg(ctx, '#0a080d'); bokehL(ctx, t, 10, 9, '#ff9f45', 0.22);
    withCam(ctx, cam, 1, () => {
        // floor in perspective at the bottom
        const fg = ctx.createLinearGradient(0, 1350, 0, 2000); fg.addColorStop(0, '#1a1412'); fg.addColorStop(1, '#0a0707'); ctx.fillStyle = fg; ctx.fillRect(-300, 1350, 1700, 900);
        glow(ctx, 600, 1500, 500, '#ff9a45', 0.3);
        // hands (large) opening
        const ch = C('isabeau'), open = easeOut(span(t, rel - 0.05, rel + 0.12));
        ctx.save(); ctx.translate(520, 640); ctx.scale(3.0, 3.0);
        const pp = P({ light: LC(-0.6) });
        [-1, 1].forEach(sd => { ctx.save(); ctx.translate(sd * 30, 0); ctx.rotate(sd > 0 ? Math.PI - 1.2 - open * 0.5 : 1.2 + open * 0.5);
            inked(ctx, () => { ctx.beginPath(); ctx.moveTo(-120, -26); ctx.lineTo(-8, -20); ctx.lineTo(-8, 20); ctx.lineTo(-120, 30); ctx.closePath(); }, '#17141c', { lw: 2 });
            drawHand(ctx, ch, pp, { curl: [lerp(0.7, 0.1, open), lerp(0.8, 0.05, open), lerp(0.85, 0.1, open), lerp(0.85, 0.15, open), lerp(0.8, 0.2, open)], spread: open }, pp.light, sd); ctx.restore(); });
        ctx.restore();
        // beads
        const pts = [];
        for (let i = 0; i <= 30; i++) {
            const u = i / 30; let x = 540 + Math.sin(u * Math.PI) * 90 - 40 + u * 60, y = 700 + Math.sin(u * Math.PI) * 220;
            const tf = t - rel - (1 - Math.sin(u * Math.PI)) * 0.03; const fall = tf > 0 ? 0.5 * 5200 * tf * tf : 0;
            const floorY = 1500 + Math.sin(i * 0.7) * 30;
            if (y + fall > floorY) { const tt = t - hitT - i * 0.003; y = floorY - (tt > 0 ? Math.abs(Math.sin(tt * 20)) * Math.exp(-tt * 10) * 50 : 0); x += (i - 15) * 6 * clamp((t - hitT) * 6); } else y += fall;
            pts.push([x, y]);
        }
        ctx.save(); ctx.translate(540, 1100); ctx.scale(1.7, 1.7); ctx.translate(-540, -1100); rosary(ctx, pts, t); ctx.restore();
        if (t > hitT) fogLayer(ctx, t, 1500, 160, '#c8a888', 0.5 * Math.exp(-(t - hitT) * 4), 0, 3, 0.6);
    });
});
// S4 Jeanne des Anges opens her eyes and looks up (bar 1, step 8)
shot(ST(1, 6), ST(1, 12), (ctx, lt, t, d) => {
    const te = ST(1, 8); const ch = C('jeanne');
    const cam = { x: 0, y: 0, z: lerp(1.0, 1.1, lt / d) };
    bg(ctx, '#08070b'); bokehL(ctx, t, 12, 15, '#ff9f45', 0.3);
    const s = 2.7, fp = faceAt(ch, 540, 860, s);
    withCam(ctx, cam, 1, () => fig(ctx, ch, tt => { const a = hitEnv(tt, te, { antic: 0.08, over: 0.08 }); return P(Object.assign({ x: fp.x, y: fp.y, s, light: LC(-0.7), pitch: lerp(0.35, -0.25, a), lookY: lerp(0.5, -0.7, clamp(a)), head: -0.05 * a }, blendEx('prayer', 'disbelief', clamp(a)))); }, t));
    vig(ctx, 0.6, 860);
});
// S5 the nuns turn to us one after another on the castanet flurry
shot(ST(1, 12), BAR(2), (ctx, lt, t, d) => {
    const cas = inRange(evTimes('castanet'), ST(1, 12), BAR(2) + 0.01);
    const cam = { x: 0, y: 0, z: 1.12 + 0.05 * lt / d };
    withCam(ctx, cam, 0.4, () => { setChapel(ctx, t, { k: 0.8 }); dim(ctx, 0.45); });
    withCam(ctx, cam, 1, () => drawGroup(ctx, t, kneelRow(t, [['marthe', 250, 1250, 0.7], ['isabeau', 830, 1250, 0.7], ['louise', 120, 1500, 0.9], ['claire', 540, 1470, 0.9], ['sophie', 960, 1500, 0.9]], (i, tt) => {
        const te = cas[[3, 2, 0, 1, 0][i]] ?? ST(1, 13); const a = clamp(hitEnv(tt, te, { antic: 0.04, att: 0.035, over: 0.2, settle: 0.25 }), -0.2, 1.2);
        return Object.assign({ yaw: lerp(i % 2 ? -0.7 : 0.7, 0, a), head: lerp(i % 2 ? 0.2 : -0.2, 0, a), pitch: lerp(0.4, 0, a) }, blendEx('prayer', 'trance', clamp(a)));
    })));
});
// S6 IMPACT — Jeanne at the centre, everyone staring at us
shot(BAR(2), BEAT(2, 2), (ctx, lt, t, d) => {
    const imp = hitPulse(t, BAR(2), { antic: 0.01, decay: 0.2 });
    const cam = { x: 0, y: 0, z: 1.0 + 0.07 * imp + 0.05 * lt / d }; const sh = shake(t, 9 * imp); cam.x += sh.x; cam.y += sh.y;
    withCam(ctx, cam, 0.4, () => { setChapel(ctx, t, { k: 0.8, wild: 0.6 }); dim(ctx, 0.5); });
    withCam(ctx, cam, 1, () => {
        const sl = [['marthe', 170, 1180, 0.62], ['isabeau', 910, 1180, 0.62], ['louise', 330, 1290, 0.75], ['claire', 750, 1290, 0.75], ['sophie', 110, 1460, 0.92], ['agnes', 970, 1460, 0.92]];
        drawGroup(ctx, t, kneelRow(t, sl, (i) => Object.assign({}, EX.trance, { lookY: -0.4, head: (i % 2 ? 1 : -1) * 0.08 })));
        fig(ctx, C('jeanne'), tt => P(Object.assign({ x: 540, y: 1820, s: 1.15, kneel: 1, light: LC(-0.5, 1.1), pray: true }, EX.trance, { lookY: -0.2, glow: 0.5 })), t);
    });
    flash(ctx, imp * 0.35);
});

// ======================================================================== CH1 THE FIRST VISION (4.55 – 10.91)
function jeanneInBed(ctx, t, pf, x, y, s) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(-Math.PI / 2 + 0.04); fig(ctx, C('jeanne'), pf, t); ctx.restore();
}
// S7 dormitory — Jeanne asleep
shot(BEAT(2, 2), BAR(3), (ctx, lt, t, d) => {
    const cam = { x: lerp(-40, 0, lt / d), y: 0, z: lerp(1.0, 1.08, lt / d) };
    withCam(ctx, cam, 0.5, () => setDormitory(ctx, t, {}));
    withCam(ctx, cam, 1, () => {
        bed(ctx, 180, 1400, 1.2, t, {});
        jeanneInBed(ctx, t, tt => P({ x: 0, y: 0, s: 0.92, light: LC(0.5), lidL: 0, lidR: 0, pray: true, browIn: 0.35 * Math.max(0, Math.sin(tt * 3)), pitch: 0.1 }), 1000, 1372, 0.92);
        const bl = () => { ctx.beginPath(); ctx.moveTo(330, 1395); ctx.bezierCurveTo(480, 1320 + Math.sin(t * 2) * 6, 700, 1330, 860, 1395); ctx.lineTo(860, 1460); ctx.lineTo(330, 1460); ctx.closePath(); };
        inked(ctx, bl, '#6a5446', { lw: 3, shade: 'rgba(20,20,60,0.35)' });
        candle(ctx, 960, 1500, 0.9, t, { seed: 5, h: 180, wild: 0.2 * layerPulse('kick', t) });
    });
});
// S8 she wakes — sits up on the downbeat, clutching the blanket, eyes darting on the claps
shot(BAR(3), BAR(4), (ctx, lt, t, d) => {
    const ch = C('jeanne'), te = BAR(3);
    const cam = { x: 0, y: 0, z: lerp(1.05, 1.15, lt / d) };
    withCam(ctx, cam, 0.5, () => setDormitory(ctx, t, {}));
    withCam(ctx, cam, 1, () => {
        fig(ctx, ch, tt => {
            const a = clamp(hitEnv(tt, te, { antic: 0.1, att: 0.08, over: 0.06 }), -0.2, 1.1);
            const sn = headSnaps(tt, 'clap', BAR(3), BAR(4), 0.7, 2);
            const breath = Math.sin(TAU * (tt - te) / (BM.s16 * 8)) * 0.5 + 0.5;
            return P(Object.assign({ x: 540, y: 1880, s: 1.55, light: LC(0.7, 1.1), kneel: 1, lean: lerp(0.9, 0, a), spine: lerp(0.5, 0, a) - 0.04 * breath, shL: 0.3 * breath, shR: 0.3 * breath, yaw: sn.yaw * 0.6, head: sn.head * 0.5, lookX: sn.yaw, pray: false,
                armL: { ik: [-40, 10] }, armR: { ik: [40, 20] }, handL: { curl: [0.7, 0.8, 0.85, 0.85, 0.8] }, handR: { curl: [0.7, 0.8, 0.85, 0.85, 0.8] } }, ex('fear', clamp(a))));
        }, t);
        const bl = () => { ctx.beginPath(); ctx.moveTo(-100, 1500); ctx.bezierCurveTo(300, 1420, 700, 1440, 1200, 1490); ctx.lineTo(1200, 2100); ctx.lineTo(-100, 2100); ctx.closePath(); };
        inked(ctx, bl, '#6a5446', { lw: 3, shade: 'rgba(20,20,60,0.35)' });
        candle(ctx, 960, 1600, 0.9, t, { seed: 5, h: 180, wild: 0.3 * layerPulse('kick', t) });
    });
});
// S9 the vision: a man's shadow — hat, long hair — forms on the wall (bar 4: the slip + the bell)
shot(BAR(4), ST(4, 8), (ctx, lt, t, d) => {
    const form = easeOut(span(lt, 0.0, 0.55), 2);
    const cam = { x: lerp(30, -30, lt / d), y: 0, z: lerp(1.0, 1.08, lt / d) };
    withCam(ctx, cam, 0.7, () => {
        setDormitory(ctx, t, { moon: 0.6 });
        // the shadow
        ctx.save(); ctx.globalAlpha = 0.85 * form; ctx.filter = `blur(${lerp(14, 2.5, form)}px)`;
        ctx.translate(600, 1250); ctx.transform(1, 0, -0.12, 1, 0, 0);
        drawChar(ctx, C('grandier'), P({ x: 0, y: 0, s: lerp(1.3, 1.45, form), sil: '#040306', hat: true, light: { x: 0, k: 0, rim: '#000', warm: '#000' }, pray: false, armL: { ik: [-60, 120] }, armR: { ik: [60, 120] } }));
        ctx.restore(); ctx.filter = 'none';
        // two faint gold glints for eyes
        const gl = form * (0.6 + 0.4 * Math.sin(t * 9));
        glow(ctx, 590, 335, 22, '#ffcf60', 0.6 * gl); glow(ctx, 640, 335, 22, '#ffcf60', 0.6 * gl);
    });
    withCam(ctx, cam, 1.4, () => { // Jeanne from behind, foreground
        fig(ctx, C('jeanne'), tt => P({ x: 170, y: 2420, s: 1.7, kneel: 1, sil: '#07060a', light: LC(-0.3, 0.8), pray: false, armL: { ik: [-40, 10] }, armR: { ik: [40, 10] }, yaw: 0.3 }), t);
        candle(ctx, 960, 1950, 1.2, t, { seed: 5, h: 200, lean: -0.6 * form, wild: 0.3 });
    });
});
// S10 close-up: terror, trembling, hands at her mouth
shot(ST(4, 8), BAR(5), (ctx, lt, t, d) => {
    const ch = C('jeanne'), s = 2.4, fp = faceAt(ch, 540, 860, s);
    const cam = { x: 0, y: 0, z: lerp(1.0, 1.18, easeIn(lt / d)) };
    bg(ctx, '#0a080b'); bokehL(ctx, t, 10, 33, '#ff9f45', 0.3);
    withCam(ctx, cam, 1, () => fig(ctx, ch, tt => {
        const tr = noise1(tt * 32, 3) * 0.02;
        return P(Object.assign({ x: fp.x, y: fp.y, s, light: LC(0.7, 1.1), head: tr, yaw: -0.15 + tr * 2, pray: false, armL: { ik: [-26, -40], bend: 1 }, armR: { ik: [26, -36], bend: -1 }, handL: { curl: [0.8, 0.85, 0.9, 0.9, 0.9], rot: 0.4 }, handR: { curl: [0.8, 0.85, 0.9, 0.9, 0.9], rot: -0.4 }, lookX: 0.6 }, EX.terror));
    }, t));
    vig(ctx, 0.6, 860);
});
// S11 the shadow reaches for her, a step on every kick; she recoils; the candle dies
shot(BAR(5), BAR(6), (ctx, lt, t, d) => {
    const ks = inRange(evTimes('kick'), BAR(5), BAR(6));
    const reach = ks.reduce((v, k) => v + 0.25 * clamp(hitEnv(t, k, { antic: 0.05, att: 0.06, over: 0.1 })), 0);
    const out = smooth(span(t, ST(5, 13), ST(5, 15)));
    const cam = { x: 0, y: 0, z: 1.02 + 0.03 * reach };
    withCam(ctx, cam, 0.7, () => {
        setDormitory(ctx, t, { candle: 1 - out, moon: 0.7 });
        ctx.save(); ctx.globalAlpha = 0.85; ctx.filter = 'blur(2.5px)'; ctx.translate(780, 1300); ctx.transform(1, 0, -0.12, 1, 0, 0);
        drawChar(ctx, C('grandier'), P({ x: 0, y: 0, s: 1.4, sil: '#040306', hat: true, light: { x: 0, k: 0, rim: '#000', warm: '#000' }, pray: false, armL: { ik: [-130 - reach * 280, -40 + reach * 40], bend: 1 }, armR: { ik: [60, 120] }, handL: { curl: [0.3, 0.1, 0.2, 0.3, 0.4], spread: 0.8 } }));
        ctx.restore(); ctx.filter = 'none';
    });
    withCam(ctx, cam, 1, () => {
        fig(ctx, C('jeanne'), tt => { const r = ks.reduce((v, k) => v + 0.25 * clamp(hitEnv(tt, k, { antic: 0.05 })), 0); return P(Object.assign({ x: 330, y: 1900, s: 1.3, kneel: 1, light: LC(0.8, 1 - out * 0.7), lean: -0.18 * r, spine: -0.1 * r, yaw: 0.45, lookX: 0.8, pray: false, armL: { ik: [-60, -60] }, armR: { ik: [120, -150], bend: -1 }, handR: { curl: [0.1, 0, 0.1, 0.1, 0.2], spread: 1 } }, EX.terror)); }, t);
        candle(ctx, 960, 1700, 1.0, t, { seed: 5, h: 190, out, smoke: out, lean: -0.5, wild: 0.4 });
    });
});

// ======================================================================== CH2 THE POSSESSION SPREADS (10.91 – 18.18)
// S12 cloister corridor — the procession walks on the kicks; one head snaps on the clap
shot(BAR(6), BAR(7), (ctx, lt, t, d) => {
    const w = walkOnKicks(t, BAR(6), BAR(7), 1);
    const cam = { x: 0, y: 0, z: 1.0 };
    withCam(ctx, cam, 1, () => setCorridor(ctx, t, { dolly: (t - BAR(6)) * 1.1 }));
    withCam(ctx, cam, 1, () => {
        const files = [['marthe', 380, 1200, 0.5, 0], ['louise', 700, 1200, 0.5, 1], ['claire', 300, 1450, 0.75, 0], ['sophie', 780, 1450, 0.75, 1], ['isabeau', 540, 1750, 1.0, 0]];
        files.forEach(([k, x, y, s, lead], i) => {
            shadowEll(ctx, x, y, 140 * s, 0.5);
            fig(ctx, C(k), tt => {
                const ww = walkOnKicks(tt, BAR(6), BAR(7), 1, lead);
                const snap = k === 'claire' ? headSnaps(tt, 'clap', BAR(6), BAR(7), 0.9, 1) : { yaw: 0, head: 0 };
                const hand = k === 'sophie' ? fingersOnHats(tt, 1, 1) : HANDREST();
                return P(Object.assign({ x, y: y + ww.bob * s * 0.2, s, light: LC(i % 2 ? -0.7 : 0.7), stepL: ww.stepL, stepR: ww.stepR, bob: ww.bob, hipX: ww.hipX, lean: ww.lean, yaw: snap.yaw, head: snap.head, pray: k !== 'sophie', armL: { ik: [-40, 40] }, armR: { ik: [95, 150] }, handR: hand, pitch: 0.15 }, k === 'claire' && Math.abs(snap.yaw) > 0.2 ? EX.trance : EX.calm));
            }, t);
        });
    });
});
// S13 insert: Sophie's fingers begin moving with the shaker — she stares at them
shot(BAR(7), ST(7, 8), (ctx, lt, t, d) => {
    const cam = { x: 0, y: 0, z: lerp(1.0, 1.1, lt / d) };
    bg(ctx, '#0b080a'); bokehL(ctx, t, 14, 51, '#ff8a30', 0.35);
    withCam(ctx, cam, 1, () => {
        const ch = C('sophie'), pp = P({ light: LC(-0.6) });
        ctx.save(); ctx.translate(420, 980); ctx.scale(4.4, 4.4); ctx.rotate(-0.15);
        inked(ctx, () => { ctx.beginPath(); ctx.moveTo(-140, -34); ctx.lineTo(-6, -24); ctx.lineTo(-6, 24); ctx.lineTo(-140, 40); ctx.closePath(); }, '#17141c', { lw: 1.4 });
        ctx.fillStyle = '#07060a'; ellipse(ctx, -8, 0, 5, 24); ctx.fill();
        drawHand(ctx, ch, pp, fingersOnHats(t, 0, 1.2), pp.light, 1);
        ctx.restore();
    });
    vig(ctx, 0.5, 980);
});
// S14 Marthe sways to the lament; on the beat her eyes open in fear
shot(ST(7, 8), BAR(8), (ctx, lt, t, d) => {
    const ch = C('marthe'), s = 1.9, fp = faceAt(ch, 540, 820, s);
    const cam = { x: 0, y: 0, z: lerp(1.0, 1.08, lt / d) };
    withCam(ctx, cam, 0.4, () => { setChapel(ctx, t, { k: 0.7 }); dim(ctx, 0.55); });
    withCam(ctx, cam, 1, () => fig(ctx, ch, tt => {
        const sw = swayToMelody(tt, 'shawm', 60, 70, 1.4, 0.05);
        const a = clamp(hitEnv(tt, BEAT(7, 3), { antic: 0.06 }));
        return P(Object.assign({ x: fp.x + sw.hipX * 0.5, y: fp.y, s, light: LC(-0.6), lean: sw.lean, head: sw.head, pray: true }, blendEx('prayer', 'fear', a)));
    }, t));
});
// S15 the wave: a head-tilt travels along the row on every kick, faster and faster; the toms snap them
shot(BAR(8), BAR(9), (ctx, lt, t, d) => {
    const ks = inRange(evTimes('kick'), BAR(8) - 0.01, BAR(9)), toms = inRange(evTimes('tom'), BAR(8), BAR(9) + 0.01);
    const cam = { x: lerp(-50, 50, lt / d), y: 0, z: 1.05 + 0.01 * layerPulse('kick', t) };
    withCam(ctx, cam, 0.4, () => { setChapel(ctx, t, { k: 0.85 }); dim(ctx, 0.3); });
    withCam(ctx, cam, 1, () => {
        const row = ['louise', 'claire', 'marthe', 'sophie', 'isabeau', 'agnes'];
        row.forEach((k, i) => {
            const x = 110 + i * 172, y = 1450 + (i % 2) * 60, s = 0.78;
            shadowEll(ctx, x, y, 140 * s);
            fig(ctx, C(k), tt => {
                const wv = wave(tt, ks, i, BM.s16 * 0.66, { antic: 0.05, decay: 0.22 });
                const tm = toms[i % Math.max(1, toms.length)] ?? 1e9, sn = clamp(hitEnv(tt, tm, { antic: 0.03 }));
                return P(Object.assign({ x, y, s, kneel: 1, light: x < 540 ? LC(0.6) : LC(-0.6), head: wv * 0.4 * (i % 2 ? 1 : -1) + sn * 0.15, lean: wv * 0.08, yaw: sn * (i < 3 ? 0.6 : -0.6), pray: true }, wv > 0.3 ? EX.trance : blendEx('prayer', 'fear', clamp(sn))));
            }, t);
        });
    });
    withCam(ctx, cam, 1.6, () => { candle(ctx, 60, 1980, 1.5, t, { seed: 1, h: 230, wild: 0.4 * layerPulse('kick', t) }); candle(ctx, 1010, 2020, 1.6, t, { seed: 2, h: 260, wild: 0.4 * layerPulse('kick', t) }); });
});
// S16 arms rise with the climbing harp; Agnès (not possessed) backs away in terror, foreground
shot(BAR(9), BAR(10), (ctx, lt, t, d) => {
    const cam = { x: 0, y: lerp(30, -30, lt / d), z: lerp(1.0, 1.1, lt / d) };
    withCam(ctx, cam, 0.4, () => { setChapel(ctx, t, { k: 0.8, wild: 0.5 }); dim(ctx, 0.35); });
    withCam(ctx, cam, 0.9, () => {
        ['louise', 'claire', 'marthe', 'sophie', 'isabeau'].forEach((k, i) => {
            const x = 140 + i * 200, y = 1230, s = 0.62;
            fig(ctx, C(k), tt => {
                const h = contour('harp', tt - i * 0.03, 70, 88, 0.1);
                const up = clamp(span(tt, BAR(9), BAR(10) - 0.2) * 1.2) * (0.3 + 0.7 * h);
                return P(Object.assign({ x, y, s, kneel: 1, light: LC(i < 2 ? 0.6 : -0.6), pray: false, armL: { ik: [-90 - 70 * up, -40 - 230 * up], bend: 1 }, armR: { ik: [90 + 70 * up, -40 - 230 * up], bend: -1 }, handL: { curl: [0.2, 0.1, 0.15, 0.2, 0.3], spread: up }, handR: { curl: [0.2, 0.1, 0.15, 0.2, 0.3], spread: up }, head: (i - 2) * 0.05 }, blendEx('fear', 'trance', up)));
            }, t);
        });
    });
    withCam(ctx, cam, 1.3, () => fig(ctx, C('agnes'), tt => P(Object.assign({ x: 760, y: 2600, s: 1.7, light: LC(-0.8, 1.1), yaw: -0.6, head: 0.1, lookX: -0.9, lean: -0.06 - 0.06 * span(tt, BAR(9), BAR(10)), pray: false, armL: { ik: [-40, -120] }, armR: { ik: [50, -40] }, handL: { curl: [0.5, 0.4, 0.5, 0.6, 0.6] } }, EX.terror)), t));
});

// ======================================================================== CH3 THE EXORCISMS (18.18 – 25.45)
// S17 the doors slam open on the downbeat; the exorcists stride in
shot(BAR(10), BEAT(10, 2), (ctx, lt, t, d) => {
    const open = clamp(hitEnv(t, BAR(10), { antic: 0.12, dip: 0.04, att: 0.09, over: 0.03 }));
    const cam = { x: 0, y: 0, z: lerp(1.0, 1.1, easeOut(lt / d)) + 0.04 * hitPulse(t, BAR(10)) };
    bg(ctx, '#050407');
    withCam(ctx, cam, 1, () => {
        stoneWall(ctx, -400, -400, 2000, 2800, 0.25);
        bigDoors(ctx, 540, 1000, 660, 1200, open, t);
        [['exorcist', 440, 1600, 1.0, 0], ['priest', 660, 1580, 0.96, 1]].forEach(([k, x, y, s, lead]) => fig(ctx, C(k), tt => { const ww = walkOnKicks(tt, BAR(10), BAR(11), 1, lead); return P({ x, y: y + ww.dist * 0.15, s: s * (1 + ww.dist * 0.0006), sil: '#0a0708', light: LC(0, 1 * open), stepL: ww.stepL, stepR: ww.stepR, bob: ww.bob, hipX: ww.hipX, pray: false, armL: { ik: [-60, 120] }, armR: { ik: [80, 100] }, handR: k === 'exorcist' ? { curl: [0.6, 0.7, 0.7, 0.7, 0.7], prop: 'crucifix' } : { curl: [0.5, 0.6, 0.6, 0.6, 0.6], prop: 'book' } }); }, t));
    });
    lightShaft(ctx, 540, 600, 660, 540, 2200, 1400, '#ffd59a', 0.25 * open, t);
    dustMotes(ctx, t, 90, [180, 450, 900, 1900], '#fff0cc', 11, 0.8 * open);
});
// S18 low angle: the crucifix is raised on beat 3
shot(BEAT(10, 2), BAR(11), (ctx, lt, t, d) => {
    const te = BEAT(10, 2) + 0.02;
    const cam = { x: 0, y: lerp(60, -40, lt / d), z: 1.05, r: 0.04 };
    withCam(ctx, cam, 0.4, () => { setChapel(ctx, t, { k: 0.5 }); dim(ctx, 0.55); });
    withCam(ctx, cam, 1, () => fig(ctx, C('exorcist'), tt => { const a = clamp(hitEnv(tt, te, { antic: 0.14, dip: 0.3 }), -0.3, 1.2); return P(Object.assign({ x: 460, y: 2550, s: 2.3, light: LC(0.7, 1.2), yaw: 0.2, pitch: -0.2, lookY: -0.6, pray: false, armL: { ik: [-60, 60] }, armR: { ik: [60 + 90 * a, -80 - 230 * a], bend: -1 }, handR: { curl: [0.6, 0.75, 0.75, 0.75, 0.75], prop: 'crucifix' }, handL: { curl: [0.5, 0.6, 0.6, 0.6, 0.6], prop: 'book' }, mouthOpen: 0.45 * Math.abs(Math.sin(tt * 9)) }, EX.anger)); }, t));
    glow(ctx, 860, 300, 420, '#ffcf7a', 0.3 * clamp(hitEnv(t, te)));
});
// S19 the roll — cuts accelerate with it: beats, 8ths, 16ths
function exoCut(ctx, t, k, lt2) {
    const z = 1 + 0.12 * easeOut(span(lt2, 0, 0.14));
    const cam = { x: 0, y: 0, z, r: (k % 2 ? 1 : -1) * 0.025 };
    bg(ctx, '#060509');
    withCam(ctx, cam, 1, () => {
        const v = k % 8;
        if (v === 0) { // the book slams open
            bg(ctx, '#140b08'); glow(ctx, 540, 960, 700, '#ff9f45', 0.4);
            const op = easeOut(span(lt2, 0, 0.08));
            ctx.save(); ctx.translate(540, 960); ctx.scale(5, 5); ctx.fillStyle = '#3c1a14'; ctx.strokeStyle = INK; ctx.lineWidth = 0.6;
            ctx.fillRect(-90, -60, 180, 120); ctx.strokeRect(-90, -60, 180, 120); ctx.fillStyle = '#efe3c6'; ctx.fillRect(-84, -55, 82, 110);
            ctx.save(); ctx.scale(lerp(-1, 1, op), 1); ctx.fillRect(2, -55, 82, 110); ctx.restore();
            ctx.fillStyle = '#7a1414'; ctx.font = '700 11px "Cormorant Garamond"'; ctx.textAlign = 'center'; ctx.fillText('EXORCIZO TE', -42, -34); ctx.fillStyle = 'rgba(40,20,10,0.6)'; for (let i = 0; i < 7; i++) ctx.fillRect(-76, -24 + i * 10, 66, 1.6);
            ctx.restore();
        } else if (v === 1) { // Claire recoils
            fig(ctx, C('claire'), tt => { const a = clamp(hitEnv(tt, t - lt2, { antic: 0.0, att: 0.04 })); return P(Object.assign({ x: 540, y: 2600, s: 2.2, light: LC(-0.7), spine: -0.3 * a, head: -0.35 * a, pray: false, armL: { ik: [-140, -160] }, armR: { ik: [150, -140] }, handL: { curl: [0.6, 0.7, 0.8, 0.8, 0.8], spread: 1 }, handR: { curl: [0.6, 0.7, 0.8, 0.8, 0.8], spread: 1 } }, EX.terror)); }, t);
        } else if (v === 2) { // holy water arcs through candlelight
            setChapel(ctx, t, { k: 0.6 }); dim(ctx, 0.5);
            for (let i = 0; i < 40; i++) { const u = (lt2 * 3 + hash(i) * 0.3), x = 200 + u * 900 + hash(i * 3) * 80, y = 700 + u * u * 400 + hash(i * 5) * 200; ctx.fillStyle = 'rgba(220,235,255,0.85)'; ellipse(ctx, x, y, 4, 7, 0.6); ctx.fill(); glow(ctx, x, y, 16, '#cfe0ff', 0.4); }
        } else if (v === 3) { // Sophie laughs, eyes rolled
            const ch = C('sophie'), fp = faceAt(ch, 540, 820, 2.4);
            fig(ctx, ch, tt => P(Object.assign({ x: fp.x, y: fp.y, s: 2.4, light: LC(0.7), head: -0.2 + Math.sin(tt * 14) * 0.04, pitch: -0.3, pray: false, armL: { ik: [-40, 80] }, armR: { ik: [40, 80] } }, EX.trance, { mouthOpen: 0.7, smile: 0.6 })), t);
        } else if (v === 4) { // the crucifix thrust at the lens
            bg(ctx, '#070508'); drawCrucifix(ctx, 540, 1300, 8.2 * (1 + 0.15 * easeOut(span(lt2, 0, 0.12))), null, 1.4);
        } else if (v === 5) { // Marthe's hands claw at her veil
            const ch = C('marthe'), fp = faceAt(ch, 540, 780, 2.1);
            fig(ctx, ch, tt => P(Object.assign({ x: fp.x, y: fp.y, s: 2.1, light: LC(-0.6), head: Math.sin(tt * 18) * 0.06, pray: false, armL: { ik: [-70, -190], bend: 1 }, armR: { ik: [70, -190], bend: -1 }, handL: { curl: [0.6, 0.8, 0.85, 0.9, 0.9], spread: 1 }, handR: { curl: [0.6, 0.8, 0.85, 0.9, 0.9], spread: 1 } }, EX.terror)), t);
        } else if (v === 6) { // the friar shouts the rite
            const ch = C('exorcist'), fp = faceAt(ch, 540, 820, 2.3);
            fig(ctx, ch, tt => P(Object.assign({ x: fp.x, y: fp.y, s: 2.3, light: LC(0.6, 1.1), pray: false, armL: { ik: [-40, 80] }, armR: { ik: [40, 80] } }, EX.anger, { mouthOpen: 0.8 })), t);
        } else { // every candle flares
            setChapel(ctx, t, { k: 1.4, wild: 1.5 }); dim(ctx, 0.2);
        }
    });
}
shot(BAR(11), BAR(12), (ctx, lt, t, d) => {
    const s16 = BM.s16; let k, s0;
    if (lt < s16 * 8) { k = Math.floor(lt / (s16 * 4)); s0 = k * s16 * 4; }
    else if (lt < s16 * 12) { k = 2 + Math.floor((lt - s16 * 8) / (s16 * 2)); s0 = s16 * 8 + (k - 2) * s16 * 2; }
    else { k = 4 + Math.floor((lt - s16 * 12) / s16); s0 = s16 * 12 + (k - 4) * s16; }
    exoCut(ctx, t, k, lt - s0);
});
// S20 ORGAN — the nuns' arms trace the organ melody around the friar; heads snap on the claps
function organCircle(ctx, t, o = {}) {
    const n = 6, rot = (t - BAR(12)) * 0.5;
    const items = [];
    NUNS.forEach((k, i) => { const a = rot + i / n * TAU; items.push({ k, i, a, x: 540 + Math.cos(a) * 380, y: 1400 + Math.sin(a) * 150, s: 0.55 + 0.2 * (Math.sin(a) + 1) / 2 }); });
    items.push({ friar: true, x: 540, y: 1400, s: 0.72 });
    items.sort((A, B) => A.y - B.y);
    glow(ctx, 540, 1250, 560, '#ffcf7a', 0.25 + 0.2 * noteOn('organ', t, 0.1));
    items.forEach(it => {
        if (it.friar) { fig(ctx, C('exorcist'), tt => P(Object.assign({ x: it.x, y: it.y, s: it.s, light: LC(0.6), pray: false, armL: { ik: [-60, 60] }, armR: { ik: [70, -330], bend: -1 }, handR: { curl: [0.6, 0.7, 0.7, 0.7, 0.7], prop: 'crucifix' }, handL: { curl: [0.5, 0.6, 0.6, 0.6, 0.6], prop: 'book' }, lookY: -0.4 }, EX.anger)), t); return; }
        shadowEll(ctx, it.x, it.y, 150 * it.s, 0.45);
        fig(ctx, C(it.k), tt => {
            const c = contour('organ', tt - it.i * 0.025, 64, 82, 0.06);
            const sn = headSnaps(tt, 'clap', BAR(12), BAR(18), 0.6, it.i);
            const sw = Math.sin((tt - BAR(12)) / BM.s16 * Math.PI / 4 + it.i);
            return P(Object.assign({ x: it.x, y: it.y, s: it.s, light: it.x < 540 ? LC(0.6) : LC(-0.6), kneel: 0.3, yaw: -Math.cos(it.a) * 0.5 + sn.yaw * 0.4, head: sn.head + sw * 0.1, lean: sw * 0.07, pray: false,
                armL: { ik: [-120 - 60 * c, 40 - 300 * c], bend: 1 }, armR: { ik: [120 + 60 * c, 40 - 300 * c + 30 * sw], bend: -1 }, handL: fingersOnHats(tt, it.i, 0.6), handR: fingersOnHats(tt, it.i + 2, 0.6) }, it.i % 2 ? EX.trance : blendEx('fear', 'trance', 0.4)));
        }, t);
    });
}
shot(BAR(12), BAR(13), (ctx, lt, t, d) => {
    const imp = hitPulse(t, BAR(12), { antic: 0.01, decay: 0.2 });
    const cam = { x: 0, y: lerp(40, -20, lt / d), z: 1.04 + 0.07 * imp + 0.01 * layerPulse('kick', t), r: lerp(-0.03, 0.03, lt / d) };
    const sh = shake(t, 12 * imp); cam.x += sh.x; cam.y += sh.y;
    withCam(ctx, cam, 0.35, () => { setChapel(ctx, t, { k: 0.75 + 0.25 * noteOn('organ', t, 0.1), wild: 0.6 }); dim(ctx, 0.35); });
    withCam(ctx, cam, 1, () => organCircle(ctx, t));
    flash(ctx, imp * 0.4);
});
// S21 overhead — the circle seen from above, arms pulsing with the organ
shot(BAR(13), BAR(14), (ctx, lt, t, d) => {
    const cam = { x: 0, y: 0, z: lerp(1.05, 1.18, lt / d), r: (t - BAR(13)) * 0.12 };
    withCam(ctx, cam, 1, () => {
        // floor: stone, with candle ring
        bg(ctx, '#140f0e'); ctx.strokeStyle = 'rgba(255,210,160,0.06)'; ctx.lineWidth = 3; for (let i = -10; i <= 10; i++) { ctx.beginPath(); ctx.moveTo(540 + i * 110, -400); ctx.lineTo(540 + i * 110, 2400); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-400, 960 + i * 110); ctx.lineTo(1500, 960 + i * 110); ctx.stroke(); }
        glow(ctx, 540, 960, 700, '#ffb060', 0.35);
        for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; const x = 540 + Math.cos(a) * 520, y = 960 + Math.sin(a) * 520; glow(ctx, x, y, 90, '#ffb060', 0.5 * (0.8 + 0.2 * fbm(t * 6 + i, i))); ctx.fillStyle = '#f3ead4'; ellipse(ctx, x, y, 12, 12); ctx.fill(); ctx.fillStyle = '#fff2c0'; ellipse(ctx, x, y, 5, 5); ctx.fill(); }
        const rot = (t - BAR(12)) * 0.5;
        NUNS.forEach((k, i) => {
            const a = rot + i / 6 * TAU, x = 540 + Math.cos(a) * 300, y = 960 + Math.sin(a) * 300;
            const c = contour('organ', t - i * 0.025, 64, 82, 0.06);
            topNun(ctx, x, y, 0.9, a + Math.PI / 2 + Math.PI, 0.2 + 0.7 * c + 0.15 * layerPulse('castanet', t), t, { white: k === 'agnes' || k === 'isabeau' });
        });
        // the friar from above: brown hood, tonsure
        ctx.save(); ctx.translate(540, 960); ctx.fillStyle = '#4a3322'; ellipse(ctx, 0, 0, 95, 80); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
        ctx.fillStyle = '#ddb497'; ellipse(ctx, 0, -8, 34, 34); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#4a3a2a'; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(0, -8, 30, 0, TAU); ctx.strokeStyle = '#4a3a2a'; ctx.stroke(); ctx.restore();
        drawCrucifix(ctx, 540, 860, 0.9, null, 1);
    });
    vig(ctx, 0.7, 960);
});

// ======================================================================== CH4 THE PUBLIC SPECTACLE (25.45 – 32.73)
// S22 the town streams toward the convent at dusk, walking on the kicks
shot(BAR(14), BAR(15), (ctx, lt, t, d) => {
    const cam = { x: lerp(-30, 30, lt / d), y: lerp(0, 40, lt / d), z: 1.0 };
    withCam(ctx, cam, 0.6, () => setStreet(ctx, t, { dusk: 1 }));
    withCam(ctx, cam, 1, () => {
        const ppl = [];
        for (let i = 0; i < 14; i++) { const r = rngFrom(i * 13 + 5); const depth = 0.32 + r() * 0.75; ppl.push({ i, x: 540 + (r() - 0.5) * 900 * depth, y: 1050 + depth * 820, s: depth * 0.9, lead: i % 2, ch: townsperson(i + 30) }); }
        ppl.sort((a, b) => a.y - b.y).forEach(pp => {
            shadowEll(ctx, pp.x, pp.y, 120 * pp.s, 0.4);
            fig(ctx, pp.ch, tt => { const ww = walkOnKicks(tt, BAR(14), BAR(15), 1, pp.lead); return P({ x: pp.x, y: pp.y - ww.dist * 0.35 * pp.s, s: pp.s * (1 - ww.dist * 0.0004), flip: true, light: LF(0.3, 0.9), stepL: ww.stepL, stepR: ww.stepR, bob: ww.bob, hipX: ww.hipX, pray: false, armL: { ik: [-50 + ww.stepL * 40, 140] }, armR: { ik: [50 + ww.stepR * 40, 140] }, yaw: 0.85 * 0, lidL: 0.9, lidR: 0.9 }); }, t);
        });
    });
}, { grade: 'rgba(110,60,40,0.2)' });
// S23 the hall: galleries packed; nuns perform above; reactions in the foreground
shot(BAR(15), BAR(16), (ctx, lt, t, d) => {
    const cam = { x: lerp(-40, 40, lt / d), y: 0, z: 1.02 + 0.01 * layerPulse('kick', t) };
    withCam(ctx, cam, 0.5, () => setHall(ctx, t, { wild: 0.6 }));
    withCam(ctx, cam, 0.75, () => {
        ['claire', 'sophie', 'louise'].forEach((k, i) => fig(ctx, C(k), tt => { const c = contour('organ', tt - i * 0.03, 64, 82); const sn = headSnaps(tt, 'clap', BAR(15), BAR(16), 0.7, i); return P(Object.assign({ x: 330 + i * 210, y: 1350, s: 0.55, light: LC(i === 0 ? 0.6 : -0.6), yaw: sn.yaw, head: sn.head, pray: false, armL: { ik: [-120, 40 - 300 * c], bend: 1 }, armR: { ik: [120, 40 - 300 * (1 - c)], bend: -1 } }, EX.trance)); }, t));
    });
    withCam(ctx, cam, 1.2, () => {
        const front = [[townsperson(51), 150, 2150, 1.0, 'cross'], [townsperson(52), 520, 2250, 1.05, 'point'], [townsperson(55), 900, 2150, 1.0, 'cover']];
        front.forEach(([ch, x, y, s, act], i) => fig(ctx, ch, tt => {
            let armR = { ik: [50, 140] }, armL = { ik: [-50, 140] }, handR = HANDREST(), e = EX.fear;
            if (act === 'cross') { const sq = span(tt, BAR(15) + 0.2, BAR(16) - 0.2), pts = [[0, -330], [0, -150], [-70, -240], [70, -240]], sg = Math.min(2, Math.floor(sq * 3)), u = easeInOut(sq * 3 - sg); armR = { ik: [lerp(pts[sg][0], pts[sg + 1][0], u), lerp(pts[sg][1], pts[sg + 1][1], u)], bend: -1 }; handR = { curl: [0.3, 0, 0.0, 0.8, 0.8] }; e = EX.fear; }
            if (act === 'point') { const a = clamp(hitEnv(tt, BEAT(15, 2))); armR = { ik: [lerp(50, 200, a), lerp(140, -200, a)], bend: -1 }; handR = { curl: [0.7, 0, 0.9, 0.9, 0.9] }; e = EX.disbelief; }
            if (act === 'cover') { armL = { ik: [-30, -150], bend: 1 }; armR = { ik: [30, -150], bend: -1 }; e = EX.terror; }
            return P(Object.assign({ x, y, s, light: LC(i === 0 ? 0.7 : -0.6, 1.1), yaw: act === 'point' ? 0.3 : (i ? -0.5 : 0.5), pray: false, armL, armR, handR, flip: false }, e));
        }, t));
    });
});
// S24 reactions & performers, one cut per beat
shot(BAR(16), BAR(17), (ctx, lt, t, d) => {
    const k = Math.min(3, Math.floor(lt / (BM.s16 * 4))), lt2 = lt - k * BM.s16 * 4;
    const cam = { x: 0, y: 0, z: 1 + 0.08 * easeOut(span(lt2, 0, 0.2)) };
    bg(ctx, '#0a0709'); bokehL(ctx, t, 14, 60 + k, k % 2 ? '#c9b0ff' : '#ff9a45', 0.3);
    const list = [[townsperson(52), EX.disbelief, LC(0.7)], [C('louise'), Object.assign({}, EX.trance, { mouthOpen: 0.4 }), LC(-0.7)], [townsperson(55), EX.terror, LC(-0.7)], [C('isabeau'), EX.trance, LC(0.7)]];
    const [ch, e, L] = list[k], fp = faceAt(ch, 540, 860, 2.3);
    withCam(ctx, cam, 1, () => fig(ctx, ch, tt => P(Object.assign({ x: fp.x, y: fp.y, s: 2.3, light: L, head: k % 2 ? Math.sin((tt - BAR(16)) * 8) * 0.25 : 0, yaw: k % 2 ? 0 : (k ? -0.3 : 0.3), pray: false, armL: { ik: [-40, 80] }, armR: { ik: [40, 80] } }, e)), t));
    vig(ctx, 0.5);
});
// S25 they stop, the toms turn them one by one, and they all point
shot(BAR(17), BAR(18), (ctx, lt, t, d) => {
    const toms = inRange(evTimes('tom'), BAR(17), BAR(18) + 0.01);
    const cam = { x: 0, y: 0, z: lerp(1.0, 1.1, lt / d) };
    withCam(ctx, cam, 0.5, () => setHall(ctx, t, { k: 0.8, wild: 0.8 }));
    withCam(ctx, cam, 0.85, () => {
        ['marthe', 'claire', 'jeanne', 'sophie', 'louise'].forEach((k, i) => {
            const x = 150 + i * 195, y = 1440, s = 0.72;
            fig(ctx, C(k), tt => {
                const tt0 = toms[i + 2] ?? toms[toms.length - 1] ?? BAR(18) - 0.1;
                const turn = clamp(hitEnv(tt, tt0, { antic: 0.05, att: 0.04, over: 0.25 })), pnt = clamp(hitEnv(tt, toms[toms.length - 1] ?? BAR(18) - 0.06, { antic: 0.06 }));
                return P(Object.assign({ x, y, s, light: LC(i < 2 ? 0.6 : -0.6), yaw: lerp(0, -0.75, turn), head: -0.08 * turn, lookX: -0.9 * turn, pray: false, armL: { ik: [lerp(-40, -260, pnt), lerp(60, -170, pnt)], bend: 1 }, handL: { curl: [0.7, 0, 0.9, 0.9, 0.9] }, armR: { ik: [40, 80] } }, EX.trance, { glow: 0.6 * turn }));
            }, t);
        });
    });
});

// ======================================================================== CH5 THE ACCUSATION (32.73 – 36.36)
// S26 match cut: the pointing hand -> Urbain Grandier on the church steps
shot(BAR(18), BAR(19), (ctx, lt, t, d) => {
    const imp = hitPulse(t, BAR(18), { antic: 0.01, decay: 0.25 });
    const cam = { x: 0, y: lerp(0, -80, easeOut(lt / d)), z: lerp(1.0, 1.25, easeOut(lt / d)) + 0.05 * imp };
    withCam(ctx, cam, 0.6, () => setStreet(ctx, t, { dusk: 0.6 }));
    withCam(ctx, cam, 1, () => {
        ctx.fillStyle = '#2a2220'; ctx.fillRect(160, 1550, 760, 60); ctx.fillRect(110, 1610, 860, 60); ctx.fillStyle = '#1a1412'; ctx.fillRect(60, 1670, 960, 400);
        const turn = clamp(hitEnv(t, BEAT(18, 2), { antic: 0.1 }));
        shadowEll(ctx, 540, 1560, 160);
        fig(ctx, C('grandier'), tt => { const a = clamp(hitEnv(tt, BEAT(18, 2), { antic: 0.1 })); return P(Object.assign({ x: 540, y: 1560, s: 1.15, hat: true, light: LF(0.4, 1), yaw: lerp(0.6, 0, a), head: lerp(0.1, -0.05, a), lookX: lerp(0.8, 0, a), pray: false, armL: { ik: [-60, 140] }, armR: { ik: [60, 140] } }, blendEx('calm', 'disbelief', a))); }, t);
    });
    withCam(ctx, cam, 1.7, () => { // the accusing hand, foreground silhouette
        ctx.save(); ctx.translate(-80, 1300); ctx.rotate(-0.2); ctx.scale(3.4, 3.4);
        const pp = P({ sil: '#030204', light: LC(0.5, 0.7) });
        inked(ctx, () => { ctx.beginPath(); ctx.moveTo(-160, -34); ctx.lineTo(-6, -24); ctx.lineTo(-6, 24); ctx.lineTo(-160, 40); ctx.closePath(); }, '#030204', { lw: 1 });
        drawHand(ctx, C('jeanne'), pp, { curl: [0.7, 0, 0.9, 0.9, 0.9] }, pp.light, 1);
        ctx.restore();
    });
    flash(ctx, imp * 0.3);
}, { grade: 'rgba(80,50,80,0.25)' });
// S27 half-time: the town turns on him — guards seize him, fists rise on the heavy beats
shot(BAR(19), BAR(20), (ctx, lt, t, d) => {
    const cam = { x: 0, y: 0, z: lerp(1.0, 1.08, lt / d) + 0.02 * layerPulse('kick', t, { decay: 0.2 }) };
    withCam(ctx, cam, 0.6, () => setStreet(ctx, t, { dusk: 0.4 }));
    withCam(ctx, cam, 1, () => {
        const grab = clamp(hitEnv(t, BAR(19), { antic: 0.12 }));
        fig(ctx, C('grandier'), tt => { const g = clamp(hitEnv(tt, BAR(19), { antic: 0.12 })); return P(Object.assign({ x: 540, y: 1650, s: 1.0, hat: false, light: LF(0.3), lean: -0.06 * g, pray: false, armL: { ik: [-150, -100], bend: 1 }, armR: { ik: [150, -100], bend: -1 }, handL: { curl: [0.1, 0, 0, 0.1, 0.1], spread: 0.8 }, handR: { curl: [0.1, 0, 0, 0.1, 0.1], spread: 0.8 } }, EX.disbelief)); }, t);
        [-1, 1].forEach(sd => fig(ctx, Object.assign({}, townsperson(70), { costume: 'guard', male: true, h: 1.04, hair: 'short' }), tt => { const g = clamp(hitEnv(tt, BAR(19), { antic: 0.12 })); return P({ x: 540 + sd * lerp(380, 200, g), y: 1680, s: 1.02, flip: sd > 0, light: LF(0.3), yaw: sd * 0.4, pray: false, armL: { ik: [lerp(-60, -60, g), lerp(140, -30, g)] }, armR: { ik: [lerp(60, 120, g), lerp(140, -40, g)] }, ...EX.stern }); }, t));
        for (let i = 0; i < 8; i++) {
            const x = -40 + i * 160, ch = townsperson(80 + i);
            fig(ctx, ch, tt => { const ks = inRange(evTimes('kick'), BAR(19), BAR(20)); const up = ks.reduce((v, k, j) => v + (j % 2 === i % 2 ? hitPulse(tt, k, { decay: 0.3 }) : 0), 0); return P(Object.assign({ x, y: 2150 + (i % 2) * 80, s: 0.95, light: LF(i < 4 ? 0.6 : -0.6), yaw: i < 4 ? 0.5 : -0.5, pray: false, armR: { ik: [50, lerp(80, -220, clamp(up))], bend: -1 }, handR: { curl: [0.9, 0.95, 0.95, 0.95, 0.95] }, armL: { ik: [-50, 120] } }, EX.anger)); }, t);
        }
    });
});

// ======================================================================== CH6 THE TRIAL (36.36 – 41.59)
// S28 the bells: the courtroom. Laubardemont presides; the nuns watch; Grandier stands alone
shot(BAR(20), BAR(21), (ctx, lt, t, d) => {
    const cam = { x: 0, y: lerp(-60, 30, easeInOut(lt / d)), z: lerp(1.0, 1.12, easeInOut(lt / d)) };
    withCam(ctx, cam, 0.5, () => setCourt(ctx, t));
    withCam(ctx, cam, 0.7, () => {
        [['priest', 280, 1040, 0.5], ['judge', 540, 1030, 0.56], ['exorcist', 800, 1040, 0.5]].forEach(([k, x, y, s], i) => fig(ctx, C(k), tt => P(Object.assign({ x, y, s, light: LD(0.5, 0.8), pray: false, armL: { ik: [-50, 60] }, armR: { ik: [50, 60] }, lookX: i === 1 ? 0 : (i ? -0.5 : 0.5), lookY: 0.4, head: noteOn('cbell', tt, 0.6) * 0.03 }, EX.stern)), t));
    });
    withCam(ctx, cam, 1, () => {
        ['jeanne', 'claire', 'sophie'].forEach((k, i) => fig(ctx, C(k), tt => P(Object.assign({ x: 120 + i * 120, y: 1620 + i * 30, s: 0.62, light: LD(0.6), yaw: 0.5, pray: true, lookX: 0.8 }, i === 0 ? EX.trance : EX.calm)), t));
        shadowEll(ctx, 640, 1720, 150);
        fig(ctx, C('grandier'), tt => P(Object.assign({ x: 640, y: 1720, s: 0.86, light: LD(-0.5), yaw: -0.15, hat: false, pray: false, armL: { ik: [-60, 120] }, armR: { ik: [60, 120] }, lookY: -0.4 }, EX.calm)), t);
    });
}, { grade: 'rgba(60,80,120,0.25)' });
// S29 the pact is slammed onto the bench as everything comes back (bar 21)
shot(BAR(21), BEAT(21, 2), (ctx, lt, t, d) => {
    const imp = hitPulse(t, BAR(21), { antic: 0.02, decay: 0.2 });
    const drop = clamp(hitEnv(t, BAR(21), { antic: 0.16, dip: 0, att: 0.04, over: 0.02 }));
    const cam = { x: 0, y: 0, z: lerp(1.12, 1.22, lt / d) + 0.08 * imp, r: lerp(0.03, -0.01, lt / d) };
    const sh = shake(t, 14 * imp); cam.x += sh.x; cam.y += sh.y;
    bg(ctx, '#3a0c12'); glow(ctx, 540, 900, 1000, '#ff8a3a', 0.25);
    withCam(ctx, cam, 1, () => {
        pact(ctx, 540, lerp(600, 900, drop), 1.25, t, { write: 0.4 + span(lt, 0, d) * 0.6, seal: drop > 0.9 ? 1 : 0, sig: span(lt, 0.15, 0.85), rot: -0.04 });
        // the judge's hand pressing it down
        ctx.save(); ctx.translate(980, lerp(500, 820, drop)); ctx.rotate(2.6); ctx.scale(3, 3);
        const pp = P({ light: LC(0.5) });
        inked(ctx, () => { ctx.beginPath(); ctx.moveTo(-160, -34); ctx.lineTo(-6, -24); ctx.lineTo(-6, 24); ctx.lineTo(-160, 40); ctx.closePath(); }, '#7a1820', { lw: 1 });
        drawHand(ctx, C('judge'), pp, { curl: [0.2, 0.05, 0.05, 0.1, 0.15], spread: 0.4 }, pp.light, 1);
        ctx.restore();
    });
    flash(ctx, imp * 0.4, '180,30,40');
});
// S30 Grandier denies it: he shakes his head on the beats, hand on his heart
shot(BEAT(21, 2), BAR(22), (ctx, lt, t, d) => {
    const ch = C('grandier'), s = 2.15, fp = faceAt(ch, 540, 820, s);
    const cam = { x: 0, y: 0, z: lerp(1.0, 1.25, easeIn(lt / d, 1.6)) };
    bg(ctx, '#0a0a10'); glow(ctx, 900, 400, 800, '#c8d8ff', 0.25);
    withCam(ctx, cam, 1, () => fig(ctx, ch, tt => {
        const b = [BEAT(21, 2), BEAT(21, 3)], sh = b.reduce((v, te, i) => v + (i % 2 ? -1 : 1) * hitPulse(tt, te, { antic: 0.06, decay: 0.2 }), 0);
        return P(Object.assign({ x: fp.x, y: fp.y, s, light: LD(0.7, 1), yaw: sh * 0.35, head: sh * 0.05, pray: false, armL: { ik: [-40, 80] }, armR: { ik: [-30, -10], bend: -1 }, handR: { curl: [0.2, 0.05, 0.05, 0.1, 0.15], spread: 0.3 } }, blendEx('disbelief', 'anger', span(tt, BEAT(21, 2), BAR(22)))));
    }, t));
    vig(ctx, 0.55);
}, { grade: 'rgba(40,60,120,0.25)' });
// S31 the 7/8 stabs: gavel / Jeanne's eyes / the cell door / Grandier in chains
shot(BAR(22), BAR(23), (ctx, lt, t, d) => {
    const st = [0, 4, 8, 11].map(s => ST(22, s)); let k = 0; for (let i = 0; i < 4; i++) if (t >= st[i] - 1e-6) k = i;
    const lt2 = t - st[k];
    const cam = { x: 0, y: 0, z: 1 + 0.09 * easeOut(span(lt2, 0, 0.12)), r: (k - 1.5) * 0.02 };
    bg(ctx, '#050305');
    withCam(ctx, cam, 1, () => {
        if (k === 0) { setCourt(ctx, t); dim(ctx, 0.35); fig(ctx, C('judge'), tt => { const a = clamp(hitEnv(tt, st[0], { antic: 0.1, dip: 0.4 })); return P(Object.assign({ x: 540, y: 2200, s: 1.85, light: LD(0.6), pray: false, armL: { ik: [-50, 60] }, armR: { ik: [140, lerp(-200, -40, a)], bend: -1 }, handR: { curl: [0.8, 0.9, 0.9, 0.9, 0.9] } }, EX.anger)); }, t); }
        else if (k === 1) { const ch = C('jeanne'), fp = faceAt(ch, 540, 900, 5.2); fig(ctx, ch, tt => P(Object.assign({ x: fp.x, y: fp.y, s: 5.2, light: LD(0.5), pray: true }, EX.trance, { lookY: -0.3, lookX: 0.4, glow: 0.9 })), t); }
        else if (k === 2) { setPrison(ctx, t); const sl = easeOut(span(lt2, -0.05, 0.08)); bars(ctx, t, lerp(-500, 140, sl), lerp(-500, 140, sl) + 800, 0, 1920, 7); }
        else { setPrison(ctx, t); fig(ctx, Object.assign({}, C('grandier'), { costume: 'chemise' }), tt => P(Object.assign({ x: 500, y: 1900, s: 1.2, kneel: 1, light: LM(0.6, 1), lookY: -0.8, pitch: -0.3, hat: false, pray: false, armL: { ik: [-30, 40] }, armR: { ik: [30, 40] } }, EX.grief)), t); bars(ctx, t, 140, 940, 0, 1920, 7); }
    });
    vig(ctx, 0.55);
});

// ======================================================================== CH7 THE EXECUTION (41.59 – 52.50)
// S32 the climax hits: Grandier is led through the streets, every footfall on a kick
shot(BAR(23), BAR(24), (ctx, lt, t, d) => {
    const imp = hitPulse(t, BAR(23), { antic: 0.01, decay: 0.25 });
    const cam = { x: 0, y: 0, z: 1.02 + 0.06 * imp + 0.012 * layerPulse('kick', t) }; const sh = shake(t, 14 * imp); cam.x += sh.x; cam.y += sh.y;
    withCam(ctx, cam, 0.6, () => { setStreet(ctx, t, {}); });
    withCam(ctx, cam, 1, () => {
        const ww = walkOnKicks(t, BAR(23), BAR(24), 1);
        const zz = 0.75 + ww.dist * 0.0012;
        // torches along the street
        [[160, 1300], [920, 1300], [60, 1600], [1020, 1600]].forEach(([x, y], i) => { ctx.fillStyle = '#1a0e06'; ctx.fillRect(x - 6, y, 12, 260); fire(ctx, x, y, 40, 110, t + i * 2, 1, 9 + i); });
        [[-1, 'guard'], [1, 'guard']].forEach(([sd]) => fig(ctx, Object.assign({}, townsperson(71 + sd), { costume: 'guard', male: true, h: 1.04, hair: 'short' }), tt => { const w2 = walkOnKicks(tt, BAR(23), BAR(24), 1, 1); const z2 = 0.75 + w2.dist * 0.0012; return P(Object.assign({ x: 540 + sd * 190 * z2, y: 1200 + w2.dist * 0.6, s: z2, flip: sd > 0, light: LF(-sd * 0.6), stepL: w2.stepL, stepR: w2.stepR, bob: w2.bob, hipX: w2.hipX, pray: false, armL: { ik: [-60, 140] }, armR: { ik: [60, 140] } }, EX.stern)); }, t));
        fig(ctx, Object.assign({}, C('grandier'), { costume: 'chemise' }), tt => { const w2 = walkOnKicks(tt, BAR(23), BAR(24), 1); const z2 = 0.75 + w2.dist * 0.0012; return P(Object.assign({ x: 540, y: 1200 + w2.dist * 0.6, s: z2, light: LF(0.4, 1.1), hat: false, stepL: w2.stepL, stepR: w2.stepR, bob: w2.bob, hipX: w2.hipX, pitch: 0.15, pray: false, armL: { ik: [-14, 40] }, armR: { ik: [14, 40] }, handL: { curl: [0.6, 0.6, 0.6, 0.6, 0.6] }, handR: { curl: [0.6, 0.6, 0.6, 0.6, 0.6] } }, EX.grief, { tear: 0 })); }, t);
        for (let i = 0; i < 10; i++) {
            const sd = i % 2 ? 1 : -1, x = 540 + sd * (330 + (i >> 1) * 40), y = 1420 + (i >> 1) * 150, s = 0.7 + (i >> 1) * 0.12;
            fig(ctx, townsperson(90 + i), tt => { const up = layerPulse('clap', tt, { decay: 0.3 }); return P(Object.assign({ x, y, s, flip: sd > 0, light: LF(-sd * 0.6), yaw: -sd * 0.4, pray: false, armR: { ik: [50, lerp(100, -220, clamp(up * (i % 3 === 0 ? 1 : 0.5)))], bend: -1 }, handR: { curl: [0.9, 0.95, 0.95, 0.95, 0.95] }, armL: { ik: [-50, 120] } }, EX.anger)); }, t);
        }
    });
    flash(ctx, imp * 0.45);
}, { grade: 'rgba(100,50,40,0.25)' });
// S33 the square: crowd, stake, church
shot(BAR(24), BAR(25), (ctx, lt, t, d) => {
    const cam = { x: lerp(40, -20, lt / d), y: 0, z: 1.02 + 0.01 * layerPulse('kick', t) };
    withCam(ctx, cam, 0.5, () => setSquare(ctx, t, { fire: 0.15 }));
    withCam(ctx, cam, 0.85, () => { stake(ctx, 540, 1430, 1.0, t); fig(ctx, Object.assign({}, C('grandier'), { costume: 'chemise' }), tt => P({ x: 540, y: 1150, s: 0.5, light: LF(0.3), pitch: 0.3, lidL: 0.4, lidR: 0.4, pray: false, armL: { ik: [-20, 60] }, armR: { ik: [20, 60] } }), t); });
    withCam(ctx, cam, 1, () => {
        const acts = ['cross', 'mouth', 'fist', 'hold', 'point', 'pray', 'hug'];
        for (let row = 0; row < 2; row++) for (let i = 0; i < 7; i++) {
            const x = -20 + i * 180 + row * 90, y = 1780 + row * 220, s = 0.95 + row * 0.25, act = acts[(i * 3 + row * 2) % 7], sd = x < 540 ? 1 : -1;
            fig(ctx, townsperson(110 + i + row * 7), tt => {
                let armL = { ik: [-50, 120] }, armR = { ik: [50, 120] }, hR = HANDREST(), hL = HANDREST(), e = EX.fear;
                const kk = layerPulse('kick', tt, { decay: 0.25 });
                if (act === 'cross') { const sq = ((((tt - BAR(24)) * 0.9 + i * 0.2) % 1) + 1) % 1, pts = [[0, -330], [0, -150], [-70, -240], [70, -240]], sg = Math.min(2, Math.floor(sq * 3)), u = easeInOut(sq * 3 - sg); armR = { ik: [lerp(pts[sg][0], pts[sg + 1][0], u), lerp(pts[sg][1], pts[sg + 1][1], u)], bend: -1 }; hR = { curl: [0.3, 0, 0, 0.8, 0.8] }; e = EX.grief; }
                if (act === 'mouth') { armL = { ik: [-20, -112], bend: 1 }; armR = { ik: [20, -108], bend: -1 }; e = EX.terror; }
                if (act === 'fist') { armR = { ik: [60, lerp(0, -240, clamp(kk))], bend: -1 }; hR = { curl: [0.9, 0.95, 0.95, 0.95, 0.95] }; e = EX.anger; }
                if (act === 'point') { armR = { ik: [-sd * 210, -200], bend: -1 }; hR = { curl: [0.7, 0, 0.9, 0.9, 0.9] }; e = EX.anger; }
                if (act === 'pray') { return P(Object.assign({ x, y, s, light: LF(sd * 0.6), yaw: sd * 0.45, pray: true, lookY: -0.5 }, EX.grief)); }
                if (act === 'hug') { armL = { ik: [30, -10], bend: 1 }; armR = { ik: [-30, 0], bend: -1 }; e = EX.fear; }
                return P(Object.assign({ x, y, s, light: LF(sd * 0.6), yaw: sd * 0.45, pitch: -0.1, lookY: -0.4, lookX: sd * 0.5, pray: false, armL, armR, handR: hR, handL: hL, bob: kk * 4, head: Math.sin(tt * 1.3 + i) * 0.05 }, e));
            }, t);
        }
    });
}, { grade: 'rgba(100,50,40,0.25)' });
// S34 the torches come down together on the beats; the pyre takes
shot(BAR(25), BAR(26), (ctx, lt, t, d) => {
    const ign = BEAT(25, 2), f = easeOut(span(t, ign, ign + 0.8), 2);
    const cam = { x: 0, y: 0, z: lerp(1.08, 1.0, lt / d) };
    bg(ctx, '#0a0506');
    withCam(ctx, cam, 0.7, () => { glow(ctx, 540, 1500, 900, '#ff6a20', 0.2 + 0.4 * f); stake(ctx, 540, 1700, 2.0, t); fire(ctx, 540, 1650, 520 * f + 40, 700 * f + 60, t, Math.max(0.15, f), 5); embers(ctx, 540, 1600, 600, 1100, t, f, 60); });
    withCam(ctx, cam, 1, () => {
        for (let i = 0; i < 4; i++) {
            const sd = i < 2 ? -1 : 1, x = 540 + sd * (320 + (i % 2) * 150);
            fig(ctx, townsperson(130 + i), tt => { const dn = clamp(hitEnv(tt, BEAT(25, i % 2), { antic: 0.1 })) * 0.5 + clamp(hitEnv(tt, BEAT(25, 2), { antic: 0.12 })) * 0.5; return P(Object.assign({ x, y: 2050, s: 1.1, flip: sd > 0, light: LF(-sd * 0.7, 1.1), yaw: -sd * 0.5, pray: false, armR: { ik: [lerp(60, 220, dn), lerp(-260, -40, dn)], bend: -1 }, handR: { curl: [0.8, 0.9, 0.9, 0.9, 0.9], prop: 'torch' }, armL: { ik: [-50, 120] } }, EX.stern)); }, t);
        }
    });
}, { grade: 'rgba(110,40,30,0.25)' });
// S35 the silhouette against the fire
shot(BAR(26), BAR(27), (ctx, lt, t, d) => {
    const cam = { x: 0, y: lerp(40, -80, lt / d), z: lerp(1.05, 1.28, easeInOut(lt / d)) + 0.01 * layerPulse('kick', t) };
    withCam(ctx, cam, 0.3, () => { bg(ctx, '#1c0806'); glow(ctx, 540, 1100, 1300, '#ff5a10', 0.5); });
    withCam(ctx, cam, 0.7, () => smoke(ctx, 540, 900, 600, 1500, t, 1, '#1a0d10', 9));
    withCam(ctx, cam, 1, () => {
        fire(ctx, 540, 1750, 820, 1500, t, 1.0, 7);
        stake(ctx, 540, 1800, 1.9, t);
        fig(ctx, Object.assign({}, C('grandier'), { costume: 'chemise' }), tt => P({ x: 540, y: 1720, s: 1.1, sil: '#030102', light: LF(0, 1.3), pitch: -0.4, pray: false, armL: { ik: [-20, 30] }, armR: { ik: [20, 30] } }), t);
        fire(ctx, 540, 1900, 700, 900, t + 3, 1.0, 8);
        embers(ctx, 540, 1700, 900, 1800, t, 1, 90, 8);
    });
}, { grade: 'rgba(120,40,30,0.25)' });
// S36 reactions: a woman weeps / Jeanne watches from a convent window, unreadable
shot(BAR(27), BAR(28), (ctx, lt, t, d) => {
    const half = BM.s16 * 8;
    if (lt < half) {
        const ch = townsperson(55), fp = faceAt(ch, 540, 880, 2.4);
        bg(ctx, '#0b0507'); glow(ctx, 300, 700, 900, '#ff6a20', 0.45); bokehL(ctx, t, 14, 91, '#ff8a30', 0.35);
        fig(ctx, ch, tt => P(Object.assign({ x: fp.x, y: fp.y, s: 2.4, light: LF(-0.8, 1.2), yaw: -0.2, head: 0.06 * Math.sin(tt * 2), pray: true }, EX.grief)), t);
    } else {
        const cam = { x: 0, y: 0, z: lerp(1.0, 1.15, (lt - half) / half) };
        withCam(ctx, cam, 1, () => {
            stoneWall(ctx, -300, -300, 1700, 2600, 0.2);
            ctx.fillStyle = '#120806'; ctx.fillRect(170, 520, 740, 1000); glow(ctx, 540, 1100, 700, '#ff6a20', 0.4);
            ctx.save(); ctx.beginPath(); ctx.rect(170, 520, 740, 990); ctx.clip();
            ['claire', 'jeanne', 'sophie'].forEach((k, i) => fig(ctx, C(k), tt => P(Object.assign({ x: 330 + i * 210, y: 1950 - (i === 1 ? 40 : 0), s: i === 1 ? 1.05 : 0.9, light: LF(0, 1.2), pray: true }, i === 1 ? { lidL: 0.8, lidR: 0.8, smile: 0.08 * span(tt, BAR(27) + half, BAR(28)) } : EX.fear)), t));
            ctx.restore();
            ctx.fillStyle = '#1b1411'; ctx.fillRect(130, 1500, 820, 130); ctx.fillRect(130, 470, 820, 60);
        });
    }
}, { grade: 'rgba(100,40,40,0.25)' });
// S37 the flames tower; the camera rises with the embers into the night -> white
shot(BAR(28), BAR(29), (ctx, lt, t, d) => {
    const p = easeIn(lt / d, 1.8);
    const cam = { x: 0, y: lerp(0, -1400, p), z: lerp(1.0, 1.1, p) };
    withCam(ctx, cam, 0.5, () => nightSky(ctx, t, { mx: 540, my: -700, mr: 110, top: '#05040a', mid: '#1a0c14', bot: '#5a1a0c' }));
    withCam(ctx, cam, 1, () => { smoke(ctx, 540, 1200, 700, 2600, t, 1, '#1d1216', 11); fire(ctx, 540, 1800, 900, 1700, t, 1.1, 10); stake(ctx, 540, 1850, 1.6, t); fig(ctx, Object.assign({}, C('grandier'), { costume: 'chemise' }), tt => P({ x: 540, y: 1660, s: 1.0, sil: '#030102', light: LF(0, 1.3), pitch: -0.45, head: 0.05 * Math.sin(tt * 1.5), pray: false, armL: { ik: [-20, 30] }, armR: { ik: [20, 30] } }), t); fire(ctx, 540, 1900, 760, 820, t + 3, 1.0, 13); embers(ctx, 540, 1700, 1000, 3200, t, 1, 140, 12); });
    flash(ctx, easeIn(span(lt, d - 0.3, d), 2), '255,236,210');
}, { grade: 'rgba(110,40,30,0.25)' });

// ======================================================================== CH8 THE FINAL TWIST (52.50 – end)
// S38 morning: relief in the street; ash falls; life resumes
shot(BAR(29), BAR(30), (ctx, lt, t, d) => {
    const cam = { x: lerp(-30, 30, lt / d), y: 0, z: 1.03 };
    withCam(ctx, cam, 0.6, () => setStreet(ctx, t, { day: 1 }));
    withCam(ctx, cam, 1, () => {
        fig(ctx, townsperson(140), tt => P(Object.assign({ x: 300, y: 1800, s: 1.0, light: LD(0.6), yaw: 0.3, pray: false, armR: { ik: [60, 60 + 40 * Math.sin(tt * 4)] }, armL: { ik: [-20, 70] } }, EX.calm, { smile: 0.2 })), t);
        fig(ctx, townsperson(142), tt => { const ww = walkOnKicks(tt, BAR(29), BAR(30), 0.5); return P(Object.assign({ x: 760 - ww.dist * 0.4, y: 1720, s: 0.9, flip: true, light: LD(0.6), stepL: ww.stepL, stepR: ww.stepR, bob: ww.bob, hipX: ww.hipX, pray: false, armL: { ik: [-50, 140] }, armR: { ik: [50, 140] } }, EX.calm, { smile: 0.3 })); }, t);
    });
    ash(ctx, t, 80, 0.6);
    flash(ctx, 1 - easeOut(span(lt, 0, 0.5)), '255,236,210');
}, { grade: 'rgba(120,110,150,0.12)' });
// S39 the convent at peace: morning light, everyone praying
shot(BAR(30), BAR(31), (ctx, lt, t, d) => {
    const cam = { x: 0, y: lerp(20, -20, lt / d), z: lerp(1.0, 1.06, lt / d) };
    withCam(ctx, cam, 0.4, () => { setChapel(ctx, t, { k: 1.2, winK: 1.5 }); lightShaft(ctx, 540, 400, 300, 540, 1800, 900, '#ffe6c0', 0.18, t); });
    withCam(ctx, cam, 1, () => { dustMotes(ctx, t, 90, [0, 300, 1080, 1700], '#fff4d8', 21, 0.6);
        drawGroup(ctx, t, kneelRow(t, [['marthe', 250, 1250, 0.7], ['isabeau', 830, 1250, 0.7], ['louise', 120, 1500, 0.9], ['jeanne', 540, 1470, 0.92], ['sophie', 960, 1500, 0.9]], (i) => ({ light: LD(i % 2 ? 0.5 : -0.5) }))); });
}, { grade: 'rgba(120,110,100,0.1)' });
// S40 close: Sophie, at rest
shot(BAR(31), BAR(32), (ctx, lt, t, d) => {
    const ch = C('sophie'), s = 2.5, fp = faceAt(ch, 540, 860, s);
    const cam = { x: 0, y: 0, z: lerp(1.0, 1.1, lt / d) };
    bg(ctx, '#1c1820'); glow(ctx, 760, 400, 900, '#ffe8c8', 0.25); bokehL(ctx, t, 10, 77, '#ffe0b0', 0.2);
    withCam(ctx, cam, 1, () => fig(ctx, ch, tt => P(Object.assign({ x: fp.x, y: fp.y, s, light: LD(0.6), pray: true }, EX.prayer)), t));
    vig(ctx, 0.45);
}, { grade: 'rgba(110,100,120,0.12)' });
// S41 the minor key returns: eyes snap open / fingers begin again / it spreads / the groove stops — freeze
shot(BAR(32), BAR(33), (ctx, lt, t, d) => {
    const c1 = ST(32, 4), c2 = ST(32, 8);
    if (t < c1) {
        const ch = C('sophie'), s = 2.5, fp = faceAt(ch, 540, 860, s);
        bg(ctx, '#0c0a10'); bokehL(ctx, t, 10, 77, '#ff9050', 0.25);
        withCam(ctx, { x: 0, y: 0, z: 1.1 + 0.06 * hitPulse(t, BAR(32)) }, 1, () => fig(ctx, ch, tt => { const a = clamp(hitEnv(tt, BAR(32), { antic: 0.03, att: 0.03 })); return P(Object.assign({ x: fp.x, y: fp.y, s, light: LC(0.6), pray: true }, blendEx('prayer', 'trance', a), { glow: 0.7 * a })); }, t));
        vig(ctx, 0.5);
    } else if (t < c2) {
        bg(ctx, '#0b080a'); bokehL(ctx, t, 14, 51, '#ff8a30', 0.35);
        const ch = C('sophie'), pp = P({ light: LC(-0.6) });
        ctx.save(); ctx.translate(420, 960); ctx.scale(4.4, 4.4); ctx.rotate(-0.15);
        inked(ctx, () => { ctx.beginPath(); ctx.moveTo(-140, -34); ctx.lineTo(-6, -24); ctx.lineTo(-6, 24); ctx.lineTo(-140, 40); ctx.closePath(); }, '#17141c', { lw: 1.4 });
        drawHand(ctx, ch, pp, fingersOnHats(t, 0, 1.3, 'hat'), pp.light, 1); ctx.restore();
    } else {
        const stopT = ST(32, 12);
        const cam = { x: 0, y: 0, z: lerp(1.04, 1.12, span(t, c2, BAR(33))) };
        withCam(ctx, cam, 0.4, () => { setChapel(ctx, t, { k: 0.6, winK: 0.6, blue: 0.3 }); dim(ctx, 0.45); });
        withCam(ctx, cam, 1, () => drawGroup(ctx, t, kneelRow(t, [['marthe', 250, 1250, 0.7], ['isabeau', 830, 1250, 0.7], ['louise', 120, 1500, 0.9], ['jeanne', 540, 1470, 0.92], ['sophie', 960, 1500, 0.9]], (i, tt) => {
            const tq = Math.min(tt, stopT);   // after the stop: frozen
            const te = c2 + [3, 2, 1, 0, 4][i] * BM.s16 * 0.8, a = clamp(hitEnv(tq, te, { antic: 0.04, over: 0.3 }));
            return Object.assign({ light: LC(i % 2 ? 0.6 : -0.6, 0.9), yaw: a * (i % 2 ? -0.55 : 0.55), head: a * 0.12 * (i % 2 ? -1 : 1), pitch: lerp(0.3, 0, a) }, blendEx('prayer', 'trance', a), { glow: 0.6 * a });
        })));
    }
});
// S42 OUTRO — the strongest choreography: they rise; each harp note sends a wave through the room
function finale(ctx, t, freezeAt, turnAt) {
    const harp = inRange(evTimes('harp'), BAR(33), BAR(35)).filter((x, i, a) => i === 0 || x - a[i - 1] > 0.1);
    const order = [['marthe', 150, 1210, 0.62], ['claire', 400, 1180, 0.6], ['isabeau', 680, 1180, 0.6], ['agnes', 930, 1210, 0.62], ['louise', 250, 1440, 0.8], ['sophie', 830, 1440, 0.8], ['jeanne', 540, 1700, 1.05]];
    const members = order.map(([k, x, y, s], i) => ({ ch: C(k), x, y, s, pf: tt => {
        const k_ = k;
        const tq = freezeAt ? Math.min(tt, freezeAt) : tt;
        const rise = clamp(hitEnv(tq, BAR(33), { antic: 0.2, dip: 0.2, att: 0.12 }));
        const wv = wave(tq, harp, i, 0.045, { antic: 0.04, decay: 0.2 });
        const ph = (tq - BAR(33)) / (BM.s16 * 8) * Math.PI;
        const sync = Math.sin(ph + i * 0.35);
        const turn = turnAt ? clamp(hitEnv(tt, turnAt, { antic: 0.08, att: 0.05, over: 0.22 })) : 0;
        const arms = clamp(0.4 + 0.6 * rise) * (1 - turn);
        if (turn > 0.55) return P(Object.assign({ x, y: y + (k === 'jeanne' ? 60 * turn : 0), s: s * (k === 'jeanne' ? 1 + 0.12 * turn : 1), kneel: 0, light: x < 540 ? LC(0.6, 1) : LC(-0.6, 1), pray: true, yaw: 0, head: 0.04 * (i % 2 ? 1 : -1), lookX: (540 - x) / 900 }, EX.trance, { lookY: -0.12, lidL: 0.95, lidR: 0.95, glow: 0.9, smile: k === 'jeanne' ? 0.12 : 0.05 }));
        const pose = { x, y, s, kneel: 1 - rise, light: x < 540 ? LC(0.6, 1) : LC(-0.6, 1), lean: (sync * 0.12 + wv * 0.08) * (1 - turn), head: (sync * 0.22 - wv * 0.18) * (1 - turn), yaw: lerp((i % 2 ? -0.5 : 0.5) * Math.abs(sync), 0, turn), pray: false,
            armL: { ik: [lerp(-60, -170 - 60 * sync, arms), lerp(40, -260 - 70 * wv, arms)], bend: 1 }, armR: { ik: [lerp(60, 170 - 60 * sync, arms), lerp(40, -260 - 70 * wv, arms)], bend: -1 },
            handL: fingersOnHats(tq, i, 0.8), handR: fingersOnHats(tq, i + 2, 0.8) };
        return P(Object.assign(pose, blendEx(i === 6 ? 'trance' : 'fear', 'trance', clamp(rise * 0.6 + turn)), { lookX: 0, lookY: lerp(-0.92, -0.1, turn), glow: 0.4 + 0.5 * turn }));
    } }));
    drawGroup(ctx, t, members);
}
shot(BAR(33), BAR(34), (ctx, lt, t, d) => {
    const imp = hitPulse(t, BAR(33), { antic: 0.01, decay: 0.25 });
    const cam = { x: 0, y: lerp(40, -20, lt / d), z: 1.0 + 0.07 * imp + 0.01 * layerPulse('kick', t), r: lerp(0.02, -0.02, lt / d) };
    const sh = shake(t, 10 * imp); cam.x += sh.x; cam.y += sh.y;
    withCam(ctx, cam, 0.4, () => { setChapel(ctx, t, { k: 0.75, wild: 0.6, blue: 0.3 }); dim(ctx, 0.4); });
    withCam(ctx, cam, 1, () => finale(ctx, t, null, null));
    withCam(ctx, cam, 1.6, () => { candle(ctx, 60, 1990, 1.5, t, { seed: 1, h: 230, wild: 0.5 * layerPulse('kick', t) }); candle(ctx, 1010, 2030, 1.6, t, { seed: 2, h: 260, wild: 0.5 * layerPulse('kick', t) }); });
    flash(ctx, imp * 0.4);
});
// S43 continues ... and when the drums stop, everything freezes mid-gesture
shot(BAR(34), BAR(35), (ctx, lt, t, d) => {
    const stop = ST(34, 8);
    const frozen = t >= stop;
    const cam = { x: 0, y: 0, z: frozen ? lerp(1.08, 1.12, span(t, stop, BAR(35))) : 1.04 + 0.01 * layerPulse('kick', t), r: 0 };
    withCam(ctx, cam, 0.4, () => { setChapel(ctx, t, { k: frozen ? 0.5 : 0.75, wild: frozen ? 0 : 0.6, blue: 0.4 }); dim(ctx, frozen ? 0.55 : 0.4); });
    withCam(ctx, cam, 1, () => finale(ctx, t, stop, null));
    withCam(ctx, cam, 1.6, () => { candle(ctx, 60, 1990, 1.5, t, { seed: 1, h: 230, blue: frozen ? 0.5 : 0 }); candle(ctx, 1010, 2030, 1.6, t, { seed: 2, h: 260, blue: frozen ? 0.5 : 0 }); });
});
// S44 + S45 — all turn to us at once; then the final bell snuffs every candle
shot(BAR(35), 99, (ctx, lt, t, d) => {
    const turnAt = BAR(35), out = t >= BAR(36) - 0.01;
    const imp = hitPulse(t, turnAt, { antic: 0.01, decay: 0.3 }), imp2 = hitPulse(t, BAR(36), { antic: 0.01, decay: 0.5 });
    const push = easeInOut(span(t, turnAt + 0.25, BAR(36) + 0.6), 2.2);
    const cam = { x: 0, y: lerp(0, 60, push), z: lerp(1.06, 2.05, push) + 0.06 * imp };
    withCam(ctx, cam, 0.4, () => { setChapel(ctx, t, { k: out ? 0.15 : 0.9, wild: out ? 0 : 1, out: out ? 1 : 0, blue: 0.4 }); dim(ctx, out ? 0.75 : 0.35); });
    withCam(ctx, cam, 1, () => finale(ctx, t, ST(34, 8), turnAt));
    withCam(ctx, cam, 1.6, () => { candle(ctx, 60, 1990, 1.5, t, { seed: 1, h: 230, out: out ? 1 : 0, smoke: out ? 1 : 0, size: 1 + imp * 0.8 }); candle(ctx, 1010, 2030, 1.6, t, { seed: 2, h: 260, out: out ? 1 : 0, smoke: out ? 1 : 0, size: 1 + imp * 0.8 }); });
    if (out) { dim(ctx, 0.35); glow(ctx, 540, 1300, 500, '#6a8cff', 0.12); }
    flash(ctx, imp * 0.35 + imp2 * 0.15, out ? '120,140,255' : '255,230,200');
}, { grade: 'rgba(40,50,120,0.3)' });

// ---------------------------------------------------------------- CAPTIONS (Inter, bold, outlined; ≤ 2 lines)
const CAPS = [
    { t0: 0.12, t1: 3.02, lines: ['In 1632, an entire', 'convent of nuns'], hl: ['1632,'] },
    { t0: 3.1, t1: 5.15, lines: ['claimed to be possessed', 'by demons.'], hl: ['demons.'] },
    { t0: BAR(3) + 0.25, t1: BAR(6) - 0.2, lines: ['It began with', 'terrifying visions.'], hl: ['terrifying'] },
    { t0: BAR(6) + 0.15, t1: BAR(10) - 0.2, lines: ['Soon, other nuns began', 'acting strangely.'], hl: ['strangely.'] },
    { t0: BAR(10) + 0.2, t1: BAR(14) - 0.2, lines: ['The Church called it', 'demonic possession.'], hl: ['demonic', 'possession.'] },
    { t0: BAR(14) + 0.15, t1: BAR(18) - 0.2, lines: ['People came to watch', 'the exorcisms.'], hl: ['exorcisms.'] },
    { t0: BAR(18) + 0.15, t1: BAR(19) - 0.08, lines: ['The nuns accused', 'a local priest.'], hl: ['accused'] },
    { t0: BAR(19) + 0.05, t1: BAR(20) - 0.15, lines: ['His name was', 'Urbain Grandier.'], hl: ['Urbain', 'Grandier.'] },
    { t0: BAR(20) + 0.2, t1: BAR(23) - 0.1, lines: ['An alleged pact with the Devil', 'was used against him.'], hl: ['Devil'] },
    { t0: BAR(24) + 0.05, t1: BAR(28) + 0.6, lines: ['In 1634, he was', 'burned at the stake.'], hl: ['1634,'] },
    { t0: BAR(32) + 0.05, t1: BAR(34) + 0.5, lines: ['But the possessions', 'continued.'], hl: ['continued.'] },
];
function caption2(ctx, t, c) {
    if (t < c.t0 - 0.05 || t > c.t1 + 0.4) return;
    const inA = easeOut(span(t, c.t0, c.t0 + 0.18), 3), outA = easeIn(span(t, c.t1, c.t1 + 0.3), 2);
    const a = inA * (1 - outA); if (a <= 0.003) return;
    const size = c.size || 74, lh = size * 1.18, y0 = (c.y || 1300) - (c.lines.length - 1) * lh / 2;
    ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = `800 ${size}px Inter`;
    const sc = 1 + 0.08 * (1 - inA);
    ctx.translate(W / 2, y0 + lh / 2); ctx.scale(sc, sc); ctx.translate(-W / 2, -(y0 + lh / 2));
    // backing band for contrast on bright frames
    const bh = lh * c.lines.length + 50, g = ctx.createLinearGradient(0, y0 - lh / 2 - 25, 0, y0 - lh / 2 - 25 + bh);
    g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.2, `rgba(0,0,0,${0.45 * a})`); g.addColorStop(0.8, `rgba(0,0,0,${0.45 * a})`); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.fillRect(0, y0 - lh / 2 - 25, W, bh);
    c.lines.forEach((ln, li) => {
        const words = ln.split(' '), sp = ctx.measureText(' ').width, ws = words.map(w => ctx.measureText(w).width), tot = ws.reduce((x, y) => x + y, 0) + sp * (words.length - 1);
        let x = W / 2 - tot / 2; const y = y0 + li * lh;
        words.forEach((w, wi) => {
            const cx = x + ws[wi] / 2, hl = (c.hl || []).includes(w);
            ctx.globalAlpha = a;
            ctx.lineJoin = 'round'; ctx.lineWidth = 12; ctx.strokeStyle = 'rgba(0,0,0,0.92)'; ctx.strokeText(w, cx, y);
            ctx.shadowColor = 'rgba(0,0,0,0.8)'; ctx.shadowBlur = 16; ctx.shadowOffsetY = 4;
            ctx.fillStyle = hl ? '#f2c063' : '#ffffff'; ctx.fillText(w, cx, y);
            ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
            x += ws[wi] + sp;
        });
    });
    ctx.restore();
}
function titles2(ctx, t) {
    // LOUDUN, FRANCE — 1632 on the first impact
    const a0 = BAR(2), a1 = BAR(3) - 0.25;
    if (t > a0 - 0.02 && t < a1 + 0.4) {
        const a = easeOut(span(t, a0, a0 + 0.15), 3) * (1 - easeIn(span(t, a1, a1 + 0.3)));
        const sc = 1 + 0.12 * (1 - easeOut(span(t, a0, a0 + 0.3), 3));
        ctx.save(); ctx.globalAlpha = a; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.translate(540, 470); ctx.scale(sc, sc);
        ctx.lineJoin = 'round'; ctx.strokeStyle = 'rgba(0,0,0,0.9)';
        ctx.font = '800 64px Inter'; ctx.lineWidth = 12; ctx.strokeText('LOUDUN, FRANCE', 0, -60); ctx.fillStyle = '#ffffff'; ctx.fillText('LOUDUN, FRANCE', 0, -60);
        ctx.font = '700 150px "Cinzel"'; ctx.lineWidth = 16; ctx.strokeText('1632', 0, 70); ctx.fillStyle = '#f2c063'; ctx.fillText('1632', 0, 70);
        ctx.restore();
    }
    // the final question
    if (t > BAR(35) + 0.2) {
        const q1 = easeOut(span(t, BAR(35) + 0.25, BAR(35) + 0.5), 3), q2 = easeOut(span(t, BEAT(35, 2) + 0.05, BEAT(35, 2) + 0.3), 3);
        const pulseB = hitPulse(t, BAR(36), { antic: 0.01, decay: 0.5 });
        const fo = 1 - easeIn(span(t, 66.15, 66.45));
        ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
        const g = ctx.createLinearGradient(0, 1080, 0, 1500); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.25, `rgba(0,0,0,${0.55 * q1 * fo})`); g.addColorStop(0.75, `rgba(0,0,0,${0.55 * q1 * fo})`); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(0, 1080, W, 420);
        ctx.globalAlpha = q1 * fo; ctx.font = '800 96px Inter'; ctx.lineWidth = 14; ctx.strokeStyle = 'rgba(0,0,0,0.95)';
        ctx.save(); ctx.translate(540, 1210); ctx.scale(1 + 0.05 * pulseB, 1 + 0.05 * pulseB); ctx.strokeText('Demons…', 0, 0); ctx.fillStyle = '#f2c063'; ctx.fillText('Demons…', 0, 0); ctx.restore();
        ctx.globalAlpha = q2 * fo; ctx.font = '800 80px Inter'; ctx.strokeText('or mass hysteria?', 540, 1330); ctx.fillStyle = '#ffffff'; ctx.fillText('or mass hysteria?', 540, 1330);
        ctx.restore();
    }
}
