import {sculpt} from './minjae.js'
import * as T from './vendor/three.module.js'
import {makeHall,bouquet,chair,sideTables} from './hall.js'
import {grip} from './grip.js'
import {makeUsher,makeColleague,makeElder} from './cast.js'
import {makeGuest} from './barista.js'
import {prop,inspectionGrip} from './props.js'
import {edition,chapters} from './work.js'
import {timecard,cardKey} from './timecard.js'
import {footprint,contactLayer,settle} from './contact.js'
import {at,group,box,mesh,plane,decal,words,view,ease,mix} from './kit.js'

const {PI,sin,cos}=Math,turn=PI*2
const ivory='#ffedcb',brass='#d9aa66',teal='#1b5959',wine='#823f50',navy='#183946'
const vec=(...v)=>new T.Vector3(...v)
const angle=i=>turn*i/8
const radial=(i,r,y=0)=>[r*sin(angle(i)),y,r*cos(angle(i))]
const put=(o,p,a=0,s=1)=>{
  o.position.fromArray(p)
  o.rotation.set(0,a,0);o.scale.setScalar(s)
  return o
}
const place=(g,k,p,a=0,s=1)=>put(at(g,prop(k)),p,a,s)
const travel=(from,to,f,rise=0)=>[mix(from[0],to[0],f),mix(from[1],to[1],f)+rise*sin(PI*f),mix(from[2],to[2],f)]

// 포크와 나이프의 좌우는 의자에 앉아 원탁을 보고 있는 손님의 기준이다.
const setting={
  plate:[0,.77,1.009],fork:[-.191,.77,1.009],knife:[.191,.77,1.009],
  glass:[.207,.77,.793],napkin:[0,.783,1.009]
}
function cover(){
  const g=new T.Group()
  for(const name in setting)place(g,name,setting[name])
  return g
}

function tray(full=false){
  const g=prop('tray')
  place(g,full?'full':'plate',[-.112,.015,.011])
  if(!full)place(g,'napkin',[-.11,.028,.016])
  place(g,'glass',[.124,.015,-.078])
  if(full)place(g,'fork',[.213,.015,.023])
  else place(g,'knife',[.174,.015,.076],PI/2)
  return g
}

// 움직이지 않는 원탁 식기는 모양별로 한 번에 그린다.
// 들고 옮기는 한 자리와 실제 회수하는 접시는 개별 메시로 유지한다.
function setForEight(except){
  const items=cover()
  items.updateMatrixWorld(true)
  const root=new T.Group(),transform=new T.Matrix4()
  items.traverse(part=>{
    if(!(part instanceof T.Mesh))return
    const batch=new T.InstancedMesh(part.geometry,part.material,except<0?8:7)
    batch.castShadow=part.castShadow
    batch.receiveShadow=part.receiveShadow
    batch.renderOrder=part.renderOrder
    for(let i=0,k=0;i<8;i++){
      if(i===except)continue
      batch.setMatrixAt(k++,transform.makeRotationY(angle(i)).multiply(part.matrixWorld))
    }
    root.add(batch)
  })
  return root
}

function buildActor(scene,key){
  const actor=key==='hero'?makeUsher():key==='elder'?makeElder():
    typeof key==='number'?makeGuest(key):makeColleague(key)
  actor.root.traverse(node=>{if(['eyes','iris','smile','brows'].includes(node.name))node.castShadow=false})
  scene.add(actor.root)
  return actor
}

function frameTools(scene){
  const contacts=contactLayer(scene)
  const people=new Map(),assets=new Map(),visible=[]
  function show(key,create,p,a=0,s=1){
    if(!assets.has(key))assets.set(key,at(scene,typeof create==='function'?create():prop(create)))
    const obj=assets.get(key)
    obj.visible=true
    visible.push(obj)
    return put(obj,p,a,s)
  }
  function actor(key,x,z,yaw,t,pose={},s=1){
    if(!people.has(key))people.set(key,buildActor(scene,key))
    const who=people.get(key)
    put(who.root,[x,0,z],yaw,s)
    visible.push(who.root)
    who.root.visible=true
    who.animate(t,pose)
    return who
  }
  function clear(){
    for(const o of visible)o.visible=false
    visible.length=0
    contacts.begin()
  }
  return {show,actor,clear,contact:contacts.contact,flush:contacts.flush}
}

// 아직 손님이 없는 예식장. 서윤이 첫 원탁에 올릴 꽃을 양손으로 옮긴다.
function welcome({viewpoint,t,actor,show,aspect,screen,age,reduced,table}){
  table()
  if(screen==='title'){
    const mobile=aspect<=1,x=mobile?.221:.983,z=2.827
    const lift=reduced?1:ease(age,.16,1.12)
    const yaw=-.344-.267*lift+.027*sin(.743*t)
    const h=.876+.043*lift+.005*sin(t*1.718),reach=.351+.039*lift
    actor('hero',x,z,yaw,t,{smile:.729+.169*lift,pitch:.247-.203*lift,yaw:.089+.206*lift,
      left:[-.152,h,reach],right:[.113,h+.086,reach+.035]})
    show('flowerVase',bouquet,[x+reach*sin(yaw),h,z+reach*cos(yaw)],yaw+.213,.976)
    if(mobile)viewpoint([-.321,1.615,5.224],[x-.068,1.313,z],43,1.169,.019)
    else viewpoint([.576,1.453,5.359],[x-.111,1.218,z],30.1,1.91,.003,-.189)
  }else if(screen==='report'){
    handover({actor,show,viewpoint,age,t,reduced})
  }else{
    const reply=reduced?1:ease(age,1.2,2)
    actor('lead',-.407,2.804,.735,t+.6,{smile:.76,pitch:.055,yaw:.32-.19*reply,
      talk:reduced?0:.78*(1-reply),right:[.19,1.046,.288]})
    actor('hero',.407,2.794,-.776,t,{smile:.531+.323*reply,pitch:.05,yaw:-.219,
      talk:reduced?0:reply*(1-ease(age,3.21,4.21)),left:[-.148,.889,.169],right:[.17,.901,.172]})
    viewpoint([.071,1.526,5.097],[0,1.316,2.827],29.5,1.743)
  }
}

// 마감 때는 창가 휴게 자리로 옮긴다. 일어선 선배가 수첩을 건네고 앉은 서윤이 받아 확인한다.
function handover({actor,show,viewpoint,age,t,reduced}){
  const base=3.59,pass=reduced?1:ease(age,.12,1.054),look=reduced?1:ease(age,.905,1.524)
  const confirmation=reduced?0:sin(PI*ease(age,1.462,2.136))
  const x=base+mix(-.032,.036,pass),y=1.063-.061*pass+.021*sin(PI*pass),z=3.309
  const leadX=base-.398,heroX=base+.368
  const leadZ=2.998,heroZ=3.018,leadYaw=.337,heroYaw=-.498
  show('logBench',()=>stationBench(1.817,.741,.433),[base,0,3.429])
  show('breakChair',chair,[heroX,0,heroZ],heroYaw+PI)
  show('waterAtBreak','glass',[base+.64,.741,3.472])
  const ledgerBook=show('dailyRecord',()=>{
    const root=ledger()
    root.add(sculpt('세 팀 인수 표시',({sweep})=>{
      for(let i=0;i<3;i++){
        const y=.094-.13*i
        sweep('#d8f7c4',[[-.202,y,.067],[-.187,y-.015,.067],[-.152,y+.025,.067]],.006,.006,[0,0,1],false,5,6)
      }
    }))
    return root
  },[x,y,z],-.069+.132*pass,.553)
  ledgerBook.rotation.x=-.193+.018*confirmation
  const edge=(side,workerX,workerZ,yaw)=>{
    const pt=ledgerBook.localToWorld(vec(side*.298,-.053,.044))
    return pt.sub(vec(workerX,0,workerZ)).applyAxisAngle(vec(0,1,0),-yaw).toArray()
  }
  actor('lead',leadX,leadZ,leadYaw,t+.6,{smile:.613+.304*look,pitch:.354-.19*look+.036*confirmation,
    yaw:.255+.333*look,gaze:.58,gazeY:-.05-.36*(1-look),blinkOffset:.51,curl:.394,
    talk:reduced?0:.707*(1-look),right:edge(-1,leadX,leadZ,leadYaw),left:[-.194,1.023,.195]})
  actor('hero',heroX,heroZ,heroYaw,t,{sit:true,smile:.459+.509*look,pitch:.236-.53*look+.132*confirmation,
    yaw:-.245-.274*look,gaze:-.58,gazeY:-.42+.83*look,curl:.4,
    talk:reduced?0:look*(1-ease(age,2.63,3.43)),left:edge(1,heroX,heroZ,heroYaw),right:[.174,.794,.374]})
  viewpoint([base-.157,1.527,5.311],[base,1.194,3.141],32.6,1.691)
}

function plaque(parent,text,x,y,z,w,h,color=teal,sub='',flat=false){
  const decalMat=decal((g,W,H)=>{
    g.fillStyle=color;g.beginPath();g.roundRect(0,0,W,H,.084*H);g.fill()
    g.strokeStyle='#eecf96';g.lineWidth=.022*H
    g.beginPath();g.roundRect(.039*H,.039*H,W-.078*H,H-.078*H,.063*H);g.stroke()
    words(g,text,W/2,H*(sub?.338:.532),H*(sub?.37:.583),ivory,W*.898)
    if(sub)words(g,sub,W/2,H*.751,H*.24,'#ffe1a7',W*.874)
  },640,Math.round(640*h/w))
  const sign=plane(parent,decalMat,x,y,z,w,h)
  if(flat)sign.rotation.x=-PI/2
  return sign
}

function card(text,sub='',color=teal){
  const g=new T.Group()
  box(g,brass,0,0,0,.65,.33,.038)
  box(g,ivory,0,0,.018,.627,.307,.014)
  plaque(g,text,0,0,.027,.603,.289,color,sub)
  return g
}
// 집은 이름표와 식권을 카메라 앞의 같은 시선 위로 올린다.
// 거리와 크기를 함께 바꿔 카운터 어느 곳에서도 잡고 있던 지점을 유지한다.
function liftCard(card,camera,onHand,progress){
  const factor=onHand?mix(.587,1,ease(progress,.176,.84)):1
  if(factor<1){
    card.position.lerp(camera.position,1-factor)
    card.scale.multiplyScalar(factor)
  }
  for(const part of card.children)part.castShadow=factor===1&&!!part.material.isMeshStandardMaterial
  return factor
}

function stand(label,left){
  const g=new T.Group()
  for(const s of [-1,1]){
    box(g,brass,.284*s,.625,0,.034,1.25,.046)
    box(g,navy,.284*s,.032,0,.132,.061,.391)
    box(g,brass,.284*s,.068,0,.143,.017,.393)
  }
  box(g,'#936645',0,1.086,0,.816,.789,.087)
  box(g,brass,0,1.086,.047,.809,.772,.016)
  box(g,'#fff7df',0,1.086,.061,.781,.747,.019)
  box(g,navy,0,1.013,.076,.691,.378,.011)
  box(g,brass,0,.807,.09,.737,.033,.097)
  plaque(g,left?'← '+label:label+' →',0,1.337,.081,.705,.174,left?teal:wine)
  g.add(sculpt('금장 안내대의 꽃',({oval,sweep})=>{
    for(let k=0;k<5;k++){
      const x=(k-2)*.087,y=1.523+.032*cos(k*3)
      sweep('#577d59',[[0,1.475,0],[x,y,0]],.008,.008,[0,0,1],false,3,5)
      oval('#5e8564',x*1.08,y-.023,0,.041,.087,.038,.99*cos(k*2),8,5)
      for(let j=0;j<5;j++){
        const a=turn*j/5
        oval(k%2?'#ec8d77':'#fff3db',x+.033*sin(a),y+.033*cos(a),.043,.03,.033,.019,0,7,4)
      }
      oval('#f4b954',x,y,.066,.021,.021,.019,0,7,4)
    }
  }))
  return g
}

