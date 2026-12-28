import * as T from './vendor/three.module.js'
import {makeWetRoute} from './wet-route.js'
import {makeContacts} from './contact.js'
import {makeDock} from './dock.js'
import {makeSorting} from './sorting.js'
import {makeStock} from './stock.js'
import {makeYard} from './yard.js'
import {makeFaults} from './faults.js'
import {makeBreakroom} from './breakroom.js'
import {makeTomorrow} from './tomorrow.js'
import {makeWorker,dressWorker,carryingHands} from './worker.js'
import {makePicker} from './picker.js'
import {makeHome} from './family-home.js'
import {homeBeat,isLastShift,lastBox,conveyorRunning} from './family.js'
import {makeFinale} from './finale.js'
import {quantities,nextItem} from './trolley.js'
import {gear} from './profile.js'
import {carton,updateCarton,placementSlot,releaseCarton,cardboard,upright} from './carton.js'
import {makeProduct} from './sku.js'
import {crewFor,waitingForCrew,accessible,task,currentBox,destinationsFor,shelf,lanes,stories,rackName} from './shift.js'
import {box,group,mat,plane,decal,words,star,view,ease,mix} from './kit.js'

const vec=(...v)=>new T.Vector3(...v)
const {PI,sin}=Math
const BED=.626,FLOOR=.018,ROLLER=.806
const bay=p=>[p.x+p.box.w/2-2,1.01+p.y*.78,p.box.rice?-1.72:-.58]
const systemMotion=matchMedia('(prefers-reduced-motion: reduce)')
const periodAt=phase=>phase==='dispatch'?'dawn':phase==='load'?'early':'night'
export function makeWorld(canvas,zones){
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false})
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=T.PCFShadowMap
  const camera=new T.PerspectiveCamera(45,1,.03,160)
  let receiptHeight=0
  new ResizeObserver(([entry])=>{receiptHeight=entry.contentRect.height}).observe(document.getElementById('result'))
  const sets={},models=new Map(),points=new Map()
  let quality='auto',still=systemMotion.matches
  function options(prefs,reduceMotion){
    still=reduceMotion
    dressWorker(gear[prefs.style]||gear[0])
    if(quality!==prefs.quality){
      quality=prefs.quality
      renderer.shadowMap.enabled=quality!=='low'
      w=h=0;resize()
    }
  }
  const hero=makeWorker(),dad=makeWorker('father')
  const crew=[hero,dad]
  let leader,partner,rookie
  // 첫 화면에는 부자 두 명만 필요하다. 실제 근무에 들어갈 때 동료를 만든다.
  function addPerson(role){
    const person=makeWorker(role)
    crew.push(person)
    feet.push(shoesOf(person))
    workersByName.set(person.root.name,person)
    return person
  }
  const radio=group(dad.root,.216,1.012,.185)
  radio.rotation.set(.09,.36,-.16)
  box(radio,'#172c38',0,0,0,.083,.142,.057)
  box(radio,'#253d49',-.027,.117,0,.012,.101,.013)
  box(radio,'#ee8b22',.021,.077,0,.021,.016,.021)
  box(radio,'#ffae32',.042,.029,.003,.006,.029,.021)
  plane(radio,decal((g,w)=>{
    g.fillStyle='#263d4c';g.fillRect(0,0,w,192)
    g.fillStyle='#82dfb2';g.fillRect(9,9,110,51)
    words(g,'03',65,39,43,'#153746')
    g.fillStyle='#0b1928'
    for(let y=76;y<184;y+=16)g.fillRect(9,y,110,8)
  },128,192),0,.002,.03,.071,.115)
  let clipboard
  function rollSheet(){
    const board=group(leader.root,0,.914,.275)
    board.rotation.x=-.26
    box(board,'#724522',0,0,0,.247,.263,.021)
    plane(board,decal(g=>{
      g.fillStyle='#fff9df';g.fillRect(0,0,200,241)
      g.fillStyle='#16635e';g.fillRect(6,5,188,48)
      words(g,'03',100,29,38,'#fff9df')
      for(let row=0;row<4;row++){
        g.fillStyle='#427173';g.fillRect(16,72+row*42,20,20)
        g.fillRect(53,80+row*42,row===3?84:130,7)
      }
    },200,241),0,0,.011,.216,.238)
    box(board,'#a8b2ae',0,.129,.01,.102,.029,.032)
    return board
  }
  const greeting=group(hero.root,0,1.015,.354)
  box(greeting,cardboard('#da9b59'),0,0,0,.48,.315,.339)
  plane(greeting,upright(),.18,-.038,.171,.066,.066)
  for(const x of [-.179,.179])box(greeting,'#f2c47f',x,.122,.171,.039,.078,.003)
  box(greeting,'#bb773c',0,.153,0,.484,.012,.345)
  box(greeting,'#f8c675',0,.164,0,.48,.008,.074)
  box(greeting,'#946238',0,.169,0,.479,.001,.003)
  for(const x of [-.242,.242])box(greeting,'#f3c67f',x,.01,0,.006,.296,.079)
  box(greeting,'#216b6e',0,-.116,0,.484,.032,.343)
  plane(greeting,decal((g,w,h)=>{
    g.fillStyle='#fff6dc';g.fillRect(0,0,w,h)
    g.fillStyle='#115657';g.fillRect(0,0,w,124)
    star(g,64,59,41,'#ffcb53')
    words(g,'별빛 물류센터',307,61,59,'#fffcdd',359)
    g.fillStyle='#273e47'
    for(let i=0;i<39;i++)g.fillRect(20+i*8,140,2+(i*7)%5,91)
    words(g,'03',417,188,90,'#233649')
  }),-.034,.011,.172,.279,.141)
  greeting.visible=false
  let w=0,h=0,aspect=1,epoch=-1
  let entries=[],lastEntries='',painted=-1
  let contacts=null
  function groundParcel(model,b,surface=BED){
    if(!contacts)return
    const {x,y,z}=model.position
    const air=Math.max(0,y-.372-surface-.014)
    // 적재함과 벨트 사이의 빈 공간에는 받침면이 없다.
    const support=surface===BED?1-ease(z,-.6,-.2)*(1-ease(z,1.1,1.45)):1
    contacts.add(x,surface,z,(b.w-.045)*model.scale.x,.86*model.scale.z,model.rotation.y,air,support)
  }
  const shoesOf=({root})=>({root,shoes:root.children.filter(o=>o.name==='sneaker')})
  const feet=crew.map(shoesOf)
  const footprint=vec()
  function groundCrew(scene){
    if(!contacts)return
    for(const {root,shoes} of feet)if(root.visible&&root.parent===scene){
      for(const shoe of shoes){
        footprint.copy(shoe.position)
        footprint.z+=.044
        footprint.applyQuaternion(root.quaternion).add(root.position)
        contacts.add(footprint.x,FLOOR,footprint.z,.132,.246,root.rotation.y+shoe.rotation.y,Math.max(0,footprint.y),.76)
      }
    }
    contacts.finish()
  }
  function sceneFor(id,builder){
    if(!sets[id]){
      const scene=new T.Scene()
      const update=builder(scene)
      sets[id]={scene,update}
    }
    return sets[id]
  }
  function resize(){
    const width=canvas.clientWidth,height=canvas.clientHeight
    if(width<2||height<2||width===w&&height===h)return
    w=width;h=height;aspect=w/h
    const pixels=quality==='low'?800000:quality==='high'?4100000:2400000
    renderer.setPixelRatio(Math.min(devicePixelRatio||1,quality==='low'?1:quality==='high'?2:1.65,Math.sqrt(pixels/(w*h))))
    renderer.setSize(w,h,false)
  }
  function convert(x,y,z){
    const p=vec(x,y,z).project(camera)
    return [(p.x+1)*w*.5,(1-p.y)*h*.5]
  }
  function target(key,id,x,y,z,dx,dy,name,cls=''){
    const [u,v]=convert(x,y,z)
    // 원근 투영에서 대각 양 끝을 빼면 같은 폭의 열도 화면 가장자리에서 서로 겹친다.
    const [left]=convert(x-dx/2,y,z),[right]=convert(x+dx/2,y,z)
    const [,top]=convert(x,y+dy/2,z),[,bottom]=convert(x,y-dy/2,z)
    const width=Math.max(key==='column'?0:28,right-left),height=Math.max(30,bottom-top)
    const keyName=key+'-'+id
    points.set(keyName,{x:u,y:v,width,height})
    const keyHint=['rack','sku','lane','column'].includes(key)?' aria-keyshortcuts="'+(id+1)+'"':''
    entries.push('<button'+keyHint+' class="hit '+cls+'" data-act="'+key+'" data-id="'+id+'" data-num="'+(id+1)+'" aria-label="'+name+'" style="left:'+u.toFixed(1)+'px;top:'+v.toFixed(1)+'px;width:'+width.toFixed(1)+'px;height:'+height.toFixed(1)+'px"></button>')
  }
  function renderTargets(s,hover){
    const html=entries.join('')
    if(lastEntries!==html){
      const focused=zones.querySelector('.column:focus')?.getAttribute('data-id')
      zones.innerHTML=html;lastEntries=html;painted=-1
      if(focused)zones.querySelector('.column[data-id="'+focused+'"]')?.focus({preventScroll:true})
      // 방향을 바꿔도 대조한 이름표는 명단과 일치한다.
      for(const mark of document.querySelectorAll('#roster .present')){
        zones.querySelector('[data-crew="'+mark.getAttribute('data-name')+'"]')?.setAttribute('aria-pressed','true')
      }
    }
    // 미리보기 때 실제 버튼을 없애지 않아 키보드 포커스와 포인터가 같은 열에 남는다.
    if(painted===hover)return
    painted=hover
    const point=s?.phase==='load'&&hover>=0?destinationsFor(s)[hover]:null
    for(const el of zones.querySelectorAll('.column')){
      const i=Number(el.dataset.id)
      el.classList.toggle('aiming',!!point?.box&&i>=hover&&i<hover+point.box.w)
      el.classList.toggle('refused',!!point?.why&&i===hover)
    }
  }
  function actor(scene,person,x,z,yaw,t,pose={}){
    const root=person.root
    if(root.parent!==scene)scene.add(root)
    root.visible=true
    root.position.set(x,0,z)
    root.rotation.y=yaw
    person.animate(t,pose)
  }
  function showParcel(scene,b,pos,selected=false,hidden=false){
    if(!models.has(b.id))models.set(b.id,carton(b))
    const p=models.get(b.id)
    if(p.parent!==scene)scene.add(p)
    p.visible=true
    p.position.fromArray(pos)
    p.rotation.set(0,0,0)
    p.scale.setScalar(1)
    updateCarton(p,selected,hidden)
    return p
  }
  function dragTo(model,drag,depth){
    const mouse=vec(drag.u*2-1,1-drag.v*2,.5).unproject(camera)
    mouse.sub(camera.position).normalize()
    model.position.copy(camera.position).addScaledVector(mouse,(depth-camera.position.z)/mouse.z)
    model.rotation.z=.028
  }
  function outside(screen,t,_day,step,withDad){
    const {scene,update}=sceneFor('yard',makeYard)
    const portrait=aspect<=1
    const dawn=['leave','end','result','walk','decision'].includes(screen)
    const period=dawn?'dawn':'night'
    update(t,period)
    if(screen==='title'){
      const pan=.063*sin(t*.41),rise=.006*sin(t*1.85)
      const glance=ease(t%8,.9,1.68)*(1-ease(t%8,3.5,4.4))
      const nod=sin(PI*ease(t%8,1.94,2.81))
      greeting.visible=radio.visible=true
      greeting.position.y=.982+rise
      actor(scene,hero,-.21,4.13,-.13,t,{
        smile:.86+.14*glance,pitch:.064+.09*nod,yaw:-.09+.71*glance,
        left:[-.25,.895+rise,.433],right:[.25,.895+rise,.433]})
      actor(scene,dad,.455,3.96,-.72,t+.55,{
        smile:.95,pitch:.085+.064*nod,yaw:.12-.37*glance,
        left:[-.206,1.292+.015*nod,.554],right:[.225,.957,.197]})
      if(portrait)view(camera,aspect,[-.59+pan,1.28,6.48],[.082,1.292,4.08],50,1.38,.049)
      else view(camera,aspect,[-.71+pan,1.23,6.49],[.08,1.32,4.08],36,2.72,.009,-.191)
    }else if(screen==='walk'||screen==='decision'){
      const walking=screen==='walk'
      const dur=walking?Math.min(t,4.2):0
      const z=1.12+dur*.576
      const turn=walking?.22:.64
      const speaking=step===1
      const moving=walking&&t<4.2?.68:0
      actor(scene,hero,.465,z,-turn,t,{smile:.88,walk:moving,yaw:-.12,talk:speaking?0:.63*(1-ease(t,2,3))})
      actor(scene,dad,-.424,z-.038,turn,t+.22,{smile:.96,walk:moving,yaw:.17,talk:speaking?.71*(1-ease(t,2.9,3.3)):0})
      const side=step===1?-.5:step===2?.42:0
      view(camera,aspect,[.15+side,1.51,z+(step===1?2.51:3.5)],[side*.44,1.16,z],37,1.83,.118)
    }else if(screen==='result'){
      const wave=.86-.27*ease(t,2,3)
      actor(scene,hero,.33,1.65,-.12,t,{smile:.96,wave,left:[-.34,1.42,.26],yaw:.1})
      if(withDad||!portrait&&aspect>1.35)actor(scene,withDad?dad:partner,withDad?-.405:-.65,1.51,.36,t+.3,
        {smile:.92,yaw:withDad?.19:-.1,pitch:.045+.073*sin(t*1.75),right:[.195,.956,.164]})
      if(portrait){
        const room=1-receiptHeight/h
        const span=Math.max(withDad?1.68:1.94,aspect*.78/Math.max(.12,room))
        view(camera,aspect,[.38,1.68,4.97],[withDad?0:.33,1.546,1.64],34,span,.5-room*.48)
      }
      else view(camera,aspect,[.38,1.47,5.35],[aspect>1.35?-.17:.33,1.02,1.6],37,2.62,0,.22)
    }else{
      const closing=screen==='leave'
      const progress=ease(t,0,4.5)
      const distance=closing?4.35+progress*.82:3.22-.29*progress
      actor(scene,hero,.41,1.57,closing?-.12:-.7,t,{smile:.74,talk:screen==='intro'?0:.57*(1-ease(t,2.7,3.2)),pitch:.044*sin(t*1.2),yaw:.1})
      actor(scene,withDad?dad:leader,-.64,1.57,.69,t+.7,{smile:.9,talk:screen==='intro'?.74*(1-ease(t,3.2,4)):0,yaw:.16})
      if(dawn)actor(scene,partner,1.35,1.37,-.57,t+.85,{smile:.89,yaw:.22,wave:.93,left:[-.325,1.42,.2]})
      view(camera,aspect,[.26-.36*progress,1.47,1.55+distance],[dawn?.31:-.1,1.14,1.6],
        closing?39:35,dawn?2.95:1.91,portrait?.146:.105)
    }
    return scene
  }
  function makeShutter(scene){
    const door=group(scene,0,3.281,.043)
    const straps=[.93,1.68].map((y,i)=>{
      const ribbon=group(door,0,y-3.281,-.152)
      box(ribbon,'#eb8820',0,0,0,4.24,.092,.019)
      for(const s of [-1,1])box(ribbon,'#ffcc61',0,s*.031,.013,4.24,.009,.003)
      const x=i?1.4:-1.4
      box(ribbon,'#53606a',x,0,.027,.224,.143,.043)
      box(ribbon,'#d1d6cb',x,0,.063,.139,.084,.03)
      return ribbon
    })
    const slats=Array.from({length:13},(_,i)=>{
      const panel=group(door)
      box(panel,i===0?'#253e4c':'#ccd5d1',0,0,0,4.202,.204,.071)
      box(panel,i===0?'#ffbf51':'#718492',0,-.097,.04,4.19,.014,.008)
      if(!i)for(const x of [-1.62,1.62])box(panel,'#ef4d36',x,0,.046,.479,.085,.013)
      return panel
    })
    const badges=lanes.map(l=>plane(door,decal((g,w,h)=>{
      g.fillStyle=l.color;g.fillRect(0,0,w,h)
      words(g,l.code+'  '+l.name+'행',w/2,91,92,'#fff5d9')
      words(g,'별빛  물류센터',w/2,195,45,'#fff5d9')
    }),0,-1.28,.084,1.755,.878))
    return (progress,lane)=>{
      door.visible=progress>0
      if(!door.visible)return
      straps.forEach((r,i)=>r.scale.x=ease(progress,i*.12,.213+i*.12))
      const down=ease(progress,.36,.883)
      slats.forEach((panel,i)=>{
        const gap=2.65*down-i*.204
        panel.visible=gap>0
        panel.position.y=-gap+.102
        panel.scale.y=Math.min(1,gap/.204)
      })
      badges.forEach((badge,i)=>{
        badge.visible=i===lane&&down>.96
        badge.scale.y=.878*ease(progress,.835,.924)
      })
    }
  }
  const assemblyX=11.2
  function makeBay(scene){
    const update=makeDock(scene)
    const slots=Array.from({length:12},()=>placementSlot(scene))
    const route=makeWetRoute(scene)
    // 집결지는 움직이는 롤러 끝에서 떨어진 별도 보행 구역이다.
    const muster=group(scene,assemblyX,0,-.183)
    // 집결지의 유리 너머로 첫차가 나가는 새벽의 도시가 보인다.
    const skylight=decal((g,w,h)=>{
      const sky=g.createLinearGradient(0,0,0,h)
      for(const [k,c] of [[0,'#5c86b1'],[.33,'#f2a695'],[.57,'#ffdaaa'],[.72,'#ffd383'],[1,'#b7bdc4']])sky.addColorStop(k,c)
      g.fillStyle=sky;g.fillRect(0,0,w,h)
      const sunrise=g.createRadialGradient(927,270,7,927,270,159)
      sunrise.addColorStop(0,'#fffef8');sunrise.addColorStop(.22,'#fff0ba');sunrise.addColorStop(1,'#ffcd6900')
      g.fillStyle=sunrise;g.fillRect(0,0,w,h)
      g.fillStyle='#fff9cc';g.beginPath();g.arc(927,270,38,0,2*PI);g.fill()
      for(let i=0;i<19;i++){
        g.fillStyle=i%3?'#fff2cf42':'#d28b8040'
        g.fillRect((i*259)%w,116+(i*53)%162,81+i%4*39,1+i%3)
      }
      for(let row=0;row<2;row++)for(let i=0;i<37;i++){
        const x=i*47-13-row*16,y=279+row*36+((i*67+row*24)%71)
        g.fillStyle=row?'#526577':'#89859a'
        g.fillRect(x,y,45,h-y);g.fillRect(x+7,y-9,16,10)
        if(i%4===0)g.fillRect(x+19,y-34,2,27)
        g.fillStyle='#f9cf86'
        for(let a=0;a<3;a++)for(let b=0;b<6;b++)if((a*17+b*13+i)%7<2)g.fillRect(x+5+a*13,y+9+b*14,7,5)
      }
      for(let i=0;i<13;i++){
        const x=i*136
        g.fillStyle='#dcecf51a';g.beginPath();g.moveTo(x,0);g.lineTo(x+22,0);g.lineTo(x-104,h);g.lineTo(x-135,h);g.fill()
      }
    },1680,432)
    plane(muster,skylight,0,2.02,-.255,12,3.09)
    box(muster,'#466374',0,.423,-.123,12,.846,.148)
    box(muster,'#4b6871',0,.004,.7,3.64,.008,1.37)
    box(muster,'#ffc561',0,.009,1.35,3.64,.004,.047)
    for(const z of [1.6,1.93,2.26])box(muster,'#ebdaa7',0,.006,z,1.32,.007,.159)
    for(const y of [.72,.823,2.143,2.804])box(muster,'#233b50',0,y,-.055,11,y===2.143?.105:.056,.148)
    for(const x of [-4.14,-3.21,-2.39,-1.78,-.642,.642,1.78,2.39,3.21,4.14]){
      box(muster,'#355366',x,1.694,-.091,.055,3.38,.109)
      box(muster,'#a3b1b6',x-.021,1.49,-.027,.009,1.28,.01)
    }
    for(const side of [-1,1]){
      const x=side*1.78
      box(muster,'#193649',x,1.45,.017,.118,2.9,.146)
      box(muster,'#f8bc54',x,1.372,.1,.049,2.604,.019)
      box(muster,'#1b3547',x,.282,.117,.17,.562,.16)
      for(const y of [.136,.325,.514])box(muster,'#f5bc52',x,y,.203,.167,.064,.013)
      box(muster,'#274259',3.15*side,1.947,.041,2.62,.178,.162)
      box(muster,mat('#fff1bc',false),3.15*side,1.938,.133,2.26,.063,.022)
      box(muster,'#f9bc52',3.11*side,.941,.278,2.29,.061,.075)
      box(muster,'#e99c47',3.11*side,.441,.281,2.29,.039,.041)
      for(const col of [2,2.71,3.48,4.22])box(muster,'#ffa943',col*side,.461,.277,.073,.956,.079)
    }
    box(muster,'#15354c',0,2.459,.006,3.62,.57,.086)
    const sign=decal((g,w,h)=>{
      g.fillStyle='#124052';g.fillRect(0,0,w,h)
      g.fillStyle='#f6c354';g.fillRect(0,0,152,h)
      words(g,'03',76,h*.54,86,'#1b394c')
      words(g,'안전 집결지',437,h*.52,81,'#ffefd1',451)
      g.fillStyle='#80e7c9'
      for(const x of [727,779]){g.beginPath();g.moveTo(x,24);g.lineTo(x+39,72);g.lineTo(x,120);g.fill()}
    },862,144)
    const panel=plane(muster,sign,0,2.458,.09,3.15,.526)
    box(muster,'#5dcfbc',0,2.15,.072,3.38,.036,.028)
    return {update,slots,route,muster,panel,hands:carryingHands(scene,hero),water:route.root,close:makeShutter(scene),contacts:makeContacts(scene)}
  }
  function team(scene,b,t,f,reverse,other=partner){
    const p=reverse?1-f:f
    const y=1.021+.131*sin(PI*p)
    const z=.38+.21*p
    const mid=(1-p)*-.052+p*.054
    const parcel=showParcel(scene,b,[mid,y,z])
    parcel.scale.z=.9
    groundParcel(parcel,b)
    carryTogether(scene,b,t,mid,y,z,other,.22+.18*sin(PI*p))
    view(camera,aspect,[.43-.86*f,1.8,4.84],[0,1.11,.35],33,Math.max(3.25,b.w+1.78),.02)
  }
  // 대기 자세와 이동 장면 모두 상자의 양끝에서 손목 위치를 구한다.
  function carryTogether(scene,b,t,mid,y,z,other,walk){
    const cx=b.w*.5
    const brace=T.MathUtils.clamp((1.17-y)*4,0,.67)
    for(const [j,person] of [hero,other].entries()){
      const s=j===0?-1:1
      const yaw=-s*1.23
      const px=mid+s*(cx+.298),pz=z-.097
      const grip=side=>{
        const world=vec(mid+s*(cx-.004)-px,y-.137+.018*side,z+s*side*.295-pz)
        return world.applyAxisAngle(vec(0,1,0),-yaw).toArray()
      }
      actor(scene,person,px,pz,yaw,t+j*.3,{left:grip(-1),right:grip(1),
        pitch:.098+.132*brace+.053*sin(1.9*t+j),yaw:s*(.14+.08*sin(t*1.73)),
        smile:.54+.22*(1-brace),talk:j===1?.39*brace:0,walk,brace,stance:.036})
    }
  }
  const workersByName=new Map(crew.map(person=>[person.root.name,person]))
  function gathering(scene,s,t,move,checking){
    const team=crewFor(s),mid=assemblyX,spacing=team.length===4?.64:.682
    const span=team.length===2?1.96:team.length*spacing+(team.length===4?.53:.43)
    if(checking)view(camera,aspect,[mid+.03,1.46,4.51],[mid,1.29,.46],37.8,span)
    for(const [i,name] of team.entries()){
      const last=i===team.length-1
      if(last&&waitingForCrew(s))continue
      const joining=last&&move?.kind==='regroup'?1-ease(move.f):0
      const x=mid+(i-(team.length-1)/2)*spacing+joining*.93
      const person=workersByName.get(name)
      const z=.46+(person===dad?.085:person===leader?-.045:0)
      const beat=sin(1.6*t+i*1.22)
      const pose=person===hero?{wave:.95,left:[-.287,1.449+.023*beat,.217],right:[.215,.767,.132],yaw:.19+.11*beat,stance:.021}:
        person===leader?{left:[-.115,.907,.254],right:[.119,.925,.252],pitch:.105+.126*beat,talk:.32,stance:.026}:
        person===dad?{right:[.217,.953,.236],left:[-.204,.826+.016*beat,.181],pitch:.085+.042*sin(1.77*t),yaw:-.105,stance:.048}:
        {right:[.276,.791+.018*beat+.561*joining,.192],left:[-.139,.936,.254],waveSide:1,wave:.96*joining,yaw:-.2+.077*beat,stance:.054}
      if(person===dad)radio.visible=true
      if(person===leader)(clipboard??=rollSheet()).visible=true
      actor(scene,person,x,z,(mid-x)*.16-joining*.83,t+.32*i,{
        smile:joining?.38:person===leader?.64:.9,walk:joining,...pose
      })
      if(checking&&!move){
        const [u,v]=convert(x,1.953,z)
        entries.push('<button class="crew-name" data-crew="'+name+'" aria-pressed="false" aria-label="'+name+' 이름표 대조" style="left:'+u+'px;top:'+v+'px">'+name+'</button>')
      }
    }
  }
  // 지붕 간판은 고정된 03번 도크 표시 위의 빈 자리에서만 보인다.
  function fitDepotSign(plate){
    const top=convert(0,4.965,plate.position.z)[1]
    const room=convert(0,4.515,plate.position.z)[1]-top
    const lower=T.MathUtils.clamp((11-top)/Math.max(.01,room),0,1)
    plate.position.y=4.683-.45*lower
    plate.visible=top+room*lower>=8
  }
  // 끌어 둔 상자의 위치에서 곧장 내려놓는다. 터치와 키 입력 모두 같은 칸 중심을 쓴다.
  function lowerOnto(model,point,f){
    const [x,y,z]=bay(point)
    const high=1-ease(f,0,.75),settle=sin(PI*ease(f,.74,1))
    model.position.set(x,y+.129*high+.014*settle,z+.256*high)
    model.rotation.set(-.031*high,0,(x<0?.026:-.026)*high)
    groundParcel(model,point.box,BED+.78*point.y)
  }
  function dock(s,t,move,drag,hover,age){
    const {scene,update:site}=sceneFor('dock',makeBay)
    contacts=site.contacts
    contacts.begin()
    site.hands.root.visible=false
    const loading=s.phase!=='unload'
    const stack=loading?s.stack:s.inbound
    const boxInHand=currentBox(s)
    const event=task(s),enabled=!event,calling=event==='weight'
    const progress=loading?s.stack.length/s.shipment.length:s.unloadOrder.length/(s.inbound.length+s.unloadOrder.length+(s.reserve?.length||0))
    const running=conveyorRunning(move)
    const closing=move?.kind==='secure'
    const muster=s.phase==='dispatch'&&!!s.dispatchCheck
    const checking=muster&&s.dispatchCheck===1
    site.update({t,mode:loading?'load':'unload',progress,running,period:periodAt(s.phase),checking})
    site.muster.visible=muster
    if(checking){
      site.panel.scale.x=Math.min(3.15,Math.max(2.06,crewFor(s).length*.73,aspect*2.4))
      site.panel.scale.y=site.panel.scale.x/5.99
    }
    site.close(closing?mix(.34,1,move.f):move?.kind==='lash'?.34*move.f:muster?.34:0,s.story.lane)
    const partnerHere=isLastShift(s)?dad:partner
    site.water.visible=task(s)==='water'
    if(site.water.visible){
      const caution=s.reviewed?.includes('water')?s.reviewReasons?.water||1:0
      const progress=move?.kind==='clearPath'?move.f:0
      const x=site.route.update(age,caution,progress,still)
      actor(scene,partnerHere,x+.795,2.887,-PI/2,t,{left:[-.17,.96,.348],right:[.17,.96,.348],
        walk:!still&&!caution&&!progress?.41*(1-ease(age,1.3,1.84)):0,pitch:.14,smile:progress>.85?.55:0})
      contacts.add(x,.016,2.887,.91,.51,0,.08,.77)
    }
    for(const slot of site.slots)slot.o.visible=false
    const entering=move?.kind==='unload'||move?.kind==='load'
    const pairing=entering&&(move.point.box.kind==='heavy'||lastBox(s))
    const carrying=pairing&&move.f>.19&&move.f<.73
    const readyHeavy=!loading&&!boxInHand&&s.inbound.some(p=>p.box.kind==='heavy'&&accessible(s,p))
    const partnerSignal=!site.water.visible&&!muster&&(calling||readyHeavy||!loading&&boxInHand?.kind==='heavy')
    const narrow=aspect<1.25
    const closePartner=partnerSignal&&narrow
    const tight=site.water.visible||muster?0:1-ease(aspect,.68,1.07)
    const side=!loading&&s.inbound.some(p=>p.box.kind==='heavy'&&p.x+p.box.w*.5>2)?-1:1
    const stepAside=loading&&!partnerSignal&&!muster&&s.stack.length?tight:0
    const partnerX=narrow?side*(closePartner?2.08-.345*tight:2.04-.301*tight+.19*stepAside):2.92
    const partnerZ=(closePartner?.625:.42)+tight*(closePartner?.073:.27)
    if(!muster){
      if(crewFor(s).includes('다온')){
        const supervisor=narrow?(site.water.visible?-2.04:-partnerX):-2.77
        actor(scene,leader,supervisor,partnerZ,-Math.sign(supervisor)*.29,t,
          {smile:.58,yaw:-Math.sign(supervisor)*.2,pitch:.035*sin(1.7*t),stance:.026})
      }
      if(!site.water.visible){
        const left=partnerSignal&&partnerX>0?[-.239,1.407,.195]:undefined
        const right=partnerSignal&&partnerX<0?[.239,1.407,.195]:undefined
        actor(scene,partnerHere,partnerX,partnerZ,-Math.sign(partnerX)*(.48+.38*stepAside),t+.64,
          {smile:.74,yaw:Math.sign(partnerX)*.13,pitch:.031*sin(2*t),wave:partnerSignal?.92:0,
            waveSide:right?1:-1,left,right,stance:.025})
      }
    }
    // 위쪽 도크 간판과 아래쪽 벨트 조작부를 함께 담는다. 물기 사고 때는 주의 표지까지 넓힌다.
    const wide=aspect>2.02
    const fov=site.water.visible?45:wide?37.5:loading?41:40
    const shift=site.water.visible&&aspect>=.72?.046:aspect<1.17?-.021-.029*tight:wide&&!loading?-.026:0
    const angle=loading&&!muster?ease(aspect,1.15,1.98):0
    const eye=loading?[1.38*angle,4.32-.86*tight+.52*angle,7.71-2.02*tight]:[0,3.74-.83*tight,7.42-2.34*tight]
    const span=checking?9.02:closePartner?5.49-.68*tight:narrow?5.21-.46*tight+.29*stepAside:7.55
    view(camera,aspect,eye,[0,1.235,.05],fov,span,shift)
    if(narrow&&!site.water.visible&&!muster&&aspect>.84){
      // 잔량에 따라 화면 높이가 바뀌어도 상단 도크 번호부터 정지 스위치까지 담는다.
      const top=convert(0,3.714,.234)[1]/h,bottom=convert(0,.244,2.49)[1]/h
      const sideRoom=.428/(convert(Math.abs(partnerX),2.004,partnerZ)[0]/w-.5)
      const zoom=Math.max(1,Math.min(1.19,.933/(bottom-top),sideRoom))
      camera.fov=360/PI*Math.atan(Math.tan(camera.fov*PI/360)/zoom)
      camera.setViewOffset(w,h,0,zoom*((top+bottom)/2+shift-.5)*h,w,h)
    }
    fitDepotSign(site.update.sign)
    if(partnerSignal&&!move){
      const [x,y]=convert(partnerX,2.004,partnerZ)
      if(x>14&&x<w-14&&y>13)entries.push('<span aria-hidden="true" class="partner-signal" style="left:'+x+'px;top:'+y+'px">'+(partnerHere===dad?'아빠':'준호')+'</span>')
    }
    if(muster)gathering(scene,s,t,move,checking)
    if(!loading&&s.reserve?.length)for(const rear of s.reserve){
      const obj=showParcel(scene,rear.box,bay(rear))
      if(rear.y===0)groundParcel(obj,rear.box)
    }
    for(const p of stack){
      if(entering&&!loading&&p.box.id===move.point.box.id)continue
      const pos=bay(p),sel=s.selected===p.box.id
      const obj=showParcel(scene,p.box,pos,sel)
      if(!loading){
        if(!move){
          const available=accessible(s,p)
          const ready=available&&!boxInHand&&enabled
          const action=site.water.visible?' · 통로 정리 먼저':!available?' · 위쪽 짐 먼저':p.box.kind==='heavy'?' · 함께 들기':' · 선택 가능'
          target('box',p.box.id,pos[0],pos[1],pos[2]+.435,p.box.w-.05,.775,'상자 '+p.box.id+action,
            ready?'available lift':available?'available':'below')
        }
        if(sel)obj.position.z+=.071
        if(drag&&drag.id===p.box.id&&p.box.kind!=='heavy'){
          dragTo(obj,drag,1.55)
          obj.position.y=Math.max(1.21,obj.position.y)
          if(drag.aim===0)obj.position.set(-.15,1.21,1.55)
        }
        if(sel&&p.box.kind!=='heavy'&&!move)site.hands.hold(obj,p.box,drag?1:.86)
      }
      if(p.y===0&&(calling||!(drag&&drag.id===p.box.id)))groundParcel(obj,p.box)
    }
    // 이송 중에도 트럭의 나머지 짐을 먼저 그려야 클로즈업 전후에 같은 칸을 차지한다.
    if(carrying){
      leader.root.visible=false
      team(scene,move.point.box,t,(move.f-.19)/.54,loading,partnerHere)
      return scene
    }
    if((calling||!loading&&boxInHand?.kind==='heavy')&&drag&&boxInHand?.id===drag.id){
      const start=loading?[0,1.15,1.74]:bay(stack.find(p=>p.box.id===boxInHand.id))
      const [x,y]=convert(start[0],start[1],start[2]+.27)
      const u=Math.round(w*drag.u),v=Math.round(h*drag.v)
      entries.push('<svg aria-hidden="true" class="joint-guide" width="'+w+'" height="'+h+'"><path d="M'+x+' '+y+' L'+u+' '+v+'"/><circle cx="'+u+'" cy="'+v+'" r="11"/></svg>')
    }
    if(!loading&&!move&&boxInHand&&(enabled||calling)){
      target('belt',0,0,.635,1.57,4.75,.61,calling?'동료와 함께 내려놓기':'하차 벨트에 놓기','belt'+(calling?' joint':'')+(drag?.aim===0?' aiming':''))
    }
    if(loading&&boxInHand&&!entering&&event!=='rest'){
      const holding=enabled&&(boxInHand.kind==='heavy'||lastBox(s))
      // 짝을 지은 짐은 드래그 중에도 두 손과 같은 높이로 이동한다.
      const x=holding&&drag?T.MathUtils.clamp((drag.u-.5)*2.6,-.64,.64):0
      const y=holding?1.09+.006*sin(t*2)+(drag?.id===boxInHand.id?.075:0):1.004
      const z=holding?.59:1.55
      const p=showParcel(scene,boxInHand,[x,y,z],!holding)
      if(holding)carryTogether(scene,boxInHand,t,x,y,z,partnerHere,0)
      if(drag&&!holding&&!calling)dragTo(p,drag,.85)
      else groundParcel(p,boxInHand,holding?FLOOR:BED)
      if(!move){
        if(!drag)target('cargo',boxInHand.id,0,holding?1.09:1.05,z+.325,boxInHand.w,.88,'상자를 눌러 송장 확대, 열로 끌어 적재','available')
        const {rows}=shelf(s.stack),options=destinationsFor(s)
        const preview=(enabled||calling)&&hover>=0&&options[hover]&&!options[hover].why
        if(drag&&!holding&&!calling){
          if(preview)lowerOnto(p,options[hover],0)
          else if(hover>=0){
            // 못 놓는 칸에서는 벨트 쪽에 잠시 들어 두고 동료·파손 주의 송장을 가리지 않는다.
            p.position.set((hover-1.5)*.256,1.137,1.455)
            p.rotation.set(-.026,0,(hover-1.5)*.032)
            groundParcel(p,boxInHand)
          }
        }
        if(!holding&&!calling&&drag)site.hands.hold(p,boxInHand)
        for(let i=0;i<4;i++){
          const valid=!options[i].why
          for(let j=rows[i];j<3;j++){
            const slot=site.slots[j*4+i]
            slot.o.visible=true
            const covered=preview&&i>=hover&&i<hover+boxInHand.w&&j===rows[i]
            slot.set({x:i,y:j},j===rows[i]&&valid,covered)
          }
          const detail=valid?(calling?'동료와 함께 싣기':'싣기'):'이유 확인 · '+options[i].why
          target('column',i,i-1.5,1.756,-.07,.975,2.29,(i+1)+'열 · '+detail,'column'+(valid?'':' unfit'))
        }
      }
    }
    if(entering){
      const {point,f}=move
      if(loading&&move.directDrop&&!pairing){
        const dropped=showParcel(scene,point.box,bay(point))
        lowerOnto(dropped,point,f)
        site.hands.hold(dropped,point.box,1-ease(f,.45,.96))
        return scene
      }
      const from=bay(point),k=loading?1-f:f
      // 짐을 받침에서 먼저 띄운 뒤 이동하고, 도착할 때는 바닥에 닿은 면을 축으로 기울기를 푼다.
      const travel=ease(k,.035,pairing?.27:.638)
      const carry=sin(PI*ease(k,0,.71))
      const lift=pairing?.105:.214
      const y=mix(from[1],pairing?1.08:1.01,ease(k,pairing?0:.215,pairing?.26:.706))+lift*carry
      const xx=mix(from[0],loading?0:-.15,travel)+(loading?0:6*ease(k,.78,1))
      // 두 작업자는 언제나 트럭과 벨트 사이에서만 움직인다. 짐만 벨트 위로 보낸다.
      const zz=pairing?mix(from[2],.46,travel)+.13*ease(k,.73,1)+(loading?0:.96*ease(k,.73,.9)):mix(from[2],1.55,travel)
      if(pairing&&loading)carryTogether(scene,point.box,t,xx,Math.min(y,1.19),Math.max(.38,zz),partnerHere,0)
      const tilt=pairing?0:.041*sin(travel*2*PI)*carry
      const placed=showParcel(scene,point.box,[xx,y+Math.abs(tilt)*point.box.w*.5,zz])
      placed.rotation.z=tilt
      placed.rotation.y=pairing?0:.066*carry
      if(!pairing){
        const pressure=loading?ease(f,.135,.28)*(1-ease(f,.865,1)):1-ease(f,.563,.715)
        site.hands.hold(placed,point.box,pressure)
      }
      groundParcel(placed,point.box)
    }
    return scene
  }
  function sort(s,t,move,drag){
    const {scene,update}=sceneFor('sort',scene=>{
      const update=makeSorting(scene)
      const beam=box(scene,mat('#59ffca',false),0,1.569,0,1.83,.009,.025)
      return {update,beam,effects:makeFaults(scene),contacts:makeContacts(scene,4)}
    })
    contacts=update.contacts
    contacts.begin()
    const b=currentBox(s)
    const scanning=move?.kind==='scan',leaving=move?.kind==='sort'
    const scan=scanning?move.f:1
    const lane=leaving?b.lane:-1
    const p=leaving?move.f:0
    const arrival=scanning?ease(scan,0,.65):1
    const event=task(s),repair=move?.kind==='fix'?move.f:0
    const blocked=!!event&&repair<.65
    const rejected=!event&&!move&&s.checked.includes(b.id)
    update.update({t,running:leaving||scanning,lane,scan:blocked?0:scan,period:periodAt(s.phase),rejected})
    view(camera,aspect,[0,4.7,6.9],[0,1.26,-.38],aspect>2?31:42,6.03,aspect<.9?-.043:0)
    const z=(aspect<1?.915:.75)+(1-arrival)*3.42-ease(p,.495,1)*6.06
    const parcel=showParcel(scene,b,[(lane-1)*2.25*ease(p,0,.51),1.173,z],false,blocked)
    parcel.scale.x=b.w===2?.89:1
    if(!still){
      const pivot=sin(PI*ease(p,0,.54))
      parcel.rotation.y=(lane-1)*.094*pivot
      parcel.position.y+=.013*Math.abs(sin(14*PI*(arrival+p)))
    }
    update.effects({t,event:rejected?'jam':scanning?null:event,progress:repair,parcel,box:b})
    update.beam.visible=scanning&&scan>.36||repair>.7
    update.beam.scale.x=parcel.scale.x*(b.w-.05)
    update.beam.position.z=z-.4+.8*(repair?ease(repair,.7,1):ease(scan,.36,1))
    if(!move&&!blocked){
      for(let i=0;i<3;i++)target('lane',i,(i-1)*2.25,1.47,-2.14,2.09,2.55,lanes[i].code+' '+lanes[i].name+'행으로 보내기','lane'+(drag?.aim===i?' aiming':''))
      if(!drag)target('cargo',b.id,0,1.19,z+.31,b.w*.88,.98,b.id+'번 · 송장 확대, 레인으로 끌어 분류','available')
      else dragTo(parcel,drag,1.21)
    }
    if(!drag)groundParcel(parcel,b,ROLLER)
    return scene
  }
  function stock(s,age,move,drag){
    const {scene,update}=sceneFor('stock',room=>makeStock(room,hero))
    const gesture=drag?.sealing?{kind:'seal',f:.28+drag.sealing*.59}:move
    update(s,camera,aspect,age,gesture,target)
    if(move?.kind==='pick'){
      const i=move.item,p=ease(move.f)
      const obj=move.prop??=makeProduct(i)
      if(!obj.parent)scene.add(obj)
      obj.position.set(mix((i%3-1)*1.62,0,p),mix(i<3?1.95:.76,.38,p)+sin(PI*p)*.51,mix(.09,1.64,p))
      obj.scale.setScalar(mix(1.45,1,p))
      obj.rotation.y=-.23*sin(PI*p)
    }
    return scene
  }
  function picking(job,cart,time,move){
    const set=sceneFor('floor',makePicker)
    const points=set.update({t:time,aspect,camera,period:periodAt(job.phase),...cart,picked:job.picked,
      counts:quantities(job),active:nextItem(job),item:move?.item??-1,reach:cart.reach??-1,reduced:still})
    if(!move)points.forEach((p,i)=>{
      const [u,v]=convert(p.x,p.y,p.z)
      if(u>3&&v>0&&u<w-3&&v<h-3)target('rack',i,p.x,p.y,p.z,1.68,2.45,rackName(i)+' 선반으로 이동','rack')
    })
    return set.scene
  }
  function mentor(step,t){
    const {scene,update:site}=sceneFor('dock',makeBay)
    contacts=site.contacts
    contacts.begin()
    site.update({t,mode:'unload',progress:.2,running:false,period:'night'})
    site.close(0,0);site.hands.root.visible=site.water.visible=site.muster.visible=false
    for(const slot of site.slots)slot.o.visible=false
    const job={id:81001,w:1,kind:'heavy',lane:0}
    if(step===0){
      actor(scene,hero,-.62,-.09,.77,t,{smile:.5,yaw:.1})
      actor(scene,rookie,.63,-.07,-.69,t,{smile:.23,pitch:.13,talk:.63*(1-ease(t,1.8,2.5))})
      showParcel(scene,job,[0,.994,.032])
      view(camera,aspect,[.32,1.52,4.56],[0,1.04,0],32,2.5,.115)
    }else team(scene,job,t,step===1?ease(t,.37,3):1,false,rookie)
    return scene
  }
  function draw({screen,t,age,s,move,drag,token,cart=null,hover=-1,step=0,reply=-1}){
    resize()
    if(!w||!h)return
    if(!leader&&!['home','title'].includes(screen)){
      leader=addPerson('leader');partner=addPerson('partner')
    }
    if(!rookie&&screen==='mentor')rookie=addPerson('rookie')
    if(epoch!==token){
      for(const obj of models.values())releaseCarton(obj)
      models.clear();epoch=token
    }
    entries=[];points.clear()
    for(const obj of models.values())obj.visible=false
    contacts=null
    greeting.visible=radio.visible=false
    if(clipboard)clipboard.visible=false
    crew.forEach(person=>person.root.visible=false)
    let scene
    const time=still?2:t
    if(screen==='work'){
      const job=move?.before||s
      const handoff=!move&&task(job)==='rest'
      if(handoff||move?.kind==='rest'){
        const dadShift=isLastShift(job)
        const set=sceneFor(dadShift?'rest-dad':'rest',room=>makeBreakroom(room,dadShift))
        const moment=handoff?.48+.032*sin(time*1.86):still?3.6:.48+move.f*3.52
        set.update({t:moment,aspect,camera})
        scene=set.scene
      }else if(job.phase==='sort')scene=sort(job,time,move,drag)
      else if(job.phase==='pick'&&cart)scene=picking(job,cart,t,move)
      else if(['pick','pack'].includes(job.phase))scene=stock(job,still?0:age,move,drag)
      else scene=dock(job,time,move,drag,hover,age)
    }else if(screen==='mail'){
      const set=sceneFor('tomorrow',makeTomorrow)
      set.update({t:reply>=0?5.9+reply:still?5.9:age,day:s.index%stories.length,aspect,camera,reply})
      scene=set.scene
    }else if(screen==='home'){
      const set=sceneFor('home',makeHome)
      set.update({t:still?3.6:age,aspect,camera,beat:homeBeat[step],step})
      scene=set.scene
    }else if(screen==='mentor')scene=mentor(step,still?3.8:age)
    else if(screen==='end'||screen==='compare'){
      const set=sceneFor('finale',makeFinale)
      set.update({t:still||screen==='compare'?20.4:age,aspect,camera})
      scene=set.scene
    }else scene=outside(screen,still?2:age,s?.index||0,step,s&&isLastShift(s))
    if(move)entries=[]
    renderTargets(s,hover)
    groundCrew(scene)
    renderer.render(scene,camera)
  }
  function nearest(key,u,v){
    if(u<0||v<0||u>1||v>1)return null
    let id=null,closest=Infinity
    for(const [name,r] of points){
      if(!name.startsWith(key+'-'))continue
      const x=Math.abs(u*w-r.x)/r.width,y=Math.abs(v*h-r.y)/r.height
      // 한 픽셀이라도 실제 버튼 안이면 경계 바깥의 터치 여유보다 우선한다.
      const distance=(x>.5||y>.5?1:0)+x*x+y*y
      if(x<=.55&&y<=.55&&distance<closest){id=Number(name.split('-')[1]);closest=distance}
    }
    return id
  }
  function photo(){
    const set=sceneFor('finale',makeFinale)
    const a=16/9,px=renderer.getPixelRatio()
    renderer.setPixelRatio(1);renderer.setSize(1600,900,false)
    set.update({t:20.4,aspect:a,camera})
    renderer.render(set.scene,camera)
    const copy=document.createElement('canvas')
    copy.width=1600;copy.height=900
    const g=copy.getContext('2d')
    g.drawImage(canvas,0,0)
    renderer.setPixelRatio(px);renderer.setSize(w,h,false)
    return copy
  }
  return {draw,nearest,resize,options,photo}
}
