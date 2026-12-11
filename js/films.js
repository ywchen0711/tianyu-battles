/*
 * 天宇名戰錄 — the thirteen films, in story order, and a special (天宇論皇 第30集 結尾).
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
      title: '武魁峰三尊約戰', era: '前史', bg: 'wukui', music: 'story', battle: 'battle',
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
        await F.sig(mz, lz, '乾坤弓', { guard: true });
        await F.sig(lz, null, '純陽體');
        await F.sig(lz, mz, '龍尊天威');
        // round 2: the snake comes in from behind
        ts.faceTo(lz);
        await F.focus(R, 520, 0.2, 400);
        await F.sig(ts, lz, '魔蛇吞天');
        await F.say(ts, '兩虎相爭，蛇在後頭。');
        await F.sig(mz, ts, '冥界降臨');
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
      title: '后妃之戰', era: '前史', bg: 'island', music: 'story', battle: 'ep02',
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
        await F.sig(mp, yj, '絕命');
        await F.sig(yj, mp, '蟠日');
        await lock(F, mp, yj, 0xd0b0ff);
        await F.focus(C, 520, 0.35, 300);
        await F.say(yj, '天后，妳的手在抖。');
        await F.say(mp, '是妳的眼花了。');
        mp.dash(L, 300, 0xb0a0ff); await yj.dash(R, 300, 0xffa070);
        await F.wide(400);
        await F.sig(mp, yj, '天后令');
        await F.sig(yj, mp, '彩雲');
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
      title: '一條龍尋仇八大名人', era: '龍現江湖', bg: 'bamboo', music: 'story', battle: 'ep03',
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
          await F.sig(yl, foe, { 0: '魚龍百變', 4: '九龍天竅', 7: '貫日龍刃' }[i], { kill: true, knock: 70 });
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
      title: '天鎖爭奪戰', era: '天宇殺機', bg: 'arena', music: 'story', battle: 'ep04',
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
        await F.say(wd, '悟嘛……像不像，打過便知。');

        F.music('battle', 0.42);
        await F.wide(400);
        await F.sig(ql, wd, '狼嚎叉刀', { guard: true });
        await F.sig(ql, wd, '戰雲狼撲', { knock: 40 });
        await F.say(ql, '哼，也不過如此。');
        await F.focus(L, 520, 0.3, 400);
        await F.say(wd, '狼崽子，刀不是這樣用的。悟嘛？');
        await F.sig(wd, ql, '刀流大逆轉', { knock: 70 });
        await F.sig(wd, ql, '金弓刀法', { knock: 90 });
        await F.wait(300);
        await F.two(wd, ql, 0.3, 500);
        await F.say(ql, '這一刀……是師父的刀！你是——');
        await F.say(wd, '為師詐敗易容，就是要看你這些年，刀練到了哪裡。');
        await F.say(ql, '師父！');
        await F.say(wd, '起來。這場大會，還沒結束——悟嘛。');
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
          F.tween({ targets: a.s, x, y: F.fy, scale: 2.25, alpha: 1, duration: 1400, ease: 'Cubic.Out' });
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
      title: '預言頂之爭', era: '天宇殺機', bg: 'prophecy', music: 'story', battle: 'ep05',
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
        await F.sig(wx, hy, '天機・讖言', { guard: true });
        await F.say(hy, '預言要準，先得算準人心。');
        await F.sig(hy, wx, '紅雲一氣', { guard: true });
        await F.say(wx, '你出手了，就表示你怕了！');
        await F.focus(C, 520, 0.2, 400);
        await F.say(hy, '我出手，是因為你的第二則預言，我已經替你說完了。');
        await F.say(wx, '……什麼？');
        await F.sig(hy, wx, '天書・翻頁', { knock: 60 });
        await F.sig(hy, wx, '紅傘開殺', { knock: 40 });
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
      title: '悟刀生對五方君', era: '天宇殺機至論皇', bg: 'arena', music: 'story', battle: 'ep06',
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
        await F.say(wd, '悟嘛……五方君，你又來了。');
        await F.focus(R, 500, 0.35, 600);
        await F.say(wf, '我的眼睛，跟不上你的一字刀。');
        await F.say(wf, '所以，我不要這雙眼睛了。');
        await F.say(wd, '……你說什麼？');
        await F.dim(0.7, 600);
        await F.narrate('五方君毀去雙眼，裝上了碧眼真珠。');
        await F.dim(0.15, 600);
        await F.sig(wf, null, '碧眼真珠');
        await F.say(wf, '現在，我看得見了。看得見你刀上的每一道縫。');

        F.music('battle', 0.42);
        await F.wide(400);
        await F.sig(wd, wf, '千影一字刀', { guard: true });
        await F.sig(wd, wf, '刀流大逆轉', { guard: true });
        await F.focus(L, 520, 0.3, 300);
        await F.say(wd, '每一刀都被擋下……不可能！');
        await F.focus(R, 520, 0.3, 300);
        await F.say(wf, '一字刀快，快在一線。一線之外，就是死角。');
        await F.wide(300);
        await F.sig(wf, wd, '旋氣四刀流', { knock: 40 });
        F.slowmo(0.4, 900);
        await F.sig(wf, wd, '魔劍貫中三式', { kill: true });
        await F.wait(600);
        await F.focus(wd.x, 540, 0.35, 700);
        await F.say(wd, '原來……一字刀……也有死角……悟……嘛……');
        await F.focus(wf.x, 520, 0.3, 500);
        await F.say(wf, '你的刀沒有錯。錯在世上，終究有人肯拿雙眼來換。');
        await F.wide(1000);
        await wf.walk(1500, 2600);
      },
    },

    /* 7 ------------------------------------------------------------------ */
    {
      title: '無常道圍殺', era: '天宇殺機', bg: 'road', music: 'story', battle: 'ep07',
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
        await F.sig(zw, hy, '八卦羅帳', { guard: true });
        await F.sig(hy, zw, '紅雲一氣');
        hy.face(1);
        await F.sig(dz, hy, '毒咒', { guard: true });
        await F.sig(hy, yy, '純陽化體', { knock: 40 });
        await F.sig(sm, hy, '穿沙破魂', { knock: 30 });
        await F.sig(zb, hy, '殘肢爪', { knock: 30 });
        await F.sig(lw, hy, '無形掌', { knock: 30 });
        await F.sig(yy, hy, '勾魂', { knock: 20 });
        await F.focus(C, 520, 0.3, 300);
        await F.say(hy, '……好，好一個七大先天。');
        await F.sig(hy, { x: C, y: F.fy - 80 }, '萬道紅雲');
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
      title: '天宇麟池扶靈戰', era: '天宇論皇 第一集', bg: 'linchi', music: 'story', battle: 'ep08',
      fy: 664, props: ['linchi_coffin'],
      cast: ['yhh', 'hplz5', 'sgcx', 'zsm2', 'sm', 'yyb', 'dztl', 'zwr'],
      after: '三場單挑，正道全勝。藏神秘臨陣畏戰，上官殘心以一敵二。七大先天折損過半。',
      async run(F) {
        // 走位, on the 麟池 backdrop: the steps below the coffin (feet y 664, x 240-570) are the 扶靈 side's
        // ground and the stone ledge in front of the right balustrade (x 645-890) the 陰界's; the railing between
        // them and the water past x 900 are never stood on. The winners go back up to the landing in front of the
        // coffin (feet y 605). 藏神秘 hides behind the coffin: drawn under a cut-out of it (prop, depth 1.8).
        // Nobody walks past anybody: each fighter is the one nearest the fight, and knock-backs are kept short.
        const LAND = 605, HID = 562, PEEK = 506;
        F.prop('linchi_coffin', 286, 458, 1.8);
        const peek = (a, up) => {
          a.gy = up ? PEEK : HID;
          return F.tween({ targets: a.s, y: a.gy, duration: up ? 260 : 200, ease: up ? 'Back.Out' : 'Quad.In' });
        };
        F.caption('天宇麟池　扶靈之日');
        const sg = F.actor('sgcx', 250, { face: 1, color: '#a8d0ff' });
        const hp = F.actor('hplz5', 330, { face: 1, color: '#ff8a70' });
        const yh = F.actor('yhh', 410, { face: 1, color: '#ffe070' });
        const zs = F.actor('zsm2', 500, { face: 1, color: '#d8b070', name: '藏神秘' });
        const sm = F.actor('sm', 665, { face: -1, color: '#e8c080', hidden: true });
        const yy = F.actor('yyb', 750, { face: -1, color: '#f0f0f0', hidden: true });
        const dz = F.actor('dztl', 815, { face: -1, color: '#90ff90', hidden: true });
        const zw = F.actor('zwr', 880, { face: -1, color: '#d8d0ff', hidden: true });
        await F.focus(410, 540, 0.2, 0);
        await F.wait(900);
        await F.narrate('紅雲驕子的靈柩，停在麟池。四人扶靈，守在靈前。');
        await F.focus(C, 520, 0.05, 1600);
        await F.narrate('陰界的人，連死人也不放過。');
        for (const [a, c] of [[sm, 0xe0b060], [yy, 0xf0f0f0], [dz, 0x60ff60], [zw, 0xd8d0ff]]) {
          F.burst(a.x, a.chest.y, c, 0.7); F.sfx('qi', 0.35);
          a.appear(600);
          await F.wait(380);
        }
        await F.wait(500);
        await F.say(sm, '把靈柩交出來，饒你們不死。');
        await F.focus(L, 530, 0.25, 500);
        await F.say(yh, '要靈柩？先過我一好漢。');
        await F.say(hp, '還有我海派浪子。阿弟仔，旗子拿穩。');
        await F.focus(C, 520, 0.1, 500);
        await F.say(dz, '好，四個對四個，一人挑一個。');

        // 藏神秘 backs up the steps to the coffin and talks his way out
        await F.focus(430, 540, 0.25, 500);
        await zs.walk(530, 800, { y: LAND, back: true });
        await F.say(zs, '慢、慢著！我是來扶棺的，打架不在價碼裡面。');
        zs.face(-1);
        await F.say(zs, '上官兄，你一隻手也是手，順便替我打一個。下回要什麼消息，算你半價！');
        await F.say(sg, '……免了。兩個，我來。');
        await F.say(zs, '爽快！那我替各位……顧棺材。');
        await F.sig(zs, zs, '藏頭露尾', { to: { x: 330, y: HID, depth: 1.5, shadow: false, face: 1 } });
        await F.wait(300);
        await peek(zs, true);
        await F.focus(C, 520, 0.1, 400);
        await F.say(zw, '哈！正道裡也有縮頭的。');
        await peek(zs, false);
        await F.wide(400);
        await F.narrate('三場單挑，就此展開。');

        // duel 1: 一好漢 vs 沙魔, across the railing
        F.music('battle', 0.42);
        await yh.walk(525, 600);
        await F.two(yh, sm, 0.2);
        await F.move('第一戰', '#ffe070');
        await F.sig(sm, yh, '穿沙破魂', { guard: true });
        await F.sig(sm, yh, '沙暴', { knock: 30 });
        await F.say(yh, '沙子進眼睛了……換我。');
        await F.sig(yh, sm, '流星墜星', { kill: true, knock: 10 });
        await F.say(yh, '收工。');
        await peek(zs, true);
        await F.wait(450);
        await peek(zs, false);
        await sm.fade(800);
        yh.walk(515, 700, { y: LAND });

        // duel 2: 海派浪子 vs 陰陽邊
        await yy.walk(665, 600);
        await hp.walk(430, 600);
        await F.two(hp, yy, 0.2);
        await F.move('第二戰', '#ff8a70');
        await F.say(yy, '陰陽二氣，看你擋哪一邊。');
        await F.say(hp, '囉嗦。笑盡天下，就是笑你這款的。');
        await F.sig(yy, hp, '陰陽轉', { guard: true });
        await F.sig(hp, yy, '夜龍一炬', { knock: 30 });
        await F.sig(hp, yy, '笑盡天下', { kill: true, knock: 20 });
        F.slowmo(0.2, 600);
        await F.say(hp, '胸口一個洞，看你還陰不陰、陽不陽。');
        await yy.fade(800);
        hp.walk(425, 600, { y: LAND });

        // duel 3: 上官殘心 against two (藏神秘's one and his own)
        dz.walk(665, 700); await zw.walk(820, 700);
        await sg.walk(345, 800);
        await F.focus(590, 530, 0.12, 500);
        await F.move('第三戰', '#a8d0ff');
        await F.say(dz, '獨臂的，一隻手打兩個？');
        await F.say(sg, '一隻手，夠了。');
        await peek(zs, true);
        await F.say(zs, '說得好！上官兄撐住，我在後面替你看頭看尾！');
        await peek(zs, false);
        await F.gust(1, 0xa8d0ff);
        await F.sig(dz, sg, '頭顱飛擊', { guard: true });
        await F.sig(zw, sg, '八卦羅帳', { guard: true });
        await F.sig(sg, dz, '怒雨飛龍', { knock: 20 });
        await F.sig(sg, dz, '殘心一劍', { kill: true, knock: 30 });
        await F.impact(zw, 0xa8d0ff, { knock: 40 });
        await F.say(zw, '你……你等著！');
        F.burst(zw.x, zw.chest.y, 0xd8d0ff, 0.8); F.sfx('qi', 0.4);
        dz.fade(900);
        await zw.fade(500);

        // 藏神秘 pops out to claim his share
        await F.sig(zs, zs, '藏頭露尾', { quiet: true, to: { x: 270, y: LAND, depth: 10, face: 1 } });
        await F.focus(340, 540, 0.25, 500);
        await F.say(zs, '打完了？靈柩毫髮無傷，全靠我在後面盯著。');
        await F.say(zs, '上官兄，那兩個本來有一個是我的……賞金，我抽三成就好。');
        sg.faceTo(zs);
        await F.say(sg, '……一成都沒有。');
        sg.face(1);
        await F.say(sg, '三場，三勝。');
        await F.wide(900);
        await F.narrate('一好漢擊斃沙魔，海派浪子擊穿陰陽邊。');
        await F.narrate('藏神秘臨陣畏戰，上官殘心一對二：毒咒頭顱身首異處，織網人重傷而逃。');
      },
    },

    /* 9 ------------------------------------------------------------------ */
    {
      title: '三聖戰愛三千', era: '天宇論皇 第一集', bg: 'linchi', music: 'story', battle: 'ep09',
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
        await F.sig(jh, aq, '如來開光', { pass: true });
        await F.sig(jh, aq, '釋迦金卍', { pass: true });
        aq.anim('m1');
        await F.focus(R, 520, 0.3, 300);
        await F.say(aq, '暖暖的，好舒服喔。');
        await F.say(jh, '……佛光入體，竟然無處著力？');
        await F.wide(300);
        await F.sig(qd, aq, '四象歸一', { pass: true });
        await F.sig(wg, aq, '儒道傳音', { pass: true });
        await F.sig(aq, null, '無竅之體');
        await F.focus(R, 520, 0.3, 300);
        await F.say(aq, '無竅之體，沒有門，也沒有窗。你們的氣，進不來的。');
        await F.say(qd, '可惡！');
        await F.wide(300);
        await F.sig(aq, jh, '綾羅小擺', { knock: 80, stay: true });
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
      title: '屠龍日', era: '天宇論皇', bg: 'fire', music: 'story', battle: 'ep10',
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
        await F.sig(ad, qd, '紫電鎚', { guard: true });
        await F.say(ad, '他、他怎麼都打不動！');
        await F.sig(qd, ad, '六識拂塵', { knock: 70 });
        await F.say(bx, '阿蘭多！');
        await F.sig(bx, qd, '圓月雙環', { knock: 40 });
        await F.focus(L, 520, 0.3, 300);
        await F.say(qd, '有點本事。可惜，就這麼一點。');
        await F.wide(300);
        F.slowmo(0.5, 1500);
        await F.sig(qd, bx, '四象歸一', { kill: true, knock: 70 });
        await F.wait(300);
        await F.focus(ad.x, 520, 0.3, 400);
        await F.say(ad, '大哥——！');
        await F.sig(ad, qd, '紫電鎚', { knock: 20 });
        await F.sig(qd, ad, '六識拂塵', { kill: true });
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
      title: '西嶽之戰', era: '天宇魔空', bg: 'xiyue', music: 'story', battle: 'ep11',
      cast: ['lx', 'skwh', 'xjl', 'ztb'],
      after: '命皇自爆失敗，死於藍霞之手。造天筆窺探藍霞，被金光所傷而失明。',
      async run(F) {
        const xj = F.actor('xjl', 980, { face: -1, color: '#fff0a0' });
        const lx = F.actor('lx', -80, { face: 1, color: '#a0ffff' });
        const wh = F.actor('skwh', -240, { face: 1, color: '#ffb070', name: '時空五虎' });
        F.caption('西嶽　數理命皇山門');
        await F.focus(C, 300, 0.15, 0);
        await F.wait(900);
        await F.narrate('時空長城軍師藍霞，率長城大軍進攻西嶽。');
        await F.narrate('五皇各懷心思，沒有一人前來支援。');
        await F.focus(C, 520, 0.05, 1400);
        wh.walk(300, 1800); await lx.walk(L + 40, 2000);
        await F.focus(R, 520, 0.3, 500);
        await F.say(xj, '藍霞……命盤上早有這一劫。');
        await F.focus(L + 40, 500, 0.3, 500);
        await F.say(lx, '命皇既然算到了，何不算算，誰會來救你？');
        await F.say(xj, '……');
        await F.say(lx, '一個也沒有。五皇，從來就不是一家。');

        F.music('battle', 0.45);
        await F.wide(300);
        await F.say(wh, '山門擋路，撲殺開道！');
        await F.sig(wh, xj, '五虎撲殺', { knock: 30 });
        await F.sig(xj, wh, '梵天命盤', { knock: 60 });
        await F.say(wh, '好硬的命盤……');
        await F.sig(lx, xj, '暴風雪冰枯血', { knock: 40 });
        await F.sig(lx, xj, '地支噴泉', { knock: 30 });
        await F.focus(R, 520, 0.35, 400);
        await F.say(xj, '西嶽……不能在我手上斷送！');
        await F.say(xj, '要走，一起走！');
        const s = F.aura(xj, 0xffe060, 1.6);
        F.shake(1200, 0.01);
        await F.wait(1400);
        await F.focus(L + 40, 500, 0.35, 300);
        await F.say(lx, '自爆？太慢了。');
        s();
        await F.sig(lx, xj, '送終三步行', { kill: true, knock: 70 });
        await F.wait(700);
        // 造天筆 looks at 藍霞 with 孔子眼
        const zt = F.actor('ztb', 1460, { face: -1, color: '#c0e0ff' });
        await zt.walk(1180, 1600);
        await F.focus(1180, 500, 0.35, 500);
        await F.say(zt, '來遲一步……藍霞，讓我看看你的底細。');
        await F.sig(zt, null, '孔子眼');
        await F.focus(lx.x, 480, 0.3, 300);
        await F.say(lx, '想看我？那就看清楚。');
        F.flash(0xfff0b0, 1, 900);
        await F.beam(lx, zt, 0xffe080, { hit: false });
        await zt.hit(30);
        await F.focus(zt.x, 500, 0.35, 400);
        await F.say(zt, '啊——我的眼睛！');
        await F.say(lx, '有些東西，看了就要付代價。');
        await F.wide(900);
        lx.walk(-120, 2000); wh.walk(-200, 2000);
        await F.narrate('命皇自爆失敗，被藍霞所殺。造天筆以孔子眼窺探藍霞，反被金光所傷，雙目失明。');
      },
    },

    /* 12 ----------------------------------------------------------------- */
    {
      title: '聖影戰魔空', era: '天宇魔空', bg: 'waste', music: 'story', battle: 'ep12',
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
        await F.sig(zt, mk, '滿天神字', { pass: true });
        await F.focus(R, 520, 0.3, 300);
        await F.say(mk, '打中了嗎？再「看」清楚一點。');
        await F.sig(mk, null, '萬幻魔體');
        await F.wide(300);
        await F.sig(mk, zt, '萬幻魔體', { knock: 30, quiet: true });
        await F.sig(mk, zt, '白骨鳥', { knock: 30 });
        await F.focus(L, 520, 0.3, 300);
        await F.say(zt, '哪一個是真身……哪一個是幻影……');
        await F.sig(zt, mk, '七孔鳳凰筆', { pass: true });
        mk.s.setAlpha(0.3);
        await F.wait(300);
        mk.place(zt.x + 120).face(-1);
        mk.s.setAlpha(1);
        await F.focus(L + 60, 520, 0.35, 200);
        await F.say(mk, '我在這裡。');
        F.slowmo(0.5, 1200);
        await F.sig(mk, zt, '鳳凰浴火', { kill: true, knock: 90 });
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
      title: '山川之父破盒戰真佛', era: '天宇魔空 結尾', bg: 'temple', music: 'story', battle: 'ep13',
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
        await F.sig(zf, sc, '四德聖珠', { knock: 40 });
        await F.sig(sc, zf, '黑淵秘錄', { guard: true });
        await F.sig(zf, sc, '五葉蓮花', { knock: 30 });
        await F.sig(zf, null, '萬佛聖衣');
        await F.focus(R, 520, 0.35, 300);
        await F.say(sc, '佛珠護體？那我就連珠帶人，一起刺穿！');
        await F.sig(sc, zf, '滅佛鬼叉', { hit: false });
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
    /* 特別篇 ------------------------------------------------------------- */
    // 天宇論皇 第30集〈天宇時空大決戰〉結尾。四幕對應配樂的起、承、轉、合（assets/audio/lh1–lh4）。
    // 事件依使用者提供的劇情：四皇齊聚等待最後試煉、紅雲喪子暴走殺向真佛、真佛被揭穿是魔空所扮、
    // 假地皇是長城臥底、天皇壓軸出山一掌逼退魔空。試煉的形式與對白為本片所寫。
    {
      title: '天宇時空大決戰', era: '天宇論皇 第30集 結尾', card: '特別篇', bg: 'hall', bgs: ['road'],
      music: 'story', battle: 'lh2', tracks: ['lh1', 'lh2', 'lh3', 'lh4'],
      cast: ['ljs', 'sgcx', 'zf', 'mk', 'xjl', 'guh', 'linh', 'dih', 'skwh', 'tianh'],
      after: '天皇出世，一掌逼退魔空。\n天宇正道與時空長城全面開戰——故事，接到下一部《天宇魔空》。',
      async run(F) {
        const STAR = 800, fy = F.fy;
        const star = { x: STAR, y: fy - 150 };
        const zf = F.actor('zf', 1060, { face: -1, color: '#fff0c0' });
        const mk = F.actor('mk', 1060, { face: -1, color: '#ff9ae0', hidden: true });
        const xj = F.actor('xjl', -80, { face: 1, color: '#ffe060', name: '數理命皇・香九齡' });
        const gu = F.actor('guh', -80, { face: 1, color: '#a8d8a0', name: '八世古皇・殷無邪' });
        const li = F.actor('linh', -80, { face: 1, color: '#70e070', name: '鱗皇・孤獨毒' });
        const di = F.actor('dih', -80, { face: 1, color: '#c8c0b0', name: '太陰地皇' });
        const hy = F.actor('ljs', -80, { face: 1, color: '#ff6050', name: '紅雲驕子・兩卷書', hidden: true });
        const sg = F.actor('sgcx', -80, { face: 1, color: '#a0d0ff', name: '上官殘心', hidden: true });
        const hu = F.actor('skwh', 1500, { face: -1, color: '#ff9040', hidden: true });
        const th = F.actor('tianh', STAR, { face: -1, color: '#ffe8a0', name: '中嶽天皇', hidden: true });
        const emperors = [xj, gu, li, di];

        /* ======================= 起 ======================= */
        F.music('lh1', 0.32, 2500);
        F.caption('天宇　真佛殿　夜空不滅之星下', 3200);
        await F.focus(STAR, 160, 0.3, 0);
        await F.wait(1200);
        await F.narrate('天宇論皇，走到了最後一夜。');
        await F.focus(STAR, 300, 0.15, 2600);
        await F.narrate('夜空不滅之星高懸殿頂。它將歸屬五皇之中，通過最後試煉的那一人。');
        await F.focus(300, 380, 0.1, 3000);
        await F.narrate('五嶽五皇，皆由天宇精神領袖真佛冊封。');
        await F.focus(1080, 380, 0.1, 3600);
        await F.narrate('東嶽八世古皇，西嶽數理命皇，北嶽鱗皇，南嶽太陰地皇——還有五皇之首，中嶽天皇。');
        await F.focus(zf.x, 520, 0.35, 1200);
        await F.say(zf, '時辰到了。');

        await F.focus(C, 420, 0.05, 800);
        await xj.walk(700, 2600);
        await F.say(xj, '西嶽數理命皇香九齡，奉召。');
        await gu.walk(590, 2300);
        await F.say(gu, '東嶽古皇朝殷無邪，到。');
        await li.walk(480, 2000);
        await F.say(li, '北嶽孤獨毒。要試就快，我沒那個耐性。');
        await di.walk(370, 2600);
        await F.say(di, '南……南嶽太陰地皇，到。');
        await F.focus(di.x, 520, 0.35, 600);
        await F.narrate('沒有人留意——這位地皇今夜話特別少，眼神也總往真佛那裡飄。');

        await F.focus(zf.x - 120, 500, 0.25, 700);
        await F.say(zf, '四皇已至。唯獨中嶽，仍不見人影。');
        await F.say(xj, '天皇隱居多年，不問世事。就算三顧茅廬，也未必請得動他。');
        await F.say(li, '不來最好。不滅之星，少一個人搶。');
        await F.say(gu, '鱗皇慎言。星落誰家，自有天定，輪不到你我來說。');
        await F.say(li, '天定？我孤獨毒這輩子，從來不信天。');
        li.faceTo(gu); gu.faceTo(li);
        await F.two(li, gu, 0.3, 500);
        await F.say(gu, '不信天，也該信規矩。北嶽創毒蛇門，行事卻越來越不像五皇。');
        await F.say(li, '古皇朝守了八代規矩，守出了什麼？一座老廟罷了。');
        const gl = F.aura(li, 0x60e070, 0.8), gg = F.aura(gu, 0x80ff9a, 0.8);
        F.shake(500, 0.004);
        await F.wait(900);
        await F.focus(xj.x, 500, 0.3, 400);
        await F.say(xj, '兩位！真佛面前，不得放肆。');
        gl(); gg();
        li.face(-1); gu.face(-1);
        await F.focus(zf.x - 100, 500, 0.3, 500);
        await F.say(zf, '無妨。爭，是好事。');
        await F.say(zf, '天信不信你，今夜便知。');
        await F.say(zf, '最後一道試煉：各展絕學，擊向不滅星光。星光為誰而亮，誰便是五皇之首。');

        await F.wide(700);
        const col = F.pillar(STAR, 0xe0e8ff, 1400, 1.2);
        await F.wait(900);
        await F.focus(li.x + 120, 480, 0.2, 500);
        await F.say(li, '我先來！');
        await F.sig(li, star, '傳功黑蟒');
        await F.focus(gu.x + 120, 480, 0.2, 500);
        await F.say(gu, '古皇朝，請。');
        await F.sig(gu, star, '吸元石磨');
        await F.focus(xj.x + 100, 480, 0.2, 500);
        await F.say(xj, '命盤所示，此星……難解。');
        await F.sig(xj, star, '梵天命盤');
        await F.sig(xj, star, '召皇令', { quiet: false });
        await F.focus(STAR, 300, 0.25, 700);
        F.flash(0xe0e8ff, 0.35);
        await F.narrate('星光閃了一閃——卻沒有落向任何一人。');
        await F.focus(di.x + 80, 520, 0.3, 500);
        await F.say(di, '我、我就……不獻醜了。');
        await F.say(zf, '地皇不必勉強。');
        await F.say(li, '真佛對他倒是客氣。');
        await F.focus(zf.x - 100, 500, 0.25, 500);
        await F.say(zf, '星光未定。看來，還缺一個人。');
        await col;
        // a hint: for a breath, the Buddha's shadow is not a Buddha's
        await F.focus(zf.x, 470, 0.5, 1400);
        zf.s.setTint(0xff90e0);
        F.flash(0xff60c0, 0.12, 200);
        await F.wait(250);
        zf.s.clearTint();
        await F.narrate('真佛閉目不語。燭影晃動之間，他的影子，似乎不太像佛。');
        await F.focus(STAR, 260, 0.2, 4000);
        await F.musicUntil(166);

        // a cry from far away
        F.shake(900, 0.008);
        await F.dim(0.25, 600);
        await F.say('遠方', '真——佛——！');
        await F.dim(0, 400);
        await F.say(xj, '這聲音……是紅雲！');

        /* ======================= 承 ======================= */
        let stele = [];
        await F.cut('road', async () => {
          emperors.forEach((e) => e.hide()); zf.hide();
          F.music('lh2', 0.38, 1500);
          const sx = 880;
          stele = [
            F.world(F.add.rectangle(sx, fy - 70, 64, 140, 0x5a5660).setDepth(8).setStrokeStyle(4, 0x2a2830)),
            F.world(F.add.text(sx, fy - 72, '愛\n子\n上\n官\n殘\n心\n之\n墓', { fontFamily: '"LXGW WenKai TC", serif', fontSize: '15px', color: '#e8e0d0', align: 'center', lineSpacing: -3 }).setOrigin(0.5).setDepth(8)),
          ];
          hy.place(700).face(1).show();
        });
        F.caption('同一夜　上官殘心墓前', 3000);
        await F.focus(780, 520, 0.3, 1200);
        await F.narrate('數日前，怒雨飛龍上官殘心應死劫而亡。');
        await F.narrate('他是兩卷書的獨子，自小沒有父親在身邊，由地不老養大，拜在命皇門下。');
        await F.narrate('扶靈一戰，他以一敵二：毒咒頭顱身首異處，織網人重傷敗走。');
        sg.place(980).face(-1).show(); sg.s.setAlpha(0); sg.shadow.setAlpha(0);
        await F.tween({ targets: sg.s, alpha: 0.5, duration: 900 });
        await F.sig(sg, { x: 1300, y: fy - 120 }, '殘心一劍', { quiet: true });
        await F.sig(sg, { x: 1300, y: fy - 120 }, '怒雨飛龍', { quiet: true });
        await F.tween({ targets: sg.s, alpha: 0, duration: 900 });
        sg.hide();
        await F.narrate('那樣的少年，終究沒有躲過天命裡的一劫。');
        hy.anim('hurt', true);
        await F.say(hy, '殘心……爹來了。爹來晚了。');
        await F.say(hy, '你小時候，爹不在。你長大了，爹還是不在。');
        await F.say(hy, '爹欠你的，一句都還沒還……');
        // a memory of the son
        sg.place(1020).face(-1).show(); sg.s.setAlpha(0); sg.shadow.setAlpha(0);
        await F.tween({ targets: sg.s, alpha: 0.55, duration: 1400 });
        await F.say(sg, '爹……不要難過。');
        await F.say(hy, '殘心！');
        hy.idle();
        await F.tween({ targets: sg.s, alpha: 0, duration: 1200 });
        sg.hide();
        await F.wait(600);
        await F.narrate('悲痛之下，兩卷書的純陽之體已破。真氣逆走，心神大亂。');
        const red = F.aura(hy, 0xff2020, 1);
        F.shake(700, 0.006);
        await F.focus(hy.x, 500, 0.4, 500);
        await F.say(hy, '應劫而亡？天命如此？');
        await F.say(hy, '是誰定的劫？是誰定的命？');
        F.shake(900, 0.01);
        await F.say(hy, '真佛！你冊封三聖五皇，你掌天宇天命——');
        await F.sig(hy, { x: 800, y: fy - 120 }, '紅雲泣血');
        F.slowmo(0.4, 900);
        await F.say(hy, '天理何在？！真佛——死來！');
        await hy.dash(1500, 500, 0xff3020);
        red();

        await F.cut('hall', async () => {
          stele.forEach((o) => o.destroy());
          zf.place(1080).face(-1).show();
          [[di, 960], [xj, 860], [gu, 760], [li, 660]].forEach(([e, x]) => e.place(x).face(-1).show());
          hy.place(-80).face(1);
        });
        await F.focus(C, 420, 0.05, 0);
        const red2 = F.aura(hy, 0xff2020, 1.1);
        await hy.walk(380, 1600);
        F.shake(500, 0.008);
        await F.focus(hy.x + 80, 520, 0.35, 400);
        await F.say(hy, '真佛！出來受死！');
        await F.focus(li.x, 500, 0.3, 400);
        await F.say(li, '兩卷書？你瘋了！');
        await F.say(gu, '紅雲，你純陽已破。再動真氣，必死無疑！');
        await F.say(hy, '死？我兒都死了，我還怕死？讓開！');

        // 鱗皇
        await F.say(li, '想過去，先過北嶽！');
        await F.two(hy, li, 0.25, 500);
        await F.sig(li, hy, '傳功黑蟒', { guard: true });
        await F.focus(li.x, 500, 0.35, 300);
        await F.say(li, '擋得住黑蟒？再來！');
        await hitWith(F, li, hy, { color: 0x60e070, guard: true });
        await hitWith(F, hy, li, { color: 0xff4030, knock: 40 });
        await F.say(hy, '滾開！');
        await F.sig(hy, li, '萬道紅雲', { knock: 70 });
        await li.die(40);
        // 古皇
        await gu.walk(560, 700);
        await F.say(gu, '得罪了！');
        await F.sig(gu, hy, '吸元石磨', { knock: 20 });
        await F.focus(hy.x, 500, 0.35, 300);
        await F.say(hy, '困得住我嗎！');
        await F.sig(hy, gu, '純陽化體');
        await F.sig(hy, gu, '紅傘開殺', { knock: 80 });
        await gu.die(40);
        // 命皇
        await xj.walk(600, 800);
        await F.focus((hy.x + xj.x) / 2, 500, 0.3, 500);
        await F.say(xj, '紅雲！殘心是我的徒兒，他走了，我也心痛！');
        await F.say(hy, '心痛？你算得出天命，卻救不了他！');
        await F.say(xj, '……');
        await F.sig(xj, hy, '召皇令', { guard: true });
        await F.sig(hy, xj, '紅雲一氣', { knock: 60 });
        await F.say(xj, '我……下不了手。');
        await xj.die(30);
        // 地皇
        await F.focus(di.x, 500, 0.35, 400);
        await F.say(di, '別、別過來！');
        await di.walk(1180, 900);
        // the three rise together
        li.revive(); gu.revive(); xj.revive();
        [li, gu, xj].forEach((e) => e.face(-1));
        await F.wide(500);
        await F.say(gu, '三皇聯手，攔住他！');
        await F.say(xj, '紅雲，再走一步，你就回不了頭了！');
        await F.focus(hy.x, 500, 0.4, 400);
        await F.say(hy, '回頭？我兒在墳裡，叫我回哪裡去！');
        const blaze = F.aura(hy, 0xff4020, 1.6);
        F.shake(1800, 0.008);
        await F.focus(hy.x, 470, 0.5, 2500);
        await F.musicUntil(186);
        F.slowmo(0.35, 1400);
        await F.say(hy, '一氣——');
        await F.sig(hy, xj, '一氣破五嶽', { quiet: false, knock: 30 });
        F.flash(0xff5030, 0.6);
        F.shake(900, 0.014);
        await Promise.all([li.die(90), gu.die(90), xj.die(90)]);
        blaze();
        await F.wait(500);
        red2();

        /* ======================= 轉 ======================= */
        await F.focus(zf.x - 160, 500, 0.3, 900);
        await F.say(zf, '紅雲，你入魔了。');
        await F.say(hy, '入魔？是天宇逼我入魔！');
        const red3 = F.aura(hy, 0xff2020, 1.3);
        await F.say(hy, '真佛，死來！');
        F.music('lh2', 0.0, 2500);
        hy.faceTo(zf); zf.faceTo(hy);
        await hy.dash(zf.x - 300, 260, 0xff3020);
        await F.narrate('真佛被逼出掌。');
        await lock(F, hy, zf, 0xffd0a0);
        F.music('lh3', 0.42, 600);
        F.flash(0xffffff, 1, 500);
        F.shake(1600, 0.02);
        F.slowmo(0.15, 1600);
        await F.wait(700);
        red3();
        await F.dim(0.55, 500);
        await F.say(hy, '這掌力……不對！');
        // the disguise shatters
        F.burst(zf.chest.x, zf.chest.y, 0xff80ff, 2.2);
        F.flash(0xff80e0, 0.9, 400);
        mk.place(zf.x).face(-1).show();
        zf.hide();
        await F.dim(0, 600);
        await hy.hit(60);
        await F.focus(mk.x, 500, 0.4, 600);
        await F.say(mk, '哈……哈哈哈哈哈！');
        await F.say(hy, '你……你不是真佛！');
        await F.say(mk, '真佛？那個老和尚，早就被本座關起來了。');
        await F.say(mk, '這些日子坐在這座殿上，冊封你們、考驗你們的——是我。');
        await F.say(mk, '時空長城之主，魔空！');
        await F.wide(600);
        xj.revive(); li.revive(); gu.revive();
        await F.say(xj, '魔空！那這場試煉、不滅之星……全是你的局！');
        await F.say(mk, '五皇相爭，正道自亂。本座只要坐著看就好。');
        await F.say(mk, '可惜，被一個喪子的瘋子攪了。');
        await F.say(hy, '殘心之死……也是你的局？');
        await F.say(mk, '天命要他死，本座只是沒攔著。');
        await F.say(hy, '魔空——！！');
        await F.say(xj, '紅雲，冷靜！他就是要你失了心神！');
        await di.walk(mk.x + 100, 900); di.face(-1);
        await F.focus(di.x, 500, 0.35, 400);
        await F.say(di, '城主，屬下這齣戲，演得可好？');
        await F.say(li, '你……你不是地皇？');
        await F.narrate('四皇之中的「地皇」，竟是時空長城派來的臥底。');
        await F.say(mk, '時空長城，聽令！');
        hu.show();
        await hu.walk(1180, 1200);
        await F.wide(500);
        await F.narrate('同一時刻，長城大軍分頭出擊：獵殺龍族，圍攻三龍。');
        await F.narrate('八世古皇的古皇朝，也陷入與六手魔像的大戰。天宇各地，烽火四起。');
        await F.say(gu, '古皇朝告急……諸位，保重！');
        await gu.walk(-120, 1800);
        gu.hide();

        // the rout
        await F.say(li, '我北嶽可不是任人宰割！');
        await F.sig(li, hu, '傳功黑蟒', { knock: 30 });
        await F.sig(hu, li, '五虎撲殺', { knock: 70 });
        await li.die(50);
        await F.focus(xj.x, 500, 0.3, 400);
        await F.say(xj, '命盤啊命盤，今夜你算出的，竟是天宇的劫數……');
        await F.sig(xj, mk, '梵天命盤', { guard: true });
        await F.sig(mk, xj, '白骨鳥', { knock: 60 });
        await xj.die(50);
        await F.focus(hy.x, 500, 0.3, 400);
        await F.say(hy, '魔空——！');
        await F.sig(hy, mk, '萬道紅雲', { pass: true });
        await F.focus(mk.x, 500, 0.35, 300);
        await F.say(mk, '打中了嗎？');
        await F.say(hy, '天書——');
        await F.sig(hy, mk, '天書・翻頁', { pass: true });
        await F.sig(hy, mk, '純陽化體', { pass: true });
        await F.focus(mk.x, 500, 0.35, 300);
        await F.say(mk, '純陽已破，還使得出幾分？');
        await F.sig(mk, hy, '萬幻魔體', { knock: 40, quiet: false });
        F.slowmo(0.4, 1200);
        await F.sig(mk, hy, '鳳凰浴火', { kill: true, knock: 110 });
        await F.wait(700);
        await F.focus(hy.x, 540, 0.4, 700);
        await F.say(hy, '殘心……爹……報不了仇了……');
        await mk.walk(hy.x + 160, 1400);
        await F.focus((hy.x + mk.x) / 2, 520, 0.35, 600);
        await F.say(mk, '紅雲驕子，天宇的主角？');
        await F.say(mk, '今夜，就是你的結局。');
        const doom = F.aura(mk, 0xff40c0, 1.6);
        await F.dim(0.6, 1500);
        await F.focus(STAR, 260, 0.15, 3000);
        await F.narrate('三皇倒地，古皇遠去，紅雲力竭。');
        await F.narrate('天宇正道，群龍無首。');
        await F.focus(mk.x, 480, 0.45, 1500);
        await F.musicUntil(190);
        F.music('lh3', 0.08, 2500);
        F.slowmo(0.3, 1500);
        await mk.strike('m1', 0.4);

        /* ======================= 合 ======================= */
        F.music('lh4', 0.55, 400);
        await F.say('？？？', '魔空。');
        doom();
        await F.dim(0, 300);
        await F.say(mk, '……誰？');
        await F.focus(STAR, 200, 0.3, 900);
        F.flash(0xfff0c0, 0.6);
        const beam = F.pillar(STAR, 0xffe8a0, 1800, 1.6);
        await F.wait(700);
        th.place(hy.x + 80).face(1);
        await th.appear(900);
        await F.focus(th.x, 500, 0.35, 500);
        await F.sig(th, mk, '穿山指', { knock: 100 });
        await beam;
        await F.move('中嶽天皇', '#ffe8a0', 300);
        await F.narrate('五皇之首，人稱「不敗」——中嶽天皇。');
        await F.narrate('缺席了整個論皇的這位隱士，終於在最後一刻出山。');
        th.face(-1);
        await F.focus((th.x + hy.x) / 2, 520, 0.4, 600);
        hy.revive(); hy.anim('hurt', true);
        await F.say(th, '兩卷書。令郎的事，我聽說了。');
        await F.say(th, '真佛三顧茅廬，我沒有出山。殘心以命應劫，我不能再不出山。');
        await F.say(hy, '天皇……');
        await F.say(th, '起來。天宇，還需要紅雲。');
        hy.idle();
        th.faceTo(mk);
        await F.focus(mk.x, 500, 0.35, 500);
        await F.say(mk, '天皇？躲了這麼多年的隱士，也敢管時空長城的事？');
        await F.focus(th.x, 500, 0.35, 400);
        await F.say(th, '隱士隱的是名，不是道。');
        await F.say(th, '魔空——放了真佛，退出天宇。');
        await F.say(mk, '憑你？');

        // the final battle
        await F.wide(400);
        const gold = F.aura(th, 0xffe080, 1.3);
        await F.sig(mk, th, '白骨鳥', { guard: true });
        await F.sig(hu, th, '五虎撲殺', { guard: true });
        await hitWith(F, th, hu, { color: 0xffe080, knock: 140 });
        await hu.die(60);
        await F.focus(di.x, 500, 0.35, 300);
        await F.say(di, '這、這不是我演得了的戲！');
        await di.walk(1500, 900);
        await F.wide(400);
        await F.sig(mk, th, '萬幻魔體', { guard: true });
        await F.focus(th.x, 500, 0.4, 300);
        await F.say(th, '幻影再多，真身只有一個。');
        await F.sig(th, mk, '穿山指', { knock: 60 });
        // 紅雲 rises to fight beside him
        await F.focus(hy.x, 500, 0.4, 400);
        await F.say(hy, '天皇，這一仗……算我一份！');
        await F.say(th, '好。');
        await F.wide(400);
        await F.sig(hy, mk, '紅雲一氣', { knock: 30 });
        await F.sig(th, mk, '穿山指', { knock: 40 });
        await F.sig(mk, hy, '白骨鳥', { knock: 40 });
        await hitWith(F, th, mk, { color: 0xffe080, knock: 50 });
        await hitWith(F, mk, th, { color: 0xff80ff, guard: true });
        await F.focus(mk.x, 500, 0.4, 300);
        await F.say(mk, '不可能……本座的萬幻魔體，竟被一個隱士看穿！');
        await F.say(th, '我隱居多年，看的就是人心。你的心，太吵了。');
        await F.focus(mk.x, 500, 0.4, 300);
        await F.say(mk, '可惡——鳳凰浴火！');
        F.slowmo(0.4, 1000);
        await F.sig(mk, th, '鳳凰浴火', { guard: true, quiet: true });
        await F.focus(th.x, 480, 0.45, 1500);
        await F.musicUntil(176);
        await lock(F, th, mk, 0xffe080);
        await F.focus((th.x + mk.x) / 2, 480, 0.45, 300);
        await F.say(th, '退下。');
        // one palm
        F.slowmo(0.2, 1400);
        await th.strike('m2', 0.5);
        await F.beam(th, mk, 0xffe080, { ms: 900, width: 2.2, hit: false });
        F.flash(0xffffff, 1, 600);
        F.shake(2000, 0.025);
        F.burst(mk.chest.x, mk.chest.y, 0xffe080, 2.6);
        await mk.hit(240);
        gold();
        await F.wait(600);
        // the star answers
        await F.focus(STAR, 180, 0.3, 900);
        const shine = F.pillar(STAR, 0xffffff, 2400, 2);
        await F.narrate('夜空不滅之星，在這一刻亮了。');
        await shine;
        await F.focus(mk.x, 500, 0.4, 600);
        await F.say(mk, '好……好一個不敗天皇。');
        await F.say(mk, '今夜，算你們運氣。記住——');
        await F.say(mk, '時空長城與天宇，不死不休！');
        F.burst(mk.chest.x, mk.chest.y, 0xff80ff, 1.6);
        await Promise.all([mk.fade(900), hu.fade(900)]);
        mk.hide(); hu.hide();

        // after
        li.revive(); xj.revive();
        await F.wide(800);
        await F.say(li, '……孤獨毒這輩子不服人。今夜，服了。');
        await F.say(xj, '天皇，真佛他——');
        await F.say(th, '真佛被囚，我們去救。天宇的仗，現在才開始。');
        await F.focus(hy.x, 520, 0.4, 700);
        await F.say(hy, '殘心……你看見了嗎……');
        await F.focus(STAR, 300, 0.1, 2400);
        await F.narrate('天皇出世，一掌逼退魔空。');
        await F.narrate('天宇正道與時空長城的全面大戰，就此拉開序幕。');
        await F.narrate('下一部——《天宇魔空》。');
        await F.musicUntil(224);
      },
    },
    /* 重現篇 ------------------------------------------------------------- */
    // 依 video/Example.mp4（天宇論皇 第30集 結尾＋下集預告，275.6 秒）逐句重現：同樣的長度、同樣的台詞與出現時間，
    // 無配音，只有字幕。畫面以本專案的角色與特效重新演出；配樂 ex1–ex4 依原片四段的情緒與起伏重新生成，不取用原片音樂。
    // 原片沒有標出說話的人：只有台詞本身說明了是誰（自稱、被點名），或畫面明白的地方，字幕才掛名字。
    // 片中出現但角色庫裡沒有的人物（右智修者、三老、黑心陀、幽浮夜影、半龍黑蟒、淚狼）不另造造型，以光影代之。
    {
      title: '論皇終章・字幕重現', era: '天宇論皇 第30集 結尾', card: '重現篇', bg: 'hall',
      bgs: ['prophecy', 'waste', 'road', 'bamboo', 'fire'],
      music: 'story', battle: 'ex2', tracks: ['ex1', 'ex2', 'ex3', 'ex4'], timed: 275.6,
      cast: ['xjl', 'guh', 'linh', 'dih', 'ljs', 'zf', 'mk', 'tianh', 'skwh', 'ytl', 'yjr', 'lzz', 'asq'],
      cueColors: { '八世古皇': '#a8d8a0', '兩卷書': '#ff6050', '真佛': '#ffe080', '三老': '#c0d0ff', '天皇': '#ffe8a0' },
      cues: [
        [16.0, 18.5, '右智修者，時刻到了'],
        [20.0, 23.0, '立天柱，開慧門'],
        [31.75, 34.0, '智慧之門已開'],
        [34.0, 36.5, '眾皇推出一人'],
        [36.5, 39.0, '取得不滅之星'],
        [39.5, 41.0, '歸我吧'],
        [41.25, 42.75, '你算什麼'],
        [42.75, 46.25, '八世古皇將是五皇之首', '八世古皇'],
        [46.25, 49.25, '由我領導最為適合'],
        [49.5, 51.0, '孤獨毒'],
        [51.0, 53.25, '今天絕對叫你們稱臣'],
        [58.0, 61.25, '我們三人也可以開始了', '三老'],
        [62.25, 64.75, '三老聯貫', '三老'],
        [70.5, 73.0, '天宇破了'],
        [74.25, 78.0, '天理何在，真佛死來', '兩卷書'],
        [81.75, 84.25, '是你兩卷書', '真佛'],
        [91.0, 93.75, '純陽雙層氣', '兩卷書'],
        [93.75, 95.75, '真佛在那裡', '兩卷書'],
        [95.75, 100.5, '真佛，哈……', '真佛'],
        [105.5, 109.5, '我就是天宇之主，真佛', '真佛'],
        [112.75, 114.5, '紅雲驕子', '兩卷書'],
        [114.5, 117.5, '誓將邪魔趕出天宇', '兩卷書'],
        [117.5, 122.0, '哈……慢了……', '真佛'],
        [122.0, 126.75, '我才是真正天地之主宰', '真佛'],
        [127.25, 130.75, '萬道紅雲，邪魔歸位', '兩卷書'],
        [150.5, 153.75, '龍族今天必須全軍覆沒'],
        [155.0, 157.5, '如是這樣，命也'],
        [164.0, 166.5, '天皇'],
        [192.75, 194.75, '天皇現身與時空城主會談', null],
        [194.75, 196.25, '談出什麼結果嗎', null],
        [196.5, 201.0, '黑心陀、幽浮夜影|各會採取什麼行動呢', null],
        [201.75, 203.0, '龍族面對殺星五虎', null],
        [203.0, 206.0, '能安然回歸九色彩天嗎', null],
        [207.0, 208.0, '一條龍之死', null],
        [208.0, 211.0, '會帶來冤仇的延續嗎', null],
        [212.0, 213.75, '半龍黑蟒對上淚狼脊椎刀', null],
        [213.75, 216.0, '是死類或者活類呢', null],
        [219.25, 221.0, '能擊破無竅之體嗎', null],
        [222.25, 224.25, '兩卷書所對假的真佛', null],
        [224.25, 226.75, '也是時空長城化體之一嗎', null],
        [227.0, 228.25, '那天宇真的聖者，真佛', null],
        [228.25, 230.0, '又在那裡呢', null],
        [231.75, 232.75, '眾皇之爭', null],
        [232.75, 235.0, '誰是最後的領導者', null],
        [235.25, 239.0, '三老連貫會測知三百年前|什麼驚人的密機嗎', null],
        [239.5, 241.25, '各位親愛的觀眾欲知分曉', null],
        [241.25, 243.0, '請拭目以待', null],
        [243.0, 245.25, '為您精心製作', null],
        [245.25, 248.25, '天宇系列下一部高潮好戲', null],
        [248.5, 252.0, '《天宇魔空》', null],
        [254.5, 256.0, '記得哦', null],
      ],
      async run(F) {
        const fy = F.fy;
        const at = (s) => F.at(s);
        const go = (p) => { p.catch(() => {}); };          // fire and forget, on the clock
        const xj = F.actor('xjl', 380, { face: 1 });
        const gu = F.actor('guh', 500, { face: 1 });
        const li = F.actor('linh', 880, { face: -1 });
        const di = F.actor('dih', 1000, { face: -1 });
        const hy = F.actor('ljs', 500, { face: 1, hidden: true });
        const zf = F.actor('zf', 900, { face: -1, hidden: true });
        const mk = F.actor('mk', 900, { face: -1, hidden: true });
        const th = F.actor('tianh', 480, { face: 1, hidden: true });
        const hu = F.actor('skwh', 1000, { face: -1, hidden: true });
        const yl = F.actor('ytl', 380, { face: 1, hidden: true });
        const yj = F.actor('yjr', 480, { face: 1, hidden: true });
        const lz = F.actor('lzz', 290, { face: 1, hidden: true });
        const aq = F.actor('asq', 900, { face: -1, hidden: true });
        const emperors = [xj, gu, li, di];
        const all = [xj, gu, li, di, hy, zf, mk, th, hu, yl, yj, lz, aq];
        const clear = () => all.forEach((a) => { a.revive(); a.hide(); a.s.clearTint(); a.s.setAlpha(1); a.shadow.setAlpha(1); });
        const sky = (x) => ({ x, y: fy - 330 });
        // the three elders: three lights on the ridge
        const elders = (xs) => xs.map((x, i) => F.pillar(x, [0xffe080, 0xd0e0ff, 0x80ffb0][i], 3200, 0.7));

        /* 0:00 – 1:12　智慧之門 ===================================== */
        F.music('ex1', 0.42, 1500);
        emperors.forEach((e) => e.s.setAlpha(0));
        await F.focus(688, 300, 0.1, 0);
        F.caption('天宇　智慧之門前', 4000);
        go(F.focus(688, 420, 0.0, 7000));
        await at(3);
        emperors.forEach((e, i) => F.time.delayedCall(i * 1400, () => go(F.tween({ targets: [e.s], alpha: 1, duration: 1200 }))));
        await at(9);
        go(F.focus(gu.x, 500, 0.6, 1500));
        await at(12);
        go(F.focus(li.x, 500, 0.6, 1500));
        await at(15.5);
        go(F.focus(688, 380, 0.05, 900));
        await at(20);
        F.shake(1200, 0.005);
        go(F.pillar(688, 0xa0c0ff, 3500, 1.6));
        await at(24);
        F.flash(0x80a0ff, 0.4, 600);
        await at(28);
        await F.dim(0.35, 800);
        await at(30.5);
        // the gate of wisdom opens
        const gate = F.world(F.add.rectangle(688, fy - 170, 10, 300, 0xa8d0ff, 0.85).setDepth(7).setBlendMode('ADD'));
        go(F.tween({ targets: gate, width: 230, duration: 1600, ease: 'Cubic.Out' }));
        F.flash(0xc0e0ff, 0.5, 700);
        go(F.dim(0, 1200));
        await at(34);
        go(F.wide(1200));
        await at(37);
        const o1 = F.orb(688, 230, 0.8);
        await at(39.2);
        o1.gone();
        go(F.focus(li.x, 575, 0.7, 400));
        await at(41.1);
        go(F.focus(gu.x, 575, 0.7, 400));
        gu.anim('guard'); F.time.delayedCall(800, () => gu.idle());
        await at(46.1);
        go(F.focus(xj.x, 575, 0.7, 400));
        await at(49.3);
        go(F.focus(li.x, 575, 0.7, 400));
        await at(51);
        const al = F.aura(li, 0x60e070, 1);
        F.shake(600, 0.006);
        await at(53.3);
        go(F.wide(500));
        const ag = F.aura(gu, 0x80ff9a, 0.9), ax = F.aura(xj, 0xffe060, 0.9);
        await lock(F, li, gu, 0x80ff9a);
        await at(56.2);
        al(); ag(); ax();
        await F.cut('prophecy', async () => { clear(); gate.destroy(); });
        F.caption('同一時刻　山巔', 2400);
        await F.focus(688, 420, 0.05, 0);
        const e1 = elders([480, 688, 896]);
        await at(62);
        F.flash(0xffffff, 0.5, 400);
        go(F.pillar(688, 0xffffff, 2800, 2.2));
        await at(64.5);
        // the world turns inside out
        for (let i = 0; i < 6; i++) { F.flash([0xff40e0, 0xffe040, 0x40e0ff][i % 3], 0.7, 300); F.shake(300, 0.01); await F.wait(450); }
        await Promise.all(e1);
        await at(69.8);
        const o2 = F.orb(688, 300, 1);
        await at(71.2);
        F.music('ex2', 0.45, 1200);
        o2.gone(300);

        /* 1:12 – 2:17　紅雲與真佛 =================================== */
        await F.cut('waste', async () => { clear(); hy.place(560).face(1).show(); });
        await F.focus(hy.x, 575, 0.75, 0);
        const r1 = F.aura(hy, 0xff2020, 1.1);
        F.shake(800, 0.008);
        await at(77.5);
        go(F.focus(688, 420, 0.0, 800));
        go(F.sig(hy, sky(980), '紅雲泣血', { quiet: true }));
        await at(80.8);
        const o3 = F.orb(1110, 150, 0.6);
        await at(84.5);
        // smoke; he rises out of it
        F.burst(hy.x, fy - 80, 0xe0e0e0, 2.5);
        await F.dim(0.5, 600);
        await at(87.2);
        go(F.dim(0, 800));
        go(F.focus(hy.x, 575, 0.8, 800));
        await at(90.8);
        r1();
        F.flash(0xff4040, 0.5);
        const r2 = F.aura(hy, 0xff5030, 1.6);
        go(F.move('純陽雙層氣', '#ff8060'));
        await at(94);
        hy.face(-1); await F.wait(700); hy.face(1);
        await at(95.6);
        o3.gone(200);
        const o4 = F.orb(688, 330, 1.6);
        await at(98);
        o4.gone(500);
        const o5 = F.orb(1110, 150, 0.6);
        go(F.focus(688, 420, 0.0, 900));
        await at(101);
        await hy.dash(800, 400, 0xff3020);
        await F.wait(900);
        await hy.dash(440, 400, 0xff3020);
        await at(105.4);
        go(F.tween({ targets: o5.c, x: 900, y: 190, duration: 1500 }));
        await at(110.5);
        go(F.focus(hy.x, 575, 0.75, 600));
        await at(114.5);
        F.shake(900, 0.008);
        go(F.sig(hy, sky(900), '紅雲一氣', { quiet: true }));
        await at(117.4);
        go(F.tween({ targets: o5.c, x: 1150, y: 130, duration: 600 }));
        go(F.focus(688, 420, 0.0, 600));
        await at(120);
        go(hy.hit(50, 0xffe080));
        await at(122);
        go(F.tween({ targets: o5.c, scale: 1.1, duration: 2500 }));
        await at(127);
        r2();
        const r3 = F.aura(hy, 0xff2020, 2);
        go(F.focus(hy.x, 575, 0.75, 400));
        await at(128.3);
        go(F.sig(hy, sky(1100), '萬道紅雲', { knock: 0 }));
        await at(131.5);
        go(F.wide(500));
        F.flash(0xff2020, 0.7, 900);
        F.shake(1500, 0.012);
        await at(134);
        o5.gone(1200);
        r3();
        await at(135.6);

        /* 2:17 – 2:44　龍族遇伏 ===================================== */
        await F.cut('road', async () => { clear(); [[lz, 300], [yl, 420], [yj, 520]].forEach(([a, x]) => a.place(x - 300).face(1).show()); });
        F.music('ex3', 0.48, 800);
        F.caption('夜　林間小徑', 2400);
        go(F.focus(450, 470, 0.05, 0));
        go(lz.walk(330, 3000)); go(yl.walk(450, 3000)); await yj.walk(560, 3000);
        await at(142);
        hu.place(1500).face(-1).show();
        go(F.wide(600));
        await hu.dash(900, 300, 0xff9040);
        await at(144);
        go(F.sig(hu, yl, '五虎撲殺', { knock: 40 }));
        await at(147.2);
        go(hitWith(F, yl, hu, { color: 0xfff0a0, guard: true }));
        await at(150.2);
        go(F.focus(hu.x, 575, 0.75, 400));
        await at(154.6);
        go(F.two(yl, yj, 0.7, 500));
        await at(158);
        F.burst(560, fy - 100, 0xd8c8a0, 3);
        F.burst(800, fy - 80, 0xd8c8a0, 3);
        await F.dim(0.6, 800);
        await at(161);
        go(F.dim(0.2, 1500));
        th.place(1150).face(-1);
        await at(163.2);
        go(th.appear(900));
        go(F.focus(th.x - 80, 575, 0.75, 900));
        F.flash(0xfff0c0, 0.4);

        /* 2:46 – 3:12　天皇與時空城主 ================================ */
        await at(166.3);
        F.flash(0xff60e0, 0.8, 500);
        await F.cut('bamboo', async () => { clear(); th.place(520).face(1).show(); mk.place(900).face(-1).show(); F.dim(0, 10); });
        go(F.two(th, mk, 0.2, 0));
        await at(168.5); await F.vcard('你有意干涉', 1450);
        await at(170); await F.vcard('然也', 1950, { boxed: true });
        await at(172.5); await F.vcard('你鬥不過|時空長城', 1950);
        go(F.focus(mk.x, 575, 0.75, 0));
        await at(175); await F.vcard('一同現身再論', 1450, { boxed: true });
        await at(176.5); await F.vcard('憑什麼要吾現身', 1450);
        go(F.focus(th.x, 575, 0.75, 0));
        await at(179); await F.vcard('一代奇人天皇', 1950, { boxed: true });
        await at(181); await F.vcard('要求接納', 1450);
        go(F.wide(300));
        await at(182.6);
        const tg = F.aura(th, 0xffe080, 1.3);
        go(F.sig(mk, th, '白骨鳥', { guard: true }));
        await at(185.5);
        go(F.sig(th, mk, '穿山指', { knock: 60 }));
        await at(188.5);
        F.burst(mk.x, fy - 100, 0xffe080, 2.5);
        F.shake(800, 0.01);
        await at(190.2);
        tg();
        F.music('ex4', 0.5, 1200);

        /* 3:12 – 4:17　下集預告 ===================================== */
        go(F.two(th, mk, 0.45, 1200));
        await at(195.5);
        await F.cut('road', async () => { clear(); F.dim(0.45, 10); });
        go(F.focus(688, 400, 0.1, 0)); go(F.focus(900, 400, 0.15, 4000));
        await at(200.4);
        await F.cut(null, async () => {
          clear(); F.dim(0, 10);
          [[lz, 330], [yl, 450], [yj, 560]].forEach(([a, x]) => a.place(x).face(1).show()); hu.place(940).face(-1).show();
        });
        go(F.wide(0));
        await at(202.5);
        go(F.sig(hu, lz, '五虎撲殺', { guard: true }));
        await at(205.2);
        go(F.sig(yj, hu, '彩雲', { knock: 30 }));
        await at(207);
        go(F.focus(yl.x, 575, 0.8, 500));
        go(yl.die(60));
        await at(208.8);
        yj.anim('hurt', true);
        go(F.two(yl, yj, 0.7, 800));
        await at(210.7);
        await F.cut('fire', async () => { clear(); });
        go(F.focus(688, 430, 0.15, 0));
        await at(212.3);
        F.clash(620, fy - 140); F.slash({ x: 700, y: fy - 150 }, 1, 0x60e070); F.shake(300, 0.008);
        await at(213.6);
        F.clash(760, fy - 160); F.slash({ x: 680, y: fy - 140 }, -1, 0xd0d0e0); F.shake(300, 0.008);
        await at(215);
        F.clash(690, fy - 120); F.flash(0xffffff, 0.4);
        await at(217);
        await F.cut(null, async () => { clear(); aq.place(860).face(-1).show(); th.place(500).face(1).show(); });
        go(F.focus(aq.x, 575, 0.7, 0));
        await at(219);
        go(F.sig(aq, th, '無竅之體', { quiet: true }));
        await at(221.1);
        await F.cut('waste', async () => { clear(); hy.place(520).face(1).show(); zf.place(880).face(-1).show(); });
        go(F.two(hy, zf, 0.2, 0));
        await at(224.2);
        go(F.focus(zf.x, 575, 0.8, 600));
        zf.s.setTint(0xff90e0); F.flash(0xff60c0, 0.25, 300);
        await at(225.6);
        zf.s.clearTint();
        await at(226.7);
        go(F.dim(0.7, 600));
        const o6 = F.orb(688, 330, 1.3);
        await at(230.1);
        o6.gone(300);
        await F.cut('hall', async () => {
          clear(); F.dim(0, 10);
          [[xj, 380], [gu, 520]].forEach(([e, x]) => e.place(x).face(1).show());
          [[li, 860], [di, 1000]].forEach(([e, x]) => e.place(x).face(-1).show());
        });
        go(F.wide(0));
        const as = emperors.map((e, i) => F.aura(e, [0xffe060, 0x80ff9a, 0x60e070, 0xc8c0b0][i], 0.9));
        F.shake(900, 0.005);
        await at(234.2);
        as.forEach((s) => s());
        await F.cut('prophecy', async () => { clear(); });
        go(F.focus(688, 420, 0.05, 0));
        const e2 = elders([480, 688, 896]);
        await at(238.2);
        await F.cut('fire', async () => { clear(); th.place(400).face(1).show(); });
        go(F.focus(th.x, 470, 0.6, 0));
        go(th.walk(620, 4000)); go(F.focus(620, 470, 0.6, 4000));
        await at(243);
        await F.cut(null, async () => { clear(); mk.place(820).face(-1).show(); });
        go(F.focus(mk.x, 575, 0.7, 0));
        const am = F.aura(mk, 0xff40c0, 1.4);
        await at(245.5);
        go(F.sig(mk, sky(300), '萬幻魔體', { quiet: true }));
        await at(248.3);
        am();
        go(F.wide(600));
        th.place(420).face(1).show();
        go(F.move('天宇魔空', '#80ff60'));
        await at(251);
        go(F.sig(th, mk, '穿山指', { guard: true }));
        await at(254);
        go(F.sig(mk, th, '鳳凰浴火', { guard: true }));

        /* 4:17 – 4:35　《天宇魔空》 ================================= */
        await at(257.3);
        await F.bigTitle('天宇魔空');
        await at(259);
        go(F.focus(mk.x, 575, 0.8, 2500));
        await at(263);
        go(F.focus(th.x, 575, 0.8, 2500));
        await at(265.8);
        go(F.dim(0.7, 500));
        const o7 = F.orb(688, 300, 1.2);
        await at(268);
        o7.gone(400);
        go(F.dim(0, 600));
        go(F.wide(1500));
        await at(269.5);
        F.burst(688, fy - 120, 0xff6020, 3);
        F.shake(800, 0.008);
        await at(272.6);
        F.music('ex4', 0, 2600);
        const black = F.ui(F.add.rectangle(0, 0, 1376, 768, 0x000000, 0).setOrigin(0).setDepth(99));
        go(F.tween({ targets: black, fillAlpha: 1, duration: 2700 }));
        await Promise.all(e2);
      },
    },
    /* 番外 --------------------------------------------------------------- */
    // 天皇與魔空：先以幻影隔空論戰、互相嗆聲，再一同現身，正面對打一分半鐘（拳腳、走位、氣功、絕招）。
    // 接在重現篇「一同現身再論」之後的想像。魔空用鬼娃娃造型（mkd：鬼娃娃臉、五色頭髮）。對白為本片所寫；勝負不定，留給正片。
    {
      title: '天皇對魔空・幻影論戰', era: '天宇論皇 第30集 結尾之後（番外）', card: '番外', bg: 'bamboo',
      music: 'story', battle: 'tm', tracks: ['tm'],
      cast: ['tianh', 'mkd'],
      after: '幻影論戰，真身一戰，不分勝負。\n時空長城與天宇正道的大戰，才正要開始。',
      async run(F) {
        const fy = F.fy;
        const GOLD = 0xffe080, PINK = 0xff60d0;
        const th = F.actor('tianh', 470, { face: 1, color: '#ffe8a0', name: '中嶽天皇', hidden: true });
        const mk = F.actor('mkd', 906, { face: -1, color: '#ff9ae0', name: '時空城主・魔空', hidden: true });

        // a phantom: the figure three times life size, see-through, floating over the lake
        const ghost = (key, x, face, tint, name, color) => {
          const g = F.actor(key, x, { face, name, color, scale: 3, depth: -3, hidden: true });
          g.dead = true;                                   // no speaking bob: it floats on its own
          g.tint = tint;
          return g;
        };
        const raise = async (g) => {
          g.s.setVisible(true).setAlpha(0).setTint(g.tint).setBlendMode('ADD');
          g.s.y = fy - 190;
          F.pillar(g.x, g.tint, 900, 1.4);
          F.tweens.add({ targets: g.s, y: fy - 225, duration: 2200, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
          await F.tween({ targets: g.s, alpha: 0.45, duration: 1200 });
        };
        const gth = ghost('tianh', 360, 1, 0xffe8a0, '天皇（幻影）', '#ffe8a0');
        const gmk = ghost('mkd', 1016, -1, 0xff80e0, '魔空（幻影）', '#ff9ae0');
        const from = (g) => ({ chest: { x: g.x + g.dir * 70, y: fy - 480 }, dir: g.dir });
        // during the fight the camera frames both fighters: close when they are close, wider when apart
        let track = null;
        const follow = (on) => {
          if (track) { track.remove(); track = null; }
          if (!on) return;
          track = F.time.addEvent({ delay: 16, loop: true, callback: () => {
            const mid = (th.x + mk.x) / 2, d = Math.abs(th.x - mk.x);
            const z = Math.max(0.35, Math.min(1.1, 1376 / (d + 300) - 1));   // the pair, with a margin, fills the frame
            const ty = fy - 190 / (1 + z);                                     // feet just above the subtitle bar
            F.camX += (mid - 688 - F.camX) * 0.08;
            F.camY += (ty - 384 - F.camY) * 0.08;
            F.zoomExtra += (z - F.zoomExtra) * 0.07;
          } });
        };

        // a flurry: a closes in and lands n blows on b; the last one throws b back
        async function flurry(a, b, n, color, { knock = 80, guardAll = false } = {}) {
          a.faceTo(b); b.faceTo(a);
          await a.dash(b.x - a.dir * 92, 180, color);
          for (let i = 0; i < n; i++) {
            const last = i === n - 1;
            await a.strike(i % 3 === 2 ? 'm2' : 'attack', 0.45);
            if (guardAll || (!last && i % 2 === 1 && Math.random() < 0.4)) {
              b.anim('guard'); F.clash((a.x + b.x) / 2, b.chest.y);
            } else {
              F.slash(b, a.dir, color, last ? 2 : 1.2);
              F.burst(b.chest.x, b.chest.y, color, last ? 1.8 : 0.8);
              F.sfx('hit', 0.8);
              F.shake(last ? 360 : 120, last ? 0.016 : 0.007);
              if (last) await b.hit(knock, color);
              else { b.hit(16, color); a.place(a.x + a.dir * 16); }
            }
            await F.wait(last ? 0 : 90);
          }
        }
        // both rush in and pass through each other, trading a blow in the middle
        async function cross(color1, color2) {
          const x1 = th.x, x2 = mk.x, mid = (x1 + x2) / 2;
          th.faceTo(mk); mk.faceTo(th);
          await Promise.all([th.dash(x2, 260, color1), mk.dash(x1, 260, color2)]);
          F.clash(mid, th.chest.y); F.slash({ x: mid, y: th.chest.y }, 1, color1, 2.2); F.slash({ x: mid, y: th.chest.y - 30 }, -1, color2, 2.2);
          th.faceTo(mk); mk.faceTo(th);
          await F.wait(350);
        }
        // a beam struggle: both push a beam into the middle; the meeting point is shoved toward the loser
        async function struggle(win, lose, wc, lc) {
          win.faceTo(lose); lose.faceTo(win);
          win.anim('m1', true); lose.anim('m1', true);
          const y = win.chest.y;
          const p = { x: (win.x + lose.x) / 2 };
          const orb = F.world(F.add.image(p.x, y, 'glow').setScale(2.4).setBlendMode('ADD').setDepth(28));
          const lt = F.light(p.x, y, 420, 0xffffff, 2.6);
          const bw = F.world(F.add.image(win.chest.x, y, 'beam').setOrigin(0, 0.5).setTint(wc).setBlendMode('ADD').setDepth(26));
          const bl = F.world(F.add.image(lose.chest.x, y, 'beam').setOrigin(0, 0.5).setTint(lc).setBlendMode('ADD').setDepth(26));
          if (lose.x < win.x) bw.setFlipX(true).setOrigin(1, 0.5); else bl.setFlipX(true).setOrigin(1, 0.5);
          const draw = () => {
            bw.setScale(Math.abs(p.x - win.chest.x) / 64, 3.5 + Math.random()); bl.setScale(Math.abs(p.x - lose.chest.x) / 64, 3.5 + Math.random());
            orb.x = p.x; lt.x = p.x; orb.setScale(2.2 + Math.random() * 0.6);
          };
          const ev = F.time.addEvent({ delay: 30, loop: true, callback: draw });
          F.sfx('qi', 0.8);
          const quake = F.time.addEvent({ delay: 260, loop: true, callback: () => { F.shake(200, 0.006); F.burst(p.x, y, Math.random() < 0.5 ? wc : lc, 0.7); } });
          const sway = (dx, ms) => F.tween({ targets: p, x: p.x + dx, duration: ms, ease: 'Sine.InOut' });
          await sway(-(win.x - lose.x) * 0.12, 1300);
          await sway((win.x - lose.x) * 0.2, 1500);
          await sway(-(win.x - lose.x) * 0.25, 1700);
          await F.tween({ targets: p, x: lose.chest.x - win.dir * 40, duration: 700, ease: 'Cubic.In' });
          ev.remove(); quake.remove();
          [bw, bl, orb].forEach((o) => o.destroy()); F.lights.removeLight(lt);
          F.flash(0xffffff, 0.9, 500); F.shake(700, 0.02);
          F.burst(lose.chest.x, y, wc, 2.6);
          win.idle();
          await lose.hit(120, wc);
        }

        /* ===== 幻影論戰 ===== */
        F.music('tm', 0.5, 1500);
        F.caption('月夜　湖畔竹林', 3000);
        await F.focus(688, 300, 0, 0);
        await F.wait(1500);
        await F.narrate('「一同現身再論」——話雖如此，兩人誰也不肯先露真身。');
        await F.narrate('湖面之上，先到的，是兩道幻影。');
        await raise(gmk);
        await F.say(gmk, '天皇。隱居多年的老骨頭，也學人隔空傳影？');
        await raise(gth);
        await F.say(gth, '對付幻影，用幻影就夠了。');
        await F.say(gth, '你的真身，此刻怕是還縮在時空長城裡吧。');
        await F.say(gmk, '哈哈哈！本座萬幻魔體——處處是我，處處不是我。');
        await F.say(gmk, '你要找真身？找到天荒地老吧！');
        await F.say(gth, '處處是你，便處處可破。');
        await F.say(gmk, '口氣不小。真佛三顧茅廬請不動你，如今倒肯為兩卷書出頭？');
        await F.say(gth, '我不為誰出頭。天宇被你攪成這樣，我看不下去。');
        await F.say(gmk, '看不下去，就閉上眼睛，回你的深山養老。');
        await F.say(gth, '閉上眼，也聽得見你的心跳——亂得很。');
        await F.say(gmk, '激將法？對本座沒用！');
        // the phantoms test each other
        const ag = F.aura(gth, GOLD, 1.8), am = F.aura(gmk, PINK, 1.8);
        F.qi(from(gmk), from(gth), PINK, { count: 3, size: 1.6, arc: 60, hit: false });
        await F.qi(from(gth), from(gmk), GOLD, { count: 3, size: 1.6, arc: -60, hit: false });
        F.clash(688, fy - 480);
        await F.say(gth, '只有影子，打不出痛。');
        await F.say(gmk, '那你倒說說，你敢不敢現身一戰？');
        await F.say(gth, '我早就在等這一句。');
        await F.musicUntil(50);
        await F.focus(688, 320, 0.1, 800);
        await F.say(gmk, '好——');
        F.shake(1200, 0.008);
        await F.say(gth, '一同現身！');
        ag(); am();
        await F.musicUntil(54.5);

        /* ===== 現身 ===== */
        F.flash(0xffffff, 1, 700);
        [gth, gmk].forEach((g) => { F.burst(g.x, fy - 420, g.tint, 3); g.hide(); });
        F.pillar(th.x, GOLD, 1000, 1.3);
        await F.pillar(mk.x, PINK, 1000, 1.3);
        th.show(); mk.show();
        F.shake(600, 0.014);
        F.gust(1); F.gust(-1, 0xffc0e0);
        await F.wide(500);
        await F.focus(th.x, 575, 0.75, 500);
        await F.say(th, '中嶽天皇。');
        await F.focus(mk.x, 575, 0.75, 500);
        await F.say(mk, '時空城主，魔空。');
        await F.two(th, mk, 0.15, 600);
        const a1 = F.aura(th, GOLD, 1.2), a2 = F.aura(mk, PINK, 1.2);
        await F.wait(1200);
        a1(); a2();
        await F.say(th, '請。');
        await F.say(mk, '客氣什麼！');
        const fightStart = F.musicTime();

        /* ===== 對打 ===== */
        follow(true);
        // 1. first contact
        await lock(F, th, mk, 0xffe0c0);
        await F.wait(300);
        await Promise.all([th.dash(th.x - 120, 200, GOLD), mk.dash(mk.x + 120, 200, PINK)]);
        // 2. blow for blow
        await flurry(mk, th, 5, PINK, { knock: 70 });
        await F.say(th, '拳勁陰而不實。');
        await flurry(th, mk, 6, GOLD, { knock: 110 });
        await F.say(mk, '好拳！再來！');
        // 3. footwork: they cross, circle, cross again
        await cross(GOLD, PINK);
        await cross(GOLD, PINK);
        await mk.dash(th.x - 140 * th.dir, 220, PINK);       // around behind him
        mk.faceTo(th);
        await F.wait(150);
        th.faceTo(mk); th.anim('guard');
        F.clash((th.x + mk.x) / 2, th.chest.y);
        await hitWith(F, th, mk, { color: GOLD, knock: 90 });
        await cross(GOLD, PINK);
        await flurry(mk, th, 4, PINK, { guardAll: true });
        await hitWith(F, th, mk, { color: GOLD, knock: 100, dash: false });
        // 4. 氣功
        await F.say(mk, '近身討不了好，就看你接不接得住這個！');
        mk.faceTo(th); th.faceTo(mk);
        await mk.strike('m1', 0.5);
        th.anim('guard', true);
        await F.qi(mk, th, PINK, { count: 6, size: 1.2, arc: 90, hit: false });
        th.idle();
        await F.say(th, '還你。');
        await th.strike('m2', 0.5);
        await F.qi(th, mk, GOLD, { count: 1, size: 3, ms: 520, knock: 90 });
        await F.say(mk, '那就比比誰的真氣厚！');
        await struggle(th, mk, GOLD, PINK);
        await F.say(mk, '咳……有點意思。');
        // 5. 絕招
        await F.sig(mk, th, '白骨鳥', { guard: true });
        await F.sig(th, mk, '穿山指', { knock: 70 });
        await F.say(mk, '萬幻魔體——哪一個才是本座？');
        await F.sig(mk, th, '萬幻魔體', { guard: true });
        await F.dim(0.55, 400);
        await F.say(th, '……');
        await F.say(th, '心跳最亂的那一個。');
        await F.dim(0, 200);
        F.slowmo(0.4, 900);
        await F.sig(th, mk, '穿山指', { knock: 110 });
        await F.say(mk, '可惡——鳳凰浴火！');
        const fire = F.sig(mk, th, '鳳凰浴火', { hit: false });
        await F.wait(380);
        await th.strike('m1', 0.5);
        await fire;
        F.clash((th.x + mk.x) / 2, th.chest.y);
        F.flash(0xffe0c0, 0.8);
        F.slowmo(0.3, 900);
        await Promise.all([th.hit(60, PINK), mk.hit(60, GOLD)]);
        // 6. the last exchange, fill to the music's climax
        while (F.musicTime() < fightStart + 62) {
          await cross(GOLD, PINK);
          await flurry(th, mk, 3, GOLD, { knock: 70 });
          await flurry(mk, th, 3, PINK, { knock: 70 });
        }
        const b1 = F.aura(th, GOLD, 1.6), b2 = F.aura(mk, PINK, 1.6);
        F.shake(1400, 0.008);
        await F.wait(1400);
        await F.say(th, '這一指——');
        await F.say(mk, '這一掌——');
        await lock(F, th, mk, 0xffffff);
        F.flash(0xffffff, 1, 900);
        F.shake(1400, 0.024);
        F.slowmo(0.25, 1500);
        F.burst((th.x + mk.x) / 2, th.chest.y, GOLD, 3.2);
        F.burst((th.x + mk.x) / 2, th.chest.y, PINK, 3.2);
        b1(); b2();
        await Promise.all([th.hit(220, PINK), mk.hit(220, GOLD)]);
        await F.wait(900);

        follow(false);
        /* ===== 收場 ===== */
        await F.wide(800);
        await F.say(mk, '哈……哈哈哈！好一個天皇！');
        await F.say(mk, '今日，就當是見面禮。下一次，本座不會只用七成。');
        await F.focus(th.x, 575, 0.7, 500);
        await F.say(th, '下一次，我也不會只用一指。');
        await F.focus(mk.x, 575, 0.6, 500);
        mk.s.setTint(0xff80e0);
        F.burst(mk.chest.x, mk.chest.y, PINK, 2);
        await mk.fade(1400);
        mk.hide();
        await F.focus(th.x, 560, 0.5, 1200);
        await F.narrate('魔空化影而去。湖面，只剩月光。');
        await F.narrate('天皇與魔空的第一次交手——不分勝負。');
      },
    },
    /* 海派篇 ------------------------------------------------------------- */
    // 依 video/海派.mp4（海派浪子董爺夜訪十三墳墓，287 秒）逐句重現：同樣的台詞與出現時間，無配音，只有字幕。
    // 結尾加長到 305 秒：小弟變出兩副旗子插在地上，旗面由上而下顯出「笑盡」「天下」，董爺轉身說笑盡天下，再轉身領著小弟離去；一好漢一句「你有趴數」收場。
    // 角色：一好漢取自角色庫；海派浪子（修長的黑貂大衣、白圍巾、墨鏡：hplz5）、未亡人與便服的四色牌（黃牛仔、洪標、青面仔、白猴：hnz2 hb2 qmz2 bh2）為本片在 PixelLab 新做。
    // 配樂 hp1、hp2、hp3 依原片的氣氛重新生成（E 小調、約 92 BPM 的慵懶痞氣節奏），不取用原片音樂。
    // 原片沒有標出說話的人：只有台詞本身說明了是誰（自稱、被點名），或畫面明白的地方，字幕才掛名字。
    {
      title: '海派浪子・十三墳墓夜會', era: '天宇系列 海派浪子登場', card: '重現篇', bg: 'grave',
      music: 'story', battle: 'hp2', tracks: ['hp1', 'hp2', 'hp3'], timed: 305,
      cast: ['hplz5', 'yhh', 'wwr', 'hnz2', 'hb2', 'qmz2', 'bh2'],
      cueColors: { '董爺': '#ff8a70', '未亡人': '#d8c8ff', '一好漢': '#ffe070', '洪標': '#ff9a9a', '青面仔': '#90e0c0', '白猴': '#f0f0f0' },
      cues: [
        [26.75, 28.0, '朋友'],
        [28.0, 29.75, '你很無聊', '未亡人'],
        [30.25, 33.0, '原來人死就是這樣'],
        [33.0, 35.0, '你死也是這樣', '未亡人'],
        [35.75, 37.5, '對董爺這樣講話', '洪標'],
        [37.5, 39.5, '洪標', '董爺'],
        [39.5, 42.25, '小心嚇到這位姑娘', '董爺'],
        [42.25, 44.25, '是，董爺', '洪標'],
        [44.75, 46.5, '淑女佳人', '董爺'],
        [46.5, 49.75, '我的小弟冒犯之處', '董爺'],
        [49.75, 52.5, '多多海涵', '董爺'],
        [52.5, 54.25, '女流泯過鹹水', '未亡人'],
        [54.25, 57.25, '這種場面看多了', '未亡人'],
        [57.25, 60.25, '嗯！辣', '董爺'],
        [60.25, 63.0, '聽你的歌聲與你的人', '董爺'],
        [63.0, 65.0, '完全是二種不同的味道', '董爺'],
        [65.0, 66.5, '人不犯吾', '未亡人'],
        [66.5, 69.25, '吾不犯人', '未亡人'],
        [69.25, 71.25, '你出門四名保鑣', '未亡人'],
        [71.25, 73.0, '行情不差', '未亡人'],
        [73.0, 75.5, '也許我容易迷失', '董爺'],
        [75.5, 78.25, '需要人照顧', '董爺'],
        [78.25, 79.75, '墓塚荒地', '未亡人'],
        [79.75, 81.5, '來此動機何在', '未亡人'],
        [81.5, 85.25, '盼望一見號稱八大名人', '董爺'],
        [85.25, 89.0, '梅蘭菊竹劍扇筆掌', '董爺'],
        [89.0, 91.25, '其中的未亡人', '董爺'],
        [91.25, 93.5, '那你就慢慢等吧', '未亡人'],
        [95.5, 96.75, '董爺，這個女人'],
        [96.75, 98.5, '真是與眾不同'],
        [98.5, 100.75, '不管男女', '董爺'],
        [100.75, 103.75, '越不是個性的個性', '董爺'],
        [103.75, 107.25, '是我征服的對象', '董爺'],
        [109.5, 111.0, '七月時', '一好漢'],
        [111.0, 114.0, '好兄弟都出門了', '一好漢'],
        [115.0, 117.0, '嘿，站在那裡講話', '一好漢'],
        [117.0, 118.5, '我們就聽見了', '一好漢'],
        [118.5, 119.75, '兄弟', '一好漢'],
        [119.75, 121.5, '你有口臭', '一好漢'],
        [121.5, 123.75, '話不要講太多', '青面仔'],
        [123.75, 126.5, '話若講少手腳就要用多', '青面仔'],
        [139.0, 140.75, '青面', '董爺'],
        [140.75, 144.5, '換一個認識朋友的方式', '董爺'],
        [147.0, 148.75, '你的「虎仔」功夫不錯', '一好漢'],
        [148.75, 152.0, '請問大名怎樣稱呼', '一好漢'],
        [152.5, 155.0, '禮貌上應該先報上', '董爺'],
        [155.0, 156.75, '你的名字', '董爺'],
        [156.75, 159.75, '一生不流淚一好漢', '一好漢'],
        [159.75, 161.75, '十三墳墓的主角', '一好漢'],
        [161.75, 163.5, '刺耳嗎', '董爺'],
        [163.5, 168.75, '海派浪子董爺', '董爺'],
        [168.75, 171.75, '習慣大聲話', '董爺'],
        [171.75, 173.75, '海派浪子', '一好漢'],
        [173.75, 176.5, '有人叫我董爺', '董爺'],
        [176.5, 179.25, '有人叫我浪子', '董爺'],
        [179.25, 183.0, '你認為怎樣稱呼適當', '董爺'],
        [183.0, 185.25, '董爺可能比較難叫', '一好漢'],
        [185.25, 188.25, '浪子嗎，我馬馬虎虎', '一好漢'],
        [188.25, 190.0, '可以接受', '一好漢'],
        [190.0, 191.75, '浪子是你叫的嗎'],
        [191.75, 193.0, '「鬥陣的」', '一好漢'],
        [193.0, 195.5, '你的「虎仔」很刺喔', '一好漢'],
        [195.5, 198.5, '個人的姿勢不一樣', '董爺'],
        [198.5, 200.5, '不用計較', '董爺'],
        [200.5, 203.75, '來，我跟你介紹', '董爺'],
        [203.75, 207.25, '這四人是我貼心的小弟', '董爺'],
        [207.25, 208.75, '黃牛仔', '董爺'],
        [208.75, 211.25, '洪標', '董爺'],
        [211.25, 213.0, '青面仔', '董爺'],
        [213.0, 214.75, '白猴', '董爺'],
        [214.75, 218.75, '人稱黃洪青白四色牌', '董爺'],
        [218.75, 221.5, '「鰻味」很重', '一好漢'],
        [221.5, 223.75, '有七逃的本錢', '一好漢'],
        [223.75, 225.5, '一好漢', '董爺'],
        [225.5, 227.5, '方才那位姑娘', '董爺'],
        [227.5, 230.5, '你好像非常關心', '董爺'],
        [230.5, 232.75, '連你也看得出來', '一好漢'],
        [232.75, 236.25, '這是我認識|很久的「一六仔」', '一好漢'],
        [236.25, 241.0, '可惜缺少快樂的風采', '一好漢'],
        [241.0, 244.75, '這種地方氣氛不同', '董爺'],
        [244.75, 246.5, '怎樣', '一好漢'],
        [246.5, 249.75, '你是不是很久|沒看過女人了', '一好漢'],
        [249.75, 253.25, '女人有很多欣賞的角度', '董爺'],
        [253.25, 257.25, '「稜稜角角」角角會傷人', '董爺'],
        [257.25, 261.5, '我海派浪子出現江湖', '董爺'],
        [261.5, 265.75, '所尋求是刺激二字', '董爺'],
        [265.75, 267.75, '一好漢', '董爺'],
        [267.75, 272.0, '你的十三墳墓|行情提高了', '董爺'],
        [272.0, 274.75, '不滿意免錢', '一好漢'],
        [275.0, 277.75, '這就是我的興趣', '董爺'],
        [286.4, 290.4, '哈……笑盡天下', '董爺'],
        [297.0, 300.6, '嗯……兄弟，你有趴數', '一好漢'],
      ],
      async run(F) {
        const fy = F.fy;
        const at = (s) => F.at(s);
        const go = (p) => { p.catch(() => {}); };          // fire and forget, on the clock
        const hp = F.actor('hplz5', -120, { face: 1, color: '#ff8a70', name: '董爺' });
        const hn = F.actor('hnz2', -200, { face: 1, name: '黃牛仔' });
        const hb = F.actor('hb2', -280, { face: 1, name: '洪標' });
        const qm = F.actor('qmz2', -360, { face: 1, name: '青面仔' });
        const bh = F.actor('bh2', -440, { face: 1, name: '白猴' });
        const ww = F.actor('wwr', 1010, { face: -1, name: '未亡人' });
        const yh = F.actor('yhh', 1150, { face: -1, color: '#ffe070', hidden: true });
        const guards = [hn, hb, qm, bh];
        const who = { '董爺': hp, '未亡人': ww, '一好漢': yh, '洪標': hb, '青面仔': qm, '白猴': bh };
        const cam = (a, z = 0.7, ms = 450) => go(F.focus(a.x, 575, z, ms));
        // the camera follows whoever speaks, unless a scene below takes it over
        let follow = true;
        go((async () => {
          for (const [from, , , name] of F.def.cues) {
            await at(from);
            if (follow && who[name] && who[name].s.visible) cam(who[name]);
          }
        })());

        /* 0:00 – 0:26　十三墳墓 ===================================== */
        F.music('hp1', 0.45, 1500);
        await F.focus(160, 330, 0.5, 0);
        go(F.focus(720, 330, 0.5, 5600));
        await at(1);
        F.caption('十三墳墓　夜', 3600);
        await at(6);
        go(F.focus(560, 440, 0.1, 2500));
        go(hp.walk(560, 6500));
        go(hn.walk(200, 6000)); go(hb.walk(290, 6200)); go(qm.walk(380, 6400)); go(bh.walk(460, 6600));
        await at(13.5);
        go(F.focus(330, 560, 0.45, 1500));
        await at(17);
        hb.anim('m1'); qm.anim('m1');
        await at(19);
        F.burst(ww.x, fy - 120, 0xc0d0ff, 0.6);                // a soft song from the graves
        cam(ww, 0.75, 900);
        await at(22);
        cam(hp, 0.85, 700);
        await at(23.2);
        hp.anim('m2');
        await at(24.5);
        go(F.focus(690, 470, 0.15, 900));
        go(hb.walk(830, 2300));

        /* 0:27 – 1:34　未亡人 ======================================= */
        await at(30.25);
        cam(hb);
        await at(35.9);
        hb.face(1).strike('attack', 0.4);
        await at(37.5);
        hb.idle();
        await at(39.6);
        go(hp.walk(660, 1800));
        await at(42.3);
        cam(hb); go(hb.walk(290, 2000).then(() => hb.face(1)));
        await at(44.75);
        go(F.two(hp, ww, 0.35, 500));
        await at(47);
        follow = false;                                  // he bows on and on; keep both in the frame
        await at(52.5);
        follow = true;
        await at(53.5);
        ww.anim('m1');
        await at(57.6);
        hp.anim('m2');
        await at(61);
        hp.anim('m3');
        await at(65.4);
        ww.anim('m1');
        await at(69.4);
        follow = false;
        go(F.focus(420, 540, 0.25, 600));
        guards.forEach((g, i) => F.time.delayedCall(i * 250, () => g.anim('m1')));
        await at(73);
        follow = true;
        cam(hp);
        await at(85.3);
        // 梅蘭菊竹劍扇筆掌: eight lights over the graves
        F.dim(0.35, 500);
        const marks = [];
        for (let i = 0; i < 8; i++) {
          const g = F.world(F.add.image(560 + i * 70, fy - 330 - (i % 2) * 40, 'glow').setScale(0.1).setTint([0xffa0c0, 0xa0c0ff, 0xffe080, 0x80ffb0][i % 4]).setBlendMode('ADD').setDepth(8).setAlpha(0));
          F.time.delayedCall(i * 300, () => F.tweens.add({ targets: g, alpha: 0.9, scale: 0.5, duration: 500 }));
          marks.push(g);
        }
        go(F.focus(800, 360, 0.15, 900));
        await at(89);
        marks.forEach((g, i) => F.tweens.add({ targets: g, alpha: i === 7 ? 1 : 0, duration: 600 }));
        go(F.dim(0, 800));
        await at(90.8);
        marks.forEach((g) => F.tweens.add({ targets: g, alpha: 0, duration: 500, onComplete: () => g.destroy() }));
        await at(91.4);
        ww.anim('m1');
        await at(93.2);
        follow = false;
        go(F.focus(1150, 520, 0.4, 2600));
        go(ww.walk(1480, 3200).then(() => ww.hide()));
        await at(95.5);
        follow = true;
        go(F.two(hp, bh, 0.3, 500));
        await at(98.5);
        cam(hp, 0.8);
        await at(104);
        hp.anim('m3');

        /* 1:47 – 2:26　一好漢 ======================================= */
        await at(107.6);
        go(F.focus(1080, 560, 0.4, 900));
        F.burst(1150, fy - 60, 0x5f8a3c, 0.8);              // the bushes rustle
        await at(109.2);
        go(yh.appear(1200));
        await at(114.2);
        follow = false;
        go(F.focus(760, 470, 0.08, 800));
        go(yh.walk(1000, 1800));
        guards.forEach((g) => g.face(1));
        await at(118.5);
        follow = true;
        await at(121.3);
        go(qm.walk(760, 1800));
        await at(123.4);
        F.music('hp2', 0.5, 1200);
        qm.anim('m1');

        /* 2:06 – 2:19　青面仔對一好漢 =============================== */
        await at(126.4);
        follow = false;
        go(F.two(qm, yh, 0.35, 400));
        await hitWith(F, qm, yh, { color: 0x90e0c0, guard: true });
        await at(129);
        await hitWith(F, qm, yh, { color: 0x90e0c0, guard: true, dash: false, gap: 0 });
        await at(130.8);
        go(F.two(qm, yh, 0.45, 300));
        await hitWith(F, yh, qm, { color: 0xffa040, knock: 30 });
        await at(132.6);
        await hitWith(F, yh, qm, { color: 0xffa040, knock: 30, back: false });
        await at(134.4);
        // the flying kick
        F.slowmo(0.35, 900);
        yh.faceTo(qm);
        go(yh.dash(qm.x + 70, 300, 0xffa040));
        await yh.strike('attack', 0.5);
        F.burst(qm.chest.x, qm.chest.y, 0xffa040, 1.4);
        F.shake(400, 0.012); F.sfx('hit', 0.8);
        await qm.die(140);
        await at(136.4);
        go(F.focus(640, 470, 0.1, 900));
        guards.forEach((g) => g !== qm && g.anim('attack'));
        await at(139.4);
        cam(hp);
        await at(142.5);
        qm.revive().face(-1);
        go(qm.walk(380, 2200).then(() => qm.face(1)));
        await at(144.6);
        go(yh.walk(980, 1200).then(() => yh.face(-1)));
        follow = true;

        /* 2:27 – 3:43　互報名號 ===================================== */
        await at(157);
        const ay = F.aura(yh, 0xffa040, 0.9);
        await at(161.6);
        ay();
        await at(163.6);
        const ah = F.aura(hp, 0xff6040, 1);
        go(F.move('海派浪子', '#ff8a70'));
        await at(168.5);
        ah();
        await at(177);
        hp.anim('m3');
        await at(190);
        follow = false;
        go(F.two(hp, yh, 0.2, 400));
        guards.forEach((g) => g.anim('m1'));
        await at(191.75);
        follow = true;
        await at(196);
        hp.anim('m2');
        await at(203.75);
        follow = false;
        go(F.focus(330, 560, 0.4, 700));
        // the four, one by one
        const intro = [[207.25, hn], [208.75, hb], [211.25, qm], [213.0, bh]];
        for (const [t, g] of intro) {
          await at(t);
          cam(g, 0.8, 300);
          g.anim('m1');
          go(F.tween({ targets: [g.s], y: fy - 10, duration: 150, yoyo: true }));
        }
        await at(214.75);
        go(F.focus(380, 540, 0.3, 700));
        const cols = [0xffe060, 0xff5050, 0x60e0b0, 0xffffff];
        const auras = guards.map((g, i) => F.aura(g, cols[i], 0.7));
        await at(218.6);
        auras.forEach((s) => s());
        follow = true;
        await at(225.6);
        // the widow, remembered
        F.dim(0.3, 600);
        ww.place(1250).face(-1).show(); ww.s.setAlpha(0.35); ww.shadow.setAlpha(0);
        await at(229.5);
        go(F.tween({ targets: [ww.s], alpha: 0, duration: 900 }));
        go(F.dim(0, 900));
        await at(230.6);
        ww.hide();

        /* 3:44 – 4:47　笑盡天下 ===================================== */
        await at(241);
        go(F.two(hp, yh, 0.15, 600));
        follow = false;
        await at(244.75);
        follow = true;
        await at(250.2);
        hp.anim('m2');
        await at(257.5);
        hp.anim('m3');
        await at(272.2);
        yh.anim('m1');
        await at(275.2);
        follow = false;
        // he turns his back on her and walks to the middle; two of the four step out
        go(F.focus(640, 500, 0.2, 1400));
        go(hp.walk(600, 1800).then(() => hp.face(-1)));
        go(hn.walk(330, 1600).then(() => hn.face(1)));
        go(bh.dash(860, 600, 0xffffff).then(() => bh.face(-1)));

        /* 4:38 – 5:00　笑盡天下 ===================================== */
        // two banners: conjured by the bodyguards, thrown up, planted in the ground, unrolled from the top
        const BX = [430, 770], TOP = fy - 320, CLOTH = 200, CW = 75;   // two thirds of the first cut
        const flags = BX.map((x, i) => {
          const key = `hp_flag_${i}`;
          if (!F.textures.exists(key)) {
            const tex = F.textures.createCanvas(key, CW, CLOTH), c = tex.getContext();
            c.fillStyle = '#f4efe2'; c.fillRect(0, 0, CW, CLOTH);
            c.fillStyle = '#b01818'; c.fillRect(0, 0, CW, 10); c.fillRect(0, CLOTH - 12, CW, 12);
            c.fillRect(0, 0, 6, CLOTH); c.fillRect(CW - 6, 0, 6, CLOTH);
            c.fillStyle = '#111'; c.font = '58px "LXGW WenKai TC", "Noto Serif TC", serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
            [...(i ? '天下' : '笑盡')].forEach((ch, k) => c.fillText(ch, CW / 2, 62 + k * 75));
            tex.refresh();
          }
          const pole = F.world(F.add.rectangle(x, fy, 7, 350, 0x3a2414).setOrigin(0.5, 1).setDepth(8).setVisible(false));
          const tip = F.world(F.add.image(x, fy - 350, 'glow').setScale(0.18).setTint(0xffd060).setBlendMode('ADD').setDepth(8).setVisible(false));
          const cloth = F.world(F.add.image(x + 5, TOP, key).setOrigin(0, 0).setDepth(8).setPipeline('Light2D').setVisible(false));
          cloth.setCrop(0, 0, CW, 0);
          return { pole, tip, cloth, x };
        });
        await at(278);
        go(F.focus(600, 470, 0.08, 900));
        // the two conjure the banners
        [hn, bh].forEach((g) => { g.anim('attack'); F.burst(g.x + g.dir * 40, fy - 140, 0xffe080, 1.2); });
        F.flash(0xffe8b0, 0.35, 400);
        F.sfx('qi', 0.7);
        await at(279.4);
        // thrown high...
        flags.forEach((f) => {
          f.pole.setVisible(true).setY(fy - 700); f.tip.setVisible(true).setY(fy - 1050);
        });
        await at(280.2);
        // ...and driven into the ground
        await Promise.all(flags.map((f, i) => new Promise((r) => F.time.delayedCall(i * 160, () => {
          F.tweens.add({ targets: f.tip, y: fy - 350, duration: 260, ease: 'Cubic.In' });
          F.tweens.add({ targets: f.pole, y: fy, duration: 260, ease: 'Cubic.In', onComplete: () => {
            F.burst(f.x, fy, 0xd8c8a0, 1.3); F.shake(260, 0.012); F.sfx('guard', 0.8); r();
          } });
        }))));
        await at(281.6);
        // the cloth unrolls from the top: 笑盡 on the left, 天下 on the right
        F.music('hp3', 0.55, 1400);
        F.sfx('qi', 0.4);
        flags.forEach((f, i) => {
          f.cloth.setVisible(true);
          const st = { h: 0 };
          F.tweens.add({ targets: st, h: CLOTH, duration: 3400, delay: i * 500, ease: 'Sine.InOut', onUpdate: () => f.cloth.setCrop(0, 0, CW, st.h) });
          F.tweens.add({ targets: f.cloth, x: f.x + 7, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.InOut' });   // the wind
        });
        go(F.focus(600, 440, 0.12, 3600));
        await at(285.6);
        F.flash(0xfff0d0, 0.25, 500);
        // the four fall in behind him (to his right), ready to follow
        guards.forEach((g, i) => go(g.dash(680 + i * 55, 500, 0xffffff).then(() => g.face(-1))));
        // he turns round, cool as ever
        go(F.focus(hp.x, 560, 0.55, 700));
        hp.face(1);
        go(hp.anim('m1'));
        await at(287.3);
        go(hp.anim('m3'));
        await at(289.2);
        go(hp.anim('m2'));
        await at(290.6);
        // ...and turns again and walks back the way he came: he goes first, the four behind him
        go(F.focus(520, 470, 0.1, 1800));
        hp.face(-1);
        await at(291.3);
        go(hp.walk(-160, 5600));
        guards.forEach((g, i) => F.time.delayedCall(700 + i * 300, () => go(g.walk(-260 - i * 70, (g.x + 260 + i * 70) / 0.136))));   // his pace
        await at(293);
        yh.face(-1);
        // 一好漢 watches them go, and has the last word
        await at(295.6);
        go(F.focus(yh.x - 60, 560, 0.6, 1200));
        await at(296.6);
        go(yh.walk(yh.x - 50, 900).then(() => yh.face(-1)));
        await at(300.8);
        F.music('hp3', 0, 3900);
        const black = F.ui(F.add.rectangle(0, 0, 1376, 768, 0x000000, 0).setOrigin(0).setDepth(99));
        go(F.tween({ targets: black, fillAlpha: 1, duration: 3900 }));
      },
    },
    // 依 video/東方.mp4（東方孤行登場，約 90 秒）逐句重現：同樣的台詞與出現時間，無配音，只有字幕。
    // 黎明前的荒坡，冥紙火光旁一條枯瘦的人影；來客問恩怨、要他報名，東方孤行背對著他挑起插地的劍尖，一道劍氣取下首級，人頭落在劍尖上；他扛劍上肩，帶回去給義父。
    // 角色：東方孤行（暗紅長袍、劍尖朝下插地、雙手按劍柄的待機姿勢：dfgx4）與黑髮白毛邊的來客（dfk）為本片在 PixelLab 新做。
    // 配樂 df1、df2 依原片的氣氛重新生成（E 弗里吉亞調式、緩慢陰冷），不取用原片音樂。
    {
      title: '東方孤行・日出不敗', era: '天宇系列 東方孤行登場', card: '重現篇', bg: 'dawn',
      music: 'story', battle: 'df2', tracks: ['df1', 'df2'], timed: 90,
      cast: ['dfgx4', 'dfk'],
      cueColors: { '東方孤行': '#ff7a66', '來客': '#c8d4e8' },
      cues: [
        [15.0, 16.4, '月黑風高', null],
        [16.4, 18.4, '一聲淒慘哀嚎', null],
        [18.4, 20.4, '劃破夜空', null],
        [20.4, 22.4, '破曉時分', null],
        [22.4, 24.4, '淡淡霜露之中', null],
        [24.4, 26.9, '一條枯瘦的人影', null],
        [26.9, 29.4, '隨著冥紙火光', null],
        [29.4, 31.9, '搖映在冷濕小徑', null],
        [31.9, 34.4, '朝陽露出曙光', null],
        [34.4, 36.9, '射在修長利劍', null],
        [36.9, 39.4, '劍光閃爍在冷酷臉上', null],
        [39.4, 42.4, '不見絲毫笑容', null],
        [52.9, 55.9, '長劍一動氣數盡', '東方孤行'],
        [55.9, 58.9, '日出東方吾孤行', '東方孤行'],
        [58.9, 61.4, '你我有何恩怨', '來客'],
        [61.4, 63.4, '恩怨難以解', '東方孤行'],
        [63.4, 65.9, '取命百步內', '東方孤行'],
        [65.9, 67.6, '報名來', '來客'],
        [67.9, 69.9, '日出不敗', '東方孤行'],
        [69.9, 73.4, '東方孤行', '東方孤行'],
        [81.8, 84.6, '這顆人頭，帶回去給義父', '東方孤行'],
      ],
      async run(F) {
        const fy = F.fy;
        const at = (s) => F.at(s);
        const go = (p) => { p.catch(() => {}); };
        const df = F.actor('dfgx4', 600, { face: -1, color: '#ff7a66', name: '東方孤行' });
        const kk = F.actor('dfk', 1500, { face: -1, color: '#c8d4e8', name: '來客', hidden: true });
        const FX = 430;                                       // the paper-money fire
        // a scrap of paper money
        if (!F.textures.exists('mingzhi')) {
          const t = F.textures.createCanvas('mingzhi', 8, 6), c = t.getContext();
          c.fillStyle = '#e8e0c8'; c.fillRect(0, 0, 8, 6); c.fillStyle = '#b8a878'; c.fillRect(3, 2, 2, 2); t.refresh();
        }
        const paper = (x, y, { up = 200, spread = 260, ms = 6000, burn = false } = {}) => {
          const p = F.world(F.add.image(x, y, 'mingzhi').setScale(Phaser.Math.Between(2, 3)).setDepth(26).setAngle(Phaser.Math.Between(0, 360)));
          if (burn) p.setTint(0xffb070);
          const tx = x + Phaser.Math.Between(-spread, spread), top = y - up * Phaser.Math.FloatBetween(0.6, 1.2);
          F.tweens.add({ targets: p, y: top, x: (x + tx) / 2, duration: ms * 0.18, ease: 'Cubic.Out', onComplete: () => {
            if (burn) { F.tweens.add({ targets: p, alpha: 0, y: top - 60, duration: 1200, onComplete: () => p.destroy() }); return; }
            F.tweens.add({ targets: p, y: fy - Phaser.Math.Between(0, 14), x: tx, duration: ms * 0.82, ease: 'Sine.In' });
            F.tweens.add({ targets: p, angle: '+=' + Phaser.Math.Between(300, 700), scaleX: { from: p.scaleX, to: -p.scaleX }, duration: 900, yoyo: true, repeat: Math.ceil(ms / 1800) });
          } });
          return p;
        };
        // the fire: flames, embers and a flickering light
        const flame = F.world(F.add.particles(FX, fy - 6, 'glow', {
          x: { min: -26, max: 26 }, lifespan: { min: 500, max: 950 }, speedY: { min: -130, max: -60 }, speedX: { min: -14, max: 14 },
          scale: { start: 0.42, end: 0 }, alpha: { start: 0.9, end: 0 }, tint: [0xffe080, 0xff9030, 0xff4a18], blendMode: 'ADD', frequency: 22, emitting: false,
        }).setDepth(11));
        const embers = F.world(F.add.particles(FX, fy - 30, 'spark', {
          x: { min: -20, max: 20 }, lifespan: 2200, speedY: { min: -90, max: -40 }, speedX: { min: -30, max: 30 },
          scale: { start: 0.45, end: 0 }, tint: [0xffc060, 0xff7030], blendMode: 'ADD', frequency: 140, emitting: false,
        }).setDepth(26));
        const fireLight = F.light(FX, fy - 60, 520, 0xff8a40, 0);
        const flicker = F.time.addEvent({ delay: 90, loop: true, callback: () => { if (fireLight.intensity > 0.2) fireLight.intensity = Phaser.Math.FloatBetween(1.6, 2.3); } });
        const sun = F.light(1250, 300, 1500, 0xffa868, 0);
        // a silhouette in the dark, until the sun comes up
        const shade = (v) => df.s.setTint(Phaser.Display.Color.GetColor(v, v, Math.min(255, v + 14)));
        shade(40);
        const black = F.ui(F.add.rectangle(0, 0, 1376, 768, 0x000000, 1).setOrigin(0).setDepth(89));

        /* 0:00 – 0:15　月黑風高 ===================================== */
        F.music('df1', 0.5, 600);
        await F.focus(860, 640, 0.7, 0);
        go(F.tween({ targets: black, fillAlpha: 0, duration: 3800 }));
        go(F.focus(760, 600, 0.6, 4500));
        await at(4.6);
        go(F.focus(380, 200, 0.45, 3600));                  // up to the moon and the bare branches
        await at(8.4);
        // the pyre flares up
        flame.start(); embers.start(); fireLight.intensity = 2;
        F.flash(0xffa040, 0.45, 600);
        F.burst(FX, fy - 30, 0xff9040, 1.4);
        F.sfx('qi', 0.55);
        for (let i = 0; i < 10; i++) paper(FX, fy - 20, { up: 180, burn: true });
        go(F.focus(FX + 40, 600, 0.6, 1200));
        await at(12);
        go(F.focus(520, 560, 0.35, 2600));                  // a thin figure beside the fire
        const burnLoop = F.time.addEvent({ delay: 700, loop: true, callback: () => paper(FX + Phaser.Math.Between(-15, 15), fy - 18, { up: 150, burn: true }) });

        /* 0:15 – 0:42　旁白 ========================================= */
        await at(15);
        go(F.focus(700, 470, 0.15, 5000));
        await at(20.4);
        go(F.focus(560, 520, 0.3, 3500));
        await at(24.4);
        go(F.focus(df.x, 540, 0.7, 1800));                  // 一條枯瘦的人影
        await at(26.9);
        go(F.focus(FX + 60, 590, 0.6, 1600));               // 冥紙火光
        for (let i = 0; i < 6; i++) F.time.delayedCall(i * 200, () => paper(FX, fy - 20, { up: 220, burn: true }));
        await at(29.4);
        go(F.focus(720, 600, 0.25, 2400));                  // 冷濕小徑
        await at(31.9);
        // 朝陽露出曙光: the sun comes up on the right, the figure takes colour
        const dawn = { v: 0 };
        go(F.tween({ targets: dawn, v: 1, duration: 3000, onUpdate: () => {
          sun.intensity = dawn.v * 1.3;
          F.keyLight.intensity = 1.2 - dawn.v * 0.45;
          shade(40 + dawn.v * 215);
          const a = Phaser.Display.Color.Interpolate.ColorWithColor(Phaser.Display.Color.ValueToColor(0x4a5878), Phaser.Display.Color.ValueToColor(0x8a7a7a), 1, dawn.v);
          F.lights.setAmbientColor(Phaser.Display.Color.GetColor(a.r, a.g, a.b));
        } }));
        go(F.focus(820, 430, 0.1, 2600));
        await at(34.4);
        // 射在修長利劍: a glint runs down the blade
        df.s.clearTint();
        go(F.focus(df.x - 22, fy - 70, 1.0, 900));
        const glint = (x, y, s = 1) => {
          const g = F.world(F.add.image(x, y, 'spark').setScale(0.2).setTint(0xfff4d8).setBlendMode('ADD').setDepth(27));
          F.tweens.add({ targets: g, scale: 2.2 * s, angle: 90, alpha: { from: 1, to: 0 }, duration: 700, ease: 'Cubic.Out', onComplete: () => g.destroy() });
          const l = F.light(x, y, 160, 0xfff0d0, 2.2);
          F.tweens.add({ targets: l, intensity: 0, duration: 600 });
        };
        await at(35.2);
        glint(df.x - 22, fy - 90); F.sfx('slash', 0.25);
        await at(36.9);
        go(F.focus(df.x, df.head.y + 10, 1.05, 900));       // 劍光閃爍在冷酷臉上
        await at(37.8);
        glint(df.x - 6, df.head.y + 6, 0.7);
        await at(39.4);
        go(F.focus(df.x, df.head.y + 30, 0.9, 2600));

        /* 0:42 – 0:53　來客 ========================================= */
        await at(42.6);
        go(F.focus(820, 560, 0.15, 2200));
        kk.show();
        go(kk.walk(1020, 6400));
        await at(45.2);
        df.face(1);                                          // he turns from the fire to the stranger
        await at(48.6);
        go(F.focus(kk.x, 560, 0.6, 1400));
        await at(50.4);
        F.music('df2', 0.55, 2200);
        go(F.two(df, kk, 0.2, 1600));

        /* 0:53 – 1:14　對話 ========================================= */
        await at(53.1);
        go(F.focus(df.x, 560, 0.65, 700));
        go(df.anim('m3'));                                   // the sword comes up, and goes back into the ground
        await at(54.4);
        glint(df.x + 20, fy - 150, 1.2);
        await at(55.9);
        go(F.focus(df.x + 40, 520, 0.85, 900));
        await at(58.9);
        go(F.focus(kk.x, 560, 0.7, 600));
        go(kk.anim('m1'));
        await at(61.4);
        go(F.focus(df.x, 560, 0.7, 600));
        await at(63.4);
        go(F.two(df, kk, 0.25, 800));
        await at(65.9);
        go(F.focus(kk.x, 560, 0.8, 400));
        go(kk.anim('m1'));
        F.shake(200, 0.006);
        await at(67.9);
        go(F.focus(df.x, 545, 0.9, 700));
        await at(69.9);
        glint(df.x + 20, fy - 120, 1.4);
        F.flash(0xffe0b0, 0.2, 500);
        go(F.focus(df.x + 30, 520, 1.05, 2600));

        /* 1:14 – 1:30　一劍 ========================================= */
        await at(73.6);
        go(F.two(df, kk, 0.15, 700));
        df.face(-1);                                         // he turns his back on the stranger, to the fire
        go(df.anim('m2'));                                   // a handful of paper money thrown into the air
        await at(74.3);
        for (let i = 0; i < 34; i++) paper(df.x - 30, fy - 110, { up: 260, spread: 420, ms: Phaser.Math.Between(6500, 9500) });
        await at(75.5);
        kk.anim('attack');
        go(kk.dash(830, 480, 0xc8d4e8));
        go(F.focus(720, 545, 0.4, 400));
        await at(75.85);
        // without turning round: the planted sword flicks up behind his back and a blade of qi leaves its point
        await df.strike('attack', 0.45);
        const hx = kk.x, hy = kk.head.y + 8;
        const qi = F.world(F.add.image(df.x + 60, fy - 70, 'crescent').setTint(0xff5a48).setBlendMode('ADD').setDepth(27).setScale(0.7).setAngle(-20));
        const ql = F.light(df.x + 60, fy - 70, 260, 0xff6050, 2.4);
        F.sfx('slash', 0.8);
        await F.tween({ targets: [qi, ql], x: hx, y: hy, duration: 170, ease: 'Cubic.In' });
        F.tweens.add({ targets: qi, scale: 1.8, alpha: 0, duration: 260, onComplete: () => qi.destroy() });
        F.tweens.add({ targets: ql, intensity: 0, duration: 400 });
        // 取敵人首級: the whole head (hair and beard, no fur collar) is cut from his standing frame
        F.flash(0xffffff, 0.6, 300);
        F.shake(280, 0.012); F.sfx('hit', 0.8);
        const m = kk.meta, sc = Math.abs(kk.s.scaleY), C = m.cell;
        if (!F.textures.exists('dfk_head')) {
          const src = F.textures.get('dfk').getSourceImage();
          const mk = (key, keep) => {
            const t = F.textures.createCanvas(key, C, C), c = t.getContext();
            c.drawImage(src, 0, 0, C, C, 0, 0, C, C);
            const d = c.getImageData(0, 0, C, C), px = d.data;
            for (let y = 0; y < C; y++) for (let x = 0; x < C; x++) {
              const i = (y * C + x) * 4, white = Math.min(px[i], px[i + 1], px[i + 2]) > 170;
              const head = y < 24 || (y < 31 && !white && x < 35) || (y < 27 && !white);
              if (head !== keep) px[i + 3] = 0;
            }
            c.putImageData(d, 0, 0); t.refresh();
          };
          mk('dfk_head', true); mk('dfk_body', false);
        }
        const part = (key) => F.world(F.add.image(kk.x, kk.s.y, key).setScale(kk.s.scaleX, kk.s.scaleY).setOrigin(0.5, m.foot / C)
          .setFlipX(kk.s.flipX).setPipeline('Light2D').setDepth(kk.s.depth));
        const body = part('dfk_body');
        kk.s.setVisible(false); kk.dead = true;
        // the head: re-centred on itself so it can spin
        const HC = { x: 30, y: 20 };                          // centre of the head in the frame
        const head = part('dfk_head').setOrigin(HC.x / C, HC.y / C).setDepth(kk.s.depth + 0.2);
        head.y = kk.s.y - (m.foot - HC.y) * sc; head.x = kk.x + (HC.x - C / 2) * sc;
        for (let i = 0; i < 14; i++) {                       // a red spray, no white sparks
          const d = F.world(F.add.image(head.x, kk.s.y - (m.foot - 30) * sc, 'glow').setScale(0.09).setTint(0xa01010).setDepth(27));
          F.tweens.add({ targets: d, x: d.x + Phaser.Math.Between(-30, 70), y: d.y + Phaser.Math.Between(-70, 10), alpha: 0, duration: Phaser.Math.Between(400, 800), ease: 'Cubic.Out', onComplete: () => d.destroy() });
        }
        // where the sword tip is, per frame of his sheet (sword on the shoulder, blade out behind him)
        const TIPS = { 30: [49, 19], 9: [49, 19], 10: [51, 20], 11: [51, 19], 12: [50, 19], 13: [48, 20] };
        const dsc = Math.abs(df.s.scaleY), dC = df.meta.cell;
        const tipAt = () => {
          const t = TIPS[df.s.frame.name] || TIPS[30];
          return { x: df.x + (t[0] - dC / 2) * dsc * (df.s.flipX ? -1 : 1), y: df.s.y - (df.meta.foot - t[1]) * dsc };
        };
        // up it goes, spinning...
        await F.tween({ targets: head, y: head.y - 150, x: head.x - 40, angle: -260, duration: 560, ease: 'Cubic.Out' });
        // ...while he shoulders the sword
        await at(76.9);
        go(df.anim('guard', true));
        await at(77.25);
        // ...and comes down onto the point
        const land = tipAt();
        await F.tween({ targets: head, x: land.x - 2 * dsc, y: land.y - 5 * dsc, angle: -360, duration: 420, ease: 'Cubic.In' });
        head.setAngle(0);
        F.sfx('guard', 0.5); F.shake(120, 0.005);
        const ride = () => { if (!head.active) return; const t = tipAt(); head.x = t.x - 2 * dsc; head.y = t.y - 5 * dsc; head.setDepth(df.s.depth + 0.2); };
        F.events.on('update', ride);
        await at(78.4);
        go(F.focus(940, 580, 0.45, 1000));
        await at(78.8);
        // the body stands a moment longer, then topples
        F.tween({ targets: body, angle: 88, duration: 700, ease: 'Cubic.In' });
        await at(79.5);
        F.shake(160, 0.006);
        await at(81.0);
        go(F.focus(df.x + 20, 560, 0.75, 1400));            // his trophy, on the point of his sword
        await at(84.4);
        go(F.focus(420, 540, 0.15, 2400));
        go(df.walk(-220, 6800));
        await at(86.4);
        F.music('df2', 0, 3000);
        go(F.tween({ targets: black, fillAlpha: 1, duration: 3200 }));
        await at(89.8);
        burnLoop.remove(); flicker.remove();
      },
    },
  ];

  function W_() { return 1376; }
  window.FILMS = FILMS;
})();
