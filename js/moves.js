/*
 * 天宇名戰錄 — signature moves. Every named move has its own staging and its own art (assets/fx/<img>.png,
 * PixelLab images drawn facing right), so no two moves look alike:
 *   fly     a creature or weapon flies from the caster to the target (wobble, trail, light)
 *   thrust  a blade shoots out of the caster and runs straight through the target
 *   spin    a spinning weapon flies at the target (and comes back with back: true)
 *   drop    falls from the sky onto the target (n of them, slanted or straight)
 *   rise    erupts from the ground under the target and throws it up
 *   wave    sweeps along the ground through the target
 *   swarm   many small copies from the caster (or the sky) pelt the target
 *   trap    closes over the target and grinds it
 *   halo    a huge sign behind the caster; a buff, or charges a follow-up move (then)
 *   quad    four beasts from four sides converge on the target
 *   glyph   characters of light fly at the target
 *   clones  phantom copies of the caster strike from every side
 *   steps   three steps, each leaving a frozen footprint; on the third the target shatters
 *   strike  dash in and strike, the art flaring on the target (n times)
 *   hide    the caster vanishes in a puff of smoke and (with o.to) pops up somewhere else
 * Film scripts call: await F.sig(caster, target, '貫日龍刃', { kill, knock, hit: false, pass: true, guard: true, quiet })
 */
