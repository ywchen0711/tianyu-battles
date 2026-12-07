/*
 * 天宇名戰錄 — the thirteen films, in story order.
 * Each film's run(F) is a script against the engine API (js/engine.js). The events follow the battle
 * table in 天宇設定.docx; the dialogue is written for these films (no 詩號 are quoted).
 * Stage x: about 300 (left) to 1076 (right); the middle is 688.
 */
(() => {
  'use strict';

  const L = 470, R = 906, C = 688;
  const css = (c) => `#${c.toString(16).padStart(6, '0')}`;

  // a dashes in, strikes b, and (by default) springs back
  async function hitWith(F, a, b, o = {}) {
    const { anim = 'attack', color = 0xffffff, kill = false, knock = 50, guard = false, dash = true, slash = true, back = true, gap = 110 } = o;
    a.faceTo(b); b.faceTo(a);
    const home = a.x;
    if (dash) await a.dash(b.x - a.dir * gap, 220, color);
    await a.strike(anim, 0.5);
    if (guard) { b.anim('guard'); F.clash((a.x + b.x) / 2, b.chest.y); await F.wait(300); }
    else { if (slash) F.slash(b, a.dir, color); await F.impact(b, color, { kill, knock }); }
    if (back && !kill) { await F.wait(120); await a.dash(home, 300, color); a.faceTo(b); }
  }

  // a casts a ranged move at b
  async function cast(F, a, b, o = {}) {
    const { anim = 'm1', color = 0xffffff, name, count = 1, size = 1, kill = false, knock = 50, hit = true, arc = 0, beam = false } = o;
    a.faceTo(b);
    if (name) await F.move(name, css(color));
    await a.strike(anim, 0.55);
    if (beam) await F.beam(a, b, color, { hit, kill });
    else await F.qi(a, b, color, { count, size, kill, knock, hit, arc });
  }

  // both meet in the middle, weapons locked
  async function lock(F, a, b, color = 0xffe0a0) {
    const mid = (a.x + b.x) / 2;
    a.faceTo(b); b.faceTo(a);
    a.dash(mid - a.dir * 60, 240, color);
    await b.dash(mid - b.dir * 60, 240, color);
    a.anim('attack'); await b.strike('attack', 0.5);
    F.clash(mid, a.chest.y);
    F.slowmo(0.15, 700);
    await F.wait(200);
  }

  const FILMS = [
    /* 1 ------------------------------------------------------------------ */
    {
      title: '武魁峰三尊約戰', era: '前史', bg: 'wukui', music: 'story',
      cast: ['lzz', 'hamz', 'tbj'],
      after: '三尊同墜黑洞，龍族群龍無首，九龍四散。',
      async run(F) {
        const lz = F.actor('lzz', C, { face: 1, color: '#ffd060', hidden: true });
        const mz = F.actor('hamz', 300, { face: 1, color: '#ff6a5a', hidden: true });
        const ts = F.actor('tbj', 1080, { face: -1, color: '#7ad8a0', hidden: true });
        F.focus(C, 260, 0.25, 0);
        F.caption('武魁峰頂　子夜');
        await F.wait(1400);
        await F.narrate('那一年，武林無主。龍族、陰界、魔蛇三方之首，約戰於武魁峰。');
        await F.narrate('勝者，為天下盟主。');
        await F.focus(C, 520, 0.1, 1800);
        lz.place(C + 20).appear(900);
        await F.wait(500);
        await F.say(lz, '龍族之首，龍之尊，到。');
        mz.place(-80).show(); ts.place(W_() + 80).show();
        mz.walk(L - 80, 2200);
        await ts.walk(R + 80, 2200);
        lz.face(-1);
        await F.focus(L - 40, 520, 0.3, 600);
        await F.say(mz, '陰界之主，黑暗冥尊。龍之尊，你遲疑了半生，今夜還要遲疑嗎？');
        await F.focus(R + 40, 520, 0.3, 600);
        await F.say(ts, '魔蛇至尊屠百節在此。二位不必客套，盟主之位，只容一人。');
        await F.focus(C, 520, 0.2, 600);
        await F.say(lz, '本尊不願多造殺孽……但若二位執意，龍族也不會退讓。');
        await F.say(mz, '那就讓乾坤弓，替我說話。');

        F.music('battle', 0.42);
        await F.wide(500);
        // round 1: 冥尊's bow against 龍之尊
        await cast(F, mz, lz, { anim: 'm2', color: 0xff3020, name: '乾坤弓', count: 3, arc: 40, hit: false });
        lz.anim('guard');
        F.burst(lz.chest.x, lz.chest.y, 0xffd060, 1.4);
        await F.wait(400);
        await F.move('純陽體', '#ffd060');
        const stop = F.aura(lz, 0xffd060, 1.2);
        await lz.anim('m1');
        stop();
        await cast(F, lz, mz, { anim: 'm2', color: 0xffd060, beam: true });
        // round 2: the snake comes in from behind
        ts.faceTo(lz);
        await F.focus(R, 520, 0.2, 400);
        await hitWith(F, ts, lz, { anim: 'm1', color: 0x60c080 });
        await F.say(ts, '兩虎相爭，蛇在後頭。');
        await hitWith(F, mz, ts, { anim: 'm1', color: 0xff3020 });
        await F.say(mz, '想撿便宜？先問過陰界。');
        // three-way clash in the middle
        await F.wide(400);
        lz.faceTo(mz);
        lz.dash(C - 10, 260, 0xffd060); mz.dash(C - 120, 260, 0xff3020); await ts.dash(C + 110, 260, 0x60c080);
        lz.anim('m2'); mz.anim('m3'); await ts.strike('m2', 0.5);
        F.clash(C, F.fy - 120);
        F.flash(0xffffff, 0.8);
        F.slowmo(0.15, 900);
        await F.wait(400);
        // the sky tears open
        await F.focus(C, 300, 0.05, 1200);
        F.shake(800, 0.01);
        const hole = F.vortex(C, 210, 1.3);
        await F.wait(1600);
        await F.say(ts, '這、這是什麼！');
        await F.say(lz, '天象有異……收手！快收手！');
        await F.say(mz, '來不及了——');
        await Promise.all([F.suck(lz, hole, 1500), F.suck(mz, hole, 1700), F.suck(ts, hole, 1900)]);
        await F.wait(500);
        await hole.close();
        await F.wide(1200);
        await F.narrate('三尊同墜黑洞，生死不明。');
        await F.narrate('龍族失了首領，九龍四散。江湖，從此換了顏色。');
      },
    },

    /* 2 ------------------------------------------------------------------ */
    {
      title: '后妃之戰', era: '前史', bg: 'island', music: 'story',
      cast: ['mp', 'yjr'],
      after: '九龍幼子全數失蹤。龍族八大名人因此反叛。',
      async run(F) {
        const mp = F.actor('mp', 360, { face: 1, color: '#b0a0ff' });
        const yj = F.actor('yjr', 1020, { face: -1, color: '#ffa070' });
        F.caption('幼龍島　黎明');
        await F.focus(C, 420, 0.1, 1800);
        await F.narrate('龍之尊生前優柔寡斷，先後收留了絕命天后與蟠日龍妃。');
        await F.narrate('龍尊一去，后與妃之間，再無人能夠調停。');
        mp.walk(L, 1600); await yj.walk(R, 1600);
        await F.focus(L, 520, 0.3, 600);
        await F.say(mp, '龍妃，幼龍島是龍族根本，輪不到妳作主。');
        await F.focus(R, 520, 0.3, 600);
        await F.say(yj, '天后這話說得好笑。龍尊收留妳我，可沒說誰大誰小。');
        await F.two(mp, yj, 0.2);
        await F.say(mp, '那就用武功分大小。');
        await F.say(yj, '正合我意。只是別驚醒了那些孩子。');

        F.music('battle', 0.4);
        await F.wide(500);
        await cast(F, mp, yj, { anim: 'attack', color: 0xb0a0ff, count: 2 });
        await F.move('蟠日', '#ffa070');
        await cast(F, yj, mp, { anim: 'm1', color: 0xffd040, size: 1.3 });
        await lock(F, mp, yj, 0xd0b0ff);
        await F.focus(C, 520, 0.35, 300);
        await F.say(yj, '天后，妳的手在抖。');
        await F.say(mp, '是妳的眼花了。');
        mp.dash(L, 300, 0xb0a0ff); await yj.dash(R, 300, 0xffa070);
        await F.wide(400);
        await F.move('破天神功', '#b0a0ff');
        const s1 = F.aura(mp, 0x8090ff, 1.2);
        await mp.anim('m1');
        s1();
        await cast(F, mp, yj, { anim: 'm2', color: 0x90a0ff, beam: true });
        await cast(F, yj, mp, { anim: 'm2', color: 0xff6040, count: 3, arc: 50 });
        // the two blasts meet over the island
        mp.anim('m2'); await yj.strike('m1', 0.5);
        F.qi(mp, { x: C, y: F.fy - 140 }, 0x9090ff, { hit: false, size: 1.6 });
        await F.qi(yj, { x: C, y: F.fy - 140 }, 0xff7040, { hit: false, size: 1.6 });
        F.flash(0xffffff, 0.9, 600);
        F.shake(900, 0.02);
        await F.dim(0.8, 800);
        await F.narrate('氣勁相撞的餘波，掀起了整座島的海浪。');
        await F.narrate('待浪潮退去，兩人才發現——');
        await F.dim(0.2, 900);
        await F.focus(C, 480, 0.15, 800);
        await F.say(yj, '……孩子呢？九龍的孩子們呢？');
        await F.say(mp, '不可能……方才還在殿裡！');
        await F.wide(1000);
        await F.narrate('九龍幼子，一夜之間全數失蹤。');
        await F.narrate('龍族八大名人以此為由，背叛了龍族。');
      },
    },

    /* 3 ------------------------------------------------------------------ */
    {
      title: '一條龍尋仇八大名人', era: '龍現江湖', bg: 'bamboo', music: 'story',
      cast: ['ytl', 'jk'],
      after: '八人背叛龍族，殺害朝月老者。一條龍的追查，才剛開始。',
      async run(F) {
        const yl = F.actor('ytl', -80, { face: 1, color: '#bfe0ff' });
        const tints = [0xe8a0b0, 0x90c890, 0xe8d070, 0xb0a0e0, 0xb0c0d0, 0xd8c0a0, 0x9090a0, 0xe0b090];
        const names = ['梅', '竹', '菊', '蘭', '劍', '扇', '筆', '掌'];
        F.caption('江湖・竹湖畔　黃昏');
        await F.focus(C, 460, 0.1, 1600);
        await F.narrate('朝月老者死了。殺他的，是當年背叛龍族的八個人。');
        await F.narrate('江湖人稱「八大名人」：梅、竹、菊、蘭，劍、扇、筆、掌。');
        await yl.walk(L, 2200);
        await F.focus(L, 520, 0.35, 600);
        await F.say(yl, '師父，弟子不求別的。八個名字，一個一個討回來。');

        F.music('battle', 0.4);
        // three of the eight, one after another
        for (const i of [0, 4, 7]) {
          const foe = F.actor('jk', 1100, { face: -1, tint: tints[i], name: `${names[i]}名人`, color: css(tints[i]) });
          await foe.walk(R, 1000);
          await F.two(yl, foe, 0.2, 400);
          if (i === 0) {
            await F.say(foe, '一條龍？龍族早就散了，你替誰出頭？');
            await F.say(yl, '替一個被你們出賣的老人。');
          } else if (i === 4) {
            await F.say(foe, '梅名人死在你手上？好快的刀……可惜我的劍更快。');
          } else {
            await F.say(foe, '慢著！當年的事，是龍族先負我們——');
            await F.say(yl, '這句話，留著跟師父說。');
          }
          await F.wide(300);
          await hitWith(F, foe, yl, { color: 0xc0c0d0, guard: true });
          await F.move(i === 7 ? '貫日龍刃' : '龍刃・一閃', '#bfe0ff');
          await hitWith(F, yl, foe, { anim: i === 7 ? 'm3' : 'm1', color: 0xa0d0ff, kill: true, knock: 70 });
          await F.wait(400);
          await foe.fade(700);
          foe.hide();
          yl.face(1);
        }
        await F.focus(L + 40, 520, 0.3, 700);
        await F.say(yl, '還有五個。');
        await yl.walk(1500, 2600);
        await F.narrate('一條龍逐一追查當年背叛龍族的八人。他的刀，從此在江湖上傳開。');
      },
    },

    /* 4 ------------------------------------------------------------------ */
    {
      title: '天鎖爭奪戰', era: '天宇殺機', bg: 'arena', music: 'story',
      cast: ['wds', 'qbrl', 'wfj', 'lzz', 'hamz', 'tbj'],
      after: '天鎖解開黑洞，三尊回歸。江湖再起風雲。',
      async run(F) {
        F.caption('天鎖大會　午後');
        await F.focus(C, 300, 0.2, 0);
        await F.wait(800);
        await F.narrate('柳藏智主持天鎖大會，刀劍名流捉對廝殺。');
        await F.narrate('傳說天鎖之後，正是吞沒三尊的那個黑洞。');
        await F.focus(C, 520, 0.05, 1600);
        const wd = F.actor('wds', -80, { face: 1, color: '#9fd8ff' });
        const ql = F.actor('qbrl', 1460, { face: -1, color: '#d8c8a0' });
        wd.walk(L, 2000); await ql.walk(R, 2000);
        await F.focus(R, 520, 0.3, 600);
        await F.say(ql, '你的刀路……怎麼跟我師父那麼像？');
        await F.focus(L, 520, 0.3, 600);
        await F.say(wd, '像不像，打過便知。');

        F.music('battle', 0.42);
        await F.wide(400);
        await hitWith(F, ql, wd, { anim: 'm1', color: 0xd8c8a0, guard: true });
        await hitWith(F, ql, wd, { anim: 'm2', color: 0xd8c8a0, knock: 40 });
        await F.say(ql, '哼，也不過如此。');
        await F.focus(L, 520, 0.3, 400);
        await F.say(wd, '狼崽子，刀不是這樣用的。');
        await F.move('上乘刀流', '#9fd8ff');
        await wd.anim('m1');
        await hitWith(F, wd, ql, { anim: 'm2', color: 0x80d0ff, knock: 70 });
        await hitWith(F, wd, ql, { anim: 'm3', color: 0xffd060, knock: 90, back: false });
        await F.wait(300);
        await F.two(wd, ql, 0.3, 500);
        await F.say(ql, '這一刀……是師父的刀！你是——');
        await F.say(wd, '為師詐敗易容，就是要看你這些年，刀練到了哪裡。');
        await F.say(ql, '師父！');
        await F.say(wd, '起來。這場大會，還沒結束。');
        await wd.walk(L - 120, 900); wd.face(1);
        ql.walk(1200, 1200);

        // 五方君 takes the lock
        await F.cut(null, async () => { ql.hide(); wd.place(L - 140).face(1); });
        const wf = F.actor('wfj', 1460, { face: -1, color: '#c0e8ff' });
        await wf.walk(R, 1800);
        await F.focus(R, 520, 0.3, 500);
        await F.say(wf, '天鎖，我五方君要了。');
        await F.narrate('大會最後，五方君一路勝出。天鎖，在他手中解開。');
        await F.focus(C, 260, 0.1, 1000);
        await F.move('天鎖・解', '#c0e8ff');
        F.shake(1000, 0.012);
        const hole = F.vortex(C, 220, 1.1);
        await F.wait(1800);
        const three = [['lzz', C - 160], ['hamz', C], ['tbj', C + 160]].map(([k, x]) => F.actor(k, x, { face: 1, hidden: true }));
        for (const a of three) {
          a.place(C).show(); a.s.setScale(0.6).setAlpha(0); a.s.y = 220;
          const x = [C - 180, C - 20, C + 140][three.indexOf(a)];
          F.tween({ targets: a.s, x, y: F.fy, scale: 3, alpha: 1, duration: 1400, ease: 'Cubic.Out' });
          F.tween({ targets: a.shadow, x, duration: 1400 });
          await F.wait(350);
        }
        await F.wait(1200);
        await hole.close();
        await F.focus(C, 520, 0.2, 800);
        three[0].face(1); three[1].face(-1); three[2].face(-1);
        await F.say(three[0], '……本尊，回來了。');
        await F.say(three[1], '黑洞之中，竟過了這許多年。');
        await F.say(three[2], '好，好。江湖還在，盟主之位也還在。');
        await F.wide(1000);
        await F.narrate('三尊回歸。天宇江湖，再起殺機。');
      },
    },

    /* 5 ------------------------------------------------------------------ */
    {
      title: '預言頂之爭', era: '天宇殺機', bg: 'prophecy', music: 'story',
      cast: ['ljs', 'wxt'],
      after: '兩卷書略勝一籌。按照約定，失敗者將遭預言殺手狙殺。',
      async run(F) {
        const hy = F.actor('ljs', R, { face: -1, color: '#ff9a80' });
        const wx = F.actor('wxt', L, { face: 1, color: '#c0a0e8' });
        F.caption('預言頂　星夜');
        await F.focus(C, 260, 0.15, 0);
        await F.wait(900);
        await F.narrate('預言頂上，不比刀劍，只比預言。');
        await F.narrate('輸的一方，會被預言殺手找上門。');
        await F.focus(C, 520, 0.15, 1600);
        await F.say(wx, '紅雲驕子，你敢上預言頂，膽量不小。');
        await F.say(hy, '天地兩卷書，一卷記過去，一卷看將來。閣下呢？');
        await F.say(wx, '我這雙手被人廢了，靠的就是這張嘴。');
        await F.say(wx, '第一則預言：今夜子時，你會向我低頭。');
        await F.focus(R, 520, 0.3, 500);
        await F.say(hy, '第一則預言：子時未到，閣下會先閉嘴。');

        F.music('battle', 0.38);
        await F.wide(400);
        // each prophecy is a blast of light
        await F.move('天機・讖言', '#c0a0e8');
        const s1 = F.aura(wx, 0x9a70ff, 1);
        await wx.anim('m1');
        s1();
        await F.pillar(hy.x, 0x9a70ff, 700);
        hy.anim('guard');
        await F.wait(400);
        await F.say(hy, '預言要準，先得算準人心。');
        await F.move('紅雲一氣', '#ff6a50');
        await cast(F, hy, wx, { color: 0xff5040, count: 3, arc: 30, hit: false });
        wx.anim('guard');
        await F.wait(400);
        await F.say(wx, '你出手了，就表示你怕了！');
        await F.focus(C, 520, 0.2, 400);
        await F.say(hy, '我出手，是因為你的第二則預言，我已經替你說完了。');
        await F.say(wx, '……什麼？');
        await F.move('天書・翻頁', '#ffd0a0');
        await hy.anim('m1');
        F.flash(0xfff0d0, 0.6);
        await F.qi(hy, wx, 0xffd0a0, { count: 4, size: 0.8, knock: 60 });
        await F.wait(300);
        await F.focus(L, 520, 0.35, 500);
        await F.say(wx, '不……我的預言，怎麼會一則都不中……');
        await F.say(hy, '閣下算盡天下事，卻沒算到自己會輸。');
        await F.wide(800);
        // the prophecy killer's shadow
        await F.dim(0.6, 800);
        await F.narrate('遠處的星光暗了一瞬——預言殺手，已經上路。');
        await F.say(wx, '兩卷書！你贏了這一局……江湖還長！');
        await wx.walk(-120, 1600);
        await F.dim(0, 800);
        hy.face(-1);
        await F.focus(R, 520, 0.3, 500);
        await F.say(hy, '江湖是長。可惜，有人走不到頭了。');
      },
    },

    /* 6 ------------------------------------------------------------------ */
    {
      title: '悟刀生對五方君', era: '天宇殺機至論皇', bg: 'arena', music: 'story',
      cast: ['wds', 'wfj'],
      after: '五方君以碧眼真珠看穿一字刀的死角，擊敗悟刀生。',
      async run(F) {
        F.keyLight.setColor(0x7080c0).setIntensity(0.9);
        F.lights.setAmbientColor(0x5a5c78);
        const wd = F.actor('wds', L, { face: 1, color: '#9fd8ff' });
        const wf = F.actor('wfj', R, { face: -1, color: '#c0e8ff' });
        F.caption('天鎖舊地　月夜');
        await F.focus(C, 520, 0.12, 1600);
        await F.narrate('千影一字刀，天下無人能破。五方君輸過一次，從此只想著這一刀。');
        await F.say(wd, '五方君，你又來了。');
        await F.focus(R, 500, 0.35, 600);
        await F.say(wf, '我的眼睛，跟不上你的一字刀。');
        await F.say(wf, '所以，我不要這雙眼睛了。');
        await F.say(wd, '……你說什麼？');
        await F.dim(0.7, 600);
        await F.narrate('五方君毀去雙眼，裝上了碧眼真珠。');
        const glow = F.aura(wf, 0x40ffb0, 0.7);
        await F.dim(0.15, 600);
        await F.say(wf, '現在，我看得見了。看得見你刀上的每一道縫。');

        F.music('battle', 0.42);
        await F.wide(400);
        await F.move('千影一字刀', '#9fd8ff');
        await wd.anim('m1');
        for (let i = 0; i < 3; i++) {
          await hitWith(F, wd, wf, { anim: i === 2 ? 'm3' : 'm2', color: 0x80d0ff, guard: true, gap: 100 });
        }
        glow();
        await F.focus(L, 520, 0.3, 300);
        await F.say(wd, '每一刀都被擋下……不可能！');
        await F.focus(R, 520, 0.3, 300);
        await F.say(wf, '一字刀快，快在一線。一線之外，就是死角。');
        await F.move('魔劍貫中三式', '#c0e8ff');
        await F.wide(300);
        for (const [n, k] of [['一式', 40], ['二式', 60]]) {
          await F.move(n, '#c0e8ff', 300);
          await hitWith(F, wf, wd, { anim: 'm1', color: 0x40ffb0, knock: k });
        }
        await F.move('三式・貫中', '#40ffb0', 300);
        await wf.dash(wd.x + 110, 200, 0x40ffb0);
        await wf.strike('m2', 0.5);
        F.slowmo(0.12, 900);
        F.flash(0x40ffb0, 0.7);
        await F.beam(wf, wd, 0x40ffb0, { kill: true });
        await F.wait(600);
        await F.focus(wd.x, 540, 0.35, 700);
        await F.say(wd, '原來……一字刀……也有死角……');
        await F.focus(wf.x, 520, 0.3, 500);
        await F.say(wf, '你的刀沒有錯。錯在世上，終究有人肯拿雙眼來換。');
        await F.wide(1000);
        await wf.walk(1500, 2600);
      },
    },

    /* 7 ------------------------------------------------------------------ */
    {
      title: '無常道圍殺', era: '天宇殺機', bg: 'road', music: 'story',
      cast: ['ljs', 'lwx', 'zwr', 'dztl', 'yyb', 'zbq', 'sm'],
      after: '兩卷書戰死無常道——實為詐死。這一死，引出了下一部的扶靈之戰。',
      async run(F) {
        const hy = F.actor('ljs', -80, { face: 1, color: '#ff9a80' });
        F.caption('無常道　血月');
        await F.focus(C, 420, 0.1, 1800);
        await F.narrate('陰界七大先天，人人身有殘缺，練的卻是最狠的武學。');
        await hy.walk(C, 2600);
        await F.focus(C, 520, 0.3, 600);
        await F.say(hy, '好重的陰氣。各位既然來了，何必躲躲藏藏？');
        const ring = [['lwx', 330, -1], ['zwr', 470, -1], ['dztl', 1060, 1], ['yyb', 900, 1], ['zbq', 1180, 1], ['sm', 210, -1]];
        const foes = ring.map(([k, x, side]) => F.actor(k, x, { face: side < 0 ? 1 : -1, hidden: true,
          color: { lwx: '#c8c8c8', zwr: '#d8d0ff', dztl: '#90ff90', yyb: '#f0f0f0', zbq: '#ff9090', sm: '#e8c080' }[k] }));
        await F.wide(400);
        for (const f of foes) { f.appear(500); await F.wait(180); }
        await F.wait(400);
        const [lw, zw, dz, yy, zb, sm] = foes;
        await F.say(lw, '紅雲驕子，陰界請你留下。');
        await F.say(dz, '頭留下就行，書我們不要。');
        await F.say(hy, '七人圍一人……陰界的規矩，倒是一點也沒變。');

        F.music('battle', 0.45);
        // waves of attacks from both sides
        await hitWith(F, zw, hy, { anim: 'm1', color: 0xd0d0ff, guard: true });
        await F.move('紅雲一氣', '#ff6a50');
        await cast(F, hy, zw, { color: 0xff5040, count: 2 });
        hy.face(1);
        await cast(F, dz, hy, { anim: 'm1', color: 0x60ff60, count: 2, hit: false });
        hy.anim('guard'); F.burst(hy.chest.x, hy.chest.y, 0x60ff60, 1); await F.wait(300);
        await hitWith(F, hy, yy, { color: 0xff5040 });
        await hitWith(F, sm, hy, { anim: 'm1', color: 0xe0b060, knock: 30 });
        await hitWith(F, zb, hy, { anim: 'm2', color: 0xff4040, knock: 30 });
        await F.focus(C, 520, 0.3, 300);
        await F.say(hy, '……好，好一個七大先天。');
        await F.move('萬道紅雲', '#ff4030');
        const s = F.aura(hy, 0xff4030, 1.4);
        await hy.anim('m1');
        s();
        await F.rain(150, 1230, 0xff4030, { n: 50, ms: 1800 });
        for (const f of foes) f.hit(30);
        await F.wait(600);
        await F.say(yy, '他的內力見底了！一起上！');
        await F.wide(300);
        // everyone at once
        const hits = foes.map((f, i) => (async () => {
          await F.wait(i * 90);
          f.faceTo(hy);
          await f.dash(hy.x - f.dir * (90 + (i % 3) * 30), 200, 0x80ff90);
          await f.strike(i % 2 ? 'm1' : 'attack', 0.5);
        })());
        await Promise.all(hits);
        F.flash(0xff2020, 0.7);
        F.slowmo(0.15, 1200);
        F.shake(600, 0.02);
        await hy.die(20);
        await F.wait(900);
        await F.focus(C, 560, 0.35, 900);
        await F.say(lw, '紅雲驕子……死了。');
        await F.say(dz, '回去稟報冥尊。');
        for (const f of foes) f.fade(900);
        await F.wait(1200);
        await F.dim(0.5, 900);
        await F.narrate('無常道上，只剩一襲紅衣。');
        await F.wait(800);
        // a faint red light: he is not dead
        const tw = F.light(hy.x, F.fy - 30, 160, 0xff3020, 0);
        await F.tween({ targets: tw, intensity: 1.6, duration: 900, yoyo: true });
        await F.narrate('……真的死了嗎？');
      },
    },

    /* 8 ------------------------------------------------------------------ */
    {
      title: '天宇麟池扶靈戰', era: '天宇論皇 第一集', bg: 'linchi', music: 'story',
      cast: ['yhh', 'hplz', 'sgcx', 'sm', 'yyb', 'dztl', 'zwr'],
      after: '三場單挑，正道全勝。七大先天折損過半。',
      async run(F) {
        F.caption('天宇麟池　扶靈之日');
        await F.focus(C, 360, 0.15, 0);
        await F.wait(900);
        await F.narrate('紅雲驕子的靈柩，停在麟池。陰界的人，連死人也不放過。');
        await F.focus(C, 520, 0.05, 1600);
        const yh = F.actor('yhh', 380, { face: 1, color: '#ffe070' });
        const hp = F.actor('hplz', 520, { face: 1, color: '#ff8a70' });
        const sg = F.actor('sgcx', 250, { face: 1, color: '#a8d0ff' });
        const sm = F.actor('sm', 1380, { face: -1, color: '#e8c080' });
        const yy = F.actor('yyb', 1460, { face: -1, color: '#f0f0f0' });
        const dz = F.actor('dztl', 1540, { face: -1, color: '#90ff90' });
        const zw = F.actor('zwr', 1620, { face: -1, color: '#d8d0ff' });
        sm.walk(880, 1800); yy.walk(980, 1900); dz.walk(1080, 2000); await zw.walk(1180, 2100);
        await F.say(sm, '把靈柩交出來，饒你們不死。');
        await F.focus(L, 520, 0.25, 500);
        await F.say(yh, '要靈柩？先過我一好漢。');
        await F.say(hp, '還有我海派浪子。阿弟仔，旗子拿穩。');
        await F.say(sg, '……一人一個，剩下的歸我。');
        await F.wide(400);
        await F.narrate('三場單挑，就此展開。');

        // duel 1: 一好漢 vs 沙魔
        F.music('battle', 0.42);
        hp.walk(300, 600); sg.walk(170, 600);
        await yh.walk(L + 40, 500); await sm.walk(R - 40, 500);
        await F.two(yh, sm, 0.2);
        await F.move('第一戰', '#ffe070');
        await hitWith(F, sm, yh, { anim: 'm1', color: 0xe0b060, guard: true });
        await cast(F, sm, yh, { anim: 'm2', color: 0xe0b060, count: 2, knock: 30 });
        await F.say(yh, '沙子進眼睛了……換我。');
        await F.move('流星墜星', '#ffe070');
        await yh.anim('m1');
        await F.rain(sm.x - 60, sm.x + 60, 0xffe060, { n: 14, ms: 900, size: 1.2 });
        await F.impact(sm, 0xffe060, { kill: true, knock: 60 });
        await F.say(yh, '收工。');
        sm.fade(800);
        yh.walk(380, 700);

        // duel 2: 海派浪子 vs 陰陽邊
        await yy.walk(R, 600);
        await hp.walk(L + 40, 700);
        await F.two(hp, yy, 0.2);
        await F.move('第二戰', '#ff8a70');
        await F.say(yy, '陰陽二氣，看你擋哪一邊。');
        await F.say(hp, '囉嗦。笑盡天下，就是笑你這款的。');
        await cast(F, yy, hp, { anim: 'm2', color: 0xffffff, count: 2, arc: 40, hit: false });
        hp.anim('guard'); await F.wait(300);
        await hitWith(F, hp, yy, { anim: 'm2', color: 0xff6040 });
        await hitWith(F, hp, yy, { anim: 'm3', color: 0xff6040, kill: true, knock: 70 });
        F.slowmo(0.2, 600);
        await F.say(hp, '胸口一個洞，看你還陰不陰、陽不陽。');
        yy.fade(800);
        hp.walk(520, 700);

        // duel 3: 上官殘心 against two
        dz.walk(R - 80, 700); await zw.walk(R + 80, 700);
        await sg.walk(L + 40, 900);
        await F.focus(C + 60, 520, 0.15, 500);
        await F.move('第三戰', '#a8d0ff');
        await F.say(dz, '獨臂的，一隻手打兩個？');
        await F.say(sg, '一隻手，夠了。');
        await F.gust(1, 0xa8d0ff);
        await cast(F, dz, sg, { anim: 'm1', color: 0x60ff60, count: 2, hit: false });
        sg.anim('guard'); await F.wait(300);
        await hitWith(F, zw, sg, { anim: 'm1', color: 0xd0d0ff, guard: true });
        await F.move('怒雨閃電', '#a8d0ff');
        F.dim(0.4, 300);
        await sg.anim('m1');
        await F.rain(dz.x - 160, zw.x + 60, 0xa8d0ff, { n: 30, ms: 1000 });
        F.dim(0, 400);
        await hitWith(F, sg, dz, { anim: 'm2', color: 0xa8d0ff, kill: true, knock: 60, back: false });
        await F.impact(zw, 0xa8d0ff, { knock: 120 });
        await F.say(zw, '你……你等著！');
        await zw.walk(1500, 900);
        await F.focus(sg.x, 520, 0.3, 500);
        await F.say(sg, '三場，三勝。');
        await F.wide(900);
        await F.narrate('一好漢擊斃沙魔，海派浪子擊穿陰陽邊，上官殘心一對二，毒咒頭顱身首異處，織網人重傷而逃。');
      },
    },

    /* 9 ------------------------------------------------------------------ */
    {
      title: '三聖戰愛三千', era: '天宇論皇 第一集', bg: 'linchi', music: 'story',
      cast: ['qdh', 'jhl', 'wgt', 'asq'],
      after: '如來開光與四象歸一，都被愛三千的無竅之體化解。',
      async run(F) {
        F.keyLight.setColor(0xb090d0);
        const qd = F.actor('qdh', 300, { face: 1, color: '#b8ffd0' });
        const jh = F.actor('jhl', 440, { face: 1, color: '#ffe080' });
        const wg = F.actor('wgt', 170, { face: 1, color: '#d0ffe0' });
        const aq = F.actor('asq', 1460, { face: -1, color: '#ff90c8' });
        F.caption('麟池畔　夜');
        await F.focus(C, 520, 0.08, 1500);
        await F.narrate('儒、釋、道三聖，聯手對付一個人。');
        await aq.walk(R, 2200);
        await F.focus(R, 500, 0.35, 600);
        await F.say(aq, '三位聖人一起來看我？真是受寵若驚呢。');
        await F.focus(L - 100, 520, 0.25, 600);
        await F.say(wg, '愛三千，陰陽同體，惑亂江湖。今日三聖在此，請閣下束手。');
        await F.say(jh, '佛門不打誑語。閣下若肯回頭，貧僧不出手。');
        await F.say(qd, '跟她講道理？省省吧。');
        await F.focus(R, 500, 0.35, 500);
        await F.say(aq, '回頭？我轉個身給你們看看好不好～');

        F.music('battle', 0.4);
        await F.wide(400);
        await F.move('如來開光', '#ffe080');
        const s1 = F.aura(jh, 0xffe080, 1.2);
        await jh.anim('m3');
        s1();
        await F.pillar(aq.x, 0xffe8a0, 800, 1.2);
        await F.wait(200);
        aq.anim('m1');
        await F.focus(R, 520, 0.3, 300);
        await F.say(aq, '暖暖的，好舒服喔。');
        await F.say(jh, '……佛光入體，竟然無處著力？');
        await F.wide(300);
        await F.move('四象歸一', '#b8ffd0');
        await qd.anim('m1');
        const pts = [[-90, -100], [90, -100], [-90, 40], [90, 40]];
        await Promise.all(pts.map(([dx, dy], i) => F.qi(qd, { x: aq.x + dx, y: F.fy - 120 + dy }, [0x80ffc0, 0x80c0ff, 0xffe080, 0xff8080][i], { hit: false, size: 0.9 })));
        await F.qi({ chest: { x: aq.x, y: F.fy - 300 }, dir: 1 }, aq, 0xffffff, { size: 1.8, hit: false });
        F.flash(0xffffff, 0.6);
        await F.wait(300);
        await F.focus(R, 520, 0.3, 300);
        await F.say(aq, '無竅之體，沒有門，也沒有窗。你們的氣，進不來的。');
        await F.say(qd, '可惡！');
        await F.move('綾羅小擺', '#ff90c8');
        await F.wide(300);
        await aq.dash(jh.x + 110, 220, 0xff90c8);
        await aq.strike('m2', 0.5);
        F.slash(jh, -1, 0xff90c8);
        await F.impact(jh, 0xff90c8, { knock: 80 });
        await aq.dash(R, 320, 0xff90c8);
        aq.face(-1);
        await F.focus(L, 520, 0.25, 400);
        await F.say(jh, '……輕輕一擺，竟震傷了貧僧的經脈。');
        await F.say(wg, '退。今日不宜再戰。');
        await F.focus(R, 500, 0.35, 400);
        await F.say(aq, '這就走了？下次記得帶點禮物來喔。');
        await F.wide(800);
        jh.walk(-120, 1600); wg.walk(-200, 1600); await qd.walk(-160, 1800);
        await F.narrate('佛聖出如來開光，道聖出四象歸一，都被無竅之體化解，佛聖反被綾羅小擺震傷。');
      },
    },

    /* 10 ----------------------------------------------------------------- */
    {
      title: '屠龍日', era: '天宇論皇', bg: 'fire', music: 'story',
      cast: ['qdh', 'bxs', 'ald'],
      after: '道聖為獨霸武道襲殺龍族。圓龍不像僧、憨龍阿蘭多遇害。',
      async run(F) {
        const bx = F.actor('bxs', 860, { face: -1, color: '#ffc860' });
        const ad = F.actor('ald', 1000, { face: -1, color: '#d0a0ff' });
        const qd = F.actor('qdh', -80, { face: 1, color: '#b8ffd0' });
        F.caption('龍族山門　火夜');
        await F.focus(C, 360, 0.12, 0);
        await F.wait(800);
        await F.narrate('這一夜，後來被稱為「屠龍日」。');
        await F.focus(C, 520, 0.05, 1400);
        await qd.walk(L, 2000);
        await F.focus(R, 520, 0.25, 500);
        await F.say(ad, '圓龍大哥，是道聖！他、他放的火！');
        await F.say(bx, '阿蘭多，站到我後面。');
        await F.focus(L, 520, 0.3, 500);
        await F.say(qd, '武道只能有一家。龍族，太多餘了。');
        await F.say(bx, '道聖，出家人不該有這麼重的殺心。');
        await F.say(qd, '我是道，不是佛。');

        F.music('battle', 0.45);
        await F.wide(400);
        await hitWith(F, bx, qd, { anim: 'm1', color: 0xffc040, guard: true });
        await hitWith(F, ad, qd, { anim: 'm1', color: 0xc080ff, guard: true });
        await F.say(ad, '他、他怎麼都打不動！');
        await F.move('道聖・太虛', '#b8ffd0');
        const s = F.aura(qd, 0x90ffc0, 1.2);
        await qd.anim('m1');
        s();
        await cast(F, qd, ad, { anim: 'm2', color: 0x90ffc0, count: 3, arc: 30, knock: 70 });
        await F.say(bx, '阿蘭多！');
        await F.move('圓龍・金環', '#ffc860');
        await bx.anim('m1');
        await hitWith(F, bx, qd, { anim: 'm2', color: 0xffc040, knock: 40 });
        await F.focus(L, 520, 0.3, 300);
        await F.say(qd, '有點本事。可惜，就這麼一點。');
        await F.wide(300);
        await qd.dash(bx.x - 110, 200, 0x90ffc0);
        await qd.strike('attack', 0.5);
        F.slowmo(0.15, 900);
        F.flash(0x90ffc0, 0.6);
        await F.impact(bx, 0x90ffc0, { kill: true, knock: 70 });
        await F.wait(300);
        await F.focus(ad.x, 520, 0.3, 400);
        await F.say(ad, '大哥——！');
        await hitWith(F, ad, qd, { anim: 'm2', color: 0xc080ff, knock: 20 });
        await cast(F, qd, ad, { anim: 'm1', color: 0x90ffc0, beam: true, kill: true });
        await F.wait(800);
        await F.focus(qd.x, 520, 0.3, 700);
        await F.say(qd, '從今以後，江湖只聽道聖一家。');
        await F.wide(1000);
        await qd.walk(-120, 2400);
        await F.narrate('大火燒了三天三夜。龍族元氣大傷。');
      },
    },

    /* 11 ----------------------------------------------------------------- */
    {
      title: '西嶽之戰', era: '天宇魔空', bg: 'xiyue', music: 'story',
      cast: ['lx', 'sstl', 'skwh', 'xjl', 'ztb'],
      after: '命皇自爆失敗，死於藍霞之手。造天筆窺探藍霞，被金光所傷而失明。',
      async run(F) {
        const xj = F.actor('xjl', 980, { face: -1, color: '#fff0a0' });
        const lx = F.actor('lx', -80, { face: 1, color: '#a0ffff' });
        const st = F.actor('sstl', -160, { face: 1, color: '#e8e0a0', name: '三色天羅' });
        const wh = F.actor('skwh', -240, { face: 1, color: '#ffb070', name: '時空五虎' });
        F.caption('西嶽　數理命皇山門');
        await F.focus(C, 300, 0.15, 0);
        await F.wait(900);
        await F.narrate('時空長城軍師藍霞，率長城大軍進攻西嶽。');
        await F.narrate('五皇各懷心思，沒有一人前來支援。');
        await F.focus(C, 520, 0.05, 1400);
        wh.walk(260, 1800); st.walk(380, 1900); await lx.walk(L + 40, 2000);
        await F.focus(R, 520, 0.3, 500);
        await F.say(xj, '藍霞……命盤上早有這一劫。');
        await F.focus(L + 40, 500, 0.3, 500);
        await F.say(lx, '命皇既然算到了，何不算算，誰會來救你？');
        await F.say(xj, '……');
        await F.say(lx, '一個也沒有。五皇，從來就不是一家。');

        F.music('battle', 0.45);
        await F.wide(300);
        await F.narrate('時空五虎攻向山門，被雙龍牽制在外。');
        wh.walk(-160, 900);
        await F.move('梵天命盤', '#fff0a0');
        await cast(F, xj, st, { anim: 'm1', color: 0xffe060, count: 3, arc: 30, knock: 40 });
        await F.say(st, '黃、黑、白，三色齊出！');
        await cast(F, st, xj, { anim: 'm2', color: 0xffe080, count: 3, knock: 40 });
        await F.move('藍霞・一彩', '#a0ffff');
        await lx.anim('m1');
        await cast(F, lx, xj, { anim: 'm3', color: 0x80ffff, beam: true });
        await F.focus(R, 520, 0.35, 400);
        await F.say(xj, '西嶽……不能在我手上斷送！');
        await F.say(xj, '要走，一起走！');
        const s = F.aura(xj, 0xffe060, 1.6);
        F.shake(1200, 0.01);
        await F.wait(1400);
        await F.focus(L + 40, 500, 0.35, 300);
        await F.say(lx, '自爆？太慢了。');
        s();
        await lx.dash(xj.x - 110, 200, 0x80ffff);
        await lx.strike('m2', 0.5);
        F.slowmo(0.15, 900);
        await F.impact(xj, 0x80ffff, { kill: true, knock: 70 });
        await F.wait(700);
        // 造天筆 looks at 藍霞 with 孔子眼
        const zt = F.actor('ztb', 1460, { face: -1, color: '#c0e0ff' });
        await zt.walk(1180, 1600);
        await F.focus(1180, 500, 0.35, 500);
        await F.say(zt, '來遲一步……藍霞，讓我看看你的底細。');
        await F.move('孔子眼', '#c0e0ff');
        const s2 = F.aura(zt, 0xc0e0ff, 0.8);
        await zt.anim('m1');
        await F.focus(lx.x, 480, 0.3, 300);
        await F.say(lx, '想看我？那就看清楚。');
        s2();
        F.flash(0xfff0b0, 1, 900);
        await F.beam(lx, zt, 0xffe080, { hit: false });
        await zt.hit(30);
        await F.focus(zt.x, 500, 0.35, 400);
        await F.say(zt, '啊——我的眼睛！');
        await F.say(lx, '有些東西，看了就要付代價。');
        await F.wide(900);
        lx.walk(-120, 2000); st.walk(-200, 2000);
        await F.narrate('命皇自爆失敗，被藍霞所殺。造天筆以孔子眼窺探藍霞，反被金光所傷，雙目失明。');
      },
    },

    /* 12 ----------------------------------------------------------------- */
    {
      title: '聖影戰魔空', era: '天宇魔空', bg: 'waste', music: 'story',
      cast: ['ztb', 'mk'],
      after: '魔空修成萬幻魔體。據記載，聖影落敗。',
      async run(F) {
        const zt = F.actor('ztb', -80, { face: 1, color: '#ffe8a0', name: '造天筆・聖影' });
        const mk = F.actor('mk', R + 40, { face: -1, color: '#ff9ae0' });
        F.caption('魔域荒原　日蝕');
        await F.focus(C, 260, 0.15, 0);
        await F.wait(900);
        await F.narrate('宿敵魔空再現。目雖不見，造天筆仍重披聖影戰袍。');
        await F.focus(C, 520, 0.05, 1400);
        await zt.walk(L, 2400);
        const gold = F.aura(zt, 0xffe080, 1);
        zt.s.setTint(0xfff0c0);
        await F.focus(R, 500, 0.35, 500);
        await F.say(mk, '造天筆，你瞎了，還來送死？');
        await F.focus(L, 500, 0.35, 500);
        await F.say(zt, '眼睛瞎了，心還沒瞎。魔空，你的氣味，我隔著千里都聞得到。');
        await F.say(mk, '好。那就讓你「看看」萬幻魔體。');
        gold();

        F.music('battle', 0.45);
        await F.wide(300);
        await F.move('滿天神字', '#ffe8a0');
        await zt.anim('m1');
        await F.qi(zt, mk, 0xffe080, { count: 5, size: 0.7, arc: 40, hit: false });
        // the blows pass through: 萬幻魔體
        mk.s.setAlpha(0.4);
        await F.wait(300);
        mk.s.setAlpha(1);
        await F.focus(R, 520, 0.3, 300);
        await F.say(mk, '打中了嗎？再「看」清楚一點。');
        await F.move('萬幻魔體', '#ff9ae0');
        await mk.anim('m1');
        const ghosts = [-220, -110, 110].map((dx) => {
          const g = F.actor('mk', mk.x + dx, { face: -1 });
          g.s.setAlpha(0.55).setTint([0xff80ff, 0x80ffff, 0xffff80][Math.abs(dx) % 3]);
          return g;
        });
        await F.wait(500);
        await F.wide(300);
        for (const g of ghosts) {
          await hitWith(F, g, zt, { anim: 'm2', color: 0xff80ff, knock: 30 });
          g.fade(300);
        }
        await F.focus(L, 520, 0.3, 300);
        await F.say(zt, '哪一個是真身……哪一個是幻影……');
        await F.move('一揮長虹', '#c0e0ff');
        const g2 = F.aura(zt, 0xc0e0ff, 1.3);
        await zt.anim('m3');
        g2();
        await cast(F, zt, mk, { anim: 'm2', color: 0xc0e0ff, beam: true, hit: false });
        mk.s.setAlpha(0.3);
        await F.wait(300);
        mk.place(zt.x + 120).face(-1);
        mk.s.setAlpha(1);
        await F.focus(L + 60, 520, 0.35, 200);
        await F.say(mk, '我在這裡。');
        await mk.strike('m3', 0.5);
        F.slowmo(0.15, 1000);
        F.flash(0xff80ff, 0.8);
        await F.impact(zt, 0xff80ff, { kill: true, knock: 90 });
        zt.s.clearTint();
        await F.wait(800);
        await F.focus(zt.x, 540, 0.35, 700);
        await F.say(zt, '萬幻……魔體……');
        await F.focus(mk.x, 500, 0.3, 500);
        await F.say(mk, '聖影也不過如此。天宇，該換主人了。');
        await F.wide(1000);
        await F.narrate('魔空修成萬幻魔體。重披聖影的造天筆，敗下陣來。');
      },
    },

    /* 13 ----------------------------------------------------------------- */
    {
      title: '山川之父破盒戰真佛', era: '天宇魔空 結尾', bg: 'temple', music: 'story',
      cast: ['sczf', 'zf'],
      after: '四德聖珠四散天宇——故事，接到下一部《天宇殘珠》。',
      async run(F) {
        const zf = F.actor('zf', L, { face: 1, color: '#fff0c0' });
        const sc = F.actor('sczf', 1020, { face: -1, color: '#c8a0ff', hidden: true });
        F.caption('七曜佛盒前');
        await F.focus(C, 300, 0.15, 0);
        await F.wait(900);
        await F.narrate('七曜佛盒裡，封著山川之父。');
        await F.focus(L, 520, 0.3, 1400);
        await F.say(zf, '佛盒在震……他要出來了。');
        await F.focus(1020, 420, 0.25, 600);
        F.shake(1500, 0.012);
        await F.dim(0.5, 500);
        const s = F.aura({ chest: { x: 1060, y: 560 } }, 0x8040ff, 1.6);
        await F.wait(1200);
        F.flash(0x8040ff, 0.8);
        s();
        sc.appear(400);
        await F.dim(0, 500);
        await F.focus(1020, 520, 0.35, 400);
        await F.say(sc, '真佛……這一盒，關得我好苦。');
        await F.focus(L, 520, 0.35, 400);
        await F.say(zf, '山川之父，回頭是岸。');
        await F.say(sc, '岸？我的岸，就是你倒下的地方。');

        F.music('battle', 0.45);
        await F.wide(300);
        await sc.walk(R, 900);
        await F.move('四德聖珠', '#fff0c0');
        const beads = [0, 1, 2, 3].map((i) => {
          const b = F.world(F.add.image(zf.x, zf.chest.y, 'glow').setScale(0.5).setBlendMode('ADD').setDepth(12)
            .setTint([0xffffff, 0xffe080, 0x80ffc0, 0xff9090][i]));
          F.tweens.add({ targets: b, angle: 360, duration: 2000, repeat: -1 });
          return b;
        });
        let t = 0;
        const orbit = F.time.addEvent({ delay: 16, loop: true, callback: () => {
          t += 0.05;
          beads.forEach((b, i) => { b.x = zf.x + Math.cos(t + i * Math.PI / 2) * 70; b.y = zf.chest.y + Math.sin(t + i * Math.PI / 2) * 24; });
        } });
        await zf.anim('m1');
        await cast(F, zf, sc, { anim: 'm2', color: 0xffe8a0, count: 4, arc: 50, knock: 40 });
        await cast(F, sc, zf, { anim: 'm1', color: 0xa060ff, count: 2, hit: false });
        zf.anim('guard'); F.burst(zf.chest.x, zf.chest.y, 0xffe8a0, 1.2);
        await F.wait(400);
        await F.focus(R, 520, 0.35, 300);
        await F.say(sc, '佛珠護體？那我就連珠帶人，一起刺穿！');
        await F.move('滅佛鬼叉', '#c8a0ff');
        await sc.anim('m3');
        await sc.dash(zf.x + 100, 180, 0xa060ff);
        await sc.strike('attack', 0.5);
        F.slowmo(0.12, 1200);
        F.flash(0xa060ff, 0.9);
        F.burst(zf.chest.x, zf.chest.y, 0xa060ff, 2);
        orbit.remove();
        // the four beads scatter across the sky
        beads.forEach((b, i) => F.tweens.add({ targets: b, x: [100, 500, 900, 1300][i], y: -80, scale: 0.2, duration: 1600, ease: 'Cubic.In', onComplete: () => b.destroy() }));
        await zf.die(60);
        await F.wait(900);
        await F.focus(zf.x, 540, 0.35, 800);
        await F.say(zf, '聖珠……散了……天宇的劫，才正要開始……');
        await F.focus(sc.x, 500, 0.3, 500);
        await F.say(sc, '哈……哈哈哈！天宇，我回來了！');
        await F.wide(1000);
        await F.narrate('滅佛鬼叉刺穿真佛，四德聖珠四散天宇。');
        await F.narrate('一個時代結束了。下一個時代，叫做《天宇殘珠》。');
      },
    },
  ];

  function W_() { return 1376; }
  window.FILMS = FILMS;
})();
