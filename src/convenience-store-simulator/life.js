import {icon,logo,storeMark,portrait} from './ui.js'
import {album,profiles} from './people.js'
import {inboxButton,NOTE_KEY} from './notes.js'
import {cinema} from './cinema.js'
import {DAILY_PAY,CHOICES,ENDINGS,CAREER_KEY,createCareer,parseCareer,preserveRecord,finishDay,spend,restart,rewindTo,unlocked,managerDay} from './career.js'
import {GOODS,SHIFTS,MISTAKES,EVENTS,DECISIONS,POINTS,orderFor,total,decisionReview,pointRows,shiftChecks} from './game.js'
import {openMarket,SKUS,CAPACITY,initialStock,shelfCount} from './market.js'
import {surprisesFor} from './surprises.js'
import {play} from './sound.js'

const funds=n=>n.toLocaleString('ko-KR')+'원'
const taskNames={clean:'바닥 청소',cold:'소비기한 확인',parcel:'택배 접수',closing:'마감 식품 분류'}
const chapters=[
  [1,'오늘부터 일하러 갑니다','“딸기우유가 두 개 남았어. 손님이 가져가면 비어 있는 칸부터 채워 줄래?”'],
  [5,'첫 주의 끝','매일 같은 시각에 딸기우유를 사 가는 손님을 기억하게 됐다.'],
  [10,'두 손 가득','하나 더 달라는 말에도 이젠 당황하지 않는다.'],
  [15,'소나기','비가 오면 입구부터 살핀다. 우산 끝에서 작은 물웅덩이가 생기니까.'],
  [20,'계산대 너머','영수증 끝에 적힌 시간만 봐도 누가 올지 짐작이 간다.'],
  [25,'내 이름으로 찍힌 돈','첫 월급날이다. 어제 잠들기 전에 통장을 세 번이나 열어 봤다.'],
  [30,'작은 선물','친구가 축제에 쓸 배지를 고르러 온다고 했다.'],
  [35,'두 번째 명찰','닳은 명찰을 바꿨다. 첫 명찰은 가방 안쪽 주머니에 넣어 뒀다.'],
  [40,'여름의 문턱','공기가 더워지면 생수부터 빠진다. 어제보다 한 줄 더 채워 두자.'],
  [45,'늦은 저녁','점장님이 퇴근길에 삼각김밥 하나를 건네셨다. "너도 저녁은 먹고 일해야지."'],
  [50,'반쯤 온 길','달력의 절반이 지워졌다. 입대하는 날보다 먼저 다음 월급날을 세게 된다.'],
  [55,'기억하는 얼굴들','비 오는 날 우산을 찾던 손님이 오늘은 내게 우산을 빌려줬다.'],
  [60,'내 손으로 채운 매대','진열대에 빈자리가 보여도 당황하지 않는다. 어느 상자에 무엇이 들었는지 다 아니까.'],
  [65,'초저녁의 불빛','축제 전구가 켜졌다. 유리창에 앞치마를 두른 내 모습도 비친다.'],
  [70,'퇴근길 산책','처음에는 최단 거리로만 다녔던 골목이다. 요즘은 일부러 천천히 돌아간다.'],
  [75,'스물다섯 번의 아침','앞으로의 선택은 어쩌면 내가 이 가게를 어떻게 기억할지 정해 줄 것 같다.'],
  [76,'마지막 장','이제부터 네 번의 지출 선택이 나의 결말을 정한다. 동점이라면 마지막 선택이 남는다.'],
  [80,'통장과 수첩 사이','모아 둔 돈도, 배운 것들도 내일의 나에게 건넬 선물이다.'],
  [85,'헤어질 연습','늘 보던 손님이 언제까지 일하느냐고 물었다. 쑥스러워서 날짜만 말했다.'],
  [90,'짧아지는 달력','점장님은 내일도 똑같이 인사를 하자고 하셨다.'],
  [95,'가장 오래 남을 것','마지막 지출을 결정할 시간이다. 어떤 하루를 더 기억하고 싶을까?'],
  [100,'마지막 야간 근무','내일은 입대하는 날. 오늘은 마지막 손님을 천천히 배웅하고 싶다.']
]

const script=[
  ['letter','민재 · 스무 살','고등학교를 졸업한 다음 날, 내 앞으로 봉투 하나가 왔다.'],
  ['letter','민재','입대까지 딱 100일. 달력에 동그라미를 치고 나니, 처음으로 그 사이가 보였다.'],
  ['dusk','민재','매일 지나치던 편의점 유리에 구인 공고가 붙어 있었다. 나는 버스 한 대를 그냥 보냈다.'],
  ['dusk','점장님','“백 일이라… 그동안 같이 일해 볼래? 첫 손님부터 차근차근 해 보자.”'],
  ['dusk','민재','그렇게 내 첫 아르바이트가 시작됐다. 입대 전날까지, 내 손으로 번 돈은 어디에 쓰게 될까?']
]
const themes={save:'savings',friends:'people',study:'book',rest:'cup'}
const dialogue=text=>'<span class="say" aria-label="'+text+'">'+[...text].map((ch,i)=>'<span aria-hidden="true" style="--i:'+i+'">'+ch+'</span>').join('')+'</span>'
const b=(id,text,style='',locked=false)=>'<button type="button" class="'+style+'" data-life="'+id+'" '+(locked?'disabled':'')+'>'+text+'</button>'
const go=(id,text)=>b(id,'<span>'+text+'</span>'+icon('right'),'go')
const home=()=>b('title',icon('home')+'타이틀로','plain')
const line=(label,value)=>'<div class="ledger-line"><span>'+label+'</span><b>'+value+'</b></div>'

