// ============================================================================
// Figures: a rigged, lit 2D character system (nuns, abbess, novice, priests,
// Urbain Grandier, judges, guards) + crowd silhouettes.
// Local space: origin at waist-bottom centre, y up is negative. Bust ~ 470u tall.
// ============================================================================
'use strict';

const PAL = {
    habit: '#16131b', habitLit: '#3a3442', ivory: '#ece3d0', ivoryShade: '#a9a8b4',
    skin: '#ecd2bb', skinShade: '#b98f7f', lip: '#a65a60', brow: '#4b3428', iris: '#3b2417',
    gold: '#e3b25c', red: '#6e1520', redLit: '#a8323c', steel: '#8d96a3', hair: '#2a1b14',
    candle: '#ffcf86', moon: '#b9c8ec',
};

// default pose
function pose(o = {}) {
    return Object.assign({
        type: 'nun', lean: 0, arch: 0, tilt: 0, turn: 0, lift: 1, eyes: 'open', lookX: 0, lookY: 0,
        glow: 0, mouth: 0, smile: 0, brow: 0, arms: 'pray', tremble: 0, sway: 0, full: false,
        light: { x: -0.6, warm: '#ffc27a', rim: '#ffcf8a', k: 1, cool: '#0b1230' }, sil: null, seed: 1, t: 0,
        blink: 0, veilWind: 0, hairWind: 0,
    }, o);
}

// shaded fill: linear gradient across the part's bbox along light direction
function shadeFill(ctx, base, P, x0, y0, x1, y1, amt = 1) {
    if (P.sil) return P.sil;
    const L = P.light, d = L.x >= 0 ? 1 : -1;
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, hw = (x1 - x0) / 2;
    const g = ctx.createLinearGradient(cx - d * hw, cy - (y1 - y0) * 0.25, cx + d * hw, cy + (y1 - y0) * 0.15);
    const b = hex2rgb(base);
    const lit = mix(b, hex2rgb(L.warm), 0.22 * L.k * amt);
    const dark = mix(b, hex2rgb(L.cool || '#0b1230'), 0.45 * amt);
    g.addColorStop(0, rgba(dark, 1)); g.addColorStop(0.55, rgba(b, 1)); g.addColorStop(1, rgba(lit, 1));
    return g;
}
// draw a part with a rim highlight on the light side
function part(ctx, P, pathFn, fill, rimAmt = 1) {
    const L = P.light;
    if (rimAmt > 0 && L.k > 0) {
        ctx.save(); ctx.translate(L.x * 3.2 * rimAmt, -1.6 * rimAmt);
        pathFn(); ctx.fillStyle = col(L.rim, clamp(0.62 * L.k * rimAmt)); ctx.fill(); ctx.restore();
    }
    pathFn(); ctx.fillStyle = fill; ctx.fill();
}

// two-bone IK: returns elbow
function ik(sx, sy, hx, hy, l1, l2, bendSign) {
    let dx = hx - sx, dy = hy - sy, d = Math.hypot(dx, dy);
    const maxd = l1 + l2 - 0.01; if (d > maxd) { hx = sx + dx / d * maxd; hy = sy + dy / d * maxd; dx = hx - sx; dy = hy - sy; d = maxd; }
    const a = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1));
    const base = Math.atan2(dy, dx);
    const ang = base + a * bendSign;
    return [sx + Math.cos(ang) * l1, sy + Math.sin(ang) * l1, hx, hy];
}

function sleeve(ctx, P, sx, sy, ex, ey, wx, wy, color) {
    const pts = [[sx, sy, 60], [ex, ey, 56], [wx, wy, 74]];
    const nrm = (ax, ay, bx, by) => { const l = Math.hypot(bx - ax, by - ay) || 1; return [-(by - ay) / l, (bx - ax) / l]; };
    const n0 = nrm(sx, sy, ex, ey), n2 = nrm(ex, ey, wx, wy);
    const n1 = [(n0[0] + n2[0]) / 2, (n0[1] + n2[1]) / 2];
    const N = [n0, n1, n2];
    const path = () => {
        ctx.beginPath();
        ctx.moveTo(pts[0][0] + N[0][0] * pts[0][2] / 2, pts[0][1] + N[0][1] * pts[0][2] / 2);
        ctx.quadraticCurveTo(pts[1][0] + N[1][0] * pts[1][2] / 2, pts[1][1] + N[1][1] * pts[1][2] / 2, pts[2][0] + N[2][0] * pts[2][2] / 2, pts[2][1] + N[2][1] * pts[2][2] / 2);
        ctx.lineTo(pts[2][0] - N[2][0] * pts[2][2] / 2, pts[2][1] - N[2][1] * pts[2][2] / 2);
        ctx.quadraticCurveTo(pts[1][0] - N[1][0] * pts[1][2] / 2, pts[1][1] - N[1][1] * pts[1][2] / 2, pts[0][0] - N[0][0] * pts[0][2] / 2, pts[0][1] - N[0][1] * pts[0][2] / 2);
        ctx.closePath();
    };
    part(ctx, P, path, shadeFill(ctx, color, P, Math.min(sx, wx) - 40, Math.min(sy, wy) - 40, Math.max(sx, wx) + 40, Math.max(sy, wy) + 40), 0.8);
    // fold line
    if (!P.sil) {
        ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(sx, sy + 10); ctx.quadraticCurveTo(ex, ey, (ex + wx) / 2, (ey + wy) / 2); ctx.stroke();
    }
    // cuff opening
    const ang = Math.atan2(wy - ey, wx - ex);
    ctx.save(); ctx.translate(wx, wy); ctx.rotate(ang);
    ellipse(ctx, 0, 0, 9, 36); ctx.fillStyle = P.sil || '#07060a'; ctx.fill();
    if (!P.sil) { ctx.strokeStyle = col(P.light.rim, 0.35 * P.light.k); ctx.lineWidth = 2; ctx.stroke(); }
    ctx.restore();
    return ang;
}

