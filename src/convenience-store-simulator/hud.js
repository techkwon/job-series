import {profiles} from './people.js'
import {icon,portrait} from './ui.js'
import {alerts,priorityStock,shelfCount,BAYS,SKUS,CAPACITY,LOW} from './market.js'
import {GOODS,STATIONS,total,dateLabel,quickReward,promoWaiting,shiftChecks,tillInfo} from './game.js'
import {BAG_NAMES,tenderType,remaining,giftPolicy,receipt,bundleSteps} from './hands.js'

export const $=q=>document.querySelector(q)
export const money=n=>n.toLocaleString('ko-KR')+'원'
export const button=(text,action,cls='')=>'<button data-action="'+action+'" class="'+cls+'">'+text+'</button>'
export const primary=(text,action)=>button('<span>'+text.replace(/\s*→$/,'')+'</span>'+icon('right'),action,'primary')
const work=$('#work'),tasks=$('aside'),speech=$('#speech')
const taskIcon={pos:'register',stock:'shelf',warehouse:'box',clean:'broom',cold:'ice',parcel:'box',pickup:'bag',claim:'checkList',closing:'checkList'}
const badge=(pic,kind='')=>'<span class="medallion '+kind+'">'+pic+'</span>'
function note(lead,detail,progress='',art='',type=''){
  const emblem=art||icon(taskIcon[document.body.dataset.station]||'basket')
  return '<div class="note '+type+'">'+badge(emblem)+'<div class="objective"><strong>'+lead+'</strong><small>'+detail+'</small></div>'+
    (progress?'<b class="readout">'+progress+'</b>':'')+'</div>'
}
function segments(value,max){
  return '<span class="segments" aria-hidden="true">'+Array.from({length:max},(_,i)=>'<i class="'+(i<value?'fill':'')+'"></i>').join('')+'</span>'
}
function count(value,max){
  return '<span>'+value+' / '+max+'</span>'+segments(value,max)
}
const names=Object.fromEntries(profiles.map(({id,name})=>[id,name]))