// 홀 이름과 운영 시간은 같은 글자 크기 위계로 놓는다. 실제 시간표가 바뀌면 표면도 교체한다.
function mealSign(title,hours,color){
  const board=new T.Group()
  box(board,brass,0,.034,0,.821,.061,.306)
  box(board,color,0,.071,0,.782,.023,.274)
  box(board,brass,0,.264,-.132,.839,.438,.034)
  const face=decal((g,w,h)=>{
    g.fillStyle=color;g.fillRect(0,0,w,h)
    g.fillStyle='#fff1d2';g.fillRect(0,h*.484,w,h*.516)
    words(g,title,w/2,h*.269,h*.348,ivory,w*.92)
    words(g,hours,w/2,h*.749,h*.341,'#272538',w*.954)
  },704,352)
  plane(board,face,0,.264,-.112,.817,.406)
  return board
}
function receiptCount(count){
  const face=decal((g,w,h)=>{
    g.fillStyle='#153d41';g.beginPath();g.roundRect(0,0,w,h,h*.22);g.fill()
    g.strokeStyle='#dfc190';g.lineWidth=6
    g.beginPath();g.roundRect(4,4,w-8,h-8,h*.2);g.stroke()
    words(g,'식권 접수',w*.247,h*.546,h*.634,ivory,w*.418)
    for(let i=0;i<3;i++){
      const x=w*(.572+.151*i),y=h*.5
      g.beginPath();g.arc(x,y,h*.31,0,turn)
      g.fillStyle=i<count?'#a9ebcd':'#153d41';g.fill()
      g.strokeStyle=i<count?'#a9ebcd':'#c5aaa1';g.lineWidth=4;g.stroke()
      if(i<count){
        g.beginPath();g.moveTo(x-h*.174,y);g.lineTo(x-h*.032,y+h*.13);g.lineTo(x+h*.186,y-h*.142)
        g.strokeStyle='#183e37';g.lineWidth=10;g.lineCap='round';g.lineJoin='round';g.stroke()
      }else words(g,String(i+1),x,y+.024*h,.423*h,ivory,.432*h)
    }
  },940,148)
  const plate=new T.Group()
  plane(plate,face,0,0,0,1.626,.253)
  return plate
}
function mealDesk({a,step,show,draw,spot,viewpoint,actor,t,carry,move,drag,contact,zones,selected,aspect,camera}){
  const count=a.items.filter(q=>step(q.id)===1).length
  const finished=count===a.items.length
  const nod=move?sin(PI*move.f):0
  draw('hall')
  // 직원 얼굴은 시간표와 놓기 표시 사이에 둔다. 오답 배지까지 생겨도 표정을 볼 수 있다.
  viewpoint([0,2.363,5.514],[0,1.113,3.139],39,2.913)
  actor('lead',-.53,1.943,.21,t,{pitch:.174+.133*nod,smile:finished?.986:.663,talk:.37+.538*nod,
    gazeY:finished?.16:-.36,gaze:drag?.id ? .55 : .2*nod,curl:.33,blinkOffset:.73,
    left:[-.274,1.004,.273],right:[.132+.138*nod,1.014+.046*nod,.251+.114*nod]},1.035)
  show('mealDesk',()=>stationBench(2.806,.718,.976),[0,0,3.182])
  if(aspect<1.39)show('접수 현황'+count,()=>receiptCount(count),[0,.462,3.682])
  const pitch=.894
  for(let j=0;j<3;j++){
    const slot=a.targets[j],x=(j-1)*pitch
    const color=j===1?navy:j?wine:teal
    const to=[x,.816,3.064]
    const entered=a.items.find(q=>q.to===slot.id)
    const p=step(entered.id)
    const hours=j===1?'시간 외 문의':a.windows[j===2?1:0]
    show('tray'+slot.id+slot.label+hours,()=>mealSign(slot.label,hours,color),[x,.719,3.053])
    if(p<1){
      spot(slot.id,[x,1.364,2.983])
      zones.push({id:slot.id,x,y:.802,z:3.073,surface:[.41,.164]})
      zones.push({id:slot.id,x,y:.992,z:2.948,reach:[.126,.071]})
    }
    if(p>.9)show('receivedPass'+j,()=>card('접수','확인 완료',color),to,0,.606).rotation.x=-1.376
  }
  for(const [i,it] of a.items.entries()){
    const p=step(it.id)
    if(p>=1)continue
    const amount=it.label.split(' ')[0]
    const holder=drag?.id===it.id||move?.id===it.id
    const src=[(i-1)*.633,.842,3.557]
    const target=[it.to==='desk'?0:it.to==='right'?pitch:-pitch,.829,3.072]
    const point=carry(it.id,src,target,.224)
    const chosen=holder||selected===it.id
    const pass=show('mealPass'+amount+chosen,()=>card(amount,'입장 예정',chosen?'#663153':'#704526'),point,0,chosen?.891:.816)
    pass.rotation.x=-.447-.829*p
    pass.scale.multiplyScalar(1-ease(p,.899,1))
    const lift=liftCard(pass,camera,holder&&(drag||move?.drop),p)
    if(holder){
      const dir=i===0?-1:1
      const side=vec(.251*dir,-.038,.028).multiplyScalar(lift).applyQuaternion(pass.quaternion).add(pass.position)
      const hand=show('ticketGrip',()=>grip('plate'),side.toArray(),0,1.06*lift)
      hand.rotation.x=.934;hand.scale.x*=dir
    }
    if(lift===1)contact(point[0],.719,point[2],.26,.102,0,.44,1,point[1]-.839)
  }
}
function signs(f){
  if(f.a.windows){mealDesk(f);return}
  const {a,step,spot,show,draw,viewpoint,actor,t,carry,table,move,drag,selected,reduced,contact,zones}=f
  draw('hall');table()
  const ticket=a.id==='ticket',progress=step('first')+step('later')
  const focused=progress===2
  const settleView=focused?(f.reduced?1:ease(f.age,.03,.52)):0
  viewpoint([0,1.523,5.613-.308*settleView],[0,1.074,2.783],32.8-1.5*settleView,3.28-.376*settleView)
  // 선배가 자신이 든 두 이름표를 건넨다. 드래그가 멀어져도 팔 길이가 늘어나지 않는다.
  const deskZ=2.844,alerts=!!f.g.lastIssue
  const pulse=move&&!reduced?sin(PI*move.f):0
  const hands=[[-.263,1.02,.25],[.263,1.02,.25]],cards=[0,0]
  let gaze=0
  show('signBase',()=>{
    const g=new T.Group()
    box(g,'#875742',0,.359,0,1.246,.718,.398)
    box(g,teal,0,.34,.197,1.171,.62,.029)
    box(g,brass,0,.709,0,1.303,.039,.49)
    box(g,ivory,0,.738,0,1.291,.037,.489)
    plaque(g,'행사 안내',0,.488,.217,.641,.181)
    return g
  },[0,0,3.316])
  contact(0,.0085,3.316,.72,.3,0,.46,1)
  for(let i=0;i<2;i++){
    const s=i?1:-1,x=s*.894,id=i?'later':'first'
    const name=a.eventName[i],time=a.times[i],direction=a.items.find(item=>item.id===id).to==='left'?-1:1
    const to=[direction*.894,1.017,2.877],shade=name==='햇살홀'?'#9d532f':'#385183'
    const z=2.762
    const label=ticket?a.doorNames[i]:a.doorHours[i]+' 입장'
    show('board'+s+label,()=>stand(label,!i),[x,0,z])
    for(const q of [-1,1])contact(x+.284*q,.0085,z,.098,.24,0,.44,1)
    if(ticket&&step(id)>0)show('event'+name+time,()=>card(time,'',shade),to)
    const held=(move?.id||drag?.id||selected)===id&&step(id)<1
    const hour=Number.parseInt(time),printed=(hour>=12?'오후 ':'오전 ')+(hour%12||12)+'시'
    const origin=ticket?-direction:-s
    const from=held?[origin*.308,.983,3.298]:[origin*.293,.902,3.245]
    const k=step(id),target=ticket?[to[0],.869,2.971]:to
    const p=carry(id,from,target,.17)
    const o=show(id+time+name+ticket,()=>ticket?card(time,'식사권',shade):card(name,printed,shade),p,0,ticket?.68:mix(.84,1,k))
    o.rotation.x=-.254*(1-k)
    const lift=liftCard(o,f.camera,held&&(drag||move?.drop),k)
    if(lift<1){
      const finger=vec(origin*.258,-.081,.011).multiplyScalar(o.scale.x).applyQuaternion(o.quaternion).add(o.position)
      const hand=show('handover',()=>grip('plate'),finger.toArray(),0,1.46*o.scale.x*(1-ease(k,.478,.83)))
      hand.scale.x*=origin
      hand.quaternion.copy(o.quaternion)
      hand.rotateX(PI/2)
    }
    // 기울어진 카드의 실제 밑변에 맞춘다. 들어 올린 카드는 접지가 옅어진다.
    const lean=.254*(1-k),half=.165*o.scale.x
    const footY=p[1]-half*cos(lean),footZ=p[2]+half*sin(lean)
    if(lift===1&&k<1&&Math.abs(p[0])<.63&&Math.abs(footZ-3.316)<.235)
      contact(p[0],.7575,footZ,.338*o.scale.x,.046,0,.56,1,footY-.7565)
    if(ticket&&k>.55)o.scale.multiplyScalar(1-ease(k,.55,1))
    const side=origin>0?1:0
    const corner=vec(origin*.24,.174,.052).multiplyScalar(o.scale.x).applyQuaternion(o.quaternion).add(o.position)
    const reach=[corner.x,corner.y,corner.z-deskZ]
    const rest=vec(origin*.24,.174,.052).multiplyScalar(ticket?.68:.84).applyAxisAngle(vec(1,0,0),-.254).add(vec(...from))
    const released=ease(corner.distanceTo(rest),.085,.329)
    cards[side]=1-released
    hands[side]=travel(reach,[origin*(.267+.179*k),1.027+.102*k,.228],released,.096*pulse)
    if(held)gaze=.267*Math.tanh(p[0]*3.6)
    if(k<1){
      const place=direction>0?'right':'left'
      if(drag?.dest!==place)spot(place,[to[0],ticket?.942:1.024,2.917])
      else show('landing-'+place,()=>{
        const edge=new T.Group(),light=new T.MeshBasicMaterial({color:'#83ecc8'})
        for(const sign of [-1,1]){
          box(edge,light,sign*.354,0,0,.017,.396,.012)
          box(edge,light,0,sign*.196,0,.717,.016,.012)
        }
        return edge
      },[to[0],1.018,2.875])
      zones.push({id:place,x:to[0],y:1.058,z:2.898,reach:[.114,.084]})
    }
  }
  actor('lead',0,deskZ,0,t,{smile:alerts?.21:.673+.246*settleView,pitch:.083+.174*pulse-.046*settleView,
    gaze:gaze*2.16,gazeY:focused?.11:alerts?-.12:-.49,concern:alerts?.62:0,blinkOffset:.73,
    cards,handScale:.983+.017*settleView,elbow:.448,curl:focused?.12:.228,yaw:gaze+.041*sin(t*1.41),talk:alerts?.69:focused?.577:.26,left:hands[0],right:hands[1]})
  if(focused)show('received',()=>card('안내 완료','두 회차 확인',teal),[0,.933,3.39],0,.893)
}

function folded(){
  const g=new T.Group()
  for(let i=0;i<4;i++){
    box(g,i%2?'#fff4dc':'#ebd6b5',0,.023+.045*i,0,.85-i*.017,.046,.62-i*.018)
    box(g,brass,.324-i*.011,.049+.045*i,0,.027,.004,.621-i*.018)
  }
  return g
}

function raisedHem(){
  // 안으로 접힌 단은 가장자리와 같은 원호를 따르고 양쪽 끝은 테이블보에 평평히 붙는다.
  return sculpt('접힌 샴페인색 테이블보와 금실',({grid,sweep})=>{
    function fold(u,v){
      const a=(u-.5)*1.066,w=Math.pow(Math.max(0,sin(PI*u)),1.14)
      const r=1.244-w*(1-v)*(.399+.037*cos(8*PI*u))
      const h=.009+w*Math.sin(PI*v)*(.127+.057*cos(8*PI*u+.66*v))
      return [r*sin(a),h,r*cos(a)]
    }
    grid(56,18,(u,v)=>{
      const [x,y,z]=fold(u,v)
      const c=v<.08?'#a36727':v<.151?'#f1c16f':v<.182?'#b87624':v<.34?'#e0b895':'#fff4db'
      return [vec(x,y,z),c]
    })
    for(const t of [.01,.168]){
      const cord=Array.from({length:35},(_,i)=>fold(i/34,t))
      sweep('#ffe2a3',cord,.008,.006,[0,1,0],false,36,5)
    }
  })
}
function linens({a,step,show,draw,viewpoint,spot,t,move}){
  if(a.linen){
    const p=step('cloth'),pull=step('tension'),finish=step('smooth')
    const mask=pull>.66?15:15^(1<<a.short)
    draw('setting',p>.538,mask)
    viewpoint([0,4.776,.914],[0,.713,.065],47,4.04)
    if(p<=.538){
      const o=show('linen',folded,[0,.77+.241*sin(PI*p),0])
      o.scale.set(1+2.83*p,1-1.53*p,1+2.681*p)
      spot('cloth',[0,.969,0])
    }else if(pull<1){
      const hem=show('upwardHem',raisedHem,[0,.78,0],angle(a.short*2))
      hem.scale.y=1-.95*pull
      hem.scale.z=1-.88*pull
      hem.translateZ(1.232*.88*pull)
      for(let i=0;i<4;i++)spot('edge'+i,radial(i*2,1.554,.896))
      if(move?.id==='tension'){
        const point=radial(a.short*2,.933+.351*pull,.925-.051*pull)
        handling(show,'napkin',point,a.short===3?-1:1,sin(PI*pull))
      }
    }else if(finish<1){
      spot('smooth',[0,.932,.626])
      const at=[.561*cos(PI*finish),.795,.556+.181*finish]
      const cloth=show('sweepLinen',folded,at,.118*sin(PI*finish),.38)
      cloth.scale.y=.236
      handling(show,'napkin',[at[0],.835,at[2]+.064],1,1-ease(finish,.78,1),.067*sin(t))
    }
    return
  }
  const p=step('cloth')
  let mask=0
  for(let i=0;i<4;i++)if(step('edge'+i)>.26)mask|=1<<i
  draw('setting',p>.533,mask)
  viewpoint([0,4.564,1.694],[0,.67,.11],49,4.059)
  if(p<=.533){
    const o=show('linen',folded,[0,.77+.241*sin(PI*p),0])
    o.scale.set(1+2.83*p,1-1.53*p,1+2.681*p)
    spot('cloth',[0,.969,0])
  }else for(let i=0;i<4;i++)if(!(mask&(1<<i)))spot('edge'+i,radial(i*2,1.201,.818))
}

