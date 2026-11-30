// Frame renderer. Usage:
//   node src/render.js still <t_seconds|f:frame> <out.png>
//   node src/render.js range <f0> <f1> <out.mp4>      (raw frames -> ffmpeg x264 segment)
'use strict';
const fs = require('fs');
const { spawn } = require('child_process');
const C = require('./core');
const FX = require('./fx');
const TL = require('./timeline');
const { W, H, FPS } = C;

const [sceneC, sceneX] = FX.canvas();
const [outC, outX] = FX.canvas();

function renderFrame(f) {
  const t = f / FPS;
  const shot = TL.shotAt(t);
  sceneC.width = W; sceneC.height = H;
  sceneX.setTransform(1, 0, 0, 1, 0, 0); sceneX.globalAlpha = 1; sceneX.globalCompositeOperation = 'source-over'; sceneX.filter = 'none';
  sceneX.beginPath(); sceneX.fillStyle = '#0d0820'; sceneX.fillRect(0, 0, W, H);
  let res = {};
  if (shot.fn) { sceneX.save(); res = shot.fn(sceneX, t) || {}; sceneX.restore(); }
  else { sceneX.fillStyle = '#fff'; sceneX.font = '900 60px Nunito'; sceneX.fillText('TODO ' + shot.name, 80, 900); }
  outC.width = W; outC.height = H;
  outX.setTransform(1, 0, 0, 1, 0, 0); outX.beginPath(); outX.globalCompositeOperation = 'copy'; outX.fillStyle = '#000'; outX.fillRect(0, 0, W, H); outX.globalCompositeOperation = 'source-over';
  FX.post(outX, sceneC, res.grade, f);
  if (res.overlay) res.overlay(outX, t);
  for (const [txt, a, b, o] of TL.CAPS) FX.caption(outX, txt, t, a, b, o || {});
  return outC;
}

const mode = process.argv[2];
if (mode === 'still') {
  const a = process.argv[3]; const f = a.startsWith('f:') ? +a.slice(2) : Math.round(+a * FPS);
  const t0 = Date.now(); renderFrame(f);
  fs.writeFileSync(process.argv[4], outC.toBufferSync(process.argv[4].endsWith('.jpg') ? 'jpg' : 'png', { quality: 0.9 }));
  console.log('frame', f, 'ms', Date.now() - t0);
} else if (mode === 'range') {
  const f0 = +process.argv[3], f1 = +process.argv[4], out = process.argv[5];
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${W}x${H}`, '-r', String(FPS), '-i', '-',
    '-c:v', 'libx264', '-preset', 'slow', '-tune', 'animation', '-crf', '19', '-pix_fmt', 'yuv420p', '-profile:v', 'high', '-r', String(FPS), out], { stdio: ['pipe', 'inherit', 'inherit'] });
  (async () => {
    const t0 = Date.now();
    for (let f = f0; f < f1; f++) {
      renderFrame(f);
      const buf = outC.toBufferSync('raw');
      if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
      if ((f - f0) % 60 === 0) process.stderr.write(`[${f0}-${f1}] f${f} ${((Date.now() - t0) / (f - f0 + 1)).toFixed(0)}ms/f\n`);
    }
    ff.stdin.end();
  })();
}