let timer,tagTimer
export function countFlash(s,sku,change,result=''){
  const tag=$('#pickTag')
  clearTimeout(tagTimer)
  tag.hidden=true
  if(!sku)return
  const n=shelfCount(s.market.stock[sku])
  const completed=change>0&&s.load?.phase==='done'&&s.load.sku===sku
  const before=completed?s.load.firstCount:n-change
  const taken=completed?before+s.load.slots.length-n:0
  tag.innerHTML=portrait(sku,'mini-goods')+'<span>'+GOODS[sku].name+'　'+before+'</span>'+icon('right')+'<b>'+n+'개</b>'+
    (result?'<strong>'+(taken?'손님 '+taken+'개 · ':'')+result+'</strong>':'')
  tag.className=change>0?'filled':n<=LOW?'low':''
  tag.hidden=false
  tagTimer=setTimeout(()=>{tag.hidden=true},2400)
}
export function hint(text,kind='ok',persistent=false){
  clearTimeout(timer)
  const el=$('#toast')
  el.replaceChildren()
  if(text){
    $('#pickTag').hidden=true
    el.innerHTML=icon(kind==='retry'?'alert':kind==='scan'?'scan':'check')
    el.append(text)
  }
  el.className=kind
  if(!persistent)timer=setTimeout(()=>{el.textContent=''},kind==='retry'?3800:2450)
}
export function talk(s,text){
  const name=names[s.personas[s.served]]??'손님'
  const line=name+' '+text
  if(speech.dataset.line!==line){
    speech.dataset.line=line
    speech.innerHTML=text?'<span>'+name+'</span><b>'+text+'</b>':''
  }
  speech.hidden=!text||s.place!=='pos'||!s.count
}
let bubbleAnchor
export function bubble(p,eq){
  if(!p||!eq||!speech.textContent){speech.hidden=true;bubbleAnchor=null;return}
  const pos=eq.project(p)
  speech.hidden=!pos||pos.x<0||pos.x>innerWidth||p.z<2.08||p.x< -1.45
  if(speech.hidden){bubbleAnchor=null;return}
  const w=speech.offsetWidth,h=speech.offsetHeight
  // 숨 쉬고 고개를 끄덕이는 동작이 마우스나 손가락 아래의 대사 버튼을 밀어내지 않게 한다.
  const line=speech.dataset.line,notice=$('#toast').textContent
  if(bubbleAnchor&&bubbleAnchor.line===line&&bubbleAnchor.notice===notice&&
    bubbleAnchor.width===innerWidth&&bubbleAnchor.height===innerHeight&&bubbleAnchor.w===w&&bubbleAnchor.h===h&&
    Math.abs(pos.x-bubbleAnchor.x)<24&&Math.abs(pos.y-bubbleAnchor.y)<30)return
  const compact=innerHeight<420&&innerWidth>=530
  let left=compact?innerWidth-w-14:Math.max(12,Math.min(pos.x-w*.42,innerWidth-w-12))
  const sign=eq.masthead(),aisle=eq.aisleSign()
  if(sign&&!compact&&innerWidth>=990&&innerWidth>innerHeight)left=Math.min(left,Math.max(218,sign.x-w-10))
  const limit=sign&&innerHeight>innerWidth?sign.y-h-14:pos.y-h+10
  let top=compact?Math.max(104,innerHeight*.331):Math.max(innerHeight<520?54:innerHeight>innerWidth?116:85,Math.min(pos.y-h+10,limit))
  if(!compact&&aisle&&innerWidth>=990&&innerWidth>innerHeight&&left+w>aisle.x){
    top=Math.max(top,aisle.y+7)
    if(top+h>pos.y)left=Math.max(12,Math.min(left,pos.x-w-24))
  }
  if(innerWidth<=410&&innerWidth<innerHeight&&innerHeight<=790&&!$('#toast').textContent)left=(innerWidth-w)/2
  if(innerHeight>790&&innerWidth<innerHeight&&innerWidth<=710){
    const message=$('#toast')
    if(message.textContent){
      left=(innerWidth-w)/2
      top=Math.max(top,message.offsetTop+message.offsetHeight+6)
    }
  }
  if(!compact&&left<176&&top<(innerHeight<620?106:124)){
    speech.hidden=true
    return
  }
  bubbleAnchor={line,notice,width:innerWidth,height:innerHeight,w,h,x:pos.x,y:pos.y}
  speech.style.left=left+'px';speech.style.top=top+'px'
  speech.style.setProperty('--tail',Math.min(w-22,Math.max(20,pos.x-left))+'px')
}
export function statusQueue(s){
  const patience=s.calm?0:s.duty.patience
  const clock=$('#service-time')
  const checking=s.spill||s.bagging||s.request||s.place!=='pos'||s.claim&&!s.claim.done
  if(clock){
    const left=Math.max(0,patience-s.wait)
    clock.textContent=checking?'확인 중 · 정지':s.lateOrders.includes(s.served)?'보너스 종료':
      left+'초'+(quickReward(s)?' · 정확 +20점':' · 확인 우선')
    clock.classList.toggle('short-time',!checking&&left<=10)
  }
  const el=$('#queue')
  if(el)el.textContent=s.count?('손님 '+s.count+'명 · '+(!patience?'천천히 해봐요':s.spill?'안전 우선':checking?'확인 중 · 정지':s.wait>=patience?'양해를 구해요':(patience-s.wait)+'초')):s.served===s.duty.orders?'응대 완료':'쇼핑 중'
}
export function isDone(s,id){
  if(id==='pos')return s.served===s.duty.orders
  if(id==='stock')return !alerts(s.market).length&&s.load.phase==='idle'&&s.done.includes('stock')
  if(id==='pickup')return !s.pickup
  if(id==='cold'&&!s.duty.missions.includes('cold'))return !s.pickup
  if(id==='claim')return !!s.claim?.done
  if(id==='clean'&&s.spill)return false
  return s.done.includes(id)
}
export function stockPlace(s){
  return ['shelving','done'].includes(s.load.phase)?'stock':'warehouse'
}
export function list(s){
  const shift=s.duty
  const ids=['pos',...shift.missions]
  if(s.withPickup)ids.push('pickup')
  if(!ids.includes('stock')&&(alerts(s.market).length||s.load.phase!=='idle'||s.done.includes('stock')))ids.push('stock')
  if(s.spill)ids.unshift('clean')
  if(s.claim)ids.push('claim')
  const labels={pos:'손님 계산 '+s.served+'/'+shift.orders,closing:'마감 식품 분류',
    stock:stockLabel(s),
    cold:'소비기한 확인',parcel:'택배 접수',clean:s.spill?'먼저 물기 닦기':'바닥 청소',pickup:'축제 픽업',claim:'소포 수령 확인'}
  return {labels,ids}
}