function glassBench(){
  const g=new T.Group()
  box(g,'#966342',0,.011,0,.639,.022,.285)
  box(g,teal,0,.025,0,.627,.009,.279)
  for(const s of [-1,0,1]){
    box(g,s<0?'#d9ac99':s===0?'#ffdfa2':'#8cbaa8',s*.199,.033,0,.177,.007,.212)
    box(g,s<0?'#8d3541':s===0?'#344755':'#28665e',s*.199,.038,0,.169,.007,.203)
    if(s){
      // 세척·사용 표지는 잔을 놓는 받침 뒤에 세워, 들고 온 잔 위에서 계속 읽히게 한다.
      box(g,brass,s*.21,.175,-.121,.009,.298,.011)
      box(g,brass,s*.21,.357,-.122,.181,.079,.013)
      plaque(g,s<0?'세척':'사용',s*.21,.357,-.113,.174,.072,s<0?wine:teal)
    }else plaque(g,'확인',0,.067,.082,.138,.05,navy).rotation.x=-.4
  }
  return g
}
// 움직이는 식기의 실제 접점에서만 잡고, 식기가 내려앉으면 손을 거둔다.
function handling(show,key,pos,side,amount,tilt=0){
  if(amount<=0)return
  const pull=1-amount
  const [x,y,z]=pos
  const hand=show('grip-'+key,()=>grip(key),[x+side*.24*pull,y+.168*pull,z+.49*pull],side*tilt)
  hand.scale.x=side
}
function glass({a,step,draw,show,viewpoint,spot,move,drag,reduced,sources,contact,zones,camera}){
  draw('hall',true,15,[],'place')
  viewpoint([.002,1.342,1.61],[0,.918,.929],42,.732)
  const r=step('rotate'),remove=step('remove'),fresh=step('fresh')
  show('glassBench',glassBench,[0,.77,.939])
  const start=[0,.812,.928],left=[-.199,.812,.928],right=[.199,.812,.928]
  const dirty=!!a.stained
  const carried=drag?.id==='remove'||move?.id==='remove'&&move.drop
  let pos=travel(start,dirty?left:right,remove,.061)
  if(carried){
    const mouse=drag||move.drop
    const gripPoint=dragged(camera,[0,.929,.928],mouse)
    gripPoint[1]-=.101
    pos=travel(gripPoint,dirty?left:right,remove,.022)
  }
  pos[1]+=.045*sin(PI*r)
  // 같은 잔의 뒷면에서 시작해 반 바퀴 돌린다. 자국은 유리의 바깥 면에만 묻어 있다.
  show(dirty?'inspectBad':'inspectClean',dirty?'glassBad':'glass',pos,(1-r)*PI,1.29)
  if(drag?.id==='remove')show('inspectGrip',inspectionGrip,pos)
  const clean=travel(right,start,fresh,.062)
  if(dirty&&remove>.46)show('newGlass','glass',clean,.123*(1-fresh),1.29*ease(remove,.46,.951))
  settle(contact,'glass',[pos[0],.8122,pos[2]],0,pos[1]-.812)
  if(dirty&&remove>.46)settle(contact,'glass',[clean[0],.8122,clean[2]],0,clean[1]-.812)
  if(move&&!reduced){
    const f=move.f
    const held=move.id==='fresh'&&dirty?clean:pos
    const turn=move.id==='rotate'?.31*sin(PI*2*r):0
    // 놓으려고 손을 뗀 직후에도 같은 손이 잔을 잡은 채 세척대까지 움직인다.
    const inHand=move.drop?1:ease(f,0,.16)
    const retract=1-inHand*(1-ease(f,.78,1))
    if(retract<1){
      // 잔 뒤에 걸린 네 손가락을 먼저 옆으로 풀고 난 뒤 몸 쪽으로 거둔다.
      const offset=vec(.425*retract,.043*retract**2,.43*ease(retract,.35,1)).applyAxisAngle(vec(0,1,0),turn)
      show('inspectGrip',inspectionGrip,offset.add(vec(...held)).toArray(),turn)
    }
  }
  if(r<1){
    sources.push({id:'rotate',x:0,y:.928,z:.928,reach:[.112,.179]})
    spot('rotate',[0,1.073,.876],'↔')
  }
  else if(remove<1&&a.inspection){
    for(const side of [-1,1]){
      const id=side<0?'rewash':'serve'
      spot(id,[side*.203,.78,1.15],side<0?'←':'→')
      zones.push({id,x:side*.199,y:.814,z:.939,surface:[.0885,.106]})
      zones.push({id,x:side*.21,y:1.127,z:.826,reach:[.103,.058]})
    }
    sources.push({id:'remove',x:0,y:.928,z:.928,reach:[.114,.178]})
  }else if(remove<1)spot('remove',left)
  else if(fresh<1&&a.items.some(q=>q.id==='fresh'))spot('fresh',[.18,.785,1.15])
}

// 금실로 새긴 두 겹의 테두리와 꽃가지가 놓을 자리의 경계가 된다.
let matPrototype
function placemat(){
  if(matPrototype)return matPrototype.clone()
  const mat=decal((g,w,h)=>{
    g.beginPath();g.roundRect(0,0,w,h,62)
    g.fillStyle='#305e62';g.fill()
    const edge=g.createLinearGradient(0,0,w,h)
    edge.addColorStop(0,'#f9d28e');edge.addColorStop(.32,'#f5daa7')
    edge.addColorStop(.71,'#f2c786');edge.addColorStop(1,'#e7b467')
    g.strokeStyle=edge
    for(const d of [9,22]){
      g.lineWidth=d===9?6:2.5
      g.beginPath();g.roundRect(d,d,w-d*2,h-d*2,60-d);g.stroke()
    }
    g.setLineDash([21,10]);g.lineWidth=3
    g.beginPath();g.arc(w*.5,h*.575,271,0,turn);g.stroke()
    g.setLineDash([])
    g.strokeStyle='#a6cac2';g.lineWidth=6
    g.beginPath();g.arc(782,101,66,0,turn);g.stroke()
    for(const x of [140,756]){
      g.beginPath();g.moveTo(x,606);g.lineTo(x,362)
      if(x===140){
        for(const dx of [-18,-6,6,18]){g.moveTo(x,362);g.lineTo(x+dx,341);g.lineTo(x+dx,267)}
      }else{
        g.lineTo(x-16,356);g.lineTo(x-16,303);g.quadraticCurveTo(x-16,272,x+5,265);g.lineTo(x+5,355)
      }
      g.stroke()
    }
    for(let i=0;i<80;i++){
      const a=turn*i/80
      g.fillStyle='#cbb077';g.beginPath()
      g.arc(w*.5+259*cos(a),h*.575+259*sin(a),i%5?1.5:3,0,turn);g.fill()
    }
    for(const x of [58,w-58])for(const y of [59,h-59]){
      g.save();g.translate(x,y)
      g.scale(x>w/2?-1:1,y>h/2?-1:1)
      g.strokeStyle='#b87742';g.lineWidth=3
      g.beginPath();g.moveTo(6,84);g.quadraticCurveTo(-2,0,84,6);g.stroke()
      g.fillStyle='#91b99c'
      for(let i=0;i<3;i++){
        g.beginPath();g.ellipse(28+i*21,6,12,4.1,-.44,0,turn);g.fill()
        g.beginPath();g.ellipse(6,28+i*21,4.1,12,.44,0,turn);g.fill()
      }
      g.restore()
      g.save();g.translate(x,y);g.fillStyle='#ba8043'
      for(let i=0;i<6;i++){
        g.rotate(PI/3);g.beginPath();g.ellipse(0,12,4,10,0,0,turn);g.fill()
      }
      g.restore()
    }
  },896,752)
  const sheet=new T.Group()
  plane(sheet,mat,0,.771,.971,.555,.478).rotation.x=-PI/2
  const placeCard=decal((g,w,h)=>{
    g.fillStyle='#fffaf3';g.fillRect(0,0,w,h)
    g.strokeStyle='#cb9950';g.lineWidth=4;g.strokeRect(9,9,w-18,h-18)
    g.lineWidth=7
    for(const q of [-1,1]){
      g.beginPath();g.arc(w*.5+q*25,h*.49,37,0,turn);g.stroke()
      g.fillStyle='#8e9a76'
      for(let i=0;i<5;i++){
        g.beginPath();g.ellipse(w*.5+q*(89+16*i),h*.51+15*cos(i*2),14,5,q*(i%2?.39:-.48),0,turn);g.fill()
      }
    }
  },416,148)
  const card=plane(sheet,placeCard,-.096,.809,.739,.203,.072)
  card.rotation.x=-.48
  matPrototype=sheet
  return sheet
}
const onTray={plate:-.168,fork:-.372,knife:.03,napkin:.178,glass:.356}
function matShade(){
  const x=.2775,y=.239,r=.038,shape=new T.Shape()
  shape.moveTo(-x+r,-y)
  shape.lineTo(x-r,-y);shape.quadraticCurveTo(x,-y,x,-y+r)
  shape.lineTo(x,y-r);shape.quadraticCurveTo(x,y,x-r,y)
  shape.lineTo(-x+r,y);shape.quadraticCurveTo(-x,y,-x,y-r)
  shape.lineTo(-x,-y+r);shape.quadraticCurveTo(-x,-y,-x+r,-y)
  const o=new T.Mesh(
    new T.ShapeGeometry(shape,6).rotateX(-PI/2),
    new T.ShadowMaterial({color:'#10242a',opacity:.38,depthWrite:false})
  )
  o.receiveShadow=true
  o.renderOrder=.25
  return o
}
function guideRing(){
  const mat=new T.MeshBasicMaterial({color:'#ffdb81',transparent:true,opacity:.94,depthWrite:false})
  const mesh=new T.Mesh(new T.RingGeometry(.948,1,52).rotateX(-PI/2),mat)
  return mesh
}
function lay({step,draw,table,show,viewpoint,spot,carry,done,age,selected,t,drag,move,zones,inspect,actor,reduced,contact}){
  const complete=Object.keys(setting).every(done)
  const all=complete&&inspect
  draw(all?'hall':'setting',true,15,[all?0:1],all?'':'place')
  const zoom=all?1:complete?ease(age,.02,.67):0
  if(all){
    viewpoint([.235,3.936,3.054],[0,.758,-.091],42.2,3.914)
    for(const side of [-1,1]){
      actor(side>0?'hero':'lead',side*.769,-1.945,-side*.53,t+.553*side,
        {smile:.932,yaw:-side*.22,pitch:.181+.065*sin(2.34*t),talk:.18,
          [side<0?'right':'left']:[-side*.174,1.064+.038*sin(2.66*t),.318]})
    }
  }else viewpoint([.123*zoom,2.349-.826*zoom,1.836-.114*zoom],
    [0,.775+.024*zoom,1.181-.231*zoom],38.8-.85*zoom,1.313-.539*zoom)
  show('firstPlace',placemat,[0,0,0])
  if(!all)show('matShade',matShade,[0,.7716,.971])
  if(zoom<1){
    const z=1.494+.661*zoom
    show('silverTray','tray',[0,.766,z]).scale.set(1.106,1,.696)
    show('lowCart',()=>{
      const g=new T.Group()
      box(g,brass,0,.741,0,1.016,.05,.416)
      for(const s of [-1,1])box(g,navy,.412*s,.366,0,.022,.731,.24)
      return g
    },[0,0,z])
  }
  for(const k in setting){
    const p=step(k)
    const from=[onTray[k],.781,1.492]
    if(!move&&!done(k)&&(drag?.id||selected)===k){
      const cue=show('trayCue',guideRing,[from[0],.781,from[2]])
      const wide=k==='plate'?.152:k==='napkin'?.105:k==='glass'?.068:.036
      cue.scale.set(wide,1,k==='glass'?.068:.151)
      cue.material.opacity=.81+.164*sin(t*5)
    }
    const pos=carry(k,from,setting[k],.111)
    pos[1]+=.002*p
    const onTable=Math.hypot(pos[0],pos[2])<1.2
    const inTray=!onTable&&zoom===0&&Math.abs(pos[0])<.46&&Math.abs(pos[2]-1.494)<.179
    if(onTable||inTray)settle(contact,k,[pos[0],onTable?.7724:.7796,pos[2]],0,
      pos[1]-(onTable?setting[k][1]+.002:.781))
    const o=show('set'+k,k,pos)
    o.rotation.z=.098*sin(PI*p)
    o.rotation.y=.093*sin(turn*p)+(selected===k?.03*cos(3.75*t)*(1-p):0)
    if(!done(k)&&(!reduced||!move)&&(drag?.id||move?.id||selected)===k){
      const side=k==='plate'||k==='fork'?-1:1
      const contact=k==='plate'?[-.073,.023,.108]:k==='glass'?[0,.064,0]:
        k==='napkin'?[0,.017,.047]:[0,.004,.071]
      const pt=vec(...contact).applyQuaternion(o.quaternion).add(o.position)
      const hold=move?(1-ease(move.f,.77,1)):1
      handling(show,k,pt.toArray(),side,hold,k==='plate'?.055:0)
    }
  }
  if(all)table(0)
  if(all)for(let n=1;n<8;n++)show('mat'+n,placemat,[0,0,0],angle(n))
  // 완성한 식기에는 표식을 남기지 않아 놓은 위치를 바로 확인할 수 있다.
  if(!done('fork')){
    spot('left',[-.314,.77,1.024])
    zones.push({id:'left',x:setting.fork[0],y:.78,z:setting.fork[2]})
  }
  if(!done('napkin')){
    spot('middle',[0,.77,1.249])
    zones.push({id:'middle',x:0,y:.783,z:1.009,surface:[.135,.122]})
  }
  if(!done('knife')){
    spot('right',[.314,.77,1.024])
    zones.push({id:'right',x:setting.knife[0],y:.78,z:setting.knife[2]})
  }
  if(!done('glass')){
    // 실제 원형 자수와 표식이 별개여도 두 곳 모두 같은 물컵 자리다.
    spot('top',[.353,.77,.688])
    zones.push({id:'top',x:setting.glass[0],y:.78,z:setting.glass[2],surface:[.074,.071]})
  }
}

