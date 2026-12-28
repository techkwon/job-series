import {familyRecord} from './family.js'
import {restorePuzzle,stages} from './challenge.js'
import {restoreShift} from './save.js'
import {seen,topics} from './handover.js'
import {badges,historyOf} from './progress.js'

export const storeKey='techkwon.starlight.3'
export const defaults=()=>({direct:true,music:62,effects:78,motion:'system',quality:'auto',large:false,contrast:false,style:0})
export const gear=[
  {title:'첫 출근',cap:'#ffb526',vest:'#119e94',unlock:0},
  {title:'새벽 바다',cap:'#4baffc',vest:'#2364a5',unlock:1},
  {title:'산호빛 노을',cap:'#ff695b',vest:'#ad4244',unlock:3},
  {title:'달빛 제비꽃',cap:'#bc94ff',vest:'#6759ac',unlock:6},
  {title:'은하수',cap:'#e1f6fa',vest:'#283956',unlock:9}
]
export const fresh=()=>({v:1,total:0,count:0,freeCount:0,best:0,letters:[],notes:[],story:null,free:null,lastReport:null,muted:false,index:0,
  family:{scene:'',step:0,seen:[]},prefs:defaults(),history:historyOf(null),puzzles:stages.map(()=>null),scores:stages.map(()=>0),opening:'',carts:{story:null,free:null},newPins:{story:[],free:[]}})
export const integer=x=>Number.isSafeInteger(x)&&x>=0
export const rank=p=>badges(p.history).filter(b=>b.unlocked).length
export const availableRank=p=>Math.max(rank(p),p.count?1:0)
export const motion=(p,system)=>p.prefs.motion==='reduced'||p.prefs.motion==='system'&&system

export function recordNotes(p,s){
  if(!s)return
  for(const name of seen(s))if(!p.notes.includes(name))p.notes.push(name)
}

function preferences(p,raw){
  const prefs=defaults()
  for(const key of ['music','effects'])if(integer(raw?.[key])&&raw[key]<=100)prefs[key]=raw[key]
  for(const key of ['direct','large','contrast'])if(typeof raw?.[key]==='boolean')prefs[key]=raw[key]
  if(['system','full','reduced'].includes(raw?.motion))prefs.motion=raw.motion
  if(['auto','low','high'].includes(raw?.quality))prefs.quality=raw.quality
  if(integer(raw?.style)&&gear[raw.style]?.unlock<=availableRank(p))prefs.style=raw.style
  return prefs
}

export function decodeProfile(raw){
  const p=fresh()
  if(raw?.v!==1||!['total','count','freeCount','best','index'].every(k=>integer(raw[k]))||
    raw.index>5||!Array.isArray(raw.letters)||!raw.letters.every(n=>integer(n)&&n<5))throw Error('저장 형식 오류')
  for(const k of ['total','count','freeCount','best','index'])p[k]=raw[k]
  p.muted=raw.muted===true
  p.history=historyOf(raw.history)
  // 세부 기록을 남기기 전 저장본도 이미 출차한 횟수는 확정돼 있다.
  if(!p.history.shifts&&p.count)p.history=historyOf({shifts:p.count,freeShifts:p.freeCount})
  p.letters=[...new Set(raw.letters)]
  p.notes=topics.filter(k=>Array.isArray(raw.notes)&&raw.notes.includes(k))
  p.prefs=preferences(p,raw.prefs)
  // 마지막 정산은 진행 슬롯과 별개로 둔다. 손상돼도 근무와 지급 내역에는 영향이 없다.
  if(p.count&&raw.lastReport?.phase==='result'&&raw.lastReport.awarded===true){
    try{p.lastReport=restoreShift(raw.lastReport,raw.lastReport.free)}catch{p.lastReport=null}
  }
  const damaged=[]
  for(const k of ['story','free']){
    if(!raw[k])continue
    try{
      p[k]=restoreShift(raw[k],k==='free')
    }catch{damaged.push(k);continue}
    recordNotes(p,p[k])
    const a=raw.carts?.[k]
    if(a?.seed===p[k].seed&&a.index===p[k].index&&Number.isFinite(a.x)&&Math.abs(a.x)<=2.65&&
       Number.isFinite(a.z)&&Math.abs(a.z)<=6&&Number.isFinite(a.yaw)&&Math.abs(a.yaw)<8){
      p.carts[k]={seed:a.seed,index:a.index,x:a.x,z:a.z,yaw:a.yaw,walked:a.walked===true,quick:a.quick===true}
    }
    const pins=raw.newPins?.[k]
    if(Array.isArray(pins))p.newPins[k]=badges(p.history).filter(b=>b.unlocked&&pins.includes(b.id)&&(b.id!=='first'||p.count===1)).map(b=>b.id)
  }
  for(let i=0;i<stages.length;i++){
    const score=raw.scores?.[i]
    if(integer(score)&&score<=3)p.scores[i]=score
    const slot=raw.puzzles?.[i]
    if(!slot)continue
    try{
      if(slot.index!==i)throw Error()
      p.puzzles[i]=restorePuzzle(slot)
    }catch{damaged.push('puzzle')}
  }
  if(p.story?.phase==='unload'&&['intro','promise'].includes(raw.opening))p.opening=raw.opening
  p.family=familyRecord(p,raw.family)
  return {profile:p,damaged}
}
