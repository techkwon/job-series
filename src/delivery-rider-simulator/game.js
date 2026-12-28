import {makeRoadShade} from './road-shade.js'
import * as T from './vendor/three.module.js'
import {town} from './town.js'
import {rider} from './rider-preview.js'
import {makeMinjae} from './minjae.js'

import {makeCinema} from './cinema.js'
import {makeStops} from './stops.js'
import {makePhone,icon} from './phone.js'
import {dirs,junction,inside,nextDir,route,drawMap,lastHeading,along,toNode,nextHump,humpHeight,turnHump} from './route.js'
import {stores,homes,price,money,metres,time,estimate,makeJob,charge,fines,endlessOffers,startPoint,loadImpact} from './work.js'
import {makeCareerScene} from './career-scene.js'
import {makePacking} from './packing.js'
import {makeMenu} from './menu.js'
import {newProfile,loadProfile,checkpoint,resumePayments,payShift,restoreJob,registerEnding,recordCare,complete,purchase,key} from './career.js'
import {makeWeather} from './weather.js'
import {makeNeighbors} from './neighbors.js'
import {makeTraffic,riderLane,cycleLength,walkTime,junctionPhase,movingSpeed,brakeDistance} from './traffic.js'
import {makeIncidentArt} from './incident-art.js'
import {skies,scenes,forecast,setConditions,waitingTime,applyAnswer,pendingAccess,pendingPickup,pickupIssue,newSeed,journalAfter} from './encounters.js'
import {makeStory} from './story.js'

const $=q=>document.querySelector(q)
const hud=$('#hud'), hint=$('#hint'), nav=$('#nav')
const scene=new T.Scene(), camera=new T.PerspectiveCamera(54,1,.055,145)
const renderer=new T.WebGLRenderer({canvas:$('#world'),antialias:true})
function resize(){
  camera.aspect=innerWidth/innerHeight
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.6,Math.sqrt(2350000/(innerWidth*innerHeight))))
  renderer.setSize(innerWidth,innerHeight)
  camera.updateProjectionMatrix()
}
resize()
window.onresize=resize
const skyColor=new T.Color('#9edafa'),roadFog=new T.FogExp2('#ffefd8',.021)
scene.background=skyColor
scene.fog=roadFog
const ambient=new T.HemisphereLight(0xfff4e0,0xe3b5ba,1.85)
scene.add(ambient)
const sun=new T.DirectionalLight(0xffe6be,2.05)
sun.position.set(-13,21,9)
scene.add(sun)
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFShadowMap
await document.fonts.ready
const townUpdate=town(scene)
const traffic=makeTraffic(scene)
const weatherUpdate=makeWeather(scene,traffic.cars.length)
const neighbors=makeNeighbors(scene)
const headlight=new T.PointLight('#ffeed2',0,10,1.6)
scene.add(headlight)
const bike=rider()
scene.add(bike)
const walker=makeMinjae()
scene.add(walker.root)
const shade=makeRoadShade(scene,sun,renderer)
for(const root of [bike,walker.root])root.traverse(o=>{if(o instanceof T.Mesh)o.receiveShadow=true})
function mesh(geo,color,x,y,z){
  const m=new T.Mesh(geo,new T.MeshBasicMaterial({color}))
  m.position.set(x,y,z)
  scene.add(m)
  return m
}
function walkerWear(parent,geo,color,x,y,z){
  const m=new T.Mesh(geo,new T.MeshStandardMaterial({color,side:T.DoubleSide}))
  m.position.set(x,y,z)
  parent.add(m)
  return m
}
const umbrella=new T.Group()
walker.root.add(umbrella)
umbrella.position.set(.18,1.13,.17)
walkerWear(umbrella,new T.CylinderGeometry(.012,.012,1.06),0x463444,0,.413,0)
walkerWear(umbrella,new T.SphereGeometry(.654,12,6,0,Math.PI*2,0,1.27),0xe7a134,0,.58,0).scale.y=.49
walkerWear(umbrella,new T.SphereGeometry(.035),0x412a47,0,.928,0)
const cap=new T.Group()
walker.head.add(cap)
walkerWear(cap,new T.SphereGeometry(.193,14,8,0,Math.PI*2,0,1.57),0xa84546,0,.063,-.015)
walkerWear(cap,new T.CylinderGeometry(.198,.2,.064,18),0xffc769,0,.068,-.012)
walkerWear(cap,new T.SphereGeometry(.05),0xffdeb6,0,.274,-.015)
// 실제 신호와 경로 표식을 같은 좌표계에 둔다. 가로등 뒤에서 표시가 비치지 않는다.
const marker=mesh(new T.TorusGeometry(.94,.074,8,40),'#ffb53b',0,.06,0)
marker.rotation.x=Math.PI/2
const curbPaint=document.createElement('canvas')
curbPaint.width=128;curbPaint.height=256
const bayInk=curbPaint.getContext('2d')
bayInk.fillStyle='#0f6d76b8';bayInk.fillRect(3,3,122,250)
bayInk.strokeStyle='#c6fff3';bayInk.lineWidth=8
for(const h of [5,251])for(const w of [5,123]){
  bayInk.beginPath();bayInk.moveTo(w,h===5?67:189);bayInk.lineTo(w,h);bayInk.lineTo(w===5?45:83,h);bayInk.stroke()
}
bayInk.font='900 108px P, sans-serif';bayInk.fillStyle='#fff9e6';bayInk.textAlign='center'
bayInk.fillText('P',64,162)
const curbTex=new T.CanvasTexture(curbPaint)
curbTex.colorSpace=T.SRGBColorSpace
const berth=new T.Mesh(new T.PlaneGeometry(1.17,2.57),new T.MeshBasicMaterial({map:curbTex,transparent:true,depthWrite:false}))
berth.name='가게와 현관의 지정 주차면'
berth.visible=false
scene.add(berth)
const target=document.createElement('canvas')
target.width=target.height=192
const ink=target.getContext('2d')
ink.beginPath()
ink.moveTo(96,183);ink.bezierCurveTo(90,177,24,127,24,80)
ink.arc(96,80,72,Math.PI,2*Math.PI)
ink.bezierCurveTo(168,127,102,177,96,183)
ink.fillStyle='#ee6421';ink.fill()
ink.lineJoin='round';ink.lineWidth=9;ink.strokeStyle='#fff4c7';ink.stroke()
ink.lineWidth=10
ink.strokeRect(62,69,68,50)
ink.beginPath();ink.arc(96,67,19,Math.PI,2*Math.PI);ink.stroke()
const tex=new T.CanvasTexture(target)
tex.colorSpace=T.SRGBColorSpace
const tip=new T.Sprite(new T.SpriteMaterial({map:tex,transparent:true,depthWrite:false}))
tip.scale.setScalar(1.15)
scene.add(tip)
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)')
// 얕은 방향 유도선은 진행 차로 위에서만 보인다. 정지선 너머로 유도하지 않는다.
const chevron=new T.Shape()
chevron.moveTo(-.53,-.33);chevron.lineTo(0,.19);chevron.lineTo(.53,-.33)
chevron.lineTo(.53,-.06);chevron.lineTo(0,.46);chevron.lineTo(-.53,-.06)
const chevrons=Array.from({length:3},()=>{
  const arrow=mesh(new T.ShapeGeometry(chevron),'#78ffde',0,.046,0)
  arrow.renderOrder=3;arrow.material.transparent=true;arrow.material.depthWrite=false
  arrow.rotation.order='YXZ'
  return arrow
})

const pro=makeCareerScene()
const cinema=makeCinema(renderer)
const stops=makeStops()
const incidentArt=makeIncidentArt(stops.scene,stops.camera)
const phone=makePhone(action)
const world=renderer.domElement
let focusBag=-1,retryUntil=0,exchangeOffset=0
function targetBag(e){
  if(phase!=='counter'||!prepared||ui.sheet.open||!$('#bootIssue').hidden)return -1
  return stops.parcelAt(e.clientX/innerWidth,e.clientY/innerHeight)
}
function pointTo(index){
  if(focusBag===index)return
  focusBag=index
  world.style.cursor=index<0?'':'pointer'
  if(phase==='counter')for(const b of $('#bags').querySelectorAll('button')){
    b.classList.toggle('aim',index>=0&&b.dataset.do==='bag-'+(state.job.number+index))
  }
}
world.addEventListener('pointermove',e=>pointTo(targetBag(e)))
world.addEventListener('pointerleave',()=>pointTo(-1))
world.addEventListener('click',e=>{
  const index=targetBag(e)
  if(index<0)return
  action('counter','bag-'+(state.job.number+index))
})

