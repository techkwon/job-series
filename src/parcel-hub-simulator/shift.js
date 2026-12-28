export const lanes=[
  {code:'A',name:'강변',color:'#007e71'},
  {code:'B',name:'달빛',color:'#345eb3'},
  {code:'C',name:'노을',color:'#be4724'}
]
export const products=[
  {name:'그림책',size:1,color:'#467f9a'},
  {name:'머그컵',size:1,color:'#c47e46',fragile:true},
  {name:'농구공',size:2,color:'#df722a'},
  {name:'우비',size:1,color:'#efb72e'},
  {name:'곰 인형',size:1,color:'#bc7747'},
  {name:'라디오',size:2,color:'#008879',fragile:true}
]
export const stories=[
  {name:'첫차에 실을 책',place:'강변 작은도서관',lane:0,order:[0],intro:'내일 아침, 도서관 낭독 모임에서 새 그림책을 기다린대요. 첫차에 자리를 하나 남겨 둡시다.',mail:'문을 열자마자 독서 모임 진행자가 물었어요. “다음 권 왔나요?” 오늘은 “아직요” 대신 “여기요!” 하고 책을 건넸어요.'},
  {name:'비 오기 전에',place:'달빛 돌봄교실',lane:1,order:[3,3],intro:'쌍둥이 선생님께 보낼 우비 두 벌이에요. 같은 물건이라도 수량까지 맞아야 둘 다 입을 수 있어요.',mail:'쌍둥이 동생과 나란히 노란 우비를 입고 등원 지도를 나갔어요. 비가 쏟아져도 둘 다 보송했답니다.'},
  {name:'한 팀이 되는 밤',place:'노을 체육관',lane:2,order:[2,3],intro:'오늘은 큰 상자가 많아요. 혼자 들기 어려운 건 같이 옮겨요. 나도 무거운 건 민재 씨를 부를게요.',mail:'낡은 공이 자꾸 바람이 빠져서 연습을 못 했거든요. 아침 훈련에 새 공으로 첫 골을 넣었어요!'},
  {name:'깨지기 쉬운 마음',place:'강변 꽃집',lane:0,order:[1,4],intro:'컵이랑 곰 인형이 한 주문이에요. 상자 안에서 컵이 흔들리지 않게 완충재를 챙겨요.',mail:'작은 가게를 연 언니가 곰 인형을 계산대에 놓고 새 컵에 첫 커피를 따랐어요. 흠집 하나 없이 왔어요.'},
  {name:'새벽의 라디오',place:'달빛 수선집',lane:1,order:[5,0,1],intro:'마지막 근무네. 수선집에 보낼 라디오가 있대요. 새벽에 혼자 일하시는 분이 기다리고 있어요.',mail:'새벽 다섯 시에 문을 열면 골목에 나 혼자였어요. 오늘은 이 작은 라디오에서 누가 먼저 좋은 아침이라고 인사해 줬네요.'}
]
export const kinds={plain:'일반',heavy:'함께 들기',fragile:'위에 짐 금지'}
export const codes=['가-01','가-02','가-03','나-01','나-02','나-03']
export const money=n=>n.toLocaleString('ko-KR')+'원'
export const routeName=i=>lanes[i].code+' '+lanes[i].name
export const rackName=i=>codes[i]+' '+products[i].name
export const width=4,height=3
export const empty=()=>[0,0,0,0]
export const salt=()=>Math.floor(Math.random()*4294967296)
function random(seed){
  let n=seed
  return limit=>{
    n=(Math.imul(n,1664525)+1013904223)>>>0
    return Math.floor((n/4294967296)*limit)
  }
}
function mix(arr,roll){
  const copy=[...arr]
  for(let i=copy.length-1;i>0;i--){
    const j=roll(i+1)
    ;[copy[i],copy[j]]=[copy[j],copy[i]]
  }
  return copy
}
export const types={
  weight:['둘이 드는 짐','동료와 양쪽을 잡고 신호를 맞춰요.','동료 호출','둘이 양쪽에서 받쳐요.'],
  label:['흐릿한 송장','바코드가 번져 목적지가 안 보여요.','번호로 재발행','새 송장으로 행선지를 확인해요.'],
  tape:['벌어진 포장','테이프가 들떠 상자 안이 보여요.','검수대에 인계','검수팀이 테이프로 보강했어요.'],
  jam:['센서 이상','이송 장치가 갑자기 멈췄어요.','밖에서 점검 요청','담당자가 확인한 뒤 다시 가동해요.'],
  water:['도크 바닥 물기','카트가 다가와요. 젖은 길에서 무엇을 먼저 할까요?','차단 후 정리 요청','통로를 막고 바닥을 확인했어요. 이제 통행해도 돼요.'],
  mismatch:['행선지 불일치','손으로 쓴 표시와 전산 조회가 달라요.','검수팀과 대조','검수팀이 표지를 바로잡았어요.'],
  rest:['교대 시간','먼저 교대하고 쉬어요. 짐은 그대로 있어요.','교대하고 쉬기','물을 마시고 돌아왔어요.']
}
export const cases={
  water:[
    ['표지만 세우고 통과','표지 옆으로 카트가 밀렸어요. 먼저 통행을 막고 정리를 요청해요.'],
    ['정리 요청 후 대기','정리하는 분이 오기 전에도 카트가 들어와요. 먼저 길을 막아요.']
  ],
  jam:[
    ['속도 낮춰 재가동','느리게 움직여도 원인이 남아 있어요. 구역 밖에서 점검을 요청해요.'],
    ['다음 교대에 보고','다음 조가 멈춘 이유를 몰라요. 지금 작업을 멈추고 담당자를 불러요.']
  ],
  label:[
    ['앞 상자와 같은 곳','같이 온 짐도 목적지는 달라요. 상자 번호를 대조해 송장을 다시 받아요.'],
    ['읽히는 주소로 분류','가려진 한 글자로 동네가 달라져요. 상자 번호부터 확인해요.']
  ],
  mismatch:[
    ['손글씨로 변경','언제 적힌 표시인지 몰라요. 검수팀에 두 표기를 함께 보여 줘요.'],
    ['전산 기록만 따르기','다른 상자의 표지가 붙었을 수도 있어요. 송장 번호와 실물을 대조해요.']
  ],
  tape:[
    ['접착면을 눌러 이동','틈이 다시 벌어져 내용물이 쏟아질 수 있어요. 검수대에 넘겨요.'],
    ['도착지에 보강 요청','도착 전에도 짐은 움직여요. 여기서 먼저 포장 상태를 확인받아요.']
  ]
}

