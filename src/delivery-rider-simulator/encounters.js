import {route} from './route.js'

// 장면은 CASES.md의 동행 취재와 인터뷰에서 따왔다. 시간과 처리 절차는 게임 설정이다.
export const skies={
  clear:{name:'맑음',speed:4.6,extra:0,advice:'교차로 앞에서 보행자와 앞차를 살펴요.'},
  rain:{name:'비',speed:3.94,extra:2,advice:'젖은 도로 · 속도를 낮추고 앞차와 간격을 더 둬요.'},
  snow:{name:'눈',speed:3.42,extra:4,advice:'눈길 · 천천히 달려요. 약속 시각에 여유를 뒀어요.'}
}

export const scenes={
  family:{
    at:'shop',ref:'①',title:'약속이 있는 날',speaker:'민재',
    message:'오늘은 이 배달을 마치고 가족을 만나기로 했다. 다음 콜은 어떻게 할까?',
    before:'출발 전에 오늘의 콜 알림을 정해요.',
    actions:['추가 알림 끄기','도착 후에 판단'],
    results:['마지막 배달로 정하고 추가 콜 알림을 껐다.','알림은 남겼다. 운행 중에는 넘기고 주차한 뒤 판단하기로 했다.']
  },
  directions:{
    at:'shop',ref:'②',title:'첫 출근한 동료',speaker:'동료 라이더',
    message:'픽업 선반이 어디예요? 이런 주문은 처음이에요.',
    before:'새 동료가 찾을 수 있게 안내 방법을 골라요.',
    actions:['선반 위치 짚어 주기','직원에게 연결'],
    results:['화분 옆 픽업 선반을 짚어 줬다. 동료가 스스로 번호를 맞췄다.','직원이 동료의 주문표를 보고 포장 대기 줄을 알려 줬다.']
  },
  shelter:{
    at:'shop',ref:'⑫',title:'주차할 곳 없는 쉼터',speaker:'사장님',
    message:'쉼터 주차장이 꽉 찼죠? 여긴 괜찮아요. 출발 전에 잠깐 쉬어요.',
    before:'안전하게 주차했어요. 쉬는 방법을 골라요.',
    actions:['따뜻한 물 받기','어깨와 손목 풀기'],
    results:['가게 주차장에 세우고 물을 마셨다. 잔을 쥔 손에 온기가 돌았다.','팔을 펴고 손목을 천천히 돌렸다. 몸을 풀고 장갑을 다시 끼웠다.']
  },
  post:{
    at:'door',ref:'⑮',title:'기울어진 안전 기둥',speaker:'민재',
    message:'주차하고 보니 어제까지 멀쩡했던 기둥이 보행로 쪽으로 기울었다. 유모차가 지나가기 어렵겠다.',
    actions:['가상 안전센터에 위치 알리기'],
    results:['위치를 전달하자 관리인이 임시 표지를 세웠다. 다음 사람이 멀리서 보고 돌아갈 수 있겠다.']
  },
  meal:{
    at:'shop',ref:'⑯',title:'내 몫의 식권',speaker:'사장님',
    message:'끼니 놓쳤죠? 식권 드릴게요. 언제 식사하러 올래요?',
    before:'손님 음식을 먼저 전하고 내 끼니도 챙겨요.',
    actions:['식권 챙겨 두기','퇴근 후 자리 묻기'],
    results:['다음에 쓸 식권을 따로 챙겼다. 손님의 영수증과 섞이지 않게 뒀다.','사장님이 저녁에 한산한 시간을 알려 주셨다. 퇴근할 때 들르기로 했다.']
  },
  label:{
    at:'shop',ref:'③',title:'전달되지 않은 픽업 요청',speaker:'가게 직원',
    message:'저희 화면에 요청이 없네요. 같은 메뉴가 두 건이라 누구 주문인지 봐야 해요.',
    before:'가게 기록이 비었어요. 직원과 배차부터 확인해요.',
    actions:['앱과 영수증 대조','단말 재조회 · 1분'],
    results:['앱의 주문번호와 영수증을 대조했다. 직원이 주문서를 다시 출력했다.','직원이 가게 단말에서 배차를 찾아 주문번호를 직접 표시했다.'],
    minutes:[0,1]
  },
  rush:{
    at:'shop',ref:'④',title:'줄이 길어진 주방',speaker:'사장님',
    message:'단체 주문이 겹쳤어요. 지금부터 5분쯤 더 걸려요.',
    before:'정차한 지금, 기다리는 손님에게 전할 순서를 골라요.',
    actions:['손님께 먼저 알리기','준비 시각 재확인'],
    results:['손님이 “알려 주셔서 고마워요. 천천히 오세요”라고 답했다.','주방에서 준비 시각을 다시 확인했다. 직접 알림은 인수 후에 보내기로 했다.']
  },
  seal:{
    at:'shop',ref:'⑤',title:'헐거운 뚜껑',speaker:'민재',
    message:'용기 한쪽이 들떠 가장자리에 소스가 묻었다. 직원에게 어떻게 부탁할까?',
    before:'지금은 샐 수 있어요. 먼저 직원에게 포장을 부탁해요.',
    actions:['다시 밀봉 요청','용기 교체 · 2분'],
    results:['직원이 뚜껑을 다시 끼우고 밀봉 테이프를 둘렀다.','직원이 새 용기에 다시 포장했다. 추가 2분을 손님과의 약속에 반영했다.'],
    minutes:[0,2]
  },
  snowmat:{
    at:'shop',ref:'⑭',title:'미끄러운 가게 입구',speaker:'민재',
    message:'출입구에 물이 고였다. 뒤에서 짐을 든 손님이 다가온다.',
    before:'미끄러운 입구에서 사람을 어떻게 안내할지 골라요.',
    actions:['직원에게 물기 알리기','옆 통로로 안내'],
    results:['직원이 미끄럼 주의 표지를 꺼내고 젖은 바닥을 닦았다.','손님을 마른 통로로 안내했다. 직원은 젖은 쪽에 차단띠를 둘렀다.']
  },
  privacy:{
    at:'shop',ref:'⑰',title:'영수증은 어디까지 보일까',speaker:'민재',
    message:'봉투에 붙은 주문표에 연락처 칸이 있다. 번호는 보이게 두고 어떻게 가릴까?',
    before:'연락처가 드러나지 않게 표시 방법을 먼저 골라요.',
    actions:['가림 띠 부탁하기','번호표로 교체'],
    results:['직원이 연락처 부분만 띠로 덮었다. 주문번호는 계속 볼 수 있다.','직원이 긴 주문표를 회수하고 주문번호만 적힌 표를 붙였다.']
  },
  gate:{
    at:'door',ref:'⑧',title:'방문자 전용 입구',speaker:'관리실',
    message:'이쪽은 입주민 전용이에요. 옆 출입구에서 방문 등록을 도와드릴게요.',
    actions:['방문 등록 후 걸어가기','손님에게 입구 위치 묻기'],minutes:[3,2],
    results:['방문증을 받고 지정 통로로 들어갔다.','손님이 정문 옆 방문자 출입구를 알려 주셨다. 돌아가지 않아도 됐다.']
  },
  twins:{
    at:'door',ref:'⑪',title:'같은 호수, 다른 동',speaker:'민재',
    message:'여기도 302호, 옆 동도 302호다. 지도 핀이 두 동 사이에 찍혀 있다.',
    actions:['앱과 건물 명패 대조하기','손님에게 동 이름 확인하기'],minutes:[1,2],
    results:['호수는 같지만 명패가 달랐다. 옆 동의 정확한 현관을 찾았다.','손님이 화분 옆 현관이라고 알려 주셨다. 동을 잘못 찾을 뻔했다.']
  },
  stairs:{
    at:'door',ref:'⑦',title:'계단 너머의 집',speaker:'민재',
    message:'내비는 도착이라고 하는데 입구까지 계단이 남았다. 스쿠터는 주차해 뒀다.',
    actions:['배달 가방을 메고 계단 오르기','관리실에 완만한 길 문의하기'],minutes:[2,3],
    results:['한 손은 비워 두고 천천히 올라왔다. 음식이 기울지 않았다.','건물 뒤 경사로로 돌아왔다. 흘리지 않고 현관까지 왔다.']
  },
  address:{
    at:'door',ref:'⑨',title:'예전 집으로 온 주문',speaker:'배달 지원센터',
    message:'손님이 예전 주소로 주문했대요. 여기서 만나거나 새 주소로 이동할 수 있어요. 추가 이동은 운행비를 지원해요.',
    actions:['손님과 이곳에서 만나기','새 주소로 길 안내 받기'],minutes:[4,1],
    results:['센터를 통해 연락했다. 손님이 지금 있는 곳까지 와서 직접 받기로 했다.','센터가 수정 주소를 확인했다. 추가 구간의 예상 시간과 운행비를 반영했다.']
  },
  thanks:{
    at:'door',ref:'⑬',title:'현관 옆 쪽지',speaker:'손님',
    message:'기사님, 오늘도 고생 많으세요. 옆에 있는 물은 기사님 거예요. 조심히 돌아가세요!',
    actions:['감사 문자 남기기'],
    results:['손님의 작은 쪽지 한 장에 하루의 피로가 조금 풀렸다.']
  }
}
export const sceneIds=Object.keys(scenes)
export const entries={...scenes,
  calls:{ref:'⑥',at:'road',title:'운전 중 울린 콜',results:['새 주문은 지나가게 뒀다. 눈은 도로에, 두 손은 핸들에.','화면을 누르는 사이 시선을 빼앗겼다. 다음에는 안전하게 주차한 뒤 확인하자.']},
  ring:{ref:'⑩',at:'door',title:'문 앞에 두고 벨 한 번',results:['문 옆에 음식을 내려놓고 초인종을 한 번 눌렀다. 비대면이어도 도착을 바로 알고 싶은 손님이 있다.']}
}
export const journalIds=Object.keys(entries).sort((a,b)=>entries[a].ref.codePointAt(0)-entries[b].ref.codePointAt(0))
export function journalAfter(journal,job,method){
  if(job.incident&&job.answer)journal[job.incident]=job.answer
  if(job.offered)journal.calls=job.events.some(e=>e.reason==='phone')?2:1
  if(job.method==='ring'&&method==='ring')journal.ring=1
}
export const newSeed=()=>Math.floor(Math.random()*4294967296)