function skinFill(ctx, P, x, y, r) {
    if (P.sil) return P.sil;
    const g = ctx.createRadialGradient(x + P.light.x * r * 0.6, y - r * 0.4, r * 0.1, x, y, r * 1.3);
    g.addColorStop(0, col(mix(PAL.skin, P.light.warm, 0.18 * P.light.k)));
    g.addColorStop(0.6, PAL.skin); g.addColorStop(1, col(mix(PAL.skinShade, P.light.cool || '#0b1230', 0.25)));
    return g;
}

function hand(ctx, P, x, y, ang, style, t, seed) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
    const fill = skinFill(ctx, P, 14, 0, 30);
    ctx.fillStyle = fill; ctx.strokeStyle = fill; ctx.lineCap = 'round';
    ellipse(ctx, 14, 0, 17, 14); ctx.fill();
    if (style === 'open' || style === 'claw') {
        const curl = style === 'claw' ? 0.9 : 0.1 + 0.1 * Math.sin(t * 3 + seed);
        ctx.lineWidth = 7.5;
        [-0.42, -0.14, 0.14, 0.42].forEach((a, i) => {
            const L = [30, 35, 34, 27][i];
            ctx.beginPath(); ctx.moveTo(24, a * 22);
            const mx = 24 + Math.cos(a) * L * 0.55, my = a * 22 + Math.sin(a) * L * 0.55;
            ctx.quadraticCurveTo(mx, my, mx + Math.cos(a + curl) * L * 0.5, my + Math.sin(a + curl) * L * 0.5); ctx.stroke();
        });
        ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(10, 12); ctx.quadraticCurveTo(22, 26, 30, 30); ctx.stroke();
    } else if (style === 'point') {
        ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(24, -4); ctx.lineTo(62, -6); ctx.stroke();
        ellipse(ctx, 26, 5, 10, 9); ctx.fill();
    } else if (style === 'fist') {
        ellipse(ctx, 22, 2, 14, 13); ctx.fill();
    } else if (style === 'cross') { // holds a crucifix
        ellipse(ctx, 22, 2, 14, 13); ctx.fill();
    }
    ctx.restore();
}

function prayHands(ctx, P, x, y, t) {
    const tr = P.tremble;
    const jx = tr * noise1(t * 38, P.seed) * 5, jy = tr * noise1(t * 41, P.seed + 2) * 4;
    ctx.save(); ctx.translate(x + jx, y + jy); ctx.rotate(tr * noise1(t * 30, P.seed + 5) * 0.06);
    const path = () => {
        ctx.beginPath(); ctx.moveTo(0, -70);
        ctx.bezierCurveTo(14, -58, 22, -26, 22, 2); ctx.quadraticCurveTo(20, 18, 8, 22);
        ctx.lineTo(-8, 22); ctx.quadraticCurveTo(-20, 18, -22, 2); ctx.bezierCurveTo(-22, -26, -14, -58, 0, -70); ctx.closePath();
    };
    part(ctx, P, path, skinFill(ctx, P, 0, -20, 50), 0.6);
    if (!P.sil) {
        ctx.strokeStyle = 'rgba(120,70,60,0.5)'; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(0, -66); ctx.lineTo(0, 18); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-6, -40); ctx.quadraticCurveTo(-12, -38, -14, -30); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-14, 4); ctx.quadraticCurveTo(-4, -6, -2, -22); ctx.stroke(); // thumb
    }
    ctx.restore();
}

