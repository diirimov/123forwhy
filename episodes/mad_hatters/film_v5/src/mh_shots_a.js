// ============================================================================
// THE MAD HATTERS · opening (0 – 7.273 s). Narration (bm_george, 0.10 – 3.43 s):
//   "In the 1800s, hat makers were slowly going mad."  ("mad" ~2.74 s = bar 2 beat 3)
//  A1 0 – 1.818      ECU, night workshop. The poisoned hatter (stage 3) stares down at the teacup he can barely
//                    hold; lamp key from below left, moonlight rim from the window. His left lid twitches on the
//                    claps (0.45, 1.36), the moustache trembles, his breath is short. The cup's rim and steam blur in
//                    the foreground at the bottom of frame, rattling.
//  A2 1.818 – 3.636  ECU hands. The left hand holds the saucer, the right pinches the cup's handle; the fingers
//                    tremble each on its own, the cup clinks on the saucer on the watch ticks. On "mad" (2.727) a
//                    spasm jerks both hands and the tea slops over; he presses the hands together (2.9 - 3.15); on the
//                    clap (3.18) a second spasm: the handle slips from his fingers, the cup tips off the saucer and
//                    falls; the camera whips down after it (motion streaks).
//  A3 3.636 – 4.545  FLOOR, low angle. The cup hits the boards on the bar-3 downbeat and shatters; tea splashes,
//                    shards skitter and settle in the lamplight; his trembling hand hangs out of focus above; his
//                    boots. THE MAD HATTERS slams in.
//  A4 4.545 – 6.364  MEMORY (warm dissolve). Main Street, Danbury, golden afternoon: the crane descends from the
//                    smoking chimneys of the hat works to street level; townspeople cross, a carriage passes; the
//                    young, healthy hatter (top hat, a hatbox) walks to his shop and turns at the door.
// ============================================================================
'use strict';
const MH_LT_NIGHT = { x: -0.62, key: '#ffb870', amb: '#141026', rim: '#a9bcff', rimK: 0.9, k: 1 };
const MH_LT_A1 = { x: -0.55, key: '#f0c890', amb: '#1a1830', rim: '#b4c4ff', rimK: 1.0, k: 1 };
const MH_LT_DAY = { x: -0.7, key: '#ffe0b0', amb: '#3a2a24', rim: '#fff0d0', rimK: 0.75, k: 1 };
const MH_H3 = mhHatter(3), MH_H1 = mhHatter(1);
const MH_TICKS = MH_EV('watch');
// the hatter's poisoned state at night (V2: unmistakably ill from the first frame): exhausted hooded eyes with dark
// circles, a lid that twitches on the claps and flutters between them, nervous darting saccades (fast jumps, short
// holds), knotted, uneven brows, a clenched jaw (the masseter shows), pressed lips with a trembling lower lip, sweat
const MH_H3X = mhHatter(3, { eyeBag: 1.7, eyeBagY: 24, eyeBagCol: '#4a3440', gaunt: 0.42, lidHood: 0.55 });
function mhSickEx(t, o = {}) {
    const br = 0.5 + 0.5 * Math.sin(TAU * 1.6 * t);
    const ex = Object.assign({}, TT_EX.tired); ex.pallor = 0.55; ex.sweat = 0.7; ex.browIn = 0.8; ex.browUp = 0.45; ex.frown = 0.35; ex.press = 0.45; ex.strain = 0.22; ex.chew = 0.35;
    ex.breath = 0.3 * br; ex.shoulders = 0.06 * br; ex.flare = 0.25 * br;
    // saccades: a new fixation every 0.16-0.34 s, the jump itself in ~40 ms (pure function of t)
    const sac = (seed, amp) => { let tt = 0, k = 0, prev = 0, cur = 0; while (tt <= t && k < 400) { prev = cur; cur = (hash(k * 7.3 + seed) - 0.5) * amp; const d = 0.16 + 0.18 * hash(k * 3.1 + seed + 9); if (tt + d > t) { return lerp(prev, cur, clamp((t - tt) / 0.04)); } tt += d; k++; } return cur; };
    ex.lookX = -0.05 + sac(11, 0.7); ex.lookY = 0.45 + sac(29, 0.35);
    const tw = mhLidTwitch(t, 1.0, o.tw || [0.22, 0.45, 0.9, 1.36, 1.62, 2.27], 1);
    ex.openL = clamp(0.74 - 0.7 * tw); ex.openR = 0.82 - 0.08 * tw; ex.browAsym = 0.35 + 0.35 * tw; ex.asym = 0.25 + 0.2 * tw;
    ex.lipTrem = 0.7 + 0.5 * Math.abs(Math.sin(t * 5.3)); ex.spasm = 0.06 + 0.14 * tw;
    ex.jaw = 0.05 + 0.03 * br; ex.roll = 0.03 * Math.sin(t * 0.9); ex.yaw = 0.12; ex.pitch = 0.12;
    return ex;
}
// V4 acting for A1: the eyes are pulled down to the cup, then an anxious glance up and away (0.62 - 1.02) and back;
// on the claps (0.45, 1.36) an involuntary tic: the left cheek and lid pull, the head jerks a few degrees, the jaw
// clenches; a dry swallow at 1.15; the brows never settle (asymmetric, drifting); the tremor in the hands grows.
function a1Act(t) {
    const ex = mhSickEx(t);
    const jerk = (t0, k) => { const d = t - t0; return d < 0 ? 0 : k * (1 - Math.exp(-d / 0.018)) * Math.exp(-d / 0.14) * Math.cos(d * 30); };
    const j = jerk(0.45, 1) + jerk(1.364, 1.4) + jerk(1.70, 0.5);
    const up = smooth(span(t, 0.62, 0.74)) * (1 - smooth(span(t, 0.95, 1.08)));
    ex.lookX = lerp(ex.lookX, 0.62, up); ex.lookY = lerp(ex.lookY, -0.25, up);
    ex.yaw = 0.12 + 0.1 * up + 0.05 * j; ex.roll = 0.03 * Math.sin(t * 0.9) - 0.045 * j; ex.pitch = 0.12 - 0.07 * up + 0.03 * j;
    ex.browUp = 0.45 + 0.35 * up + 0.08 * Math.sin(t * 3.1); ex.browIn = 0.8 + 0.15 * Math.sin(t * 2.3 + 1);
    ex.browAsym = ex.browAsym + 0.3 * Math.abs(j); ex.spasm = ex.spasm + 0.4 * Math.abs(j); ex.asym = ex.asym + 0.25 * Math.abs(j);
    ex.openL = clamp(ex.openL - 0.35 * Math.abs(j)); ex.openR = clamp(ex.openR + 0.12 * up);
    const sw = Math.exp(-Math.pow((t - 1.15) / 0.07, 2));
    ex.press = 0.45 + 0.35 * sw + 0.2 * Math.abs(j); ex.jaw = ex.jaw - 0.03 * sw; ex.chew = 0.35 + 0.4 * Math.abs(j); ex.strain = 0.22 + 0.25 * Math.abs(j);
    ex.flare = ex.flare + 0.3 * up;
    return { ex, j };
}
// ---------------------------------------------------------------- A1 · ECU face (0 – 1.818)
shot(0, MH_B(2), (ctx, lt, t) => {
    const z = 1.0 + 0.05 * easeInOut(clamp(t / 1.8), 2), dr = { x: Math.sin(t * 0.8) * 6, y: Math.cos(t * 0.6) * 5 };
    const cam = { x: dr.x, y: dr.y, z, r: 0.01 * Math.sin(t * 0.5) };
    // the room behind, far out of focus: the window and the moon (right), the shelves of hats (left)
    soft(ctx, 'a1bg', 7, c => mhNightShop(c, t, { x: 140, y: -40, z: 1.25, r: 0 }, { lamp: false, bench: 2400 }));
    ctx.save(); ctx.fillStyle = 'rgba(8,6,16,0.25)'; ctx.fillRect(0, 0, W, H); ctx.restore();
    // the face (stage 3), slightly to the left of centre, looking down at the cup
    const A = a1Act(t); cam.x += 6 * A.j; cam.y += 3 * A.j;
    layer(ctx, cam, 1, () => { ttFace(ctx, 520 + 8 * A.j, 700, 2.25, MH_H3X, A.ex, MH_LT_A1, t);
        // form: a cold shadow turning the far side of the face, the warm lamp bouncing up from below left
        ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = lg(ctx, 420, 0, 980, 0, [[0, 'rgba(255,255,255,1)'], [1, 'rgba(105,96,150,1)']]); ctx.fillRect(-200, -200, 1500, 1500);
        ctx.fillStyle = rg(ctx, 520, 360, 60, 520, [[0, 'rgba(255,255,255,1)'], [1, 'rgba(205,190,210,1)']]); ctx.fillRect(-200, -200, 1500, 1500); ctx.restore();
        ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rg(ctx, 200, 1150, 40, 700, [[0, 'rgba(120,70,30,0.35)'], [1, 'rgba(120,70,30,0)']]); ctx.fillRect(0, 0, 1080, 1500); ctx.restore(); });
    // foreground: the cup's rim and the hands round it at the bottom edge, out of focus, rattling on the ticks
    const rat = MH_TICKS.reduce((a, tk) => a + (t >= tk && t < tk + 0.12 ? Math.exp(-(t - tk) / 0.03) : 0), 0);
    soft(ctx, 'a1fg', 4, c => layer(c, cam, 1.25, () => {
        const tr = mhTremor(t, 0.55 + 0.6 * smooth(span(t, 0.0, 1.8)) + 0.5 * Math.abs(A.j), 0.4 + 0.3 * smooth(span(t, 0.4, 1.8)), 3);
        const LH = { x: 90 + tr.wristY * 2, y: 1990 + tr.wristY * 1.5, ang: -0.32 + tr.wrist, s: 2.4, flip: true, skin: MH_SKIN.hatterSick, curl: [0.12 + tr.fingers[0], 0.1 + tr.fingers[1], 0.08 + tr.fingers[2], 0.1 + tr.fingers[3]], tcurl: 0.1, tang: 0.9, spread: 0.1 };
        b5Hand(c, Object.assign({}, LH, { only: 'body' }));
        c.save(); c.translate(560 + tr.wristY * 2, 1740 + tr.wristY * 1.5); c.rotate(tr.wrist * 0.6 + rat * 0.02);
        mhSaucer(c, 0, 90, { s: 2.6 }); mhCup(c, 0 + rat * 4, 60 - rat * 3, { s: 2.6, tea: 0.8, slosh: tr.wrist * 3 + rat * 0.2, t, lx: -0.6 });
        c.restore();
        b5Hand(c, Object.assign({}, LH, { only: 'thumb' }));
    }));
    mhSteam(ctx, 560, 1530, t, 0.25, 4, 90, 380);
    bd2Light(ctx, '#3a3656', [{ x: 260, y: 1150, r: 1700, c: '#ffc070', k: 1.0, bloom: 0 }, { x: 980, y: 300, r: 900, c: '#a9bcff', k: 0.4 }, { x: 560, y: 1650, r: 500, c: '#ffd090', k: 0.35 }]);
    bd2Haze(ctx, 1300, 1920, '#ffb060', 0.06);
}, { post: { grade: 'rgba(40,40,90,0.2)', vig: 0.95 } });
// ---------------------------------------------------------------- A2 · ECU hands, the cup (1.818 – 3.636)  [V2: rebuilt]
// The right hand closes round the handle (the handle passes through the curled fingers; the hand and the cup are one
// rig: the cup follows the wrist), the left palm carries the saucer from below. The tremor grows bar by bar; the cup
// clinks on the watch ticks; on "mad" (2.727) a spasm jerks it and tea slops over. He fights back (2.80 - 3.12): the
// fingers squeeze, the wrist levels the cup, the left hand rises to steady the saucer, the shaking eases for a moment.
// On the clap (3.18) a second spasm: the fingers spring open (3.18 - 3.25), the cup tips over the saucer's edge about
// its foot pouring tea (3.235 - 3.30), then falls under gravity, turning, trailing tea; the camera drops after it.
const A2 = { t0: MH_B(2), sp1: 2.727, sp2: 3.18, rel: 3.235, tipEnd: 3.30, hit: MH_B(3), g: 16000 };
function mhSpasm(t, t0, k = 1) { const d = t - t0; return d < 0 ? 0 : k * (1 - Math.exp(-d / 0.02)) * Math.exp(-d / 0.16) * Math.cos(d * 38); }
const A2_CS = 2.5, A2_GRIP = [86, -60];                      // cup scale; the handle's grip point in cup space
function a2Hold(t) {   // the held cup and saucer (valid while held; evaluated at the release time for the fall)
    const s1 = mhSpasm(t, A2.sp1, 1), s2 = mhSpasm(t, A2.sp2, 0.8), fight = smooth(span(t, 2.80, 2.95)) * (1 - smooth(span(t, 3.10, 3.18)));
    const grow = 0.45 + 0.55 * smooth(span(t, 1.82, 2.7));
    const trR = mhTremor(t, 1.1 * grow, 0.95 - 0.7 * fight, 11), trL = mhTremor(t, 0.9 * grow, 0.6 - 0.45 * fight, 23);
    const tk = MH_TICKS.reduce((a, q) => a + (t >= q && t < q + 0.1 ? Math.exp(-(t - q) / 0.025) : 0), 0);
    const sx = 450 + trL.wristY * 1.2 + s1 * 16 + s2 * 10, sy = 1110 + trL.wristY * 2 - s1 * 40 - s2 * 26 - 24 * fight, sr = trL.wrist * 0.8 - s1 * 0.05;
    const lift = Math.max(0, s1) * 26 + Math.max(0, s2) * 18 + tk * 5;
    const cx = sx + 20 + trR.wristY * 0.9 + tk * 3 + s1 * 10, cy = sy - 10 - lift, cr = (sr + tk * 0.03 + s1 * 0.2 + s2 * 0.12 + trR.wrist * 0.9) * (1 - 0.7 * fight);
    return { s1, s2, fight, trR, trL, tk, sx, sy, sr, cx, cy, cr, grow };
}
shot(MH_B(2), MH_B(3), (ctx, lt, t) => {
    const H = a2Hold(Math.min(t, A2.rel)), R0 = a2Hold(A2.rel), S = MH_SKIN.hatterSick;
    const open = smooth(span(t, A2.sp2, A2.rel + 0.02)), held = t < A2.rel;
    // the cup's pose: held; tipping over the saucer's left edge about its foot; falling
    let cx = H.cx, cy = H.cy, cr = H.cr, tea = 0.66 - 0.1 * smooth(span(t, A2.sp1, A2.sp1 + 0.2));
    const tipQ = easeIn(span(t, A2.rel, A2.tipEnd), 1.8), tipA = -1.05 * tipQ;
    if (!held) {   // pivot about the foot's left edge (cup space (-34, -4))
        const piv = [R0.cx + Math.cos(R0.cr) * -34 * A2_CS - Math.sin(R0.cr) * -4 * A2_CS - 60 * tipQ, R0.cy + Math.sin(R0.cr) * -34 * A2_CS + Math.cos(R0.cr) * -4 * A2_CS + 30 * tipQ];
        cr = R0.cr + tipA; cx = piv[0] - (Math.cos(cr) * -34 - Math.sin(cr) * -4) * A2_CS; cy = piv[1] - (Math.sin(cr) * -34 + Math.cos(cr) * -4) * A2_CS;
        tea = Math.max(0.12, 0.56 - 0.5 * smooth(span(t, A2.rel + 0.03, A2.rel + 0.2)));
    }
    let fallY = 0;
    if (t > A2.tipEnd) { const d = t - A2.tipEnd; const p0 = a2CupAt(A2.tipEnd, R0); cx = p0.cx - 420 * d; fallY = 0.5 * A2.g * d * d + 260 * d; cy = p0.cy + fallY; cr = p0.cr - 7.5 * d; }
    const camY = Math.max(0, fallY - 120) * 0.72, cam = { x: Math.sin(t * 0.9) * 5 - 40, y: camY + Math.cos(t * 0.7) * 4 - 20, z: 1.16 + 0.03 * clamp((t - A2.t0) / 1.4), r: 0 };
    const whip = clamp(camY / 900);
    soft(ctx, 'a2bg', 6, c => layer(c, cam, 0.9, () => {
        c.fillStyle = lg(c, 0, -400, 0, 3600, [[0, '#2a1a14'], [0.25, '#3a2416'], [0.45, '#1a100c'], [0.7, '#2a1a10'], [1, '#3a2414']]); c.fillRect(-600, -600, 2300, 4400);
        mhNightShop(c, t, { x: 0, y: -200, z: 1, r: 0 }, { lamp: false, bench: 600 });
        c.fillStyle = '#4e1820'; c.beginPath(); c.moveTo(-100, -100); c.lineTo(1200, -100); c.lineTo(1300, 1400); c.lineTo(-200, 1400); c.closePath(); c.fill();
        for (let k = 0; k < 4; k++) { c.fillStyle = '#c8a050'; ellipse(c, 560, 0 + k * 160, 14, 14); c.fill(); }
        c.fillStyle = '#5a3820'; c.fillRect(-100, 700, 1300, 900); c.fillStyle = '#4a2c18'; c.fillRect(-600, 1300, 2300, 900);
        mhFloorboards(c, -600, 2500, 2300, 1400, '#3a2414', 540);
    }));
    if (whip > 0.02) { ctx.save(); ctx.globalAlpha = 0.5 * whip; ctx.filter = `blur(${2 + whip * 6}px)`; ctx.drawImage(ctx.canvas, 0, -60 * whip); ctx.restore(); }
    layer(ctx, cam, 1, () => {
        // the left hand: palm up under the saucer, the fingers flat beneath it, the thumb along its edge; it flinches after the release
        const fl = held ? 0 : Math.exp(-(t - A2.rel) / 0.12) * Math.sin((t - A2.rel) * 30) * 14;
        const sx = H.sx, sy = H.sy - fl, sr = H.sr;
        b5Sleeve(ctx, -460, 1560, sx - 330, sy + 150, 122, 94, '#e8e0d0', '#f2ece0', 1);
        b5Hand(ctx, { x: sx - 300, y: sy + 120, ang: -0.32 + sr, s: 2.2, flip: true, skin: S, curl: H.trL.fingers.slice(0, 4).map((f, i) => 0.12 + i * 0.03 + f * 1.2), tcurl: 0.12 + H.trL.fingers[4], tang: 0.25, spread: 0.06 });
        mhSaucer(ctx, sx, sy, { s: 2.5, rot: sr, lx: -0.6 });
        // tea slopped on the first spasm (drops on ballistic arcs) and the puddle on the saucer
        const d1 = t - A2.sp1; if (d1 > 0.02 && d1 < 0.6) { for (let k = 0; k < 12; k++) { const r = rngFrom(k + 90), vx = (r() - 0.6) * 420, vy = -260 - r() * 380, px = H.cx - 120 + vx * d1, py = H.cy - 250 + vy * d1 + 0.5 * 5000 * d1 * d1; if (py > sy + 10 && px > sx - 300 && px < sx + 300) continue; ctx.fillStyle = 'rgba(90,40,14,0.9)'; ellipse(ctx, px, py, 6 + r() * 5, 8 + r() * 7); ctx.fill(); ctx.fillStyle = 'rgba(255,200,150,0.5)'; ellipse(ctx, px - 2, py - 3, 2.5, 2.5); ctx.fill(); } }
        if (d1 > 0.05) { ctx.fillStyle = 'rgba(70,30,10,0.7)'; ellipse(ctx, sx - 60, sy - 6, 90 * clamp(d1 / 0.25), 12 * clamp(d1 / 0.25)); ctx.fill(); }
        // the cup
        mhCup(ctx, cx, cy, { s: A2_CS, rot: cr, tea, slosh: clamp(H.trR.wrist * 4 + H.s1 * 0.9 + (held ? 0 : 0.8), -1, 1), t, lx: -0.6, steam: held ? 0.35 : 0 });
        // tea pouring out of the mouth as it tips and trailing as it falls. Drawn in the cup's current frame (a clean arc that
        // leaves the low lip, out of the mouth and down under gravity) so it never lies along the cup; drops break off the tail
        if (!held && t < 3.56) {
            const lipX = -60, lipY = -104, cs = Math.cos(cr), sn = Math.sin(cr);
            const rim = [cx + (cs * lipX - sn * lipY) * A2_CS, cy + (sn * lipX + cs * lipY) * A2_CS];
            const ox = sn * 0.75 - cs * 0.66, oy = -cs * 0.75 - sn * 0.66;                       // out of the mouth, over the lip
            const flow = smooth(span(t, A2.rel, A2.rel + 0.04)) * (1 - smooth(span(t, 3.40, 3.56)));
            const len = 0.05 + 0.14 * smooth(span(t, A2.rel, A2.rel + 0.08)), pts = [];
            for (let k = 0; k <= 24; k++) { const d = len * k / 24; pts.push([rim[0] + ox * 420 * d + 380 * d, rim[1] + oy * 420 * d + 0.5 * 14000 * d * d - (fallY > 0 ? 900 * d : 0), d]); }
            ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
            for (const [lw, c_] of [[30, 'rgba(70,30,10,0.95)'], [14, 'rgba(150,72,26,0.9)'], [3, 'rgba(255,200,140,0.5)']]) {
                for (let k = 1; k < pts.length; k++) { const w = lw * flow * (1 - 0.65 * k / pts.length); if (w < 0.6) continue;
                    ctx.strokeStyle = c_; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(pts[k - 1][0], pts[k - 1][1]); ctx.lineTo(pts[k][0], pts[k][1]); ctx.stroke(); } }
            const end = pts[pts.length - 1];
            for (let k = 0; k < 9; k++) { const r = rngFrom(k + 300), ph = (t * 6 + r()) % 1, x = end[0] + (r() - 0.5) * 50 + ph * 40, y = end[1] + ph * 220; const rr = (5 + r() * 6) * flow;
                if (rr < 1) continue; ctx.fillStyle = 'rgba(96,44,14,0.92)'; ellipse(ctx, x, y, rr, rr * 1.5); ctx.fill(); }
            ctx.restore();
        }
        // the right hand: curled round the handle (the handle runs through the fist); the fingers spring open on the spasm
        const gcr = held ? cr : R0.cr, gcx = held ? cx : R0.cx, gcy = held ? cy : R0.cy;
        const gp = [gcx + (Math.cos(gcr) * A2_GRIP[0] - Math.sin(gcr) * A2_GRIP[1]) * A2_CS, gcy + (Math.sin(gcr) * A2_GRIP[0] + Math.cos(gcr) * A2_GRIP[1]) * A2_CS];
        const hs = 2.05, ha = Math.PI + gcr * 0.8 + H.trR.wrist * 1.4 - 0.12 * open, off = MH_ROT(ha, 150 * hs, 35 * hs);
        const pull = open * 70 + (held ? 0 : Math.min(1, (t - A2.rel) / 0.15) * 50);
        const wx = gp[0] - off[0] + pull, wy = gp[1] - off[1] - open * 20;
        const squeeze = 0.12 * H.fight;
        MH_ARM(ctx, wx, wy, ha, 430, S);
        b5Hand(ctx, { x: wx, y: wy, ang: ha, s: hs, flip: false, skin: S, curl: [1.32, 1.42, 1.46, 1.38].map((c, i) => lerp(c + squeeze, 0.25 + i * 0.04, open) + H.trR.fingers[i] * 1.6), tcurl: lerp(0.7, 0.1, open) + H.trR.fingers[4], tang: lerp(-0.22, 0.75, open), spread: 0.02 + 0.25 * open });
    });
    bd2Light(ctx, '#3a3656', [{ x: 200, y: 1150 - camY * 0.9, r: 1700, c: '#ffc070', k: 1.0 }, { x: 980, y: 200 - camY * 0.5, r: 900, c: '#a9bcff', k: 0.35 }]);
}, { post: { grade: 'rgba(40,40,90,0.2)', vig: 0.95 } });
function a2CupAt(t, R0) {   // the cup's pose during the tip (pure function), used by the fall and the pour
    const tipQ = easeIn(span(t, A2.rel, A2.tipEnd), 1.8), cr = R0.cr - 1.05 * tipQ;
    const piv = [R0.cx + Math.cos(R0.cr) * -34 * A2_CS - Math.sin(R0.cr) * -4 * A2_CS - 60 * tipQ, R0.cy + Math.sin(R0.cr) * -34 * A2_CS + Math.cos(R0.cr) * -4 * A2_CS + 30 * tipQ];
    let cx = piv[0] - (Math.cos(cr) * -34 - Math.sin(cr) * -4) * A2_CS, cy = piv[1] - (Math.sin(cr) * -34 + Math.cos(cr) * -4) * A2_CS, r = cr;
    if (t > A2.tipEnd) { const d = t - A2.tipEnd, p = a2CupAt(A2.tipEnd, R0); cx = p.cx - 420 * d; cy = p.cy + 0.5 * A2.g * d * d + 260 * d; r = p.cr - 7.5 * d; }
    return { cx, cy, cr: r };
}
// ---------------------------------------------------------------- A3 · the floor: the shatter (3.636 – 4.545)
shot(MH_B(3), 4.545, (ctx, lt, t) => {
    const cam = { x: Math.sin(t * 0.7) * 4, y: -10 * easeOut(clamp(lt / 0.9), 2), z: 1.0 + 0.03 * lt + 0.02 * Math.exp(-lt / 0.1), r: -0.02 };
    const imp = A2.hit, sk = shake(t, 10 * Math.exp(-(t - imp) / 0.08), 3);
    cam.x += sk.x; cam.y += sk.y;
    // back: the wall's wainscot and the bench legs, his chair and boots out of focus, the lamp's glow above
    soft(ctx, 'a3bg', 6, c => layer(c, cam, 0.6, () => {
        c.fillStyle = '#140c08'; c.fillRect(-600, -600, 2300, 2400); mhPanel(c, -600, 300, 2300, 600, '#2a1810');
        c.fillStyle = '#1a0e08'; c.fillRect(120, 200, 60, 760); c.fillRect(880, 200, 60, 760); c.fillStyle = '#2a1a10'; c.fillRect(-200, 120, 1500, 90);
        // his boots and trouser legs (planted, a heel tapping with the tremor)
        const tap = Math.max(0, Math.sin(t * 9)) * 8;
        for (const [bx, k] of [[640, 0], [800, 1]]) { c.fillStyle = '#2a201c'; c.fillRect(bx - 50, -400, 100, 1150 - (k ? tap : 0)); c.fillStyle = '#120a06'; c.beginPath(); c.roundRect(bx - 60, 720 - (k ? tap : 0), 170, 80, 26); c.fill(); }
        glow(c, 200, 40, 500, '#ffb060', 0.35);
    }));
    // the floorboards in perspective (sharp near the impact)
    layer(ctx, cam, 1, () => {
        const y0 = 1060; ctx.fillStyle = lg(ctx, 0, y0, 0, 1920, [[0, '#2a1a10'], [1, '#5a3a22']]); ctx.fillRect(-400, y0, 1900, 1100);
        ctx.strokeStyle = 'rgba(10,5,2,0.6)'; ctx.lineWidth = 3; for (let k = -16; k <= 16; k++) { ctx.beginPath(); ctx.moveTo(540 + k * 60, y0); ctx.lineTo(540 + k * 260, 1960); ctx.stroke(); }
        ttGrime(ctx, -400, y0, 1900, 900, 0.5, 6);
        ttPool(ctx, 520, 1200, 1000, 260, '#ffb060', 0.6);
        // V4: the contact (2 frames: the cup lands on its rim and starts to burst), then the shatter, larger and closer
        const dd = t - imp;
        if (dd < 0.034) { ctx.save(); ctx.translate(520, 1170); ctx.scale(1 + dd * 6, 1 - dd * 8); mhCup(ctx, 0, -70, { s: 2.6, rot: Math.PI * 0.92, tea: 0, t, lx: -0.6 }); ctx.restore(); }
        else mhShatter(ctx, 520, 1200, t, imp + 0.03, { s: 2.9, seed: 1941, n: 22 });
        // the crown of tea thrown up at the impact (a thin sheet that rises, opens and breaks into drops)
        if (dd > 0 && dd < 0.5) { const q = dd / 0.5, hgt = 260 * Math.sin(Math.PI * Math.min(1, dd / 0.32)), wdt = 120 + 420 * Math.sqrt(q);
            ctx.save(); ctx.globalAlpha = 0.85 * (1 - q); ctx.fillStyle = 'rgba(110,52,18,0.85)'; ctx.beginPath(); ctx.moveTo(520 - wdt, 1200); ctx.quadraticCurveTo(520 - wdt * 0.8, 1200 - hgt, 520 - wdt * 0.55, 1200 - hgt * 0.9);
            ctx.lineTo(520 - wdt * 0.45, 1200 - 20); ctx.lineTo(520 + wdt * 0.45, 1200 - 20); ctx.lineTo(520 + wdt * 0.55, 1200 - hgt * 0.9); ctx.quadraticCurveTo(520 + wdt * 0.8, 1200 - hgt, 520 + wdt, 1200); ctx.closePath(); ctx.fill();
            ctx.strokeStyle = 'rgba(255,200,140,0.5)'; ctx.lineWidth = 3; ctx.stroke(); ctx.restore(); }
    });
    // his hand hanging above, trembling, out of focus (foreground, top right)
    soft(ctx, 'a3fg', 5, c => layer(c, cam, 1.3, () => { const tr = mhTremor(t, 1.1, 0.5, 41);
        b5Sleeve(c, 1300, -300, 880, 160, 120, 96, '#e8e0d0', '#f2ece0', 1);
        b5Hand(c, { x: 860, y: 190, ang: 1.9 + tr.wrist * 1.4, s: 2.3, skin: MH_SKIN.hatterSick, curl: [0.4, 0.35, 0.3, 0.25].map((q, i) => q + tr.fingers[i] * 2), tcurl: 0.2, tang: 0.5, spread: 0.2 }); }));
    bd2Light(ctx, '#262238', [{ x: 200, y: 900, r: 1500, c: '#ffb060', k: 0.95 }, { x: 1000, y: 600, r: 800, c: '#a9bcff', k: 0.2 }]);
    bd2Haze(ctx, 900, 1400, '#ffb060', 0.06);
}, { post: { grade: 'rgba(60,30,40,0.2)', vig: 1.0 } });
// ---------------------------------------------------------------- A4 · MEMORY: Main Street (4.545 – 6.364)
// the townspeople: [seed, row y, scale, x at shot start, dir, speed, phase]
const A4_PEOPLE = [[31, 1560, 0.6, 120, 1, 0.9, 0.1], [32, 1560, 0.58, 980, -1, 0.85, 0.4], [33, 1575, 0.6, 520, 1, 0.8, 0.7], [34, 1560, 0.57, 760, -1, 1.0, 0.2],
    [36, 1900, 0.92, 1260, -1, 0.95, 0.15], [37, 1570, 0.55, -60, 1, 0.9, 0.85]];