export function hud(s){
  const {ids,labels}=list(s),shift=s.duty
  const done=ids.filter(id=>isDone(s,id)).length
  const story=s.mode==='story',manager=s.mode==='manager'
  const title=story?s.day+'일차':manager?'점장 '+s.day+'일':shift.name
  const period=story?'입대 D−'+(101-s.day):shift.time
  const face=badge(portrait('apron'),'hero')
  const clock=story&&s.ready&&shift.patience&&!s.calm
  const stamp='<div><strong>'+title+'</strong><small>'+(clock?'<span role="timer" id="service-time"></span>':icon(['sun','rain','moon'][s.shift])+period)+'</small></div>'
  $('#shift').innerHTML=face+stamp
  const counter=$('#score')
  if(story){
    const {errors,rechecks}=shiftChecks(s)
    const mistakes=errors+rechecks
    const warn=errors>=3||rechecks>0
    counter.innerHTML=(mistakes?'<span class="error-count">'+(warn?'신뢰 −1 예정':'실수 '+mistakes+'건')+'</span>':'<span class="trust-label">신뢰</span>')+'<span class="hearts" aria-hidden="true">'+
      Array.from({length:5},(_,i)=>'<i class="'+(i<s.trust?'full':'')+'">'+icon('heart')+'</i>').join('')+
      '</span><b><i class="trust-mini">신뢰 </i>'+s.trust+'/5</b>'
    counter.setAttribute('aria-label','신뢰 '+s.trust+' / 5'+(mistakes?' · 실수 '+mistakes+'건':'')+(warn?' · 오늘 정산 시 1 감소':''))
  }else{
    counter.removeAttribute('aria-label')
    counter.innerHTML=icon(manager?'wallet':'star')+'<strong>'+(manager?'매출 '+money(s.receipts.reduce((a,b)=>a+b.paid,0)):s.score.toLocaleString('ko-KR')+'점')+'</strong>'
  }
  const navTitle=icon('checkList')+'<strong>오늘의 업무</strong><span>'+done+'/'+ids.length+'</span>'+icon('down')
  tasks.innerHTML=button(navTitle,'fold','task-title')+
    (s.fold?'':'<section class="jobs">'+ids.map(id=>{
      const active=s.closing?id==='closing':s.collecting?id==='claim':id==='stock'?['warehouse','stock'].includes(s.place):s.place==='cold'&&s.pickup?id==='pickup':id===s.place
      const check=isDone(s,id)
      return button('<i>'+icon(check?'check':taskIcon[id])+'</i><span><b>'+labels[id]+'</b>'+(id==='pos'?'<small id="queue"></small>':'')+'</span>'+icon('next'),'go-'+id,check?'done':active?'current':'')
    }).join('')+'</section>')
  tasks.querySelector('button').setAttribute('aria-expanded',String(!s.fold))
  statusQueue(s)
  updateInventory(s)
  document.body.dataset.mode=s.mode
  document.body.dataset.station=s.place
  document.body.classList.toggle('carrying',s.load.phase==='carrying')
  document.body.classList.toggle('mopping',s.place==='clean'&&s.sign&&s.wet)
  document.body.classList.toggle('asking',!!s.request&&s.place==='pos')
  speech.hidden=true
}