// ------------------------------------------------------------------ eyes / face
function eye(ctx, P, x, y, w, side, t) {
    const st = P.eyes;
    let open = st === 'closed' ? 0 : st === 'down' ? 0.45 : st === 'wide' ? 1.35 : st === 'possessed' ? 1.2 : 1;
    open *= 1 - P.blink;
    const h = 8.2 * open;
    ctx.save(); ctx.translate(x, y);
    const lidCol = P.sil ? P.sil : '#2a1812';
    if (open < 0.08) {
        ctx.strokeStyle = lidCol; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(-w, -1); ctx.quadraticCurveTo(0, 5, w, -1 - side * 1.5); ctx.stroke();
        ctx.lineWidth = 1.3;
        for (let i = -1; i <= 1; i++) { const lx = i * w * 0.45 + side * 2; ctx.beginPath(); ctx.moveTo(lx, 2.6); ctx.lineTo(lx + side * 1.5, 6); ctx.stroke(); }
        ctx.restore(); return;
    }
    // almond
    const alm = () => { ctx.beginPath(); ctx.moveTo(-w, 0); ctx.quadraticCurveTo(-w * 0.2, -h * 1.5, w, -1.5 * side * 0.6); ctx.quadraticCurveTo(w * 0.1, h * 1.1, -w, 0); ctx.closePath(); };
    alm(); ctx.fillStyle = P.sil ? P.sil : (st === 'possessed' ? '#f7efe0' : '#f1e8de'); ctx.fill();
    ctx.save(); alm(); ctx.clip();
    const ir = st === 'possessed' ? 4.4 : 6.4;
    const ix = P.lookX * w * 0.45, iy = (st === 'down' ? 3 : 0) + P.lookY * 3 + (st === 'possessed' ? -1 : 0);
    if (!P.sil) {
        ctx.fillStyle = st === 'possessed' ? '#b49a6a' : PAL.iris; ellipse(ctx, ix, iy, ir, ir); ctx.fill();
        ctx.fillStyle = '#0d0706'; ellipse(ctx, ix, iy, st === 'possessed' ? 1.4 : 2.8, st === 'possessed' ? 1.4 : 2.8); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.9)'; ellipse(ctx, ix - 2, iy - 2.4, 1.6, 1.6); ctx.fill();
        // lid shadow
        ctx.fillStyle = 'rgba(60,30,30,0.28)'; ctx.fillRect(-w, -h * 2, w * 2, h * 0.9 + (st === 'down' ? h * 0.8 : 0));
        if (st === 'down') { ctx.fillStyle = col(PAL.skin); ctx.fillRect(-w, -h * 2, w * 2, h * 1.25); }
    }
    ctx.restore();
    // upper lid line + wing
    ctx.strokeStyle = lidCol; ctx.lineCap = 'round'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-w - 1, 0.5);
    ctx.quadraticCurveTo(-w * 0.2, -h * 1.5 - (st === 'down' ? -h * 0.9 : 0), w + 2, -1.5 * side * 0.6 - 1); ctx.stroke();
    ctx.lineWidth = 1.2; ctx.strokeStyle = P.sil ? P.sil : 'rgba(90,50,40,0.45)';
    ctx.beginPath(); ctx.moveTo(-w * 0.7, h * 0.55); ctx.quadraticCurveTo(0, h * 1.0, w * 0.8, h * 0.3); ctx.stroke();
    ctx.restore();
    if (P.glow > 0 && !P.sil) glow(ctx, x, y, 30 + 20 * P.glow, '#f0c070', 0.35 * P.glow);
}

