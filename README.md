# 天宇名戰錄 · Thirteen Battles of Tianyu

Thirteen short HD-2D pixel films of the famous battles of the Taiwanese puppet show **天宇布袋戲**, told in story
order, from the 三尊 duel on 武魁峰 before the series began to 山川之父 breaking out of the 七曜佛盒 at the end of
《天宇魔空》. They have subtitles and no voices.

This is an unofficial fan work. The characters and story belong to 天宇布袋戲. The dialogue was written for
these films, and no 詩號 are quoted. All text is in Traditional Chinese.

**Watch:** https://ywchen0711.github.io/tianyu-battles/

| | 戰役 | 出自 |
|---|---|---|
| 1 | 武魁峰三尊約戰 | 前史 |
| 2 | 后妃之戰 | 前史 |
| 3 | 一條龍尋仇八大名人 | 龍現江湖 |
| 4 | 天鎖爭奪戰 | 天宇殺機 |
| 5 | 預言頂之爭 | 天宇殺機 |
| 6 | 悟刀生對五方君 | 天宇殺機至論皇 |
| 7 | 無常道圍殺 | 天宇殺機 |
| 8 | 天宇麟池扶靈戰 | 天宇論皇 |
| 9 | 三聖戰愛三千 | 天宇論皇 |
| 10 | 屠龍日 | 天宇論皇 |
| 11 | 西嶽之戰 | 天宇魔空 |
| 12 | 聖影戰魔空 | 天宇魔空 |
| 13 | 山川之父破盒戰真佛 | 天宇魔空 |
| 特別篇 | 天宇時空大決戰 | 天宇論皇 第30集 結尾 |
| 重現篇 | 論皇終章・字幕重現 | 天宇論皇 第30集 結尾 |
| 番外 | 天皇對魔空・幻影論戰 | 天宇論皇 第30集 結尾之後 |
| 重現篇 | 海派浪子・十三墳墓夜會 | 天宇系列 海派浪子登場 |

The special (about 12 minutes) is the climax of 《天宇論皇》: the four emperors before 真佛, 兩卷書 gone berserk
after his son's death, 真佛 unmasked as 魔空, and 中嶽天皇 coming out at last. Its score is four tracks, one per act
(起・承・轉・合, `assets/audio/lh1`–`lh4`), rising to the finale. It sits after the thirteen battles so their numbers
stay the same.

The 重現篇 (`?ep=15`, 4:35.6) follows a broadcast clip of the same ending line by line: the same length, the same
subtitles at the same seconds, no voices. It is a timed film (`timed` and `cues` in its entry; `F.at(sec)` holds the
staging to the clock), so it opens without a title card. Its four tracks (`assets/audio/ex1`–`ex4`) were generated
to follow the clip's four sections and their rise and fall; none of the clip's own footage or music is used. People
the roster does not have (右智修者, 三老 and the ones only named in the preview) appear as lights, not new figures.

The 番外 (`?ep=16`) imagines what follows 「一同現身再論」: 天皇 and 魔空 first trade taunts as giant phantoms over
the lake, then appear together and fight for about a minute and a half (blow-for-blow flurries, crossing dashes,
qi volleys, a beam struggle, 白骨鳥 / 萬幻魔體 / 鳳凰浴火 against 穿山指), with a camera that frames both fighters.
Its dialogue is written for the film and it leaves the duel undecided. Score: `assets/audio/tm.mp3`.

The 海派篇 (`?ep=17`, 5:00) is a second timed film, after a clip of 海派浪子 董爺 at the Thirteen Tombs: his
four bodyguards (黃洪青白四色牌) and a widow of the 八大名人 at the graves, 青面仔 knocked down by 一好漢, and the two
trading names, line by line at the clip's own seconds, subtitles only. The widow and the four bodyguards were made
for it in PixelLab (cast keys `wwr`, `hnz`, `hb`, `qmz`, `bh`), with a new graveyard backdrop (`grave`). Its two
tracks (`assets/audio/hp1`–`hp3`) were generated in the clip's mood (E minor, about 92 BPM); its music is not copied.

