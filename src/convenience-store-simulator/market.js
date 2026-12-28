import {SHIFTS,orderFor,total,POINTS,markMistake,complete} from './game.js'

// 입구에서 본 왼쪽 일반 매대와 오른쪽 오픈 냉장 매대.
// 한 칸은 한 포장이다. 같은 SKU 안에서는 먼저 들어온 번호부터 판매한다.
export const BAYS={
  snack:[-1,3],bread:[-1,2],ramyeon:[-1,1],
  water:[1,4],milk:[1,3],rice:[1,2],juice:[1,1]
}
export const SKUS=Object.keys(BAYS)
export const CAPACITY=5
export const LOW=1
const firstSlots=[2,1,3,0,4]

export function shelfPosition(sku,slot){
  const [side,level]=BAYS[sku]
  return {x:side*1.65+(slot-2)*.187,y:.211+.314*level,z:.37}
}
export function counterPosition(i,length,portrait=false){
  // 한두 개는 손 닿는 앞줄로, 네 개는 판독창과 바구니 사이에 나란히.
  // 손님이 내려놓을 때와 직원이 잡을 때 같은 자리를 쓴다.
  const gap=length<=2?(portrait?.318:.36):length===3?.306:.253
  // 세로에서는 가까운 포장을 한 뼘 오른쪽에 놓아 얼굴과 건네는 손을 함께 본다.
  const scale=portrait?(length<=2?1.33:length===3?1.28:1.18):(length<=2?1.83:length===3?1.57:1.34)
  const center=portrait&&length<=2?.118:length<=2?.057:.016
  return {x:center+(i-(length-1)/2)*gap,y:.939,z:3.55-.048*(i%2)-.063*Math.max(0,length-2),scale}
}

export function openMarket(shift,plans,initial={}){
  const stock={}
  for(const sku of SKUS){
    const count=initial[sku]??CAPACITY
    const cells=Array(CAPACITY).fill(null)
    for(let i=0;i<count;i++)cells[firstSlots[i]]=i+1
    const back=Array.from({length:10},(_,i)=>count+i+1)
    stock[sku]={sku,cells,back,initial:count+back.length,taken:0,filled:0}
  }
  const people=plans.map((plan,index)=>({
    index,plan,phase:'outside',basket:[],blocked:null,handed:false,settled:false
  }))
  return {shift,stock,people,revision:0,restocks:0,replenished:0}
}

export function initialStock(shift){
  return [{milk:2},{juice:3,snack:4},{rice:2,water:4,ramyeon:4}][shift]
}
export function shelfCount(row){
  return row.cells.filter(Boolean).length
}
export function alerts(market){
  return Object.values(market.stock).filter(row=>shelfCount(row)<=LOW)
    .sort((a,b)=>shelfCount(a)-shelfCount(b)||b.taken-a.taken)
}
export function priorityStock(market){
  const waiting=market.people.find(person=>person.blocked&&shelfCount(market.stock[person.blocked])===0)
  return waiting?.blocked??alerts(market)[0]?.sku
}
export function nextProduct(market,person){
  const sku=person.plan.items[person.basket.length]
  if(!sku)return null
  const row=market.stock[sku]
  const oldest=Math.min(...row.cells.filter(Boolean))
  const slot=row.cells.indexOf(oldest)
  return {sku,slot,number:slot<0?null:oldest,from:shelfPosition(sku,slot<0?2:slot)}
}

// 선반에 도착해서 손이 닿을 때만 재고가 이동한다. 도착 전에 본 칸이 이미 비었으면 다시 고른다.
export function takeProduct(market,person,pick){
  if(person.handed||person.settled||!pick||pick.slot<0||!pick.number)return false
  const row=market.stock[pick.sku]
  if(person.plan.items[person.basket.length]!==pick.sku||row?.cells[pick.slot]!==pick.number)return false
  row.cells[pick.slot]=null
  row.taken++
  person.basket.push({sku:pick.sku,number:pick.number,slot:pick.slot})
  person.blocked=null
  market.revision++
  return true
}

// 마지막에 추가로 내미는 물건 역시 매대에서 고른 바구니 안의 물건이다.
export function handOver(s){
  const p=s.market.people[s.served]
  if(!p||p.handed||p.phase!=='unloading'||p.basket.length!==p.plan.items.length)return false
  p.handed=true
  p.phase='counter'
  const items=p.basket.map(unit=>unit.sku)
  s.extra=p.plan.extra?items.pop():null
  s.order={items,tender:p.plan.tender,promo:p.plan.promo}
  s.ready=true
  return true
}

