// Usage (from repo root):
//   node engine/render.mjs epNN stills 1,3.5,10   -> work/epNN/still_T.jpg + work/epNN/events.json
//   node engine/render.mjs epNN full [workers]     -> work/epNN/frames/fNNNNN.jpg (30fps, DUR from scene)
// Needs NODE_PATH="$(npm root -g)" so the preinstalled global playwright resolves.
import { createRequire } from 'module'; const { chromium } = createRequire(import.meta.url)('playwright');
import http from 'http'; import fs from 'fs'; import path from 'path';
const root = path.resolve('.');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.woff2': 'font/woff2', '.png': 'image/png', '.jpg': 'image/jpeg' };
const srv = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); });
await new Promise(r => srv.listen(+process.env.PORT || 8765, r));
const [ep, mode, a] = process.argv.slice(2);
if (!ep || !mode) { console.log('usage: node engine/render.mjs epNN stills|full ...'); process.exit(1); }
const W = `work/${ep}`; fs.mkdirSync(`${W}/frames`, { recursive: true });
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
async function page() {
  const p = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on('console', m => { if (m.type() === 'error') console.log('ERR', m.text()); });
  p.on('pageerror', e => console.log('PAGEERR', e.message));
  await p.goto(`http://localhost:${process.env.PORT || 8765}/engine/index.html?ep=${ep}`);
  await p.waitForFunction(() => window.READY || window.LOADERR, null, { timeout: 120000 });
  const le = await p.evaluate(() => window.LOADERR); if (le) { console.log('SCENE LOAD ERROR', le); process.exit(2); }
  return p;
}
const p0 = await page();
fs.writeFileSync(`${W}/events.json`, JSON.stringify(await p0.evaluate(() => ({ dur: window.DUR, events: window.EVENTS, shots: window.SHOTS, splats: window.SPLATS || [], vo: window.VO }))));
if (mode === 'stills') {
  for (const t of a.split(',').map(Number)) { await p0.evaluate(t => window.renderAt(t), t); await p0.screenshot({ path: `${W}/still_${t}.jpg`, type: 'jpeg', quality: 85 }); }
} else {
  const DUR = await p0.evaluate(() => window.DUR); await p0.close();
  // SHARD=i/n (env): render only every n-th frame, in its own browser. One browser draws serially on the CPU, so n processes are ~n times faster.
  const [si, sn] = (process.env.SHARD || '0/1').split('/').map(Number);
  const FPS = 30, N = Math.round(DUR * FPS); const workers = process.env.SHARD ? 1 : +a || 4;
  const t0 = Date.now(); let done = 0;
  await Promise.all([...Array(workers)].map(async (_, w) => {
    const p = await page();
    for (let i = w + si; i < N; i += workers * sn) {
      if (process.env.SHARD && fs.existsSync(`${W}/frames/f${String(i).padStart(5, '0')}.jpg`)) { done++; continue; } // resume
      await p.evaluate(t => window.renderAt(t), i / FPS);
      await p.screenshot({ path: `${W}/frames/f${String(i).padStart(5, '0')}.jpg`, type: 'jpeg', quality: 92 });
      if (++done % 100 === 0) console.log(done + '/' + N, ((Date.now() - t0) / done).toFixed(0) + 'ms/frame');
    }
  }));
}
await browser.close(); srv.close();
