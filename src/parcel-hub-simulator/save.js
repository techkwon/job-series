import {newShift,stories,accessible,task,currentBox,requestHelp,unload,pick,pack,sortParcel,loadBox,loadRules,cases,waitingForCrew,crewFor} from './shift.js'

function check(ok){
  if(!ok)throw Error('근무 기록을 복원할 수 없습니다.')
}
const integer=n=>Number.isSafeInteger(n)&&n>=0
function same(a,b){
  if(a===b)return true
  if(!a||!b||typeof a!=='object'||typeof b!=='object'||Array.isArray(a)!==Array.isArray(b))return false
  const keys=Object.keys(b)
  return keys.length===Object.keys(a).length&&keys.every(k=>Object.hasOwn(a,k)&&same(a[k],b[k]))
}

// 배포 뒤 바뀔 수 있는 문장은 현행 원고를 사용한다. 주문과 행선지 등 규칙은 그대로 검증한다.
export function verifyRecord(raw,restored){
  check(raw.story&&typeof raw.story==='object'&&!Array.isArray(raw.story))
  const story={...raw.story}
  for(const key of ['name','place','intro','mail']){
    if(!Object.hasOwn(restored.story,key))continue
    check(typeof story[key]==='string'&&!/[<>]/.test(story[key]))
    story[key]=restored.story[key]
  }
  // 구판은 실수 횟수만 있다. 신판도 설명 문장이 아닌 알려진 규칙 이름만 복원한다.
  if(raw.dispatchCheck!==undefined){
    check(raw.phase==='dispatch'&&restored.phase==='dispatch'&&(raw.dispatchCheck===1||raw.dispatchCheck===2))
    restored.dispatchCheck=raw.dispatchCheck
    if(raw.regrouped!==undefined){
      check(raw.regrouped===true&&waitingForCrew(restored))
      restored.regrouped=true
    }
  }
  if(raw.crewErrors!==undefined){
    const errors=raw.crewErrors
    check(['load','dispatch','leave','mail','result','end','review'].includes(restored.phase))
    check(errors&&typeof errors==='object'&&!Array.isArray(errors)&&Object.keys(errors).length>0)
    for(const [key,n] of Object.entries(errors)){
      check([2,3,4].includes(n))
      check(key==='missing'?restored.index%3===1:key==='count'&&n!==crewFor(restored).length)
    }
    restored.crewErrors={...errors}
  }
  const rules=raw.loadRules
  if(rules!==undefined){
    check(Array.isArray(rules)&&rules.length<=restored.loadMistakes&&rules.length<=Object.keys(loadRules).length)
    check(new Set(rules).size===rules.length&&rules.every(k=>typeof k==='string'&&Object.hasOwn(loadRules,k)))
    restored.loadRules=[...rules]
  }
  check(same({...raw,story},restored))
}

