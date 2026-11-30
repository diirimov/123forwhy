// Interiors (his room, her room, café), the phone UI, sunset riverside, blurred backgrounds.
'use strict';
const C = require('./core');
const CH = require('./char');
const FX = require('./fx');
const { W, H, clamp, lerp, rgba, mixc, shade, mulberry, ellipse, rrect, glowDot, ease, spline } = C;

// ---------------------------------------------------------------- room palettes
const ROOM = {
  warm: { wall: '#e8a888', wallDark: '#a8607a', floor: '#8a5a6a', light: '#ffc890', win: '#3a3a7a', accent: '#ff9a6a', amb: '#ffb38a' },
  night: { wall: '#4a4a8a', wallDark: '#24204a', floor: '#2a2448', light: '#a8b8ff', win: '#1a1a4a', accent: '#8a9aff', amb: '#6a70c0' },
  cool: { wall: '#3a5a8a', wallDark: '#1a2a4a', floor: '#1a2440', light: '#7fc4ff', win: '#0e1a3a', accent: '#5a9ae0', amb: '#4a6aa0' },
  pink: { wall: '#ffb0b8', wallDark: '#c06a9a', floor: '#a0607a', light: '#ffd6a0', win: '#5a4a9a', accent: '#ff7eb3', amb: '#ffb0c0' },
  her: { wall: '#d8b0e8', wallDark: '#8a5aa8', floor: '#9a6a9a', light: '#ffd0e8', win: '#4a3a8a', accent: '#ff8fc8', amb: '#e0a8e0' },
};
function mixPal(a, b, k) { const o = {}; for (const key in a) o[key] = mixc(a[key], b[key], k); return o; }

