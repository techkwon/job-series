// 직업 노트의 사례 번호를 그대로 사용한다. 아래 인물의 말, 물품, 장소와 수치는
// 현장에서 확인하고 인계하는 과정을 연습하기 위해 만든 상황이다.
const station=(id,label,role,detail)=>({id,label,role,detail})
const send=(id,label,to,why,prop='note',coop=true)=>({id,label,to,why,prop,coop})

export function incident(seed){
  seed=seed>>>0
  const story=1+seed%9,n=Math.floor(seed/9),other=n%2===1
  const table=(n%6+2)+'번',time=['12시 10분','13시 20분','14시 30분'][n%3]
  function task(title,info,ask,followup,reply,focus,targets,...items){
    // 같은 연락도 근무 위치와 내용이 달라진다. 정답은 화면 순서에 의존하지 않는다.
    const offset=[1,5,8].includes(story)?0:n%targets.length
    return {id:'incident',mode:'incident',story,title,info,followup,reply,choice:true,sequence:true,focus,
      items:[{id:'request',label:ask},...items],targets:[...targets.slice(offset),...targets.slice(0,offset)]}
  }
  if(story===1){
    const place=other?'창가':'입구'
    return task('그릇을 놓친 동료',
      '동료가 그릇을 놓쳐 음식이 쏟아졌어요. 동료가 통행을 막고 있어요. 안전한 쪽에서 위치를 물어요.','위치 묻기',
      '“'+place+' 쪽이에요.” 젖은 곳에 들어가지 말고 그쪽 통로 앞에 경고판을 놓은 뒤 정리팀에 위치를 알려요.',
      '“여기는 제가 지킬게요.” 동료가 안심한 사이 정리팀이 왔어요. 안전 확인 전까지 통로는 닫아 둬요.',
      other?'window':'entry',[station('entry','입구','usher','입구 통로'),station('clean','정리팀','wash','정리 요청'),station('window','창가','lead','창가 통로')],
      send('caution','미끄럼 경고판',other?'window':'entry','동료가 알려 준 '+place+' 통로의 안전한 쪽에 표시해요.','caution',false),
      send('memo',place+' · 바닥 정리','clean','통행을 계속 막아 두고 정리팀에 위치와 상황을 전해요.'))
  }
  if(story===2){
    const need=other?'물컵':'수저'
    return task('접시를 든 사이에',
      '사용한 접시를 들고 있는데 옆자리에서 불러요. 접시를 받침대에 내려놓고 필요한 물건을 들어요.','요청 듣기',
      '“'+table+'에 '+need+' 하나 부탁해요.” 접시는 퇴식대로 보내고 홀 동료에게 부탁해요. 동료가 건넨 물건을 손님께 드려요.',
      '“같이 들어 주셔서 고마워요.” 손님이 물건을 받은 뒤에야 동료가 요청표를 지웠어요.',
      'guest',[station('guest',table+' 손님','guest','추가 요청'),station('wash','퇴식대','wash','사용 식기'),station('floor','홀 동료','lead','새 식기')],
      send('usedDish','사용한 접시','wash','새 식기를 꺼내는 곳과 사용한 접시가 돌아가는 곳을 구분해요.','used',false),
      send('memo',table+' · '+need+' 요청','floor','사용한 접시를 내려놓고 홀 동료에게 원탁 번호와 물건을 알려요.'),
      send('supply','새 '+need,'guest','직접 요청한 '+table+' 손님에게 새 '+need+(other?'을':'를')+' 건네요.',other?'glass':'spoon',false))
  }
  if(story===3){
    const duty=other?'음료 보충':'접시 회수'
    return task('쉬었다고 적힌 시간',
      '교대표의 점심 한 시간이 휴게로 적혀 있어요. 그때 함께 일한 동료와 실제로 한 일을 확인해요.','기록 맞추기',
      '“그 한 시간 동안 같이 '+duty+'했죠.” 예정과 실제 기록을 나눠 끼우고 책임자에게 확인과 교대를 요청해요.',
      '“먼저 자리를 맡아 줄게요.” 예정표와 실제 기록을 따로 남겼어요. 정산이 반영됐는지도 다시 확인하기로 했어요.',
      'actual',[station('plan','예정표',null,'계획한 휴게'),station('actual','근무 기록','usher','실제 수행'),station('boss','책임자','lead','교대 · 정산')],
      send('planned','휴게 예정 1시간','plan','처음 정한 휴게 시간은 예정표에 남겨요.','schedule',false),
      send('worked',duty+' 1시간','actual','그 시간에 실제 한 일은 근무 기록에 적어요.','written',false),
      send('memo','대조와 교대 요청','boss','책임자에게 두 기록의 차이를 알리고 실제로 쉴 수 있게 교대를 부탁해요.'))
  }
  if(story===4){
    const hall=other?'달빛홀':'햇살홀'
    return task('다른 홀의 식사권',
      '입구에 서 계신 분이 “여기가 맞나요?” 하세요. 표를 가져오지 말고 홀 이름과 시간을 함께 읽어요.','표 확인하기',
      '“'+time+' '+hall+'인데 안내판과 달라요.” 동료에게 줄 안내를 부탁하고, 접수 담당에게 표 내용을 알려 확인을 받아요.',
      '“제가 손님과 다시 확인할게요.” 줄은 계속 움직이고 있어요. 입장 여부는 담당자에게 맡겼어요.',
      'guest',[station('guest','손님','guest','식사권 지참'),station('line','줄 안내','usher','대기 손님'),station('desk','접수 담당','lead','행사표 확인')],
      send('queue','대기 줄 인계','line','표를 확인하는 동안 입구의 다른 동료에게 줄 안내를 부탁해요.','arrow'),
      send('memo',hall+' '+time,'desk','옷차림으로 짐작하지 않고 표시가 다른 홀과 시간을 접수 담당에게 전해요.','ticket'))
  }
  if(story===5){
    const small=other?'rightTray':'leftTray'
    return task('수프를 내기 전에',
      '처음 맡은 코스 연회예요. 수프를 받기 전부터 손이 떨려요. 무리하지 않고 선배와 나눌 양을 정해요.','분량 묻기',
      '“빈 그릇으로 맞춰 봐요. 서윤 씨는 '+(other?'오른쪽':'왼쪽')+' 쟁반에 한 개만, 제 쪽에는 두 개요.” 그릇을 한 개씩 놓아요.',
      '“들기 버거우면 또 나눠요.” 뜨거운 수프를 받기 전에 가벼운 분량으로 동료와 호흡을 맞췄어요.',
      small==='leftTray'?'rightTray':'leftTray',[station('leftTray','왼쪽 쟁반',other?'lead':'usher',other?'선배':'서윤'),station('rightTray','오른쪽 쟁반',other?'usher':'lead',other?'서윤':'선배')],
      send('practice','내 빈 그릇',small,'서윤의 쟁반에는 연습용 빈 그릇 하나만 올려요.','bowl',false),
      send('shareOne','선배 몫 한 개',other?'leftTray':'rightTray','두 개를 맡기로 한 선배 쪽 쟁반에 하나씩 놓아요.','bowl'),
      send('shareTwo','선배 몫 한 개 더',other?'leftTray':'rightTray','선배 쟁반의 첫 그릇 옆에 마지막 빈 그릇을 놓아요.','bowl',false))
  }
  if(story===6){
    const remaining=other?'반 접시':'한 접시',line=other?'두 분':'세 분'
    return task('마감 전 마지막 접시',
      '마감이 가까워 과일이 조금 남았어요. 입구에 아직 식사하러 올 손님이 있는지 물어요.','대기 확인',
      '“'+line+' 더 오세요.” 남은 양과 대기 인원을 각각 보충표에 끼우고 두 칸을 채운 표를 주방에 넘겨요.',
      '“남은 양과 오실 분을 같이 알려 줘서 고마워요.” 보충량과 남은 음식의 처리는 주방 책임자가 정해요.',
      'line',[station('amount','남은 양',null,'과일 받침'),station('line','대기 인원','usher','입구 집계'),station('chef','주방','kitchen','보충 판단')],
      send('portion','과일 '+remaining,'amount','현재 배식대에 있는 과일의 양을 남은 양 칸에 적어요.','quantity',false),
      send('people',line+' 대기','line','아직 식사하러 오실 분은 대기 인원 칸에 적어요.','written',false),
      send('memo','완성한 보충표','chef','마감 전 얼마나 더 준비할지는 주방이 두 기록을 보고 결정해요.','sheet'))
  }
  if(story===7){
    const place=other?'창가':'입구'
    return task('소매에 튄 소스',
      '손님 소매에 소스가 튀었어요. 죄송하다고 말씀드리고 다친 곳과 필요한 도움을 여쭤봐요.','상태 묻기',
      '“다친 곳은 없어요. 냅킨과 세탁비 안내를 부탁해요.” 냅킨을 건네고 '+time+' '+place+'에서 있었던 일과 문의를 책임자에게 전해요.',
      '“제가 손님 말씀을 이어서 들을게요.” 손님이 직접 닦을 수 있게 냅킨만 건넸어요. 책임과 배상액을 섣불리 정하지 않았어요.',
      'guest',[station('guest','손님','guest',place+' 쪽'),station('boss','책임자','lead','상황 접수')],
      send('tissue','깨끗한 냅킨','guest','옷에 손대지 말고 손님이 요청하신 냅킨을 직접 건네요.','tissue',false),
      send('memo',time+' · '+place,'boss','소스가 튄 시각과 위치를 현장 책임자에게 알려요.','written'),
      send('inquiry','세탁비 문의','boss','개인이 보상을 약속하지 말고 담당자가 이어서 안내할 수 있게 요청을 전해요.'))
  }
  if(story===8){
    const count=other?5:6,side=other?'창가':'정원'
    return task('함께 기다려도 될까요',
      '예상보다 많은 분이 오셨어요. 빈 것처럼 보이는 의자 두 개에는 주인이 있어요. 일행의 뜻을 물어요.','일행 뜻 확인',
      '“'+count+'명 모두 함께 앉을게요.” 홀 선배에게 대기표를 넘기고 방금 준비됐다고 확인한 '+side+' 원탁에 일행 표지를 놓아요.',
      '“기다리더라도 다 같이 먹고 싶었어요.” 먼저 오신 손님 자리도 남겨 두고 새 일행이 함께 앉았어요.',
      'lead',[station('garden','정원',null,'정원 원탁'),station('lead','홀 선배','lead','입장 대기'),station('window','창가',null,'창가 원탁')],
      send('memo',count+'명 함께 대기','lead','홀 선배가 함께 앉을 원탁을 확인할 수 있게 필요한 좌석 수를 알려요.','ticket'),
      send('party',count+'명 일행 표지',other?'window':'garden','잠시 비운 의자는 빼고 선배가 확인한 '+side+' 원탁을 찾아요.','seating',false))
  }
  const food=other?'과일':'샐러드'
  return task('줄 끝까지 소식 전하기',
    '한꺼번에 손님이 몰리자 배식 줄이 멈췄어요. 음식대 동료에게 어디가 비었는지 물어요.','재고 묻기',
    '“'+food+'도 새 접시도 떨어졌어요.” 세척팀과 주방에 따로 요청한 뒤 기다리는 분께 준비 시각은 확인 중이라고 알려요.',
    '“언제 나오는지 정해지면 다시 알려 드릴게요.” 접시와 음식의 담당자를 나누고 기다리는 손님에게도 소식을 전했어요.',
    'chef',[station('chef','주방','kitchen','음식 보충'),station('guest','대기 손님','guest','배식 줄'),station('wash','세척팀','wash','새 접시')],
    send('dishes','새 접시 요청','wash','깨끗한 접시가 더 필요하다고 세척팀에 알려요.'),
    send('memo',food+' 소진','chef','주방에 비어 있는 음식 이름을 알리고 다음 제공 시각을 물어요.','quantity'),
    send('timeNotice','시각 확인 중','guest','확정되지 않은 시간을 약속하지 말고 대기 손님에게 현재 상황을 안내해요.','notice',false))
}
