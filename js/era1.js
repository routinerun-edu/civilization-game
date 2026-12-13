// 시간의 강 — 1시대: 선사와 고조선
// 발명·건물·퀴즈·사건 카드. 시트 한 줄 = 카드 한 장 모양으로 맞춰 두었어요.
(function (root) {
  const ERA1 = {
    id: 'era1',
    name: '선사와 고조선',

    // 발명이 늘어나면 마을 모습(작은 시대)이 바뀌어요
    stages: [
      { id: 'paleo', name: '구석기', desc: '돌을 깨뜨려 도구를 만들고, 사냥과 채집을 하며 옮겨 다녀요.' },
      { id: 'neo', name: '신석기', desc: '돌을 갈아 도구를 만들고, 농사를 시작해 한곳에 모여 살아요.', needs: 'polished' },
      { id: 'bronze', name: '청동기', desc: '청동기를 쓰는 힘센 지배자가 나타나요.', needs: 'bronze' },
      { id: 'gojoseon', name: '고조선', desc: '우리 역사에서 처음 세워진 나라예요.', needs: '__gate' },
    ],

    // 발명: cost = 필요한 지식(💡), req = 먼저 알아야 하는 발명
    inventions: [
      { id: 'chipped', name: '뗀석기', icon: '🪨', cost: 3, req: [],
        effect: '사냥꾼 1명당 식량 +1', quiz: 'chipped' },
      { id: 'fire', name: '불 사용', icon: '🔥', cost: 4, req: [],
        effect: '모닥불 1명당 지식 +1', quiz: 'fire' },
      { id: 'polished', name: '간석기', icon: '🪓', cost: 6, req: ['chipped'],
        effect: '채석장 1명당 돌 +1, 움집 짓기 열림', quiz: 'polished' },
      { id: 'pottery', name: '빗살무늬 토기', icon: '🏺', cost: 7, req: ['polished'],
        effect: '식량을 30까지 저장', quiz: 'pottery' },
      { id: 'farming', name: '농사 짓기', icon: '🌾', cost: 9, req: ['polished'],
        effect: '밭 일터 열림 (1명당 식량 3)', quiz: 'farming', key: true },
      { id: 'spindle', name: '가락바퀴', icon: '🧵', cost: 7, req: ['farming'],
        effect: '옷감을 짜서 세대마다 문화 +1', quiz: 'spindle' },
      { id: 'bronze', name: '청동기', icon: '🗡️', cost: 12, req: ['pottery', 'farming'],
        effect: '고인돌 짓기 열림, 반달 돌칼로 밭 1명당 식량 +1', quiz: 'bronze', key: true },
      { id: 'law8', name: '8조법', icon: '⚖️', cost: 10, req: ['bronze'],
        effect: '마을 다툼을 법으로 해결 (문화 +2)', quiz: 'law8', key: true },
    ],

    // 건물
    buildings: [
      { id: 'hut', name: '움집', icon: '🛖', cost: { wood: 5 }, req: ['polished'], max: 4,
        effect: '살 수 있는 사람 +2, 밭 자리 +1', quiz: 'hut' },
      { id: 'dolmen', name: '고인돌', icon: 'dolmen', cost: { stone: 6 }, req: ['bronze'], max: 1, minPeople: 6,
        effect: '문화 +3, 이후 세대마다 문화 +1 (사람 6명 이상 필요)', quiz: 'dolmen', key: true },
    ],

    // 유물 도감 (발명·건물을 만들면 모여요)
    artifacts: {
      chipped: { name: '주먹도끼', note: '연천 전곡리 등에서 나온 구석기 시대 뗀석기예요.' },
      fire: { name: '화덕 자리', note: '불을 피운 흔적으로 옛사람들이 불을 썼다는 걸 알 수 있어요.' },
      polished: { name: '간석기 도끼', note: '돌을 갈아서 날을 세운 신석기 시대 도구예요.' },
      pottery: { name: '빗살무늬 토기', note: '서울 암사동 등에서 나온 신석기 시대 그릇이에요.' },
      farming: { name: '갈돌과 갈판', note: '곡식을 갈아 껍질을 벗기거나 가루를 낼 때 썼어요.' },
      spindle: { name: '가락바퀴', note: '실을 뽑을 때 쓴 도구로, 옷감을 짰다는 걸 알려 줘요.' },
      bronze: { name: '비파형 동검', note: '악기 비파를 닮은 청동 칼로, 고조선과 관련 있는 유물이에요.' },
      law8: { name: '8조법 기록', note: '8개 조항 중 3개 조항만 전해져요.' },
      hut: { name: '움집 터', note: '땅을 파고 기둥을 세워 지붕을 덮은 집의 흔적이에요.' },
      dolmen: { name: '고인돌', note: '청동기 시대 지배자의 무덤이에요. 고창·화순·강화 고인돌은 세계유산이에요.' },
    },

    // 퀴즈: normal = 5~6학년(4지선다), easy = 3~4학년(O/X)
    // answer는 choices의 순서 번호(0부터). 게임이 보기를 섞어서 보여 줘요.
    quizzes: {
      chipped: {
        normal: { q: '구석기 시대 사람들이 돌을 깨뜨리거나 떼어 내서 만든 도구는?', choices: ['뗀석기', '간석기', '청동검', '철제 농기구'], answer: 0,
          explain: '구석기 사람들은 돌을 깨뜨려 주먹도끼 같은 뗀석기를 만들어 사냥하고 고기를 잘랐어요.' },
        easy: { q: '아주 옛날 사람들은 돌을 깨뜨려 도구를 만들었어요.', ox: true, answer: true,
          explain: '맞아요. 돌을 깨뜨려 만든 도구를 뗀석기라고 해요.' },
      },
      fire: {
        normal: { q: '구석기 사람들이 불을 쓰게 되면서 할 수 있게 된 일로 알맞은 것은?', choices: ['음식을 익혀 먹고 추위와 짐승을 막았다', '철을 녹여 칼을 만들었다', '종이에 글을 썼다', '큰 배를 만들어 바다를 건넜다'], answer: 0,
          explain: '불을 쓰면서 음식을 익혀 먹고, 추위를 견디고, 사나운 짐승을 쫓을 수 있었어요.' },
        easy: { q: '불을 쓰면 음식을 익혀 먹고 추위를 막을 수 있어요.', ox: true, answer: true,
          explain: '맞아요. 불은 옛사람들의 생활을 크게 바꾸었어요.' },
      },
      polished: {
        normal: { q: '신석기 시대에 돌을 갈아서 매끈하게 만든 도구를 무엇이라고 하나요?', choices: ['간석기', '뗀석기', '청동기', '철기'], answer: 0,
          explain: '돌을 갈아서 만든 도구는 간석기예요. 뗀석기보다 날카롭고 쓰임새가 다양했어요.' },
        easy: { q: '간석기는 돌을 갈아서 매끈하게 만든 도구예요.', ox: true, answer: true,
          explain: '맞아요. 신석기 시대 사람들이 돌을 갈아서 만들었어요.' },
      },
      pottery: {
        normal: { q: '신석기 시대에 음식을 저장하고 조리하려고 흙으로 빚어 구운 그릇은?', choices: ['빗살무늬 토기', '고려청자', '백자', '금관'], answer: 0,
          explain: '빗살무늬 토기는 겉에 빗살 같은 무늬가 있는 신석기 시대 그릇이에요.' },
        easy: { q: '빗살무늬 토기는 쇠로 만든 그릇이에요.', ox: true, answer: false,
          explain: '아니에요. 빗살무늬 토기는 흙으로 빚어 구운 그릇이에요.' },
      },
      farming: {
        normal: { q: '신석기 시대에 농사를 짓기 시작하면서 생긴 변화로 알맞은 것은?', choices: ['한곳에 모여 살며 마을을 이루었다', '철로 무기를 만들었다', '한글을 만들었다', '화폐로 물건을 샀다'], answer: 0,
          explain: '농사를 지으려면 밭 근처에 머물러야 해서, 사람들이 강가에 움집을 짓고 마을을 이루었어요.' },
        easy: { q: '농사를 짓게 되면서 사람들은 한곳에 모여 살게 되었어요.', ox: true, answer: true,
          explain: '맞아요. 밭 가까이에 움집을 짓고 마을을 이루었어요.' },
      },
      spindle: {
        normal: { q: '신석기 시대 사람들이 실을 뽑을 때 쓴 도구는?', choices: ['가락바퀴', '반달 돌칼', '비파형 동검', '측우기'], answer: 0,
          explain: '가락바퀴로 실을 뽑아 옷감을 짜고, 뼈바늘로 옷을 지어 입었어요.' },
        easy: { q: '가락바퀴는 실을 뽑는 도구예요.', ox: true, answer: true,
          explain: '맞아요. 가락바퀴로 뽑은 실로 옷감을 짰어요.' },
      },
      bronze: {
        normal: { q: '청동기를 주로 지배자들이 사용한 까닭으로 알맞은 것은?', choices: ['재료가 귀하고 만들기 어려웠기 때문', '돌보다 가볍고 흔했기 때문', '누구나 쉽게 만들 수 있었기 때문', '농사에만 쓰였기 때문'], answer: 0,
          explain: '청동은 구리에 주석 등을 섞어 만드는데 재료가 귀하고 기술이 어려워서, 주로 지배자의 무기나 제사 도구로 쓰였어요.' },
        easy: { q: '청동은 구리에 주석 등을 섞어 만든 금속이에요.', ox: true, answer: true,
          explain: '맞아요. 청동은 귀해서 주로 지배자가 썼어요.' },
      },
      law8: {
        normal: { q: '8조법 중 "남의 물건을 훔친 자는 노비로 삼는다"는 조항으로 알 수 있는 것은?', choices: ['개인의 재산이 있었고 신분의 차이가 있었다', '모든 사람의 신분이 같았다', '물건을 함께 나눠 썼다', '법이 하나도 없었다'], answer: 0,
          explain: '훔친 자를 벌한 것은 개인의 재산을 지켰다는 뜻이고, 노비가 있었다는 것은 신분 차이가 있었다는 뜻이에요.' },
        easy: { q: '고조선에는 "8조법"이라는 법이 있었어요.', ox: true, answer: true,
          explain: '맞아요. 8개 조항 중 3개 조항이 지금까지 전해져요.' },
      },
      hut: {
        normal: { q: '신석기 시대의 대표적인 집으로, 땅을 파고 기둥을 세워 지붕을 덮은 집은?', choices: ['움집', '기와집', '궁궐', '초가집'], answer: 0,
          explain: '움집은 땅을 둥글거나 네모나게 파고 기둥을 세운 뒤 풀이나 갈대로 지붕을 덮은 집이에요.' },
        easy: { q: '움집은 땅을 파고 기둥을 세워 지붕을 덮은 집이에요.', ox: true, answer: true,
          explain: '맞아요. 가운데에는 불을 피우는 화덕이 있었어요.' },
      },
      dolmen: {
        normal: { q: '청동기 시대 지배자의 무덤으로, 큰 돌을 이용해 만든 것은?', choices: ['고인돌', '첨성대', '석굴암', '다보탑'], answer: 0,
          explain: '고인돌을 만들려면 많은 사람이 힘을 모아야 했어요. 그만큼 사람들을 부릴 수 있는 힘센 지배자가 있었다는 뜻이에요.' },
        easy: { q: '고인돌은 나무로 만든 무덤이에요.', ox: true, answer: false,
          explain: '아니에요. 고인돌은 커다란 돌로 만든 청동기 시대 무덤이에요.' },
      },
    },

    // 시대의 문 퀴즈 (발명 퀴즈와 따로, 여기서 무작위로 나와요)
    gateQuizzes: {
      normal: [
        { q: '우리 역사에서 처음 세워진 나라는?', choices: ['고조선', '고구려', '신라', '고려'], answer: 0,
          explain: '고조선은 우리 역사에서 처음 세워진 나라예요.' },
        { q: '고조선을 세웠다고 전해지는 사람은?', choices: ['단군왕검', '주몽', '박혁거세', '왕건'], answer: 0,
          explain: '『삼국유사』에 단군왕검이 고조선을 세웠다는 이야기가 전해져요.' },
        { q: '단군 이야기에 나오는 "홍익인간"의 뜻은?', choices: ['널리 인간을 이롭게 하라', '힘센 사람이 다스려라', '하늘에만 제사를 지내라', '농사를 짓지 마라'], answer: 0,
          explain: '홍익인간은 "널리 인간을 이롭게 하라"는 뜻으로, 고조선이 세워진 뜻을 보여 줘요.' },
        { q: '시대의 순서로 알맞은 것은?', choices: ['구석기 → 신석기 → 청동기', '신석기 → 구석기 → 청동기', '청동기 → 구석기 → 신석기', '구석기 → 청동기 → 신석기'], answer: 0,
          explain: '돌을 깨뜨려 쓰던 구석기, 돌을 갈아 쓰던 신석기, 청동기를 쓰던 청동기 시대 순서예요.' },
        { q: '청동기 시대에 곡식의 이삭을 자를 때 쓴 도구는?', choices: ['반달 돌칼', '주먹도끼', '가락바퀴', '빗살무늬 토기'], answer: 0,
          explain: '반달 돌칼은 반달 모양의 간석기로, 곡식 이삭을 따는 데 썼어요.' },
        { q: '고인돌을 보고 알 수 있는 청동기 시대의 모습은?', choices: ['많은 사람을 부릴 수 있는 지배자가 있었다', '모든 사람이 똑같이 살았다', '철로 된 농기구를 썼다', '글자로 역사를 기록했다'], answer: 0,
          explain: '무거운 돌을 옮기려면 많은 사람이 필요했어요. 그만큼 힘센 지배자가 있었다는 뜻이에요.' },
        { q: '고조선과 관련 있는 대표 유물로, 악기 비파를 닮은 청동 칼은?', choices: ['비파형 동검', '금관', '측우기', '거북선'], answer: 0,
          explain: '비파형 동검은 고인돌, 미송리식 토기와 함께 고조선의 세력 범위를 짐작하게 해 줘요.' },
        { q: '구석기 시대 사람들의 생활로 알맞은 것은?', choices: ['사냥과 채집을 하며 옮겨 다녔다', '논에 벼농사를 지었다', '성을 쌓고 왕이 다스렸다', '기와집에서 살았다'], answer: 0,
          explain: '구석기 사람들은 먹을 것을 찾아 옮겨 다니며 동굴이나 막집에서 살았어요.' },
      ],
      easy: [
        { q: '우리 역사에서 처음 세워진 나라는 고조선이에요.', ox: true, answer: true,
          explain: '맞아요. 고조선이 우리 역사의 첫 나라예요.' },
        { q: '고조선을 세운 사람은 세종대왕이에요.', ox: true, answer: false,
          explain: '아니에요. 고조선은 단군왕검이 세웠다고 전해져요. 세종대왕은 조선의 왕이에요.' },
        { q: '단군 이야기에서 곰은 쑥과 마늘을 먹고 사람이 되었어요.', ox: true, answer: true,
          explain: '맞아요. 곰은 동굴에서 쑥과 마늘을 먹으며 참고 견뎌 사람(웅녀)이 되었어요.' },
        { q: '구석기 사람들은 농사를 지으며 한곳에 오래 살았어요.', ox: true, answer: false,
          explain: '아니에요. 구석기 사람들은 사냥과 채집을 하며 옮겨 다녔어요.' },
        { q: '반달 돌칼은 곡식 이삭을 자르는 도구예요.', ox: true, answer: true,
          explain: '맞아요. 반달 모양이라서 반달 돌칼이라고 불러요.' },
        { q: '고인돌은 커다란 돌로 만든 무덤이에요.', ox: true, answer: true,
          explain: '맞아요. 우리나라에는 고인돌이 아주 많아요.' },
      ],
    },

    // 사건 카드: when = 나올 수 있는 조건, choices = 고르는 것, history = 실제 역사 이야기
    // effect 값: food, wood, stone, knowledge, culture, people, key(고조선 열쇠 조각)
    events: [
      { id: 'mammoth', title: '커다란 짐승 무리가 나타났어요!', icon: '🦣',
        when: { notHas: ['farming'] },
        choices: [
          { label: '다 함께 힘을 모아 사냥해요', effect: { food: 5 }, needPeople: 3, fail: { food: 1 }, result: '모두 힘을 모아 식량을 얻었어요!' },
          { label: '멀리서 움직임을 살펴봐요', effect: { knowledge: 2 }, result: '짐승이 다니는 길을 알게 되었어요.' },
        ],
        history: '구석기 사람들은 무리를 지어 큰 짐승을 사냥하고, 먹을 것을 찾아 옮겨 다녔어요.' },
      { id: 'winter', title: '아주 추운 겨울이 왔어요', icon: '❄️',
        when: {},
        choices: [
          { label: '동굴에 모여 불을 지펴요', effect: { food: -1 }, ifHas: 'fire', elseEffect: { food: -3 }, result: '불 곁에서 겨울을 버텼어요.', elseResult: '불을 피울 줄 몰라 추위에 떨며 식량을 많이 썼어요. 불 사용을 발명해 보세요!' },
          { label: '나무를 모아 바람막이를 만들어요', effect: { wood: -2 }, result: '바람을 막아 따뜻하게 지냈어요.' },
        ],
        history: '불을 쓸 줄 알게 된 뒤로 사람들은 추위를 견디고 음식을 익혀 먹을 수 있었어요.' },
      { id: 'clay', title: '강가에서 고운 진흙을 찾았어요', icon: '🏞️',
        when: { has: ['polished'] },
        choices: [
          { label: '진흙으로 그릇을 빚어 봐요', effect: { knowledge: 3 }, result: '흙을 불에 구우면 단단해진다는 걸 알았어요!' },
          { label: '강에서 물고기를 잡아요', effect: { food: 3 }, result: '그물로 물고기를 잡았어요.' },
        ],
        history: '신석기 사람들은 강가나 바닷가에 살며 물고기를 잡고, 흙으로 토기를 빚었어요.' },
      { id: 'sprout', title: '버린 씨앗에서 싹이 텄어요', icon: '🌱',
        when: { notHas: ['farming'], has: ['chipped'] },
        choices: [
          { label: '씨앗을 모아 일부러 심어 봐요', effect: { knowledge: 3 }, result: '씨앗을 심으면 곡식이 자란다는 걸 알았어요!' },
          { label: '씨앗을 먹어요', effect: { food: 2 }, result: '배가 조금 불렀어요.' },
        ],
        history: '신석기 시대에 사람들은 조, 피, 수수 같은 곡식을 기르기 시작했어요.' },
      { id: 'flood', title: '큰비가 내려 강물이 불었어요', icon: '🌊',
        when: { has: ['farming'] },
        choices: [
          { label: '움집을 높은 곳으로 옮겨요', effect: { wood: -3 }, result: '마을이 물에 잠기지 않았어요.' },
          { label: '돌로 둑을 쌓아요', effect: { stone: -3, culture: 1 }, result: '힘을 모아 둑을 쌓았어요!' },
        ],
        history: '농사를 짓는 마을은 강가에 많았어요. 물을 다스리려면 많은 사람이 힘을 모아야 했어요.' },
      { id: 'dispute', title: '이웃 마을과 밭 때문에 다툼이 생겼어요', icon: '😠',
        when: { has: ['farming'] },
        auto: { ifHas: 'law8', effect: { culture: 2 }, result: '8조법에 따라 다툼을 풀었어요. 마을이 질서 있게 되었어요.' },
        choices: [
          { label: '대표끼리 만나 이야기로 풀어요', effect: { food: -2, culture: 1 }, result: '식량을 조금 나눠 주고 사이좋게 지내기로 했어요.' },
          { label: '밭에 울타리를 쳐요', effect: { wood: -3 }, result: '울타리로 밭의 경계를 정했어요.' },
        ],
        history: '농사로 재산이 생기자 다툼도 생겼어요. 그래서 마을을 이끄는 지배자와 법이 필요해졌어요.' },
      { id: 'smith', title: '먼 곳에서 청동 장인이 찾아왔어요', icon: '🧑‍🏭',
        when: { has: ['farming'] },
        choices: [
          { label: '청동 만드는 법을 배워요', effect: { knowledge: 4 }, result: '구리와 주석을 녹이는 법을 들었어요!' },
          { label: '식량과 청동 장신구를 바꿔요', effect: { food: -3, culture: 2 }, result: '반짝이는 청동 거울을 얻었어요.' },
        ],
        history: '청동은 구리에 주석 등을 섞어 만들어요. 재료가 귀해서 지배자의 무기나 제사 도구로 쓰였어요.' },
      { id: 'harvest', title: '올해는 풍년이에요!', icon: '🧺',
        when: { has: ['farming'] },
        choices: [
          { label: '하늘에 감사하는 잔치를 열어요', effect: { food: -2, culture: 2 }, result: '모두 함께 노래하고 춤췄어요.' },
          { label: '곡식을 잘 저장해요', effect: { food: 4 }, result: '창고가 든든해졌어요.' },
        ],
        history: '농사를 지은 사람들은 풍년을 빌고 감사하는 제사를 지냈어요.' },
      { id: 'dangun', title: '할머니가 옛이야기를 들려줘요', icon: '🐻',
        when: { has: ['bronze'] },
        choices: [
          { label: '끝까지 귀 기울여 들어요', effect: { culture: 3, key: 1 }, result: '단군 이야기를 마음에 새겼어요. (고조선 열쇠 조각!)' },
        ],
        history: '『삼국유사』에는 환웅과 웅녀의 아들 단군왕검이 고조선을 세웠다는 이야기가 전해져요. "널리 인간을 이롭게 하라(홍익인간)"는 뜻을 담고 있어요.' },
      { id: 'wolf', title: '밤에 늑대 울음소리가 들려요', icon: '🐺',
        when: {},
        choices: [
          { label: '모닥불을 크게 피워 지켜요', effect: { wood: -2 }, ifHas: 'fire', elseEffect: { wood: -2, food: -2 }, result: '밤새 마을을 지켰어요.', elseResult: '불이 약해서 늑대가 식량을 조금 훔쳐 갔어요.' },
          { label: '돌을 쌓아 울타리를 만들어요', effect: { stone: -2, culture: 1 }, result: '튼튼한 돌담이 생겼어요.' },
        ],
        history: '옛사람들은 불을 피워 사나운 짐승을 쫓았어요.' },
    ],

    // 시대의 문을 여는 조건
    gate: {
      inventions: ['farming', 'bronze', 'law8'],
      buildings: ['dolmen'],
      keys: 1,
    },
  };

  root.ERA1 = ERA1;
  if (typeof module !== 'undefined') module.exports = ERA1;
})(typeof window !== 'undefined' ? window : globalThis);
