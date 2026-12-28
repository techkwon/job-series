import {makeWorld} from './world.js'
import {makeUI,flow} from './ui.js'
import {sounds} from './sound.js'
import {firstPrint} from './film.js'
import {openShift,manualOpening,prepareItem,wrongPickup,ingredientFeedback,guidedBrew,compareCups,pickup,numberOf,swapLabels,wipeArea,inspectFloor,chooseCup,shelf,estimate,workload,deadline,decideCase,stepName,floorOptions,spendTime,tellWait,peak,fresh,decode,key,newDay,beginOrder,finishEvent,confirmCase,advance,current,stepsOf,supplies,confirmOrder,add,serve,leaveNote} from './orders.js'
const $=s=>document.querySelector(s),ui=makeUI()
let profile=fresh(),cached=null,warning='',readonly=false,stale=false
try{
  cached=localStorage.getItem(key)
  if(cached!==null){
    let value
    try{value=decode(JSON.parse(cached))}
    catch{value={p:profile,bad:['all']}}
    profile=value.p
    if(value.bad.length){
      localStorage.setItem(key+'.recovery',cached)
      warning=value.bad.includes('all')?'읽을 수 없는 기록을 따로 보관했어요. 새로 시작할 수 있어요.':'진행 중 손상된 근무만 따로 보관했습니다.'
    }
  }
}catch{readonly=true;warning='저장이 제한되어 이 창에서만 플레이할 수 있어요.'}
const audio=sounds(profile),button=ui.button,modal=ui.modal
const quiet=matchMedia('(prefers-reduced-motion: reduce)')
const reduced=()=>profile.slow||quiet.matches
let job=null,screen='title',running=false,replay=false,world,clock=0,age=0,prev=0
let ticketDrag=null,lockedPickup=null,cartonDrag=null,lockedCarton=null
let move=null,hold=null,wiping=false,hideAt=0,photographed=false,lockUntil=0,lockedButton=null,showUntil=0
function conflict(){
  stale=true;audio.music(false)
  ui.sheet('다른 창에서 근무 기록이 바뀌었어요','두 창의 기록이 겹치지 않게 멈췄어요.'+button('reload','기록 다시 열기'))
  $('.modal-top button').hidden=true
}
function save(){
  if(stale)return
  // 브라우저 저장소가 잠겨도 같은 창에서는 두 근무를 오갈 수 있다.
  if(job&&!replay)profile[job.free?'free':'story']=job
  if(readonly)return
  try{
    if(localStorage.getItem(key)!==cached){conflict();return}
    const data=JSON.stringify(profile)
    if(data!==cached)localStorage.setItem(key,data)
    cached=data
  }catch{readonly=true;warning='이 창에서는 계속할 수 있지만 자동 저장이 차단됐어요.'}
}
window.addEventListener('storage',e=>{if(e.key===key&&e.newValue!==cached)conflict()})
function music(){
  audio.music(running&&!document.hidden&&screen!=='title'&&!modal.open&&!stale,screen==='ending')
}
// 제조·전달대의 경고는 도구를 가리지 않도록 해당 작업의 도움말 자리에 둔다.
const feedback=$('#toast'),shell=$('#game')
function placeFeedback(host=shell){
  if(feedback.parentElement&&feedback.parentElement!==host)host.appendChild(feedback)
}
function tip(text,error=false){
  const el=feedback
  placeFeedback(error&&['brew','serve'].includes(screen)?board.querySelector('.instruction,.call-guide')||shell:shell)
  el.textContent=text;el.hidden=false;el.classList.toggle('bad',error)
  hideAt=error?Infinity:clock+4.5
  if(error)audio.play('err')
}
function paint(){
  // 버튼 묶음을 다시 그려도 키보드 사용자의 위치를 다음 동작으로 이어 준다.
  const before=document.activeElement
  const keyboard=before instanceof HTMLButtonElement&&before.matches(':focus-visible')
  placeFeedback()
  ui.render(profile,job,screen,warning,replay,reduced())
  if(!feedback.hidden&&feedback.classList.contains?.('bad'))placeFeedback(board.querySelector('.instruction,.call-guide')||shell)
  if(!keyboard||modal.open||before.getClientRects().length)return
  const root=screen==='title'?$('#choices'):['film','ending'].includes(screen)?$('#storyActions'):$('#board')
  const {act,id}=before.dataset
  const same=screen==='order'&&['menu','bag','dairy','temp','size'].includes(act)
    ?root.querySelector('[data-act="'+act+'"][data-id="'+id+'"]'):null
  const next=screen==='event'&&act==='check'&&current(job).event===8&&job.checks!==3?
    root.querySelector('[data-act=check][data-id="'+(1-Number(id))+'"]'):null
  // 새 판단에서 Enter를 한 번 더 눌러도 번호나 답이 임의로 제출되지 않는다.
  if(screen==='prep'&&job.clean&1&&!(job.clean&2)){
    root.querySelector('.prep-milk').focus({preventScroll:true})
    return
  }
  if(!next&&(screen==='serve'||screen==='cup'||screen==='event'&&!job.answered||screen==='clean'&&(job.clean===7||act==='wipe'))){
    const heading=root.querySelector('h2')
    heading.tabIndex=-1
    heading.focus({preventScroll:true})
    return
  }
  const final=screen==='brew'&&job.step===stepsOf(current(job)).length-1
  const preferred=screen==='order'?'.item.selected,.item':final?'.finish-key':screen==='brew'&&!guidance()?'.peek':'.tipmark,.primary:not(:disabled)'
  const focus=same||(next&&!next.disabled?next:null)||root.querySelector(preferred)||root.querySelector('button:not(:disabled)')
  focus?.focus({preventScroll:true})
}
function cancelHold(){
  hold=null;$('#pour').hidden=true;$('#pour').classList.remove('valve');$('#aim').hidden=true
  clearTicket();clearCarton()
  $('#aim').classList.remove('align','centered');$('#pour').classList.remove('alignment')
}
function render(next=job?.phase||'title',reset=true){
  cancelHold();wiping=false
  if(reset){age=0;photographed=false}
  screen=next
  if(!['brew','serve'].includes(screen))closeEstimate()
  if(screen==='title'){job=null;replay=false}
  if(!move)$('#warming').hidden=true
  $('#toast').hidden=true
  save();paint();music()
}
function begin(free=false,resume=false){
  replay=false
  job=(resume&&profile[free?'free':'story'])||newDay(free?profile.runs:0,free,undefined,3)
  render()
}
function next(){
  if(screen==='film'){
    if(job.beat<2)job.beat++
    else openShift(job)
  }else if(screen==='ending'){
    if(job.beat===4&&age<2.05&&!reduced()){age=2.22;audio.play('shutter');photographed=true;return}
    if(job.beat<5)job.beat++
    else{
      const wasReplay=replay
      if(!wasReplay)profile.story=null
      render('title')
      if(wasReplay)album()
      else ui.sheet('첫 필름을 다 썼다','<p>기사님께 사진을 한 장 드렸다. 손에 쥐여 주신 건 정류장 옆 식당의 점심 메뉴였다.</p><p>“내일은 거기서 보겠네, 서윤 씨.”</p><h3>다음 편 제안 · 한 상의 온도</h3><p>한 번에 여러 식탁이 손을 든다면, 어떤 부탁을 먼저 누구에게 전해야 할까?</p>'+button('album','내 사진첩')+button('close','시작 화면','','outline'))
      return
    }
    if(job.beat===5)profile.album=true
  }else if(screen==='reply')advance(job)
  else return
  render()
}
function finishDay(){
  if(job.free)job=newDay(profile.runs,true,undefined,3)
  else if(job.day===4){job.phase='ending';job.beat=3}
  else job=newDay(job.day+1)
  render()
}
function album(){
  ui.sheet('서윤의 사진첩',profile.album?
    '<img class="print" alt="첫차를 여는 손" src="'+firstPrint().toDataURL('image/jpeg',.91)+'"><p>손에 쥔 컵 하나를 따라가다 첫차를 여는 사람을 만났다.</p>'+
      button('download','첫 사진 저장')+button('replay','인화한 날 다시 보기','','outline'):
    '<p>다섯 번의 근무를 마치면 카메라를 고칠 수 있어요. 서윤이 허락을 구해 찍은 첫 사진을 이곳에 보관합니다.</p>'+button('close','확인'))
}
function wipe(index){
  if(!job||!wipeArea(job,index))return
  audio.play('wipe');save();paint()
}
// 현재 동작과 다음 한 번의 입력만 유지한다. 확인을 통과하기 전에는 잔이 달라지지 않는다.
const warming=$('#warming'),progressLine=$('#warming i'),progressName=$('#warming b')
function progressLabel(text,mode=''){
  warming.hidden=false;warming.className=mode
  if(progressName.textContent!==text)progressName.textContent=text
}
function reserve(which){
  const o=current(job),doing=stepName(o,move.key),after=stepsOf(o)[job.step+1]
  if(!after||which===move.key){
    progressLabel(doing+' 진행 중');return
  }
  if(move.pending){
    progressLabel(stepName(o,move.pending)+' 대기 중','queued');return
  }
  move.pending=which
  board.querySelector('[data-act=pour][data-id="'+which+'"]')?.classList.add('reserved')
  progressLabel(doing+' → '+stepName(o,which),'queued')
}
function clearReserve(){
  if(!move)return
  move.pending=''
  board.querySelector('.reserved')?.classList.remove('reserved')
  if(!reduced())progressLabel(stepName(current(job),move.key))
}
function supply(which,stamp=false,start=0,carry=null){
  if(screen!=='brew'||modal.open||stale)return
  if(move){reserve(which);return}
  warming.hidden=true
  const target=stepsOf(current(job))[job.step]
  if(target!==which){
    add(job,which);save()
    tip(ingredientFeedback(current(job),job.step,which,guidance()),true)
    return
  }
  $('#toast').hidden=true
  document.body.classList.add('busy')
  const duration=which==='heat'?1.09:which==='shot'?1.03:which==='lid'||which==='finish'?.48:.76
  move={key:which,f:start,start,held:start>0,stamp,carry,duration:reduced()?.06:duration,first:true,pending:''}
  if(!reduced()){
    progressLine.style.transform='scaleX('+start+')'
    progressLabel(stepName(current(job),which))
  }
  audio.play(which==='heat'?'foam':['shot','ice','foam','lid','finish'].includes(which)?which:'pour')
}
function completePour(){
  const m=move
  move=null
  document.body.classList.remove('busy')
  if(add(job,m.key)&&m.stamp)job.skill++
  render()
  if(m.stamp)tip('정량 도장 +1')
  if(m.pending&&job.phase==='brew')supply(m.pending)
  else if(job.phase==='brew'&&!reduced()){
    progressLabel('✓ '+stepName(current(job),m.key)+' 완료','done')
    showUntil=clock+1.08
  }
}
function pause(){
  closeEstimate();cancelHold();clearReserve();wiping=false;save();if(stale)return
  ui.sheet('잠깐 쉬어 가요',button('close','계속하기')+button('help','근무 안내','','outline')+
    button('settings','환경 설정','','outline')+button('fullscreen',document.fullscreenElement?'전체 화면 해제':'전체 화면','','outline')+button('diary','근무 수첩','','outline')+button('title','시작 화면','','outline')+
    '<p class="muted">'+(warning||'작업 기록은 이 브라우저에 자동 저장됩니다.')+'</p>')
  music()
}
async function toggleFullscreen(){
  try{
    if(document.fullscreenElement)await document.exitFullscreen()
    else await document.documentElement.requestFullscreen()
  }catch{tip('이 창에서는 브라우저 메뉴의 전체 화면을 이용해 주세요.')}
}
document.addEventListener('fullscreenchange',()=>{
  const state=!!document.fullscreenElement
  $('#full').setAttribute('aria-pressed',String(state))
  $('#full span').textContent=state?'전체 화면 해제':'전체 화면'
})
function guidance(){
  return guidedBrew(profile,job)
}
function caseAction(action,id){
  const e=current(job).event
  const ok=action==='safety'?decideCase(job,id):confirmCase(job,id)
  if(!ok){
    audio.play('err')
    render(screen)
    return
  }
  if(job.caseReady&&e!==6)finishEvent(job)
  audio.play('click')
  render(screen)
}

