import {settleBasket,shelfCount} from './market.js'
import {SHIFTS,GOODS,total,scan,pay,pendingEvent,quickReward,POINTS,markMistake} from './game.js'

// 같은 상품도 실제 포장 하나마다 계산대 위의 자리가 다르다.
export function readBarcode(s,index){
  if((s.market&&!s.ready)||s.served>=(s.market?.people.length??SHIFTS[s.shift].orders) || !Number.isInteger(index) ||
    !s.order.items[index] || s.read.has(index))return false
  if(!scan(s,s.order.items[index]))return false
  s.read.add(index)
  if(s.mode==='story'&&s.duty?.wrapAt===s.served&&!s.sortedBag&&!s.order.promo&&s.read.size===s.order.items.length&&!s.extra){
    s.bagging=packingRequest(s)
  }
  return true
}

export const BAG_NAMES={paperbag:'종이봉투',coolbag:'보냉 가방',smallbag:'작은 봉투',now:'바로 전달'}
const drinks=['milk','water','juice']
function packingRequest(s){
  const items=s.scanned
  const cold=items.filter(id=>drinks.includes(id))
  const drink=!!cold.length&&cold.length<items.length&&s.day%8===5
  const bread=!drink&&items.includes('bread')
  const picked=s.order.items[(Math.floor(s.day/4)+s.served)%items.length]
  const kind=drink?'drink':bread?'bread':'now'
  const target=drink?'coolbag':bread?'smallbag':'now'
  const special=drink?cold:bread?['bread']:[picked]
  const item=GOODS[picked].name
  const request=drink?'음료만 보냉 가방에 부탁해요.':bread?'크림빵만 작은 봉투에 따로 주세요.':item+'만 바로 건네주세요.'
  const thanks=drink?'간식이 젖지 않겠어요. 고마워요!':bread?'빵이 안 눌리게 챙겨 주셨네요!':'봉투를 풀지 않아도 되겠네요. 고마워요!'
  const reason=drink?'음료가 차가워서 간식이 젖더라고요.':bread?'큰 봉투에 넣으면 빵이 눌리더라고요.':
    item+'만 먼저 꺼내 쓸게요.'
  const targets=s.day%3===1?[target,'paperbag']:['paperbag',target]
  return {kind,request,thanks,reason,targets,served:s.served,next:0,
    items:items.map(sku=>({sku,dest:special.includes(sku)?target:'paperbag'}))}
}

// 포장은 이미 읽은 물건의 위치만 바꾼다. 판매와 매대의 수량은 다시 계산하지 않는다.
export function putInBag(s,index,dest){
  const bag=s.bagging
  if(!bag||!s.ready||bag.served!==s.served||index!==bag.next||!bag.targets.includes(dest))return false
  if(bag.items[index].dest!==dest){
    if(!s.mistakes.bag)markMistake(s,'bag')
    return false
  }
  if(++bag.next===bag.items.length){
    s.sortedBag=bag
    s.bagging=null
    s.score+=POINTS.bag
  }
  return true
}
export function tenderType(s){
  return (s.shift+s.served)%2===0 ? 'cash':'card'
}

export function registerPayment(s,kind,change){
  if(s.bagging||kind!==tenderType(s)||s.read.size!==s.order.items.length||['payment','promo'].includes(pendingEvent(s)))return false
  if(s.market&&(!s.ready||s.extra||s.market.people[s.served]?.phase!=='counter'))return false
  const ticket=receipt(s)
  const rechecked=kind==='cash'&&s.cashFixes.includes(s.served)
  const bonus=quickReward(s)
  if(!pay(s,kind,change))return false
  if(bonus){s.quick++;s.score+=bonus;ticket.bonus=bonus}
  if(rechecked)ticket.checkedChange=change
  if(s.market)settleBasket(s,s.served-1,ticket)
  s.receipts.push(ticket)
  s.read.clear()
  return true
}

export function extraRequest(s,sku){
  if(s.market&&(!s.ready||sku!==s.extra))return false
  if((!s.shift&&!s.extra)||!GOODS[sku]||s.order.extra||s.read.size!==1||s.order.items.length>3)return false
  s.order.items.push(sku)
  s.order.extra=true
  if(s.market)s.extra=null
  if(total(s.order)>s.order.tender)s.order.tender=10000
  return true
}

export function shuffle(values,rng=Math.random){
  const result=values.slice()
  for(let i=result.length-1;i>0;i--){
    const j=Math.floor(rng()*(i+1))
    const tmp=result[i]
    result[i]=result[j]
    result[j]=tmp
  }
  return result
}