// 같은 사건을 다시 열어도 선택 순서가 바뀌지 않는다.
export function responses(s){
  const event=task(s)
  if(!cases[event])return []
  const options=[[types[event][2],''],...cases[event]].map(([label,reason],code)=>({label,reason,code}))
  const cut=(s.seed+s.scanIndex+s.index+event.length)%options.length
  return options.slice(cut).concat(options.slice(0,cut))
}
export function responseNote(s,event){
  const code=s.reviewReasons?.[event]||1
  return cases[event][code-1][1]
}
export function answerIncident(s,id){
  const answer=responses(s)[id]
  if(!answer||!Number.isInteger(id))return false
  if(answer.reason){
    const event=task(s)
    s.reviewed??=[]
    s.reviewReasons??={}
    if(!s.reviewed.includes(event))s.reviewed.push(event)
    s.reviewReasons[event]=answer.code
    return false
  }
  return !!requestHelp(s)
}

// 각 열의 높이와 위에 짐을 놓을 수 없는 열을 따로 기록한다.
export function shelf(stack){
  const rows=empty(),closed=empty()
  for(const {box,x,y} of stack)for(let i=x;i<x+box.w;i++){
    rows[i]=y+1
    if(box.kind==='fragile')closed[i]=1
  }
  return {rows,closed}
}
export const loadRules={
  edge:'두 칸짜리 짐은 1~3열에서 시작해요.',
  heavy:'함께 드는 짐은 빈 바닥에 먼저 놓아요.',
  fragile:'깨지는 물건 위에는 다른 짐을 얹지 않아요.',
  level:'긴 짐은 양쪽 받침 높이를 맞춰요.',
  height:'세 단을 다 채웠다면 다른 열을 골라요.',
  space:'남은 짐의 폭까지 보고 자리를 남겨요.'
}
export function spot(stack,box,x){
  if(!Number.isInteger(x)||x<0||x+box.w>width)return {rule:'edge',why:'상자가 밖으로 나가요. 왼쪽으로 한 칸 옮겨요.'}
  const {rows,closed}=shelf(stack),y=rows[x]
  if(box.kind==='heavy'&&y)return {rule:'heavy',why:'함께 드는 짐은 맨 아래 빈칸에 놓아요.'}
  for(let i=x;i<x+box.w;i++){
    if(closed[i])return {rule:'fragile',why:'깨지는 물건 위는 비워 두어요.'}
    if(rows[i]!==y)return {rule:'level',why:'바닥 높이가 같은 두 칸이 필요해요.'}
    if(rows[i]>=height)return {rule:'height',why:'이 칸은 이미 가득 찼어요.'}
  }
  return {x,y,box}
}

