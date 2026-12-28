// 발표용 자료와 웹에서 같은 순서, 같은 질문을 사용한다.
window.JobBooks = function JobBooks(course, scenes, levelId, groupId) {
  const level = course.levels.find(x => x.id === levelId)
  const group = course.groups.find(x => x.id === groupId)
  if (!level || !group) throw new RangeError('학교급과 수업 묶음을 확인하세요.')
  const volume = course.groups.indexOf(group)
  const works = course.work.slice(group.first - 1, group.last)
  const first = works[0], rows = course.units[levelId], book = []
  const root = 'https://techkwon.github.io/job-series/'
  const creative = course.standards.references.creative
  const unit = w => rows[w.n - 1]
  const artwork = [
    '노을 진 우리동네 마트 앞에서 손을 흔드는 민재',
    '아침 햇살이 드는 카페에서 컵을 든 서윤',
    '달빛극장 앞에서 관람권과 팝콘 통을 든 진우',
    '노을버거에서 카운터와 주방, 포장을 나눠 맡은 진우와 서윤, 민재'
  ]
  const stops = [
    '우유를 채우고 첫날 정산표를 펴세요.','첫 배달을 정산하고 집으로 돌아가세요.',
    '도서관에서 온 편지와 첫날 정산표까지 읽어요.','두 잔을 건네고 작업대를 닦은 뒤 교대 수첩을 써요.',
    '월요일 네 가지 일을 마치고 정산표를 보세요.','첫 토요일에 한 자리를 차리고 정산표를 열어요.',
    '검표와 객석 점검을 마치고 첫날 정산표를 보세요.','다온 씨에게 줄을 맡기고 첫날 정산까지 해요.',
    '진행표와 소품을 확인하고 첫날 정산을 마쳐요.','내가 맡은 역할의 첫날을 마치고 근무 일지를 읽어요.'
  ]
  const look = [
    '지폐 두 장과 동전 두 개','교차로에서 울린 알림','103번 상자가 갈 곳','전표와 다른 번호',
    '보관표의 빈칸','잔을 돌려 본 까닭','같은 관, 다른 회차','몇 번 줄에 몇 팀이 남았나요?',
    '두 장의 진행표','세 쟁반에 놓인 열한 세트'
  ]
  const partner = [
    '계산대에서 실수를 발견했다면','기다리는 손님에게 보낼 문자','동료가 도와주려면',
    '두 잔이 엇갈리지 않도록','손님이 들려준 이야기','다음 손님을 맞기 전에',
    '어느 문으로 가면 될까요?','교대 신호에 답하는 사람','무전기 너머로 들은 말','한 주문을 맡은 세 사람'
  ]
  const titles = {
    elementary:['우유를 기다리는 손님','어디에서 멈출까요?','상자 위의 표를 읽는 세 사람','어느 팩을 먼저 쓸까요?',
      '가방은 어디에, 만두는 몇 개?','여기에 몇 분이 앉을까요?','어느 줄로 안내할까요?','손짓으로 부탁해요','두 사람이 적은 공연 시각','주문 쪽지를 넘겨줘요'],
    high:['계산이 잠시 멈춘 이유','손님이 기다리는 답','트럭이 떠나기 전에','이름만 불러도 될까요?',
      '급하게 가방을 찾는 손님','말없이도 알아볼 수 있을까?','모든 극장에서 이렇게 일할까요?','다음 공연자가 올 때까지',
      '방송이 끝난 뒤 들을 답','한꺼번에 만들면 빠르잖아?']
  }
  const worth = [
    '빈칸을 채운 이유','한 손으로 봉투를 받는 손님','도서관에서 책을 기다린 사람들',
    '첫 버스가 출발하기 전에','가방을 두고 간 손님이 돌아오면','잠깐 자리를 비운 두 사람',
    '2관 문이 열릴 때까지','진우가 인형탈을 벗은 사이','공연이 20분 늦어진 날','19시 20분에 오는 손님'
  ]
  const benefit = [
    '계산대에서 떠난 민재가 우유를 채워 두면 누가 반가워할까요?',
    '다른 날 민재가 만난 손님은 손을 다쳤어요. 음식을 건넬 때 무엇을 바꾸면 좋을까요?',
    '상자에 붙은 글자를 한 번 더 읽은 일이 독서 모임과 무슨 관계가 있을까요?',
    '첫차 기사님은 서윤이 일찍 문을 열어 준 게 왜 고마웠을까요?',
    '가방을 발견한 사람이 퇴근했어요. 다음 직원은 무엇을 보고 손님을 도울 수 있을까요?',
    '둘째 토요일이에요. 의자에 아무도 없는데도 직원이 두 자리를 남겨 둔 까닭은 뭘까요?',
    '입구에서 다음 회차까지 기다려 달라고 부탁한 덕분에 누가 편히 영화를 봤을까요?',
    '넷째 날 진우가 물을 마시는 동안 줄은 누가 맡았을까요? 그 사람은 어떤 말을 듣고 싶었을까요?',
    '셋째 날에 비가 왔어요. 대기실과 안내대 중 한 곳에만 시간 변경을 알렸다면 어떻게 됐을까요?',
    '마지막 한 세트까지 챙기려면 먼저 퇴근하는 동료가 무슨 말을 남겨야 할까요?'
  ]
  const exit = [
    '우리 반에 가게를 연다면','길에서 일하는 내 모습','내가 동료라면','내가 맡고 싶은 카페 일',
    '말로 물을까, 쪽지로 쓸까?','다음 행사에서 해 볼 일','한 번 더 맡고 싶은 일',
    '누군가와 신호를 주고받을 때','내가 보낸 말이 닿았는지','다음엔 어느 자리에 설까?'
  ]
  const launch = ['사진에서 내 눈이 먼저 간 곳을 짝에게 보여 주세요.',
    '같은 장면을 본 짝은 다른 생각을 했나요?', '다른 선택을 한 사람의 이야기도 들어 보세요.']
  const wideTitle = ['민재가 일한 세 곳','손님을 맞는 세 곳','관객이 기다리는 곳','한 주문을 나눠 맡아요']
  const spread = [
    '민재가 건넨 물건을 마지막에 받는 사람은 누구일까요?',
    '손님이 미처 말하지 않은 부탁을 알아챌 수 있을까요?',
    '관객에게는 보이지 않는 곳에서 누가 일할까요?',
    '한 사람이 주문을 바꿨어요. 그 소식은 어디까지 가야 할까요?'
  ]
  function add(w, kind, title, body, {extra='', lines=[], image=null, notes=[], sources=[], kicker=''} = {}) {
    const photo = image && (image.file.includes('/') ? image : {...image, file:'assets/scenes/'+image.file})
    const urls = [root+'jobs/'+w.id+'/', ...sources]
    if (photo) urls.push(root+'lessons/'+photo.file)
    book.push({
      n:w.n, kind, title, body, extra, lines, image:photo, caption:image?.caption||'',
      kicker:kicker || w.n+'편  '+w.job, notes, sources:[...new Set(urls)]
    })
  }
  const label = level.ages+' 진로 수업  '+group.range
  const lead = works.length === 1
  add(first,'cover',group.name,group.theme,{
    kicker:label,extra:level.voice,
    image:{file:'assets/covers/'+first.id+'.jpg',width:volume<2?1280:1600,height:volume<2?720:900,alt:artwork[volume]},
    notes:[level.ages+'의 한 차시는 '+level.total+'분입니다. '+(lead?'맡을 인물을 한 명 고릅니다.':'세 편 중 한 편으로 수업합니다.'),
      '게임 속 주인공은 모두 성인입니다. 실제 근무는 게임에 나온 장면과 다를 수 있습니다.',
      level.method],sources:[course.standards.references.notice,creative]
  })
  add(first,'contents',wideTitle[volume],spread[volume],{
    kicker:group.name+'  '+group.range,
    lines:lead ? ['진우   주문을 받고 변경 사항을 적어요','서윤   주문표를 보며 버거를 만들어요','민재   봉투를 확인하고 손님께 건네요']
      : works.map(w=>w.n+'편   '+w.job+'    '+w.game+'    '+unit(w).slide+'쪽'),
    notes:works.map(w=>w.n+'편은 '+unit(w).slide+'쪽에서 시작합니다. '+unit(w).goal)
      .concat(lead ? first.tip : '세 편을 모두 다룬다면 차시를 나눕니다.'),
    sources:works.map(w=>root+'jobs/'+w.id+'/')
  })
  for (const w of works) {
    const u=unit(w), i=w.n-1, photo=scenes[i], basis=u.standard.url
    const minutes=u.agenda, period=idx=>minutes[idx].label+' '+minutes[idx].minutes+'분. '
    const guide=root+'lessons/files/'+levelId+'/'+w.id+'/'
    add(w,'question',w.game,u.question,{
      image:photo.intro,
      notes:[period(0)+launch[course.levels.indexOf(level)],u.goal,'교과 '+u.code+' '+u.standard.summary,
        '창체로 진행할 때는 학생이 이 일에 관심을 갖게 된 장면을 물어봅니다.'],sources:[basis,creative]})
    add(w,'play','첫 근무를 시작해요',u.focus,{
      kicker:w.n+'편  '+w.job+'  ·  게임 '+u.playMinutes+'분',extra:stops[i],image:photo.play,
      notes:[period(1)+w.time.mode,period(2)+w.time.route,w.tip,w.time.pause],sources:[root+'games/'+w.id+'.html',guide+'plan.pdf']})
    const heading = {
      elementary:{2:'신호를 보고 멈춘 자리',10:'첫날 맡은 일과 넷째 날의 주문'},
      middle:{2:'교차로를 지나 손님에게',3:'멈춰서 살펴야 하는 상자',5:'식탁 번호 다음엔 만두 개수',10:'매장 주문과 배달 주문'},
      high:{2:'길에서 본 표시와 손님의 부탁',3:'혼자 옮긴 상자와 함께 옮긴 상자',10:'첫날 맡은 일과 넷째 날의 주문'}
    }
    add(w,'look',heading[levelId][w.n]||look[i],u.prompt,{
      image:photo.check,notes:['학습지 첫 면에 자신이 본 장면을 적습니다. 화면의 예와 숫자가 다르면 각자 본 숫자를 씁니다.',
        '학생의 기록 예시입니다. '+u.evidence,u.support],sources:[guide+'student.pdf']})
    const scene=u.dilemma.replace(/^수업용 가상 (상황|사례)입니다\. /,'')
    add(w,'case',u.title,scene,{
      kicker:w.n+'편  '+w.job+'  ·  교실 사례',extra:u.task,
      notes:[period(3)+'게임을 마치지 못한 학생도 이 장면으로 이야기할 수 있습니다.',u.pitfall,
        '예시 답안입니다. '+u.solution,u.coach],sources:[guide+'student.pdf',guide+'answers.pdf']})
    add(w,'pair',(titles[levelId]||partner)[i],u.pair,{
      extra:u.extension,notes:[period(4)+'역할을 정하고 직접 말해 보게 합니다. 아래 질문은 대화가 일찍 끝난 모둠에 건네세요.',
        '대화 예시입니다. “'+u.say+'”',u.criterion],sources:[guide+'answers.pdf']})
    add(w,'value',worth[i],benefit[i],{
      image:photo.impact,
      notes:['짝과 나눈 이야기를 듣고 누가 어떤 도움을 받았는지 묻습니다.',u.value,
        '창체 활동으로 이어 갈 때는 다음 과제를 제시합니다. '+u.creative,'일터 조사 질문입니다. '+u.research],sources:[creative,guide+'plan.pdf']})
    const reflection = levelId==='high'
      ? ['행사표에서 내가 놓친 것','일할 때 지키고 싶은 습관','도움을 청하기 편한 일터','첫날의 실수를 줄이려면','분실물을 대할 때 내 원칙','작은 불편을 바꾼 경험','극장에 지원하기 전에','동료에게 바라는 배려','여러 곳에 소식을 전할 때','내가 잘 챙긴 주문은?'][i]
      : exit[i]
    add(w,'exit',reflection,u.self,{
      extra:u.action,notes:[period(5)+'학습지 뒷면에 적은 내용을 짝과 나눕니다.',u.selfExample,u.actionExample,
        '평가할 때 게임 점수나 조작 속도를 따지지 않습니다. '+u.criterion],sources:[basis,creative,guide+'student.pdf']})
  }
  return book
}