function floorGuide(){
  // 등받이가 벗어난 곳을 통로 쪽에서 대조할 수 있는 얇은 황동 경계다.
  return sculpt('통로 경계의 황동 두 줄',({grid})=>{
    /** @type {Array<[number,number,string,number]>} */
    const bands=[[2.024,.05,'#5c4021',.018],[2.024,.032,'#ffcf70',.021],[2.094,.011,'#ffde8d',.021]]
    for(const [r,w,c,h] of bands){
      grid(144,1,(u,v)=>{
        const a=u*turn,t=r+(v-.5)*w
        return [vec(t*sin(a),h,t*cos(a)),c]
      })
    }
  })
}
function guestChair(f){
  const {a,step,done,show,draw,spot,table,viewpoint,actor,t}=f
  const chairs=Array(8).fill(0)
  table()
  if(a.chairCheck){
    const complete=a.items.every(q=>done(q.id))
    const result=complete?ease(f.age,0,.76):0
    const action=a.chairCheck.find(o=>!o.wait&&o.id===f.move?.id)
    const active=action&&!f.reduced
    const dir=active?Number(action.id.slice(1)):0
    const pan=active?ease(f.move.f,0,.22)*(1-ease(f.move.f,.93,1)):0
    const [cx,,cz]=radial(dir,.406*pan)
    viewpoint([cx,6.814+1.56*pan-.623*result,cz+.676+2.16*result],[cx,.36,.029+cz],43.4+2.85*pan,5.49+1.635*pan-.36*result)
    show('chairLimit',floorGuide,[0,0,0])
    for(const option of a.chairCheck){
      const id=option.id,i=Number(id.slice(1)),p=step(id)
      const outside=!option.wait&&!done(id)
      chairs[i]=outside?1.54*(1-p):0
      const radius=1.64+.35*chairs[i]
      if(!complete&&!done(id)){
        // 표식은 좌석보다 안쪽에 붙이고, 방석과 등받이 자체도 집을 수 있게 한다.
        spot(id,radial(i,1.434,.644))
        for(const [r,h] of [[radius,.45],[radius+.227,.761]]){
          const [x,y,z]=radial(i,r,h)
          f.sources.push({id,x,y,z})
        }
      }
      if(outside&&action===option&&!f.reduced){
        // 양손의 접점은 같은 등받이의 금테에 고정하고 서윤이 의자와 함께 한 걸음 옮긴다.
        const [x,,z]=radial(i,radius+.56)
        actor('hero',x,z,angle(i)+PI,t,{smile:.24,pitch:.48,walk:.83*sin(PI*p),
          left:[-.112,.865,.324],right:[.112,.865,.324]})
      }
    }
  }else if(a.id==='chairs'){
    for(const item of a.items){
      const i=Number(item.id.slice(1)),p=step(item.id)
      chairs[i]=1-p
      if(!done(item.id))spot(item.id,radial(i,1.64+.35*chairs[i],.461))
    }
    viewpoint([0,6.77,1.562],[0,.444,.098],44,5.413)
  }else{
    const using=a.id==='belong',q=using?step('s'+a.bag):0
    const yaw=angle(a.bag)
    chairs[a.bag]=.22
    chairs[a.grand]=.106
    show('bag','purse',radial(a.bag,1.705,.444),yaw+.109,1.113)
    if(using){
      const h=step('ask')
      const eye=travel([0,6.84,.826],[.067,1.601,5.497],q,.87)
      const look=travel([0,.374,0],[.007,1.217,2.798],q)
      viewpoint(eye,look,mix(42,32.7,q),mix(5.074,2.191,q))
      if(q<1&&a.seatSearch){
        for(let i=0;i<8;i++){
          const id='s'+i,[x,y,z]=radial(i,1.684,.581)
          f.sources.push({id,x,y,z})
          spot(id,radial(i,1.231,.656))
        }
      }else if(q<1)spot('s'+a.bag,radial(a.bag,2.014,.642))
      if(q>.14){
        const x=-.37-.165*h,z=2.812
        const who=actor(4,x,z,.413,t,{talk:.27+.68*h,smile:.73,yaw:.122,pitch:.04+.128*sin(PI*h),
          left:[-.128,1.032,.324],right:[.128,1.032,.324]})
        show('visitorPlate','full',who.root.localToWorld(vec(0,1.056,.33)).toArray(),.413)
        if(h<1&&a.seatSearch){
          for(const [i,item] of a.targets.entries())spot(item.id,[(i-1)*.534,.763,3.494])
        }else if(h<1)spot('ask',[x,1.165,z])
        actor('hero',.414+.189*h,2.883,-.723,t+.6,{smile:.59+.3*h,talk:.55*(1-h),pitch:.06+.14*sin(PI*h),
          left:[-.16,1.01,.16],right:[.152,1.019,.167]})
        if(h>.001){
          const guest=actor('elder',.091,2.301+.456*h,-.147,t+.47,{smile:.79,walk:.603*sin(PI*h),
            left:[-.147,1.024,.333],right:[.151,1.024,.333]},.95)
          show('grandPlate','full',guest.root.localToWorld(vec(0,1.044,.341)).toArray(),-.147)
        }
      }
    }else{
      viewpoint([0,6.225,.752],[0,.393,.037],44,4.932)
      for(let i=0;i<8;i++){
        const point=radial(i,i===a.bag?1.975:1.775+.35*chairs[i],.51)
        if(i===a.bag){
          point[0]+=.164*cos(yaw)
          point[2]-=.164*sin(yaw)
        }
        spot('s'+i,point)
      }
      preserve(f,step('family'),step('elder'))
    }
  }
  draw(a.id==='belong'&&step('s'+a.bag)>.15?'hall':'seats',true,15,chairs)
}

// 자리 보전 단계에서는 두 줄을 읽고, 세 탁자를 볼 때는 같은 자주색 바탕에 큰 일시 정지 기호를 본다.
function savedSeat(symbol){
  const g=new T.Group()
  const paper=decal((ctx,w,h)=>{
    ctx.fillStyle='#692e48';ctx.fillRect(0,0,w,h)
    ctx.strokeStyle='#ffdf8a';ctx.lineWidth=w*.062;ctx.strokeRect(w*.034,h*.034,w*.932,h*.932)
    if(symbol){
      ctx.fillStyle='#fff8d9'
      for(const x of [.26,.57])ctx.fillRect(x*w,.219*h,w*.17,h*.562)
    }else{
      words(ctx,'잠시',w/2,h*.301,h*.376,ivory,w*.86)
      words(ctx,'비움',w/2,h*.703,h*.376,ivory,w*.86)
    }
  },320,320)
  box(g,navy,0,0,-.012,.469,.469,.028)
  plane(g,paper,0,0,.004,.461,.461)
  return g
}
function preserve({show,a,carry,drag,selected,camera,done},family,elder){
  for(const [i,p,id] of [[a.bag,family,'family'],[a.grand,elder,'elder']]){
    if(!p&&drag?.id!==id&&selected!==id)continue
    const overview=a.id==='group',placed=overview&&done('seat')
    const to=radial(i,.844,placed?.867:.946)
    const point=p===1?to:carry(id,[0,1.217,.282],to,.194)
    const tag=show('save'+(overview?'symbol':'name')+i,()=>savedSeat(overview),point,0,placed?.716:1)
    if(placed)tag.rotation.x=-PI/2
    else tag.quaternion.copy(camera.quaternion)
  }
}

function receiveTray({a,actor,show,step,t},side,ask){
  // 두 손과 쟁반, 이미 올려 둔 접시를 한꺼번에 들어 다음 접시를 받는다.
  const right=side===1
  const accepted=a.items.filter(q=>q.id!=='ask')
  const reach=ask===1?accepted.reduce((sum,q,i)=>sum+((i<2)===right?sin(PI*step(q.id)):0),0):0
  const radius=right?2.535:2.448
  const x=side*(a.plates?radius-.048*reach:2.692)
  const z=a.plates&&!right ? .758 : .052,yaw=-side*PI/2
  const h=.984+.065*reach,forward=.374+.054*reach
  const asking=sin(PI*ask)
  actor(right?'hero':'lead',x,z,yaw,t+side*.67,{smile:.68,pitch:.36+.19*asking+.098*reach,
    talk:right?asking:0,left:[-.352,h-.019,forward],right:[.352,h-.019,forward]})
  const tray=show('pickupTray'+side,'tray',[x-side*forward,h,z],yaw,.878)
  return tray.position
}

function pickup(f){
  const {a,step,spot,show,draw,viewpoint,t,contact}=f
  draw('seats')
  const ask=step('ask')
  if(a.plates){
    // 먼저 원탁의 손님을 보고, 대답을 듣는 동안 접시가 잘 보이는 높이로 이동한다.
    const zoom=f.inspect&&ask===1
    viewpoint([0,mix(5.235,zoom?5.46:6.36,ask),mix(3.373,zoom?.257:.856,ask)],[0,.704,mix(.263,.047,ask)],
      mix(41.8,zoom?41:43.8,ask),mix(7.082,zoom?4.36:5.91,ask))
    if(ask<1)spot('ask',[0,.961,0])
  }else viewpoint([0,6.307,1.123],[0,.563,.066],44.77,7.783)
  const left=receiveTray(f,-1,ask),right=receiveTray(f,1,ask)
  const narrow=ease(.94-f.aspect,0,.175)
  for(let i=0;i<8;i++){
    const id='s'+i,used=a.items.some(k=>k.id===id)
    // 식사 중인 접시는 선택·누르기 미리보기에서도 식탁에 고정한다.
    const p=used&&(!a.plates||ask===1)?step(id):0,start=radial(i,1.007,.77)
    if(a.plates){
      const guest=show('atDinner'+i,()=>partyPerson(i,true),radial(i,1.64),angle(i)+PI)
      const nod=used?sin(PI*ease(ask,.22+i*.021,.851+i*.019)):0
      const response=used?ease(ask,.058,.538)*(1-p):0
      const face=guest.getObjectByName('하객의 얼굴')
      face.rotation.set(.22+.052*sin(t*1.82+i)-.614*response+.7*nod,(i===3?1:-1)*.934*response,0,'YXZ')
      // 번호는 손님의 얼굴과 음식 사이의 빈 팔꿈치 쪽에 둔다.
      if(ask===1&&p<1)spot(id,radial(i+.309+.106*narrow,1.483+.3*narrow,.764))
    }else{
      if(!used)show('visitor'+i,()=>partyPerson(i),radial(i,1.64),angle(i)+PI)
      if(used&&p<1)spot(id,radial(i,1.356,.782))
    }
    const receiver=start[0]<0?left:right
    const order=a.items.filter(q=>q.id!=='ask').findIndex(q=>q.id===id)
    const dest=[receiver.x,receiver.y+.012,receiver.z+(receiver===right?(order===0?.161:-.161):0)]
    const pos=travel(start,dest,p,a.plates ? .359 : .448)
    // 7번 옆의 통로를 돌아서 옮겨 손님의 머리 위를 지나지 않는다.
    if(a.plates)pos[2]+=(receiver===left ? .302 : Math.sign(start[2])*.098)*sin(PI*p)
    show('dining'+i+(used?'u':'f'),used?'used':'full',pos,angle(i),1+.125*(1-p))
    if(p===0)settle(contact,'plate',[start[0],.7724,start[2]],angle(i))
    if(a.plates&&!used&&ask===1){
      const q=radial(i,1.236,.911+.022*sin(3*t+i))
      const utensil=show('eating'+i,'spoon',q,angle(i)+.437,1.21)
      utensil.rotation.x=-.42
    }
    for(const sign of [-1,1]){
      const k=sign===1?'knife':'fork'
      show(k+i,k,[start[0]+sign*.186*cos(angle(i)),.77,start[2]-sign*.186*sin(angle(i))],angle(i))
      settle(contact,k,[start[0]+sign*.186*cos(angle(i)),.7724,start[2]-sign*.186*sin(angle(i))],angle(i))
    }
    const glass=radial(i,.801,.77)
    show('drink'+i,'glass',[glass[0]+.208*cos(angle(i)),.77,glass[2]-.208*sin(angle(i))],angle(i))
    settle(contact,'glass',[glass[0]+.208*cos(angle(i)),.7724,glass[2]-.208*sin(angle(i))],angle(i))
  }
}