function face(ctx, P, t, male) {
    const bow = 1 - P.lift;
    const fx = P.turn * 15, fy = -78 + bow * 12;
    const rx = male ? 48 : 46, ry = male ? 61 : 59;
    // face
    const fpath = () => {
        ctx.beginPath();
        ctx.moveTo(fx - rx, fy - 8);
        ctx.bezierCurveTo(fx - rx, fy - ry * 1.05, fx + rx, fy - ry * 1.05, fx + rx, fy - 8);
        ctx.bezierCurveTo(fx + rx, fy + ry * (male ? 0.62 : 0.5), fx + rx * (male ? 0.42 : 0.3), fy + ry * 0.98, fx, fy + ry);
        ctx.bezierCurveTo(fx - rx * (male ? 0.42 : 0.3), fy + ry * 0.98, fx - rx, fy + ry * (male ? 0.62 : 0.5), fx - rx, fy - 8);
        ctx.closePath();
    };
    part(ctx, P, fpath, skinFill(ctx, P, fx, fy, rx * 1.1), 0.4);
    if (P.sil) return;
    // side shading on far side of turn
    ctx.save(); fpath(); ctx.clip();
    const sg = ctx.createLinearGradient(fx - rx, 0, fx + rx, 0);
    const shadeLeft = P.light.x > 0;
    sg.addColorStop(shadeLeft ? 0 : 1, 'rgba(70,40,60,0.38)'); sg.addColorStop(0.5, 'rgba(70,40,60,0)');
    ctx.fillStyle = sg; ctx.fillRect(fx - rx, fy - ry, rx * 2, ry * 2);
    ctx.restore();
    const ey = fy - 4 + bow * 4;
    const sep = 20;
    const wl = 13.5 * (1 + P.turn * 0.18), wr = 13.5 * (1 - P.turn * 0.18);
    // brows
    ctx.strokeStyle = male ? '#2c1d16' : PAL.brow; ctx.lineCap = 'round'; ctx.lineWidth = male ? 4 : 2.4;
    const br = P.brow * 6;
    [[-1, wl], [1, wr]].forEach(([s, w]) => {
        const bx = fx + s * sep;
        ctx.beginPath(); ctx.moveTo(bx - s * w * 0.9 * -1 - s * w * 1.8 + s * w * 0.9, ey - 15 - br * 1.3);
        ctx.moveTo(bx - s * w * 0.8, ey - 15 - br * 1.4 + (male ? 1 : 0));
        ctx.quadraticCurveTo(bx + s * w * 0.1, ey - 21 - br * 0.6, bx + s * w * 1.05, ey - 16 - br * 0.2 + (P.eyes === 'possessed' ? -2 : 0));
        ctx.stroke();
    });
    eye(ctx, P, fx - sep, ey, wl, -1, t);
    eye(ctx, P, fx + sep, ey, wr, 1, t);
    // nose
    ctx.strokeStyle = 'rgba(140,85,70,0.55)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(fx + P.turn * 6 + 2, ey + 6); ctx.quadraticCurveTo(fx + P.turn * 10 + 6, ey + 22, fx + P.turn * 8, ey + 27); ctx.stroke();
    ctx.fillStyle = 'rgba(140,80,70,0.22)'; ellipse(ctx, fx + P.turn * 8, ey + 29, 7, 2.5); ctx.fill();
    // cheeks
    if (!male) { glow(ctx, fx - 26 + P.turn * 6, ey + 20, 16, '#e08a8a', 0.16, 'source-over'); glow(ctx, fx + 26 + P.turn * 6, ey + 20, 16, '#e08a8a', 0.16, 'source-over'); }
    // mouth
    const my = ey + 43, mw = (male ? 15 : 12.5) * (1 + P.mouth * 0.25) * (1 + P.smile * 0.15), mx = fx + P.turn * 9;
    const sm = P.smile * 4;
    if (P.mouth > 0.05) {
        ctx.fillStyle = '#2a0f12';
        ctx.beginPath(); ctx.moveTo(mx - mw, my - sm * 0.5);
        ctx.quadraticCurveTo(mx, my - 3 - P.mouth * 2, mx + mw, my - sm * 0.5);
        ctx.quadraticCurveTo(mx, my + 4 + P.mouth * 13, mx - mw, my - sm * 0.5); ctx.fill();
        ctx.strokeStyle = PAL.lip; ctx.lineWidth = 2.5; ctx.stroke();
    } else {
        ctx.fillStyle = male ? '#9a6560' : PAL.lip;
        ctx.beginPath(); ctx.moveTo(mx - mw, my - sm);
        ctx.quadraticCurveTo(mx - mw * 0.4, my - 5, mx, my - 3); ctx.quadraticCurveTo(mx + mw * 0.4, my - 5, mx + mw, my - sm);
        ctx.quadraticCurveTo(mx, my + 6.5, mx - mw, my - sm); ctx.fill();
        ctx.strokeStyle = 'rgba(70,20,25,0.75)'; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(mx - mw, my - sm); ctx.quadraticCurveTo(mx, my + 0.5 - sm * 0.3, mx + mw, my - sm); ctx.stroke();
    }
    if (male && P.beard) {
        // moustache + goatee (Grandier)
        ctx.fillStyle = PAL.hair;
        ctx.beginPath(); ctx.moveTo(mx - mw - 6, my - 2); ctx.quadraticCurveTo(mx - 6, my - 13, mx, my - 8); ctx.quadraticCurveTo(mx + 6, my - 13, mx + mw + 6, my - 2);
        ctx.quadraticCurveTo(mx + 6, my - 6, mx, my - 5); ctx.quadraticCurveTo(mx - 6, my - 6, mx - mw - 6, my - 2); ctx.fill();
        ctx.beginPath(); ctx.moveTo(mx - 7, my + 9); ctx.quadraticCurveTo(mx, my + 34, mx + 7, my + 9); ctx.quadraticCurveTo(mx, my + 13, mx - 7, my + 9); ctx.fill();
    }
}