function shuffle(values,next){
  for(let i=values.length-1;i>0;i--){
    const j=Math.floor(next()*(i+1))
    ;[values[i],values[j]]=[values[j],values[i]]
  }
  return values
}

// 한 묶음은 다섯 근무. 뽑은 순서는 재시작·콜 비교·장비 구입으로 달라지지 않는다.
export function forecast(seed,index,override='auto'){
  let n=(seed+Math.imul(Math.floor(index/5)+1,0x9e3779b1))>>>0
  const next=()=>{
    n=(Math.imul(n,1664525)+1013904223)>>>0
    return n/4294967296
  }
  const k=index%5
  const weather=shuffle(['clear','rain','clear','snow','rain'],next)[k]
  const sky=Object.hasOwn(skies,override)?override:weather
  const shop=shuffle(['rush','label','seal','snowmat','directions','family','shelter','privacy'],next)
  const door=shuffle(['stairs','twins','gate','address','post'],next)
  const warm=next()<.5?'thanks':'meal'
  const first=shop[0]
  const candidates=[first,...shuffle([door[0],warm,next()<.5?shop[1]:door[1],''],next)]
  let incident=candidates[k]
  if(incident==='snowmat'&&sky==='clear')incident=shop[2]
  return {weather:sky,incident}
}
export function setConditions(job,plan){
  job.incident=plan.incident
  job.weather=plan.weather
  job.due+=skies[plan.weather].extra
  job.answer=0
  job.reimbursement=0
  job.initialHouse=job.house
  if(job.incident==='gate')job.entry=0
  return job
}
export const waitingTime=o=>o.incident==='rush'?5:o.bakery?2:0
export const pendingAccess=o=>!o.answer&&scenes[o.incident]?.at==='door'&&!!scenes[o.incident].minutes
export const pendingPickup=o=>!o.answer&&scenes[o.incident]?.at==='shop'
export function pickupIssue(o,number){
  if(pendingPickup(o))return scenes[o.incident].before
  if(number!==o.number)return '번호가 달라요. 내려놓고 주문표와 끝 두 자리를 대조해요.'
  return ''
}

