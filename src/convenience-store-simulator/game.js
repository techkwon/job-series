export const GOODS = {
  milk:{name:'딸기우유',price:1500,color:'#ef8d9a'},
  ramyeon:{name:'컵라면',price:1800,color:'#f5b550'},
  rice:{name:'삼각김밥',price:1300,color:'#77b49c'},
  water:{name:'생수',price:1000,color:'#8ecae8'},
  snack:{name:'감자칩',price:2000,color:'#f9cf61'},
  juice:{name:'오렌지 주스',price:2200,color:'#f18843'},
  bread:{name:'크림빵',price:1700,color:'#c7a1d9'},
};
export const STATIONS={pos:'계산대',warehouse:'입고 창고',stock:'상품 진열대',cold:'냉장 코너',parcel:'택배 코너',clean:'매장 바닥'};
export const SHIFTS=[
 {name:'첫 출근',time:'오후 근무',orders:3,patience:0,missions:['stock','clean'],events:[{before:2,id:'promo'}]},
 {name:'혼자서 척척',time:'강의 마친 오후',orders:5,patience:75,missions:['stock','cold','parcel'],events:[{after:1,id:'spill'},{after:3,id:'parcel'}]},
 {name:'러시아워',time:'저녁 근무',orders:7,patience:50,missions:['stock','cold','parcel','clean'],events:[{after:1,id:'payment'},{after:3,id:'complaint'},{after:5,id:'age'}]}
];
export const EVENTS={
 promo:{title:'1+1 영수증 확인',body:'같은 상품 두 개를 사면 하나는 무료예요. 영수증에서 행사 품목과 한 개에 해당하는 할인액을 고르세요.',reason:'같은 행사 상품 두 개에만 한 개 값이 빠졌는지 확인해요.'},
 spill:{
   title:'미끄러운 바닥',body:'냉장고 앞에 주스가 쏟아졌어요. 계산을 기다리는 손님이 있고 한 분은 그쪽으로 걸어와요. 먼저 할 일은요?',
   choices:['통행을 막고 표지를 세운 다음 물기를 닦기','다가오는 손님께 우회 부탁 후 걸레를 가지러 가기','흡수포를 깔아 두고 기다리던 한 분부터 계산하기'],
   correct:0,reason:'다른 손님도 지나갈 수 있어요. 먼저 통행을 막고 바닥이 마를 때까지 안내해요.'
 },
 parcel:{
   title:'택배 이름이 달라요',body:'수령 번호 끝 두 자리는 같지만 이름이 달라요. 손님은 가족이 시킨 물건이라고 해요.',
   choices:['연락처 끝자리도 같으면 서명을 받고 건네기','인계를 보류하고 점주와 대리 수령 절차 확인하기','운송장에 적힌 이름을 읽어 드리고 가족인지 확인하기'],
   correct:1,reason:'수령 권한을 확인할 때까지 물건과 운송장 정보 모두 보호해요.'
 },
 payment:{
   title:'카드 결제 오류!',body:'승인 응답이 오지 않았고 영수증도 나오지 않아요. 손님 휴대폰에는 결제 알림이 떴어요.',
   choices:['단말기 거래 내역에서 해당 금액과 승인 결과 확인하기','먼저 카드를 다시 읽히고 중복이면 첫 승인 취소하기','알림의 금액과 시간이 맞으면 일단 상품을 건네기'],
   correct:0,reason:'다시 결제하기 전에 점포의 승인 기록부터 대조해요. 불분명하면 점장님께 도움을 청해요.'
 },
 complaint:{
   title:'불편해하는 손님',body:'환불을 요구하는 손님이 계산대를 치며 직원 쪽으로 다가와요. 바로 옆에 동료가 있어요.',
   choices:['영수증을 받으러 가까이 가서 환불 절차 설명하기','응대를 멈추고 거리를 두며 동료에게 도움 요청하기','다른 손님을 배려해 둘이 창고에서 이야기하기'],
   correct:1,reason:'위협을 느낄 때는 해결을 서두르지 말고 거리를 확보한 뒤 도움을 요청해요.'
 },
 age:{
   title:'연령 확인이 필요한 요청',body:'우리 점포는 신분증 사진을 인정하지 않아요. 손님이 휴대폰 사진만 보여 주며 어제도 여기서 샀다고 해요.',
   choices:['판매를 보류하고 점포에서 인정하는 확인 수단 안내하기','구매 이력과 회원 이름을 대조한 뒤 판매하기','사진 속 얼굴과 생년월일이 맞으면 이번에만 판매하기'],
   correct:0,reason:'확인 수단이 없으면 판매를 보류해요. 단골에게도 점포의 같은 확인 절차를 적용해요.'
 }
};
// 선택한 오답에 따라 손님과 직원이 겪을 수 있는 일을 짚어 준다.
export const CONSEQUENCES={
  promo:['','선택한 품목은 두 개가 아니에요.','한 개의 단가와 할인액이 달라요.'],
  spill:['','직원이 자리를 비운 사이 반대편 손님이 젖은 바닥을 밟을 수 있어요.','흡수포가 밀리면 발이 걸리거나 남은 물기에 미끄러질 수 있어요.'],
  parcel:['끝자리는 다른 수령인과도 같을 수 있어요. 서명만으로는 주인을 알 수 없어요.','','먼저 이름을 읽어 드리면 다른 사람의 정보가 새어 나가요.'],
  payment:['','응답이 늦은 첫 거래까지 승인되면 손님에게 중복 청구돼요.','알림이 온 뒤 승인이 취소됐다면 점포에 상품값이 들어오지 않아요.'],
  complaint:['영수증을 받으러 다가가면 갑자기 손을 뻗을 때 피하기 어려워요.','','창고에서는 동료가 상황을 살피거나 돕기 어려워요.'],
  age:['','구매 당시 회원과 지금 온 손님이 같은 사람인지 확인되지 않아요.','저장된 사진은 편집되었을 수 있고 점포의 확인 수단에도 없어요.']
}
const ORDERS=[
 {items:['milk','rice'],tender:5000},{items:['water','ramyeon'],tender:5000},{items:['snack','snack','juice'],tender:10000,promo:'snack'},
 {items:['bread','milk','water'],tender:5000},{items:['rice','rice','juice'],tender:10000,promo:'rice'},{items:['ramyeon','water','snack','bread'],tender:10000},
 {items:['juice','juice','milk'],tender:10000,promo:'juice'},{items:['milk','ramyeon','bread','snack'],tender:10000},{items:['rice','water','snack'],tender:5000}
];
export function orderFor(shift,index){return structuredClone(ORDERS[(index+shift*2)%ORDERS.length]);}
export function total(order){let sum=order.items.reduce((s,id)=>s+GOODS[id].price,0);if(order.promo)sum-=Math.floor(order.items.filter(i=>i===order.promo).length/2)*GOODS[order.promo].price;return sum;}
export const MISTAKES={cash:'잔돈',prop:'손님 부탁',rack:'입고 품목',pack:'진열 위치',claim:'소포 인계',parcel:'접수 번호',pickup:'예약 상품',cold:'소비기한',closing:'마감 분류',handover:'인계 수량',bag:'맞춤 포장'}
export const POINTS={sale:100,mission:120,decision:160,quick:20,first:20,handover:60,bag:60}
export const DECISIONS={promo:'행사 계산',payment:'카드 승인',spill:'매장 안전',parcel:'소포 인계',complaint:'안전 응대',age:'연령 확인'}
const JOBS={stock:'매대 보충',closing:'식품 마감',parcel:'택배 접수',cold:'소비기한 확인',clean:'바닥 청소'}