(() => {
  'use strict';

  const MOVES = {
    // 龍之尊
    '純陽體': { k: 'halo', img: 'gold_sun', c: 0xffd060, s: 3.2, rot: 40, anim: 'm1' },
    '龍尊天威': { k: 'fly', img: 'gold_dragon', c: 0xffd060, s: 2.8, ms: 900, wobble: 40, anim: 'm2' },
    // 黑暗冥尊
    '乾坤弓': { k: 'fly', img: 'ghost_arrow', c: 0xff3020, s: 2.2, n: 3, ms: 420, spread: 50, anim: 'm2' },
    '冥界降臨': { k: 'halo', img: 'crimson_skull', c: 0xff3020, s: 3, anim: 'm3', then: { k: 'fly', img: 'crimson_skull', c: 0xff3020, s: 1.6, n: 3, ms: 600, arc: 60 } },
    // 屠百節
    '魔蛇吞天': { k: 'thrust', img: 'snake_head', c: 0x60e070, s: 2.8, anim: 'm1', ms: 380 },
    '玉鯨刺': { k: 'swarm', img: 'jade_spike', c: 0x80ffa0, s: 1.3, n: 7, anim: 'm2' },
    // 苗萍
    '絕命': { k: 'strike', img: 'violet_claw', c: 0xb070ff, s: 2.2, n: 3, anim: 'attack' },
    '天后令': { k: 'halo', img: 'empress_sigil', c: 0xb090ff, s: 2.6, anim: 'm1', then: { k: 'drop', img: 'empress_sigil', c: 0xb090ff, s: 2.4, ms: 380 } },
    // 玉姣容
    '蟠日': { k: 'spin', img: 'sun_dragon', c: 0xff8030, s: 2.2, ms: 900, anim: 'm1', rot: 540 },
    '彩雲': { k: 'swarm', img: 'rainbow_cloud', c: 0xff90d0, s: 1.4, n: 6, ms: 900, wobble: 30, anim: 'm2' },
    // 一條龍
    '貫日龍刃': { k: 'thrust', img: 'light_blade', c: 0xfff0a0, s: 3, anim: 'm3', ms: 260 },
    '魚龍百變': { k: 'fly', img: 'fish_dragon', c: 0x60e0ff, s: 2.4, ms: 800, arc: 150, anim: 'm1' },
    '九龍天竅': { k: 'swarm', img: 'gold_dragon', c: 0xffd060, s: 1.1, n: 9, ms: 700, wobble: 30, anim: 'm2' },
    // 風翼悟刀生
    '千影一字刀': { k: 'thrust', img: 'one_blade', c: 0xa0e0ff, s: 2.2, n: 9, ms: 200, spread: 90, anim: 'm1' },
    '刀流大逆轉': { k: 'spin', img: 'tri_blades', c: 0x90d0ff, s: 2.2, ms: 700, rot: -900, back: true, anim: 'm2' },
    '金弓刀法': { k: 'wave', img: 'bow_wave', c: 0xffa040, s: 2.6, ms: 700, anim: 'm3' },
    // 峭壁人狼
    '狼嚎叉刀': { k: 'halo', img: 'wolf_head', c: 0xc0e8ff, s: 2.8, hold: 700, anim: 'm1', then: { k: 'strike', img: 'tri_blades', c: 0xc0e8ff, s: 1.8, n: 2 } },
    '戰雲狼撲': { k: 'fly', img: 'white_wolf', c: 0xe0f0ff, s: 2.4, ms: 650, arc: 120, anim: 'm2' },
    // 五方君
    '碧眼真珠': { k: 'halo', img: 'jade_eye', c: 0x40ffb0, s: 1.6, at: 'head', anim: 'm1', hold: 1100 },
    '魔劍貫中三式': { k: 'thrust', img: 'demon_sword', c: 0x40ffb0, s: 2.6, n: 3, ms: 300, spread: 40, gapMs: 380, anim: 'm2' },
    '旋氣四刀流': { k: 'spin', img: 'four_blades', c: 0xa080ff, s: 2.2, ms: 800, rot: 1080, anim: 'm1' },
    // 兩卷書
    '紅雲一氣': { k: 'fly', img: 'red_cloud', c: 0xff4030, s: 1.6, n: 3, ms: 600, arc: 50, anim: 'm1' },
    '萬道紅雲': { k: 'drop', img: 'red_cloud', c: 0xff4030, s: 1.3, n: 26, ms: 420, wide: true, slant: 1, anim: 'm1' },
    '純陽化體': { k: 'clones', c: 0xffc080, n: 4, anim: 'attack' },
    '紅傘開殺': { k: 'spin', img: 'umbrella', c: 0xff4030, s: 2.2, ms: 650, rot: 900, back: true, anim: 'attack' },
    '天書・翻頁': { k: 'halo', img: 'scroll', c: 0xffd0a0, s: 2.6, anim: 'm1', then: { k: 'glyph', chars: '天地書卷', c: 0xffd0a0, n: 4 } },
    // 烏心陀
    '天機・讖言': { k: 'trap', img: 'rune_circle', c: 0x9a70ff, s: 2.6, rot: 120, ticks: 3, anim: 'm1' },
    // 臉無形
    '無形掌': { k: 'fly', img: 'ghost_hand', c: 0xd0d0e0, s: 2.4, ms: 520, fade: true, anim: 'm1' },
    // 織網人
    '八卦羅帳': { k: 'trap', img: 'spider_web', c: 0xffffff, s: 2.4, ticks: 3, anim: 'm1' },
    '破殼取肉': { k: 'strike', img: 'red_claw', c: 0xff4040, s: 2, n: 2, anim: 'm2' },
    // 毒咒頭顱
    '毒咒': { k: 'fly', img: 'poison_skull', c: 0x60ff60, s: 2, n: 2, ms: 750, wobble: 30, anim: 'm1' },
    '頭顱飛擊': { k: 'spin', img: 'poison_skull', c: 0x60ff60, s: 2.2, ms: 500, rot: 720, anim: 'm2' },
    // 陰陽邊
    '勾魂': { k: 'fly', img: 'soul_hook', c: 0xe0f0ff, s: 2.2, ms: 500, back: true, anim: 'm1' },
    '陰陽轉': { k: 'trap', img: 'yinyang', c: 0xffffff, s: 2.2, rot: 720, ticks: 3, anim: 'm2' },
    // 肢不全
    '殘肢爪': { k: 'strike', img: 'red_claw', c: 0xff3030, s: 2.4, n: 3, anim: 'm2' },
    // 沙魔
    '沙暴': { k: 'rise', img: 'sand_storm', c: 0xe0b060, s: 2.8, hold: 900, anim: 'm2', sway: true },
    '穿沙破魂': { k: 'rise', img: 'sand_storm', c: 0xe0b060, s: 2, hold: 400, anim: 'm1', sway: true },
    // 一好漢
    '流星墜星': { k: 'drop', img: 'meteor', c: 0xffa040, s: 2, n: 5, ms: 460, slant: 1, anim: 'm1' },
    // 海派浪子
    '夜龍一炬': { k: 'fly', img: 'fire_dragon', c: 0xff7020, s: 2.8, ms: 850, wobble: 30, anim: 'm2' },
    '笑盡天下': { k: 'halo', img: 'banner', c: 0xff6040, s: 2.6, hold: 600, behind: 1, anim: 'm3', then: { k: 'wave', img: 'bow_wave', c: 0xff6040, s: 2.4, ms: 600 } },
    // 藏神秘２
    '藏頭露尾': { k: 'hide', c: 0xc0a060, anim: 'm1', hold: 450 },
    // 上官殘心
    '怒雨飛龍': { k: 'drop', img: 'rain_dragon', c: 0x90d0ff, s: 2.6, ms: 520, slant: 0.6, anim: 'm1', rain: true },
    '殘心一劍': { k: 'thrust', img: 'one_blade', c: 0xc0e8ff, s: 3.4, ms: 220, anim: 'm2' },
    // 金慧蓮
    '如來開光': { k: 'drop', img: 'buddha_palm', c: 0xffe080, s: 3.2, ms: 700, anim: 'm3', holy: true },
    '釋迦金卍': { k: 'glyph', chars: '卍', c: 0xffd040, big: true, anim: 'm1' },
    '佛光普照': { k: 'halo', img: 'buddha_palm', c: 0xffe8a0, s: 2.4, anim: 'm2' },
    // 千道寒
    '四象歸一': { k: 'quad', imgs: ['azure_dragon', 'white_tiger', 'vermilion_bird', 'black_tortoise'], c: 0xb8ffd0, s: 2, anim: 'm1' },
    '六識拂塵': { k: 'strike', img: 'whisk', c: 0xb8ffd0, s: 2.4, n: 2, anim: 'm2' },
    // 文冠天
    '儒道傳音': { k: 'wave', img: 'jade_fan', c: 0x90ffc0, s: 2, ms: 800, anim: 'm1' },
    // 愛三千
    '綾羅小擺': { k: 'strike', img: 'silk_ribbons', c: 0xff90c8, s: 2.6, n: 1, anim: 'm2' },
    '無竅之體': { k: 'halo', img: 'silk_ribbons', c: 0xff90c8, s: 2.2, rot: 60, anim: 'm1', hold: 700 },
    // 不像僧 / 阿蘭多
    '圓月雙環': { k: 'spin', img: 'twin_rings', c: 0xffc040, s: 2, ms: 600, rot: 900, back: true, anim: 'm2' },
    '紫電鎚': { k: 'drop', img: 'thunder_hammer', c: 0xc080ff, s: 2.6, ms: 360, anim: 'm2', bolt: true },
    // 藍霞
    '送終三步行': { k: 'steps', c: 0x80ffff, anim: 'walk' },
    '暴風雪冰枯血': { k: 'swarm', img: 'ice_shards', c: 0x80ffff, s: 1.2, n: 14, ms: 500, sky: true, anim: 'm1' },
    '地支噴泉': { k: 'rise', img: 'fountain', c: 0x4080ff, s: 2.8, hold: 700, anim: 'm3' },
    // 時空五虎
    '五虎撲殺': { k: 'swarm', img: 'tiger', c: 0xff9040, s: 1.6, n: 5, ms: 650, arc: 80, anim: 'm1' },
    // 命皇
    '梵天命盤': { k: 'halo', img: 'astrolabe', c: 0xffe060, s: 3, rot: 120, anim: 'm1', then: { k: 'fly', img: 'astrolabe', c: 0xffe060, s: 1.4, n: 3, ms: 600, arc: 40, spinning: true } },
    // 造天筆
    '孔子眼': { k: 'halo', img: 'sage_eye', c: 0xffe8a0, s: 1.8, at: 'head', anim: 'm1', hold: 900 },
    '滿天神字': { k: 'glyph', chars: '天地玄黃宇宙洪荒日月盈昃', c: 0xffe8a0, n: 12, anim: 'm1' },
    '七孔鳳凰筆': { k: 'fly', img: 'phoenix_gold', c: 0xffc040, s: 2.6, ms: 850, wobble: 50, anim: 'm2' },
    // 魔空
    '萬幻魔體': { k: 'clones', c: 0xff80ff, n: 5, anim: 'm2' },
    '鳳凰浴火': { k: 'fly', img: 'phoenix_gold', c: 0xff40a0, s: 2.8, ms: 800, wobble: 40, tint: 0xff70c0, anim: 'm1' },
    '白骨鳥': { k: 'swarm', img: 'bone_bird', c: 0xb070ff, s: 1.3, n: 7, ms: 750, wobble: 40, anim: 'm3' },
    // 真佛
    '四德聖珠': { k: 'halo', img: 'holy_pearl', c: 0xfff0c0, s: 2.4, rot: 90, anim: 'm1', then: { k: 'fly', img: 'holy_pearl', c: 0xfff0c0, s: 1.1, n: 4, ms: 600, arc: 70 } },
    '五葉蓮花': { k: 'rise', img: 'lotus', c: 0xffc0d0, s: 2.6, hold: 800, anim: 'm2', holy: true },
    '萬佛聖衣': { k: 'glyph', chars: '佛', c: 0xffe080, big: true, anim: 'm1' },
    // 特別篇：中嶽天皇、八世古皇、鱗皇、命皇、兩卷書（來源：天宇設定.docx 各角色的武器與招式欄）
    '穿山指': { k: 'thrust', img: 'mountain_finger', c: 0xffe080, s: 3.2, ms: 240, anim: 'm1' },
    '吸元石磨': { k: 'trap', img: 'millstone', c: 0x80ff9a, s: 2.4, rot: 360, ticks: 3, anim: 'm1' },
    '傳功黑蟒': { k: 'fly', img: 'black_python', c: 0x60e070, s: 2.6, ms: 800, wobble: 50, anim: 'm1' },
    '召皇令': { k: 'halo', img: 'emperor_token', c: 0xffd060, s: 2.4, anim: 'm2', then: { k: 'drop', img: 'emperor_token', c: 0xffd060, s: 1.6, ms: 360 } },
    '一氣破五嶽': { k: 'wave', img: 'five_peaks', c: 0xff5030, s: 2.8, ms: 650, anim: 'm1' },
    '紅雲泣血': { k: 'drop', img: 'blood_cloud', c: 0xc01828, s: 1.2, n: 14, ms: 460, wide: true, slant: 0.4, anim: 'm1' },
    // 山川之父
    '滅佛鬼叉': { k: 'thrust', img: 'ghost_trident', c: 0xff3040, s: 3, ms: 300, anim: 'm3' },
    '黑淵秘錄': { k: 'halo', img: 'dark_tome', c: 0x9040ff, s: 2.4, anim: 'm1', then: { k: 'swarm', img: 'crimson_skull', c: 0x9040ff, s: 0.9, n: 8, ms: 700, wobble: 40, tint: 0xb080ff } },
  };
  const FX = [...new Set(Object.values(MOVES).flatMap((m) => [m.img, ...(m.imgs || []), m.then?.img]).filter(Boolean))];

  const FXS = 0.8;   // move art drawn a little smaller to sit with the 3/4-size characters
  for (const m of Object.values(MOVES)) for (const q of [m, m.then]) if (q && q.s) q.s *= FXS;
  const rand = (a, b) => a + Math.random() * (b - a);
  const css = (c) => `#${c.toString(16).padStart(6, '0')}`;
  const isActor = (b) => b && b.s && b.film;
  const ptOf = (b) => (b ? (b.chest || b) : null);

  function install(Film) {
    const P = Film.prototype;

    P.preloadMoves = function () {
      for (const n of FX) if (!this.textures.exists(`fx_${n}`)) this.load.image(`fx_${n}`, `assets/fx/${n}.png`);
    };

    // an art sprite in the world, with an additive glow and a light that follow it
    P.fxSprite = function (img, x, y, s, { flip = false, depth = 26, c = 0xffffff, tint, glow = 1 } = {}) {
      const o = this.world(this.add.image(x, y, `fx_${img}`).setScale(s).setFlipX(flip).setDepth(depth));
      if (tint) o.setTint(tint);
      const g = glow ? this.world(this.add.image(x, y, 'glow').setTint(c).setBlendMode('ADD').setScale(s * 1.6 * glow).setAlpha(0.55).setDepth(depth - 1)) : null;
      const l = this.lights.addLight(x, y, 240 * s, c, 1.8);
      o.sync = () => { if (g) { g.x = o.x; g.y = o.y; g.alpha = 0.55 * o.alpha; } l.x = o.x; l.y = o.y; };
      o.kill = (ms = 250) => {
        const t = [o, g].filter(Boolean);
        this.tweens.add({ targets: t, alpha: 0, duration: ms, onComplete: () => t.forEach((q) => q.destroy()) });
        this.tweens.add({ targets: l, intensity: 0, duration: ms, onComplete: () => this.lights.removeLight(l) });
      };
      return o;
    };

    P.fxTrail = function (o, c, size = 1) {
      const em = this.world(this.add.particles(0, 0, 'glow', { follow: o, lifespan: 380, scale: { start: 0.5 * size, end: 0 }, tint: c, blendMode: 'ADD', frequency: 18 }).setDepth(24));
      return () => { em.stop(); this.time.delayedCall(420, () => em.destroy()); };
    };

    // move a sprite along a path: a straight line bent by arc (upward bulge) and wobble (sine sway)
    P.fxPath = function (o, from, to, ms, { arc = 0, wobble = 0, ease = 'Sine.In', spin = 0, tilt = true } = {}) {
      const p = { t: 0 };
      const a0 = o.angle;
      return new Promise((r) => this.tweens.add({ targets: p, t: 1, duration: ms, ease,
        onUpdate: () => {
          const x = from.x + (to.x - from.x) * p.t;
          const y = from.y + (to.y - from.y) * p.t - Math.sin(p.t * Math.PI) * arc + Math.sin(p.t * Math.PI * 3) * wobble;
          if (tilt && !spin) {
            const dx = to.x - from.x, dy = (to.y - from.y) - Math.cos(p.t * Math.PI) * arc * Math.PI + Math.cos(p.t * Math.PI * 3) * wobble * 3 * Math.PI;
            const ang = Math.atan2(dy, Math.abs(dx) || 1) * 180 / Math.PI * 0.35;
            o.angle = (dx >= 0 ? ang : -ang);
          }
          if (spin) o.angle = a0 + spin * p.t;
          o.x = x; o.y = y; o.sync && o.sync();
        },
        onComplete: r }));
    };

    // the result on the target
    P.fxLand = async function (b, c, o = {}, size = 1) {
      if (!isActor(b)) return;
      if (o.pass) {   // 無竅之體: it goes straight through
        this.tweens.add({ targets: b.s, alpha: 0.25, duration: 90, yoyo: true, repeat: 2 });
        return;
      }
      if (o.hit === false) return;
      if (o.guard) { b.anim('guard'); this.clash(b.chest.x, b.chest.y); await this.wait(300); return; }
      this.shake(200 + 100 * size, 0.008 + 0.004 * size);
      this.sfx('hit', 0.75);
      if (o.kill) await b.die((o.knock ?? 50) * 1.5); else await b.hit(o.knock ?? 50);
    };

    // play a named move
    P.sig = async function (a, b, name, o = {}) {
      const m = MOVES[name];
      if (!m) throw new Error(`no move ${name}`);
      if (isActor(b) && isActor(a) && b !== a) a.faceTo(b);
      if (!o.quiet) await this.move(name, css(m.c));
      if (m.k !== 'clones' && m.k !== 'steps') await a.strike(m.anim || 'm1', 0.55);
      await this.stageMove(m, a, b, o);
    };

    P.stageMove = async function (m, a, b, o) {
      const f = this[`mv_${m.k}`];
      if (!f) throw new Error(`no staging ${m.k}`);
      await f.call(this, m, a, b, o);
    };

    P.mv_fly = async function (m, a, b, o) {
      const dir = a.dir || 1;
      const n = m.n || 1, ms = m.ms || 700;
      const from = { x: a.chest.x + dir * 40, y: a.chest.y };
      const to = ptOf(b);
      const through = o.pass;
      this.sfx('qi', 0.6);
      await Promise.all(Array.from({ length: n }, async (_, i) => {
        await this.wait(i * (m.gapMs || 150));
        const dy = n > 1 ? (i - (n - 1) / 2) * (m.spread || 36) : 0;
        const s = this.fxSprite(m.img, from.x, from.y + dy, m.s * 0.4, { flip: dir < 0, c: m.c, tint: m.tint });
        this.tweens.add({ targets: s, scale: m.s, duration: 220, ease: 'Back.Out' });
        const stop = this.fxTrail(s, m.c, m.s * 0.6);
        const end = through ? { x: to.x + dir * 700, y: to.y + dy } : { x: to.x, y: to.y + dy * 0.3 };
        await this.fxPath(s, { x: from.x, y: from.y + dy }, end, through ? ms * 1.8 : ms,
          { arc: (m.arc || 0) * (i % 2 ? -0.6 : 1), wobble: m.wobble || 0, spin: m.spinning ? 720 : 0, ease: m.fade ? 'Sine.InOut' : 'Sine.In' });
        stop();
        if (!through) this.burst(s.x, s.y, m.c, 0.8 + m.s * 0.2);
        if (m.back && !through) {   // returns to the caster's hand
          await this.fxPath(s, { x: s.x, y: s.y }, from, ms * 0.7, { arc: -40 });
        }
        s.kill(through ? 100 : 200);
      }));
      await this.fxLand(b, m.c, o, m.s * 0.5);
    };

    P.mv_thrust = async function (m, a, b, o) {
      const dir = a.dir || 1;
      const n = m.n || 1, ms = m.ms || 300;
      const to = ptOf(b);
      const hits = [];
      for (let i = 0; i < n; i++) {
        const dy = n > 1 ? rand(-(m.spread || 50), m.spread || 50) : 0;
        const x0 = a.chest.x + dir * 30, y0 = a.chest.y + dy;
        const s = this.fxSprite(m.img, x0, y0, m.s, { flip: dir < 0, c: m.c, tint: m.tint });
        s.setScale(0.2, m.s);
        this.sfx(i % 2 ? 'slash' : 'qi', 0.55);
        const run = (async () => {
          await this.tween({ targets: s, scaleX: m.s, duration: 90, onUpdate: () => s.sync() });
          const stop = this.fxTrail(s, m.c, 0.7);
          // reaches the target ...
          await this.tween({ targets: s, x: to.x, duration: ms, ease: 'Quad.In', onUpdate: () => s.sync() });
          this.burst(to.x, y0, m.c, 0.9);
          if (n > 1 && isActor(b) && !o.pass && o.hit !== false && !o.guard) b.s.setTintFill(0xffffff), this.time.delayedCall(50, () => { b.s.clearTint(); if (b.baseTint) b.s.setTint(b.baseTint); });
          // ... and runs on through
          await this.tween({ targets: s, x: to.x + dir * 500, alpha: 0, duration: ms * 1.2, ease: 'Quad.Out', onUpdate: () => s.sync() });
          stop(); s.kill(60);
        })();
        hits.push(run);
        if (n > 1) await this.wait(m.gapMs || 110);
        else await run;
      }
      await Promise.all(hits);
      if (m.k === 'thrust' && !o.pass) this.flash(m.c, 0.4, 180);
      await this.fxLand(b, m.c, o, 1.2);
    };

    P.mv_spin = async function (m, a, b, o) {
      const dir = a.dir || 1;
      const from = { x: a.chest.x + dir * 40, y: a.chest.y };
      const to = ptOf(b);
      const s = this.fxSprite(m.img, from.x, from.y, m.s, { flip: dir < 0, c: m.c });
      const stop = this.fxTrail(s, m.c, 0.8);
      this.sfx('slash', 0.6);
      const end = o.pass ? { x: to.x + dir * 700, y: to.y } : to;
      await this.fxPath(s, from, end, m.ms || 650, { spin: (m.rot || 720) * dir, arc: m.arc || 20, ease: 'Sine.InOut' });
      if (!o.pass) {
        this.burst(s.x, s.y, m.c, 1.2);
        // grinds on the target for a moment
        await this.tween({ targets: s, angle: s.angle + 360 * dir, duration: 280, onUpdate: () => s.sync() });
      }
      const land = this.fxLand(b, m.c, o, 1);
      if (m.back && !o.pass) await this.fxPath(s, { x: s.x, y: s.y }, from, (m.ms || 650) * 0.8, { spin: -(m.rot || 720) * dir, arc: -50 });
      stop(); s.kill(200);
      await land;
    };

    P.mv_drop = async function (m, a, b, o) {
      const to = ptOf(b);
      const n = m.n || 1, ms = m.ms || 450;
      const dir = a.dir || 1;
      if (m.rain) { this.dim(0.45, 300); }
      const all = [];
      for (let i = 0; i < n; i++) {
        const tx = m.wide ? rand(to.x - 420, to.x + 420) : (n > 1 ? to.x + rand(-90, 90) : to.x);
        const ty = n > 1 ? this.fy - rand(10, 120) : to.y;
        const slant = (m.slant || 0) * 320 * -dir;
        const run = (async () => {
          const s = this.fxSprite(m.img, tx + slant, -140, m.s, { flip: dir < 0, c: m.c });
          if (m.k === 'drop' && m.img === 'meteor') s.setFlipX(dir < 0);
          const stop = this.fxTrail(s, m.c, m.s * 0.5);
          await this.fxPath(s, { x: tx + slant, y: -140 }, { x: tx, y: ty }, ms, { ease: 'Quad.In', tilt: false });
          stop();
          this.burst(tx, ty, m.c, n > 1 ? 0.6 : 1.8);
          if (n === 1 || i % 4 === 0) { this.shake(160, n > 1 ? 0.006 : 0.018); this.sfx('hit', 0.4); }
          if (m.bolt) this.pillar(tx, m.c, 300, 0.6);
          if (m.holy && n === 1) { this.flash(0xfff0c0, 0.6, 400); await this.wait(500); }
          s.kill(n > 1 ? 120 : 400);
        })();
        all.push(run);
        await this.wait(n > 1 ? (m.wide ? 55 : 160) : 0);
      }
      await Promise.all(all);
      if (m.rain) this.dim(0, 400);
      await this.fxLand(b, m.c, o, n > 1 ? 1 : 1.6);
    };

    P.mv_rise = async function (m, a, b, o) {
      const to = ptOf(b);
      const s = this.fxSprite(m.img, to.x, this.fy + 10, m.s, { c: m.c, depth: 27 });
      s.setOrigin(0.5, 1).setScale(m.s, 0); s.sync();
      this.sfx('qi', 0.7);
      this.shake(400, 0.008);
      const l = this.light(to.x, this.fy - 100, 420, m.c, 2.2);
      await this.tween({ targets: s, scaleY: m.s, duration: 300, ease: 'Back.Out' });
      if (m.sway) this.tweens.add({ targets: s, scaleX: m.s * 1.15, duration: 160, yoyo: true, repeat: 4 });
      if (m.holy) this.flash(0xfff0e0, 0.4, 500);
      let up = null;
      if (isActor(b) && !o.pass && o.hit !== false && !o.guard) {
        up = this.tween({ targets: b.s, y: this.fy - 120, duration: 340, ease: 'Quad.Out', yoyo: true });
        b.s.play(`${b.key}_${b.resolve('hurt')}`);
      }
      await this.wait(m.hold || 600);
      if (up) await up;
      this.tweens.add({ targets: s, scaleY: 0, alpha: 0, duration: 300, onComplete: () => s.kill(10) });
      this.tweens.add({ targets: l, intensity: 0, duration: 300 });
      await this.fxLand(b, m.c, o, 1.2);
    };

    P.mv_wave = async function (m, a, b, o) {
      const dir = a.dir || 1;
      const to = ptOf(b);
      const y = (a.chest.y + to.y) / 2;
      const s = this.fxSprite(m.img, a.x + dir * 50, y, m.s * 0.5, { flip: dir < 0, c: m.c });
      const stop = this.fxTrail(s, m.c, 1.2);
      this.sfx('slash', 0.7);
      this.tweens.add({ targets: s, scale: m.s, duration: 250 });
      const ms = m.ms || 700;
      const dist = Math.abs(to.x - s.x);
      await this.tween({ targets: s, x: to.x, duration: ms * 0.6, onUpdate: () => s.sync() });
      this.burst(to.x, to.y, m.c, 1.3);
      const land = this.fxLand(b, m.c, o, 1.2);
      await this.tween({ targets: s, x: to.x + dir * (dist + 400), alpha: 0, duration: ms, onUpdate: () => s.sync() });
      stop(); s.kill(50);
      await land;
    };

    P.mv_swarm = async function (m, a, b, o) {
      const dir = a.dir || 1;
      const to = ptOf(b);
      const n = m.n || 8, ms = m.ms || 600;
      this.sfx('qi', 0.6);
      const all = [];
      for (let i = 0; i < n; i++) {
        const from = m.sky ? { x: to.x - dir * rand(200, 500), y: rand(-80, 120) } : { x: a.chest.x - dir * rand(0, 80), y: a.chest.y + rand(-120, 60) };
        all.push((async () => {
          const s = this.fxSprite(m.img, from.x, from.y, m.s, { flip: dir < 0, c: m.c, tint: m.tint, glow: 0.6 });
          s.setAlpha(0); this.tweens.add({ targets: s, alpha: 1, duration: 120 });
          const end = o.pass ? { x: to.x + dir * 600, y: to.y + rand(-40, 40) } : { x: to.x + rand(-30, 30), y: to.y + rand(-50, 40) };
          await this.fxPath(s, from, end, ms * (o.pass ? 1.6 : 1), { arc: (m.arc || 0) * rand(0.5, 1.2), wobble: (m.wobble || 0) * rand(-1, 1) });
          if (!o.pass) {
            this.burst(s.x, s.y, m.c, 0.5);
            if (isActor(b) && o.hit !== false && !o.guard) { b.s.setTintFill(0xffffff); this.time.delayedCall(40, () => { b.s.clearTint(); if (b.baseTint) b.s.setTint(b.baseTint); }); }
            if (i % 3 === 0) this.sfx('hit', 0.35);
          }
          s.kill(100);
        })());
        await this.wait(m.gapMs || 70);
      }
      await Promise.all(all);
      await this.fxLand(b, m.c, o, 1);
    };

    P.mv_trap = async function (m, a, b, o) {
      const to = ptOf(b);
      const s = this.fxSprite(m.img, to.x, to.y, m.s * 2.2, { c: m.c, depth: 28 });
      s.setAlpha(0);
      this.sfx('qi', 0.6);
      await this.tween({ targets: s, scale: m.s, alpha: o.pass ? 0.5 : 0.92, duration: 420, ease: 'Cubic.Out', onUpdate: () => s.sync() });
      if (m.rot) this.tweens.add({ targets: s, angle: m.rot * 3, duration: 1800 });
      if (o.pass) {   // the trap closes on nothing
        await this.wait(300);
        await this.fxLand(b, m.c, o);
        this.tweens.add({ targets: s, scale: m.s * 2, alpha: 0, duration: 400, onComplete: () => s.kill(10) });
        return;
      }
      for (let i = 0; i < (m.ticks || 3); i++) {
        await this.wait(260);
        this.tweens.add({ targets: s, scale: m.s * 0.85, duration: 80, yoyo: true });
        if (isActor(b) && o.hit !== false && !o.guard) { b.s.setTintFill(m.c); this.time.delayedCall(60, () => { b.s.clearTint(); if (b.baseTint) b.s.setTint(b.baseTint); }); b.s.play(`${b.key}_${b.resolve('hurt')}`); }
        this.sfx('hit', 0.35);
        this.shake(100, 0.005);
      }
      await this.wait(200);
      this.burst(to.x, to.y, m.c, 1.6);
      this.tweens.add({ targets: s, scale: m.s * 1.8, alpha: 0, duration: 260, onComplete: () => s.kill(10) });
      await this.fxLand(b, m.c, o, 1.2);
    };

    P.mv_halo = async function (m, a, b, o) {
      const at = m.at === 'head' ? a.head : a.chest;
      const s = this.fxSprite(m.img, at.x - (m.behind ? (a.dir || 1) * 40 : 0), at.y - (m.at === 'head' ? 70 : 30), m.s * 0.3, { c: m.c, depth: m.at === 'head' ? 30 : 9, glow: 1.2 });
      s.setAlpha(0);
      this.sfx('qi', 0.5);
      await this.tween({ targets: s, scale: m.s, alpha: 0.95, duration: 450, ease: 'Back.Out', onUpdate: () => s.sync() });
      if (m.rot) this.tweens.add({ targets: s, angle: m.rot * 4, duration: 4000 });
      this.tweens.add({ targets: s, y: s.y - 8, duration: 500, yoyo: true, repeat: 3, onUpdate: () => s.sync() });
      const aura = this.aura(a, m.c, 0.9);
      await this.wait(m.hold || 500);
      if (m.then && b) await this.stageMove(m.then, a, b, o);
      aura();
      s.kill(400);
    };

    P.mv_quad = async function (m, a, b, o) {
      const to = ptOf(b);
      const starts = [{ x: to.x - 520, y: to.y - 220 }, { x: to.x + 520, y: to.y - 220 }, { x: to.x - 520, y: to.y + 60 }, { x: to.x + 520, y: to.y + 60 }];
      const cols = [0x40e0d0, 0xf0f0ff, 0xff5030, 0x30a090];
      this.dim(0.4, 300);
      this.sfx('qi', 0.7);
      const beasts = m.imgs.map((img, i) => {
        const s = this.fxSprite(img, starts[i].x, starts[i].y, m.s, { flip: starts[i].x > to.x, c: cols[i] });
        s.setAlpha(0); this.tweens.add({ targets: s, alpha: 1, duration: 300 });
        return s;
      });
      await this.wait(400);
      const stops = beasts.map((s, i) => this.fxTrail(s, cols[i], 1));
      const end = (i) => (o.pass ? { x: to.x + (to.x - starts[i].x), y: to.y + (to.y - starts[i].y) * 0.4 } : to);
      await Promise.all(beasts.map((s, i) => this.fxPath(s, starts[i], end(i), o.pass ? 1300 : 800, { wobble: 20, ease: 'Sine.In' })));
      stops.forEach((f) => f());
      beasts.forEach((s) => s.kill(o.pass ? 300 : 80));
      this.dim(0, 400);
      if (!o.pass) { this.flash(0xffffff, 0.8, 400); this.burst(to.x, to.y, m.c, 2.2); }
      await this.fxLand(b, m.c, o, 2);
    };

    P.mv_glyph = async function (m, a, b, o) {
      const dir = a.dir || 1;
      const to = ptOf(b);
      const chars = [...m.chars];
      const big = m.big;
      const n = big ? 1 : (m.n || chars.length);
      this.sfx('qi', 0.6);
      const all = [];
      for (let i = 0; i < n; i++) {
        const ch = chars[i % chars.length];
        const x0 = big ? a.chest.x + dir * 60 : a.chest.x + rand(-60, 60), y0 = big ? a.chest.y - 60 : a.chest.y - rand(60, 220);
        const t = this.world(this.add.text(x0, y0, ch, { fontFamily: '"LXGW WenKai TC", serif', fontSize: big ? 150 : 56, color: css(m.c), stroke: '#2a1408', strokeThickness: big ? 10 : 6 })
          .setOrigin(0.5).setDepth(28).setAlpha(0).setScale(0.3));
        const g = this.world(this.add.image(x0, y0, 'glow').setTint(m.c).setBlendMode('ADD').setScale(big ? 5 : 1.6).setAlpha(0).setDepth(27));
        const l = this.lights.addLight(x0, y0, big ? 500 : 180, m.c, 2);
        all.push((async () => {
          await this.tween({ targets: [t], alpha: 1, scale: 1, duration: 260, ease: 'Back.Out' });
          g.setAlpha(0.6);
          if (big) { this.tweens.add({ targets: t, angle: 360, duration: 1400 }); await this.wait(500); }
          if (!b) { await this.wait(500); }
          else {
            const end = o.pass ? { x: to.x + dir * 600, y: to.y } : { x: to.x + rand(-20, 20), y: to.y + rand(-30, 30) };
            const p = { t: 0 }, sx = t.x, sy = t.y;
            await new Promise((r) => this.tweens.add({ targets: p, t: 1, duration: big ? 600 : 520, ease: 'Quad.In', onUpdate: () => {
              t.x = sx + (end.x - sx) * p.t; t.y = sy + (end.y - sy) * p.t; g.x = t.x; g.y = t.y; l.x = t.x; l.y = t.y;
            }, onComplete: r }));
            if (!o.pass) this.burst(t.x, t.y, m.c, big ? 2 : 0.6);
          }
          this.tweens.add({ targets: [t, g], alpha: 0, duration: 200, onComplete: () => { t.destroy(); g.destroy(); } });
          this.tweens.add({ targets: l, intensity: 0, duration: 200, onComplete: () => this.lights.removeLight(l) });
        })());
        await this.wait(big ? 0 : 90);
      }
      await Promise.all(all);
      if (!b) { this.flash(m.c, 0.5, 500); const s = this.aura(a, m.c, 1.3); await this.wait(800); s(); return; }
      await this.fxLand(b, m.c, o, big ? 1.8 : 1);
    };

    // phantom copies of the caster
    P.mv_clones = async function (m, a, b, o) {
      const n = m.n || 4;
      const ghost = (x) => {
        const g = this.world(this.add.sprite(x, a.s.y, a.s.texture.key, a.s.frame.name).setScale(a.s.scaleX, a.s.scaleY)
          .setOrigin(a.s.originX, a.s.originY).setTint(m.c).setAlpha(0).setBlendMode('ADD').setDepth(10));
        return g;
      };
      this.sfx('qi', 0.6);
      await a.anim('m1');
      if (!b || b === a) {   // a body of many: copies fan out around the caster and fold back
        const gs = Array.from({ length: n }, (_, i) => ghost(a.x));
        await Promise.all(gs.map((g, i) => this.tween({ targets: g, x: a.x + (i - (n - 1) / 2) * 110, alpha: 0.55, duration: 500, ease: 'Cubic.Out' })));
        await this.wait(500);
        await Promise.all(gs.map((g) => this.tween({ targets: g, x: a.x, alpha: 0, duration: 400, ease: 'Cubic.In' })));
        gs.forEach((g) => g.destroy());
        this.flash(m.c, 0.4);
        return;
      }
      const to = b;
      for (let i = 0; i < n; i++) {
        const side = i % 2 ? 1 : -1;
        const g = ghost(to.x + side * 260);
        g.setFlipX(side < 0);
        g.play(`${a.key}_${a.resolve(i % 2 ? 'm2' : 'attack')}`);
        this.tweens.add({ targets: g, alpha: 0.7, duration: 120 });
        await this.tween({ targets: g, x: to.x + side * 80, duration: 200, ease: 'Cubic.Out' });
        this.slash(to, -side, m.c);
        this.burst(to.chest.x, to.chest.y, m.c, 0.7);
        if (o.hit !== false && !o.pass) { to.s.setTintFill(0xffffff); this.time.delayedCall(50, () => { to.s.clearTint(); if (to.baseTint) to.s.setTint(to.baseTint); }); to.s.play(`${to.key}_${to.resolve('hurt')}`); }
        this.sfx('slash', 0.5);
        this.tweens.add({ targets: g, alpha: 0, duration: 260, delay: 120, onComplete: () => g.destroy() });
        await this.wait(160);
      }
      await this.fxLand(b, m.c, o, 1.2);
    };

    // 送終三步行: three slow steps; each footprint freezes, the third freezes the target
    P.mv_steps = async function (m, a, b, o) {
      const to = b;
      const dir = a.dir || 1;
      this.dim(0.3, 300);
      const marks = [];
      for (let i = 0; i < 3; i++) {
        const x = a.x + dir * 70;
        await a.walk(x, 520);
        const ring = this.world(this.add.image(x, this.fy + 4, 'ring').setTint(m.c).setBlendMode('ADD').setScale(0.4, 0.12).setDepth(8));
        this.tweens.add({ targets: ring, scaleX: 2.2, scaleY: 0.5, duration: 400, ease: 'Cubic.Out' });
        const shard = this.fxSprite('ice_shards', x, this.fy - 20, 0.6 + i * 0.3, { c: m.c, glow: 0.6 });
        shard.setAlpha(0.9);
        marks.push(ring, shard);
        await this.move(['一步', '二步', '三步'][i], css(m.c), 300);
        this.sfx('guard', 0.5);
        this.shake(120, 0.004 + i * 0.004);
        if (isActor(to)) { to.s.setTint([0xd0ffff, 0xa0f0ff, 0x60e0ff][i]); }
      }
      this.flash(0xe0ffff, 0.7, 500);
      if (isActor(to)) {
        const t = to.chest;
        const ice = this.fxSprite('ice_shards', t.x, t.y, 2.4, { c: m.c });
        await this.wait(400);
        ice.kill(300);
        this.burst(t.x, t.y, m.c, 2);
        to.s.clearTint(); if (to.baseTint) to.s.setTint(to.baseTint);
      }
      marks.forEach((q) => (q.kill ? q.kill(600) : this.tweens.add({ targets: q, alpha: 0, duration: 600, onComplete: () => q.destroy() })));
      this.dim(0, 400);
      await this.fxLand(b, m.c, o, 1.5);
    };

    // gone in a puff of smoke; o.to = { x, y (ground line), depth, face, shadow } says where he pops up again
    P.mv_hide = async function (m, a, b, o) {
      const puff = (x, y) => {
        this.sfx('qi', 0.4);
        for (let i = 0; i < 16; i++) {
          const g = this.world(this.add.image(x + rand(-28, 28), y + rand(-45, 35), 'glow').setTint(i % 3 ? 0xb8b0a0 : m.c)
            .setScale(rand(0.5, 0.9)).setAlpha(0.85).setDepth(26));
          this.tweens.add({ targets: g, scale: g.scale * 2.8, alpha: 0, x: g.x + rand(-40, 40), y: g.y - rand(10, 60),
            duration: rand(500, 900), onComplete: () => g.destroy() });
        }
      };
      puff(a.x, a.chest.y);
      await this.tween({ targets: [a.s, a.shadow], alpha: 0, duration: 160 });
      a.hide();
      await this.wait(m.hold || 500);
      const to = o.to;
      if (!to) return;
      a.place(to.x ?? a.x, to.y ?? a.gy);
      if (to.depth !== undefined) a.setDepth(to.depth);
      if (to.face) a.face(to.face);
      puff(a.x, a.chest.y);
      a.show();
      if (to.shadow === false) a.shadow.setVisible(false);
      a.s.setAlpha(0);
      await this.tween({ targets: a.s, alpha: 1, duration: 200 });
    };

    // dash in and strike; the art flares on the target
    P.mv_strike = async function (m, a, b, o) {
      const dir = a.dir || 1;
      const home = a.x;
      if (isActor(b) && Math.abs(b.x - a.x) > 140) await a.dash(b.x - dir * 105, 200, m.c);
      const n = m.n || 1;
      for (let i = 0; i < n; i++) {
        if (i > 0) await a.strike(i % 2 ? 'attack' : (m.anim || 'm1'), 0.5);
        const t = ptOf(b);
        const s = this.fxSprite(m.img, t.x - dir * 20, t.y + (i - (n - 1) / 2) * 20, m.s * 0.6, { flip: dir < 0, c: m.c, depth: 28 });
        s.setAngle(rand(-20, 20) + (i % 2 ? 25 : -15));
        this.sfx('slash', 0.6);
        this.tweens.add({ targets: s, scale: m.s, x: t.x + dir * 40, duration: 140, ease: 'Cubic.Out', onUpdate: () => s.sync() });
        this.burst(t.x, t.y, m.c, 0.8);
        if (i < n - 1 && isActor(b) && o.hit !== false && !o.guard && !o.pass) { b.s.setTintFill(0xffffff); this.time.delayedCall(50, () => { b.s.clearTint(); if (b.baseTint) b.s.setTint(b.baseTint); }); b.s.play(`${b.key}_${b.resolve('hurt')}`); }
        this.time.delayedCall(200, () => s.kill(220));
        await this.wait(220);
      }
      await this.fxLand(b, m.c, o, 1);
      if (!o.kill && !o.stay && isActor(b)) { await this.wait(100); await a.dash(home, 300, m.c); a.faceTo(b); }
    };
  }

  window.MOVES = MOVES;
  window.installMoves = install;
})();
