/* =========================================================
   楽典ラボ：📮 課題（先生 → 生徒 → 先生）と 不正を ふせぐ しくみ
   ・先生：単元を えらんで リンクを 作る（課題ID つき）。作った 課題は この 端末に 記録
   ・生徒：リンクを 開いた あとに 受けた「確認テスト」だけを 課題の 記録に する（前の 合格や 記録の 書きかえは 数えない）
           テストの たびに 記録を 鎖のように つないだ 印（ハッシュ）で 守り、データベースにも 送る
   ・送る 文章には「確認コード」と「データ」行。先生は「結果を 確かめる」に はりつけると、書きかえを 見つけられる
   ※ ブラウザの 中だけで 動く しくみなので、専門的な 知識で ねらわれると 完全には ふせげない。
     ふつうの 書きかえ（文章の 数字を 直す・記録を いじる・前の 合格を 使う）は 見つけられる
   ========================================================= */
(function () {
  'use strict';
  var GK = window.GK, $ = GK.$, $$ = GK.$$, esc = GK.esc, S = GK.S;
  var SALT = 'gk-task-v1';
  // 53 ビットの ハッシュ（cyrb53）→ 16 進
  function h53(str) {
    var h1 = 0xdeadbeef ^ 0, h2 = 0x41c6ce57 ^ 0;
    for (var i = 0, ch; i < str.length; i++) { ch = str.charCodeAt(i); h1 = Math.imul(h1 ^ ch, 2654435761); h2 = Math.imul(h2 ^ ch, 1597334677); }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(16).padStart(14, '0');
  }
  var code8 = function (s) { var x = h53(SALT + '|' + s).toUpperCase(); return x.slice(-8, -4) + '-' + x.slice(-4); };
  var rid = function (n) { var a = '', c = 'abcdefghjkmnpqrstuvwxyz23456789'; for (var i = 0; i < n; i++) a += c.charAt(Math.floor(Math.random() * c.length)); return a; };
  var dev = function () { var d = GK.store.get('dev', ''); if (!d) { d = rid(10); GK.store.set('dev', d); } return d; };
  var b64e = function (s) { return btoa(unescape(encodeURIComponent(s))); };
  var b64d = function (s) { return decodeURIComponent(escape(atob(s))); };
  var fmtT = function (t) { var d = new Date(t); return (d.getMonth() + 1) + '/' + d.getDate() + ' ' + d.getHours() + ':' + ('0' + d.getMinutes()).slice(-2); };
  var CN = function (u) { var g = (GK.UNIT[u] || {}).grp; return g === 'harm' ? '和声法' : g === 'cp' ? '対位法' : '楽典'; };

  /* ---------- 生徒の 課題の 記録 ---------- */
  var getTask = function () { var t = GK.store.get('task', null); return t && Array.isArray(t.units) ? t : null; };
  // 1 回の テストを 記録（課題を 受けとった あとの テストだけ）。前の 記録の 印と つないで 守る
  GK.taskNote = function (u, n, of, info) {
    var t = getTask(); if (!t || t.units.indexOf(u) < 0) return;
    t.res = t.res || {}; var a = t.res[u] = Array.isArray(t.res[u]) ? t.res[u] : [];
    var prev = a.length ? a[a.length - 1].h : t.tid;
    var r = { n: n, of: of, at: Date.now(), sec: info && info.sec || 0 };
    r.h = h53([prev, t.tid, u, r.n, r.of, r.at, r.sec, dev()].join('|')).slice(-10);
    a.push(r); if (a.length > 30) a.splice(0, a.length - 30);
    GK.store.set('task', t);
    push(t);
  };
  function chainOK(t, u, list) {   // 印が つながって いるか（とちゅうを 書きかえると くずれる）
    var prev = list.length && list[0]._p ? list[0]._p : t.tid, ok = true;
    list.forEach(function (r, i) { if (i === 0 && r._p) prev = r._p; var h = h53([prev, t.tid, u, r.n, r.of, r.at, r.sec, t.dev].join('|')).slice(-10); if (h !== r.h) ok = false; prev = r.h; });
    return ok;
  }
  function summary(t, u) {
    var a = (t.res || {})[u] || [], best = -1, pass = 0;
    a.forEach(function (r) { if (r.n > best) best = r.n; if (!pass && r.n >= GK.PASS) pass = r.at; });
    return { best: best, of: a.length ? a[a.length - 1].of : GK.TEST_N, tries: a.length, pass: pass, last: a.length ? a[a.length - 1] : null };
  }
  // データベースへ（先生が 一覧で 見られる）。失敗しても 文章で 送れるので だまって 終える
  function push(t) {
    if (!GK.dbBase || !GK.dbBase() || !t.tid) return;
    var body = { name: S.nick || '', dev: dev(), at: { '.sv': 'timestamp' }, units: {} };
    t.units.forEach(function (u) { var s = summary(t, u); body.units[u] = { best: s.best, of: s.of, tries: s.tries, pass: s.pass || 0, sec: s.last ? s.last.sec : 0 }; });
    GK.api('PUT', 'rooms/k' + t.tid + '/r/' + dev(), body).catch(function () { });
  }
  // 送る 文章（人が 読む 部分 ＋ 確認コード ＋ データ）
  function reportText(t, nm) {
    var data = { v: 1, tid: t.tid, name: nm, dev: dev(), got: t.at0 || 0, units: t.units, res: {} };
    t.units.forEach(function (u) { data.res[u] = ((t.res || {})[u] || []).map(function (r) { return [r.n, r.of, r.at, r.sec, r.h]; }); });
    var js = JSON.stringify(data), done = t.units.filter(function (u) { return summary(t, u).pass; }).length;
    var lines = ['【楽典ラボ 課題の結果】', '名前：' + nm, '課題ID：' + t.tid, '合格：' + done + ' / ' + t.units.length, ''].concat(humanLines(data));
    return lines.concat(['', '確認コード：' + code8(js), 'データ：' + b64e(js), '（先生は 楽典ラボの「📮 課題 → 結果を 確かめる」に この 文章を はりつけて 確かめられます）']).join('\n');
  }
  function humanLines(data) {
    return data.units.map(function (u) {
      var a = data.res[u] || [], best = -1, pass = 0, of = GK.TEST_N; a.forEach(function (r) { if (r[0] > best) best = r[0]; if (!pass && r[0] >= GK.PASS) pass = r[2]; of = r[1]; });
      var U = GK.UNIT[u] || { no: u, title: '' };
      return (pass ? '✅ ' : '⬜ ') + '[' + CN(u) + '] ' + U.no + ' ' + U.title + '　テスト ' + (a.length ? best + '/' + of + '（' + a.length + ' 回' + (pass ? '・' + fmtT(pass) + ' 合格' : '') + '）' : 'まだ');
    });
  }
  // 先生：はりつけた 文章を 確かめる
  function verify(text) {
    var cm = /確認コード[：:]\s*([0-9A-F]{4}-[0-9A-F]{4})/.exec(text), dm = /データ[：:]\s*([A-Za-z0-9+/=]+)/.exec(text);
    if (!cm || !dm) return { ok: false, msg: '「確認コード」か「データ」の 行が 見つかりません（文章を ぜんぶ はりつけて ください）。' };
    var js; try { js = b64d(dm[1]); } catch (e) { return { ok: false, msg: 'データが こわれて います（書きかえ または はりつけ ミス）。' }; }
    var d; try { d = JSON.parse(js); } catch (e) { return { ok: false, msg: 'データが こわれて います。' }; }
    var warn = [], ok = true;
    if (code8(js) !== cm[1]) { ok = false; warn.push('確認コードが データと 合いません（数字や 名前が 書きかえられて います）。'); }
    var t = { tid: d.tid, dev: d.dev };
    (d.units || []).forEach(function (u) {
      var list = (d.res[u] || []).map(function (r) { return { n: r[0], of: r[1], at: r[2], sec: r[3], h: r[4] }; });
      if (list.length && !chainOK(t, u, list)) { ok = false; warn.push((GK.UNIT[u] || {}).no + '：テストの 記録の 印が つながって いません（記録が 書きかえられて います）。'); }
      list.forEach(function (r) { if (r.sec && r.sec < r.of * 4) warn.push((GK.UNIT[u] || {}).no + '：' + fmtT(r.at) + ' の テストが とても 短い 時間（' + r.sec + ' 秒）です。'); });
    });
    var mine = GK.store.get('myTasks', []).filter(function (x) { return x.tid === d.tid; })[0];
    if (!mine) warn.push('この 端末で 作った 課題では ありません（ほかの 先生の 課題か、別の 端末で 作った 課題）。');
    else {
      if (JSON.stringify(mine.units) !== JSON.stringify(d.units)) { ok = false; warn.push('課題の 単元が 作った ときと ちがいます。'); }
      (d.units || []).forEach(function (u) { (d.res[u] || []).forEach(function (r) { if (r[2] < mine.at - 60000) { ok = false; warn.push((GK.UNIT[u] || {}).no + '：課題を 作る 前の 日時の 記録が あります。'); } }); });
    }
    // 人が 読む 部分も データと 同じか
    var hl = humanLines(d), diff = hl.filter(function (l) { return text.indexOf(l) < 0; });
    if (diff.length) { ok = false; warn.push('文章の 結果の 行が データと ちがいます（書きかえ）：' + diff.map(function (l) { return l.slice(0, 30); }).join(' / ')); }
    if (text.indexOf('名前：' + d.name) < 0) { ok = false; warn.push('名前が データと ちがいます（データの 名前：' + d.name + '）。'); }
    return { ok: ok, d: d, warn: warn, lines: hl };
  }

  /* ---------- 画面 ---------- */
  GK.route(/^task(?:=(.*))?$/, function (m) {
    if (m[1]) { // 生徒が リンクを 開いた
      var parts = m[1].split('~'), units = parts[0].split('.').filter(function (u) { return GK.UNIT[u]; }), tid = (parts[3] || '').replace(/[^a-z0-9]/g, '') || ('x' + h53(parts[0]).slice(-6));
      if (units.length) {
        var old = getTask();
        if (old && old.tid === tid) { old.due = decodeURIComponent(parts[1] || ''); old.msg = decodeURIComponent(parts[2] || ''); GK.store.set('task', old); }   // 同じ 課題を 開きなおしても 記録は 消さない
        else GK.store.set('task', { tid: tid, units: units, due: decodeURIComponent(parts[1] || ''), msg: decodeURIComponent(parts[2] || ''), at: GK.today(), t0: Date.now(), at0: Date.now(), res: {} });
        if (!S.nick) { var nm = (window.prompt('名前を 入れてください（課題の 結果に つきます）', '') || '').trim(); if (nm) { S.nick = nm; GK.saveS(); } }
      }
      history.replaceState(null, '', '#task'); GK.render(); return;
    }
    var task = getTask(), sel = GK.store.get('taskSel', []), V = GK.view;
    V.innerHTML = '<div class="split"><aside class="panel side"><h3>課題</h3><button type="button" class="it" data-tt="me" aria-current="true"><b>📮 今日の課題</b><small>先生から届いた課題</small></button><h3>先生用</h3><button type="button" class="it" data-tt="make"><b>✏️ 課題をつくる</b><small>リンクを送るだけ</small></button><button type="button" class="it" data-tt="chk"><b>📊 結果を 見る・確かめる</b><small>とどいた 結果を チェック</small></button></aside><section class="panel main"><div class="mbody" id="kb" style="display:flex;flex-direction:column;gap:10px"></div></section></div>';
    var body = $('#kb');
    function me() {
      body.onclick = null;
      if (!task) { body.innerHTML = '<h2 class="ttl">📮 今日の課題</h2><p>まだ課題はありません。先生から届いたリンクを開くと、ここに出ます。</p>'; return; }
      var done = task.units.filter(function (u) { return summary(task, u).pass; }).length;
      body.innerHTML = '<h2 class="ttl">📮 今日の課題 <small style="font-size:14px;color:var(--muted)">' + done + ' / ' + task.units.length + ' 合格' + (task.due ? '・しめきり ' + esc(task.due) : '') + '</small></h2>' + (task.msg ? '<p class="taskbox">💬 ' + esc(task.msg) + '</p>' : '') +
        '<p class="note">課題の 記録は、リンクを 開いた あとに 受けた「🏁 確認テスト」の 結果です（前の 合格は 数えません）。テストの 結果は 自動で 先生に とどきます。</p>' +
        '<div class="upick" style="grid-template-columns:repeat(auto-fill,minmax(220px,1fr))">' + task.units.map(function (u, i) {
          var p = GK.prog(u), s = summary(task, u), nx = !s.pass && task.units.slice(0, i).every(function (v) { return summary(task, v).pass; });
          return '<button type="button" data-go="#' + u + (p.seen ? '/t' : '') + '" style="' + (nx ? 'border-color:var(--warm);box-shadow:2px 2px 0 var(--warm)' : '') + '"><i>' + GK.UNIT[u].no + '</i>' + esc(GK.UNIT[u].title) + '<span style="margin-left:auto;font-size:12px">' + (p.seen ? '💡✓' : '💡') + ' ' + (s.pass ? '🏁 ' + s.best + '/' + s.of + ' 合格' : s.tries ? '🏁 ' + s.best + '/' + s.of : '🏁 まだ') + '</span></button>';
        }).join('') + '</div>' +
        '<div class="frow" style="margin-top:auto"><input type="text" id="nm" class="in" placeholder="名前" value="' + esc(S.nick || '') + '" style="border:1px solid var(--line);border-radius:4px;padding:6px 8px;background:var(--bg)"><button type="button" class="btn main" id="send">📤 先生に結果を送る</button><button type="button" class="btn ghost sm" id="clr">課題を消す</button></div>';
      $('#send').onclick = function () {
        var nm = $('#nm').value.trim(); if (!nm) { GK.toast('名前を入れてください'); return; }
        S.nick = nm; GK.saveS(); push(task);
        GK.share(reportText(task, nm));
      };
      $('#clr').onclick = function () { if (confirm('課題を消しますか？（記録は消えません）')) { GK.store.set('task', null); GK.render(); } };
    }
    function make() {
      var tab = GK.store.get('taskTab', 'theory'), L = tab === 'harm' ? GK.HUNITS : tab === 'cp' ? GK.CPUNITS : GK.UNITS;
      body.innerHTML = '<h2 class="ttl">✏️ 課題をつくる</h2><p class="note">やってほしい単元をえらぶと リンクができます。LINE やメールで 生徒に送ってください。生徒は「授業 → 演習 → 確認テスト」と進み、結果は 自動で とどきます（「📊 結果を 見る」）。文章で 送られた 結果も 書きかえが ないか 確かめられます。</p>' +
        '<span class="seg">' + [['theory', '🎼 楽典'], ['harm', '🎹 和声法'], ['cp', '🎶 対位法']].map(function (x) { return '<button type="button" data-kt="' + x[0] + '" aria-pressed="' + (x[0] === tab) + '">' + x[1] + '</button>'; }).join('') + '</span>' +
        '<div class="upick">' + L.map(function (u) { return '<button type="button" data-ku="' + u.id + '" aria-pressed="' + (sel.indexOf(u.id) >= 0) + '"><i>' + u.no + '</i>' + esc(u.title) + '</button>'; }).join('') + '</div>' +
        (sel.length ? '<p class="note">えらんだ 単元：' + sel.map(function (u) { return (GK.UNIT[u] || {}).no; }).join('・') + '</p>' : '') +
        '<div class="frow"><span>しめきり</span><input type="text" id="due" placeholder="例：5/20（金）" style="border:1px solid var(--line);border-radius:4px;padding:5px 8px;background:var(--bg)"></div>' +
        '<div class="frow"><span>ひとこと</span><input type="text" id="msg" placeholder="例：テスト前の復習です" style="flex:1;border:1px solid var(--line);border-radius:4px;padding:5px 8px;background:var(--bg)"></div>' +
        '<div class="frow" style="margin-top:auto"><button type="button" class="btn main" id="mk">🔗 リンクをつくる</button></div>';
      body.onclick = function (e) {
        var k = e.target.closest('[data-kt]'); if (k) { GK.store.set('taskTab', k.dataset.kt); make(); return; }
        var b = e.target.closest('[data-ku]');
        if (b) { var i = sel.indexOf(b.dataset.ku); if (i >= 0) sel.splice(i, 1); else sel.push(b.dataset.ku); GK.store.set('taskSel', sel); make(); return; }
        if (e.target.closest('#mk')) {
          if (!sel.length) { GK.toast('単元をえらんでください'); return; }
          var tid = rid(6), due = $('#due').value.trim(), msg = $('#msg').value.trim();
          var my = GK.store.get('myTasks', []); my.unshift({ tid: tid, units: sel.slice(), due: due, msg: msg, at: Date.now() }); GK.store.set('myTasks', my.slice(0, 30));
          var url = location.origin + location.pathname + '#task=' + sel.join('.') + '~' + encodeURIComponent(due) + '~' + encodeURIComponent(msg) + '~' + tid;
          GK.share('【楽典ラボ】課題です（課題ID：' + tid + '）。リンクを開いて「授業 → 演習 → 確認テスト」の順にやってください。\n' + url);
        }
      };
    }
    function chk() {
      var my = GK.store.get('myTasks', []);
      body.innerHTML = '<h2 class="ttl">📊 結果を 見る・確かめる</h2>' +
        (my.length ? '<div class="frow"><span>課題</span><select id="tsel" style="flex:1;padding:5px">' + my.map(function (x, i) { return '<option value="' + i + '">' + esc(x.tid) + '｜' + fmtT(x.at) + '｜' + x.units.map(function (u) { return (GK.UNIT[u] || {}).no; }).join('・') + (x.due ? '｜しめきり ' + esc(x.due) : '') + '</option>'; }).join('') + '</select><button type="button" class="btn sm" id="tload">🔄 とどいた 結果</button></div><div id="tres" class="note">「とどいた 結果」で、生徒の アプリから 自動で とどいた 結果を 表示します。</div>' : '<p class="note">この 端末で 作った 課題は まだ ありません（「✏️ 課題をつくる」で 作ると、ここで 結果を 見られます）。</p>') +
        '<h3 style="margin:6px 0 0">📋 送られた 文章を 確かめる</h3><p class="note">生徒から LINE などで 届いた 結果の 文章を ぜんぶ はりつけて ください。数字や 名前が 書きかえられて いないか、課題より 前の 記録が まざって いないか を 調べます。</p>' +
        '<textarea id="vtxt" rows="6" style="width:100%;border:1px solid var(--line);border-radius:6px;padding:8px;background:var(--bg);font:inherit"></textarea><div class="frow"><button type="button" class="btn main" id="vgo">🔍 確かめる</button></div><div id="vout"></div>';
      body.onclick = function (e) {
        if (e.target.closest('#vgo')) {
          var r = verify($('#vtxt').value);
          $('#vout').innerHTML = (r.ok ? '<div class="hok">✅ 書きかえは 見つかりませんでした' + (r.d ? '（' + esc(r.d.name) + '・課題ID ' + esc(r.d.tid) + '）' : '') + '</div>' : '<div class="hng">⚠ ' + (r.msg || '書きかえの あとが あります') + '</div>') +
            (r.warn || []).map(function (w) { return '<p class="hi ng">・' + esc(w) + '</p>'; }).join('') + (r.lines ? '<p class="note" style="margin-top:6px">データから 読みとった 結果：</p>' + r.lines.map(function (l) { return '<p class="hi">' + esc(l) + '</p>'; }).join('') : '');
        }
        if (e.target.closest('#tload')) {
          var x = my[+$('#tsel').value], out = $('#tres'); out.textContent = '読みこみ中…';
          GK.api('GET', 'rooms/k' + x.tid + '/r').then(function (d) {
            var rows = d ? Object.keys(d).map(function (k) { return d[k]; }) : [];
            if (!rows.length) { out.innerHTML = 'まだ 結果は とどいて いません。'; return; }
            out.innerHTML = '<div style="overflow-x:auto"><table class="cprec" style="font-size:13px"><tr><th>名前</th>' + x.units.map(function (u) { return '<th>' + (GK.UNIT[u] || {}).no + '</th>'; }).join('') + '<th>更新</th></tr>' +
              rows.sort(function (a, b) { return String(a.name).localeCompare(String(b.name), 'ja'); }).map(function (r) {
                return '<tr><td>' + esc(r.name || '（名前なし）') + '</td>' + x.units.map(function (u) { var s = (r.units || {})[u]; return '<td>' + (!s || !s.tries ? '・' : (s.pass ? '✅' : '') + s.best + '/' + s.of + '<br><small>' + s.tries + '回' + (s.sec && s.sec < s.of * 4 ? '・⚠短' : '') + '</small>') + '</td>'; }).join('') + '<td><small>' + (r.at ? fmtT(r.at) : '') + '</small></td></tr>';
              }).join('') + '</table></div><p class="note">✅ 合格（' + GK.PASS + ' / ' + GK.TEST_N + ' 以上）・数字 ＝ 最高点・回 ＝ テストの 回数・⚠短 ＝ とても 短い 時間で 答えた</p>';
          }, function (er) { out.textContent = '読みこめませんでした（' + er.message + '）。インターネットの 接続を 確かめて ください。'; });
        }
      };
    }
    $$('[data-tt]').forEach(function (b) { b.onclick = function () { $$('[data-tt]').forEach(function (x) { x.setAttribute('aria-current', x === b); }); ({ me: me, make: make, chk: chk })[b.dataset.tt](); }; });
    me();
  });
  GK.taskDone = function () { var t = getTask(); return t ? t.units.filter(function (u) { return summary(t, u).pass; }).length : 0; };
  GK.task = { verify: verify, reportText: reportText, code8: code8, h53: h53 };
})();