// 배달함 바깥을 밀어 받침에 맞춘다. 끌기 취소나 단순 대기에는 점검을 기록하지 않는다.
let loadDrag=null,fixedAt=-1,fixedFrom=0
function needsFix(){
  const o=state.job
  return phase==='door'&&o?.shifted&&!o.checked&&!pendingAccess(o)&&!ui.sheet.open
}
function holdAt(e){
  if(!needsFix())return null
  const p=stops.inspectionTarget()
  if(!p)return null
  const width=innerWidth,dx=e.clientX-p.u*width,dy=e.clientY-p.v*innerHeight
  const reach=Math.max(34,p.reach*width)
  return Math.hypot(dx,dy)<=reach*1.19?reach:null
}
world.addEventListener('pointerdown',e=>{
  if(e.button!==0||loadDrag)return
  const reach=holdAt(e)
  if(!reach)return
  world.setPointerCapture(e.pointerId)
  loadDrag={id:e.pointerId,x:e.clientX,y:e.clientY,reach,progress:0}
})
world.addEventListener('pointermove',e=>{
  if(!loadDrag){
    if(phase==='door')world.style.cursor=holdAt(e)?'grab':''
    return
  }
  if(loadDrag.id===e.pointerId)loadDrag.progress=T.MathUtils.clamp((loadDrag.x-e.clientX)/loadDrag.reach,0,.83)
})
function releaseLoad(e){
  if(loadDrag?.id!==e.pointerId)return
  const d=loadDrag
  if(e.type==='pointerup'&&needsFix()){
    const touch=Math.hypot(d.x-e.clientX,d.y-e.clientY)<9
    if(touch||d.x-e.clientX>=d.reach*.55)action('door','inspect')
  }
  loadDrag=null
  world.style.cursor=''
}
for(const type of ['pointerup','pointercancel','lostpointercapture'])world.addEventListener(type,releaseLoad)

const incoming=$('#incoming'),light=$('#traffic'),notice=$('#notice')
const map=$('#map'),up=$('[data-k=up]')
const state={day:0,total:0,payments:resumePayments(null),job:null,offers:[],receipt:null,method:'',slot:0,book:null}
const parkingTime=.74
let phase='',started=0,last=0,nowGame=0,lastSave=0
let x=0,z=18,dir=0,angle=0,turn=0,moving=false,goal,clock=0,red=false,blocked=false,parking=0
let prepared=false,noticeUntil=0,pace=0,viewSpeed=0,following=false,obstacle=''
let slowMode=false,panicUntil=0,crossingDir=0,edgeChoice=false,passage=null,swayAt=-10
let humpCueUntil=0,lastBumpHit=false
let intersection='go'
let brakePress=null
let rerouteUntil=0,rerouteDetail=''
let navLeg=null,lastPaint=-1,lastLight=false,lastDirection=-1,lastMeter=''
const slow=$('[data-k=slow]')
const touchDevice=matchMedia('(pointer: coarse)')
let profile,storeOK=true,stored=null,otherTab=false,warning=''
const storageMessage='브라우저 저장소를 사용할 수 없어 이 창에서만 진행돼요.'
try{
  ;({profile,stored,storeOK,warning}=loadProfile(localStorage))
}catch{
  profile=newProfile()
  storeOK=false
  warning=storageMessage
}
const ui=makeMenu(profile,select)
const packing=makePacking($('#world'),done=>{
  if(phase!=='packing')return
  state.job.secured=done
  change('packed')
},correct=>{
  story.effect(correct?'latch':'paper')
  if(!correct)remember()
})
const story=makeStory(cinema,offers,{
  title,newStory:()=>select('new'),muted:profile.muted,endless:()=>begin(true),
  onMute(muted){profile.muted=muted;save()},
  onFinish(kind,amount){
    if(registerEnding(profile,kind,amount))save()
  },
  draw(cut,t,aspect){
    pro.update(cut,t,aspect)
    renderer.render(pro.scene,pro.camera)
  }
})

function save(){
  if(!storeOK||otherTab)return
  try{
    if(localStorage.getItem(key)!==stored){stale();return}
    const json=JSON.stringify(profile)
    if(json!==stored)localStorage.setItem(key,json)
    stored=json
  }catch{
    storeOK=false
    warning=storageMessage
    $('#storage').hidden=false
    $('#storage').textContent=warning
  }
}
function stale(){
  if(otherTab)return
  otherTab=true;moving=false
  story.pause()
  ui.modal('다른 창에서 기록이 바뀌었어요','<p>최신 기록이 덮어써지지 않도록 멈췄어요.</p>'+ui.action('reload','최신 기록 불러오기'))
  ui.sheet.querySelector('.cross').hidden=true
}
window.addEventListener('storage',event=>{if((event.key===key||event.key===null)&&event.newValue!==stored)stale()})
function remember(){
  if(!phase||phase==='lobby'||phase==='story')return
  const mode=state.book?'run':'campaign'
  if(phase==='receipt')profile[mode]=state.book?null:checkpoint('home',state,[])
  else if(phase==='offers'||phase==='detail')profile[mode]=state.book?null:checkpoint('offers',state,[])
  else profile[mode]=checkpoint(phase==='packing'?'packed':phase,state,[x,z,dir,clock],turn)
  lastSave=nowGame
  save()
}
window.addEventListener('pagehide',remember)
$('#world').addEventListener('webglcontextlost',()=>{
  stopRiding()
  remember()
  story.pause()
  if(ui.sheet.open)ui.sheet.close()
})
function title(){
  story.leave()
  change('lobby')
  $('#music').textContent='주제곡 듣기'
  ui.title()
  $('#storage').hidden=!warning
  $('#storage').textContent=warning
}
function begin(endless){
  if(endless&&!profile.book)return
  story.unlock()
  const progress=endless?profile.run:profile.campaign
  state.book=endless?profile.book:null
  if(!endless&&!cinema.photos.first)cinema.capture(false)
  state.total=progress?.total??0
  state.payments=resumePayments(progress)
  state.day=endless?profile.book.count:progress?.day??0
  state.job=state.receipt=null
  state.method=''
  if(!progress||progress.phase==='offers'){offers();return}
  story.leave()
  if(progress.phase==='gift'||progress.phase==='home'){
    change(progress.phase)
    return
  }
  state.slot=progress.slot
  state.method=progress.method
  state.job=restoreJob(progress,state.book)
  ;[x,z,dir,clock]=progress.road
  angle=dir*Math.PI/2
  traffic.reset(riderLane(x,z,dir),state.day)
  moving=blocked=false;parking=0;turn=0
  prepared=state.job.ready||!waitingTime(state.job)
  if(progress.phase==='packed'||progress.phase==='counter')state.job.toHome=route(x,z,dir,state.job.at)
  if(progress.phase==='packed'&&pendingPickup(state.job)&&['seal','label','privacy'].includes(state.job.incident)){
    state.job.packed=false
    change('counter')
    return
  }
  if(progress.phase==='pickup'||progress.phase==='drop'){
    const showPending=progress.phase==='drop'&&state.job.offered&&!state.job.declined&&!state.job.events.some(e=>e.reason==='phone')
    drive(progress.phase,progress.turn)
    if(showPending&&!parking){showCall();updateNav()}
  }else{
    if(progress.phase==='door')state.job.arrivalDir=dir
    change(progress.phase)
  }
}
function select(choice){
  if(otherTab){if(choice==='reload')location.reload();return}
  if(choice==='stats'||choice==='kit'||choice==='locals'){
    if(profile.book)ui.ledger(profile.book,choice,phase==='offers'&&!!state.book)
    return
  }
  if(choice.startsWith('buy-')){
    if(state.book&&phase==='offers'&&purchase(state.book,Number(choice.slice(4)))){
      refreshOffers()
      save()
      phone.show('offers',state)
      story.ping()
      ui.ledger(state.book,'kit',true)
    }
    return
  }
  if(choice==='journal'){ui.fieldNotes(phase==='receipt'?state.job.incident:'');return}
  if(choice==='weather'&&phase==='offers'){ui.weather();return}
  if(choice.startsWith('sky-')&&phase==='offers'){
    const condition=choice.slice(4)
    if(condition!=='auto'&&!Object.hasOwn(skies,condition))return
    profile.climate=condition
    save()
    refreshOffers()
    phone.show('offers',state)
    ui.sheet.close()
    return
  }
  if(choice==='how'){ui.how();return}
  if(choice==='collection'){ui.collection();return}
  if(choice==='music'){$('#music').textContent=story.titleMusic()?'주제곡 끄기':'주제곡 듣기';return}
  if(choice==='locked'){
    ui.modal('무한 알바를 여는 방법','<p>한 달 동안 다섯 번 일해 <b>순수입 16,000원</b>을 모으세요. 선물은 원래 고른 사진 앨범이에요.</p><p>생일 다음 날, 민재가 배달을 직업으로 선택하면 무한 알바가 열립니다.</p>'+ui.action('close','확인'))
    return
  }
  if(choice==='pause'){
    stopRiding()
    remember()
    if(otherTab)return
    story.pause()
    packing.cancel()
    ui.pause(state.book?'endless':'campaign',phase,storeOK?'':warning)
    return
  }
  if(choice==='audio'){story.toggle();story.pause();ui.pause(state.book?'endless':'campaign',phase);return}
  if(choice==='new'&&profile.campaign){
    ui.modal('새 이야기로 시작할까요?','<p>현재 진행 중인 생일 이야기만 처음으로 돌아갑니다. 수집한 엔딩과 무한 알바 장부는 남아요.</p>'+ui.action('continue','기존 이야기 이어서 하기')+ui.action('fresh','새 이야기 시작','soft'))
    return
  }
  if(ui.sheet.open)ui.sheet.close()
  if(choice==='title'){title();return}
  if(choice==='close')return
  if(choice==='endless'){begin(true);return}
  if(choice==='continue'){begin(false);return}
  if(choice==='new'||choice==='fresh'){
    profile.campaign=null
    profile.shiftSeed=newSeed()
    save()
    state.book=null
    change('story')
    story.start(true)
    return
  }
  if(choice.startsWith('replay-')){
    const kind=choice.slice(7),income=profile.seen[kind]
    if(!Number.isSafeInteger(income))return
    state.book=null
    story.leave()
    change('story')
    story.ending(kind==='paper',income-(kind==='paper'?0:price),true)
  }
}
ui.sheet.oncancel=e=>{if(otherTab)e.preventDefault()}
ui.sheet.onclose=()=>{last=performance.now();if(phase==='story'&&$('#bootIssue').hidden)story.resume()}

