import * as T from './vendor/three.module.js'
import {spillScene,pickupScene,counterCloth} from './counter.js'
import {makeCafe} from './cafe.js'
import {makeDrinks} from './drinks.js'
import {sculpt} from './minjae.js'
import {makeFilm} from './film.js'
import {makeBarista,makeGuest} from './barista.js'
import {pickup,cupFor,compareCups,serviceResult,shelf,current,stepsOf,chapters,numberOf,counterGuest,money,title,price,specs,handover,guests} from './orders.js'
import {group,mesh,box,mat,view,decal,plane,words,ease,mix} from './kit.js'

// 잔의 바깥지름과 받침에 맞춘 손바닥 중심. 왼손은 위를 감싸고 오른손은 아래를 받친다.
const contact={
  paper:{span:.257,offset:0,left:.134,right:.15},
  cold:{span:.25,offset:-.003,left:.133,right:.1455},
  glass:{span:.259,offset:0,left:.133,right:.149},
  mug:{span:.273,offset:.013,left:.145,right:.163}
}

function counterMarks(scene){
  const ring=new T.RingGeometry(.101,.116,36),spot=new T.CircleGeometry(.11,36)
  const beans=new T.SphereGeometry(1,8,6)
  return [-.76,.03,.78].map((x,i)=>{
    const p=group(scene,x,.946,[.18,-.187,.119][i])
    const stain=mesh(p,i===1?ring:spot,mat(i===1?'#88452e':'#91452b'),0,.001,0)
    stain.rotation.x=-Math.PI/2;stain.scale.y=i===0?.73:1
    for(let j=0;j<7;j++){
      const a=j*4.7,r=.13+j*.014
      const bean=mesh(p,beans,'#663525',r*Math.cos(a),.003,r*Math.sin(a))
      bean.scale.set(.021+j%3*.004,.009,.017)
    }
    return p
  })
}
function register(scene){
  const p=group(scene,-.459,.943,-.066)
  p.rotation.y=1.005
  p.name='주문 단말기'
  const green='#174442'
  box(p,green,0,.025,0,.415,.05,.22)
  box(p,'#a5aaa3',0,.135,0,.094,.247,.089)
  const head=group(p,0,.305,0)
  head.rotation.x=-.26
  box(head,green,0,0,0,.55,.359,.066)
  let pen,last=''
  const sign=decal(g=>{pen=g},512,300)
  const screen=plane(head,sign,0,0,.035,.514,.325)
  screen.name='주문 표시창'
  box(head,'#89b6ad',0,.027,-.038,.496,.234,.014)
  // 주문이 바뀔 때만 같은 화면에 다시 쓴다. 음료 가격과 근무비는 분리해 보여 준다.
  return (mode,job,compact)=>{
    p.visible=mode==='order'
    if(!p.visible)return
    p.scale.setScalar(compact?1.194:1.042)
    const key=[numberOf(job),job.menu,job.cold,job.toGo,job.oat,job.size,compact].join('/')
    if(last===key)return
    last=key
    const chosen=job.menu>=0
    pen.fillStyle='#123b39';pen.fillRect(0,0,512,300)
    if(!chosen){
      words(pen,numberOf(job)+'번',256,90,98,'#ffca83')
      words(pen,'주문 접수',256,214,81,'#fff9d5')
    }else{
      const temp=job.cold===null?'온도':job.cold?'아이스':'따뜻'
      const place=job.toGo===null?'컵 선택':job.toGo?'포장':'매장'
      words(pen,(compact?'':numberOf(job)+'번  ')+title(job),256,54,compact?82:66,'#fff6d7',482)
      words(pen,compact?temp+' · '+place:specs(job),256,143,compact?65:52,'#c5f7db',482)
      pen.fillStyle='#ffd27e';pen.fillRect(14,190,484,2)
      words(pen,money(price(job)),256,247,83,'#ffcf77',466)
    }
    sign.map.needsUpdate=true
  }
}
// 교대 문제에는 이번 근무에서 확인한 손님과 주문만 쓴다.
function logbook(scene){
  const base=group(scene,0,.951,0)
  base.rotation.set(-Math.PI/2,0,.046)
  box(base,'#134f48',0,0,0,.535,.324,.017)
  box(base,'#f6d9a4',0,0,.014,.511,.302,.013)
  const loops=new T.TorusGeometry(.014,.0023,6,14)
  for(let i=0;i<9;i++){
    const wire=mesh(base,loops,'#bc7740',-.252,.117-i*.029,.016)
    wire.rotation.x=Math.PI/2
  }
  const pencil=group(base,.28,-.019,.002)
  pencil.rotation.z=-.13
  box(pencil,'#22605d',0,0,0,.018,.283,.017)
  box(pencil,'#fbd092',0,.102,.001,.02,.01,.018)
  box(pencil,'#14443d',-.009,.079,.011,.009,.083,.009)
  let g
  const sheet=decal(c=>{g=c},944,552)
  plane(base,sheet,0,0,.021,.506,.296)
  let old,oldCursor
  return (active,j)=>{
    base.visible=active
    if(!active){old=null;return}
    if(old===j&&oldCursor===j.noteCursor)return
    old=j;oldCursor=j.noteCursor
    const memo=handover(j)
    g.fillStyle='#fffae6';g.fillRect(0,0,944,552)
    g.fillStyle='#e1e2cd'
    for(let i=0;i<6;i++)g.fillRect(62,130+i*69,827,3)
    g.fillStyle='#b6ddc1';g.fillRect(58,39,239,76)
    words(g,'교대 수첩',176,78,48,'#15463f',210)
    words(g,j.free?'자유 근무':j.day+1+'일차',788,76,39,'#91673e',200)
    words(g,memo.subject,472,196,65,'#17453f',817)
    const phrase=memo.clue
    const cuts=[]
    for(let i=0;i<phrase.length;i++)if(phrase[i]===' '&&!/[·→]/.test(phrase[i+1]||'')&&!/[·→]/.test(phrase[i-1]))cuts.push(i)
    const middle=phrase.length/2
    const cut=cuts.sort((a,b)=>Math.abs(a-middle)-Math.abs(b-middle))[0]
    const parts=phrase.split(' · ')
    const rows=phrase.length<=20?[phrase]:parts.length>=3?
      [parts.slice(0,2).join(' · '),parts.slice(2).join(' · ')]:cut?[phrase.slice(0,cut),phrase.slice(cut+1)]:[phrase]
    for(const [i,row] of rows.entries())words(g,row,472,rows.length===1?347:308+i*70,52,'#274742',839)
    g.fillStyle='#de9d48';g.fillRect(244,462,456,7)
    sheet.map.needsUpdate=true
  }
}

