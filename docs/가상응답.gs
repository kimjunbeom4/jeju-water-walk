/**
 * 시험용 가상 응답 50건을 이 폼에 제출합니다. 실제 사람의 답이 아니므로 조사 결과로 쓰면 안 됩니다.
 * 실제 응답이 하나라도 있으면 섞이지 않도록 멈춥니다. 중간에 끊기면 다시 실행해 이어서 제출합니다.
 * 지울 때는 deleteVirtualResponses를 실행하고, 연결된 시트의 행은 시트에서 직접 지웁니다.
 */
const VIRTUAL_COUNT = 50;
const VIRTUAL_KEY = 'virtualResponseIds';

function submitVirtualResponses() {
  const form = FormApp.getActiveForm();
  const props = PropertiesService.getDocumentProperties();
  const ids = JSON.parse(props.getProperty(VIRTUAL_KEY) || '[]');
  if (ids.length >= VIRTUAL_COUNT) throw new Error('이미 가상 응답 ' + ids.length + '건을 제출했습니다.');
  const existing = form.getResponses().length;
  if (existing !== ids.length) {
    throw new Error('가상 응답이 아닌 응답이 있어 멈췄습니다. 전체 ' + existing + '건, 가상 ' + ids.length + '건');
  }

  // 문항을 제목 앞 번호로 찾습니다.
  const items = {};
  form.getItems().forEach(function (item) {
    const m = item.getTitle().match(/^(\d+)\. /);
    if (m) items[m[1]] = item;
  });

  makeVirtualAnswers().slice(ids.length).forEach(function (answers) {
    const response = form.createResponse();
    answers.forEach(function (answer, i) {
      const item = items[i + 1];
      response.withItemResponse(Array.isArray(answer)
        ? item.asCheckboxItem().createResponse(answer)
        : item.asMultipleChoiceItem().createResponse(answer));
    });
    ids.push(response.submit().getId());
    props.setProperty(VIRTUAL_KEY, JSON.stringify(ids));
  });
  console.log('완료: 가상 응답 ' + ids.length + '건, 폼 전체 응답 ' + form.getResponses().length + '건');
}

function deleteVirtualResponses() {
  const form = FormApp.getActiveForm();
  const props = PropertiesService.getDocumentProperties();
  const ids = JSON.parse(props.getProperty(VIRTUAL_KEY) || '[]');
  const total = ids.length;
  while (ids.length) {
    form.deleteResponse(ids[ids.length - 1]);
    ids.pop();
    props.setProperty(VIRTUAL_KEY, JSON.stringify(ids));
  }
  console.log('폼에서 가상 응답 ' + total + '건을 지웠습니다. 시트의 행은 직접 지워 주세요.');
}