function change(screen){
  if(screen==='receipt')exchangeOffset=phase==='proof'?nowGame-started:2
  focusBag=-1;retryUntil=0;world.style.cursor=''
  phase=screen
  loadDrag=null;fixedAt=-1;fixedFrom=0
  started=nowGame
  document.body.dataset.phase=phase
  $('#lobby').hidden=screen!=='lobby'
  $('#pause').hidden=screen==='lobby'
  hud.hidden=!['pickup','drop'].includes(phase)
  if(hud.hidden){
    story.motion(false)
    const local=['counter','packed','packing','door','proof','receipt'].includes(screen)
    story.road(local?state.job.weather:null,0,0,true)
    incoming.hidden=notice.hidden=light.hidden=true
    moving=false
  }
  const award=$('#award')
  award.hidden=true
  if(screen==='receipt'){
    const r=state.receipt
    story.ping()
    const lines=[r.goal&&money(r.goal)+' 목표 달성',r.promotion&&r.promotion+' 승급',
      r.reward&&'연속 안전 배달 +'+money(r.reward),r.firstStamp&&state.job.shop+' 첫 도장'].filter(Boolean)
    if(lines.length){
      award.innerHTML='<i>★</i><div><strong>'+lines.shift()+'</strong>'+lines.join(' · ')+'</div>'
      award.hidden=false
    }
  }
  if(screen==='packed')story.effect('paper')
  if(screen==='pickup'||screen==='drop')story.effect('latch')
  $('#packing').hidden=screen!=='packing'
  if(screen==='packing'){
    phone.hide()
    packing.show(state.job)
  }else if(screen==='story'||screen==='lobby'||!hud.hidden)phone.hide()
  else phone.show(screen,state)
  if(screen==='gift')$('#app img').src=cinema.photos.first.toDataURL()
  remember()
}
function refreshOffers(){
  const book=state.book
  const plan=forecast(book?book.seed:profile.shiftSeed,state.day,profile.climate)
  const jobs=book?endlessOffers(book):Array.from({length:state.day?3:2},(_,i)=>makeJob(state.day,i))
  state.offers=jobs.map(o=>setConditions(o,plan))
}
function offers(reset=false){
  if(reset){
    state.book=null;state.day=state.total=0;state.payments=resumePayments(null)
    profile.shiftSeed=newSeed()
  }
  const book=state.book
  state.job=state.receipt=null
  state.method=''
  if(book)state.day=book.count
  refreshOffers()
  ;[x,z,dir]=book?book.position:startPoint
  traffic.reset(riderLane(x,z,dir),state.day)
  angle=dir*Math.PI/2;turn=clock=0
  red=blocked=false;parking=0
  story.leave()
  change('offers')
  story.ping()
}
function action(screen,k){
  if(screen!==phase||!hud.hidden||screen==='story')return
  const job=state.job
  if(k==='journal'&&phase==='receipt'){select('journal');return}
  if(k==='weather'&&phase==='offers'){select('weather');return}
  if(k.startsWith('incident-')){
    const site=phase==='counter'?'shop':phase==='door'?'door':null
    if(!site||scenes[job.incident]?.at!==site||!applyAnswer(job,Number(k.slice(9)),homes,dir))return
    story.effect('paper')
    if(job.incident==='address'&&job.answer===2){
      drive('drop')
      warn('지원센터 확인 완료 · '+job.home+'로 다시 안내합니다.')
    }else{
      phone.show(phase,state)
      remember()
    }
    return
  }
  if(k==='ledger'&&state.book){select('stats');return}
  switch(screen){
    case 'offers':
      if(k==='retry'||!/^offer-[0-2]$/.test(k)||!state.offers?.[Number(k.slice(6))]){
        offers()
        return
      }
      state.slot=Number(k.slice(6))
      state.job=state.offers[state.slot]
      change('detail')
      break
    case 'detail':
      if(k==='route'){
        ui.modal('출발 전 경로 확인',
          '<div class="map-key"><span>① '+job.shop+' · '+metres(job.toStore.distance)+'</span><span>② '+job.home+' · '+metres(job.toHome.distance)+'</span></div>'+
          '<canvas id="trip-map" width="640" height="640" aria-label="현재 위치에서 첫 번째 가게, 두 번째 전달지까지의 길"></canvas>'+
          '<p>세 불빛 표시는 중앙 횡단보도예요. 다른 교차로에서는 차와 보행자를 먼저 살펴요.</p>'+ui.action('close','주문으로 돌아가기'))
        drawMap($('#trip-map'),[job.toStore.points,job.toHome.points],job.origin[2],false,true)
        return
      }
      if(k==='back'){state.job=null;change('offers')}
      else if(k==='accept')drive('pickup')
      break
    case 'counter':
      if(!prepared)return
      // 주문번호가 맞아도 직원 확인이나 재밀봉을 대신 완료할 수 없다.
      const issue=pickupIssue(job,Number(k.slice(4)))
      if(issue){
        const pending=pendingPickup(job)
        retryUntil=pending?0:nowGame+.4
        const msg=$('#shelf-msg')
        msg.classList.add('mismatch')
        msg.textContent=issue
        if(!pending){
          job.rechecked=true
          $('#bags [data-do="bag-'+(job.number+1)+'"]').classList.add('mismatch')
          remember()
        }
        story.effect('paper')
        return
      }
      job.packed=true
      change('packed')
      break
    case 'packed':
      if(k==='secure'&&job.extra){
        change('packing')
        return
      }
      if(k==='notify'){
        job.informed=true
        remember()
        phone.show(phase,state)
        return
      }
      drive('drop')
      break
    case 'door':
      if(k==='inspect'&&needsFix()){
        fixedAt=nowGame;fixedFrom=loadDrag?.progress||0;loadDrag=null
        job.checked=true
        story.effect('latch')
        phone.show(phase,state)
        remember()
        return
      }
      if(pendingAccess(job)||!['quiet','ring','bell'].includes(k))return
      state.method=k
      change('proof')
      break
    case 'proof':
      if($('#app button').disabled)return
      if(state.book){
        state.receipt=complete(state.book,job,state.method,dir)
        if(!state.receipt)return
      }else{
        state.receipt=payShift(state)
        if(!state.receipt)return
      }
      recordCare(profile,state.receipt)
      bike.userData.mark(profile.smooth)
      journalAfter(profile.journal,job,state.method)
      change('receipt')
      break
    case 'receipt':
      if(state.book)offers()
      else change('home')
      break
    case 'home':
      if(++state.day===5){
        change('gift')
      }else offers()
      break
    case 'gift':{
      const handmade=state.total<price
      change('story')
      story.ending(handmade,state.total-(handmade?0:price))
      break
    }
  }
}
function startParking(){
  brakePress=null
  if(state.job.curb)state.job.parkSignal=true
  moving=false
  parking=nowGame+parkingTime
  incoming.hidden=true
}
function recoverRoute(){
  stopRiding()
  offers()
  ui.modal('경로를 확인할 수 없어요','<p>도로에서 벗어난 경로라 배달을 멈췄어요. 벌금 없이 주차 지점에서 새 콜을 볼 수 있어요.</p>'+ui.action('close','콜 목록 보기'))
}
function drive(stage,reserved=0){
  bike.userData.mark(profile.smooth)
  goal=stage==='pickup'?state.job.pick:state.job.at
  if(!route(x,z,dir,goal)){recoverRoute();return}
  turn=reserved===-1||reserved===1?reserved:0
  moving=false;parking=0;brakePress=null
  pace=viewSpeed=0;following=slowMode=false;obstacle=''
  edgeChoice=false;humpCueUntil=rerouteUntil=0;passage=navLeg=null;lastPaint=-1;lastMeter='';swayAt=-10
  panicUntil=0;crossingDir=dir;hud.classList.remove('danger')
  if(stage==='pickup'&&state.job.dist===0)traffic.reset(riderLane(x,z,dir),state.day)
  // 구판도 주차 중에는 목적지 좌표를 남겼다. 정지선과 주차는 첫 입력 전에 복구한다.
  red=redAt(clock%cycleLength)
  blocked=stopLine()<=.0001
  if(Math.hypot(x-goal[0],z-goal[1])<1e-6)startParking()
  change(stage)
  const condition=skies[state.job.weather]
  nav.querySelector('em').innerHTML=icon(state.job.weather,16)+condition.name+(condition.extra?' · 감속':'')
  $('#maneuver').dataset.guide=''
  hint.textContent=''
  incoming.hidden=true
  marker.position.set(goal[0],.08,goal[1])
  tip.position.set(goal[0],1,goal[1])
  updateNav()
}
function arrived(){
  state.job.curb=false;state.job.parkingOffset=0
  prepared=!waitingTime(state.job)
  if(phase==='pickup'){
    state.job.toHome=route(x,z,dir,state.job.at)
    state.job.extension+=waitingTime(state.job)
  }else{
    state.job.arrivalDir=dir
    if(!state.job.reimbursement)state.job.extension+=state.job.entry
  }
  change(phase==='pickup'?'counter':'door')
}

