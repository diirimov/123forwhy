// several painters share 4 cores: at most 3 browsers at a time. Waits for a free slot, frees it on exit (a dead owner's slot is taken over).
const fs = require('fs'), D = '/tmp/claude-0/s/970388009950/scratchpad/slots'; fs.mkdirSync(D, { recursive: true });
const alive = p => { try { process.kill(p, 0); return true; } catch (e) { return false; } };
module.exports = async function slot(n = 3) { for (;;) { for (let i = 0; i < n; i++) { const f = D + '/' + i; try { fs.writeFileSync(f, String(process.pid), { flag: 'wx' }); process.on('exit', () => { try { fs.unlinkSync(f); } catch (e) {} }); return; } catch (e) { let p = 0; try { p = +fs.readFileSync(f, 'utf8'); } catch (e2) {} if (p && !alive(p)) try { fs.unlinkSync(f); } catch (e3) {} } } await new Promise(r => setTimeout(r, 400)); } };
