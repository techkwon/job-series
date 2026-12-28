import {create,status,act,hint} from './special.js'

// 손님과 메뉴는 문제 번호에서 생성한다. 게임 저장에는 이름·라벨·좌표 대신 선택한 순서만 남긴다.
function refresh(g){
  const card=status(g.special)
  g.jobs=[{...card,id:'puzzle',items:card.finished?[]:card.items.map(i=>({...i,to:'?'}))}]
  return g
}
const valid=(n,max)=>Number.isSafeInteger(n)&&n>=0&&n<=max
function check(value){if(!value)throw Error('특별 근무 기록이 바뀌었어요.')}
export function newPuzzle(level,roll){
  check(valid(level,2)&&valid(roll,999999)&&roll>=100000)
  return refresh({level,roll,special:create(roll,level),phase:'work',index:0,past:[],done:[],
    chain:0,best:0,faults:0,helps:0,tip:null,day:0})
}
export function advise(g){
  g.tip=hint(g.special)
  return g.tip
}
export function planMove(g,id,target){
  const card=g.jobs[0]
  if(card.finished||!card.items.some(x=>x.id===id)||!card.targets.some(x=>x.id===target))return null
  const next=structuredClone(g.special)
  const result=act(next,id,target)
  if(!result.ok){
    g.faults=Math.min(g.faults+1,10000);g.chain=0
    return {ok:false,error:result.message,move:null}
  }
  return {ok:true,error:'',move:{id,target,next,message:result.message}}
}
export function commitMove(g,move){
  g.past.push({id:move.id,target:move.target})
  g.special=move.next
  g.best=Math.max(++g.chain,g.best)
  g.tip=null
  refresh(g)
}
export function puzzleSave(g){
  const {level,roll,past,faults,chain,best,helps}=g
  return {level,roll,past,faults,chain,best,helps}
}
export function replayPuzzle(raw){
  check(raw&&Array.isArray(raw.past)&&raw.past.length<=96&&valid(raw.helps,10000)&&valid(raw.faults,10000))
  const g=newPuzzle(raw.level,raw.roll)
  for(const entry of raw.past){
    const action=planMove(g,entry?.id,entry?.target)
    check(action?.ok)
    commitMove(g,action.move)
  }
  check(valid(raw.best,g.past.length)&&valid(raw.chain,raw.best))
  const {best,chain,helps,faults}=raw
  return Object.assign(g,{best,chain,helps,faults})
}
export function stepBack(g){
  if(!g.past.length||g.jobs[0].finished)return
  const raw=puzzleSave(g)
  raw.past=raw.past.slice(0,-1)
  raw.best=Math.min(raw.best,raw.past.length)
  raw.chain=0
  Object.assign(g,replayPuzzle(raw))
}
export function medal(g){return g.faults===0?3:g.faults<=2?2:1}
export function recordPuzzle(p,g){
  if(!g.special||!g.jobs[0].finished||g.paid)return false
  g.paid=true
  p.solved++
  p.marks[g.level]=Math.max(p.marks[g.level],medal(g))
  p.longest=Math.max(p.longest,g.best)
  p.puzzle=null
  return true
}
