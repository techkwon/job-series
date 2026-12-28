import {shift,timeEntry,drawFor,shuffleFor} from './shift.js'
const hours=shift(10*60+30,16*60,30,11600)
export const edition={id:5,name:'한 상의 온도',role:'음식점 홀서빙',short:'정류장 옆 국숫집',motto:'한 사람의 부탁이 주방에 닿기까지',wage:hours.amount,hours,days:['월요일','화요일','수요일','목요일','금요일'],shutter:2.04,ratio:1.5,lead:'은정 선배',place:'국숫집',photo:'우리끼리 차린 점심',alternate:'수저가 놓인 자리',unit:'식탁'}
export const beats=[
 ['서윤','기사님, 저번에 찍은 사진 나왔어요. 첫차 몰기 전에 제 커피 받아 주시던 손도 잘 나왔죠?'],
 ['서윤','꽃집 사장님이 말한 곳이다. “월요일부터 금요일까지 닷새, 점심 홀 보조.” 이번 주는 국숫집에서 일한다.'],
 ['은정 선배','이 사진, 찍어 준 사람은 못 들어갔어요. 오늘은 다 같이 밥 먹는 게 목표예요. 자, 첫 손님 오셨다!'],
 ['성호','나는 양념장 빼고, 아들은 따로 주세요. 저 녀석은 마지막 한 숟갈만 맵게 먹거든요.'],
 ['은정 선배','월요일부터 오늘까지 닷새, 덕분에 나도 국수 불기 전에 먹었어. 이번에는 내가 가져다줄게. 여기 앉아요.'],
 ['사진관 사장님','다들 마감 끝났죠? 허락해 주신 분만 한 장 찍어 드릴까요? 아니면 수저 놓인 식탁만 남길까요?'],
 ['서윤','이번엔 저도 카메라를 내려놓고 같이 앉았어요. 사진은 여기 계신 분들만 나눠 가져요.'],
 ['서윤','얼굴 대신 그릇을 남길래요. 나란히 놓인 수저를 보면 누가 옆에 앉았는지 떠오를 거예요.'],
 ['연회장 선배','점심 내내 서로 자리를 봐 주시더라고요. 주말에 연회장 홀도 같이 맡아 볼래요? 이번엔 조금 더 큰 식탁이에요.']
]
export const chapters=[
 {name:'사진에서 빠진 자리',who:'은정 선배',line:'월요일, 첫 출근이네요. 빈 의자만 보면 안 돼요. 식탁 밑과 위를 살핀 뒤에야 다음 손님을 모실 수 있어요.',after:'손님이 돌아와서 가방을 찾았다. 테이블 번호까지 적어 둔 덕분에 금방 돌려드렸다.',period:'morning'},
 {name:'양념장 한 종지',who:'민재',line:'화요일마다 아버지랑 여기서 점심을 먹어요. 근데 제 건 들고 가야 할 것 같아요. 두 그릇 중에 하나만 바꿔 주세요.',after:'같은 국수 두 그릇. 한 사람은 매운 걸 좋아하고, 다른 한 사람은 아들이 어떻게 먹는지까지 기억했다.',period:'noon',film:3},
 {name:'같은 숫자, 다른 봉투',who:'은정 선배',line:'비 오는 수요일이에요. 전화 포장 14번, 배달 41번. 비도 오고, 물 더 달라는 식탁도 있어요. 젖은 길부터 같이 봐요.',after:'배달 기사가 두 번째 봉투를 받아 갔다. “이걸 놓치면 가게까지 한 번 더 올 뻔했네요.”',period:'noon',rain:true},
 {name:'누가 대신 봐 줄래요?',who:'동료',line:'목요일 교대 전, 자리 옮긴 두 팀의 주문부터 확인해요. 한 팀은 두 분이 따로 내신대요. 계산을 마치면 제가 교대할게요.',after:'영수증에 남은 금액을 함께 읽었다. 내 자리를 맡아 줄 사람이 오자 나도 마음 놓고 쉬었다.',period:'noon'},
 {name:'오늘은 같이 앉아요',who:'은정 선배',line:'금요일, 이번 주 마지막 교대예요. 마지막 손님이 저기 앉으셨어요. 우리 몫도 준비해 뒀으니, 마치는 대로 같이 먹어요.',after:'마지막 식탁을 닦고 돌아서니 빈 의자 하나가 나를 향해 있었다.',period:'sunset'}
]
export const facts=['홀의 식탁 번호','접시 크기를 보여 드리기','덜 맵게, 따로, 빼기','뜨거운 음식과 좁은 길','불편을 책임자에게 전달','포장 주문 재확인','나눠 내는 계산','다른 식탁의 결제','내 근무시간 확인']
const feedback={
  scan:'주방 왼쪽이 1번이에요. 시계 방향으로 세어 점검표의 식탁을 찾아요.',
  flavor:'양념을 빼는 주문과 따로 담는 주문은 달라요. 두 분의 요청을 다시 읽어요.',
  switch:'포장으로 바꾸는 건 민재의 한 그릇과 양념장이에요. 성호 씨는 매장에서 드세요.',
  water:'주문과 같은 식탁에 물을 보충해야 기다리는 손님을 놓치지 않아요.',
  parcel:'봉투 손잡이의 번호를 받는 분과 맞춰요. 기사는 두 묶음을 함께 가져가요.',
  check:'금액이 같아도 주문은 달라요. 식탁 번호와 만두 종류를 함께 봐요.',
  pay:'첫 손님은 총액의 절반만 내요. 다음 손님은 남은 금액을 확인해요.',
  cover:'완료한 요청은 닫고, 아직 준비 중인 메뉴만 동료에게 넘겨요.'
}
const task=(id,title,info,mode,items,extra={})=>({id,title,info,mode,items,targets:[],...(feedback[id]?{why:feedback[id]}:{}),...extra})
const pick=(id,label,extra={})=>({id,label,...extra})
const map=(id,label,to,extra={})=>({id,label,to,...extra})
const dest=(id,label)=>({id,label})
const tables=[1,2,3,4].map(i=>dest('t'+i,i+'번'))
export function plan(day,seed,free,_tableService=false,practice=true,modern=practice,judgement=modern,practice5=judgement,practice6=practice5,practice7=practice6,practice8=practice7,_practice9=false){
  let n=seed
  const roll=max=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return Math.floor(n/4294967296*max)}
  const seat=free?1+roll(4):3
  const rain=free?roll(4)+1:4
  const walk=free?1+roll(4):2
  const take=free?roll(5)+13:14,delivery=Number(String(take).split('').reverse().join(''))
  const w=free?1+roll(4):4
  const soup=free&&roll(2)?'비빔국수':'잔치국수'
  const swap=modern&&free&&drawFor(seed,19,2)===1
  const bills=modern&&free?shuffleFor([1,2,3,4],seed,24).slice(0,2):[2,4]
  const foodAt=swap?['김치만두','고기만두']:['고기만두','김치만두']
  const portions=modern&&free?1+drawFor(seed,32,3):1
  const price=soup==='비빔국수'?8000:7000,total=price*2+4000*portions
  const team=(label,id,to)=>map(id,label,to,{coop:true})
  const clock=timeEntry(hours,seed,free,modern)
  const portion=drawFor(seed,414,2)===0?2:4
  const sample=portion===2?'small':'large'
  const perPerson=portion===2?'한':'두'
  const plateName=portion===2?'작은':'중간'
  const unequal=practice6&&portion===4&&drawFor(seed,816,2)===1
  const request=unequal?'“국수 하나에, 만두는 저는 한 개, 친구는 세 개요.”':'“국수 하나에 만두는 둘이서 '+perPerson+' 개씩 먹을게요.”'
  const countOptions=shuffleFor([2,3,4],seed,974).map(n=>({...dest('c'+n,n+'개'),count:n}))
  const quantity=unequal?'한 개와 세 개를 더하면 네 개예요.':'두 분이 '+perPerson+' 개씩 드시니 모두 '+portion+'개예요.'
  const walkTask=(id,no,food,story=1)=>{
    // 카트가 놓인 쪽은 손잡이까지 통행 공간에 포함한다. 선택한 빈 통로가 실제 경로가 된다.
    const cartSide=free?(((seed>>>4)+no)%2?1:-1):id==='fatherLunch'?-1:1
    const lane=practice?{cartSide,at:-2.428}:null
    const gap=map('pass','통로 확인',cartSide>0?'laneL':'laneR',{why:'그쪽은 수거 카트가 가로막고 있어요. 뜨거운 그릇을 든 채 비집고 지나가지 않아요.'})
    const deliver=map('deliver',food+' 한 상','t'+no,{why:'다른 자리예요. 전표에 적힌 손님 특징을 보고 다시 확인해요.'})
    const signal=id==='lunch'?'초록 헬멧을 쓴 손님과 일행':id==='fatherLunch'?'포장 봉투를 옆에 둔 손님':'손을 든 마지막 손님'
    return task(id,'뜨거운 한 상을 들고','수거 카트가 통로에 섰어요. 손잡이와 쟁반이 부딪히지 않을 길을 고르세요.','floor',
      lane?[gap,deliver]:[deliver],
      {walk:true,lane,signal,sequence:!!lane,table:no,...(id==='lunch'&&practice5?{portion}:{}),targets:lane?[
        {id:'laneL',label:'왼쪽 통로',passage:true},{id:'laneR',label:'오른쪽 통로',passage:true},...tables]:tables,
        food:food==='비빔국수'?'spicy':'noodle',story,reply:id==='lunch'&&!practice5?'“맞아요, 저희가 시킨 거예요.”':id==='lunch'?'“국수 한 그릇에 만두 '+portion+'개, 저희가 주문한 대로예요.”':id==='fatherLunch'?'“제 국수에는 양념장이 없고, 아들 포장엔 종지를 따로 넣어 주셨네요.”':'“제가 주문한 한 상이 맞아요. 고맙습니다.”'})
  }
  const positions=['주방 왼쪽','주방 오른쪽','입구 오른쪽','입구 왼쪽']
  const floor=[
    task('scan','빈자리 먼저 찾기','주방 쪽 왼쪽이 1번이에요. 시계 방향으로 세어 점검표의 식탁을 찾아보세요.','floor',
      [map('chair','의자 당기기','t'+seat)],{targets:positions.map((v,i)=>dest('t'+(i+1),v)),table:seat,slip:'점검표 '+seat+'번 식탁',story:1,reply:'의자 옆에 가방이 있어요. 바로 손님을 앉히면 안 되겠어요.'}),
    task('bag','찾으러 올 사람을 위해','이제 손님을 모셔도 될까요? 주인이 자리에 두고 간 물건과 식탁 상태를 살펴요.','table',
      [pick('purse','가방 인계',{coop:true}),
        ...(judgement?[map('location','발견 위치 기록','t'+seat,{why:'점검했던 의자의 번호를 적어야 다른 식탁의 물건과 뒤섞이지 않아요.'})]:[]),
        pick('cloth','식탁 닦기'),pick('chop','수저 놓기')],
      {sequence:true,table:seat,registration:judgement,targets:judgement?tables:[],story:1,
        reply:practice8?'주인이 찾기 쉽게 은정 선배에게 가방을 맡기고 '+seat+'번 식탁을 적었어요. 양념이 묻지 않게 식탁을 닦고 수저 두 벌을 놓았어요.':judgement?seat+'번 식탁에서 발견한 가방으로 기록했어요. 손님이 찾으러 오면 인계표를 대조해요.':'선배가 분실물을 보관하고 있어요.'}),
    practice5?task('size','두 분께 맞는 접시',request+' 알맞은 견본을 보여 드려요.','table',[
        map('recommend','견본 추천',sample,{why:practice7?'한 분의 몫만 세지 않도록 두 분이 말한 양을 더해 보세요.':quantity+' 견본의 만두 수를 다시 세어 보세요.'}),
        practice7?map('confirmSize','주문 수량 복창','c'+portion,{why:'견본과 말한 수량이 달라요. 손님이 주문한 한 접시에 만두가 몇 개 들어가죠?'}):pick('confirmSize','주문 확정')],
      {portion,readback:practice7,sequence:true,table:seat,story:2,targets:[dest('small','작은 접시'),dest('large','중간 접시'),...(practice7?countOptions:[])],
        outcome:'만두 '+portion+'개, 주문을 받았어요',
        reply:'“'+plateName+' 접시가 딱 좋겠어요.” 만두 '+portion+'개와 국수 한 그릇을 주방에 전했어요.'}):
    task('size','말보다 정확한 크기','“둘이 조금씩 맛볼 만두 접시를 볼 수 있을까요?” 견본 두 개를 차례로 꺼내 드려요.','table',
      [pick('small','작은 접시'),pick('large','중간 접시')],{table:seat,story:2,reply:'“중간 접시가 좋겠어요.” 손님이 직접 고른 크기를 주방에 전했어요.'}),
    walkTask('lunch',seat,'만두와 국수',1)
  ]
  const change=[
    task('flavor','두 그릇, 한 종지','두 손님의 주문서에 각자 원하신 양념 표시를 붙여요.','bowls',
      [map('none','양념장 빼기','left'),map('sauce','양념장 따로','right')],{clue:['성호 씨의 주문','“내 그릇에는 양념장을 아예 빼고, 아들 건 작은 종지에 따로 주세요.”'],targets:[dest('left','성호'),dest('right','민재')],story:3,reply:'수량은 두 그릇, 양념장은 한 종지예요.'}),
    task('switch','주문을 한 줄만 바꿔요','민재가 약속에 늦었대요. 아버지는 여기서 드시고, 민재는 종지도 챙겨 달라고 해요.','bowls',
      [map('father','성호 · 국수','here'),map('son','민재 · 국수','out'),map('bowlSauce','별도 종지','out',{need:'son',reason:'민재의 국수를 먼저 포장 자리에 놓아요.'})],
      {targets:[dest('here','매장'),dest('out','포장')],story:3,reply:'주문서 한 줄을 포장으로 바꿨어요. 조리 수량은 두 그릇 그대로예요.'}),
    task('ticket','수정 전표 보내기','주방은 이미 면 두 그릇을 삶고 있어요. 주문 수량을 늘리지 않고 바뀐 내용을 전달해요.','pass',
      [pick('note','포장 변경 표시'),pick('notify','주방에 변경 전표 전달',{coop:true})],{story:3,sequence:true,reply:'주방에서 확인했어요. “매장 하나, 포장 하나. 종지는 봉투에!”'}),
    walkTask('fatherLunch',walk,'잔치국수',3)
  ]
  const parcel=[
    task('rain','젖은 입구','입구에 빗물이 고였어요. 식기를 든 동료와 손님의 길부터 안전하게 확보해요.','floor',
      [pick('block','표지 세우기'),pick('dry','동료와 물기 제거',{coop:true}),pick('look','통로 재확인')],{sequence:true,table:rain,story:4,reply:'통로가 다시 열렸어요. 이제 두 손으로 음식을 받을 수 있어요.'}),
    task('water','방문 포장과 물 한 잔','방문 손님을 응대하는 중에 호출이 왔어요. 요청한 식탁을 찾아 동료에게 넘겨요.','floor',
      [team('물 보충 부탁','refill','t'+w)],{table:w,targets:tables,slip:'빈 컵을 들고 손을 든 손님',story:1,reply:'“물은 제가 다녀왔어요.” 동료의 답이 온 뒤에 요청을 지웠어요.'}),
    task('parcel','두 번째 봉투를 찾아요','두 주문의 숫자가 뒤집혀 있어요. 손잡이 표와 수령인이 내민 번호를 대조하세요.','pickup',
      [map('first',delivery+'번 · 국수','rider'),map('visit',take+'번 · 방문','guest'),map('second',delivery+'번 · 국물','rider')],
      {targets:[dest('guest',take+'번 손님'),dest('rider',delivery+'번 기사')],take,delivery,story:6,reply:'“국물도 따로 챙겨 주셨네요. 두 봉투 다 받았습니다.”'})
  ]
  // 첫 손님이 요청한 메뉴를 합산한다. 다음 손님에게는 같은 카드가 두 번 청구되지 않도록 잔액만 받는다.
  const coversDumplings=!free||drawFor(seed,831,2)===1
  const withSide=total-price
  const shares=coversDumplings?[withSide,price]:[price,withSide]
  const splitRequest=coversDumplings?'“저는 국수 한 그릇이랑 만두를 전부 낼게요.”':'“저는 국수 한 그릇만 낼게요.”'
  const money=n=>n.toLocaleString('ko-KR')+'원'
  const charge=index=>{
    const id=index?'payB':'payA',label=practice8?(index?'다음 카드':'첫 카드'):index?'두 번째 승인':'첫 손님 승인'
    if(!practice8)return map(id,label,String(total/2))
    const other=shares[1-index]
    const explain={
      [total]:index?'첫 승인이 끝났어요. 전체를 다시 받으면 한 분의 몫이 중복돼요.':'두 분 몫 전체예요. 첫 손님이 말씀하신 메뉴만 더해요.',
      [other]:index?money(other)+'은 이미 승인한 금액이에요. 전표의 잔액을 확인해요.':
        coversDumplings?'국수 한 그릇 값만 골랐어요. 만두도 함께 계산하신대요.':'만두까지 더해졌어요. 첫 손님은 국수 한 그릇만 내신대요.'
    }
    return map(id,label,String(shares[index]),{explain})
  }
  const amounts=[practice8?withSide:total/2,price,total]
  const oneBowl='국수 '+money(price)
  const withDumplings=oneBowl+' + 만두 '+portions+'접시 '+money(withSide-price)+' = '+money(withSide)
  const calculation='첫 손님은 '+(coversDumplings?withDumplings:oneBowl)+'. 다음 손님은 '+(coversDumplings?oneBowl:withDumplings)+'. 합계 '+money(total)+'이에요.'
  const ledger=[
    task('check','같은 합계, 다른 식탁','두 줄의 가격이 같아 합계만 보면 지나치기 쉬워요. 주방 원본과 계산대에 찍힌 메뉴를 대조해요.','ledger',
      [map('meat','고기만두',swap?'four':'two'),map('red','김치만두',swap?'two':'four')],{bills,foodAt,clue:['주방 원본',bills[1]+'번 '+foodAt[1]+'　／　'+bills[0]+'번 '+foodAt[0]],targets:[dest('two',bills[0]+'번 식탁'),dest('four',bills[1]+'번 식탁')],story:8,reply:'두 줄만 바로잡고 선배와 대조했어요. 가격이 같아도 주문은 달랐어요.'}),
    task('pay','두 번에 나눠 계산하기',practice8?soup+' '+money(price)+'씩 2그릇, 만두 4,000원씩 '+portions+'접시예요.':soup+' 두 그릇과 만두 '+portions+'접시예요. 첫 승인 뒤 남은 금액을 확인해요.','ledger',
      [charge(0),charge(1)],{
        ...(practice8?{shares,splitRequest,outcome:'두 전표가 주문과 맞아요',reasons:['카드를 내민 손님부터 확인해요.'],why:'첫 손님이 낼 메뉴와 첫 승인 뒤의 잔액을 구분해요.'}:{}),
        portions,targets:(modern?shuffleFor(amounts,seed,63):amounts.sort((a,b)=>a-b)).map(v=>dest(String(v),money(v))),
        sequence:true,total,price,soup,story:7,reply:practice8?calculation:'두 승인 내역을 확인했어요. 남은 금액은 0원이에요.'}),
    task('cover','이어서 맡을 일','지금 교대해도 될까요? 요청 두 건의 상태를 보고 인계할 일을 구분해요.','floor',
      [map('waterDone','물 보충','closed'),team('추가 만두','pending','open')],{clue:['주방과 홀의 회신','물병을 채웠어요　／　만두는 찜기 안에 있어요'],table:4,targets:[dest('closed','완료'),dest('open','동료에게 전달')],story:9,reply:'“남은 만두는 제가 볼게요. 천천히 쉬고 오세요.”'})
  ]
  const close=[
    task('complaint','한입도 못 드신 이유','“음식이 딱딱해서 먹기 어려워요.” 은정 선배가 오늘의 책임자예요. 손님의 설명을 듣고 해결 여부까지 확인해요.','table',
      [pick('listen','불편한 메뉴 확인'),pick('assist','은정 선배에게 전달',{coop:true}),pick('return','교체된 음식 확인')],{table:3,sequence:true,story:5,reply:'은정 선배가 주방과 확인하고 같은 만두를 새로 쪄 드렸어요. “이젠 부드럽네요.”'}),
    walkTask('last',free?seat:1,soup,4),
    task('closing','다음 조를 위한 한 상','사용한 식기를 먼저 거두고 식탁을 닦아요. 오늘 일한 시간도 마감 전에 확인해요.','table',
      [pick('dishes','식기 회수'),pick('wipe','자국 닦기'),practice?clock.item:pick('time','근무표 대조')],{sequence:true,clock:practice?clock.terms:null,targets:practice?clock.targets:[],table:free?seat:1,story:9,reply:clock.terms.summary+' 제외, 근무 5시간. 11,600원씩 58,000원을 확인했어요.'})
  ]
  if(practice8){
    const countAgain=['시작한 자리도 하나로 세었나요?','주방과 입구의 방향을 구분해요.',
      '직원 쪽에서 본 좌우를 확인해요.','반시계 방향으로 돌지 않았나요?']
    floor[0].items[0].explain=Object.fromEntries(positions.map((label,i)=>['t'+(i+1),label+'은 '+(i+1)+'번이에요. '+countAgain[i]]))
    floor[0].targets[0].label='1번 · 주방 왼쪽'
    floor[0].items[0].explain.t1='1번 · 주방 왼쪽을 골랐어요. 시작점도 세었나요?'
    const clearSide=drawFor(seed,811,2)?'R':'L',stainSide=drawFor(seed,812,2)?'R':'L'
    const choices=(id,label,step)=>['L','R'].map(side=>({...dest(id+side,(side==='L'?'왼쪽':'오른쪽')+label),step}))
    const choice=(id,side,label,bad)=>{
      const wrong=side==='L'?'R':'L',prefix=id==='dishes'?'dish':'wipe'
      return map(id,label,prefix+side,{explain:{[prefix+wrong]:(wrong==='L'?'왼쪽':'오른쪽')+bad}})
    }
    Object.assign(close[2],{
      cleanup:true,clearSide,stainSide,
      items:[choice('dishes',clearSide,'식기 회수',' 손님은 더 드시겠대요. 빈 접시도 먼저 여쭤보고 치워요.'),
        choice('wipe',stainSide,'자국 닦기','은 깨끗해요. 식탁 위 둥근 자국과 튄 양념을 찾아요.'),clock.item],
      targets:[...choices('dish',' 식기','dishes'),...choices('wipe',' 자리','wipe'),...clock.targets.map(t=>({...t,step:'time'}))]
    })
  }
  if(judgement){
    // 판정 순서와 조작판의 배치를 구분한다. 번호를 누르는 순서만 외워서는 통과할 수 없다.
    const reasons={
      bag:['식탁을 건드리기 전에 가방부터 주인에게 돌아갈 수 있게 맡겨요.','발견 위치가 빠져 있어요. 기록을 남겨요.','손님이 쓸 식기를 더러운 상 위에 놓을 수 없어요.'],
      ticket:['수정 내용을 표시하지 않으면 주방은 전표 두 장을 별개 주문으로 볼 수 있어요.'],
      rain:['표시 없이 먼저 닦으면 지나가는 손님이 밟을 수 있어요.','젖은 부분이 남으면 다시 미끄러질 수 있어요.'],
      complaint:['어떤 불편인지 듣지 않으면 주방이 맞는 조치를 하기 어려워요.','고객에게 음식을 바꾸기 전에 책임자의 확인이 필요해요.']
    }
    for(const [i,task] of [floor[1],change[2],parcel[0],close[0]].entries()){
      const ids=task.items.filter(item=>item.id!=='location').map(item=>item.id)
      const order=shuffleFor(ids,seed,224+7*i)
      Object.assign(task,{order,reasons:reasons[task.id]})
    }
  }
  if(!free)return [floor,change,parcel,ledger,close][day]
  const a=[floor,change,parcel,ledger,close]
  const group=a[roll(a.length)]
  const extra=a.filter(x=>x!==group)
  const other=extra[roll(extra.length)]
  const index=roll(other.length)
  // 물건 인계 전의 좌석 확인, 전표 전의 주문 변경 등 실제로 앞선 일을 함께 배정한다.
  return [...group,...(practice?other.slice(0,index+1):[other[index]])]
}

export const outcomes={
  scan:'주인이 돌아올 자리예요',
  bag:'다음 손님을 모실 수 있어요',
  size:'딱 이만한 만두 한 접시',
  lunch:'첫 한 상이 도착했어요',
  flavor:'국수 두 그릇, 양념 한 종지',
  switch:'한 그릇만 바뀌었어요',
  ticket:'주방도 같은 주문을 봐요',
  fatherLunch:'아버지의 국수가 왔어요',
  rain:'다시 걸어도 좋은 길',
  water:'기다림을 나눈 물 한 잔',
  parcel:'두 봉투가 함께 떠나요',
  check:'식탁마다 제 주문을 찾았어요',
  pay:'남은 금액은 0원',
  cover:'내 자리를 맡아 줄 사람',
  complaint:'다시 맛보는 한 입',
  last:'마지막 손님의 한 끼',
  closing:'이제 우리도 먹어요'
}
