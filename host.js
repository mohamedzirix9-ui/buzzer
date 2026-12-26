/* منطق هاتف التحكم: هو المرجع الوحيد للنقاط والأدوار */
(function () {
  'use strict';
  const $ = C.$, t = C.t;
  const KEY = 'buzzer_host_v2';
  const num = (v) => Math.round(Number(v) * 1000) / 1000;
  const newTeam = (i) => ({ name: t('team') + ' ' + (i + 1), color: C.COLORS[i], score: 0, streak: 0 });

  let S = null;
  try { S = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) {}
  const defaults = { lang: C.lang, theme: 'classic', teams: null, total: 0, round: 1, ties: 0, timerOn: true, seconds: 15, autoTie: true, autoRandom: true, point: 1, deduct: false, penalty: 1, allowNeg: true, steal: true, stealSeconds: 5, early: true, reveal: true, lastMult: 1, multPen: false, streakBonus: 0, streakFrom: 3, sound: true, volume: 90, awake: true, mult: 1, history: [], questions: [], qi: 0, fastest: null, champion: null };
  if (!S) {
    S = Object.assign({}, defaults);
    // استرجاع أسماء وألوان الفرق من النسخة السابقة
    try {
      const old = JSON.parse(localStorage.getItem('buzzer_app_pro_v8') || 'null');
      if (old && old.teams) S.teams = [1, 2].map((n, i) => Object.assign(newTeam(i), { name: old.teams[n].name, color: old.teams[n].color }));
    } catch (e) {}
  }
  S = Object.assign({}, defaults, S);
  C.setLang(S.lang);
  if (!S.teams || S.teams.length < 2) S.teams = [newTeam(0), newTeam(1)];

  // حالة الجولة (لا تُحفظ)
  let phase = S.champion ? 'champion' : 'idle';
  let goId = '', startAt = 0, endsAt = 0, turn = 'normal', turnTeam = 0, turnEndsAt = 0, elapsed = '';
  let locked = {}, buzzes = {}, queue = [], reveal = null, undo = null, showAnswer = false;
  let armTimer = null, decideTimer = null, refs = [];
  let room = '', players = {}, lastView = '';

  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const team = (n) => S.teams[n - 1];
  const ids = () => S.teams.map((_, i) => i + 1);
  const eligible = () => ids().filter((n) => !locked[n]);
  const isLast = () => S.total > 0 && S.round >= S.total;
  const mult = () => Math.max(S.mult, isLast() ? S.lastMult : 1);
  const question = () => S.questions[S.qi] || null;
  const roundLabel = () => (S.ties && isLast() ? t('tiebreak') : t('round') + ' ' + S.round + (S.total ? ' / ' + S.total : '')) + (mult() > 1 ? ' ×' + mult() : '');
  const pointsFor = (n) => num(S.point * mult() + (S.streakBonus > 0 && team(n).streak + 1 >= S.streakFrom ? S.streakBonus : 0));

  // ---------- الأصوات: تُجدول على نفس اللحظة في كل الأجهزة ----------
  function sfx(name) {
    if (!S.sound) return;
    let delay = 0;
    if (room && Net.connected) {
      delay = 0.4;
      Net.room(room, 'sfx').set({ id: Math.random().toString(36).slice(2, 9), name, at: Net.now() + 400 }).catch(() => {});
    }
    Sounds.play(C.audio(), name, S.volume / 100, delay);
  }

  // ---------- سير الجولة ----------
  function stopRound() {
    clearTimeout(armTimer); clearTimeout(decideTimer);
    armTimer = decideTimer = null;
    refs.forEach((r) => r.off());
    refs = [];
    turnEndsAt = 0; endsAt = 0;
  }
  function takeUndo() {
    undo = JSON.stringify({ teams: S.teams, round: S.round, total: S.total, ties: S.ties, history: S.history, qi: S.qi, mult: S.mult, fastest: S.fastest, champion: S.champion });
  }
  function log(n, result, points, time) {
    S.history.push({ round: S.round, team: n ? team(n).name : '', color: n ? team(n).color : '', result, points: points || 0, time: time || '' });
    if (S.history.length > 300) S.history.shift();
  }

  // تسليح الأزرار: تأخير عشوائي حتى لا يمكن توقع الإشارة
  function arm(kind) {
    stopRound();
    turn = kind;
    turnTeam = 0;
    buzzes = {};
    phase = 'armed';
    goId = 'g' + Date.now().toString(36);
    const wait = 1500 + Math.random() * 1500;
    startAt = Math.round(Net.now() + wait);
    Net.room(room, 'buzz').remove().catch(Net.denied);
    Net.room(room, 'early').remove().catch(Net.denied);
    const id = goId;
    const watch = (path, fn) => {
      const ref = Net.room(room, path + '/' + id);
      refs.push(ref);
      ref.on('value', (s) => { if (id === goId) fn(s.val() || {}); }, Net.denied);
    };
    watch('buzz', (v) => { buzzes = v; evaluate(); });
    watch('early', onEarly);
    armTimer = setTimeout(begin, wait);
    render();
  }
  function begin() {
    phase = 'go';
    const dur = turn === 'steal' ? S.stealSeconds : (S.timerOn ? S.seconds : 0);
    endsAt = dur ? startAt + dur * 1000 : 0;
    evaluate();
    render();
  }
  function onEarly(v) {
    if (!S.early || (phase !== 'armed' && phase !== 'go')) return;
    let changed = false;
    ids().forEach((n) => {
      if (v[n] && !locked[n]) {
        locked[n] = true; changed = true;
        team(n).streak = 0;
        log(n, 'early');
        C.toast(team(n).name + ' · ' + t('h_early'));
      }
    });
    if (!changed) return;
    sfx('wrong');
    save();
    if (!eligible().length) finishRound(); else { evaluate(); render(); }
  }
  // بعد أول ضغطة ننتظر لحظة، ثم يفوز صاحب أقصر زمن استجابة
  function validBuzzes() {
    const dur = endsAt ? (endsAt - startAt) / 1000 : Infinity;
    return eligible().filter((n) => buzzes[n] && buzzes[n].r >= 0 && buzzes[n].r <= dur + 0.3).sort((a, b) => buzzes[a].r - buzzes[b].r);
  }
  function evaluate() {
    if (phase !== 'go' || decideTimer || !validBuzzes().length) return;
    decideTimer = setTimeout(() => {
      decideTimer = null;
      const order = validBuzzes();
      if (!order.length) return;
      const best = order[0];
      const r = buzzes[best].r.toFixed(2);
      if (!S.fastest || Number(r) < Number(S.fastest.time)) S.fastest = { name: team(best).name, time: r };
      queue = order.slice(1);
      give(best, turn, r);
      sfx(C.TONES[best - 1]);
    }, 700);
  }
  function give(n, kind, time) {
    stopRound();
    phase = 'answer';
    turnTeam = n;
    turn = kind;
    elapsed = time || '';
    if (kind === 'steal') turnEndsAt = Math.round(Net.now() + S.stealSeconds * 1000);
    if (navigator.vibrate) navigator.vibrate([60, 40, 60]);
    save();
    render();
  }
  function timeUp() {
    if (phase === 'answer' && turn === 'steal') { sfx(S.timerTone || 't_alarm'); wrong(); return; }
    sfx('t_alarm');
    const free = eligible();
    if (turn === 'normal' && S.autoRandom && free.length === ids().length) {
      give(free[Math.floor(Math.random() * free.length)], 'random');
      return;
    }
    takeUndo();
    log(0, 'zero');
    finishRound();
  }
  function correct() {
    if (phase !== 'answer') return;
    const n = turnTeam;
    takeUndo();
    const pts = pointsFor(n);
    ids().forEach((i) => { team(i).streak = i === n ? team(i).streak + 1 : 0; });
    team(n).score = num(team(n).score + pts);
    log(n, turn === 'normal' || turn === 'random' ? 'correct' : 'steal', pts, turn === 'normal' ? elapsed : '');
    sfx('correct');
    finishRound();
  }
  function wrong() {
    if (phase !== 'answer') return;
    const n = turnTeam;
    takeUndo();
    let delta = 0;
    if (S.deduct && (turn === 'normal')) {
      const before = team(n).score;
      let after = num(before - S.penalty * (S.multPen ? mult() : 1));
      if (!S.allowNeg && after < 0) after = Math.min(0, before);
      team(n).score = after;
      delta = num(after - before);
    }
    team(n).streak = 0;
    log(n, turn === 'steal' ? 'stealfail' : 'wrong', delta, turn === 'normal' ? elapsed : '');
    locked[n] = true;
    sfx('wrong');
    const free = eligible();
    save();
    // فريقان: يذهب الدور مباشرة للآخر. أكثر: يتنافس الباقون على السرقة
    if (!S.steal || !free.length || (turn === 'steal' && S.teams.length === 2)) finishRound();
    else if (free.length === 1) give(free[0], 'steal');
    else arm('steal');
  }
  function pass() {
    if (phase !== 'answer') return;
    locked[turnTeam] = true;
    const free = eligible();
    if (!free.length) { takeUndo(); log(0, 'zero'); finishRound(); return; }
    let next = queue.find((n) => !locked[n]);
    if (!next) next = free.find((n) => n > turnTeam) || free[0];
    give(next, 'pass');
  }
  function finishRound() {
    stopRound();
    const q = question();
    reveal = q ? { q: q.q, a: S.reveal ? q.a : '' } : null;
    if (q) S.qi += 1;
    S.mult = 1;
    phase = 'idle';
    locked = {}; queue = []; turnTeam = 0; turn = 'normal'; showAnswer = false;
    if (isLast()) {
      const top = Math.max(...S.teams.map((x) => x.score));
      const leaders = ids().filter((n) => team(n).score === top);
      if (leaders.length > 1 && S.autoTie) {
        log(0, 'tie');
        S.total += 1; S.ties += 1; S.round += 1;
        C.toast(t('tieAdded'));
      } else {
        S.champion = { winners: leaders };
        phase = 'champion';
        setTimeout(() => sfx('applause'), 900);
      }
    } else S.round += 1;
    save();
    render();
  }
  function start() {
    if (phase !== 'idle') return;
    if (!room || !Net.connected) { C.toast(Net.error || t('connecting')); return; }
    C.audio();
    reveal = null; locked = {}; showAnswer = false;
    arm('normal');
  }
  function cancelRound() {
    stopRound();
    phase = 'idle'; locked = {}; turnTeam = 0; turn = 'normal';
    render();
  }
  function doUndo() {
    if (!undo) return;
    const wasIdle = phase === 'idle' || phase === 'champion';
    if (!wasIdle) stopRound();
    Object.assign(S, JSON.parse(undo));
    undo = null; reveal = null; locked = {}; turnTeam = 0;
    phase = S.champion ? 'champion' : 'idle';
    save();
    render();
  }
  function resetMatch() {
    stopRound();
    takeUndo();
    S.teams.forEach((x) => { x.score = 0; x.streak = 0; });
    S.total = Math.max(0, S.total - S.ties);
    S.round = 1; S.ties = 0; S.history = []; S.mult = 1; S.fastest = null; S.champion = null; S.qi = 0;
    phase = 'idle'; locked = {}; reveal = null; turnTeam = 0;
    save();
    render();
  }

  // المؤقت: مهلة قصيرة لضغطة ما زالت في الطريق
  setInterval(() => {
    if (!window.Net) return;
    const end = phase === 'go' ? endsAt : phase === 'answer' ? turnEndsAt : 0;
    const left = end ? Math.max(0, Math.ceil((end - Math.max(Net.now(), phase === 'go' ? startAt : 0)) / 1000)) : '';
    $('time').textContent = left;
    if (end && !decideTimer && Net.now() > end + (phase === 'go' ? 900 : 0)) {
      if (phase === 'go') endsAt = 0; else turnEndsAt = 0;
      timeUp();
    }
  }, 100);

  // ---------- العرض ----------
  function button(cls, text, fn, icon) {
    const b = C.el('button', 'btn ' + cls);
    if (icon) b.innerHTML = C.icon(icon);
    b.appendChild(C.el('span', '', text));
    b.addEventListener('click', fn);
    return b;
  }
  function row(...kids) { const r = C.el('div', 'cols'); r.append(...kids); return r; }

  function renderActions() {
    const a = $('actions');
    a.textContent = '';
    const undoBtn = button('small', t('undo'), doUndo, 'undo');
    undoBtn.id = 'undoBtn';
    undoBtn.disabled = !undo;
    if (phase === 'idle') {
      const m = button('small', '×' + mult(), () => { S.mult = (S.mult % 3) + 1; save(); render(); });
      m.id = 'multBtn';
      const s = button('primary big', t('start'), start, 'play');
      s.id = 'startBtn';
      a.appendChild(row(m, s, undoBtn));
    } else if (phase === 'armed' || phase === 'go') {
      const w = C.el('div', 'who', phase === 'armed' ? t('getReady') : t('go'));
      if (turn === 'steal') w.appendChild(C.el('small', '', t('steal')));
      const c = button('', t('cancel'), cancelRound, 'x');
      c.id = 'cancelBtn';
      a.append(w, c);
    } else if (phase === 'answer') {
      const sub = turn === 'normal' ? t('first') + ' · ' + elapsed + ' ' + t('sec') : t(turn === 'steal' ? 'steal' : turn === 'pass' ? 'passed' : 'random');
      const w = C.el('div', 'who', team(turnTeam).name);
      w.id = 'who';
      w.appendChild(C.el('small', '', sub));
      const ok = button('ok big', t('correct') + ' (+' + pointsFor(turnTeam) + ')', correct, 'check');
      ok.id = 'okBtn';
      const no = button('bad big', t('wrong'), wrong, 'x');
      no.id = 'noBtn';
      const p = button('', t('pass'), pass);
      p.id = 'passBtn';
      a.append(w, row(ok, no), row(p, button('', t('cancel'), cancelRound), undoBtn));
    } else {
      const w = C.el('div', 'who', '🏆 ' + S.champion.winners.map((n) => team(n).name).join(' · '));
      w.appendChild(C.el('small', '', t('champion')));
      const rep = button('primary big', t('report'), () => C.shareReport({ teams: S.teams, fastest: S.fastest, rounds: S.round }), 'share');
      rep.id = 'reportBtn';
      const nm = button('', t('newMatch'), resetMatch);
      nm.id = 'newMatchBtn';
      a.append(w, rep, row(nm, undoBtn));
    }
  }
  function renderQuestion() {
    const card = $('qCard');
    card.textContent = '';
    const q = question();
    if (!q) {
      card.appendChild(C.el('p', 'muted', t('noQuestions')));
      const b = button('', t('addQuestions'), () => { openSettings(); $('bankCard').scrollIntoView(); });
      b.style.marginTop = '8px';
      b.style.width = '100%';
      card.appendChild(b);
      return;
    }
    const head = C.el('div', 'head');
    head.appendChild(C.el('span', 'muted', t('question') + ' ' + (S.qi + 1) + ' / ' + S.questions.length));
    const nav = C.el('div', 'nav');
    [['‹', -1], ['›', 1]].forEach(([label, d]) => {
      const b = C.el('button', '', label);
      b.disabled = phase !== 'idle' || !S.questions[S.qi + d];
      b.addEventListener('click', () => { S.qi += d; showAnswer = false; reveal = null; save(); render(); });
      nav.appendChild(b);
    });
    head.appendChild(nav);
    const ans = C.el('button', 'ans', t('answer') + ': ' + (showAnswer || phase === 'answer' ? q.a || '—' : '••••• (' + t('show') + ')'));
    ans.addEventListener('click', () => { showAnswer = !showAnswer; renderQuestion(); });
    card.append(head, C.el('div', 'text', q.q), ans);
  }
  function renderBoard() {
    const b = $('board');
    b.textContent = '';
    ids().forEach((n) => {
      const d = team(n);
      const el = C.el('div', 'tm' + (turnTeam === n && phase === 'answer' ? ' turn' : locked[n] ? ' locked' : ''));
      el.style.borderTopColor = d.color;
      const name = C.el('div', 'name');
      name.append(C.el('i', 'dot' + (players[n] && players[n].online ? ' on' : '')), document.createTextNode(d.name + (d.streak > 1 ? ' 🔥' + d.streak : '')));
      const adj = C.el('div', 'adj');
      [-0.5, 0.5].forEach((v) => {
        const x = C.el('button', '', (v > 0 ? '+' : '') + v);
        x.dataset.adj = n + ':' + v;
        x.addEventListener('click', () => {
          takeUndo();
          let next = num(d.score + v);
          if (!S.allowNeg && v < 0 && next < 0) next = Math.min(0, d.score);
          d.score = next;
          if (S.champion) {
            const top = Math.max(...S.teams.map((z) => z.score));
            S.champion.winners = ids().filter((i) => team(i).score === top);
          }
          save(); render();
        });
        adj.appendChild(x);
      });
      el.append(name, C.el('div', 'score', d.score), adj);
      b.appendChild(el);
    });
  }
  function renderRoom() {
    const online = ids().filter((n) => players[n] && players[n].online).length;
    $('roomCodeTop').textContent = room || '……';
    $('roomCount').textContent = online + ' / ' + S.teams.length + ' ' + t('connected');
    $('roomCode').textContent = room;
    const box = $('roomTeams');
    box.textContent = '';
    ids().forEach((n) => {
      const on = players[n] && players[n].online;
      const r = C.el('div', 'teamstat');
      const name = C.el('span');
      name.append(C.el('i', 'dot' + (on ? ' on' : '')), document.createTextNode(team(n).name));
      r.append(name, C.el('span', 'muted', t(on ? 'connected' : 'offline')));
      box.appendChild(r);
    });
    const warn = window.Net ? Net.error || (Net.connected ? '' : t('connecting')) : '';
    $('netWarn').hidden = !warn;
    $('netWarn').textContent = warn;
  }
  function publish() {
    if (!room || !Net.connected) return;
    const q = question();
    const live = phase === 'go' || phase === 'answer';
    const teams = {};
    ids().forEach((n) => { const d = team(n); teams[n] = { name: d.name, color: d.color, score: d.score, streak: d.streak }; });
    const winners = {};
    if (S.champion) S.champion.winners.forEach((n) => { winners[n] = true; });
    const v = {
      lang: S.lang, theme: S.theme, phase, goId, startAt, endsAt, turn, turnTeam, turnEndsAt, elapsed, early: S.early,
      locked, teams, winners, round: roundLabel(), played: S.round, fastest: S.fastest,
      // السؤال لا يُرسل إلا بعد إشارة الانطلاق، والجواب لا يُرسل إلا بعد الجولة
      question: live ? (q ? q.q : '') : (reveal ? reveal.q : ''),
      answerText: !live && phase !== 'armed' && reveal ? reveal.a : ''
    };
    const json = JSON.stringify(v);
    if (json === lastView) return;
    lastView = json;
    Net.room(room, 'view').set(v).catch(() => { lastView = ''; Net.denied(); });
  }
  function render() {
    document.body.dataset.theme = S.theme;
    $('roundInfo').textContent = roundLabel();
    renderQuestion();
    renderBoard();
    renderActions();
    if (window.Net) { renderRoom(); publish(); }
  }

  // ---------- الإعدادات ----------
  function renderTeams() {
    const list = $('teamList');
    list.textContent = '';
    ids().forEach((n) => {
      const d = team(n);
      const r = C.el('div', 'teamrow');
      const color = C.el('input'); color.type = 'color'; color.value = d.color;
      color.addEventListener('input', () => { d.color = color.value; save(); render(); });
      const name = C.el('input', 'field'); name.value = d.name; name.maxLength = 22; name.dataset.team = n;
      name.addEventListener('input', () => { d.name = name.value.trim() || t('team') + ' ' + n; save(); render(); });
      r.append(color, name);
      // الحذف للأخير فقط حتى لا تتغير أرقام الهواتف المتصلة
      if (n === S.teams.length && n > 2) {
        const x = C.el('button', 'icon-btn'); x.innerHTML = C.icon('x'); x.setAttribute('aria-label', t('remove'));
        x.addEventListener('click', () => { S.teams.pop(); cancelRound(); S.champion = null; phase = 'idle'; save(); renderTeams(); render(); });
        r.appendChild(x);
      }
      list.appendChild(r);
    });
    $('addTeam').disabled = S.teams.length >= 6;
  }
  function fillSettings() {
    document.querySelectorAll('[data-k]').forEach((el) => {
      if (el.type === 'checkbox') el.checked = !!S[el.dataset.k]; else el.value = S[el.dataset.k];
    });
    document.querySelectorAll('#langSeg button').forEach((b) => b.classList.toggle('on', b.dataset.l === S.lang));
    const th = $('themeSeg');
    th.textContent = '';
    ['classic', 'neon', 'formal', 'gold'].forEach((id) => {
      const b = C.el('button', S.theme === id ? 'on' : '', t('th_' + id));
      b.dataset.th = id;
      b.addEventListener('click', () => { S.theme = id; save(); fillSettings(); render(); });
      th.appendChild(b);
    });
    $('bank').value = S.questions.map((q) => q.q + (q.a ? ' | ' + q.a : '')).join('\n');
    renderTeams();
  }
  function openSettings() { fillSettings(); $('setSheet').hidden = false; }
  const LIMITS = { total: [0, 99], seconds: [5, 180], point: [0.1, 1000], penalty: [0, 1000], stealSeconds: [3, 60], lastMult: [1, 3], streakBonus: [0, 100], streakFrom: [2, 20], volume: [0, 100] };
  document.querySelectorAll('[data-k]').forEach((el) => el.addEventListener('change', () => {
    const k = el.dataset.k;
    if (el.type === 'checkbox') S[k] = el.checked;
    else {
      const v = parseFloat(el.value);
      S[k] = isNaN(v) ? defaults[k] : num(Math.max(LIMITS[k][0], Math.min(LIMITS[k][1], v)));
      el.value = S[k];
    }
    if (k === 'total') S.ties = 0;
    save(); render();
  }));
  $('bankSave').addEventListener('click', () => {
    S.questions = $('bank').value.split('\n').map((line) => {
      const i = line.indexOf('|');
      return { q: (i < 0 ? line : line.slice(0, i)).trim(), a: i < 0 ? '' : line.slice(i + 1).trim() };
    }).filter((x) => x.q);
    S.qi = Math.min(S.qi, Math.max(0, S.questions.length - 1));
    reveal = null;
    save(); render();
    C.toast(t('saved') + ' · ' + S.questions.length);
  });
  $('bankRestart').addEventListener('click', () => { S.qi = 0; reveal = null; save(); render(); C.toast(t('saved')); });
  $('addTeam').addEventListener('click', () => { if (S.teams.length < 6) { S.teams.push(newTeam(S.teams.length)); save(); renderTeams(); render(); } });
  document.querySelectorAll('#langSeg button').forEach((b) => b.addEventListener('click', () => {
    // الأسماء الافتراضية تتبع اللغة
    const defaultsNames = S.teams.map((x, i) => x.name === t('team') + ' ' + (i + 1));
    S.lang = b.dataset.l;
    C.setLang(S.lang);
    S.teams.forEach((x, i) => { if (defaultsNames[i]) x.name = t('team') + ' ' + (i + 1); });
    save(); fillSettings(); render();
  }));
  $('reset').addEventListener('click', () => { if (confirm(t('sure'))) { resetMatch(); $('setSheet').hidden = true; } });
  $('setBtn').addEventListener('click', openSettings);
  $('histBtn').addEventListener('click', () => {
    const list = $('histList');
    list.textContent = '';
    if (!S.history.length) list.appendChild(C.el('p', 'muted', t('empty')));
    S.history.slice().reverse().forEach((h) => {
      const r = C.el('div', 'hrow');
      if (h.color) r.style.borderInlineStartColor = h.color;
      const m = C.el('div', 'm', h.team || '—');
      m.appendChild(C.el('div', 'muted', t('h_' + h.result) + (h.time ? ' · ' + h.time + ' ' + t('sec') : '')));
      r.append(C.el('span', 'muted', '#' + h.round), m, C.el('b', '', (h.points > 0 ? '+' : '') + h.points));
      list.appendChild(r);
    });
    $('histSheet').hidden = false;
  });
  $('roomBtn').addEventListener('click', () => { $('roomSheet').hidden = false; });
  document.querySelectorAll('.sheet').forEach((s) => s.addEventListener('click', (e) => {
    if (e.target === s || e.target.closest('[data-close]')) s.hidden = true;
  }));
  document.querySelectorAll('[data-fx]').forEach((b) => b.addEventListener('click', () => { C.audio(); sfx(b.dataset.fx); }));
  const share = (page) => {
    const url = C.url(page, room);
    $('linkText').textContent = url;
    if (navigator.share) navigator.share({ url }).catch(() => {});
    else if (navigator.clipboard) navigator.clipboard.writeText(url).then(() => C.toast(t('copied'))).catch(() => {});
  };
  $('shareJoin').addEventListener('click', () => share('player.html'));
  $('shareScreen').addEventListener('click', () => share('screen.html'));
  document.addEventListener('pointerup', () => { if (S.awake) C.awake(); });

  // ---------- الغرفة ----------
  function announce() {
    if (!room || !Net.connected) return;
    const ref = Net.room(room, 'host/online');
    ref.onDisconnect().set(false);
    ref.set(true).catch(Net.denied);
    lastView = '';
    publish();
  }
  function joinRoom(fresh) {
    if (room) { Net.room(room, 'host/online').off(); Net.room(room, 'players').off(); Net.room(room, 'host/online').set(false); }
    try { room = (!fresh && localStorage.getItem('buzzer_room')) || ''; } catch (e) {}
    if (!/^\d{6}$/.test(room)) room = String(100000 + Math.floor(Math.random() * 900000));
    try { localStorage.setItem('buzzer_room', room); } catch (e) {}
    const mine = room;
    lastView = ''; players = {};
    $('qr').innerHTML = QR.svg(C.url('player.html', room));
    Net.room(room, 'players').on('value', (s) => { players = s.val() || {}; renderRoom(); renderBoard(); }, Net.denied);
    Net.room(room, 'host/online').on('value', (s) => { if (mine === room && s.val() === false) announce(); });
    announce();
    render();
  }
  $('newRoom').addEventListener('click', () => { cancelRound(); joinRoom(true); });

  C.icons();
  render();
  Net.onStatus(renderRoom);
  if (Net.init()) {
    joinRoom(false);
    let was = false;
    Net.onStatus(() => {
      if (Net.connected && !was) announce();
      was = Net.connected;
      renderRoom();
    });
    $('roomSheet').hidden = false;
  }
})();
