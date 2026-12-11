/*
 * 天宇名戰錄 — film engine.
 * A Phaser 3 player for short HD-2D pixel films: lit sprites (Light2D with generated normal maps),
 * depth-of-field backdrop, mist, bloom and a letterboxed subtitle bar. Each film is an async script
 * (js/films.js) written against the small API below (class Film: actor, say, qi, slash, focus ...).
 */
(() => {
  'use strict';

  const W = 1376, H = 768, BS = 2, CS = 2.25;   // characters at 3/4 of the old x3 (finer pixels)
  // Per-character display scale so heads come out about the same size on screen: the PixelLab cast mixes
  // big-headed figures (~2.5 heads tall) with slimmer ones (~3.5); the big-headed draw a little smaller,
  // the slim a little larger, so heights differ some but proportions read alike.
  const BODY = {
    ald: 0.92, asq: 0.94, bxs: 0.92, dztl: 0.92, lwx: 0.9, lzz: 0.94, mk: 0.94, mkd: 0.94, sm: 0.92, yjr: 0.94, wgt: 0.95,
    skwh: 0.94, tbj: 0.94, zwr: 0.95, mp: 0.96, ljs: 0.96,
    wds: 1.04, hamz: 1.08, sczf: 1.08, zf: 1.06, jk: 1.06, wfj: 1.06, qdh: 1.05, ytl: 1.05, xjl: 1.04,
  };     // canvas; backdrops are 688x384 at x2, sprites at x3
  const SERIF = '"Noto Serif TC", "PingFang TC", "Microsoft JhengHei", serif';
  const BRUSH = '"LXGW WenKai TC", "Noto Serif TC", "PingFang TC", serif';
  const NUM = ['壹', '貳', '參', '肆', '伍', '陸', '柒', '捌', '玖', '拾', '拾壹', '拾貳', '拾參', '特別篇', '重現篇', '番外'];
  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const params = new URLSearchParams(location.search);
  // ?rec: record mode for tools/record.mjs. Time runs on a virtual clock that the recorder steps one frame
  // at a time; sound is not played but logged (window.__rec), and tools/mix_audio.py rebuilds it.
  const REC = params.has('rec');
  if (REC) installVirtualClock();

  function installVirtualClock() {
    let now = 0, rafs = [], timers = [], tid = 1;
    performance.now = () => now;
    const t0 = Date.now();
    Date.now = () => t0 + now;
    window.requestAnimationFrame = (cb) => { rafs.push(cb); return rafs.length; };
    window.cancelAnimationFrame = () => {};
    window.setTimeout = (fn, ms = 0, ...a) => { const id = tid++; timers.push({ id, at: now + (ms || 0), fn, a }); return id; };
    window.clearTimeout = (id) => { timers = timers.filter((t) => t.id !== id); };
    window.__rec = { events: [], recording: false, done: false, start: 0 };
    window.__step = (dt) => {
      now += dt;
      const due = timers.filter((t) => t.at <= now);
      timers = timers.filter((t) => t.at > now);
      due.forEach((t) => { try { t.fn(...t.a); } catch (e) { console.error(e); } });
      const cbs = rafs; rafs = [];
      cbs.forEach((cb) => cb(now));
      return { t: now, recording: window.__rec.recording, done: window.__rec.done };
    };
  }

  // per backdrop: foot line, ambient light, key light [x, y, radius, colour, intensity], mist tint, particles
  const STAGES = {
    wukui:    { fy: 668, amb: 0x6a6488, key: [1000, 80, 1500, 0xb898ff, 1.2], mist: 0x9a90c0, fx: 'embers', fxTint: [0xc0a0ff, 0x8070ff] },
    island:   { fy: 664, amb: 0xa89a9a, key: [1200, 60, 1700, 0xffc8a0, 1.2], mist: 0xf0dce0, fx: 'petals' },
    bamboo:   { fy: 672, amb: 0x9a8a8e, key: [1250, 40, 1700, 0xffa868, 1.25], mist: 0xebd7e6, fx: 'leaves' },
    arena:    { fy: 668, amb: 0x9c9aa2, key: [700, 0, 1700, 0xfff0d8, 1.0], mist: 0xd8d8e0, fx: 'dust' },
    prophecy: { fy: 668, amb: 0x5e6488, key: [300, 60, 1500, 0xa8c0ff, 1.2], mist: 0xb0c0f0, fx: 'stars' },
    road:     { fy: 670, amb: 0x5a6a62, key: [1100, 60, 1500, 0xff6a5a, 1.1], mist: 0xa8c0b0, fx: 'ghost' },
    linchi:   { fy: 672, amb: 0x8a8296, key: [1150, 80, 1600, 0xffc898, 1.1], mist: 0xe8e0f0, fx: 'incense' },
    fire:     { fy: 672, amb: 0x7a5a50, key: [690, 200, 1500, 0xff7a3a, 1.5], mist: 0x806060, fx: 'embers', fxTint: [0xffb060, 0xff7040, 0xffe0a0] },
    xiyue:    { fy: 672, amb: 0x8a8890, key: [900, 0, 1600, 0xffe0a0, 1.25], mist: 0xd8d0d8, fx: 'dust' },
    waste:    { fy: 668, amb: 0x7a5a78, key: [700, 60, 1600, 0xff80c0, 1.2], mist: 0xc090c0, fx: 'embers', fxTint: [0xff80ff, 0x80ffff, 0xffff80] },
    temple:   { fy: 672, amb: 0x8a7a60, key: [690, 40, 1500, 0xffd890, 1.35], mist: 0xe8d8b0, fx: 'dust' },
    grave:    { fy: 668, amb: 0x5a6680, key: [320, 60, 1500, 0xa8c8ff, 1.25], mist: 0xa8b8d8, fx: 'ghost' },
    dawn:     { fy: 668, amb: 0x4a5878, key: [360, 90, 1500, 0x9ab8ff, 1.2], mist: 0xa8b8d8, fx: 'frost' },
    hall:     { fy: 668, amb: 0x7a6a70, key: [800, 60, 1600, 0xe0e8ff, 1.35], mist: 0xd8c8c0, fx: 'incense' },
  };
  const RATES = { idle: 8, walk: 10, attack: 13, guard: 13, hurt: 12, death: 9, victory: 8, m1: 11, m2: 11, m3: 11, kneel: 9 };
  const LOOPS = ['idle', 'walk'];
  const FALLBACK = { m3: ['m3', 'm2', 'm1', 'attack'], m2: ['m2', 'm1', 'attack'], m1: ['m1', 'attack'],
    victory: ['victory', 'idle'], kneel: ['kneel', 'hurt'], guard: ['guard', 'idle'], walk: ['walk', 'idle'] };

  /* ---------- shared textures (made once) ---------- */

  function canvasTex(scene, key, w, h, draw) {
    if (scene.textures.exists(key)) return;
    const t = scene.textures.createCanvas(key, w, h);
    draw(t.getContext(), w, h);
    t.refresh();
  }

  function makeTextures(scene) {
    canvasTex(scene, 'glow', 64, 64, (c) => {
      const g = c.createRadialGradient(32, 32, 0, 32, 32, 32);
      g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.35, 'rgba(255,255,255,0.6)'); g.addColorStop(1, 'rgba(255,255,255,0)');
      c.fillStyle = g; c.fillRect(0, 0, 64, 64);
    });
    canvasTex(scene, 'spark', 16, 16, (c) => { c.fillStyle = '#fff'; c.fillRect(7, 0, 2, 16); c.fillRect(0, 7, 16, 2); c.fillRect(6, 6, 4, 4); });
    canvasTex(scene, 'crescent', 96, 128, (c) => {
      const g = c.createLinearGradient(0, 0, 96, 0);
      g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.6, 'rgba(255,255,255,0.8)'); g.addColorStop(1, 'rgba(255,255,255,1)');
      c.fillStyle = g; c.beginPath(); c.moveTo(20, 4); c.quadraticCurveTo(110, 64, 20, 124); c.quadraticCurveTo(70, 64, 20, 4); c.fill();
    });
    canvasTex(scene, 'ring', 128, 128, (c) => {
      c.strokeStyle = 'rgba(255,255,255,0.9)'; c.lineWidth = 6; c.beginPath(); c.arc(64, 64, 58, 0, 7); c.stroke();
      c.strokeStyle = 'rgba(255,255,255,0.35)'; c.lineWidth = 14; c.beginPath(); c.arc(64, 64, 50, 0, 7); c.stroke();
    });
    canvasTex(scene, 'streak', 16, 128, (c) => {
      const g = c.createLinearGradient(0, 0, 0, 128);
      g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.8, 'rgba(255,255,255,0.8)'); g.addColorStop(1, 'rgba(255,255,255,1)');
      c.fillStyle = g; c.fillRect(5, 0, 6, 128);
    });
    canvasTex(scene, 'beam', 64, 16, (c) => {
      const g = c.createLinearGradient(0, 0, 0, 16);
      g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)');
      c.fillStyle = g; c.fillRect(0, 0, 64, 16);
    });
    canvasTex(scene, 'shadow', 64, 16, (c) => {
      const g = c.createRadialGradient(32, 8, 0, 32, 8, 32);
      g.addColorStop(0, 'rgba(0,0,0,0.6)'); g.addColorStop(1, 'rgba(0,0,0,0)');
      c.save(); c.scale(1, 0.25); c.fillStyle = g; c.fillRect(0, 0, 64, 64); c.restore();
    });
    canvasTex(scene, 'leaf', 12, 6, (c) => { c.fillStyle = '#ffffff'; c.beginPath(); c.ellipse(6, 3, 6, 2.4, 0, 0, 7); c.fill(); });
    canvasTex(scene, 'ink', 900, 150, (c, w, h) => {
      for (let i = 0; i < 70; i++) {
        const y = 20 + Math.random() * (h - 40), x0 = Math.random() * 60, x1 = w - Math.random() * 120;
        c.strokeStyle = `rgba(12,6,8,${0.25 + Math.random() * 0.5})`; c.lineWidth = 2 + Math.random() * 7;
        c.beginPath(); c.moveTo(x0, y);
        for (let x = x0; x < x1; x += 40) c.lineTo(x, y + rand(-3, 3));
        c.stroke();
      }
    });
    canvasTex(scene, 'mist', 512, 128, (c, w, h) => {
      for (let i = 0; i < 40; i++) {
        const x = Math.random() * w, y = h / 2 + rand(-25, 25), r = rand(30, 70);
        for (const ox of [0, -w, w]) {
          const g = c.createRadialGradient(x + ox, y, 0, x + ox, y, r);
          g.addColorStop(0, 'rgba(255,255,255,0.35)'); g.addColorStop(1, 'rgba(255,255,255,0)');
          c.fillStyle = g; c.fillRect(0, 0, w, h);
        }
      }
    });
  }

  /* ---------- title / chapter list ---------- */

  class Menu extends Phaser.Scene {
    constructor() { super('menu'); }

    preload() {
      this.load.json('manifest', 'assets/manifest.json');
      this.load.image('cover', 'thumb.jpg');
      this.load.audio('click', 'assets/audio/click.wav');
    }

    create() {
      makeTextures(this);
      const films = window.FILMS;
      const ep = parseInt(params.get('ep'), 10);
      if (!this.registry.get('booted') && ep >= 1 && ep <= films.length) {
        this.registry.set('booted', true);
        this.scene.start('film', { ep: ep - 1, chain: params.has('all') });
        return;
      }
      this.registry.set('booted', true);
      this.add.image(W / 2, H / 2, 'cover').setDisplaySize(W, H).setAlpha(0.35);
      this.add.rectangle(0, 0, W, H, 0x0b0710, 0.55).setOrigin(0);
      this.add.image(330, 120, 'ink').setScale(0.75, 1.2).setAlpha(0.85);
      txt(this, 330, 105, '天宇名戰錄', 76, '#ffe8c8', BRUSH, { strokeThickness: 9 }).setOrigin(0.5);
      txt(this, 330, 172, '十三場大戰・依劇情先後＋特別篇・重現篇・番外', 22, '#e8c890').setOrigin(0.5);
      txt(this, 330, 640, '↑↓ 選擇　Enter 播放　A 從頭連播\n播放中：任意鍵加速字幕　Esc 回目錄', 18, '#d8c6a8', SERIF, { align: 'center' }).setOrigin(0.5);
      txt(this, 330, 720, '天宇布袋戲非官方同人作品．人物屬天宇布袋戲', 15, '#bfae9a').setOrigin(0.5);

      const rows = [...films.map((f, i) => [`${NUM[i]}　${f.title}`, `〔${f.era}〕`, i]), ['▶　全部連播', '', -1]];
      let sel = Math.max(0, Math.min(rows.length - 1, this.registry.get('lastEp') ?? 0));
      const items = rows.map(([label, era], i) => {
        const y = 24 + i * 43;
        const t = txt(this, 700, y, label, 27, '#f6ead2', SERIF).setInteractive({ useHandCursor: true });
        const e = txt(this, 1300, y + 4, era, 19, '#c9b08a').setOrigin(1, 0);
        t.on('pointerover', () => { sel = i; mark(); });
        t.on('pointerdown', () => go(i));
        return [t, e];
      });
      const cursor = txt(this, 668, 0, '◆', 22, '#ffcf8a');
      const mark = () => items.forEach(([t, e], i) => {
        t.setColor(i === sel ? '#ffcf8a' : '#e6d6bc'); e.setColor(i === sel ? '#ffcf8a' : '#a89070');
        if (i === sel) cursor.setY(t.y + 5);
      });
      mark();
      const go = (i) => {
        if (this.leaving) return;
        this.leaving = true;
        this.sound.play('click', { volume: 0.5 });
        const r = rows[i][2];
        this.registry.set('lastEp', i);
        this.cameras.main.fadeOut(400);
        this.time.delayedCall(420, () => this.scene.start('film', { ep: r < 0 ? 0 : r, chain: r < 0 }));
      };
      this.input.keyboard.on('keydown', (e) => {
        if (['ArrowUp', 'KeyW'].includes(e.code)) { sel = (sel + rows.length - 1) % rows.length; mark(); }
        if (['ArrowDown', 'KeyS'].includes(e.code)) { sel = (sel + 1) % rows.length; mark(); }
        if (['Enter', 'Space', 'KeyJ'].includes(e.code)) go(sel);
        if (e.code === 'KeyA') go(rows.length - 1);
      });
      this.leaving = false;
      this.cameras.main.fadeIn(400);
    }
  }

  function txt(scene, x, y, str, size, color = '#f6ead2', font = SERIF, extra = {}) {
    return scene.add.text(x, y, str, {
      fontFamily: font, fontSize: `${size}px`, color, stroke: '#1a0c10', strokeThickness: Math.max(3, size / 7), resolution: 2, ...extra,
    });
  }

  /* ---------- an actor on the stage ---------- */

  class Actor {
    constructor(film, key, x, opt = {}) {
      const meta = film.manifest.chars[key];
      if (!meta) throw new Error(`no sprite sheet for ${key}`);
      this.film = film; this.key = key; this.meta = meta;
      this.name = opt.name || meta.name.split(' ').pop();
      this.color = opt.color || '#ffcf8a';
      const body = (opt.scale || 1) * (BODY[key] || 1);
      const sc = body * CS;
      // gy: this actor's own ground line (default the stage's), for a figure standing on a higher step or behind a prop
      this.gy = opt.gy ?? film.fy;
      this.shadow = film.world(film.add.image(x, this.gy + 2, 'shadow').setScale(1.8 * body, 1.5).setDepth(9));
      this.s = film.world(film.add.sprite(x, this.gy, key, 0).setScale(sc).setOrigin(0.5, meta.foot / meta.cell)
        .setDepth(10 + (opt.depth || 0)).setPipeline('Light2D'));
      if (opt.tint) this.s.setTint(opt.tint);
      this.baseTint = opt.tint || null;
      this.face(opt.face ?? 1);
      this.idle();
      this.s.anims.setProgress(Math.random());
      if (opt.hidden) this.hide();
      (film.actors = film.actors || []).push(this);
    }

    get x() { return this.s.x; }
    get chest() { return { x: this.s.x, y: this.gy - this.meta.height * this.s.scaleY * 0.55 }; }
    get head() { return { x: this.s.x, y: this.gy - this.meta.height * this.s.scaleY * 0.95 }; }
    has(n) { return !!this.meta.anims[n]; }
    resolve(n) { return (FALLBACK[n] || [n, 'attack']).find((a) => this.has(a)) || 'idle'; }
    face(dir) { this.dir = dir; this.s.flipX = dir > 0; return this; }   // sheets face west; +1 = face right
    faceTo(other) { return this.face(other.x >= this.x ? 1 : -1); }
    idle() { if (!this.dead) this.s.play(`${this.key}_idle`, true); return this; }
    place(x, gy) {
      this.s.x = x; this.shadow.x = x;
      if (gy !== undefined) { this.gy = gy; this.s.y = gy; this.shadow.y = gy + 2; }
      return this;
    }
    setDepth(d) { this.s.setDepth(d); this.shadow.setDepth(d - 0.05); return this; }
    hide() { this.s.setVisible(false); this.shadow.setVisible(false); return this; }
    show() { this.s.setVisible(true).setAlpha(1); this.shadow.setVisible(true).setAlpha(1); return this; }

    // play a clip to its end, then go back to idle (unless hold)
    anim(name, hold = false) {
      const clip = `${this.key}_${this.resolve(name)}`;
      const s = this.s;
      return new Promise((resolve) => {
        s.play(clip);
        const done = (a) => {
          if (a.key !== clip) { s.once('animationcomplete', done); return; }
          if (!hold && !this.dead && s.anims.currentAnim?.key === clip) this.idle();
          resolve();
        };
        s.once('animationcomplete', done);
        s.once('animationstop', () => { s.off('animationcomplete', done); resolve(); });
      });
    }

    // start a clip and resolve when it reaches the given fraction (the "hit frame")
    strike(name = 'attack', at = 0.5) {
      const p = this.anim(name);
      const clip = this.s.anims.currentAnim;
      const n = clip ? clip.frames.length : 8;
      return new Promise((resolve) => {
        const target = Math.max(1, Math.floor(n * at));
        const fn = (a, frame) => { if (frame.index - 1 >= target) { this.s.off('animationupdate', fn); resolve(); } };
        this.s.on('animationupdate', fn);
        this.film.time.delayedCall(2000, () => { this.s.off('animationupdate', fn); resolve(); });
        p.then(() => resolve());
      });
    }

    // o.y: walk to another ground line (up or down a step); o.back: keep facing the same way (backing off)
    async walk(x, ms, o = {}) {
      if (!o.back) this.face(x >= this.x ? 1 : -1);
      const clip = this.resolve('walk');
      this.s.play(`${this.key}_${clip}`, true);
      ms = ms ?? Math.abs(x - this.x) * 6;
      const glide = clip === 'idle';   // puppet-style glide when there is no walk cycle
      if (glide) this.film.tweens.add({ targets: this.s, y: this.gy - 4, duration: 180, yoyo: true, repeat: Math.floor(ms / 360) });
      if (o.y !== undefined && o.y !== this.gy) {
        const gy = o.y;
        this.film.tween({ targets: this.s, y: gy, duration: ms });
        this.film.tween({ targets: this.shadow, y: gy + 2, duration: ms });
        this.gy = gy;
      }
      await this.film.tween({ targets: [this.s, this.shadow], x, duration: ms });
      this.s.y = this.gy;
      this.idle();
    }

    // a fast dash with afterimages
    async dash(x, ms = 240, color = 0xffffff) {
      this.face(x >= this.x ? 1 : -1);
      const f = this.film;
      const ghost = f.time.addEvent({
        delay: 30, repeat: Math.ceil(ms / 30), callback: () => {
          const g = f.world(f.add.image(this.s.x, this.s.y, this.s.texture.key, this.s.frame.name).setScale(this.s.scaleX, this.s.scaleY)
            .setOrigin(this.s.originX, this.s.originY).setFlipX(this.s.flipX).setTint(color).setAlpha(0.45).setBlendMode('ADD').setDepth(9));
          f.tweens.add({ targets: g, alpha: 0, duration: 260, onComplete: () => g.destroy() });
        },
      });
      await f.tween({ targets: [this.s, this.shadow], x, duration: ms, ease: 'Cubic.Out' });
      ghost.remove();
    }

    // take a hit: flash, knock back, hurt clip
    async hit(knock = 40, flash = 0xffffff) {
      const f = this.film;
      this.s.setTintFill(flash);
      f.time.delayedCall(70, () => { this.s.clearTint(); if (this.baseTint) this.s.setTint(this.baseTint); });
      f.tween({ targets: [this.s, this.shadow], x: this.x - this.dir * knock, duration: 220, ease: 'Cubic.Out' });
      await this.anim('hurt');
    }

    async die(knock = 60) {
      const f = this.film;
      this.s.setTintFill(0xffffff);
      f.time.delayedCall(90, () => { this.s.clearTint(); if (this.baseTint) this.s.setTint(this.baseTint); });
      f.tween({ targets: [this.s, this.shadow], x: this.x - this.dir * knock, duration: 380, ease: 'Cubic.Out' });
      await this.anim('death', true);
      this.dead = true;
    }

    fade(ms = 800) { return this.film.tween({ targets: [this.s, this.shadow], alpha: 0, duration: ms }); }
    appear(ms = 800) { this.show(); this.s.setAlpha(0); this.shadow.setAlpha(0); return this.film.tween({ targets: [this.s, this.shadow], alpha: 1, duration: ms }); }
    revive() { this.dead = false; this.idle(); return this; }
  }

  /* ---------- the film scene ---------- */

  class Film extends Phaser.Scene {
    constructor() { super('film'); }

    init(data) {
      this.ep = data.ep; this.chain = !!data.chain;
      this.def = window.FILMS[this.ep];
      this.manifest = this.cache.json.get('manifest');
    }

    preload() {
      const d = this.def;
      for (const bg of new Set([d.bg, ...(d.bgs || [])])) {
        if (!this.textures.exists(`bg_${bg}`)) this.load.image(`bg_${bg}`, [`assets/bg/${bg}.png`, `assets/bg/${bg}_n.png`]);
      }
      for (const k of d.props || []) if (!this.textures.exists(`prop_${k}`)) this.load.image(`prop_${k}`, [`assets/bg/${k}.png`, `assets/bg/${k}_n.png`]);
      for (const k of d.cast) {
        const m = this.manifest.chars[k];
        if (!m) { console.warn('missing sprite sheet', k); continue; }
        if (!this.textures.exists(k)) this.load.spritesheet(k, [`assets/chars/${k}.png`, `assets/chars/${k}_n.png`], { frameWidth: m.cell, frameHeight: m.cell });
      }
      for (const k of new Set(['story', d.battle || 'battle', ...(d.tracks || [])])) if (!this.cache.audio.exists(k)) this.load.audio(k, `assets/audio/${k}.mp3`);
      this.preloadMoves();
      for (const k of ['slash', 'hit', 'qi', 'guard', 'break', 'click']) if (!this.cache.audio.exists(k)) this.load.audio(k, `assets/audio/${k}.wav`);
      const bar = this.add.rectangle(W / 2 - 200, H / 2, 0, 4, 0xffcf8a).setOrigin(0, 0.5);
      txt(this, W / 2, H / 2 - 30, `${NUM[this.ep]}　${d.title}`, 30, '#f6ead2', BRUSH).setOrigin(0.5);
      this.load.on('progress', (p) => bar.setSize(400 * p, 4));
    }

    create() {
      this.children.removeAll(true);
      // the scene object is reused by restart/start: clear what the last film left behind
      this.sound.removeAll();
      this.bgm = null; this.dimmer = null; this.stageObjs = null; this.leaving = false; this.actors = [];
      this.time.timeScale = 1; this.tweens.timeScale = 1; this.anims.globalTimeScale = 1;
      makeTextures(this);
      for (const k of this.def.cast) {
        const m = this.manifest.chars[k];
        if (!m) continue;
        const cols = this.textures.get(k).source[0].width / m.cell;
        for (const [anim, info] of Object.entries(m.anims)) {
          const key = `${k}_${anim}`;
          if (this.anims.exists(key)) continue;
          const start = info.row * cols;
          this.anims.create({ key, frames: this.anims.generateFrameNumbers(k, { start, end: start + info.frames - 1 }),
            frameRate: RATES[anim] || 10, repeat: LOOPS.includes(anim) ? -1 : 0 });
        }
      }
      this.uiCam = this.cameras.add(0, 0, W, H);
      this.zoomExtra = 0; this.camX = 0; this.camY = 0; this.over = false;
      this.onAnyKey = null;
      this.lightsUsed = [];
      this.lights.enable();
      this.stage(this.def.bg);
      this.setupPost();
      this.setupBars();
      this.input.keyboard.on('keydown', (e) => {
        if (e.code === 'Escape') { this.leave(); return; }
        if (this.onAnyKey) this.onAnyKey();
      });
      this.input.on('pointerdown', () => { if (this.onAnyKey) this.onAnyKey(); });
      this.cameras.main.fadeIn(500);
      this.uiCam.fadeIn(500);
      this.musicObjs = [];
      if (REC) { window.__rec.recording = true; window.__rec.start = performance.now(); }
      this.run();
    }

    async run() {
      try {
        if (this.def.timed) {
          // a film cut to a fixed length: no title card, its cues on the clock from the first frame
          this.t0 = this.game.loop.time;
          if (this.def.cues) this.playCues(this.def.cues);
          await this.def.run(this);
          await this.at(this.def.timed);
          if (REC) { window.__rec.done = true; this.over = true; return; }
        } else {
          await this.titleCard();
          await this.def.run(this);
        }
      } catch (e) {
        if (e !== 'left') console.error(e);
        if (e === 'left') return;
      }
      if (!this.over) this.endCard();
    }

    /* layers */
    world(o) { this.uiCam.ignore(o); return o; }
    ui(o) { this.cameras.main.ignore(o); return o; }
    wait(ms) { return new Promise((r) => this.time.delayedCall(ms, () => (this.over ? null : r()))); }
    tween(cfg) { return new Promise((r) => this.tweens.add({ ...cfg, onComplete: r })); }
    sfx(key, volume = 0.6) {
      if (REC) { window.__rec.events.push({ t: performance.now(), type: 'sfx', key, vol: volume }); return; }
      this.sound.play(key, { volume });
    }
    get fy() { return this.st.fy; }

    // build (or swap to) a backdrop with its lights, mist and particles
    stage(bg) {
      this.st = (bg === this.def.bg && this.def.fy) ? { ...STAGES[bg], fy: this.def.fy } : STAGES[bg];
      if (this.stageObjs) this.stageObjs.forEach((o) => o.destroy());
      for (const l of this.lightsUsed) this.lights.removeLight(l);
      this.lightsUsed = [];
      const st = this.st, objs = [];
      const w = (o) => { objs.push(this.world(o)); return o; };
      this.lights.setAmbientColor(st.amb);
      w(this.add.image(0, 0, `bg_${bg}`).setOrigin(0).setScale(BS).setPipeline('Light2D').setDepth(0));
      // tilt-shift: a blurred copy of the backdrop masked to the top and bottom
      const key = `dof_${bg}`;
      canvasTex(this, key, W, H, (c) => {
        const src = this.textures.get(`bg_${bg}`).getSourceImage();
        c.imageSmoothingEnabled = false;
        if ('filter' in c) c.filter = 'blur(3px)';
        c.drawImage(src, 0, 0, W, H);
        c.filter = 'none';
        c.globalCompositeOperation = 'destination-in';
        const g = c.createLinearGradient(0, 0, 0, H);
        g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(0.3, 'rgba(0,0,0,0.8)'); g.addColorStop(0.55, 'rgba(0,0,0,0)');
        g.addColorStop(0.92, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.9)');
        c.fillStyle = g; c.fillRect(0, 0, W, H);
      });
      w(this.add.image(0, 0, key).setOrigin(0).setPipeline('Light2D').setDepth(1));
      const [kx, ky, kr, kc, ki] = st.key;
      this.keyLight = this.light(kx, ky, kr, kc, ki);
      this.fillLight = this.light(W / 2, st.fy - 160, 760, 0xffe0c8, 0.55);
      this.mist = w(this.add.tileSprite(0, st.fy - 230, W, 128, 'mist').setOrigin(0).setAlpha(0.45).setTint(st.mist).setDepth(2));
      this.mist2 = w(this.add.tileSprite(0, st.fy - 120, W, 128, 'mist').setOrigin(0).setAlpha(0.22).setTint(st.mist).setFlipX(true).setDepth(20));
      const fx = {
        embers: { tex: 'glow', y: H + 10, speedY: { min: -45, max: -15 }, speedX: { min: -10, max: 10 }, scale: { start: 0.13, end: 0 }, tint: st.fxTint || [0xffb060], blend: 'ADD', freq: 200 },
        petals: { tex: 'leaf', y: -20, speedY: { min: 25, max: 55 }, speedX: { min: -60, max: -10 }, scale: { min: 1.5, max: 2.5 }, tint: [0xffc0d0, 0xffe0e8], freq: 380 },
        leaves: { tex: 'leaf', y: -20, speedY: { min: 30, max: 60 }, speedX: { min: 10, max: 50 }, scale: { min: 2, max: 3.2 }, tint: [0x5f8a3c, 0x88b257], freq: 600 },
        dust: { tex: 'glow', y: { min: 200, max: H }, speedY: { min: -8, max: 8 }, speedX: { min: 8, max: 25 }, scale: { start: 0.06, end: 0 }, tint: [0xfff0d0], blend: 'ADD', freq: 220 },
        stars: { tex: 'spark', y: { min: 0, max: 300 }, speedY: 0, speedX: 0, scale: { start: 0.6, end: 0 }, tint: [0xd0e0ff, 0xffffff], blend: 'ADD', freq: 160 },
        ghost: { tex: 'glow', y: { min: 300, max: H }, speedY: { min: -25, max: -5 }, speedX: { min: -15, max: 15 }, scale: { start: 0.25, end: 0 }, tint: [0x80ffb0, 0x60c0ff], blend: 'ADD', freq: 420 },
        frost: { tex: 'glow', y: { min: 120, max: H }, speedY: { min: -4, max: 8 }, speedX: { min: -22, max: -6 }, scale: { start: 0.07, end: 0 }, tint: [0xd8e8ff], blend: 'ADD', freq: 180 },
        incense: { tex: 'glow', y: H, speedY: { min: -30, max: -10 }, speedX: { min: -6, max: 6 }, scale: { start: 0.08, end: 0.3 }, tint: [0xe0d8e8], alpha: 0.25, freq: 260 },
      }[st.fx];
      if (fx) {
        w(this.add.particles(0, 0, fx.tex, {
          x: { min: -60, max: W + 60 }, y: fx.y, lifespan: 7000, speedY: fx.speedY, speedX: fx.speedX, scale: fx.scale,
          alpha: { start: fx.alpha || 0.9, end: 0 }, tint: fx.tint, blendMode: fx.blend || 'NORMAL', frequency: fx.freq,
          rotate: fx.tex === 'leaf' ? { start: 0, end: 720 } : 0,
        }).setDepth(25));
      }
      this.stageObjs = objs;
    }

    light(x, y, r, color, intensity) { const l = this.lights.addLight(x, y, r, color, intensity); this.lightsUsed.push(l); return l; }

    setupPost() {
      const cam = this.cameras.main;
      if (cam.postFX) {
        cam.postFX.addBloom(0xffffff, 1, 1, 0.9, 0.5, 4);
        const cm = cam.postFX.addColorMatrix(); cm.saturate(0.12, true); cm.contrast(0.06, true);
        cam.postFX.addVignette(0.5, 0.5, 0.92, 0.36);
      }
    }

    update(time, dt) {
      if (REC && window.__rec.recording && this.actors) {
        (window.__rec.pos = window.__rec.pos || []).push([performance.now(), this.actors.map((a) =>
          [a.key, Math.round(a.s.x), Math.round(a.s.y), +(a.s.visible ? a.s.alpha : 0).toFixed(2), a.dead ? 1 : 0, Math.round(a.s.depth * 10) / 10])]);
      }
      if (REC && window.__rec.recording && this.musicObjs) {
        for (const m of this.musicObjs) if (!m.gone) window.__rec.events.push({ t: performance.now(), type: 'music', key: m.key, id: m.recId, vol: m.volume });
      }
      if (!this.mist) return;
      this.mist.tilePositionX += dt * 0.012;
      this.mist2.tilePositionX -= dt * 0.02;
      const cam = this.cameras.main;
      const z = 1.015 + Math.sin(time / 3000) * 0.012 + this.zoomExtra;
      cam.setZoom(z);
      const mx = W / 2 - W / (2 * z) - 2, my = H / 2 - H / (2 * z) - 2;
      cam.scrollX = Phaser.Math.Clamp(this.camX + Math.sin(time / 3100) * 6, -mx, mx);
      cam.scrollY = Phaser.Math.Clamp(this.camY + Math.sin(time / 4300) * 3, -my, my);
    }

    /* ---------- API for the scripts ---------- */

    actor(key, x, opt) { return new Actor(this, key, x, opt); }
    // a cut-out of the backdrop (def.props, made by tools/build_assets.py) laid back over it at the same place,
    // so an actor drawn below it (a lower depth) is hidden behind that part of the picture
    prop(key, x, y, depth) {
      return this.world(this.add.image(x, y, `prop_${key}`).setOrigin(0).setScale(BS).setPipeline('Light2D').setDepth(depth));
    }

    focus(x, y, zoom = 0, ms = 800, ease = 'Sine.InOut') {
      if (typeof x === 'object' && x) { [x, y] = [x.x, (y ?? this.fy - 120)]; }
      return this.tween({ targets: this, camX: x - W / 2, camY: (y ?? this.fy - 150) - H / 2, zoomExtra: zoom, duration: ms, ease });
    }
    wide(ms = 800) { return this.focus(W / 2, H / 2, 0, ms); }
    // frame two actors together
    two(a, b, zoom = 0.15, ms = 600) { return this.focus((a.x + b.x) / 2, this.fy - 150, zoom, ms); }

    music(name, volume = 0.4, fade = 1200) {
      if (name === 'battle') name = this.def.battle || 'battle';   // each film has its own battle theme
      if (this.bgm?.key === name) { this.tweens.add({ targets: this.bgm, volume, duration: fade }); return; }
      const old = this.bgm;
      if (old) this.tweens.add({ targets: old, volume: 0, duration: fade, onComplete: () => { old.gone = true; old.destroy(); } });
      this.bgm = this.sound.add(name, { loop: true, volume: 0 });
      this.bgmAt = this.game.loop.time;
      this.bgm.recId = (this.recId = (this.recId || 0) + 1);
      this.bgm.play();
      (this.musicObjs = this.musicObjs || []).push(this.bgm);
      this.tweens.add({ targets: this.bgm, volume, duration: fade });
    }

    // wait until the current music track has played sec seconds (real time, so slow motion does not throw it off):
    // lets a long film land its big moments on the music's own peaks and endings
    async musicUntil(sec) {
      while (!this.over && this.game.loop.time - (this.bgmAt || 0) < sec * 1000) await this.wait(100);
    }
    musicTime() { return (this.game.loop.time - (this.bgmAt || 0)) / 1000; }

    /* ---------- timed films (def.timed: the length in seconds) ---------- */

    // wait until the film has run sec seconds (real time: slow motion does not shift it)
    async at(sec) {
      const late = (this.game.loop.time - this.t0) / 1000 - sec;
      if (REC && late > 0.25) console.error(`late: at(${sec}) reached ${late.toFixed(2)} s late`);   // the script ran past its mark
      while (!this.over && this.game.loop.time - this.t0 < sec * 1000) await new Promise((r) => setTimeout(r, 15));
      if (this.over) throw 'left';
    }
    now() { return (this.game.loop.time - this.t0) / 1000; }

    // subtitles on the clock: [from, to, line, who?]; who: the speaker's name (null: narration); '|' breaks a line
    async playCues(cues) {
      try {
        for (const [from, to, line, who] of cues) {
          await this.at(from);
          this.subName.setText(who ? `【${who}】` : '').setColor(this.def.cueColors?.[who] || '#ffcf8a');
          this.subText.setText(line.replace('|', '\n')).setFontStyle(who === null ? 'italic' : 'normal')
            .setColor(who === null ? '#e0d0b8' : '#f6ead2').setY(line.includes('|') ? H - 40 : H - 32);
          this.cueOn = line;
          await this.at(to);
          if (this.cueOn === line) { this.subName.setText(''); this.subText.setText(''); }
        }
      } catch (e) { /* left */ }
    }

    // a full-screen card: radiating rays with vertical text (columns split by '|'); boxed: a red frame, gold text
    async vcard(str, ms, { boxed = false, rays = [0xff40e0, 0x4060ff, 0xa040ff, 0x40c0ff] } = {}) {
      const objs = [];
      const u = (o) => { objs.push(this.ui(o)); return o; };
      const g = u(this.add.graphics().setDepth(86));
      const cx = W / 2, cy = H / 2;
      if (boxed) {
        g.fillGradientStyle(0xff40d0, 0x6040ff, 0xff40d0, 0x6040ff, 1); g.fillRect(0, 0, W, H);
        g.fillStyle(0x000000, 1); g.fillRect(cx - 230, 0, 26, H);
      } else {
        for (let i = 0; i < 48; i++) {
          const a0 = (i / 48) * Math.PI * 2, a1 = a0 + Math.PI / 48 * 1.4;
          g.fillStyle(rays[i % rays.length], 1);
          g.fillTriangle(cx, cy, cx + Math.cos(a0) * 1400, cy + Math.sin(a0) * 1400, cx + Math.cos(a1) * 1400, cy + Math.sin(a1) * 1400);
        }
        g.fillStyle(0x200830, 1); g.fillCircle(cx, cy, 60);
      }
      const cols = str.split('|');
      const size = boxed ? 52 : 46;
      cols.forEach((c, i) => {
        const x = cx + (i - (cols.length - 1) / 2) * size * 1.6;
        const y = boxed ? cy : cy - 140 + i * size * 1.2;
        const t = u(txt(this, x, y, [...c].join('\n'), size, boxed ? '#ffe040' : '#ffffff', BRUSH, { strokeThickness: 7, align: 'center', lineSpacing: -4 })
          .setOrigin(0.5, boxed ? 0.5 : 0).setDepth(88));
        if (boxed) {
          const fr = u(this.add.graphics().setDepth(87));
          fr.fillStyle(0x8a0010, 1).fillRect(t.x - t.width / 2 - 16, t.y - t.height / 2 - 16, t.width + 32, t.height + 32);
          fr.lineStyle(5, 0xffffff, 1).strokeRect(t.x - t.width / 2 - 10, t.y - t.height / 2 - 10, t.width + 20, t.height + 20);
        }
      });
      if (!boxed) this.tween({ targets: g, angle: 8, duration: ms }); // the rays turn slowly
      g.setPosition(0, 0);
      await this.wait(ms);
      objs.forEach((o) => o.destroy());
    }

    // the voice of the Buddha: a glowing gem with the word 佛 in a ring of blue spikes, its colour changing
    orb(x, y, scale = 1) {
      const c = this.ui(this.add.container(x, y).setDepth(84).setScale(scale));
      const spikes = this.add.graphics();
      for (let i = 0; i < 26; i++) {
        const a = (i / 26) * Math.PI * 2, r0 = 70, r1 = 120 + (i % 2) * 25;
        spikes.fillStyle(i % 3 ? 0x4060ff : 0x80a0ff, 0.9);
        spikes.fillTriangle(Math.cos(a - 0.06) * r0, Math.sin(a - 0.06) * r0, Math.cos(a + 0.06) * r0, Math.sin(a + 0.06) * r0, Math.cos(a) * r1, Math.sin(a) * r1);
      }
      const gem = this.add.ellipse(0, 0, 96, 120, 0xffa020).setBlendMode('ADD');
      const glow = this.add.ellipse(0, 0, 150, 175, 0xffa020, 0.35).setBlendMode('ADD');
      const word = txt(this, 0, 0, '佛', 66, '#fff6e0', BRUSH, { strokeThickness: 4 }).setOrigin(0.5);
      c.add([spikes, glow, gem, word]);
      const hues = [0xffa020, 0x30e040, 0xff4060, 0x4080ff, 0xb040ff, 0xffe020];
      let k = 0;
      const ev = this.time.addEvent({ delay: 2000, loop: true, callback: () => { k = (k + 1) % hues.length; gem.fillColor = hues[k]; glow.fillColor = hues[k]; } });
      this.tweens.add({ targets: spikes, angle: 360, duration: 9000, repeat: -1 });
      this.tweens.add({ targets: [gem, glow], scale: 1.08, duration: 500, yoyo: true, repeat: -1 });
      c.setAlpha(0);
      this.tweens.add({ targets: c, alpha: 1, duration: 400 });
      return { c, gone: (ms = 400) => { ev.remove(); this.tweens.add({ targets: c, alpha: 0, duration: ms, onComplete: () => c.destroy() }); } };
    }

    // big title over the picture, held to the end
    async bigTitle(str) {
      const t = this.ui(txt(this, W / 2, H - 150, str, 96, '#80ff60', BRUSH, { strokeThickness: 12, letterSpacing: 40 }).setOrigin(0.5).setDepth(92).setAlpha(0));
      t.setStroke('#a02080', 12).setShadow(6, 6, '#3a1030', 0, true, true);
      await this.tween({ targets: t, alpha: 1, duration: 600 });
      return t;
    }

    slowmo(scale, realMs) {
      const set = (s) => { this.time.timeScale = s; this.tweens.timeScale = s; this.anims.globalTimeScale = s; };
      set(scale);
      setTimeout(() => { if (this.sys.isActive()) set(1); }, realMs);
    }

    flash(color = 0xffffff, alpha = 0.6, ms = 260) {
      const r = this.ui(this.add.rectangle(0, 0, W, H, color, alpha).setOrigin(0).setDepth(85).setBlendMode('ADD'));
      this.tweens.add({ targets: r, alpha: 0, duration: ms, onComplete: () => r.destroy() });
    }
    shake(ms = 300, k = 0.012) { this.cameras.main.shake(ms, k); }
    dim(alpha = 0.5, ms = 500) {
      if (!this.dimmer) this.dimmer = this.world(this.add.rectangle(-200, -200, W + 400, H + 400, 0x05030a, 0).setOrigin(0).setDepth(8));
      return this.tween({ targets: this.dimmer, fillAlpha: alpha, duration: ms });
    }

    setupBars() {
      this.barTop = this.ui(this.add.rectangle(0, -64, W, 64, 0x000000).setOrigin(0).setDepth(90));
      this.barBot = this.ui(this.add.rectangle(0, H, W, 80, 0x000000).setOrigin(0).setDepth(90));
      this.subName = this.ui(txt(this, W / 2, H - 64, '', 18, '#ffcf8a', SERIF, { fontStyle: '900', strokeThickness: 0 }).setOrigin(0.5).setDepth(91));
      this.subText = this.ui(txt(this, W / 2, H - 32, '', 26, '#f6ead2', BRUSH, { strokeThickness: 0, align: 'center' }).setOrigin(0.5).setDepth(91));
      const skip = this.ui(txt(this, W - 18, 32, 'Esc 回目錄', 16, '#bfae9a', SERIF, { strokeThickness: 0 }).setOrigin(1, 0.5).setDepth(91)
        .setInteractive({ useHandCursor: true }));
      skip.on('pointerdown', (p, x, y, ev) => { ev.stopPropagation(); this.leave(); });
      if (REC) skip.setVisible(false);
      this.tween({ targets: this.barTop, y: 0, duration: 700, ease: 'Cubic.Out' });
      this.tween({ targets: this.barBot, y: H - 80, duration: 700, ease: 'Cubic.Out' });
    }

    leave() {
      if (this.leaving) return;
      this.leaving = true; this.over = true;
      this.sound.stopAll();
      this.time.timeScale = 1; this.tweens.timeScale = 1; this.anims.globalTimeScale = 1;
      this.scene.start('menu');
    }

    // chapter title over black
    async titleCard() {
      const d = this.def;
      const black = this.ui(this.add.rectangle(0, 0, W, H, 0x000000).setOrigin(0).setDepth(95));
      const ink = this.ui(this.add.image(W / 2, H / 2 - 10, 'ink').setScale(0.8, 1.3).setAlpha(0).setDepth(96).setTint(0x2a1418));
      const n = this.ui(txt(this, W / 2, H / 2 - 92, d.card || `第${NUM[this.ep]}戰`, 24, '#c9a25a', SERIF, { letterSpacing: 6 }).setOrigin(0.5).setAlpha(0).setDepth(97));
      const t = this.ui(txt(this, W / 2, H / 2 - 18, d.title, 66, '#ffe8c8', BRUSH, { strokeThickness: 8 }).setOrigin(0.5).setAlpha(0).setDepth(97));
      const e = this.ui(txt(this, W / 2, H / 2 + 56, `出自〔${d.era}〕`, 22, '#d8c6a8').setOrigin(0.5).setAlpha(0).setDepth(97));
      this.music('story', 0.32);
      await this.tween({ targets: [ink, n, t, e], alpha: 1, duration: 900 });
      await this.wait(1900);
      await this.tween({ targets: [ink, n, t, e, black], alpha: 0, duration: 900 });
      [black, ink, n, t, e].forEach((o) => o.destroy());
    }

    // place and time, top left
    async caption(str, hold = 2400) {
      const t = this.ui(txt(this, 70, 120, str, 26, '#f6ead2', BRUSH).setAlpha(0).setDepth(91));
      await this.tween({ targets: t, alpha: 1, duration: 700 });
      this.time.delayedCall(hold, () => this.tweens.add({ targets: t, alpha: 0, duration: 700, onComplete: () => t.destroy() }));
    }

    // narration in the subtitle bar (no speaker)
    narrate(line) { return this.say(null, line); }

    // a subtitle, typed out; any key/tap finishes it, then it advances by itself
    say(who, line) {
      if (this.over) return Promise.reject('left');
      const actor = who instanceof Actor ? who : null;
      const name = actor ? actor.name : (who || '');
      this.subName.setText(name ? `【${name}】` : '').setColor(actor ? actor.color : '#ffcf8a');
      this.subText.setText('').setFontStyle(who ? 'normal' : 'italic').setColor(who ? '#f6ead2' : '#e0d0b8');
      const s = actor?.s, fy = actor ? actor.gy : this.fy;
      const bob = s && !actor.dead ? this.tweens.add({ targets: s, y: fy - 3, duration: 120, yoyo: true, repeat: -1 }) : null;
      const stopBob = () => { if (bob) { bob.stop(); s.y = fy; } };
      return new Promise((resolve, reject) => {
        let i = 0, hold = null;
        const finish = () => {
          type.remove(); if (hold) hold.remove();
          this.onAnyKey = null; stopBob();
          this.subName.setText(''); this.subText.setText('');
          if (this.over) reject('left'); else resolve();
        };
        const startHold = () => {
          stopBob();
          hold = this.time.delayedCall(Math.max(1500, line.length * 140), finish);
          this.onAnyKey = finish;
        };
        const type = this.time.addEvent({
          delay: 55, repeat: line.length - 1,
          callback: () => { i++; this.subText.setText(line.slice(0, i)); if (i >= line.length) startHold(); },
        });
        this.onAnyKey = () => { type.remove(); this.subText.setText(line); startHold(); };
      });
    }

    // a move's name on an ink sweep
    async move(str, color = '#ffffff', y = 210) {
      if (this.over) throw 'left';
      const ink = this.ui(this.add.image(W / 2 + 400, y, 'ink').setAlpha(0).setScale(0.8, 0.9).setDepth(60));
      const t = this.ui(txt(this, W / 2 + 60, y, str, 62, color, BRUSH, { strokeThickness: 8 }).setOrigin(0.5).setAlpha(0).setDepth(61));
      this.tween({ targets: ink, x: W / 2, alpha: 0.9, duration: 240, ease: 'Cubic.Out' });
      await this.tween({ targets: t, x: W / 2, alpha: 1, duration: 280, ease: 'Cubic.Out' });
      await this.wait(620);
      this.tween({ targets: [ink, t], alpha: 0, x: '-=80', duration: 240 });
      this.time.delayedCall(260, () => { ink.destroy(); t.destroy(); });
    }

    /* ---------- effects ---------- */

    burst(x, y, color = 0xffffff, size = 1) {
      const ring = this.world(this.add.image(x, y, 'ring').setScale(0.2 * size).setTint(color).setBlendMode('ADD').setDepth(26));
      this.tweens.add({ targets: ring, scale: 2.2 * size, alpha: 0, duration: 420, ease: 'Cubic.Out', onComplete: () => ring.destroy() });
      for (let i = 0; i < 10 * size; i++) {
        const s = this.world(this.add.image(x, y, 'spark').setScale(rand(1.5, 3)).setTint(pick([color, 0xffffff])).setBlendMode('ADD').setDepth(27));
        const a = Math.random() * Math.PI * 2, d = rand(50, 150) * size;
        this.tweens.add({ targets: s, x: x + Math.cos(a) * d, y: y + Math.sin(a) * d * 0.6, alpha: 0, angle: 360, duration: 520, onComplete: () => s.destroy() });
      }
      const l = this.lights.addLight(x, y, 380 * size, color, 2.6);
      this.tweens.add({ targets: l, intensity: 0, duration: 460, onComplete: () => this.lights.removeLight(l) });
    }

    clash(x, y) {
      this.flash(0xffffff, 0.6);
      this.burst(x, y, 0xffe0a0, 1.6);
      this.shake(300, 0.014);
      this.sfx('guard', 0.8); this.sfx('hit', 0.5);
    }

    // b strikes a: sparks on a's chest and a hit reaction
    async impact(target, color = 0xffffff, { knock = 40, kill = false, sound = 'hit' } = {}) {
      const c = target.chest;
      this.burst(c.x, c.y, color, 1.1);
      this.shake(180, 0.008);
      this.sfx(sound, 0.7);
      if (kill) await target.die(knock * 1.5); else await target.hit(knock);
    }

    slash(at, dir = 1, color = 0xbfe0ff, size = 1.4) {
      const c = at.chest ? at.chest : at;
      const s = this.world(this.add.image(c.x - dir * 30, c.y, 'crescent').setTint(color).setBlendMode('ADD').setDepth(27)
        .setScale(size * 0.6).setFlipX(dir < 0).setAngle(rand(-25, 25)));
      this.tweens.add({ targets: s, x: c.x + dir * 50, scale: size, alpha: 0, duration: 300, ease: 'Cubic.Out', onComplete: () => s.destroy() });
      this.sfx('slash', 0.55);
    }

    // qi orbs fly from one actor to another; resolves at impact
    async qi(from, to, color = 0xff6040, { count = 1, size = 1, ms = 420, arc = 0, sound = 'qi', hit = true, kill = false, knock = 40 } = {}) {
      const a = from.chest, b = to.chest ? to.chest : to;
      this.sfx(sound, 0.6);
      const shots = [];
      for (let i = 0; i < count; i++) {
        shots.push((async () => {
          await this.wait(i * 120);
          const o = this.world(this.add.image(a.x + from.dir * 30, a.y + rand(-15, 15), 'glow').setScale(0.9 * size).setTint(color).setBlendMode('ADD').setDepth(26));
          const core = this.world(this.add.image(o.x, o.y, 'glow').setScale(0.4 * size).setBlendMode('ADD').setDepth(27));
          const l = this.lights.addLight(o.x, o.y, 260 * size, color, 2);
          const trail = this.world(this.add.particles(0, 0, 'glow', { follow: o, lifespan: 300, scale: { start: 0.45 * size, end: 0 }, tint: color, blendMode: 'ADD', frequency: 16 }).setDepth(25));
          const x0 = o.x, y0 = o.y, ty = b.y + rand(-12, 12);
          const lift = arc * (i % 2 ? -1 : 1);
          const p = { t: 0 };
          await new Promise((r) => this.tweens.add({ targets: p, t: 1, duration: ms, ease: 'Quad.In',
            onUpdate: () => {
              const x = x0 + (b.x - x0) * p.t, y = y0 + (ty - y0) * p.t - Math.sin(p.t * Math.PI) * lift;
              o.setPosition(x, y); core.setPosition(x, y); l.x = x; l.y = y;
            },
            onComplete: r }));
          trail.stop(); this.time.delayedCall(400, () => trail.destroy());
          o.destroy(); core.destroy(); this.lights.removeLight(l);
          this.burst(b.x, ty, color, size);
        })());
      }
      await Promise.all(shots);
      if (hit && to instanceof Actor) {
        this.shake(200, 0.01); this.sfx('hit', 0.7);
        if (kill) await to.die(knock * 1.5); else await to.hit(knock);
      }
    }

    // a horizontal beam from an actor
    async beam(from, to, color = 0xffd080, { ms = 700, width = 1, hit = true, kill = false } = {}) {
      const a = from.chest, b = to.chest;
      const len = Math.abs(b.x - a.x);
      const bm = this.world(this.add.image(a.x, a.y, 'beam').setOrigin(0, 0.5).setTint(color).setBlendMode('ADD').setDepth(26)
        .setScale(0, 3 * width).setFlipX(b.x < a.x));
      if (b.x < a.x) bm.setOrigin(1, 0.5);
      const l = this.lights.addLight((a.x + b.x) / 2, a.y, len, color, 2.2);
      this.sfx('qi', 0.7);
      await this.tween({ targets: bm, scaleX: len / 64, duration: 160, ease: 'Cubic.Out' });
      this.burst(b.x, b.y, color, 1.4);
      this.tweens.add({ targets: bm, scaleY: 6 * width, duration: ms / 2, yoyo: true });
      await this.wait(ms);
      this.tweens.add({ targets: bm, alpha: 0, duration: 200, onComplete: () => bm.destroy() });
      this.tweens.add({ targets: l, intensity: 0, duration: 200, onComplete: () => this.lights.removeLight(l) });
      if (hit) { this.shake(250, 0.012); this.sfx('hit', 0.7); if (kill) await to.die(80); else await to.hit(60); }
    }

    // streaks raining down over a span (萬道紅雲, 九天血雨 ...)
    async rain(x0, x1, color = 0xff4030, { n = 40, ms = 1600, size = 1 } = {}) {
      this.sfx('qi', 0.6);
      const l = this.light((x0 + x1) / 2, this.fy - 200, Math.abs(x1 - x0) + 300, color, 0);
      this.tweens.add({ targets: l, intensity: 2.2, duration: 300, yoyo: true, hold: ms - 300 });
      for (let i = 0; i < n; i++) {
        this.time.delayedCall((i / n) * ms, () => {
          const x = rand(x0, x1), y = this.fy - rand(10, 120);
          const s = this.world(this.add.image(x + 120, -60, 'streak').setTint(color).setBlendMode('ADD').setDepth(27).setScale(1.6 * size, 1.4 * size).setAngle(-15));
          this.tweens.add({ targets: s, x, y, duration: 260, ease: 'Quad.In', onComplete: () => {
            s.destroy(); this.burst(x, y, color, 0.45 * size);
            if (i % 5 === 0) this.sfx('hit', 0.3);
          } });
        });
      }
      await this.wait(ms + 300);
    }

    // a column of light from the sky onto a point
    async pillar(x, color = 0xffe8a0, ms = 900, width = 1) {
      const p = this.world(this.add.image(x, this.fy, 'beam').setOrigin(0, 0.5).setAngle(-90).setTint(color).setBlendMode('ADD').setDepth(26)
        .setScale(this.fy / 64 + 1, 0));
      const l = this.light(x, this.fy - 200, 500, color, 0);
      this.sfx('qi', 0.6);
      this.tweens.add({ targets: l, intensity: 2.6, duration: 200 });
      await this.tween({ targets: p, scaleY: 8 * width, duration: 220, ease: 'Cubic.Out' });
      this.burst(x, this.fy - 20, color, 1.6);
      this.shake(300, 0.012);
      await this.wait(ms);
      this.tweens.add({ targets: p, scaleY: 0, alpha: 0, duration: 300, onComplete: () => p.destroy() });
      this.tweens.add({ targets: l, intensity: 0, duration: 300 });
    }

    // a swelling aura on an actor; returns a stop function
    aura(actor, color = 0xffd080, scale = 1) {
      const c = actor.chest;
      const g = this.world(this.add.image(c.x, c.y, 'glow').setTint(color).setBlendMode('ADD').setDepth(9).setScale(0).setAlpha(0.8));
      const ring = this.world(this.add.image(c.x, c.y, 'ring').setTint(color).setBlendMode('ADD').setDepth(11).setScale(0.3).setAlpha(0.9));
      const l = this.light(c.x, c.y, 300 * scale, color, 0);
      this.tweens.add({ targets: g, scale: 4 * scale, duration: 400 });
      this.tweens.add({ targets: g, alpha: 0.5, duration: 300, yoyo: true, repeat: -1 });
      this.tweens.add({ targets: ring, scale: 2 * scale, alpha: 0, duration: 700, repeat: -1 });
      this.tweens.add({ targets: l, intensity: 2, duration: 400 });
      const em = this.world(this.add.particles(0, 0, 'glow', {
        x: { min: c.x - 40 * scale, max: c.x + 40 * scale }, y: this.fy, lifespan: 900, speedY: { min: -180, max: -80 },
        scale: { start: 0.3, end: 0 }, tint: color, blendMode: 'ADD', frequency: 30,
      }).setDepth(11));
      this.sfx('qi', 0.4);
      return () => {
        em.stop(); this.time.delayedCall(1000, () => em.destroy());
        this.tweens.add({ targets: [g, ring], alpha: 0, duration: 400, onComplete: () => { g.destroy(); ring.destroy(); } });
        this.tweens.add({ targets: l, intensity: 0, duration: 400 });
      };
    }

    // a black hole tearing the sky; returns {obj, close()}
    vortex(x, y, size = 1) {
      const disc = this.world(this.add.image(x, y, 'glow').setTint(0x000000).setScale(0).setDepth(3));
      const rings = [0, 1, 2].map((i) => this.world(this.add.image(x, y, 'ring').setTint([0x9a60ff, 0x5030c0, 0xff60ff][i]).setBlendMode('ADD')
        .setScale(0).setAlpha(0.8).setDepth(3)));
      this.tweens.add({ targets: disc, scale: 5 * size, duration: 1600, ease: 'Cubic.Out' });
      rings.forEach((r, i) => {
        this.tweens.add({ targets: r, scale: (2.2 + i * 0.6) * size, duration: 1600, ease: 'Cubic.Out' });
        this.tweens.add({ targets: r, angle: i % 2 ? -360 : 360, duration: 2400 + i * 500, repeat: -1 });
        this.tweens.add({ targets: r, scaleY: { from: (2.2 + i * 0.6) * size * 0.9, to: (2.2 + i * 0.6) * size * 1.1 }, duration: 600, yoyo: true, repeat: -1, delay: 1600 });
      });
      const em = this.world(this.add.particles(x, y, 'glow', {
        emitZone: { type: 'edge', source: new Phaser.Geom.Circle(0, 0, 260 * size), quantity: 40 },
        lifespan: 900, scale: { start: 0.3, end: 0 }, tint: [0xb080ff, 0xffffff], blendMode: 'ADD', frequency: 25,
        moveToX: 0, moveToY: 0,
      }).setDepth(4));
      const l = this.light(x, y, 600 * size, 0x9a60ff, 0);
      this.tweens.add({ targets: l, intensity: 2.4, duration: 1600 });
      this.shake(1600, 0.004);
      return {
        x, y,
        close: async () => {
          em.stop();
          this.tweens.add({ targets: l, intensity: 0, duration: 800 });
          await this.tween({ targets: [disc, ...rings], scale: 0, duration: 800, ease: 'Back.In' });
          [disc, ...rings, em].forEach((o) => o.destroy());
          this.flash(0xb080ff, 0.5);
        },
      };
    }

    // an actor is pulled up into a point and vanishes
    async suck(actor, to, ms = 1400) {
      actor.s.play(`${actor.key}_${actor.resolve('hurt')}`);
      this.tweens.add({ targets: actor.s, angle: actor.dir * 720, duration: ms, ease: 'Quad.In' });
      this.tweens.add({ targets: actor.shadow, alpha: 0, duration: ms / 2 });
      await this.tween({ targets: actor.s, x: to.x, y: to.y, scale: 0.2, alpha: 0, duration: ms, ease: 'Quad.In' });
      actor.hide();
    }

    gust(dir = 1, tint = 0xffffff) {
      const em = this.world(this.add.particles(0, 0, 'leaf', {
        x: dir > 0 ? -40 : W + 40, y: { min: 300, max: this.fy }, lifespan: 2200, speedX: { min: 500 * dir, max: 900 * dir }, speedY: { min: -80, max: 40 },
        rotate: { start: 0, end: 900 }, scale: { min: 2, max: 4 }, quantity: 3, frequency: 30, duration: 700, tint,
      }).setDepth(28));
      this.time.delayedCall(3000, () => em.destroy());
    }

    // swap the backdrop with a fade to black
    async cut(bg, setup) {
      const black = this.ui(this.add.rectangle(0, 0, W, H, 0x000000, 0).setOrigin(0).setDepth(89));
      await this.tween({ targets: black, fillAlpha: 1, duration: 500 });
      if (bg) this.stage(bg);
      if (setup) await setup();
      await this.tween({ targets: black, fillAlpha: 0, duration: 600 });
      black.destroy();
    }

    /* ---------- end of a film ---------- */

    async endCard() {
      if (this.over) return;
      this.over = true;
      this.onAnyKey = null;
      const films = window.FILMS;
      const next = this.ep + 1 < films.length ? this.ep + 1 : null;
      const objs = [];
      const u = (o) => { objs.push(this.ui(o)); return o; };
      u(this.add.rectangle(0, 0, W, H, 0x000000, 0).setOrigin(0).setDepth(92));
      await this.tween({ targets: objs[0], fillAlpha: 0.75, duration: 900 });
      u(txt(this, W / 2, H / 2 - 120, '完', 96, '#ffe8c8', BRUSH, { strokeThickness: 10 }).setOrigin(0.5).setDepth(93));
      if (this.def.after) u(txt(this, W / 2, H / 2 - 20, this.def.after, 22, '#e0d0b8', BRUSH, { align: 'center', wordWrap: { width: 900, useAdvancedWrap: true } }).setOrigin(0.5).setDepth(93));
      if (REC) {
        u(txt(this, W / 2, H / 2 + 90, '天宇布袋戲非官方同人作品．人物屬天宇布袋戲', 18, '#bfae9a').setOrigin(0.5).setDepth(93));
        this.music(this.bgm?.key || 'story', 0, 3500);
        this.time.delayedCall(4500, () => { window.__rec.done = true; });
        return;
      }
      if (this.chain && next !== null) {
        u(txt(this, W / 2, H / 2 + 110, `下一戰：${films[next].title}`, 24, '#ffcf8a').setOrigin(0.5).setDepth(93));
        this.time.delayedCall(3500, () => this.scene.start('film', { ep: next, chain: true }));
        this.input.keyboard.once('keydown-ESC', () => this.leave());
        return;
      }
      const choices = [];
      if (next !== null) choices.push([`下一戰：${films[next].title}`, () => this.scene.start('film', { ep: next })]);
      choices.push(['重看', () => this.scene.restart({ ep: this.ep })], ['回目錄', () => this.leave()]);
      let sel = 0;
      const items = choices.map(([label, fn], i) => {
        const t = u(txt(this, W / 2, H / 2 + 90 + i * 46, label, 26, '#f6ead2').setOrigin(0.5).setDepth(93).setInteractive({ useHandCursor: true }));
        t.on('pointerover', () => { sel = i; mark(); });
        t.on('pointerdown', () => fn());
        return t;
      });
      const mark = () => items.forEach((t, i) => t.setColor(i === sel ? '#ffcf8a' : '#d8c6a8').setText(i === sel ? `◆　${choices[i][0]}　◆` : choices[i][0]));
      mark();
      this.input.keyboard.on('keydown', (e) => {
        if (['ArrowUp', 'KeyW'].includes(e.code)) { sel = (sel + choices.length - 1) % choices.length; mark(); }
        if (['ArrowDown', 'KeyS'].includes(e.code)) { sel = (sel + 1) % choices.length; mark(); }
        if (['Enter', 'Space', 'KeyJ'].includes(e.code)) choices[sel][1]();
      });
    }
  }

  window.addEventListener('load', () => {
    if (REC) document.body.classList.add('rec');
    window.installMoves(Film);
    const start = () => (window.__game = new Phaser.Game({
      type: Phaser.WEBGL, width: W, height: H, parent: 'game', backgroundColor: '#000000', pixelArt: true,
      render: { preserveDrawingBuffer: REC }, audio: REC ? { noAudio: true } : {},
      scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
      scene: [Menu, Film],
    }));
    // wait for the web fonts so the first texts use them
    if (document.fonts && document.fonts.load) {
      Promise.all([document.fonts.load('40px "LXGW WenKai TC"'), document.fonts.load('20px "Noto Serif TC"')]).finally(start);
    } else start();
  });
})();