// 교대 물품을 직접 눌러도 오른쪽 작업대의 같은 점검이 실행된다.
function counterTasks(scene,view,cups,chrome){
  const book=group(scene),tools=group(scene)
  const paper='#fff6da',ink='#15483f',brass='#bf8046'
  const label=(parent,text,w,h,y,z,fg,bg)=>{
    const sign=decal((g,width,height)=>{
      g.fillStyle=bg;g.fillRect(0,0,width,height)
      words(g,text,width/2,height*.51,height*.67,fg,width*.9)
    },396,Math.round(396*h/w))
    return plane(parent,sign,0,y,z,w,h)
  }
  box(book,ink,0,0,0,.213,.273,.019)
  box(book,paper,0,0,.012,.199,.258,.019)
  box(book,ink,0,0,.022,.209,.272,.007)
  label(book,'교대 수첩',.16,.046,.04,.026,ink,paper)
  for(let i=0;i<2;i++)box(book,brass,0,-.068-.008*i,.026,.16,.003,.001)
  for(let i=0;i<8;i++){
    const loop=mesh(book,new T.TorusGeometry(.017,.003,6,16),brass,-.101,.105-.03*i,.009)
    loop.rotation.x=Math.PI/2
  }
  box(book,'#ee9255',.089,0,.029,.013,.277,.005)
  const snows='#ddf5e9'
  const storage=[],inspected=[],dates=[]
  const packs=[0,1].map(i=>{
    const carton=group(scene),tint=i?'#2e83a2':'#238477'
    box(carton,paper,0,.126,0,.147,.25,.135)
    box(carton,tint,0,.022,0,.148,.042,.136)
    for(const side of [-1,1]){
      const roof=box(carton,tint,0,.275,.033*side,.148,.006,.087)
      roof.rotation.x=side*.656
    }
    box(carton,snows,0,.309,0,.146,.032,.005)
    label(carton,'우 유',.14,.092,.18,.068,tint,paper)
    const tag=label(carton,i?'내일까지':'오늘까지',.141,.062,.083,.069,ink,i?'#cde8f6':'#ffcd73')
    tag.name='우유 기한';dates.push(tag)
    const check=label(carton,'냉장 보관',.141,.062,.083,.069,ink,'#d9f3ec')
    check.name='보관 표시';storage.push(check)
    const ok=label(carton,'밀봉 확인',.141,.062,.083,.069,ink,'#b1e5c1')
    ok.name='보관 표시';inspected.push(ok)
    carton.name=i?'파란 우유 팩':'초록 우유 팩'
    return carton
  })
  box(tools,'#224f51',0,0,0,.19,.255,.018)
  box(tools,snows,0,0,.011,.18,.246,.006)
  const spoon=group(tools,0,-.009,.037)
  spoon.rotation.z=.42
  const bowl=mesh(spoon,new T.SphereGeometry(1,24,12,0,Math.PI*2,0,Math.PI/2),chrome,0,.044,0)
  bowl.rotation.x=-Math.PI/2;bowl.scale.set(.049,.022,.069)
  bowl.castShadow=true
  box(spoon,ink,0,-.061,0,.024,.106,.024)
  box(spoon,brass,0,-.101,0,.026,.009,.026)
  // 같은 주문을 두 번 받을 때도 제조 장면과 같은 재질과 표시를 사용한다.
  const pair=[0,1].map(i=>{
    const seat=group(scene,i?.147:-.147,.941,0)
    const samples=group(seat)
    samples.scale.setScalar(.592)
    for(const kind of ['cold','paper']){
      const sample=cups[kind].clone()
      sample.name=kind
      samples.add(sample)
    }
    const tag=label(seat,i?'둘째 잔':'첫 잔',.137,.045,.196,.115,ink,paper)
    tag.renderOrder=10
    return seat
  })
  const objects=[book,packs[0],tools]
  const targets=[...view.querySelectorAll('[data-counter]')]
  const point=new T.Vector3()
  let last=''
  return (mode,job,camera,prepMove=1,pull=null)=>{
    const date=mode==='date',prep=mode==='prep',report=mode==='report',labeling=mode==='pair'
    for(const seat of pair)seat.visible=labeling
    book.visible=prep||report;tools.visible=prep
    for(let i=0;i<2;i++){
      packs[i].visible=prep||date
      storage[i].visible=prep&&!(job.clean&2)
      inspected[i].visible=prep&&!!(job.clean&2)
      dates[i].visible=date
    }
    const bits=prep?job.clean:(date||labeling)&&job.answered?7:0
    const signature=prep||date||labeling?
      [mode,bits,camera.aspect,camera.view?.offsetY,job.seed,numberOf(job),prepMove,pull?.index,pull?.progress].join('/'):mode
    if(signature===last)return
    last=signature
    for(const el of targets)el.hidden=true
    if(report){
      book.position.set(.009,1.212,-.53)
      book.rotation.set(-.246,.076,-.025)
    }
    if(!prep&&!date&&!labeling)return
    if(prep){
      const reach=1-prepMove
      book.position.set(-.293,.952+.02*reach,bits&1?-.075+.098*reach:-.029)
      book.rotation.set(-Math.PI/2+.12*reach,0,.105-.264*reach)
      // 점검할 때 두 팩의 밀봉과 보관 표시부터 보고 다음 장면에서만 기한을 비교한다.
      for(let i=0;i<2;i++){
        const side=i===numberOf(job)%2?-1:1
        packs[i].position.set(side*.085,.941,bits&2?-.104:-.041)
        packs[i].rotation.y=-side*(bits&2?.024:.085)
      }
      tools.position.set(.293,.952,bits&4?-.073+.065*reach:-.031)
      spoon.position.y=-.009-.034*reach
      spoon.rotation.z=.42+.38*reach
      tools.rotation.set(-Math.PI/2,0,-.082+.105*reach)
    }
    if(date)for(let i=0;i<2;i++){
      const side=i===numberOf(job)%2?-1:1
      const place=i^numberOf(job)%2
      const front=bits&&!i?1:pull?.index===place?pull.progress:0
      packs[i].position.set(.128*side,.941+.018*Math.sin(front*Math.PI),-.023+.134*front)
      packs[i].rotation.y=-.074*side*(1-front)
    }
    if(labeling){
      const order=current(job)
      pair.forEach((seat,i)=>{
        for(const kind of ['cold','paper']){
          const sample=seat.getObjectByName(kind)
          sample.visible=order.cold===(kind==='cold')
          sample.getObjectByName('해돋이 로고').visible=!bits
          sample.rotation.y=.105*(1-i*2)-(bits?.513:0)
          sample.getObjectByName('vanilla').visible=!!bits&&i===order.syrup
          sample.getObjectByName('oat').visible=!!bits&&i!==order.syrup
        }
      })
    }
    const active=date?packs:labeling?pair:objects
    active.forEach((o,i)=>{
      const idx=date?i^numberOf(job)%2:i
      const el=targets[idx]
      el.hidden=!!(bits&(1<<idx))
      if(el.hidden)return
      point.copy(o.position)
      if(labeling||packs.includes(o))point.y+=.135
      if(prep){
        // 우유 두 팩은 한 번에 점검한다. 화면비가 바뀌어도 수첩과 주걱을 덮지 않는다.
        if(i===1)point.x=0
        const half=i===1?.166:.11
        const left=point.clone().add(new T.Vector3(-half,0,0)).project(camera)
        const right=point.clone().add(new T.Vector3(half,0,0)).project(camera)
        el.style.width=(right.x-left.x)*50+'%'
      }else el.style.width=''
      point.project(camera)
      el.style.left=(1+point.x)*50+'%'
      el.style.top=(1-point.y)*50+'%'
    })
  }
}

