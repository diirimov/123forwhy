// ============================================================================
// WHAT SOCIAL ANXIETY FEELS LIKE · V2 opening, shots 1-4 (0.000-5.2174 s). Replaces the V1 versions.
//   1  0.000-0.870  ECU, looking down at his own hand on the classroom door lever: the hand rests lightly, the
//                   fingers loosen and lift (index first) and come back, re-grip hard on the 0.330 pluck, a held breath
//                   (tremor, knuckles whitening), press on 0.653: the lever tips, the wrist drops, the latch gives (0.75)
//   2  0.870-3.043  POV: the door swings in on a busy class (writing, talking, a phone under the desk, chin on hand,
//                   a page turned...); on the bar-2 downbeat (1.739) the turn starts and spreads in groups on the
//                   loop notes 2.070 / 2.392 / 2.608, stragglers on 2.825 / 2.938; the room compresses on him
//   3  3.043-3.478  STOP: ECU his eye, the class reflected in it; the lone heartbeat (3.06) in the silence
//   4  3.478-5.217  title accent: a dolly-out / zoom-in (the back rows loom forward), the stares harden
// The classroom acting lives in sa_class.js (saClassPeople et al.); this file holds the shots.
// ============================================================================
'use strict';
saClearShots(0, 5.2174 - 1e-3);

// ---------------------------------------------------------------- shot 1: the hand on the lever (a small 3D scene)
// Seen from his eye, ~60 cm above and behind his right hand. Units are cm: x runs along the bar toward its free end
// (screen right), h is up, z points at the door. Origin: the bar's axis in front of the spindle. The lever: the rose
// on the door (z = SA2_DZ), a short arm out from it, the bar along +x. The hand is built from capsules (phalanges,
// thumb) and a dorsum patch in that space and projected with the eye camera, so the wrap round the bar, the
// foreshortening, the occlusion by the bar and the cast shadows on the door follow from the geometry.
const SA2_BR = 1.0, SA2_BAR_L = 11.8, SA2_DZ = 5.4;
const SA2_CAM = (() => {
    const E = [1.0, 50, -36], T = [5.2, 0.4, -2.4], f = 3250;
    const n = v => { const l = Math.hypot(v[0], v[1], v[2]); return [v[0] / l, v[1] / l, v[2] / l]; };
    const F = n([T[0] - E[0], T[1] - E[1], T[2] - E[2]]), R = n([F[2], 0, -F[0]]);
    const U = [F[1] * R[2] - F[2] * R[1], F[2] * R[0] - F[0] * R[2], F[0] * R[1] - F[1] * R[0]];
    return { E, F, R, U, f, cx: 600, cy: 1000 };
})();
function sa2Pj(p) {
    const C = SA2_CAM, a = p[0] - C.E[0], b = p[1] - C.E[1], c = p[2] - C.E[2], z = a * C.F[0] + b * C.F[1] + c * C.F[2];
    return [C.cx + C.f * (a * C.R[0] + b * C.R[1] + c * C.R[2]) / z, C.cy - C.f * (a * C.U[0] + b * C.U[1] + c * C.U[2]) / z, z];
}
const sa2Rad = (p, r) => r * SA2_CAM.f / sa2Pj(p)[2];
// the key light's travel (the corridor panels above and behind him): down, toward the door, a little to the right
const SA2_LD = (() => { const v = [0.42, -0.6, 0.68], l = Math.hypot(v[0], v[1], v[2]); return v.map(x => x / l); })();
function sa2OnDoor(p) { const t = (SA2_DZ - p[2]) / SA2_LD[2]; return [p[0] + SA2_LD[0] * t, p[1] + SA2_LD[1] * t, SA2_DZ]; }
function sa2Rot(p, a) { const c = Math.cos(a), s = Math.sin(a); return [p[0] * c + p[1] * s, -p[0] * s + p[1] * c, p[2]]; }
function sa2Disk(cx, ch, z, r, n = 44) { const P = []; for (let i = 0; i < n; i++) { const a = i / n * TAU; P.push(sa2Pj([cx + Math.cos(a) * r, ch + Math.sin(a) * r, z])); } return P; }
function sa2Poly(ctx, P) { ctx.beginPath(); P.forEach((q, i) => i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])); ctx.closePath(); }
// a capsule between two screen points with end radii: the true tangent hull of the two end circles
function sa2Cap(ctx, a, ra, b, rb, grow = 0) {
    ra += grow; rb += grow; const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.max(1e-3, Math.hypot(dx, dy)), an = Math.atan2(dy, dx);
    const al = Math.PI / 2 - Math.asin(clamp((ra - rb) / d, -0.98, 0.98));
    ctx.beginPath(); ctx.moveTo(a[0] + ra * Math.cos(an + al), a[1] + ra * Math.sin(an + al)); ctx.lineTo(b[0] + rb * Math.cos(an + al), b[1] + rb * Math.sin(an + al));
    ctx.arc(b[0], b[1], rb, an + al, an - al, true); ctx.lineTo(a[0] + ra * Math.cos(an - al), a[1] + ra * Math.sin(an - al)); ctx.arc(a[0], a[1], ra, an - al, an + al, true); ctx.closePath();
}

