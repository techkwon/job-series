// 게임 속 25일 정산 주기와 수당은 실제 급여 제도가 아닌 이야기용 규칙이다.
export const CAREER_KEY='our-town-market.career.v1'
// 원문을 읽을 수 없는 경우에만 사용한다. 같은 손상본을 다시 열어도 별도의 공간을 쓰지 않는다.
export function preserveRecord(storage,key,raw){
  if(typeof raw!=='string')throw Error('보관할 원문이 없습니다.')
  for(let n=0;;n++){
    const slot=key+'.damaged'+(n?'.'+n:'')
    const previous=storage.getItem(slot)
    if(previous===raw)return
    if(previous!=null)continue
    storage.setItem(slot,raw)
    if(storage.getItem(slot)!==raw)throw Error('원본 보관을 확인할 수 없습니다.')
    return
  }
}

export const DAILY_PAY=40000
export const CHOICES=[
  {id:'save',name:'저축',label:'적금 통장에 넣기',cost:20000,bonus:2000,
    detail:'적금 20,000원 적립 · 다음 급여에 살림 수당 2,000원'},
  {id:'study',name:'공부',label:'매장 운영 강좌 듣기',cost:20000,bonus:12000,
    detail:'발주와 정산을 배워 다음 급여에 업무 수당 12,000원'},
  {id:'friends',name:'관계',label:'단골들과 동네 모임 열기',cost:12000,bonus:8000,
    detail:'이웃을 더 잘 알게 되어 다음 급여에 단골 수당 8,000원'},
  {id:'rest',name:'휴식',label:'따뜻한 한 끼와 낮잠',cost:8000,bonus:4000,
    detail:'신뢰 2 회복 · 다음 급여에 컨디션 수당 4,000원'}
]
export const ENDINGS=[
  {id:'save',title:'통장 속 작은 가게',body:'입대 전날, 통장 맨 뒤에 작은 가게의 밑그림을 그렸다. 시작은 창가에 놓을 의자 두 개였다.'},
  {id:'study',title:'백 번째 줄의 발주 노트',body:'맨 처음엔 거스름돈 계산을 적었다. 마지막 장엔 매일 몇 시에 어떤 빵이 동나는지 적혀 있었다.'},
  {id:'friends',title:'내 자리를 비워 두세요',body:'마지막 퇴근길, 단골들이 건넨 엽서가 가방 가득 찼다. 제일 작은 글씨로 누군가 써 두었다. 돌아오면 같이 밥 먹자.'},
  {id:'rest',title:'나를 위한 영업 종료',body:'문을 닫고 벤치에 앉아 천천히 우유를 마셨다. 내일 버스를 탈 때는 처음 일하던 날보다 훨씬 가벼운 마음일 것 같다.'}
]

export function createCareer(){
  return {
    version:1,day:1,phase:'work',trust:5,cash:100000,savings:0,
    pending:0,bonus:0,lastPay:0,ending:null,ends:[],checkpoint:null,
    log:[],archive:{},shop:{days:0,sales:0,cost:0,profit:0}
  }
}
const natural=n=>Number.isSafeInteger(n)&&n>=0
const option=id=>CHOICES.find(choice=>choice.id===id)

function lastChapter(c){
  const picks=c.log.slice(c.checkpoint.log.length).filter(option)
  const counts=new Map()
  for(const id of picks)counts.set(id,(counts.get(id)||0)+1)
  // 횟수가 같으면 마지막으로 선택한 방향이 우선한다.
  const best=Math.max(...counts.values())
  return picks.reverse().find(id=>counts.get(id)===best)
}

// 날짜는 출근 횟수다. 결근 후 같은 근무를 다시 준비하되 이미 정산한 확인은 거부한다.
// 이전 저장 재생은 기록된 순서대로 서로 다른 출근 시도를 하나씩 전달한다.
export function finishDay(c,day,{errors=0,rechecks=0,absent=false,served=1,attempt=c.log.length}={}){
  if(c.phase!=='work'||day!==c.day||typeof absent!=='boolean'||
     attempt!==c.log.length||!natural(errors)||!natural(rechecks)||!natural(served)||(!absent&&served===0))return null
  const before=c.trust
  const warning=absent||errors>=3||rechecks>0
  const earned=absent?0:DAILY_PAY
  c.log.push(absent?'absent':warning?'warning':'work')
  c.trust=Math.max(0,Math.min(5,before+(absent?-2:warning?-1:1)))
  c.pending+=earned

  let pay=0
  if(!c.trust||(!absent&&day%25===0)){
    pay=c.pending+c.bonus
    c.cash+=pay
    c.lastPay=pay
    c.pending=0
    c.bonus=0
  }
  if(!c.trust)c.phase='fired'
  else if(!absent){
    if(day===100){
      c.phase='ending'
      c.ending=lastChapter(c)
      if(!c.ends.includes(c.ending)){
        c.ends.push(c.ending)
        c.archive[c.ending]=c.log.slice()
      }
    }else if(day%5===0)c.phase='choice'
    else c.day++
  }
  return {day,trustDelta:c.trust-before,earned,pay,warning}
}

