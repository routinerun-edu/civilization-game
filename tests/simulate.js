// 간단한 봇으로 1시대를 끝까지 해 보는 시뮬레이션: node tests/simulate.js
const E = require('../js/engine.js');
const ERA = require('../js/era1.js');

function seeded(seed) { let s = seed; return () => ((s = (s * 16807) % 2147483647) / 2147483647); }

function bot(seed, grade) {
  const rng = seeded(seed);
  const st = E.newGame(grade, 'bot');
  const order = ['chipped', 'fire', 'polished', 'hut', 'farming', 'pottery', 'bronze', 'dolmen', 'law8', 'spindle', 'hut', 'hut'];
  for (let guard = 0; guard < 60; guard++) {
    // 일 나누기: 식량이 모자라지 않게 하고 나머지는 지식/돌
    for (const j of E.JOB_IDS) st.jobs[j] = 0;
    let free = st.people;
    const needFood = st.people;
    if (E.has(st, 'farming')) { while (free > 0 && E.forecast(st).food < needFood + 1 && E.setJob(st, 'field', 1)) free--; }
    while (free > 0 && E.forecast(st).food < needFood + 1) { E.setJob(st, 'hunt', 1); free--; }
    const wantWood = E.has(st, 'polished') && st.buildings.hut < 1 && st.res.wood < 5;
    const wantStone = E.has(st, 'farming') && st.res.stone < 8 && !st.buildings.dolmen;
    if (free > 0 && wantWood) { E.setJob(st, 'forest', 1); free--; }
    if (free > 0 && wantStone) { E.setJob(st, 'quarry', 1); free--; }
    while (free > 0) { E.setJob(st, 'fire', 1); free--; }
    // 행동
    const seen = {};
    for (const id of order) {
      seen[id] = (seen[id] || 0) + 1;
      const inv = ERA.inventions.find((x) => x.id === id);
      if (inv) {
        if (E.has(st, id)) continue;
        if (E.invent(st, id)) E.recordAnswer(st, E.quizFor(st, inv.quiz), rng() < 0.75, inv.cost);
        break;
      }
      if (st.buildings[id] >= seen[id]) continue;
      E.build(st, id);
      break;
    }
    if (E.gateReady(st)) { E.finishGate(st, 5); return { turn: st.turn, people: st.people, stars: E.stars(st), st }; }
    E.endTurn(st);
    const ev = E.drawEvent(st, rng);
    if (ev) E.resolveEvent(st, ev, Math.floor(rng() * ev.choices.length));
  }
  return { turn: 'stuck', st };
}

const results = [];
for (let s = 1; s <= 200; s++) results.push(bot(s, s % 2 ? 'normal' : 'easy'));
const turns = results.filter((r) => r.turn !== 'stuck').map((r) => r.turn);
console.log('끝낸 판', turns.length, '/ 200, 막힌 판', results.length - turns.length);
console.log('세대 수 최소/평균/최대', Math.min(...turns), (turns.reduce((a, b) => a + b, 0) / turns.length).toFixed(1), Math.max(...turns));
const stuck = results.find((r) => r.turn === 'stuck');
if (stuck) console.log('막힌 예', JSON.stringify({ inv: stuck.st.inventions, b: stuck.st.buildings, res: stuck.st.res, p: stuck.st.people, keys: stuck.st.keys }));
if (results.length - turns.length > 0) process.exit(1);
const done = results.filter((r) => r.turn !== 'stuck');
const avg = (f) => (done.reduce((a, r) => a + f(r.st), 0) / done.length).toFixed(1);
console.log('끝났을 때 평균: 지식', avg((s) => s.res.knowledge), '문화', avg((s) => s.res.culture), '사람', avg((s) => s.people), '돌', avg((s) => s.res.stone));