function partyPerson(j,turnHead=false){
  const suit=['#344960','#a95471','#965c36','#534b88','#418179','#6b4866','#365f73','#de9858','#bd627a','#7c73b3','#5b87ab'][j%11]
  const skin=['#ecac86','#dc9674','#f2bb94','#e9a482'][j%4],coat=j%3!==1
  const hair=['#38232a','#672f26','#412420','#222331','#83746b','#512827','#3b322b','#8b6955','#552722','#292332','#695d59'][j%11]
  const face=({oval,sweep,grid,shell})=>{
    const type=j%5,glasses=type===2||j===8,curly=j===0||j===4||j===9,short=j===2||j===7||j===10
    const skinTone=new T.Color(skin),red=new T.Color('#e37a69'),shade=new T.Color('#ad684f')
    // 턱, 광대, 이마에 각각 다른 곡률을 준다. 피부색과 양 볼의 혈색은 정점에 남긴다.
    shell((row,a)=>{
      const cheek=Math.max(0,cos(a))*Math.exp(-((Math.abs(sin(a))-.52)**2)/.052)
      return skinTone.clone().lerp(red,row===3?.42*cheek:.04*cheek).lerp(shade,row<2?.14:.012)
    },[[1.004,.016,.028,.052],[1.017,.061,.069,.045],[1.061,.112,.11,.028],
      [1.116,.143,.134,.014],[1.159,.146,.144,.011],[1.223,.144,.142,.007],
      [1.286,.12,.119],[1.323,.059,.057],[1.338,.004,.004]],24)
    for(const s of [-1,1]){
      oval(skin,s*.144,1.132,0,.026,.043,.023,0,8,5)
      oval('#c57961',s*.158,1.133,.013,.011,.021,.009,0,7,4)
      const lid=(u,d)=>{
        const x=s*(.027+.062*u)
        return [x,1.153+(.002+.003*(type%2))*u+d*sin(u*PI),.158-3.61*x*x]
      }
      grid(9,3,(u,v)=>[vec(...lid(u,.016*v-.006)),'#fff3df'])
      const x=s*.057+.003*sin(j*2),z=.1485-.0015*s
      oval('#4b2b2b',x,1.157,z,.0118,.0115,.0065,0,9,6)
      oval('#1f1621',x,1.159,z+.004,.007,.0073,.004,0,8,5)
      oval('#fffaf2',x-.0035,1.164,z+.008,.0034,.0034,.002,0,6,4)
      sweep('#4a2827',[lid(.01,.011),lid(.45,.012),lid(.74,.011),lid(1.06,.007)],.0036,.0033,[0,0,1],true,8,4)
      sweep(hair,[[s*.021,1.19,.156],[s*.062,1.198,.145],[s*.105,1.19,.109]],.0064,.004,[0,0,1],true,8,5)
      if(type===1||type===3)oval('#f6d693',s*.156,1.097,.012,.009,.013,.008,0,8,5)
      if(glasses){
        const rim=Array.from({length:18},(_,k)=>[s*.059+.045*sin(turn*k/17),1.158+.031*cos(turn*k/17),.165])
        sweep('#514044',rim,.0041,.004,[0,0,1],false,20,4)
        sweep('#70514b',[[s*.102,1.166,.164],[s*.135,1.166,.089],[s*.157,1.164,.011]],.004,.004,[0,1,0],false,5,4)
      }
    }
    if(glasses)oval('#7d5c48',0,1.163,.165,.02,.004,.005,0,7,4)
    sweep(skin,[[0,1.155,.149],[-.002,1.127,.152],[0,1.112,.159]],.014,.011,[0,0,1],false,7,6)
    oval('#b56d54',.002,1.106,.161,.008,.0027,.005,0,6,4)
    const smile=.008+.004*sin(j)
    sweep('#884842',[[-.037,1.087,.142],[0,1.087-smile,.146],[.037,1.088,.142]],.0045,.0037,[0,0,1],true,10,5)
    oval('#e68a79',0,1.081-smile,.144,.019,.004,.003,0,8,4)
    // 정수리에서 갈라진 가르마와 옆머리. 뒷자리에서도 한 명씩 구분된다.
    grid(35,10,(u,v)=>{
      const a=turn*u,part=(j%2?.49:-.41)
      const fringe=(short?.128:.097)+.023*cos(a*3+part)
      const cut=cos(a)>.62?1.126+fringe:1.116-(type===1?.073:0)*Math.max(0,-cos(a))
      const b=v*Math.acos((cut-1.173)/.208)
      const shape=(curly?.009:.004)*cos((short?8:13)*a+2*b)+.004*sin(7*a)
      const radius=((short?.163:.174)+shape)*sin(b)
      const shine=sin(a*12+3*b)>.41?.092:.021
      return [vec(sin(a)*radius,1.174+.205*cos(b),cos(a)*radius-.014),new T.Color(hair).lerp(new T.Color('#dda780'),shine)]
    })
    const sign=j%2?1:-1
    for(let k=0;k<(short?2:4);k++){
      const x=sign*(.02+.016*k)
      sweep(hair,[[x,1.327,.064],[x-sign*.07,1.296,.115],[x-sign*.122,1.258,.095],[x-sign*.163,1.215,.055]],.024,.023,[0,0,1],true,10,7)
    }
    if(curly){
      for(let n=0;n<10;n++){
        const a=turn*n/10,r=.052+.007*sin(8*a)
        oval(hair,.115*sin(a),1.324+.013*sin(3*a),.103*cos(a)-.024,r,.053,r,0,8,5)
      }
      for(const s of [-1,1])oval(hair,s*.136,1.263,.021,.042,.067,.079,s*.25,9,6)
    }else if(j===5||j===8){
      // 어깨선 단발과 비대칭 옆머리.
      for(const side of [-1,1]){
        const lengths=[1.179,1.126,1.107,1.102,1.089,1.088,1.081]
        for(let n=0;n<lengths.length;n++){
          const a=.966+n*.349,x=side*.141*sin(a),z=.154*cos(a)-.014
          sweep(hair,[[x*.61,1.319,z*.61],[x,1.21,z],[x*1.04,lengths[n],z],[x*.91,lengths[n]-.038,z*.89]],
            .038,.032,[0,0,1],v=>1-.24*v,7,6)
        }
      }
      oval(brass,-.155,1.242,.067,.01,.017,.038,.017,8,4)
    }else if(j===1||j===6){
      oval(hair,0,1.259,-.153,.091,.087,.083,0,12,7)
      oval(hair,0,1.322,-.111,.068,.069,.069,0,10,6)
      for(const s of [-1,1])oval(type===1?'#ca6174':'#956489',.038*s,1.313,-.181,.046,.025,.02,.461*s,9,5)
      oval(brass,0,1.318,-.187,.019,.022,.02,0,8,6)
    }else if(j===3){
      sweep(hair,[[0,1.273,-.121],[.013,1.183,-.158],[.028,1.077,-.159],[.04,1.036,-.206]],.066,.063,[1,0,0],t=>1-.62*t,12,9)
      oval('#c6b2ea',.009,1.19,-.171,.065,.017,.067,.23,9,6)
    }
  }
  const person=sculpt('한 자리에 온 일행',d=>{
    const {shell,oval,sweep,panel}=d
    shell(suit,[[.443,.186,.159],[.542,.169,.136],[.715,.147,.119],[.85,.183,.128],[.92,.213,.118],[.952,.181,.095],[.974,.094,.08]],18)
    shell('#fff1d9',[[.922,.132,.106],[.974,.091,.089],[.99,.081,.077]],16)
    shell(skin,[[.978,.079,.074],[1.083,.086,.077]],10)
    if(coat){
      panel('#f8f2e8',[[-.121,.943,.103],[0,.744,.124],[.121,.943,.103],[0,1.014,.089]])
      panel(j%2?wine:navy,[[0,.966,.135],[-.037,.819,.149],[0,.747,.144],[.035,.819,.149]])
    }else{
      for(let k=-4;k<=4;k++)oval('#fff3d7',.026*k,.912+.0031*k*k,.118-.002*k*k,.012,.012,.011,0,6,4)
    }
    for(const s of [-1,1]){
      if(coat)panel(suit,[[s*.106,.977,.104],[s*.172,.905,.087],[s*.113,.901,.122],[s*.131,.856,.134],[0,.733,.148]])
      oval('#ddb677',s*.159,.854,.116,.014,.012,.008,0,7,4)
      // 한 손은 탁자 가장자리에, 다른 손은 잔 쪽이나 의자 가까이에 기댄다.
      const raised=(s>0)===(j%2===0)
      const x=s*(raised?.144:.177)+.016*sin(j),y=raised?.814:.785,z=raised?.332:.264+.019*cos(j)
      const arm=[[s*.17,.905,0],[s*.214,.811,.026],[s*.225,.676,.088],[x+.035*s,y-.067,z-.093],[x,y,z]]
      sweep(suit,arm,.064,.062,[1,0,0],t=>1.03-.42*t,11,7)
      sweep('#fff0d6',[arm[3],[x+.011*s,y-.021,z-.031],[x,y,z]],.041,.039,[1,0,0],t=>1-.13*t,5,7)
      oval(skin,x,y,z+.027,.038,.022,.05,-.17*s,10,6)
      for(let i=0;i<4;i++){
        const fx=x+s*(i-1.5)*.017
        sweep(skin,[[fx,y+.006,z+.048],[fx-.003*s,y+.004,z+.073],[fx-.006*s,y-.013,z+.099-.005*i]],
          .0091,.0094,[0,1,0],t=>1-.3*t,4,5)
      }
      oval(skin,x-.034*s,y-.005,z+.047,.013,.015,.031,.21*s,7,5)
      sweep(navy,[[s*.097,.492,0],[s*.092,.434,.358],[s*.127,.112,.393]],.091,.086,[1,0,0],false,7,6)
      oval('#41323a',s*.125,.071,.461,.073,.069,.124,0,8,5)
    }
    // 뒷자리 하객의 어깨는 청록색 의자 위에서도 보이도록 팔과 분리되는 밝은 깃을 단다.
    if(j>=7){
      const lapel=j===10?'#f6d26d':'#fff2d4'
      sweep(lapel,[[-.2,.918,-.05],[-.124,.968,-.067],[0,.968,-.093],[.124,.968,-.067],[.2,.918,-.05]],
        .028,.025,[0,0,1],false,11,6)
    }
    if(!turnHead)face(d)
  })
  if(turnHead){
    const head=sculpt('하객의 얼굴',face)
    head.geometry.translate(0,-1.036,0)
    const breadth=[.98,.942,1.044,.915,1.068,.98,1.03,.96,1.012,.99,1.037][j%11]
    head.scale.set(breadth,1.07-.75*(breadth-.91),.984)
    at(person,head,0,1.036+.015*cos(j*3.7),0)
  }
  return person
}

function extraTable(){
  const g=new T.Group()
  const form=sculpt('보조 원탁',({shell,grid,oval})=>{
    grid(100,5,(u,v,j)=>{
      const a=turn*u,r=1.041+.032*(1-v)*sin(26*a)
      return [vec(sin(a)*r,.087+.668*v,cos(a)*r),j===1?brass:ivory]
    })
    shell(j=>j===1?brass:'#fff9ec',[[.755,1.041,1.041],[.77,1.018,1.018],[.77,.003,.003]],75)
    for(let i=0;i<6;i++){
      const a=i*turn/6,x=1.344*sin(a),z=1.344*cos(a)
      shell(j=>j===1?brass:teal,[[.376,.226,.226,z,x],[.408,.242,.242,z,x],[.442,.236,.236,z,x],[.442,.002,.002,z,x]],16)
      for(const s of [-1,1])shell(brass,[[.009,.018,.018,z,x+s*.137],[.379,.022,.022,z,x+s*.137]],7)
      oval(teal,x+.148*sin(a),.678,z+.148*cos(a),.164,.201,.143,0,10,6)
    }
  })
  g.add(form)
  for(let i=0;i<6;i++){
    const a=i*turn/6
    place(g,'plate',[.792*sin(a),.77,.792*cos(a)])
    place(g,'napkin',[.792*sin(a),.783,.792*cos(a)],a)
  }
  return g
}

