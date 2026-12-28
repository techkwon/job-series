import {skies} from './encounters.js'
import {route,lastHeading} from './route.js'

export const days=[30,23,16,9,2]
export const price=14000
export const careerGoal=16000
export const endingFor=income=>income>=careerGoal?'career':income>=price?'album':'paper'
export const endings={paper:'손으로 엮은 봄',album:'마지막 한 장',career:'내일도 달릴게'}
export const periods=['day','dusk','night']
export const periodName={day:'낮',dusk:'노을',night:'밤'}
export const startPoint=[0,18,0]
export const fines={phone:1000,signal:1500}
export const money=n=>n.toLocaleString('ko-KR')+'원'
export const metres=n=>Math.round(n*10)+'m'
export function time(minutes,period='dusk'){
  const m=({day:690,dusk:1050,night:1210}[period]??1050)+Math.round(minutes)
  return String(Math.floor(m/60)%24).padStart(2,'0')+':'+String(m%60).padStart(2,'0')
}
export const stores=[
  {shop:'봄날분식',menu:'떡볶이와 김밥',pick:[0,9],fee:3200,prep:2,gear:0},
  {shop:'달빛빵집',menu:'생일 케이크',pick:[0,-10],fee:3900,prep:4,gear:1},
  {shop:'마루도시락',menu:'두 사람의 도시락',pick:[-10,0],fee:3600,prep:3,gear:0},
  {shop:'바다김밥',menu:'김밥과 냉국수',pick:[9,0],fee:3400,prep:2,gear:2},
  {shop:'유자찻집',menu:'유자차와 아이스티',pick:[-24,10],fee:3800,prep:3,gear:2},
  {shop:'라온죽집',menu:'단호박죽과 물김치',pick:[24,-10],fee:3800,prep:4,gear:1}
]
export const homes=[
  {home:'해솔빌라',at:[15,0]}, {home:'노을주택',at:[-15,0]},
  {home:'은하맨션',at:[9,-24]}, {home:'다온빌라',at:[-10,24]},
  {home:'나루주택',at:[-24,-15]}, {home:'별빛빌라',at:[24,15]}
]
export const equipment=[
  {name:'보온 칸막이',cost:4200,uses:'분식 · 도시락',bonus:450},
  {name:'완충 매트',cost:5400,uses:'빵집 · 죽집',bonus:600},
  {name:'이중 컵 홀더',cost:3600,uses:'김밥 · 찻집',bonus:400}
]
const care=[
  ['뜨거운 떡볶이와 김밥이 닿지 않게 해 주세요.','보온 칸 나누기','김밥이 눅눅해지지 않았네요!'],
  ['모서리가 밀리지 않게 받침을 부탁드려요.','케이크 받침 고정','케이크 위 작은 꽃도 그대로예요.'],
  ['소스 병은 넘어지지 않게 챙겨 주세요.','소스 병 고정','소스가 흐르지 않아서 바로 먹었어요!'],
  ['김밥이랑 차가운 국물은 따로 담아 주세요.','국물 용기 따로 고정','시원한 국물이 하나도 안 샜어요.'],
  ['뜨거운 차와 아이스티는 따로 부탁드려요.','컵 분리','차는 따뜻하고 얼음은 그대로네요.'],
  ['죽을 반듯하게 놓아 주세요. 부모님 드릴 거예요.','용기 수평 맞추기','부모님이 좋아하셨어요.']
]
// 놓을 장소와 알림 방식은 별도로 확인한다.
const requests=[
  ['quiet','룸메이트가 자요. 벨 없이 문 옆에 놓고 문자만 주세요.','룸메이트가 푹 자고 있어요. 조용히 두고 가 주셔서 고맙습니다!','룸메이트가 깼어요. 다음엔 벨 없이 문자만 부탁드려요.'],
  ['bell','벨을 눌러 주세요. 제가 직접 받을게요!','직접 건네주셔서 고마워요. 아빠 생신이에요. 돌아가는 길 조심하세요.','제가 직접 받으려고 기다리고 있었어요. 다음엔 건네주세요.'],
  ['ring','문 옆에 놓고 벨 한 번만요. 손에 밀가루가 묻어서요.','소리 듣고 손 씻고 나왔어요. 봉투를 문 옆에 놔 주셔서 고마워요!','손에 밀가루가 묻어 있었어요. 다음엔 문 옆에 놓고 벨만 부탁드려요.'],
  ['quiet','깜짝 파티라서요. 문 옆에 두고 문자만 살짝 부탁드려요.','아무도 눈치 못 챘어요! 덕분에 깜짝 파티 성공이에요.','벨이 울려서 들켰어요. 그래도 잘 먹을게요.'],
  ['bell','손을 다쳐서 바닥에서 못 들어요. 벨 누르고 건네주세요.','허리 높이로 건네주셔서 한 손으로 받았어요. 고마워요.','바닥에서 들기 힘들어서 이웃에게 부탁했어요.',true],
  ['quiet','동생이 야간 근무를 마치고 자요. 문 옆에 놓고 문자만 주세요.','동생이 푹 자고 있어요. 조심히 다녀가 주셔서 고마워요.','동생이 벨 소리에 깼네요. 다음엔 문자만 부탁드려요.'],
  ['ring','샤워 중일 수 있어요. 놓고 벨을 한 번 눌러 주세요.','벨 듣고 바로 찾았어요!','벨을 부탁드려 뒀는데 한참 기다렸어요.'],
  ['quiet','화상 면접 중이에요. 문 옆에 두고 문자만요.','조용히 와 주셔서 면접을 잘 마쳤어요.','면접 중에 벨이 울려서 놀랐어요.'],
  ['bell','할머니가 받으세요. 벨 누르고 손에 건네주세요.','할머니가 친절한 기사님을 만났다고 하셨어요.','할머니가 문 앞에 있는 줄 모르셨어요.'],
  ['ring','문 옆에 놓고 벨 한 번만요. 금방 나갈게요.','문이 잘 열리도록 옆에 두셨네요.','다음에는 문 옆에 놓고 벨만 눌러 주세요.'],
  ['quiet','강아지가 벨에 놀라요. 문 옆에 두고 문자만 부탁해요.','우리 강아지가 오늘은 편안히 자네요.','강아지가 많이 놀랐어요. 다음엔 문자만요.'],
  ['bell','처음 와 본 동네라서요. 벨 누르면 직접 나갈게요.','이사 온 첫날인데 반갑게 맞아 주셔서 고마워요.','다음에는 직접 건네주시면 감사하겠습니다.']
]
function order(day,i,h,request,number,origin,period){
  const store=stores[i],house=homes[h]
  const [method,ask,yes,no,oneHand=false]=requests[request]
  const [x,z,heading]=origin
  const toStore=route(x,z,heading,store.pick)
  const toHome=route(...store.pick,lastHeading(toStore.points,heading),house.at)
  const normal=toStore.distance+toHome.distance
  return {...store,...house,day,period,origin,store:i,house:h,bakery:i===1,number,method,ask,yes,no,oneHand,toStore,toHome,
    normal,due:store.prep+Math.ceil(normal/10)+2,dist:0,extension:0,ready:false,packed:false,informed:false,
    reverse:Math.random()<.5,waited:false,events:[],offered:false,declined:false,signalHold:false,rechecked:false,parkSignal:false,curb:false,parkingOffset:0,protectedLoad:false,bumpPassed:false,bumpRisk:false,turnRisk:false,shifted:false,checked:false,
    extra:false,secured:false,repacks:0,lastMistake:-1,care:care[i],premium:0,tip:0,equipped:false,entry:day===3?3:0}
}
export function makeJob(day,i){
  const extra=i===2
  const shop=extra?day+1:i
  const o=order(day,shop,shop,day<2&&!extra?i:2+(day-2+i)%4,310+day*11+i,startPoint,['day','dusk','day','night','dusk'][day])
  if(extra){
    o.fee+=400
    o.extra=true
    o.tip=350
  }
  return o
}

