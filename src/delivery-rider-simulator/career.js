import {newSeed,scenes,entries,skies,setConditions,applyAnswer} from './encounters.js'
import {fines,homes,endings,endingFor,equipment,price,startPoint,stores,makeJob,endlessOffers,settle} from './work.js'

export const key='techkwon.rider.2.v1'
const integer=Number.isSafeInteger
const safeCount=n=>integer(n)&&n>=0
export function newBook(seedMoney){
  return {capital:seedMoney,seed:Math.floor(Math.random()*4294967296),
    count:0,combo:0,best:0,safe:0,stars:0,fees:0,extras:0,fines:0,cost:0,spent:0,
    credited:0,distance:0,position:[...startPoint],lastHome:-1,kit:[],stamps:[0,0,0,0,0,0],history:[]}
}
export const earnings=b=>b.fees+b.extras-b.fines-b.cost
export const balance=b=>b.capital+earnings(b)-b.spent
export function target(amount){
  if(amount<10000)return 10000
  if(amount<30000)return 30000
  if(amount<50000)return 50000
  return (Math.floor(amount/50000)+1)*50000
}
export const rank=b=>b.safe<3?'첫걸음 라이더':b.safe<10?'동네 길잡이':b.safe<30?'단골 라이더':b.safe<100?'베테랑 라이더':'우리 동네 달인'

export function purchase(b,id){
  const item=equipment[id]
  if(!item||b.kit.includes(id)||balance(b)<item.cost)return false
  b.kit.push(id)
  b.spent+=item.cost
  return true
}

// 한 번의 전달 완료로 손님 평가와 장부를 동시에 갱신한다.
export function complete(b,o,method,dir){
  if(o.day!==b.count)return null
  const r=settle(o,method,b)
  const goal=target(earnings(b)),before=rank(b)
  b.credited=(b.credited??earnings(b))+r.net
  b.count++
  b.fees+=o.fee
  b.extras+=r.tip+r.premium+r.reward+r.reimbursement
  b.cost+=r.cost;b.fines+=r.fine
  b.stars+=r.score
  b.distance+=Math.round(o.dist)*10
  b.combo=r.safe?b.combo+1:0
  b.best=Math.max(b.best,b.combo)
  if(r.safe){
    b.safe++
    b.stamps[o.store]++
  }
  b.lastHome=o.house
  b.position=[...o.at,dir]
  b.history.unshift({store:o.store,house:o.house,score:r.score,net:r.net})
  b.history.length=Math.min(b.history.length,8)
  return {...r,goal:earnings(b)>=goal?goal:0,promotion:before!==rank(b)?rank(b):'',firstStamp:r.safe&&b.stamps[o.store]===1}
}

export function newProfile(){
  return {v:1,smooth:0,repairs:0,seen:{},book:null,campaign:null,run:null,muted:false,shiftSeed:newSeed(),climate:'auto',journal:{}}
}
// 정산이 성공한 시점에만 호출한다. 수습 기록과 무충격 도장은 돈과 별개다.
export function recordCare(profile,receipt){
  if(receipt.care==='kept')profile.smooth++
  if(receipt.care==='fixed')profile.repairs++
  receipt.stamps=profile.smooth
}
export function registerEnding(profile,kind,amount){
  if(endingFor(amount)!==kind||!integer(amount))return false
  profile.seen[kind]=Math.max(profile.seen[kind]??-Infinity,amount)
  if(kind==='career'&&!profile.book)profile.book=newBook(amount-price)
  profile.campaign=null
  return true
}

