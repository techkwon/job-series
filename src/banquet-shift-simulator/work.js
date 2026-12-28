import {shift,timeEntry,drawFor,shuffleFor} from './shift.js'
const hours=shift(10*60,15*60+30,30,12400)
export const edition={id:6,name:'결혼식이 시작되기 전',role:'주말 연회장 보조',short:'온빛 연회장',motto:'당신을 위해 비워 둔 한 자리',wage:hours.amount,hours,days:['첫째 토요일','둘째 토요일','셋째 토요일','넷째 토요일'],shutter:3.03,ratio:16/9,lead:'선영 선배',place:'연회장',photo:'마지막 한 자리',alternate:'세 벌의 앞치마',unit:'회차'}
export const beats=[
 ['선영 선배','지난번 식당에서 동료에게 자리를 내주던 분 맞죠? 이번 달 토요일마다 네 번, 연회장에서 같이 일해 볼래요?'],
 ['서윤','첫째 토요일. 예식장에 카메라를 가져왔지만 일하는 동안은 사물함에 넣어 뒀다. 오늘 내가 맡은 건 하객들이 식사하는 자리다.'],
 ['선영 선배','첫 탁자는 같이 차려 봐요. 컵을 이쪽으로 조금만 옮겨도 앉는 분 소매가 안 걸려요.'],
 ['동료','서윤 씨도 앉아요. 식기 보충 요청은 제가 받았고, 전달할 건 여기 적어 놨어요.'],
 ['혼주','우리 가족이 편하게 한 끼 잘 먹었어요. 안쪽에서 그릇 닦아 주신 분들께도 꼭 감사하다고 전해 주세요.'],
 ['서윤','네 번의 토요일을 함께 보냈다. 홀 사용 허락을 받고 주방과 세척팀이 마칠 때까지 기다렸다. 함께 찍겠다고 한 동료들만 모일까? 아니면 우리가 일한 흔적을 남길까?'],
 ['선영 선배','서윤 씨, 카메라 뒤에 있지 말고 여기로 와요. 한 자리 더 남겨 놨어요.'],
 ['서윤','네 번째 토요일 근무가 끝났다. 의자 하나에 포개 놓은 앞치마 세 벌. 오늘 하루가 다 보이는 것 같다.'],
 ['서윤','첫차 기사님께 건넨 한 잔, 동료들과 나눈 한 상, 그리고 누군가를 위해 남겨 둔 한 자리. 나를 위한 자리도 늘 누군가가 만들고 있었다.']
]
export const chapters=[
 {name:'식장 문이 열리기 전',who:'선영 선배',line:'첫째 토요일에는 식장 준비를 맡아요. 안내받은 홀과 시간을 먼저 보고, 천부터 반듯하게 펴요.',after:'“물컵을 한번 돌려 보길 잘했어요.” 문이 열리기 직전, 준비된 자리가 여덟 개 늘었다.',period:'morning'},
 {name:'가방이 남은 여덟 자리',who:'입구 동료',line:'둘째 토요일, 이번엔 하객 안내예요. 일곱 분이 함께 오셨어요. 저기 원탁이 빈 것 같지만 의자에 가방이 하나 남아 있어요.',after:'“여기 우리 할머니 자리도 있어요.” 음식을 가지러 갔던 일행이 돌아왔다. 빈 의자와 빈자리는 달랐다.',period:'noon'},
 {name:'쟁반을 내려놓을 때',who:'선영 선배',line:'셋째 토요일은 뷔페 근무예요. 주문받은 물과 수저는 제가 볼게요. 서윤 씨도 다녀와요. 돌아오면 식기와 음식 쪽 보충 요청을 같이 나눠요.',after:'동료가 쉴 동안은 내가, 내가 쉴 동안은 동료가 그 자리에 있었다. 바닥이 마르고 손님들이 다시 지나갔다.',period:'noon',film:3},
 {name:'사진 밖에 있던 사람들',who:'서윤',line:'넷째 토요일, 이번 달 마지막 근무다. 다음 예식 팀이 왔다. 그 전에 해야 할 일이 몇 가지 남았다. 손님이 다 나가셨는지도 다시 보자.',after:'깨끗이 정리된 홀에서 처음으로 주방과 세척실 동료들이 한자리에 모였다.',period:'afternoon'}
]
export const facts=['접시를 떨어뜨린 날','접시와 추가 요청','식사를 맡아 줄 사람','다른 회차의 식사권','손이 떨릴 때 도움 요청','남은 음식과 마감','옷에 튄 소스','자리보다 많은 하객','보충 요청과 품절']
const feedback={
  signs:'앞뒤 회차 손님이 섞일 수 있어요. 시작 시각과 홀 이름을 함께 보세요.',
  ticket:'두 회차의 식사권이 섞였어요. 권면에 적힌 시간과 입구의 홀 이름을 대조해요.',
  reserve:'접시를 가지러 간 손님도 사용 중인 자리예요. 가방과 그 옆자리를 지켜요.',
  calls:'홀은 물, 세척팀은 접시, 주방은 음식을 담당해요. 필요한 일을 구분해요.',
  relay:'요청을 인계할 때 원탁 번호를 다시 맞춰야 같은 부탁을 놓치지 않아요.',
  sorting:'깨진 컵과 분실물은 다른 식기와 섞이지 않도록 담당자에게 따로 맡겨요.',
  back:'음식 처리와 빈자리 정돈은 담당자가 달라요. 각 팀에 남은 일을 알려요.'
}
const task=(id,title,info,mode,items,extra={})=>({id,title,info,mode,items,targets:[],...(feedback[id]?{why:feedback[id]}:{}),...extra})
const pick=(id,label,extra={})=>({id,label,...extra})
const dest=(id,label)=>({id,label})
const match=(id,label,to,extra={})=>({id,label,to,...extra})
function pickup(tableService,readySeats){
  const reply=tableService?'서윤의 쟁반에는 두 장, 선영 선배의 쟁반에는 한 장. 나머지 다섯 분은 편히 식사를 이어 가셨어요.':
    '다음 접시는 동료가 받았어요. 손님이 다시 부른 자리도 놓치지 않았어요.'
  const confirm={need:'ask',reason:'먼저 손님께 접시를 치워 드려도 될지 여쭤봐요.'}
  const ready=readySeats.map(i=>pick('s'+i,(i+1)+'번 접시',tableService?confirm:{}))
  // 이전 기록에는 여쭤본 순서가 없어 기존의 세 동작을 그대로 재생한다.
  if(!tableService)return task('pickup','접시를 나눠 들어요','다 드신 것만 여쭤보고 거둬요. 손님이 식사 중인 접시는 그대로 두고, 한꺼번에 무리하지 않아요.','seats',ready,{story:2,reply})
  const plates=Array.from({length:8},(_,i)=>ready.find(p=>p.id==='s'+i)||
    pick('s'+i,(i+1)+'번 접시',{wait:(i+1)+'번은 아직 식사 중이에요. 접시를 남겼어요.'}))
  const followup='세 분이 고개를 끄덕였어요. 그분들의 빈 접시만 동료와 나눠 들어요. 아직 드시는 분의 접시는 그대로 둬요.'
  return task('pickup','접시를 나눠 들어요','사용 중인 접시가 섞여 있어요. 빈 접시라도 치워도 되는지 여쭤봐요.','seats',
    [pick('ask','여쭤보기'),...ready],{story:2,reply,plates,followup})
}
// 저장에는 G1·G2·G3의 배열 순서가 남는다. 자유 근무의 위치와 의자만 따로 뽑는다.
function party(seed,varied,bag,grand,split,ask){
  const flipped=varied&&drawFor(seed,903,2)===1
  const side=(id,position,size,start)=>{
    const taken=Array.from({length:size},(_,i)=>(start+i)%8)
    const chairs=taken.map(i=>(i+1)+'번').join(', ')
    return {id,position,label:position?'안쪽':'창가',taken,observation:'여덟 자리 중 '+chairs+'에 손님이 앉아 있어요.'}
  }
  const wide=side('G1',flipped?1:0,1,varied?drawFor(seed,905,8):7)
  const small=side('G2',flipped?0:1,3,varied?drawFor(seed,907,8):5)
  if(split){
    // 이미 앉은 한 분을 제외한 일곱 자리는 다음 일행에게 약속한 자리다.
    Object.assign(wide,{reserved:7})
    wide.observation+=' 남은 일곱 자리는 다음 일행 7명이 예약했어요.'
  }
  const first=(flipped?[4,5,3,6,2,7,1,0]:[3,2,4,1,5,0,6,7]).find(k=>![k,(k+1)%8].some(i=>i===bag||i===grand))
  const pair=split?[first,(first+1)%8]:[]
  const middle={id:'G3',label:'가운데',position:2,taken:[bag,grand],
    observation:'여덟 자리 중 '+(bag+1)+'번에 가방이 있고, '+(bag+1)+'번과 '+(grand+1)+'번에 잠시 비움 표시가 있어요.'+
      (split?' 두 분은 '+(pair[0]+1)+'번과 '+(pair[1]+1)+'번에 앉았어요.':'')}
  const tables=[wide,small,middle]
  const floorDescription=tables.slice().sort((a,b)=>a.position-b.position).map(t=>t.label+' 탁자. '+t.observation).join(' ')
  const seatHint=split?wide.label+' 탁자의 일곱 자리는 다음 일행의 예약석이에요. 가운데는 네 자리, '+small.label+' 탁자는 다섯 자리가 남아요.':
    wide.label+' 탁자에는 일곱 자리, '+small.label+' 탁자에는 다섯 자리, 가운데는 여섯 자리가 비었어요. 일행의 요청과 맞춰 봐요.'
  const questions=ask?shuffleFor([
    dest('request','일행에게 묻기'),dest('divide','나눠 앉히기'),dest('clearBag','가방 옮기기')
  ],seed,862).map(option=>({...option,question:true})):[]
  const clue=ask?['하객','“일곱 명인데 자리가 있을까요?”']:null
  const opening=ask?'가방이 놓인 의자가 있어요. 일행이 나눠 앉아도 괜찮을지는 아직 몰라요.':
    '손님에게 함께 앉아야 하는지 먼저 묻고, 답에 맞춰 자리를 배정하세요.'
  const partyRequest=split?'“두 명은 가운데, 다섯 명은 옆 탁자에 앉아도 괜찮아요.”':'“일곱 명이 한 탁자에 같이 앉고 싶어요.”'
  const followup=split?'가운데 두 분은 앉았어요. 잠시 비움(Ⅱ)과 다음 일행의 7명 예약을 지켜 5명 표를 놓아요.':
    '한 탁자에 여덟 자리예요. 앉은 손님과 잠시 비움(Ⅱ)을 빼고 7명 표를 옮겨요.'
  const reply=split?'다섯 분은 '+small.label+' 탁자에, 두 분은 가운데에 앉았어요. 다음 일행도 예약대로 일곱 분이 함께 앉을 수 있어요.':
    '일곱 분이 '+wide.label+' 탁자에 함께 앉았어요. 가운데 탁자의 두 자리도 지켰어요.'
  return task('group','일곱 분의 자리',opening,'hall',[
    ask?match('request','첫 안내','request',{explain:{
      divide:'두 탁자로 나눠 앉아도 괜찮은지 아직 몰라요. 일행의 뜻을 듣고 자리를 찾아요.',
      clearBag:'가방은 손님이 두고 간 물건이에요. 두 분이 음식을 담아 올 자리도 남겨 둬요.'}}):pick('request','일행에게 묻기'),
    match('seat',split?'다섯 분 안내':'일곱 분 안내',split?'G2':'G1',{explain:{
      G1:wide.label+'의 일곱 자리는 다음 일행의 예약석이에요. 지금 쓰면 함께 오실 분들이 흩어져요.',
      G2:small.label+' 탁자는 세 분이 쓰고 있어요. 다섯 자리만 남아 일행이 나뉘어요.',
      G3:split?'두 분은 이미 가운데에 앉았어요. 돌아올 손님 자리도 빼면 네 자리라 다섯 분이 앉지 못해요.':
        '가운데는 여섯 자리만 남아 한 분이 못 앉아요. 돌아올 두 분의 자리는 비워 둬요.'},
      why:'두 자리는 사용 중이에요. 남은 자리 수와 방금 들은 일행의 뜻을 확인해요.'})],
    {bag,grand,split,pair,partyRequest,choice:true,sequence:true,questions:ask,clue,followup,seatHint,floorDescription,
      targets:[...tables,...questions],story:8,reply})
}
export function plan(day,seed,free,tableService=true,practice=true,modern=practice,judgement=modern,practice5=judgement,practice6=practice5,practice7=practice6,practice8=practice7,practice9=practice8){
  let state=seed
  const roll=max=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return Math.floor((state/4294967296)*max)}
  const bag=free?roll(8):2,grand=(bag+1)%8,split=free?roll(2)===1:false
  const times=free&&roll(2)?['13시','15시']:['11시','13시']
  const need=free?1+roll(4):3,glasses=free?roll(6):1
  const eventName=free&&roll(2)?['달빛홀','햇살홀']:['햇살홀','달빛홀']
  const tableNos=[1,2,3,4].map(i=>dest('t'+i,i+'번'))
  // 늦은 회차의 끝은 16:30이다. 출퇴근을 함께 늦추고 휴게와 실근무 시간은 그대로 둔다.
  // 8판까지의 자유 근무는 진행 중인 마감 계산의 선택지까지 원래대로 복원한다.
  const late=free&&practice9&&times[0]==='13시'
  const clock=timeEntry(late?{...hours,start:hours.start+90}:hours,seed,free,modern)
  const stained=!modern||drawFor(seed,71,2)===1
  const layout=modern?shuffleFor([-1,0,1],seed,87):[1,-1,0]
  const reverse=practice&&free&&!!(seed&32)
  const roomOrder=reverse?[1,0]:[0,1]
  const paths=reverse?['right','left']:['left','right']
  const doorHours=roomOrder.map(i=>times[i])
  const doorNames=roomOrder.map(i=>eventName[i])
  const short=drawFor(seed,302,4)
  const misplaced=shuffleFor([0,1,2,3,4,5,6,7],seed,738).slice(0,2)
  const chairCheck=Array.from({length:8},(_,i)=>pick('s'+i,(i+1)+'번 의자',misplaced.includes(i)?{}:{
    wait:(i+1)+'번은 등받이가 안쪽 경계에 맞아요. 통로로 튀어나온 등받이를 찾아요.'}))
  const planned=doorHours.map(q=>parseInt(q)*60)
  const stamp=t=>Math.floor(t/60)+':'+String(t%60).padStart(2,'0')
  const windows=planned.map(t=>stamp(t)+'–'+stamp(t+90))
  const seats=Array.from({length:8},(_,i)=>pick('s'+i,(i+1)+'번 의자',i===bag?{}:{
    wait:(i+1)+'번 의자에는 물건이 없어요. 보라색 손가방을 찾아요.'}))
  const slips=shuffleFor([0,1,2],seed,779).map((order,i)=>{
    const at=parseInt(times[order===1?1:0])*60+(order===2?95+drawFor(seed,792,5)*5:drawFor(seed,790+order,18)*5)
    const label=stamp(at),which=planned.findIndex(t=>at>=t&&at<t+90)
    const to=which<0?'desk':which===0?'left':'right'
    const explain=Object.fromEntries(['left','right','desk'].map((id,j)=>{
      const sentence=j===2?(which<0?'회차 사이예요.':label+'은 두 회차 중 한 곳의 운영 시간 안에 있어요. 시작과 종료 시각을 다시 비교하세요.'):label+' 예정이라 '+doorNames[j]+' 운영 시간('+windows[j]+')'+(at<planned[j]?' 전이에요.':' 이후예요.')
      return [id,sentence]
    }))
    return match('meal'+i,label+' 식권',to,{at,explain})
  })
  const prep=[
    task('signs','두 행사의 길 안내','홀 이름표를 잡고, 입장 시각이 같은 안내판의 빈칸으로 옮겨요.','signs',[
      match('first',eventName[0],paths[0]),match('later',eventName[1],paths[1])],
      {times,eventName,doorHours,doorNames,targets:[dest('left','왼쪽 홀'),dest('right','오른쪽 홀')],story:4,reply:'입구 동료가 시간과 홀 이름을 함께 읽고 준비 신호를 주었어요.'}),
    judgement?task('linen','접힌 자락 찾기','테이블보를 펼쳐요. 금테가 탁자 위로 말려 올라온 쪽은 접힌 자락이에요.','setting',[
      pick('cloth','테이블보 펴기'),
      match('tension','접힌 자락 펴기','edge'+short,{why:'그쪽 금테는 이미 가장자리 밖으로 내려갔어요. 위로 접혀 올라온 곳을 찾아요.'}),
      pick('smooth','주름 쓸어 마감')],
      {sequence:true,linen:true,short,targets:['앞','오른쪽','뒤','왼쪽'].map((label,i)=>dest('edge'+i,label)),
        reply:'접힌 자락과 주름을 폈어요. 옆자리 손님의 가방이 걸리지 않겠어요.'}):
    task('linen','주름 하나 없이','의자에 앉을 때 소매가 걸리지 않도록 천의 길이와 주름을 살펴요.','setting',[
      pick('cloth','테이블보 놓기'),...[0,1,2,3].map((n)=>pick('edge'+n,['앞','오른쪽','뒤','왼쪽'][n]+' 펴기',{need:'cloth',reason:'먼저 테이블보를 펼쳐요.'}))],
      {reply:'늘어진 자락을 안으로 정리했어요. 이제 소매나 가방이 걸리지 않겠어요.'}),
    task('glass','빛에 비춰 보는 물컵','잔을 잡고 좌우로 밀어 반 바퀴 돌려요. 테두리 뒤쪽까지 살펴보세요.','glass',[
      pick('rotate','돌려 보기'),practice?match('remove','검사한 잔',stained?'rewash':'serve',{why:stained?'입이 닿는 테두리에 갈색 자국이 남았어요. 세척한 뒤 다시 확인해요.':'잔 둘레에 자국이 없어요. 깨끗한 잔을 불필요하게 세척대로 보내면 다른 자리의 준비가 늦어져요.'}):pick('remove','세척대로 보내기'),...(practice5&&!stained?[]:[pick('fresh',stained?'교체 잔 확인':'준비대에 놓기')])],
      {sequence:true,inspection:practice,stained,outcome:stained?'새 잔으로 교체했어요':'깨끗한 잔을 그대로 사용해요',targets:!practice?[]:modern?[dest('rewash','재세척 요청'),dest('serve','그대로 사용')]:[dest('serve','그대로 사용'),dest('rewash','재세척 요청')],orderHint:'먼저 잔을 돌려 빛에 비춰 보고, 상태를 살펴요.',reply:stained?'테두리에 자국이 있었네요. 세척팀에서 받은 새 잔은 깨끗해요.':'둘레까지 확인한 잔이에요. 불필요한 세척을 줄이고 다음 자리를 준비할 수 있어요.'}),
    task('setting','한 자리를 직접 차려요','손님 의자에서 본 매트의 자수와 식기 모양을 맞춰 보세요.','place',[
      match('plate','접시','middle',{why:'세팅의 기준은 손님 앞에 놓는 접시예요. 매트 가운데에 놓아요.'}),
      match('fork','포크','left',{why:'의자에 앉아 원탁을 바라볼 때 포크는 접시 왼쪽이에요.'}),
      match('knife','나이프','right',{why:'손님 쪽에서 본 접시 오른쪽에 나이프를 놓아요.'}),
      match('napkin','냅킨','middle',{need:'plate',reason:'냅킨을 올릴 접시부터 놓아요.',why:'이 예식장에서는 접시 위에 냅킨을 올려요.'}),
      match('glass','물컵','top',{why:'물컵은 나이프 끝을 기준으로 접시 오른쪽 위에 놓아요.'})],
      {targets:[dest('left','왼쪽'),dest('middle','가운데'),dest('right','오른쪽'),dest('top','오른쪽 위')],reply:'한 자리 완성! 동료가 나머지 일곱 자리를 같은 위치에 맞췄어요.'}),
    practice5?task('chairs','통로를 비워요','금색 원을 넘어 통로를 막은 등받이 두 개를 찾아 원탁 쪽으로 밀어요.','seats',misplaced.map(i=>chairCheck[i]),
      {chairCheck,reply:'여덟 등받이가 모두 금색 원 안에 들어왔어요. 음식을 든 손님이 안전하게 지나갈 수 있어요.'}):
    task('chairs','통로를 비워요','튀어나온 의자 두 개를 원탁 안쪽으로 밀어 주세요.','seats',[
      pick('s'+glasses,(glasses+1)+'번 의자'),pick('s'+(glasses+2),(glasses+3)+'번 의자')],
      {glasses,reply:'통로 너비를 확인한 뒤 입구 동료에게 알려요. “여덟 자리 준비 끝!”'})
  ]
  const seat=[
    practice6?task('ticket','식권 속 시각은 어느 회차일까','식권을 운영 시간에 맞는 칸으로 옮겨요. 두 회차 사이라면 직원에게 확인해요.','signs',
      slips,{windows,doorNames,targets:[dest('left',doorNames[0]),dest('desk','직원 확인'),dest('right',doorNames[1])],story:4,
      outcome:'다른 회차 손님까지 챙겼어요',reply:'교대 시간에 온 손님은 입구 동료가 이어받았어요. 나머지 두 분은 각자 편한 시간에 식사했어요.'}):
    task('ticket','엉킨 식사권','가족들이 서로 다른 식사권을 가져왔어요. 입구에 게시된 시간표에서 맞는 회차를 찾아요.','signs',[
      match('later',times[1]+' 식사권',paths[1]),match('first',times[0]+' 식사권',paths[0])],
      {times,eventName,doorHours,doorNames,targets:[dest('left',doorNames[0]),dest('right',doorNames[1])],story:4,reply:'일행이 기다리는 홀에 도착했어요. 겉모습보다 표에 적힌 회차를 확인했어요.'}),
    practice6?task('belong','비어 보이는 자리','손님에게 빈자리를 안내하기 전이에요. 앉아 있던 흔적이 남은 의자를 찾아요.','seats',[
      seats[bag],match('ask','자리 수 기록','two',{explain:{one:'가방 주인 외에 음식을 가지러 간 분도 계세요.',three:'가방은 손님의 물건이에요. 사람을 한 명 더 세지 않아요.'}})],
      {sequence:true,seatSearch:seats,bag,grand,story:8,targets:[dest('one','한 자리'),dest('two','두 자리'),dest('three','세 자리')],
       reply:'“할머니가 벌써 오시네요!” 가방 옆자리까지 두 자리를 비워 뒀어요.'}):
    task('belong','비어 보이는 자리','가방이 있는 의자를 짚은 뒤, 돌아온 손님에게 함께 온 일행 수를 확인해요.','seats',[
      pick('s'+bag,'가방 자리 확인'),pick('ask','일행 수 묻기')],
      {sequence:true,bag,grand,story:8,reply:'“할머니도 접시를 들고 오시는 중이에요.” 가방 옆자리까지 두 자리를 사용 중으로 남겨요.'}),
    task('reserve','두 자리를 지켜요','가방과 손님의 말을 보고 두 자리를 남겨요.','seats',[
      match('family','먼저 온 손님','s'+bag),match('elder','할머니','s'+grand)],
      {bag,grand,clue:['돌아온 손님','“제 가방 옆, 다음 번호는 할머니 자리예요.” 8번 다음은 1번.'],targets:Array.from({length:8},(_,i)=>dest('s'+i,String(i+1))),story:8,reply:'여덟 자리 중 두 자리를 지켰어요. 이 원탁에는 이제 여섯 분만 더 앉을 수 있어요.'}),
    party(seed,free&&practice8,bag,grand,split,practice8)
  ]
  const call=[
    task('safety','물이 쏟아진 통로','두 손에 쟁반을 들고 있는데 통로에 물이 쏟아졌어요. 다른 사람도 이쪽으로 오고 있어요.','service',[
      pick('tray','쟁반 내려놓기'),pick('barrier','표지 세우기'),pick('clean','동료와 닦기',{coop:true}),pick('open','통로 확인')],
      {sequence:true,story:1,reply:'통로가 마른 걸 확인했어요. 지나가던 동료가 빈 쟁반을 받아 줬어요.'}),
    task('weight','손이 떨릴 땐 잠깐 멈춰요','접시 무게로 손이 떨려요. 근처에는 빈 받침과 동료가 있어요.','service',
      [pick('tray','받침에 내려놓기'),pick('share','동료와 나누기',{coop:true})],
      {sequence:true,story:5,reply:'“말해 줘서 고마워요. 이쪽은 제가 맡을게요.” 두 손이 가벼워졌어요.'}),
    task('calls','요청을 끝까지 전달해요','물병과 접시 받침, 배식 통이 비었어요. 각 물건을 보충 담당자에게 건네세요.','requests',[
      match('refill',need+'번 · 물','floor',{coop:true}),match('plates','접시 부족','wash',{coop:true}),match('food','음식 보충','kitchen',{coop:true})],
      {need,layout,clue:['교대 근무표','홀 · 손님 응대　세척 · 식기 관리　주방 · 조리'],targets:[dest('floor','홀'),dest('wash','세척팀'),dest('kitchen','주방')],story:9,reply:'주방에서 준비 시간을 알려 줬어요. 접시를 보충한 동료가 완료 신호를 보냈어요.'}),
    pickup(tableService,modern&&free&&tableService?
      [1+drawFor(seed,112,2),3+drawFor(seed,114,2),5+drawFor(seed,117,3)]:[1,3,6]),
    task('relay','잠깐 자리를 받아 줄게요','기록된 호출과 원탁 번호를 대조해 동료가 쉬는 동안 대신 맡을 자리를 찾아요.','hall',
      [match('take','수저 요청 인계','t'+need,{coop:true})],{need,targets:tableNos,story:3,reply:'“저도 조금 전 쉬고 왔잖아요. 이제 선배가 다녀오세요.”'})
  ]
  const close=[
    task('sorting','다음 회차의 식기를 챙겨요','쓰고 남은 식기와 손상된 식기를 구별하세요. 깨진 컵은 보호 받침을 잡아 옮겨요.','sorting',[
      match('used','사용한 접시','wash'),match('bad','손상된 컵','repair',{coop:true}),match('lost','잊고 간 가방','desk',{coop:true})],
      {layout,targets:[dest('wash','퇴식대'),dest('repair','파손 접수'),dest('desk','분실물')],story:7,reply:'사람들이 오갈 자리부터 정돈했어요. 가방과 손상된 컵은 사람이 직접 인수했어요.'}),
    task('back','누가 다음을 맡을까','마지막 팀이 들어오기 전이에요. 음식 상태를 판단할 사람과 자리를 준비할 사람을 찾아요.','requests',[
      match('food','남은 음식','kitchen',{coop:true}),match('table','다음 회차 준비','floor',{coop:true})],
      {layout,targets:[dest('floor','홀'),dest('wash','세척팀'),dest('kitchen','주방')],story:6,reply:'주방에서 인수했고 빈자리를 다시 안내할 수 있어요. 마지막 팀이 돌아옵니다.'}),
    task('last','내 시간도 확인해요','마감 기록에 빈칸이 있어요. 인계를 끝내고 근무표를 대조한 뒤 사물함을 열어요.','service',[
      pick('confirm','인계 확인'),practice?clock.item:pick('time','시간 기록'),pick('locker','사물함 열기')],
      {sequence:true,clock:practice?clock.terms:null,targets:practice?clock.targets:[],story:3,reply:clock.terms.summary+' 제외, 근무 5시간. 12,400원씩 62,000원을 확인했어요.'})
  ]
  if(judgement){
    const order=shuffleFor(call[0].items.map(i=>i.id),seed,137)
    Object.assign(call[0],{order,reasons:['두 손에 쟁반을 들고 있어요. 먼저 안전한 받침을 찾아요.','다른 사람이 밟지 않게 접근부터 막아요.','물기를 제거하기 전에는 통로를 열 수 없어요.']})
    Object.assign(call[1],{order:shuffleFor(['share','tray'],seed,159),reasons:['불안정한 쟁반 위에서 식기를 빼면 한쪽으로 기울어요. 받침부터 찾아요.']})
    for(const task of (practice6?[prep[0]]:[prep[0],seat[0]]))for(const item of task.items){
      const index=item.id==='first'?0:1
      const other=1-index
      item.why=(task.id==='signs'?eventName[index]+' 카드':'식사권')+'는 '+times[index]+', 선택한 입구는 '+times[other]+' 회차예요. 시간을 맞춰 주세요.'
    }
  }
  if(practice9){
    const tray='쟁반을 받침으로 내리기'
    Object.assign(call[0],{strokes:{tray}})
    Object.assign(call[1],{strokes:{tray,share:'동료와 접시 들어 올리기'},followup:'“저도 같이 들게요.” 오른쪽 접시 더미를 위로 밀어 동료와 나눠 들어요.'})
    call[0].info='쟁반을 아래로 내려놓고, 젖은 통로를 막은 뒤 동료와 닦아요.'
    call[1].info='손이 떨려요. 쟁반을 받침으로 내린 뒤 동료와 나눠 들어요.'
    const end=close[2]
    Object.assign(end,{strokes:{locker:'사물함 손잡이를 오른쪽으로 밀기'}})
    end.info='마감을 확인하고 근무표를 대조한 뒤 사물함 손잡이를 오른쪽으로 밀어요.'
  }
  const topics=[prep,seat,call,close]
  // 안내와 마감이 같은 배정표를 읽는다. 마감 업무가 없는 근무에도 출근 시각이 필요하다.
  for(const list of topics)Object.assign(list[0],{shiftTerms:clock.terms})
  if(!free)return topics[day]
  const group=topics[roll(4)],other=topics.filter(g=>g!==group)
  const bonus=other[roll(other.length)]
  const index=roll(bonus.length)
  // 가방을 먼저 확인한 다음 자리 보전과 일행 배치로 이어진다.
  return [...group,...(practice?bonus.slice(0,index+1):[bonus[index]])]
}

export const outcomes={
  signs:'두 행사의 길이 나뉘었어요',
  linen:'원탁이 제 옷을 입었어요',
  glass:'물컵 상태를 확인했어요',
  setting:'같은 자리를 여덟 번',
  chairs:'통로가 한결 넓어졌어요',
  ticket:'일행이 있는 곳으로',
  belong:'두 분이 돌아올 자리예요',
  reserve:'할머니 자리를 지켰어요',
  group:'모두 앉을 자리가 생겼어요',
  safety:'안심하고 지나는 통로',
  weight:'함께 나눠 든 쟁반',
  calls:'세 팀이 이어받았어요',
  pickup:'식사 중인 접시는 그대로',
  relay:'이번엔 제가 맡을게요',
  sorting:'세 물건이 제자리를 찾았어요',
  back:'다음 회차로 이어지는 손길',
  last:'마지막 근무가 끝났어요'
}