// room backdrop: wall + window with city + shelves/posters. view: {x,y} pan offset, z zoom. her: decor variant.
function roomBack(ctx, pal, t, o = {}) {
  const her = !!o.her, px = o.px || 0, py = o.py || 0;
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, rgba(shade(pal.wall, -0.15))); g.addColorStop(0.6, rgba(pal.wall)); g.addColorStop(1, rgba(pal.wallDark));
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // wallpaper subtle pattern
  ctx.save(); ctx.globalAlpha = 0.07; ctx.fillStyle = '#ffffff';
  for (let y = -40; y < H; y += 90) for (let x = -40; x < W; x += 90) { if (her) { CH.heartShape(ctx, x + px * 0.6 % 90 + ((y / 90) % 2) * 45, y + py * 0.6 % 90, 9); ctx.fill(); } else { ctx.fillRect(x + px * 0.6 % 90, y + py * 0.6 % 90, 3, 3); } }
  ctx.restore();
  // window
  const wx = (her ? 120 : 600) + px * 0.6, wy = 260 + py * 0.6, ww = 380, wh = 520;
  ctx.save(); rrect(ctx, wx, wy, ww, wh, 16); ctx.clip();
  const sg = ctx.createLinearGradient(0, wy, 0, wy + wh); sg.addColorStop(0, rgba(pal.win)); sg.addColorStop(1, rgba(mixc(pal.win, pal.accent, 0.45)));
  ctx.fillStyle = sg; ctx.fillRect(wx, wy, ww, wh);
  ctx.fillStyle = '#fff6e8'; ellipse(ctx, wx + ww * 0.72, wy + 110, 34, 34); ctx.fill(); glowDot(ctx, wx + ww * 0.72, wy + 110, 140, '#fff0d8', 0.35);
  const r = mulberry(her ? 9 : 4);
  for (let i = 0; i < 12; i++) { const bx = wx + i * 34 - 10, bh = 120 + r() * 260; ctx.fillStyle = rgba(shade(pal.win, -0.3)); ctx.fillRect(bx, wy + wh - bh, 32, bh); for (let k = 0; k < 10; k++) if (r() < 0.45) { ctx.fillStyle = rgba('#ffd890', 0.85); ctx.fillRect(bx + 6 + (k % 2) * 12, wy + wh - bh + 14 + Math.floor(k / 2) * 22, 6, 9); } }
  for (let i = 0; i < 30; i++) { ctx.fillStyle = rgba('#ffffff', 0.4 + 0.4 * Math.sin(t * 2 + i)); ctx.fillRect(wx + r() * ww, wy + r() * wh * 0.4, 2, 2); }
  ctx.restore();
  ctx.strokeStyle = rgba(shade(pal.wallDark, -0.3)); ctx.lineWidth = 14; rrect(ctx, wx, wy, ww, wh, 16); ctx.stroke();
  ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(wx + ww / 2, wy); ctx.lineTo(wx + ww / 2, wy + wh); ctx.moveTo(wx, wy + wh * 0.45); ctx.lineTo(wx + ww, wy + wh * 0.45); ctx.stroke();
  // curtains
  for (const sd of [0, 1]) {
    const cx = sd ? wx + ww + 10 : wx - 70;
    const cg = ctx.createLinearGradient(cx, 0, cx + 70, 0); cg.addColorStop(0, rgba(shade(pal.accent, -0.2))); cg.addColorStop(0.5, rgba(shade(pal.accent, 0.15))); cg.addColorStop(1, rgba(shade(pal.accent, -0.25)));
    ctx.fillStyle = cg; ctx.beginPath(); ctx.moveTo(cx, wy - 40); ctx.lineTo(cx + 70, wy - 40);
    for (let y = wy - 40; y < wy + wh + 120; y += 40) ctx.lineTo(cx + 70 + Math.sin(y * 0.05 + t) * 6, y); ctx.lineTo(cx, wy + wh + 120); ctx.closePath(); ctx.fill();
  }
  // shelves / posters / fairy lights
  if (her) {
    for (let i = 0; i < 18; i++) { const u = i / 17, lx = 560 + px * 0.7 + u * 480, ly = 300 + py * 0.7 + Math.sin(u * Math.PI) * 80; glowDot(ctx, lx, ly, 46, ['#ffd890', '#ff9ad5', '#c9a2ff'][i % 3], 0.55 + 0.35 * Math.sin(t * 2.5 + i)); ctx.fillStyle = '#fff8f0'; ctx.beginPath(); ctx.arc(lx, ly, 5, 0, 6.28); ctx.fill(); }
    ctx.strokeStyle = 'rgba(60,30,60,0.5)'; ctx.lineWidth = 2; ctx.beginPath(); for (let i = 0; i <= 30; i++) { const u = i / 30; const lx = 560 + px * 0.7 + u * 480, ly = 300 + py * 0.7 + Math.sin(u * Math.PI) * 80; i ? ctx.lineTo(lx, ly) : ctx.moveTo(lx, ly); } ctx.stroke();
    // polaroids on wall
    for (let i = 0; i < 3; i++) { ctx.save(); ctx.translate(640 + i * 130 + px * 0.7, 470 + py * 0.7 + (i % 2) * 30); ctx.rotate((i - 1) * 0.12); ctx.fillStyle = '#fffaf2'; ctx.fillRect(-48, -56, 96, 112); ctx.fillStyle = rgba(['#ff9a8a', '#8ab0e0', '#c9a2ff'][i]); ctx.fillRect(-40, -48, 80, 76); ctx.restore(); }
  } else {
    // poster + shelf with books and plant
    ctx.save(); ctx.translate(110 + px * 0.7, 330 + py * 0.7); ctx.rotate(-0.03);
    ctx.fillStyle = '#2a2a5a'; ctx.fillRect(0, 0, 260, 360); const pg = ctx.createLinearGradient(0, 0, 0, 360); pg.addColorStop(0, '#ff9a8a'); pg.addColorStop(1, '#5a4a9a'); ctx.fillStyle = pg; ctx.fillRect(14, 14, 232, 332);
    ctx.fillStyle = '#fff0d0'; ellipse(ctx, 130, 150, 50, 50); ctx.fill(); ctx.fillStyle = 'rgba(30,20,60,0.8)'; ctx.beginPath(); ctx.moveTo(14, 346); ctx.lineTo(80, 220); ctx.lineTo(140, 290); ctx.lineTo(200, 200); ctx.lineTo(246, 346); ctx.fill();
    ctx.restore();
    const sx = 90 + px * 0.8, sy = 820 + py * 0.8;
    ctx.fillStyle = rgba(shade(pal.wallDark, -0.4)); ctx.fillRect(sx, sy, 360, 16);
    const r2 = mulberry(2); let bx = sx + 10;
    for (let i = 0; i < 9; i++) { const bw = 18 + r2() * 16, bh = 70 + r2() * 50; ctx.fillStyle = rgba(['#e86a7a', '#5a8ad0', '#f0b040', '#7ac0a0', '#c070c0', '#f0e0c0'][i % 6]); ctx.fillRect(bx, sy - bh, bw, bh); bx += bw + 3; }
    ctx.fillStyle = '#c07050'; ctx.fillRect(sx + 290, sy - 50, 50, 50); for (let k = 0; k < 7; k++) { ctx.fillStyle = '#5a9a6a'; ellipse(ctx, sx + 315 + Math.cos(k) * 30, sy - 70 - Math.sin(k * 2) * 25, 22, 10, k); ctx.fill(); }
  }
  // lamp glow
  glowDot(ctx, (her ? 900 : 180) + px * 0.8, 1000 + py * 0.8, 520, pal.light, 0.35);
}