// 폭이 넓은 짐과 바닥 전용 짐을 먼저 검사해 남은 짐까지 실리는 배치를 찾는다.
export function solve(stack,remaining,fullLayers=0){
  const seen=new Set()
  function search(pile,left){
    if(!left.length&&!fullLayers)return []
    const {rows,closed}=shelf(pile)
    if(fullLayers){
      if(rows.some((y,i)=>y<fullLayers&&closed[i]))return null
      const needed=rows.reduce((n,y)=>n+Math.max(0,fullLayers-y),0)
      if(needed>left.reduce((n,b)=>n+b.w,0))return null
    }
    if(!left.length)return []
    const key=rows.join('')+'-'+closed.join('')+'-'+left.map(p=>p.id).join(',')
    if(seen.has(key))return null
    seen.add(key)
    const tried=new Set()
    for(const b of left){
      const tag=b.w+b.kind
      if(tried.has(tag))continue
      tried.add(tag)
      const columns=[0,1,2,3].slice(0,width-b.w+1)
      if(fullLayers)columns.sort((a,b)=>rows[a]-rows[b])
      for(const x of columns){
        const move=spot(pile,b,x)
        if(move.why)continue
        const rest=search([...pile,move],left.filter(a=>a!==b))
        if(rest)return [move,...rest]
      }
    }
    return null
  }
  const rank=b=>(b.kind==='heavy'?0:b.kind==='plain'?1:2)*4-b.w
  return search(stack,[...remaining].sort((a,b)=>rank(a)-rank(b)))
}
export function placement(s,b,x){
  const move=spot(s.stack,b,x)
  if(move.why)return move
  if(!solve([...s.stack,move],s.queue.filter(o=>o!==b)))return {rule:'space',why:'나머지 짐이 들어갈 자리가 부족해져요. 다른 칸을 골라요.'}
  return move
}