// ------------------------------------------------------------------ main figure
function drawFigure(ctx, x, y, s, P) {
    const t = P.t, sw = P.sway, female = ['nun', 'abbess', 'novice', 'woman'].includes(P.type);
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    if (P.flip) ctx.scale(-1, 1);
    ctx.rotate(P.lean);
    const habit = P.type === 'judge' ? PAL.red : P.type === 'man' ? '#3b2a1f' : P.type === 'woman' ? '#3e2226' : PAL.habit;
    const veilCol = P.type === 'novice' ? '#e4dccb' : P.type === 'woman' ? '#cdbfa6' : PAL.habit;

    // ---- lower robe (kneeling bell) in body space
    if (P.full) {
        const hem = i => 330 + Math.sin(sw * 1.3 + i) * 6;
        const path = () => {
            ctx.beginPath(); ctx.moveTo(-150, -70);
            ctx.bezierCurveTo(-190, 60, -235 + Math.sin(sw) * 6, 220, -240, hem(0));
            for (let i = 1; i <= 6; i++) ctx.quadraticCurveTo(-240 + (i - .5) * 80, hem(i) + 14, -240 + i * 80, hem(i));
            ctx.bezierCurveTo(235 + Math.sin(sw + 1) * 6, 220, 190, 60, 150, -70); ctx.closePath();
        };
        part(ctx, P, path, shadeFill(ctx, habit, P, -240, -70, 240, 330));
        if (!P.sil) {
            ctx.strokeStyle = 'rgba(0,0,0,0.45)'; ctx.lineWidth = 5;
            for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(i * 40, 0); ctx.quadraticCurveTo(i * 62 + Math.sin(sw + i) * 8, 170, i * 88, 320); ctx.stroke(); }
        }
    }
    // ---- upper body (arched about waist)
    ctx.translate(0, -40); ctx.rotate(P.arch); ctx.translate(0, 40);
    const tr = P.tremble;
    // back drape of veil / hair behind shoulders
    if (female) {
        const wv = P.veilWind;
        const path = () => {
            ctx.beginPath(); ctx.moveTo(-120, -300);
            ctx.bezierCurveTo(-160 - wv * 20, -230, -172 - wv * 40 + Math.sin(sw) * 5, -120, -166 - wv * 60, -10 + Math.sin(sw * 1.2) * 6);
            ctx.quadraticCurveTo(-90 - wv * 30, 10, 0, -5);
            ctx.quadraticCurveTo(90 - wv * 30, 10, 166 - wv * 60, -10 + Math.sin(sw * 1.2 + 1) * 6);
            ctx.bezierCurveTo(172 - wv * 40 + Math.sin(sw + 1) * 5, -120, 160 - wv * 20, -230, 120, -300); ctx.closePath();
        };
        part(ctx, P, path, shadeFill(ctx, veilCol, P, -180, -300, 180, 0), 0.4);
    }
    if (female) drawHead(ctx, P, t, female, veilCol, 'back');
    // torso
    const torso = () => {
        ctx.beginPath(); ctx.moveTo(-158, 10);
        ctx.bezierCurveTo(-168, -100, -150, -190, -122, -232);
        ctx.bezierCurveTo(-96, -268, -62, -284, -34, -292); ctx.lineTo(34, -292);
        ctx.bezierCurveTo(62, -284, 96, -268, 122, -232);
        ctx.bezierCurveTo(150, -190, 168, -100, 158, 10); ctx.closePath();
    };
    part(ctx, P, torso, shadeFill(ctx, habit, P, -170, -284, 170, 10));
    if (!P.sil) { // torso folds
        ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(-60, -120); ctx.quadraticCurveTo(-72, -40, -80, 10); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(70, -110); ctx.quadraticCurveTo(78, -40, 86, 10); ctx.stroke();
    }
    // chest pieces
    if (female) {
        const bib = () => { ctx.beginPath(); ctx.moveTo(-112, -246); ctx.bezierCurveTo(-120, -186, -66, -142, 0, -138); ctx.bezierCurveTo(66, -142, 120, -186, 112, -246); ctx.bezierCurveTo(80, -290, -80, -290, -112, -246); ctx.closePath(); };
        part(ctx, P, bib, P.sil || shadeFill(ctx, PAL.ivory, P, -135, -300, 135, -131, 0.8), 0.7);
        if (!P.sil) {
            ctx.strokeStyle = 'rgba(90,90,120,0.35)'; ctx.lineWidth = 2.5;
            ctx.beginPath(); ctx.moveTo(-95, -160); ctx.quadraticCurveTo(-40, -150, -20, -200); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(100, -165); ctx.quadraticCurveTo(50, -148, 30, -205); ctx.stroke();
            ctx.save(); bib(); ctx.clip(); const g = ctx.createLinearGradient(0, -200, 0, -130); g.addColorStop(0, 'rgba(40,50,90,0)'); g.addColorStop(1, 'rgba(40,50,90,0.35)'); ctx.fillStyle = g; ctx.fillRect(-140, -200, 280, 70); ctx.restore();
        }
        if (P.type === 'abbess' && !P.sil) {   // pectoral cross
            const cy0 = -205 + Math.sin(sw * 1.5) * 2;
            ctx.strokeStyle = '#7d6236'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-40, -262); ctx.quadraticCurveTo(0, cy0 - 30, 0, cy0 - 30); ctx.quadraticCurveTo(0, cy0 - 30, 40, -262); ctx.stroke();
            ctx.fillStyle = PAL.gold; ctx.fillRect(-4, cy0 - 30, 8, 46); ctx.fillRect(-15, cy0 - 18, 30, 8);
            glow(ctx, 0, cy0 - 14, 34, '#ffd080', 0.25 * P.light.k);
        }
    } else if (P.type === 'priest') {   // white surplice + stole
        const sur = () => { ctx.beginPath(); ctx.moveTo(-150, -236); ctx.quadraticCurveTo(-110, -278, -40, -282); ctx.lineTo(40, -282); ctx.quadraticCurveTo(110, -278, 150, -236); ctx.bezierCurveTo(176, -150, 182, -60, 186, 10); ctx.lineTo(-186, 10); ctx.bezierCurveTo(-182, -60, -176, -150, -150, -236); ctx.closePath(); };
        part(ctx, P, sur, P.sil || shadeFill(ctx, '#ded8cc', P, -186, -282, 186, 10, 0.9), 0.8);
        if (!P.sil) {
            ctx.strokeStyle = 'rgba(80,80,110,0.35)'; ctx.lineWidth = 3;
            for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(i * 30, -240); ctx.quadraticCurveTo(i * 40 + Math.sin(sw + i) * 4, -100, i * 52, 10); ctx.stroke(); }
            ctx.fillStyle = '#5b1630';
            ctx.beginPath(); ctx.moveTo(-46, -282); ctx.lineTo(-22, -282); ctx.lineTo(-34, 10); ctx.lineTo(-62, 10); ctx.closePath(); ctx.fill();
            ctx.beginPath(); ctx.moveTo(46, -282); ctx.lineTo(22, -282); ctx.lineTo(34, 10); ctx.lineTo(62, 10); ctx.closePath(); ctx.fill();
            ctx.fillStyle = PAL.gold; ctx.fillRect(-46, -60, 10, 18); ctx.fillRect(36, -60, 10, 18);
        }
    } else if (P.type === 'grandier' || P.type === 'judge') {  // white rabat bands
        if (!P.sil) {
            ctx.fillStyle = '#efe9dc';
            ctx.beginPath(); ctx.moveTo(-26, -282); ctx.lineTo(-2, -282); ctx.lineTo(-4, -222); ctx.lineTo(-30, -226); ctx.closePath(); ctx.fill();
            ctx.beginPath(); ctx.moveTo(26, -282); ctx.lineTo(2, -282); ctx.lineTo(4, -222); ctx.lineTo(30, -226); ctx.closePath(); ctx.fill();
            if (P.type === 'grandier') { ctx.fillStyle = '#d8d2c6'; for (let i = 0; i < 6; i++) { ellipse(ctx, 0, -205 + i * 30, 3.2, 3.2); ctx.fill(); } }
            if (P.type === 'judge') { ctx.fillStyle = '#f3efe6'; ctx.fillRect(-120, -258, 26, 260); ctx.fillRect(94, -258, 26, 260); } // ermine-ish trims
        }
    } else if (P.type === 'man') {
        if (!P.sil) { const cl = () => { ctx.beginPath(); ctx.moveTo(-100, -262); ctx.quadraticCurveTo(0, -300, 100, -262); ctx.quadraticCurveTo(90, -200, 0, -205); ctx.quadraticCurveTo(-90, -200, -100, -262); ctx.closePath(); }; part(ctx, P, cl, shadeFill(ctx, '#e6dcc8', P, -100, -300, 100, -200, 0.7), 0.5); }
    } else if (P.type === 'guard') {
        const bp = () => { ctx.beginPath(); ctx.moveTo(-120, -250); ctx.quadraticCurveTo(0, -290, 120, -250); ctx.bezierCurveTo(130, -160, 100, -70, 0, -40); ctx.bezierCurveTo(-100, -70, -130, -160, -120, -250); ctx.closePath(); };
        part(ctx, P, bp, P.sil || shadeFill(ctx, PAL.steel, P, -130, -290, 130, -40, 1.3), 1);
        if (!P.sil) { ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, -270); ctx.lineTo(0, -50); ctx.stroke(); }
    }

    // ---- arms
    const SL = [-114, -224], SR = [114, -224];
    let hands = P.arms;
    const jitter = (k) => tr * noise1(t * 36 + k, P.seed + k) * 6;
    if (hands === 'pray') {
        const hx = jitter(1), hy = -112 + jitter(2);
        const eL = ik(SL[0], SL[1], hx - 20, hy + 14, 112, 104, 1);
        const eR = ik(SR[0], SR[1], hx + 20, hy + 14, 112, 104, -1);
        sleeve(ctx, P, SL[0], SL[1], eL[0], eL[1], eL[2], eL[3], habit);
        sleeve(ctx, P, SR[0], SR[1], eR[0], eR[1], eR[2], eR[3], habit);
        prayHands(ctx, P, hx, hy, t);
    } else if (hands && hands.L) {
        [['L', SL, -1], ['R', SR, 1]].forEach(([k, S, sg]) => {
            const h = hands[k]; const hx = h[0] + jitter(k === 'L' ? 3 : 4), hy = h[1] + jitter(k === 'L' ? 5 : 6);
            const e = ik(S[0], S[1], hx, hy, 118, 112, h[3] ?? (sg > 0 ? 1 : -1));
            const ang = sleeve(ctx, P, S[0], S[1], e[0], e[1], e[2], e[3], habit);
            hand(ctx, P, e[2] + Math.cos(ang) * 6, e[3] + Math.sin(ang) * 6, ang, h[2] || 'open', t, P.seed + (k === 'L' ? 0 : 9));
            if (h[2] === 'cross') drawCrucifix(ctx, e[2] + Math.cos(ang) * 26, e[3] + Math.sin(ang) * 26 - 10, 1, P);
            if (h[2] === 'book') drawBook(ctx, e[2] + Math.cos(ang) * 20, e[3] + Math.sin(ang) * 20, P);
        });
    }

    drawHead(ctx, P, t, female, veilCol, 'front');
    ctx.restore();
    ctx.restore();
}


