// ============================================================================
// HARLEQUIN SYNDROME · the opening, 15 s. Time, cuts and cameras. The engine (core .. ft_close) is the one of THE KNIGHT AND THE PRINCESS; every hq_* file belongs to this film.
// Music: V3 THE FORBIDDEN BALL, 132 BPM. The first drop falls 7 beats in, at 3.1818 s; every cut sits on a beat that the waveform really accents (checked with tools/onsets.py).
// ============================================================================
'use strict';
SH.length = 0; KMB.length = 0;
const HB = 60 / 132, hB = n => n * HB;                                    // one beat; the n-th beat
const HCUT = [0, hB(3.5), hB(7), hB(9.5), hB(11), hB(18), hB(25), 15.0]; // eyes+pull back · removal · reveal · her eyes · the dance · the handkerchief · the mirror
KGRADE.ball = ['rgba(96,104,176,0.20)', 'rgba(236,150,74,0.13)', 'rgba(40,8,26,0.36)'];
KGRADE.close = ['rgba(110,112,176,0.14)', 'rgba(236,158,90,0.10)', 'rgba(40,10,28,0.30)'];
const hqS = (i, fn, o) => sh(HCUT[i], HCUT[i + 1], fn, o);
// the music as motion: a short rise that falls away after every beat (and a stronger one on the bar)
const hqPulse = (t, k = 7) => { const b = t / HB, f = b - Math.floor(b + 1e-6); return Math.exp(-f * HB * k); };
const F_ = (u, K) => flow(u, K);
const hqLate = (f, t, d) => f(t - d);
// painted once, at the resolution it is needed in
const HQP = {};
const hqPic = (key, w, h, k, draw) => { const id = key + '@' + k; if (HQP[id]) return HQP[id]; const c = mkCanvas(Math.ceil(w * k), Math.ceil(h * k)), x = c.getContext('2d'); x.scale(k, k); ks(x); draw(x, w, h); return HQP[id] = c; };

// a stroke along a line that is not there (an edge that has turned away) draws nothing
{ const _hs = hs; hs = function (ctx, P, a, b, c) { if (!P || P.length < 2 || !P[0]) return; return _hs(ctx, P, a, b, c); }; const _g = gLine; gLine = function (ctx, P, w, o) { if (!P || P.length < 2) return; return _g(ctx, P, w, o); }; }