// 자유 근무에서 폭이 맞는 짐에만 두 단을 온전히 채우는 선택 목표를 붙인다.
// 이전 배치도 같은 방식으로 읽는다. 새 저장 필드나 보상 규칙은 필요 없다.
const offered=new WeakMap()
export function levelGoal(s){
  if(!s.free||s.shipment.length<7)return null
  if(!offered.has(s.shipment))offered.set(s.shipment,!!solve([],s.shipment,2))
  if(!offered.get(s.shipment))return null
  const {rows}=shelf(s.stack)
  const layers=[0,1,2].map(level=>rows.filter(y=>y>level).length)
  const count=layers[0]+layers[1],complete=count===8
  const reachable=complete||!!solve(s.stack,s.queue,2)
  return {layers,count,complete,reachable}
}
export function testLevel(s,id,x){
  if(s.phase!=='load'||task(s)==='rest'||!levelGoal(s))return null
  const box=s.queue.find(b=>b.id===id)
  if(!box)return null
  const move=placement(s,box,x)
  if(move.why)return {...move,keepsGoal:false}
  const keepsGoal=!!solve([...s.stack,move],s.queue.filter(b=>b!==box),2)
  return {...move,keepsGoal}
}

export function inboundLayouts(stage,free,edition){
  const source=[
    [[0,0,2],[2,0,1],[0,1,1]],
    [[0,0,1],[1,0,1],[2,0,2],[1,1,1]],
    [[0,0,2],[2,0,2],[0,1,1],[1,1,1],[2,1,1]],
    [[0,0,1],[1,0,2],[3,0,1],[0,1,1],[1,1,2],[3,1,1]],
    [[0,0,2],[2,0,1],[3,0,1],[0,1,2],[2,1,2],[2,2,1]]
  ][stage]
  if(free&&stage>=2&&edition>=2){
    // 실을 수 있는 상자들의 바닥 폭을 먼저 정하고, 받침이 있는 자리만 채운다.
    return [
      source,
      [[0,0,2],[2,0,2],[0,1,2],[2,1,1],[3,1,1],[1,2,2]],
      [[1,0,2],[0,0,1],[3,0,1],[0,1,1],[1,1,2],[0,2,1],[1,2,1]],
      [[0,0,1],[1,0,2],[3,0,1],[0,1,2],[2,1,2],[0,2,1],[2,2,1]],
      [[0,0,2],[2,0,1],[3,0,1],[2,1,2],[0,1,2],[0,2,2]]
    ]
  }
  return [source]
}

// 주문과 직접 분류한 짐은 그대로 두고, 출발 전 다른 조에서 받을 일반 짐의 묶음만 바꾼다.
export function fitShipment(shipment,ownCount){
  if(solve([],shipment))return shipment
  const fixed=shipment.slice(0,ownCount),last=fixed[fixed.length-1]
  const slots=shipment.slice(ownCount).reduce((n,box)=>n+box.w,0)
  // 모든 입고 판형에서 일반 짐을 한 칸씩 받을 때 주문과 총 폭이 보존되는지 test/loads.mjs로 검사한다.
  return fixed.concat(Array.from({length:slots},(_,i)=>({id:last.id+i+1,w:1,kind:'plain',lane:last.lane,fault:null})))
}