// bed (front-on, for sitting / lying shots). y = mattress top line
function bed(ctx, pal, x, y, w, her) {
  ctx.fillStyle = rgba(shade(pal.wallDark, -0.25)); rrect(ctx, x - 20, y - 260, w + 40, 300, 30); ctx.fill(); // headboard
  ctx.fillStyle = rgba(mixc('#f4ece8', pal.light, 0.25)); rrect(ctx, x, y, w, 260, 24); ctx.fill();
  ctx.fillStyle = rgba(mixc(her ? '#e8a0c8' : '#7a8ad0', pal.amb, 0.25)); rrect(ctx, x - 10, y + 70, w + 20, 300, 30); ctx.fill();
  ctx.strokeStyle = 'rgba(40,20,50,0.25)'; ctx.lineWidth = 3; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(x + 40 + k * w / 4, y + 90); ctx.quadraticCurveTo(x + 70 + k * w / 4, y + 200, x + 40 + k * w / 4, y + 360); ctx.stroke(); }
}

// ---------------------------------------------------------------- phone
// draw a phone (portrait) centred at x,y with width w; screen content via o
function phone(ctx, x, y, w, o = {}) {
  const h = w * 2.05, t = o.t || 0;
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0);
  ctx.shadowColor = 'rgba(20,0,40,0.5)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 18;
  ctx.fillStyle = '#1c1626'; rrect(ctx, -w / 2, -h / 2, w, h, w * 0.13); ctx.fill(); ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  ctx.strokeStyle = '#4a3a5a'; ctx.lineWidth = 3; ctx.stroke();
  const sw = w * 0.92, sh = h * 0.95;
  ctx.save(); rrect(ctx, -sw / 2, -sh / 2, sw, sh, w * 0.1); ctx.clip();
  ctx.translate(-sw / 2, -sh / 2);
  chatScreen(ctx, sw, sh, o);
  ctx.restore();
  // screen glare
  const gg = ctx.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2); gg.addColorStop(0, 'rgba(255,255,255,0.10)'); gg.addColorStop(0.4, 'rgba(255,255,255,0)'); gg.addColorStop(1, 'rgba(255,255,255,0.04)');
  ctx.fillStyle = gg; rrect(ctx, -sw / 2, -sh / 2, sw, sh, w * 0.1); ctx.fill();
  ctx.fillStyle = '#0a0810'; rrect(ctx, -w * 0.12, -sh / 2 + w * 0.03, w * 0.24, w * 0.06, w * 0.03); ctx.fill();
  ctx.restore();
}
// chat app (original design). o: {messages:[{me,text,t0}], typing:'text', cursor, dots:bool, banner, contact, glow, status}
function chatScreen(ctx, sw, sh, o) {
  const k = sw / 400, t = o.t || 0;
  const bgc = o.dark ? ['#1a1430', '#2a1e48'] : ['#fff4f6', '#f2e6ff'];
  const g = ctx.createLinearGradient(0, 0, 0, sh); g.addColorStop(0, bgc[0]); g.addColorStop(1, bgc[1]); ctx.fillStyle = g; ctx.fillRect(0, 0, sw, sh);
  // header
  ctx.fillStyle = o.dark ? 'rgba(40,30,70,0.9)' : 'rgba(255,255,255,0.9)'; ctx.fillRect(0, 0, sw, 120 * k);
  const av = (cx, cy, r) => { const ag = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r); ag.addColorStop(0, '#ff9a8a'); ag.addColorStop(1, '#c9a2ff'); ctx.fillStyle = ag; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 6.283); ctx.fill(); ctx.fillStyle = '#fff'; ctx.font = `900 ${r}px Nunito`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText((o.contact || 'Mia')[0], cx, cy + 1); };
  av(60 * k, 75 * k, 28 * k);
  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.fillStyle = o.dark ? '#fff' : '#2a1a3a'; ctx.font = `900 ${30 * k}px Nunito`; ctx.fillText(o.contact || 'Mia', 102 * k, 72 * k);
  ctx.font = `700 ${18 * k}px Nunito`; ctx.fillStyle = o.dark ? 'rgba(255,255,255,0.6)' : 'rgba(60,40,80,0.6)'; ctx.fillText(o.status || 'online', 102 * k, 98 * k);
  // messages (bottom-up stack above input)
  const inputH = 90 * k, kbH = o.keyboard ? 300 * k : 0;
  let yb = sh - inputH - kbH - 20 * k;
  const msgs = (o.messages || []).filter((m) => t >= m.t0).slice().reverse();
  ctx.font = `800 ${25 * k}px Nunito`;
  if (o.dots) { // typing indicator from other side
    const bw = 100 * k, bh = 54 * k; ctx.fillStyle = '#ffffff'; rrect(ctx, 20 * k, yb - bh, bw, bh, 27 * k); ctx.fill();
    for (let i = 0; i < 3; i++) { const a = 0.35 + 0.65 * Math.max(0, Math.sin(t * 9 - i * 0.9)); ctx.fillStyle = `rgba(150,110,190,${a})`; ctx.beginPath(); ctx.arc(20 * k + 28 * k + i * 22 * k, yb - bh / 2 - Math.max(0, Math.sin(t * 9 - i * 0.9)) * 5 * k, 7 * k, 0, 6.283); ctx.fill(); }
    yb -= bh + 14 * k;
  }
  for (const m of msgs) {
    const pop = ease.outBack(clamp((t - m.t0) / 0.3), 2.2);
    const words = m.text.split(' '), lines = ['']; const maxW = 270 * k;
    for (const w of words) { const test = (lines[lines.length - 1] + ' ' + w).trim(); if (ctx.measureText(test).width > maxW && lines[lines.length - 1]) lines.push(w); else lines[lines.length - 1] = test; }
    const tw = Math.max(...lines.map((l) => ctx.measureText(l).width)), bw = tw + 40 * k, bh = lines.length * 34 * k + 26 * k;
    const bx = m.me ? sw - bw - 20 * k : 20 * k;
    ctx.save(); ctx.translate(bx + (m.me ? bw : 0), yb); ctx.scale(pop, pop); ctx.translate(-(bx + (m.me ? bw : 0)), -yb);
    if (m.me) { const mg = ctx.createLinearGradient(bx, yb - bh, bx + bw, yb); mg.addColorStop(0, '#ff7eb3'); mg.addColorStop(1, '#a678ff'); ctx.fillStyle = mg; }
    else ctx.fillStyle = '#ffffff';
    ctx.shadowColor = 'rgba(80,40,120,0.18)'; ctx.shadowBlur = 12 * k; rrect(ctx, bx, yb - bh, bw, bh, 26 * k); ctx.fill(); ctx.shadowBlur = 0;
    ctx.fillStyle = m.me ? '#ffffff' : '#2a1a3a';
    lines.forEach((l, i) => ctx.fillText(l, bx + 20 * k, yb - bh + 42 * k + i * 34 * k));
    ctx.restore();
    if (m.me && m.status && t > m.t0 + 0.25) { ctx.font = `700 ${16 * k}px Nunito`; ctx.fillStyle = 'rgba(90,60,120,0.65)'; ctx.textAlign = 'right'; ctx.fillText(m.status, sw - 24 * k, yb + 22 * k); ctx.textAlign = 'left'; ctx.font = `800 ${25 * k}px Nunito`; yb -= 24 * k; }
    yb -= bh + 16 * k;
  }
  // input bar
  const iy = sh - inputH - kbH;
  ctx.fillStyle = o.dark ? 'rgba(40,30,70,0.95)' : 'rgba(255,255,255,0.95)'; ctx.fillRect(0, iy, sw, inputH);
  ctx.fillStyle = o.dark ? '#2a2048' : '#f4eef8'; rrect(ctx, 18 * k, iy + 18 * k, sw - 110 * k, inputH - 36 * k, 27 * k); ctx.fill();
  ctx.font = `700 ${23 * k}px Nunito`; ctx.fillStyle = o.typing ? (o.dark ? '#fff' : '#2a1a3a') : 'rgba(120,100,140,0.6)';
  let txt = o.typing || 'Message';
  ctx.save(); ctx.beginPath(); ctx.rect(30 * k, iy, sw - 140 * k, inputH); ctx.clip();
  const tw = ctx.measureText(txt).width, maxTw = sw - 150 * k; const off = Math.max(0, tw - maxTw);
  ctx.fillText(txt, 36 * k - off, iy + 54 * k);
  if (o.typing !== undefined && Math.floor(t * 3) % 2 === 0) { ctx.fillStyle = '#ff5d8f'; ctx.fillRect(36 * k - off + (o.typing ? tw : 0) + 2, iy + 32 * k, 3 * k, 30 * k); }
  ctx.restore();
  // send button
  const sb = o.sendPress || 0; ctx.save(); ctx.translate(sw - 52 * k, iy + inputH / 2); ctx.scale(1 - 0.2 * sb, 1 - 0.2 * sb);
  const sg2 = ctx.createLinearGradient(-30, -30, 30, 30); sg2.addColorStop(0, '#ff7eb3'); sg2.addColorStop(1, '#a678ff'); ctx.fillStyle = sg2; ctx.beginPath(); ctx.arc(0, 0, 30 * k, 0, 6.283); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(-11 * k, -12 * k); ctx.lineTo(14 * k, 0); ctx.lineTo(-11 * k, 12 * k); ctx.lineTo(-6 * k, 0); ctx.closePath(); ctx.fill();
  ctx.restore();
  // keyboard
  if (kbH) {
    ctx.fillStyle = o.dark ? '#221a3a' : '#ece4f2'; ctx.fillRect(0, sh - kbH, sw, kbH);
    const rows = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'];
    rows.forEach((row, ri) => {
      const kw = 34 * k, gap = 5 * k, rw = row.length * (kw + gap), x0 = (sw - rw) / 2;
      for (let i = 0; i < row.length; i++) {
        const hit = o.keyHit && o.keyHit.key === row[i] ? o.keyHit.v : 0;
        ctx.fillStyle = hit > 0 ? rgba(mixc('#ffffff', '#ff9ad5', hit)) : (o.dark ? '#3a2e58' : '#ffffff');
        rrect(ctx, x0 + i * (kw + gap), sh - kbH + 18 * k + ri * 62 * k, kw, 52 * k, 8 * k); ctx.fill();
        ctx.fillStyle = o.dark ? '#d8d0f0' : '#3a2a4a'; ctx.font = `700 ${20 * k}px Nunito`; ctx.textAlign = 'center'; ctx.fillText(row[i], x0 + i * (kw + gap) + kw / 2, sh - kbH + 52 * k + ri * 62 * k);
      }
    });
    ctx.fillStyle = o.dark ? '#3a2e58' : '#ffffff'; rrect(ctx, sw * 0.25, sh - kbH + 206 * k, sw * 0.5, 52 * k, 8 * k); ctx.fill();
    ctx.textAlign = 'left';
  }
  // notification banner
  if (o.banner) {
    const bk = ease.outBack(clamp(o.banner.k), 1.5);
    ctx.save(); ctx.translate(0, -140 * k + bk * 160 * k);
    ctx.fillStyle = 'rgba(255,255,255,0.97)'; ctx.shadowColor = 'rgba(80,30,120,0.35)'; ctx.shadowBlur = 20 * k; rrect(ctx, 14 * k, 10 * k, sw - 28 * k, 100 * k, 24 * k); ctx.fill(); ctx.shadowBlur = 0;
    av(62 * k, 60 * k, 30 * k); ctx.textAlign = 'left'; ctx.fillStyle = '#2a1a3a'; ctx.font = `900 ${24 * k}px Nunito`; ctx.fillText(o.banner.title, 106 * k, 50 * k);
    ctx.font = `700 ${20 * k}px Nunito`; ctx.fillStyle = 'rgba(60,40,80,0.8)'; ctx.fillText(o.banner.text, 106 * k, 80 * k);
    ctx.restore();
  }
  if (o.glow) { ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rgba('#ffb0d0', o.glow * 0.5); ctx.fillRect(0, 0, sw, sh); ctx.restore(); }
}

