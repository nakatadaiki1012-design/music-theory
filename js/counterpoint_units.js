/* =========================================================
   楽典ラボ：対位法の 単元（授業・問題・エディタ）
   c01 旋律の 基本　c02 協和と 不協和　c03 声部の 動き　c04 第1類（1対1）　c05 第2類（2対1）　c06 第3類・第4類・第5類
   ========================================================= */
(function () {
  'use strict';
  var GK = window.GK, M = GK.M, CP = GK.CP, U = GK.Q.util, L = GK.L, $ = GK.$, esc = GK.esc;
  var N = function (p) { return GK.nm(p); };
  var mc = U.mc, tx = U.tx, pick = U.pick, ri = U.ri, shuffle = U.shuffle, add = U.add, MEMO = L.MEMO, table = L.table;
  var RED = '#d3302a', BLUE = '#2d6fb0', GOLD = '#c08a0e';
  var kname = function (key) { return CP.keyName(key); };
  var rkey = function (R) { return pick(CP.KEYS, R); };
  var row2 = function (a, b, ta, tb) { var x = Object.assign({}, a, { ttl: ta }), y = Object.assign({}, b, { ttl: tb }); return { row: [x, y] }; };
  var KN = { par3: '3度・6度の 平行の 続けすぎ', dis: '不協和音程', par: '連続5度・8度', hid: '隠伏5度・8度', leap: '大きすぎる 跳躍', leapRec: '跳躍の あとの 動き', rep: '同じ音の くりかえし', cross: '声部の 交差', end: '終わり方', penult: '終止の 直前', uni: '途中の 1度', susp: '掛留の 解決', start: '始め方', tri: '増4度・減5度の 跳躍', climax: '最高音が 2回' };
  var SPN = { 1: '第1類（1対1）', 2: '第2類（2対1）', 3: '第3類（4対1）', 4: '第4類（シンコペーション）', 5: '第5類（華麗対位法）' };

  /* ---------- 例を つくる 道具 ---------- */
  var poolsFor = function (sp, o) { return CP.CFS.filter(function (p) { return !(sp >= 4 && p.length < 8) && !(o && o.short && p.length > (sp === 3 ? 8 : 9)); }); };
  function build(sp, above, key, pi, seed) {
    var R = GK.rng(seed), cf = CP.place(key, CP.CFS[pi], above), cp = CP.gen(key, cf, above, sp, R);
    return cp ? { key: key, cf: cf, cp: cp, above: above, sp: sp } : null;
  }
  function rbuild(sp, R, o) {
    o = o || {};
    for (var t = 0; t < 30; t++) {
      var key = o.key != null ? o.key : rkey(R), above = o.above != null ? o.above : R() < 0.7, pool = pick(poolsFor(sp, o), R);
      var cf = CP.place(key, pool, above), cp = CP.gen(key, cf, above, sp, R);
      if (cp) return { key: key, cf: cf, cp: cp, above: above, sp: sp };
    }
    throw new Error('rbuild');
  }
  function fbuild(sp, kinds, R, o) {
    o = o || {};
    for (var t = 0; t < 60; t++) {
      var kind = pick(kinds, R), key = rkey(R), above = o.above != null ? o.above : R() < 0.7, pool = pick(poolsFor(sp, o), R);
      var cf = CP.place(key, pool, above), f = CP.flawed(key, cf, above, sp, kind, R);
      if (f) return { key: key, cf: cf, cp: f.cp, above: above, sp: sp, issues: f.issues, kind: kind, good: f.good };
    }
    throw new Error('fbuild');
  }
  var fig = function (b, o) { return CP.fig(b.key, b.cf, b.cp, b.above, o); };
  var badT = function (b) { return b.issues.map(function (x) { return x.t; }); };
  var msgs = function (b) { return b.issues.map(function (x) { return x.msg; }).join('。'); };
  var playOf = function (b) {
    var tl = CP.timeline(b.cp), T = {}; b.cf.forEach(function (_, i) { T[i * 4] = 1; }); tl.forEach(function (x) { if (!x.rest) T[x.t] = 1; });
    var ts = Object.keys(T).map(Number).sort(function (a, c) { return a - c; }), out = [];
    ts.forEach(function (t, i) {
      var s = CP.sound(tl, t), c = b.cf[Math.min(b.cf.length - 1, Math.floor(t / 4))], nx = i + 1 < ts.length ? ts[i + 1] : t + 4, ps = [M.str(CP.pit(b.key, c))];
      if (s) ps.push(M.str(CP.pit(b.key, s.n, s.acc)));
      out.push([ps, Math.max(0.25, (nx - t) * 0.42)]);
    });
    return out;
  };
  CP.playOf = playOf;
  var cfScore = function (key, cf, o) {
    o = o || {};
    return { score: { clef: 'treble', key: key, notes: cf.map(function (n, i) { var bad = (o.bad || []).indexOf(i) >= 0; return { k: M.str(CP.pit(key, n)), d: 'w', c: bad ? RED : '#333', lab: o.labs ? o.labs[i] || '' : '' }; }), sp: 40, zoom: 1.9 } };
  };
  var textMc = function (R, right, wrongs, n) { return mc(R, tx(right), wrongs.map(function (w) { return tx(w); }), n); };
  var factQ = function (R, L1) { var x = pick(L1, R), m = mc(R, tx(x[1]), x[2].map(function (s) { return tx(s); }).concat([tx(x[1])])); return { q: x[0], ch: m.ch, a: m.a, ex: x[3] }; };

  /* =================== c01 旋律の 基本 =================== */
  add('cfRule', 'c01', 1, function (R) {
    return factQ(R, [
      ['対位法（カウンターポイント）とは？', '<b>2 つ以上の メロディー</b> を、それぞれ 独立して 美しく 重ねる 技術', ['和音を 上から 順に 積む 技術', '1 つの メロディーに 伴奏を つける 技術', '同じ メロディーを ずらして 重ねるだけ の 技術'], '「点（音符）に 対する 点」が 語源。<b>横の 流れ（旋律）</b> を 大切に して 声部を 重ねる。和声法は 縦（和音）、対位法は 横（旋律）。'],
      ['もとに なる 旋律の ことを 何という？', '<b>定旋律</b>（カントゥス・フィルムス）', ['対旋律', '副旋律', '主題和音'], '定旋律に 合わせて つける 旋律が <b>対位線</b>（対旋律）。'],
      ['定旋律の 終わり方は？', '<b>上主音 → 主音</b>（2度 → 主音）', ['導音 → 主音 だけ', '属音 → 主音', '主音 → 属音'], '厳格対位法の 定旋律は 最後が「ミ → ド」ではなく「<b>レ → ド</b>」（ハ長調）。'],
      ['定旋律の 最高音（頂点）は ふつう いくつ？', '<b>1 回だけ</b>', ['2 回 以上', 'ない', 'かならず 最初の 音'], '山の 頂上は ひとつ。くりかえさない ほうが 旋律が すっきりする。'],
      ['旋律で 大きな 跳躍（4度・5度）を したら？', '<b>反対向き の 順次進行</b> で もどる', ['同じ向きに もう 1 回 跳ぶ', '同じ音を くりかえす', '何も しなくて よい'], '跳躍の あとは <b>反対に 順次進行</b>（ドミソ…ではなく ド→ソ→ファ のように）。'],
      ['旋律で さける 動きは？', '<b>6度以上の 跳躍・増4度（減5度）・同じ音の くりかえし</b>', ['順次進行', '3度の 跳躍', '反対向きへ もどる 動き'], '歌いやすい 旋律に する ため、大きすぎる 跳躍や くせの ある 音程は さける。']
    ]);
  });
  var CFK = ['leap', 'leapRec', 'rep', 'climax'];
  add('cfFlaw', 'c01', 2, function (R, st) {
    for (var t = 0; t < 800; t++) {
      var key = rkey(R), pool = pick(CP.CFS, R).slice(), kind = pick(CFK, R), i = ri(2, pool.length - 3, R), d = pick([-3, -2, 2, 3, 4, 5], R), cf = pool.slice();
      if (kind === 'rep') cf[i] = cf[i - 1]; else cf[i] += d;
      var is = CP.checkCF(key, cf), ks = {}; is.forEach(function (x) { ks[x.k] = 1; });
      if (!is.length || Object.keys(ks).length !== 1 || !ks[kind]) continue;
      var m = textMc(R, KN[kind], CFK.map(function (k) { return KN[k]; }));
      return { q: kname(key) + '。この 定旋律には 1 つ 問題が ある。どんな 問題？', fig: cfScore(key, cf), ch: m.ch, a: m.a, ex: '<b>' + KN[kind] + '</b>：' + is[0].msg + '。', exFig: cfScore(key, cf, { bad: is.map(function (x) { return x.i; }) }), play: cf.map(function (n) { return [M.str(CP.pit(key, n)), 0.5]; }) };
    }
    throw new Error('cfFlaw');
  });
  add('cfEnd', 'c01', 1, function (R) {
    var key = rkey(R), t = M.DEG, nm = function (d) { return t[d] + '（' + CP.name(key, d) + '）'; }, m = textMc(R, nm(1), [nm(0), nm(4), nm(6), nm(2), nm(3), nm(5)]);
    return { q: kname(key) + '。定旋律の 最後の 音は 主音。その ひとつ前の 音は？', ch: m.ch, a: m.a, ex: '定旋律は「<b>上主音 → 主音</b>」で おわる（' + CP.name(key, 1) + ' → ' + CP.name(key, 0) + '）。対位線は ここで 導音（' + CP.name(key, 6) + '）を つかって 終止する。', play: [[M.str(CP.pit(key, 1)), 0.7], [M.str(CP.pit(key, 0)), 1.2]] };
  });

  /* =================== c02 協和と 不協和 =================== */
  var CSTEPS = { P: [0, 4, 7], I: [2, 5], D: [1, 3, 6] };
  function interval(R, want) {
    for (var t = 0; t < 80; t++) {
      var key = rkey(R), a = ri(0, 4, R), steps = pick(CSTEPS[want], R), semi = CP.mid(key, a + steps) - CP.mid(key, a);
      if (CP.cls(semi) === want) return { key: key, a: a, steps: steps };
    }
    throw new Error('interval');
  }
  var ivFig = function (iv, o) { var cf = CP.place(iv.key, [iv.a], true), sh = cf[0] - iv.a; return CP.fig(iv.key, cf, [{ n: iv.a + iv.steps + sh, b: 4 }], true, Object.assign({ lab: false, nums: false, sp: 54, zoom: 1.7 }, o || {})); };
  add('conClass', 'c02', 1, function (R, st) {
    var cl = pick(['P', 'I', 'D'], R), iv = interval(R, cl), m = textMc(R, CP.CLS[cl], ['P', 'I', 'D'].map(function (k) { return CP.CLS[k]; }), 3);
    return { q: '2 声の この 音程（' + CP.degName(iv.steps) + '）は 対位法では どれ？', fig: ivFig(iv), ch: m.ch, a: m.a, ex: '<b>' + CP.degName(iv.steps) + '</b> は <b>' + CP.CLS[cl] + '</b>。完全協和 ＝ 1度・5度・8度、不完全協和 ＝ 3度・6度、不協和 ＝ 2度・4度・7度（と 減5度・増4度）。', exFig: ivFig(iv, { lab: true }) };
  });
  add('conRule', 'c02', 1, function (R) {
    return factQ(R, [
      ['完全協和音程 は どれ？', '<b>1度・5度・8度</b>', ['3度・6度', '2度・7度', '4度・減5度'], '完全協和音程：<b>1度（ユニゾン）・5度・8度</b>。からっぽ で 安定した ひびき。'],
      ['不完全協和音程 は どれ？', '<b>3度・6度</b>', ['1度・5度・8度', '2度・7度', '4度'], '不完全協和音程：<b>3度・6度</b>。やわらかく 豊かな ひびき。対位法の 主役。'],
      ['対位法では 2 声の 4度 は どう あつかう？', '<b>不協和</b>（協和音程では ない）', ['完全協和', '不完全協和', '5度と 同じ'], '和声では 4度が 協和する 場合も あるが、<b>2 声の 対位法では 4度は 不協和</b>。'],
      ['不協和音程 は どれ？', '<b>2度・7度・4度</b>', ['3度・6度', '5度・8度', '1度・8度'], '2度・7度・4度 と 増4度・減5度が 不協和。ぶつかる ひびき。'],
      ['第1類（1対1）で 使える 音程は？', '<b>協和音程だけ</b>（1・3・5・6・8度）', ['どれでも よい', '不協和だけ', '2度と 7度だけ'], '第1類は すべての 音が <b>協和</b>。不協和は 第2類以降で 経過音 などとして 登場する。']
    ]);
  });
  add('conName', 'c02', 2, function (R) {
    var cl = pick(['P', 'I', 'D'], R), iv = interval(R, cl), correct = CP.degName(iv.steps), all = [1, 2, 3, 4, 5, 6, 7, 8].map(function (d) { return d + '度'; }).filter(function (x) { return x !== correct; });
    var m = textMc(R, correct, all);
    return { q: '2 声の この 音程は 何度？', fig: ivFig(iv), ch: m.ch, a: m.a, ex: '下の音を 1 と 数えて <b>' + correct + '</b>（' + CP.name(iv.key, iv.a) + ' → ' + CP.name(iv.key, iv.a + iv.steps) + '）。<b>' + CP.CLS[cl] + '</b>。', exFig: ivFig(iv, { lab: true }), play: [[[M.str(CP.pit(iv.key, iv.a)), M.str(CP.pit(iv.key, iv.a + iv.steps))], 1.4]] };
  });
  add('conFind', 'c02', 2, function (R) {
    for (var t = 0; t < 60; t++) {
      var key = rkey(R), bad = ri(0, 3, R), cf = [pick([0, 2, 4], R), pick([1, 3, 5], R), pick([2, 4, 6], R), pick([0, 3, 5], R)], cp = [], okAll = true;
      for (var i = 0; i < 4 && okAll; i++) {
        var want = i === bad ? ['D'] : ['P', 'I'], opts = [1, 2, 3, 4, 5, 6, 7].filter(function (s) { return want.indexOf(CP.cls(CP.mid(key, cf[i] + s) - CP.mid(key, cf[i]))) >= 0 && s !== 0; });
        if (!opts.length) { okAll = false; break; }
        cp.push({ n: cf[i] + pick(opts, R), b: 4 });
      }
      if (!okAll) continue;
      var cfp = CP.place(key, cf, true), shift = cfp[0] - cf[0], cpp = cp.map(function (x) { return { n: x.n + shift, b: 4 }; });
      var m = textMc(R, (bad + 1) + ' つめ', [1, 2, 3, 4].map(function (x) { return x + ' つめ'; }).filter(function (x) { return x !== (bad + 1) + ' つめ'; }));
      return { q: '<b>不協和音程</b> に なっているのは どれ？（上下の 音を 重ねて 数える）', fig: CP.fig(key, cfp, cpp, true, { lab: false, nums: true, zoom: 2 }), ch: m.ch, a: m.a, ex: (bad + 1) + ' つめが <b>' + CP.degName(cpp[bad].n - cfp[bad]) + '</b>（不協和）。他は 協和音程。', exFig: CP.fig(key, cfp, cpp, true, { lab: true, nums: true, zoom: 2, bad: [bad * 4] }) };
    }
    throw new Error('conFind');
  });

  /* =================== c03 声部の 動き =================== */
  var MOT = { par: '平行進行', sim: '同進行', con: '反進行', obl: '斜進行' };
  var MOTEX = { par: '<b>同じ向き</b> で、<b>同じ 音程</b> を たもって 動く', sim: '<b>同じ向き</b> に 動くが、音程は かわる', con: '<b>反対の 向き</b> に 動く', obl: '<b>片方が 動かず</b>、もう 片方だけ 動く' };
  // 2 つの 縦の 関係：cf（下の声）が a → a+cd、対位線が a+v1 → a+v1+pd
  function mkMotion(R, kind) {
    for (var t = 0; t < 400; t++) {
      var key = rkey(R), a = ri(0, 3, R), cd = pick([-2, -1, 1, 2], R), v1 = pick([2, 4, 5, 7], R), pd, sg = cd > 0 ? 1 : -1;
      if (kind === 'par') pd = cd;
      else if (kind === 'sim') pd = sg * pick([1, 2, 3], R);
      else if (kind === 'con') pd = -sg * pick([1, 2, 3], R);
      else if (R() < 0.5) { pd = pick([-2, -1, 1, 2], R); cd = 0; } else pd = 0;
      if (kind === 'sim' && pd === cd) continue;
      return fin(key, a, cd, v1, pd);
    }
    throw new Error('motion ' + kind);
  }
  function fin(key, a, cd, v1, pd) {
    var c = [a, a + cd], p = [a + v1, a + v1 + pd], v2 = p[1] - c[1], cl = [CP.cls(CP.mid(key, p[0]) - CP.mid(key, c[0])), CP.cls(CP.mid(key, p[1]) - CP.mid(key, c[1]))];
    if (v1 < 2 || v2 < 2 || v2 > 9 || cl[0] === 'D' || cl[1] === 'D') return null;
    return { key: key, cf: c, cp: p, vs: [v1, v2], cls: cl };
  }
  function motion(R, kind) { for (var t = 0; t < 200; t++) { var m = mkMotion(R, kind); if (m) return m; } throw new Error('motion2 ' + kind); }
  var motFig = function (mo, o) { var cf = CP.place(mo.key, mo.cf, true), sh = cf[0] - mo.cf[0]; return CP.fig(mo.key, cf, mo.cp.map(function (n) { return { n: n + sh, b: 4 }; }), true, Object.assign({ lab: false, nums: false, sp: 52, zoom: 1.8 }, o || {})); };
  add('motName', 'c03', 1, function (R) {
    var k = pick(['par', 'sim', 'con', 'obl'], R), mo = motion(R, k), m = textMc(R, MOT[k], Object.keys(MOT).map(function (x) { return MOT[x]; })), cf = CP.place(mo.key, mo.cf, true), sh = cf[0] - mo.cf[0];
    return { q: '2 つの 声部の 動きは どれ？', fig: motFig(mo), ch: m.ch, a: m.a, ex: '<b>' + MOT[k] + '</b>：' + MOTEX[k] + '。', exFig: motFig(mo, { lab: true }), play: playOf({ key: mo.key, cf: cf, cp: mo.cp.map(function (n) { return { n: n + sh, b: 4 }; }), above: true }) };
  });
  add('motDef', 'c03', 1, function (R) {
    var k = pick(Object.keys(MOT), R), m = textMc(R, MOT[k], Object.keys(MOT).map(function (x) { return MOT[x]; }));
    return { q: MOTEX[k] + ' ── この 動きの 名前は？', ch: m.ch, a: m.a, ex: '<b>' + MOT[k] + '</b>：' + MOTEX[k] + '。' };
  });
  function badMotion(R, kind) {
    for (var t = 0; t < 600; t++) {
      var key = rkey(R), a = ri(0, 3, R), cd = pick([-2, -1, 1, 2], R), sg = cd > 0 ? 1 : -1, v1, v2, m;
      if (kind === 'p5') { v1 = 4; v2 = 4; } else if (kind === 'p8') { v1 = 7; v2 = 7; } else { v1 = pick([2, 5], R); v2 = pick([4, 7], R); }
      var pd = cd + v2 - v1;
      if (kind === 'ok' ? (pd === 0 || (pd > 0) === (cd > 0)) : kind === 'hid' ? (pd === 0 || (pd > 0) !== (cd > 0)) : false) continue;
      m = fin(key, a, cd, v1, pd); if (!m) continue;
      if (kind === 'p5' || kind === 'p8') { if (m.cls[0] !== 'P' || m.cls[1] !== 'P') continue; }
      else if (m.cls[0] !== 'I' || m.cls[1] !== 'P') continue;
      return m;
    }
    throw new Error('badMotion ' + kind);
  }
  var BM = { p5: '連続5度', p8: '連続8度', hid: '隠伏5度・8度', ok: '問題なし' };
  add('motBad', 'c03', 2, function (R, st) {
    var k = pick(['p5', 'p8', 'hid', 'ok'], R), mo = badMotion(R, k), m = textMc(R, BM[k], Object.keys(BM).map(function (x) { return BM[x]; }));
    var why = { p5: '5度 → 5度 を <b>同じ向き</b> に（平行して）進むので 連続5度。', p8: '8度 → 8度 を <b>同じ向き</b> に 進むので 連続8度。', hid: '3度・6度から <b>同じ向き</b> に 5度・8度へ ぶつかる ので 隠伏5度・8度。', ok: '完全音程に 向かうが <b>反対の 向き</b>（反進行）なので 問題なし。' };
    return { q: '2 声部の この 動きは どう？', fig: motFig(mo), ch: m.ch, a: m.a, ex: '<b>' + BM[k] + '</b>：' + why[k], exFig: motFig(mo, { lab: true, bad: k === 'ok' ? [] : [4] }) };
  });
  add('motRule', 'c03', 2, function (R) {
    return factQ(R, [
      ['完全協和音程（5度・8度）に ぶつかる とき、安全な 動きは？', '<b>反進行</b>（反対の 向き）', ['平行進行', '同進行（同じ向き）', 'どんな 動きでも よい'], '完全音程へは <b>反進行</b> か <b>斜進行</b> で 入る。同じ向きは 連続・隠伏に なる。'],
      ['連続5度・連続8度が 禁止 されて いる 理由は？', '2 声が 1 つに 聞こえて <b>独立性</b> が うしなわれる から', ['音が 高く なる から', '和音が 4 つ に なる から', '歌えない 音が 出る から'], '2 つの 声部が ぴったり くっついて 動くと、<b>別々の メロディー に 聞こえなく</b> なる。'],
      ['もっとも よく 使うと よい 動きは？', '<b>反進行</b>', ['平行進行', 'ずっと 斜進行', 'すべて 同進行'], '反進行は 声部の 独立性が もっとも 高い。対位法の 基本。'],
      ['3度や 6度 の 平行進行 は？', '<b>続けて よい</b>（3 回まで）', ['禁止', '5 回 以上 続ける', '8度に しなければ ならない'], '不完全協和音程の 平行は よいが、長く 続くと 独立性が うすれるので <b>3 回 まで</b>。']
    ]);
  });

  /* =================== c04 第1類（1対1） =================== */
  add('cp1Rule', 'c04', 1, function (R) {
    return factQ(R, [
      ['第1類 対位法では 定旋律 1 音に 対位線 何音？', '<b>1 音</b>（1対1）', ['2 音', '4 音', '3 音'], '第1類は <b>音符対音符</b>。どちらも 全音符で、すべて 協和音程。'],
      ['第1類の 最初の 音程は？', '<b>完全協和音程</b>（1度・5度・8度）', ['2度', '3度の みで よい', '7度'], '最初と 最後は <b>完全協和音程</b>。上に つけるときは 5度も 可。下に つけるときは 1度か 8度。'],
      ['第1類の 最後の 音程は？', '<b>1度か 8度</b>', ['5度', '3度', '6度'], '最後は 1度（ユニゾン）か 8度で おわる。'],
      ['第1類の 終止の ひとつ前の 音程は？（上に つける とき）', '<b>6度</b>（導音）', ['3度', '5度', '4度'], '対位線が 導音（ハ長調では シ）に なり、主音（ド）へ <b>反進行</b> で 8度に おさまる。下に つける ときは 3度。'],
      ['第1類の 途中で ふつう さける 音程は？', '<b>1度（ユニゾン）</b>', ['3度', '6度', '5度'], '途中の 1度は 2 声が 重なって 独立性が うすれる ので、最初と 最後だけに する。']
    ]);
  });
  add('cp1Find', 'c04', 2, function (R, st) {
    var b = fbuild(1, ['dis', 'par', 'leap', 'rep', 'leapRec'], R), is = b.issues[0], bar = is.bar, L1 = b.cf.length;
    var opts = [bar]; while (opts.length < 4) { var x = ri(0, L1 - 1, R); if (opts.indexOf(x) < 0) opts.push(x); }
    var m = textMc(R, (bar + 1) + ' 小節め', opts.slice(1).map(function (x) { return (x + 1) + ' 小節め'; }));
    return { q: '第1類の 対位線。<b>まちがい</b> が ある 小節は？（連続の ときは 後ろの 小節）', fig: fig(b, { lab: false }), ch: m.ch, a: m.a, ex: (bar + 1) + ' 小節め：' + msgs(b) + '。', exFig: fig(b, { bad: badT(b) }), play: playOf(b) };
  });
  add('cp1Name', 'c04', 2, function (R, st) {
    var ks = ['dis', 'par', 'leap', 'rep', 'leapRec'], b = fbuild(1, ks, R), kind = b.issues[0].k, m = textMc(R, KN[kind], ks.map(function (k) { return KN[k]; }));
    return { q: '赤く しなくても わかる？ この 対位線の <b>まちがい</b> は どれ？', fig: fig(b, { lab: false }), ch: m.ch, a: m.a, ex: '<b>' + KN[kind] + '</b>：' + msgs(b) + '。', exFig: fig(b, { bad: badT(b) }), play: playOf(b) };
  });
  add('cp1Fill', 'c04', 3, function (R) {
    for (var t = 0; t < 40; t++) {
      var b = rbuild(1, R), L1 = b.cf.length, i = ri(2, L1 - 3, R), sg = b.above ? 1 : -1, c = b.cf[i], good = b.cp[i].n, cands = [];
      for (var s = (b.above ? 0 : -9); s <= (b.above ? 9 : 0); s++) { var n = c + s; if (n === good) continue; var cp2 = b.cp.map(function (x) { return Object.assign({}, x); }); cp2[i].n = n; if (CP.check({ key: b.key, cf: b.cf, cp: cp2, above: b.above, sp: 1 }).length) cands.push(n); }
      if (cands.length < 3) continue;
      var pick3 = shuffle(cands, R).slice(0, 3), lab = function (n) { return CP.name(b.key, n) + '（' + CP.degName(Math.abs(n - c)) + '）'; };
      var m = textMc(R, lab(good), pick3.map(lab));
      var cpq = b.cp.map(function (x) { return Object.assign({}, x); });
      return { q: kname(b.key) + '。<b>？</b> に 入る 音は？（ルールを まもる 音を えらぶ）', fig: fig(b, { q: [i], qLab: [i], lab: false }), ch: m.ch, a: m.a, ex: '<b>' + lab(good) + '</b> が 正解。ほかの 音は 不協和・連続5度（8度）・跳躍の まちがい などで ルール違反に なる。', exFig: fig(b, { lab: true }), play: playOf(b) };
    }
    throw new Error('cp1Fill');
  });
  add('cp1End', 'c04', 2, function (R) {
    var b = rbuild(1, R), above = b.above, L1 = b.cf.length, c = b.cf[L1 - 2], n = b.cp[L1 - 2].n;
    var lab = function (x) { return CP.name(b.key, x) + '（' + CP.degName(Math.abs(x - c)) + '）'; }, ans = lab(n), wr = [];
    [1, 3, 4, 6, 7].forEach(function (s) { var x = c + (above ? s : -s); if (lab(x) !== ans && wr.indexOf(lab(x)) < 0) wr.push(lab(x)); });
    var m = textMc(R, ans, wr);
    return { q: kname(b.key) + '。定旋律の 終わりは「' + CP.name(b.key, 1) + ' → ' + CP.name(b.key, 0) + '」。対位線を ' + (above ? '上' : '下') + ' に つける とき、終止の ひとつ前の 音は？（導音 を えらぶ）', fig: fig(b, { q: [L1 - 2], qLab: [L1 - 2], lab: false, nums: true }), ch: m.ch, a: m.a, ex: '<b>' + ans + '</b>。導音（' + CP.name(b.key, 6) + '）が 主音へ 解決して ' + (above ? '8度' : '1度か 8度') + 'に おさまる。', exFig: fig(b, { lab: true }), play: playOf(b) };
  });

  /* =================== c05 第2類（2対1） =================== */
  add('sp2Rule', 'c05', 1, function (R) {
    return factQ(R, [
      ['第2類 対位法では 定旋律 1 音に 対位線 何音？', '<b>2 音</b>（2分音符 2 つ）', ['1 音', '4 音', '3 音'], '第2類は <b>2対1</b>。定旋律が 全音符なら 対位線は 2分音符 2 つ。'],
      ['第2類で 強拍（1拍め）の 音は？', '<b>協和音程</b> でなければ ならない', ['不協和でも よい', '好きに えらべる', '5度だけ'], '強拍は かならず 協和音程。<b>弱拍</b> にだけ 条件つきで 不協和が 来られる。'],
      ['第2類で 弱拍に 不協和音程が 来て よい のは？', '<b>順次進行の 経過音</b>（同じ向きで 2度ずつ）', ['跳躍で 入る とき', '同じ音の くりかえし', 'いつでも'], '弱拍の 不協和は <b>経過音</b>（前も 後ろも 同じ向きに 順次進行）の ときだけ。'],
      ['第2類の 最後の 小節は？', '<b>全音符 1 つ</b>（1度か 8度）', ['2分音符 2 つ', '4分音符 4 つ', '休符'], '最後は 第1類と 同じ。全音符で 1度か 8度に おわる。'],
      ['第2類で さけなければ ならない のは？', '<b>強拍から 強拍へ の 連続5度・8度</b>', ['3度の 平行', '6度の 平行', '反進行'], '間に 弱拍の 音が はさまって いても、強拍から 強拍への 連続5度・8度は 禁止。']
    ]);
  });
  add('sp2Find', 'c05', 2, function (R) {
    var b = fbuild(2, ['dis', 'par', 'leap', 'rep'], R, { short: true }), bar = b.issues[0].bar, L1 = b.cf.length, opts = [bar];
    while (opts.length < 4) { var x = ri(0, L1 - 1, R); if (opts.indexOf(x) < 0) opts.push(x); }
    var m = textMc(R, (bar + 1) + ' 小節め', opts.slice(1).map(function (x) { return (x + 1) + ' 小節め'; }));
    return { q: '第2類の 対位線。<b>まちがい</b> が ある 小節は？', fig: fig(b, { lab: false }), ch: m.ch, a: m.a, ex: (bar + 1) + ' 小節め：' + msgs(b) + '。', exFig: fig(b, { bad: badT(b) }), play: playOf(b) };
  });
  add('sp2Name', 'c05', 2, function (R) {
    var ks = ['dis', 'par', 'leap', 'rep'], b = fbuild(2, ks, R, { short: true }), kind = b.issues[0].k, m = textMc(R, KN[kind], ks.map(function (k) { return KN[k]; }));
    return { q: 'この 第2類の 対位線の <b>まちがい</b> は どれ？', fig: fig(b, { lab: false }), ch: m.ch, a: m.a, ex: '<b>' + KN[kind] + '</b>：' + msgs(b) + '。', exFig: fig(b, { bad: badT(b) }), play: playOf(b) };
  });
  add('sp2Weak', 'c05', 2, function (R) {
    return factQ(R, [
      ['弱拍の 音が 不協和でも よい のは？（ド → レ → ミ の レ）', '前後が <b>同じ 向きの 順次進行</b>（経過音）', ['前後が 跳躍', '前の 音と 同じ 高さ', '次の 音が 反対向き'], '「ド → <b>レ</b> → ミ」の ように 同じ向きに 順次で つなぐ レが 経過音。'],
      ['ド → レ → ド の レは 弱拍で 不協和 のとき？', '<b>不可</b>（刺繍音は 第2類では 使えない）', ['可', '強拍なら 可', 'いつでも 可'], '行って もどる 動き（<b>刺繍音</b>）は、厳格対位法の 第2類では 使わない。経過音だけ。'],
      ['弱拍の 音が 跳躍で 入る とき、不協和は？', '<b>不可</b>', ['可', '2度なら 可', '5度なら 可'], '跳躍で 入る 不協和は 禁止。<b>順次進行</b> で 入って 順次進行で 出る。'],
      ['強拍が 不協和 の とき は？', '<b>不可</b>', ['可', '経過音なら 可', '弱拍の あとなら 可'], '強拍（1拍め）は 協和音程 のみ。']
    ]);
  });

  /* =================== c06 第3類・第4類・第5類 =================== */
  add('spName', 'c06', 1, function (R) {
    var sp = pick([1, 2, 3, 4, 5], R), b = rbuild(sp, R, { short: true }), m = textMc(R, SPN[sp], [1, 2, 3, 4, 5].map(function (k) { return SPN[k]; }));
    var why = { 1: '定旋律 1 音に 対位線 1 音（全音符）', 2: '定旋律 1 音に 対位線 2 音（2分音符）', 3: '定旋律 1 音に 対位線 4 音（4分音符）', 4: '対位線が <b>小節線を またいで</b> タイで つながれる（シンコペーション）', 5: '2分音符・4分音符・タイが <b>まざって</b> いる' };
    return { q: 'この 対位法は どの 種類？', fig: fig(b, { lab: false }), ch: m.ch, a: m.a, ex: '<b>' + SPN[sp] + '</b>：' + why[sp] + '。', exFig: fig(b, { lab: true }), play: playOf(b) };
  });
  add('sp3Rule', 'c06', 2, function (R) {
    return factQ(R, [
      ['第3類 対位法では 定旋律 1 音に 対位線 何音？', '<b>4 音</b>（4分音符 4 つ）', ['1 音', '2 音', '8 音'], '第3類は <b>4対1</b>。最後の 小節だけ 全音符。'],
      ['第3類で 協和音程で なければ ならない 拍は？', '<b>1拍め と 3拍め</b>', ['すべての 拍', '1拍めだけ', '4拍め だけ'], '4分音符の うち <b>1拍め と 3拍め</b> は 協和音程。2拍め・4拍めには 経過音の 不協和が 来られる。'],
      ['第3類で 不協和が 来られる 拍は？', '<b>2拍め・4拍め</b>（経過音・刺繍音 として）', ['1拍め', '3拍め', 'どの 拍でも'], '弱い 拍（2・4拍め）に 順次進行の <b>経過音</b> や <b>刺繍音</b> として。'],
      ['第3類で「ド → レ → ド」の レ（弱拍・不協和）は？', '<b>使える</b>（刺繍音）', ['使えない', '強拍なら 使える', '跳躍なら 使える'], '2度 上がって すぐ もどる ＝ <b>刺繍音</b>。第2類（2分音符）では 使えないが、第3類・第5類の 4分音符なら OK。'],
      ['第3類で 終止の ひとつ前（最後の 4分音符）は？', '<b>導音</b>', ['属音', '主音', '上主音'], '第1・2類と 同じく 終止の 直前は 導音（上に つける とき 6度）。']
    ]);
  });
  add('suspRule', 'c06', 2, function (R) {
    return factQ(R, [
      ['第4類 対位法の 特徴は？', '対位線が <b>小節線を またいで タイ</b> で つながる（シンコペーション）', ['4分音符 4 つ', '全音符 だけ', '休符 だけ'], '弱拍（3拍め）に 入った 音が 次の 小節の 頭まで つながる。この ときに <b>掛留（けいりゅう）</b> が 生まれる。'],
      ['掛留で ぶつかった 不協和音は どう 解決する？', '<b>2度 下行</b> する', ['2度 上行', '3度 跳躍', '同じ音で 保つ'], '不協和に なった 音は <b>2度 下</b> へ 解決して 協和音程に。'],
      ['対位線を 上に つける ときの 掛留の 音程の 進み方は？', '<b>7度 → 6度</b>（ほかに 4度 → 3度・9度 → 8度）', ['2度 → 3度', '5度 → 6度', '6度 → 7度'], '上の 声が 2度 下がって 7度から 6度（または 4度から 3度）に 解決する。'],
      ['対位線を 下に つける ときの 掛留の 音程の 進み方は？', '<b>2度 → 3度</b>（下の 声が 下がる）', ['7度 → 6度', '6度 → 7度', '5度 → 4度'], '下の 声が 下に 解決 するので、上から 見ると <b>2度 → 3度</b> に なる。'],
      ['掛留の 不協和が 出る 拍は？', '<b>強拍</b>（小節の 頭）', ['弱拍', '3拍め', '2拍め'], 'シンコペーションで 強拍に 不協和が ぶつかり、<b>弱拍で 解決</b> する。']
    ]);
  });
  add('suspFig', 'c06', 3, function (R) {
    for (var t = 0; t < 60; t++) {
      var b = rbuild(4, R, { short: true }), tl = CP.timeline(b.cp), hit = null;
      tl.forEach(function (x, j) { if (!x.rest && j > 0 && tl[j - 1].tie && x.t % 4 === 0) { var c = b.cf[x.t / 4], s = (x.n - c) * (b.above ? 1 : -1); var sm = Math.abs(CP.mid(b.key, x.n) - CP.mid(b.key, c)); if (CP.cls(sm) === 'D' && sm % 12 !== 6 && !hit) hit = { x: x, st: s }; } });
      if (!hit) continue;
      var correct = CP.degName(hit.st), m = textMc(R, correct, ['2度', '4度', '7度', '9度', '3度', '6度'].filter(function (x) { return x !== correct; }));
      return { q: '赤い 音は 前の 小節から つながって 不協和に ぶつかった「掛留」。何度の 不協和？', fig: fig(b, { lab: false, bad: [hit.x.t] }), ch: m.ch, a: m.a, ex: '赤い 音は <b>' + correct + '</b>（不協和）。このあと <b>2度 下行</b> して 協和音程に 解決する。', exFig: fig(b, { lab: true, bad: [hit.x.t] }), play: playOf(b) };
    }
    throw new Error('suspFig');
  });
  add('nctKind', 'c06', 2, function (R) {
    var NK = ['経過音', '刺繍音', '掛留'];
    for (var t = 0; t < 80; t++) {
      var sp = pick([3, 5, 5, 4], R), b = rbuild(sp, R, { short: true }), tl = CP.timeline(b.cp), hits = [];
      tl.forEach(function (x, j) {
        if (x.rest) return; var c = CP.cfAt(b.cf, x.t); if (CP.cls(CP.mid(b.key, x.n, x.acc) - CP.mid(b.key, c)) !== 'D') return;
        var pv = tl[j - 1], nx = tl[j + 1];
        if (pv && pv.tie && x.t % 4 === 0) hits.push({ x: x, k: 2 });
        else if (pv && nx && !pv.rest && !pv.tie) { var d1 = x.n - pv.n, d2 = nx.n - x.n; hits.push({ x: x, k: d1 === d2 ? 0 : 1 }); }
      });
      if (!hits.length) continue;
      var want = pick([0, 1, 2], R), hs = hits.filter(function (h) { return h.k === want; }), h = hs.length ? pick(hs, R) : pick(hits, R), m = textMc(R, NK[h.k], NK.concat(['倚音']));
      var why = ['前後が <b>同じ 向きの 2度</b> で つながる → <b>経過音</b>', '2度 動いて <b>もとの 音に もどる</b> → <b>刺繍音</b>', '前の 小節から <b>タイで つながって</b> 強拍で ぶつかり、2度 下がって 解決 → <b>掛留</b>'][h.k];
      return { q: '赤い 音は 不協和だけど 正しい 使い方。何と いう 音？', fig: fig(b, { lab: false, bad: [h.x.t] }), ch: m.ch, a: m.a, ex: why + '。', exFig: fig(b, { lab: true, bad: [h.x.t] }), play: playOf(b) };
    }
    throw new Error('nctKind');
  });
  add('sp5Rule', 'c06', 1, function (R) {
    return factQ(R, [
      ['第5類（華麗対位法）とは？', '第1〜4類を <b>まぜて</b> 自由に 動く', ['全音符だけ', '8分音符 だけ', '1 声だけ'], '第5類は これまでの <b>全種類 を ミックス</b>。2分・4分・8分音符や タイを 自由に まぜる（このアプリの 実践では 2分・4分・タイ）。'],
      ['第5類で 強拍に 不協和が 来て よい のは？', '前から <b>タイで つながった 掛留</b>（2度 下行で 解決）', ['跳躍で 入った 音', '4分音符なら いつでも', 'どんな ときも 不可'], '強拍の 不協和は <b>掛留</b> だけ。タイの 前半（準備）は 協和で、2度 下がって 解決する。'],
      ['掛留で 使わない 組み合わせは？', '上の 声の <b>2 → 1</b>・下の 声の <b>7 → 8</b>', ['上の 声の 7 → 6', '上の 声の 4 → 3', '下の 声の 2 → 3'], '上の 9 → 8 は よいが、上の 2 → 1（同じ音へ 解決）と 下の 7 → 8 は 使わない。'],
      ['第5類で 使える 音符の 組み合わせは？', '全音符・2分・4分・（8分）・タイ など <b>自由に まぜる</b>', ['4分音符 だけ', '全音符 だけ', '2分音符 だけ'], '旋律らしい 流れの ある 対位線を 作る。バッハの 音楽へ つながる。'],
      ['厳格対位法で 学ぶ ことは？', '<b>声部の 独立性</b> と ルールの 基本', ['和音の 名前', '楽器の 名前', '調号の 数'], '2 声を 横に 美しく 動かす 力が、和声や 作曲の 土台に なる。']
    ]);
  });

  /* =================== 授業 =================== */
  var hasDis = function (b) { return b.cp.some(function (x) { return !x.rest && CP.cls(CP.mid(b.key, x.n) - CP.mid(b.key, b.cf[Math.min(b.cf.length - 1, Math.floor(CP.timeline(b.cp).filter(function (y) { return y.i === b.cp.indexOf(x); })[0].t / 4))])) === 'D'; }); };
  var tryB = function (sp, above, pis, need) { var fb = null; for (var i = 0; i < pis.length; i++) for (var sd = 1; sd < 60; sd++) { var r = build(sp, above, 0, pis[i], sd); if (r && !fb) fb = r; if (r && (!need || hasDis(r))) return r; } return fb; };
  var ex1 = tryB(1, true, [5, 4, 0]), ex1b = tryB(1, false, [5, 4, 0]), ex2 = tryB(2, true, [5, 4, 0], true), ex3 = tryB(3, true, [5, 4], true), ex4 = tryB(4, true, [4, 6, 0]), ex5 = (function () {   // 第5類の 譜例：タイ（掛留）を ふくみ、旋律の 形が きれいな もの
    var fb = null;
    for (var sd = 1; sd < 160; sd++) { var r = build(5, true, 0, [5, 4, 0][sd % 3], sd); if (!r) continue; fb = fb || r;
      var ties = r.cp.filter(function (x) { return x.tie; }).length, L = r.cf.length, cad = r.cp.length > 3 && r.cp[r.cp.length - 4].tie;
      var fl = {}; r.cp.forEach(function (x, i) { if (i + 3 < r.cp.length) { var k = [0, 1, 2, 3].map(function (d) { return r.cp[i + d].n - r.cp[i].n; }).join(); fl[k] = (fl[k] || 0) + 1; } });
      var rep = Object.keys(fl).some(function (k) { return fl[k] > 1 && k !== '0,0,0,0'; });
      if (ties >= 2 && cad && !rep && hasDis(r) && !CP.advice(r).length) return r; }
    return fb;
  })();
  var pf = function (b, o) { return b ? fig(b, o) : { html: '' }; };
  var fl = function (sp, k, seed, above) { try { var R = GK.rng(seed); for (var t = 0; t < 40; t++) { var cf = CP.place(0, CP.CFS[t % CP.CFS.length], above), f = CP.flawed(0, cf, above, sp, k, R); if (f) return { key: 0, cf: cf, cp: f.cp, above: above, sp: sp, issues: f.issues }; } } catch (e) {} return null; };
  // 第2類：「強拍 → 強拍」の 連続（間に 弱拍が ある 形）の 例
  var flSS = (function () { for (var sd = 1; sd < 80; sd++) { var f = fl(2, 'par', sd, true); if (f && f.issues.every(function (x) { return /強拍から 強拍/.test(x.msg); })) return f; } return fl(2, 'par', 6, true); })();
  var flDis = fl(1, 'dis', 2, true), flPar = fl(1, 'par', 5, true), flLeap = fl(1, 'leap', 3, true);
  var mo = function (k) { return motion(GK.rng(k.length * 31 + 5 + (k === 'sim' ? 3 : 0)), k); };
  GK.CPDEF = [
    {
      id: 'c01', title: '旋律の 基本', en: 'Melody Basics', sym: '〰', goal: '定旋律と 歌いやすい 旋律の 決まりが わかる',
      cards: [
        { k: '✨ ひとことで言うと', h: '対位法は「2 つの メロディー を 重ねる」', b: '<b>和声法</b> は 和音（縦）、<b>対位法</b> は メロディー（横）。もとに なる 旋律が <b>定旋律</b>、そこへ つける 旋律が <b>対位線</b>。2 つが 別々に 歌えて（<b>声部の 独立性</b>）ひとつに とけあう のが ねらい。きびしい 規則で 練習する この 書き方を <b>厳格対位法</b> と いう。（<b>声部</b> ＝ ひとつ ひとつの 旋律の パート）', fig: pf(ex1, { lab: false }) },
        { k: 'ポイント 1', h: '定旋律の 作り方', b: '<b>主音で はじまり</b>、<b>上主音 → 主音</b> で おわる（<b>主音</b> ＝ 調の 中心の 音、ハ長調なら ド。<b>上主音</b> ＝ 主音の 2度 上、ハ長調なら レ）。おもに <b>順次進行</b>。最高音は <b>1 回</b>。音符は <b>すべて 全音符</b>、長さは <b>8〜14 小節</b>ぐらい、音域は <b>10度</b> くらいまで。<b>順次進行</b> ＝ となりの 音へ 2度で 進む こと。<b>跳躍</b> ＝ 3度 以上 はなれた 音へ とぶ こと。最高音の ことを <b>頂点</b> とも いう。', fig: cfScore(0, CP.CFS[0], { labs: ['', '', '', '', '', '', '頂点', '', '', '2度', '主音'].slice(0, CP.CFS[0].length) }) },
        { k: 'ポイント 2', h: '跳躍の ルール', b: '4度・5度の 跳躍の あとは <b>反対向きの 順次進行</b> で もどる。<b>6度 以上</b> の 跳躍、<b>増4度・減5度</b>、<b>同じ音の くりかえし</b> は さける。<b>大きな 跳躍（4度 以上）を 同じ 向きに 続ける</b> のも、和音の 分散の ように なるので さける。<b>増4度・減5度</b> ＝ ファ と シ の 間の ように 全音 3 つぶんの、歌いにくい 音程。', fig: row2(cfScore(0, [0, 4, 3, 2], { labs: ['', '跳ぶ', 'もどる', ''] }), cfScore(0, [0, 5, 4, 3], { bad: [1], labs: ['', '6度跳躍', '', ''] }), '○ 跳んで 反対へ もどる', '✕ 6度の 跳躍') },
        MEMO('旋律の 合言葉', '歌えるメロディーが 基本。', [['順次進行が 中心', '跳ぶ ときは 4度・5度まで'], ['跳んだら 反対へ 順次で もどる', '同じ音の くりかえしは しない'], ['頂点は 1 回', '主音で はじまり「2度 → 主音」で おわる']])
      ],
      sum: ['対位法 ＝ 2 つ以上の メロディーを 独立に 重ねる 技術', '定旋律は 主音で はじまり「上主音 → 主音」で おわる。頂点は 1 回', '跳躍は 5度まで。跳んだら 反対向きの 順次進行で もどる'],
      types: ['cfRule', 'cfEnd', 'cfFlaw']
    },
    {
      id: 'c02', title: '協和と 不協和', en: 'Consonance & Dissonance', sym: '⚖', goal: '2 声の 音程の 協和・不協和を 分けられる',
      cards: [
        { k: '✨ ひとことで言うと', h: '2 声の 音程は 3 種類に 分かれる', b: '<b>完全協和</b>（1・5・8度）、<b>不完全協和</b>（3・6度）、<b>不協和</b>（2・4・7度 と 増4度・減5度）。最初に 学ぶ <b>第1類（1対1）</b> では、ぜんぶ 協和音程で 書く。', fig: { html: table(['種類', '音程', 'ひびき'], [['完全協和', '1度・5度・8度', 'からっぽで 安定'], ['不完全協和', '3度・6度', 'やわらかく 豊か'], ['不協和', '2度・4度・7度', 'ぶつかる']], { fs: 15, mw: 420 }) } },
        { k: 'ポイント 1', h: '音程の 数え方', b: '下の音を <b>1</b> と して 上の 音まで 数える。同じ音 ＝ <b>1度</b>、ひとつ 上 ＝ <b>2度</b>、ド → ソ ＝ <b>5度</b>。8度より 広い 音程は 7 を 引いて 考える：<b>9度 ＝ 2度</b>（不協和）、<b>10度 ＝ 3度</b>（不完全協和）。', fig: { row: [ivFig({ key: 0, a: 0, steps: 4 }, { lab: true, nums: false, zoom: 1.6 }), ivFig({ key: 0, a: 0, steps: 2 }, { lab: true, nums: false, zoom: 1.6 }), ivFig({ key: 0, a: 0, steps: 5 }, { lab: true, nums: false, zoom: 1.6 })] } },
        { k: 'ポイント 2', h: '2 声の 4度は 不協和', b: '和声では 4度が 使える ことも あるが、<b>2 声の 対位法では 4度は 不協和</b> として あつかう。ここは 大きな ちがい。', fig: row2(ivFig({ key: 0, a: 0, steps: 4 }, { lab: true, nums: false, zoom: 1.6 }), ivFig({ key: 0, a: 0, steps: 3 }, { lab: true, nums: false, zoom: 1.6 }), '5度（完全協和）', '4度（不協和）') },
        MEMO('協和の 覚え方', '1・5・8 と 3・6。', [['完全協和 ＝ 1・5・8度', '最初と 最後に 使う 音程'], ['不完全協和 ＝ 3・6度', '途中で いちばん よく 使う'], ['不協和 ＝ 2・4・7度', '2 声では 4度も 不協和']])
      ],
      sum: ['完全協和：1・5・8度、不完全協和：3・6度', '不協和：2・4・7度（と 増4度・減5度）。2 声では 4度も 不協和', '第1類は すべての 音程を 協和音程に する'],
      types: ['conRule', 'conClass', 'conName', 'conFind']
    },
    {
      id: 'c03', title: '声部の 動き', en: 'Types of Motion', sym: '⇄', goal: '4 つの 動きと 連続5度・8度が わかる',
      cards: [
        { k: '✨ ひとことで言うと', h: '2 つの 声の 動きは 4 種類', b: '<b>平行</b>（同じ向き・同じ音程）、<b>同進行</b>（同じ向き・音程は かわる）、<b>反進行</b>（反対向き）、<b>斜進行</b>（片方だけ 動く）。', fig: { col: [row2(motFig(mo('par'), { zoom: 1.9 }), motFig(mo('sim'), { zoom: 1.9 }), '平行', '同進行'), row2(motFig(mo('con'), { zoom: 1.9 }), motFig(mo('obl'), { zoom: 1.9 }), '反進行', '斜進行')] } },
        { k: 'ポイント 1', h: '連続5度・連続8度は 禁止', b: '<b>同じ向き</b> に 動いて <b>5度 → 5度</b>、<b>8度 → 8度</b> に なるのは 禁止。2 声が くっついて ひとつに 聞こえる から。なお、3度・6度の <b>平行</b>は 続けて よいが 3 回まで（長く 続くと 2 声が ひとつに 聞こえる）。', fig: row2(motFig(badMotion(GK.rng(7), 'p5'), { lab: true, bad: [4], zoom: 1.7 }), motFig(badMotion(GK.rng(9), 'p8'), { lab: true, bad: [4], zoom: 1.7 }), '✕ 連続5度', '✕ 連続8度') },
        { k: 'ポイント 2', h: '隠伏と 安全な 入り方', b: '3度・6度から <b>同じ向き</b> に 動いて 5度・8度に 入るのも さける（これを <b>隠伏</b> と いう）。完全協和（1・5・8度）へは <b>反進行</b> で 入る と 安全。', fig: row2(motFig(badMotion(GK.rng(3), 'hid'), { lab: true, bad: [4], zoom: 1.7 }), motFig(badMotion(GK.rng(4), 'ok'), { lab: true, zoom: 1.7 }), '✕ 隠伏5度・8度', '○ 反進行で 5度・8度へ') },
        MEMO('動きの 合言葉', '完全音程へは 反対向きで。', [['平行 ＝ 同じ向き・同じ音程', '3・6度の 平行は 3 回まで OK（同じ 音程が 4 つ 並ぶ まで）'], ['反進行が いちばん 独立性が 高い', '斜進行も 安全'], ['5度・8度へ 同じ向きは NG', '連続 と 隠伏']])
      ],
      sum: ['動きは 平行・同進行・反進行・斜進行 の 4 種類', '同じ向きの 5度→5度・8度→8度は 禁止（連続）', '完全音程へは 反進行か 斜進行で 入る'],
      types: ['motDef', 'motName', 'motBad', 'motRule']
    },
    {
      id: 'c04', title: '第1類（1対1）', en: 'First Species', sym: '①', goal: '音符対音符の 対位線を 作って 直せる',
      cards: [
        { k: '✨ ひとことで言うと', h: '第1類は「全音符 対 全音符」', b: '定旋律 1 音に 対位線 1 音。ぜんぶ <b>協和音程</b>。最初と 最後は <b>完全協和</b>、途中は 3度・6度 を 中心に <b>反進行</b> を 多めに。', fig: pf(ex1, { zoom: 2 }) },
        { k: 'ポイント 1', h: '作り方の 手順', b: '① 最初：<b>8度</b>（または 5度・1度） ② 最後：<b>8度か 1度</b> ③ 終止の ひとつ前：<b>導音</b>（主音の 半音 下の 音。ハ長調なら シ。上に つける とき 6度） ④ その 間：3度・6度 を 中心に、連続5度・8度を さけて 順次進行で。<b>終止</b> ＝ 曲の おわり。例：定旋律が レ → ド で おわる とき、対位線は シ（導音）→ ド。レ と シ は 6度、最後は ド と ド で 8度。とちゅうで 1度（同じ 音）に すると 声が ひとつに 聞こえるので、1度は 最初と 最後だけ。', fig: pf(ex1, { lab: true, zoom: 2 }) },
        { k: 'ポイント 2', h: '下に つける とき', b: '定旋律の <b>下</b> に つける ことも できる。最初は <b>8度か 1度</b>、終止の 直前は <b>3度</b>（下に 導音）。ルールは 上と 同じ。', fig: pf(ex1b, { zoom: 2 }) },
        { k: 'ポイント 3', h: 'ありがちな まちがい', b: '<b>不協和</b>（4度・7度など）、<b>連続5度・8度</b>、<b>6度 以上の 跳躍</b>。まちがいは 赤く 示される ので、見つけて なおして みよう。', fig: row2(pf(flPar, { lab: false, bad: flPar ? flPar.issues.map(function (x) { return x.t; }) : [], zoom: 1.8 }), pf(flDis, { lab: true, bad: flDis ? flDis.issues.map(function (x) { return x.t; }) : [], zoom: 1.8 }), '✕ 連続5度', '✕ 不協和') },
        MEMO('第1類 チェックリスト', '書き終えたら 確認。', [['はじまり ＝ 完全協和', 'おわり ＝ 1度か 8度'], ['終止の 前 ＝ 導音（6度／3度）', '途中の 1度は NG'], ['連続5度・8度 なし', '跳躍は 5度まで。跳んだら もどる']])
      ],
      sum: ['第1類 ＝ 1対1。ぜんぶ 協和音程', '最初・最後は 完全協和（最後は 1度か 8度）。終止の 前は 導音', '連続5度・8度、大跳躍、同じ音の くりかえしを さける'],
      types: ['cp1Rule', 'cp1End', 'cp1Find', 'cp1Name', 'cp1Fill']
    },
    {
      id: 'c05', title: '第2類（2対1）', en: 'Second Species', sym: '②', goal: '2分音符の 対位線と 経過音の ルールが わかる',
      cards: [
        { k: '✨ ひとことで言うと', h: '第2類は「2 分音符 ふたつ」', b: '定旋律 1 音に 対位線 <b>2 音</b>。<b>強拍</b>（1拍め）は 協和。<b>弱拍</b>（3拍め）は 協和、または <b>経過音</b> として 不協和も OK。ここでは 4分の4拍子。2分音符 2 つの うち 1 つめ（1拍め）が 強拍、2 つめ（3拍め）が 弱拍。最後の 小節だけは 全音符 1 つ。', fig: pf(ex2, { zoom: 2 }) },
        { k: 'ポイント 1', h: '弱拍の 不協和（経過音）', b: '弱拍の 音が 不協和 でも よい のは、前後が <b>同じ向きの 順次進行</b> の とき だけ（<b>経過音</b>）。ド → レ → ド の ように 行って もどる <b>刺繍音</b> は 第2類では 使えない。下の 例の 赤い 数字が 不協和の 弱拍。', fig: pf(ex2, { lab: true, zoom: 2 }) },
        { k: 'ポイント 2', h: '強拍 から 強拍 の 禁則', b: '間に 弱拍の 音が あっても、<b>強拍から 強拍</b> へ <b>同じ向き</b> の <b>5度 → 5度・8度 → 8度</b> は 禁止。もちろん <b>となりどうし</b>（弱拍 → 次の 強拍）の 連続も 禁止。同じ音の くりかえしや 6度 以上の 跳躍が だめ なのも 第1類と 同じ。', fig: pf(flSS, { lab: true, bad: (flSS || { issues: [] }).issues.map(function (x) { return x.t; }), zoom: 2 }) },
        MEMO('第2類 の ポイント', '強拍と 弱拍を 見分ける。', [['強拍 ＝ 協和', '弱拍 ＝ 協和 か 経過音'], ['最後の 小節は 全音符 1 つ', '終止の 前は 導音'], ['強拍 → 強拍 の 連続5度・8度 は NG', '刺繍音は 使えない']])
      ],
      sum: ['第2類 ＝ 2対1。2 分音符 2 つ', '強拍は 協和。弱拍は 協和 か 順次進行の 経過音', '強拍から 強拍への 連続5度・8度は 禁止'],
      types: ['sp2Rule', 'sp2Weak', 'sp2Name', 'sp2Find']
    },
    {
      id: 'c06', title: '第3類・第4類・第5類', en: 'Third to Fifth Species', sym: '③', goal: '4対1・シンコペーション・華麗対位法が わかる',
      cards: [
        { k: '✨ ひとことで言うと', h: '3 つの 発展', b: '<b>第3類</b>：4分音符 4 つ。<b>第4類</b>：タイで つなぐ <b>シンコペーション</b>。<b>第5類</b>：ぜんぶ ミックスした <b>華麗対位法</b>。', fig: pf(ex3, { lab: false, zoom: 2 }) },
        { k: 'ポイント 1', h: '第3類（4対1）', b: '4分音符 4 つ。<b>1拍め・3拍め</b> は 協和、<b>2拍め・4拍め</b> は 順次進行の <b>経過音</b> か <b>刺繍音</b>（2度 動いて もどる）なら 不協和も OK。最後の 小節は 全音符、その 直前の 音は これまでと 同じく <b>導音</b>。（4分音符 4 つの ときは 1拍めが いちばん 強く、3拍めが その次に 強い。この 2 つを 協和に する）', fig: pf(ex3, { lab: true, zoom: 2 }) },
        { k: 'ポイント 2', h: '第4類（シンコペーション）', b: '対位線が <b>小節線を またいで</b> タイで つながる。小節の 頭で 定旋律と ぶつかって <b>不協和</b> に なる ことが ある（<b>掛留</b>）。その 音は <b>2度 下行</b> して 解決する。しくみ：弱拍で 協和だった 音を タイで のばすと、次の 小節の 頭で 定旋律が 動いて ぶつかる。その あと 2度 下がって 協和に もどる ことを <b>解決</b> と いう。', fig: pf(ex4, { lab: true, zoom: 2 }) },
        { k: 'ポイント 3', h: '掛留の 組み合わせ', b: '数字は「ぶつかった ときの 音程 → 解決した あとの 音程」。掛留では 9度と 2度を 分けて 考える。対位線を 上に つける とき：<b>7度 → 6度</b>・<b>4度 → 3度</b>・<b>9度 → 8度</b>。下に つける とき：<b>2度 → 3度</b>（ほかに 9度 → 10度、まれに 4度 → 5度）。数字の 組み合わせで 覚えよう。ただし <b>上の 2 → 1</b>（同じ音へ 解決）と <b>下の 7 → 8</b> は 使わない（上の 9 → 8 は OK）。', fig: { html: table(['対位線の 位置', '掛留の 音程'], [['上', '7 → 6 ・ 4 → 3 ・ 9 → 8'], ['下', '2 → 3 ・ 4 → 5 ・ 9 → 10']], { fs: 15, mw: 420 }) } },
        { k: 'ポイント 4', h: '第5類（華麗対位法）', b: '2分音符・4分音符・タイを <b>まぜて</b>、歌うような 対位線に する。決まりは それぞれの 類と 同じ：<b>強拍は 協和</b>（不協和は 掛留だけ）、弱拍の 不協和は <b>経過音</b>（4分音符なら <b>刺繍音</b> も）。終わりは「ド を タイで のばして 掛留に → シ（導音）へ 下がる → 最後に ド（主音）」が 定番。', fig: pf(ex5, { lab: true, zoom: 2 }) },
        MEMO('第3〜5類の まとめ', 'ルールは 少しずつ ふえる。', [['第3類 ＝ 4対1', '1拍め・3拍め ＝ 協和'], ['第4類 ＝ タイで 掛留', '不協和は 2度 下行で 解決'], ['第5類 ＝ ミックス', '旋律らしさ を 大切に']])
      ],
      sum: ['第3類：4分音符 4 つ。1・3拍めは 協和、2・4拍めは 経過音 OK', '第4類：シンコペーション。不協和の 掛留は 2度 下行で 解決（7→6・4→3・9→8・2→3）', '第5類：ぜんぶを まぜた 華麗対位法。強拍の 不協和は 掛留だけ'],
      types: ['spName', 'sp3Rule', 'suspRule', 'suspFig', 'nctKind', 'sp5Rule']
    }
  ];

  /* =================== 登録 =================== */
  GK.CPDEF.forEach(function (u, i) { u.grp = 'cp'; u.no = 'C' + (i + 1); GK.CPUNITS.push(u); GK.UNIT[u.id] = u; });
  Object.assign(GK.TYPE_NAME, {
    cfRule: '対位法の 基本', cfEnd: '定旋律の 終わり', cfFlaw: '旋律の まちがい', conClass: '協和・不協和', conRule: '音程の 種類', conName: '音程の 度数', conFind: '不協和を 見つける',
    motName: '声部の 動き', motDef: '動きの 名前', motBad: '連続・隠伏', motRule: '動きの 決まり', cp1Rule: '第1類の 決まり', cp1End: '終止の 直前', cp1Find: 'まちがいの 小節', cp1Name: 'まちがいの 名前', cp1Fill: '穴うめ（第1類）',
    sp2Rule: '第2類の 決まり', sp2Weak: '弱拍の 不協和', sp2Name: '第2類の まちがい', sp2Find: '第2類の 小節', spName: '第何類', sp3Rule: '第3類の 決まり', suspRule: '掛留の 決まり', suspFig: '掛留の 不協和', nctKind: '経過音・刺繍音・掛留', sp5Rule: '第5類'
  });
  GK.Q.addTips({
    '2 つの メロディーを 独立に 重ねる。定旋律は 主音で はじまり「上主音 → 主音」で おわる': 'cfRule,cfEnd,cfFlaw',
    '完全協和：1・5・8度、不完全協和：3・6度、不協和：2・4・7度（2 声の 4度も 不協和）': 'conClass,conRule,conName,conFind',
    '5度・8度へは 反進行で。同じ向きの 5度→5度・8度→8度は 禁止': 'motName,motDef,motBad,motRule',
    '第1類：最初と 最後は 完全協和、終止の 前は 導音。連続5度・8度に 注意': 'cp1Rule,cp1End,cp1Find,cp1Name,cp1Fill',
    '第2類：強拍は 協和。弱拍は 順次進行の 経過音 なら 不協和 OK': 'sp2Rule,sp2Weak,sp2Name,sp2Find',
    '第3類：1・3拍めは 協和。第4類：掛留の 不協和は 2度 下行で 解決': 'spName,sp3Rule,suspRule,suspFig,sp5Rule'
  });

  /* =================== 対位法の 実践（第1類〜第4類・長調／短調） =================== */
  var S = Object.assign({ above: true, lv: 1, sp: 1, minor: false }, GK.store.get('cplab', {}));
  (function () { var t = GK.store.get('cplabT', null); if (t && Array.isArray(t.cf) && Array.isArray(t.cp) && Array.isArray(t.model) && t.cp.length === t.model.length) S.t = t; })();   // 書きかけの 課題（次に 開いても 続きから）
  var saveS = function () { GK.store.set('cplab', { above: S.above, lv: S.lv, sp: S.sp, minor: S.minor }); };
  var SPS = [[1, '第1類', '1対1'], [2, '第2類', '2対1'], [3, '第3類', '4対1'], [4, '第4類', '掛留'], [5, '第5類', 'まぜる']];
  // 実践の 記録：類ごとに「上・長／下・長／上・短／下・短」の ★（ヒント 0 回 ＝ ★3、3 回まで ＝ ★2、それ以上 ＝ ★1）
  var COMBO = [['上長', true, false], ['下長', false, false], ['上短', true, true], ['下短', false, true]];
  var recGet = function () { return GK.store.get('cplabRec', {}); };
  var comboKey = function (above, minor) { return (above ? '上' : '下') + (minor ? '短' : '長'); };
  var starsOf = function (h) { return h === 0 ? 3 : h <= 3 ? 2 : 1; };
  function recSave(t) {
    var r = recGet(), k = comboKey(t.above, CP.isMin(t.key)), sp = String(t.sp); r[sp] = r[sp] || {};
    var s0 = r[sp][k] || 0, s1 = starsOf(t.hints); if (s1 > s0) r[sp][k] = s1; GK.store.set('cplabRec', r);
    return { now: s1, best: Math.max(s0, s1), first: !s0 };
  }
  // 単元の「実践」が 終わったか（その 単元の 類で ★2 以上を 1 つ）
  var UNIT_SP = { c04: [1], c05: [2], c06: [3, 4, 5] };
  GK.cpLabDone = function (uid) { var r = recGet(), sps = UNIT_SP[uid]; return !!sps && sps.some(function (sp) { var o = r[sp] || {}; return Object.keys(o).some(function (k) { return o[k] >= 2; }); }); };
  GK.cpLabUnit = function (uid) { return !!UNIT_SP[uid]; };
  // よく まちがえる ルール（課題ごとに 1 回だけ 数える）と、復習する 授業の ページ
  var WEAK_GO = { par3: '#c03/p/3', dis: '#c02/p/0', par: '#c03/p/1', hid: '#c03/p/2', leap: '#c01/p/2', leapRec: '#c01/p/2', rep: '#c01/p/2', tri: '#c01/p/2', cross: '#c04/p/2', uni: '#c04/p/1', start: '#c04/p/1', end: '#c04/p/1', penult: '#c04/p/1', susp: '#c06/p/3' };
  function commitWeak(t) { if (t.show) return; var pr = prefix(t), iss = CP.check({ key: t.key, cf: t.cf, cp: pr.cp, above: t.above, sp: t.sp }, pr.partial); if (iss.length) noteWeak(t, iss); }
  function noteWeak(t, iss) {
    t.seenK = t.seenK || {}; var w = null;
    iss.forEach(function (z) { if (t.seenK[z.k]) return; t.seenK[z.k] = 1; w = w || GK.store.get('cpWeak', {}); w[z.k] = (w[z.k] || 0) + 1; });
    if (w) GK.store.set('cpWeak', w);
  }
  // つぎの おすすめ：第1類から 順に、★2 に とどいていない 組み合わせ
  function nextRec() {
    var r = recGet();
    for (var sp = 1; sp <= 5; sp++) for (var j = 0; j < COMBO.length; j++) if (((r[sp] || {})[COMBO[j][0]] || 0) < 2) return { sp: sp, above: COMBO[j][1], minor: COMBO[j][2] };
    return null;
  }
  function newTask() {
    var R = GK.rng(Math.floor(Math.random() * 1e9)), b = null;
    var pools = CP.CFS.filter(function (p) { return (S.sp < 4 || p.length >= 8) && (S.lv === 1 ? p.length <= 8 : S.lv === 2 ? p.length <= 9 : p.length >= 9); });
    if (!pools.length) pools = CP.CFS;
    for (var t = 0; t < 60 && !b; t++) {
      var key = pick(S.minor ? CP.MINKEYS : CP.KEYS, R), cf = CP.place(key, pick(pools, R), S.above), sl = CP.slots(cf.length, S.sp, R), model = CP.gen(key, cf, S.above, S.sp, R, sl);
      if (model) {   // お手本は 旋律の 形が いちばん よいものを えらぶ
        var sc = function (m) { return CP.advice({ key: key, cf: cf, cp: m, above: S.above }).length; }, bs = sc(model);
        for (var k2 = 0; k2 < 5 && bs > 0; k2++) { var m2 = CP.gen(key, cf, S.above, S.sp, R, sl); if (m2 && sc(m2) < bs) { model = m2; bs = sc(m2); } }
        b = { key: key, cf: cf, model: model, sp: S.sp, above: S.above, sl: sl };
      }
    }
    if (!b) { S.sp = 1; return newTask(); }
    b.cp = b.sl.map(function (x) { return { b: x.b, rest: !!x.rest, tie: !!x.tie, second: !!x.second, n: x.rest ? undefined : null }; });
    b.sel = editable(b)[0]; b.show = false; b.done = false; b.hint = 0; b.hints = 0; b.sug = null; b.msg = '';
    S.t = b;
  }
  function editable(t) { var r = []; t.cp.forEach(function (x, i) { if (!x.rest && !x.second) r.push(i); }); return r; }
  function tOf(t, i) { var s = 0; for (var k = 0; k < i; k++) s += t.cp[k].b; return s; }
  // 書けている ところまで（左から 順に）を 判定する
  function prefix(t) {
    var ed = editable(t), first = -1; ed.forEach(function (i) { if (first < 0 && t.cp[i].n == null) first = i; });
    var cp = first < 0 ? t.cp : t.cp.slice(0, first);
    return { cp: cp.map(function (x) { return x.rest ? { b: x.b, rest: true } : { b: x.b, n: x.n, acc: x.acc || 0, tie: x.tie }; }), partial: first >= 0, first: first };
  }
  function setNote(t, i, n, acc) {
    var x = t.cp[i]; x.n = n; x.acc = acc || 0;
    if (x.tie && t.cp[i + 1] && t.cp[i + 1].second) { t.cp[i + 1].n = n; t.cp[i + 1].acc = x.acc; }
    t.done = false; t.sug = null; t.hint = 0; t.msg = '';
    GK.M.play([[M.str(CP.pit(t.key, n, x.acc)), 0.7]], 110);
  }
  var slotOfT = function (t, tt) { var best = null; editable(t).forEach(function (i) { if (tOf(t, i) <= tt + 1e-9) best = i; }); return best == null ? editable(t)[0] : best; };
  GK.route(/^cplab$/, function () {
    GK.view.innerHTML = '<div class="split"><aside class="panel side"><h3>✍️ 対位法の 実践</h3>' +
      '<p class="note" style="padding:6px 10px">定旋律（全音符）に 対位線を 書こう。<br>① 類・上下・長調／短調を えらぶ<br>② 五線を タップするか ▲▼ で 音を 入れる（左から 順に）<br>③ 書いた ところまで 自動で チェック。こまったら 💡</p>' +
      '<div id="cpSide"></div><button type="button" class="it" data-go="#home/cp"><b>◀ 対位法ラボの ホームへ</b><small>授業・演習・実践・ゲーム</small></button></aside><section class="panel main"><div class="mbody" id="cpbody"></div></section></div>';
    GK.cpLab($('#cpbody'));
  });
  // 授業の「実践」から：その 単元の 類で はじめる
  GK.route(/^cplab\/u\/(c\d\d)$/, function (m) {
    var sps = UNIT_SP[m[1]]; if (sps && sps.indexOf(S.sp) < 0) { S.sp = sps[0]; S.t = null; saveS(); }
    GK.go('#cplab');
  });
  GK.route(/^tools\/cplab$/, function () { GK.go('#cplab'); });
  GK.cpLab = function (body) {
    if (!S.t || S.t.sp !== S.sp || S.t.above !== S.above || CP.isMin(S.t.key) !== S.minor) newTask();
    var seg = function (attr, list, cur) { return '<span class="seg">' + list.map(function (x) { return '<button type="button" data-' + attr + '="' + x[0] + '" aria-pressed="' + (String(cur) === String(x[0])) + '">' + x[1] + '</button>'; }).join('') + '</span>'; };
    body.innerHTML = '<div class="toolw hl cpl"><div class="ctl">' + seg('csp', SPS.map(function (x) { return [x[0], x[1] + '<small>' + x[2] + '</small>']; }), S.sp) +
      seg('ca', [[1, '上に'], [0, '下に']], S.above ? 1 : 0) + seg('cm', [[0, '長調'], [1, '短調']], S.minor ? 1 : 0) + seg('cl', [[1, 'みじかい'], [2, 'ふつう'], [3, 'ながい']], S.lv) + '</div>' +
      '<div class="ctl"><button type="button" class="btn sm" id="cNew">🎲 新しい課題</button><button type="button" class="btn sm" id="cPlay">🔊 聴く</button><button type="button" class="btn sm" id="cHint">💡 ヒント</button><button type="button" class="btn sm" id="cModel">📖 お手本</button><button type="button" class="btn sm" id="cClear">↺ 消す</button></div>' +
      '<div class="out" id="cInfo"></div><div class="hmain hcol"><div class="hleft"><div class="fig sc hstaff" id="cStaff" style="min-height:200px"></div></div><div class="hright"><div class="cpsel" id="cSel"></div><div class="hres" id="cRes"></div></div></div></div>';
    var geo = null;
    body.onclick = function (e) {
      var b = e.target.closest('[data-csp],[data-ca],[data-cm],[data-cl],#cNew,#cPlay,#cModel,#cHint,#cClear,[data-cs],[data-rec]'); if (!b) return;
      var t = S.t, re = false;
      if (b.dataset.csp) { S.sp = +b.dataset.csp; newTask(); re = true; }
      else if (b.dataset.ca) { S.above = b.dataset.ca === '1'; newTask(); re = true; }
      else if (b.dataset.cm) { S.minor = b.dataset.cm === '1'; newTask(); re = true; }
      else if (b.dataset.cl) { S.lv = +b.dataset.cl; newTask(); re = true; }
      else if (b.id === 'cNew') newTask();
      else if (b.id === 'cPlay') { GK.M.play(CP.playOf({ key: t.key, cf: t.cf, cp: t.show ? t.model : prefix(t).cp, above: t.above }).map(function (x) { return [x[0], x[1]]; }), 100); return; }
      else if (b.id === 'cModel') { t.show = !t.show; if (t.show) t.sel = editable(t)[0]; }
      else if (b.dataset.rec) { var nr = nextRec(); if (nr) { S.sp = nr.sp; S.above = nr.above; S.minor = nr.minor; newTask(); re = true; } }
      else if (b.id === 'cClear') { t.cp.forEach(function (x) { if (!x.rest) { x.n = null; x.acc = 0; } }); t.sel = editable(t)[0]; t.msg = ''; t.done = false; }
      else if (b.id === 'cHint') { commitWeak(t); hint(t); }
      else if (b.dataset.cs && t.show) {   // お手本の 解説：◀ ▶ で 1 音ずつ
        var ed0 = editable(t), k0 = ed0.indexOf(t.sel);
        if (b.dataset.cs === 'prev') t.sel = ed0[Math.max(0, k0 - 1)]; else if (b.dataset.cs === 'next') t.sel = ed0[Math.min(ed0.length - 1, k0 + 1)]; else return;
      }
      else if (b.dataset.cs) {
        var a = b.dataset.cs, i = t.sel, x = t.cp[i], ed = editable(t), k = ed.indexOf(i), c = CP.cfAt(t.cf, tOf(t, i));
        if (a === 'prev') t.sel = ed[Math.max(0, k - 1)];
        else if (a === 'next') { commitWeak(t); t.sel = ed[Math.min(ed.length - 1, k + 1)]; }
        else if (a === 'acc') { if (x.n != null) setNote(t, i, x.n, x.acc ? 0 : 1); }
        else { var d = a === 'up' ? 1 : -1, n0 = x.n != null ? x.n : c + (t.above ? 2 : -2); setNote(t, i, Math.max(t.above ? c : c - 10, Math.min(t.above ? c + 10 : c, n0 + (x.n != null ? d : 0))), 0); }
      }
      saveS();
      if (re) GK.cpLab(body); else draw();
    };
    // 五線を タップ：いちばん 近い 拍の 音を その 高さに
    $('#cStaff', body).addEventListener('click', function (e) {
      if (!geo) return;
      var t = S.t, pt = M.svgPt(geo.svg, e), best = null, bd = 1e9;
      editable(t).forEach(function (i) { var x = geo.xAt[tOf(t, i)]; if (x != null && Math.abs(x - pt.x) < bd) { bd = Math.abs(x - pt.x); best = i; } });
      if (best == null) return;
      if (t.show) { t.sel = best; draw(); return; }
      var tr = t.above, dn = M.yToDiatonic(pt.y, tr ? geo.y1 : geo.y2, tr ? 'treble' : 'bass'), p0 = CP.pit(t.key, 0), n = M.diatonicOf(dn) - M.diatonicOf(p0), c = CP.cfAt(t.cf, tOf(t, best));
      n = Math.max(t.above ? c : c - 10, Math.min(t.above ? c + 10 : c, n));
      if (best !== t.sel) commitWeak(t);
      t.sel = best; setNote(t, best, n, CP.isMin(t.key) && tOf(t, best) >= (t.cf.length - 2) * 4 && tOf(t, best) < (t.cf.length - 1) * 4 && [5, 6].indexOf(((n % 7) + 7) % 7) >= 0 ? 1 : 0);
      var ed = editable(t), k = ed.indexOf(best); if (k + 1 < ed.length && t.cp[ed[k + 1]].n == null) t.sel = ed[k + 1];
      draw();
    });
    // ヒント：1 回め＝場所、2 回め＝ルール、3 回め＝直す 音（お手本に 近づく 1 音）
    function hint(t) {
      var pr = prefix(t), iss = CP.check({ key: t.key, cf: t.cf, cp: pr.cp, above: t.above, sp: t.sp }, pr.partial), ed = editable(t);
      t.hints++;
      if (iss.length) {
        var is0 = iss[0], si = slotOfT(t, is0.t);
        t.hint = t.hint >= 3 ? 1 : t.hint + 1; t.sel = si;
        if (t.hint === 1) { t.msg = '<b>' + (is0.bar + 1) + ' 小節め</b> に 問題が あります。'; return; }
        if (t.hint === 2) { t.msg = esc(is0.msg) + '。'; return; }
        var lim = Math.min(ed.length - 1, ed.indexOf(si) + 1), fix = null;   // 経過音・掛留の まちがいは 次の 音で きまるので、次の 音まで 見る
        for (var k = 0; k <= lim && fix == null; k++) { var q = ed[k], m = t.model[q]; if (t.cp[q].n !== m.n || (t.cp[q].acc || 0) !== (m.acc || 0)) fix = q; }
        if (fix == null) fix = si;
        t.sel = fix; t.sug = { i: fix, n: t.model[fix].n, acc: t.model[fix].acc || 0 };
        t.msg = '<b>' + CP.name(t.key, t.sug.n, t.sug.acc) + '</b> に して みよう（▶ で 入れる）';
        return;
      }
      var e0 = ed.filter(function (i) { return t.cp[i].n == null; })[0];
      if (e0 == null) { t.msg = 'もう まちがいは ありません 🎉'; return; }
      t.sel = e0; t.sug = { i: e0, n: t.model[e0].n, acc: t.model[e0].acc || 0 }; t.hint = 3;
      t.msg = 'つぎは <b>' + CP.name(t.key, t.sug.n, t.sug.acc) + '</b> が おすすめ（▶ で 入れる）';
    }
    function draw() {
      var t = S.t, pr = t.show ? { cp: t.model, partial: false, first: -1 } : prefix(t), iss = CP.check({ key: t.key, cf: t.cf, cp: pr.cp, above: t.above, sp: t.sp }, pr.partial);
      var sp = SPS.filter(function (x) { return x[0] === t.sp; })[0], ed = editable(t), left = ed.filter(function (i) { return t.cp[i].n == null; }).length;
      $('#cInfo', body).innerHTML = '<b>' + esc(kname(t.key)) + '</b><span>' + sp[1] + '（' + sp[2] + '）</span><span>対位線を ' + (t.above ? '上' : '下') + 'に</span>' + (t.show ? '<span class="note">📖 お手本を 表示中</span>' : left ? '<span class="note">あと ' + left + ' 音</span>' : '');
      var shown = t.show ? t.model : t.cp.map(function (x) { return x.rest ? { b: x.b, rest: true } : { b: x.b, n: x.n == null ? CP.cfAt(t.cf, 0) : x.n, acc: x.acc || 0, tie: x.tie }; });
      var qi = t.show ? [] : t.cp.map(function (x, i) { return !x.rest && x.n == null ? i : -1; }).filter(function (i) { return i >= 0; });
      geo = M.cpfig($('#cStaff', body), { key: t.key, cf: t.cf, cp: shown, above: t.above, q: qi, qLab: qi, bad: iss.map(function (x) { return x.t; }), zoom: 2.4 });
      // スマホで 長い 課題：小さく なりすぎない よう 横スクロールに して、えらんでいる 音を 見せる
      var stEl = $('#cStaff', body);
      if (geo && window.innerWidth < 640) { var W0 = +geo.svg.dataset.w, cw = stEl.clientWidth || 340; if (W0 * 0.8 > cw) { stEl.classList.add('cpscroll'); geo.svg.classList.add('cpwide'); geo.svg.style.setProperty('--cpw', Math.round(W0 * 0.8) + 'px'); var sx = geo.xAt[tOf(t, t.sel)]; if (sx != null) stEl.scrollLeft = Math.max(0, sx * 0.8 - cw / 2); } }
      // えらんでいる 音の 目じるし
      if (geo) { var xs = geo.xAt[tOf(t, t.sel)]; if (xs != null) { var r = M.svgEl(geo.svg, 'rect', { x: xs - 14, y: geo.y1 - 70, width: 28, height: geo.y2 - geo.y1 + 120, rx: 6, fill: '#e8b73a', opacity: '.2' }); geo.svg.insertBefore(r, geo.svg.firstChild); } }
      // えらんでいる 音の パネル
      var x = t.cp[t.sel], c = CP.cfAt(t.cf, tOf(t, t.sel)), bar = Math.floor(tOf(t, t.sel) / 4) + 1, beat = tOf(t, t.sel) % 4 + 1;
      var sel = '<div class="cpsh"><button type="button" class="btn sm" data-cs="prev">◀</button><b>' + bar + ' 小節め・' + beat + ' 拍め</b><button type="button" class="btn sm" data-cs="next">▶</button></div>';
      if (!t.show) {
        var nm = x.n == null ? '？' : CP.name(t.key, x.n, x.acc), iv = x.n == null ? '' : CP.degName(x.n - c) + '（' + CP.CLS[CP.cls(CP.mid(t.key, x.n, x.acc) - CP.mid(t.key, c))].replace('音程', '') + '）';
        sel += '<div class="cpsn"><button type="button" class="btn" data-cs="down">▼</button><span><em>' + nm + '</em><small>' + iv + '</small></span><button type="button" class="btn" data-cs="up">▲</button>' + (CP.isMin(t.key) ? '<button type="button" class="btn sm' + (x.acc ? ' on' : '') + '" data-cs="acc" title="半音 上げる（導音・第6音）">♯</button>' : '') + '</div>';
        if (t.sug && t.sug.i === t.sel) sel += '<button type="button" class="btn main sm" id="cUse">▶ ' + CP.name(t.key, t.sug.n, t.sug.acc) + ' を 入れる</button>';
        if (t.msg) sel += '<div class="hzh">💡 ' + t.msg + '</div>';
      } else {
        var mx = t.model[t.sel];
        sel += '<div class="cpsn"><span><em>' + CP.name(t.key, mx.n, mx.acc) + '</em><small>お手本の 音</small></span></div>' +
          '<div class="cpex">' + CP.explain({ key: t.key, cf: t.cf, cp: t.model, above: t.above, sp: t.sp }, t.sel).map(function (z) { return '<p><b>' + z.k + '</b>' + z.t + '</p>'; }).join('') + '</div>' +
          '<p class="note" style="margin:4px 0 0">◀ ▶ か 五線の タップで 1 音ずつ 理由を 見られます</p>';
      }
      $('#cSel', body).innerHTML = sel;
      var u = $('#cUse', body); if (u) u.onclick = function () { setNote(t, t.sug.i, t.sug.n, t.sug.acc); var k = ed.indexOf(t.sel); if (k + 1 < ed.length && t.cp[ed[k + 1]].n == null) t.sel = ed[k + 1]; draw(); };
      var res = '';
      if (t.show) res = '<div class="hok">📖 お手本：完全協和で はじまり、' + (CP.isMin(t.key) ? '導音（と 第6音）を 半音 上げて、' : '') + '導音から 主音へ。強拍は 協和音程。</div>';
      else if (!iss.length && !left) { var adv = CP.advice({ key: t.key, cf: t.cf, cp: pr.cp, above: t.above });
        res = '<div class="hok">🎉 かんぺき！ ルール違反は ありません' + (t.hints ? '（ヒント ' + t.hints + ' 回）' : '') + '</div>' + (adv.length ? '<p class="hi"><b>🌱 もっと よくするには</b></p>' + adv.map(function (z) { return '<p class="hi">・' + esc(z) + '</p>'; }).join('') : '<p class="hi">🌟 旋律の 形も きれい！（山は 1 つ・反行も じゅうぶん）</p>'); if (!t.done) { t.done = true; t.rec = recSave(t); GK.earn(t.hints ? 8 : 15 + t.sp * 3); GK.fx('fanfare'); GK.confetti && GK.confetti(30); var st = GK.store.get('cplabStat', { clears: 0 }); st.clears++; GK.store.set('cplabStat', st); }
        if (t.rec) { res += '<p class="hi">' + '★★★'.slice(0, t.rec.now) + '<span style="opacity:.25">' + '★★★'.slice(t.rec.now) + '</span>　' + (t.rec.now === 3 ? 'ヒントなしで 完成！' : 'つぎは ヒントを へらして みよう') + '</p>'; var nx = nextRec(); if (nx) res += '<button type="button" class="btn sm" data-rec="1">▶ つぎの おすすめ：' + SPS[nx.sp - 1][1] + '・' + (nx.above ? '上' : '下') + '・' + (nx.minor ? '短調' : '長調') + '</button>'; } }
      else if (!iss.length) res = '<div class="hok">○ ここまで OK（あと ' + left + ' 音）</div>';
      else res = '<div class="hng">✕ まちがい ' + iss.length + ' 個</div>' + iss.map(function (z) { return '<p class="hi ng"><b>✕ ' + (z.bar + 1) + ' 小節め</b>　' + esc(z.msg) + '</p>'; }).join('');
      $('#cRes', body).innerHTML = res;
      $('#cModel', body).textContent = t.show ? '✏️ 自分のに もどる' : '📖 お手本と 解説';
      side();
      try { GK.store.set('cplabT', t); } catch (e) { }
    }
    // 左の 欄：記録（類 × 上下・長短）と よく まちがえる ルール
    function side() {
      var el = $('#cpSide'); if (!el) return;
      var r = recGet(), w = GK.store.get('cpWeak', {}), wk = Object.keys(w).filter(function (k) { return KN[k]; }).sort(function (a, b) { return w[b] - w[a]; }).slice(0, 3);
      var h = '<h4 class="cprh">📊 実践の 記録</h4><table class="cprec"><tr><th></th>' + COMBO.map(function (c) { return '<th>' + c[0].charAt(0) + '<br>' + c[0].charAt(1) + '</th>'; }).join('') + '</tr>' +
        SPS.map(function (x) { return '<tr' + (x[0] === S.sp ? ' class="on"' : '') + '><td>' + x[1] + '</td>' + COMBO.map(function (c) { var v = (r[x[0]] || {})[c[0]] || 0; return '<td title="' + (v ? '★' + v : 'まだ') + '">' + (v ? '<b class="s' + v + '">' + '★★★'.slice(0, v) + '</b>' : '・') + '</td>'; }).join('') + '</tr>'; }).join('') + '</table>';
      var nx = nextRec(); if (nx) h += '<button type="button" class="btn sm" data-rec="1" style="width:100%;margin-top:6px">▶ おすすめ：' + SPS[nx.sp - 1][1] + '・' + (nx.above ? '上' : '下') + '・' + (nx.minor ? '短調' : '長調') + '</button>';
      if (wk.length) h += '<h4 class="cprh">⚠ よく まちがえる ルール</h4>' + wk.map(function (k) { return '<button type="button" class="it" data-go="' + (k === 'dis' && S.sp >= 2 ? '#c05/p/1' : WEAK_GO[k] || '#c04/p/1') + '"><b>' + KN[k] + '（' + w[k] + ' 回）</b><small>授業で 見なおす ▶</small></button>'; }).join('');
      el.innerHTML = h;
      var rb = el.querySelector('[data-rec]'); if (rb) rb.onclick = function () { var n2 = nextRec(); if (n2) { S.sp = n2.sp; S.above = n2.above; S.minor = n2.minor; saveS(); newTask(); GK.cpLab(body); } };
    }
    // キーボード：← → 音を えらぶ、↑ ↓ 高さ
    GK.onKey && GK.onKey(function (e) {
      var m = { ArrowLeft: 'prev', ArrowRight: 'next', ArrowUp: 'up', ArrowDown: 'down' }[e.key]; if (!m || !document.body.contains(body)) return;
      var bt = body.querySelector('[data-cs="' + m + '"]'); if (bt) { bt.click(); e.preventDefault(); }
    });
    draw();
  };
})();