const validShop=i=>safeCount(i)&&i<stores.length
function validPosition(pos){
  if(!Array.isArray(pos))return false
  const [x,z,d]=pos
  return Number.isFinite(x)&&Number.isFinite(z)&&Math.max(Math.abs(x),Math.abs(z))<=24&&
    safeCount(d)&&d<=3&&(d%2===0?x%24===0:z%24===0)
}
function validBook(b){
  return b&&['capital','seed','count','combo','best','safe','stars','fees','extras','fines','cost','spent','distance'].every(k=>safeCount(b[k]))&&
    validPosition(b.position)&&(b.lastHome===-1||validShop(b.lastHome))&&
    Array.isArray(b.kit)&&b.kit.every(i=>safeCount(i)&&i<equipment.length)&&
    new Set(b.kit).size===b.kit.length&&b.spent===b.kit.reduce((sum,i)=>sum+equipment[i].cost,0)&&
    b.safe<=b.count&&b.combo<=b.best&&b.best<=b.safe&&b.stars<=b.count*5&&
    b.distance%10===0&&b.cost===150*b.count+4*(b.distance/10)&&
    (b.count!==0||b.fees+b.fines+b.extras===0)&&
    (b.credited===undefined||integer(b.credited)&&b.credited===earnings(b))&&
    Array.isArray(b.stamps)&&b.stamps.length===6&&b.stamps.every(safeCount)&&b.stamps.reduce((a,b)=>a+b,0)===b.safe
}
const validReceipt=h=>h&&validShop(h.store)&&validShop(h.house)&&integer(h.net)&&safeCount(h.score)&&h.score<=5

// 구판에는 이미 끝난 근무의 세부 내역이 없다. 그때까지의 잔액만 이월하고,
// 이 버전으로 마친 근무는 저장해 둔 금액 대신 주문과 선택을 다시 정산한다.
const completedDays=s=>s?s.day+Number(s.phase==='home'):0
const maxDaily=Math.max(...stores.map(store=>store.fee))+400+350
const validCarry=(days,total)=>safeCount(days)&&days<=5&&integer(total)&&
  (days===0?total===0:total<=days*maxDaily)
export const resumePayments=s=>s?.payments??{from:completedDays(s),carry:s?.total??0,entries:[]}
export function payShift(state){
  const {job,method,day,slot,payments}=state
  if(!payments||payments.from+payments.entries.length!==day)return null
  const receipt=settle(job,method)
  payments.entries.push({slot,method,dist:job.dist,secured:job.secured,repacks:job.repacks,
    shifted:job.shifted,checked:job.checked,
    incident:job.incident,answer:job.answer,answerHeading:job.answerHeading,
    events:job.events.map(({reason,id})=>({reason,id}))})
  state.total+=receipt.net
  return receipt
}
function pricedEvents(events){
  if(!Array.isArray(events))return null
  const keys=new Set(),canonical=[]
  for(const event of events){
    if(!event||typeof event.id!=='string'||keys.has(event.id))return null
    const {id,reason}=event
    if(reason==='phone'?id!=='call':reason!=='signal'||!/^red-(0|[1-9]\d*)$/.test(id))return null
    keys.add(id);canonical.push({reason,id,amount:fines[reason]})
  }
  return canonical
}
function auditedTotal(s){
  const p=resumePayments(s),days=completedDays(s)
  if(!validCarry(p.from,p.carry)||!Array.isArray(p.entries)||p.from+p.entries.length!==days)return null
  let sum=p.carry
  for(const [index,row] of p.entries.entries()){
    const day=p.from+index
    if(!row||!safeCount(row.slot)||row.slot>=(day?3:2)||!['quiet','ring','bell'].includes(row.method))return null
    const events=pricedEvents(row.events)
    if(!events||!Number.isFinite(row.dist)||row.dist<0||typeof row.secured!=='boolean')return null
    if(row.incident&&!Object.hasOwn(scenes,row.incident))return null
    const job=setConditions(makeJob(day,row.slot),{weather:'clear',incident:row.incident||''})
    if(row.answer){
      if(!safeCount(row.answerHeading)||row.answerHeading>3||!applyAnswer(job,row.answer-1,homes,row.answerHeading))return null
    }
    const minimum=Math.abs(job.origin[0]-job.pick[0])+Math.abs(job.origin[1]-job.pick[1])+
      Math.abs(job.at[0]-job.pick[0])+Math.abs(job.at[1]-job.pick[1])
    if(row.dist+1e-5<minimum||row.secured&&!job.extra)return null
    if(row.repacks!=null&&!safeCount(row.repacks))return null
    job.events=events;job.dist=row.dist;job.secured=row.secured
    job.repacks=row.repacks||0;job.shifted=row.shifted===true;job.checked=row.checked===true
    sum+=settle(job,row.method).net
    if(!integer(sum))return null
  }
  return sum
}
function recoverSave(s,book){
  if(!s||!safeCount(s.day)||!integer(s.total)||s.day>(book?book.count:5))return null
  const total=book?0:auditedTotal(s)
  if(total===null)return null
  const fixed={...s,total}
  if(s.events!==undefined){
    const events=pricedEvents(s.events)
    if(!events)return null
    fixed.events=events
  }
  return validSave(fixed,book)?fixed:null
}