export function endlessOffers(book){
  const n=book.count
  const period=periods[n%3]
  const origin=book.position
  // 매번 위치와 인기 메뉴가 바뀐다. 같은 정산을 다시 열어도 콜은 바뀌지 않는다.
  let seed=(book.seed+n*1664525)>>>0
  function roll(k){
    seed=(Math.imul(1664525,seed)+1013904223)>>>0
    return Math.floor(seed/4294967296*k)
  }
  const shops=[0,1,2,3,4,5], dest=[0,1,2,3,4,5].filter(i=>i!==book.lastHome)
  const busy=[2,0,4][n%3]
  return [0,1,2].map((slot)=>{
    const i=shops.splice(roll(shops.length),1)[0]
    const h=dest.splice(roll(dest.length),1)[0]
    const o=order(n,i,h,roll(requests.length),100+((n%299)*3+slot),origin,period)
    o.entry=h===2?3:0
    o.extra=true
    o.tip=350
    o.equipped=book.kit.includes(o.gear)
    o.premium=o.equipped?equipment[o.gear].bonus:0
    o.fee+=100*roll(5)+Math.round(o.toHome.distance/15)*100+(i===busy?400:0)
    return o
  })
}
export const driveCost=dist=>150+Math.round(dist)*4
export const projected=o=>o.fee-driveCost(o.normal)
// 가상 시계는 이동한 거리로만 흐른다. 정지·신호·메뉴를 읽는 시간은 제외한다.
export const estimate=(job,remaining=0)=>job.prep+job.extension+(skies[job.weather]?.extra||0)+Math.ceil((job.dist+remaining)/10-1e-6)
export function charge(job,reason,id){
  if(job.events.some(e=>e.id===id))return false
  job.events.push({reason,id,amount:fines[reason]})
  return true
}
// 한 번 밀린 용기는 다음 구간에서 감속해도 제자리로 돌아오지 않는다.
export function loadImpact(job,cause,fast,manual=false){
  if(cause==='bump')job.bumpPassed=true
  if(cause==='turn'&&job.weather==='clear')return false
  if(!fast){
    if(manual)job.protectedLoad=true
    return false
  }
  if(cause==='bump')job.bumpRisk=true
  else job.turnRisk=true
  job.shifted=true
  job.checked=false
  return true
}
export function loadCause(job){
  return job.bumpRisk?(job.turnRisk?'방지턱과 회전 구간에서':'방지턱에서'):job.turnRisk?'회전 중':'주행 중'
}
export function settle(job,method,book=null){
  const reimbursement=job.reimbursement||0
  const cost=driveCost(job.dist)
  const fine=job.events.reduce((s,item)=>s+item.amount,0)
  const late=Math.max(0,estimate(job)-job.due-job.extension)
  const match=method===job.method
  // 손님이 보지 못한 도로 상황은 배달 평가에서 별도로 설명한다.
  const requestLoss=match?0:2,lateLoss=late?1:0
  const safetyLoss=Math.min(5-requestLoss-lateLoss,job.events.length)
  const careLoss=Number(job.shifted&&!job.checked&&requestLoss+lateLoss+safetyLoss<5)
  const score=5-requestLoss-lateLoss-safetyLoss-careLoss
  const safe=fine===0&&match&&!careLoss
  // 예방 운전은 운송 기록으로 남긴다. 점검이나 서행을 이유로 시각·운임을 바꾸지 않는다.
  const care=job.shifted?(job.checked?'fixed':'missed'):job.protectedLoad&&!fine?'kept':''
  const tip=safe&&job.secured&&job.repacks<2?job.tip:0
  const premium=tip?job.premium:0
  const reward=book&&safe&&(book.combo+1)%3===0?800:0
  const informed=job.informed===true&&job.extension>0
  const thanks=!informed?'':job.bakery?'미리 알려 주셔서 케이크 받을 준비를 했어요. ':'알려 주셔서 다른 일을 보며 기다렸어요. '
  const response=thanks+(match?job.yes:job.no)+(tip?' '+job.care[2]:'')+
    (job.shifted&&!job.checked?' 포장이 옆으로 밀렸어요. 다음엔 한 번 살펴 주세요.':'')+(late?' 약속 시각보다 늦어져서 조금 걱정했어요.':'')
  return {net:job.fee+tip+premium+reward+reimbursement-cost-fine,reimbursement,cost,fine,late,match,score,requestLoss,lateLoss,safetyLoss,careLoss,care,response,informed,tip,premium,reward,safe}
}

