import {icon,portrait} from './ui.js'
import {makeLife,decisionLine,workLog} from './life.js'
import {mailbox,newLetter} from './notes.js'
import {openPostbox} from './postbox.js'
import {alerts,canClose,dailyPlans,idleLoad,initialStock,openMarket,priorityStock,shipment,handoverPlan,confirmHandover,CAPACITY} from './market.js'
import {GOODS,SHIFTS,EVENTS,CONSEQUENCES,POINTS,decisionPoints,makeState,total,mission,pendingEvent,eventAnswer,complete,markMistake,waitSecond,closingFood,sortFood,promoWaiting,offerReceipt,offerError,offerFeedback} from './game.js'
import {chooseGift,putInBag,requestParcel,collectParcel,shuffle,personasFor,pack,lift,arrive,place,fillBundle,extraRequest,readBarcode,registerPayment,tenderType} from './hands.js'
import {SURPRISES,surprisesFor} from './surprises.js'
import {world} from './world.js'
import {controls} from './interaction.js'
import {enable,toggle,play} from './sound.js'
import {$,money,button,primary,hint,hud,dock,talk,bubble,statusQueue,stockPlace,inventoryList,updateInventory,countFlash,purchaseDetails,cashLabel,offerPanel,handoverSheet} from './hud.js'

const modal=$('#arcade dialog')
const mail=mailbox({
  getItem:key=>localStorage.getItem(key),
  setItem:(key,value)=>localStorage.setItem(key,value)
})
$('#help').innerHTML=icon('help')
$('#sound').innerHTML=icon('volume')+icon('muted')
document.querySelectorAll('button[data-key]').forEach(key=>{key.innerHTML=icon('next')})
const greetings=[
  ['안녕하세요! 오늘 첫 손님인가요?','자전거 타고 왔어요!'],
  ['안녕하세요! 영수증도 부탁해요.','친구들과 소풍 가요!'],
  ['강의 끝! 간식 시간이죠.','가방에 쏙 들어가겠죠?'],
  ['축구하고 왔더니 배고파요!','오늘 두 골 넣었어요!'],
  ['반가워요. 오늘도 수고해요!','손주와 나눠 먹으려고요.'],
  ['동네 축제에 가는 길이에요.','오늘은 꼭 일찍 도착해야지!']
]
const random=values=>values[Math.floor(Math.random()*values.length)]
let shop,input,s,lastScrub=0,popup='',encounters=[],life=null
const memories=new Map()
const compact=()=>matchMedia('(max-width:1100px),(max-height:620px),(max-aspect-ratio:3/2)').matches
const shift=()=>s.duty
const chat=text=>{s.speech=text;talk(s,text);shop.shoppers.speak(text)}
function say(text,reaction='greet'){
  chat(text);shop.shoppers.react(reaction)
}
function show(type,title,content){
  input?.cancel()
  popup=type
  modal.dataset.type=type
  const symbol=({details:'receipt',promo:'receipt',inventory:'box',handover:'checkList',help:'help',event:'alert',summary:'star',leave:'home'})[type]||'alert'
  const art=type==='summary'?portrait('apron'):icon(symbol)
  modal.innerHTML='<div class="dialog-title"><span>'+art+'</span><h2 id="dialogTitle">'+title+'</h2></div>'+content+'<output role="status"></output>'
  if(type==='summary')modal.querySelector('[data-action=next]').autofocus=true
  if(!modal.open)modal.showModal()
  if(type==='promo'||type==='handover'){
    const heading=modal.querySelector('h2')
    heading.tabIndex=-1
    heading.focus({preventScroll:true})
  }
  modal.scrollTop=0
  shop?.pauseInput()
  if(s&&shop)shop.crowd()
}
function close(){
  popup='';modal.close()
  if(s)shop.crowd()
}
// 수량 조절 끝에 초점이 확인 버튼으로 넘어가더라도 누르고 있던 키로 제출하지 않는다.
modal.addEventListener('keydown',e=>{
  if(e.repeat&&(e.key==='Enter'||e.key===' '))e.preventDefault()
})
modal.oncancel=e=>{
  e.preventDefault()
  if(['help','inventory','details','leave'].includes(popup))close()
}
function help(focus){
  show('help','조작과 설정',
    '<div class="manual"><p>'+icon('move')+'<span><b>상품 집기</b>끌거나 두 곳을 차례로 눌러요. Esc로 취소해요.</span></p>'+
    '<p>'+icon('box')+'<span><b>재고 보충</b>한 개 이하면 창고에서 가져와 ＋ 칸을 채워요.</span></p>'+
    '<p>'+icon('broom')+'<span><b>청소</b>안전 표지를 세운 다음 물기를 문지르세요.</span></p>'+
    '<p>'+icon('camera')+'<span><b>매장 이동</b>WASD·방향키로 걷고 Q/E나 드래그로 돌아요.</span></p>'+
    '<small>Tab·Enter 선택　F 바로 응대　P 계산판　숫자 키로 돈 세기　Backspace 한 개 취소</small></div>'+
      button('여유 모드<small>시간 표시와 재촉 끄기</small>','calm','toggle'+(s.calm?' active':''))+
      button('빠른 이동<small>손님과 상자 이동 속도 높이기</small>','speed','toggle'+(s.fast?' active':''))+
      primary('계속하기','resume')+button('타이틀로 나가기','leave','subtle'))
  for(const id of ['calm','speed']){
    const setting=modal.querySelector('[data-action="'+id+'"]')
    setting.setAttribute('role','switch')
    setting.setAttribute('aria-checked',String(setting.classList.contains('active')))
    if(id===focus)setting.focus({preventScroll:true})
  }
}

