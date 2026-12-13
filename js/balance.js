// 시간의 강 — 게임 숫자 모음
// 게임의 모든 숫자는 이 파일 하나에 있어요. 여기만 고치면 난이도가 바뀌어요.
(function (root) {
  const BALANCE = {
    // 시작 상태
    start: {
      people: 3,
      food: 6,
      wood: 0,
      stone: 0,
      knowledge: 0,
      culture: 0,
      torches: 0,
      housing: 4, // 동굴에 살 수 있는 사람 수
    },

    // 일터: 한 사람이 한 세대 동안 만드는 양
    jobs: {
      hunt: { food: 2 }, // 사냥터
      forest: { wood: 2 }, // 숲
      quarry: { stone: 1 }, // 채석장
      fire: { knowledge: 1 }, // 생각의 모닥불
      field: { food: 3 }, // 밭 (농사 짓기 발명 후)
    },
    fieldSlotsBase: 2, // 밭에서 일할 수 있는 사람 수 (움집 1채마다 +1)

    // 먹기와 사람 늘기
    foodPerPerson: 1,
    foodCapBase: 15, // 식량 저장 한도
    foodCapWithPottery: 30, // 빗살무늬 토기 발명 후
    growthFoodCost: 4, // 새 사람이 태어날 때 쓰는 식량
    growthMinFood: 6, // 먹고 난 뒤 식량이 이만큼 있어야 사람이 늘어요

    // 발명 퀴즈
    quizRefundRate: 0.2, // 발명 퀴즈를 맞히면 지식 20% 돌려받기

    // 시대의 문 (학년별)
    gate: {
      easy: { questions: 3, pass: 2 }, // 3~4학년
      normal: { questions: 5, pass: 4 }, // 5~6학년
      cultureNeeded: 8,
    },

    // 목표 세대 (별 3개 기준)
    targetTurns: { three: 15, two: 20 },

    // 학원·과외 공부 확인 → 횃불
    torch: {
      maxPerDay: 3,
      // 프로토타입용 선생님 확인 번호. 실제 운영에서는 서버(Apps Script)에서 확인해요.
      teacherPin: '1234',
    },
  };

  root.BALANCE = BALANCE;
  if (typeof module !== 'undefined') module.exports = BALANCE;
})(typeof window !== 'undefined' ? window : globalThis);
