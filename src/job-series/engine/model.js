import {edition,chapters,beats,plan} from './work.js'
import {puzzleSave,replayPuzzle} from './challenge.js'
import {incident} from './incident.js'

export const key='techkwon.jobs.'+edition.id+'.1'
export const cash=n=>n.toLocaleString('ko-KR')+'원'
export const seed=()=>Math.floor(Math.random()*4294967296)
export function fresh(){
  return {v:1,id:edition.id,story:null,free:null,puzzle:null,solved:0,marks:[0,0,0],longest:0,unlocked:[],photos:[],cases:[],contacts:[],stars:chapters.map(()=>0),
    shifts:0,income:0,career:0,team:0,best:0,records:chapters.map(()=>0),muted:false,light:false,slow:false,large:false,autoNext:false,volume:60}
}
// 처음 아홉 번에는 아직 겪지 못한 연락을 먼저 뽑는다. 이후에도 같은 연락이 연속되지 않게 한다.
export function nextShift(p){
  const roll=seed()
  const previous=p.free?.variant===2?p.free.roll%9+1:0
  const choices=Array.from({length:9},(_,i)=>i+1).filter(i=>p.contacts.length===9?i!==previous:!p.contacts.includes(i))
  const chosen=choices[Math.floor(Math.random()*choices.length)]
  const ticket=Math.floor(roll/9)*9+chosen-1
  return start(p.career,true,ticket>4294967295?ticket-9:ticket)
}
const currentRevision=edition.id===6?9:8
export function start(day=0,free=false,roll=seed(),variant=free?2:1,tableService=edition.id===6&&(!free||variant===2),revision=free&&variant===1?1:currentRevision){
  // 진행 중이던 근무만 이전 순서를 사용한다. 새 배정은 선행 과제와 실습 단계를 포함한다.
  const jobs=plan(day,roll,free,tableService,revision>=2,revision>=3,revision>=4,revision>=5,revision>=6,revision>=7,revision>=8,revision>=9)
  if(free&&variant===2){
    // 여러 장에서 일이 섞여도 마감과 사물함은 항상 마지막이다.
    const end=edition.id===5?'closing':'last'
    const last=jobs.findIndex(a=>a.id===end)
    if(last>=0)jobs.push(...jobs.splice(last,1))
    jobs.splice(1+(roll>>>12)%(jobs.length-1),0,incident(roll))
  }
  return {day,free,roll,variant,tableService,revision,activeMs:0,carryMs:0,checksAtPass:0,run:0,longest:0,checks:[],jobs,index:0,phase:!free&&!day?'film':'brief',beat:0,people:true,
    done:[],past:[],faults:0,tries:0,helps:0,coops:0,skill:0,buffer:0,cursor:0}
}
export const station=g=>g.jobs[g.index]
export const tokens=g=>[...g.past,...g.done]
export const used=(g,id)=>g.done.some(x=>x.id===id)
export function remaining(g){
  const a=station(g)
  return a.items.filter(i=>!used(g,i.id))
}
export const laneChoice=g=>!!station(g)?.lane&&g.done.length===0
export const atClock=g=>!!station(g)?.clock&&remaining(g)[0]?.id==='time'
export const carryLimit=20000
export const recheckDue=g=>g?.revision>=3&&station(g)?.walk&&used(g,'pass')&&!used(g,'deliver')&&g.carryMs>=carryLimit
export function checkMeal(g){
  if(!recheckDue(g)||g.phase!=='work')return false
  g.checksAtPass=Math.min(10000,g.checksAtPass+1)
  g.carryMs=0
  return true
}
export const canWalk=g=>!!station(g)?.walk&&!laneChoice(g)&&!finished(g)
export const loggingPlace=g=>!!station(g)?.registration&&remaining(g)[0]?.id==='location'
export function availableTargets(g,a=station(g)){
  if(a.cleanup){
    const step=remaining(g)[0]?.id
    return step?a.targets.filter(t=>t.step===step):[]
  }
  if(a.questions){
    const asked=used(g,'request')
    // 저장된 오답의 목적지는 원래 배열의 칸을 가리킨다. 화면에 낼 목록만 정렬한다.
    return a.targets.filter(t=>!!t.question!==asked).sort((x,y)=>(x.position??0)-(y.position??0))
  }
  if(a.readback)return a.targets.filter(t=>!!t.count===used(g,'recommend'))
  if(a.registration&&!loggingPlace(g)||a.linen&&remaining(g)[0]?.id!=='tension'||a.portion&&a.id==='size'&&used(g,'recommend'))return []
  if(a.seatSearch&&!g.done.length)return []
  if(a.choice&&!used(g,'request')||a.clock&&!atClock(g))return []
  if(a.inspection&&remaining(g)[0]?.id!=='remove')return []
  if(a.lane)return a.targets.filter(t=>!!t.passage===laneChoice(g))
  return a.targets
}
// 식사 중인 자리는 선택할 수 있지만 완료 목록에는 들어갈 수 없다.
// 여덟 의자와 접시는 모두 눌러 볼 수 있지만 옮길 수 있는 대상은 일부다.
const fullSet=a=>a.chairCheck||a.seatSearch||a.plates||[]
export function actionable(g,id){
  const a=station(g)
  return remaining(g).find(q=>q.id===id)||
    (a.chairCheck||a.seatSearch&&!g.done.length||a.plates&&used(g,'ask')?fullSet(a).find(q=>q.id===id&&q.wait):null)
}
export function checkedItem(a,slot){
  if(slot<a.items.length)return a.items[slot]
  const seat=fullSet(a)[slot-a.items.length]
  return seat?.wait?seat:null
}
export function formatTime(ms){
  const n=Math.floor(ms/1000)
  return Math.floor(n/60)+':'+String(n%60).padStart(2,'0')
}
// 작업판과 숫자 키, 현장 표식은 같은 목록을 사용한다. 식사 중인 손님도 선택해 볼 수 있다.
export function controls(g){
  const a=station(g)
  if(a.order&&!loggingPlace(g))return a.order.map(id=>a.items.find(row=>row.id===id))
  if(a.seatSearch)return g.done.length?remaining(g):a.seatSearch
  if(a.chairCheck)return a.chairCheck
  if(a.choice)return remaining(g).slice(0,1)
  if(a.lane||a.clock||a.inspection||a.linen||a.id==='size'&&a.portion||loggingPlace(g))return remaining(g).slice(0,1)
  if(a.plates)return used(g,'ask')?a.plates:a.items.slice(0,1)
  if(a.id==='incident'&&!used(g,'request'))return a.items.slice(0,1)
  return a.items
}
export const finished=g=>remaining(g).length===0
// 짧은 업무를 직접 끝냈을 때만 다음 업무로 넘어간다. 손님 반응과 복습·급여는 멈춰서 본다.
export function quickResult(g){
  if(!g||g.phase!=='work'||g.special||g.review||g.index+1>=g.jobs.length||!finished(g))return false
  const a=station(g)
  return a.items.length<=3&&!a.walk&&!a.plates&&!a.choice&&!a.inspection&&a.id!=='incident'
}
export const reward=g=>edition.wage+(g.free?g.skill*300:0)
export const score=g=>1+Number(g.faults<=1)+Number(g.faults===0)
export const indexOfDay=g=>g.day%chapters.length
const ok=(move={})=>({ok:true,move,error:''})
export function answer(g,id,target){
  if(g.phase!=='work'||finished(g)||recheckDue(g))return null
  const a=station(g),i=actionable(g,id)
  if(!i)return null
  const targetKey=target??id
  function miss(error){
    g.run=0
    g.tries=Math.min(1000,g.tries+1)
    g.faults=Math.min(10000,g.faults+1)
    const history=g.checks??[]
    if(!history.some(row=>row.index===g.index&&row.step===g.done.length)){
      const index=g.index,step=g.done.length
      const slot=i.wait?a.items.length+fullSet(a).indexOf(i):a.items.indexOf(i)
      const destination=a.targets.findIndex(t=>t.id===targetKey)
      g.checks=[...history,{index,step,slot,destination,error}]
    }
    return {ok:false,move:null,error}
  }
  if(i.wait)return miss(i.wait)
  if(a.sequence&&remaining(g)[0]!==i)return miss(a.reasons?.[g.done.length]||a.orderHint||'지금은 '+remaining(g)[0].label+' 순서예요.')
  if(i.need&&!used(g,i.need))return miss(i.reason||'먼저 '+a.items.find(q=>q.id===i.need)?.label+'부터 해요.')
  if(i.to!==undefined){
    if(Array.isArray(i.to)?!i.to.includes(targetKey):i.to!==targetKey)return miss(i.explain?.[targetKey]||i.why||a.why||'주문표와 표시를 다시 살펴요.')
    if(a.unique&&g.done.some(k=>k.target===targetKey))return miss('이미 쓰는 자리예요. 빈 곳을 골라요.')
  }else if(id!==targetKey)return miss('같은 물건에서 놓아 주세요.')
  const record={id,target:targetKey}
  g.done.push(record)
  g.run++;g.longest=Math.max(g.longest,g.run)
  if(i.coop)g.coops++
  if(finished(g)&&g.tries===0)g.skill++
  return ok(record)
}
export function advance(g){
  const last=chapters.length-1
  if(g.phase==='film'){
    if(g.beat<2)g.beat++
    else g.phase='brief'
  }else if(g.phase==='brief'){
    if(!g.free&&chapters[g.day].film===3){g.beat=3;g.phase='interlude'}
    else g.phase='work'
  }else if(g.phase==='interlude')g.phase='work'
  else if(g.phase==='work'&&finished(g)){
    if(g.index+1===g.jobs.length)g.phase='report'
    else{
      g.past.push(...g.done);g.index++
      g.done=[];g.cursor=0;g.tries=0;g.buffer=0;g.carryMs=0;g.checksAtPass=0
    }
  }else if(g.phase==='report'){
    if(!g.free&&g.day===last){g.phase='ending';g.beat=4}
    else return 'shift'
  }else if(g.phase==='ending'){
    if(g.beat===5)return 'choose'
    if(g.beat===8)return 'album'
    g.beat=g.beat===4?5:8
  }
  return ''
}
export function choose(g,people){
  if(g.phase!=='ending'||g.beat!==5)return
  g.people=people;g.beat=people?6:7
}
export const isFilm=g=>['film','interlude','ending'].includes(g?.phase)
export function settle(p,g){
  if(g.review||g.drill||g.phase!=='report'||g.awarded||g.index!==g.jobs.length-1||!finished(g))return false
  g.awarded=true
  p.shifts++
  p.team+=g.coops
  p.best=Math.max(p.best,g.skill)
  p.income+=reward(g)
  if(g.free){
    p.career++
    const event=g.jobs.find(a=>a.id==='incident')
    if(event&&!p.contacts.includes(event.story))p.contacts.push(event.story)
  }else{
    if(!p.unlocked.includes(g.day))p.unlocked.push(g.day)
    if(g.revision>=2&&!g.faults&&!g.helps&&g.activeMs>0){
      p.records[g.day]=Math.min(p.records[g.day]||Infinity,g.activeMs)
    }
    p.stars[g.day]=Math.max(p.stars[g.day],score(g))
  }
  for(const a of g.jobs)if(a.story&&!p.cases.includes(a.story))p.cases.push(a.story)
  return true
}
export function encode(g){
  if(!g)return null
  const {day,free,roll,index,phase,beat,people,done,past,faults,tries,helps,skill,awarded=false}=g
  const data={day,free,roll,index,phase,beat,people,done,past,faults,tries,helps,skill,awarded,...(g.variant===2?{variant:2}:{})}
  // 복습 문구와 목적지는 해당 작업에서 다시 계산한다. 불러온 글자를 화면에 넣지 않는다.
  return {...data,...(g.tableService?{service:2}:{}),
    ...(g.revision>=2?{revision:g.revision,pace:[g.activeMs,g.run,g.longest]}:{}),
    ...(g.revision>=3&&station(g).walk&&(g.carryMs||g.checksAtPass)?{serviceTime:[g.carryMs,g.checksAtPass]}:{}),
    ...(g.checks.length?{checks:g.checks.map(c=>[c.index,c.step,c.slot,c.destination])}:{})}
}
const uint=(i,n=1e8)=>Number.isSafeInteger(i)&&i>=0&&i<=n
function verify(condition){if(!condition)throw Error('기록을 확인할 수 없어요.')}
export function restore(raw,free){
  verify(raw&&raw.free===free&&uint(raw.day,free?999999:chapters.length-1)&&uint(raw.roll,4294967295))
  const variant=raw.variant??1
  verify(variant===1||variant===2&&free)
  verify(raw.service===undefined||edition.id===6&&raw.service===2)
  const revision=raw.revision??1
  verify(Number.isSafeInteger(revision)&&revision>=1&&revision<=currentRevision)
  const g=start(raw.day,free,raw.roll,variant,raw.service===2,revision)
  verify(uint(raw.index,g.jobs.length-1)&&uint(raw.beat,beats.length-1)&&typeof raw.people==='boolean')
  const phase=raw.phase
  verify(['film','brief','interlude','work','report','ending'].includes(phase))
  if(phase==='film')verify(!free&&g.day===0&&raw.beat<=2)
  if(phase==='interlude')verify(!free&&chapters[g.day].film===3&&raw.beat===3)
  if(phase==='ending')verify(!free&&g.day===chapters.length-1&&raw.beat>=4&&raw.beat<=8&&
    (raw.beat!==6||raw.people)&&(raw.beat!==7||!raw.people))
  if(!['work','report','ending'].includes(phase))verify(raw.index===0&&!raw.done.length)
  verify(Array.isArray(raw.past)&&Array.isArray(raw.done)&&raw.past.length<=256&&raw.done.length<=32)
  const checks=raw.checks??[]
  verify(Array.isArray(checks)&&checks.length<=raw.past.length+raw.done.length+1&&checks.length<=raw.faults)
  let next=0
  g.phase='work'
  function replayCheck(){
    if(g.checks.length>=checks.length)return
    const row=checks[g.checks.length]
    verify(Array.isArray(row)&&row.length===4&&row.every(Number.isInteger))
    const [index,step,slot,destination]=row
    if(index!==g.index||step!==g.done.length)return
    const a=station(g)
    const attempted=checkedItem(a,slot)
    verify(uint(slot,a.items.length+fullSet(a).length-1)&&attempted&&destination>=-1&&destination<a.targets.length)
    if(attempted.wait)verify((a.chairCheck||a.seatSearch&&!g.done.length||used(g,'ask'))&&destination===-1)
    const result=answer(g,attempted.id,a.targets[destination]?.id??'')
    verify(result?.ok===false)
  }
  function replay(action){
    replayCheck()
    verify(typeof action?.id==='string'&&typeof action.target==='string')
    verify(answer(g,action.id,action.target)?.ok)
  }
  while(g.index<raw.index){
    for(let i=0;i<station(g).items.length;i++)replay(raw.past[next++])
    verify(finished(g));advance(g)
  }
  verify(next===raw.past.length)
  for(const a of raw.done)replay(a)
  replayCheck()
  verify(g.checks.length===checks.length)
  if(raw.pace!==undefined){
    const actions=g.past.length+g.done.length
    verify(revision>=2&&Array.isArray(raw.pace)&&raw.pace.length===3)
    const [elapsed,run,longest]=raw.pace
    verify(uint(elapsed,86400000)&&uint(run,actions)&&uint(longest,actions)&&longest>=run)
    g.activeMs=elapsed;g.run=run;g.longest=longest
  }
  if(raw.serviceTime!==undefined){
    verify(revision>=3&&station(g).walk&&used(g,'pass')&&Array.isArray(raw.serviceTime)&&raw.serviceTime.length===2)
    const [ms,checked]=raw.serviceTime
    verify(uint(ms,carryLimit)&&uint(checked,10000))
    g.carryMs=ms;g.checksAtPass=checked
  }
  const paid=['report','ending'].includes(phase)
  if(paid)verify(g.index===g.jobs.length-1&&finished(g))
  verify(raw.awarded===paid&&uint(raw.faults,10000)&&uint(raw.tries,1000)&&uint(raw.helps,10000))
  verify(raw.tries<=raw.faults&&uint(raw.skill,g.skill))
  for(const k of ['phase','beat','people','awarded','tries','faults','helps','skill'])g[k]=raw[k]
  return g
}
// 반복 연습은 정산된 시드, 앞 업무와 소품의 연속성을 보존하는 임시 근무다.
export function drill(g,index){
  if(!g?.awarded||g.phase!=='report'||!uint(index,g.jobs.length-1))return null
  const copy=start(g.day,g.free,g.roll,g.variant,g.tableService,g.revision)
  const count=g.jobs.slice(0,index).reduce((n,a)=>n+a.items.length,0)
  return {...copy,index,phase:'work',past:g.past.slice(0,count),review:true,drill:true}
}
export function decode(raw){
  verify(raw?.id===edition.id&&raw.v===1)
  const p=fresh(),bad=[]
  for(const k of ['income','shifts','career','team','best','solved','longest','volume'])if(uint(raw[k],k==='volume'?100:Number.MAX_SAFE_INTEGER))p[k]=raw[k]
  for(const k of ['muted','slow','light','large','autoNext'])p[k]=raw[k]===true
  const bounds={cases:[1,9],contacts:[1,9],unlocked:[0,chapters.length-1],photos:[6,7]}
  for(const [k,[min,max]] of Object.entries(bounds)){
    if(Array.isArray(raw[k]))p[k]=[...new Set(raw[k].filter(v=>uint(v,max)&&v>=min))]
  }
  p.records=p.records.map((_,i)=>uint(raw.records?.[i],86400000)?raw.records[i]:0)
  p.stars=p.stars.map((_,i)=>uint(raw.stars?.[i],3)?raw.stars[i]:0)
  p.marks=p.marks.map((_,i)=>uint(raw.marks?.[i],3)?raw.marks[i]:0)
  if(raw.puzzle){
    try{
      const g=replayPuzzle(raw.puzzle)
      if(!finished(g))p.puzzle=puzzleSave(g)
    }catch{bad.push('puzzle')}
  }
  for(const k of ['story','free']){
    if(!raw[k])continue
    try{p[k]=encode(restore(raw[k],k==='free'))}catch{bad.push(k)}
  }
  return {p,bad}
}
