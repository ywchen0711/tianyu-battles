// Record one film to video, frame by frame: node tools/record.mjs <ep 1-13> [fps]
// Serves the repo from disk to headless Chrome (request interception, no web server), opens
// index.html?ep=N&rec, steps the page's virtual clock one frame at a time, pipes each screenshot to
// ffmpeg (video only) and writes the sound log; tools/mix_audio.py then builds the soundtrack and the MP4.
// Output: video/raw/epNN.mkv and video/raw/epNN.events.json
import { createRequire } from 'module';
import { spawn } from 'child_process';
import fs from 'fs';
import path from 'path';

const require = createRequire('C:/WulinBricks/package.json');
const puppeteer = require('puppeteer-core');
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1')), '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg',
  '.json': 'application/json', '.mp3': 'audio/mpeg', '.wav': 'audio/wav' };
const ep = +process.argv[2];
const fps = +(process.argv[3] || 30);
const W = 1376, H = 768;
const name = `ep${String(ep).padStart(2, '0')}`;
const outDir = path.join(ROOT, 'video', 'raw');
fs.mkdirSync(outDir, { recursive: true });

const browser = await puppeteer.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: 'new',
  args: [`--window-size=${W},${H}`, '--hide-scrollbars', '--force-device-scale-factor=1'],
});
const page = await browser.newPage();
await page.setViewport({ width: W, height: H, deviceScaleFactor: 1 });
const errors = [];
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
await page.setRequestInterception(true);
page.on('request', (req) => {
  const u = new URL(req.url());
  if (u.hostname === 'film.local') {
    let p = decodeURIComponent(u.pathname); if (p === '/') p = '/index.html';
    const f = path.join(ROOT, p);
    if (fs.existsSync(f)) req.respond({ status: 200, contentType: TYPES[path.extname(f)] || 'application/octet-stream', body: fs.readFileSync(f) });
    else req.respond({ status: 404, body: 'not found' });
  } else req.continue();
});
await page.goto(`http://film.local/?ep=${ep}&rec`, { waitUntil: 'load' });

// probe: step without screenshots and print camera state every 150 frames (ep given as argv[2])
const dt = 1000 / fps; let state = { recording: false };
while (!state.recording) { state = await page.evaluate((d) => window.__step ? window.__step(d) : {}, dt); await new Promise((r) => setTimeout(r, 15)); }
for (let i = 0; i < +(process.env.N || 1200); i++) {
  state = await page.evaluate((d) => window.__step(d), dt);
  if (i % 150 === 0) console.log(i, await page.evaluate(() => { const s = window.__game.scene.getScene('film'); const c = s.cameras.main;
    return JSON.stringify({ zx: s.zoomExtra, camX: Math.round(s.camX), zoom: c.zoom.toFixed(3), sx: Math.round(c.scrollX), tweens: s.tweens.getTweens().length, font: document.fonts.check('20px "LXGW WenKai TC"') }); }));
  if (state.done) break;
}
console.log('errors', errors); await browser.close();