export function settleBasket(s,index,ticket){
  const person=s.market.people[index]
  if(!person?.handed||person.settled)return false
  person.settled=true
  person.phase='paid'
  // 증정품을 나중에 받기로 했다면 실물을 다시 창고에 보관한다.
  if(ticket.reserved){
    const unit=person.basket.findLast(p=>p.sku===ticket.reserved)
    s.market.stock[unit.sku].back.push(unit.number)
    unit.returned=true
    s.market.revision++
  }
  s.ready=false
  return true
}

export function idleLoad(){
  return {phase:'idle',slots:[],packed:[],filled:[],rack:[]}
}

// 검품을 시작한 시점에 비어 있던 칸을 고정한다. 운반 중 다른 손님이 집어도 납품서가 바뀌지 않는다.
export function shipment(market,sku,amount=CAPACITY){
  if(!Number.isInteger(amount)||amount<1||amount>CAPACITY)return null
  const row=market.stock[sku]
  if(!row||!row.back.length||shelfCount(row)===CAPACITY)return null
  const gaps=row.cells.flatMap((value,k)=>value===null?[k]:[]).slice(0,Math.min(row.back.length,amount))
  const i=SKUS.indexOf(sku)
  const rack=[sku,SKUS[(i+1)%SKUS.length],SKUS[(i+3)%SKUS.length]]
  const rotate=(market.restocks+i)%3
  return {phase:'packing',sku,side:BAYS[sku][0],gaps,slots:gaps.map(()=>sku),packed:[],units:[],filled:[],
    rack:rack.slice(rotate).concat(rack.slice(0,rotate)),market}
}
export function canClose(s){
  return !s.market||(!alerts(s.market).length&&s.load.phase==='idle'&&s.market.people.every(p=>p.settled))
}
// 다음 교대의 준비 수량을 정한다. 실제로 건넨 물건만 집계해 보관한 증정품을 제외한다.
export function handoverPlan(s){
  const reserve=s.duty.reserve
  if(!reserve||s.mode!=='story'||s.handover||!complete(s)||!canClose(s)||s.pickup||s.spill||
    s.request||(s.claim&&!s.claim.done))return null
  const sold=s.receipts.flatMap(r=>r.packed)
  const rows=[...new Set(sold)].map(sku=>{
    const row=s.market.stock[sku],onHand=shelfCount(row)
    const count=sold.filter(id=>id===sku).length
    const target=Math.min(CAPACITY,count+reserve)
    const need=Math.min(row.back.length,Math.max(0,target-onHand))
    return {sku,sold:count,reserve,target,onHand,back:row.back.length,need,cells:row.cells.map(Boolean)}
  })
  return rows.sort((a,b)=>b.need-a.need||a.onHand-b.onHand||b.sold-a.sold)[0]??null
}
export function confirmHandover(s,amount){
  const plan=handoverPlan(s)
  if(!plan||!Number.isInteger(amount)||amount<0||amount>Math.min(plan.back,CAPACITY-plan.onHand))return false
  if(plan.need!==amount){
    if(!s.mistakes.handover)markMistake(s,'handover')
    return false
  }
  if(amount){
    // 납품서 수량만 확정한다. 포장은 검품하고, 매대의 빈칸에 놓아야 비로소 재고가 바뀐다.
    const load=shipment(s.market,plan.sku,amount)
    if(!load)return false
    s.load=load
    if(!s.duty.missions.includes('stock'))s.duty.missions.push('stock')
  }
  s.handover=plan
  s.score+=POINTS.handover+(s.mistakes.handover?0:POINTS.first)
  return true
}
export function basketList(p){
  return p.basket.map(unit=>unit.sku)
}

export function dailyPlans(shift,rng=Math.random){
  return Array.from({length:SHIFTS[shift].orders},(_,n)=>{
    const plan=orderFor(shift,n)
    if(shift){
      // 물건을 담는 순서와 계산대에 올리는 순서는 같다. 같은 매대부터 고른다.
      const first=rng()<.5?1:-1
      plan.items.sort((a,b)=>(BAYS[b][0]-BAYS[a][0])*first)
      if((shift===1&&n===0)||(shift===2&&[0,4].includes(n))){
        const pool=['bread','ramyeon','water','milk'].filter(sku=>!plan.items.includes(sku))
        plan.extra=true
        plan.items.push(pool[Math.floor(rng()*pool.length)])
        if(total(plan)>plan.tender)plan.tender=10000
      }
    }
    return plan
  })
}
