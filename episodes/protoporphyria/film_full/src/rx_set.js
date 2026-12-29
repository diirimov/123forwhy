// ============================================================================
// PROTOPORPHYRIA · the hidden reaction, two scales further on: the membrane of a wall cell with single molecules in front of it, and the tissue round the vessel with its nerve
// ============================================================================
'use strict';
const RX = {};
// one lipid of a membrane: a head and two tails. k 0 whole, 1 broken by oxygen: tails kinked and frayed, head darker
function rxLipid(x, p, n, L, r, k, c, sd) { const t = [-n[1], n[0]], T = (u, v) => [p[0] + n[0] * u + t[0] * v, p[1] + n[1] * u + t[1] * v], w = r * 0.30; for (const s of [-1, 1]) { const q = [T(r * 0.6, s * r * 0.36), T(L * 0.35, s * r * (0.46 + 0.35 * k)), T(L * 0.62, s * r * (0.40 + 1.0 * k) + 0.3 * r * Math.sin(sd * 3 + s)), T(L * (1 - 0.22 * k), s * r * (0.44 + 0.3 * k * Math.sin(sd * 7)))]; line(x, q, w + 3.4, '#240818'); line(x, q, w, cm(c[2], '#a8642a', k)); line(x, q.map(z => [z[0] - 1.2, z[1] - 1.2]), w * 0.36, cm(c[3], '#f0b060', k)); }
    ellipse(x, p[0], p[1], r + 2, r + 2); x.fillStyle = '#240818'; x.fill(); ellipse(x, p[0], p[1], r, r); x.fillStyle = cm(cm(c[0], c[1], 0.12), '#b04a20', k); x.fill(); ellipse(x, p[0] + r * 0.12, p[1] - r * 0.16, r * 0.76, r * 0.74); x.fillStyle = cm(c[0], '#e07a34', k); x.fill(); ellipse(x, p[0] + r * 0.32, p[1] - r * 0.40, r * 0.30, r * 0.22, -0.6); x.fillStyle = cm(c[1], '#ffe0a0', k); x.fill(); }
// the nerve, the wall and the threads round them are curves with a frame (skFr)
function rxInit() { RX.bg = miTissue(2400, 2600, 41); { const x = RX.bg.getContext('2d'); x.globalCompositeOperation = 'multiply'; x.fillStyle = lg(x, 0, 0, 0, 2600, [[0, '#d8a0a8'], [0.5, '#a07098'], [1, '#5a3a78']]); x.fillRect(0, 0, 2400, 2600); } RX.far = mkBlur(RX.bg, 7, 0.5);
    RX.V = skFr([[-420, 1700], [-60, 1500], [300, 1330], [640, 1230], [1000, 1200], [1500, 1090]], 120);
    RX.N = [skFr([[330, 1010], [420, 900], [500, 760], [640, 620], [690, 430], [820, 260], [860, 60], [980, -160], [1010, -420]], 90), skFr([[760, 1010], [740, 880], [700, 760], [640, 620]], 34), skFr([[70, 1130], [190, 1010], [300, 860], [420, 800], [500, 760]], 44), skFr([[1010, 1000], [960, 820], [900, 640], [800, 520], [690, 430]], 50)];
    RX.fold = [...Array(11)].map((_, i) => { const r = rngFrom(50 + i), X = -300 + i * 170; return skFr([[X, -300], [X + 90 * r(), 300 + 100 * r()], [X - 60 + 130 * r(), 900], [X + 60 * r(), 1600], [X - 80, 2300]], 40); }); }
