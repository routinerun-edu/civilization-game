// 시간의 강 — 화면 그리기와 버튼 연결
(function () {
  const E = window.Engine;
  const B = window.BALANCE;
  const ERA = window.ERA1;
  const $ = (s) => document.querySelector(s);

  let st = null;
  let tab = 'jobs';

  const RES = [
    { k: 'food', ico: '🍖', name: '식량' },
    { k: 'wood', ico: '🪵', name: '나무' },
    { k: 'stone', ico: '🪨', name: '돌' },
    { k: 'knowledge', ico: '💡', name: '지식' },
    { k: 'culture', ico: '⭐', name: '문화' },
  ];
  const JOBS = {
    hunt: { ico: '🦌', name: '사냥터', out: '식량' },
    forest: { ico: '🌲', name: '숲', out: '나무' },
    quarry: { ico: '🪨', name: '채석장', out: '돌' },
    fire: { ico: '🔥', name: '생각의 모닥불', out: '지식' },
    field: { ico: '🌾', name: '밭', out: '식량' },
  };
  const OUT_NAME = { food: '식량', wood: '나무', stone: '돌', knowledge: '지식', culture: '문화', people: '사람', key: '열쇠 조각' };

  const icon = (i) => (i === 'dolmen' ? '<span class="dolmen-ico"></span>' : i);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  function toast(msg) {
    const t = $('#toast');
    t.textContent = msg;
    t.classList.remove('hidden');
    clearTimeout(toast._t);
    toast._t = setTimeout(() => t.classList.add('hidden'), 1800);
  }

  function save() { E.save(st); }

  // ---------------- 시작 화면 ----------------
  function showTitle() {
    $('#screen-title').classList.remove('hidden');
    $('#screen-game').classList.add('hidden');
    const saved = E.load();
    $('#btn-continue').classList.toggle('hidden', !saved);
    if (saved) $('#btn-continue').textContent = `이어서 하기 (${esc(saved.name)}, ${saved.turn}세대)`;
  }

  document.querySelectorAll('.btn.grade').forEach((b) => b.addEventListener('click', () => {
    const saved = E.load();
    if (saved && !confirmNew()) return;
    st = E.newGame(b.dataset.grade, $('#input-name').value);
    save();
    startGame(true);
  }));
  function confirmNew() { return window.confirm('저장된 마을이 있어요. 새로 시작하면 지워져요. 새로 시작할까요?'); }
  $('#btn-continue').addEventListener('click', () => { st = E.load(); if (st) startGame(false); });

  function startGame(isNew) {
    $('#screen-title').classList.add('hidden');
    $('#screen-game').classList.remove('hidden');
    render();
    if (isNew) intro();
  }

  function intro() {
    modal(`
      <div class="big-ico">🏞️</div>
      <h2>${esc(st.name)}, 시간의 강에 온 걸 환영해요!</h2>
      <p>아주 먼 옛날, 강가 동굴에 사람 ${st.people}명이 살고 있어요. 이 작은 무리를 <b>우리 역사의 첫 나라, 고조선</b>까지 이끌어 보세요.</p>
      <ol>
        <li><b>일 나누기</b>: 사람들을 사냥터·숲·모닥불에 보내요.</li>
        <li><b>짓기 또는 발명</b>: 한 세대에 한 가지를 할 수 있어요.</li>
        <li><b>다음 세대로</b>: 자원이 들어오고 사건 카드가 나와요.</li>
      </ol>
      <p class="hint">발명하거나 지을 때 역사 퀴즈가 나와요. 맞히면 지식을 조금 돌려받고, 틀려도 괜찮아요. 역사 노트에 모여요.</p>
      <div class="modal-actions"><button class="btn primary" data-close>시작하기</button></div>`);
  }

  // ---------------- 그리기 ----------------
  function render() {
    const stage = E.stage(st);
    $('#era-stage').textContent = stage.name;
    $('#era-turn').textContent = `${st.turn}세대`;
    renderResources();
    renderMap();
    renderPanel();
    renderActionBar();
  }

  function renderResources() {
    const cap = E.foodCap(st);
    const items = RES.map((r) => `<div class="res" title="${r.name}">${r.ico}${st.res[r.k]}${r.k === 'food' ? `<small>/${cap}</small>` : ''}</div>`);
    items.push(`<div class="res" title="사람 / 살 수 있는 사람">👥${st.people}<small>/${E.housing(st)}</small></div>`);
    items.push(`<div class="res" title="횃불: 공부 확인으로 받는 추가 행동">📚🔥${st.torches}</div>`);
    items.push(`<div class="res" title="고조선 열쇠 조각">🗝️${st.keys}</div>`);
    $('#resources').innerHTML = items.join('');
  }

  // 지도: 8칸 × 5줄
  const RIVER = ['3,0', '3,1', '4,1', '4,2', '4,3', '5,3', '5,4'];
  const HILL = ['0,0', '7,0', '6,0'];
  const SPOTS = {
    cave: [0, 0], quarry: [7, 0], fire: [1, 1], forest: [0, 2], forest2: [1, 0], hunt: [1, 3], hunt2: [0, 4],
    field: [[6, 1], [7, 1], [6, 2], [7, 2]], huts: [[2, 2], [2, 3], [3, 3], [2, 4]], dolmen: [6, 4], flag: [7, 4],
  };

  function renderMap() {
    const tiles = [];
    const put = {};
    const set = (pos, html, cls) => { put[pos.join(',')] = { html, cls }; };

    set(SPOTS.cave, `⛰️<span class="lbl">동굴</span>`, 'hill');
    set(SPOTS.quarry, `🪨<span class="lbl">채석장</span>${countBadge('quarry')}`, 'hill');
    set(SPOTS.fire, `🔥<span class="lbl">모닥불</span>${countBadge('fire')}`);
    set(SPOTS.forest, `🌲<span class="lbl">숲</span>${countBadge('forest')}`);
    set(SPOTS.forest2, '🌲');
    set(SPOTS.hunt, `🦌<span class="lbl">사냥터</span>${countBadge('hunt')}`);
    set(SPOTS.hunt2, '🐗');
    if (E.has(st, 'farming')) {
      SPOTS.field.forEach((p, i) => set(p, i === 0 ? `🌾<span class="lbl">밭</span>${countBadge('field')}` : '🌾', 'field'));
    }
    for (let i = 0; i < st.buildings.hut; i++) set(SPOTS.huts[i], `🛖${i === 0 ? '<span class="lbl">움집</span>' : ''}`);
    if (st.buildings.dolmen) set(SPOTS.dolmen, `<span class="dolmen-ico"></span><span class="lbl">고인돌</span>`);
    if (st.gatePassed) set(SPOTS.flag, `🚩<span class="lbl">고조선</span>`);
    if (E.has(st, 'pottery')) set([3, 4], '🏺');

    for (let y = 0; y < 5; y++) {
      for (let x = 0; x < 8; x++) {
        const key = `${x},${y}`;
        let cls = (x + y) % 2 ? 'g1' : 'g2';
        if (RIVER.includes(key)) cls = 'river';
        else if (HILL.includes(key)) cls = 'hill';
        const p = put[key];
        if (p && p.cls) cls = p.cls;
        tiles.push(`<div class="tile ${cls}">${p ? p.html : ''}</div>`);
      }
    }
    tiles.push(`<div class="river-name" style="left:${(4.1 / 8) * 100}%;top:${(2.25 / 5) * 100}%">시간의 강</div>`);
    tiles.push(...walkers());
    $('#map').innerHTML = tiles.join('');
  }

  function countBadge(job) { return st.jobs[job] ? `<span class="count">${st.jobs[job]}</span>` : ''; }

  function walkers() {
    const out = [];
    const spots = [];
    const add = (pos, n) => { for (let i = 0; i < n; i++) spots.push(pos); };
    add(SPOTS.hunt, st.jobs.hunt);
    add(SPOTS.forest, st.jobs.forest);
    add(SPOTS.quarry, st.jobs.quarry);
    add(SPOTS.fire, st.jobs.fire);
    add(SPOTS.field[0], st.jobs.field);
    add(st.buildings.hut ? SPOTS.huts[0] : SPOTS.cave, E.idle(st));
    const face = E.stage(st).id === 'paleo' ? '🧑' : '🧒';
    spots.forEach((p, i) => {
      const jx = ((i * 37) % 7) / 10 - 0.3;
      const jy = ((i * 53) % 5) / 10 - 0.1;
      const left = ((p[0] + 0.5 + jx) / 8) * 100;
      const top = ((p[1] + 0.35 + jy) / 5) * 100;
      out.push(`<span class="walker" style="left:calc(${left}% - 8px);top:calc(${top}% - 6px)">${face}</span>`);
    });
    return out;
  }

  // ---------------- 패널 ----------------
  document.querySelectorAll('.tab').forEach((t) => t.addEventListener('click', () => {
    tab = t.dataset.tab;
    document.querySelectorAll('.tab').forEach((x) => x.classList.toggle('active', x === t));
    renderPanel();
  }));

  function renderPanel() {
    const fn = { jobs: panelJobs, build: panelBuild, invent: panelInvent, gate: panelGate, book: panelBook }[tab];
    $('#panel').innerHTML = fn();
    $('#panel').querySelectorAll('[data-job]').forEach((b) => b.addEventListener('click', () => {
      if (!E.setJob(st, b.dataset.job, Number(b.dataset.d))) {
        if (Number(b.dataset.d) > 0) toast(E.idle(st) <= 0 ? '쉬고 있는 사람이 없어요' : '밭 자리가 모자라요. 움집을 지으면 늘어나요');
      }
      save(); render();
    }));
    $('#panel').querySelectorAll('[data-invent]').forEach((b) => b.addEventListener('click', () => doInvent(b.dataset.invent)));
    $('#panel').querySelectorAll('[data-build]').forEach((b) => b.addEventListener('click', () => doBuild(b.dataset.build)));
    const g = $('#panel').querySelector('[data-gate]');
    if (g) g.addEventListener('click', doGate);
  }

  function panelJobs() {
    const f = E.forecast(st);
    const net = f.food - f.eat;
    const rows = E.JOB_IDS.map((j) => {
      const info = JOBS[j];
      const unlocked = E.jobUnlocked(st, j);
      const out = E.jobOutput(st, j);
      const per = Object.entries(out).map(([k, v]) => `${OUT_NAME[k]} +${v}`).join(', ');
      const extra = j === 'field' && unlocked ? ` · 자리 ${E.fieldSlots(st)}개` : '';
      if (!unlocked) return `<div class="row locked"><div class="ico">${info.ico}</div><div class="body"><div class="name">${info.name}</div><div class="desc">'농사 짓기'를 발명하면 열려요</div></div></div>`;
      return `<div class="row"><div class="ico">${info.ico}</div><div class="body"><div class="name">${info.name}</div><div class="desc">1명당 ${per}${extra}</div></div>
        <div class="stepper"><button class="btn small" data-job="${j}" data-d="-1">−</button><b>${st.jobs[j]}</b><button class="btn small" data-job="${j}" data-d="1">＋</button></div></div>`;
    }).join('');
    const warn = net < 0 && st.res.food + net < 0 ? '<p class="hint" style="color:var(--bad)">⚠️ 식량이 모자라요! 다음 세대에 사람이 떠날 수 있어요.</p>' : '';
    return `<h3>사람들에게 일을 나눠 줘요 (쉬는 사람 ${E.idle(st)}명)</h3>
      <p class="hint">다음 세대: 🍖 ${f.food >= 0 ? '+' : ''}${f.food} 생산, 먹기 −${f.eat} → ${net >= 0 ? '+' : ''}${net} · 🪵+${f.wood} · 🪨+${f.stone} · 💡+${f.knowledge} · ⭐+${f.culture}</p>
      ${warn}${rows}`;
  }

  function costText(b) { return Object.entries(b.cost).map(([k, v]) => `${RES.find((r) => r.k === k).ico}${v}`).join(' '); }

  function panelBuild() {
    const rows = ERA.buildings.map((b) => {
      const s = E.buildStatus(st, b);
      const reqNames = b.req.map((r) => ERA.inventions.find((i) => i.id === r).name).join(', ');
      const count = b.max > 1 ? ` (${st.buildings[b.id]}/${b.max})` : '';
      let btn = '';
      if (s === 'ready') btn = `<button class="btn small primary" data-build="${b.id}">짓기</button>`;
      else if (s === 'need') btn = '<span class="tag">재료 부족</span>';
      else if (s === 'needPeople') btn = `<span class="tag">사람 ${b.minPeople}명 필요</span>`;
      else if (s === 'noAction') btn = '<span class="tag">행동 없음</span>';
      else if (s === 'done') btn = '<span class="tag">완성</span>';
      const desc = s === 'locked' ? `'${reqNames}'을(를) 발명하면 열려요` : `${costText(b)} · ${b.effect}`;
      return `<div class="row ${s === 'locked' ? 'locked' : ''} ${s === 'done' ? 'done' : ''}"><div class="ico">${icon(b.icon)}</div><div class="body"><div class="name">${b.name}${count}${b.key ? '<span class="tag key">시대의 문</span>' : ''}</div><div class="desc">${desc}</div></div>${btn}</div>`;
    }).join('');
    return `<h3>짓기 (한 세대에 짓기나 발명 중 하나)</h3>${rows}`;
  }

  function panelInvent() {
    const rows = ERA.inventions.map((inv) => {
      const s = E.inventionStatus(st, inv);
      const reqNames = inv.req.map((r) => ERA.inventions.find((i) => i.id === r).name).join(', ');
      let btn = '';
      if (s === 'ready') btn = `<button class="btn small primary" data-invent="${inv.id}">발명</button>`;
      else if (s === 'need') btn = `<span class="tag">💡${st.res.knowledge}/${inv.cost}</span>`;
      else if (s === 'noAction') btn = '<span class="tag">행동 없음</span>';
      else if (s === 'done') btn = '<span class="tag">완료</span>';
      const desc = s === 'locked' ? `먼저 알아야 해요: ${reqNames}` : `💡${inv.cost} · ${inv.effect}`;
      return `<div class="row ${s === 'locked' ? 'locked' : ''} ${s === 'done' ? 'done' : ''}"><div class="ico">${icon(inv.icon)}</div><div class="body"><div class="name">${inv.name}${inv.key ? '<span class="tag key">시대의 문</span>' : ''}</div><div class="desc">${desc}</div></div>${btn}</div>`;
    }).join('');
    return `<h3>발명 (지식 💡을 써요)</h3><p class="hint">모닥불에 사람을 보내면 지식이 쌓여요.</p>${rows}`;
  }

  function panelGate() {
    if (st.gatePassed) return `<h3>🚩 고조선을 세웠어요!</h3><p>다음 시대 '삼국과 가야'는 준비 중이에요.</p><button class="btn" data-gate>결과 다시 보기</button>`;
    const items = E.gateChecklist(st);
    const ready = E.gateReady(st);
    const allOk = items.every((x) => x.ok);
    const g = B.gate[st.grade];
    const wait = allOk && !ready ? '<p class="hint">다음 세대에 다시 도전할 수 있어요.</p>' : '';
    return `<h3>시대의 문: 고조선 세우기</h3>
      <p class="hint">아래를 모두 채우고 역사 퀴즈 ${g.questions}문제 중 ${g.pass}문제를 맞히면 우리 역사의 첫 나라를 세워요.</p>
      <ul class="checklist">${items.map((x) => `<li class="${x.ok ? 'ok' : 'no'}">${x.label}</li>`).join('')}</ul>${wait}
      <button class="btn primary" data-gate ${ready ? '' : 'disabled'}>🚪 시대의 문 열기</button>`;
  }

  function panelBook() {
    const all = [...ERA.inventions, ...ERA.buildings];
    const cards = all.map((x) => {
      const a = ERA.artifacts[x.id];
      if (!st.artifacts.includes(x.id)) return `<div class="card unknown"><div class="ico">❔</div><b>???</b>${x.name}을(를) 만들면 열려요</div>`;
      return `<div class="card"><div class="ico">${icon(x.icon)}</div><b>${a.name}</b>${a.note}</div>`;
    }).join('');
    const notes = st.notes.length
      ? st.notes.map((n) => `<div class="note"><b>${esc(n.q)}</b>${esc(n.explain)}</div>`).join('')
      : '<p class="hint">아직 틀린 문제가 없어요. 틀린 문제는 여기에 모여요.</p>';
    return `<h3>유물 도감 (${st.artifacts.length}/${all.length})</h3><div class="book-grid">${cards}</div>
      <h3 style="margin-top:14px">역사 노트 · 퀴즈 ${st.quizStats.right}개 맞힘 / ${st.quizStats.wrong}개 틀림</h3>${notes}`;
  }

  function renderActionBar() {
    const info = st.actionsLeft > 0 ? `할 수 있는 일 <b>${st.actionsLeft}</b>번` : (st.torches > 0 ? '<button class="btn small" id="btn-use-torch">🔥 횃불 쓰기 (+1번)</button>' : '이번 세대 할 일 끝!');
    $('#action-info').innerHTML = info;
    const ut = $('#btn-use-torch');
    if (ut) ut.addEventListener('click', () => { if (E.useTorch(st)) { toast('횃불을 밝혔어요! 한 번 더 할 수 있어요'); save(); render(); } });
  }

  // ---------------- 행동 ----------------
  function doInvent(id) {
    const inv = ERA.inventions.find((x) => x.id === id);
    const r = E.invent(st, id);
    if (!r) return;
    save(); render();
    celebrate(icon(inv.icon), `${inv.name} 발명!`, inv.effect, () => askQuiz(E.quizFor(st, r.quiz), r.cost));
  }

  function doBuild(id) {
    const b = ERA.buildings.find((x) => x.id === id);
    const r = E.build(st, id);
    if (!r) return;
    save(); render();
    celebrate(icon(b.icon), `${b.name} 완성!`, b.effect, () => { if (r.quiz) askQuiz(E.quizFor(st, r.quiz), 0); });
  }

  function celebrate(ico, title, text, next) {
    modal(`<div class="big-ico">${ico}</div><h2>${title}</h2><p>${text}</p><p class="hint">유물 도감에 새 카드가 들어왔어요.</p>
      <div class="modal-actions"><button class="btn primary" id="m-next">역사 퀴즈 풀기 ▶</button></div>`, () => {
      $('#m-next').addEventListener('click', () => { closeModal(); next(); });
    });
  }

  // 퀴즈 하나 보여 주기 → onDone(correct)
  function quizModal(quiz, title, onDone) {
    let opts;
    if (quiz.ox) opts = [{ t: '⭕', v: true }, { t: '❌', v: false }];
    else {
      opts = quiz.choices.map((t, i) => ({ t, v: i === quiz.answer }));
      for (let i = opts.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [opts[i], opts[j]] = [opts[j], opts[i]]; }
    }
    modal(`<h2>${title}</h2><div class="q">${esc(quiz.q)}</div>
      <div class="choices ${quiz.ox ? 'ox' : ''}">${opts.map((o, i) => `<button class="btn" data-i="${i}">${esc(o.t)}</button>`).join('')}</div>
      <div id="m-explain"></div>`, () => {
      const btns = [...document.querySelectorAll('.choices .btn')];
      btns.forEach((b) => b.addEventListener('click', () => {
        const o = opts[Number(b.dataset.i)];
        const correct = quiz.ox ? o.v === quiz.answer : o.v;
        btns.forEach((x, i) => {
          x.disabled = true;
          const ov = opts[i];
          const isRight = quiz.ox ? ov.v === quiz.answer : ov.v;
          if (isRight) x.classList.add('right');
        });
        if (!correct) b.classList.add('wrong');
        $('#m-explain').innerHTML = `<div class="explain"><div class="verdict ${correct ? 'good' : 'bad'}">${correct ? '정답이에요! 🎉' : '아쉬워요! 역사 노트에 적어 둘게요 📒'}</div>${esc(quiz.explain)}</div>
          <div class="modal-actions"><button class="btn primary" id="m-ok">확인</button></div>`;
        $('#m-ok').addEventListener('click', () => { closeModal(); onDone(correct); });
      }));
    });
  }

  function askQuiz(quiz, cost) {
    if (!quiz) return;
    quizModal(quiz, '역사 퀴즈', (correct) => {
      E.recordAnswer(st, quiz, correct, cost);
      if (correct && cost) toast(`지식 💡${Math.round(cost * B.quizRefundRate)} 돌려받았어요!`);
      save(); render();
    });
  }

  // ---------------- 다음 세대 ----------------
  $('#btn-next').addEventListener('click', () => {
    if (st.actionsLeft > 0 && !window.confirm('아직 짓기나 발명을 안 했어요. 그래도 다음 세대로 넘어갈까요?')) return;
    if (E.idle(st) > 0 && !window.confirm(`쉬고 있는 사람이 ${E.idle(st)}명 있어요. 그래도 넘어갈까요?`)) return;
    const report = E.endTurn(st);
    save(); render();
    showReport(report);
  });

  function showReport(r) {
    const p = r.produced;
    const lines = [];
    if (r.grew) lines.push('👶 아기가 태어나 사람이 1명 늘었어요!');
    if (r.left) lines.push('😢 식량이 모자라 1명이 마을을 떠났어요.');
    modal(`<h2>${st.turn}세대가 시작됐어요</h2>
      <div class="report">
        <div>🍖 +${p.food}<small>먹기 −${r.eaten}</small></div><div>🪵 +${p.wood}<small>나무</small></div><div>🪨 +${p.stone}<small>돌</small></div>
        <div>💡 +${p.knowledge}<small>지식</small></div><div>⭐ +${p.culture}<small>문화</small></div><div>👥 ${st.people}<small>사람</small></div>
      </div>${lines.map((l) => `<p><b>${l}</b></p>`).join('')}
      <div class="modal-actions"><button class="btn primary" id="m-next">계속 ▶</button></div>`, () => {
      $('#m-next').addEventListener('click', () => { closeModal(); showEvent(); });
    });
  }

  function showEvent() {
    const ev = E.drawEvent(st);
    if (!ev) return;
    const auto = E.autoResolve(st, ev);
    const buttons = auto
      ? '<button class="btn primary" data-c="0">법에 따라 해결해요</button>'
      : ev.choices.map((c, i) => `<button class="btn" data-c="${i}">${esc(c.label)}</button>`).join('');
    modal(`<div class="big-ico">${ev.icon}</div><h2>${esc(ev.title)}</h2><p class="hint">사건 카드 · 어떻게 할까요?</p>
      <div class="choices">${buttons}</div><div id="m-result"></div>`, () => {
      document.querySelectorAll('.choices .btn').forEach((b) => b.addEventListener('click', () => {
        const res = E.resolveEvent(st, ev, Number(b.dataset.c));
        save(); render();
        document.querySelectorAll('.choices .btn').forEach((x) => { x.disabled = true; });
        b.classList.add('right');
        const eff = Object.entries(res.effect || {}).map(([k, v]) => `${OUT_NAME[k]} ${v > 0 ? '+' : ''}${v}`).join(', ');
        $('#m-result').innerHTML = `<div class="explain"><div class="verdict good">${esc(res.text)}</div>${eff}</div>
          <div class="history">${esc(ev.history)}</div>
          <div class="modal-actions"><button class="btn primary" id="m-ok">확인</button></div>`;
        $('#m-ok').addEventListener('click', closeModal);
      }));
    });
  }

  // ---------------- 시대의 문 ----------------
  function doGate() {
    if (st.gatePassed) { showEnding(); return; }
    if (!E.gateReady(st)) return;
    const qs = E.gateQuestions(st);
    let right = 0;
    const step = (i) => {
      if (i >= qs.length) {
        const ok = E.finishGate(st, right);
        save(); render();
        if (ok) showEnding();
        else modal(`<div class="big-ico">🚪</div><h2>문이 아직 열리지 않았어요</h2><p>${qs.length}문제 중 ${right}문제를 맞혔어요. ${B.gate[st.grade].pass}문제 이상 맞혀야 해요.</p><p class="hint">틀린 문제는 역사 노트에서 다시 볼 수 있어요. 다음 세대에 다시 도전해요!</p><div class="modal-actions"><button class="btn primary" data-close>확인</button></div>`);
        return;
      }
      quizModal(qs[i], `시대의 문 퀴즈 ${i + 1}/${qs.length}`, (correct) => {
        E.recordAnswer(st, qs[i], correct, 0);
        if (correct) right++;
        step(i + 1);
      });
    };
    step(0);
  }

  function showEnding() {
    const s = E.stars(st);
    modal(`<div class="big-ico">🚩</div><h2>고조선을 세웠어요!</h2>
      <div class="stars">${'⭐'.repeat(s)}${'☆'.repeat(3 - s)}</div>
      <p>${esc(st.name)}의 마을이 ${st.turn}세대 만에 우리 역사의 첫 나라가 되었어요.</p>
      <div class="report">
        <div>👥 ${st.people}<small>사람</small></div><div>📖 ${st.artifacts.length}<small>유물</small></div><div>✅ ${st.quizStats.right}<small>맞힌 퀴즈</small></div>
      </div>
      <div class="history">고조선은 단군왕검이 세웠다고 전해지는 우리 역사의 첫 나라예요. 청동기 문화를 바탕으로 성장했고, 8조법으로 사회 질서를 지켰어요.</div>
      <p class="hint">다음 시대 '삼국과 가야'는 준비 중이에요. 별 3개는 ${B.targetTurns.three}세대 안에 세우면 받아요.</p>
      <div class="modal-actions"><button class="btn" id="m-again">처음부터 다시</button><button class="btn primary" data-close>마을 구경하기</button></div>`, () => {
      $('#m-again').addEventListener('click', () => { E.clearSave(); closeModal(); showTitle(); });
    });
  }

  // ---------------- 횃불: 학원·과외 공부 확인 ----------------
  $('#btn-torch').addEventListener('click', () => {
    const left = E.torchesLeftToday(st);
    let kind = '숙제';
    modal(`<div class="big-ico">📚🔥</div><h2>공부 확인으로 횃불 받기</h2>
      <p>학원·과외에서 오늘 한 공부를 선생님께 확인받으면 <b>횃불</b>이 생겨요. 횃불을 쓰면 한 세대에 한 번 더 짓거나 발명할 수 있어요.</p>
      <p class="hint">오늘 더 받을 수 있는 횃불: ${left}개</p>
      <div class="kind-pick">${['숙제', '암기', '문제 풀이', '수업 집중'].map((k, i) => `<button class="btn small ${i === 0 ? 'sel' : ''}" data-kind="${k}">${k}</button>`).join('')}</div>
      <label class="field-label" for="m-pin">선생님 확인 번호</label>
      <input id="m-pin" class="pin" inputmode="numeric" maxlength="6" type="password" autocomplete="off">
      <div class="modal-actions"><button class="btn" data-close>닫기</button><button class="btn primary" id="m-grant" ${left > 0 ? '' : 'disabled'}>확인받기</button></div>`, () => {
      document.querySelectorAll('[data-kind]').forEach((b) => b.addEventListener('click', () => {
        kind = b.dataset.kind;
        document.querySelectorAll('[data-kind]').forEach((x) => x.classList.toggle('sel', x === b));
      }));
      $('#m-grant').addEventListener('click', () => {
        const r = E.grantTorch(st, $('#m-pin').value, kind);
        if (!r.ok) { toast(r.reason === 'pin' ? '확인 번호가 달라요' : '오늘은 횃불을 다 받았어요'); return; }
        save(); closeModal(); render();
        toast(`🔥 횃불 +1 (${kind})`);
      });
    });
  });

  // ---------------- 메뉴 ----------------
  $('#btn-menu').addEventListener('click', () => {
    modal(`<h2>메뉴</h2>
      <p><b>${esc(st.name)}</b> · ${st.grade === 'easy' ? '3~4학년' : '5~6학년'} · ${st.turn}세대</p>
      <div class="choices">
        <button class="btn" id="m-help">❓ 하는 방법</button>
        <button class="btn" id="m-title">🏠 첫 화면으로</button>
        <button class="btn" id="m-reset">🔄 처음부터 다시 하기</button>
      </div>
      <div class="modal-actions"><button class="btn primary" data-close>닫기</button></div>`, () => {
      $('#m-help').addEventListener('click', () => { closeModal(); intro(); });
      $('#m-title').addEventListener('click', () => { closeModal(); showTitle(); });
      $('#m-reset').addEventListener('click', () => {
        if (!window.confirm('지금 마을이 지워져요. 처음부터 다시 할까요?')) return;
        E.clearSave(); closeModal(); showTitle();
      });
    });
  });

  // ---------------- 팝업 도우미 ----------------
  function modal(html, onMount) {
    $('#modal-card').innerHTML = html;
    $('#modal').classList.remove('hidden');
    $('#modal-card').querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', closeModal));
    if (onMount) onMount();
  }
  function closeModal() { $('#modal').classList.add('hidden'); }

  showTitle();
})();