// 제조대와 같은 잔을 쓰며, 진열 순서와 화면 버튼 순서를 맞춘다.
function cupRack(scene,cups,viewport){
  const stand=group(scene,0,.944,0)
  const rim=new T.CylinderGeometry(.162,.165,.017,36)
  const seats=Object.entries(cups).map(([kind,master])=>{
    const seat=group(stand),sample=master.clone()
    sample.visible=true;sample.scale.setScalar(.585)
    sample.position.y=.014
    seat.add(sample)
    mesh(seat,rim,'#185755',0,.008,0)
    return {kind,seat}
  })
  const plank=box(stand,'#bb8555',0,.04,-.211,.88,.079,.382)
  const targets=[...viewport.querySelectorAll('[data-cup]')]
  const center=new T.Vector3()
  let last
  return (active,j,camera)=>{
    stand.visible=active
    if(!active){last=null;return}
    const compact=camera.aspect<1.2
    const identity=[j.day,j.index,j.seed,camera.aspect].join('/')
    if(last===identity)return
    last=identity
    const order=shelf(j)
    plank.visible=compact
    for(const {kind,seat} of seats){
      const i=order.indexOf(kind),back=compact&&i<2
      seat.position.set(compact?(i%2?.212:-.212):(i-1.5)*.371,back?.079:0,compact?(back?-.21:.226):0)
      center.copy(seat.position).add(stand.position)
      center.y+=.095
      center.project(camera)
      const el=targets[i]
      el.style.left=(center.x+1)*50+'%'
      el.style.top=((1-center.y)*50-(back?6:0))+'%'
      el.style.width=compact?'39%':'21%'
      el.style.height=compact?'32%':'38%'
    }
  }
}

