// 시간의 강 — 게임 규칙 (화면과 분리된 순수 계산)
// 화면(ui.js)은 이 함수들만 불러서 상태를 바꿔요. node로도 테스트할 수 있어요.
(function (root) {
  const B = root.BALANCE || (typeof require !== 'undefined' && require('./balance.js'));
  const ERA = root.ERA1 || (typeof require !== 'undefined' && require('./era1.js'));

  const SAVE_VERSION = 1;
  const JOB_IDS = ['hunt', 'forest', 'quarry', 'fire', 'field'];

  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function todayKey(d) { const t = d || new Date(); return `${t.getFullYear()}-${t.getMonth() + 1}-${t.getDate()}`; }

  function newGame(grade, name) {
    const s = B.start;
    return {
      version: SAVE_VERSION,
      era: ERA.id,
      grade: grade === 'easy' ? 'easy' : 'normal',
      name: (name || '').trim() || '꼬마 족장',
      turn: 1,
      res: { food: s.food, wood: s.wood, stone: s.stone, knowledge: s.knowledge, culture: s.culture },
      people: s.people,
      jobs: { hunt: 2, forest: 0, quarry: 0, fire: 1, field: 0 },
      inventions: [],
      buildings: { hut: 0, dolmen: 0 },
      actionsLeft: 1,
      torches: s.torches,
      torchLog: { day: '', count: 0 },
      keys: 0,
      notes: [], // 틀린 문제 (역사 노트)
      quizStats: { right: 0, wrong: 0 },
      artifacts: [],
      usedEvents: [],
      gatePassed: false,
      gateRetryTurn: 0,
      log: [],
    };
  }

  // ---------- 읽기 도우미 ----------
  const has = (st, id) => st.inventions.includes(id);
  const invById = (id) => ERA.inventions.find((x) => x.id === id);
  const bldById = (id) => ERA.buildings.find((x) => x.id === id);

  function housing(st) { return B.start.housing + 2 * st.buildings.hut; }
  function foodCap(st) { return has(st, 'pottery') ? B.foodCapWithPottery : B.foodCapBase; }
  function fieldSlots(st) { return has(st, 'farming') ? B.fieldSlotsBase + st.buildings.hut : 0; }
  function assigned(st) { return JOB_IDS.reduce((a, j) => a + st.jobs[j], 0); }
  function idle(st) { return st.people - assigned(st); }

  function stage(st) {
    if (st.gatePassed) return ERA.stages[3];
    if (has(st, 'bronze')) return ERA.stages[2];
    if (has(st, 'polished')) return ERA.stages[1];
    return ERA.stages[0];
  }

  function jobOutput(st, job) {
    const base = B.jobs[job];
    const out = Object.assign({}, base);
    if (job === 'hunt' && has(st, 'chipped')) out.food += 1;
    if (job === 'quarry' && has(st, 'polished')) out.stone += 1;
    if (job === 'fire' && has(st, 'fire')) out.knowledge += 1;
    if (job === 'field' && has(st, 'bronze')) out.food += 1;
    return out;
  }

  function jobUnlocked(st, job) { return job !== 'field' || has(st, 'farming'); }

  // 다음 세대에 들어올 양 (미리 보기)
  function forecast(st) {
    const f = { food: 0, wood: 0, stone: 0, knowledge: 0, culture: 0 };
    for (const j of JOB_IDS) {
      const out = jobOutput(st, j);
      for (const k in out) f[k] += out[k] * st.jobs[j];
    }
    if (has(st, 'spindle')) f.culture += 1;
    if (st.buildings.dolmen) f.culture += 1;
    f.eat = st.people * B.foodPerPerson;
    return f;
  }

  // ---------- 일 나누기 ----------
  function setJob(st, job, delta) {
    if (!JOB_IDS.includes(job) || !jobUnlocked(st, job)) return false;
    const next = st.jobs[job] + delta;
    if (next < 0) return false;
    if (delta > 0 && idle(st) < delta) return false;
    if (job === 'field' && next > fieldSlots(st)) return false;
    st.jobs[job] = next;
    return true;
  }

  // ---------- 발명 ----------
  function inventionStatus(st, inv) {
    if (has(st, inv.id)) return 'done';
    if (!inv.req.every((r) => has(st, r))) return 'locked';
    if (st.res.knowledge < inv.cost) return 'need';
    if (st.actionsLeft < 1) return 'noAction';
    return 'ready';
  }

  function invent(st, id) {
    const inv = invById(id);
    if (!inv || inventionStatus(st, inv) !== 'ready') return null;
    st.res.knowledge -= inv.cost;
    st.inventions.push(id);
    st.actionsLeft -= 1;
    if (!st.artifacts.includes(id)) st.artifacts.push(id);
    st.log.push({ turn: st.turn, text: `${inv.name} 발명` });
    return { quiz: inv.quiz, cost: inv.cost };
  }

  // ---------- 짓기 ----------
  function buildStatus(st, b) {
    if (!b.req.every((r) => has(st, r))) return 'locked';
    if (st.buildings[b.id] >= b.max) return 'done';
    if (b.minPeople && st.people < b.minPeople) return 'needPeople';
    for (const k in b.cost) if (st.res[k] < b.cost[k]) return 'need';
    if (st.actionsLeft < 1) return 'noAction';
    return 'ready';
  }

  function build(st, id) {
    const b = bldById(id);
    if (!b || buildStatus(st, b) !== 'ready') return null;
    for (const k in b.cost) st.res[k] -= b.cost[k];
    st.buildings[id] += 1;
    st.actionsLeft -= 1;
    if (id === 'dolmen') st.res.culture += 3;
    const first = !st.artifacts.includes(id);
    if (first) st.artifacts.push(id);
    st.log.push({ turn: st.turn, text: `${b.name} 짓기` });
    return { quiz: first ? b.quiz : null, cost: 0 };
  }

  // ---------- 퀴즈 ----------
  function quizFor(st, key) {
    const q = ERA.quizzes[key];
    return q ? q[st.grade] : null;
  }

  function recordAnswer(st, quiz, correct, refundFrom) {
    if (correct) {
      st.quizStats.right += 1;
      if (refundFrom) st.res.knowledge += Math.round(refundFrom * B.quizRefundRate);
    } else {
      st.quizStats.wrong += 1;
      if (!st.notes.some((n) => n.q === quiz.q)) st.notes.push({ q: quiz.q, explain: quiz.explain, turn: st.turn });
    }
  }

  // ---------- 횃불 (학원·과외 공부 확인) ----------
  function torchesLeftToday(st, now) {
    const day = todayKey(now);
    const used = st.torchLog.day === day ? st.torchLog.count : 0;
    return B.torch.maxPerDay - used;
  }

  function grantTorch(st, pin, kind, now) {
    if (String(pin) !== String(B.torch.teacherPin)) return { ok: false, reason: 'pin' };
    if (torchesLeftToday(st, now) <= 0) return { ok: false, reason: 'limit' };
    const day = todayKey(now);
    if (st.torchLog.day !== day) st.torchLog = { day, count: 0 };
    st.torchLog.count += 1;
    st.torches += 1;
    st.log.push({ turn: st.turn, text: `공부 확인(${kind}) → 횃불 +1` });
    return { ok: true };
  }

  function useTorch(st) {
    if (st.torches < 1 || st.actionsLeft > 0) return false;
    st.torches -= 1;
    st.actionsLeft += 1;
    return true;
  }

  // ---------- 사건 카드 ----------
  function eventEligible(st, ev) {
    if (st.usedEvents.includes(ev.id)) return false;
    const w = ev.when || {};
    if (w.has && !w.has.every((x) => has(st, x))) return false;
    if (w.notHas && w.notHas.some((x) => has(st, x))) return false;
    return true;
  }

  function drawEvent(st, rng) {
    const pool = ERA.events.filter((e) => eventEligible(st, e));
    if (!pool.length) return null;
    // 고조선 열쇠가 필요한데 받을 수 있는 사건이 있으면 먼저 보여 줘요
    if (st.keys < ERA.gate.keys) {
      const keyEv = pool.find((e) => e.choices.some((c) => c.effect && c.effect.key));
      if (keyEv) return keyEv;
    }
    return pool[Math.floor((rng || Math.random)() * pool.length)];
  }

  function applyEffect(st, eff) {
    for (const k in eff) {
      if (k === 'key') st.keys += eff[k];
      else if (k === 'people') st.people = Math.max(1, st.people + eff[k]);
      else st.res[k] = Math.max(0, (st.res[k] || 0) + eff[k]);
    }
    st.res.food = Math.min(st.res.food, foodCap(st));
  }

  // 자동으로 풀리는 사건 (예: 8조법이 있으면 다툼이 바로 해결)
  function autoResolve(st, ev) {
    if (ev.auto && has(st, ev.auto.ifHas)) return ev.auto;
    return null;
  }

  function resolveEvent(st, ev, idx) {
    st.usedEvents.push(ev.id);
    const auto = autoResolve(st, ev);
    if (auto) { applyEffect(st, auto.effect); return { text: auto.result, effect: auto.effect }; }
    const c = ev.choices[idx] || ev.choices[0];
    let eff = c.effect;
    let text = c.result;
    if (c.needPeople && st.people < c.needPeople) { eff = c.fail; text = '사람이 모자라 조금밖에 얻지 못했어요.'; }
    if (c.ifHas && !has(st, c.ifHas) && c.elseEffect) { eff = c.elseEffect; if (c.elseResult) text = c.elseResult; }
    applyEffect(st, eff);
    return { text, effect: eff };
  }

  // ---------- 세대 넘기기 ----------
  function endTurn(st) {
    const f = forecast(st);
    const before = clone(st.res);
    const report = { produced: {}, eaten: f.eat, grew: false, left: false };
    for (const k of ['food', 'wood', 'stone', 'knowledge', 'culture']) {
      st.res[k] += f[k];
      report.produced[k] = f[k];
    }
    st.res.food -= f.eat;
    if (st.res.food < 0) {
      st.res.food = 0;
      if (st.people > 1) {
        st.people -= 1;
        report.left = true;
        // 일하던 사람 한 명 빼기
        for (const j of ['fire', 'quarry', 'forest', 'field', 'hunt']) {
          if (idle(st) >= 0) break;
          if (st.jobs[j] > 0) st.jobs[j] -= 1;
        }
      }
    } else if (st.res.food >= B.growthMinFood && st.people < housing(st)) {
      st.res.food -= B.growthFoodCost;
      st.people += 1;
      report.grew = true;
    }
    st.res.food = Math.min(st.res.food, foodCap(st));
    report.foodAfter = st.res.food;
    report.before = before;
    st.turn += 1;
    st.actionsLeft = 1;
    return report;
  }

  // ---------- 시대의 문 ----------
  function gateChecklist(st) {
    const g = ERA.gate;
    const items = g.inventions.map((id) => ({ label: `${invById(id).name} 발명`, ok: has(st, id) }));
    g.buildings.forEach((id) => items.push({ label: `${bldById(id).name} 짓기`, ok: st.buildings[id] > 0 }));
    items.push({ label: `고조선 열쇠 조각 ${g.keys}개 (옛이야기 사건)`, ok: st.keys >= g.keys });
    items.push({ label: `문화 ⭐ ${B.gate.cultureNeeded} 이상`, ok: st.res.culture >= B.gate.cultureNeeded });
    return items;
  }

  function gateReady(st) { return !st.gatePassed && gateChecklist(st).every((x) => x.ok) && st.turn >= st.gateRetryTurn; }

  function gateQuestions(st, rng) {
    const pool = ERA.gateQuizzes[st.grade].slice();
    const n = B.gate[st.grade].questions;
    const r = rng || Math.random;
    for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
    return pool.slice(0, n);
  }

  function finishGate(st, rightCount) {
    const need = B.gate[st.grade].pass;
    if (rightCount >= need) {
      st.gatePassed = true;
      st.log.push({ turn: st.turn, text: '고조선을 세웠어요!' });
      return true;
    }
    st.gateRetryTurn = st.turn + 1;
    return false;
  }

  function stars(st) {
    const t = st.turn;
    if (t <= B.targetTurns.three) return 3;
    if (t <= B.targetTurns.two) return 2;
    return 1;
  }

  // ---------- 저장 ----------
  const SAVE_KEY = 'timeriver.save.v1';
  function save(st, storage) { (storage || root.localStorage).setItem(SAVE_KEY, JSON.stringify(st)); }
  function load(storage) {
    try {
      const raw = (storage || root.localStorage).getItem(SAVE_KEY);
      if (!raw) return null;
      const st = JSON.parse(raw);
      return st && st.version === SAVE_VERSION ? st : null;
    } catch (e) { return null; }
  }
  function clearSave(storage) { (storage || root.localStorage).removeItem(SAVE_KEY); }

  const Engine = {
    JOB_IDS, newGame, housing, foodCap, fieldSlots, assigned, idle, stage, jobOutput, jobUnlocked, forecast,
    setJob, inventionStatus, invent, buildStatus, build, quizFor, recordAnswer,
    torchesLeftToday, grantTorch, useTorch, drawEvent, autoResolve, resolveEvent, endTurn,
    gateChecklist, gateReady, gateQuestions, finishGate, stars, save, load, clearSave, has,
  };
  root.Engine = Engine;
  if (typeof module !== 'undefined') module.exports = Engine;
})(typeof window !== 'undefined' ? window : globalThis);