function seatedGuest(show,key,index,position,yaw,t,incoming=0){
  const guest=show(key,()=>partyPerson(index,true),position,yaw,.964)
  const face=guest.getObjectByName('하객의 얼굴')
  const turnToNeighbor=.5+.5*sin(t*.927+index*1.73)
  const look=index%2?1:-1
  face.rotation.set(.086+.043*sin(t*1.76+index)-.13*incoming-.088*turnToNeighbor,
    look*(.078+.482*turnToNeighbor)+.18*incoming,.042*sin(t*.94+index),'YXZ')
  return guest
}

// 손님에게서 받은 일행 표. 카메라가 바뀌어도 우측 아래에서 집은 표가 포인터를 따라간다.
function partySlip(split=false,five=false){
  const root=new T.Group()
  box(root,navy,0,0,-.01,.638,.411,.024).castShadow=false
  box(root,'#e3b664',0,0,.005,.624,.392,.017).castShadow=false
  const paper=decal((g,w,h)=>{
    g.fillStyle='#fffae8';g.fillRect(0,0,w,h)
    g.fillStyle=wine;g.fillRect(0,0,w*.231,h)
    g.fillStyle='#cbb393';g.fillRect(w*.242,0,4,h)
    g.lineWidth=9;g.lineCap='round';g.strokeStyle='#ffeeaa'
    g.beginPath();g.moveTo(109,171);g.lineTo(43,102);g.lineTo(43,163);g.moveTo(43,102);g.lineTo(103,102);g.stroke()
    if(split){
      words(g,'5명',w*.47,h*.488,h*.413,navy,w*.432)
      g.fillStyle=teal;g.fillRect(w*.704,0,w*.296,h)
      words(g,'＋',w*.85,h*.258,h*.303,'#ffe3b3',w*.252)
      words(g,'2명',w*.85,h*.623,h*.286,'#fff9ed',w*.282)
    }else words(g,five?'5명':'7명',w*.623,h*.503,h*.54,navy,w*.61)
    g.strokeStyle='#c0a17a';g.setLineDash([13,9]);g.lineWidth=4
    g.beginPath();g.moveTo(w*.292,h*.873);g.lineTo(w*.938,h*.873);g.stroke()
  },610,375)
  plane(root,paper,0,0,.018,.601,.369)
  return root
}
function placeParty(f,destination,p){
  const {camera,show,aspect,drag,move,sources}=f
  const depth=.635/(2*Math.tan(camera.fov*PI/360)*Math.min(aspect,1.17)*.213)
  const start=vec(0,0,-depth).applyMatrix4(camera.matrixWorld)
  const z=start.clone().project(camera).z
  start.set(.688,-.57,z).unproject(camera)
  if(!p)sources.push({id:'seat',x:start.x,y:start.y,z:start.z,reach:[.117*Math.min(1,1.17/aspect),.085*Math.min(aspect,1.17)]})
  const origin=start.toArray()
  const point=drag?.id==='seat'&&!move?dragged(camera,origin,drag):move?.id==='seat'&&move.drop?
    travel(dragged(camera,origin,move.drop),destination,p,.13):travel(origin,destination,p,.349)
  // 두 명은 가운데에 앉았으므로 집은 표에는 옆 탁자로 갈 인원만 남는다.
  const moving=drag?.id==='seat'||move?.id==='seat'
  const key=f.a.split?(moving?'party-five':'party-pair'):'party-slip'
  const tag=show(key,()=>partySlip(f.a.split&&!moving,f.a.split&&moving),point)
  tag.quaternion.copy(camera.quaternion)
  tag.rotateZ(-.079*(1-p))
  tag.scale.setScalar((drag?.id==='seat'?1.12:1)*(1-ease(p,.612,1)))
}

function heldRibbon(){
  return sculpt('다음 일행의 예약 띠',({shell,oval,sweep})=>{
    shell(i=>i===1?'#f8d588':'#946134',[[.001,.208,.203],[.003,.219,.21],[.012,.206,.198],[.012,.003,.003]],21)
    for(const s of [-1,1]){
      sweep(wine,[[0,.028,0],[s*.095,.051,.04],[s*.128,.049,-.038],[0,.028,0]],
        .038,.018,[0,1,0],false,8,5)
      sweep(wine,[[0,.028,0],[s*.041,.025,-.07],[s*.102,.02,-.143]],.023,.005,[0,1,0],false,5,4)
    }
    oval('#fff1c2',0,.052,0,.032,.023,.034,0,8,5)
  })
}
function seating(f){
  const {a,aspect,step,show,spot,viewpoint,draw,actor,table,t,carry}=f
  const relay=a.id==='relay',mobile=aspect<.98,q=relay?1:step('request')
  const seat=relay?step('take'):step('seat')
  const compact=!relay&&aspect<1.38
  const layout=compact?sideTables.compact:sideTables.hall
  const room=relay?null:a.targets[a.split?1:0]
  const nodes=[[-layout.x,.91,layout.z],[layout.x,.91,layout.z],[0,.94,0],[0,.83,4.359]]
  table()
  let high,aim,span
  if(compact){
    high=[0,9.782,1.167];aim=[0,.57,-1.671];span=8.899
  }else if(mobile){
    const center=relay?1.267:-.929
    high=[3.79,15.264,center];aim=[.192,.598,center];span=relay?10.7:8.341
  }else{
    high=[0,relay?12.474:10.955,relay?6.13:4.008]
    aim=[0,.328,relay?1.208:-.766];span=relay?13.659:12.85
  }
  // 안내를 마치면 선택 표시를 거두고 실제로 자리를 잡은 손님 쪽으로 간다.
  const seated=!relay&&f.done('seat')?(f.reduced?1:ease(f.age,.14,.91)):0
  if(seated){
    const [tx,,tz]=nodes[room.position]
    const x=a.split?tx/2:tx,z=a.split?tz/2:tz
    // 세로 화면에서는 두 탁자를 같은 세로축에 놓는다. 한 탁자가 배정되면 하객의 높이로 내려간다.
    const narrow=ease(1.11-aspect,0,.39)
    const eye=a.split?[x-Math.sign(x)*mix(.662,2.16,narrow),6.788,z+mix(5.046,3.98,narrow)]:
      [x-.745*Math.sign(x),3.684,z+3.524]
    const center=a.split?[x,.771,z+(compact?.579:.652)]:[x,.964,z+.168]
    const lens=a.split?(compact?49.36:43.26):44.94
    const finishWidth=a.split?mix(layout.x+4.79,4.95,narrow):3.832
    viewpoint(travel(high,eye,seated),travel(aim,center,seated),
      mix(compact?50.9:33.9,lens,seated),mix(span,finishWidth,seated),compact?.052*(1-seated):0)
  }else{
    viewpoint(travel([0,1.57,5.34],high,q,1.067),travel([0,1.251,2.823],aim,q),
      mix(31,relay?45.9:compact?50.9:33.9,q),mix(1.963,span,q),compact?.052*q:0)
  }
  draw(compact?'compact':'hall',true,15,[],q<.1?'greet':'')
  if(relay){
    show('fourth',extraTable,[0,0,4.359])
    nodes.forEach((n,j)=>spot('t'+(j+1),n))
    const end=nodes[a.need-1].slice()
    end[1]=.819;end[2]+=.52
    const p=carry('take',[2.354,1.104,1.769],end,1.764)
    if(seat||f.selected){
      show('relayCard',()=>card('수저 인계','홀 담당자',teal),p,0,1.533).rotation.x=-1.283
      show('relayFork','fork',[p[0]-.513,p[1]+.071,p[2]],0,1.371)
    }
    actor('lead',2.354,1.769,.473,t,{smile:.784,walk:.38*sin(PI*seat),left:[-.117,1.084,.225],right:[.137,1.041,.227]})
    return
  }
  show('bag','purse',radial(a.bag,1.64,.444),angle(a.bag),1.123)
  preserve(f,1,1)
  if(q<1){
    const answering=ease(q,0,.39),waiting=!!f.g.lastIssue
    actor(2,.361,2.71,-.61,t,{smile:waiting?.151:.438+.491*answering,talk:.643+.148*answering,
      pitch:.036+.121*sin(PI*q),yaw:-.282+.057*sin(t*1.283),
      gaze:-.61+.19*answering,gazeY:.084,concern:waiting?.74:0,blinkOffset:1.628,elbow:.304,curl:.33,
      right:[.213-.061*answering,1.091+.043*sin(t*2.313),.247],left:[-.176,.984+.026*answering,.208+.099*answering]})
    actor('hero',-.39,2.744,.781,t+.34,{smile:waiting?.368:.738,pitch:.049+.104*sin(PI*q),
      gaze:.71-.11*answering,gazeY:.043,concern:waiting?.48:0,blinkOffset:.43,elbow:.333,curl:.22,
      talk:.56*sin(PI*q),yaw:.229,left:[-.174,1.083,.251],
      right:[.15,.991+.019*sin(t*1.788)+.069*answering,.358-.057*answering]})
    if(a.questions){
      if(q<.47)show('welcomeDesk',welcomeCounter,[0,-ease(q,0,.47),3.136])
      const options=a.targets.filter(item=>item.question)
      for(const [i,option] of options.entries()){
        const word=option.id==='request'?'묻기':option.id==='divide'?'나누기':'가방'
        spot(option.id,[(i-1)*.527,.75,3.299],word)
      }
    }else spot('request',[.362,1.028,2.792])
  }else{
    // 좌석 번호와 화면 위치, 음성 단서는 같은 배치를 사용한다.
    const places=a.targets.slice(0,3).sort((a,b)=>a.position-b.position)
    let guest=7
    for(const place of places.slice(0,2)){
      const [x,,z]=nodes[place.position]
      for(const index of place.taken){
        const u=angle(index)+PI/8
        seatedGuest(show,'occupied'+guest,guest,[x+1.508*sin(u),.003,z+1.508*cos(u)],u+PI,t)
        guest++
      }
    }
    if(a.split&&seat<1){
      const note=show('seated-pair',()=>{
        const token=new T.Group()
        plaque(token,'2명 ✓',0,0,0,.746,.41,teal)
        return token
      },[0,1.538,0],0,1.216*(1-ease(seat,.313,1)))
      note.quaternion.copy(f.camera.quaternion)
    }
    // 다음 일행이 쓸 일곱 의자는 금색 띠를 두르고 앞서 온 손님의 의자는 그대로 둔다.
    if(a.split){
      const booked=a.targets[0],[x,,z]=nodes[booked.position]
      for(let j=0;j<8;j++){
        if(booked.taken.includes(j))continue
        const u=angle(j)+PI/8
        show('hold-'+j,heldRibbon,[x+1.508*sin(u),.429,z+1.508*cos(u)],u)
      }
    }
    // 윗줄 의자도 셀 수 있게 두 이름표는 원탁 위에, 가운데 표시는 예약 카드 밖에 둔다.
    for(let j=0;j<3;j++){
      const id=places[j].id,[x,,z]=nodes[j]
      const reserved=places[j].reserved
      const facing=reserved?cos(angle(places[j].taken[0])+PI/8):1
      const clear=Math.abs(facing)<.5?.839*Math.sign(facing):0
      spot(id,j===2?[a.bag===0?-2.341:x,.522,2.35]:[x,.793,z+.17-clear],reserved?places[j].label+' 예약':'')
      f.zones.push({id,x,y:.783,z,surface:[1.04,1.04]})
      if(f.drag?.dest===id){
        const halo=show('party-halo',guideRing,[x,.812,z])
        const radius=j===2?1.227:1.122
        halo.scale.set(radius,1,radius)
      }
    }
    const dest=nodes[room.position]
    const vacant=[0,1,2,3,4,5,6,7].filter(i=>!room.taken.includes(i))
    if(seat<1)placeParty(f,dest,seat)
    for(let j=0;j<7;j++){
      const central=a.split&&j>=5
      const p=central?1:ease(seat,j*.051,.7+j*.05)
      if(p<=0)continue
      const x=central?0:dest[0],r=central?1.64:1.508
      const u=central?angle(a.pair[j-5]):angle(vacant[j])+PI/8
      const settle=1-p
      const point=[x+(r+.473*settle)*sin(u),.003+.21*settle,(central?0:layout.z)+(r+.473*settle)*cos(u)]
      seatedGuest(show,'arrival'+j,j,point,u+PI+.298*settle,t,sin(PI*p))
    }
  }
}

// 손님과 시선을 맞추는 응대 자리. 얇은 대리석 위에는 현재 쓰는 좌석 수첩만 펼쳐 둔다.
function welcomeCounter(){
  const h=.913,g=stationBench(1.84,h,.365)
  const book=at(g,new T.Group(),-.106,h,.013)
  book.rotation.y=.143
  box(book,wine,0,.009,0,.439,.018,.259)
  for(const s of [-1,1]){
    box(book,ivory,s*.103,.023,0,.202,.012,.237)
    box(book,'#fff8ed',s*.103,.031,0,.197,.006,.228)
    for(let i=0;i<5;i++)box(book,'#b29a88',s*.103,.0342,-.064+.034*i,.163,.0006,.002)
  }
  box(book,teal,-.171,.035,.027,.018,.003,.226)
  box(book,brass,.17,.04,.022,.014,.012,.178).rotation.y=-.19
  box(book,navy,.183,.04,-.044,.015,.013,.059).rotation.y=-.19
  return g
}