// 손님의 답장과 별도로 이번에 가장 필요한 직무 조언 한 줄을 남긴다.
export function riderNote(o,r){
  if(r.fine){
    const phone=o.events.some(e=>e.reason==='phone'),signal=o.events.some(e=>e.reason==='signal')
    const next=phone&&signal?'추가 콜은 넘기고 초록불까지 기다려요. 보행자가 먼저예요.':phone?'콜은 배달을 마치고 주차한 뒤 확인해요.':'보행자가 다 건너고 초록불이 켜질 때까지 기다려요.'
    return '이번 게임 벌금은 '+money(r.fine)+'. '+next
  }
  if(!r.match)return r.late?'전달 방식에서 두 칸, 지연으로 한 칸이 줄었어요. 문 앞에서 요청을 다시 읽어요.':'문 앞에 둘지, 벨을 누를지 따로 확인해요. 전달 방식이 달라 배달 평가가 두 칸 낮아졌어요.'
  const cause=loadCause(o)
  if(o.shifted&&o.checked)return (r.late?'도착이 '+r.late+'분 늦었어요. ':'')+cause+' 밀린 용기를 고정했네요. 다음엔 미리 서행해요.'
  if(r.late&&o.shifted)return '도착이 '+r.late+'분 늦었어요. '+cause+' 밀린 용기는 주차 후 점검해요.'
  if(r.late)return '도착이 늦어 별점 한 칸이 줄었어요. 다음엔 출발 전에 꺾을 곳을 짚어 봐요.'
  if(r.careLoss)return cause+' 용기가 밀렸어요. 미리 서행하고, 주차 후 포장을 확인해요.'
  if(o.repacks>=2)return '두 번 다시 놓으면서 여분 자재를 다 썼어요. 이번 특별 수당은 없지만 기본 배달료는 그대로예요.'
  if(r.care==='kept')return o.bumpPassed?'턱 앞에서 속도를 줄여 용기가 제자리에 있네요. 다음에도 미리 서행해요.':'젖은 길에서 꺾기 전에 감속했네요. 음식이 그대로 도착했어요.'
  if(r.tip)return o.care[1]+' 덕에 손님 요청을 지켰네요. '+(r.premium?'포장과 장비로 ':'포장으로 ')+money(r.tip+r.premium)+' 더 받았어요.'
  if(o.incident==='directions'&&o.answer)return o.answer===1?'덕분에 첫 주문을 찾았어요. 다음에 길을 헤매는 동료를 만나면 저도 알려 줄게요.':'직원에게 연결해 준 덕에 기다리던 주문을 확인했어요. 고마워요!'
  if(o.incident==='family'&&o.answer===1)return '추가 콜을 미리 꺼 두니 한 건에 집중할 수 있죠. 오늘 약속 잘 다녀와요.'
  if(o.rechecked)return '같은 메뉴라도 받는 분이 달라요. 봉투를 내려놓고 번호를 다시 맞춘 덕분에 오배송을 막았어요.'
  if(r.reimbursement)return '주소가 바뀔 땐 지원센터를 거쳐요. 이번에 추가로 든 운행비 '+money(r.reimbursement)+'을 지원받았네요.'
  if(o.bumpPassed&&!o.bumpRisk)return '방지턱 전에 미리 서행해 음식을 흔들림 없이 지켰어요.'
  if(o.waited)return '횡단보도에서 기다린 덕에 이웃이 무사히 건넜어요. 신호 대기는 지연에 포함되지 않아요.'
  if(skies[o.weather]?.extra)return '궂은 날에는 차간 거리를 더 둬요. 오늘은 날씨에 맞춰 약속 시각에 '+skies[o.weather].extra+'분을 더 뒀어요.'
  return o.store%2?'메뉴가 같아도 주문번호는 달라요. 봉투를 맞게 골라 두 집의 식사를 지켰네요.':'가게까지 간 거리도 운행비에 들어가요. 오늘은 총 '+metres(o.dist)+'를 달려 '+money(r.net)+'이 남았어요.'
}