// 저장하는 값은 게임의 수치와 선택이다. 화면 문구와 사진은 실행할 때 복원한다.
export function checkpoint(phase,state,road,turn=0){
  const {day,total,job,method,slot}=state
  const saved={day,total,phase,...(!state.book&&state.payments?{payments:state.payments}:{})}
  if(['offers','gift','home'].includes(phase))return saved
  return {...saved,slot,method,road,
    ...(turn&&['pickup','drop'].includes(phase)?{turn}:{}),
    ...(phase==='counter'&&job.ready?{ready:true}:{}),...(job.rechecked?{rechecked:true}:{}),
    incident:job.incident,weather:job.weather,answer:job.answer,answerHeading:job.answerHeading,
    dist:job.dist,extension:job.extension,reverse:job.reverse,events:job.events,
    ...(job.parkingOffset&&['pickup','drop'].includes(phase)?{parkingOffset:job.parkingOffset}:{}),
    ...(job.curb&&(phase==='pickup'||phase==='drop')?{curb:true}:{}),
    ...(job.parkSignal?{parkSignal:true}:{}),...(job.protectedLoad?{protectedLoad:true}:{}),
    ...(job.bumpPassed?{bumpPassed:true,bumpRisk:job.bumpRisk}:{}),...(job.turnRisk?{turnRisk:true}:{}),
    ...(job.signalHold?{signalHold:true}:{}),...(job.shifted?{shifted:true,checked:job.checked}:{}),...(job.declined?{declined:true}:{}),
    ...(job.repacks?{repacks:job.repacks,lastMistake:job.lastMistake}:{}),
    secured:job.secured,offered:job.offered,informed:job.informed,waited:job.waited}
}
function validSave(s,book){
  if(!s||!safeCount(s.day)||!integer(s.total))return false
  if(book?s.day!==book.count:s.day>(s.phase==='gift'?5:4))return false
  if(['offers','home','gift'].includes(s.phase))return !book&&(s.phase==='gift'?s.day===5:s.day<5)
  return ['pickup','counter','packed','drop','door','proof'].includes(s.phase)&&
    validPosition(s.road)&&Number.isFinite(s.road[3])&&s.road[3]>=0&&
    Number.isFinite(s.dist)&&s.dist>=0&&safeCount(s.extension)&&
    safeCount(s.slot)&&s.slot<(book||s.day?3:2)&&
    (s.phase==='proof'?['quiet','ring','bell'].includes(s.method):s.method==='')&&Array.isArray(s.events)&&
    (!s.repacks||safeCount(s.repacks)&&safeCount(s.lastMistake)&&s.lastMistake<9)&&
    s.events.every(e=>e.amount===fines[e.reason])
}
export function restoreJob(s,book){
  const job=book?endlessOffers(book)[s.slot]:makeJob(s.day,s.slot)
  const plan={weather:Object.hasOwn(skies,s.weather)?s.weather:'clear',incident:Object.hasOwn(scenes,s.incident)?s.incident:''}
  setConditions(job,plan)
  if(s.answer&&Number.isInteger(s.answerHeading)&&s.answerHeading>=0&&s.answerHeading<4)applyAnswer(job,s.answer-1,homes,s.answerHeading)
  const packed=['packed','drop','door','proof'].includes(s.phase)
  for(const name of ['dist','extension','reverse','secured','offered','informed','waited','events'])job[name]=s[name]
  job.curb=s.curb===true&&['pickup','drop'].includes(s.phase)
  job.parkingOffset=Number.isFinite(s.parkingOffset)&&s.parkingOffset>0&&s.parkingOffset<=1&&['pickup','drop'].includes(s.phase)?s.parkingOffset:0
  job.parkSignal=s.parkSignal===true
  job.protectedLoad=packed&&s.protectedLoad===true
  job.bumpPassed=s.bumpPassed===true;job.bumpRisk=job.bumpPassed&&s.bumpRisk===true
  job.signalHold=s.signalHold===true&&s.events?.some(event=>event.reason==='signal')
  job.shifted=s.shifted===true;job.checked=job.shifted&&s.checked===true
  // 구 저장에는 마지막 방지턱만 남는다. 원인을 확정할 수 있는 경우만 복원한다.
  job.turnRisk=job.shifted&&plan.weather!=='clear'&&(s.turnRisk===true||!job.bumpPassed)
  if(job.shifted&&job.bumpPassed&&plan.weather==='clear')job.bumpRisk=true
  job.declined=s.declined===true&&job.offered
  job.repacks=s.repacks||0
  job.lastMistake=s.lastMistake
  job.secured=s.secured===true
  job.ready=s.ready===true
  job.rechecked=s.rechecked===true
  job.packed=packed
  return job
}
function restoreProfile(p,old){
  let warning=''
  if(old?.v!==1)return '읽지 못한 원본을 보관했어요. 새 기록은 자동 저장돼요.'
  p.muted=old.muted===true
  if(safeCount(old.smooth))p.smooth=old.smooth
  if(safeCount(old.repairs))p.repairs=old.repairs
  if(safeCount(old.shiftSeed))p.shiftSeed=old.shiftSeed
  if(typeof old.climate==='string'&&Object.hasOwn(skies,old.climate))p.climate=old.climate
  for(const id of Object.keys(entries)){
    const value=old.journal?.[id]
    if(safeCount(value)&&value<=entries[id].results.length&&(value||Object.hasOwn(scenes,id)))p.journal[id]=value
  }
  for(const kind of Object.keys(endings)){
    const n=old.seen?.[kind]
    if(integer(n)&&endingFor(n)===kind)p.seen[kind]=n
  }
  if('career' in p.seen){
    if(validBook(old.book)&&old.book.capital<=p.seen.career-price){
      // 최근 내역은 표시용이다. 한 줄이 손상돼도 누적 수입과 장비는 유지한다.
      const list=old.book.history
      const history=Array.isArray(list)?list.filter(validReceipt).slice(0,8):[]
      if(!Array.isArray(list)||history.length!==list.length)warning='원본을 보관했어요. 최근 내역 중 손상된 줄만 뺐어요.'
      p.book={...old.book,history}
      p.run=recoverSave(old.run,p.book)
      if(p.run&&JSON.stringify(p.run)!==JSON.stringify(old.run))warning='장부 원본을 보관하고 게임 벌금을 다시 계산했어요.'
      else if(!p.run&&old.run!=null)warning='원본을 보관하고 손상된 배달만 빼고 복원했어요.'
    }else{
      p.book=newBook(p.seen.career-price)
      warning='장부 원본을 보관했어요. 무한 알바는 시작 자금부터 다시 열었어요.'
    }
  }
  p.campaign=recoverSave(old.campaign,null)
  if(p.campaign&&JSON.stringify(p.campaign)!==JSON.stringify(old.campaign))warning='원본을 보관하고 근무 내역으로 잔액과 벌금을 다시 계산했어요.'
  else if(!p.campaign&&old.campaign!=null)warning||='원본을 보관하고 손상된 이야기 진행만 빼고 복원했어요.'
  return warning
}

// 다른 탭 비교용 원문도 한 번에 읽는다. 원본 보관이 안 되면 기존 키를 덮어쓰지 않는다.
export function loadProfile(storage){
  const raw=storage.getItem(key)
  const result={profile:newProfile(),stored:raw,warning:'',storeOK:true}
  if(raw==null)return result
  let old
  try{old=JSON.parse(raw)}catch{old=null}
  result.warning=restoreProfile(result.profile,old)
  if(result.warning){
    try{
      const backup=key+'.damaged'
      const prior=storage.getItem(backup)
      if(prior!=null&&prior!==raw)storage.setItem(backup+'.'+Date.now(),prior)
      storage.setItem(backup,raw)
      if(storage.getItem(key)!==raw)throw Error('다른 창에서 변경됨')
      const fixed=JSON.stringify(result.profile)
      storage.setItem(key,fixed)
      result.stored=fixed
    }catch{
      result.storeOK=false
      result.warning='복구본을 저장하지 못했어요. 원본은 보존하고 이 창에서만 진행해요.'
    }
  }
  return result
}
export const readProfile=storage=>loadProfile(storage).profile