function stationBench(width,height,depth){
  const g=new T.Group(),h=height-.061
  box(g,'#815241',0,h/2,0,width-.052,h,depth-.052)
  box(g,teal,0,h/2,(depth-.042)/2,width-.091,h-.063,.019)
  for(const s of [-1,1])box(g,brass,s*(width*.5-.073),h/2,depth/2-.011,.013,h-.084,.017)
  for(const y of [.062,h-.062])box(g,brass,0,y,depth/2-.011,width-.132,.016,.016)
  box(g,brass,0,h+.013,0,width,.026,depth)
  box(g,'#efcd9d',0,h+.043,0,width+.008,.036,depth+.009)
  return g
}
function spill(){
  const g=new T.Group()
  const material=new T.MeshPhongMaterial({color:'#72b9d3',transparent:true,opacity:.772,specular:'#fff7db',shininess:36})
  const sheet=new T.Shape()
  for(let i=0;i<=120;i++){
    const a=i*turn/120,r=.88+.079*cos(a*7)+.091*sin(a*4)
    const x=.542*r*sin(a),y=.348*r*cos(a)
    if(i)sheet.lineTo(x,y)
    else sheet.moveTo(x,y)
  }
  const pool=mesh(g,new T.ShapeGeometry(sheet),material,0,0,0)
  pool.rotation.x=-PI/2
  g.add(sculpt('물방울과 반사광',({oval,sweep})=>{
    for(let j=0;j<11;j++){
      const a=2.4*j
      oval('#8ac6d8',.534*sin(a),.004,.358*cos(a),.024+.011*sin(j),.006,.019,0,8,5)
    }
    for(const s of [-1,1])sweep('#e7feff',[[.104*s,.006,.218*s],[.243*s,.006,.177*s],[.322*s,.006,.117*s]],.011,.0038,[0,1,0],true,8,6)
  }))
  return g
}
function mop(){
  const g=new T.Group()
  g.add(sculpt('넓은 극세사 밀대',({shell,oval})=>{
    for(let i=0;i<13;i++)oval('#d5f3eb',(i-6)*.024,.018,0,.024,.018,.068,.031,7,4)
    shell(teal,[[.029,.162,.067],[.053,.147,.053],[.054,.002,.002]])
  }))
  at(g,sculpt('밀대 손잡이',({sweep})=>{
    sweep('#e9ead6',[[0,0,0],[0,1.017,0]],.015,.015,[1,0,0],false,1,8)
    sweep(teal,[[0,.916,0],[0,1.082,0]],.022,.022,[1,0,0],false,1,8)
  }),0,.047,0)
  return g
}

function safety({t,draw,viewpoint,table,actor,show,step,spot,sources}){
  draw('service');table()
  const laid=step('tray'),blocked=step('barrier'),swept=step('clean'),dry=step('open')
  viewpoint([.013,2.294,6.253],[0,.791,3.262],42.176,3.513)
  const home=[-1.033,.766,3.379],from=[-.413,1.008,3.219]
  show('safeCart',()=>stationBench(.951,.766,.597),[home[0],0,home[2]])
  const dish=show('loadedTray',()=>tray(true),travel(from,home,laid,.106),0,.934)
  const x=-.415-.611*laid+.32*swept,z=2.81+.105*laid
  const hand=side=>travel([side*.388,dish.position.y-.014,dish.position.z-z],[side*.156,.968,.172],ease(laid,.82,1))
  actor('hero',x,z,0,t,{smile:.17+.61*dry,walk:.324*sin(PI*laid),pitch:.29-.23*dry,yaw:.536*laid,
    left:hand(-1),right:hand(1)})
  const barrier=blocked*(1-dry)
  const sign=travel([1.177,.006,3.336],[.759,.006,3.769],barrier,.176)
  show('caution','caution',sign,-.48+.328*barrier,.994)
  if(swept<1)show('spill',spill,[.127,.008,3.561],.167,1-swept)
  const wipe=sin(PI*swept),raising=sin(PI*barrier)
  const leadX=.648-.31*wipe+.13*raising,leadZ=2.949+.072*wipe+.205*raising
  const holding=ease(barrier,.005,.19)*(1-ease(barrier,.79,.994))
  const right=travel([.205,1.034,.231],[sign[0]-leadX,sign[1]+.615,sign[2]-leadZ],holding)
  const lead=actor('lead',leadX,leadZ,0,t+.719,{smile:.32+.43*dry,pitch:.204+.14*wipe,
    right,left:[-.196+.104*wipe,.981+.099*wipe,.231+.103*wipe]})
  if(swept>0&&swept<1){
    const mopX=.124+.326*sin(PI*3*swept)
    const head=show('mop',mop,[mopX,.003,3.554+.19*cos(PI*2*swept)])
    const handle=head.children[1]
    const grip=head.worldToLocal(lead.handL.getWorldPosition(vec())).sub(handle.position)
    handle.scale.y=grip.length()
    handle.quaternion.setFromUnitVectors(vec(0,1,0),grip.normalize())
  }
  if(laid<1){
    const p=dish.position
    sources.push({id:'tray',x:p.x,y:p.y+.041,z:p.z,reach:[.099,.045]})
    spot('tray',[-.828,1.148,3.087])
  }
  if(blocked<1)spot('barrier',[1.087,.709,3.381])
  if(swept<1)spot('clean',[-.142,.038,3.516])
  if(dry<1)spot('open',[.283,.031,4.136])
}

function weight({a,draw,table,viewpoint,actor,t,step,show,spot,sources}){
  draw('service');table()
  viewpoint([.07,1.635,5.207],[0,1.14,2.98],36.8,2.328)
  const down=step('tray'),share=step('share')
  const lift=ease(share,.277,.964),take=ease(share,0,.277)
  const trayPos=travel([-.457,1.013,3.214],[-.186,.773,3.231],down,.039)
  trayPos[0]+=.004*sin(t*19)*(1-down)
  show('support',()=>{
    const g=stationBench(1.758,.773,.563)
    plaque(g,'식기 받침',0,.61,.287,.547,.148)
    return g
  },[0,0,3.232])
  show('weightTray','tray',trayPos)
  for(const s of [-1,1]){
    const x=s<0?mix(-.457,-.354,down)-.135*lift:.422-.134*down+.161*lift
    const z=2.848
    const stack=travel([trayPos[0]+s*.184,trayPos[1]+.012,trayPos[2]],[x,1.026,3.19],lift,.098)
    show('bundle'+s,'stack',stack)
    if(s===1&&a.strokes?.share&&down===1&&share<1)
      sources.push({id:'share',x:stack[0],y:stack[1]+.045,z:stack[2],reach:[.068,.056]})
    const grip=side=>{
      const rest=[side*.205,.967,.204]
      const load=s<0?travel([trayPos[0]+side*.446-x,trayPos[1]+.002,trayPos[2]-z],rest,ease(down,.797,1)):rest
      return travel(load,[stack[0]+side*.149-x,stack[1]+.017,stack[2]-z],take)
    }
    actor(s<0?'hero':'lead',x,z,0,t+s*.58,{smile:(s<0?.166:.511)+.315*share,
      pitch:.215-.14*lift+.11*sin(PI*share),yaw:-s*(.14+.332*lift),talk:s>0?.593*down*(1-lift):.34*lift,
      gaze:-s*.77*lift,gazeY:-.6+.68*lift,blinkOffset:.681*s,left:grip(-1),right:grip(1)})
  }
  if(down<1){
    sources.push({id:'tray',x:trayPos[0],y:trayPos[1]+.042,z:trayPos[2],reach:[.154,.057]})
    spot('tray',trayPos)
  }
  if(share<1)spot('share',[.421,.813,3.422])
}

// 시계 방향의 원탁, 음료·식기 보충대와 퇴식대는 실제 물건을 잡는 접점이 서로 다르다.
function pitcher(){
  return sculpt('물 보충용 스테인리스 피처',({shell,sweep,oval})=>{
    shell(j=>['#335560','#bbd2cc','#76b4b7','#3e7d86','#b2dbd6','#fefcec','#3b7d84','#234e5e','#1d4654'][j],[
      [0,.001,.001],[0,.118,.118],[.021,.119,.119],[.067,.119,.119],[.262,.092,.092],[.28,.109,.109],[.297,.103,.103],[.278,.087,.087],[.081,.074,.074]],34)
    sweep('#567784',[[.087,.241,0],[.177,.241,0],[.192,.164,0],[.17,.078,0],[.098,.066,0]],.019,.017,[0,0,1],false,14,8)
    oval('#d2f4f4',0,.157,.11,.031,.047,.011,0,12,7)
  })
}
function pan(){
  const group=new T.Group()
  box(group,'#66828a',0,.068,0,.445,.11,.301)
  box(group,'#d4deda',0,.12,0,.462,.024,.321)
  box(group,'#4e696e',0,.133,0,.414,.006,.275)
  for(const side of [-1,1])box(group,brass,.253*side,.117,0,.057,.022,.156)
  return group
}
function pantry(){
  const counter=stationBench(2.87,.758,.647)
  for(const j of [-1,0,1]){
    box(counter,navy,j*.91,.771,0,.743,.026,.553)
    box(counter,'#c89c57',j*.91,.788,0,.676,.012,.477)
    box(counter,'#254e53',j*.91,.795,0,.655,.008,.451)
  }
  return counter
}
function handoff(f,object,id,side,contact,grasp){
  if(f.done(id)||f.reduced&&f.move)return
  if((f.drag?.id||f.move?.id||f.selected)!==id)return
  const point=vec(...contact).multiply(object.scale).applyQuaternion(object.quaternion).add(object.position)
  const taken=f.move?1-ease(f.move.f,.62,.964):1
  handling(f.show,grasp,point.toArray(),side,taken)
}
function requests(f){
  const {a,t,step,carry,actor,show,spot,viewpoint,draw}=f
  draw('service')
  const end=a.id==='back'
  if(end){
    // 홀을 다시 차리는 사람과 남은 음식을 확인하는 사람에게 원탁에서 바로 인계한다.
    viewpoint([.211,2.385,3.205],[0,.878,-.041],37.41,3.464)
    for(const [n,role] of ['lead','wash','kitchen'].entries()){
      const x=(n-1)*1.344,z=n===1?-1.792:-.877
      const p=step(n===0?'table':n===1?'':'food')
      actor(role,x,z,(1-n)*.777,t+n,{smile:.63+.28*p,pitch:.186+.095*sin(PI*p),right:[.201,.93+.135*p,.231+.128*p]})
      spot(['floor','wash','kitchen'][n],[x*.866,.991,z+.124])
    }
    for(const item of a.items){
      const food=item.id==='food',p=step(item.id),s=food?1:-1
      const start=[(a.layout[food?0:1]-.12)*.417,.779,.769]
      const toward=[s*.957,.821,-.535]
      const o=show('return-'+item.id,food?'full':folded,carry(item.id,start,toward,.301),.091*s,food?1.24:.351)
      handoff(f,o,item.id,s,food?[s*.111,.024,.059]:[s*.218,.17,.214],food?'plate':'napkin')
      if(p===1)o.rotation.x=.045
    }
    return
  }
  viewpoint([.119,2.073,5.639],[0,1.033,3.105],36.2,3.37)
  show('supply-counter',pantry,[0,0,3.094])
  show('cart-load',()=>stationBench(2.053,.676,.512),[0,0,3.883])
  for(const [j,role] of ['lead','wash','kitchen'].entries()){
    const x=(j-1)*.91,key=['floor','wash','kitchen'][j]
    const item=a.items.find(k=>k.to===key),id=item.id,p=step(id)
    const reach=sin(PI*p),lift=ease(p,.41,.745)
    actor(role,x,2.579,-.126*(j-1),t+.39*j,{smile:.43+.48*p,yaw:.12*(1-j),
      pitch:.136+.218*reach,talk:.61*reach,
      left:[-.173,1.077-.165*lift,.357+.074*reach],right:[.173,1.077-.165*lift,.357+.074*reach]})
    spot(key,[x,1.058,2.947])
    const startX=a.layout[j]*.679
    const from=[startX,.68,3.882],to=[x,.804,3.102]
    const obj=show('supply-'+id,[pitcher,'stack',pan][j],carry(id,from,to,.281),-.125+.125*p,j===1?1.241:1)
    if(j===0&&startX<0)obj.scale.x*=-1
    handoff(f,obj,id,startX<0?-1:1,[[.179,.127,.001],[.106,.071,.063],[.232,.095,.02]][j],j===0?'glass':'plate')
    if(j===2&&p>.74)show('hotFood','full',[x,.937,3.102],0,.82*ease(p,.74,1))
    if(j===0&&p>.71)show('pour',()=>sculpt('물빛',({oval})=>oval('#7dd8de',0,0,0,.086,.008,.086)),[x,.804+.287*ease(p,.71,1),3.102])
  }
}

