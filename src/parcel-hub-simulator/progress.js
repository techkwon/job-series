import {report,lanes,width,height,departureAction} from './shift.js'
import {seen,topics} from './handover.js'

const count=(n,limit)=>Number.isSafeInteger(n)&&n>0&&n<=limit?n:0
const known=(list,choices)=>Array.isArray(list)?choices.filter(k=>list.includes(k)):[]
const destinations=lanes.map((_,i)=>i)

// 구판에는 근무별 내역이 없다. 정산 금액으로 과거의 협업이나 실수 횟수를 추측하지 않는다.
export function historyOf(raw){
  const shifts=count(raw?.shifts,Math.floor(Number.MAX_SAFE_INTEGER/(width*height)))
  const freeShifts=count(raw?.freeShifts,shifts)
  const capacity=shifts*width*height
  const challenges=shifts?known(raw?.challenges,topics):[]
  return {
    shifts,freeShifts,
    sumSorted:count(raw?.sumSorted,capacity),
    sumLoaded:count(raw?.sumLoaded,capacity),
    sumHelped:count(raw?.sumHelped,capacity),
    perfectShifts:count(raw?.perfectShifts,shifts),
    staffed:count(raw?.staffed,shifts),
    preciseLoads:count(raw?.preciseLoads,shifts),
    padded:count(raw?.padded,shifts),
    freeLanes:known(raw?.freeLanes,destinations).slice(0,freeShifts),
    challenges,uniqueChallenges:challenges.length
  }
}

export function badges(history){
  const h=historyOf(history)
  const goal=(id,title,detail,value,target)=>({
    id,title,detail,now:Math.min(value,target),goal:target,unlocked:value>=target
  })
  return [
    goal('first','첫 출차','첫 근무를 마치고 트럭을 보내요.',h.shifts,1),
    goal('team','함께 든 무게','함께 짐 들기, 문제 해결, 휴식 교대를 합쳐 10회 기록해요.',h.sumHelped,10),
    goal('walk','내 발로 찾은 주문','직접 걸어 다니며 집품한 근무를 2회 마쳐요.',h.staffed,2),
    goal('accurate','송장을 읽는 눈','분류할 때 한 번도 행선지를 틀리지 않은 근무를 3회 마쳐요.',h.perfectShifts,3),
    goal('care','깨지지 않도록','깨지는 물건이 든 주문에 완충재를 넣어 2회 출고해요.',h.padded,2),
    goal('notes','다음 조에게','인계 수첩에 나오는 서로 다른 사례를 모두 경험해요.',h.uniqueChallenges,topics.length),
    goal('steady','받침부터 차근차근','놓을 수 없는 자리에 짐을 놓으려 한 적 없는 근무 5회. 미리보기와 되돌리기는 괜찮아요.',h.preciseLoads,5),
    goal('routes','세 동네의 이웃','자유 근무에서 강변·달빛·노을행 트럭을 각각 보내요.',h.freeLanes.length,lanes.length),
    goal('loaded','빈칸을 읽는 눈','트럭에 상자 36개를 실어 보내요. 두 칸짜리도 한 개예요.',h.sumLoaded,36),
    goal('sorted','길을 찾은 상자들','행선지에 맞게 상자 50개를 분류해요.',h.sumSorted,50)
  ]
}

// 한 근무의 완료 표시까지 같은 호출에서 확정한다. 보행 여부는 저장된 주문에 섞지 않는다.
export function recordShift(history,s,walked=s?.walked){
  if(departureAction(s)!=='dispatch'||!s.packed||s.challenge)return []
  const before=new Set(badges(history).filter(b=>b.unlocked).map(b=>b.id))
  const r=report(s)
  const h=historyOf(history)
  h.shifts++
  h.sumSorted+=r.sorted
  h.sumLoaded+=r.loaded
  h.sumHelped+=r.helped
  if(r.mistakes===0)h.perfectShifts++
  if(s.loadMistakes===0)h.preciseLoads++
  if(walked===true)h.staffed++
  if(s.padding&&s.orderBox.kind==='fragile')h.padded++
  if(s.free){
    h.freeShifts++
    h.freeLanes.push(s.story.lane)
  }
  h.challenges.push(...seen(s))
  Object.assign(history,historyOf(h))
  s.awarded=true
  return badges(history).filter(b=>b.unlocked&&!before.has(b.id)).map(b=>b.id)
}