function headXform(ctx, P, t) {
    const tr = P.tremble, bow = 1 - P.lift;
    ctx.translate(0, -282); ctx.rotate(P.tilt + tr * noise1(t * 33, P.seed + 9) * 0.03);
    ctx.scale(1.2, 1.2); ctx.translate(0, bow * 10 + 14);
}
function drawHead(ctx, P, t, female, veilCol, pass) {
    ctx.save(); headXform(ctx, P, t);
    const bow = 1 - P.lift;
    if (pass === 'back') {
        const hood = () => {
            ctx.beginPath(); ctx.moveTo(-120 - P.veilWind * 40, 120);
            ctx.bezierCurveTo(-110, 60, -100 + P.turn * 6, 10, -88 + P.turn * 8, -80);
            ctx.bezierCurveTo(-86 + P.turn * 8, -150, -50, -186 - bow * 6, P.turn * 10, -188 - bow * 6);
            ctx.bezierCurveTo(50 + P.turn * 6, -186 - bow * 6, 86 + P.turn * 8, -150, 88 + P.turn * 8, -80);
            ctx.bezierCurveTo(100 + P.turn * 6, 10, 110, 60, 120 - P.veilWind * 40, 120);
            ctx.quadraticCurveTo(0, 90, -120 - P.veilWind * 40, 120); ctx.closePath();
        };
        part(ctx, P, hood, shadeFill(ctx, veilCol, P, -150, -190, 150, 150), 1);
        ctx.restore(); return;
    }
    if (female) {
        // wimple (white coif framing the face)
        const wim = () => {
            ctx.beginPath(); const cx = P.turn * 9;
            ctx.moveTo(cx - 64, -70);
            ctx.bezierCurveTo(cx - 66, -150, cx + 66, -150, cx + 64, -70);
            ctx.bezierCurveTo(cx + 64, -10, cx + 40, 26, cx, 34);
            ctx.bezierCurveTo(cx - 40, 26, cx - 64, -10, cx - 64, -70); ctx.closePath();
        };
        part(ctx, P, wim, P.sil || shadeFill(ctx, PAL.ivory, P, -66, -150, 66, 60, 0.7), 0.3);
        face(ctx, P, t, false);
        // hood front cap with linen band
        const capInner = -122 + bow * 16;
        const cap = () => {
            ctx.beginPath(); const cx = P.turn * 9;
            ctx.moveTo(cx - 92, -40);
            ctx.bezierCurveTo(cx - 92, -150, cx - 50, -190 - bow * 6, cx + P.turn * 3, -190 - bow * 6);
            ctx.bezierCurveTo(cx + 50, -190 - bow * 6, cx + 92, -150, cx + 92, -40);
            ctx.lineTo(cx + 66, -40);
            ctx.bezierCurveTo(cx + 66, -100, cx + 40, capInner, cx + P.turn * 4, capInner);
            ctx.bezierCurveTo(cx - 40, capInner, cx - 66, -100, cx - 66, -40); ctx.closePath();
        };
        part(ctx, P, cap, shadeFill(ctx, veilCol, P, -92, -190, 92, -40), 0.6);
        if (!P.sil) {
            const cx = P.turn * 9;
            ctx.strokeStyle = P.type === 'novice' ? '#c9bfae' : '#f2ebdc'; ctx.lineWidth = 7;
            ctx.beginPath(); ctx.moveTo(cx - 65, -50); ctx.bezierCurveTo(cx - 65, -100, cx - 40, capInner + 2, cx + P.turn * 4, capInner + 2);
            ctx.bezierCurveTo(cx + 40, capInner + 2, cx + 65, -100, cx + 65, -50); ctx.stroke();
            if (P.type === 'abbess') { ctx.strokeStyle = 'rgba(227,178,92,0.55)'; ctx.lineWidth = 2.5; ctx.stroke(); }
        }
    } else {
        // male head: neck, hair back, face, hair front
        if (!P.sil) { ctx.fillStyle = skinFill(ctx, P, 0, 0, 40); ctx.fillRect(-26, -40, 52, 46); }
        const long = P.type === 'grandier';
        const hairBack = () => {
            ctx.beginPath(); ctx.moveTo(-58, -90);
            ctx.bezierCurveTo(-64, -160, 64, -160, 58, -90);
            if (long) { ctx.bezierCurveTo(70 + P.hairWind * 10, -30, 78 + P.hairWind * 20, 10, 62 + P.hairWind * 24, 34); ctx.quadraticCurveTo(40, 20, 44, -30); ctx.lineTo(-44, -30); ctx.quadraticCurveTo(-40, 20, -62 + P.hairWind * 24, 34); ctx.bezierCurveTo(-78 + P.hairWind * 20, 10, -70 + P.hairWind * 10, -30, -58, -90); }
            ctx.closePath();
        };
        part(ctx, P, hairBack, P.sil || (P.type === 'judge' ? '#9a948c' : PAL.hair), 0.8);
        P.beard = long;
        face(ctx, P, t, true);
        const hairFront = () => {
            ctx.beginPath(); const cx = P.turn * 12;
            ctx.moveTo(cx - 52, -96);
            ctx.bezierCurveTo(cx - 56, -150, cx + 56, -156, cx + 52, -96);
            ctx.quadraticCurveTo(cx + 30, -128, cx + 4, -122);
            ctx.quadraticCurveTo(cx - 24, -132, cx - 52, -96); ctx.closePath();
        };
        part(ctx, P, hairFront, P.sil || (P.type === 'judge' ? '#a49c92' : PAL.hair), 0.8);
        if (P.type === 'judge' || P.cap) { // round black cap / biretta
            const capp = () => { ctx.beginPath(); ctx.moveTo(-54, -118); ctx.bezierCurveTo(-58, -178, 58, -178, 54, -118); ctx.quadraticCurveTo(0, -130, -54, -118); ctx.closePath(); };
            part(ctx, P, capp, P.sil || '#141016', 0.8);
        }
        if (P.type === 'man') {
            const hat = () => { ctx.beginPath(); ctx.ellipse(0, -126, 104, 20, -0.06, 0, TAU); ctx.moveTo(-50, -130); ctx.bezierCurveTo(-56, -212, 56, -212, 50, -130); ctx.closePath(); };
            part(ctx, P, hat, P.sil || shadeFill(ctx, '#1a1412', P, -104, -212, 104, -106), 0.8);
        }
        if (P.type === 'guard') {
            const helm = () => {
                ctx.beginPath(); ctx.moveTo(-96, -108); ctx.quadraticCurveTo(-60, -96, -50, -112);
                ctx.bezierCurveTo(-60, -190, 60, -190, 50, -112); ctx.quadraticCurveTo(60, -96, 96, -108);
                ctx.quadraticCurveTo(60, -86, 0, -92); ctx.quadraticCurveTo(-60, -86, -96, -108); ctx.closePath();
                ctx.moveTo(-30, -170); ctx.quadraticCurveTo(0, -215, 30, -170); ctx.closePath();
            };
            part(ctx, P, helm, P.sil || shadeFill(ctx, PAL.steel, P, -96, -215, 96, -86, 1.4), 1);
        }
    }
    ctx.restore();
}