function brokenCup(){
  const g=new T.Group()
  box(g,'#9d4b43',0,.026,0,.329,.052,.278)
  box(g,'#e9b270',0,.055,0,.301,.017,.25)
  g.add(sculpt('이 빠진 잔과 보호 받침',({grid,shell,sweep})=>{
    shell('#8fbbc3',[[.067,.085,.085],[.078,.087,.087],[.079,.004,.004]])
    grid(48,5,(u,t,j)=>{
      const a=(u-.5)*turn,r=.086+.019*t
      const nick=.051*Math.max(0,1-Math.abs(a-.214)*2.6)
      return [vec(sin(a)*r,.074+t*(.221-nick),cos(a)*r),j===5?'#fffde8':j===4?'#abc9cd':'#d7ebee']
    })
    sweep('#625059',[[.023,.244,.102],[.01,.205,.098],[.022,.191,.096],[-.01,.145,.09]],.004,.003,[0,0,1],true,9,5)
    sweep(wine,[[-.127,.065,.141],[.127,.065,.141]],.009,.007,[0,0,1],false,1,5)
  }))
  return g
}
function sorting(f){
  const {a,t,step,show,spot,carry,viewpoint,draw,actor}=f
  draw('service')
  viewpoint([.113,3.105,5.323],[0,.962,3.451],38.23,3.075)
  const ids=['wash','repair','desk'],items=['used','bad','lost']
  const labels=['식기 수거함','보호 받침','보관 봉투'],c=[teal,wine,navy]
  show('returns',()=>{
    const g=stationBench(2.684,.754,.586)
    for(let i=0;i<3;i++){
      const x=(i-1)*.821
      box(g,c[i],x,.799,0,.708,.087,.482)
      box(g,'#f2d6ac',x,.844,0,.633,.009,.418)
      box(g,brass,x,1.023,-.219,.047,.506,.046)
      plaque(g,labels[i],x,1.245,-.179,.682,.196,c[i])
    }
    return g
  },[0,0,3.063])
  show('sortingCart',()=>{
    const g=stationBench(1.768,.701,.506)
    box(g,navy,0,.709,0,1.704,.016,.458)
    plaque(g,'마감 확인',0,.46,.262,.679,.172)
    return g
  },[0,0,3.916])
  actor('wash',-.731,2.558,.229,t+.12,{smile:.49+.4*step('used'),pitch:.106,talk:.313})
  actor('lead',.726,2.513,-.312,t,{smile:.631,pitch:.162,yaw:-.163,talk:.51*step('lost')})
  for(let i=0;i<3;i++){
    const x=(i-1)*.821,item=items[i],p=step(item)
    spot(ids[i],[x,.862,3.098])
    const from=[a.layout[i]*.566,.717,3.919],dest=[x,.849,3.089]
    const obj=show('sort'+item,['used',brokenCup,'purse'][i],carry(item,from,dest,.264),.044*sin(PI*p),i===1?1:1.193)
    if(item==='used')obj.rotation.z=-.04*sin(PI*p)
    const side=from[0]<0?-1:1
    handoff(f,obj,item,side,[[side*.113,.019,.071],[side*.142,.036,.098],[.065,.235,.046]][i],item==='lost'?'napkin':'plate')
  }
}

function ledger(){
  const g=new T.Group()
  box(g,navy,0,0,0,.602,.708,.06)
  box(g,'#f6e5c6',0,-.013,.035,.547,.625,.018)
  plaque(g,'마감 인계',0,.22,.05,.498,.116)
  box(g,brass,0,.351,.058,.264,.044,.051)
  for(let i=0;i<3;i++){
    const y=.094-.13*i
    box(g,teal,-.182,y,.052,.058,.058,.018)
    box(g,brass,.062,y,.053,.294,.016,.014)
  }
  return g
}
function timeClock(hours){
  const g=new T.Group()
  box(g,brass,0,0,0,.562,.676,.218)
  box(g,teal,0,0,.108,.529,.647,.028)
  plaque(g,'근무 기록',0,-.212,.127,.442,.116,navy)
  const dial=decal(ctx=>{
    ctx.fillStyle='#fff6dc';ctx.beginPath();ctx.arc(160,160,149,0,turn);ctx.fill()
    ctx.strokeStyle='#d2994f';ctx.lineWidth=12;ctx.stroke()
    for(let k=0;k<12;k++)words(ctx,String(k+1),160+111*sin((k+1)*turn/12),160-111*cos((k+1)*turn/12),33,navy)
    const end=hours?.finish||930
    for(const [len,angle,width] of [[61,end*turn/720,15],[86,end*turn/60,9]]){
      ctx.lineCap='round';ctx.strokeStyle='#583642';ctx.lineWidth=width
      ctx.beginPath();ctx.moveTo(160,160);ctx.lineTo(160+len*sin(angle),160-len*cos(angle));ctx.stroke()
    }
  },320,320)
  plane(g,dial,0,.072,.13,.442,.442)
  return g
}
function locker(){
  const g=new T.Group()
  box(g,navy,0,.918,-.113,.742,1.836,.085)
  for(const s of [-1,1]){
    box(g,brass,.359*s,.914,0,.053,1.828,.466)
    box(g,'#386361',.336*s,.911,.06,.034,1.819,.312)
  }
  for(const y of [.037,.717,1.014,1.814])box(g,brass,0,y,.042,.745,.054,.427)
  const camera=group(g,0,1.167,.086)
  box(camera,brass,0,0,0,.376,.232,.179)
  box(camera,'#4d3c35',0,-.009,.035,.389,.145,.134)
  box(camera,navy,.069,.137,0,.094,.055,.078)
  camera.add(sculpt('퇴근길 필름 카메라',({oval,sweep})=>{
    oval('#575d62',-.052,.006,.119,.099,.097,.033)
    oval('#151e2d',-.052,.006,.144,.086,.085,.024)
    oval('#5491a2',-.052,.006,.164,.058,.061,.009)
    oval('#c4f4eb',-.021,.041,.171,.019,.016,.009)
    sweep('#a1613b',[[-.169,.02,.076],[-.229,.173,.003],[0,.318,-.041],[.231,.19,.012],[.17,.03,.076]],.014,.011)
  }))
  place(g,'purse',[0,.751,.088],-.109,.697)
  for(const s of [-1,1])box(g,s===1?ivory:wine,0,.252+.089*s,.075,.461,.163,.222)
  return g
}

function last({a,g:job,actor,t,show,viewpoint,draw,step,spot,sources}){
  draw('service')
  viewpoint([.119,1.592,5.996],[0,1.014,3.16],38.6,3.092)
  const confirmed=step('confirm'),clock=step('time'),open=step('locker')
  if(a.clock&&confirmed===1&&clock<1){
    draw('setting')
    viewpoint([.036,1.922,1.786],[0,.808,.901],39,1.302)
    const day=job.free?'오늘':edition.days[job.day]
    show(cardKey(a.clock,day),()=>timecard(a.clock,6,day),[0,.793,.755])
    a.targets.forEach(({id},i)=>spot(id,[(i-1)*.368,.776,1.094]))
    return
  }
  const offset=.422*clock
  show('staffBench',()=>stationBench(1.474,.712,.493),[-.452-offset,0,3.337])
  show('ledger',ledger,[-.777-offset,1.039,3.331],.078,.889)
  if(confirmed>0)for(let i=0;i<3;i++){
    const p=ease(confirmed,.239*i,.51+.239*i)
    if(p)show('tick'+i,()=>sculpt('확인 표시',({sweep})=>sweep('#9ce6bc',[[-.033,0,.003],[-.005,-.026,.003],[.04,.034,.003]],.01,.007,[0,0,1],false,5,5)),
      [-.935-offset,1.123-i*.1156,3.414],0,p)
  }
  show('clock'+a.clock?.finish,()=>timeClock(a.clock),[-.079-offset,1.068,3.31])
  show('clockCard'+a.clock?.summary,()=>card(a.clock?.time||'10:00 – 15:30','휴게 '+(a.clock?.rest||30)+'분',wine),[-.076-offset,1.256+.239*(1-clock),3.318],0,.624)
  if(clock>.5)show('timeOk',()=>card('기록 일치','확인 완료',teal),[-.059-offset,.866,3.468],0,.584*ease(clock,.5,1))
  show('locker',locker,[.769,0,3.133])
  const door=show('lockerDoor',()=>{
    const g=new T.Group()
    box(g,teal,-.369,.915,0,.741,1.826,.042)
    box(g,'#448278',-.369,.913,.03,.694,1.773,.031)
    for(let i=0;i<3;i++)box(g,navy,-.369,1.687-.061*i,.359*.14,.353,.022,.012)
    plaque(g,'한서윤',-.369,1.319,.055,.416,.158,wine)
    box(g,brass,-.624,.899,.093,.041,.208,.068)
    return g
  },[1.139,0,3.376],open*1.522)
  const handle=vec(-.624,.899,.093).applyQuaternion(door.quaternion).add(door.position)
  const reaching=clock*(1-ease(open,.106,.59))
  const workerX=-.548+.601*clock+.138*open,workerZ=2.831+.251*clock+.472*open
  const yaw=.293+.519*clock
  const tip=handle.clone().sub(vec(workerX,0,workerZ)).applyAxisAngle(vec(0,1,0),-yaw)
  const right=travel([.186+.064*clock-.121*open,1.057-.102*clock+.159*open,.314],tip.toArray(),reaching)
  actor('hero',workerX,workerZ,yaw,t,{smile:.55+.334*open,yaw:.237*open,pitch:.146+.208*reaching,
    left:travel([-.238,1.127,.368],[-.216,.944,.133],clock),right,curl:.53+.204*reaching})
  if(clock===1&&open<1)sources.push({id:'locker',x:handle.x,y:handle.y,z:handle.z,reach:[.067,.082]})
  if(confirmed<1)spot('confirm',[-.745,.989,3.39])
  else if(clock<1)spot('time',[-.064,.983,3.468])
  else if(open<1)spot('locker',[.605,.875,3.457])
}

// 드래그하는 물건은 화면의 포인터를 지나도록 같은 깊이의 카메라 평면에 되쏜다.
function dragged(camera,source,drag){
  const p=vec(...source).project(camera)
  return p.set(2*drag.u-1,1-2*drag.v,p.z).unproject(camera).toArray()
}

const actions={signs,ticket:signs,linen:linens,glass,setting:lay,chairs:guestChair,belong:guestChair,
  reserve:guestChair,group:seating,pickup,relay:seating,safety,weight,calls:requests,back:requests,sorting,last}

export function makePlay(scene){
  const updateHall=makeHall(scene),tools=frameTools(scene)
  let previous='',offset=0
  return ({t=0,age=0,aspect,camera,screen='title',g,a,move,selected='',drag=null,light=false,reduced=false,inspect=false})=>{
    tools.clear()
    const spots=[],sources=[],zones=[]
    const closing=screen==='report'||['last','back','sorting'].includes(a?.id)
    const period=closing?'afternoon':g?.free?(g.jobs[0]?.shiftTerms?.start<660&&a?.id==='signs'?'morning':'noon'):
      chapters[(g?.day||0)%chapters.length].period
    const phase=screen==='work'?a?.id:screen
    if(phase!==previous){offset++;previous=phase}
    const draw=(mode,linen=true,corners=15,chairs=[],focus='')=>updateHall({
      t:reduced?offset+corners:t+offset,mode,period,linen,corners,chairs,focus,light
    })
    const viewpoint=(eye,target,fov,span,shift=0,side=0)=>view(camera,aspect,eye,target,fov,span,shift,side)
    const done=id=>!!g?.done.some(row=>row.id===id)
    const step=id=>move?.id===id?(reduced?1:ease(move.f)):done(id)?1:0
    const spot=(id,[x,y,z],mark='')=>spots.push({id,x,y:y+.08,z,mark})
    const table=(except=-1)=>{
      tools.show('tableware'+except,()=>setForEight(except),[0,0,0])
      for(let i=0;i<8;i++){
        if(i===except)continue
        const a=angle(i),c=cos(a),s=sin(a)
        for(const name in footprint){
          const [x,,z]=setting[name]
          settle(tools.contact,name,[x*c+z*s,.7724,-x*s+z*c],a)
        }
      }
    }
    const carry=(id,from,to,rise=.16)=>{
      const p=step(id)
      const start=from.slice()
      if(!done(id)&&['setting','signs','ticket','sorting','calls','back','relay'].includes(a?.id)){
        sources.push({id,x:start[0],y:start[1]+(a.id==='sorting'?.074:.015),z:start[2]})
      }
      if(!done(id)&&(drag?.id===id||selected===id))start[1]+=.031+(reduced?0:.005*sin(t*5))
      if(drag?.id===id&&!move)return dragged(camera,start,drag)
      // 도구를 끈 뒤에는 원래 쟁반으로 순간 이동하지 않고, 손을 뗀 곳에서 살며시 내려놓는다.
      if(move?.id===id&&move.drop)return travel(dragged(camera,start,move.drop),to,p,rise*.19)
      return travel(start,to,p,rise)
    }
    const frame={...tools,t:reduced?0:t,age,aspect,camera,screen,g,a,move,selected,drag,light,reduced,draw,viewpoint,done,step,spot,table,carry,zones,inspect,sources}
    if(screen==='work'&&a&&actions[a.id])actions[a.id](frame)
    else{
      draw('title')
      welcome(frame)
    }
    tools.flush()
    return {spots,sources,zones}
  }
}