// ---- the door (static, cached): veneer, the wired vision panel at the top (out of focus), the rose, the keyhole
function sa2DoorBack() {
    return saCached('sa2DoorBack2', W, H, out => {
        const A = mkCanvas(W, H), ctx = A.getContext('2d');
        ctx.fillStyle = lg(ctx, 0, 0, W, H, [[0, '#cf9f6a'], [0.5, '#b8864e'], [1, '#8a5f36']]); ctx.fillRect(0, 0, W, H);
        const r = rngFrom(404); ctx.lineCap = 'round';
        for (let k = 0; k < 90; k++) { const x0 = -40 + r() * (W + 80), wv = 6 + r() * 26, ph = r() * 6, a = 0.04 + r() * 0.09, dark = r() < 0.65;
            ctx.strokeStyle = dark ? `rgba(92,56,24,${a})` : `rgba(255,226,180,${a * 0.7})`; ctx.lineWidth = 1 + r() * 3.5; ctx.beginPath();
            for (let y = -60; y <= H + 60; y += 30) { const x = x0 + Math.sin(y / 260 + ph) * wv + Math.sin(y / 61 + ph * 2) * 2 + (y - 1000) * 0.03; y === -60 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } ctx.stroke(); }
        for (let k = 0; k < 6; k++) { const cx = 100 + r() * 880, cy = 200 + r() * 1500, w0 = 50 + r() * 80; ctx.strokeStyle = `rgba(100,62,26,${0.05 + r() * 0.05})`; ctx.lineWidth = 2.2;
            for (let j = 0; j < 7; j++) { const w = w0 + j * 20; ctx.beginPath(); ctx.moveTo(cx - w, cy + 700); ctx.bezierCurveTo(cx - w, cy - 60 - j * 28, cx + w, cy - 60 - j * 28, cx + w, cy + 700); ctx.stroke(); } }
        for (let k = 0; k < 2600; k++) { const x = r() * W, y = r() * H; ctx.fillStyle = `rgba(70,40,16,${0.05 + r() * 0.06})`; ctx.fillRect(x, y, 1 + r() * 1.5, 3 + r() * 9); }
        // years of hands: a darker, slightly glossy patch round the lever; scuffs and fine scratches
        const hc = sa2Pj([6, 0, SA2_DZ]);
        ctx.save(); ctx.translate(hc[0], hc[1] + 40); ctx.scale(1, 0.6);
        ctx.fillStyle = rg(ctx, 0, 0, 10, 460, [[0, 'rgba(70,38,14,0.24)'], [0.6, 'rgba(70,38,14,0.1)'], [1, 'rgba(70,38,14,0)']]); ellipse(ctx, 0, 0, 460, 460); ctx.fill(); ctx.restore();
        for (let k = 0; k < 30; k++) { const cx = hc[0] - 300 + r() * 640, cy = hc[1] - 160 + r() * 360, L = 20 + r() * 80, a = -0.3 + r() * 0.6;
            ctx.strokeStyle = r() < 0.5 ? `rgba(255,236,200,${0.1 + r() * 0.12})` : `rgba(60,30,10,${0.1 + r() * 0.1})`; ctx.lineWidth = 0.8 + r() * 1.2; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.quadraticCurveTo(cx + L * 0.5, cy + Math.sin(a) * L * 0.5 - 4, cx + L * Math.cos(a), cy + L * Math.sin(a)); ctx.stroke(); }
        // the wired-glass vision panel above the lever (far up the door: it reaches the top of the frame)
        const PQ = [[1.5, 12], [26, 12], [26, 60], [1.5, 60]].map(([x, h]) => sa2Pj([x, h, SA2_DZ])), PF = [[0.4, 11], [27.1, 11], [27.1, 61], [0.4, 61]].map(([x, h]) => sa2Pj([x, h, SA2_DZ]));
        ctx.fillStyle = '#3e2e20'; sa2Poly(ctx, PF); ctx.fill();
        ctx.save(); sa2Poly(ctx, PQ); ctx.clip();
        ctx.fillStyle = lg(ctx, 0, -300, 0, 160, [[0, '#f6f7f2'], [0.6, '#e6e4da'], [1, '#c4bcaa']]); ctx.fillRect(0, -400, W, 700);
        // the class beyond the glass, out of focus: the bright window wall, heads and shoulders at the desks
        const bil = (u, v) => { const a0 = PQ[0], a1 = PQ[1], a2 = PQ[2], a3 = PQ[3]; return [lerp(lerp(a0[0], a1[0], u), lerp(a3[0], a2[0], u), v), lerp(lerp(a0[1], a1[1], u), lerp(a3[1], a2[1], u), v)]; };
        ctx.filter = 'blur(10px)'; const rr = rngFrom(77);
        ctx.fillStyle = 'rgba(255,252,240,0.7)'; { const p0 = sa2Pj([1.5, 13, SA2_DZ]); ctx.fillRect(p0[0] - 80, -100, 260, 400); }
        ctx.fillStyle = 'rgba(120,110,96,0.35)'; { const p0 = sa2Pj([6, 12.4, SA2_DZ]), p1 = sa2Pj([26, 12.4, SA2_DZ]); ctx.fillRect(p0[0], p0[1] - 40, p1[0] - p0[0], 36); }   // the desks' far row
        for (let k = 0; k < 9; k++) { const q = sa2Pj([3 + k * 2.6 + rr() * 1.2, 13.2 + rr() * 1.4, SA2_DZ]), sc = 22 + rr() * 10, x = q[0], y = q[1];
            ctx.fillStyle = ['#3a5a8a', '#8a3a3a', '#3a7a5a', '#d8d0c0', '#c8a050', '#5a4a6a'][k % 6]; ctx.beginPath(); ctx.ellipse(x, y + sc * 2.0, sc * 1.5, sc * 1.1, 0, 0, TAU); ctx.fill();
            ctx.fillStyle = ['#d8a888', '#a87050', '#e8c0a0', '#7c5038'][k % 4]; ellipse(ctx, x, y + sc * 0.2, sc * 0.72, sc * 0.8); ctx.fill();
            ctx.fillStyle = ['#2a1e18', '#4a3020', '#1a1414', '#6a4426', '#8a6030'][k % 5]; ellipse(ctx, x, y - sc * 0.25, sc * 0.8, sc * 0.62); ctx.fill(); }
        ctx.fillStyle = 'rgba(255,250,236,0.4)'; ctx.fillRect(0, -400, 360, 700);
        ctx.filter = 'none'; ctx.strokeStyle = 'rgba(70,70,70,0.3)'; ctx.lineWidth = 2;
        for (let k = 0; k <= 16; k++) { const x = 1.5 + k * 1.55, a = sa2Pj([x, 12, SA2_DZ]), b = sa2Pj([x, 60, SA2_DZ]); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
        for (let k = 0; k <= 30; k++) { const h = 12 + k * 1.55, a = sa2Pj([1.5, h, SA2_DZ]), b = sa2Pj([26, h, SA2_DZ]); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
        ctx.restore();
        ctx.strokeStyle = 'rgba(255,230,190,0.4)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(PF[0][0], PF[0][1] + 2); ctx.lineTo(PF[1][0], PF[1][1] + 2); ctx.stroke();
        { const g = sa2Pj([12, 9, SA2_DZ]); ctx.fillStyle = rg(ctx, g[0], g[1], 10, 560, [[0, 'rgba(255,246,226,0.3)'], [0.5, 'rgba(255,240,210,0.1)'], [1, 'rgba(255,240,210,0)']]); ctx.fillRect(0, 0, W, H); }
        // a sheet taped to the door (a timetable: lines of type, a grid), slightly askew; tape at the corners
        { const P4 = [[12.6, 10.2], [22.6, 10.6], [22.3, 3.2], [12.3, 2.8]].map(([x, h]) => sa2Pj([x, h, SA2_DZ]));
          ctx.save(); ctx.filter = 'blur(5px)'; ctx.fillStyle = 'rgba(40,20,8,0.35)'; ctx.translate(10, 14); sa2Poly(ctx, P4); ctx.fill(); ctx.restore();
          ctx.fillStyle = '#f2efe6'; sa2Poly(ctx, P4); ctx.fill(); ctx.save(); sa2Poly(ctx, P4); ctx.clip();
          const bp = (u, v) => [lerp(lerp(P4[0][0], P4[1][0], u), lerp(P4[3][0], P4[2][0], u), v), lerp(lerp(P4[0][1], P4[1][1], u), lerp(P4[3][1], P4[2][1], u), v)];
          ctx.fillStyle = '#3a5a8a'; { const a0 = bp(0.06, 0.05), a1 = bp(0.94, 0.12); ctx.fillRect(a0[0], a0[1], a1[0] - a0[0], a1[1] - a0[1]); }
          ctx.strokeStyle = 'rgba(60,60,70,0.55)'; ctx.lineWidth = 1.5;
          for (let k = 0; k <= 6; k++) { const a0 = bp(0.06, 0.18 + k * 0.12), a1 = bp(0.94, 0.18 + k * 0.12); ctx.beginPath(); ctx.moveTo(a0[0], a0[1]); ctx.lineTo(a1[0], a1[1]); ctx.stroke(); }
          for (let k = 0; k <= 5; k++) { const a0 = bp(0.06 + k * 0.176, 0.18), a1 = bp(0.06 + k * 0.176, 0.9); ctx.beginPath(); ctx.moveTo(a0[0], a0[1]); ctx.lineTo(a1[0], a1[1]); ctx.stroke(); }
          const rt = rngFrom(31); ctx.fillStyle = 'rgba(50,50,60,0.4)'; for (let k = 0; k < 40; k++) { const c0 = bp(0.08 + (k % 5) * 0.176 + rt() * 0.02, 0.21 + Math.floor(k / 5) * 0.12); ctx.fillRect(c0[0], c0[1] + 4, 18 + rt() * 34, 4); }
          ctx.fillStyle = ['#d86a4a', '#e8c050', '#6aa06a'][1]; { const c0 = bp(0.42, 0.45); ctx.fillRect(c0[0], c0[1], 40, 12); }
          ctx.restore();
          ctx.fillStyle = 'rgba(250,246,220,0.6)'; for (const [u, v, r0] of [[0, 0, 0.5], [1, 0, -0.4], [1, 1, 0.5], [0, 1, -0.5]]) { const c0 = bp(u, v); ctx.save(); ctx.translate(c0[0], c0[1]); ctx.rotate(r0); ctx.fillRect(-24, -9, 48, 18); ctx.restore(); } }
        // the keyhole escutcheon well below the lever
        { const P = sa2Disk(0.6, -17, SA2_DZ - 0.15, 1.5), S = sa2Disk(0.6, -17, SA2_DZ, 1.6).map(q => [q[0] + 10, q[1] + 16]);
          ctx.fillStyle = 'rgba(30,16,6,0.35)'; ctx.filter = 'blur(6px)'; sa2Poly(ctx, S); ctx.fill(); ctx.filter = 'none';
          const c = sa2Pj([0.6, -17, SA2_DZ]); ctx.fillStyle = rg(ctx, c[0] - 16, c[1] - 14, 2, 70, [[0, '#f4f6f8'], [0.5, '#b8bec6'], [1, '#6a7078']]); sa2Poly(ctx, P); ctx.fill(); ctx.strokeStyle = 'rgba(30,34,40,0.5)'; ctx.lineWidth = 2.5; ctx.stroke();
          ctx.fillStyle = '#16161a'; ellipse(ctx, c[0], c[1] - 6, 9, 7); ctx.fill(); ctx.beginPath(); ctx.moveTo(c[0] - 5, c[1] - 3); ctx.lineTo(c[0] - 8, c[1] + 20); ctx.lineTo(c[0] + 8, c[1] + 20); ctx.lineTo(c[0] + 5, c[1] - 3); ctx.fill(); }
        // the rose: a short brushed-steel drum on the veneer (its rim, then its face), its soft shadow
        { const sh = []; for (let i = 0; i < 44; i++) { const a = i / 44 * TAU; sh.push(sa2Pj(sa2OnDoor([Math.cos(a) * 2.8, Math.sin(a) * 2.8, SA2_DZ - 0.55]))); }
          ctx.fillStyle = 'rgba(36,18,6,0.42)'; ctx.filter = 'blur(9px)'; sa2Poly(ctx, sh); ctx.fill(); ctx.filter = 'none';
          const back = sa2Disk(0, 0, SA2_DZ, 2.85), face = sa2Disk(0, 0, SA2_DZ - 0.55, 2.75), c = sa2Pj([0, 0, SA2_DZ - 0.55]);
          ctx.fillStyle = '#4e545c'; sa2Poly(ctx, back); ctx.fill(); ctx.strokeStyle = 'rgba(30,30,34,0.6)'; ctx.lineWidth = 2.5; ctx.stroke();
          ctx.fillStyle = rg(ctx, c[0] - 50, c[1] - 52, 6, 190, [[0, '#ffffff'], [0.22, '#dfe3e8'], [0.65, '#969ca5'], [1, '#5c626b']]); sa2Poly(ctx, face); ctx.fill(); ctx.strokeStyle = 'rgba(36,40,46,0.6)'; ctx.lineWidth = 2.6; ctx.stroke();
          ctx.save(); sa2Poly(ctx, face); ctx.clip(); ctx.strokeStyle = 'rgba(255,255,255,0.08)'; ctx.lineWidth = 1;
          for (let k = 1; k < 26; k++) { sa2Poly(ctx, sa2Disk(0, 0, SA2_DZ - 0.55, k * 0.105)); ctx.stroke(); }
          ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 3; ctx.beginPath(); for (let i = 0; i <= 20; i++) { const a = Math.PI * (1.05 + 0.6 * i / 20), q = sa2Pj([Math.cos(a) * 2.55, Math.sin(a) * 2.55, SA2_DZ - 0.55]); i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); } ctx.stroke(); ctx.restore(); }
        // the corridor light from the top left, falling off to the lower right
        ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = rg(ctx, 200, 420, 200, 1900, [[0, '#ffffff'], [0.5, '#f2e2d2'], [1, '#806454']]); ctx.fillRect(0, 0, W, H);
        ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rg(ctx, 300, 600, 20, 900, [[0, 'rgba(255,236,204,0.2)'], [1, 'rgba(255,236,204,0)']]); ctx.fillRect(0, 0, W, H);
        ctx.globalCompositeOperation = 'source-over';
        // depth of field: the door far up (the panel) goes soft; the plane of the hand stays sharp
        out.drawImage(A, 0, 0);
        const B = mkCanvas(W, H), b = B.getContext('2d'); b.filter = 'blur(8px)'; b.drawImage(A, 0, 0); b.filter = 'none';
        b.globalCompositeOperation = 'destination-in'; b.fillStyle = lg(b, 0, 0, 0, H, [[0, 'rgba(0,0,0,1)'], [0.17, 'rgba(0,0,0,1)'], [0.36, 'rgba(0,0,0,0)'], [0.8, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,0.7)']]); b.fillRect(0, 0, W, H);
        out.drawImage(B, 0, 0);
    });
}

// ---- the hand model (his right hand, palm down over the bar; lever frame, before the press rotation)
const SA2_F = [   // MCP centre [x, h, z], phalanx lengths, radii at the MCP / PIP / DIP / tip, splay loose / gripping
    { m: [4.25, 2.0, -0.75], L: [4.0, 2.4, 1.9], r: [1.0, 0.88, 0.8, 0.7], sp: [-0.08, 0.07] },     // index
    { m: [5.95, 2.06, -0.62], L: [4.4, 2.8, 2.0], r: [1.03, 0.92, 0.82, 0.72], sp: [0, 0] },       // middle
    { m: [7.6, 1.98, -0.84], L: [4.1, 2.6, 1.95], r: [0.98, 0.87, 0.78, 0.68], sp: [0.06, -0.05] }, // ring
    { m: [9.1, 1.8, -1.28], L: [3.3, 1.95, 1.75], r: [0.88, 0.78, 0.7, 0.62], sp: [0.13, -0.11] }];  // little
// the three hand poses: joint angles (deg, in each finger's plane: 0 = straight at the door, negative = down) and
// where the knuckles sit (h, z offsets): loose and lifted off the bar / resting lightly on it / gripping (a fist round
// the bar, the knuckles riding high)
const SA2_PZ = { L: { a: [8, -40, -62], d: [0.95, -0.55] }, R: { a: [-15, -80, -102], d: [0.25, -0.3] }, G: { a: [-42, -128, -172], d: [0.75, 0.38] } };
const SA2_TH = { r: [1.2, 1.12, 0.96, 0.8],   // the thumb: CMC (under the hand), MCP, IP, tip; resting -> tucked under the bar
    rest: [[4.1, 1.1, -7.6], [2.45, 1.0, -4.8], [1.75, 0.1, -2.8], [2.0, -0.55, -1.05]],
    grip: [[4.1, 1.1, -7.6], [2.5, 0.8, -4.7], [1.85, -0.55, -2.55], [2.45, -1.45, -0.95]] };
function sa2KeepOff(q, r) {   // keep a joint (radius r) outside the bar and in front of the door
    if (q[0] > -0.5 && q[0] < SA2_BAR_L + 0.6) { const rr = SA2_BR + r, d = Math.hypot(q[1], q[2]); if (d < rr) { q[1] *= rr / d; q[2] *= rr / d; } }
    q[2] = Math.min(q[2], SA2_DZ - r - 0.15); return q;
}
function sa2PoseAt(c) {   // curl 0 (loose) .. 0.55 (resting) .. 1 (gripping)
    const k = c < 0.55 ? clamp(c / 0.55) : clamp((c - 0.55) / 0.45), P0 = c < 0.55 ? SA2_PZ.L : SA2_PZ.R, P1 = c < 0.55 ? SA2_PZ.R : SA2_PZ.G;
    return { a: P0.a.map((v, i) => lerp(v, P1.a[i], k)), d: [lerp(P0.d[0], P1.d[0], k), lerp(P0.d[1], P1.d[1], k)] };
}
function sa2Chain(F, c, off) {
    const P = sa2PoseAt(c), sp = lerp(F.sp[0], F.sp[1], clamp(c));
    let p = [F.m[0] + off[0], F.m[1] + off[1], F.m[2] + off[2]]; const J = [p];
    for (let i = 0; i < 3; i++) { const a = P.a[i] * Math.PI / 180, L = F.L[i];
        J.push(p = sa2KeepOff([p[0] + Math.sin(sp) * L * (i ? 0.5 : 1), p[1] + Math.sin(a) * L, p[2] + Math.cos(a) * L], F.r[i + 1])); }
    return J;
}
function sa2DorsumPts(M, TM, off) {
    const o = p => [p[0] + off[0], p[1] + off[1], p[2] + off[2]], P = [[M[0][0] - 0.95, M[0][1] + 0.05, M[0][2] - 0.35]];
    for (let i = 0; i < 4; i++) { const r = SA2_F[i].r[0]; P.push([M[i][0], M[i][1] + r * 0.6, M[i][2] + 0.05]);
        if (i < 3) P.push([(M[i][0] + M[i + 1][0]) / 2, (M[i][1] + M[i + 1][1]) / 2 + 0.42, (M[i][2] + M[i + 1][2]) / 2 - 0.35]); }
    P.push([M[3][0] + 0.82, M[3][1] + 0.0, M[3][2] - 0.3]);
    P.push(o([9.85, 2.0, -3.9]), o([9.6, 2.05, -6.4]), o([9.0, 2.1, -9.4]), o([7.2, 2.6, -9.9]), o([5.0, 2.55, -9.9]), o([3.6, 2.05, -9.1]),
        [TM[0] - 0.85, TM[1] + 0.55, TM[2] - 1.7], [TM[0] - 1.0, TM[1] + 0.3, TM[2] + 0.1], o([3.3, 2.05, -2.4]));
    return P;
}
function sa2HandModel(A) {
    const ca = (A.curl[0] + A.curl[1] + A.curl[2] + A.curl[3]) / 4, pd = sa2PoseAt(ca).d;
    const off = [A.tx, pd[0] + 0.35 * A.lift + A.ty, pd[1] - 0.2 * A.lift], R = p => sa2Rot(p, A.th);
    const fingers = SA2_F.map((F, i) => sa2Chain(F, A.curl[i], off).map(R));
    const mcp = SA2_F.map(F => [F.m[0] + off[0], F.m[1] + off[1], F.m[2] + off[2]]);
    const k = clamp(A.thumb), th = SA2_TH.rest.map((p, i) => { const g = SA2_TH.grip[i], w = i < 2 ? 1 : 0.4, q = [lerp(p[0], g[0], k) + off[0], lerp(p[1], g[1], k) + off[1] * w, lerp(p[2], g[2], k) + off[2] * w];
        return i ? sa2KeepOff(q, SA2_TH.r[i]) : q; });
    return { fingers, thumb: th.map(R), dorsum: sa2DorsumPts(mcp, th[1], off).map(R), mcp: mcp.map(R), off };
}

// ---- drawing the hand
const SA2_INK = '#2c1810';
function sa2Tones(k = 0) {   // k: 0 lit .. 1 in the gap behind the bar
    const S = SA_NOAH.skin, b = mix(S.base, S.dark, 0.1 + 0.4 * k);
    return { b: col(b), d: col(mix(mix(S.base, S.dark, 0.42 + 0.3 * k), '#40243a', 0.1)), l: col(mix(S.light, '#fff2e4', 0.2 - 0.2 * k)), raw: b };
}
// soft cel form: the part in its shade tone, the lit body offset toward the key (upper left) with a soft terminator,
// a highlight further toward the key; path(dx, dy, shrink) draws the part translated and thinned
function sa2Form(ctx, path, r, T, o = {}) {
    const lx = -0.6, ly = -0.8, k = o.k ?? 0.42;
    ctx.save(); path(0, 0, 0); ctx.clip();
    ctx.fillStyle = T.d; ctx.fillRect(-500, -500, W + 1000, H + 1000);
    ctx.filter = `blur(${Math.max(0.5, r * (o.soft ?? 0.3))}px)`; ctx.fillStyle = T.b; path(lx * r * k, ly * r * k, 0); ctx.fill();
    if (o.hi !== false) { ctx.filter = `blur(${Math.max(0.5, r * 0.4)}px)`; ctx.fillStyle = T.l; ctx.globalAlpha = o.hiA ?? 0.75; path(lx * r * (k + 0.3), ly * r * (k + 0.3), r * 0.42); ctx.fill(); ctx.globalAlpha = 1; }
    // the rim: the warm key catching the edge that faces it
    // skin: a warm, slightly red edge inside the silhouette (light scattered under the skin), strongest in the shade
    if (o.sss !== false) { ctx.filter = `blur(${Math.max(1, Math.min(6, r * 0.08))}px)`; ctx.globalAlpha = 1; ctx.strokeStyle = 'rgba(196,84,62,0.22)'; ctx.lineWidth = Math.min(12, Math.max(3, r * 0.16)); path(0, 0, 0); ctx.stroke(); }
    if (o.rim !== false) { ctx.filter = 'none'; ctx.globalCompositeOperation = 'screen'; ctx.strokeStyle = o.rimC || 'rgba(255,214,170,0.42)'; ctx.lineWidth = Math.min(4.5, Math.max(2, r * 0.1)); ctx.save(); ctx.translate(-lx * 3, -ly * 3); path(0, 0, 0); ctx.restore(); ctx.stroke(); }
    ctx.restore();
}
function sa2Seg(J, R, i, j) { return { a: sa2Pj(J[j]), b: sa2Pj(J[j + 1]), ra: sa2Rad(J[j], R[j]), rb: sa2Rad(J[j + 1], R[j + 1]) }; }
const sa2SegPath = (ctx, s) => (dx, dy, sh) => sa2Cap(ctx, [s.a[0] + dx, s.a[1] + dy], Math.max(1, s.ra - sh), [s.b[0] + dx, s.b[1] + dy], Math.max(1, s.rb - sh));
// the parts behind and under the bar: the fingers' middle and distal phalanges (in the gap against the door) and the
// thumb (under the bar's near side). Drawn before the bar.
function sa2HandUnder(ctx, M, A) {
    const lw = 3;
    for (let i = 3; i >= 0; i--) { const F = SA2_F[i], J = M.fingers[i], T = sa2Tones(clamp(0.25 + (1.4 - J[2][1]) / 2.4)), Rn = F.r.map(v => v * 0.93);
        const segs = [sa2Seg(J, Rn, i, 1), sa2Seg(J, Rn, i, 2)];
        ctx.fillStyle = SA2_INK; segs.forEach(s => { sa2Cap(ctx, s.a, s.ra, s.b, s.rb, lw); ctx.fill(); });
        ctx.fillStyle = T.b; segs.forEach(s => { sa2Cap(ctx, s.a, s.ra, s.b, s.rb); ctx.fill(); });
        segs.forEach(s => sa2Form(ctx, sa2SegPath(ctx, s), s.ra, T, { hiA: 0.3, rim: false }));
        // the nail on the fingertip (only where the tip faces the lens: the loose, lifted fingers)
        const tip = J[3], dip = J[2], v = [tip[0] - dip[0], tip[1] - dip[1], tip[2] - dip[2]], vis = -(v[1] * 0.4 + v[2] * 0.2);
        if (vis > 0.05) { const a = sa2Pj(lerp3(dip, tip, 0.35)), b = sa2Pj(lerp3(dip, tip, 0.9)), w = sa2Rad(tip, F.r[3]) * 0.62, an = Math.atan2(b[1] - a[1], b[0] - a[0]), L = Math.hypot(b[0] - a[0], b[1] - a[1]);
            ctx.save(); ctx.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); ctx.rotate(an); ctx.globalAlpha = clamp(vis * 3);
            ctx.fillStyle = col(mix(SA_NOAH.skin.light, '#e8b4aa', 0.35)); ctx.beginPath(); ctx.ellipse(0, 0, L / 2, w, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = col(SA_NOAH.skin.dark, 0.5); ctx.lineWidth = 1.6; ctx.stroke();
            ctx.fillStyle = 'rgba(255,255,255,0.45)'; ellipse(ctx, -L * 0.1, -w * 0.35, L * 0.25, w * 0.18); ctx.fill(); ctx.restore(); }
    }
    // the thumb: metacarpal (hidden in the thenar later), the proximal and distal phalanges, its nail on the outer side
    { const J = M.thumb, R = SA2_TH.r, T = sa2Tones(0.18), segs = [sa2Seg(J, R, 0, 1), sa2Seg(J, R, 0, 2)];
      ctx.save(); ctx.filter = 'blur(7px)'; ctx.fillStyle = 'rgba(40,18,8,0.35)'; segs.forEach(s => { sa2Cap(ctx, [s.a[0] + 8, s.a[1] + 12], s.ra, [s.b[0] + 8, s.b[1] + 12], s.rb); ctx.fill(); }); ctx.restore();
      ctx.fillStyle = SA2_INK; segs.forEach(s => { sa2Cap(ctx, s.a, s.ra, s.b, s.rb, lw); ctx.fill(); });
      ctx.fillStyle = T.b; segs.forEach(s => { sa2Cap(ctx, s.a, s.ra, s.b, s.rb); ctx.fill(); });
      segs.forEach(s => sa2Form(ctx, sa2SegPath(ctx, s), s.ra, T, { hiA: 0.6 }));
      // the IP crease and the nail (seen edge-on from above: a narrow plate along the outer side of the tip)
      const s = segs[1], an = Math.atan2(s.b[1] - s.a[1], s.b[0] - s.a[0]), L = Math.hypot(s.b[0] - s.a[0], s.b[1] - s.a[1]);
      ctx.save(); ctx.translate(s.a[0], s.a[1]); ctx.rotate(an);
      ctx.strokeStyle = col(SA_NOAH.skin.dark, 0.4); ctx.lineWidth = 1.8; ctx.lineCap = 'round'; for (const d of [-6, 2]) { ctx.beginPath(); ctx.moveTo(d, -s.ra * 0.85); ctx.quadraticCurveTo(d + 4, -s.ra * 0.4, d + 1, -s.ra * 0.1); ctx.stroke(); }
      { const x0 = L * 0.42, x1 = L + s.rb * 0.55, y0 = -s.rb * 0.86, y1 = -s.rb * 0.2;   // the nail plate, seen along its edge
        ctx.fillStyle = col(mix(SA_NOAH.skin.light, '#ecbcb0', 0.32), 0.96); ctx.beginPath(); ctx.moveTo(x0, y1); ctx.quadraticCurveTo(x0 - 6, (y0 + y1) / 2, x0 + 4, y0); ctx.lineTo(x1 - 6, y0 + 2); ctx.quadraticCurveTo(x1 + 2, (y0 + y1) / 2, x1 - 8, y1 + 2); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = col(SA_NOAH.skin.dark, 0.55); ctx.lineWidth = 1.6; ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.fillRect(x0 + 8, y0 + 4, (x1 - x0) * 0.6, 2.4); ctx.strokeStyle = col(SA_NOAH.skin.dark, 0.3); ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(x0 - 3, y1 + 3); ctx.quadraticCurveTo(x0 - 9, (y0 + y1) / 2, x0, y0 - 3); ctx.stroke(); }
      ctx.restore(); }
}
function lerp3(a, b, t) { return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]; }
// the parts over the bar: the back of the hand and the proximal phalanges (the backs of the fingers draped over the
// bar, the PIP knuckles at the top). Each finger is painted on its own layer and feathered into the back of the hand
// at its knuckle, so there is no seam where the finger leaves the hand.
function sa2HandOver(ctx, M, A) {
    const S = SA_NOAH.skin, lw = 3, white = A.white, tense = A.tense, T = sa2Tones(0);
    const D = M.dorsum.map(sa2Pj), cxD = D.reduce((s, q) => s + q[0], 0) / D.length, cyD = D.reduce((s, q) => s + q[1], 0) / D.length;
    const dPath = (dx = 0, dy = 0, sh = 0) => { const k = 1 - sh / 220; smoothPath(ctx, D.map(q => [cxD + (q[0] - cxD) * k + dx, cyD + (q[1] - cyD) * k + dy]), true, 0.5); };
    const prox = M.fingers.map((J, i) => sa2Seg(J, SA2_F[i].r, i, 0));
    // the union silhouette in ink, then the skin
    ctx.save(); ctx.fillStyle = SA2_INK; ctx.strokeStyle = SA2_INK; ctx.lineWidth = lw * 2; ctx.lineJoin = 'round';
    dPath(); ctx.fill(); ctx.stroke(); prox.forEach(s => { sa2Cap(ctx, s.a, s.ra, s.b, s.rb, lw); ctx.fill(); });
    ctx.fillStyle = T.b; dPath(); ctx.fill(); prox.forEach(s => { sa2Cap(ctx, s.a, s.ra, s.b, s.rb); ctx.fill(); });
    ctx.restore();
    // the back of the hand: a low dome lit from the upper left, the little-finger edge turning away into shade
    sa2Form(ctx, dPath, 150, T, { k: 0.26, soft: 0.4, hiA: 0.5, rim: false });
    { ctx.save(); dPath(); ctx.clip();
      const q0 = sa2Pj(M.mcp[3]), q1 = sa2Pj(lerp3(M.dorsum[10], M.dorsum[11], 0.5));
      ctx.fillStyle = lg(ctx, (q0[0] + q1[0]) / 2 - 150, 0, (q0[0] + q1[0]) / 2 + 60, 0, [[0, 'rgba(90,40,24,0)'], [1, 'rgba(90,40,24,0.28)']]); ctx.fillRect(-500, -500, W + 1000, H + 1000);
      // the extensor tendons fanning from the wrist to the knuckles: broad, soft, standing up as he grips
      const wr = sa2Pj(lerp3(M.dorsum[12], M.dorsum[13], 0.5)), kn = M.mcp.map(sa2Pj); ctx.lineCap = 'round'; ctx.filter = 'blur(3px)';
      for (let i = 0; i < 4; i++) { const x0 = wr[0] + (i - 1.5) * 30, y0 = wr[1] + 20, k = kn[i], mx = lerp(x0, k[0], 0.55), my = lerp(y0, k[1], 0.55) + 8;
          ctx.strokeStyle = col(_lt(S.light, 0.2), 0.035 + 0.1 * tense); ctx.lineWidth = 13 - 2 * i; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(mx, my, k[0] - 3, k[1] + 30); ctx.stroke();
          ctx.strokeStyle = col(S.dark, 0.02 + 0.07 * tense); ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x0 + 10, y0); ctx.quadraticCurveTo(mx + 11, my + 2, k[0] + 9, k[1] + 34); ctx.stroke(); }
      // a soft vein over the back of the hand, the stipple of the skin
      const v0 = sa2Pj(lerp3(M.dorsum[13], M.dorsum[14], 0.4)), v1 = sa2Pj(lerp3(M.mcp[1], M.mcp[2], 0.5)); ctx.filter = 'blur(4px)';
      ctx.strokeStyle = 'rgba(96,110,150,0.1)'; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(v0[0], v0[1]); ctx.bezierCurveTo(v0[0] + 70, v0[1] - 140, v1[0] - 30, v1[1] + 150, v1[0] + 6, v1[1] + 70); ctx.stroke();
      ctx.filter = 'none'; const r = rngFrom(5151), bx = Math.min(...D.map(q => q[0])), by = Math.min(...D.map(q => q[1]));
      for (let k2 = 0; k2 < 300; k2++) { ctx.fillStyle = r() < 0.5 ? col(S.dark, 0.05) : col(S.light, 0.08); ctx.fillRect(bx + r() * 420, by + r() * 480, 2, 2); }
      ctx.restore(); }
    // the fingers, little -> index (the index, nearest the eye, overlaps the middle)
    const Lc = pooled('sa2FL', W, H), x = Lc.getContext('2d'), m = ctx.getTransform();
    for (let i = 3; i >= 0; i--) { const s = prox[i], c = clamp(A.curl[i]), an = Math.atan2(s.b[1] - s.a[1], s.b[0] - s.a[0]), ux = Math.cos(an), uy = Math.sin(an);
        x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W, H); x.setTransform(m);
        // a soft shadow cast on the neighbour and the hand (the key comes from the upper left)
        x.save(); dPathOn(x, D, cxD, cyD); prox.forEach(p => sa2Cap(x, p.a, p.ra, p.b, p.rb)); x.clip();
        x.filter = 'blur(7px)'; x.fillStyle = 'rgba(80,34,18,0.3)'; sa2Cap(x, [s.a[0] + 11, s.a[1] + 9], s.ra, [s.b[0] + 11, s.b[1] + 9], s.rb); x.fill(); x.restore();
        x.strokeStyle = SA2_INK; x.lineWidth = 2.6; sa2Cap(x, s.a, s.ra, s.b, s.rb); x.stroke();
        x.fillStyle = T.b; sa2Cap(x, s.a, s.ra - 0.6, s.b, s.rb - 0.6); x.fill();
        sa2Form(x, (dx, dy, sh) => sa2Cap(x, [s.a[0] + dx, s.a[1] + dy], Math.max(1, s.ra - 0.6 - sh), [s.b[0] + dx, s.b[1] + dy], Math.max(1, s.rb - 0.6 - sh)), s.rb, T, { k: 0.4, hiA: 0.7 });
        // the PIP knuckle at the top of the arch: blanching white as he squeezes; a pink flush below it
        const kc = mix(mix(S.light, '#fff0e8', 0.3 + 0.5 * white), '#ffffff', 0.15 * white);
        x.fillStyle = rg(x, s.b[0] - s.rb * 0.25, s.b[1] - s.rb * 0.2, 1, s.rb, [[0, col(kc, 0.45 + 0.45 * white)], [0.6, col(kc, 0.15)], [1, col(kc, 0)]]); ellipse(x, s.b[0], s.b[1], s.rb, s.rb); x.fill();
        const mxp = lerp(s.a[0], s.b[0], 0.5), myp = lerp(s.a[1], s.b[1], 0.5);
        x.fillStyle = rg(x, mxp, myp, 1, s.ra, [[0, `rgba(222,120,104,${0.05 + 0.13 * c})`], [1, 'rgba(222,120,104,0)']]); ellipse(x, mxp, myp, s.ra, s.ra); x.fill();
        // wrinkles across the PIP when the finger is straight; stretched smooth as it curls
        x.save(); x.translate(s.b[0], s.b[1]); x.rotate(an); x.strokeStyle = col(S.dark, 0.06 + 0.3 * (1 - c)); x.lineCap = 'round';
        for (let k = 0; k < 3; k++) { const px = -s.rb * (0.4 + 0.2 * k), hw = s.rb * (0.48 - 0.07 * k); x.lineWidth = 1.7 - 0.3 * k; x.beginPath(); x.moveTo(px, -hw); x.quadraticCurveTo(px + 4, 0, px, hw); x.stroke(); }
        x.restore();
        // feather the layer into the hand at the knuckle (transparent behind the MCP, opaque a little in front of it)
        x.globalCompositeOperation = 'destination-in';
        x.fillStyle = lg(x, s.a[0] - ux * s.ra * 0.35, s.a[1] - uy * s.ra * 0.35, s.a[0] + ux * s.ra * 0.55, s.a[1] + uy * s.ra * 0.55, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,1)']]);
        x.fillRect(-500, -500, W + 1000, H + 1000); x.globalCompositeOperation = 'source-over';
        ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(Lc, 0, 0); ctx.restore();
    }
    // the MCP knuckles along the top of the hand, the dimples between them
    M.mcp.forEach((mc, i) => { const q = sa2Pj([mc[0], mc[1] + SA2_F[i].r[0] * 0.55, mc[2] - 0.15]), r0 = sa2Rad(mc, SA2_F[i].r[0]);
        const kc = mix(mix(S.light, '#fff0e8', 0.3 + 0.5 * white), '#ffffff', 0.12 * white);
        ctx.fillStyle = rg(ctx, q[0] - r0 * 0.2, q[1], 1, r0 * 0.9, [[0, col(kc, 0.42 + 0.34 * white)], [0.65, col(kc, 0.1)], [1, col(kc, 0)]]); ellipse(ctx, q[0], q[1] + r0 * 0.1, r0 * 0.95, r0 * 0.72); ctx.fill();
        if (i < 3) { const n = M.mcp[i + 1], v = sa2Pj([(mc[0] + n[0]) / 2, (mc[1] + n[1]) / 2 + 0.3, (mc[2] + n[2]) / 2 - 1.0]);
            ctx.fillStyle = rg(ctx, v[0], v[1], 1, r0 * 0.6, [[0, 'rgba(110,50,30,0.2)'], [1, 'rgba(110,50,30,0)']]); ellipse(ctx, v[0], v[1], r0 * 0.45, r0 * 0.75); ctx.fill(); } });
}
function dPathOn(x, D, cx, cy) { smoothPath(x, D, true, 0.5); }
// the hand, bar and arm cast on the door (the light falls down and to the right: the shadow lies below right)
function sa2CastShadow(ctx, M, A) {
    const c = pooled('sa2HS', W, H), x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W, H); x.fillStyle = '#000';
    const S = p => sa2Pj(sa2OnDoor(p)), cap = (p, rp, q, rq) => { sa2Cap(x, S(p), sa2Rad(sa2OnDoor(p), rp), S(q), sa2Rad(sa2OnDoor(q), rq)); x.fill(); };
    cap([0, 0, SA2_DZ - 0.6], 0.95, [0, 0, 0], 0.95); cap(sa2Rot([0, 0, 0], A.th), SA2_BR, sa2Rot([SA2_BAR_L, 0, 0], A.th), SA2_BR);
    M.fingers.forEach((J, i) => { for (let j = 0; j < 3; j++) cap(J[j], SA2_F[i].r[j], J[j + 1], SA2_F[i].r[j + 1]); });
    for (let j = 0; j < 3; j++) cap(M.thumb[j], SA2_TH.r[j], M.thumb[j + 1], SA2_TH.r[j + 1]);
    x.beginPath(); M.dorsum.forEach((p, i) => { const q = S(p); i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1]); }); x.closePath(); x.fill();
    { const w = sa2Rot([6.6 + M.off[0], 2.0 + M.off[1], -9.8 + M.off[2]], A.th); cap(w, 3.2, [16, -18, -40], 4.6); }
    ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.filter = 'blur(13px)'; ctx.globalAlpha = 0.5; ctx.drawImage(c, 0, 0);
    ctx.filter = 'blur(4px)'; ctx.globalAlpha = 0.18; ctx.drawImage(c, 0, 0); ctx.restore();
}
function sa2DrawArm(ctx) {
    const a = sa2Pj([0, 0, SA2_DZ - 0.55]), b = sa2Pj([0, 0, 0]), ra = sa2Rad([0, 0, SA2_DZ - 0.55], 0.95), rb = sa2Rad([0, 0, 0], 0.95);
    ctx.fillStyle = SA2_INK; sa2Cap(ctx, a, ra, b, rb, 2.4); ctx.fill();
    ctx.fillStyle = lg(ctx, a[0] - ra, 0, a[0] + ra, 0, [[0, '#7d838c'], [0.22, '#f4f6f8'], [0.45, '#c4c9cf'], [0.8, '#6c727b'], [1, '#4e535b']]); sa2Cap(ctx, a, ra, b, rb); ctx.fill();
    // the collar where it leaves the rose
    const cl = sa2Disk(0, 0, SA2_DZ - 0.62, 1.25); ctx.fillStyle = '#8a9099'; sa2Poly(ctx, cl); ctx.fill(); ctx.strokeStyle = 'rgba(30,32,38,0.5)'; ctx.lineWidth = 2; ctx.stroke();
}
function sa2DrawBar(ctx, M, A) {
    const p0 = sa2Rot([0, 0, 0], A.th), p1 = sa2Rot([SA2_BAR_L, 0, 0], A.th), a = sa2Pj(p0), b = sa2Pj(p1), r0 = sa2Rad(p0, SA2_BR), r1 = sa2Rad(p1, SA2_BR);
    const an = Math.atan2(b[1] - a[1], b[0] - a[0]), L = Math.hypot(b[0] - a[0], b[1] - a[1]), R = (r0 + r1) / 2;
    ctx.save(); ctx.translate(a[0], a[1]); ctx.rotate(an);
    ctx.fillStyle = SA2_INK; sa2Cap(ctx, [0, 0], r0, [L, 0], r1, 2.4); ctx.fill();
    ctx.fillStyle = lg(ctx, 0, -R, 0, R, [[0, '#cdd2d8'], [0.1, '#ffffff'], [0.26, '#e6eaee'], [0.52, '#a4aab2'], [0.8, '#626871'], [0.92, '#7a808a'], [1, '#4b5058']]);
    sa2Cap(ctx, [0, 0], r0, [L, 0], r1); ctx.fill();
    ctx.save(); sa2Cap(ctx, [0, 0], r0, [L, 0], r1); ctx.clip();
    ctx.strokeStyle = 'rgba(255,240,215,0.3)'; ctx.lineWidth = 1.1; for (let k = 0; k < 14; k++) { const y = -R + 4 + k * R / 7.5; ctx.beginPath(); ctx.moveTo(30, y); ctx.lineTo(L - 40, y + 0.6); ctx.stroke(); }
    ctx.fillStyle = 'rgba(255,214,160,0.2)'; ctx.fillRect(0, -R * 0.62, L, R * 0.18);
    // the hand on the bar: contact occlusion at both edges of the grip, its cast shadow on the bar beyond the little
    // finger (the key comes from the left), the thumb's shadow under it
    const ux = q => { const p = sa2Pj(sa2Rot(q, A.th)); return (p[0] - a[0]) * Math.cos(an) + (p[1] - a[1]) * Math.sin(an); };
    const xe0 = ux([M.dorsum[0][0] + 0.0, 0, 0]) , xe1 = ux([SA2_F[3].m[0] + 0.9, 0, 0]);
    ctx.fillStyle = lg(ctx, xe0 - 40, 0, xe0 + 6, 0, [[0, 'rgba(40,20,10,0)'], [1, 'rgba(40,20,10,0.5)']]); ctx.fillRect(xe0 - 40, -R, 46, 2 * R);
    ctx.fillStyle = lg(ctx, xe1 - 6, 0, xe1 + 150, 0, [[0, 'rgba(40,20,10,0.6)'], [0.35, 'rgba(40,20,10,0.3)'], [1, 'rgba(40,20,10,0)']]); ctx.fillRect(xe1 - 6, -R, 156, 2 * R);
    ctx.restore();
    // the end cap's highlight and the outline
    ctx.fillStyle = 'rgba(255,255,255,0.5)'; ellipse(ctx, L - r1 * 0.45, -r1 * 0.45, r1 * 0.22, r1 * 0.14); ctx.fill();
    ctx.restore();
}