function order(){
  s.wait=s.lateOrders.includes(s.served)?s.duty.patience:0
  s.change=0;s.coins=[];s.paymentFold=false;s.greeted=false;s.speech='';s.request=null;s.ready=false
  s.count=Math.max(0,s.count-1)
  s.order={items:[],tender:0}
}
function arrival(){
  s.speech=promoWaiting(s)?'하나는 무료라던데, 확인해 주시겠어요?':s.order.promo?GOODS[s.order.promo].name+' 두 개, 행사 맞죠?':random(greetings[s.personas[s.served]])
  const regular=memories.get(s.personas[s.served])
  if(regular&&!s.order.promo)s.speech=regular
  else if(s.shift===1&&s.served===1)s.speech='밖에 비가 쏟아져요. 바닥 조심하세요!'
  else if(s.shift===2&&s.served===3)s.speech='축제 불빛이 참 예쁘죠?'
  const waited=s.market.people[s.served].waitedFor
  if(waited){
    s.speech=GOODS[waited].name+' 채워 주셔서 고마워요! 덕분에 사 가네요.'
    shop.shoppers.react('happy')
  }
  s.request=s.deck.find(event=>event.after===s.served)
  if(s.request){
    s.request.event=SURPRISES.find(event=>event.id===s.request.id)
    s.speech=s.request.event.request[s.request.answer]
  }
}
function start(level,score,config=null){
  if(!shop)launch()
  const duty=structuredClone(config?.duty??SHIFTS[level])
  if(level===0&&!config){encounters=shuffle(SURPRISES.map(e=>e.id));memories.clear()}
  const deck=config?.deck??surprisesFor(level)
  if(!config)for(const entry of deck)entry.id=encounters.pop()
  const cooler=shuffle(['juice','milk','water'])
  const parcels=shuffle(['K27','K72','K17'])
  const withPickup=config?.withPickup??(level===2)
  const market=config?.market??openMarket(level,dailyPlans(level),initialStock(level))
  // HUD, 손님 배역, 스캐너가 모두 실제 주문 목록과 같은 길이를 사용한다.
  duty.orders=market.people.length
  s={...makeState(level,score),market,duty,mode:config?.mode??'practice',day:config?.day,
    trust:config?.trust,calm:s?.calm??false,fast:s?.fast??false,load:idleLoad(),deck,place:'pos',fold:compact(),desktopFold:false,
    cooler,parcels,code:random(parcels),withPickup,pickup:withPickup?random(cooler):null,
    dates:shuffle([-1,1,2]),personas:personasFor(config?.day>1?1:level,Math.random,duty.orders),wet:duty.missions.includes('clean'),sign:false,spill:false,
    requests:0,count:0,closing:false,sorted:0,food:duty.missions.includes('closing')?closingFood(config.day):[]}
  life.restore(s)
  order()
  countFlash(s)
  shop.cleaning.reset(level)
  hint('')
  refresh(true)
}
function shopping(kind){
  if(kind==='ready'){
    countFlash(s);arrival()
    if(s.place==='pos'&&shop.focused)refresh(true)
    else{
      shop.equipment.refreshCounter()
      statusQueue(s)
      if(!shop.equipment.held)hint('계산대에 손님이 도착했어요.')
    }
  }else if(kind==='picked'||kind==='blocked'||s.lastRevision!==s.market.revision){
    s.lastRevision=s.market.revision
    shop.equipment.refreshStock()
    updateInventory(s)
    const low=alerts(s.market)
    if(low.length&&!s.duty.missions.includes('stock')){
      s.duty.missions.push('stock');hud(s)
    }
    if(kind==='blocked'&&!shop.equipment.held)hint('품절된 상품을 기다리는 손님이 있어요.')
    if(kind==='picked'){
      const current=shop.shoppers.shopper()
      if(current?.pick&&current.serial===s.served&&s.place==='pos'&&shop.focused){
        countFlash(s,current.pick.sku,-1)
      }
      play('place')
    }
  }
  statusQueue(s)
  if(s.place==='pos'&&!s.ready&&shop.focused&&!shop.equipment.held)dock(s,shop)
}
function refresh(move=false){
  shop.sync(s,move)
  hud(s)
  input.layout()
  dock(s,shop)
  if(s.place==='pos')chat(s.speech)
  if(s.place==='pos'&&s.ready&&!modal.open&&pendingEvent(s)==='promo')return incident('promo')
  if(complete(s)&&canClose(s)&&!s.pickup&&!s.spill&&!s.request&&(!s.claim||s.claim.done)){
    const plan=handoverPlan(s)
    if(plan){
      s.draft=0
      return show('handover','다음 근무 인계',handoverSheet(plan))
    }
    play('done')
    const delivery=newLetter(mail,s)
    if(s.mode!=='practice')return life.end(s,delivery)
    show('summary',shift().name+' 완료!',
      '<p class="points">'+icon('star')+s.score.toLocaleString('ko-KR')+'점 누적</p><div class="daily-summary">'+
        '<span>'+icon('people')+'손님 '+s.served+'명</span><span>'+icon('spark')+'요청 '+s.requests+'건</span><span>'+icon('shelf')+'진열 '+s.market.replenished+'개</span>'+decisionLine(s)+workLog(s)+'</div>'+
      '<p class="result">상품 '+s.receipts.reduce((sum,r)=>sum+r.packed.length,0)+'개 전달 · 증정품 '+s.receipts.filter(r=>r.reserved).length+'개 보관</p>'+
      (delivery||'<p>'+(s.shift===2?'세 근무를 모두 마쳤어요. 다음에는 어떤 손님을 만날까요?':s.shift===0?'다음에는 냉장고와 택배도 맡아요. 손님이 물건을 더 가져올 수 있어요.':'다음은 저녁 러시아워! 손님을 응대하며 축제 주문도 챙겨요.')+'</p>')+
      primary(s.shift===2?'다시 출근':'다음 근무','next')+button('타이틀로','home'))
  }
}
function visit(id,sku){
  input.cancel();countFlash(s)
  hint('')
  if(shop.carrying){
    if(id==='stock'||id==='warehouse'){if(!shop.automatic)shop.walk()}
    else hint('상자를 진열대 앞에 내려놓은 뒤 이동할 수 있어요.')
    return
  }
  if(s.spill)id='clean'
  if(id==='closing'&&s.served<s.duty.orders){hint('마지막 손님의 결제를 마치고 식품을 분류해요.');return}
  s.closing=id==='closing'&&!s.done.includes('closing')
  if(id==='closing')id='pos'
  if(id==='stock'||id==='warehouse'){
    if(s.load.phase==='idle'){
      const target=sku||priorityStock(s.market)
      const load=target&&shipment(s.market,target)
      if(!load)return show('inventory','매대와 창고',inventoryList(s))
      s.load=load
      if(!s.duty.missions.includes('stock'))s.duty.missions.push('stock')
    }
    id=stockPlace(s)
  }
  if(id==='pickup')id='cold'
  const collecting=id==='claim'&&!!s.claim&&!s.claim.done
  if(id==='claim')id=collecting?'parcel':'pos'
  const assigned=s.spill||collecting||id==='warehouse'||id==='pos'||
    (id==='cold'&&s.pickup)||shift().missions.includes(id)
  if(!assigned){
    hint('이번 근무에는 다른 직원이 맡았어요.');return
  }
  s.collecting=collecting
  s.place=id
  if(compact())s.fold=true
  refresh(true)
}
function takeBox(){
  if(s.place!=='warehouse'||!lift(s.load))return
  play('place')
  hint('');shop.carry()
  refresh()
}
function arriveAtShelf(){
  if(!arrive(s.load))return
  s.place='stock'
  play('place');hint('');refresh(true)
}
function retry(msg,kind){
  markMistake(s,kind)
  life.remember(s)
  play('retry');hint(msg,'retry')
  return false
}
function finishJob(id,msg){
  if(mission(s,id,true)){
    play('done');hint(msg+'  +'+POINTS.mission+'점')
  }
}
function processScan(index){
  if(!readBarcode(s,index))return false
  const id=s.order.items[index]
  const promo=!promoWaiting(s)&&s.order.promo===id&&s.scanned.filter(a=>a===id).length%2===0
  play('scan')
  hint('삑!  '+GOODS[id].name+' · '+(promo?'1+1 할인 −':'')+money(GOODS[id].price),'scan')
  shop.shoppers.react('scan')
  if(s.extra&&s.scanned.length===1){
    const extra=s.extra
    if(extraRequest(s,extra)){
      shop.equipment.offer(shop.shoppers.basketPoint())
      say('앗, '+GOODS[extra].name+'도 하나 더 살게요!','surprise')
    }
  }
  if((s.mode==='practice'||s.day%10===0)&&requestParcel(s))say('뒤에 소포 찾는 분이 오셨네요. 먼저 도와드려도 돼요!','wave')
  if(s.read.size===s.order.items.length){
    if(s.bagging){
      hint('');say(s.bagging.request,'wave')
    }else say(tenderType(s)==='cash'?money(s.order.tender)+' 드릴게요!':'카드로 할게요!','pay')
  }
  return true
}