// 이전 판과 같은 재확인 기록을 읽되, 할인 계산은 한 영수증당 업무 실수 한 건이다.
export function shiftChecks({workErrors=0,rechecked=[]}){
  const promo=Number(rechecked.includes('promo'))
  return {errors:workErrors+promo,rechecks:rechecked.length-promo}
}
export function decisionPoints(s,id){
  return POINTS.decision+(s.rechecked.includes(id)?0:POINTS.first)
}

// 완료 기록으로만 차시 점수를 설명한다. 확인 창을 다시 열어도 보상이나 월급은 바뀌지 않는다.
export function pointRows(s){
  const rows=[]
  if(s.served)rows.push({name:'손님 '+s.served+'명 계산',points:s.served*POINTS.sale})
  for(const id of s.done){
    let name=JOBS[id]
    if(id==='stock')name+=' '+s.market.replenished+'개'
    if(id==='closing'){
      const removed=s.food.slice(0,s.sorted).filter(item=>item.offset<0).length
      name='앞줄 '+(s.sorted-removed)+'개 · 판매 제외 '+removed+'개'
    }
    rows.push({name,points:POINTS.mission})
  }
  for(const id of s.events)rows.push({name:DECISIONS[id]+(s.rechecked.includes(id)?' · 재확인':''),points:POINTS.decision})
  if(s.sortedBag)rows.push({name:'맞춤 포장 '+s.sortedBag.items.length+'개',points:POINTS.bag})
  if(s.handover){
    const {sku,need}=s.handover
    rows.push({name:'교대 인계 · '+GOODS[sku].name+(need?' '+need+'개':' 그대로'),points:POINTS.handover})
  }
  const first=decisionReview(s)?.first??0
  if(first)rows.push({name:'첫 판단 정답 '+first+'건',points:first*POINTS.first})
  if(s.quick)rows.push({name:'정확 응대 '+s.quick+'명',points:s.quick*POINTS.quick})
  return rows
}
export function makeState(shift=0,score=0){
  return {shift,score,served:0,correct:0,safety:0,errors:0,workErrors:0,cashAttempts:0,rechecked:[],
    mistakes:{},cashFixes:[],lateOrders:[],quick:0,receipts:[],read:new Set(),scanned:[],done:[],events:[],
    startedAt:Date.now(),order:orderFor(shift,0)}
}
export function markMistake(s,kind){
  s.errors++
  if(kind==='cash'){
    if(s.cashFixes.includes(s.served))return
    s.cashFixes.push(s.served)
  }
  s.mistakes[kind]=(s.mistakes[kind]??0)+1
  s.workErrors++
}
// 대기 시간을 넘겨도 기본 점수와 급여를 지킨다. 안내·안전 판단과 여유 모드에서는 멈춘다.
export function waitSecond(s){
  if(!s.ready||s.calm||s.bagging||s.spill||!s.count||!s.duty.patience||s.request||s.claim&&!s.claim.done||s.place!=='pos')return false
  s.wait++
  if(s.wait<s.duty.patience||s.lateOrders.includes(s.served))return false
  s.lateOrders.push(s.served)
  return true
}
export function quickReward(s){
  return s.mode==='story'&&!s.calm&&!s.breaks&&s.duty.patience>0&&s.wait<s.duty.patience&&
    !s.lateOrders.includes(s.served)&&!s.cashFixes.includes(s.served)&&!s.workErrors&&!s.rechecked.length?POINTS.quick:0
}
// 계산대 뒤 마감 상자에서 꺼낸 음식이다. 이미 판매한 매대 재고를 다시 차감하지 않는다.
export function closingFood(day){
  const foods=['rice','bread','milk']
  const a=day%foods.length
  const fresh={sku:foods[a],offset:1+day%2},past={sku:foods[(a+1)%foods.length],offset:-1}
  return day%3?[fresh,past]:[past,fresh]
}
export function sortFood(s,target){
  const item=s.closing&&s.food[s.sorted]
  if(!item||!['front','remove'].includes(target))return false
  if((item.offset<0)!==(target==='remove'))return false
  s.sorted++
  return true
}
export function scan(s,id){const need=s.order.items.filter(x=>x===id).length,have=s.scanned.filter(x=>x===id).length;if(have>=need){s.errors++;return false} s.scanned.push(id);return true;}
export function pay(s,kind,amount){
  if(s.served>=(s.market?.people.length??SHIFTS[s.shift].orders)||s.scanned.length!==s.order.items.length)return false
  if(s.bagging||pendingEvent(s)==='promo')return false
  if(!['cash','card'].includes(kind))return false
  if(kind==='cash'&&amount!==s.order.tender-total(s.order)){
    // 계산을 고쳐 볼 기회는 여러 번 준다. 신뢰 정산에는 한 손님당 한 건으로 센다.
    markMistake(s,'cash')
    s.cashAttempts++
    return false
  }
  s.cashAttempts=0
  s.served++;s.correct++;s.score+=POINTS.sale;s.scanned=[]
  s.order=s.market?{items:[],tender:0}:orderFor(s.shift,s.served)
  return true
}
export function mission(s,id,ok){if(!(s.duty??SHIFTS[s.shift]).missions.includes(id)||s.done.includes(id))return false;if(!ok){s.errors++;return false}s.done.push(id);s.score+=POINTS.mission;return true}
export function pendingEvent(s){
  return (s.duty??SHIFTS[s.shift]).events.find(e=>{
    if(s.events.includes(e.id))return false
    if(e.id==='promo')return e.before===s.served&&!!s.order.promo&&s.scanned.length===s.order.items.length&&
      s.scanned.filter(id=>id===s.order.promo).length>=2
    return e.after<=s.served
  })?.id
}
// 아직 확인하지 않은 행사는 화면과 단말기에서도 정가를 표시한다.
export function promoWaiting(s){
  return !!s.order.promo&&!s.events.includes('promo')&&
    (s.duty??SHIFTS[s.shift]).events.some(e=>e.id==='promo'&&e.before===s.served)
}
// 판매 확정 전의 정가는 작은 단말기와 큰 단말기에서 같은 값을 읽는다.
export function tillInfo(s){
  const pending=promoWaiting(s)
  const amount=total({items:s.scanned,promo:pending?null:s.order.promo})
  return {count:s.scanned.length,units:s.order.items.length,latest:s.scanned.at(-1)??null,amount,pending}
}
export function offerReceipt(s){
  if(pendingEvent(s)!=='promo')return null
  const rows=Array.from(new Set(s.scanned),sku=>({
    sku,qty:s.scanned.filter(id=>id===sku).length,unit:GOODS[sku].price
  }))
  const gross=total({items:s.scanned})
  const sku=s.order.promo,unit=GOODS[sku].price
  const net=!!s.duty?.checkTotal
  const other=rows.find(row=>row.sku!==sku)?.unit??0
  const amounts=net?[gross-unit,gross-2*unit,gross-other]:
    [...new Set(rows.flatMap(row=>[row.unit,row.qty*row.unit]))]
  return {rows,gross,amounts,sku,net}
}
export function offerError(s,choice){
  const slip=offerReceipt(s)
  if(!slip||!choice||!slip.amounts.includes(choice.amount))return null
  const row=slip.rows.find(line=>line.sku===choice.sku)
  if(!row)return null
  if(row.sku!==s.order.promo||row.qty<2)return 1
  const due=total(s.order)
  return choice.amount===(slip.net?due:slip.gross-due)?0:2
}
// 영수증의 실제 차액을 대조한다. 품목을 맞히고 다른 상품 단가를 뺀 경우도 구별한다.
export function offerFeedback(slip,choice,fault){
  const {net,sku,gross,rows}=slip
  if(fault===1)return net?
    {why:'이 상품은 오늘 행사 대상이 아니에요.',detail:'행사표와 상품 이름을 맞춰요.'}:
    {why:CONSEQUENCES.promo[1],detail:'같은 품목이 두 개인 줄을 찾아요.'}
  const deducted=net?gross-choice.amount:choice.amount
  const both=deducted===2*GOODS[sku].price
  if(!net)return {why:CONSEQUENCES.promo[2],detail:both?'두 개 값을 모두 빼면 두 개 다 무료가 돼요.':'두 개의 합계를 반으로 나눠 보세요.'}
  const other=rows.find(r=>r.sku!==sku&&r.unit===deducted)
  const why=both?'두 개를 모두 무료로 계산했어요.':other?
    GOODS[other.sku].name+' '+deducted.toLocaleString('ko-KR')+'원을 뺐어요.':'할인 후 받을 금액이 달라요.'
  return {why,detail:GOODS[sku].name+' 한 개 값만 빼요.'}
}
export function eventAnswer(s,id,i){
  const e=EVENTS[id]
  if(!e||pendingEvent(s)!==id)return false
  if(id!=='promo'&&(!Number.isInteger(i)||!e.choices[i]))return false
  const error=id==='promo'?offerError(s,i):Number(i!==e.correct)
  if(error===null)return false
  if(error){
    s.errors++
    if(!s.rechecked.includes(id))s.rechecked.push(id)
    return false
  }
  s.events.push(id);s.safety++;s.score+=decisionPoints(s,id)
  return true
}
// 안전 판단은 맞힐 때까지 다시 확인한다. 여러 번 확인한 한 상황을 한 건으로 돌아본다.
export function decisionReview(s){
  const total=s.events.length+Number(!!s.handover)
  if(!total)return null
  const reviewed=s.events.filter(id=>s.rechecked.includes(id))
  const repeat=!!s.handover&&!!s.mistakes.handover
  const first=total-reviewed.length-Number(repeat)
  let reason
  if(s.handover&&(repeat||!reviewed.length)){
    const {sku,onHand,need}=s.handover
    reason=GOODS[sku].name+' '+onHand+'개가 남아 '+(need?need+'개를 채웠어요.':'추가로 꺼내지 않았어요.')
  }else reason=EVENTS[reviewed.at(-1)??s.events.at(-1)].reason
  return {first,total,retried:first<total,reason}
}
export function complete(s){const sh=s.duty??SHIFTS[s.shift];return !s.bagging&&s.served>=sh.orders&&sh.missions.every(m=>s.done.includes(m))&&sh.events.every(e=>s.events.includes(e.id));}

// 연습 매장의 시계는 고정하고, 이야기에서는 출근일마다 소비기한 표기도 하루씩 넘긴다.
export function dateLabel(s,offset=0){
  const stamp=s.mode==='practice'?Date.UTC(2001,5,12+offset):Date.UTC(2001,2,s.day+offset)
  const date=new Date(stamp)
  return (date.getUTCMonth()+1)+'월 '+date.getUTCDate()+'일'
}