export function spend(c,id,day=c.day){
  const choice=option(id)
  if(c.phase!=='choice'||day!==c.day||!choice||choice.cost>c.cash)return false
  c.cash-=choice.cost
  c.bonus+=choice.bonus
  if(id==='save')c.savings+=choice.cost
  if(id==='rest')c.trust=Math.min(5,c.trust+2)
  c.log.push(id)
  c.phase='work'
  c.day++
  if(day===75)c.checkpoint={day:76,log:c.log.slice()}
  return true
}

export function unlocked(c){
  return ENDINGS.every(({id})=>c.ends.includes(id)&&Object.hasOwn(c.archive,id))
}

/** @param {{sales:number,cost:number}} totals */
export function managerDay(c,day,totals){
  if(!totals)return null
  const {sales,cost}=totals
  if(!unlocked(c)||day!==c.shop.days+1||!natural(day)||!natural(sales)||!natural(cost))return null
  const revenue=c.shop.sales+sales,outlay=c.shop.cost+cost
  if(!natural(revenue)||!natural(outlay))return null
  c.shop={days:day,sales:revenue,cost:outlay,profit:revenue-outlay}
  return sales-cost
}

// 진행 기록은 개인정보가 없는 근무 결과와 지출 ID만 담는다.
// 급여 합계와 결말, 체크포인트를 같은 규칙으로 다시 계산해 저장 도중 손상을 구분한다.
function replay(log){
  if(!Array.isArray(log)||log.length>300)return null
  const state=createCareer()
  for(const step of log){
    if(state.phase==='choice'){
      if(!spend(state,step))return null
    }else{
      if(!['work','warning','absent'].includes(step))return null
      if(!finishDay(state,state.day,{absent:step==='absent',errors:step==='warning'?3:0}))return null
    }
  }
  return state
}

function restoredCheckpoint(checkpoint){
  if(checkpoint?.day!==76)return null
  const restored=replay(checkpoint.log)
  return restored?.day===76&&restored.phase==='work'&&
    restored.checkpoint.log.length===checkpoint.log.length?restored:null
}

export function restart(c,from75=false){
  const next=from75?restoredCheckpoint(c.checkpoint):createCareer()
  if(!next)return false
  const {ends,archive,shop,checkpoint}=c
  Object.assign(c,next,{ends,archive,shop,checkpoint})
  return true
}

// 지출을 확정한 다음 날이 한 구간의 시작이다. 결근 횟수에 따라 로그 길이가 달라져
// 고정 길이로 자르지 않고 실제 지출 횟수로 경계를 찾는다. 수집한 결말과 점장은 유지한다.
export function rewindTo(c,day){
  if(!natural(day)||day<6||day>96||day%5!==1||day>=c.day)return false
  let left=(day-1)/5
  const end=c.log.findIndex(step=>option(step)&&--left===0)
  if(end<0||end+1===c.log.length)return false
  const next=replay(c.log.slice(0,end+1))
  if(next?.day!==day||next.phase!=='work')return false
  const {ends,archive,shop}=c
  Object.assign(c,next,{ends,archive,shop,checkpoint:next.checkpoint??c.checkpoint})
  return true
}

export function parseCareer(raw){
  if(typeof raw!=='string'||raw.length>65536)return null
  let saved
  try{saved=JSON.parse(raw)}catch{return null}
  if(saved?.version!==1||!Array.isArray(saved.ends)||saved.ends.length>ENDINGS.length||
    !saved.archive||typeof saved.archive!=='object'||Array.isArray(saved.archive))return null
  const c=replay(saved.log)
  if(!c)return null
  for(const key of ['day','phase','trust','cash','savings','pending','bonus','lastPay','ending']){
    if(c[key]!==saved[key])return null
  }
  if(c.checkpoint){
    if(saved.checkpoint?.day!==76||JSON.stringify(saved.checkpoint.log)!==JSON.stringify(c.checkpoint.log))return null
  }else if(saved.checkpoint!==null){
    const old=restoredCheckpoint(saved.checkpoint)
    if(!old)return null
    c.checkpoint=old.checkpoint
  }
  if(new Set(saved.ends).size!==saved.ends.length||Object.keys(saved.archive).length!==saved.ends.length||
     (c.ending&&!saved.ends.includes(c.ending)))return null
  for(const id of saved.ends){
    if(!option(id)||replay(saved.archive[id])?.ending!==id)return null
  }
  c.ends=saved.ends
  c.archive=saved.archive
  const shop=saved.shop
  if(!shop||![shop.days,shop.sales,shop.cost].every(natural)||
    shop.profit!==shop.sales-shop.cost||(!shop.days&&(shop.sales||shop.cost))||
    (shop.days&&!unlocked(c)))return null
  c.shop={days:shop.days,sales:shop.sales,cost:shop.cost,profit:shop.profit}
  return c
}