The 東方篇 (`?ep=18`, 1:30) is a third timed film, after a clip of 東方孤行's entrance: narration over a paper-money
fire before dawn, then a stranger asks what feud lies between them and demands his name; with his back to him,
東方孤行 flicks up the planted sword and a blade of qi takes his head, which lands on the point of his sword;
he carries it off on his shoulder, for his 義父.
東方孤行 was redrawn for it in PixelLab in dark crimson (cast key `dfgx4`, a "Sword Planted" state whose idle has the
sword point-down in the ground, both hands on the pommel), with the stranger (`dfk`) and a dawn backdrop (`dawn`).
Its tracks `assets/audio/df1`–`df2` were generated in the clip's mood (slow, cold, E Phrygian); its music is not copied.
Its 海派浪子 is a new black-mink-coat look (`hplz4`, white scarf, sunglasses, no banner on his back), and it ends past
the clip: two bodyguards conjure two banners and plant them, the cloth unrolls from the top to read 笑盡 and 天下, and
董爺 turns, laughs 「笑盡天下」, turns again and walks off between them. `FRAMEFIX` in `tools/build_assets.py` replaces
glitched frames (一好漢's leaf jumping into her hand, her white-out in m1).

The 扶靈戰 (`?ep=8`) was reworked: 藏神秘 (the sunglasses 情報販子, cast key `zsm2`) joins the pallbearers by
紅雲驕子's coffin, backs off when the duels are set, talks 上官殘心 into taking his opponent too (so the third duel is
one against two), vanishes in smoke (藏頭露尾) and peeks over the coffin, then turns up afterwards for a share.
Everyone stands where the backdrop has ground: the steps below the coffin, the landing in front of it, and the stone
ledge before the right balustrade, never on the railing or the water. For that a film can set its own foot line
(`fy`), an actor can have its own (`gy`, `walk(x, ms, { y })`), and a piece of a backdrop can be laid back over it
(`props`; `PROPS` in `tools/build_assets.py` cuts the coffin out of `linchi`) so someone can stand behind it.
`tools/record.mjs` also writes where every actor stands on every frame, and `python tools/check_overlap.py <ep>`
lists any two visible actors whose figures overlap. The first version's video is kept as `…_08_天宇麟池扶靈戰_第一版.mp4`.

## Controls

Pick a battle on the title screen, or 「全部連播」 to watch them all in order. During a film any key or tap
finishes the current subtitle, and Esc goes back to the list. `?ep=5` opens a film directly; add `&all` to keep
playing from there.

## How it is made

- `js/engine.js` is a small film player on [Phaser 3.80](https://phaser.io) (WebGL): Light2D lighting, a
  depth-of-field backdrop, drifting mist and particles, bloom and a vignette. It gives the scripts actors
  (walk, dash, strike, hit, die) and effects (qi blasts, beams, sword arcs, light pillars, red-cloud rain, a black hole).
- `js/films.js` holds the thirteen scripts.
- `js/moves.js` stages every named move with its own art and motion (`assets/fx/`, one PixelLab image per
  move): 龍尊天威's golden dragon, 四象歸一's four beasts closing in, 萬道紅雲 raining red clouds, 送終三步行's three
  frozen footprints, 萬幻魔體's phantom copies, and so on. Each film has its own battle theme (`assets/audio/epNN.mp3`).
- Videos: `node tools/record.mjs <ep>` plays a film in headless Chrome on a virtual clock, one frame at a time,
  and logs its sounds; `python tools/mix_audio.py <ep>` mixes the sound back in and writes a 1080p MP4 to
  `video/` (not committed). Needs Chrome, ffmpeg and puppeteer-core.
- All characters, backdrops and music were made with [PixelLab](https://pixellab.ai). `tools/fetch_cast.py`
  downloads the characters listed in `tools/cast.json` into `raw/` (not committed), and `tools/build_assets.py`
  packs them into `assets/chars/` with generated normal maps.