// 같은 날 다시 열면 장바구니와 결제 수단이 바뀌지 않는다.
function storyOrder(day,i,shift){
  if(day===10&&!i)return {items:['water','rice','bread'],tender:5000,extra:true}
  const plan=orderFor(shift,day-1+i)
  if(day<=10||day===26)return plan
  const weekly=Math.floor((day-1)/7),seed=day*17+i*31+weekly*5
  const items=plan.promo?[plan.promo,plan.promo]:[]
  const kinds=['bread','rice','ramyeon','snack']
  const drinks=['milk','juice','water']
  if(!plan.promo){
    items.push(kinds[(day+i+weekly)%kinds.length],drinks[(day*2+i+weekly)%drinks.length])
    if((seed+shift)%2)items.reverse()
  }
  const n=plan.promo?3:2+(seed+day%4)%3
  for(let j=0;items.length<n;j++){
    const sku=SKUS[(seed+j*3)%SKUS.length]
    if(!items.includes(sku))items.push(sku)
  }
  const extra=!i&&day%6===2
  if(extra&&items.length<4)items.push(SKUS.find(id=>!items.includes(id)))
  const result={...plan,items,extra}
  result.tender=total(result)<=5000&&seed%3?5000:10000
  return result
}
export function dailyDuty(day,manager=false,guests=4,featured=''){
  if(![2,4,6].includes(guests))guests=4
  const shift=manager?2:day<=4?0:day===15?1:(day%5===0||day>=40&&day%2===0)?2:day%3===0?1:0
  const rush=day%10===0||day>40&&day%7===4
  const pair=day%5===0||day%7===0||day>10&&day!==26&&day%3!==1
  const orders=manager?guests:rush?3:pair?2:1
  const plans=Array.from({length:orders},(_,i)=>manager?orderFor(day===1?0:shift,day-1+i):storyOrder(day,i,shift))
  const display=manager&&['milk','bread','snack'].includes(featured)
  if(display)for(const plan of plans){
    if(plan.items.length<4&&!plan.items.includes(featured)){
      plan.items.push(featured)
      if(total(plan)>plan.tender)plan.tender=10000
    }
  }
  const missions=manager?(guests===6?['cold','parcel','clean']:guests===4?['parcel']:[]):[]
  if(!manager){
    const id=[null,null,'clean','cold','parcel',null,'cold'][day%7]
    if(id)missions.push(id)
    if(day%10===0||day%11===3)missions.push('closing')
  }
  const events=[]
  if(orders>=2){
    const sale=plans.findIndex(p=>p.promo)
    const id=manager||day%10===0?'payment':day%3===0?'spill':sale>=0?'promo':day%2?'parcel':'complaint'
    // 카드 확인 사건은 두 번째가 카드 결제인 근무만 사용한다.
    if(id==='promo'){
      events.push({before:sale,id})
      // 후반에는 행사 대상이 아닌 품목도 두 개씩 올린다. 수량만으로 할인을 판별할 수 없다.
      if(!manager&&day>=40&&day%2){
        const plan=plans[sale],other=plan.items.find(sku=>sku!==plan.promo)
        const pair=day%4===1?[other,plan.promo]:[plan.promo,other]
        plan.items=[...pair,...pair.slice().reverse()]
        if(total(plan)>plan.tender)plan.tender=10000
      }
    }
    else events.push({after:1,id:id==='payment'&&shift%2?'parcel':id})
    if(id==='spill'&&missions.includes('clean'))missions.splice(missions.indexOf('clean'),1)
  }
  if(orders>=3){
    const follow=['age','complaint','parcel'][Math.floor(day/10)%3]
    events.push({after:2,id:events[0].id===follow?'age':follow})
  }
  const deck=surprisesFor(shift).slice(0,manager?Math.min(orders-1,2):day%4===0||orders>=2?1:0)
  for(const entry of deck)entry.after=Math.min(orders-1,entry.after)
  if(deck.length>1&&deck[0].after===deck[1].after)deck[1].after=1
  if(!manager&&day===30&&deck[0])deck[0].id='badge'
  const patience=manager?SHIFTS[shift].patience:day<=10?60:shift===2?40:50
  const wrapAt=!manager&&day>10&&day%4===1?plans.findIndex(p=>!p.promo):-1
  const duty={...SHIFTS[shift],missions,orders,events,patience,reserve:0,wrapAt,checkTotal:!manager&&day>=26}
  // 첫 월급 이후 여섯 근무에 한 번, 실제 판매기록에 따라 보충할 수량을 정한다.
  if(!manager&&day>=26&&day<100&&(day-26)%6===0)duty.reserve=day<50?1:day<75?2:3
  return {shift,day,plans,duty,deck,displayCost:display?400:0,withPickup:manager?guests===6:day%12===0}
}

const storageKey=CAREER_KEY+'.stock'
export function inventorySnapshot(market){
  return Object.fromEntries(SKUS.map(sku=>{
    const r=market.stock[sku]
    return [sku,{cells:[...r.cells],back:[...r.back]}]
  }))
}
function validInventory(snapshot){
  for(const sku of SKUS){
    const saved=snapshot?.[sku]
    if(!Array.isArray(saved?.cells)||saved.cells.length!==CAPACITY||!Array.isArray(saved.back))return false
    const units=[...saved.cells.filter(v=>v!==null),...saved.back]
    if(units.length>32||units.some(n=>!Number.isSafeInteger(n)||n<1||n>1e9)||new Set(units).size!==units.length)return false
  }
  return true
}
export function restoreInventory(market,snapshot,day){
  if(!validInventory(snapshot))return
  for(const sku of SKUS){
    const row=market.stock[sku],saved=snapshot[sku]
    row.cells=saved.cells.slice();row.back=saved.back.slice()
    // 아침 배송은 창고까지만 들어온다. 판매 칸은 전날의 빈칸 그대로 둔다.
    const demand=market.people.reduce((n,p)=>n+p.plan.items.filter(id=>id===sku).length,0)
    const short=shelfCount(row)+row.back.length<demand+CAPACITY
    if(day%5===1||row.back.length<CAPACITY||short){
      let unit=Math.max(0,...row.back,...row.cells.filter(Boolean))
      while(row.back.length<10)row.back.push(++unit)
    }
    row.initial=row.back.length+shelfCount(row)
  }
}
// 한 곳의 재고가 손상돼도 이야기·점장·76일차의 다른 매대는 그대로 복원한다.
function readShelves(value,mark){
  const clean={}
  if(!value||typeof value!=='object'||Array.isArray(value)){
    mark()
    return clean
  }
  for(const mode of Object.keys(value)){
    const part=value[mode]
    if(!['story','manager','branch'].includes(mode)||
       (part!==null&&(!Number.isSafeInteger(part?.day)||part.day<1||!validInventory(part.rows)))){
      mark()
      continue
    }
    clean[mode]=part
  }
  return clean
}