export function purchaseDetails(s){
  const {paid,kind,reserved,promo}=receipt(s)
  const prices=new Map()
  let subtotal=0
  for(const id of s.scanned){
    subtotal+=GOODS[id].price
    prices.set(id,(prices.get(id)??0)+1)
  }
  const rows=Array.from(prices,([id,n])=>'<li>'+portrait(id,'mini-goods')+
    '<span>'+GOODS[id].name+'<small>'+money(GOODS[id].price)+' × '+n+'</small></span><b>'+money(GOODS[id].price*n)+'</b></li>').join('')
  const offer=promo&&subtotal>paid?'<div class="coupon"><b>1+1 · '+GOODS[promo].name+'</b><b>−'+money(subtotal-paid)+'</b><small>증정품 '+(reserved?'보관':'지금 수령')+'</small></div>':''
  const who=profiles.find(p=>p.id===s.personas[s.served%s.personas.length])??profiles.find(p=>p.id===0)
  return '<div class="customer-line">'+portrait(who.id)+'<span>'+who.name+' 님</span><b>상품 '+s.scanned.length+'개</b></div>'+
    '<ul class="sale-items">'+rows+'</ul><div class="sale-sums">'+offer+
    '<div class="due"><span>결제할 금액</span><strong>'+money(paid)+'</strong></div>'+
    (kind==='cash'?'<div><span>받은 돈</span><b>'+money(s.order.tender)+'</b></div><div><span>세어 둔 거스름돈</span><b>'+money(s.change)+'</b></div>':
      '<div><span>결제 수단</span><b>카드</b></div>')+
    '</div>'+primary('계산으로 돌아가기','resume')
}
function receiptButton(lead,amount,style){
  return '<button class="receipt-button '+style+'" data-action="details" aria-haspopup="dialog" title="구매 내역 보기">'+
    lead+'<strong>'+amount+'</strong><span class="detail-link">내역'+icon('next')+'</span></button>'
}
export function offerPanel({rows,gross,amounts,net}){
  const title=net?'할인 후 결제액':'할인할 금액'
  return '<div class="offer-check"><section class="offer-rows" aria-label="영수증에서 품목 선택">'+
    '<div class="offer-head"><span>구매 품목</span><span>수량</span><span>품목 합계</span></div>'+
    rows.map(({sku,qty,unit})=>'<button data-action="offer-'+sku+'" aria-pressed="false">'+portrait(sku,'mini-goods')+
      '<strong>'+GOODS[sku].name+'</strong><span>'+qty+'개</span><b>'+money(unit*qty)+'</b></button>').join('')+
    '<div class="offer-total">정가 합계<strong>'+money(gross)+'</strong></div></section>'+
    '<section class="offer-money" aria-label="'+title+' 선택"><b>'+title+'</b><div>'+
    amounts.map(n=>'<button data-action="discount-'+n+'" aria-pressed="false">'+money(n)+'</button>').join('')+
    '</div></section>'+
    '<button class="primary" data-action="verifyoffer" disabled>'+(net?'결제액 확인':'할인 적용 확인')+icon('right')+'</button></div>'
}
// 계산한 영수증과 실제로 보이는 매대 칸을 함께 읽는 교대 인계표.
export function handoverSheet(plan){
  const {sku,sold,onHand,reserve,back}=plan
  const item=GOODS[sku].name
  const slots=plan.cells.map(occupied=>
    '<span class="'+(occupied?'placed':'open')+'">'+portrait(sku,'mini-goods')+'</span>').join('')
  return '<div class="handover-sheet">'+
    '<div class="handover-note">'+portrait('owner')+'<p>“내일 아침도 바쁠 거야. <b>'+item+'</b>, 오늘 나간 만큼에 여유분까지 준비해 줄래?”</p></div>'+
    '<div class="handover-counts"><span>오늘 판매<b>'+sold+'개</b></span><span>여유분<b>'+reserve+'개</b></span><span>매대에 남음<b>'+onHand+'개</b></span></div>'+
    '<div class="handover-box"><div class="handover-ledger"><b>'+item+'</b><span>창고 '+back+'개</span></div>'+
    '<div class="handover-rack" aria-hidden="true">'+slots+'</div>'+
    '<small>최대 '+CAPACITY+'칸 · 이미 충분하면 0개로 확인해요.</small></div>'+
    '<div class="handover-adjust"><button data-action="draft-minus" aria-label="한 개 빼기" disabled>−</button>'+
    '<span role="status" aria-atomic="true">더 채울 수량 <strong>0개</strong></span>'+
    '<button data-action="draft-plus" aria-label="한 개 더 담기"'+(onHand===CAPACITY||!back?' disabled':'')+'>+</button></div>'+
    primary('인계 수량 확인','handover')+'</div>'
}
export function cashLabel(s){
  if(total(s.order)===s.order.tender)return '딱 맞게 받았어요 · 결제'
  return '거스름돈 '+money(s.change)+(s.coins.length?' 건네기':'')
}
function payment(s){
  const amount=total(s.order)
  const summary='합계 '+money(amount)
  const fold='<button class="ticket-fold" data-action="minimize" aria-expanded="'+!s.paymentFold+'" title="계산판 접기 또는 펼치기 (P)">'+
    icon('down')+'<span>'+(s.paymentFold?'펼치기':'접기')+'</span></button>'
  if(s.paymentFold)return '<div class="ticket compact-ticket">'+receiptButton(icon('receipt'),summary+(s.coins.length?' · 잔돈 '+money(s.change):''),'compact-details')+fold+'</div>'
  const policy=giftPolicy(s.order),later=s.order.gift==='later'
  const gift=policy?'<div class="gift"><b>'+GOODS[s.order.promo].name+' 1+1</b>'+
    (policy==='choice'?button('지금 수령','gift-now',later?'':'chosen')+button('보관','gift-later',later?'chosen':''):'<span>증정품 즉시 수령</span>')+'</div>':''
  if(tenderType(s)==='card')return '<div class="ticket card">'+gift+'<div class="card-pay">'+receiptButton(badge(icon('card')),summary,'card-details')+primary('카드 승인 확인','card')+fold+'</div></div>'
  const pieces=n=>{
    const qty=s.coins.filter(v=>v===n).length
    return '<i data-amount="'+n+'"'+(qty?'':' hidden')+'>'+(qty?'×'+qty:'')+'</i>'
  }
  const undo='<button data-action="undo" aria-label="마지막 지폐나 동전 한 개 취소" title="한 개 취소"'+(s.coins.length?'':' disabled')+'>'+icon('undo')+'</button>'
  const head='<div class="till-top">'+receiptButton(icon('receipt'),summary+' · 받은 돈 '+money(s.order.tender),'till-heading')+fold+'</div>'
  if(amount===s.order.tender)return '<div class="ticket till exact">'+head+gift+primary(cashLabel(s),'cash')+'</div>'
  const give='<button class="primary" data-action="cash"'+(s.coins.length?'':' disabled')+'><span>'+cashLabel(s)+'</span>'+icon('right')+'</button>'
  return '<div class="ticket till">'+head+gift+
    '<div class="row cash-drawer">'+[5000,1000,500,100].filter(n=>n<s.order.tender).map((n,i)=>
      button('<kbd>'+(i+1)+'</kbd><span>'+money(n)+'</span>'+pieces(n),'money-'+n,(n>500?'bill':'coin')+' money-'+n)).join('')+
    '</div><div class="row change">'+button('다시 세기','resetcash')+undo+give+'</div></div>'
}
// 대기 중 고른 보충 품목은 계산이 시작되어도 같은 버튼으로 이어서 처리한다.
function stockButton(s){
  const sku=s.load.sku||priorityStock(s.market)
  if(!sku||s.spill)return ''
  const verb=({packing:'검품',ready:'운반',shelving:'진열'})[s.load.phase]||'보충'
  const name=GOODS[sku].name
  return '<button class="also" data-action="also-stock" data-sku="'+sku+'" aria-label="'+name+' '+verb+
    (s.read.size?' · 등록한 상품 유지':'')+'">'+icon('shelf')+'<span>'+name+'</span> <b>'+verb+'</b></button>'
}
function pos(s,choice){
  if(!s.ready){
    const person=s.market.people[s.served]
    if(!person)return ''
    const blocked=person.blocked&&!shelfCount(s.market.stock[person.blocked])?person.blocked:null
    const status=blocked?GOODS[blocked].name+' 품절':person.phase==='unloading'?'계산대에 올리는 중':['line','joining'].includes(person.phase)?'계산대로 가는 중':'상품을 고르는 중'
    const items=person.basket.map(({sku})=>GOODS[sku].name).join(' · ')
    const other=s.duty.missions.find(id=>id!=='stock'&&id!=='closing'&&!isDone(s,id))
    const task=stockButton(s)||(other?button(icon(taskIcon[other])+STATIONS[other],'also-'+other,'also'):'')
    return '<div class="cart-note waiting">'+note(names[s.personas[s.served]]+' · '+status,
      blocked?'상품을 채워 주면 다시 고르기 시작해요.':items||'손님이 담은 물건만 계산대에 올라와요.',count(person.basket.length,person.plan.items.length),portrait(s.personas[s.served]),'patron')+
      (blocked?primary('보충하러 가기','go-stock'):'<div class="wait-actions">'+task+button('<kbd>F</kbd>바로 응대'+icon('next'),'advance','primary')+'</div>')+'</div>'
  }
  if(s.request){
    const {event,answer}=s.request
    return note(event.title+' · '+event.target+'에 놓기',event.request[answer], '',icon('spark'),'request')
  }
  if(s.bagging){
    const {items,next}=s.bagging
    const id=items[next].sku
    const detail='담을 곳을 눌러요 · 나머지는 종이봉투'
    const keys='<span class="pack-keys"><kbd>1</kbd> 왼쪽　<kbd>2</kbd> 오른쪽</span>'
    const instruction=note('맞춤 포장 · '+GOODS[id].name,detail+keys,count(next,items.length),portrait(id,'mini-goods'),'bag-note')
    return '<div class="pack-line">'+instruction+button(icon('wave')+'손님께 확인','talk','pack-again')+'</div>'
  }
  const n=s.read.size,max=s.order.items.length
  const pending=promoWaiting(s)
  if(n===max&&pending)return note('영수증 확인 중','정가 합계 '+money(total({items:s.scanned})),count(n,max),icon('receipt'))
  if(n===max)return payment(s)
  const price=total({items:s.scanned,promo:pending?null:s.order.promo})
  const next=s.order.items[choice]??s.order.items.find((_,i)=>!s.read.has(i))
  const item=GOODS[next]
  const free=!pending&&s.order.promo===next&&s.scanned.includes(next)
  const lead=item.name+' · '+(free?'1+1 증정':money(item.price))
  const detail=n?'등록 '+money(price)+(pending?' · 1+1 확인 전':s.order.promo?' · '+GOODS[s.order.promo].name+' 1+1':''):'스캐너로 끌거나 두 곳을 차례로 눌러요.'
  const scan=note(lead,detail,count(n,max),portrait(next,'mini-goods'),'scanning')
  return '<div class="ringup">'+stockButton(s)+scan+'</div>'
}