function notifyStock(load){
  const done=load.phase==='done'
  const scored=done&&mission(s,'stock',true)
  hint('')
  countFlash(s,load.sku,1,done?(scored?'완료 +'+POINTS.mission+'점':'추가 보충 완료'):'')
  if(done)s.load=idleLoad()
  play(done?'done':'place')
}
function bundle(){
  if(shop.equipment.held||!['warehouse','stock'].includes(s.place))return
  const load=s.load,steps=fillBundle(load)
  if(!steps.length)return
  shop.equipment.bundle(load,steps)
  if(load.phase==='done')notifyStock(load)
  else{play('place');hint('검품 끝! 상자를 들고 진열대로 가요.')}
  refresh()
}
function transfer(key,target){
  const [kind,id]=key.split('-'),index=Number(id)
  if(kind==='sort'&&s.bagging){
    const bag=s.bagging
    if(!putInBag(s,index,target)){
      life.remember(s)
      say(bag.request,'surprise')
      hint('봉투를 다시 확인해요. 물건은 그대로 있어요.','retry')
      play('retry')
      return false
    }
    if(!s.bagging){
      say(bag.asked?'다시 확인해 주셔서 고마워요!':bag.thanks,'happy')
      hint('맞춤 포장 '+bag.items.length+'개 · +'+POINTS.bag+'점')
      play('done')
    }else{
      play('place');hint('')
      say(bag.request,'happy')
    }
    return true
  }
  if(kind==='food'&&s.closing){
    const item=s.food[s.sorted]
    if(!sortFood(s,target))return retry(item.offset<0?'소비기한이 지났어요. 판매 제외함에 넣어요.':'아직 기한이 남았어요. 먼저 팔 앞줄로 옮겨요.','closing')
    if(s.sorted===s.food.length){
      s.closing=false
      finishJob('closing','기한이 지난 상품과 앞줄 상품을 따로 정리했어요.')
    }else{play('place');hint(item.offset<0?'판매 제외 · 다음 식품도 확인해요.':'앞줄 진열 · 다음 식품도 확인해요.')}
    return true
  }
  if(kind==='item'&&target==='scanner')return processScan(index)
  if(kind==='prop'&&target==='return'){
    if(index!==s.request.answer)return retry('손님이 말한 특징을 다시 확인해요.','prop')
    const response=s.market.people[s.served].waitedFor?'물건도 채워 주시고 제 부탁까지! 고마워요.':s.request.event.thanks
    const souvenir=s.request.event.items[index].name
    memories.set(s.personas[s.served],'또 왔어요! 지난번 '+souvenir+' 고마웠어요.')
    s.requests++;s.request=null;play('done')
    say(response,'happy');hint('부탁을 해결했어요. 이제 상품을 계산해요!')
    return true
  }
  if(kind==='rack'&&target==='cart'){
    if(!pack(s.load,id))return retry('입고 목록에 '+GOODS[id].name+' 없음 · '+GOODS[s.load.sku].name+'만 담아요.','rack')
    play('place')
    if(s.load.phase==='ready')hint('검품 끝! 상자를 들고 진열대로 가요.')
    return true
  }
  if(kind==='pack'&&target.startsWith('slot-')){
    if(!place(s.load,index,Number(target.slice(5))))return retry('가격표와 상품 이름이 같은 빈칸을 찾아요.','pack')
    notifyStock(s.load)
    return true
  }
  if(kind==='sign'&&target==='safe'){
    s.sign=true;play('place');hint('표지 설치 완료! 물기를 쓱쓱 닦아요.')
    return true
  }
  if(kind==='claim'&&target==='verify'){
    if(!collectParcel(s,s.claim.labels[index]))return retry('수령표와 다른 소포예요. 인계를 멈추고 코드를 다시 확인해요.','claim')
    s.collecting=false
    s.place='pos'
    play('done')
    hint('코드 일치! '+(s.read.size?'아까 찍은 상품부터 이어서 계산해요.':'소포 확인 완료!'))
    if(s.read.size)s.speech='고마워요. 남은 것만 계산해 주세요.'
    return true
  }
  if(kind==='parcel'&&target==='locker'){
    if(s.parcels[index]!==s.code)return retry('접수 번호 '+s.code+'와 운송장 번호를 비교해요.','parcel')
    finishJob('parcel','택배 보관 완료!')
    return true
  }
  if(kind==='cold'&&target==='coolbox'){
    if(s.pickup){
      if(s.cooler[index]!==s.pickup)return retry('주문한 '+GOODS[s.pickup].name+'를 찾아요.','pickup')
      s.pickup=null;play('done')
      hint(shift().missions.includes('cold')?'축제 픽업 준비 완료! 이제 소비기한을 확인해요.':'축제 픽업 준비 완료!')
    }else{
      if(s.dates[index]>=0)return retry('오늘보다 앞선 날짜를 찾아요.','cold')
      finishJob('cold','소비기한이 지난 상품을 분리했어요!')
    }
    return true
  }
  return false
}
function scrub(progress){
  const n=Math.floor(progress*100)
  if($('#percent'))$('#percent').textContent=n+'%'
  if($('progress'))$('progress').value=n
  if(performance.now()-lastScrub>160){play('wipe');lastScrub=performance.now()}
  if(progress<1)return
  input.cancel()
  s.wet=false;s.sign=false
  if(s.spill){
    s.spill=false;s.place='pos';play('done');hint('말끔해졌어요. 다시 손님을 맞아요!')
    refresh(true)
  }else{
    finishJob('clean','바닥이 뽀송해졌어요!')
    refresh()
  }
}