export function applyAnswer(job,index,homes,dir){
  const event=scenes[job.incident]
  if(!event||job.answer||!Number.isInteger(index)||!event.actions[index])return false
  job.answer=index+1
  job.answerHeading=dir
  if(job.incident==='rush')job.informed=index===0
  job.extension+=event.minutes?.[index]||0
  if(job.incident!=='address')return true
  if(index===0){
    job.ask='이쪽으로 왔어요. 벨을 눌러 직접 건네주세요.'
    job.method='bell'
    job.yes='제 실수였는데 기다려 주셔서 고마워요. 다음엔 주소부터 확인할게요.'
    job.no='만나서 받기로 했는데 어디에 놓으셨는지 찾고 있어요.'
  }else{
    const next=closestHome(job,homes,dir)
    job.house=next.house
    job.home=homes[next.house].home
    job.at=homes[next.house].at
    job.toHome=next.plan
    job.reimbursement=next.cover
    job.due+=Math.ceil(next.plan.distance/10)
    job.yes='주소가 바뀌어 번거로우셨죠. 끝까지 와 주셔서 정말 고마워요!'
  }
  return true
}

export function closestHome(job,homes,dir){
  let best
  for(const [house,{at}] of homes.entries()){
    if(house===job.house)continue
    const plan=route(...job.at,dir,at)
    if(!best||plan.distance<best.plan.distance)best={house,plan}
  }
  if(!best)throw new Error("변경할 목적지가 없어요.")
  return {...best,cover:4*Math.round(best.plan.distance)}
}
