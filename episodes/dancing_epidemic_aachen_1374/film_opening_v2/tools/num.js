// evaluates an expression inside the film page: node tools/num.js "JS"
const { chromium } = require('playwright'), path = require('path');
(async () => { const b = await chromium.launch({ args: ['--allow-file-access-from-files'] }), p = await b.newPage(); p.on('pageerror', e => console.log('ERR', e.message)); await p.goto('file://' + path.resolve('lab/num.html')); await p.waitForFunction('typeof FILM_SCRIPTS!=="undefined"'); await p.waitForTimeout(1500); console.log(await p.evaluate(process.argv[2])); await b.close(); })();