// ---------------------------------------------------------------- sunset riverside (for date walk, bond, confession, finale)
function sunsetSky(ctx, t, o = {}) {
  const hy = o.hy ?? 1050, px = o.px || 0, sunY = o.sunY ?? (hy - 90), warm = o.warm ?? 1;
  const g = ctx.createLinearGradient(0, 0, 0, hy);
  g.addColorStop(0, '#2a2470'); g.addColorStop(0.35, '#7a4a9a'); g.addColorStop(0.62, '#e8708a'); g.addColorStop(0.85, '#ffa070'); g.addColorStop(1, '#ffd890');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, hy + 2);
  // stars at top
  const r = mulberry(17);
  for (let i = 0; i < 60; i++) { const sx = r() * W, sy = r() * hy * 0.3; ctx.fillStyle = rgba('#ffffff', (0.2 + 0.6 * r()) * (0.6 + 0.4 * Math.sin(t * 2 + i))); ctx.fillRect(sx, sy, 2, 2); }
  // clouds (layered painted)
  ctx.save();
  for (let i = 0; i < 12; i++) {
    const cy = hy * (0.25 + 0.6 * r()), cx = ((r() * 1800 + t * 10 * (0.4 + r()) + px * (0.2 + r() * 0.2)) % 2000) - 460, cw = 260 + r() * 420, ch = 34 + r() * 40;
    const c1 = mixc('#ffb0a0', '#ffd8a0', r()), c2 = mixc('#9a5a9a', '#d06a8a', r());
    const cg = ctx.createLinearGradient(0, cy - ch, 0, cy + ch); cg.addColorStop(0, rgba(c1, 0.85)); cg.addColorStop(1, rgba(c2, 0.75));
    ctx.fillStyle = cg; ctx.beginPath();
    ctx.ellipse(cx, cy, cw / 2, ch / 2, 0, 0, 6.283); ctx.ellipse(cx - cw * 0.25, cy - ch * 0.3, cw * 0.25, ch * 0.6, 0, 0, 6.283); ctx.ellipse(cx + cw * 0.18, cy - ch * 0.35, cw * 0.22, ch * 0.55, 0, 0, 6.283); ctx.fill();
  }
  ctx.restore();
  const sx = W / 2 + 60 - px * 0.05;
  glowDot(ctx, sx, sunY, 700, '#ff9a70', 0.55 * warm); glowDot(ctx, sx, sunY, 220, '#ffd890', 0.9);
  ctx.fillStyle = '#fff2c8'; ctx.beginPath(); ctx.arc(sx, sunY, 92, 0, 6.283); ctx.fill(); glowDot(ctx, sx, sunY, 120, '#ffffff', 0.7);
  return { sx, sy: sunY, hy };
}
// skyline + river with reflections; returns horizon y
function riverside(ctx, t, o = {}) {
  const S = sunsetSky(ctx, t, o), hy = S.hy, px = o.px || 0;
  // far skyline
  const r = mulberry(23);
  for (let layer = 0; layer < 2; layer++) {
    ctx.fillStyle = layer ? '#5a3a7a' : '#8a5a8a';
    let x = -200 - px * (0.1 + layer * 0.15);
    while (x < W + 200) { const bw = 40 + r() * 90, bh = (layer ? 120 : 70) + r() * (layer ? 260 : 160); ctx.fillRect(x, hy - bh, bw, bh + 2); if (layer) for (let k = 0; k < 8; k++) if (r() < 0.4) { ctx.fillStyle = 'rgba(255,210,150,0.8)'; ctx.fillRect(x + 8 + (k % 3) * 14, hy - bh + 16 + Math.floor(k / 3) * 26, 6, 10); ctx.fillStyle = '#5a3a7a'; } x += bw + 4; }
  }
  // water
  const wg = ctx.createLinearGradient(0, hy, 0, H); wg.addColorStop(0, '#e88a8a'); wg.addColorStop(0.3, '#8a5a9a'); wg.addColorStop(1, '#2a2050');
  ctx.fillStyle = wg; ctx.fillRect(0, hy, W, H - hy);
  // sun glitter path
  ctx.save(); ctx.globalCompositeOperation = 'screen';
  for (let i = 0; i < 90; i++) {
    const yy = hy + 6 + Math.pow(i / 90, 1.6) * (H - hy), spread = 40 + (yy - hy) * 0.5;
    const xx = S.sx + Math.sin(i * 12.9898 + Math.floor(t * 6 + i) * 0.7) * spread;
    ctx.fillStyle = rgba('#ffe0a0', 0.55 * (1 - i / 90)); ctx.fillRect(xx - 18, yy, 36 + (yy - hy) * 0.06, 3);
  }
  ctx.restore();
  return S;
}
// promenade railing / bridge in front of the river
function railing(ctx, y, t, px = 0, col = '#3a2448') {
  ctx.fillStyle = col; ctx.fillRect(0, y, W, 16);
  for (let x = ((-px) % 70 + 70) % 70 - 70; x < W + 70; x += 70) { ctx.fillRect(x, y, 8, 150); }
  ctx.fillRect(0, y + 140, W, 14);
  const g = ctx.createLinearGradient(0, y + 150, 0, H); g.addColorStop(0, '#6a4a6a'); g.addColorStop(1, '#2a1a34'); ctx.fillStyle = g; ctx.fillRect(0, y + 154, W, H);
  // lamp posts
  for (const lx of [80 - px * 1.0, 1000 - px * 1.0]) { ctx.fillStyle = col; ctx.fillRect(lx, y - 380, 12, 380); ctx.beginPath(); ctx.arc(lx + 6, y - 390, 22, 0, 6.283); ctx.fill(); glowDot(ctx, lx + 6, y - 390, 120, '#ffd890', 0.6); }
}