// 전표의 인쇄면을 z=0으로 두고 검지는 뒷면, 엄지는 앞면에 올린다.
// 종이와 손이 같은 회전을 쓰므로 카메라나 전표 위치가 바뀌어도 집은 자세를 유지한다.
function receiptGrip(){
  const {sin,cos}=Math
  const anchor=new T.Vector3(-.11,-.017,-.028)
  const {geometry}=sculpt('전표 그립',({oval,sweep,grid})=>{
    const skin='#fac29a'
    oval(skin,anchor.x,anchor.y,anchor.z,.024,.039,.026,-.142,23,14)
    sweep(skin,[[-.11,-.018,-.027],[-.108,.001,-.045],[-.106,.017,-.065]],.023,.023,[1,0,0],t=>1.08+.06*t,12,20)
    for(let i=0;i<4;i++){
      const y=.009-.017*i
      const pad=.0088-.00038*i
      const z=-.00417-pad
      sweep('#f6bd95',[[-.117,y,-.026],[-.092,y+.002,z-.002],[-.068,y+.001,z],[-.045-.004*i,y,z]],
        pad,pad,[0,0,1],t=>sqrtTip(t),23,14)
    }
    const path=new T.CatmullRomCurve3([
      new T.Vector3(-.117,-.022,-.029),new T.Vector3(-.109,-.021,-.005),
      new T.Vector3(-.099,-.018,.014),new T.Vector3(-.083,-.013,.015),new T.Vector3(-.057,-.009,.011)
    ])
    const warm=new T.Color('#bd694f'),light=new T.Color('#ffcea5')
    const surface=(t,a,lift=0)=>{
      const p=path.getPoint(t)
      const radius=(.014-.0033*t)*sqrtTip(t)
      p.y+=radius*cos(a)
      p.z+=radius*sin(a)+lift-.00202*ease(t,.62,.81)
      return p
    }
    grid(18,30,(u,t)=>{
      const a=2*Math.PI*u
      const fold=Math.exp(-(((t-.639)/.036)**2))
      return [surface(t,a),warm.clone().lerp(light,.72+.22*sin(a)-.18*fold)]
    })
    grid(18,6,(u,v)=>{
      const a=2*Math.PI*u
      const t=.828+v*.071*sin(a)
      return [surface(t,Math.PI/2+v*.618*cos(a),.00039),v>.94?'#bd785c':t>.866?'#fff3e1':v>.68?'#e2a58d':'#ffdec8']
    })
  })
  geometry.translate(-anchor.x,-anchor.y,-anchor.z)
  return {geometry,anchor}
}
function sqrtTip(t){
  return Math.sqrt(Math.max(.0001,1-(Math.max(0,t-.88)/.12)**2))
}

