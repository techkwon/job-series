import {lanes,spot,requestHelp,loadBox,loadOrder} from './shift.js'
import {verifyRecord} from './save.js'

const small={kind:'plain',w:1},wide={kind:'plain',w:2}
const heavy={kind:'heavy',w:1},pair={kind:'heavy',w:2}
const glass={kind:'fragile',w:1},frame={kind:'fragile',w:2}

// 먼저 실린 짐은 [왼쪽 열, 짐] 순서로 앉힌다. 높이는 일반 상차와 똑같이 계산한다.
function stage(title,brief,par,base,boxes){return {title,brief,par,base,boxes}}
const plans=[
  stage('첫 번째 받침','두 칸짜리 짐은 나란한 두 열의 높이가 같아야 해요.',3,
    [],[small,small,wide,glass]),
  stage('유리병 두 상자','깨지는 두 상자 위는 비워 둬요. 먼저 실린 짐도 받침이 돼요.',3,
    [[3,small]],[glass,glass,wide,small]),
  stage('준호와 나란히','함께 들 짐이 들어갈 바닥 두 칸을 이어서 남겨요.',3,
    [],[small,pair,glass,wide,small]),
  stage('가운데 기둥','2열에 먼저 실린 짐이 있어요. 그 옆을 채워 긴 받침을 만들어요.',2,
    [[1,small]],[wide,heavy,wide,frame]),
  stage('비워 둔 자리','3열에는 더 얹지 못해요. 양쪽의 남은 폭을 살펴봐요.',2,
    [[2,glass]],[wide,pair,glass,small,small]),
  stage('양끝에서 시작','가운데 바닥은 딱 두 칸이에요. 어떤 짐이 바닥에만 놓일까요?',2,
    [[0,small],[3,small]],[frame,pair,small,wide]),
  stage('두 번의 손맞춤','가운데 긴 상자 양옆에 준호와 함께 들 짐을 하나씩 실어요.',2,
    [[1,wide]],[heavy,small,heavy,wide,frame,glass]),
  stage('낮은 천장','2열은 두 단에서 끝나요. 세 단까지 쓸 수 있는 자리를 찾아요.',2,
    [[0,wide],[1,glass]],[wide,pair,frame,small]),
  stage('마지막 빈칸','4열의 맨 위만 비워 둬요. 폭이 다른 무거운 짐 두 개가 있어요.',1,
    [[3,small],[3,glass]],[wide,heavy,frame,pair,small,glass]),
  stage('계단을 고르게','먼저 실린 짐의 높이가 제각각이에요. 긴 상자가 걸칠 두 열을 맞춰요.',1,
    [[0,small],[1,wide],[0,small]],[frame,heavy,wide,small,glass]),
  stage('빈 트럭 한 대','열두 칸을 다 써요. 깨지는 짐 세 개가 차지할 폭부터 세어 봐요.',1,
    [],[wide,frame,pair,glass,wide,heavy,small,glass]),
  stage('마지막 두 액자','먼저 실린 두 단 옆을 채우고, 맨 위에 긴 액자 두 개를 나란히 실어요.',0,
    [[1,small],[1,small]],[frame,pair,small,wide,heavy,frame])
]
export const stages=plans.map(({title,brief,par})=>({title,brief,par}))
function check(ok){
  if(!ok)throw Error('상차 도전 기록을 확인할 수 없습니다.')
}

export function puzzle(index){
  check(Number.isInteger(index)&&index>=0&&index<plans.length)
  const {title,brief,base,boxes}=plans[index],lane=index%lanes.length
  let id=600+index*10
  const parcel=shape=>({...shape,id:++id,lane,fault:null})
  const stack=[]
  for(const [x,shape] of base){
    const move=spot(stack,parcel(shape),x)
    check(!move.why)
    stack.push(move)
  }
  const queue=boxes.map(parcel)
  return {
    challenge:true,index,stage:1,free:false,phase:'load',
    story:{name:title,place:lanes[lane].name+' 물류센터',lane,order:[],intro:brief,mail:''},
    stack,fixedCount:stack.length,shipment:[...stack.map(p=>p.box),...queue],queue,selected:loadOrder({stack,queue}).first,
    hints:0,undos:0,loadMistakes:0,helped:[],fixed:[],rested:0,
    inbound:[],reserve:[],unloadOrder:[],picked:[],packed:false,padding:false,checked:[],
    scanIndex:0,mistakes:0,streak:0,best:0,wet:false,jam:-1
  }
}

export function stars(s){
  if(!s?.challenge||!['dispatch','review'].includes(s.phase)||s.queue.length||s.stack.length!==s.shipment.length)return 0
  return 1+Number(s.hints===0)+Number(s.loadMistakes+s.undos<=stages[s.index].par)
}

// 먼저 실린 짐은 새로 생성하고, 추가로 올린 짐만 플레이 순서대로 재현한다.
export function restorePuzzle(raw){
  const s=puzzle(raw?.index)
  for(const k of ['hints','undos','loadMistakes']){
    check(Number.isSafeInteger(raw[k])&&raw[k]>=0)
    s[k]=raw[k]
  }
  for(const k of ['stack','queue','helped'])check(Array.isArray(raw[k])&&raw[k].length<=s.shipment.length)
  for(const key of raw.helped){
    const b=s.queue.find(q=>'load'+q.id===key)
    check(b)
    s.selected=b.id
    check(requestHelp(s)==='weight')
  }
  for(const p of raw.stack.slice(s.fixedCount)){
    s.selected=p.box.id
    check(loadBox(s,p.x)?.box)
  }
  // 되돌린 짐은 대기열 맨 앞으로 오고, 이미 요청한 도움은 유지된다.
  check(s.queue.length===raw.queue.length)
  const left=new Map(s.queue.map(b=>[b.id,b]))
  s.queue=raw.queue.map(b=>{
    const item=left.get(b.id)
    check(left.delete(b.id))
    return item
  })
  if(s.phase==='load'){
    check(s.queue.some(b=>b.id===raw.selected))
    s.selected=raw.selected
  }else if(raw.phase==='review')s.phase='review'
  verifyRecord(raw,s)
  return s
}