function incident(id){
  const e=EVENTS[id]
  if(id==='promo'){
    const slip=offerReceipt(s)
    if(!slip)return
    hint('')
    slip.amounts=shuffle(slip.amounts)
    const question=slip.net?'<b class="promo-sign">오늘 1+1 · '+GOODS[slip.sku].name+'</b>손님께 받을 금액은 얼마일까요?':e.body
    show('promo',e.title,'<p>'+question+'</p>'+offerPanel(slip))
    offerStatus()
    return
  }
  if(id==='spill'){
    s.spill=true;s.sign=false;s.wet=true
    shop.cleaning.reset(1)
  }
  const indices=shuffle(e.choices.map((_,i)=>i))
  show('event',e.title,'<p>'+e.body+'</p>'+indices.map(i=>button('<span>'+e.choices[i]+'</span>'+icon('next'),'answer-'+i,'answer')).join(''))
}
function reviewReward(id){
  return (s.rechecked.includes(id)?'다시 확인':'첫 판단')+' +'+decisionPoints(s,id)+'점'
}
function handover(action,step){
  if(popup!=='handover'||!modal.open)return
  const plan=handoverPlan(s)
  if(!plan)return
  const {sku,need,sold,reserve,target,onHand,back}=plan
  const limit=Math.min(CAPACITY-onHand,back)
  if(action==='draft'){
    if(!['plus','minus'].includes(step))return
    s.draft=Math.max(0,Math.min(limit,s.draft+(step==='plus'?1:-1)))
    const add=modal.querySelector('[data-action=draft-plus]'),remove=modal.querySelector('[data-action=draft-minus]')
    add.disabled=s.draft===limit
    remove.disabled=!s.draft
    modal.querySelector('.handover-adjust strong').textContent=s.draft+'개'
    modal.querySelectorAll('.handover-rack .open').forEach((el,i)=>el.classList.toggle('proposed',i<s.draft))
    modal.querySelector('output').replaceChildren()
    if(add.disabled||remove.disabled)modal.querySelector('[data-action=handover]').focus({preventScroll:true})
    play('place')
    return
  }
  if(!confirmHandover(s,s.draft)){
    const message=s.draft<need?'내일 아침에 부족할 수 있어요.':'필요한 양보다 많아요.'
    const detail=onHand>=target?'목표는 '+target+'개예요. 이미 '+onHand+'개가 남아 있으니 그대로 두어도 돼요.':
      '판매 '+sold+'개와 여유 '+reserve+'개, 최대 '+CAPACITY+'칸이에요. 목표 '+target+'개에서 남은 '+onHand+'개를 빼 보세요.'
    modal.querySelector('output').innerHTML='<b>'+message+'</b><span>'+detail+'</span>'
    life.remember(s);play('retry');return
  }
  close()
  if(need){
    visit('stock')
    hint('인계표 확인 · '+GOODS[sku].name+' '+need+'개만 채워요.')
  }else refresh()
}
function offerStatus(sku='',amount=0){
  const message=sku&&amount?GOODS[sku].name+' · '+money(amount):sku?'금액을 선택하세요.':amount?'행사 품목을 선택하세요.':'행사 품목과 금액을 선택하세요.'
  $('output').innerHTML='<span class="offer-status">'+message+'</span>'
}
function chooseOffer(action,value){
  if(popup!=='promo'||pendingEvent(s)!=='promo')return
  const key='[data-action^="'+action+'-"]'
  if(action!=='verifyoffer'){
    for(const option of modal.querySelectorAll(key))option.setAttribute('aria-pressed',String(option.dataset.action===action+'-'+value))
    play('grab')
  }
  const chosen=prefix=>modal.querySelector('[data-action^="'+prefix+'-"][aria-pressed=true]')?.dataset.action.split('-')[1]
  const choice={sku:chosen('offer'),amount:Number(chosen('discount'))}
  const slip=offerReceipt(s)
  const fault=offerError(s,choice)
  modal.querySelector('[data-action=verifyoffer]').disabled=fault===null
  if(fault===null||action!=='verifyoffer')return offerStatus(choice.sku,choice.amount)
  if(!eventAnswer(s,'promo',choice)){
    const {why,detail}=offerFeedback(slip,choice,fault)
    $('output').innerHTML='<b>'+why+'</b><span>'+detail+'</span>'
    life.remember(s)
    play('retry');return
  }
  close();play('done')
  visit('pos')
  if(s.rechecked.includes('promo'))say('할인 확인 고마워요. '+(tenderType(s)==='cash'?money(s.order.tender)+' 드릴게요.':'카드로 할게요!'),'happy')
  const net=total(s.order),saving=money(slip.gross-net)
  hint((innerWidth<=540?'할인 '+saving:GOODS[choice.sku].name+' −'+saving+' · 결제 '+money(net))+' · '+reviewReward('promo'))
  $('#work [data-action=details]')?.focus({preventScroll:true})
}
function checkout(kind){
  if(pendingEvent(s)==='promo')return incident('promo')
  if(kind==='card'&&pendingEvent(s)==='payment')return incident('payment')
  const before=s.cashAttempts
  if(!registerPayment(s,kind,s.change)){
    if(s.cashAttempts>before){
      const cost=total(s.order),tender=s.order.tender
      const formula=money(tender)+' − '+money(cost)
      const help=s.cashAttempts===1?(s.change<tender-cost?'거스름돈이 모자라요. ':'거스름돈이 많아요. ')+formula:
        '거스름돈은 '+formula+' = '+money(tender-cost)+'이에요.'
      play('retry')
      life.remember(s)
      if(s.mode==='story')hud(s)
      chat(s.change<tender-cost?'받은 돈에서 상품값을 빼 볼까요?':'한 개씩 다시 세어 주세요.')
      shop.shoppers.react('surprise')
      hint(help,'retry',true)
    }else hint('상품 등록과 결제 순서를 다시 확인해요.','retry')
    return
  }
  play('cash')
  const reward=s.receipts.at(-1).bonus?' · 정확 응대 +'+POINTS.quick+'점':''
  hint((kind==='cash'?(before?'다시 세어 ':'')+'거스름돈 '+money(s.change)+' 전달':'카드 승인 완료')+' · +'+POINTS.sale+'점'+reward)
  order()
  refresh()
  const id=pendingEvent(s)
  // 카드 장애는 해당 손님의 실제 카드 승인 요청에서만 다룬다.
  if(id&&id!=='payment'&&id!=='promo')incident(id)
  else if(s.request)shop.shoppers.react('surprise')
}
function answer(i){
  const id=pendingEvent(s)
  if(popup!=='event'||!EVENTS[id]?.choices?.[i])return
  const again=s.rechecked.includes(id)
  if(!eventAnswer(s,id,i)){
    modal.querySelector('.picked-answer')?.classList.remove('picked-answer')
    modal.querySelector('[data-action="answer-'+i+'"]')?.classList.add('picked-answer')
    // 첫 시도에는 선택이 낳은 결과만, 재시도부터 원칙도 함께 보여 준다.
    $('output').innerHTML='<b>'+CONSEQUENCES[id][i]+'</b>'+(again?'<span>'+EVENTS[id].reason+'</span>':'')
    life.remember(s)
    play('retry');return
  }
  close();play('done')
  if(id==='payment'){
    checkout('card')
    hint('기존 승인 1건 확인 · 중복 결제 방지 · '+reviewReward(id))
    return
  }
  visit(s.spill?'clean':'pos');hint(EVENTS[id].reason+' · '+reviewReward(id))
}
function converse(){
  if(s.place!=='pos'||!shop.focused)return visit('pos')
  if(s.request)return say(s.request.event.request[s.request.answer],'wave')
  if(s.bagging){
    s.bagging.asked=true
    s.bagging.repeat=!s.bagging.repeat
    hint('')
    return say(s.bagging.repeat?s.bagging.reason:s.bagging.request,'wave')
  }
  if(!s.ready)return
  if(!s.greeted){
    s.greeted=true
    s.wait=Math.max(0,s.wait-15)
    statusQueue(s);shop.crowd()
    say(s.shift?'천천히 하세요. 기다릴게요!':'반가워요! 바코드는 뒤에 있어요.','happy')
  }else if(s.read.size===s.order.items.length){
    say(tenderType(s)==='cash'?money(s.order.tender)+' 드렸어요.':'카드 부탁드려요.','pay')
  }else say(random(['오늘도 파이팅이에요!','여기 간식이 참 맛있죠?','좋은 하루 보내세요!']),'wave')
}
function schedule(){
  if(!s||life?.visible()||!s.ready||modal.open||document.hidden)return
  const timedOut=waitSecond(s)
  statusQueue(s);shop.crowd()
  if(timedOut){
    life.remember(s)
    say('조금 늦어도 괜찮아요. 정확히 부탁드려요.','wait')
    hint('대기 시간 초과 · 정확 응대 보너스 종료. 급여는 그대로예요.')
  }
}
// 손님 도착 및 품절로 손가락 아래 버튼이 바뀔 수 있다. 눌렀던 업무와 품목이 다르면 실행하지 않는다.
const taskKey=button=>button?.dataset.action+'|'+(button?.dataset.sku??'')
let pressedTask
document.addEventListener('pointerdown',e=>{
  const button=e.target instanceof Element?e.target.closest('#work button'):null
  pressedTask=button?taskKey(button):null
},{passive:true})
function action(e){
  const sender=e.target.closest('button[data-note]')
  if(sender){
    play('grab')
    openPostbox(mail.entries(),sender.dataset.note,mail.notice)
    return
  }
  const target=e.target.closest('button')
  const key=target?.dataset.action
  if(!key)return
  // 키보드와 화면 낭독기에서 만든 click에는 선행 포인터 입력이 없다.
  if(e.detail&&target.closest('#work')&&pressedTask!==taskKey(target))return
  const [a,b]=key.split('-')
  if(a==='reload')return location.reload()
  if(a==='resume')return close()
  if(a==='leave')return show('leave','타이틀로 돌아갈까요?','<p>완료한 근무는 저장돼요. 현재 근무는 다시 시작하며 이야기 모드의 실수와 판단 기록은 남아요.</p>'+primary('근무 계속','resume')+button('타이틀로','home'))
  if(a==='home'){if(popup==='leave')life.remember(s,true);close();life.back();return}
  if(a==='details')return show('details','구매 내역',purchaseDetails(s))
  if(a==='inventory')return show('inventory','가격표와 재고',inventoryList(s))
  if(a==='restock'){close();return visit('stock',b)}
  if(a==='help')return help()
  if(a==='speed'){s.fast=!s.fast;return help(a)}
  if(a==='calm'){
    s.calm=!s.calm;hud(s);shop.crowd()
    return help(a)
  }
  if(a==='sound')return $('#sound').setAttribute('aria-pressed',String(toggle()))
  if(a==='next'){close();return start((s.shift+1)%3,s.shift===2?0:s.score)}
  if(['offer','discount','verifyoffer'].includes(a))return chooseOffer(a,b)
  if(a==='answer')return answer(Number(b))
  if(a==='draft'||a==='handover')return handover(a,b)
  if(a==='fold'){
    s.fold=!s.fold
    if(!compact())s.desktopFold=s.fold
    hud(s)
    if(s.place==='pos')chat(s.speech)
    $('aside button').focus({preventScroll:true})
    return
  }
  if(a==='go'||a==='also')return visit(b,target.dataset.sku)
  if(a==='cancel')return input.cancel()
  if(a==='step'&&shop.carrying&&!shop.automatic)return shop.walk(true)
  if(a==='walk')return shop.walk()
  if(a==='talk')return converse()
  if(!shop.focused)return visit(s.place)
  if(a==='bundle')return bundle()
  if(a==='advance'){
    if(!shop.shoppers.advance())return
    const next=$('#targets .source')||$('#work button')
    if(e.detail===0&&next instanceof HTMLElement)next.focus({preventScroll:true})
    return
  }
  if(a==='minimize'){
    s.paymentFold=!s.paymentFold
    dock(s,shop)
    $('#work [data-action=minimize]')?.focus({preventScroll:true})
    return
  }
  if(a==='lift')return takeBox()
  if(a==='gift'&&chooseGift(s,b)){
    hint(b==='later'?'증정품 1개는 보관하고 결제 금액은 그대로예요.':'증정품도 함께 담았어요.')
    refresh()
    return
  }
  if(['money','undo','resetcash'].includes(a)){
    if(a==='money'){
      if(s.change+Number(b)>s.order.tender)return hint('받은 돈보다 많이 담을 수 없어요.','retry')
      s.coins.push(Number(b))
    }else if(a==='undo')s.coins.pop()
    else s.coins.length=0
    s.change=s.coins.reduce((sum,x)=>sum+x,0)
    play('place')
    const cash=document.querySelector('.till')
    cash.querySelectorAll('[data-amount]').forEach(stamp=>{
      if(!(stamp instanceof HTMLElement))return
      const count=s.coins.filter(v=>v===Number(stamp.dataset.amount)).length
      stamp.textContent=count?'×'+count:''
      stamp.hidden=!count
    })
    cash.querySelector('[data-action=undo]').toggleAttribute('disabled',!s.coins.length)
    const give=cash.querySelector('[data-action=cash]')
    give.toggleAttribute('disabled',!s.coins.length)
    give.querySelector('span').textContent=cashLabel(s)
    if(s.cashAttempts){
      hint(money(s.order.tender)+' − '+money(total(s.order))+(s.cashAttempts>1?' = '+money(s.order.tender-total(s.order)):''),'retry',true)
      chat(money(s.order.tender)+' 드렸어요.')
    }
    return
  }
  if(a==='cash'||a==='card')return checkout(a)
}
// 현재 화면에 실제로 보이는 버튼만 실행한다. 숫자 키로 바로 결제하지 않는다.
function workKeys(e){
  if(!s||life?.visible()||modal.open||e.repeat||e.isComposing||e.ctrlKey||e.metaKey||e.altKey)return
  if(shop.carrying&&(e.code==='KeyF'||e.code==='KeyG')){e.preventDefault();shop.walk(e.code==='KeyG');return}
  if(!shop.focused)return
  const work=$('#work')
  let target
  if(s.bagging&&/^[12]$/.test(e.key))target=$('#targets [aria-keyshortcuts="'+e.key+'"]')
  else if(e.key==='Escape'&&shop.equipment.held)target=work.querySelector('[data-action=cancel]')
  else if(!shop.equipment.held){
    if(e.code==='KeyF')target=work.querySelector('[data-action=advance]')
    if(e.code==='KeyB')target=work.querySelector('[data-action=bundle]')
    if(e.code==='KeyP'||e.key==='Escape'&&!s.paymentFold)target=work.querySelector('[data-action=minimize]')
    if(e.key==='Backspace')target=work.querySelector('[data-action=undo]')
    if(/^[1-4]$/.test(e.key))target=work.querySelectorAll('.cash-drawer button')[Number(e.key)-1]
  }
  if(!(target instanceof HTMLButtonElement))return
  e.preventDefault();e.stopPropagation()
  const held=shop.equipment.held?.id
  target.click()
  if(held)$('#targets [data-hit="'+held+'"]')?.focus({preventScroll:true})
  if(target.classList.contains('bill')||target.classList.contains('coin'))work.querySelector('[data-action=cash]')?.focus({preventScroll:true})
}
function launch(){
  shop=world({
    shopping,paused:()=>life?.visible(),
    focus(){if(shop&&input&&s)dock(s,shop)},
    resize(){
      s.fold=compact()||s.desktopFold
      hud(s)
      if(s.place==='pos')chat(s.speech)
    },
    layout(){input?.layout()},
    head(p){bubble(p,shop.equipment)},
    aim(x,y){input.aim(x,y)},
    cancel(){input?.cancel()},
    clean:scrub,arrive:arriveAtShelf,
    travelling(){dock(s,shop)},
    lost(){show('lost','그래픽 연결이 끊어졌어요','<p>연결이 돌아오면 이어서 할 수 있어요.</p>'+button('처음부터 다시 열기','reload'))},
    restored(){close();refresh()}
  })
  input=controls(shop,{
    preview(){dock(s,shop)},
    held(node){if(node){hint('');play('grab')}dock(s,shop)},
    noItem(){hint('먼저 옮길 물건을 집어요.')},
    miss(){hint('원래 자리에 놓았어요. 다시 집어 보세요.')},
    pick(id){
      if(!id)return
      if(id==='guest')converse()
      else if(id==='stock'&&shop.focused&&s.place==='pos'&&s.ready)show('inventory','가격표와 재고',inventoryList(s))
      else visit(id)
    },
    transfer,refresh,handle(id){if(id==='lift')takeBox()}
  })
  setInterval(schedule,1000)
}
document.addEventListener('click',action)
document.addEventListener('keydown',workKeys)
document.addEventListener('pointerdown',enable,{passive:true})
document.addEventListener('keydown',enable)
function enter(level,score,config){
  try{start(level,score,config)}catch(error){
    document.getElementById('arcade').hidden=false
    show('error','매장을 열 수 없어요','<p>WebGL 2를 지원하는 브라우저에서 그래픽 가속을 확인해 주세요.</p>'+button('다시 열기','reload'))
    console.error(error)
  }
}
// 간판·포장·금액은 최초 3D 장면을 만들 때 문자까지 한 번에 그린다.
try{await document.fonts.load('900 16px Town','우리동네 마트')}
catch{console.warn('내장 글꼴을 열지 못해 기기의 기본 글꼴로 표시합니다.')}
life=makeLife(enter,mail)
if(life)$('#startup').remove()
else{
  $('#startup').classList.add('unavailable')
  $('#opening-status').textContent='3D 매장을 열 수 없어요. 브라우저의 그래픽 가속과 WebGL 2 지원을 확인한 뒤 다시 열어 주세요.'
}
