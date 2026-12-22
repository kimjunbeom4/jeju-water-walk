/**
 * docs/설문지.md의 10문항을 이 구글폼에 채웁니다.
 * 빈 폼에서 한 번만 실행하세요. 이미 문항이 있으면 아무것도 바꾸지 않고 멈춥니다.
 *
 * @OnlyCurrentDoc
 */
function fillSurveyForm() {
  const form = FormApp.getActiveForm();

  // 새 폼에는 제목 없는 기본 문항이 하나 들어 있을 수 있습니다. 그 밖의 문항이 있으면 멈춥니다.
  const items = form.getItems();
  const defaultTitles = ['', '제목없는 질문', '제목 없는 질문', 'Untitled Question', 'Untitled question'];
  const isBlank = items.length === 0 ||
    (items.length === 1 && defaultTitles.indexOf(items[0].getTitle().trim()) !== -1);
  if (!isBlank) {
    throw new Error('이미 문항이 ' + items.length + '개 있어 멈췄습니다. 빈 폼에서 실행해 주세요.');
  }
  items.forEach(function (item) { form.deleteItem(item); });

  form.setTitle('제주 여행에 관한 설문')
    .setDescription(
      '안녕하세요. 새로운 제주 자연 여행을 준비하며 의견을 듣고 있습니다. ' +
      '약 3분이 걸리며, 만 19세 이상이면 누구나 참여할 수 있습니다. ' +
      '이름과 연락처는 받지 않고, 응답은 여행을 기획하는 데만 사용합니다. ' +
      '정답은 없으니 평소 생각대로 골라 주세요.')
    .setConfirmationMessage('응답해 주셔서 감사합니다.')
    .setCollectEmail(false)
    .setProgressBar(true);

  function single(title, choices) {
    form.addMultipleChoiceItem().setTitle(title).setChoiceValues(choices).setRequired(true);
  }

  // '기타'(직접 입력)는 구글폼이 항상 맨 끝에 보여 줍니다.
  function upToTwo(title, choices) {
    form.addCheckboxItem()
      .setTitle(title)
      .setChoiceValues(choices)
      .showOtherOption(true)
      .setValidation(FormApp.createCheckboxValidation()
        .setHelpText('최대 2개까지 고를 수 있습니다.')
        .requireSelectAtMost(2)
        .build())
      .setRequired(true);
  }

  // ---- 1쪽: 여행 설명을 보기 전에 묻는 문항
  single('1. 최근 3년 동안 여행으로 제주를 몇 번 방문하셨나요?',
    ['방문하지 않음', '1번', '2~3번', '4번 이상', '제주에 살고 있음']);

  single('2. 연령대를 골라 주세요.',
    ['만 19~29세', '30대', '40대', '50대', '60대 이상']);

  single('3. 다음에 제주에 간다면 주로 누구와 함께 가실 것 같나요?',
    ['혼자', '배우자 또는 연인', '친구나 동료', '초등학생 이하 자녀가 있는 가족', '그 밖의 가족', '갈 계획이 없음']);

  upToTwo('4. 최근 제주 여행에서 아쉬웠던 점은 무엇인가요? (최대 2개)',
    ['전에 가 본 곳과 비슷했다', '비용이 부담스러웠다', '사람이 많아 붐볐다', '날씨 때문에 일정이 틀어졌다',
      '이동이 불편했다', '아쉬운 점이 없었다', '제주 여행을 한 적이 없다']);

  // ---- 2쪽: 여행 설명과 그에 대한 문항
  form.addPageBreakItem()
    .setTitle('아래 여행을 읽고 답해 주세요.')
    .setHelpText(
      '제주에 내린 비는 땅속으로 스며들었다가 해안 마을에서 샘으로 솟습니다. ' +
      '이 여행은 그 물길을 따라 숲과 마을을 걷는 4시간 코스입니다. 최대 12명이 오전 9시에 출발합니다. ' +
      '휴대폰을 맡기고 숲의 소리를 녹음하며, 10분 동안 말없이 걷습니다. ' +
      '이어 마을에서 주민의 이야기를 듣고 샘물에 발을 담근 뒤 다과를 나눕니다. ' +
      '매출의 5%는 샘을 보전하는 데 씁니다.');

  single('5. 제주에 간다면 이 여행에 참여할 생각이 있으신가요?',
    ['전혀 없다', '별로 없다', '잘 모르겠다', '어느 정도 있다', '꼭 참여하고 싶다']);

  single('6. 이 여행에서 가장 끌리는 점은 무엇인가요? (1개)',
    ['빗물의 길을 따라가는 이야기', '숲길 걷기', '휴대폰 없이 조용히 보내는 시간', '소리를 녹음하는 활동',
      '주민과의 만남', '샘물에 발 담그기', '샘 보전에 보탬이 되는 것', '끌리는 점이 없다']);

  upToTwo('7. 참여를 망설이게 하는 점은 무엇인가요? (최대 2개)',
    ['휴대폰을 맡기는 것', '말없이 걷는 시간', '모르는 사람과 함께하는 것', '4시간이라는 길이',
      '오전 9시 출발', '걷기에 대한 체력 부담', '활동 내용이 흥미롭지 않은 것', '망설이는 점이 없다']);

  single('8. 이 여행을 예약했는데 당일 약한 비가 옵니다. 우비를 입고 비 오는 숲을 걷는 코스로 진행된다면 어떻게 하시겠어요?',
    ['그대로 참여한다', '다른 날로 바꾼다', '취소한다', '처음부터 예약하지 않을 것이다']);

  single('9. 이 여행의 1인 참가비로 최대 얼마까지 내실 수 있나요?',
    ['3만 원까지', '4만 5천 원까지', '6만 원까지', '8만 원까지', '8만 원이 넘어도 괜찮다', '가격과 관계없이 참여하지 않는다']);

  single('10. 이런 여행을 한다면 어느 정도의 길이가 가장 좋으신가요? (숙박 상품은 참가비가 따로 추가됩니다)',
    ['2시간 안팎', '반나절 (4시간)', '하루', '1박 2일', '2박 3일', '참여하고 싶지 않다']);

  console.log('완료: 항목 ' + form.getItems().length + '개 (문항 10개 + 쪽 나눔 1개)');
}