// 안내는 제조 중에도 열 수 있다. 대화 시점의 작업량을 기준으로 남은 시간을 판단한다.
const estimateBox=$('#estimate')
function closeEstimate(){
  estimateBox.hidden=true
  $('#announce').setAttribute('aria-expanded','false')
  if(!$('#announce').disabled)$('#announce').textContent='대기 안내'
}
function offerEstimate(){
  if(!job||!['brew','serve'].includes(screen)||!peak(job)||job.warned||job.waitMs>=deadline(job)||modal.open)return
  if(!estimateBox.hidden){closeEstimate();return}
  const tool=move?.key||hold?.key||stepsOf(current(job))[job.step]
  estimateBox.classList.toggle('opposite',['shot','ice','vanilla','berry','choco'].includes(tool))
  estimateBox.dataset.expected=String(estimate(job))
  $('#remaining').textContent='남은 작업 '+workload(job)+'단계'
  $('#announce').textContent='접기'
  $('#announce').setAttribute('aria-expanded','true')
  $('#toast').hidden=true
  estimateBox.hidden=false
}
function acceptEstimate(id){
  if(estimateBox.hidden||modal.open)return
  const minutes=Number(id),load=Number(estimateBox.dataset.expected)
  closeEstimate()
  if(!tellWait(job,minutes,load))return
  save();ui.pace(job,true)
  tip('“약 '+minutes+'분 더 걸려요. 준비되면 바로 불러 드릴게요.”')
  audio.play('click')
}