function restockHint(load,text,detail,n){
  const todo=bundleSteps(load).length
  const row=note(text,detail,count(n,load.slots.length),portrait(load.sku,'mini-goods'))
  if(todo<2)return row
  const label=load.phase==='packing'?'담기':'진열'
  return '<div class="bundle-row">'+row+button('<kbd>B</kbd>남은 '+todo+'개 '+label,'bundle','primary')+'</div>'
}
export function dock(s,shop){
  const {load,place}=s
  const targets=$('#targets')
  if(targets){
    if(place==='pos'&&s.ready&&!s.request&&!s.bagging&&shop.focused){
      const info=tillInfo(s)
      targets.setAttribute('aria-description','계산대 · '+info.units+'개 중 '+info.count+'개 등록 · '+(info.pending?'정가 ':'합계 ')+money(info.amount))
    }else targets.removeAttribute('aria-description')
  }
  document.body.classList.toggle('auto-carry',load.phase==='carrying'&&shop.automatic)
  if(shop.equipment.held){
    const {name,id}=shop.equipment.held
    if(s.bagging&&id.startsWith('sort-')){
      const {request,targets}=s.bagging
      const bins=targets.map(key=>BAG_NAMES[key]).join(' · ')
      work.innerHTML='<div class="in-hand">'+note(name+' → '+bins,request,'',icon('bag'),'date-check')+button('내려놓기','cancel')+'</div>'
      return
    }
    if(s.closing&&id.startsWith('food-')){
      const food=s.food[s.sorted]
      const title=GOODS[food.sku].name+' · 기한 '+dateLabel(s,food.offset)
      const compare='오늘 '+dateLabel(s)+' · 기한이 지나면 판매 제외'
      work.innerHTML='<div class="in-hand">'+note(title,compare,'',portrait(food.sku,'mini-goods'),'date-check')+button('내려놓기','cancel')+'</div>'
      return
    }
    const target={item:'빨간 스캐너',rack:'운반 상자',pack:'같은 상품의 빈칸',prop:s.request?.event.target,
      sign:'표시된 안전 구역',cold:s.pickup?'픽업 바구니':'판매 제외함',parcel:'접수함',claim:'수령 확인대'}[id.split('-')[0]]
    work.innerHTML='<div class="in-hand">'+note(name+' → '+target,'놓을 곳을 누르거나 끌어다 놓으세요.','',icon('move'))+button('내려놓기','cancel')+'</div>'
    return
  }
  if(load.phase==='carrying'){
    const detail=shop.automatic?'방향키로 직접 옮길 수 있어요.':'한 구간씩 걸으면 모퉁이에서 멈춰요.'
    work.innerHTML='<div class="walk">'+note(GOODS[load.sku].name+' '+load.slots.length+'개 운반',detail,'',portrait(load.sku,'mini-goods'))+
      button('<kbd>F</kbd><span>'+(shop.automatic?'잠깐 멈추기':'자동 운반')+'</span>','walk','primary')+'</div>'
    return
  }
  if(!shop.focused){
    work.innerHTML=primary(STATIONS[place]+' 복귀','go-'+place)
    return
  }
  const {labels,ids}=list(s)
  if(s.closing){
    const item=s.food[s.sorted]
    work.innerHTML=note('마감 검품 · 오늘 '+dateLabel(s),'기한이 지났으면 판매 제외, 남았으면 앞줄로 옮겨요.',
      count(s.sorted,s.food.length),portrait(item.sku,'mini-goods'),'closing-note')
    return
  }
  if(s.collecting){
    work.innerHTML=note('손님 수령표　'+s.claim.token,'같은 코드의 소포를 확인대로 옮겨요.','',icon('checkList'))
    return
  }
  if(place==='stock'&&load.phase==='idle'&&alerts(s.market).length){
    work.innerHTML=primary(stockLabel(s)+' →','go-stock')
    return
  }
  if(isDone(s,place)&&!(place==='cold'&&s.pickup)){
    const waiting=s.market.people[s.served]?.blocked
    const id=waiting?'stock':ids.find(k=>!isDone(s,k))
    work.innerHTML=id?primary(labels[id]+' →','go-'+id):''
    return
  }
  if(place==='pos'){
    const alert=s.claim&&!s.claim.done&&!s.request&&s.read.size<s.order.items.length?
      button(s.served===1?'소포 손님 도착 · 계산 보류하고 확인':'기다리는 소포 손님 응대','go-claim','call'):''
    const next=alert+pos(s,shop.equipment.choice)
    // 장바구니 수가 바뀌어도 누르려는 '바로 응대'와 다른 업무 버튼을 다시 만들지 않는다.
    const waiting=work.querySelector('.waiting')
    if(waiting&&!s.ready){
      const template=document.createElement('template')
      template.innerHTML=next
      const actions=template.content.querySelector('.wait-actions')
      const current=waiting.querySelector('.wait-actions')
      if(actions&&actions.innerHTML===current?.innerHTML){
        waiting.querySelector('.note').replaceWith(template.content.querySelector('.note'))
        return
      }
    }
    work.innerHTML=next
  }
  else if(place==='warehouse'){
    const manifest=(load.packed.length?'남은 ':'검품 · ')+GOODS[load.sku].name+' '+remaining(load,load.sku)+'개'
    work.innerHTML=load.phase==='ready'?primary('상자 들기　→','lift'):restockHint(load,manifest,'품목을 확인하고 운반 상자에 담아요.',load.packed.length)
  }else if(place==='stock'){
    const row=s.market.stock[load.sku]
    work.innerHTML=restockHint(load,GOODS[load.sku].name+' 보충 · 매대 '+shelfCount(row)+'개','가격표를 보고 ＋ 칸에 채워요.',load.filled.filter(Boolean).length)
  }else if(place==='clean'){
    const n=Math.round(shop.cleaning.progress*100)
    work.innerHTML=s.sign?note('물기를 따라 밀대를 움직여요','여러 번 쓸어 닦아요. 방향키로도 닦을 수 있어요.','<span id="percent">'+n+'%</span>')+
      '<progress max="100" value="'+n+'" aria-label="청소 진행률"></progress>':note('안전 표지부터 놓아요','노란 표지를 집어 물기 옆 표시로 옮겨요.')
  }else if(place==='cold'){
    work.innerHTML=s.pickup?note('축제 픽업 #23 · '+GOODS[s.pickup].name,'주문한 상품을 픽업 바구니에 담아요.','',portrait(s.pickup,'mini-goods')):note('오늘은 '+dateLabel(s),'소비기한이 지난 우유를 판매 제외함에 넣어요.')
  }else if(place==='parcel')work.innerHTML=note('접수 번호　'+s.code,'운송장 번호가 같은 상자를 접수함에 넣어요.')
}