export function makeWorld(canvas,targets){
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false})
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=T.PCFShadowMap
  const camera=new T.PerspectiveCamera(43,1,.02,98)
  const cafe=new T.Scene(),film=new T.Scene()
  const room=makeCafe(cafe),barista=makeBarista(),scenes=makeFilm(film)
  const {update:drinks,cups,chrome,setup,paperGrip}=makeDrinks(cafe,barista)
  const palms=[barista.handL.children[0],barista.handR.children[0]]
  const neutral=palms.map(mesh=>mesh.geometry)
  const pinch=receiptGrip(),ticketPose=new T.Quaternion(),ticketCenter=new T.Vector3(),finger=new T.Vector3()
  const wrapPose=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),Math.PI).multiply(paperGrip.rotation)
  const spill=spillScene(cafe,cups),handoff=pickupScene(cafe,setup,canvas.parentElement)
  const tasks=counterTasks(cafe,canvas.parentElement,cups,chrome),note=logbook(cafe)
  const rack=cupRack(cafe,cups,canvas.parentElement)
  const dirt=counterMarks(cafe),cloth=counterCloth(cafe),pos=register(cafe),cast=new Map()
  cafe.add(barista.root)
  const ticket=group(cafe)
  ticket.position.set(-.17,.944,.09)
  ticket.scale.setScalar(.49)
  const paper=box(ticket,'#fff9e7',0,.002,0,.344,.007,.371)
  paper.rotation.y=.1
  const ticketFace=plane(ticket,mat('#fff9e7'),0,.006,0,.328,.36)
  ticketFace.rotation.set(-Math.PI/2,0,.1)
  const cup={point:new T.Vector3(),scale:.37,turn:0}
  const houseLatte={menu:1,cold:false,toGo:false,oat:false}
  const hand=new T.Vector3()
  const target={x:0,y:0,rx:0,ry:0}
  const grab=canvas.parentElement.querySelector('#receiptGrab')
  function ticketBounds(){
    // 손가락으로 집는 영역도 카메라를 따라 움직이게 전표 네 모서리를 투영한다.
    let l=1,r=-1,b=1,a=-1
    ticketFace.updateWorldMatrix(true,false)
    const corners=ticketFace.geometry.attributes.position
    for(let i=0;i<corners.count;i++){
      projected.fromBufferAttribute(corners,i).applyMatrix4(ticketFace.matrixWorld).project(camera)
      l=Math.min(l,projected.x);r=Math.max(r,projected.x);b=Math.min(b,projected.y);a=Math.max(a,projected.y)
    }
    const width=Math.max(44,(r-l)*w*.5+4),height=Math.max(44,(a-b)*h*.5+4)
    grab.style.left=((2+l+r)*w*.25-width*.5)+'px'
    grab.style.top=((2-a-b)*h*.25-height*.5)+'px'
    grab.style.width=width+'px';grab.style.height=height+'px'
  }
  const projected=new T.Vector3()
  function projectCup(recipe){
    const y=recipe.cold?1.418:recipe.toGo?1.405:1.369
    projected.set(0,y,0).project(camera)
    const top=(1-projected.y)*h*.5
    target.x=(1+projected.x)*w*.5
    projected.set(.215,y,0).project(camera)
    target.rx=Math.max(30,(1+projected.x)*w*.5-target.x)
    projected.set(0,1,0).project(camera)
    const base=(1-projected.y)*h*.5
    target.y=(base+top)*.5
    target.ry=Math.max(26,(base-top)*.5+target.rx*.45)
  }
  const reach=(actor,x,y,z)=>actor.worldToLocal(hand.set(x,y,z)).toArray()
  let tag=null,w=0,h=0,aspect=1,light=false
  const markButtons=[...targets.querySelectorAll('button')]
  const edges=canvas.parentElement.querySelector('#edges'),edgeButtons=[...edges.children]
  function resize(low){
    const width=canvas.clientWidth,height=canvas.clientHeight
    if(!width||!height||width===w&&height===h&&light===low)return
    w=width;h=height;aspect=w/h;light=low
    renderer.shadowMap.enabled=!low
    renderer.setPixelRatio(Math.min(devicePixelRatio||1,low?1:1.85,Math.sqrt((low?720000:2600000)/(w*h))))
    renderer.setSize(w,h,false)
  }
  function getGuest(i){
    if(!cast.has(i)){
      const guest=makeGuest(i)
      cafe.add(guest.root);cast.set(i,guest)
    }
    return cast.get(i)
  }
  function counterCamera(mode,t,finish,holding,inspect){
    if(mode==='title'){
      const drift=.024*Math.sin(t*.4)
      if(aspect<=1)view(camera,aspect,[.16+drift,1.43,1.454],[.34,1.368,-.846],40,.951,.070,-.022)
      else view(camera,aspect,[-.15+drift,1.446,.763],[.34,1.37,-.846],34,1.427,0,-.197)
    }else if(mode==='warming'){
      view(camera,aspect,[.13,2.424,1.415],[0,1.25,-.01],34,1.034,-.085)
    }else if(mode==='brew'){
      const top=finish*.408
      view(camera,aspect,[.07,2.124+top+.642*inspect,1.622-top*1.28-1.087*inspect],
        [0,1.273-top*.24-.134*inspect,0],34-top*8+holding*4.8-8.2*inspect,
        1.069-top*.57+holding*.089-.321*inspect,-.032+holding*.063+.018*inspect)
    }else if(mode==='note'){
      view(camera,aspect,[0,1.709,.214],[0,.991,0],29,.616)
    }else if(mode==='passer'){
      view(camera,aspect,[.715,2.382,4.439],[-.104,.669,1.163],43.5,2.118,.028)
    }else if(mode==='spill'){
      const wide=ease(aspect,.91,1.19)
      view(camera,aspect,[.08,1.403,2.621],[0,.154,1.316],42+1.7*wide,1.775,.03-.147*wide)
    }else if(mode==='duo'){
      const tall=aspect<.96
      view(camera,aspect,[0,1.48,.968],[0,1.02,.052],28,tall?Math.max(.755,1.155*aspect):.745,tall?-.212:-.034,tall?-.033:0)
    }else if(mode==='clean'){
      view(camera,aspect,[0,2.529,1.01],[0,.94,0],42,2.47,.015)
    }else if(mode==='cup'){
      if(aspect<1.2)view(camera,aspect,[.017,1.881,1.106],[0,1.097,0],40,1.013,.004)
      else view(camera,aspect,[0,1.454,1.343],[0,1.079,0],31,1.602)
    }else if(mode==='prep'){
      view(camera,aspect,[.04,1.656,1.276],[0,1.28,-.392],39,1.108,.02)
    }else if(mode==='date'){
      view(camera,aspect,[.116,1.773,.906],[0,1.069,0],30,.618,.004)
    }else if(mode==='pair'){
      view(camera,aspect,[0,1.367,1.24],[0,1.251,-.141],36,.847,.015)
    }else if(mode==='report'){
      view(camera,aspect,[.135,1.45,1.072],[0,1.313,-.702],h<240?36:33,.931,h<240?.024:-.018,h<240?.223:0)
    }else if(mode==='serve'){
      // 가로 화면에서는 눈높이를 내려 서윤의 표정과 전표 번호를 한 구도 안에 둔다.
      if(aspect<.84)view(camera,aspect,[.122,1.4,.895],[-.041,1.022,.046],27,Math.max(.58,1.026*aspect),-.257)
      else view(camera,aspect,[-.032,1.21,.63],[-.048,1.13,.04],59,.575,-.081)
    }else{
      const dx=.027*Math.sin(.6*t)
      view(camera,aspect,[1.954+dx,1.591,1.193],[-.141,1.28,.061],38,2.21,-.038)
    }
  }
  function draw({job,screen,profile,t,age,moving,live=null,carton=null}){
    resize(profile.light)
    if(!w||!h)return
    const time=profile.slow?2:t
    grab.hidden=screen!=='serve'||compareCups(job)
    if(screen==='film'||screen==='ending'){
      tasks(screen,job,camera)
      scenes({t:profile.slow?3.5:age,beat:job.beat,camera,aspect})
      targets.hidden=true
      renderer.render(film,camera)
      return
    }
    const isTitle=screen==='title',active=!isTitle&&job
    const recipe=active?current(job):houseLatte
    const hold=contact[cupFor(recipe)]
    const day=active?job.day%5:0
    const [, ,period,weather]=chapters[day]
    const matching=screen==='serve'&&compareCups(job)
    const mode=screen==='clean'&&job.clean===7?'note':matching?'duo':screen!=='event'?screen:
      recipe.event===0?'date':recipe.event===4?'pair':recipe.event===6?'spill':screen
    const clean=['clean','spill'].includes(mode)
    const path=active?stepsOf(recipe):[]
    const finish=mode==='brew'&&job.step===path.length-1
    const finalView=finish?(profile.slow?1:ease(age,0,.38))*(1-ease(moving?.f||0,.05,.68)):0
    const guide=live?.drag?0:live?ease(live.progress,0,.2):moving?.held?1-ease(moving.f,moving.start,moving.start+.2):0
    // 적은 양은 카메라를 잔 위로 옮겨 직접 보여 준다. 기계를 누를 때까지 추출물이 남는다.
    const shallow=mode==='brew'&&['shot','vanilla','choco','berry','heat'].includes(path[job.step-1])
    const justPoured=moving&&['shot','vanilla','choco','berry'].includes(moving.key)
    const inspect=mode!=='brew'?0:justPoured?ease(moving.f,.856,1):
      shallow?(1-ease(moving?.f||0,0,.17))*(1-guide):0
    const next=mode==='brew'&&profile.assist&&!shallow?path[job.step]:null
    const heating=mode==='brew'&&(moving?.key==='heat'||live?.key==='heat')
    const passer=mode==='spill'&&(!job.caseReady||job.floorChecked&&(profile.slow||age>.89))
    canvas.parentElement.classList.toggle('clearing',mode==='spill'&&job.floorChecked&&!passer)
    counterCamera(heating?'warming':passer?'passer':mode,time,finalView*(recipe.toGo?.58:.923),guide,inspect)
    if(mode==='brew')projectCup(recipe)
    room({t:time,period,weather,mode,portrait:aspect<=1,compact:w<546,camera})
    const prepMove=mode==='prep'&&job.quickPrep&&!profile.slow?ease(age,0,.54):1
    const pull=profile.slow?null:carton
    tasks(mode,job,camera,prepMove,pull)
    note(mode==='note',job)
    rack(mode==='cup',job,camera)
    spill.update(mode==='spill',job,time,age,profile.slow)
    const apron=barista.root
    const serving=mode==='serve'||matching,reply=mode==='reply',ordering=['order','reply','event'].includes(mode)
    const pinching=serving&&!matching,wrapped=pinching&&cupFor(recipe)==='paper'
    ticket.visible=pinching||reply
    ticket.rotation.x=reply?0:1.015
    ticket.position.set(-.166,reply?.944:1.021,reply?-.246:.068)
    const speaking=reply&&age>=.84||mode==='order'||mode==='event'&&!job.answered
    const result=reply?serviceResult(job):null
    const concern=active&&(mode==='event'&&job.failedChoice>=0||reply&&result.enabled&&result.trust<2)
    const warmth=profile.slow?0:.69*(1-ease(age,1.8,3.3))
    const beat=profile.slow?2:age
    const slide=reply?ease(beat,0,.43):0
    const take=reply?ease(beat,.4,1.09):0,lift=reply?ease(beat,.91,1.33):0
    const nod=reply&&!concern?Math.sin(Math.PI*ease(beat,.86,1.62)):0
    apron.position.set(isTitle?.34:ordering?.053:0,0,isTitle?-.846:serving||ordering?-.727:-.886)
    apron.rotation.y=ordering?-.32:isTitle?-.19:.06
    apron.visible=!clean&&!['brew','note','cup'].includes(mode)
    let left=[-.211,.999,.423],right=[.233,.995,.414]
    if(mode==='prep'){
      const clearing=1-prepMove
      left=reach(apron,-.267,.985+.043*clearing,-.201+.193*clearing)
      right=reach(apron,.366-.051*clearing,.975+.035*clearing,-.19+.152*clearing)
    }
    if(mode==='date'){
      const ahead=place=>job.answered&&place===numberOf(job)%2?1:pull?.index===place?pull.progress:0
      left=reach(apron,-.232,1.047,-.056+.134*ahead(0))
      right=reach(apron,.232,1.047,-.056+.134*ahead(1))
    }
    if(mode==='report'){
      left=reach(apron,-.094,1.169,-.514)
      right=reach(apron,.114,1.17,-.529)
    }
    const wave=isTitle?(1-ease(time%12,1.74,3.1))*ease(time%12,0,.38):0
    cup.scale=.37;cup.turn=0
    if(isTitle){
      const raise=.012*Math.sin(time*1.574)+.035*wave
      cup.scale=.365;cup.turn=-.19
      cup.point.set(.055,1.127+raise,.334).applyQuaternion(apron.quaternion).add(apron.position)
      right=[.151,1.189+raise,.338]
      left=[-.019-.249*wave,1.152+raise+.322*wave,.344-.093*wave]
    }else if(matching){
      cup.point.set(pickup(job).target?.172:-.172,.942,-.035)
      cup.scale=.445
      const span=hold.span
      left=reach(apron,-span,.989,-.181)
      right=reach(apron,span,.989,-.181)
    }else if(serving){
      const forward=ease(beat,0,.43)
      cup.point.set(.058,.942,-.031+.117*forward)
      const p=paperGrip.origin
      right=wrapped?reach(apron,cup.point.x-p.x*cup.scale,cup.point.y+(p.y-.006)*cup.scale,cup.point.z-p.z*cup.scale)
        :reach(apron,.177,.994,cup.point.z-.086)
      ticketFace.getWorldQuaternion(ticketPose)
      ticketFace.getWorldPosition(ticketCenter)
      finger.copy(pinch.anchor).applyQuaternion(ticketPose).add(ticketCenter)
      left=reach(apron,finger.x,finger.y,finger.z)
    }else if(reply){
      // 선택한 잔을 같은 위치에서 밀어 준 뒤 손님이 받쳐 든 다음 손을 뗀다.
      const pair=compareCups(job)
      const from=pair?(pickup(job).target?.172:-.172):.058
      const across=mix(from,-.157,slide),depth=mix(pair?-.035:.086,.014,slide)
      cup.scale=pair?mix(.445,.37,slide):.37
      cup.point.set(across-.145*take,.942+.135*lift,depth+.365*take)
      cup.turn=.716*take
      const back=ease(beat,.54,1.04)
      const grip=hold.offset
      const leftGrip=.111+.184*(cup.scale-.37)+.039*across+grip
      const rightGrip=.127+.10*(cup.scale-.37)-.04*across+grip
      left=reach(apron,mix(across-leftGrip,-.213,back),.994-.023*back,depth-.095-.219*back)
      right=reach(apron,mix(across+rightGrip,.162,back),.994-.027*back,depth-.095-.183*back)
    }
    for(let i=0;i<palms.length;i++)palms[i].geometry=neutral[i]
    barista.animate(time,{smile:concern?.09:reply||isTitle?.965:.71,pitch:(isTitle?.078:ordering?.079:.052)+nod*.162,
      yaw:ordering?.036:isTitle?-.024+.12*wave:0,wave,talk:!speaking&&!isTitle&&!serving?warmth:0,left,right})
    for(const [grip,s] of [[barista.handL,-1],[barista.handR,1]]){
      const palm=grip.children[0]
      palm.scale.setScalar(mode==='report'?.917:1)
      if(pinching&&s<0||wrapped&&s>0){
        palm.geometry=s<0?pinch.geometry:paperGrip.geometry
        palm.quaternion.copy(apron.quaternion).invert().multiply(s<0?ticketPose:wrapPose)
        if(s>0)palm.scale.setScalar(cup.scale*paperGrip.scale)
        palm.morphTargetInfluences[1]=0
      }
      if(reply&&beat>.4){
        const rest=ease(beat,.4,.90)
        palm.morphTargetInfluences[1]*=1-.65*rest
      }
      if(mode==='report'){
        palm.rotation.set(-1.366,-s*.36,-s*.138,'YXZ')
        palm.morphTargetInfluences[1]=.59
      }
    }
    for(const person of cast.values())person.root.visible=false
    if(ordering){
      const person=getGuest(counterGuest(recipe,mode==='event'))
      person.root.visible=true
      person.root.position.set(-.366,0,.736)
      person.root.rotation.y=2.562
      const px=cup.point.x,py=cup.point.y,pz=cup.point.z
      const leftX=hold.left+.0035*lift,rightX=hold.right-.024*lift
      const ready=reply?ease(beat,.12,.559):0
      const forward=reply?.044*(1-ready):0
      const receive=(rest,point)=>rest.map((v,i)=>mix(v,point[i],ready))
      person.animate(time+.7,{smile:concern?.01:reply?.972:.46,pitch:(concern?.14:.061)+.031*Math.sin(time*2.83)+nod*.186,talk:speaking?warmth:0,
        left:reply?receive([-.21,.995,.326],reach(person.root,px+leftX+forward,py+.067,pz+.053+forward)):[-.21,.995,.326],
        right:reply?receive([.19,1.033,.356],reach(person.root,px-rightX-forward,py+(recipe.toGo?.06:.011),pz+.054+forward)):[.19,1.033+.04*Math.sin(time*4)*warmth,.356],yaw:-.198+(concern&&!profile.slow?.174*Math.sin(age*9)*(1-ease(age,.48,1.42)):0)})
    }
    if(mode==='spill'){
      const person=getGuest(recipe.guest)
      const back=job.floorChecked?ease(beat,.56,1.18):0
      const pass=job.floorChecked?1-back:job.caseReady?ease(beat,0,.73):0
      const walk=profile.slow?0:Math.sin(pass*Math.PI)
      person.root.visible=job.floorChecked?passer:pass<.984
      person.root.position.set(-.969-.543*pass,0,.967+.06*pass)
      person.root.rotation.y=.452+(job.floorChecked?.77:-1.937)*pass
      const nod=back>.95&&!profile.slow?.13*Math.sin(Math.PI*ease(age,1.63,2.4)):0
      person.animate(time,{smile:job.answered?.927:.171,pitch:(job.answered?-.06:.081)+nod,walk,
        talk:passer?.675*(1-ease(beat,2,3)):0,yaw:.071,
        right:passer?[.21,job.answered?1.18:1.026,.272]:undefined})
    }
    pos(mode,job,w<546)
    const wet=mode==='spill'
    const canClean=clean&&(!wet||job.caseReady&&!job.answered)
    targets.hidden=!canClean||job.clean===7
    edges.hidden=!wet||!canClean||job.clean!==7
    if(!edges.hidden)for(const [i,el] of edgeButtons.entries()){
      projected.copy(spill.edges[i]).project(camera)
      el.style.left=(1+projected.x)*50+'%'
      el.style.top=(1-projected.y)*50+'%'
    }
    for(const [i,mark] of dirt.entries()){
      const p=wet?spill.marks[i]:mark
      const visible=canClean&&!(job.clean&(1<<i))
      mark.visible=visible&&!wet
      if(mark.visible)mark.scale.setScalar(1)
      markButtons[i].hidden=!visible
      if(visible){
        markButtons[i].setAttribute('aria-label',(wet?'통로 물기':'작업대 얼룩')+' '+(i+1)+' 닦기')
        const v=p.position.clone().project(camera)
        markButtons[i].style.left=(v.x+1)*50+'%'
        markButtons[i].style.top=(1-v.y)*50+'%'
      }
    }
    cloth(mode==='clean',job,time,dirt,profile.slow)
    const steps=active?path.slice(0,job.step):[]
    if(!grab.hidden)ticketBounds()
    const id=ticket.visible?[numberOf(job),recipe.guest,recipe.menu,reply].join('/'):null
    if(ticket.visible&&tag!==id){
      if(tag!==null){ticketFace.material.map.dispose();ticketFace.material.dispose()}
      tag=id
      ticketFace.material=decal((g,w,h)=>{
        g.fillStyle='#fff8de';g.fillRect(0,0,w,h)
        words(g,guests[recipe.guest],w/2,49,41,'#1f5850',280)
        words(g,String(numberOf(job)),w/2,149,119,'#133f3b')
        words(g,title(recipe),w/2,230,41,'#8d552f',286)
        g.fillStyle='#ad6c49'
        for(let i=0;i<25;i++)g.fillRect(36+i*10,274,1+(i*71)%6,36)
        if(pinching){
          const shade=g.createRadialGradient(18,201,10,18,201,46)
          shade.addColorStop(0,'rgba(85,39,16,.47)');shade.addColorStop(1,'rgba(85,39,16,0)')
          g.fillStyle=shade;g.fillRect(0,150,75,104)
        }
      },320,340)
    }
    drinks({t:time,mode,weather,recipe,steps,matching,pouring:moving,live,next,inspect,lid:serving,aspect,placement:isTitle||reply||serving?cup:null})
    handoff(matching,job,cup,camera,time,profile.slow)
    renderer.render(cafe,camera)
  }
  return {draw,get cupTarget(){return target.rx?target:null}}
}
