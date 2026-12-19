// agent K: walk QC bench. #{"w":[{P:'w1',X0,Z0,head,v,cad,ph,first,bag,nat,lean}], "t":T, "dts":[...], "cam":{f,hy,Y,X}, "crop":[x,y,w,h]}
// draws each walker at t + dt for every dt as translucent ghosts on one floor (planted feet stay crisp: they overlap),
// and the floor contact line; with "strip": true the times are drawn side by side instead
'use strict';
let KW_C, KW_X;
window.ready = (async () => { for (const [n, u] of [['Inter', '../assets/fonts/Inter-VF.ttf']]) { const f = new FontFace(n, `url(${u})`, { weight: '100 900' }); await f.load(); document.fonts.add(f); }
    KW_C = document.getElementById('c'); KW_X = KW_C.getContext('2d'); })();
window.renderFrame = function (t) {
    let A = {}; try { A = JSON.parse(decodeURIComponent(location.hash.slice(1))); } catch (e) { A = {}; }
    const ctx = KW_X; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#d8d0c0'; ctx.fillRect(0, 0, W, H);
    const C = cvCam(Object.assign({ f: 1500, cx: 540, hy: 700, X: 0, Y: 1.2 }, A.cam || {}));
    ctx.strokeStyle = 'rgba(0,0,0,0.18)'; ctx.lineWidth = 1;
    for (let z = 2; z <= 20; z++) { const a = cvP(C, -10, 0, z), b = cvP(C, 10, 0, z); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
    for (let x = -10; x <= 10; x++) { const a = cvP(C, x, 0, 2), b = cvP(C, x, 0, 20); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
    const Lt = { x: 0.6, key: '#fff0d4', amb: '#6a6070', rim: '#ffe2b0', rimK: 1.0, k: 1 };
    const T = A.t ?? t, dts = A.dts || [0], ws = A.w || [{ P: 'w1', X0: -1.2, Z0: 5, head: 0.9, v: 1.3 }];
    const off = pooled('kwOff', W, H), oc = off.getContext('2d');
    dts.forEach((dt, i) => { oc.setTransform(1, 0, 0, 1, 0, 0); oc.clearRect(0, 0, W, H);
        for (const w of ws) { const P = sB_P[w.P] || SS_HALL_PPL[w.P] || SS[w.P]; const o = Object.assign({ persp: true }, w); delete o.P; ssWalk(oc, C, P, Lt, T + dt, o); }
        ctx.save(); ctx.globalAlpha = dts.length > 1 ? Math.max(0.18, 1 / dts.length * 1.6) : 1; if (A.strip) { ctx.translate((i - (dts.length - 1) / 2) * (A.strip === true ? 120 : A.strip), 0); ctx.globalAlpha = 1; } ctx.drawImage(off, 0, 0); ctx.restore(); });
    if (A.crop) { const [x, y, w, h] = A.crop, g = pooled('kwCrop', w, h).getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(KW_C, x, y, w, h, 0, 0, w, h); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); const sc = Math.min(W / w, H / h); ctx.drawImage(g.canvas, 0, 0, w, h, 0, 0, w * sc, h * sc); }
    ctx.fillStyle = '#000'; ctx.font = '700 26px Inter'; ctx.fillText(`t ${T.toFixed(3)}  dts ${dts.length}`, 20, H - 30);
};