/** 서로 다른 응답 50개. 비율은 임의로 정한 값이며 실제 여행객의 의견과 관계없습니다. */
function makeVirtualAnswers() {
  let seed = 20261222;
  function random() {
    seed = (seed * 48271) % 2147483647;
    return seed / 2147483647;
  }
  // {보기: 비중}에서 하나를 고릅니다.
  function pick(weights) {
    const keys = Object.keys(weights);
    let r = random() * keys.reduce(function (sum, k) { return sum + weights[k]; }, 0);
    for (const k of keys) { r -= weights[k]; if (r < 0) return k; }
    return keys[keys.length - 1];
  }
  // 1~2개를 겹치지 않게 고릅니다.
  function pickUpToTwo(weights) {
    const first = pick(weights);
    if (random() < 0.4) return [first];
    const rest = Object.assign({}, weights);
    delete rest[first];
    return [first, pick(rest)];
  }

  function onePerson() {
    const visits = pick({ '방문하지 않음': 14, '1번': 26, '2~3번': 34, '4번 이상': 20, '제주에 살고 있음': 6 });
    const age = pick({ '만 19~29세': 26, '30대': 28, '40대': 22, '50대': 15, '60대 이상': 9 });
    const parent = age === '30대' || age === '40대';
    const companion = pick({
      '혼자': 14, '배우자 또는 연인': 28, '친구나 동료': age === '만 19~29세' ? 34 : 16,
      '초등학생 이하 자녀가 있는 가족': parent ? 32 : 1, '그 밖의 가족': parent ? 8 : 22, '갈 계획이 없음': 5
    });

    let regret;
    if (visits === '방문하지 않음' && random() < 0.7) regret = ['제주 여행을 한 적이 없다'];
    else if (random() < 0.12) regret = ['아쉬운 점이 없었다'];
    else regret = pickUpToTwo({
      '전에 가 본 곳과 비슷했다': visits === '2~3번' || visits === '4번 이상' ? 26 : 6,
      '비용이 부담스러웠다': 30, '사람이 많아 붐볐다': 20, '날씨 때문에 일정이 틀어졌다': 20, '이동이 불편했다': 16,
      '[가상 응답] 식당 대기가 길었다': 3
    });

    const interest = pick({ '전혀 없다': 8, '별로 없다': 20, '잘 모르겠다': 26, '어느 정도 있다': 32, '꼭 참여하고 싶다': 14 });
    const level = ['전혀 없다', '별로 없다', '잘 모르겠다', '어느 정도 있다', '꼭 참여하고 싶다'].indexOf(interest);

    const appeal = level === 0 ? '끌리는 점이 없다' : pick({
      '빗물의 길을 따라가는 이야기': 16, '숲길 걷기': 24, '휴대폰 없이 조용히 보내는 시간': 14, '소리를 녹음하는 활동': 9,
      '주민과의 만남': 9, '샘물에 발 담그기': 18, '샘 보전에 보탬이 되는 것': 8, '끌리는 점이 없다': level === 1 ? 24 : 0
    });
    const worry = level >= 3 && random() < 0.25 ? ['망설이는 점이 없다'] : pickUpToTwo({
      '휴대폰을 맡기는 것': 22, '말없이 걷는 시간': 10, '모르는 사람과 함께하는 것': 20, '4시간이라는 길이': 16,
      '오전 9시 출발': 16, '걷기에 대한 체력 부담': age === '60대 이상' || age === '50대' ? 24 : 10,
      '활동 내용이 흥미롭지 않은 것': level <= 1 ? 40 : 4, '[가상 응답] 가는 방법을 모르겠다': 3
    });
    const rain = pick(level === 0 ? { '처음부터 예약하지 않을 것이다': 1 } : {
      '그대로 참여한다': [0, 8, 24, 45, 70][level], '다른 날로 바꾼다': 34, '취소한다': [0, 30, 20, 10, 3][level],
      '처음부터 예약하지 않을 것이다': [0, 30, 6, 0, 0][level]
    });
    const price = pick(level === 0 ? { '가격과 관계없이 참여하지 않는다': 1 } : {
      '3만 원까지': [0, 44, 36, 22, 10][level], '4만 5천 원까지': 28, '6만 원까지': [0, 6, 16, 28, 32][level],
      '8만 원까지': [0, 0, 4, 9, 18][level], '8만 원이 넘어도 괜찮다': [0, 0, 0, 3, 8][level],
      '가격과 관계없이 참여하지 않는다': [0, 24, 2, 0, 0][level]
    });
    const length = pick(level === 0 ? { '참여하고 싶지 않다': 1 } : {
      '2시간 안팎': [0, 36, 34, 20, 10][level], '반나절 (4시간)': 36, '하루': 14, '1박 2일': [0, 2, 6, 12, 18][level],
      '2박 3일': [0, 0, 3, 7, 14][level], '참여하고 싶지 않다': [0, 26, 2, 0, 0][level]
    });
    return [visits, age, companion, regret, interest, appeal, worry, rain, price, length];
  }

  const people = [];
  const seen = {};
  while (people.length < VIRTUAL_COUNT) {
    const person = onePerson();
    const key = JSON.stringify(person);
    if (!seen[key]) { seen[key] = true; people.push(person); }
  }
  return people;
}