// 구판은 진행과 재고를 별도 키에 저장했다. 이제는 한 번에 확정하고 구판용 사본도 갱신한다.
export function openRecords(storage){
  let primary=null,mirror=null,career=null,shelves={},status='clean'
  const chapters={}
  const accurateDays=[]
  const running={}
  const damaged=new Map()
  function protectOriginals(){
    try{
      for(const [key,raw] of damaged)preserveRecord(storage,key,raw)
      return true
    }catch{
      status='damaged'
      return false
    }
  }
  try{
    primary=storage.getItem(CAREER_KEY)
    mirror=storage.getItem(storageKey)
  }catch{status='blocked'}
  if(status==='clean'){
    if(mirror!==null){
      const mark=()=>damaged.set(storageKey,mirror)
      try{shelves=readShelves(JSON.parse(mirror),mark)}catch{mark()}
    }
    if(primary!==null){
      const mark=()=>damaged.set(CAREER_KEY,primary)
      career=parseCareer(primary)
      if(!career)mark()
      else{
        const saved=JSON.parse(primary)
        if(Object.hasOwn(saved,'inventory'))shelves=readShelves(saved.inventory,mark)
        if(saved.chapters){
          for(const [id,rows] of Object.entries(saved.chapters)){
            const day=Number(id)
            if(String(day)===id&&Number.isInteger(day)&&day>=6&&day<=career.day&&day%5===1&&validInventory(rows)){
              chapters[id]=rows
            }else mark()
          }
        }
        if(saved.accurateDays!==undefined){
          const days=saved.accurateDays
          const worked=career.log.filter(step=>step==='work'||step==='warning')
          if(Array.isArray(days)&&days.length<=worked.length&&days.every((day,i)=>
            Number.isInteger(day)&&day>(days[i-1]??0)&&worked[day-1]==='work'))accurateDays.push(...days)
          else mark()
        }
        if(saved.running!==undefined){
          const r=saved.running
          const orderIds=list=>Array.isArray(list)&&list.length<=3&&list.every(n=>Number.isInteger(n)&&n>=0&&n<3)
          if(r?.day===career.day&&career.phase==='work'&&r.mistakes&&typeof r.mistakes==='object'&&!Array.isArray(r.mistakes)&&
            Object.entries(r.mistakes).every(([id,n])=>Object.hasOwn(MISTAKES,id)&&Number.isSafeInteger(n)&&n>0&&n<100000)&&
            orderIds(r.cashFixes)&&orderIds(r.lateOrders)&&Array.isArray(r.rechecked)&&r.rechecked.length<=6&&
            r.rechecked.every(id=>Object.hasOwn(EVENTS,id))&&Number.isInteger(r.breaks)&&r.breaks>=0){
            Object.assign(running,r)
          }else mark()
        }
      }
    }
    protectOriginals()
  }
  const recovered=damaged.size>0
  function current(){
    if(status==='blocked')return true
    if(status==='stale')return false
    if(storage.getItem(CAREER_KEY)!==primary||storage.getItem(storageKey)!==mirror)status='stale'
    return status!=='stale'
  }
  function changed(){
    try{return !current()}catch{return false}
  }
  function save(progress,inventory){
    if(status==='blocked'||status==='damaged'||status==='stale')return
    let copy
    try{
      const next=JSON.stringify({...progress,inventory,chapters:Object.keys(chapters).length?chapters:undefined,
        accurateDays:accurateDays.length?accurateDays:undefined,
        running:running.day===progress.day&&progress.phase==='work'?running:undefined})
      copy=JSON.stringify(inventory)
      // 보관 후 다른 창에서 사본을 지웠거나 원문을 바꿨을 수 있다.
      if(!current()||(damaged.size&&(!protectOriginals()||!current())))return
      if(primary!==next)storage.setItem(CAREER_KEY,next)
      primary=next
      damaged.delete(CAREER_KEY)
      status='clean'
    }catch{
      status='pending'
      return
    }
    if(copy!==mirror){
      try{
        if(!current())return
        storage.setItem(storageKey,copy)
        mirror=copy
        damaged.delete(storageKey)
      }catch{status='mirror'}
    }
  }
  return {career,shelves,chapters,accurateDays,running,recovered,changed,save,get status(){return status}}
}

// 이미 잘못 판단한 항목은 재출근으로 지워지지 않는다. 이 기록으로 돈이나 판매 수량을 더하지 않는다.
export function rememberWork(records,s,interrupted=false){
  const {day,mistakes,cashFixes,rechecked,lateOrders}=s
  Object.assign(records.running,{day,mistakes:{...mistakes},cashFixes:[...cashFixes],
    rechecked:[...rechecked],lateOrders:[...lateOrders],breaks:(s.breaks||0)+Number(interrupted)})
}
export function restoreWork(records,s){
  const r=records.running
  if(s.mode!=='story'||r.day!==s.day)return
  s.mistakes={...r.mistakes}
  s.workErrors=Object.values(s.mistakes).reduce((sum,n)=>sum+n,0)
  s.rechecked=[...r.rechecked]
  s.lateOrders=[...r.lateOrders]
  s.cashFixes=[...r.cashFixes]
  s.breaks=r.breaks
  s.errors=s.workErrors+s.rechecked.length
}

export function cleanRun(days,last){
  let count=0
  for(let i=days.length-1;i>=0&&days[i]===last-count;i--)count++
  return count
}

const notices={
  blocked:'저장소를 열 수 없어 이 창에서만 진행해요.',
  damaged:'사본을 만들지 못해 원본을 두고 이 창에서만 진행해요.',
  pending:'저장하지 못했어요. 다음 저장 때 다시 시도해요.',
  mirror:'근무와 재고는 저장했지만 구판용 사본을 갱신하지 못했어요.'
}

export function decisionLine(s){
  const review=decisionReview(s)
  if(!review)return ''
  const label=review.retried?'다시 확인':'기억할 점'
  const topic=review.total>1?'현장 판단':s.handover?'교대 인계':DECISIONS[s.events[0]]
  return '<div class="decision-review"><b>'+icon(review.retried?'book':'check')+topic+' · 첫 시도 '+review.first+' / '+review.total+
    '</b><small>'+label+' · '+review.reason+'</small></div>'
}

// 연습과 이야기의 정정 건수는 같은 기록에서 읽는다. 연습은 결제한 잔돈도 복습한다.
export function workLog(s){
  const issues=Object.entries(s.mistakes??{}).map(([kind,n])=>MISTAKES[kind]+' '+n+'건')
  if(s.rechecked?.includes('promo'))issues.push('할인 계산 1건')
  if(s.breaks)issues.push('근무 재개 '+s.breaks+'회')
  if(s.lateOrders?.length)issues.push('대기 초과 '+s.lateOrders.length+'명')
  if(s.quick)issues.push('정확 응대 +'+s.quick*POINTS.quick+'점')
  if(!issues.length)return ''
  const practice=s.mode==='practice'
  const cash=practice?s.receipts.filter(r=>r.checkedChange!==undefined).map(({paid,checkedChange})=>
    '<span>'+funds(paid+checkedChange)+' − '+funds(paid)+' = '+funds(checkedChange)+'</span>').join(''):''
  return '<div class="work-log">'+(practice?'<b>실수 돌아보기</b> ':'')+issues.join(' · ')+cash+'</div>'
}

