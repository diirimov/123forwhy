// THE BURNING MEN · base: fonts, the music's clock, page helpers
'use strict';
const BT = 60 / 132, bt = n => n * BT, BAR = BT * 4, SLOT = BAR / 12, sl = (bar, s) => (bar - 1) * BAR + s * SLOT;   // sl(bar 1.., slot 0..11.99)
async function bmFonts() { for (const [n, u] of [['Cinzel', 'Cinzel-VF.ttf'], ['Inter', 'Inter-VF.ttf']]) { const f = new FontFace(n, `url(${window.BM_ROOT || ''}assets/fonts/${u})`, { weight: '100 900' }); await f.load(); document.fonts.add(f); } }
const el = (o, d) => Object.assign({}, o, d);
// keys: [[t, value, ease], ...]; numbers, arrays and plain objects blend
function mixV(a, b, u) { if (u <= 0) return a; if (u >= 1) return b; if (typeof a === 'number' && typeof b === 'number') return a + (b - a) * u; if (Array.isArray(a) && Array.isArray(b)) return a.map((q, i) => mixV(q, b[i], u)); if (a && b && typeof a === 'object' && typeof b === 'object') { const o = {}; for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) o[k] = k in a ? (k in b ? mixV(a[k], b[k], u) : a[k]) : b[k]; return o; } return u < 0.5 ? a : b; }
function track(t, K) { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t < K[i][0]) return mixV(K[i - 1][1], K[i][1], (K[i][2] || smooth)((t - K[i - 1][0]) / (K[i][0] - K[i - 1][0]))); return K[K.length - 1][1]; }
