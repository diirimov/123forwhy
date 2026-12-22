#!/bin/bash
# fr.sh OUTDIR t1 t2 ... : render film.html frames at given times (one browser per call), names t_<time>.png
cd "$(dirname "$0")/.." && export NODE_PATH=$(npm root -g) && OUT=$1; shift; mkdir -p $OUT
node -e '
const { chromium } = require("playwright"); const path = require("path"); const fs = require("fs");
(async () => { const [out, ...ts] = process.argv.slice(1); const br = await chromium.launch({ args: ["--allow-file-access-from-files"] });
  const p = await br.newPage({ viewport: { width: 1080, height: 1920 } }); p.on("pageerror", e => console.log("ERR", e.message)); p.on("console", m => { if (m.type() === "error") console.log("CONSOLE", m.text()); });
  await p.goto("file://" + path.resolve(process.env.FILM || "film_v2.html")); await p.evaluate(async () => { await window.ready; });
  for (const t of ts) { const t0 = Date.now(); const url = await p.evaluate(t => { window.renderFrame(t); return document.getElementById("c").toDataURL("image/png"); }, +t);
    fs.writeFileSync(path.join(out, "t_" + (+t).toFixed(3).padStart(7, "0") + ".png"), Buffer.from(url.split(",")[1], "base64")); console.log(t, Date.now() - t0, "ms"); }
  await br.close(); })();' "$OUT" "$@"