// ---- the sleeve: the hoodie's ribbed cuff bunched over the wrist, the forearm in the soft sleeve running toward him
// (out of frame at the lower right). In screen space: w = the cuff's centre on the wrist, e = a point down the
// forearm, s = scale (1 = 43 px per cm).
function sa2Sleeve(ctx, w, e, s) {
    const hc = SA_NOAH.hoodCol, a = Math.atan2(e[1] - w[1], e[0] - w[0]), L = Math.hypot(e[0] - w[0], e[1] - w[1]) / s;
    ctx.save(); ctx.translate(w[0], w[1]); ctx.rotate(a); ctx.scale(s, s);   // local: x along the arm toward him
    const half = x => lerp(150, 262, clamp(x / L)) + 8 * Math.sin(x / 90 + 1.3);
    const sl = []; for (let i = 0; i <= 12; i++) { const x = lerp(60, L + 200, i / 12); sl.push([x, -half(x)]); } for (let i = 12; i >= 0; i--) { const x = lerp(60, L + 200, i / 12); sl.push([x, half(x) * 0.96]); }
    ctx.save(); ctx.filter = 'blur(16px)'; ctx.fillStyle = 'rgba(30,16,8,0.35)'; ctx.translate(20, 30); smoothPath(ctx, sl, true, 0.4); ctx.fill(); ctx.restore();
    ctx.fillStyle = SA2_INK; ctx.strokeStyle = SA2_INK; ctx.lineWidth = 5; ctx.lineJoin = 'round'; smoothPath(ctx, sl, true, 0.4); ctx.stroke();
    smoothPath(ctx, sl, true, 0.4);
    ctx.fillStyle = lg(ctx, 0, -260, 0, 260, [[0, col(_lt(hc, 0.24))], [0.35, col(_lt(hc, 0.06))], [0.7, col(_dk(hc, 0.2))], [1, col(_dk(hc, 0.42))]]); ctx.fill();
    ctx.save(); smoothPath(ctx, sl, true, 0.4); ctx.clip();
    const r = rngFrom(2026);
    for (let k = 0; k < 7; k++) { const x0 = 90 + k * 42 + r() * 14, ys = (k % 2 ? 1 : -1);
        ctx.strokeStyle = col(_dk(hc, 0.4), 0.38); ctx.lineWidth = 5 + r() * 4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x0, -half(x0) * 0.9); ctx.quadraticCurveTo(x0 + 30 * ys, -20 + r() * 40, x0 + 10, half(x0) * 0.85); ctx.stroke();
        ctx.strokeStyle = col(_lt(hc, 0.3), 0.3); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x0 - 8, -half(x0) * 0.85); ctx.quadraticCurveTo(x0 + 22 * ys, -24 + r() * 40, x0 + 2, half(x0) * 0.8); ctx.stroke(); }
    for (let k = 0; k < 4; k++) { const y0 = -120 + k * 75 + r() * 20; ctx.strokeStyle = col(_dk(hc, 0.32), 0.25); ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(380, y0); ctx.bezierCurveTo(600, y0 + 20, 800, y0 - 10, L + 200, y0 + 30); ctx.stroke(); }
    for (let k = 0; k < 900; k++) { ctx.fillStyle = r() < 0.5 ? col(_dk(hc, 0.3), 0.08) : col(_lt(hc, 0.4), 0.07); ctx.fillRect(r() * (L + 200), -300 + r() * 600, 2, 2); }
    ctx.strokeStyle = col(_dk(hc, 0.45), 0.45); ctx.lineWidth = 2; ctx.setLineDash([7, 5]); ctx.beginPath(); ctx.moveTo(120, -half(120) * 0.55); ctx.quadraticCurveTo(L * 0.5, -half(L * 0.5) * 0.5, L + 200, -half(L) * 0.5); ctx.stroke(); ctx.setLineDash([]);
    ctx.restore();
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.strokeStyle = col(_lt(hc, 0.6), 0.35); ctx.lineWidth = 5; ctx.beginPath(); for (let i = 0; i <= 12; i++) { const x = lerp(70, L + 200, i / 12); i ? ctx.lineTo(x, -half(x) + 4) : ctx.moveTo(x, -half(x) + 4); } ctx.stroke(); ctx.restore();
    // the ribbed cuff: a thick band round the wrist, its edge rolled onto the back of the hand; ribs across it
    const cw0 = 138, cw1 = 152, c0 = -54, c1 = 86;
    const cuff = [[c0, -cw0 + 6], [c0 - 12, -cw0 * 0.5], [c0 - 16, 0], [c0 - 12, cw0 * 0.5], [c0, cw0 - 6], [c1, cw1], [c1 + 8, 0], [c1, -cw1]];
    ctx.save(); ctx.filter = 'blur(8px)'; ctx.fillStyle = 'rgba(30,14,6,0.45)'; ctx.translate(-16, 6); smoothPath(ctx, cuff, true, 0.5); ctx.fill(); ctx.restore();
    ctx.fillStyle = SA2_INK; ctx.lineWidth = 5; smoothPath(ctx, cuff, true, 0.5); ctx.stroke();
    smoothPath(ctx, cuff, true, 0.5); ctx.fillStyle = lg(ctx, 0, -160, 0, 160, [[0, col(_lt(hc, 0.18))], [0.4, col(hc)], [1, col(_dk(hc, 0.4))]]); ctx.fill();
    ctx.save(); smoothPath(ctx, cuff, true, 0.5); ctx.clip();
    for (let k = -24; k <= 24; k++) { const y = k * 6.6; ctx.strokeStyle = col(_dk(hc, 0.38), 0.5); ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(c0 - 20, y); ctx.quadraticCurveTo((c0 + c1) / 2, y + 3 * Math.sin(k), c1 + 12, y * 1.08); ctx.stroke();
        ctx.strokeStyle = col(_lt(hc, 0.25), 0.3); ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(c0 - 20, y + 2.6); ctx.quadraticCurveTo((c0 + c1) / 2, y + 5.6, c1 + 12, y * 1.08 + 2.6); ctx.stroke(); }
    ctx.fillStyle = lg(ctx, c0 - 16, 0, c0 + 24, 0, [[0, col(_lt(hc, 0.3), 0.8)], [1, col(hc, 0)]]); ctx.fillRect(c0 - 20, -200, 50, 400);
    ctx.fillStyle = lg(ctx, c1 - 30, 0, c1 + 10, 0, [[0, col(_dk(hc, 0.4), 0)], [1, col(_dk(hc, 0.5), 0.6)]]); ctx.fillRect(c1 - 30, -200, 50, 400);
    ctx.restore();
    ctx.restore();
}
// the performance: per-finger curl, lift, blanching, tendon tension, the press
function sa2DoorAct(t) {
    // hesitation: resting lightly (curl ~0.55), the fingers loosen and lift one after another (index first) 0.07-0.22
    // and settle back 0.22-0.31; the grip on the 0.330 pluck (a hard squeeze, a small overshoot); held 0.33-0.65
    const lagI = [0, 0.03, 0.05, 0.085];
    // V4 (the loop's run-up, t < 0 only, drawn by E2 at 59.13-60.87): the hand on the lever is not held still; the
    // fingers loosen one after another and settle back (-1.15..-0.45, index first, a small rise of the hand with it),
    // so frame 0 and everything after it are exactly as before
    const pre = i => t < -0.45 ? Math.pow(Math.sin(Math.PI * clamp((t + 1.15 - 0.05 * i) / 0.65)), 2) : 0;
    const curl = lagI.map((lg_, i) => {
        const up = easeInOut(clamp((t - 0.07 - lg_) / 0.12), 2), down = easeInOut(clamp((t - 0.22 - lg_ * 0.6) / 0.09), 2), grip = backOut(clamp((t - 0.318 - lg_ * 0.4) / 0.1), 1.6);
        const lifted = lerp(0.55, i === 0 ? 0.05 : 0.22, up), settled = lerp(lifted, 0.6, down);
        return lerp(settled, 1.0, grip) - 0.025 * Math.sin(t * 31 + i * 1.7) * clamp((t - 0.4) / 0.2) - (i === 0 ? 0.16 : 0.09) * pre(i);
    });
    const lift = easeInOut(clamp((t - 0.07) / 0.14), 2) * (1 - easeInOut(clamp((t - 0.22) / 0.1), 2)) + 0.35 * pre(0);
    const tense = clamp(0.15 + 0.85 * easeOut(clamp((t - 0.32) / 0.12), 2)), white = 0.8 * easeInOut(clamp((t - 0.36) / 0.3), 2);
    const press = easeOut(clamp((t - 0.653) / 0.13), 2.2), clunk = t > 0.765 ? Math.exp(-(t - 0.765) / 0.05) : 0;
    const thumb = lerp(0.35, 1, easeOut(clamp((t - 0.3) / 0.1), 2)) - 0.5 * lift + 0.12 * pre(1);
    const tr = saTremor(t, (0.7 + 1.6 * easeInOut(clamp((t - 0.33) / 0.3), 2)) * (1 - 0.6 * press), 5);
    return { curl, lift, tense, white, press, clunk, thumb, th: 0.46 * press + 0.006 * clunk - 0.012 * pre(0), tx: tr.x / 58, ty: -tr.y / 58 + 0.008 * pre(1), tr };
}
shot(0, 0.8696, (ctx, lt, t) => {
    const A = sa2DoorAct(t), M = sa2HandModel(A);
    // the camera: a slow creep in (V3: already moving on frame 0), a breath (rise 0.1-0.33, held, out after the press), the latch's knock at 0.765
    const z = 1.0 + 0.05 * (0.35 * clamp(t / 0.87) + 0.65 * easeInOut(clamp(t / 0.87), 2)), br = -5 * easeInOut(clamp((t - 0.08) / 0.25), 2) + 6 * easeInOut(clamp((t - 0.66) / 0.2), 2), dr = saDrift(t, 7, 3);
    ctx.save(); ctx.translate(W / 2, H * 0.55); ctx.scale(z, z); ctx.rotate(-0.01 + 0.004 * Math.sin(t * 1.3)); ctx.translate(-W / 2 + dr.x, -H * 0.55 + dr.y + br + 5 * A.clunk);
    ctx.drawImage(sa2DoorBack(), 0, 0);
    sa2CastShadow(ctx, M, A);
    sa2DrawArm(ctx);
    sa2HandUnder(ctx, M, A);
    sa2DrawBar(ctx, M, A);
    sa2HandOver(ctx, M, A);
    // the cuff on the wrist; the forearm pivots about the elbow (off frame, lower right) as the wrist drops
    const w3 = sa2Rot([6.5 + M.off[0], 2.1 + M.off[1], -10.2 + M.off[2]], A.th), w = sa2Pj(w3), e = sa2Pj([17, -16, -36]);
    sa2Sleeve(ctx, w, e, sa2Rad(w3, 1) / 43);
    ctx.restore();
    saKeyWash(ctx, 0.95, 0.5, '#ffe6c4', '#2a1a14');
    saTunnel(ctx, 0.12 + 0.18 * easeInOut(clamp((t - 0.33) / 0.4), 2), { cx: 600, cy: 980, r: 640, blur: 4 });
}, { post: { grade: SA_GRADE.school, vig: 0.95, grain: 0.07 } });