function pointDetails(s){
  const rows=pointRows(s).map(({name,points})=>'<div><span>'+name+'</span><b>+'+points+'점</b></div>')
  return '<section id="point-details" class="daily-summary" aria-label="근무 점수 내역" hidden>'+rows.join('')+
    '<small>점수와 급여는 따로 쌓여요.</small></section>'
}

// 근무 때 실제로 바뀐 것 한 가지를 민재의 문장으로 남긴다. 저장 항목은 늘리지 않는다.
export function shiftMemory(s){
  const {people,stock}=s.market
  const guest=i=>profiles.find(p=>p.id===s.personas[i]).name+' 님'
  const helped=people.find(p=>p.settled&&p.waitedFor)
  if(helped)return {art:helped.waitedFor,title:guest(helped.index)+'이 기다린 '+GOODS[helped.waitedFor].name,
    text:'빈칸을 채우자 기다리던 손님이 다시 바구니를 들었다.'}
  if(s.sortedBag){
    const bag=s.sortedBag
    return {art:s.personas[bag.served],title:guest(bag.served)+'의 부탁대로 포장했다',text:bag.thanks}
  }
  const checked=s.receipts.findIndex(r=>r.checkedChange!==undefined)
  if(checked>=0){
    const {paid,checkedChange}=s.receipts[checked]
    return {art:s.personas[checked],title:guest(checked)+'의 거스름돈을 다시 셌다',
      text:'받은 돈 '+funds(people[checked].plan.tender)+' − 합계 '+funds(paid)+' = '+funds(checkedChange)}
  }
  const later=s.receipts.findIndex(r=>r.reserved)
  if(later>=0){
    const sku=s.receipts[later].reserved
    return {art:sku,title:guest(later)+'의 '+GOODS[sku].name+' 1개',
      text:'다음에 찾으실 증정품이라 판매분과 따로 보관했다.'}
  }
  const row=Object.values(stock).find(item=>item.filled)
  if(row){
    const buyer=s.receipts.findIndex(r=>r.packed?.includes(row.sku))
    const title=buyer<0?'다음 손님을 위한 ':guest(buyer)+'이 사 간 '
    return {art:row.sku,title:title+GOODS[row.sku].name,
      text:row.filled+'개를 채워 다음 손님 몫으로 '+shelfCount(row)+'개를 남겼다.'}
  }
  if(s.done.includes('cold'))return {art:'milk',title:'냉장고에서 먼저 본 건 날짜',
    text:'소비기한이 지난 상품은 판매할 수 없도록 따로 뒀다.'}
  if(s.done.includes('clean'))return {art:'apron',title:'미끄럼 주의 표지부터',
    text:'바닥을 닦는 동안에도 손님이 물기를 피할 수 있게 했다.'}
  if(s.done.includes('parcel'))return {art:'apron',title:'택배 하나에도 두 번 확인',
    text:'접수 번호와 운송장을 맞춰 보고 보관함에 넣었다.'}
  const {paid,kind}=s.receipts[0]
  return {art:s.personas[0],title:guest(0)+'의 영수증 · '+funds(paid),
    text:kind==='cash'?'거스름돈 '+funds(people[0].plan.tender-paid)+'을 세어 건넸다.':'카드 승인 금액과 영수증의 합계를 확인했다.'}
}

function memoryLine(s){
  const {art,title,text}=shiftMemory(s)
  return '<div class="shift-memory">'+portrait(art)+'<div><b>'+title+'</b><small>'+text+'</small></div></div>'
}

