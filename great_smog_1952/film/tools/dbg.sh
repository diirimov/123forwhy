#!/bin/bash
# dbg.sh OUT.png SCRIPT.js : load film.html, run SCRIPT.js (it draws on `ctx`, 1080 x 1920), save the canvas. For rig checks.
cd "$(dirname "$0")/.." && export NODE_PATH=$(npm root -g)
node -e '
const { chromium } = require("playwright"); const path = require("path"); const fs = require("fs");
(async () => { const [out, js] = process.argv.slice(1); const br = await chromium.launch({ args: ["--allow-file-access-from-files"] });
  const p = await br.newPage({ viewport: { width: 1080, height: 1920 } }); p.on("pageerror", e => console.log("ERR", e.message)); p.on("console", m => { if (m.type() === "error") console.log("CONSOLE", m.text()); });
  await p.goto("file://" + path.resolve(process.env.FILM || "film_v2.html")); await p.evaluate(async () => { await window.ready; });
  await p.addScriptTag({ content: "(function(){const ctx=document.getElementById(\"c\").getContext(\"2d\");ctx.setTransform(1,0,0,1,0,0);" + fs.readFileSync(js, "utf8") + "})()" });
  const url = await p.evaluate(() => document.getElementById("c").toDataURL("image/png")); fs.writeFileSync(out, Buffer.from(url.split(",")[1], "base64")); await br.close(); })();' "$1" "$2"