function stockLabel(s){
  if(s.load.phase==='carrying')return '상자 운반'
  if(s.load.phase==='shelving')return '상품 진열'
  if(s.load.sku)return GOODS[s.load.sku].name+' 검품'
  const sku=priorityStock(s.market)
  if(sku)return GOODS[sku].name+(shelfCount(s.market.stock[sku])?' 보충':' 품절')
  return s.done.includes('stock')?'재고 보충':'매대 재고'
}
export function updateInventory(s){
  const low=alerts(s.market)
  const b=$('#inventory')
  b.classList.toggle('urgent',!!low.length)
  b.innerHTML=icon('box')+'<span>가격·재고</span>'+(low.length?'<b>'+low.length+'</b>':'')
  b.setAttribute('aria-label','매대 가격과 재고 확인'+(low.length?' · 부족 '+low.length+'종':''))
  // 뒤 손님이 새 품목을 집어도 이미 읽은 바코드와 결제 버튼에는 손대지 않는다.
  const strip=work.querySelector('.ringup')
  if(strip){
    const current=strip.querySelector('[data-sku]')
    const sku=s.load.sku||priorityStock(s.market)
    if(sku!==current?.dataset.sku){
      current?.remove()
      if(sku)strip.insertAdjacentHTML('afterbegin',stockButton(s))
    }
  }
  const label=tasks.querySelector('[data-action="go-stock"]')
  if(label){
    label.querySelector('span b').textContent=stockLabel(s)
    label.classList.toggle('urgent',!!low.length)
    if(!isDone(s,'stock')){label.classList.remove('done');label.querySelector('i').innerHTML=icon('shelf')}
  }
}
export function inventoryList(s){
  const busy=s.load.phase!=='idle'
  return '<p>한 개 이하인 상품부터 골라 채워 주세요.</p>'+
    '<div class="stock-list">'+SKUS.map(sku=>{
      const row=s.market.stock[sku],n=shelfCount(row)
      const ready=!s.spill&&(!busy||s.load.sku===sku)&&n<CAPACITY&&row.back.length
      const badge=n===0?'품절':n<=LOW?'부족':n===CAPACITY?'가득':'보충'
      return '<button data-action="restock-'+sku+'" data-qty="'+n+'" data-back="'+row.back.length+'" '+
        'aria-label="'+GOODS[sku].name+' '+money(GOODS[sku].price)+' · '+(BAYS[sku][0]<0?'간식':'냉장')+' 매대 '+n+'개 · 창고 '+row.back.length+'개" '+
        (ready?'':'disabled')+'>'+portrait(sku,'mini-goods')+'<span>'+GOODS[sku].name+'<small>'+money(GOODS[sku].price)+' · 창고 '+row.back.length+'개</small></span>'+
        '<b>'+count(n,CAPACITY)+'</b><em class="'+(n<=LOW?'short':'')+'">'+(s.load.sku===sku?'진행 중':badge)+'</em></button>'
    }).join('')+'</div>'+button('돌아가기','resume')
}