// ---------------------------------------------------------------- shot 2: the door swings in on a busy class; the turn
// the walk-in (V1's path), then the compression: from the first eyes (1.74) the lens lengthens while he drifts half a
// step back, so the room flattens and the class looms closer; the heartbeat pumps the frame, the edges close in
function sa2LookCam(pos, T, f, bias = 0, o = {}) { const dx = T[0] - pos[0], dz = T[2] - pos[2]; return saCam(Object.assign({ pos, yaw: Math.atan2(dx, dz), pitch: Math.atan2(T[1] - pos[1], Math.hypot(dx, dz)) + bias, f }, o)); }
function sa2Cam2(t) {
    const walk = easeInOut(clamp((t - 0.9) / 0.9), 2), pan = easeInOut(clamp((t - 0.92) / 0.86), 2.2);
    const recoil = 0.07 * easeOut(clamp((t - 1.76) / 0.22), 2), comp = easeInOut(clamp((t - 1.84) / 1.2), 2);
    const bob = 0.012 * Math.sin(clamp((t - 0.9) / 0.9) * Math.PI * 2) * (1 - walk * 0.5);
    const T = svM([3.1, 1.25, 4.2], [0.1, 0.98, 3.85], pan);
    const p0 = [lerp(3.6, 3.36, walk), 1.6 + bob - 0.01 * Math.sin(t * 1.7), lerp(-0.42, 0.55, walk)], d = svN(svS(T, p0));
    const pos = svA(p0, svK(d, -(recoil + 0.24 * comp)));
    return sa2LookCam(pos, svA(T, [0.006 * Math.sin(t * 1.3), 0.004 * Math.sin(t * 1.1), 0]), lerp(1150, 1420, walk) * (1 + 0.38 * comp), -0.07 - 0.02 * comp);
}
function sa2Contrast(ctx, a) { if (a <= 0) return; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'soft-light'; ctx.globalAlpha = a; ctx.drawImage(ctx.canvas, 0, 0); ctx.restore(); }
function sa2Pump(ctx, t, k = 0.009, cx = W / 2, cy = H * 0.45) { const p = 1 + k * saHeart(t); ctx.translate(cx, cy); ctx.scale(p, p); ctx.translate(-cx, -cy); }
shot(0.8696, 3.0435, (ctx, lt, t) => {
    const C = sa2Cam2(t), Lt = LT_SA_SCHOOL, op = easeOut(clamp((t - 0.8696) / 0.55), 2.4);
    ctx.save(); sa2Pump(ctx, t);
    sa2Classroom(ctx, C, t, Lt, {});
    const P = saDoorLeaf(ctx, C, lerp(0.5, 1.62, op), Lt); saFrontWallOut(ctx, C); saDoorLever(ctx, C, P, 1 - easeOut(clamp((t - 1.05) / 0.2), 2));
    ctx.restore();
    sa2Contrast(ctx, 0.35); saKeyWash(ctx, 0.2, 0.55, '#ffe6c4', '#1e1a2a');
    saTunnel(ctx, 0.08 + 0.32 * easeInOut(clamp((t - 1.8) / 1.2), 2) + 0.14 * saHeart(t), { cx: 520, cy: 860, r: 620, blur: 6 });
}, { post: (lt, t) => ({ grade: saGradeMix(0.35 * easeOut(clamp((t - 1.74) / 0.9), 2)), vig: 0.8 + 0.3 * easeOut(clamp((t - 1.74) / 0.6), 2) + 0.25 * saHeart(t), grain: 0.07 }) });
// ---------------------------------------------------------------- shot 3: STOP, ECU his eye, the class in it
// the V1 eye (saEyeECU in sa_shots_open.js) with the V2 class reflected in the cornea: the stare at 2.98 rendered
// once from the doorway and squeezed like a convex mirror. The band is silent; one heartbeat (3.06) pumps the frame,
// dilates the pupil a touch and breathes the dark in from the edges; the double blink on the echo notes stays.
function sa2ReflImage() {
    const big = mkCanvas(W, H), b = big.getContext('2d'), C = sa2Cam2(2.98);
    b.fillStyle = '#000'; b.fillRect(0, 0, W, H); sa2Classroom(b, C, 2.98, LT_SA_SCHOOL, {});
    const N = 256, src = mkCanvas(N, N), sx = src.getContext('2d'); sx.drawImage(big, 40, 470, 1000, 640, 0, 0, N, N);
    const pass = (from, horiz) => { const c = mkCanvas(N, N), x = c.getContext('2d'), S = 64;
        for (let i = 0; i < S; i++) { const u0 = i / S, u1 = (i + 1) / S, m = u => 0.5 + Math.sin((u - 0.5) * Math.PI) / 2, a = m(u0) * N, bb = m(u1) * N;
            if (horiz) x.drawImage(from, u0 * N, 0, N / S + 0.5, N, a, 0, bb - a + 0.5, N); else x.drawImage(from, 0, u0 * N, N, N / S + 0.5, 0, a, N, bb - a + 0.5); }
        return c; };
    return pass(pass(src, true), false);
}
shot(3.0435, 3.4783, (ctx, lt, t) => {
    if (!SA_REFL.v2) { SA_REFL.img = sa2ReflImage(); SA_REFL.v2 = true; }
    const hb = saHeart(t), A = 430 + 36 * easeOut(lt / 0.435, 2), bl = Math.max(saBlink(t * 1.6, [3.155 * 1.6]), saBlink(t * 1.6, [3.317 * 1.6]));
    ctx.save(); sa2Pump(ctx, t, 0.014, 560, 1000);
    ctx.translate(540, 1000); ctx.rotate(-0.035); ctx.translate(-540, -1000);
    saEyeECU(ctx, 560, 1000, A, -1, { t, open: 1.12, blink: bl, fear: 1, lookX: 0.06, lookY: -0.05, pupil: 0.8 + 0.18 * hb, tremor: 2.2 * (1 - easeOut(lt / 0.3, 2)) + 1.2 * hb, refl: 0.5 });
    const hc = SA_NOAH.hairCol, r = rngFrom(808); ctx.translate(0, 120);
    for (let k = 0; k < 7; k++) { const x0 = -80 + k * 70 + r() * 30, x1 = x0 + 60 + r() * 70, y1 = 250 + r() * 160 - k * 14, w = 60 + r() * 40;
        ctx.fillStyle = lg(ctx, x0, 0, x0 + w, 0, [[0, col(_dk(hc, 0.3))], [0.5, col(_lt(hc, 0.12))], [1, col(_dk(hc, 0.2))]]);
        ctx.beginPath(); ctx.moveTo(x0, -40); ctx.bezierCurveTo(x0 + 10, y1 * 0.5, x1 - 30, y1 - 40, x1, y1); ctx.bezierCurveTo(x1 - 6, y1 - 60, x0 + w + 20, y1 * 0.45, x0 + w, -40); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = col(_lt(hc, 0.35), 0.35); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x0 + w * 0.45, -40); ctx.bezierCurveTo(x0 + w * 0.5, y1 * 0.5, x1 - 20, y1 - 50, x1 - 8, y1 - 14); ctx.stroke(); }
    ctx.restore();
    saTunnel(ctx, 0.3 + 0.3 * hb, { cx: 560, cy: 1000, r: 600, blur: 8 });
}, { post: (lt, t) => ({ grade: SA_GRADE.anx, vig: 1.12 + 0.3 * saHeart(t), grain: 0.075 }) });
// ---------------------------------------------------------------- shot 4: the room closes in (title)
// on the title accent the camera slides back toward the doorway while the lens tightens, so the middle of the class
// keeps its size and the back rows and walls loom forward (a dolly-out / zoom-in); a slow dutch tilt. Every face
// stays on him; each stare hardens on its own clock (no two together): brows lower, heads tip, some lean in.
function sa2Cam4(t) {
    const k = clamp((t - 3.4783) / 1.74), u = 0.82 * easeInOut(k, 2.2) + 0.18 * k, T = [0.05, 1.12, 4.0];   // V3: still drifting into the cut
    const pos = svM([2.6, 1.6, 0.25], [3.95, 1.66, -1.7], u), sc = lerp(520, 600, u);
    return sa2LookCam(svA(pos, [0.005 * Math.sin(t * 1.3), 0.004 * Math.sin(t * 1.7), 0]), T, sc * svL(svS(T, pos)), 0, { cy: 1010 });
}
function sa2Hard4(S, t) { const j = hash(S.seed * 3.7 + 11), d0 = 3.42 + 0.55 * j; return easeInOut(clamp((t - d0) / (0.9 + 0.5 * hash(S.seed + 2))), 2); }
shot(3.4783, 5.2174, (ctx, lt, t) => {
    const C = sa2Cam4(t), Lt = LT_SA_SCHOOL, u = 0.82 * easeInOut(clamp(lt / 1.74), 2) + 0.18 * clamp(lt / 1.74);
    ctx.save(); sa2Pump(ctx, t, 0.008, 540, 1000);
    ctx.translate(540, 1000); ctx.rotate(-0.04 * u); ctx.translate(-540, -1000);
    // depth of field: focus between the middle rows, pulled a little toward the back as they loom; people stay
    // readable (at most 2.4 px), the far wall softer, the teacher's desk sliding into the foreground soft
    const zf = saToCam(C, 0.05, 1.12, 4.0)[2] + 0.6 * u, dz = z => C.f * Math.abs(1 / zf - 1 / z);
    sa2Classroom(ctx, C, t, Lt, { hard: sa2Hard4, dof: z => clamp(0.007 * dz(z), 0, 2.4), bgBlur: clamp(0.012 * dz(saToCam(C, 0, 1.5, SA_ROOM.z1)[2]), 0, 4), deskBlur: clamp(0.016 * dz(saToCam(C, 1.85, 0.8, 1.05)[2]), 3, 9) });
    ctx.restore();
    sa2Contrast(ctx, 0.35); saKeyWash(ctx, 0.2, 0.55, '#e6ecff', '#141a2e');
    saTunnel(ctx, 0.22 + 0.2 * u + 0.14 * saHeart(t), { cx: 540, cy: 1000, r: 640, blur: 6 });
}, { post: (lt, t) => ({ grade: saGradeMix(0.4 + 0.45 * easeInOut(clamp(lt / 1.74), 2)), vig: 1.05 + 0.25 * easeInOut(clamp(lt / 1.74), 2) + 0.25 * saHeart(t), grain: 0.072 }) });