export function personasFor(shift,rng=Math.random,orders=12){
  const cast=shuffle([0,1,2,3,4,5],rng)
  if(!shift){
    cast.splice(cast.indexOf(0),1)
    cast.unshift(0)
  }
  return Array.from({length:orders},(_,i)=>cast[i%cast.length])
}

export function remaining(load,sku){
  return load.slots.filter(id=>id===sku).length-load.packed.filter(id=>id===sku).length
}

export function pack(load,sku){
  if(load.phase!=='packing'||sku!==load.sku||load.slots.some(id=>id!==sku)||remaining(load,sku)<1)return false
  const row=load.market.stock[sku]
  if(!row.back.length)return false
  load.units.push(row.back.shift())
  load.market.revision++
  load.packed.push(sku)
  if(load.packed.length===load.slots.length)load.phase='ready'
  return true
}

export function lift(load){
  if(load.phase!=='ready')return false
  load.phase='carrying'
  return true
}

export function arrive(load){
  if(load.phase!=='carrying')return false
  load.phase='shelving'
  return true
}

export function place(load,index,slot){
  if(load.phase!=='shelving'||!Number.isInteger(index)||!Number.isInteger(slot)||
    !load.packed[index]||load.filled[slot]||load.packed[index]!==load.sku||load.slots[slot]!==load.sku)return false
  const row=load.market.stock[load.sku],gap=load.gaps[slot]
  if(row.cells[gap]!==null||!load.units[index])return false
  // 상자 발행 뒤에도 손님이 집어 갈 수 있다. 첫 진열이 성공한 순간의 매대를 기준으로 삼는다.
  if(!load.filled.length)load.firstCount=shelfCount(row)
  row.cells[gap]=load.units[index]
  load.units[index]=null
  row.filled++
  load.market.replenished++
  load.market.revision++
  load.filled[slot]=load.packed[index]
  load.packed[index]=null
  if(load.packed.every(id=>!id)){
    load.phase='done'
    load.market.restocks++
  }
  return true
}

// 첫 포장은 직접 대조한다. 이후에도 처음 발행된 납품서의 같은 품목·빈칸만 허용한다.
export function bundleSteps(load){
  if(!['packing','shelving'].includes(load.phase)||!load.packed.length||
    load.slots.some(id=>id!==load.sku)||load.packed.some(id=>id&&id!==load.sku))return []
  const row=load.market.stock[load.sku]
  const packing=load.phase==='packing'
  if(!packing&&!load.filled.some(Boolean))return []
  const slots=load.gaps.flatMap((_,i)=>load.filled[i]?[]:[i])
  if(slots.length!==new Set(slots.map(i=>load.gaps[i])).size||slots.some(i=>row.cells[load.gaps[i]]!==null))return []
  if(packing){
    const left=load.slots.length-load.packed.length
    if(left<1||left>row.back.length||load.packed.some(id=>!id))return []
    return Array.from({length:left},(_,i)=>({index:load.packed.length+i,slot:-1}))
  }
  const indices=load.packed.flatMap((sku,i)=>sku?[i]:[])
  if(indices.length!==slots.length||indices.some(i=>!load.units[i]))return []
  return indices.map((index,i)=>({index,slot:slots[i]}))
}

export function fillBundle(load){
  const steps=bundleSteps(load)
  for(const {index,slot} of steps){
    // 한 묶음 전체를 먼저 확인했으며 같은 프레임에서 한 개씩 옮기는 규칙을 그대로 쓴다.
    if(slot<0)pack(load,load.sku)
    else place(load,index,slot)
  }
  return steps
}

// 이 가상 점포에서 증정품 보관을 허용하는 행사는 두 가지다.
export function giftPolicy(order){
  if(!order.promo)return null
  return ['snack','juice'].includes(order.promo)?'choice':'now'
}

export function chooseGift(s,choice){
  if(s.read.size!==s.order.items.length||giftPolicy(s.order)!=='choice'||
    !['now','later'].includes(choice))return false
  s.order.gift=choice
  return true
}

export function receipt(s){
  const packed=s.scanned.slice()
  const reserved=s.order.gift==='later'?s.order.promo:null
  if(reserved)packed.splice(packed.lastIndexOf(reserved),1)
  return {packed,reserved,paid:total(s.order),kind:tenderType(s),promo:s.order.promo}
}

export function requestParcel(s,rng=Math.random){
  if(s.shift!==2||s.served!==1||s.read.size!==2||s.claim)return false
  const labels=shuffle(['R31','R13','R33'],rng)
  s.claim={labels,token:labels[Math.floor(rng()*labels.length)],done:false}
  return true
}
export function collectParcel(s,code){
  if(!s.claim||s.claim.done||s.claim.token!==code)return false
  s.claim.done=true
  return true
}
