import {edition,chapters} from './work.js'
import {key,fresh,start,nextShift,encode,decode,restore,station,remaining,controls,drill,finished,advance,choose,answer,settle,actionable,canWalk,formatTime,carryLimit,recheckDue,checkMeal,loggingPlace,quickResult} from './model.js'
import {makeWorld} from './world.js'
import {makeUI,btn,choicesFor} from './ui.js'
import {origin,nearest,walk,arrows,travel,route,paddle,openSide} from './walk.js'
import {sounds} from './sound.js'
import {meta} from './special.js'
import {gesture,distance} from './hands.js'
import {transfer,replaceProfile} from './transfer.js'
import {advise,planMove,commitMove,newPuzzle,stepBack,puzzleSave,replayPuzzle,recordPuzzle} from './challenge.js'

const $=s=>document.querySelector(s)
const ui=makeUI(),sound=sounds(),modal=ui.modal
const zone=$('#view'),panel=$('#board'),ghost=$('#floating'),notice=$('#notice')
let p=fresh(),cached=null,warning='',stale=false,restricted=false
try{
  cached=localStorage.getItem(key)
  if(cached){
    let restored
    try{restored=decode(JSON.parse(cached))}
    catch{restored={p:fresh(),bad:['all']}}
    p=restored.p
    if(restored.bad.length){
      localStorage.setItem(key+'.recovery',cached)
      warning=restored.bad.includes('all')?'손상된 기록을 따로 보관했어요. 새로 시작하거나 기록 파일을 불러오세요.':'읽을 수 없는 근무는 따로 보관했어요. 남은 기록으로 계속해요.'
    }
  }
}catch{restricted=true;warning='자동 저장을 사용할 수 없어 이 창에서만 진행합니다.'}
let g=null,screen='title',replay=false,world,running=false
let selected='',assist=0,move=null,press=null,drag=null,traveling=null,actorPos=origin()
let pendingCode=0,preview=null,retainedReport=null,inspect=false,survey=0,againstCart=false
let age=0,t=0,last=0,expires=0,foot=0,flashed=false
const keys=new Set(),system=matchMedia('(prefers-reduced-motion:reduce)')
const reduced=()=>system.matches||p.slow
let pad=[0,0]
const resetPad=paddle($('#pad'),value=>{pad=value})
const blocked=()=>!running||modal.open||!!move||!!traveling||stale
const walkable=()=>screen==='work'&&canWalk(g)&&!recheckDue(g)
function stopMotion(){keys.clear();resetPad();actorPos.speed=0;release()}
function syncMusic(){
  sound.music(running&&!document.hidden&&screen!=='title'&&!modal.open&&!stale,screen==='ending',p)
}
function conflict(){
  stale=true;stopMotion();syncMusic()
  ui.sheet('다른 창의 기록이 변경됐어요','기록이 겹치지 않도록 이쪽 근무를 멈췄어요.'+btn('reload','최신 기록 불러오기'))
  $('.mhead button').hidden=true
}
window.addEventListener('storage',e=>{if($('#error').hidden&&!stale&&(e.key===null||e.key===key)&&e.newValue!==cached)conflict()})
function store(){
  if(g?.special)p.puzzle=finished(g)?null:puzzleSave(g)
  else if(g&&!replay&&!g.review)p[g.free?'free':'story']=encode(g)
  if(restricted||stale)return
  try{
    if(localStorage.getItem(key)!==cached){conflict();return}
    const data=JSON.stringify(p)
    if(data!==cached)localStorage.setItem(key,data)
    cached=data
  }catch{restricted=true;warning='저장이 제한되어 이 창 안에서만 진행돼요.'}
}
const fileAction=transfer(ui,btn,()=>p,(next,prior)=>{
  let result
  try{result=replaceProfile(localStorage,cached,prior,p,next)}catch{return 'retry'}
  if(result==='changed')conflict()
  else if(result==='saved'){
    cached=JSON.stringify(next);p=next;warning='';restricted=false
    paint();syncMusic()
  }
  return result
},()=>stale||!!g)
function clearMiss(){
  for(const button of document.querySelectorAll('[data-miss]'))button.removeAttribute('data-miss')
}
function toast(text,error=false){
  notice.textContent=text;notice.hidden=false;expires=t+Math.max(2.65,Math.min(5,text.length*.092))
  notice.classList.toggle('bad',error)
  if(error)sound.play('miss')
}
function paint(){
  ui.render(p,g,warning,replay,selected,assist,inspect,survey)
  document.body.classList.toggle('slow',reduced())
}
function display(reset=true){
  survey=0
  clearMiss()
  if(reset||!g||!station(g)?.plates||finished(g))inspect=false
  $('#world').classList.remove('grabbable')
  notice.hidden=true;assist=0
  stopMotion()
  move=null;traveling=null
  document.body.classList.remove('busy')
  $('#action').hidden=true
  if(reset){actorPos=origin();age=0;flashed=false;panel.scrollTop=0;againstCart=false}
  if(g?.phase==='work'&&station(g).lane&&canWalk(g))actorPos.x=openSide(station(g).lane)
  screen=g?.phase||'title'
  if(screen==='work'){
    const pending=remaining(g)
    selected=pending.find(i=>i.id===selected)?.id??pending[0]?.id??''
  }else selected=''
  if(!replay)store()
  paint();syncMusic()
}
function home(){
  g=null;retainedReport=null;replay=false;display()
}
function play(free=false,again=false,chapter=0){
  replay=false
  const saved=again&&p[free?'free':'story']
  g=saved?restore(saved,free):free?nextShift(p):start(chapter)
  display()
}
function puzzle(level,roll){
  replay=false;selected='';pendingCode=0
  g=newPuzzle(level,roll)
  display()
}
function pickPuzzle(id){
  const level=Number(id)
  if(!Number.isInteger(level)||level<0||level>2)return
  const field=$('#puzzle-code')
  const value=field.value.trim()
  if(value&&!/^[1-9][0-9]{5}$/.test(value)){
    $('#code-note').textContent='첫 자리가 1 이상인 여섯 자리 숫자를 입력하세요.'
    field.focus();return
  }
  const roll=value?Number(value):Math.floor(Math.random()*900000)+100000
  if(p.puzzle?.level===level&&p.puzzle.roll===roll){input('puzzleResume');return}
  if(p.puzzle?.past.length){
    pendingCode=roll
    ui.sheet('새 문제를 열까요?','지금 풀고 있는 '+p.puzzle.roll+'번 문제의 배치만 바뀝니다. 이야기와 자유 근무는 그대로예요.'+
      btn('puzzleResume','하던 문제 계속하기')+btn('replace',meta.levels[level]+' 새로 시작',level,'outline'))
    return
  }
  modal.close();puzzle(level,roll)
}
function returnReport(){
  if(!retainedReport)return
  if(g.drill&&finished(g)){
    const completed=retainedReport.practiced??[]
    if(!completed.includes(g.index))retainedReport.practiced=[...completed,g.index]
  }
  g=retainedReport;retainedReport=null
  selected='';display()
}
function pause(){
  stopMotion();store();if(stale)return
  ui.sheet('잠시 쉬어 가요',btn('close','계속하기')+btn(g.special?'rules':'how',g.special?'문제 풀이 안내':'근무 안내','','outline')+btn('settings','환경 설정','','outline')+
    btn('log','근무 수첩','','outline')+(g.drill?btn('returnReport','정산표로 돌아가기','','outline'):btn('title',replay||g.review?'처음으로':'저장하고 처음으로','','outline'))+
    '<p class="fine">'+(warning||(g.review?'복습 중에는 정산이나 이야기 기록이 바뀌지 않아요.':'완료한 동작은 이 브라우저에 자동 저장돼요.'))+'</p>')
  syncMusic()
}
function album(){
  const open=p.photos.length>0
  ui.sheet('서윤의 사진첩','<p>'+(open?'남겨 둔 순간을 다시 보거나 다른 방식으로 추억을 만들 수 있어요.':'마지막 근무를 끝내면 서윤과 동료들의 사진을 이곳에 남길 수 있어요.')+'</p>'+
    [6,7].map(i=>p.photos.includes(i)?btn('albumPhoto',i===6?edition.photo:edition.alternate,i,'outline'):'').join('')+
    (open?btn('replay','마지막 이야기 다시 보기'):'')+btn('close','닫기','','outline'))
}
function albumPhoto(i){
  if(!p.photos.includes(i))return
  const image=world.photo(i===6)
  ui.sheet(i===6?edition.photo:edition.alternate,'<img class="print" src="'+image.toDataURL('image/jpeg',.9)+'" alt="기념사진">'+btn('print','사진 파일 저장',i)+btn('album','사진첩으로','','outline'))
}
function next(){
  if(!g||move||traveling||g.special)return
  if(screen==='work'&&!finished(g))return
  if(g.drill){returnReport();return}
  if(g.review&&g.phase==='report'){home();ui.log(p,true);return}
  if(screen==='ending'&&[6,7].includes(g.beat)&&!flashed){age=4.1;shutter();return}
  const route=advance(g)
  if(route==='choose')return
  if(route==='album'){
    if(!replay)p.story=null
    home();album();return
  }
  if(route==='shift'){
    if(g.free)play(true)
    else play(false,false,g.day+1)
    return
  }
  if(g.phase==='report'){
    if(g.review||settle(p,g))sound.play('receipt')
  }else if(g.phase==='work')sound.play(station(g).id==='incident'?'call':'paper')
  selected=''
  display()
}
function shutter(){
  if(flashed)return
  flashed=true
  const k=g.beat
  if(!p.photos.includes(k))p.photos.push(k)
  store()
  sound.play('camera')
  if(!reduced()){
    const flash=$('#flash')
    flash.hidden=false
    flash.onanimationend=()=>flash.hidden=true
  }
}
function confirmAction(id,target,manual=false,drop=null){
  if(screen!=='work'||blocked()||recheckDue(g))return
  const a=station(g),item=actionable(g,id)
  if(!item)return
  if(a.choice&&id==='seat'&&!g.done.length){toast('손님에게 먼저 자리를 나눠도 될지 물어봐요.');return}
  if(item.to&&target===undefined){selectItem(id);return}
  clearMiss()
  const draft={...g,done:g.done.slice()}
  const attempt=g.special?planMove(g,id,target):answer(draft,id,target)
  if(!attempt)return
  if(!attempt.ok){
    if(!g.special){g.faults=draft.faults;g.tries=draft.tries;g.checks=draft.checks;g.lastIssue=attempt.error;g.run=draft.run;assist=0;paint()}
    store()
    if(g.special)toast(attempt.error,true)
    else {notice.hidden=true;sound.play('miss')}
    if(!g.special){
      const missed=target||id
      for(const button of document.querySelectorAll('#pins .spot, #board .drop, #board .tile')){
        if(button.getAttribute('data-id')===missed)button.setAttribute('data-miss','')
      }
    }
    if(g.special)paint()
    return
  }
  stopMotion()
  if(survey){survey=0;paint()}
  notice.hidden=true
  document.body.classList.add('busy')
  const action=$('#action')
  action.textContent=item.label;action.hidden=false
  const deliberate=['purse','chair','clean','wipe','cloth','dishes','dry','chop','sauce','seat','bag','barrier'].includes(id)
  const duration=reduced()?.075:g.special?(edition.id===6?.79:.52):(id==='payA'||id==='payB')?.88:id==='location'?.89:id==='rotate'?1.16:id==='deliver'?.94:a.chairCheck||id==='recommend'?.78:
    drop?(deliberate?.5:.31):deliberate?.74:.51
  move={...attempt.move,f:0,duration,drop,manual}
  action.style.setProperty('--hand','0%')
  if(a.walk&&id==='deliver'){
    const path=route(actorPos,a.table,a.lane)
    if(path.length>.03&&!reduced()){
      traveling={path,elapsed:0,duration:path.length/2.55}
      action.textContent=a.table+'번 식탁으로 이동 중'
    }else travel(actorPos,path,1)
  }
  sound.play(['wipe','dry','clean'].includes(id)?'clean':a.id==='pay'?'receipt':item.coop?'paper':'click')
}
function complete(){
  const {id,target}=move
  if(g.special){
    const before=station(g)
    commitMove(g,move)
    if(finished(g))recordPuzzle(p,g)
    if(before.title!==station(g).title)panel.scrollTop=0
  }else answer(g,id,target)
  selected='';g.lastIssue=''
  if(finished(g))age=0
  display(false)
  if(g.special&&!finished(g)&&g.chain&&g.chain%5===0)toast(g.chain+'번 연속 정확하게 전달했어요!')
  if(finished(g)){sound.play('done');panel.scrollTop=0}
  else sound.play(['glass','knife','plate','fork','dishes','sauce','chop'].includes(id)?'plate':'click')
}
function selectItem(id){
  if(blocked()||screen!=='work')return
  const item=actionable(g,id)
  if(!item)return
  if(!item.to){confirmAction(id);return}
  if(station(g).choice&&!station(g).questions&&!g.done.length){toast('‘'+station(g).items[0].label+'’부터 눌러 확인해요.');return}
  clearMiss();selected=id;notice.hidden=true;assist=0;sound.play('click');paint()
}
function targetAt(id,drop=null){
  if(blocked()||screen!=='work')return
  if(!choicesFor(g,station(g)).some(q=>q.id===id))return
  if(!selected){toast('옮길 항목을 먼저 선택해요.');return}
  confirmAction(selected,id,false,drop)
}
function spot(id){
  if(screen!=='work')return
  if(choicesFor(g,station(g)).some(q=>q.id===id))targetAt(id)
  else selectItem(id)
}
function input(action,id=''){
  if(stale){if(action==='reload')location.reload();return}
  sound.wake()
  if(action==='pause'){pause();return}
  if(action==='settings'){ui.settings(p,!g);return}
  if(!g&&modal.open&&fileAction(action))return
  if(action==='rules'){ui.sheet(meta.title,'<p>'+meta.how+'</p><p>문제 번호와 난도를 맞추면 같은 배치를 풀 수 있어요. 실수는 다시 고치고, 이미 옮긴 것은 되돌리기로 한 수씩 되짚을 수 있어요.</p>'+btn('close','계속하기'));return}
  if(action==='puzzles'){ui.puzzles(p);return}
  if(action==='level'){pickPuzzle(id);return}
  if(action==='puzzleResume'&&p.puzzle){
    modal.close();g=replayPuzzle(p.puzzle);replay=false;selected='';display();return
  }
  if(action==='replace'&&pendingCode){modal.close();puzzle(Number(id),pendingCode);return}
  if(action==='redo'&&g?.special&&finished(g)){puzzle(g.level,g.roll);return}
  if(action==='random'&&g?.special&&finished(g)){puzzle(g.level,100000+Math.floor(Math.random()*900000));return}
  if(action==='corrections'&&g?.phase==='report'&&!g.review){ui.corrections(g);return}
  if(action==='drill'&&g?.phase==='report'&&!g.review){
    const practice=drill(g,Number(id))
    if(!practice)return
    modal.close();retainedReport=g;g=practice;selected='';display();return
  }
  if(action==='returnReport'&&retainedReport){modal.close();returnReport();return}
  if(action==='review'&&p.unlocked.includes(Number(id))&&screen==='title'){
    modal.close();replay=false;g=start(Number(id),false);g.phase='brief';g.review=true;display();return
  }
  if(action==='how'){ui.how();return}
  if(action==='log'){ui.log(p,!g);return}
  if(action==='album'){album();return}
  if(action==='albumPhoto'){albumPhoto(Number(id));return}
  if(action==='print'&&p.photos.includes(Number(id))){world.save(id==='6');return}
  if(action==='toggle'&&['muted','large','slow','light','autoNext'].includes(id)){
    p[id]=!p[id];store();if(!stale)ui.settings(p,!g);syncMusic();return
  }
  if(action==='full'){
    if(document.fullscreenElement)document.exitFullscreen().catch(()=>{})
    else document.documentElement.requestFullscreen().catch(()=>toast('이 브라우저에서는 전체 화면을 사용할 수 없어요.'))
    return
  }
  if(action==='instant'&&!g&&!p.story){
    replay=false;g=start();g.phase='work';display();return
  }
  if(action==='start'&&p.story){
    ui.sheet('첫 장부터 다시 시작할까요?','진행 중인 이야기만 바뀝니다. 사진과 수첩, 자유 근무는 유지돼요.'+btn('resume','이어서 하기')+btn('fresh','새 이야기','','outline'))
    return
  }
  if(action==='free'&&!p.unlocked.length){
    ui.sheet('자유 근무','첫 장의 일을 마치고 정산하면 달라지는 근무를 계속 맡을 수 있어요.'+btn('close','알겠어요'));return
  }
  if(modal.open)modal.close()
  if(action==='close')return
  if(action==='title'){home();return}
  if(action==='start'||action==='fresh'||action==='resume'){play(false,action==='resume');return}
  if(action==='free'){play(true,true);return}
  if(action==='replay'&&p.photos.length){
    replay=true;g=start(chapters.length-1);g.phase='ending';g.beat=4;display();return
  }
  if(!g||move||traveling)return
  if(action==='savePhoto'&&screen==='ending'){
    if(!flashed){toast('셔터가 닫히면 사진을 저장할 수 있어요.');return}
    world.save(g.people);return
  }
  if(action==='choose'&&screen==='ending'&&g.beat===5){choose(g,id==='1');display();return}
  if(action==='skip'&&['film','interlude'].includes(screen)){g.phase=screen==='film'?'brief':'work';display();return}
  if(action==='continueMode'&&quickResult(g)){
    p.autoNext=!p.autoNext
    age=0;store();paint();sound.play('click')
    return
  }
  if(action==='next'){next();return}
  if(screen!=='work')return
  if(action==='warm'&&checkMeal(g)){
    display();toast('주방에서 상태를 확인했어요. 같은 주문으로 다시 출발해요.');return
  }
  if(action==='serve'&&walkable()){
    const table=nearest(actorPos,station(g).lane)
    if(table)confirmAction('deliver','t'+table,true)
    return
  }
  if(action==='backstep'&&g.special&&g.past.length&&!finished(g)){
    stepBack(g);display(false);sound.play('paper');return
  }
  if(action==='item')selectItem(id)
  if(action==='target')targetAt(id)
  if(action==='spot')spot(id)
  if(action==='inspect'&&!$('#inspect').hidden){
    if(!finished(g)&&(walkable()||station(g).id==='water')){
      stopMotion();survey=survey?0:1
    }else inspect=!inspect
    sound.play('paper');paint();return
  }
  if(action==='pan'&&survey){
    survey=1+(survey-1+Number(id)+4)%4
    sound.play('click');paint();return
  }
  if(action==='hint'&&!finished(g)){
    clearMiss();notice.hidden=true
    const first=remaining(g)[0]
    assist=g.special?(assist?0:2):assist===2?0:assist+1
    if(assist){
      const a=station(g),choice=remaining(g).find(i=>i.id===selected)
      const serving=a.id==='setting'&&choice
      const active=serving&&choice.need&&remaining(g).some(i=>i.id===choice.need)?choice.need:choice?.id
      selected=g.special?advise(g).id:serving?active:first.id
      g.helps=Math.min(g.helps+1,10000);store()
    }
    paint()
  }
}
function point(e){
  const r=zone.getBoundingClientRect()
  return {u:(e.clientX-r.x)/r.width,v:(e.clientY-r.y)/r.height}
}
function under(e){
  const b=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-act=spot],[data-act=target]')
  return b instanceof HTMLButtonElement&&!b.hidden?b.dataset.id:screen==='work'?world.pick(station(g),point(e)):null
}
document.addEventListener('click',e=>{
  if(!(e.target instanceof Element))return
  const b=e.target.closest('[data-act]')
  if(!(b instanceof HTMLButtonElement)||b.disabled||!running||press)return
  // 포인터는 놓는 순간 한 번만 처리한다. 키보드·보조기술의 클릭은 detail=0이다.
  if((b.dataset.drag||b.dataset.act==='spot')&&e.detail!==0)return
  input(b.dataset.act,b.dataset.id)
})
function grasp(event,owner,id,label,stroke='',dest=false){
  const {clientX:x,clientY:y,pointerId:pointer}=event
  press={id,x,y,prevX:x,prevY:y,moved:0,pointer,label,stroke,dest}
  owner.setPointerCapture(pointer)
}
panel.addEventListener('pointerdown',e=>{
  if(blocked()||press||e.button!==0||!e.isPrimary||!(e.target instanceof Element))return
  const b=e.target.closest('[data-drag]')
  if(!(b instanceof HTMLButtonElement)||b.disabled)return
  grasp(e,panel,b.dataset.id,b.innerText.replace(/\n/g,' '))
})
zone.addEventListener('pointerdown',e=>{
  if(screen!=='work'||blocked()||press||e.button!==0||!(e.target instanceof Element)||finished(g)||recheckDue(g))return
  const second=e.pointerType==='touch'&&!e.isPrimary&&walkable()&&pad.some(v=>v!==0)
  if(!e.isPrimary&&!second)return
  const a=station(g)
  const marker=e.target.closest('[data-act=spot]')
  if(marker instanceof HTMLButtonElement){
    const touch=e.pointerType==='touch'
    const r=marker.getBoundingClientRect()
    // 터치 보정으로 근처 단추에 이벤트가 가더라도 실제 물건 중심에서 시작한 끌기를 우선한다.
    if(touch&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)){
      const id=world.pick(a,point(e),true)
      const origin=remaining(g).find(i=>i.id===id&&i.to)
      if(origin){grasp(e,zone,id,origin.label);return}
      const dest=world.pick(a,point(e))
      if(dest){grasp(e,zone,dest,'','',true);return}
    }
    const id=marker.dataset.id,stroke=gesture(a,id)
    const pending=remaining(g)
    if(stroke&&(!a.sequence||pending[0].id===id||a.linen&&pending[0].id==='tension')&&(!id.startsWith('edge')||pending.every(i=>i.id!=='cloth'))){
      grasp(e,zone,id,marker.getAttribute('aria-label'),stroke)
    }else grasp(e,zone,id,'','',true)
    return
  }
  if(e.target!==$('#world'))return
  const id=world.pick(a,point(e),true)
  const item=actionable(g,id)
  if(a.seatSearch&&item&&!g.done.length){grasp(e,zone,id,'','',true);return}
  if(item?.to){grasp(e,zone,id,item.label);return}
  if(item&&gesture(a,id)&&(!a.sequence||remaining(g)[0]===item)){
    grasp(e,zone,id,item.label,gesture(a,id));return
  }
  const dest=world.pick(a,point(e))
  if(dest)grasp(e,zone,dest,'','',true)
})
function changePointer(e){
  if(!press&&e.pointerType==='mouse'&&e.target===$('#world')){
    const over=screen==='work'&&!blocked()&&!finished(g)&&world.pick(station(g),point(e),true)
    $('#world').classList.toggle('grabbable',!!over)
    return
  }
  if(!press||press.pointer!==e.pointerId||press.dest)return
  if(!drag&&!preview&&Math.hypot(press.x-e.clientX,press.y-e.clientY)<9)return
  if(press.stroke){
    if(!preview){clearMiss();notice.hidden=true}
    const raw=distance(press,e.clientX,e.clientY,Math.min(zone.clientWidth,zone.clientHeight))
    const f=reduced()?0:raw
    const a=station(g)
    preview={id:a.linen&&press.id==='edge'+a.short?'tension':press.id,target:press.id,f,raw}
    const action=$('#action')
    action.textContent=press.stroke+'　'+Math.round(raw/.99*100)+'%'
    action.hidden=false
    action.style.setProperty('--hand',raw/.99*100+'%')
    action.classList.add('moving')
    return
  }
  if(!drag){clearMiss();notice.hidden=true}
  const id=under(e)
  drag={id:press.id,...point(e),dest:id}
  const task=station(g)
  const atScene=drag.u>=0&&drag.u<=1&&drag.v>=0&&drag.v<=1
  const follow=atScene&&(task.walk||['scan','bag','water','setting','signs','ticket','calls','sorting','back','check','pay','group','size','flavor','switch','glass'].includes(task.id))
  ghost.hidden=false
  if(follow){
    // 포인터가 든 실물은 가리지 않는다. 작업대에서는 아래, 통로에서는 위에 표시한다.
    const r=zone.getBoundingClientRect()
    const item=task.items.find(i=>i.id===press.id),dest=task.targets.find(t=>t.id===id)
    ghost.textContent=(item?.label||press.label)+(dest?' → '+dest.label:'')
    ghost.style.left=r.x+r.width*.5+'px'
    ghost.style.top=(edition.id===5?r.top+Math.min(54,r.height*.217):r.bottom-3)+'px'
  }else{
    ghost.textContent=press.label
    ghost.style.left=e.clientX+'px';ghost.style.top=e.clientY+'px'
  }
  for(const b of document.querySelectorAll('[data-act=target],[data-act=spot]'))b.classList.toggle('over',b.getAttribute('data-id')===id)
}
function release(){
  if(preview){
    $('#action').classList.remove('moving')
    $('#action').hidden=true
    preview=null
  }
  ghost.hidden=true;press=null;drag=null
  document.querySelectorAll('.over').forEach(b=>b.classList.remove('over'))
}
function liftPointer(e){
  if(!press||press.pointer!==e.pointerId)return
  const {id,stroke,dest:tap,x,y}=press,was=drag,f=preview?.f,raw=preview?.raw
  const dest=under(e)
  release()
  if(tap){if(dest===id||Math.hypot(e.clientX-x,e.clientY-y)<12)spot(id);return}
  if(stroke){
    if(station(g).chairCheck&&raw!==undefined&&raw<.25){
      toast('의자 등받이를 잡고 원탁 가운데를 향해 밀어 보세요.');return
    }
    if(raw!==undefined&&raw<(id==='rotate'?.4:.25)){
      toast(id==='purse'?'손잡이를 위로 들어 올려요. 가방을 눌러도 돼요.':id==='rotate'?'아직 뒷면이 안 보여요. 잔을 조금 더 돌려 보세요.':'조금 더 길게 밀어 보세요. 단추를 눌러도 돼요.');return
    }
    confirmAction(station(g).linen&&id.startsWith('edge')?'tension':id,id)
    if(move&&f>0)move.f=f
    return
  }
  if(!was){selectItem(id);return}
  if(!dest){toast('놓을 곳까지 끌거나, 항목과 위치를 차례로 눌러요.');return}
  const onStage=was.u>=0&&was.u<=1&&was.v>=0&&was.v<=1
  selected=id;targetAt(dest,onStage&&!g.special?was:null)
}
for(const field of [panel,zone]){
  field.addEventListener('pointermove',changePointer)
  field.addEventListener('pointerup',liftPointer)
  for(const event of ['pointercancel','lostpointercapture'])field.addEventListener(event,e=>{
    if(e.pointerId===press?.pointer)release()
  })
}
window.addEventListener('blur',stopMotion)
window.addEventListener('keyup',e=>keys.delete(e.code))
document.addEventListener('keydown',e=>{
  if(stale||!running||modal.open||e.metaKey||e.altKey||e.ctrlKey)return
  if(e.key==='Escape'&&screen!=='title'){e.preventDefault();pause();return}
  if(press||move||traveling)return
  if(survey&&['ArrowLeft','ArrowRight'].includes(e.code)){
    e.preventDefault();if(!e.repeat)input('pan',e.code==='ArrowLeft'?'-1':'1');return
  }
  if(walkable()&&Object.hasOwn(arrows,e.code)){
    if(survey){survey=0;paint()}
    e.preventDefault();keys.add(e.code)
    if(document.activeElement instanceof HTMLElement)document.activeElement.blur()
    return
  }
  if(e.repeat)return
  if(e.code==='KeyV'&&!$('#inspect').hidden){e.preventDefault();input('inspect');return}
  if(screen==='work'&&!finished(g)){
    const i=Number(e.key)-1
    const a=station(g)
    if(recheckDue(g)){
      if(e.key==='Enter'&&e.target===document.body){e.preventDefault();input('warm')}
      return
    }
    if((walkable()||loggingPlace(g))&&i>=0&&i<4){e.preventDefault();input('target','t'+(i+1));return}
    // 걷는 동안 키보드 목적지는 숫자뿐이다. Q/E/R은 조작하지 않는다.
    if(walkable()&&['KeyQ','KeyW','KeyE','KeyR','KeyT','KeyY','KeyU','KeyI'].includes(e.code))return
    if(g.special&&e.code==='KeyU'){e.preventDefault();input('backstep');return}
    if(a.id==='reserve'){
      if(i>=0&&i<8){e.preventDefault();input('target','s'+i);return}
      if(e.code==='KeyZ'||e.code==='KeyX'){e.preventDefault();input('item',e.code==='KeyZ'?'family':'elder');return}
    }
    const option=controls(g)[i]
    if(option)input('item',option.id)
    const keys=['KeyQ','KeyW','KeyE','KeyR','KeyT','KeyY','KeyU','KeyI']
    const key=e.code||('Key'+e.key.toUpperCase())
    const t=choicesFor(g,a)[keys.indexOf(key)]
    if(t&&!walkable())input('target',t.id)
    if(e.code==='KeyH')input('hint')
  }
  if(e.target!==document.body||!['Enter',' '].includes(e.key))return
  e.preventDefault()
  if(!g)$('#choices button').click()
  else if(g.special&&finished(g))$('#board button').focus()
  else if(walkable())input('serve')
  else if(g.phase==='ending'&&g.beat===5)$('#storyActions button').focus()
  else if(screen==='work'&&!finished(g)){
    toast('작업을 직접 선택하세요. Tab으로 이동하고 Enter로 실행해요.')
  }else input('next')
})
modal.addEventListener('input',e=>{
  if(!(e.target instanceof HTMLInputElement)||e.target.type!=='range')return
  p.volume=e.target.valueAsNumber;e.target.nextElementSibling.textContent=p.volume+'%';store()
})
modal.oncancel=e=>{if(stale)e.preventDefault()}
modal.onclose=()=>{
  last=performance.now()
  if(document.activeElement instanceof HTMLElement)document.activeElement.blur()
  paint();syncMusic()
}
document.addEventListener('visibilitychange',()=>{last=performance.now();stopMotion();syncMusic()})
function update(dt){
  if(traveling){
    traveling.elapsed+=dt
    const f=Math.min(1,traveling.elapsed/traveling.duration)
    travel(actorPos,traveling.path,f)
    $('#action').style.setProperty('--hand',f*100+'%')
    if(f>=1){traveling=null;$('#action').textContent='음식 건네기'}
  }else if(move){
    move.f=Math.min(1,move.f+dt/move.duration)
    if(move.f===1)complete()
    else $('#action').style.setProperty('--hand',move.f*100+'%')
  }else if(walkable()){
    const stopped=walk(actorPos,keys,pad,dt,station(g).lane)
    if(stopped&&!againstCart)toast('수거 카트 앞에서 멈췄어요. 쟁반 너비만큼 돌아가요.')
    againstCart=stopped
    const i=nearest(actorPos,station(g).lane),button=$('#serve')
    button.hidden=!i||!!survey
    if(i&&button.textContent!==i+'번 건네기')button.textContent=i+'번 건네기'
  }
  if(actorPos.speed>.08&&t>=foot){foot=t+.34;sound.play('step')}
  if(screen==='ending'&&[6,7].includes(g.beat)&&!flashed&&(age>=edition.shutter||reduced()))shutter()
}
function frame(now){
  requestAnimationFrame(frame)
  if(!running||modal.open||document.hidden||!$('#error').hidden)return
  const dt=Math.min(.1,(now-last)/1000)
  if(dt<1/(move||drag||preview||keys.size||actorPos.speed?61:31))return
  last=now;age+=dt;t+=dt
  if(t>=expires&&!notice.hidden){notice.hidden=true;clearMiss()}
  if(walkable()&&g.revision>=3&&!move&&!traveling){
    g.carryMs=Math.min(carryLimit,g.carryMs+Math.round(dt*1000))
    const seconds=Math.ceil((carryLimit-g.carryMs)/1000)
    const gauge=$('#temperature')
    if(gauge&&gauge.value!==seconds){
      gauge.value=seconds
      $('#heat-seconds').textContent=seconds+'초'
      gauge.classList.toggle('low',seconds<=5)
    }
    if(recheckDue(g)){stopMotion();survey=0;store();paint();sound.play('paper')}
  }
  if(screen==='work'&&g.revision>=2&&!g.special&&!move&&!traveling&&!finished(g)&&!canWalk(g)){
    // 판단에 쓴 시간만 잰다. 자동 이동·동작·일시 정지와 숨긴 탭은 기록에 넣지 않는다.
    const before=Math.floor(g.activeMs/1000)
    g.activeMs=Math.min(86400000,g.activeMs+Math.round(dt*1000))
    if(before!==Math.floor(g.activeMs/1000)){
      const clock=$('#pace')
      if(clock)clock.textContent=formatTime(g.activeMs)
    }
  }
  if(p.autoNext&&!move&&!press&&!traveling&&quickResult(g)){
    const seconds=g.tries?5:3
    const meter=$('#auto-progress')
    if(meter)meter.value=Math.max(0,1-age/seconds)
    if(age>=seconds)next()
  }
  update(dt)
  world.paint({g,screen,t,age,move:move||preview,drag,selected,prefs:{slow:reduced(),light:p.light},actorPos,assist:assist===2,inspect,survey})
}
$('#world').addEventListener('webglcontextlost',()=>{
  // 이전에 확정된 동작만 저장되어 있다. 장치가 사라진 뒤에는 입력과 소리를 즉시 멈춘다.
  running=false
  stopMotion();syncMusic()
  if(modal.open)modal.close()
  $('#app').inert=true
  $('#intro').hidden=true
  $('#error button').focus()
})
function boot(){
  if(running||!world||!$('#error').hidden)return
  running=true;last=performance.now();$('#intro').hidden=true
  paint()
}
$('#intro').onclick=boot
try{
  await document.fonts.ready
  world=makeWorld($('#world'),$('#pins'))
  setTimeout(boot,1050)
  requestAnimationFrame(frame)
}catch(err){console.error(err);$('#error').hidden=false}
