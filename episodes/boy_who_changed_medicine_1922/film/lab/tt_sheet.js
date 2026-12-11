// model-sheet helpers: a 1080x1920 page drawn at 2x (2160x3840 bitmap), header, labelled cells, swatches
'use strict';
const SH = { W: 1080, H: 1920 };
function sheetInit(title, sub) {
    const c = document.getElementById('c'); c.width = 2160; c.height = 3840; c.style.width = '1080px'; c.style.height = '1920px';
    const x = c.getContext('2d'); x.setTransform(2, 0, 0, 2, 0, 0);
    x.fillStyle = lg(x, 0, 0, 0, SH.H, [[0, '#1c1410'], [1, '#0c0806']]); x.fillRect(0, 0, SH.W, SH.H);
    // paper grain
    const r = rngFrom(5); for (let k = 0; k < 2600; k++) { x.fillStyle = `rgba(255,230,200,${r() * 0.025})`; x.fillRect(r() * SH.W, r() * SH.H, 1 + r() * 2, 1 + r() * 2); }
    x.textAlign = 'center'; x.textBaseline = 'alphabetic';
    const g = x.createLinearGradient(0, 40, 0, 100); g.addColorStop(0, '#fff2d0'); g.addColorStop(0.55, '#f0c070'); g.addColorStop(1, '#9a5a1a');
    x.font = '700 50px Cinzel'; x.fillStyle = g; x.fillText(title, SH.W / 2, 92);
    x.font = '600 23px Inter'; x.fillStyle = '#d8c4a4'; x.fillText(sub, SH.W / 2, 132);
    x.strokeStyle = '#c8954a'; x.lineWidth = 1.5; x.beginPath(); x.moveTo(140, 150); x.lineTo(SH.W - 140, 150); x.stroke();
    return x;
}
// a cell: clipped panel with a lit backdrop, a label underneath
function cell(x, cx, cy, w, h, label, fn, o = {}) {
    x.save(); x.beginPath(); x.roundRect(cx - w / 2, cy - h / 2, w, h, 14); x.clip();
    x.fillStyle = rg(x, cx - w * 0.25, cy - h * 0.2, 10, Math.max(w, h) * 0.9, o.bg || [[0, '#4a2e1c'], [0.6, '#22140e'], [1, '#0e0806']]); x.fillRect(cx - w / 2, cy - h / 2, w, h);
    fn(x); x.restore();
    x.strokeStyle = 'rgba(232,180,90,0.45)'; x.lineWidth = 1.5; x.beginPath(); x.roundRect(cx - w / 2, cy - h / 2, w, h, 14); x.stroke();
    if (label) { x.textAlign = 'center'; x.font = '800 21px Inter'; x.fillStyle = '#f3e6cc'; x.fillText(label, cx, cy + h / 2 + 28);
        if (o.note) { x.font = '500 16px Inter'; x.fillStyle = '#b8a488'; x.fillText(o.note, cx, cy + h / 2 + 50); } }
}
function sheetText(x, str, X, Y, o = {}) { x.textAlign = o.align || 'left'; x.font = o.font || '500 18px Inter'; x.fillStyle = o.col || '#d8c4a4'; String(str).split('\n').forEach((l, i) => x.fillText(l, X, Y + i * (o.lh || 24))); }
async function sheetFonts() {
    for (const [n, u] of [['Cinzel', '../assets/fonts/Cinzel-VF.ttf'], ['Inter', '../assets/fonts/Inter-VF.ttf'], ['Cormorant Garamond', '../assets/fonts/CormorantGaramond-VF.ttf']]) { const f = new FontFace(n, `url(${u})`, { weight: '100 900' }); await f.load(); document.fonts.add(f); }
}
