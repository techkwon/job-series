import {fresh,decodeProfile,storeKey,integer,recordNotes,motion,availableRank,gear} from './profile.js'
import {quantities,nextItem,getCart,nearby,movementKeys,vector,drive,approach,follow,joystick} from './trolley.js'
import {recordShift} from './progress.js'
import {readFile,saveFile,summary} from './transfer.js'
import {printPicture} from './collection.js'
import {opening,homeLines,walks,mentors,isLastShift,lastBox,colleague,conveyorRunning} from './family.js'
import {puzzle,stages,stars} from './challenge.js'
import {makeWorld} from './world.js'
import {makeUI} from './ui.js'
import {sound} from './audio.js'
import {newShift,departureAction,confirmDeparture,crewFor,waitingForCrew,task,currentBox,destinationsFor,loadOrder,levelGoal,testLevel,requestHelp,responses,answerIncident,unload,accessible,boxAtColumn,pick,pack,sortParcel,loadBox,undo,loadAdvice,report,types,products,lanes,codes,routeName} from './shift.js'

const $=q=>document.querySelector(q)
let profile=fresh(),stored=null,warning='',stale=false,blocked=false
function backupDamaged(){
  const base=storeKey+'.damaged'
  // 같은 손상본을 다시 열 때는 재사용하고, 다른 손상본도 덮어쓰지 않는다.
  for(let i=0;;i++){
    const key=i?base+'.'+i:base
    const previous=localStorage.getItem(key)
    if(previous===stored)return
    if(previous!==null)continue
    localStorage.setItem(key,stored)
    if(localStorage.getItem(key)!==stored)throw Error('원본 백업을 확인할 수 없습니다.')
    return
  }
}
function read(){
  try{
    stored=localStorage.getItem(storeKey)
    if(stored===null)return
    let data
    try{data=decodeProfile(JSON.parse(stored))}
    catch{
      backupDamaged()
      warning='이전 기록을 읽지 못해 원본을 따로 보관했어요. 새 근무부터 다시 저장해요.'
      return
    }
    profile=data.profile
    if(!data.damaged.length)return
    backupDamaged()
    const names=[...new Set(data.damaged)].map(key=>key==='story'?'이야기':key==='free'?'자유 근무':'상차 도전').join(' · ')
    warning=names+' 일부를 복원하지 못해 원본을 따로 보관했어요. 다른 기록은 유지돼요.'
  }catch{blocked=true;warning='저장소를 읽지 못해 이번 창에서만 플레이해요.'}
}
read()
const ui=makeUI(),audio=sound(profile)
const tip=$('#tip'),view=$('#view'),zones=$('#targets')
let screen='title',s=null,advice=null,move=null,token=0,t=0,age=0,last=performance.now(),drag=null,press=null
let tipUntil=0,replay=false,ready=false,started=false,world,menuFromPlay=false,replyAt=-1
const system=matchMedia('(prefers-reduced-motion: reduce)')
const quietMotion=()=>motion(profile,system.matches)
const keys=new Set(),stick={x:0,z:0}
const resetStick=joystick($('#stick'),(x,z)=>{stick.x=x;stick.z=z})
const label=$('#motionLabel'),skipMotion=$('#skipMotion')
let stepping=0,speed=0,shutter=false,hover=-1,imported=null,step=0
const preview=$('#placementTip')
function showPlace(id=-1){
  if(id===hover)return
  if(screen==='work'&&s.phase==='sort')for(const btn of document.querySelectorAll('#actions .route')){
    btn.classList.toggle('aiming',Number(btn.getAttribute('data-id'))===id)
  }
  hover=id;preview.hidden=true
  if(hover<0||screen!=='work'||move||s.phase!=='load'||task(s)==='rest')return
  const result=destinationsFor(s)[id]
  if(!result)return
  tip.hidden=true
  const end=result.box?.w===2?'–'+(id+2):''
  preview.textContent=result.why||(id+1)+end+'열 · '+(result.y+1)+'단에 '+(task(s)==='weight'?'함께 놓기':'놓기')
  if(result.box){
    const {waiting,first}=loadOrder(s,result)
    if(waiting.length)preview.textContent=(id+1)+end+'열 '+(result.y+1)+'단 · '+waiting[0]+'번 대기 → '+first+'번'
  }
  preview.classList.toggle('invalid',!!result.why)
  preview.hidden=false
}
const direct=()=>screen==='work'&&profile.prefs.direct&&(move?.before||s).phase==='pick'
const theme=()=>screen==='work'?'work':['walk','end','compare','mentor'].includes(screen)?'end':'title'
function stopMoving(){
  keys.clear();resetStick();speed=0
}
function applyOptions(){
  const body=document.body.classList
  body.toggle('large',profile.prefs.large)
  body.toggle('reduced',quietMotion())
  body.toggle('contrast',profile.prefs.contrast)
  world?.options(profile.prefs,quietMotion())
  audio.levels()
}
system.addEventListener('change',applyOptions)
function slot(){return s?.free?'free':'story'}
function busy(){return !started||move||ui.modal.open||stale}
function store(){
  if(blocked||stale)return
  try{
    if(localStorage.getItem(storeKey)!==stored){conflict();return}
    const value=JSON.stringify(profile)
    if(value!==stored)localStorage.setItem(storeKey,value)
    stored=value
  }catch{blocked=true;warning='저장이 차단되어 이 창에서만 진행됩니다.'}
}
function conflict(){
  if(stale)return
  stale=true
  audio.belt(false);audio.theme(false)
  ui.sheet('다른 창에서 기록을 변경했어요','기록이 겹치지 않도록 이 창을 멈췄어요.'+ui.button('reload','최신 기록 불러오기'))
  $('.sheethead button').hidden=true
}
window.addEventListener('storage',e=>{if(e.key===storeKey&&e.newValue!==stored)conflict()})
function tipText(msg,type='ok',length=2){
  tip.textContent=msg;tip.hidden=false;tip.dataset.type=type;tipUntil=t+length
  if(type==='error')audio.play('error')
}
function clearMotion(){
  showPlace()
  if(move?.prop)move.prop.removeFromParent()
  move=null;drag=null;press=null;label.hidden=skipMotion.hidden=true;label.classList.remove('early');stopMoving();document.body.classList.remove('busy')
}
function setScreen(next,beat=0){
  advice=null
  clearMotion()
  step=beat
  age=0;screen=next;shutter=false;replyAt=-1
  if(screen==='title'){s=null;replay=false;$('#title [data-act=jukebox]').textContent='주제곡 듣기'}
  audio.theme(screen!=='title',theme())
  audio.belt(false)
  if(s?.challenge){
    profile.puzzles[s.index]=s.phase==='review'?null:s
    store()
  }else if(!replay&&s){
    if(!s.free){
      profile.opening=['intro','promise'].includes(next)?next:''
      profile.family.scene=['home','decision','walk','end','compare','mentor'].includes(next)?next:''
      profile.family.step=beat
      if(['decision','walk','end','compare','mentor'].includes(next))s.phase='end'
    }
    if(['leave','mail','result'].includes(next))s.phase=next
    profile[slot()]=s
    store()
  }
  if(next==='walk'&&beat===walks.length-1)unlock(0)
  if(next==='compare')unlock(1)
  if(next==='mentor'&&beat===mentors.length-1)unlock(2)
  ui.screen(next,s,profile,{replay,warning,step})
  world.resize()
  if(next==='compare')ui.comparison(world.photo())
}
function unlock(index){
  if(!profile.family.seen.includes(index)){
    profile.family.seen.push(index)
    store()
  }
}
function exitStory(){
  if(!replay){
    profile.story=null;profile.family.scene='';profile.family.step=0;store()
  }
  setScreen('title');ui.album(profile)
}
function enterWork(){
  setScreen('work')
  if(s.phase==='sort')animate('scan',.56)
}
function start(free=false,continued=false){
  token++;replay=false
  const id=free?'free':'story'
  const old=continued&&profile[id]
  if(!old&&!free&&profile.index>=5)profile.index=0
  s=old||newShift(free?profile.freeCount:profile.index,free)
  if(!old){profile.carts[id]=null;profile.newPins[id]=[]}
  if(old&&!free&&profile.family.scene)setScreen(profile.family.scene,profile.family.step)
  else if(['leave','mail','result','end'].includes(s.phase))setScreen(s.phase)
  else if(old&&!free&&profile.opening)setScreen(profile.opening)
  else if(old||free)enterWork()
  else setScreen(s.index===0?'home':'intro')
}
function challenge(id,restart=false){
  if(!integer(id)||id>=stages.length)return
  token++;replay=false
  s=(!restart&&profile.puzzles[id])||puzzle(id)
  enterWork()
}
function motionText(kind,details){
  const {item,before,point}=details
  if(kind==='scan')return currentBox(s).id+'번 송장 판독 중'
  if(kind==='fix')return currentBox(s).id+'번 검수 중 · 완료 후 분류'
  if(kind==='lash')return '화물 고정띠를 거는 중'
  if(kind==='regroup')return '출차 보류 · 동료에게 연락 중'
  if(kind==='seal')return '포장 중 · 밀봉과 송장 확인'
  if(kind==='pick')return '상품을 담는 중'
  if(kind==='fetch')return codes[item]+' · '+products[item].name+' 찾으러 가는 중'
  if(kind==='sort'){
    const sent=currentBox(before)
    const feedback=s.streak?s.streak+'개 연속 정확':'행선지 바로잡음'
    return '✓  '+sent.id+'번 '+lanes[sent.lane].name+'행 이동 중 · '+feedback
  }
  if(kind==='unload'||kind==='load'){
    const team=point.box.kind==='heavy'||lastBox(before)
    const partner=team?(isLastShift(before)?'아빠와 함께 ':'준호 씨와 함께 '):''
    return point.box.id+'번 · '+partner+(kind==='unload'?'벨트로 이동':(point.x+1)+'열에 적재')
  }
  return ''
}
function canSkip(kind,extra){
  return ['rest','secure','fix','clearPath','regroup'].includes(kind)||
    !!extra.point&&(extra.point.box.kind==='heavy'||lastBox(extra.before))
}
function animate(kind,duration,extra={}){
  advice=null
  tip.hidden=true
  showPlace()
  stopMoving()
  const skippable=canSkip(kind,extra)
  if(profile.count>0&&skippable)duration*=.69
  move={kind,duration:quietMotion()?.08:duration,f:0,item:-1,...extra}
  skipMotion.hidden=!skippable||quietMotion()
  label.textContent=extra.joint?colleague(extra.before)+' · “하나, 둘!”':motionText(kind,extra)
  label.hidden=!label.textContent
  document.body.classList.add('busy')
  audio.belt(conveyorRunning(move))
}
// 다른 송장이나 안전 판단에 앞선 키가 적용되지 않도록, 입력을 넘기지 않고 상태를 알린다.
function movingNotice(){
  if(!move||ui.modal.open||stale)return
  if(move.kind==='rest'){
    tipText('지금은 휴식 중이에요. 돌아오면 이어서 실어요.','info',1.7)
    return
  }
  move.early=true
  label.hidden=false
  label.classList.add('early')
  label.textContent='작업 중 · 완료 표시 후 다시 눌러요'
}
function finish(){
  const {kind,feedback,item,early}=move
  if(kind==='fetch'){
    const c=getCart(s,profile)
    follow(c,move.path,Infinity)
    if(pick(s,item))c.walked=true
    store()
  }
  clearMotion()
  audio.belt(false)
  if(kind==='secure'){settle();return}
  age=0
  ui.work(s)
  world.resize()
  if(s.phase==='sort'&&['seal','sort'].includes(kind)){
    animate('scan',s.streak>=3&&!task(s)?.23:.43)
    if(early)movingNotice()
    return
  }
  if(kind==='fetch')audio.play('scan')
  else if(kind==='scan'||kind==='fix')audio.play(task(s)?'error':'scan')
  else audio.play('place')
  if(task(s)==='rest')return
  if(early)tipText(task(s)?'작업 완료 · 현장 대응을 먼저 선택해 주세요.':'작업 완료 · 이제 다시 선택해 주세요.','ok',1.8)
  else if(feedback&&!task(s))tipText(feedback)
}
function skipEffect(){
  if(screen==='work'&&move&&!skipMotion.hidden&&!ui.modal.open&&!stale)finish()
}
// 상자를 놓는 순간 대상 버튼이 사라져도 같은 포인터의 click이 '연출 넘기기'로 바뀌지 않는다.
let canvasPress=false
view.addEventListener('pointerdown',e=>{if(e.isPrimary)canvasPress=e.target===$('#world')},true)
view.addEventListener('click',e=>{
  if(e.target!==$('#world')||!canvasPress)return
  canvasPress=false
  if(skipMotion.hidden)movingNotice()
  else skipEffect()
})
function next(){
  if(screen==='home'){
    if(replay&&(step===opening.length-1||step===homeLines.length-1))exitStory()
    else if(step===opening.length-1)setScreen('intro')
    else if(step===homeLines.length-1)start()
    else setScreen('home',step+1)
  }else if(screen==='intro')setScreen('promise')
  else if(screen==='promise')enterWork()
  else if(screen==='leave')setScreen(s.free?'result':'mail')
  else if(screen==='mail'){
    if(replay){setScreen('title');ui.album(profile)}
    else setScreen('result')
  }else if(screen==='end'){
    if(!shutter){command('pose');return}
    setScreen('compare')
  }else if(screen==='walk'||screen==='mentor'){
    const lines=screen==='walk'?walks:mentors
    if(step+1<lines.length)setScreen(screen,step+1)
    else exitStory()
  }else if(screen==='compare')exitStory()
}
function settle(){
  if(departureAction(s)!=='dispatch')return
  if(s.challenge){
    delete s.dispatchCheck
    s.phase='review'
    profile.scores[s.index]=Math.max(profile.scores[s.index],stars(s))
    audio.play('bell')
    setScreen('result')
    return
  }
  const r=report(s)
  const cart=getCart(s,profile)
  profile.newPins[slot()]=recordShift(profile.history,s,cart.walked&&!cart.quick)
  if(!s.awarded)return
  delete s.dispatchCheck
  profile.count++;profile.total+=r.total
  profile.lastReport={...structuredClone(s),phase:'result'}
  recordNotes(profile,s)
  profile.best=Math.max(profile.best,r.best)
  if(!s.free){
    if(!profile.letters.includes(s.index))profile.letters.push(s.index)
    profile.index=s.index+1
  }else profile.freeCount++
  audio.play('bell')
  setScreen('leave')
}
function refresh(hint='',level=0){
  if(!level)advice=null
  showPlace()
  ui.work(s,hint,level)
  store();world.resize()
}
// 놓을 수 없는 열에서 번호 확인은 미리보기다. 상자를 실제로 끌어 놓을 때만 배치 시도로 센다.
function tapColumn(id){
  showPlace()
  if(busy()||screen!=='work'||s.phase!=='load')return
  const reason=destinationsFor(s)[id]?.why
  if(task(s)!=='rest'&&reason){tipText('미리보기 · '+reason,'info',3);return}
  act('column',id)
}
function act(action,id,released=false){
  if(busy()||screen!=='work')return
  const b=currentBox(s),need=task(s)
  tip.hidden=true
  if(need==='rest'&&action!=='helpTask'){
    tipText(types.rest[1],'info',2.5)
    return
  }
  if(action==='loadPlan'){
    if(s.phase==='load'&&levelGoal(s)){showPlace();ui.loadPlan(s)}
    return
  }
  if(action==='inspect'||action==='cargo'){
    if(s.phase==='pack')ui.inspect(s.orderBox,s)
    else if(b&&(!need||need==='weight')){showPlace();ui.inspect(b)}
    return
  }
  if(action==='switch'&&s.phase==='pick'){
    profile.prefs.direct=!profile.prefs.direct
    stopMoving();refresh();return
  }
  if(action==='take'&&direct()){
    const i=nearby(getCart(s,profile))
    if(i>=0)act('sku',i)
    else tipText('선반 옆 노란 칸까지 카트를 밀어 보세요.')
    return
  }
  if(action==='rack'&&direct())action='sku'
  const issue=()=>tipText(responses(s).length?'먼저 세 행동 중 하나를 골라요.':types[need][1],'error')
  if(action==='cancel'){
    s.selected=null;refresh();return
  }
  if((action==='helpTask'||action==='answer')&&need){
    const before=structuredClone(s)
    const options=responses(s)
    if(options.length){
      if(!options[id])return
      if(!answerIncident(s,id)){
        audio.play('error')
        if(need==='water')age=0
        refresh()
        $('#actions .decision[data-id="'+id+'"]')?.focus({preventScroll:true})
        return
      }
    }else if(action==='helpTask')requestHelp(s)
    else return
    if(!s.challenge)recordNotes(profile,s)
    store();audio.play('scan')
    const who=colleague(before)
    const msg=s.phase==='sort'?b.id+'번 조치 완료 · 같은 상자의 송장을 읽고 분류해요.':need==='water'?(isLastShift(s)?'아빠 · “먼저 알려 줘서 고맙다. 바닥이 다 말랐네.”':'준호 씨 · “멈춰 줘서 고마워요. 이제 지나갈 수 있겠네요.”'):
      need==='rest'?who+'가 교대해 줬어요. 물 마시고 왔어요.':
      need==='weight'?who+'가 벨트 앞에서 기다려요.':types[need][3]
    if(need==='water')animate('clearPath',2.2,{before,feedback:msg})
    else if(need==='rest')animate('rest',4,{before,feedback:msg})
    else if(s.phase==='sort')animate('fix',1.45,{before,feedback:msg})
    else{refresh();if(s.phase!=='load')tipText(msg)}
    return
  }
  if(action==='undo'){
    if(s.stack.length>(s.fixedCount||0)&&undo(s)){
      if(s.challenge)s.undos++
      refresh();audio.play('button')
    }
    return
  }
  if(action==='select'&&s.phase==='load'&&s.queue.some(q=>q.id===id)){
    s.selected=id;refresh();audio.play('button');return
  }
  // 동료에게 들 자리를 신호한다. 호출·도움 기록을 마친 뒤에만 평소의 적재 판정을 거친다.
  const joint=need==='weight'&&(s.phase==='unload'&&action==='belt'||
    s.phase==='load'&&action==='column'&&integer(id)&&id<4)
  if(joint){
    requestHelp(s)
    if(!s.challenge)recordNotes(profile,s)
    audio.play('scan')
    refresh()
  }else if(need&&action!=='box'){issue();return}
  if(action==='box'&&s.phase==='unload'){
    if(need==='water'){issue();return}
    const p=s.inbound.find(q=>q.box.id===id)
    if(!p)return
    if(!accessible(s,p)){tipText('이 짐 위에 다른 상자가 있어요. 위쪽부터 내려요.','error');return}
    s.selected=id;refresh();audio.play('button')
    return
  }
  if(action==='suggest'){
    if(s.phase==='unload'){
      const p=s.inbound.filter(q=>accessible(s,q)).sort((a,b)=>b.y-a.y)[0]
      act('box',p.box.id)
    }else if(s.phase==='load'){
      if(!advice){
        advice=loadAdvice(s)
        if(!advice)return
        if(s.challenge)s.hints++
        refresh('단서 · '+advice.clue+'  [보기]로 확인',1)
      }else{
        const {box,x}=advice
        advice=null
        s.selected=box.id
        refresh('추천 · '+box.id+'번을 '+(x+1)+'열부터 놓아요.',2)
      }
    }
    return
  }
  if(action==='belt'&&s.phase==='unload'&&b){
    const before=structuredClone(s),point=unload(s)
    if(!point)return
    if(point.box.rice)recordNotes(profile,s)
    store();animate('unload',point.box.kind==='heavy'?1.84:.69,{before,point,joint,f:released&&point.box.kind!=='heavy'?.535:0})
  }else if(action==='sku'&&s.phase==='pick'){
    if(!integer(id)||id>=products.length||quantities(s)[id]<1){
      tipText('주문서의 위치와 남은 수량을 다시 확인해요.','error');return
    }
    const cart=getCart(s,profile)
    if(direct()){
      const path=approach(cart,id)
      animate('fetch',path.travel+1.18,{path,item:id})
    }else{
      const before=structuredClone(s)
      cart.quick=true
      pick(s,id)
      store();audio.play('scan')
      animate('pick',.44,{before,item:id})
    }
  }else if(action==='find'&&s.phase==='pick'){
    const i=nextItem(s)
    if(direct()){
      tipText(codes[i]+' · '+products[i].name+' / '+(i<3?'왼쪽':'오른쪽')+' '+['입구','가운데','안쪽'][i%3]+' 선반', 'ok',3.1)
    }else tipText(codes[i]+' · '+products[i].name+' / '+(i<3?'윗줄':'아랫줄')+' '+['왼쪽','가운데','오른쪽'][i%3]+' 선반')
  }else if(action==='wrap'&&s.phase==='pack'){
    s.padding=true;audio.play('tape');refresh()
  }else if(action==='seal'&&s.phase==='pack'){
    const before=structuredClone(s)
    if(!pack(s)){tipText('먼저 완충재를 채워요.','error');return}
    store();audio.play('tape')
    animate('seal',.98,{before,f:id===1?.84:0})
  }else if(action==='lane'&&s.phase==='sort'&&integer(id)&&id<3){
    const before=structuredClone(s)
    if(!sortParcel(s,id)){
      const retry=s.routeRetry?b.id+'번은 '+routeName(b.lane)+'행이에요.':b.id+'번 보류 · 송장을 눌러 확대해요.'
      tipText(retry,'error')
      refresh();return
    }
    store();audio.play('scan');animate('sort',s.streak>=3?.32:.57,{before})
  }else if(action==='column'&&s.phase==='load'){
    const before=structuredClone(s),point=loadBox(s,id)
    if(!point)return
    if(point.why){
      if(s.challenge)ui.challengeProgress(s)
      store();tipText(point.why+(released?' 짐은 그대로예요.':''),'error');return
    }
    const goal=levelGoal(s)
    const filled=goal&&goal.layers[point.y]===4
    let feedback=''
    if(filled)feedback=goal.complete?'두 단 완성! 이제 위쪽을 살펴요.':(point.y+1)+'단 완성 · 네 칸이 이어졌어요.'
    if(goal&&!goal.reachable&&levelGoal(before)?.reachable)feedback='실었어요. 두 단에 다시 도전하려면 되돌려요.'
    const wait=loadOrder(s).waiting[0]
    if(wait&&s.selected)feedback=point.box.id+'번 적재 · '+wait+'번 대기 → '+s.selected+'번 선택'
    const directDrop=released&&!lastBox(before)&&point.box.kind!=='heavy'
    store();animate('load',lastBox(before)?4.6:point.box.kind==='heavy'?1.84:directDrop?.24:filled?.74:.61,{before,point,joint,feedback,directDrop})
  }else if(['strap','headcount','regroup'].includes(action)&&s.phase==='dispatch'){
    const before=action==='strap'?structuredClone(s):null
    if(!confirmDeparture(s,action,id)){
      if(action==='headcount')store()
      const note=!s.dispatchCheck?'먼저 고정띠 두 줄을 걸어요.':waitingForCrew(s)?'명단과 현장 인원이 달라요. 출차를 보류하고 동료를 불러요.':
        action==='regroup'?'차는 멈춰 있어요. 이름표와 근무 명단을 다시 대조해요.':'인원 수가 달라요. 이름표를 하나씩 짚어 다시 세어 보세요.'
      tipText(note,action==='regroup'?'ok':'error')
      return
    }
    age=0
    audio.play(action==='strap'?'tape':'scan')
    if(action==='strap'){store();animate('lash',.4,{before});return}
    refresh()
    if(action==='regroup')animate('regroup',1.12,{feedback:crewFor(s).at(-1)+' 씨가 돌아왔어요. 이름표를 다시 확인해요.'})
  }else if(action==='dispatch'&&departureAction(s)==='dispatch'){
    audio.play('place')
    animate('secure',1.82)
  }
}
function command(action,id,source=null){
  if(stale){if(action==='reload')location.reload();return}
  if(action==='skipMotion'){skipEffect();return}
  audio.unlock()
  if(action==='menu'){
    showPlace();stopMoving();store()
    if(stale)return
    drag=press=null;audio.belt(false);audio.theme(false)
    menuFromPlay=true
    ui.pause(profile,warning,!!s?.challenge);return
  }
  if(action==='puzzles'){
    if(screen!=='title'){menuFromPlay=false;setScreen('title')}
    ui.challenges(profile);return
  }
  if(action==='settings'){imported=null;ui.options(profile);return}
  if(action==='saveFile'&&screen==='title'){
    saveFile(profile)
    if($('#fileStatus'))$('#fileStatus').textContent='기록 파일을 다운로드할 수 있게 준비했어요.'
    return
  }
  if(action==='openFile'&&screen==='title'){$('#profileFile').click();return}
  if(action==='import'&&screen==='title'&&imported){
    if(!blocked){
      try{
        if(localStorage.getItem(storeKey)!==stored){conflict();return}
        if(stored)localStorage.setItem(storeKey+'.previous',stored)
        const value=JSON.stringify(imported)
        localStorage.setItem(storeKey,value)
        stored=value
        warning=''
      }catch{
        $('#importError').textContent='저장 공간을 확인해 주세요. 이전 기록을 그대로 유지했어요.'
        return
      }
    }
    Object.assign(profile,imported);imported=null
    ui.modal.close();applyOptions();setScreen('title')
    tipText('근무 기록과 설정을 불러왔어요.')
    return
  }
  if(action==='collection'){ui.awards(profile);return}
  if(action==='wear'&&gear[id]?.unlock<=availableRank(profile)){
    profile.prefs.style=id
    store();applyOptions();audio.play('stamp')
    const y=ui.modal.scrollTop
    ui.awards(profile);ui.modal.scrollTop=y
    return
  }
  if(action==='set'&&source){
    const {pref,value}=source.dataset
    const val=value==='true'?true:value==='false'?false:value
    if(pref==='muted')profile.muted=val
    else if(['direct','quality','motion','large','contrast'].includes(pref))profile.prefs[pref]=val
    for(const peer of source.parentElement.children)peer.setAttribute('aria-pressed',String(peer===source))
    if(pref==='direct'&&s?.phase==='pick'&&!move)ui.work(s)
    applyOptions();store()
    return
  }
  if(action==='audio'){
    audio.mute();store()
    if(ui.modal.open){audio.theme(false);ui.pause(profile,warning,!!s?.challenge)}
    else if(screen==='title'){
      ui.main(profile,warning)
      $('[data-act=jukebox]').textContent=audio.playing()?'음악 멈추기':'주제곡 듣기'
    }
    return
  }
  if(action==='help'){ui.help();return}
  if(action==='album'){ui.album(profile);return}
  if(action==='journal'){ui.journal(profile,s);return}
  if(action==='jukebox'){
    if(profile.muted||!profile.prefs.music){profile.muted=false;profile.prefs.music||=62;store();ui.main(profile,warning)}
    audio.theme(!audio.playing(),'title')
    $('[data-act=jukebox]').textContent=audio.playing()?'음악 멈추기':'주제곡 듣기';return
  }
  if(ui.modal.open)ui.modal.close()
  if(action==='close')return
  if(action==='fromPlan'&&screen==='work'&&source){
    const x=Number(source.dataset.column)
    if(testLevel(s,id,x)?.box){
      if(id!==s.selected)act('select',id)
      act('column',x)
    }
    return
  }
  if(action==='level'){challenge(id);return}
  if(action==='repeat'&&s?.challenge){challenge(s.index,true);return}
  if(action==='title'){setScreen('title');return}
  if(action==='free'){
    if(!profile.count){ui.sheet('자유 근무','첫 근무를 마치면 열립니다. 달라지는 주문과 다양한 짐을 맡아 누적 근무비와 정확 분류 기록에 도전하세요.'+ui.button('close','확인'));return}
    start(true,!!profile.free);return
  }
  if(action==='resume'){start(false,true);return}
  if(action==='start'&&profile.story){
    ui.sheet('첫날부터 시작할까요?','진행 중인 이야기 근무가 바뀝니다. 모은 편지와 누적 정산, 자유 근무는 유지됩니다.'+ui.button('resume','이어서 하기')+ui.button('fresh','첫날부터 시작','','secondary'))
    return
  }
  if(['start','fresh'].includes(action)){profile.index=0;start();return}
  if(action==='ending'&&screen==='decision'&&(id===0||id===1)){setScreen(id?'end':'walk');return}
  if(action==='pose'&&screen==='end'){
    age=20.4;shutter=true;ui.finale(age);return
  }
  if(action==='career'&&screen==='compare'){setScreen('mentor');return}
  if(action==='albumScene'&&profile.letters.length===5){
    const name=['walk','end','mentor','home','home'][id]
    if(!name||id===2&&!profile.family.seen.includes(1))return
    replay=true;s=newShift(4);token++;setScreen(name,id===4?opening.length:0);return
  }
  if(action==='photo'&&['end','compare'].includes(screen)){
    const picture=world.photo()
    printPicture(picture);audio.play('photo')
    tipText('기념사진을 저장할 수 있게 준비했어요.')
    world.draw({screen,t,age,s,move,drag,token})
    return
  }
  if(action==='reunion'&&profile.letters.length===5){
    replay=true;s=newShift(4);token++;setScreen('end');return
  }
  if(action==='replay'&&profile.letters.includes(id)){
    replay=true;s=newShift(id);token++;setScreen('mail');return
  }
  if(action==='more'&&screen==='result'){
    if(s.challenge){
      if(s.index+1<stages.length)challenge(s.index+1)
      else command('puzzles')
      return
    }
    const free=s.free
    profile[slot()]=null
    if(!free&&s.index===4)setScreen('decision')
    else if(!free&&s.index===3)setScreen('home',opening.length)
    else start(free)
    return
  }
  if(action==='skip'&&screen==='home'){
    if(replay){exitStory();return}
    if(step>=opening.length)start()
    else enterWork()
    return
  }
  if(action==='skip'&&['intro','promise'].includes(screen)){enterWork();return}
  if(action==='thanks'&&screen==='mail'){
    replyAt=replyAt<0?t:-1
    age=0
    ui.delivery(s,replay,replyAt>=0)
    audio.play('button')
    return
  }
  if(action==='next'){next();return}
  act(action==='tape'?'seal':action,id)
}
ui.modal.oncancel=e=>{if(stale)e.preventDefault()}
ui.modal.onclose=()=>{
  last=performance.now()
  if(screen==='title'){
    ui.main(profile,warning)
    $('[data-act=jukebox]').textContent=audio.playing()?'음악 멈추기':'주제곡 듣기'
  }
  if(menuFromPlay&&screen!=='title'&&!stale){
    audio.theme(true,theme())
    audio.belt(conveyorRunning(move))
    if(document.activeElement instanceof HTMLElement)document.activeElement.blur()
  }
  menuFromPlay=false
}