export function makeLife(start,mail){
  const root=document.getElementById('novel'),game=document.getElementById('arcade')
  let theatre
  try{theatre=cinema(root)}catch(error){
    console.warn('WebGL 2를 초기화할 수 없습니다.',error)
    return null
  }
  const cast=album(root,theatre,present,mail)
  const guideLink=document.getElementById('play-guide')
  const music=new Audio()
  music.preload='none'
  music.src='art/letters.mp3'
  const volume=.39
  music.volume=volume
  let fade=0
  const records=openRecords({getItem:key=>localStorage.getItem(key),setItem:(key,value)=>localStorage.setItem(key,value)})
  const c=records.career??createCareer(),shelves=records.shelves
  let audio=true,started=!!records.career,screen='',scene=0,today=null,report=null
  let guests=4,featured='',menuIndex=0,absenceAttempt=null
  let recovery=records.recovered?(records.career?'읽지 못한 재고 원본을 따로 보관했어요. 정상 기록은 유지돼요.':
    '이전 기록을 따로 보관했어요. 새 근무부터 저장해요.'):''
  function protect(){
    if(!records.changed())return false
    if(screen!=='conflict'){
      today=report=null
      music.pause()
      for(const dialog of document.querySelectorAll('dialog[open]'))if(dialog instanceof HTMLDialogElement)dialog.close()
      present('conflict','letter',pad('기록 보호','다른 창에서 기록이 바뀌었어요.',
        '<p>최근 기록을 지키려고 이 창의 진행을 멈췄어요. 다시 열면 마지막으로 저장된 날부터 이어갈 수 있어요.</p>',
        go('reload','최신 기록 열기')))
      const reload=root.querySelector('[data-life=reload]')
      if(reload instanceof HTMLButtonElement)reload.focus({preventScroll:true})
    }
    return true
  }
  function save(){
    started=true
    records.save(c,shelves)
    return !protect()
  }
  function remember(s,interrupted=false){
    if(s.mode!=='story'||today?.market!==s.market||c.phase!=='work'||report||protect())return
    rememberWork(records,s,interrupted)
    save()
  }
  function resync(){
    if(protect())return
    const badge=root.querySelector('.open-mail b')
    if(badge)badge.textContent=mail.count+' / '+mail.total
  }
  window.addEventListener('storage',e=>{
    if(e.key===null||e.key===CAREER_KEY||e.key===storageKey||e.key===NOTE_KEY)resync()
  })
  window.addEventListener('pageshow',resync)
  function theme(){
    clearInterval(fade)
    fade=0;music.volume=volume
    if(audio){music.currentTime=0;music.play().catch(()=>{})}
  }
  function fadeOut(){
    if(music.paused||fade)return
    const from=performance.now()
    fade=setInterval(()=>{
      const t=Math.min(1,(performance.now()-from)/700)
      music.volume=volume*(1-t)
      if(t>=1){clearInterval(fade);fade=0;music.pause()}
    },40)
  }
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden)music.pause()
    else{
      resync()
      if(audio&&['intro','epilogue','ending'].includes(screen)&&!music.ended)music.play().catch(()=>{})
    }
  })
  function present(id,back,html){
    if(records.status==='stale'&&id!=='conflict')return
    if(!['intro','epilogue','ending','memory'].includes(id))fadeOut()
    screen=id
    root.classList.remove('picture')
    game.inert=true
    game.hidden=true
    root.hidden=false
    root.dataset.view=id
    root.dataset.back=back
    root.innerHTML='<div class="silhouette" aria-hidden="true"></div><div class="scene-inner">'+html+'</div>'
    const paper=root.querySelector('.paper')
    const warning=notices[records.status]||(paper&&recovery)
    if(warning&&id!=='title'){
      const note=document.createElement('div')
      note.className='save-note';note.setAttribute('role','status');note.textContent=warning
      if(paper){
        paper.insertBefore(note,paper.querySelector('footer'))
        if(records.status==='clean')recovery=''
      }else root.append(note)
    }
    theatre.play(back,id,scene)
    if(id==='title')selectMenu(0)
    root.scrollTop=0
    root.focus({preventScroll:true})
  }
  function leave(){
    theatre?.stop()
    music.pause()
    root.hidden=true
    game.hidden=false
    game.inert=false
    screen=''
  }
  function selectMenu(index,focus=false){
    const entries=Array.from(root.querySelectorAll('.title-menu button:enabled'))
    menuIndex=(index+entries.length)%entries.length
    entries.forEach((entry,i)=>entry.classList.toggle('selected',i===menuIndex))
    const next=entries[menuIndex]
    if(focus&&next instanceof HTMLElement)next.focus({preventScroll:true})
  }
  function title(){
    if(protect())return
    if((records.status==='pending'||records.status==='mirror')&&!save())return
    fadeOut()
    const resume=!started?'이야기 시작':c.phase==='ending'?'마지막 이야기':c.phase==='fired'?'근무 기록':'이어하기'
    const open=unlocked(c)
    const status=records.status==='pending'?'저장 대기':
      ['damaged','blocked'].includes(records.status)?'이 창에서만':started?c.day+'일차':''
    const entry=(id,pic,label,meta,locked=false)=>b(id,icon(pic)+'<span>'+label+'</span><small>'+meta+'</small>'+icon('next'),'menu-entry',locked)
    present('title','dusk','<div class="title-side"><div class="brand">'+storeMark+'직업 체험 시리즈 <strong>1탄</strong></div>'+
      '<h1 aria-label="입대까지 100일"><span class="wordmark-name">입대까지 100일</span>'+logo+'</h1>'+
      '<div class="title-menu" role="group" aria-label="게임 모드">'+
      entry('story',started?'book':'play',resume,status)+
      entry('practice','basket','매장 연습','3교대')+
      entry('gallery','book','엔딩 수첩',c.ends.length+' / 4')+
      entry('manager',open?'key':'lock','점장 자유 모드',open?'3년 후':'엔딩 4개 필요',!open)+'</div></div>'+
      '<div class="title-tools">'+b('cast',icon('people')+'동네 사람들','listen cast-button')+b('listen',icon('tune')+'<span>주제곡 듣기</span>','listen song-button')+'</div>'+
      '<div class="corner">'+inboxButton(mail)+b('rider',icon('play')+'2탄 예고','preview-link')+
      '<span class="key-guide"><kbd>↑</kbd><kbd>↓</kbd> 이동　<kbd>Enter</kbd> 선택</span>'+
      (started&&records.status==='clean'?'<span class="saved">'+icon('check')+' 자동 저장됨</span>':'')+'</div>')
    if(guideLink){
      guideLink.innerHTML=icon('book')+'게임 방법'
      root.querySelector('.corner')?.prepend(guideLink)
    }
  }
  const audioButton=()=>b('music',icon(audio?'volume':'muted')+(audio?'음악 켜짐':'음악 꺼짐'),'music')
  function intro(){
    const [background,speaker,text]=script[scene]
    const face=portrait(speaker==='점장님'?'owner':scene<2?'shirt':'street')
    const pages=script.map((_,i)=>'<i class="'+(i<=scene?'lit':'')+'"></i>').join('')
    present('intro',background,'<div class="scene-top">'+audioButton()+b('skip','건너뛰기 '+icon('skip'),'skip')+'</div>'+
      '<button class="story-text" data-life="page"><span class="who">'+face+speaker+'</span>'+dialogue(text)+
      '<span class="next-line" aria-label="'+(scene+1)+' / '+script.length+'">'+pages+icon('down')+'</span></button>')
  }
  function stats(){
    return '<div class="life-stats"><span>'+icon('heart')+'신뢰 <b>'+c.trust+' / 5</b></span><span>'+icon('wallet')+'지갑 <b>'+funds(c.cash)+'</b></span><span>'+icon('savings')+'적금 <b>'+funds(c.savings)+'</b></span></div>'
  }
  // 구판에는 76일차 재고만 있을 수 있다. 실제 저장한 매대와 짝이 맞는 날짜만 연다.
  function points(){
    return Object.keys(records.chapters).map(Number).filter(day=>day<c.day).sort((a,b)=>b-a)
  }
  function recordsButton(){
    return points().length?b('history',icon('book')+'지난 근무','plain history-open'):''
  }
  function trimRecords(){
    for(const name of Object.keys(records.running))delete records.running[name]
    for(const k of Object.keys(records.chapters))if(Number(k)>c.day)delete records.chapters[k]
    while(records.accurateDays.at(-1)>=c.day)records.accurateDays.pop()
  }
  function history(){
    const dates=points()
    if(!dates.length)return resume()
    present('history','letter',pad('자동 저장 · 5일마다','어느 날부터 다시 일할까요?',
      '<p>선택한 아침의 매대, 신뢰, 지갑과 급여로 돌아가요. 이후의 근무와 지출은 지워져요. 모은 결말과 점장 기록은 남아요.</p>'+
      '<label class="history-field">다시 시작할 출근일<select id="workday">'+dates.map(day=>'<option value="'+day+'">'+day+'일차 · 입대 D−'+(101-day)+'</option>').join('')+'</select></label>',
      go('continue','현재 기록 유지')+b('rewind','선택한 날로 되돌리기','plain risk')))
  }
  function pad(heading,title,body,actions){
    return '<article class="paper"><div class="paper-top">'+storeMark+heading+'</div><h2>'+title+'</h2>'+body+
      '<footer>'+actions+'</footer></article>'
  }
  function brief(){
    const day=c.day
    const data=dailyDuty(day)
    const milestone=chapters.find(row=>row[0]===day)
    const title=milestone?.[1]??['저녁 무렵의 골목','오후의 작은 약속','새로 들어온 상자','손님을 맞는 시간'][day%4]
    const jobIcons={cold:'ice',parcel:'box',clean:'broom',closing:'checkList'}
    const jobs=[icon('people')+'손님 '+data.duty.orders+'명',...data.duty.missions.map(id=>icon(jobIcons[id])+taskNames[id]),...(data.withPickup?[icon('bag')+'픽업']:[])]
    if(data.duty.reserve)jobs.push(icon('checkList')+'교대 인계')
    if(data.duty.wrapAt>=0)jobs.push(icon('bag')+'맞춤 포장')
    const lead=c.log.at(-1)==='absent'?'결근으로 급여 0원, 신뢰 −2. '+day+'일차는 출근해야 끝나요.':
      records.running.day===day?'중단한 근무를 다시 시작해요. 앞서 확인한 실수와 현장 판단 기록은 그대로 남아요.':
      milestone?.[2]??(data.duty.reserve?'마지막 영수증이 나오면 내일 아침을 맡은 동료와 약속한 수량을 준비하자.':data.deck.length?'오늘은 손님이 조금 특별한 부탁을 할 것 같다.':'어제 비워진 칸이 어디였더라? 먼저 매대를 살펴보자.')
    const run=cleanRun(records.accurateDays,day-1)
    const lesson=day===1?'<p class="tip">'+icon('spark')+'상품을 끌거나 상품과 목적지를 차례로 눌러요.</p>':
      run?'<p class="tip">'+icon('star')+'연속 무실수 '+run+'일 · 오늘도 처음부터 정확히!</p>':''
    const branch=day>=76?'<small class="chapter-hint">마지막 네 번의 지출로 결말이 정해져요. 동점이면 최근 선택을 따릅니다.</small>':''
    present('brief','letter',pad('근무 '+day+'일차　·　입대 D−'+(101-day),title,
      '<div class="calendar-line" aria-label="100일 중 '+day+'일"><i style="width:'+day+'%"></i></div>'+
      '<p class="diary">'+lead+'</p><div class="job-strip">'+jobs.map(job=>'<span>'+job+'</span>').join('')+'</div>'+lesson+
      stats()+branch+
      line((Math.ceil(day/25)*25)+'일차 예상 월급',funds(25*DAILY_PAY+c.bonus))+
      '<small class="pay-add">누적 기본급 '+funds(c.pending)+' · 수당 +'+funds(c.bonus)+'</small>'+
      '<small class="policy">이야기용 일급 40,000원 · 일반 실수 3건 또는 안전 판단 오답 시 신뢰 −1 · 0이면 해고</small>',
      go('duty','출근하기')+recordsButton()+b('absence','무단결근','plain risk')+home()))
  }
  function openDay(manager=false){
    const day=manager?c.shop.days+1:c.day
    const config=dailyDuty(day,manager,guests,featured)
    const mode=manager?'manager':'story'
    const market=openMarket(config.shift,config.plans,day===1?initialStock(0):{})
    const load=shelves[mode]
    if(day>1&&load?.day===day)restoreInventory(market,load.rows,day)
    today={...config,mode,market,trust:c.trust,attempt:c.log.length}
    report=null
    leave()
    start(config.shift,0,today)
  }

  function choice(){
    const cycle=(Math.floor(c.day/25)+1)*25
    const message=c.day>=76?'가장 많이 고른 항목이 결말을 정해요. 동점이면 마지막 선택이 우선이에요.':'이야기용 급여에 수당이 붙어요. 선택한 뒤 다음 출근일을 따로 저장해요.'
    const votes=c.day>=76?'<div class="progress-votes">'+CHOICES.map(x=>x.name+' '+c.log.slice(c.checkpoint.log.length).filter(step=>step===x.id).length).join('　')+'</div>':''
    present('choice','letter',pad('퇴근 후　·　'+c.day+'일차','지갑에 있는 돈으로 뭘 할까?',
      stats()+'<p>'+message+'</p>'+votes+line(cycle+'일차 예상 월급',funds(25*DAILY_PAY+c.bonus))+
      '<div class="choices">'+CHOICES.map(x=>b('spend-'+x.id,'<span class="theme-icon">'+icon(themes[x.id])+'</span><strong>'+x.label+'</strong><b>−'+funds(x.cost)+'</b><small>'+(x.id==='rest'?'신뢰 +2 · ':x.id==='save'?'적금 적립 · ':'')+'수당 +'+funds(x.bonus)+'</small><small class="preview-pay">예상 '+funds(25*DAILY_PAY+c.bonus+x.bonus)+'</small>','option',x.cost>c.cash)).join('')+'</div>',home()))
  }
  function gallery(){
    present('gallery','dusk',pad('엔딩 수첩　·　'+c.ends.length+' / 4','백 일 동안 남긴 것들',
      '<div class="records">'+ENDINGS.map((e,i)=>{
        const seen=c.ends.includes(e.id)
        const art=seen?'<img alt="" src="art/view-'+e.id+'.jpg">':'<i>'+icon(themes[e.id])+'</i>'
        return b('memory-'+e.id,art+'<span>0'+(i+1)+'　'+CHOICES[i].name+'</span><b>'+(seen?e.title:'아직 펼치지 않은 장')+'</b>'+icon(seen?'play':'lock'),'record',!seen)
      }).join('')+'</div>'+
      '<p>76일차부터 고른 지출 중 가장 많은 항목이 엔딩을 정해요. 네 결말을 모으면 3년 후의 가게가 열려요.</p>',home()))
  }
  function endingScene(id,replay=false){
    const e=ENDINGS.find(entry=>entry.id===id)
    if(!e||!c.ends.includes(id))return
    theme()
    const controls=replay?go('gallery','수첩으로 돌아가기'):
      (unlocked(c)?go('manager','3년 후의 나'):'')+
      b('retry75','76일차부터 다시')+recordsButton()+b('again','1일차부터 다시','plain')+home()
    present(replay?'memory':'ending',id,
      '<div class="scene-top">'+audioButton()+b('angle',icon('camera')+'시점 변경','angle')+b('photo-'+id,icon('move')+'장면 둘러보기','skip')+b('gallery','엔딩 수첩 '+c.ends.length+' / 4','skip')+'</div>'+
      '<div class="story-text finale"><span class="who">입대 전날　·　'+e.title+'</span>'+dialogue(e.body)+
      '<footer>'+controls+'</footer></div>')
  }
  function finale(review=''){
    if(c.phase==='ending')return endingScene(c.ending)
    present('fired','dusk',pad(c.day+'일차　·　이번 도전 종료','해고 통보',
      '<p>신뢰가 0이 되어 이번 근무는 끝났다. 다음에는 실수한 날이 있어도 차근차근 다시 신뢰를 쌓아 보자.</p>'+
      stats()+review+line('마지막 정산',funds(c.lastPay))+'<small>해고는 수집 대상이 아니에요. 모은 결말은 남습니다.</small>',
      (c.checkpoint?b('retry75','76일차부터 다시'):'')+recordsButton()+go('again','1일차부터 다시')+home()))
  }
  function shopChoices(){
    return '<div class="shop-choices"><label>오늘 받을 손님<select id="guests">'+[2,4,6].map(n=>
      '<option value="'+n+'" '+(n===guests?'selected':'')+'>'+n+'명 · '+({2:'계산 위주',4:'택배 접수',6:'축제와 픽업'})[n]+'</option>').join('')+
      '</select></label><label>추천 판매<select id="featured">'+['','milk','bread','snack'].map(id=>
        '<option value="'+id+'" '+(id===featured?'selected':'')+'>'+(id?GOODS[id].name+' · 400원':'추천 안 함')+'</option>').join('')+
      '</select></label>'+go('open-shop','영업 시작')+'</div>'
  }
  function manager(){
    if(!unlocked(c))return title()
    theme()
    present('epilogue','manager','<div class="scene-top">'+audioButton()+home()+'</div>'+
      '<div class="story-text"><span class="who">3년 후　·　민재 점장</span><span class="say">'+(c.shop.days?
        '영업 '+(c.shop.days+1)+'일째. 어제까지의 순이익은 '+funds(c.shop.profit)+'. 오늘도 문을 열어 볼까.':
        '군 복무를 마치고 이 골목으로 돌아왔다. 첫 명찰 옆에, 성실하게 일하며 모은 돈으로 마련한 가게 열쇠를 놓았다.')+'</span>'+
      shopChoices()+'</div>')
  }
  function resume(){
    if(c.phase==='choice')choice()
    else if(c.phase==='work')brief()
    else finale()
  }

  function end(s,delivery){
    if(protect()||!today||today.market!==s.market||report)return
    const day=s.day
    const sales=s.receipts.reduce((n,ticket)=>n+ticket.paid,0)
    const manager=s.mode==='manager'
    const units=s.receipts.reduce((n,ticket)=>n+ticket.packed.length,0)
    const review=decisionLine(s)
    const journal='<span class="report-line">'+icon('people')+'손님 '+s.served+'명</span><span class="report-line">'+icon('basket')+'판매 '+units+'개</span><span class="report-line">'+icon('shelf')+'보충 '+s.market.replenished+'개</span>'+review
    if(manager){
      const cost=s.receipts.flatMap(t=>t.packed).reduce((n,id)=>n+Math.round(GOODS[id].price*.55),0)
      const profit=managerDay(c,day,{sales,cost:cost+today.displayCost})
      if(profit===null)return
      report={profit}
      shelves.manager={day:day+1,rows:inventorySnapshot(s.market)}
      if(!save())return
      present('profit','manager',pad('점장 영업일지　·　'+day+'일차','오늘의 순이익 '+funds(profit),
        '<div class="daily-summary">'+journal+'</div>'+line('매출',funds(sales))+line('상품 원가',funds(cost))+line('추천 판매 비용',funds(today.displayCost))+
        line('누적 순이익',funds(c.shop.profit))+'<small>가상 원가는 상품 정가의 55%예요. 영업일 제한은 없어요.</small>'+delivery,
        shopChoices()+home()))
      return
    }
    const bonus=c.bonus
    const {errors,rechecks}=shiftChecks(s)
    report=finishDay(c,day,{errors,rechecks,served:s.served,attempt:today.attempt})
    if(!report)return
    const previous=cleanRun(records.accurateDays,day-1)
    const precise=!errors&&!rechecks
    if(precise)records.accurateDays.push(day)
    shelves.story={day:day+1,rows:inventorySnapshot(s.market)}
    if(!save())return
    if(c.phase==='fired')return finale(decisionLine(s))
    const payday=Math.ceil(day/25)*25
    const salary=report.pay?line('기본급',funds(report.pay-bonus))+line('지출 선택 수당',funds(bonus))+
      line('통장에 들어온 월급',funds(report.pay)):line('오늘 쌓인 기본급','+'+funds(report.earned))+
      (c.pending+c.bonus===report.earned?line(payday+'일차 월급까지',(payday-day)+'일'):line(payday+'일차 지급 예정분',funds(c.pending+c.bonus)))
    const score='<button type="button" class="shift-points" data-life="points" aria-controls="point-details" aria-expanded="false">'+icon('star')+
      s.score.toLocaleString('ko-KR')+'점 내역'+icon('down')+'</button>'
    const retried=s.rechecked?.includes('promo')?s.duty.events.find(e=>e.id==='promo')?.before:-1
    const correct=s.receipts.filter((r,i)=>r.checkedChange===undefined&&i!==retried).length
    const progress=precise?'연속 무실수 '+(previous+1)+'일':previous?previous+'일 연속 기록 종료':'정정 완료'
    const growth='<div class="day-skill">'+progress+' · 한 번에 결제 '+correct+'/'+s.served+' · 업무 실수 '+errors+'건</div>'
    const title=report.pay?'월급이 들어왔다':!precise?'다시 확인하고 마쳤다':day===1?'첫 출근을 해냈다':'오늘도 수고했어요'
    const record=workLog(s)
    present('report','dusk',pad('퇴근 · '+day+'일차'+score,title,
      '<div id="day-results" class="daily-summary">'+journal+growth+record+(review?'':memoryLine(s))+'</div>'+pointDetails(s)+'<div class="pay-review">'+stats()+
      '<small class="story-salary">이야기용 급여</small>'+salary+
      (report.warning?'<p>'+(rechecks?'안전 판단 재확인':'업무 실수 3건 이상')+' · 신뢰 −1. 기본급은 그대로예요.</p>':
       report.trustDelta?'<p>일반 업무 실수가 3건 미만이라 신뢰가 1 회복됐어요.</p>':'')+'</div>'+delivery,
      go('continue',c.phase==='ending'?'입대 전날 밤':c.phase==='choice'?'지출 선택':'다음 날')+home()))
  }
  function back(){
    fadeOut()
    today=null;report=null
    title()
  }
  function click(id){
    if(id==='reload'&&screen==='conflict'){location.reload();return}
    if(id==='points'&&screen==='report'){
      const details=document.getElementById('point-details')
      const expanded=details.hidden
      details.hidden=!expanded
      document.getElementById('day-results').hidden=expanded
      root.querySelector('[data-life="points"]').setAttribute('aria-expanded',String(expanded))
      play('grab')
      return
    }
    if(protect())return
    if(id==='angle'){theatre?.angle();return}
    if(id.startsWith('photo-')&&c.ends.includes(id.slice(6))){
      root.classList.toggle('picture')
      const picture=root.classList.contains('picture')
      if(!picture&&root.dataset.angle==='close')theatre?.angle()
      root.querySelector('[data-life^="photo-"]').innerHTML=picture?icon('back')+'대사 보기':icon('move')+'장면 둘러보기'
      return
    }
    if(id==='listen'){
      if(music.paused){audio=true;theme()}else music.pause()
      return
    }
    if(id==='music'){
      audio=!audio
      if(audio)theme()
      else music.pause()
      root.querySelector('.music').innerHTML=icon(audio?'volume':'muted')+(audio?'음악 켜짐':'음악 꺼짐')
      return
    }
    play('grab')
    if((screen==='cast'||screen==='group')&&id!=='title')return cast.click(id)
    switch(id){
      case 'rider':
        present('rider','rider','<div class="scene-top">'+b('title',icon('back')+'타이틀로','skip')+'</div>'+
          '<div class="preview-copy"><span>직업 체험 시리즈 2탄 · 미리보기</span><h2>배달 라이더 체험</h2>'+
          '<p>“포장 나왔어요!” 이번에는 가게 밖에서 만나요.</p></div>')
        break
      case 'cast':cast.open();break
      case 'title':back();break
      case 'story':
        if(started)resume()
        else {scene=0;theme();intro()}
        break
      case 'page':
        if(++scene<script.length){intro();break}
        if(save())brief()
        break
      case 'skip':if(save())brief();break
      case 'continue':resume();break
      case 'duty':if(c.phase==='work')openDay();break
      case 'history':history();break
      case 'rewind':{
        const field=document.getElementById('workday')
        if(screen!=='history'||!(field instanceof HTMLSelectElement))return
        const day=Number(field.value)
        if(!points().includes(day)||!rewindTo(c,day))return
        shelves.story={day,rows:records.chapters[day]}
        trimRecords()
        if(save())brief()
        break
      }
      case 'absence':
        if(screen!=='brief'||c.phase!=='work')return
        absenceAttempt=c.log.length
        present('absence','letter',pad('결근 확인 · '+c.day+'일차','오늘 출근하지 않을까요?',
          '<p>결근 1회마다 급여는 0원, 신뢰는 '+c.trust+'에서 '+Math.max(0,c.trust-2)+'로 내려가요. '+
          (c.trust<=2?'이번 결근을 확정하면 해고되고 미지급 급여를 정산해요.':'출근해야 하루가 지나므로 같은 일차를 다시 준비해요.')+'</p>'+stats(),
          go('continue','출근 준비로')+b('confirm-absence','무단결근 확정','plain')+home()))
        break
      case 'confirm-absence':
        if(screen!=='absence'||!finishDay(c,c.day,{absent:true,served:0,attempt:absenceAttempt}))return
        absenceAttempt=null
        if(save())resume()
        break
      case 'again':
      case 'retry75':{
        const branch=id==='retry75'
        if(!restart(c,branch))return
        shelves.story=branch?shelves.branch:null
        trimRecords()
        if(save())brief()
        break
      }
      case 'gallery':gallery();break
      case 'practice':leave();today=null;start(0,0);break
      case 'manager':manager();break
      case 'open-shop':
        if(unlocked(c)){
          const queue=document.getElementById('guests'),sku=document.getElementById('featured')
          if(!(queue instanceof HTMLSelectElement&&sku instanceof HTMLSelectElement))return
          guests=Number(queue.value)
          featured=sku.value
          openDay(true)
        }
        break
      default:
        if(id.startsWith('memory-'))return endingScene(id.slice(7),true)
        if(id.startsWith('spend-')&&spend(c,id.slice(6))){
          if(c.day===76)shelves.branch=shelves.story
          if(shelves.story?.day===c.day)records.chapters[c.day]=shelves.story.rows
          if(save())brief()
        }
    }
  }
  function themeLabel(){
    const button=root.querySelector('.song-button')
    if(!button)return
    button.classList.toggle('listening',!music.paused)
    button.querySelector('span').textContent=music.paused?'주제곡 듣기':'주제곡 멈추기'
  }
  music.addEventListener('play',themeLabel)
  music.addEventListener('pause',themeLabel)
  function selectEntry(e){
    if(screen!=='title'||!(e.target instanceof Element))return
    const button=e.target.closest('.menu-entry:enabled')
    if(!button)return
    const index=Array.from(root.querySelectorAll('.menu-entry:enabled')).indexOf(button)
    if(index>=0&&index!==menuIndex)selectMenu(index)
  }
  root.addEventListener('pointerover',selectEntry)
  root.addEventListener('focusin',selectEntry)
  root.addEventListener('click',e=>{
    if(!(e.target instanceof Element))return
    const el=e.target.closest('button[data-life]')
    if(!(el instanceof HTMLButtonElement))return
    if(el&&root.contains(el)&&!el.disabled)click(el.dataset.life)
  })
  root.addEventListener('keydown',e=>{
    if(e.repeat||root.hidden||screen==='conflict')return
    if(screen==='cast'&&['ArrowLeft','ArrowRight'].includes(e.key)){
      e.preventDefault()
      cast.step(e.key==='ArrowLeft'?-1:1)
      play('grab')
      return
    }
    if(screen==='cast'&&e.target===root&&['Enter',' '].includes(e.key)){
      e.preventDefault()
      click('hello')
      return
    }
    if(screen==='title'&&['ArrowUp','ArrowDown'].includes(e.key)){
      e.preventDefault()
      selectMenu(menuIndex+(e.key==='ArrowUp'?-1:1),true)
      play('grab')
      return
    }
    if(screen==='title'&&e.target===root&&['Enter',' '].includes(e.key)){
      e.preventDefault()
      root.querySelector('.menu-entry.selected')?.dispatchEvent(new MouseEvent('click',{bubbles:true}))
      return
    }
    if(['Enter',' '].includes(e.key)&&screen==='intro'&&e.target===root){
      e.preventDefault();click('page')
    }
    if(e.key==='Escape'&&root.classList.contains('picture'))root.querySelector('button[data-life^="photo-"]')?.dispatchEvent(new MouseEvent('click',{bubbles:true}))
    else if(e.key==='Escape'&&(screen==='absence'||screen==='history'))resume()
    else if(e.key==='Escape'&&screen==='group')cast.open(true)
    else if(e.key==='Escape'&&screen!=='title')back()
  })
  title()
  return {visible:()=>!root.hidden,end,back,remember,restore:s=>restoreWork(records,s)}
}