export function newShift(index,free=false,seed=salt(),edition=2){
  const roll=random(seed)
  const stage=free?Math.min(index+1,4):index
  const story=free?{name:'자유 근무 '+(index+1)+'회',place:['강변 공부방','달빛 문구점','노을 문화관'][index%3],lane:index%3,order:Array.from({length:1+roll(3)},()=>roll(6)),mail:'주문한 물건이 제자리를 찾았어요. 다음 교대에도 잘 부탁드려요!'}:stories[index]
  let first=100+index%80*10
  const inbound=[],unloadOrder=[],order=story.order
  const patterns=inboundLayouts(stage,free,edition)
  const source=patterns.length===1?patterns[0]:patterns[roll(patterns.length)]
  const mirror=!!roll(2)
  const issue=mix(['label','tape','mismatch'],roll)
  if(edition>=2&&!free&&stage>1){
    const required=['label','tape','mismatch'][stage-2]
    issue.splice(issue.indexOf(required),1)
    issue.unshift(required)
  }
  for(const [i,[pos,y,w]] of source.entries()){
    const x=mirror?4-pos-w:pos
    const lane=(story.lane+i)%3
    const kind=i===0?'heavy':i===source.length-1?'fragile':'plain'
    const fault=i===1?issue[0]:stage>1&&i===2?issue[1]:null
    inbound.push({x,y,box:{id:++first,w,kind,lane,fault}})
  }
  const orderBox={id:++first,w:order.reduce((a,i)=>a+products[i].size,0)>2?2:1,kind:order.some(i=>products[i].fragile)?'fragile':'plain',lane:story.lane,star:true}
  let shipment=[...inbound.map(p=>p.box).filter(p=>p.lane===story.lane),orderBox]
  const ownCount=shipment.length
  const target=[6,7,8,9,10][stage]
  let space=target-shipment.reduce((sum,b)=>sum+b.w,0)
  // 직접 분류한 짐은 보존한다. 다른 조가 보낼 묶음은 나머지도 실리는 폭 안에서 정한다.
  while(space>0){
    const parcel={id:++first,w:space>=2&&roll(2)?2:1,kind:'plain',lane:story.lane,fault:null}
    if(edition>=2&&parcel.w===2){
      const singles=Array.from({length:space-2},(_,i)=>({...parcel,id:first+1+i,w:1}))
      if(!solve([],[...shipment,parcel,...singles]))parcel.w=1
    }
    shipment.push(parcel)
    space-=parcel.w
  }
  shipment=fitShipment(shipment,ownCount)
  first=shipment[shipment.length-1].id
  const reserve=[]
  if(edition>=2&&(free?roll(3)===1:index===2)){
    reserve.push({x:1,y:0,box:{id:++first,w:2,kind:'heavy',lane:(story.lane+1)%3,fault:null,rice:true}})
  }
  return {index,free,seed,edition,story,stage,phase:'unload',inbound,reserve,unloadOrder,orderBox,shipment,queue:[],stack:[],picked:[],packed:false,
    padding:false,scanIndex:0,checked:[],fixed:[],helped:[],rested:0,mistakes:0,loadMistakes:0,streak:0,best:0,
    wet:stage>0&&(roll(3)===0||stage===3),jam:stage>0?1+roll(source.length-1):-1,
    selected:null}
}
export function accessible(s,p){
  return !s.inbound.some(q=>q.y>p.y&&p.x<q.x+q.box.w&&q.x<p.x+p.box.w)
}
export function boxAtColumn(s,x){
  return s.inbound.find(p=>x>=p.x&&x<p.x+p.box.w&&accessible(s,p))
}
export const currentBox=s=>s.phase==='sort'?s.unloadOrder[s.scanIndex]:s.phase==='load'?s.queue.find(b=>b.id===s.selected):s.inbound.find(p=>p.box.id===s.selected)?.box
export function task(s){
  if(s.phase==='load'&&s.stage>=2&&!s.rested&&s.stack.length===2)return 'rest'
  if(s.phase==='unload'&&s.wet&&!s.fixed.includes('water'))return 'water'
  const b=currentBox(s)
  if(b?.kind==='heavy'&&['load','unload'].includes(s.phase)&&!s.helped.includes(s.phase+b.id))return 'weight'
  if(s.phase==='sort'){
    if(s.scanIndex===s.jam&&!s.fixed.includes('jam'))return 'jam'
    if(b?.fault&&!s.fixed.includes(b.fault))return b.fault
  }
  return null
}
export function requestHelp(s){
  const event=task(s)
  if(event==='weight')s.helped.push(s.phase+s.selected)
  else if(event==='rest')s.rested++
  else if(event)s.fixed.push(event)
  return event
}
export function unload(s){
  const p=s.inbound.find(q=>q.box.id===s.selected)
  if(!p||!accessible(s,p)||task(s))return
  s.inbound.splice(s.inbound.indexOf(p),1)
  s.unloadOrder.push(p.box)
  s.selected=null
  if(!s.inbound.length){
    if(s.reserve?.length){s.inbound=s.reserve;s.reserve=[]}
    else s.phase='pick'
  }
  return p
}
export function pick(s,i){
  const order=s.story.order
  const found=order.filter(n=>n===i).length
  if(s.phase!=='pick'||s.picked.filter(n=>n===i).length>=found)return false
  s.picked.push(i)
  if(s.picked.length===order.length)s.phase='pack'
  return true
}
export function pack(s){
  if(s.phase!=='pack'||s.orderBox.kind==='fragile'&&!s.padding)return false
  s.packed=true
  s.unloadOrder.push(s.orderBox)
  s.phase='sort'
  return true
}
export function sortParcel(s,lane){
  if(s.phase!=='sort'||task(s)||!Number.isInteger(lane)||!lanes[lane])return
  const box=currentBox(s)
  if(!box)return
  if(box.lane!==lane){
    s.triedRoutes??={}
    const attempts=s.triedRoutes[box.id]??=[]
    if(!attempts.includes(lane))attempts.push(lane)
    if(s.checked.includes(box.id))s.routeRetry=true
    else{s.mistakes++;s.checked.push(box.id)}
    s.streak=0
    return false
  }
  delete s.routeRetry
  s.scanIndex++
  s.streak=s.checked.includes(box.id)?0:s.streak+1
  s.best=Math.max(s.best,s.streak)
  if(s.scanIndex===s.unloadOrder.length){
    s.phase='load'
    s.queue=[...s.shipment]
    s.selected=nextLoad(s)
  }
  return box
}
// 먼저 도착한 상자의 순서는 지킨다. 전 열이 막힌 짐에만 다음 차례를 양보한다.
// 첫 칸을 지정하지 않아 어떤 열을 채울지는 계속 근무자가 판단한다.
function nextLoad(s,waiting=null){
  const shapes=new Map()
  let first=null
  for(const box of s.queue){
    const key=box.kind+box.w
    if(!shapes.has(key)){
      let fits=false
      for(let x=0;x<=width-box.w;x++)if(!placement(s,box,x).why){fits=true;break}
      shapes.set(key,fits)
    }
    if(shapes.get(key)){
      if(!waiting)return box.id
      first??=box.id
    }else if(waiting)waiting.push(box.id)
  }
  return first
}
// 되돌린 짐이 맨 앞으로 와도, 다른 짐의 대기 여부는 해당 짐의 폭과 취급 방식으로 판단한다.
export function loadOrder(s,move=null){
  const state=move?.box?{stack:[...s.stack,move],queue:s.queue.filter(q=>q.id!==move.box.id)}:s
  const waiting=[]
  const first=nextLoad(state,waiting)
  return {first,waiting}
}
// 법칙을 먼저 떠올리고, 두 번째 요청에만 실제로 실을 수 있는 순서를 보여 준다.
export function loadAdvice(s){
  if(s.phase!=='load'||task(s)==='rest')return null
  const [move]=solve(s.stack,s.queue,levelGoal(s)?.reachable?2:0)
  if(!move)return null
  const b=move.box
  const clue=b.kind==='heavy'?'동료와 함께 들 짐을 놓을 바닥을 찾아요.':
    b.kind==='fragile'?'위를 비워 둘 수 있는 짐부터 살펴요.':
    b.w===2?'긴 일반 짐을 받칠 높이가 같은 두 칸을 찾아요.':
    s.queue.length===1?'남은 한 칸을 평평하게 받칠 곳을 찾아요.':'받침이 될 일반 짐을 찾아요.'
  return {...move,clue}
}
// 놓을 빈칸이 있는지와, 놓은 뒤 나머지 짐까지 들어가는지는 다르다.
export function queueReason(s,b){
  const fits=[0,1,2,3].slice(0,width-b.w+1).map(x=>placement(s,b,x))
  if(fits.some(m=>m.box))return null
  const why=fits.some(m=>m.rule==='space')?'을 실으면 남은 짐 자리가 모자라요.':
    b.kind==='heavy'?'을 놓을 바닥이 부족해요.':
    b.w===2?'에 맞는 같은 높이 두 칸이 없어요.':'을 더 올릴 자리가 없어요.'
  return b.id+'번'+why
}
export function loadBox(s,x){
  const b=currentBox(s)
  if(s.phase!=='load'||!b||task(s))return
  const move=placement(s,b,x)
  if(move.why){
    s.loadMistakes++
    s.loadRules??=[]
    if(!s.loadRules.includes(move.rule))s.loadRules.push(move.rule)
    return move
  }
  s.stack.push(move)
  s.queue.splice(s.queue.indexOf(b),1)
  s.selected=nextLoad(s)
  if(!s.queue.length)s.phase='dispatch'
  return move
}
// 당일 배치 명단과 집결지에 도착한 사람을 구분한다.
const teams={pair:['민재','준호'],regular:['민재','다온','준호'],family:['민재','다온','성호','준호']}
export function crewFor(s){
  if(!s.free&&!s.challenge&&s.index===4)return teams.family
  return s.index%3===2?teams.pair:teams.regular
}
export function waitingForCrew(s){
  return s.dispatchCheck===1&&s.index%3===1&&!s.regrouped
}
// 고정과 인원 확인은 별개의 행동이다. 되돌려 배치가 달라지면 처음부터 다시 확인한다.
export function departureAction(s){
  if(s?.phase!=='dispatch'||s.awarded||s.queue.length||s.stack.length!==s.shipment.length)return null
  return ['strap','headcount','dispatch'][s.dispatchCheck||0]
}
export function confirmDeparture(s,action,people=0){
  const next=departureAction(s)
  if(next==='headcount'&&action==='regroup'&&waitingForCrew(s)){
    s.regrouped=true
    return true
  }
  if(action!==next)return false
  if(action==='strap')s.dispatchCheck=1
  else if(action==='headcount'&&[2,3,4].includes(people)){
    const missing=waitingForCrew(s)
    if(missing||people!==crewFor(s).length){
      // 명단대로 답했어도 집결하지 않은 동료가 있으면 별도 회고한다.
      s.crewErrors??={}
      s.crewErrors[missing?'missing':'count']??=people
      return false
    }
    s.dispatchCheck=2
    delete s.regrouped
  }else return false
  return true
}
export function undo(s){
  if(s.awarded||!['load','dispatch'].includes(s.phase)||!s.stack.length||task(s)==='rest')return false
  delete s.dispatchCheck
  delete s.regrouped
  const {box}=s.stack.pop()
  s.queue.unshift(box);s.selected=box.id;s.phase='load'
  return true
}
export function report(s){
  const base=18500+s.stage*1100
  const bonus=s.mistakes===0?1000:0
  return {base,bonus,total:base+bonus,sorted:s.scanIndex,loaded:s.stack.length,
    decisions:s.fixed.length,reconsidered:(s.reviewed?.length||0)+Object.keys(s.crewErrors||{}).length,
    helped:s.helped.length+s.fixed.length+s.rested,mistakes:s.mistakes,best:s.best}
}

// 상차 미리보기와 실제 놓기 판정이 같은 결과를 쓰도록 한다.
const previews=new WeakMap()
export function destinationsFor(s){
  const b=currentBox(s)
  if(!b||s.phase!=='load'||task(s)==='rest')return []
  const prior=previews.get(s)
  const tail=s.stack.at(-1)
  if(prior&&prior.tail===tail&&prior.box===b&&prior.length===s.stack.length)return prior.options
  const options=Array.from({length:width},(_,i)=>placement(s,b,i))
  previews.set(s,{length:s.stack.length,tail,box:b,options})
  return options
}
