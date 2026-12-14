// captions: THE ENGLISH SWEAT typography. Story captions in Inter ExtraBold (phone-legible), title in Cinzel Decorative.
// TikTok safe area: x 80..960, captions centred near y 1300 (above the description / icon column).
'use strict';
const path = require('path');
const { GlobalFonts } = require('@napi-rs/canvas');
const C = require('./core');
const K = require('./ink');
const { clamp, lerp, ease, W, H } = C;
const FD = path.join(C.ROOT, 'assets/fonts');
for (const f of require('fs').readdirSync(FD)) GlobalFonts.registerFromPath(path.join(FD, f));
const GOLD = '#f2c04e';

function wrap(g, words, maxW) {
  const lines = [[]]; let cur = 0;
  for (const w of words) { const ww = g.measureText(w.text + ' ').width; if (cur + ww > maxW && lines[lines.length - 1].length) { lines.push([]); cur = 0; } lines[lines.length - 1].push(w); cur += ww; }
  return lines;
}
// story caption: whole line rises in with a soft pop, key word(s) in gold, dark gradient band behind. o: {t0,t1,y,size,hl:Set}
function caption(g, text, t, o) {
  const { t0, t1 } = o; if (t < t0 || t > t1 + .3) return;
  const size = o.size || 68, y0 = o.y || 1290;
  const u = clamp((t - t0) / .28), out = clamp((t - t1) / .3);
  const a = ease.o(u) * (1 - out);
  g.save();
  g.font = `800 ${size}px Inter`; g.textBaseline = 'alphabetic'; g.textAlign = 'left';
  const words = text.split(' ').map((w, i) => ({ text: w, i }));
  const lines = (o.lines ? o.lines.map(L => L.split(' ').map(w => ({ text: w }))) : wrap(g, words, o.maxW || 860));
  const lh = size * 1.18, bh = lines.length * lh + size * .9;
  // band
  const by = y0 - size * 1.05 - (lines.length - 1) * lh / 2;
  const gr = g.createLinearGradient(0, by - 90, 0, by + bh + 90);
  gr.addColorStop(0, 'rgba(10,6,4,0)'); gr.addColorStop(.3, `rgba(10,6,4,${.5 * a})`); gr.addColorStop(.7, `rgba(10,6,4,${.5 * a})`); gr.addColorStop(1, 'rgba(10,6,4,0)');
  g.fillStyle = gr; g.fillRect(0, by - 90, W, bh + 180);
  let y = y0 - (lines.length - 1) * lh / 2 + (1 - ease.back(u)) * 26;
  const sc = .94 + .06 * ease.back(u);
  for (const L of lines) {
    const ws = L.map(w => g.measureText(w.text).width), sp = size * .27;
    const tot = ws.reduce((p, q) => p + q, 0) + sp * (L.length - 1);
    let x = W / 2 - tot / 2;
    L.forEach((w, j) => {
      const hl = o.hl && o.hl.has(w.text.replace(/[.,!?]/g, ''));
      g.save(); g.globalAlpha = a; g.translate(W / 2, y); g.scale(sc, sc); g.translate(-W / 2, -y);
      g.lineJoin = 'round'; g.lineWidth = size * .16; g.strokeStyle = 'rgba(12,7,4,.95)'; g.strokeText(w.text, x, y);
      g.fillStyle = 'rgba(0,0,0,.35)'; g.fillText(w.text, x + 3, y + 5);
      g.fillStyle = hl ? GOLD : '#fbf5ea'; g.fillText(w.text, x, y);
      g.restore();
      x += ws[j] + sp;
    });
    y += lh;
  }
  g.restore();
}
// narration subtitles, phrase by phrase (split at the pauses in the voice); words light up as spoken.
// o: {words:[{w,t}], groups:[[i..]], t1, y, size, hl}
function narration(g, t, o) {
  const size = o.size || 60;
  o.groups.forEach((grp, gi) => {
    const ta = o.words[grp[0]].t - .12, tb = gi + 1 < o.groups.length ? o.words[o.groups[gi + 1][0]].t - .12 : o.t1;
    if (t < ta || t > tb + (gi + 1 < o.groups.length ? 0 : .3)) return;
    const out = gi + 1 < o.groups.length ? clamp((t - (tb - .09)) / .08) : clamp((t - tb) / .3);
    const inn = clamp((t - ta) / .15);
    g.save(); g.font = `800 ${size}px Inter`; g.textAlign = 'left';
    const lines = wrap(g, grp.map(i => ({ text: o.words[i].w, i })), o.maxW || 840);
    const lh = size * 1.2; let y = (o.y || 1290) - (lines.length - 1) * lh / 2;
    const by = y - size * 1.1, a = inn * (1 - out);
    const gr = g.createLinearGradient(0, by - 80, 0, by + lines.length * lh + 120);
    gr.addColorStop(0, 'rgba(10,6,4,0)'); gr.addColorStop(.3, `rgba(10,6,4,${.55 * a})`); gr.addColorStop(.7, `rgba(10,6,4,${.55 * a})`); gr.addColorStop(1, 'rgba(10,6,4,0)');
    g.fillStyle = gr; g.fillRect(0, by - 80, W, lines.length * lh + 200);
    for (const L of lines) {
      const ws = L.map(w => g.measureText(w.text).width), sp = size * .27;
      let x = W / 2 - (ws.reduce((p, q) => p + q, 0) + sp * (L.length - 1)) / 2;
      L.forEach((wd, j) => {
        const w = o.words[wd.i]; const on = clamp((t - w.t + .06) / .12);
        const hl = o.hl && o.hl.has(w.w.replace(/[.,]/g, ''));
        g.save(); g.globalAlpha = (.4 + .6 * on) * a;
        g.lineJoin = 'round'; g.lineWidth = size * .16; g.strokeStyle = 'rgba(12,7,4,.95)'; g.strokeText(w.w, x, y - on * 4);
        g.fillStyle = hl && on > .5 ? GOLD : '#fbf5ea'; g.fillText(w.w, x, y - on * 4); g.restore();
        x += ws[j] + sp;
      });
      y += lh;
    }
    g.restore();
  });
}
// engraved title / date card (letters rise in). o: {t0,t1,y,size,font,col,track,stagger}
function engraved(g, text, t, o) {
  const { t0, t1 } = o; if (t < t0 || t > t1 + .4) return;
  const size = o.size || 84, font = o.font || 'Cinzel Decorative Black';
  g.save(); g.font = `${o.weight || ''} ${size}px "${font}"`.trim();
  const out = clamp((t - t1) / .4);
  text.split('\n').forEach((line, li) => {
    const yy = (o.y || 600) + li * size * 1.12;
    const chars = [...line]; const widths = chars.map(c => g.measureText(c).width); const sp = (o.track ?? .05) * size;
    let x = W / 2 - (widths.reduce((a, b) => a + b, 0) + sp * (chars.length - 1)) / 2;
    chars.forEach((ch, i) => {
      const at = t0 + (li * chars.length + i) * (o.stagger ?? .018);
      const u = clamp((t - at) / (o.rise ?? .22));
      if (u > 0 && ch !== ' ') {
        g.save(); g.globalAlpha = ease.o(u) * (1 - out);
        const sc = o.slam ? lerp(1.6, 1, ease.o3(u)) : 1;
        g.translate(x + widths[i] / 2, yy + (1 - ease.o3(u)) * (o.slam ? 0 : 22)); g.scale(sc, sc);
        g.textAlign = 'center';
        K.outlinedText(g, ch, 0, 0, { font: g.font, fill: o.col || '#f1e4c4', lw: size * .15, ink: '#140a05', shadow: size * .05 });
        g.restore();
      }
      x += widths[i] + sp;
    });
  });
  g.restore();
}
module.exports = { caption, narration, engraved, GOLD };