shot(4.545, MH_B(4) + MH_BAR, (ctx, lt, t, dur) => {
    const u = easeInOut(clamp(lt / 1.6), 2.2);
    const cam = { x: lerp(60, -10, u), y: lerp(-1200, 40, u), z: lerp(1.0, 1.08, u), r: 0 };
    mhStreet(ctx, t, cam, {});
    const Lt = MH_LT_DAY;
    layer(ctx, cam, 1, () => {
        const row = (y0, y1) => A4_PEOPLE.filter(p => p[1] >= y0 && p[1] < y1).forEach(([sd, y, s, x0, dir, sp, ph]) => {
            const P = mhTownsperson(sd, { adult: true }), tt = lt + ph * 2, x = x0 + dir * ttWalkDist(tt, { cad: sp }) * s;
            ttFigure(ctx, x, y, s, P, ttWalkPose(tt, { dir, cad: sp, turn: 0.35 }), Lt, t + sd);
            contactShadow(ctx, x + 20, y + 2, 120 * s, 0.35); });
        // people who are not walking: two men talking by the apothecary (each gestures on his own rhythm), a woman with a
        // basket looking in the window, a boy sweeping the boardwalk in front of the saddlery
        { const talk = (sd, x, dir, ph, s) => { const P = mhTownsperson(sd, { adult: true }), g = Math.max(0, Math.sin(t * 2.6 + ph)) * (0.5 + 0.5 * Math.sin(t * 0.9 + ph * 2));
              ttFigure(ctx, x, 1560, s, P, ttIdlePose(t + ph, { seed: sd, dir, turn: 0.5, handN: [70 + 40 * g, 200 - 120 * g], ex: Object.assign({}, TT_EX.neutral || {}, { smile: 0.3 + 0.3 * g, mouth: 0.25 * g, lookX: -0.4 * dir }) }), Lt, t + sd); contactShadow(ctx, x + 10, 1562, 110 * s, 0.35); };
          talk(41, 10, 1, 0.3, 0.58); talk(42, 120, -1, 2.1, 0.6);
          { const P = mhTownsperson(43, { adult: true, sex: 'f' }), bob = Math.sin(t * 1.3) * 0.5; ttFigure(ctx, 1070, 1556, 0.57, P, ttIdlePose(t + 4, { seed: 43, dir: -1, turn: 0.75, handN: [60, 230], ex: Object.assign({}, TT_EX.neutral || {}, { yaw: 0.5, lookX: 0.5 + 0.2 * bob }) }), Lt, t + 43); contactShadow(ctx, 1080, 1558, 110 * 0.57, 0.35); }
          { const P = mhTownsperson(44, { adult: false, sex: 'm' }), sw = Math.sin(t * 5.2), x = 860 + Math.sin(t * 0.6) * 20, s = 0.44;
            const pose = ttIdlePose(t + 7, { seed: 44, dir: 1, turn: 0.4, handN: [90 + 60 * sw, 330], handF: [20 + 50 * sw, 260], ex: Object.assign({}, TT_EX.neutral || {}, { lookY: 0.5 }) }); pose.lean = 0.18;
            ttFigure(ctx, x, 1566, s, P, pose, Lt, t + 44); ctx.strokeStyle = '#5a3a20'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x + (40 + 30 * sw) * s * 2.2, 1566 - 560 * s); ctx.lineTo(x + (130 + 60 * sw) * s * 2.2, 1562); ctx.stroke();
            ctx.fillStyle = '#a88a50'; ctx.beginPath(); ctx.ellipse(x + (130 + 60 * sw) * s * 2.2, 1556, 22, 8, 0.3 * sw, 0, TAU); ctx.fill(); contactShadow(ctx, x, 1568, 90 * s, 0.35);
            for (let k = 0; k < 6; k++) { const r = rngFrom(k + 500), ph = (t * 1.5 + r()) % 1; ctx.fillStyle = `rgba(220,190,150,${0.35 * (1 - ph)})`; ellipse(ctx, x + 160 + r() * 80 + ph * 60, 1556 - ph * 50, 10 + ph * 26, 6 + ph * 14); ctx.fill(); } } }
        row(0, 1700);
        // the hatter himself (young, healthy; top hat; a round hatbox under his arm) walks to his door and turns
        { const s = 0.62, x0 = 1150, stopT = 1.45, wl = Math.min(lt, stopT), x = x0 - ttWalkDist(wl, { cad: 0.95 }) * s, turn = smooth(span(lt, stopT, stopT + 0.3));
          const pose = lt < stopT ? ttWalkPose(lt, { dir: -1, turn: 0.35, ex: TT_EX.proud, handN: [60, 260] }) : ttIdlePose(lt, { dir: -1, turn: lerp(0.35, 0.6, turn), ex: Object.assign({}, TT_EX.proud, { yaw: -0.3 * turn, lookX: -0.3 * turn }), handN: [60, 260] });
          pose.hold = (c, hN) => { c.save(); c.translate(hN[0] + 10, hN[1] - 30); c.fillStyle = lg(c, -70, 0, 70, 0, [[0, '#6a1a22'], [0.5, '#b83a3a'], [1, '#5a1a1a']]); c.beginPath(); c.roundRect(-80, -70, 160, 110, 14); c.fill(); c.fillStyle = '#e8d8b0'; c.fillRect(-80, -50, 160, 12); c.strokeStyle = '#2a0a0a'; c.lineWidth = 3; c.strokeRect(-80, -70, 160, 110); c.restore(); };
          ttFigure(ctx, x, 1575, s, Object.assign({}, MH_H1, { topHat: true, outfit: 'hatter', colors: Object.assign({}, MH_HATTER_COL, { apron: null, noApron: true }) }), pose, Lt, t);
          contactShadow(ctx, x + 20, 1577, 120 * s, 0.4); }
        // the carriage crossing in front of the shop (mid street)
        { const d = (lt + 0.3) * 520, cx = -700 + d; mhCarriage(ctx, cx, 1820, 1.1, d, t); mhHorse(ctx, cx + 460, 1820, 1.1, lt * 1.6, t); contactShadow(ctx, cx + 100, 1822, 600, 0.35); }
        row(1700, 3000);
    });
    // the low sun: warm light, long haze, dust in the air
    bd2Light(ctx, '#c8a090', [{ x: -100, y: 500, r: 1900, c: '#ffe8c0', k: 0.62 }, { x: 900, y: 1500, r: 900, c: '#ffd0a0', k: 0.2 }]);
    bd2Haze(ctx, 1100, 1700, '#ffd8a0', 0.06); ttMotes(ctx, t, 0, 600, 1080, 1200, 50, '#ffe8c0', 0.5, 9);
    ctx.save(); ctx.globalCompositeOperation = 'screen'; glow(ctx, 0, 300, 700, '#ffcf90', 0.18); ctx.restore();
}, { post: { grade: 'rgba(120,70,30,0.22)', vig: 0.75 } });