function drawCrucifix(ctx, x, y, s, P, gl = 1) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    const g = ctx.createLinearGradient(-20, -90, 20, 40); g.addColorStop(0, '#ffe2a0'); g.addColorStop(0.5, '#c9913f'); g.addColorStop(1, '#6b4519');
    ctx.fillStyle = (P && P.sil) || g;
    ctx.fillRect(-6, -100, 12, 140); ctx.fillRect(-34, -70, 68, 11);
    if (!(P && P.sil)) glow(ctx, 0, -50, 120, '#ffcf7a', 0.35 * gl);
    ctx.restore();
}
function drawBook(ctx, x, y, P) {
    ctx.save(); ctx.translate(x, y);
    ctx.fillStyle = P.sil || '#3c1a14'; ctx.fillRect(-36, -26, 72, 52);
    if (!P.sil) { ctx.fillStyle = '#efe3c6'; ctx.fillRect(-32, -22, 30, 44); ctx.fillRect(2, -22, 30, 44); ctx.fillStyle = PAL.gold; ctx.fillRect(-2, -26, 4, 52); }
    ctx.restore();
}

// ------------------------------------------------------------------ crowd silhouettes (17th c. townsfolk)
function crowdPerson(ctx, x, y, s, k, t, o = {}) {
    // k: seed. variants: wide-brim hat man, coif woman, bare head, child
    const r = rngFrom(k * 7919 + 13);
    const v = Math.floor(r() * 4), h = 0.9 + r() * 0.22;
    const bob = o.bob ?? 0;
    const fill = o.fill || '#0a0810';
    ctx.save(); ctx.translate(x, y - bob); ctx.scale(s * (v === 3 ? 0.8 : 1), s * h);
    ctx.fillStyle = fill;
    // shoulders
    ctx.beginPath(); ctx.moveTo(-70, 60); ctx.bezierCurveTo(-72, -20, -48, -52, -22, -60); ctx.lineTo(22, -60); ctx.bezierCurveTo(48, -52, 72, -20, 70, 60); ctx.closePath(); ctx.fill();
    // head
    const tilt = (o.tilt || 0) + (r() - .5) * 0.2;
    ctx.save(); ctx.translate(0, -66); ctx.rotate(tilt);
    ellipse(ctx, 0, -26, 23, 28); ctx.fill();
    if (v === 0) { ctx.beginPath(); ctx.ellipse(0, -44, 52, 10, 0, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.moveTo(-26, -46); ctx.quadraticCurveTo(-24, -84, 0, -84); ctx.quadraticCurveTo(24, -84, 26, -46); ctx.fill(); }
    if (v === 1) { ctx.beginPath(); ctx.moveTo(-30, 0); ctx.bezierCurveTo(-36, -70, 36, -70, 30, 0); ctx.quadraticCurveTo(0, 8, -30, 0); ctx.fill(); }
    if (v === 2) { ctx.beginPath(); ctx.ellipse(0, -48, 26, 12, 0, 0, TAU); ctx.fill(); }
    ctx.restore();
    // rim light
    if (o.rim) {
        ctx.globalCompositeOperation = 'source-atop';
        ctx.restore(); ctx.save();
        ctx.translate(x, y - bob); ctx.scale(s * (v === 3 ? 0.8 : 1), s * h);
        ctx.strokeStyle = col(o.rim, o.rimA ?? 0.8); ctx.lineWidth = 3.2 / s;
        ctx.beginPath(); ctx.moveTo(o.rimSide > 0 ? 22 : -22, -60); ctx.bezierCurveTo((o.rimSide > 0 ? 48 : -48), -52, (o.rimSide > 0 ? 72 : -72), -20, (o.rimSide > 0 ? 70 : -70), 60); ctx.stroke();
        ctx.save(); ctx.translate(0, -66); ctx.rotate(tilt); ctx.beginPath(); ctx.ellipse(0, -26, 23, 28, 0, o.rimSide > 0 ? -1.2 : 1.9, o.rimSide > 0 ? 1.2 : 4.3); ctx.stroke(); ctx.restore();
    }
    // faces for the front rows (eyes catching light)
    if (o.face) {
        ctx.save(); ctx.translate(0, -66); ctx.rotate(tilt);
        ctx.fillStyle = col(o.face, 0.9); ellipse(ctx, 0, -22, 17, 21); ctx.fill();
        ctx.fillStyle = '#1a0f0c'; ellipse(ctx, -7, -26, 2.6, o.fear ? 3.6 : 2.2); ctx.fill(); ellipse(ctx, 7, -26, 2.6, o.fear ? 3.6 : 2.2); ctx.fill();
        if (o.fear) { ellipse(ctx, 0, -8, 3, 4); ctx.fill(); }
        ctx.restore();
    }
    ctx.restore();
}