function act(a,id){
  if(a==='reload'){location.reload();return}
  if(!running||stale)return
  audio.wake()
  if(a==='announce'){offerEstimate();return}
  if(a==='promise'){acceptEstimate(id);return}
  if(a==='fullscreen'){toggleFullscreen();return}
  if(a==='pause'){pause();return}
  if(a==='settings'){ui.settings(profile);return}
  if(['mute','slow','light','assist','untimed'].includes(a)){
    profile[a==='mute'?'muted':a]=!profile[a==='mute'?'muted':a]
    if(job&&['brew','serve'].includes(screen)&&(profile.untimed||reduced()))job.noClock=true
    save();ui.settings(profile);return
  }
  if(a==='help'){ui.help();return}
  if(a==='diary'){ui.diary(profile,job);return}
  if(a==='reviews'&&job){ui.reviews(job);music();return}
  if(a==='album'){album();return}
  if(a==='download'&&profile.album){
    const anchor=document.createElement('a')
    anchor.download='한서윤-첫차를-여는-손.jpg';anchor.href=firstPrint().toDataURL('image/jpeg',.96)
    document.body.appendChild(anchor);anchor.click();anchor.remove();audio.play('shutter');return
  }
  if(modal.open)modal.close()
  if(a==='close')return
  if(a==='title'){
    move=null;document.body.classList.remove('busy')
    render('title');return
  }
  if(a==='tray'&&screen==='brew'&&!hold){ui.tray(job);return}
  if(a==='pour'&&!hold){supply(id);return}
  if(move||hold)return
  if(a==='start'&&profile.story){
    ui.sheet('이야기를 다시 시작할까요?','진행 중인 이야기만 바뀝니다. 모은 기록과 자유 근무는 남아요.'+button('resume','이어서 하기')+button('fresh','첫날부터 시작','','outline'));return
  }
  if(a==='start'||a==='fresh'||a==='resume'){begin(false,a==='resume');return}
  if(a==='free'){
    if(!profile.days&&!profile.album){
      ui.sheet('자유 근무','첫날을 마치면 새로운 손님과 달라지는 주문으로 계속 일할 수 있어요.'+button('close','확인'));return
    }
    begin(true,!!profile.free);return
  }
  if(a==='replay'&&profile.album){
    replay=true;job=newDay(4);job.beat=3;job.phase='ending'
    render();return
  }
  if(!job)return
  if(a==='skip'&&screen==='film'){openShift(job);render();return}
  if(a==='manual-prep'&&screen==='prep'&&manualOpening(job)){render();return}
  if(a==='next'){next();return}
  if(a==='wipe'){
    if(/^[0-2]$/.test(id))wipe(Number(id))
    return
  }
  if(a==='date-only'&&screen==='prep'&&!(job.clean&2)){
    $('#toast').hidden=true
    const note=board.querySelector('.thought')
    note.textContent='기한만으로는 보관 상태를 알 수 없어요. 냉장 기록과 포장도 확인해요.'
    note.classList.add('prep-alert')
    board.querySelector('[data-act=date-only]').classList.add('rejected')
    return
  }
  if(a==='prep'&&screen==='prep'){
    if(!/^[0-2]$/.test(id)||!prepareItem(job,Number(id)))return
    if(job.phase!=='prep'){audio.play('door');render();return}
    audio.play('click');render(screen,false)
    tip(['교대 수첩을 읽었어요.','두 팩 모두 냉장 기록과 밀봉에 이상 없어요.','세척한 얼음주걱을 준비했어요.'][id])
    return
  }
  if(a==='begin'&&job.clean===7&&screen==='prep'){
    beginOrder(job);audio.play('door');render();return
  }
  if(a==='dry'&&screen==='event'){
    const ok=inspectFloor(job,Number(id))
    audio.play(ok?'click':'err');render(screen,ok);return
  }
  if((a==='check'||a==='safety')&&screen==='event'&&!job.answered&&!job.caseReady){
    caseAction(a,Number(id));return
  }
  if(a==='event'&&screen==='event'&&job.answered){
    finishEvent(job);audio.play('click');render();return
  }
  if(a==='recipe'&&screen==='brew'){ui.recipe(job);music();return}
  if(screen==='order'){
    if(a==='pay'){
      const before=job.misses
      const err=confirmOrder(job)
      if(err){save();tip(err,job.misses>before);return}
      job.noClock=profile.untimed||reduced()
      audio.play('paid');render();return
    }
    if(a==='menu'){
      job.menu=Number(id)
      if(job.menu===5&&job.cold===false)job.cold=null
      if(job.menu===0)job.oat=false
    }else if(a==='temp')job.cold=id==='1'
    else if(a==='dairy'&&job.menu>0)job.oat=id==='1'
    else if(a==='size'&&current(job).event===1)job.size=id==='1'?'regular':'small'
    else if(a==='bag')job.toGo=id==='1'
    else return
    audio.play('click');render(screen,false);return
  }
  if(a==='cup'&&screen==='cup'){
    const picked=chooseCup(job,id)
    audio.play(picked?'click':'err')
    render(job.phase,picked)
    return
  }
  if(a==='swap'&&screen==='serve'&&swapLabels(job)){
    audio.play('click');render(screen,false);return
  }
  if(a==='serve'&&screen==='serve'){
    const dual=compareCups(job)
    if(!serve(job,dual?id:Number(id))){
      save()
      paint()
      if(dual)audio.play('err')
      else tip(wrongPickup(job,Number(id)),true)
      return
    }
    audio.play('door');render();return
  }
  if((a==='settle'||a==='inspect')&&screen==='clean'&&job.clean===7){
    const done=leaveNote(profile,job,a==='settle',Number(id))
    audio.play(done?'paid':a==='settle'?'click':'err')
    render(job.phase,done)
    return
  }
  if(a==='continue'&&screen==='report')finishDay()
}
// 마우스와 터치를 번갈아 쓰는 기기에서도 마지막 터치가 다음 판의 선택처럼 남지 않게 한다.
document.addEventListener('pointerdown',e=>{
  const touch=e.pointerType==='touch'||e.pointerType==='pen'
  document.body.classList.toggle('touch',touch)
  // 터치 드래그는 놓을 때까지 포커스를 옮기지 않는 브라우저가 있다.
  const before=document.activeElement
  if(touch&&before instanceof HTMLElement&&board.contains(before))before.blur()
},true)
document.addEventListener('pointermove',e=>{
  if(e.pointerType==='mouse')document.body.classList.remove('touch')
})
document.addEventListener('click',e=>{
  if(!(e.target instanceof Element))return
  const edge=e.target.closest('[data-edge]')
  if(edge instanceof HTMLElement&&screen==='event'&&current(job).event===6&&job.clean===7&&!job.answered){
    const test=floorOptions(job)
    act('dry',test.side===edge.dataset.edge?test.correct:(test.correct+2)%3);return
  }
  const handoff=e.target.closest('[data-pickup]')
  if(handoff instanceof HTMLElement&&screen==='serve'&&compareCups(job)){
    if(handoff===lockedPickup&&e.detail&&performance.now()<lockUntil)return
    act('serve',handoff.dataset.pickup);return
  }
  const vessel=e.target.closest('[data-cup]')
  if(vessel instanceof HTMLElement&&screen==='cup'){
    act('cup',shelf(job)[Number(vessel.dataset.cup)])
    return
  }
  const counter=e.target.closest('[data-counter]')
  if(counter instanceof HTMLElement&&!counter.hidden){
    if(counter===lockedCarton&&e.detail&&performance.now()<lockUntil)return
    const action=screen==='prep'?'prep':'check'
    const control=document.querySelector('#board button[data-act="'+action+'"][data-id="'+counter.dataset.counter+'"]')
    if(control instanceof HTMLButtonElement)control.click()
    return
  }
  const b=e.target.closest('[data-act]')
  if(!(b instanceof HTMLButtonElement)||b.disabled)return
  if(b===lockedButton&&e.detail&&performance.now()<lockUntil)return
  act(b.dataset.act,b.dataset.id)
})
const board=$('#board'),gauge=$('#pour')
gauge.setAttribute('role','status')
// 키와 터치가 동일한 시계와 경계를 쓰며, 도구는 재료가 나오기 직전까지만 당긴다.
const tapTime=300,fillTime=1100,readyTime=tapTime+.55*fillTime,limit=tapTime+.85*fillTime
function measure(key,elapsed){
  const progress=Math.min(1,Math.max(0,(elapsed-tapTime)/fillTime))
  const ready=elapsed>=readyTime&&elapsed<=limit
  const fraction=(key==='shot'?.417:.155)*Math.min(1,progress/.55)
  return {key,progress,ready,fraction}
}
function releasePour(key,elapsed){
  // 같은 경계에서 키와 포인터 모두 도장을 주며, 놓친 경우에는 자동으로 계량한다.
  if(reduced())return supply(key,elapsed>=readyTime)
  const {ready,fraction}=measure(key,elapsed)
  supply(key,ready,fraction)
}
// 제조대 카메라로 투영한 컵의 범위를 쓴다. 화면 밖에서 놓으면 원래 주문은 유지한다.
const aim=$('#aim'),counter=$('#view')
// 첫 근무의 종이 전표와 이후의 두 번호표를 같은 동작으로 옮긴다.
// 실제로 놓은 대상만 채점한다. 꺼내 보기와 도중 취소에는 감점이 없다.
const stub=$('#receiptFloat')
function clearTicket(){
  ticketDrag?.over?.classList.remove('receiving')
  ticketDrag=null;stub.hidden=true
}
// 보관을 확인한 뒤 팩을 앞줄로 당긴다. 반대 방향이나 도중 취소는 점검으로 치지 않는다.
function clearCarton(){
  cartonDrag=null
  counter.classList.remove('pulling','at-front')
}
function pullCarton(e){
  const grip=cartonDrag
  if(!grip||grip.id!==e.pointerId)return
  const dx=e.clientX-grip.x,dy=e.clientY-grip.y
  if(!grip.moved&&Math.hypot(dx,dy)<10)return
  grip.moved=true
  grip.progress=Math.min(1,Math.max(0,dy/grip.distance))
  grip.ready=grip.progress>=.7&&Math.abs(dx)<grip.width
  counter.classList.add('pulling')
  counter.classList.toggle('at-front',grip.ready)
}
counter.addEventListener('pointerdown',e=>{
  if(ticketDrag||cartonDrag||modal.open||stale||!e.isPrimary||e.button!==0||!(e.target instanceof Element))return
  if(screen==='event'&&!job.answered&&current(job).event===0){
    const origin=e.target.closest('[data-counter]')
    if(!(origin instanceof HTMLElement)||origin.hidden)return
    const box=counter.getBoundingClientRect()
    lockedCarton=null
    cartonDrag={origin,id:e.pointerId,index:Number(origin.dataset.counter),x:e.clientX,y:e.clientY,
      distance:Math.min(108,box.height*.207),width:Math.min(114,box.width*.222),progress:0,moved:false,ready:false}
    origin.setPointerCapture(e.pointerId)
    return
  }
  if(screen!=='serve')return
  const origin=e.target.closest('#receiptGrab,[data-pickup]')
  if(!(origin instanceof HTMLElement))return
  lockedPickup=null
  const side=origin.dataset.pickup
  const number=side?pickup(job).cards[Number(side==='right')].number:numberOf(job)
  ticketDrag={origin,side,x:e.clientX,y:e.clientY,id:e.pointerId,over:null}
  stub.textContent=number+'번'
  origin.setPointerCapture(e.pointerId)
})
function moveTicket(e){
  const pick=ticketDrag
  if(!pick||pick.id!==e.pointerId)return
  if(stub.hidden&&Math.hypot(pick.x-e.clientX,pick.y-e.clientY)<9)return
  stub.hidden=false
  // 전표를 떨어뜨릴 칸은 강조하되, 손끝에 붙은 표가 작업판의 설명과 버튼을 가리지 않게 한다.
  const panel=board.getBoundingClientRect()
  const limitX=panel.left>0?panel.left:innerWidth
  const limitY=panel.left>0?innerHeight:panel.top
  const near=e.clientY-(pick.side?Math.min(112,innerHeight*.135):24)
  stub.style.left=Math.max(45,Math.min(limitX-45,e.clientX))+'px'
  stub.style.top=Math.max(65,Math.min(limitY-10,near))+'px'
  const selector=pick.side?'[data-pickup]':'[data-act=serve]'
  const hit=document.elementFromPoint(e.clientX,e.clientY)?.closest(selector)
  const next=hit&&hit!==pick.origin?hit:null
  if(pick.over!==next){
    pick.over?.classList.remove('receiving')
    pick.over=next
    next?.classList.add('receiving')
  }
}
counter.addEventListener('pointermove',e=>cartonDrag?pullCarton(e):moveTicket(e))
counter.addEventListener('pointerup',e=>{
  if(cartonDrag?.id===e.pointerId){
    const grip=cartonDrag
    pullCarton(e);clearCarton()
    if(!grip.moved)return
    lockedCarton=grip.origin;lockUntil=performance.now()+330
    if(grip.ready&&!modal.open&&!stale)act('check',grip.index)
    return
  }
  const pick=ticketDrag
  if(!pick||pick.id!==e.pointerId)return
  moveTicket(e)
  const dragged=!stub.hidden
  clearTicket()
  if(!dragged||modal.open||stale)return
  lockedPickup=pick.origin;lockUntil=performance.now()+330
  if(!pick.over)return
  if(pick.side)act('swap')
  else act('serve',pick.over.dataset.id)
})
counter.onlostpointercapture=counter.onpointercancel=e=>{
  if(ticketDrag?.id===e.pointerId)clearTicket()
  if(cartonDrag?.id===e.pointerId)clearCarton()
}
window.addEventListener('resize',()=>{clearTicket();clearCarton()})
function pointAtCup(x,y){
  const target=world.cupTarget
  if(!target)return null
  const box=counter.getBoundingClientRect()
  const u=(x-box.left-target.x)/target.rx,v=(y-box.top-target.y)/target.ry
  const inside=u*u+v*v<=1
  return {inside,u,v}
}
const balanceTime=540
function pointTool(e){
  const h=hold
  if(h?.id!==e.pointerId||!h.button)return
  if(!h.drag){
    const box=h.button.getBoundingClientRect()
    if(Math.hypot(e.clientX-h.x,e.clientY-h.y)<12||e.clientX>=box.left&&e.clientX<=box.right&&e.clientY>=box.top&&e.clientY<=box.bottom)return
  }
  if(h.key==='heat'){
    const progress=Math.max(0,Math.min(1,(h.y-e.clientY)/92))
    h.drag={progress,inside:progress>=.68&&Math.abs(e.clientX-h.x)<=88}
    return
  }
  const hit=pointAtCup(e.clientX,e.clientY)
  if(!hit)return
  const {x,y,rx,ry}=world.cupTarget
  const finish=h.key==='finish',lid=h.key==='lid'
  const pitcher=['water','milk','oat'].includes(h.key)&&!move&&stepsOf(current(job))[job.step]===h.key
  const centered=pitcher&&hit.u*hit.u+hit.v*hit.v<=.12
  if(centered)h.centerAt??=performance.now()
  else h.centerAt=null
  const fraction=finish?.42:lid?.38:h.key==='shot'?.417:pitcher?.135-.019*Math.max(-1,Math.min(1,hit.v)):.155
  h.drag={...hit,fraction,pitcher}
  aim.classList.toggle('align',pitcher)
  aim.classList.toggle('centered',centered)
  aim.hidden=false
  aim.style.left=x+'px';aim.style.top=y+'px'
  aim.style.width=2*rx+'px';aim.style.height=2*ry+'px'
  aim.classList.toggle('inside',hit.inside)
  aim.firstElementChild.textContent=hit.inside?(finish?'받침에 놓기':lid?'눌러 닫기':'놓으면 담겨요'):'컵에 맞추세요'
}
function meter(now){
  if(!hold||move)return null
  const {drag,key}=hold,elapsed=now-hold.start,slow=reduced()
  if(key==='heat'){
    if(!drag)return null
    const valid=stepsOf(current(job))[job.step]===key
    gauge.hidden=false
    gauge.classList.add('valve')
    gauge.classList.toggle('ready',valid&&drag.inside)
    gauge.querySelector('div').hidden=slow
    gauge.querySelector('i').style.left=drag.progress*100+'%'
    const label=gauge.querySelector('b')
    const hint=!valid?'주문과 제조 단계를 먼저 확인해요':drag.inside?'놓으면 '+stepName(current(job),key):'위로 밀어 손잡이 열기'
    if(label.textContent!==hint)label.textContent=hint
    return slow||!valid?null:{key,fraction:.268*drag.progress,progress:drag.progress,ready:drag.inside}
  }
  if(drag?.pitcher){
    const progress=hold.centerAt==null?0:Math.max(0,Math.min(1,(now-hold.centerAt)/balanceTime))
    const ready=progress>=1||slow&&elapsed>=readyTime&&drag.inside
    gauge.hidden=false
    gauge.classList.add('alignment')
    gauge.classList.toggle('ready',ready)
    gauge.querySelector('div').hidden=slow
    gauge.querySelector('i').style.left=progress*100+'%'
    const hint=!drag.inside?'컵 안에 놓거나 밖에서 취소해요':ready?'지금 놓으면 정량 도장!':progress?'중심을 유지해요':'가운데에 잠깐 맞추면 정량 도장'
    const label=gauge.querySelector('b')
    if(label.textContent!==hint)label.textContent=hint
    return slow?null:{key,progress,ready,drag,fraction:drag.fraction}
  }
  const end=key==='finish'||key==='lid'
  if(!drag&&(elapsed<=tapTime||end))return null
  const value=measure(key,elapsed)
  gauge.hidden=end||elapsed<=tapTime||slow&&elapsed<readyTime
  gauge.querySelector('div').hidden=slow
  gauge.classList.toggle('ready',slow||value.ready)
  const hint=drag&&!drag.inside?'컵 안으로 끌어오세요':slow?'정량 준비 완료! 이제 놓으세요.':value.ready?'지금 놓으세요!':elapsed>limit?'놓으면 자동 계량':'초록 구간에서 놓기'
  const text=supplies[key]+' · '+hint
  const label=gauge.querySelector('b')
  if(!gauge.hidden&&label.textContent!==text)label.textContent=text
  if(slow)return null
  gauge.querySelector('i').style.left=value.progress*100+'%'
  return drag?{...value,drag,fraction:drag.fraction}:value
}
board.addEventListener('pointerdown',e=>{
  if(hold||e.button!==0||stale||modal.open||!e.isPrimary||screen!=='brew'||!(e.target instanceof Element))return
  const b=e.target.closest('[data-act=pour]')
  if(!(b instanceof HTMLButtonElement)||b.disabled)return
  $('#toast').hidden=true
  if(!move)warming.hidden=true
  hold={key:b.dataset.id,id:e.pointerId,start:performance.now(),button:b,x:e.clientX,y:e.clientY}
  b.setPointerCapture(e.pointerId)
})
board.addEventListener('pointermove',pointTool)
board.addEventListener('pointerup',e=>{
  if(hold?.id!==e.pointerId)return
  const h=hold,elapsed=performance.now()-h.start
  const box=h.button.getBoundingClientRect()
  if(h.drag)pointTool(e)
  cancelHold();lockedButton=h.button;lockUntil=performance.now()+300
  const end=h.key==='finish'||h.key==='lid'
  if(h.key==='heat'){
    if(h.drag&&!h.drag.inside)return
    if(!h.drag&&Math.hypot(h.x-e.clientX,h.y-e.clientY)>25)return
    supply(h.key,false,h.drag&&!reduced()?.268*h.drag.progress:0)
    return
  }
  if(h.drag){
    if(!h.drag.inside){tip('컵을 벗어났어요. 다시 끌거나 한 번 눌러요.');return}
    const balanced=h.centerAt!=null&&performance.now()-h.centerAt>=balanceTime
    const timed=reduced()?elapsed>=readyTime:!h.drag.pitcher&&measure(h.key,elapsed).ready
    supply(h.key,!end&&(balanced||timed),reduced()?0:h.drag.fraction,h.drag.pitcher?h.drag:null)
    return
  }
  if(Math.hypot(h.x-e.clientX,h.y-e.clientY)>6&&(e.clientX<box.left-6||e.clientX>box.right+6||e.clientY<box.top-6||e.clientY>box.bottom+6))return
  if(end)supply(h.key)
  else releasePour(h.key,elapsed)
})
counter.addEventListener('click',e=>{
  if(screen!=='brew'||stale||hold||modal.open||e.target!==$('#world'))return
  const key=stepsOf(current(job))[job.step+Number(!!move)]
  if((key==='finish'||key==='lid')&&pointAtCup(e.clientX,e.clientY)?.inside)supply(key)
})
board.onlostpointercapture=board.onpointercancel=e=>{
  if(hold?.id===e.pointerId)cancelHold()
}
const marks=$('#spots')
const scrub=e=>{
  const mark=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-wipe]')
  if(mark instanceof HTMLButtonElement)wipe(Number(mark.dataset.wipe))
}
marks.onpointerdown=e=>{if(stale||modal.open||e.button!==0)return;wiping=true;marks.setPointerCapture(e.pointerId);scrub(e)}
marks.onpointermove=e=>{if(wiping&&!stale&&!modal.open)scrub(e)}
marks.onpointerup=marks.onpointercancel=marks.onlostpointercapture=()=>{wiping=false}
marks.onclick=e=>{if(e.target instanceof HTMLButtonElement&&e.detail===0)wipe(Number(e.target.dataset.wipe))}
modal.oncancel=e=>{if(stale)e.preventDefault()}
modal.onclose=()=>{prev=performance.now();paint();music()}
document.addEventListener('keydown',e=>{
  if(e.repeat&&e.key==='Enter'&&e.target instanceof HTMLButtonElement){e.preventDefault();return}
  if(e.repeat||stale||modal.open||!running||e.altKey||e.metaKey||e.ctrlKey)return
  const k=e.key
  if((k.toLowerCase()==='a'||e.code==='KeyA')&&['serve','brew'].includes(screen)){e.preventDefault();offerEstimate();return}
  if(!estimateBox.hidden){
    if(k==='Escape'){e.preventDefault();closeEstimate();return}
    if(['1','2','3'].includes(k)){e.preventDefault();acceptEstimate(k);return}
  }
  if(k==='Escape'&&screen!=='title'){e.preventDefault();pause();return}
  if(hold||ticketDrag||cartonDrag)return
  if(screen==='brew'&&(k.toLowerCase()==='f'||e.code==='KeyF'||k==='Enter'&&
    (e.target===document.body||e.target instanceof Element&&e.target.matches('[data-act=pour],.peek')))){
    const target=stepsOf(current(job))[job.step+Number(!!move)]
    if(target==='finish'||target==='lid'){
      e.preventDefault()
      board.querySelector('.finish-key').focus({preventScroll:true})
      supply(target);return
    }
  }
  if(screen==='serve'&&compareCups(job)&&(['1','2'].includes(k)||e.code==='KeyX')){
    e.preventDefault()
    if(e.code==='KeyX')act('swap')
    else act('serve',k==='1'?'left':'right')
    return
  }
  if(screen==='cup'&&/^[1-4]$/.test(k)){
    e.preventDefault()
    act('cup',shelf(job)[Number(k)-1])
    return
  }
  if(screen==='brew'&&k==='0'){
    e.preventDefault();board.querySelector('[data-id=heat]').focus({preventScroll:true})
    supply('heat');return
  }
  if(screen==='brew'&&flow[Number(k)-1]){
    e.preventDefault()
    const key=flow[Number(k)-1]
    const button=board.querySelector('[data-id="'+key+'"]')
    if(button.matches('.drawer-item')&&!button.offsetWidth)ui.tray(job)
    button.focus({preventScroll:true})
    $('#toast').hidden=true
    if(!move)warming.hidden=true
    hold={key,code:e.code,start:performance.now()}
  }
  if(screen==='order'&&Number(k)>=1&&Number(k)<=6){
    const id=String(Number(k)-1)
    act('menu',id)
    board.querySelector('[data-act=menu][data-id="'+id+'"]').focus({preventScroll:true})
  }
  if(k==='Enter'&&e.target===document.body){
    e.preventDefault()
    if(screen==='title')$('#choices button').click()
    else if(screen!=='brew')$('#storyActions button:last-child:is(:not([hidden]))')?.closest('section:not([hidden])')?
      act('next'):board.querySelector('button.primary:not(:disabled),button.prep:not(:disabled)')?.click()
  }
})
document.addEventListener('keyup',e=>{
  if(!hold||hold.code!==e.code)return
  const {key,start}=hold
  cancelHold()
  releasePour(key,performance.now()-start)
})
window.addEventListener('blur',()=>{cancelHold();clearReserve();wiping=false})
quiet.addEventListener('change',()=>{cancelHold();if(running)paint()})
document.addEventListener('visibilitychange',()=>{
  prev=performance.now();cancelHold();clearReserve();wiping=false
  if(document.hidden&&running&&!stale)save()
  music()
})
function tick(now){
  requestAnimationFrame(tick)
  if(!running||document.hidden||modal.open||!$('#error').hidden)return
  const elapsed=(now-prev)/1000,dt=Math.min(.1,elapsed)
  if(dt<(move||hold||cartonDrag?1/61:1/31))return
  if(job&&['brew','serve'].includes(screen)){
    if(reduced()||profile.untimed)job.noClock=true
    if(peak(job)){
      const checkpoint=Math.floor(job.waitMs/3000)
      spendTime(job,now-prev)
      ui.pace(job)
      if(job.waitMs>=deadline(job)&&!estimateBox.hidden)closeEstimate()
      if(Math.floor(job.waitMs/3000)!==checkpoint)save()
    }
  }
  prev=now;age+=dt;clock+=dt
  if(clock>=hideAt)$('#toast').hidden=true
  const live=meter(now)
  if(move){
    // 부하로 프레임 간격이 길어져도 추출과 준비가 게임 시계보다 느려지지 않는다.
    move.f=Math.min(1,move.f+(move.first?dt:elapsed)/move.duration)
    move.first=false
    if(!reduced())progressLine.style.transform='scaleX('+move.f+')'
    if(move.f===1){
      // 다음 재료를 쥔 채로 단계가 끝나면 손을 놓을 때까지 기존 포인터 캡처를 보존한다.
      if(hold)progressLabel('다음 동작 · 놓으면 자동 계량','queued')
      else completePour()
    }
  }else if(!warming.hidden&&clock>=showUntil)warming.hidden=true
  if(screen==='ending'&&job.beat===4&&!photographed&&age>=2){photographed=true;audio.play('shutter')}
  world.draw({job,screen,profile:{slow:reduced(),light:profile.light,assist:guidance()},t:clock,age,moving:move,live,carton:cartonDrag})
}
function boot(){
  if(running||!world)return
  $('#intro').hidden=true;running=true;prev=performance.now();paint()
}
$('#intro').onclick=boot
try{
  await document.fonts.ready
  world=makeWorld($('#world'),marks)
  setTimeout(boot,1750)
  requestAnimationFrame(tick)
}catch(err){
  console.error(err);$('#error').hidden=false
}
