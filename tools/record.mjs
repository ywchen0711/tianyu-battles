// Record one film to video, frame by frame: node tools/record.mjs <ep 1-15> [fps]
// Serves the repo from disk to headless Chrome (request interception, no web server), opens
// index.html?ep=N&rec, steps the page's virtual clock one frame at a time, pipes each screenshot to
// ffmpeg (video only) and writes the sound log; tools/mix_audio.py then builds the soundtrack and the MP4.
// Output: video/raw/epNN.mkv, video/raw/epNN.events.json and video/raw/epNN.pos.json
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

const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-i', '-',
  '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '12', '-pix_fmt', 'yuv444p', path.join(outDir, `${name}.mkv`)],
  { stdio: ['pipe', 'inherit', 'inherit'] });
const dt = 1000 / fps;
let frames = 0, state = { recording: false, done: false };
const t0 = Date.now();
// until the film starts (assets loading), step slowly in real time so network/decoding can finish
while (!state.recording) {
  state = await page.evaluate((d) => window.__step ? window.__step(d) : { recording: false }, dt);
  if (!state.recording) await new Promise((r) => setTimeout(r, 15));
  if (Date.now() - t0 > 120000) throw new Error('film did not start: ' + errors.join(' | '));
}
const cdp = await page.createCDPSession();
while (!state.done) {
  const shot = await cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: 95, clip: { x: 0, y: 0, width: W, height: H, scale: 1 } });
  const buf = Buffer.from(shot.data, 'base64');
  if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
  frames++;
  if (frames % 300 === 0) console.log(`${name}: ${frames} frames (${(frames / fps).toFixed(0)} s)`);
  if (frames > fps * 1500) { errors.push('stopped at 25 minutes'); break; }
  state = await page.evaluate((d) => window.__step(d), dt);
}
const rec = await page.evaluate(() => window.__rec);
fs.writeFileSync(path.join(outDir, `${name}.events.json`), JSON.stringify({ fps, frames, start: rec.start, events: rec.events }));
// where every actor stood on every frame (key, x, feet y, alpha, dead, depth): tools/check_overlap.py reads it
if (rec.pos) fs.writeFileSync(path.join(outDir, `${name}.pos.json`), JSON.stringify({ fps, start: rec.start, pos: rec.pos }));
ff.stdin.end();
await new Promise((r) => ff.on('close', r));
await browser.close();
console.log(`${name}: done, ${frames} frames = ${(frames / fps).toFixed(1)} s, ${((Date.now() - t0) / 1000).toFixed(0)} s to record`);
console.log('errors:', errors.length ? errors.slice(0, 10) : 'none');