function warn(text,kind=''){
  notice.dataset.kind=kind
  notice.textContent=text;notice.hidden=false;noticeUntil=nowGame+2.35
}
function issue(reason,id){
  if(!charge(state.job,reason,id))return
  if(reason==='signal'){
    // 위반한 경우에는 다음 신호를 자동 출발 허용으로 해석하지 않는다.
    moving=false;pace=0
    state.job.signalHold=true
    panicUntil=nowGame+.74
    hud.classList.add('danger')
    story.effect('brake')
  }
  remember()
  warn((reason==='phone'?'운전 중 콜 수락 · 배차 차단':'신호 위반 · 급제동')+'　게임 벌금 −'+money(fines[reason]),reason)
  updateNav()
}
function showCall(){
  const job=state.job
  job.offered=true
  incoming.hidden=false
  const next=stores[(job.store+1+(job.number%5))%stores.length]
  incoming.innerHTML='<b>'+icon('bike',17)+' 추가 콜</b><p>콜 · '+next.shop+' <strong>'+money(next.fee)+'</strong></p>'+
    '<span></span><button data-call="accept" aria-label="주행 중 수락하면 게임 벌금 부과">수락 <small>−'+money(fines.phone)+'</small></button>'+
    '<button data-call="pass" aria-keyshortcuts="X" aria-label="핸들 스위치로 콜 넘기기">넘기기</button>'
  incoming.querySelector('[data-call=pass]').onclick=passCall
  const button=incoming.querySelector('button')
  button.onclick=()=>{
    if(phase!=='drop'||incoming.hidden||!incoming.contains(button)||job!==state.job||!inMotion())return
    incoming.hidden=true
    issue('phone','call')
  }
}
function passCall(){
  if(phase!=='drop'||incoming.hidden||ui.sheet.open)return
  incoming.hidden=true
  state.job.declined=true
  story.effect('button')
  remember()
}
function inMotion(){
  return moving&&!blocked&&!parking&&pace>=.01
}
function updateCall(){
  if(incoming.hidden)return
  const idle=!inMotion()
  incoming.classList.toggle('idle',idle)
  incoming.querySelector('button').disabled=idle
  const note=idle?'정차 중 · 수락 잠금':'주행 중 수락 −'+money(fines.phone)
  const caption=incoming.querySelector('span')
  if(caption.textContent!==note)caption.textContent=note
}
function stopRiding(){
  moving=following=slowMode=false;brakePress=null
  pace=0
  updateCall()
}
function takeExit(direction,recommended){
  const previous=direction===recommended.turn?null:recommended.distance+(navLeg?.toHome||0)
  dir=nextDir(dir,direction)
  turn=0
  navLeg=null
  if(previous===null)return
  const current=navigation()
  if(!current)return
  const remaining=current.plan.distance+current.toHome
  const delta=remaining-previous
  const minutes=estimate(state.job,remaining)-estimate(state.job,previous)
  rerouteDetail=delta>.01?'+'+metres(delta)+(minutes>0?' / +'+minutes+'분':''):'거리 같음'
  rerouteUntil=nowGame+2.35
  if(notice.hidden||notice.dataset.kind==='route')warn('경로를 다시 찾았어요 · '+rerouteDetail,'route')
}
function atParkingBay(){
  // 이 구간에는 다음 교차로가 없어서 우회전 버튼이 가게 앞 진입 신호로 바뀐다.
  return navLeg?.plan.turn===null&&navLeg.plan.distance<=11&&!state.job.signalHold
}
function curbShift(){
  const offset=state.job?.parkingOffset||0
  return parking?T.MathUtils.lerp(offset,1,T.MathUtils.smoothstep(nowGame,parking-parkingTime,parking)):offset
}
// 짧게 누르면 서행을 전환한다. 길게 누른 손을 떼도 서행을 유지한다.
function brakePressure(){
  return brakePress?T.MathUtils.smoothstep(performance.now()-brakePress.time,260,690):0
}
function holdBrake(id){
  if(brakePress||hud.hidden||parking||ui.sheet.open)return
  brakePress={id,time:performance.now(),wasSlow:slowMode}
  if(!slowMode)input('slow')
}
function releaseBrake(id,cancel=false){
  if(!brakePress||brakePress.id!==id)return
  const toggleOff=brakePress.wasSlow&&!cancel&&performance.now()-brakePress.time<260
  brakePress=null
  if(toggleOff)input('slow')
  else if(!hud.hidden&&!parking)updateNav()
}
function input(k){
  if(hud.hidden||parking||ui.sheet.open)return
  if(k==='pass'){passCall();return}
  if(k==='right'&&atParkingBay()){
    state.job.curb=!state.job.curb
    turn=0
    story.effect('button')
    remember()
  }else if(k==='slow'){
    slowMode=!slowMode
    story.effect('button')
  }else if(k==='down'){
    if(inMotion()&&pace>.2)story.effect('brake')
    stopRiding()
  }else if(k==='up'){
    if(blocked){issue('signal','red-'+Math.floor(clock/cycleLength));return}
    if(edgeChoice){warn('직진할 길이 없어요. 화살표로 방향을 골라요.');return}
    state.job.signalHold=false
    if(notice.dataset.kind==='previous')notice.hidden=true
    moving=true
  }else{
    const t=k==='left'?-1:1
    const [dx,dz]=dirs[dir],gap=junction(x,z)&&!moving?0:toNode(x,z,dir)
    const d=nextDir(dir,t),[a,b]=dirs[d]
    const nx=Math.round(x+dx*gap),nz=Math.round(z+dz*gap)
    if(!inside(nx+a,nz+b)){warn('그쪽에는 길이 없어요. 내비를 확인하세요.');return}
    if(!gap){
      moving=true
      takeExit(t,route(x,z,dir,goal))
    }else{
      turn=turn===t?0:t
      if(edgeChoice&&turn){moving=true;edgeChoice=false}
    }
  }
  updateNav()
}
window.onkeydown=e=>{
  if(!$('#intro').hidden){
    if(e.code==='Enter'||e.code==='Space'){e.preventDefault();if(!e.repeat)start(true)}
    return
  }
  if(ui.sheet.open)return
  if(phase==='lobby'){ui.keys(e);return}
  if(e.key==='Escape'&&!e.repeat){e.preventDefault();select('pause');return}
  if(phase==='packing'){if(!e.repeat)packing.keys(e.code);return}
  if(e.code==='KeyF'&&!e.repeat&&needsFix()){e.preventDefault();action('door','inspect');return}
  if(phase==='story'){
    if(!e.repeat&&e.target===document.body&&['Enter','Space'].includes(e.code)){
      e.preventDefault();story.advance()
    }
    return
  }
  const k={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down',KeyW:'up',KeyA:'left',KeyS:'down',KeyD:'right',Space:'down',KeyC:'slow',KeyX:'pass'}[e.code]
  if(k&&!hud.hidden){
    e.preventDefault()
    if(!e.repeat){if(k==='slow')holdBrake('key');else input(k)}
  }
}
window.addEventListener('keyup',e=>{
  if(e.code==='KeyC')releaseBrake('key')
  if(e.code==='Space'&&!hud.hidden&&!ui.sheet.open)e.preventDefault()
})
window.onblur=()=>{stopRiding();remember()}
for(const b of $('#controls').querySelectorAll('button'))b.onclick=()=>input(b.dataset.k)
slow.onpointerdown=e=>{
  if(e.button!==0)return
  slow.setPointerCapture(e.pointerId)
  holdBrake(e.pointerId)
}
slow.onpointerup=e=>releaseBrake(e.pointerId)
slow.onlostpointercapture=slow.onpointercancel=e=>releaseBrake(e.pointerId,true)
slow.onclick=e=>{if(!e.detail)input('slow')}
// 정지선에 닿기 전에 손가락을 댄 입력은 위반으로 바뀌지 않는다.
let startedOnRed=false
up.onpointerdown=()=>{startedOnRed=blocked}
up.onclick=e=>{
  if(e.detail&&blocked&&!startedOnRed)return
  input('up')
}

// 도로 한 구간의 출구와 목적지가 같으면 탐색 결과는 유지하고 이동한 거리만 뺀다.
function navigation(){
  const [dx,dz]=dirs[dir]
  const along=navLeg?(x-navLeg.x)*dx+(z-navLeg.z)*dz:0
  if(!navLeg||navLeg.dir!==dir||navLeg.goal!==goal||along<0||along>=navLeg.gap){
    const plan=route(x,z,dir,goal,moving)
    if(!plan)return null
    const toHome=phase==='pickup'?route(...goal,lastHeading(plan.points,dir),state.job.at):null
    navLeg={x,z,dir,goal,gap:plan.gap,distance:plan.distance,plan,toHome:toHome?.distance||0}
    lastPaint=-1
  }else{
    navLeg.plan.gap=navLeg.gap-along
    navLeg.plan.distance=navLeg.distance-along
    navLeg.plan.points[0][0]=x;navLeg.plan.points[0][1]=z
  }
  return navLeg
}
function updateNav(){
  const job=state.job,pick=phase==='pickup'
  const leg=navigation()
  if(!leg){recoverRoute();return}
  const {plan,toHome}=leg
  const exitNode=plan.points[1]
  const segment=exitNode&&(!junction(x,z)||!moving)?[dir,...exitNode].join(','):''
  if(nav.dataset.segment!==segment)nav.dataset.segment=segment
  const eta=estimate(job,plan.distance+toHome)
  const arrow=['↰ 좌회전','↑ 직진','↱ 우회전'][plan.turn+1]
  const rest=plan.gap>.02?metres(plan.gap)+' 앞 ':'지금 '
  const head=nav.querySelector('b'),line=nav.querySelector('div'),sub=nav.querySelector('small')
  const bump=pick?Infinity:nextHump(x,z,dir,plan.gap)
  const prepareBump=moving&&bump<=11.5
  const afterTurn=!pick&&!parking&&!slowMode&&turnHump(plan,dir,turn)
  slow.classList.toggle('route-cue',(prepareBump||afterTurn)&&!slowMode)
  const remainingToLight=stopLine()
  const approaching=inMotion()&&remainingToLight<Math.min(plan.gap,5.9)
  const slowing=approaching&&remainingToLight<=brakeDistance(slowMode?Math.max(pace*4.6,skies[job.weather].speed*.46):skies[job.weather].speed)
  const guide=$('#maneuver'),direction=plan.turn===null?'pin':['left','straight','right'][plan.turn+1]
  if(guide.dataset.guide!==direction){
    guide.dataset.guide=direction
    guide.innerHTML=icon(direction,36)
  }
  guide.classList.toggle('booked',turn!==0&&turn===plan.turn)
  const total=pick?job.toStore.distance:job.toHome.distance
  const percent=100*T.MathUtils.clamp(1-plan.distance/(total||1),0,1)
  nav.style.setProperty('--leg',percent.toFixed(1)+'%')
  const delayed=eta>job.due+job.extension
  if(sub.classList.contains('late')!==delayed){
    const sky=skies[job.weather]
    nav.querySelector('em').innerHTML=icon(job.weather,15)+(delayed?'지연 예상':sky.name+(sky.extra?' · 감속':''))
  }
  const smallerRoute=nowGame<rerouteUntil&&notice.dataset.kind!=='route'
  const fields=[
    [head,smallerRoute?'우회 '+rerouteDetail:(pick?'픽업 · '+job.shop:'전달 · '+job.home)+(plan.turn===null?'':'　'+metres(plan.distance))],
    [line,parking?'주차 중…':rest+(plan.turn===null?'도착':['좌회전','직진','우회전'][plan.turn+1])],
    [sub,'예상 도착 '+time(eta,job.period)]
  ]
  for(const [el,value] of fields)if(el.textContent!==value)el.textContent=value
  sub.classList.toggle('late',delayed)
  light.hidden=!blocked
  if(blocked){
    const warned=job.events.some(event=>event.id==='red-'+Math.floor(clock/cycleLength))
    const warning=warned?'빨간불 · 정지선 뒤에서 대기':'빨간불 · 출발 시 게임 벌금 '+money(fines.signal)
    if(light.textContent!==warning)light.textContent=warning
  }
  up.classList.toggle('red',blocked)
  const nearTurn=Boolean(plan.turn)&&plan.gap<=16
  const bay=atParkingBay()&&!parking
  if(job.curb&&!bay&&!parking)job.curb=false
  const riding=inMotion()
  const pressure=brakePressure()
  slow.classList.toggle('braking',pressure>0)
  if(pressure>0)slow.style.setProperty('--squeeze',Math.round(pressure*100)+'%')
  up.classList.toggle('going',riding)
  if(slow.getAttribute('aria-pressed')!==String(slowMode))slow.setAttribute('aria-pressed',String(slowMode))
  const controlLabel=riding?'주행 중':'출발'
  if(up.textContent!==controlLabel)up.textContent=controlLabel
  up.style.setProperty('--speed',Math.round(100*pace)+'%')
  $('[data-k=down]').classList.toggle('holding',blocked||slowing||following)
  for(const k of ['left','right']){
    const control=$('[data-k='+k+']'),curb=k==='right'&&bay
    const pressed=curb?job.curb:turn===(k==='left'?-1:1)
    if(k==='right'){
      if(control.classList.contains('bay')!==curb){
        control.classList.toggle('bay',curb)
        control.setAttribute('aria-label',curb?'우측 주차 신호':'우회전')
      }
    }
    control.classList.toggle('on',pressed)
    control.classList.toggle('route-cue',curb?!job.curb:!turn&&!parking&&nearTurn&&plan.turn===(k==='left'?-1:1))
    if(control.getAttribute('aria-pressed')!==String(pressed))control.setAttribute('aria-pressed',String(pressed))
  }
  const touch=touchDevice.matches||navigator.maxTouchPoints>0
  const message=blocked&&intersection==='clearing'?'교차 차량 빠져나가는 중 · 정지 유지':
    blocked&&job.signalHold?crossingWarning():
    job.signalHold?(obstacle==='junction'?'교차로 차량 통과 후 출발하세요':'초록불 · 확인 후 출발을 눌러요'):
    parking?'도로 가장자리에 주차하는 중':
    blocked?(moving?'보행자 먼저 · 초록불에 자동 출발':'보행자 먼저 · 초록불에 출발하세요'):
    passage?.waiting?'먼저 진입한 자동차를 기다려요':
    passage?.active?'무신호 횡단보도 · 보행자 먼저':
    edgeChoice?'갈림길 · '+arrow+' 선택 후 진행':
    approaching?'정지선 '+metres(remainingToLight)+' 앞 · '+(slowing?'자동 감속':'정차 준비'):
    following&&moving?(obstacle==='junction'?'교차로 차량 통과 대기':'앞차와 안전거리 유지 · 자동 감속'):
    pressure>0&&riding?(prepareBump?'방지턱 앞 · 직접 감속 중':'직접 감속 중 · 손을 떼도 서행 유지'):
    prepareBump?'방지턱 '+metres(bump)+' 앞 · '+(slowMode?'서행 유지':'서행을 눌러요'):
    nowGame<humpCueUntil?(lastBumpHit?'방지턱 충격 · 도착 후 점검':job.shifted&&!job.checked?'서행 통과 · 앞선 충격은 도착 후 점검':'부드럽게 통과 · 용기가 안전해요'):
    nowGame<swayAt+1.85?'배달함 흔들림 · 도착 후 점검':
    afterTurn?(turn>0?'우회전':'좌회전')+' 뒤 방지턱 · 지금 서행':
    bay&&job.curb&&!moving?'우측 신호 켬 · 확인 후 출발하세요':
    bay&&job.curb?(slowMode?'서행 중 · 우측 진입 신호 켬':'우측 진입 신호 · 가장자리로 이동'):
    nearTurn&&!turn&&!moving?(plan.turn<0?'왼쪽':'오른쪽')+' 화살표로 미리 회전 예약':
    !moving&&junction(x,z)?'갈림길 · '+arrow+' 선택':
    !moving?(touch?'':'↑ 출발 · C 서행 · ↓ 정지 · ← → 회전'):
    slowMode?'서행 중 · 길게 눌러 더 감속':
    !pick&&job.weather!=='clear'&&turn?'젖은 길 · 서행으로 포장 보호':
    bay?'오른쪽 화살표로 주차 신호 켜기':
    turn?(turn<0?'좌회전':'우회전')+' 예약 · 다시 눌러 취소':
    nearTurn?(plan.turn<0?'왼쪽':'오른쪽')+' 화살표로 회전 예약':
    plan.turn===null?'주황 표시에서 자동 주차해요':'다음 교차로 · '+arrow
  if(hint.textContent!==message)hint.textContent=message
  hint.hidden=!message
  updateCall()
  const meter=metres(plan.distance)
  if(lastPaint<0||lastLight!==red||lastDirection!==dir||lastMeter!==meter&&nowGame-lastPaint>=.094){
    drawMap(map,[plan.points],dir,red)
    lastPaint=nowGame;lastLight=red;lastDirection=dir;lastMeter=meter
  }
  const side=plan.points.at(-2),gx=goal[0],gz=goal[1]
  const [dx,dz]=dirs[dir],limit=Math.min(plan.gap-1,stopLine()-.5)
  for(let i=0;i<chevrons.length;i++){
    const m=chevrons[i],reach=5.79+i*1.18
    m.visible=reach<limit&&!blocked&&!parking&&!following
    if(!m.visible)continue
    m.position.set(x+dx*reach-dz*1.55,.046,z+dz*reach+dx*1.55)
    const exit=(plan.turn||0)*(plan.gap-reach<2.9?.82:0)
    m.rotation.set(-Math.PI/2,-(dir+exit)*Math.PI/2,0)
    m.material.opacity=.44+(reducedMotion.matches||!moving?.09:.21*Math.cos(5*nowGame-1.2*i))
  }
  if(side&&!parking){
    const lane=job.curb?3.01:1.55
    marker.position.x=gx+Math.sign(side[1]-gz)*lane
    marker.position.z=gz+Math.sign(gx-side[0])*lane
    if(job.curb){
      berth.position.set(marker.position.x,.043,marker.position.z)
      berth.rotation.set(-Math.PI/2,-dir*Math.PI/2,0,'YXZ')
    }
    tip.position.x=marker.position.x;tip.position.z=marker.position.z
  }
}
// 건너는 두 사람의 횡단 위치를 기준으로 현재 위험만 알린다.
function crossingWarning(){
  const side=Math.abs(4.5-(clock%cycleLength)*9/walkTime)
  if(!red||crossingDir!==dir||side>3.65)return '빨간불 · 정지선 뒤에서 기다려요'
  return Math.abs(side-1.55)<.94?'내 차로에 보행자 · 정지 유지':'횡단 중인 보행자를 기다려요'
}
function redAt(cycle){
  intersection=junctionPhase(cycle,Math.hypot(x,z),traffic.occupiedAt(0,0))
  return intersection!=='go'
}
function stopLine(){
  const [a,b]=dirs[dir],radius=Math.hypot(x,z)
  const toward=x*a+z*b<0&&(a?z:x)===0
  return red&&toward&&radius>=6.749?Math.max(0,radius-6.75):Infinity
}
// 바깥 교차로의 먼저 진입한 차량이 빠져나가면 신호 없는 횡단보도를 건너게 한다.
function pedestrianLimit(nx,nz,gap,end){
  if(Math.abs(nx)+Math.abs(nz)!==24||gap>8.42||gap<6.749||end<gap){
    passage=null
    return Infinity
  }
  if(!passage||passage.x!==nx||passage.z!==nz)passage={x:nx,z:nz,start:null,active:false,waiting:true}
  if(passage.waiting&&!traffic.occupiedAt(nx,nz)){
    passage.start=clock
    passage.waiting=false
  }
  passage.active=!passage.waiting&&clock-passage.start<4.1
  return passage.waiting||passage.active?Math.max(0,gap-6.75):Infinity
}
function ride(dt){
  if(parking){
    if(nowGame>=parking)arrived()
    return
  }
  const [a,b]=dirs[dir]
  const line=stopLine(),weather=state.job.weather
  const normal=skies[weather].speed
  // 첫 근무의 미예약 모퉁이에서만 판단할 시간을 더 준다. 방향은 직접 고른다.
  const learn=!state.book&&!state.day&&phase==='drop'&&!turn&&navLeg?.plan.turn&&navLeg.plan.gap<=11
  const target=normal*(slowMode?.46-.25*brakePressure():learn?.56:state.job.curb?.74:1)
  const topSpeed=Math.max(target,pace*4.6-dt*4.5)
  const remain=toNode(x,z,dir),end=along(x,z,dir,goal)
  const nx=Math.round(x+remain*a),nz=Math.round(z+remain*b)
  const [tx,tz]=dirs[nextDir(dir,turn)]
  const straight=inside(nx+a,nz+b)
  const reserved=turn&&inside(nx+tx,nz+tz)
  // 직진 길이 없는 외곽에서만 진입 전에 방향을 고른다.
  const choice=!straight&&!reserved&&end>=remain&&remain>=6.749?Math.max(0,remain-6.75):Infinity
  const yieldTo=pedestrianLimit(nx,nz,remain,end)
  const {distance:clearance,reason}=traffic.clearance(riderLane(x,z,dir,1.46*curbShift()),weather)
  const limit=Math.min(clearance,line,choice,yieldTo,state.job.curb?end:Infinity)
  const speed=movingSpeed(pace*4.6,dt,limit,topSpeed)
  following=clearance<topSpeed*topSpeed/6&&clearance<line
  obstacle=following?reason:''
  let step=0
  pace=0
  if(moving&&(!junction(x,z)||inside(x+a,z+b))){
    step=Math.min(dt*speed,limit,remain,end)
    const bump=phase==='drop'?nextHump(x,z,dir,Math.min(remain,end)):Infinity
    if(step>=bump){
      const job=state.job
      lastBumpHit=loadImpact(job,'bump',speed>normal*.64,slowMode)
      humpCueUntil=nowGame+1.44
      if(lastBumpHit){
        swayAt=nowGame
        story.effect('latch')
      }
    }
    x+=a*step;z+=b*step;state.job.dist+=step
    // 늦게 주차 신호를 켜거나 취소해도 차체가 옆으로 튀지 않게 한다.
    if(step>0&&(state.job.curb||state.job.parkingOffset)){
      const aim=state.job.curb?1-T.MathUtils.smoothstep(end-step,0,7.9):0
      const move=Math.min(dt*.98,step*.58)
      state.job.parkingOffset+=T.MathUtils.clamp(aim-state.job.parkingOffset,-move,move)
    }
    pace=step/(dt*4.6)
    if(step===end){
      startParking()
    }else if(step===choice){
      edgeChoice=true
      moving=false;pace=0
    }else if(step===remain){
      x=nx;z=nz
      const recommended=route(x,z,dir,goal)
      const actual=reserved?turn:straight?0:recommended.turn
      if(actual&&phase==='drop'&&loadImpact(state.job,'turn',speed>normal*.64,slowMode))swayAt=nowGame
      takeExit(actual,recommended)
    }
  }else moving=false
  blocked=line!==Infinity&&line-step<=.0001&&Math.hypot(x,z)<=6.751
  if(blocked&&!state.job.waited){state.job.waited=true;story.effect('brake')}
  const silenced=state.job.incident==='family'&&state.job.answer===1
  if(phase==='drop'&&!state.job.offered&&!silenced&&moving&&!blocked&&pace>.1)showCall()
  if(nowGame>noticeUntil)notice.hidden=true
  updateNav()
}

const dayPalette={
  day:[0x99d7fa,0xffefd8,0xfff4e0,0xe3b5ba,1.8,0xffe6be,2.02],
  dusk:[0xffab88,0xfbd3b3,0xffdec2,0xe6979d,1.54,0xffb36e,1.78],
  night:[0x22345a,0x435987,0xc7dfff,0x817ebb,1.14,0xbdd1ff,.94]
}
let period
function renderRoad(dt,aspect){
  const {period:mood='day',weather='clear'}=state.job||state.offers?.[0]||{}
  if(mood+weather!==period){
    period=mood+weather
    const [sky,fog,above,below,energy,daylight,sunlight]=dayPalette[mood]
    skyColor.set(sky);roadFog.color.set(fog)
    ambient.color.set(above);ambient.groundColor.set(below);ambient.intensity=energy
    sun.color.set(daylight);sun.intensity=sunlight
    const night=mood==='night'
    if(weather!=='clear'){
      const snow=weather==='snow'
      skyColor.lerp(new T.Color(night?0x334369:snow?0xc6d7e2:0x8393ab),.82)
      roadFog.color.lerp(skyColor,.87)
      ambient.color.lerp(new T.Color(0xdbeaff),.54)
      ambient.intensity*=snow?1.09:.89
      sun.intensity*=snow?.64:.36
    }
    roadFog.density=weather==='rain'?.03:weather==='snow'?.035:.021
    shade.mood(mood,weather)
  }
  const onRoad=!hud.hidden
  if(onRoad)clock+=dt
  const cycle=(onRoad?clock:nowGame)%cycleLength
  const yieldSignal=cycle<walkTime||cycle>=cycleLength-5
  traffic.update(dt,riderLane(x,z,dir,onRoad?1.46*curbShift():1.15),yieldSignal,weather)
  red=redAt(cycle)
  if(onRoad&&!red&&notice.dataset.kind==='signal'){
    panicUntil=0
    notice.dataset.kind='previous'
    notice.textContent='직전 신호 위반 · 게임 벌금 −'+money(fines.signal)
  }
  const startled=onRoad&&red&&blocked&&nowGame<panicUntil
  if(!startled)hud.classList.remove('danger')
  const reflex=startled&&!reducedMotion.matches?Math.sin(Math.PI*(panicUntil-nowGame)/.74):0
  townUpdate(nowGame,mood,red)
  const walking=intersection==='walk'
  if(walking&&!walker.root.visible)crossingDir=dir
  walker.root.visible=walking
  let crosswalk=null
  if(walking){
    const [a,b]=dirs[crossingDir],progress=cycle/walkTime,side=4.5-progress*9
    crosswalk={x:-3.41*a+b*side,z:-3.41*b-a*side,yaw:Math.atan2(-b,a),progress}
    walker.root.position.set(-4.52*a-b*side,.018,-4.52*b+a*side)
    walker.root.rotation.y=Math.atan2(b,-a)
    walker.root.scale.setScalar(.98)
    umbrella.visible=weather==='rain'
    cap.visible=weather==='snow'
    walker.animate(nowGame,{walk:1,wave:blocked?.95:0,smile:startled?0:1,yaw:reflex*.57,pitch:-.12*reflex,
      right:umbrella.visible?[.18,1.13,.17]:undefined})
  }
  if(onRoad){
    ride(dt)
    if(moving&&nowGame-lastSave>=4)remember()
  }
  if(onRoad&&passage?.active){
    const [a,b]=dirs[dir],progress=(clock-passage.start)/4.1,side=progress*9-4.5
    crosswalk={x:passage.x-4.1*a-b*side,z:passage.z-4.1*b+a*side,yaw:Math.atan2(-b,a),progress}
  }
  tip.visible=onRoad&&!parking
  berth.visible=tip.visible&&state.job.curb
  marker.visible=tip.visible&&!berth.visible
  tip.position.y=2.11+(reducedMotion.matches?0:.083*Math.sin(nowGame*3.6))
  if(!onRoad)for(const m of chevrons)m.visible=false
  bike.userData.indicate(onRoad?(state.job.curb?1:turn):0,reducedMotion.matches?0:nowGame)
  bike.userData.parked(!onRoad,reducedMotion.matches?0:nowGame)
  camera.clearViewOffset()
  camera.aspect=aspect
  const braking=onRoad&&(!inMotion()||following||brakePressure()>0||
    (stopLine()<along(x,z,dir,goal)&&stopLine()<=brakeDistance(skies[weather].speed)))
  if(!onRoad){
    const wide=aspect>=1.23
    const [a,b]=dirs[dir],bx=x-2.7*b,bz=z+2.7*a
    bike.position.set(bx,.025,bz)
    bike.rotation.set(0,.28-angle,0,'YXZ')
    camera.position.set(bx+1.65*b-3.25*a,1.3,bz-1.65*a-3.25*b)
    camera.lookAt(bx,.84,bz)
    bike.userData.ride?.(0,0,0,false)
    camera.fov=wide?49:76
    camera.setViewOffset(aspect,1,wide?aspect*.2:0,wide?0:.303,aspect,1)
  }else{
    const speed=moving&&!blocked&&!parking?pace:0
    const edge=curbShift()
    // 교차로 진입 전에는 시선을 먼저 돌리고, 차체와 시점은 실제 차선에 맞춰 따라간다.
    const preview=reducedMotion.matches||!turn||!speed?0:
      turn*(1-T.MathUtils.smoothstep(toNode(x,z,dir),.12,4.5))*Math.min(1,speed*1.75)
    const delta=dir*Math.PI/2+preview*.22-angle
    const diff=Math.atan2(Math.sin(delta),Math.cos(delta))
    angle+=diff*(1-Math.exp(-dt*8.9))
    const pullIn=reducedMotion.matches?0:.24*Math.sin(edge*Math.PI)
    const bank=T.MathUtils.clamp(speed*Math.sin(diff)+.56*preview+speed*pullIn*1.25,-1,1)
    bike.rotation.y=-Math.PI/2-angle-pullIn-(reducedMotion.matches?0:bank*.19)
    story.motion(speed>0)
    const elapsed=nowGame-swayAt
    const shake=elapsed<.79&&!reducedMotion.matches?Math.sin(22*elapsed)*Math.exp(-elapsed*4.2):0
    bike.userData.ride?.(state.job.dist,speed,bank,braking,dt,preview,reducedMotion.matches,reflex,shake)
    const dx=Math.sin(angle),dz=-Math.cos(angle)
    const lane=1.55*Math.min(1,Math.hypot(x-Math.round(x/24)*24,z-Math.round(z/24)*24)/4)+1.46*edge
    const bx=x-dz*lane,bz=z+dx*lane
    const front=humpHeight(bx+.676*dx,bz+.676*dz),rear=humpHeight(bx-.646*dx,bz-.646*dz)
    bike.rotation.order='YXZ'
    bike.rotation.z=reducedMotion.matches?0:(rear-front)/1.322
    bike.position.set(bx,.025+(front+rear)*.5,bz)
    // 출발할 때 도로를 더 멀리 보고, 교차로에서는 시선을 먼저 회전한다.
    viewSpeed+=(speed-viewSpeed)*(1-Math.exp(-dt*6.5))
    const speedView=reducedMotion.matches?0:viewSpeed
    const bend=reducedMotion.matches?0:Math.sin(diff)*.66+preview*.41
    // 세로 화면은 운전자 위로 다음 횡단보도까지 보이도록 여유를 둔다.
    const tall=1-T.MathUtils.smoothstep(aspect,.53,1.03)
    const distance=4.88+.18*speedView-.18*reflex+.96*tall
    const ahead=2.72+.67*tall
    camera.position.set(bx-distance*dx,3.20+.14*speedView+.37*tall,bz-distance*dz)
    camera.lookAt(bx+ahead*dx-bend*dz,.62+.09*speedView-.095*reflex+.08*tall,bz+ahead*dz+bend*dx)
    camera.fov=54+2.8*speedView+11*tall
  }
  headlight.intensity=mood==='night'?7:mood==='dusk'?2.5:weather==='clear'?0:2
  headlight.position.copy(bike.position).add(new T.Vector3(-1.2,1.26,0).applyQuaternion(bike.quaternion))
  camera.updateProjectionMatrix()
  camera.updateMatrixWorld()
  const env={t:nowGame,dt,period:mood,weather,camera,crosswalk,x:bike.position.x,z:bike.position.z,
    moving:onRoad&&inMotion(),onRoad,cars:traffic.cars,braking,rear:bike.userData.rear,red,shade}
  shade.begin()
  shade.rider(bike)
  if(walker.root.visible)shade.person(walker.root.position.x,walker.root.position.z,walker.root.rotation.y,.98,.03)
  neighbors(env)
  weatherUpdate(env)
  const pass=traffic.draw(camera,mood,weather,nowGame)
  shade.cars(traffic.cars,camera)
  shade.end()
  story.road(weather,pass.loudest,pass.pan)
  renderer.render(scene,camera)
}
function renderStop(aspect){
  const o=state.job,age=nowGame-started
  const shop=phase==='counter'||phase==='packed'
  const delivery=shop?(o.packed?'packed':'waiting'):phase==='door'?'waiting':state.method==='bell'?'bell':'quiet'
  const retry=Math.max(0,retryUntil-nowGame)
  const handoff=phase==='proof'?age:phase==='receipt'?exchangeOffset+age:-1
  const farewell=phase==='receipt'&&delivery==='bell'&&o.method==='bell'?age:-1
  story.road(o.weather,0,0,true)
  let inspection=-1
  if(phase==='door'&&o.shifted&&!pendingAccess(o)){
    inspection=!o.checked?loadDrag?.progress||0:fixedAt<0||reducedMotion.matches?1:
      T.MathUtils.lerp(fixedFrom,1,T.MathUtils.smoothstep(nowGame-fixedAt,0,.49))
  }
  const panel=inspection>=0||phase==='receipt'?$('#phone'):null
  const space=!panel?.offsetHeight ? .44 :
    aspect<1.23?Math.max(.19,1-(panel.offsetHeight+16)/innerHeight):Math.min(.74,Math.max(.38,panel.offsetLeft/innerWidth))
  stops.update({inspection,space,summary:phase==='receipt',weather:o.weather,presentation:phase==='proof',focusBag,retry,handoff,farewell,oneHand:o.oneHand,matched:o.method===state.method,motion:!reducedMotion.matches,shopName:o.shop,homeName:o.home,menu:o.menu,period:o.period,type:shop?'shop':'door',bakery:o.bakery,number:o.number,t:nowGame,aspect,delivery,reverse:shop&&o.reverse})
  const type=shop?'shop':'door'
  const active=inspection<0&&scenes[o.incident]?.at===type
  incidentArt({type,id:o.incident,active,resolved:o.answer>0,answer:o.answer,ready:o.ready,t:nowGame,delivery,aspect})
  renderer.render(stops.scene,stops.camera)
  if(phase==='counter'&&!prepared&&age>=Math.min(3,waitingTime(o))){
    prepared=o.ready=true
    remember()
    $('#bags').inert=false
    for(const b of $('#bags').querySelectorAll('button'))b.disabled=false
    $('#shelf-msg').textContent=pendingPickup(o)?scenes[o.incident].before:'준비됐어요. 번호를 다시 보세요.'
  }
  if(phase==='proof'&&delivery==='bell'&&age>.52&&age<=.98){
    const chat=$('#app .chat')
    if(!chat.hasAttribute('data-receiving')){
      chat.setAttribute('data-receiving','')
      chat.textContent=o.method==='bell'?'네, 제가 받을게요!':'잠시만요. 문 앞에 놓아 달라고 했는데요.'
    }
  }
  if(phase==='proof'&&$('#app button').disabled&&age>(delivery==='bell'?.98:.32)){
    if(delivery==='quiet'){
      const src=renderer.domElement,thumb=document.createElement('canvas')
      thumb.width=512;thumb.height=293
      const wide=aspect>=1.23
      const width=Math.min(src.width*(wide?.59:.96),src.height*(wide?1.08:.565))
      const h=width*thumb.height/thumb.width
      thumb.getContext('2d').drawImage(src,src.width*(wide?.298:.5)-width/2,src.height*(wide?.5:.235)-h/2,width,h,0,0,thumb.width,thumb.height)
      $('#app img').src=thumb.toDataURL()
    }else $('#app .chat').textContent=o.method==='bell'?
      (o.weather==='rain'?'비 오는데 여기까지 와 주셨네요. 고맙습니다!':o.weather==='snow'?'눈길에 오시느라 고생하셨어요. 조심히 돌아가세요!':'잘 받았어요. 돌아가는 길도 조심하세요!'):
      '문 옆에 놓아 달라고 부탁드렸는데요. 이번엔 제가 받을게요.'
    $('#app button').disabled=false
  }
}
function frame(now){
  requestAnimationFrame(frame)
  if(document.hidden||!startedIntro||ui.sheet.open||!$('#bootIssue').hidden)return
  const dt=Math.min(.1,(now-last)/1000)
  const handling=(phase==='door'&&(loadDrag||fixedAt>=0&&nowGame-fixedAt<.6))||(phase==='packed'&&nowGame-started<.72)||phase==='proof'||nowGame<retryUntil||
    (phase==='receipt'&&state.method==='bell'&&nowGame-started<1.5)
  const fps=!hud.hidden||phase==='packing'?60:phase==='story'||phase==='lobby'||handling?30:15
  if(dt<1/(fps+1))return
  last=now;nowGame+=dt
  if(!$('#award').hidden&&nowGame-started>4.8)$('#award').hidden=true
  const aspect=innerWidth/innerHeight
  if(phase==='lobby'){
    pro.update('title',reducedMotion.matches?0:nowGame,aspect,!profile.campaign)
    renderer.render(pro.scene,pro.camera)
  }else if(phase==='story')story.draw(dt,aspect)
  else if(phase==='packing')packing.draw(renderer,nowGame-started,aspect)
  else if(!hud.hidden||phase==='offers'||phase==='detail')renderRoad(dt,aspect)
  else if(phase==='home'||phase==='gift')cinema.home(aspect,state.day,state.total)
  else renderStop(aspect)
}
let startedIntro=false
function start(gesture){
  if(startedIntro)return
  startedIntro=true
  $('#intro').hidden=true
  title()
  if(gesture)story.unlock()
}
$('#intro').onclick=()=>start(true)
document.addEventListener('visibilitychange',()=>{last=performance.now();if(document.hidden){stopRiding();remember()}})
setTimeout(()=>start(false),1900)
shade.bake(camera)
world.addEventListener('webglcontextrestored',()=>shade.bake(camera))
requestAnimationFrame(frame)