ui.modal.addEventListener('input',e=>{
  const el=e.target
  if(!(el instanceof HTMLInputElement))return
  const key=el.dataset.volume
  if(key!=='music'&&key!=='effects')return
  profile.prefs[key]=el.valueAsNumber
  el.nextElementSibling.textContent=el.value+'%'
  audio.levels();store()
})
ui.modal.addEventListener('change',async e=>{
  if(!(e.target instanceof HTMLInputElement)||stale)return
  if(e.target.dataset.volume==='effects')audio.play('scan')
  if(e.target.id!=='profileFile'||screen!=='title'||!e.target.files?.length)return
  const input=e.target
  try{
    const recovered=await readFile(input.files[0])
    if(stale||!input.isConnected||!ui.modal.open||screen!=='title')return
    imported=recovered
    ui.sheet('불러올 기록을 확인하세요','<h3>지금 기록</h3><p>'+summary(profile)+'</p>'+
      '<h3>파일의 기록</h3><p>'+summary(imported)+'</p>'+
      '<p>'+(blocked?'이 창에서만 이어서 할 수 있어요.':'파일의 진행 상황과 설정으로 바뀝니다. 현재 기록을 남기려면 먼저 파일로 저장하세요.')+'</p>'+
      ui.button('saveFile','현재 기록 파일 저장','','secondary')+ui.button('import','이 기록으로 바꾸기')+
      ui.button('settings','취소','','secondary')+'<p role="status" id="importError"></p>')
  }catch{
    if(input.isConnected&&$('#fileStatus')){
      input.value=''
      $('#fileStatus').textContent='3탄에서 저장한 정상 기록 파일을 선택해 주세요. 현재 기록은 유지됩니다.'
    }
  }
})
let touchColumn=null
document.addEventListener('pointerdown',e=>{
  touchColumn=null
  if(e.pointerType!=='touch'||!e.isPrimary||busy()||screen!=='work'||s.phase!=='load')return
  if(!(e.target instanceof Element))return
  const button=e.target.closest('[data-act="column"]')
  if(!(button instanceof HTMLButtonElement))return
  touchColumn=button
  tip.hidden=true
  showPlace(Number(button.dataset.id))
},true)
document.addEventListener('pointerup',e=>{
  if(e.isPrimary&&e.pointerType==='touch'&&touchColumn)showPlace()
})
document.addEventListener('pointercancel',e=>{
  if(e.isPrimary&&touchColumn){touchColumn=null;showPlace()}
})
document.addEventListener('click',e=>{
  if(!(e.target instanceof Element))return
  const b=e.target.closest('[data-act]')
  if(!(b instanceof HTMLButtonElement)||b.disabled||b.closest('#targets')&&e.detail!==0)return
  if(press&&b.dataset.act!=='menu')return
  if(b.dataset.act==='column'){
    tapColumn(Number(b.dataset.id));return
  }
  command(b.dataset.act,Number(b.dataset.id),b)
})
function xy(e){
  const rect=view.getBoundingClientRect()
  return {u:(e.clientX-rect.left)/rect.width,v:(e.clientY-rect.top)/rect.height}
}
// 이름표 대조는 보조 수단이다. 명단을 기억한 사람은 숫자로 바로 확인할 수 있다.
zones.addEventListener('click',e=>{
  if(!(e.target instanceof Element)||busy()||departureAction(s)!=='headcount')return
  const tag=e.target.closest('[data-crew]')
  if(!(tag instanceof HTMLButtonElement))return
  const enabled=tag.getAttribute('aria-pressed')!=='true'
  tag.setAttribute('aria-pressed',String(enabled))
  const name=tag.dataset.crew
  $('#roster [data-name="'+name+'"]')?.classList.toggle('present',enabled)
  $('#workStatus').textContent=name+(enabled?' 이름표 확인':' 확인 해제')
  audio.play('button')
})
zones.addEventListener('pointerdown',e=>{
  if(busy()||press||e.button!==0)return
  if(!(e.target instanceof Element))return
  const b=e.target.closest('[data-act]')
  if(!b)return
  const id=Number(b.dataset.id),action=b.dataset.act
  if(action==='box'){
    act(action,id)
    if(s.selected!==id||task(s)&&task(s)!=='weight')return
  }
  press={id,action,...xy(e),pointer:e.pointerId,width:b.getBoundingClientRect().width/view.clientWidth}
  zones.setPointerCapture(e.pointerId)
})
function columnUnder(e){
  const el=e.target
  if(!(el instanceof Element)||move||drag||press||e.pointerType==='touch')return
  const b=el.closest('[data-act="column"]')
  showPlace(b instanceof HTMLButtonElement?Number(b.dataset.id):-1)
}
// 적재 직후 새 열이 이전 커서 아래 생겨도 알림을 지우지 않는다.
document.addEventListener('pointermove',columnUnder)
document.addEventListener('focusin',columnUnder)
document.addEventListener('pointerout',e=>{if(!e.relatedTarget&&!drag)showPlace()})
zones.addEventListener('pointermove',e=>{
  if(!press||press.pointer!==e.pointerId)return
  const point=xy(e)
  if(press.action==='tape'){
    const progress=(point.u-press.u)/press.width
    drag={sealing:Math.max(0,Math.min(1,progress/.51))}
    return
  }
  if(!['box','cargo'].includes(press.action))return
  if(drag||Math.hypot(point.u-press.u,point.v-press.v)>.022){
    const target=s.phase==='sort'?'lane':s.phase==='load'?'column':'belt'
    const hit=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-act="'+target+'"]')
    const aim=hit instanceof HTMLButtonElement?Number(hit.dataset.id):world.nearest(target,point.u,point.v)
    drag={...point,id:press.id,aim}
    if(s.phase!=='unload')showPlace(aim??-1)
  }
})
zones.addEventListener('pointerup',e=>{
  if(!press||press.pointer!==e.pointerId)return
  const {action,id}=press
  showPlace()
  if(action==='tape'){
    const p=xy(e)
    const distance=(p.u-press.u)/press.width,vertical=Math.abs(p.v-press.v)*view.clientHeight
    const dx=Math.abs(p.u-press.u)*view.clientWidth
    press=null;drag=null
    if(distance>=.45&&vertical<dx*.8)act('seal',1)
    else if(Math.hypot(dx,vertical)<12)act('seal',0)
    else tipText('상자 왼쪽부터 오른쪽 끝까지 쓸어 보세요.')
    return
  }
  press=null
  if(drag){
    const target=s.phase==='sort'?'lane':s.phase==='unload'?'belt':'column'
    const p=xy(e)
    const hit=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-act="'+target+'"]')
    const match=hit instanceof HTMLButtonElement?Number(hit.dataset.id):world.nearest(target,p.u,p.v)
    drag=null
    if(currentBox(s)?.id!==id)return
    if(match!==null)act(target,match,true)
    else tipText('놓을 자리를 눌러도 돼요.')
  }else if(action!=='box'){
    // 포인터를 잡은 3D 화면에서도 누른 곳을 벗어나 손을 떼면 선택을 취소한다.
    const hit=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-act]')
    if(!(hit instanceof HTMLButtonElement)||!zones.contains(hit)||hit.dataset.act!==action||Number(hit.dataset.id)!==id)return
    if(action==='column')tapColumn(id)
    else act(action,id)
  }
})
zones.onpointercancel=zones.onlostpointercapture=e=>{
  if(press?.pointer!==e.pointerId)return
  showPlace();press=drag=null
}
window.onkeydown=e=>{
  if(e.repeat||ui.modal.open||stale)return
  const key=e.key
  if(!started){if(key==='Enter'||key===' ')boot();return}
  if(key==='Escape'&&screen!=='title'){e.preventDefault();command('menu');return}
  if(press||e.ctrlKey||e.altKey||e.metaKey)return
  if(move&&!skipMotion.hidden&&(key==='Enter'||key===' ')){
    e.preventDefault();skipEffect();return
  }
  if(move&&screen==='work'&&(/^[0-9iurh ]$/i.test(key)||key==='Enter'||Object.hasOwn(movementKeys,e.code))){
    e.preventDefault();movingNotice();return
  }
  if(screen==='work'&&key.toLowerCase()==='r'&&departureAction(s)==='headcount'){
    e.preventDefault();act('regroup');return
  }
  if(direct()&&!move&&Object.hasOwn(movementKeys,e.code)){
    e.preventDefault();keys.add(e.code)
    if(document.activeElement instanceof HTMLElement)document.activeElement.blur()
    return
  }
  if(screen==='title'&&['ArrowUp','ArrowDown'].includes(key)){
    e.preventDefault()
    const options=[...document.getElementById('choices').querySelectorAll('button')]
    const hot=options.indexOf($('#choices .hot'))
    options[(hot+(key==='ArrowDown'?1:-1)+options.length)%options.length].focus()
    return
  }
  const number=Number(key)
  if(screen==='work'&&integer(number)&&number>0){
    if(responses(s).length){
      if(number<=3)act('answer',number-1)
      return
    }
    if(departureAction(s)==='headcount')act('headcount',number)
    if(s.phase==='pick'&&number<=6)act('sku',number-1)
    if(s.phase==='sort'&&number<=3)act('lane',number-1)
    if(s.phase==='load'&&number<=4)tapColumn(number-1)
    if(s.phase==='unload'){
      const p=boxAtColumn(s,number-1)
      if(p)act('box',p.box.id)
    }
    return
  }
  if(key.toLowerCase()==='p'&&screen==='work'&&s.phase==='load')act('loadPlan')
  if(key.toLowerCase()==='i'&&screen==='work')act('inspect')
  if(key.toLowerCase()==='u'&&screen==='work')act('undo')
  if(key.toLowerCase()==='h'&&screen==='work')act('suggest')
  if((key==='Enter'||key===' ')&&e.target===document.body){
    e.preventDefault()
    if(screen==='title')$('#choices .hot')?.click()
    else if(screen==='result')command('more')
    else if(screen!=='work')next()
    else if(!move&&s.phase==='unload'&&s.selected&&task(s)==='weight')act('belt')
    else if(responses(s).length)$('#actions .decision')?.focus()
    else if(task(s))act('helpTask')
    else if(!move){
      if(s.phase==='unload')act(s.selected?'belt':'suggest')
      else if(direct())act('take')
      else if(s.phase==='pack')act(s.orderBox.kind==='fragile'&&!s.padding?'wrap':'seal')
      else if(s.phase==='dispatch'){
        const next=departureAction(s)
        if(next==='headcount')$('#actions [data-act="headcount"]')?.focus()
        else if(next)act(next)
      }
    }
  }
}
window.addEventListener('keyup',e=>keys.delete(e.code))
window.addEventListener('blur',()=>{stopMoving();drag=press=null})
function runCart(dt){
  if(!direct())return null
  const c=getCart(s,profile)
  let reach=-1
  if(move?.kind==='fetch'){
    const elapsed=quietMotion()?move.path.travel+1:move.f*move.duration
    const there=follow(c,move.path,elapsed)
    if(there){
      reach=Math.max(0,Math.min(1,(elapsed-move.path.travel)/1.18))
      if(!move.early)label.textContent=codes[move.item]+' · '+products[move.item].name+' 담는 중'
    }
    speed=there?0:1
  }else{
    const prior=speed
    const delta=drive(c,vector(keys,stick),dt)
    speed=Math.min(1,delta/(dt*3.7))
    if(prior&&!speed)store()
  }
  if(speed>0&&t>stepping){stepping=t+.37;audio.play('step')}
  ui.mapPosition(c,s)
  return {...c,speed,reach}
}
function loop(now){
  requestAnimationFrame(loop)
  if(!started||ui.modal.open||document.hidden||!$('#error').hidden)return
  const elapsed=(now-last)/1000,dt=Math.min(.1,elapsed)
  if(dt<1/(move||drag||speed||keys.size||stick.x||stick.z?61:31))return
  last=now;t+=dt;age+=dt
  if(t>=tipUntil)tip.hidden=true
  if(move){
    move.f=Math.min(1,move.f+Math.min(.35,elapsed)/move.duration)
    audio.belt(conveyorRunning(move))
    if(move.joint&&move.f>.27){
      if(!move.early)label.textContent=motionText(move.kind,move)
      move.joint=false
    }
    if(move.kind==='rest'&&!move.thanked&&move.f>=.48){
      move.thanked=true
      ui.relief(move.before)
    }
    if(move.kind==='clearPath'){
      const step=move.f<.3?0:move.f<.84?1:2
      if(step!==move.safetyStep){
        move.safetyStep=step
        ui.clearance(step)
      }
    }
    if(move.f===1)finish()
  }
  if(screen==='end'){
    ui.finale(quietMotion()?20.4:age)
    if(!shutter&&(age>=19.3||quietMotion())){
      shutter=true
      if(!quietMotion())audio.play('photo')
    }
  }
  const cart=runCart(dt)
  world.draw({screen,t,age,s,move,drag,token,cart,hover,step,reply:replyAt<0?-1:quietMotion()?1.2:t-replyAt})
}
let skipIntro=false
function boot(gesture=false){
  if(!ready){if(gesture)skipIntro=true;return}
  if(started)return
  started=true
  $('#intro').hidden=true
  if(gesture)audio.unlock()
  setScreen('title')
}
$('#intro').onclick=()=>boot(true)
document.addEventListener('visibilitychange',()=>{
  last=performance.now()
  if(document.hidden){
    stopMoving();audio.theme(false);audio.belt(false);drag=press=null
    if(started&&!stale)store()
  }else if(started&&!ui.modal.open&&screen!=='title')audio.theme(true,theme())
})
try{
  await document.fonts.ready
  world=makeWorld($('#world'),zones)
  applyOptions()
  // 시작 버튼이 나타나기 전에 첫 장면의 재질과 셰이더를 준비한다.
  world.draw({screen:'title',t:0,age:0,s:null,move:null,drag:null,token})
  ready=true
  setTimeout(()=>boot(skipIntro),skipIntro||quietMotion()?0:Math.max(0,950-performance.now()))
  requestAnimationFrame(loop)
}catch(error){
  console.error(error)
  $('#error').hidden=false
}