// 저장된 상품·송장·문구는 직접 사용하지 않는다. 동일한 판과 시드로 만든
// 근무에서 선택 순서를 재현하고, 재현된 상태와 저장본이 일치할 때만 반환한다.
export function restoreShift(raw,free){
  check(raw&&typeof free==='boolean'&&raw.free===free)
  const {index,seed,edition=1}=raw
  check(integer(index)&&(free?index<Number.MAX_SAFE_INTEGER:index<stories.length))
  check(integer(seed)&&seed<2**32&&(edition===1||edition===2))
  const s=newShift(index,free,seed,edition)
  const limit=s.inbound.length+s.reserve.length+1
  for(const k of ['unloadOrder','picked','fixed','checked','helped','queue','stack']){
    check(Array.isArray(raw[k])&&raw[k].length<=Math.max(limit,s.shipment.length))
  }
  check(integer(raw.scanIndex)&&raw.scanIndex<=limit&&integer(raw.loadMistakes))
  if(raw.fixed.includes('water'))check(requestHelp(s)==='water')
  for(const b of raw.unloadOrder){
    if(s.phase!=='unload')break
    s.selected=b.id
    if(task(s)==='weight')requestHelp(s)
    check(unload(s))
  }
  if(s.phase==='unload'){
    // 도움을 받은 뒤 다른 상자를 먼저 선택해도 도움 기록이 남는다.
    const pending=s.inbound.find(p=>raw.helped.includes('unload'+p.box.id))
    if(pending){
      s.selected=pending.box.id
      check(accessible(s,pending)&&requestHelp(s)==='weight')
    }
    s.selected=raw.selected
    if(s.selected!==null)check(task(s)!=='water'&&s.inbound.some(p=>p.box.id===s.selected&&accessible(s,p)))
  }
  for(const sku of raw.picked)check(pick(s,sku))
  if(s.phase==='pack'&&raw.padding===true)s.padding=true
  if(raw.packed)check(pack(s))
  let oldBest=0,oldStreak=0
  while(s.phase==='sort'){
    while(task(s)&&raw.fixed.includes(task(s)))requestHelp(s)
    const b=currentBox(s)
    if(raw.checked.includes(b.id)){check(sortParcel(s,(b.lane+1)%3)===false);oldStreak=0}
    if(s.scanIndex===raw.scanIndex)break
    check(sortParcel(s,b.lane))
    oldBest=Math.max(oldBest,++oldStreak)
  }
  // 검증을 위해 넣은 가상 오답은 버린다. 이전 저장본의 선택은 추정하지 않는다.
  delete s.triedRoutes
  if(raw.triedRoutes!==undefined){
    const attempts=raw.triedRoutes
    check(attempts&&typeof attempts==='object'&&!Array.isArray(attempts)&&Object.keys(attempts).length>0)
    for(const [key,destinations] of Object.entries(attempts)){
      const box=s.unloadOrder.find(b=>String(b.id)===key)
      check(box&&s.checked.includes(box.id))
      check(Array.isArray(destinations)&&destinations.length>0&&destinations.length<=2)
      check(new Set(destinations).size===destinations.length&&destinations.every(i=>integer(i)&&i<3&&i!==box.lane))
    }
    Object.assign(s,{triedRoutes:structuredClone(attempts)})
  }
  if(raw.routeRetry!==undefined){
    check(raw.routeRetry===true&&s.phase==='sort'&&s.checked.includes(currentBox(s).id)&&!task(s))
    Object.assign(s,{routeRetry:true})
  }
  if(s.phase==='load'){
    // 되돌리기는 이미 받은 도움·휴식과 실수 횟수를 지우지 않는다.
    const heavy=s.queue.find(b=>raw.helped.includes('load'+b.id))
    if(heavy){s.selected=heavy.id;check(requestHelp(s)==='weight')}
    if(s.stage>=2&&raw.rested===1)s.rested=1
    s.loadMistakes=raw.loadMistakes
    for(const p of raw.stack){
      s.selected=p.box.id
      check(loadBox(s,p.x)?.box)
    }
    check(s.queue.length===raw.queue.length)
    s.queue=raw.queue.map(b=>{
      const i=s.queue.findIndex(q=>q.id===b.id)
      check(i>=0)
      return s.queue.splice(i,1)[0]
    })
    if(s.phase==='load'){
      s.selected=raw.selected
      check(currentBox(s))
    }
  }
  const after=raw.phase==='leave'||raw.phase==='result'||!free&&(raw.phase==='mail'||raw.phase==='end'&&index===stories.length-1)
  const restored=s.phase==='dispatch'&&after?{...s,phase:raw.phase,awarded:true}:s
  const saved=edition===1?{reserve:[],...raw,edition}:{...raw}
  // 구판은 재확인한 상자도 연속 기록에 포함했다. 정확히 그 계산 결과일 때만 이관한다.
  if(raw.best===oldBest&&raw.streak===oldStreak){saved.best=s.best;saved.streak=s.streak}
  if(raw.reviewed!==undefined){
    check(Array.isArray(raw.reviewed)&&raw.reviewed.length>0&&raw.reviewed.length<=Object.keys(cases).length)
    check(new Set(raw.reviewed).size===raw.reviewed.length)
    check(raw.reviewed.every(k=>typeof k==='string'&&Object.hasOwn(cases,k)&&(s.fixed.includes(k)||task(s)===k)))
    Object.assign(restored,{reviewed:[...raw.reviewed]})
    if(raw.reviewReasons!==undefined){
      const reasons=raw.reviewReasons
      check(reasons&&typeof reasons==='object'&&!Array.isArray(reasons)&&Object.keys(reasons).length>0)
      check(Object.keys(reasons).every(k=>raw.reviewed.includes(k)&&integer(reasons[k])&&reasons[k]>0&&reasons[k]<=cases[k].length))
      Object.assign(restored,{reviewReasons:{...reasons}})
    }
  }
  verifyRecord(saved,restored)
  return restored
}