// ---------------------------------------------------------------- café interior
function cafe(ctx, t, o = {}) {
  const px = o.px || 0;
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#5a3a4a'); g.addColorStop(0.5, '#a8685a'); g.addColorStop(1, '#4a2a3a');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // big window with street at golden hour
  ctx.save(); rrect(ctx, 60 - px * 0.5, 180, 960, 820, 20); ctx.clip();
  const sg = ctx.createLinearGradient(0, 180, 0, 1000); sg.addColorStop(0, '#ff9a8a'); sg.addColorStop(1, '#ffd8a0'); ctx.fillStyle = sg; ctx.fillRect(0, 180, W, 820);
  FX.bokeh(ctx, 41, 22, t, ['#ffd890', '#ffb0c8', '#fff0d0'], { y0: 200, h: 780, rmin: 20, rmax: 70, a: 0.6 });
  ctx.restore();
  ctx.strokeStyle = '#3a2030'; ctx.lineWidth = 18; rrect(ctx, 60 - px * 0.5, 180, 960, 820, 20); ctx.stroke(); ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(540 - px * 0.5, 180); ctx.lineTo(540 - px * 0.5, 1000); ctx.stroke();
  // window lettering (mirrored café sign arc) & pendant lamps
  for (const lx of [260, 820]) { ctx.strokeStyle = '#2a1a24'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(lx - px * 0.7, 0); ctx.lineTo(lx - px * 0.7, 140); ctx.stroke(); ctx.fillStyle = '#2a1a24'; ctx.beginPath(); ctx.moveTo(lx - 50 - px * 0.7, 190); ctx.lineTo(lx - px * 0.7, 140); ctx.lineTo(lx + 50 - px * 0.7, 190); ctx.fill(); glowDot(ctx, lx - px * 0.7, 200, 260, '#ffc890', 0.55); }
  // plants
  for (const [x, s] of [[30, 1], [1050, 1.2]]) for (let k = 0; k < 8; k++) { ctx.fillStyle = k % 2 ? '#4a7a5a' : '#6a9a6a'; ellipse(ctx, x - px * 0.9 + Math.cos(k * 1.3) * 50 * s, 1050 - k * 40 * s, 50 * s, 18 * s, k * 0.8 + Math.sin(t + k) * 0.05); ctx.fill(); }
}
// table + cups (latte art heart)
function table(ctx, y, t, o = {}) {
  const tg = ctx.createLinearGradient(0, y, 0, H); tg.addColorStop(0, '#c08060'); tg.addColorStop(0.1, '#8a5040'); tg.addColorStop(1, '#4a2820');
  ctx.fillStyle = tg; ctx.fillRect(0, y, W, H - y);
  ctx.fillStyle = 'rgba(255,220,180,0.35)'; ctx.fillRect(0, y, W, 6);
}
function cup(ctx, x, y, s, t, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(o.rot || 0);
  ctx.fillStyle = 'rgba(60,20,30,0.3)'; ellipse(ctx, 0, 92, 120, 22); ctx.fill();
  ctx.fillStyle = '#fff6ee'; ellipse(ctx, 0, 80, 120, 26); ctx.fill(); // saucer
  ctx.beginPath(); ctx.moveTo(-80, -20); ctx.bezierCurveTo(-78, 60, -40, 80, 0, 80); ctx.bezierCurveTo(40, 80, 78, 60, 80, -20); ctx.closePath(); ctx.fillStyle = o.col || '#ffd6e0'; ctx.fill();
  ctx.strokeStyle = 'rgba(80,30,50,0.6)'; ctx.lineWidth = 3; ctx.stroke();
  ctx.lineWidth = 12; ctx.strokeStyle = o.col || '#ffd6e0'; ctx.beginPath(); ctx.arc(88, 20, 24, -1.3, 1.3); ctx.stroke();
  ctx.fillStyle = '#7a4a30'; ellipse(ctx, 0, -20, 80, 18); ctx.fill(); ctx.fillStyle = '#e8c8a0'; CH.heartShape(ctx, 0, -20, 15); ctx.save(); ctx.scale(1, 0.55); ctx.restore(); ctx.fill();
  ctx.restore();
  // steam
  ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.lineCap = 'round';
  for (let k = 0; k < 3; k++) { ctx.strokeStyle = 'rgba(255,240,230,0.25)'; ctx.lineWidth = 10 * s; ctx.beginPath(); for (let i = 0; i < 12; i++) { const yy = y - 40 * s - i * 14 * s, xx = x + (k - 1) * 26 * s + Math.sin(i * 0.6 + t * 3 + k) * 12 * s; i ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } ctx.stroke(); }
  ctx.restore();
}

// soft blurred background helper: draw fn into a small canvas, blur, upscale
const [smallC, smallX] = FX.canvas(W / 4, H / 4);
function blurred(ctx, fn, blurPx = 6, a = 1) {
  smallC.width = W / 4; smallC.height = H / 4; smallX.beginPath(); smallX.save(); smallX.setTransform(0.25, 0, 0, 0.25, 0, 0); smallX.clearRect(0, 0, W, H); fn(smallX); smallX.restore();
  ctx.save(); ctx.globalAlpha = a; ctx.filter = `blur(${blurPx}px)`; ctx.drawImage(smallC, 0, 0, W, H); ctx.filter = 'none'; ctx.restore();
}

module.exports = { ROOM, mixPal, roomBack, bed, phone, chatScreen, sunsetSky, riverside, railing, cafe, table, cup, blurred };
