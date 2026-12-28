import * as T from './vendor/three.module.js'
import {box,group,mat,view,ease,mix,decal,plane,words} from './kit.js'
import {batch} from './batch.js'
import {workHands} from './stage10-hands.js'
import {stampGrip} from './stage10-stamp.js'
import {wipingGrip,supplyRail,clothPose,crumbTrail,wipeWave,wipeDepth} from './stage10-clean.js'
import {butter,dark,milk,teal,red,rail,rod,orb,logo,linen,food,shadow,footprint,placard,liquid,writing,thickness,cupBody,cupLid} from './stage10-food.js'

const {PI,sin,cos}=Math
const nickel='#94aeae',slate='#35404e',rim='#273444'
const water=new T.MeshStandardMaterial({color:'#7bd7ee',roughness:.26,opacity:.73,transparent:true,depthWrite:false})

function bubbles(parent,x,y,z,n=12){
  const b=group(parent,x,y,z)
  for(let i=0;i<n;i++)orb(b,i%3===0?'#c2eaf0':milk,.058*sin(3.39*i),Math.abs(.02*cos(i)),.03*cos(4*i),.013+.006*sin(i*1.21))
  return batch(b)
}

function dispenser(root,actors){
  const hands=workHands(root,actors)
  const fixed=group(root)
  rail(fixed,slate,0,.169,-.165,.621,.326,.206,.051)
  rail(fixed,rim,0,.025,0,.654,.042,.543,.037)
  rail(fixed,nickel,0,.049,.072,.595,.011,.344,.023)
  for(let i=-9;i<=9;i++)box(fixed,slate,i*.031,.055,.071,.012,.006,.281)
  rail(fixed,red,0,.433,-.072,.724,.232,.392,.052)
  rail(fixed,milk,0,.488,-.072,.723,.014,.389,.053)
  writing(fixed,'노 을　소 다',-.083,.44,.127,.349,.086)
  logo(fixed,-.293,.442,.128,.079,butter)
  for(const x of [-.23,0,.23]){
    rod(fixed,rim,x,.309,.043,.047,.038,.064)
    rod(fixed,'#d0dbd7',x,.283,.043,.026,.036,.034)
    box(fixed,'#dae7e2',x,.203,-.061,.057,.146,.013)
  }
  for(const s of [-1,1]){
    const x=s*.451
    const glassColors=[teal,red]
    for(let i=0;i<5;i++){
      const iy=.018*i
      rod(fixed,glassColors[Number(s>0)],x,iy+.074,.06,.042,.147,.054)
      rod(fixed,milk,x,iy+.146,.06,.057,.008,.057)
    }
  }
  batch(fixed)
  const cup=group(root,0,.06,.05)
  const vessels=Object.keys(liquid).map(kind=>[kind,cupBody(cup,kind)])
  const lid=cupLid(cup)
  const lever=group(root,.274,.345,.081)
  rod(lever,slate,0,-.042,0,.016,.129)
  rail(lever,red,0,-.099,.019,.136,.041,.082,.018)
  for(const x of [-.041,0,.041])rod(lever,milk,x,-.094,.027,.007,.039)
  batch(lever)
  const soda=rod(cup,liquid.cola,0,.004,0,.067,1,.078,24)
  const stream=rod(cup,liquid.cola,0,.05,0,.011,1,.013,10)
  const foam=bubbles(cup,0,.014,0,20);foam.scale.set(.98,.45,1.16)
  const guides=[-1,1].map(()=>new T.Mesh(new T.TorusGeometry(.079,.0023,5,44),mat('#fefbb4',false)))
  for(const guide of guides){guide.rotation.x=-PI/2;cup.add(guide)}
  const marks=group(cup)
  const post=rail(marks,'#243846',.118,.084,.044,.026,.177,.023,.009)
  const zone=box(marks,'#9df7d7',.118,.097,.059,.017,.043,.006)
  const fill=rail(marks,'#ffdf8c',.118,.1,.067,.049,.008,.013,.003)
  const check=group(marks,.163,.106,.042)
  box(check,mat('#8af3b9',false),.005,.004,0,.052,.011,.014).rotation.z=.89
  box(check,mat('#8af3b9',false),-.018,-.005,0,.025,.011,.014).rotation.z=-.87
  batch(check)
  const level=placard(root,.169,.068)
  level.position.set(.238,.44,.132)
  return (f,progress,t)=>{
    const flavor=f.step.flavor,sealing=!!f.step.lid
    const pct=sealing?.74:f.hit?.ok&&f.assisted?(f.zoneCenter??.74):progress
    for(const [kind,model] of vessels)model.visible=kind===flavor
    marks.visible=!sealing&&!f.assisted
    for(const guide of guides)guide.visible=!sealing&&!f.assisted
    const press=f.held&&!f.hit?1:0
    lid.visible=sealing
    lid.position.set(.037*(1-progress),.167+.094*(1-progress),.041*(1-progress))
    lid.rotation.z=(1-progress)*.17
    cup.position.z=sealing?.196:.05+(f.hit?.ok?.146*ease(f.hit.p):0)
    const grip=[-.095,.14,cup.position.z+.012,.503,.181,.034,.075,.668]
    const close=[.059+.019*sin(PI*progress*2),.276+.102*(1-progress),.269,.703,.184,-.36,.22,.42]
    const pull=[.279,.287-.035*press,.16,.583,-.118,-.27,.028,.776]
    lever.rotation.x=-.12-.215*press
    hands(f.role,grip,sealing?close:pull)
    const height=.004+pct*.148
    // 밀봉에는 목표 수위가 없다. 따르기에서만 눈금을 갱신한다.
    if(marks.visible){
      const ready=f.inZone||f.hit?.ok
      const mid=f.zoneCenter??.74
      for(let i=0;i<guides.length;i++){
        const part=i?f.step.high:f.step.low
        guides[i].position.y=.009+part*.148
        guides[i].scale.setScalar(.883+part*.171)
        guides[i].material=ready?mat('#79ffbb',false):mat('#fff6c0',false)
      }
      check.visible=!!ready
      check.position.y=zone.position.y=.009+mid*.148
      zone.scale.y=(f.step.high-f.step.low)*.148
      zone.material=ready?mat('#71ffc4',false):mat('#86d5b5',false)
      post.material=ready?mat('#15584b'):mat('#243846')
      fill.position.y=.009+pct*.148
      fill.material=ready?mat('#fff5d1',false):mat('#ffbd5f',false)
    }
    soda.material=stream.material=mat(liquid[flavor])
    soda.position.y=.005+height/2;soda.scale.y=height
    stream.visible=!!f.held&&!f.hit&&!sealing
    stream.scale.y=.21-height;stream.position.y=.11+height/2
    foam.position.y=height+.006;foam.rotation.y=.17*t
    foam.visible=pct>.01
    level.userData.show(sealing?'밀봉':f.step.actions[0].label,dark)
    return [0,sealing?.26:.182,sealing?.233:.119]
  }
}

const wipeTop=.027,crumbCount=20
const crumbMaterial=new T.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:.92})
const sauceMaterial=new T.MeshStandardMaterial({color:'#ffffff',roughness:.28})
const wetMaterial=new T.MeshStandardMaterial({
  color:'#5d929b',vertexColors:true,roughness:.38,
  transparent:true,opacity:.34,depthWrite:false
})

function crumbShape(){
  const geo=new T.IcosahedronGeometry(1,1),p=geo.attributes.position
  const color=new Float32Array(p.count*3),v=new T.Vector3()
  for(let i=0;i<p.count;i++){
    v.fromBufferAttribute(p,i)
    const bump=.88+.2*sin(v.x*5.1+v.y*3.7)*cos(v.z*4.3-v.y*2.9)
    color.fill(.98+.16*v.y+.1*sin(v.x*7+v.z*6),i*3,i*3+3)
    p.setXYZ(i,v.x*bump,v.y*bump,v.z*bump)
  }
  geo.setAttribute('color',new T.BufferAttribute(color,3))
  geo.computeVertexNormals()
  return geo
}

function wetTrail(){
  const steps=96,rows=[[-.082,0],[-.05,1],[.05,1],[.082,0]]
  const xyz=[],normal=[],color=[],index=[]
  for(let i=0;i<=steps;i++){
    const p=i/steps
    for(const [offset,alpha] of rows){
      xyz.push(wipeWave(p)*.53,0,wipeDepth(p)+offset)
      normal.push(0,1,0);color.push(1,1,1,alpha)
    }
  }
  for(let i=0;i<steps;i++){
    // 왕복 방향이 바뀌어도 모든 면이 위를 향하게 한다.
    const right=wipeWave((i+1)/steps)>=wipeWave(i/steps)
    for(let r=0;r<3;r++){
      const a=i*4+r,b=a+1,c=a+4,d=c+1
      if(right)index.push(a,b,c,b,d,c)
      else index.push(a,c,b,b,c,d)
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  geo.setAttribute('normal',new T.Float32BufferAttribute(normal,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(color,4))
  geo.setIndex(index);geo.setDrawRange(0,0)
  return {geo,show(p){geo.setDrawRange(0,Math.floor(p*steps)*18)}}
}

function cloth(root){
  const press=wipingGrip(root)
  supplyRail(root)
  const fixed=group(root)
  rail(fixed,'#d8e3df',0,.008,.016,1.279,.022,.682,.048)
  rail(fixed,'#92b7bd',0,.021,-.002,1.232,.012,.632,.048)
  for(const s of [-1,1]){
    box(fixed,'#73959d',s*.581,.033,-.019,.017,.008,.502)
    rod(fixed,slate,s*.583,.033,.269,.01,.005)
  }
  batch(fixed)

  const trail=wetTrail(),film=new T.Mesh(trail.geo,wetMaterial)
  film.position.y=wipeTop+.0012;film.renderOrder=2
  film.receiveShadow=true;film.frustumCulled=false
  root.add(film)

  const fabric=group(root)
  rail(fabric,teal,0,.017,0,.28,.041,.175,.019)
  rail(fabric,'#5fe0c3',0,.035,.006,.271,.021,.168,.013)
  for(let i=-3;i<=3;i++)box(fabric,i===-3||i===3?milk:'#2cbda6',.032*i,.046,.006,.008,.004,.156)
  batch(fabric)
  footprint(fabric,0,-.0016,0,.37,.255).renderOrder=3
  const suds=bubbles(root,0,.042,0)

  const many=(geo,material)=>{
    const o=new T.InstancedMesh(geo,material,crumbCount)
    o.instanceMatrix.setUsage(T.DynamicDrawUsage)
    o.frustumCulled=false
    root.add(o)
    return o
  }
  const crumbs=many(crumbShape(),crumbMaterial)
  const sauce=many(new T.SphereGeometry(1,14,6),sauceMaterial)
  crumbs.castShadow=crumbs.receiveShadow=true
  sauce.receiveShadow=true
  // 텍스처는 공유하고 재질만 분리해 일반/인스턴스 셰이더의 반복 전환을 막는다.
  const sample=shadow(root,0,0,0,1,1),contactMaterial=sample.material.clone()
  sample.removeFromParent()
  const contacts=many(new T.PlaneGeometry(1,1).rotateX(-PI/2),contactMaterial)
  contacts.renderOrder=3

  const spots=crumbTrail(crumbCount),tone=new T.Color()
  for(let i=0;i<crumbCount;i++){
    crumbs.setColorAt(i,tone.set(i%3===0?'#995122':'#eb9940'))
    sauce.setColorAt(i,tone.set(i%3===0?'#cd5132':'#d8452e'))
  }
  const matrix=new T.Matrix4(),turn=new T.Quaternion(),still=new T.Quaternion()
  const pos=new T.Vector3(),size=new T.Vector3(),up=new T.Vector3(0,1,0)
  let lastProgress=-1,lastSpill=null

  function clean(p,spill){
    if(p===lastProgress&&spill===lastSpill)return
    lastProgress=p;lastSpill=spill
    crumbs.visible=contacts.visible=!spill;sauce.visible=spill
    for(let i=0;i<crumbCount;i++){
      const s=spots[i],keep=1-ease(p,s.contact,s.contact+.025)
      if(spill){
        matrix.compose(pos.set(s.x,wipeTop+.0025,s.z),still,size.set(.054*keep,.003,.033))
        sauce.setMatrixAt(i,matrix)
      }else{
        turn.setFromAxisAngle(up,s.yaw)
        matrix.compose(pos.set(s.x,wipeTop+s.h*keep*.8,s.z),turn,
          size.set(s.w*1.12*keep,s.h*keep,s.w*.92*keep))
        crumbs.setMatrixAt(i,matrix)
        matrix.compose(pos.set(s.x,wipeTop+.0024,s.z),still,
          size.set(s.w*3.5*keep,1,s.w*3.1*keep))
        contacts.setMatrixAt(i,matrix)
      }
    }
    if(spill)sauce.instanceMatrix.needsUpdate=true
    else crumbs.instanceMatrix.needsUpdate=contacts.instanceMatrix.needsUpdate=true
    trail.show(p)
  }

  return (f,progress)=>{
    const p=Math.min(1,progress)
    const pose=clothPose(p),{x,z}=pose
    const force=f.held||f.hit?.ok?1:0
    fabric.scale.y=1-.128*force
    fabric.position.set(x,.0308,z)
    fabric.rotation.y=pose.turn
    press(pose,.0308+.046*fabric.scale.y)
    suds.position.set(x+.081,.042,z-.069)
    clean(p,!!f.step.spill)
    // 화면 핀과 입력 판정에 쓰이는 원래 기준점은 유지한다.
    return [x,.123,z]
  }
}

function paper(root,actors){
  const hands=workHands(root,actors,true)
  const fixed=group(root)
  rail(fixed,'#98353c',0,.017,0,.743,.035,.518,.038)
  rail(fixed,milk,0,.039,0,.719,.016,.493,.038)
  linen(fixed,0,.049,0,.702,.478)
  const meal=group(root,0,.05,-.017)
  meal.scale.setScalar(1.108)
  let lastOrder=null
  batch(fixed)
  const wings=[]
  for(const side of [-1,1]){
    const wing=group(root,side*.124,.051,0)
    rail(wing,milk,side*.116,.003,0,.232,.009,.353,.022)
    for(let i=-2;i<=2;i++){
      box(wing,'#f9967a',side*.114,.008,i*.072,.201,.001,.022)
      box(wing,'#ef7759',side*.115,-.002,i*.072,.203,.001,.02)
    }
    batch(wing)
    wings.push(wing)
  }
  const end=group(root)
  for(const s of [-1,1]){
    rail(end,milk,0,.114,s*.127,.244,.013,.13,.033).rotation.x=-PI/2
    for(let j=-2;j<3;j++)box(end,'#f49e7e',j*.041,.114,s*.135,.019,.091,.001)
  }
  batch(end)
  const seal=group(root)
  rail(seal,teal,0,.005,0,.274,.011,.264,.025)
  logo(seal,0,.013,0,.158,milk).rotation.x=-PI/2
  const tag=placard(seal,.167,.047)
  tag.rotation.x=-PI/2;tag.position.set(0,.015,.101)
  return (f,progress)=>{
    if(lastOrder!==f.card){
      lastOrder=f.card
      meal.clear()
      let height=0
      for(const piece of f.card.assembled||[f.card.meal]){
        food(meal,piece,0,height,0)
        height+=thickness[piece]||.12
      }
    }
    end.scale.y=Math.max(.0001,ease(progress,.08,.58))
    end.position.y=.05*(1-end.scale.y)
    for(let i=0;i<2;i++){
      const folded=ease(progress,.18*i,.47+.16*i)
      wings[i].rotation.z=(i===0?-1:1)*1.58*folded
      wings[i].scale.x=1-.43*folded
    }
    const left=ease(progress,.001,.486),right=ease(progress,.185,.664),back=ease(progress,.824,1)
    const fold=(s,k)=>[s*(.357-.176*k+.172*back),.099+.089*k-.103*back,.041+.316*back,.611,.085,.47,.19,.385]
    hands(f.role,fold(-1,left),fold(1,right))
    const p=ease(progress,.54,.98)
    seal.visible=p>.13
    seal.position.set(0,.185+.142*(1-p),0);seal.scale.x=p
    tag.userData.show(f.card.num+'번',teal)
    return [0,.211,.033]
  }
}

// 후반의 한 번 쓸기에서도 물·타월·장갑이 따로 켜진다. 마지막 프레임은 세 칸을 모두 남긴다.
function washBoard(root){
  const stand=group(root,0,.429,-.415)
  stand.rotation.x=-.426
  const frame=group(stand)
  for(const side of [-1,1]){
    rod(frame,'#49565c',side*.473,-.194,-.078,.017,.365).rotation.x=.425
    rail(frame,'#65757d',side*.473,-.371,-.157,.089,.021,.088,.008).rotation.x=.426
  }
  rail(frame,'#273c48',0,0,0,1.212,.029,.174,.018).rotation.x=PI/2
  batch(frame)
  const light=decal(()=>{},1200,162)
  plane(stand,light,0,0,.016,1.19,.16)
  const ctx=light.map.image.getContext('2d')
  const time=group(stand)
  rail(time,'#184846',0,0,0,1.21,.034,.169,.021).rotation.x=PI/2
  const guide=decal((g,w,h)=>{
    g.fillStyle='#fff7d8';g.beginPath();g.roundRect(0,0,w,h,16);g.fill()
    g.fillStyle='#136b66';g.beginPath();g.roundRect(775,6,417,h-12,11);g.fill()
    words(g,'실제 손 씻기',392,79,99,'#232e3b',706)
    words(g,'30초 이상',984,79,92,'#ffffff',385)
  },1200,150)
  plane(time,guide,0,0,.019,1.188,.149).name='실제 손 씻기 30초 이상'
  batch(time)
  let previous=-1
  return (show,phase)=>{
    time.position.y=show?.17:0
    if(!show||phase===previous)return
    previous=phase
    ctx.clearRect(0,0,1200,162)
    for(const [i,name] of ['손 씻기','물기 닦기','새 장갑'].entries()){
      const done=phase>i,now=phase===i,x=i*400
      ctx.fillStyle=done?'#19775c':now?'#ffde81':'#415064'
      ctx.beginPath();ctx.roundRect(x+6,7,388,148,18);ctx.fill()
      words(ctx,done?'✓':String(i+1),x+48,83,72,now?'#632c1b':'#fffbe8',61)
      words(ctx,name,x+238,83,78,now?'#462715':'#fffbe8',271)
    }
    light.map.needsUpdate=true
  }
}

function stream(root,actors){
  const bare=group(root),prepared=group(root)
  const phase=washBoard(root)
  const hands=workHands(bare,actors),protectedHands=workHands(prepared,actors,true)
  const tub=group(root)
  rail(tub,slate,0,.029,0,.93,.058,.592,.052)
  rail(tub,'#c3d0ce',0,.058,0,.917,.018,.576,.05)
  rail(tub,'#6c8794',0,.068,0,.742,.017,.46,.055)
  rail(tub,'#597884',0,.078,0,.703,.009,.409,.055)
  rod(tub,nickel,0,.21,-.249,.046,.33,.042)
  rod(tub,nickel,0,.35,-.124,.039,.32,.039).rotation.x=PI/2
  rod(tub,'#385466',0,.321,.023,.038,.06)
  for(const s of [-1,1])rod(tub,s>0?teal:red,s*.116,.101,-.241,.03,.08)
  rail(tub,milk,.553,.14,-.142,.128,.233,.142,.043)
  rod(tub,teal,.553,.284,-.142,.036,.05)
  box(tub,teal,.502,.32,-.142,.152,.018,.036)
  logo(tub,.553,.139,-.069,.091,teal)
  batch(tub)
  const flow=rod(root,water,0,.196,.024,.024,.222,.016,12)
  // 물이 닿지 않는 별도 받침에 다음 조리용 장갑을 보관한다.
  const gloves=group(root,-.561,.137,-.095)
  rail(gloves,teal,0,-.058,0,.181,.145,.248,.021)
  rail(gloves,'#327978',0,.016,0,.15,.015,.209,.013)
  rail(gloves,'#244e54',0,.025,0,.104,.012,.125,.009)
  writing(gloves,'장갑',0,-.044,.125,.143,.063)
  const glove=group(gloves,0,.037,0)
  rail(glove,milk,0,0,0,.087,.016,.095,.014)
  for(let i=0;i<4;i++)orb(glove,milk,(i-1.5)*.021,.001,-.073,.011,.009,[.034,.042,.039,.029][i])
  orb(glove,milk,.047,0,-.008,.014,.011,.038).rotation.y=-.59
  glove.rotation.set(.18,-.146,.095)
  batch(glove)
  const soap=bubbles(root,0,.155,.032,22)
  soap.scale.setScalar(.916)
  soap.position.set(-.014,.217,.04)
  const towel=group(root)
  for(let i=0;i<3;i++){
    rail(towel,i===0?'#bdcfc7':'#fffef1',0,.009*i,.009*i,.324,.013,.209,.01).rotation.y=i*.048
    for(const s of [-1,1])box(towel,'#aad4c8',s*(.129+i*.008),.03,.014,.005,.003,.185)
  }
  batch(towel)
  return (f,progress,t)=>{
    const quick=f.step.freshKit
    const ready=quick&&progress>=.835
    const rinsed=quick?.48:.73
    const drying=!ready&&(f.step.drying||!f.step.washOnly&&progress>rinsed)
    const percent=f.step.drying?progress:ease(progress,rinsed,quick?.81:1)
    phase(!!quick,progress>=1?3:ready?2:drying?1:0)
    bare.visible=!ready;prepared.visible=!!ready
    glove.visible=!ready
    flow.visible=!ready&&!drying&&(!!f.held||progress>.019&&progress<.99)
    soap.visible=!ready&&!drying&&progress<.88;soap.rotation.y=t*.42
    towel.visible=drying
    glove.position.y=.038+(drying?.031*ease(percent,.84,1):0)
    if(ready){
      const open=ease(progress,.835,.99)
      const hand=side=>[side*(.111+.049*open),.223+.018*open,.149,.409,.088,side*.37,.58,.075]
      protectedHands(f.role,hand(-1),hand(1))
    }else if(drying){
      const wave=sin(percent*13),bob=cos(percent*13)
      towel.position.set(.019*wave,.189,.112+.028*bob)
      towel.rotation.set(.333+.066*wave,-.105+.12*wave,.132*wave)
      hands(f.role,[-.132+.022*wave,.207-.018*wave,.119+.018*bob,.529,.176,-.061,.222,.408],
        [.115+.051*wave,.239+.013*wave,.131-.031*bob,.731,.106,.02,.347,.325])
    }else{
      const s=sin(progress*22),c=cos(progress*22)
      hands(f.role,[-.047+.022*s,.138,.091+.039*c,1.17,.064,.14,.24,.065],[.048+.022*c,.187,.088-.034*s,1.335,.087,.14,.12,.053])
    }
    return [0,.204,.116]
  }
}

function press(root){
  const fixed=group(root)
  rail(fixed,slate,0,.024,0,1.186,.043,.496,.061)
  rail(fixed,'#223749',0,.05,0,1.147,.021,.446,.054)
  for(let i=0;i<25;i++){
    const x=(i-12)*.044
    rod(fixed,i%3?'#859195':'#73848a',x,.044,0,.021,.397,.021,10).rotation.x=PI/2
  }
  for(const s of [-1,1]){
    rail(fixed,'#943336',0,.064,s*.211,1.156,.051,.039,.016)
    rail(fixed,red,0,.088,s*.211,1.148,.014,.041,.017)
    for(let i=0;i<7;i++)rod(fixed,'#e5c890',(i-3)*.156,.096,s*.211,.008,.004)
    rail(fixed,rim,s*.553,.062,0,.054,.105,.448,.02)
    rail(fixed,nickel,s*.553,.118,0,.045,.009,.329,.016)
  }
  rail(fixed,rim,0,.105,.208,.829,.025,.057,.017)
  for(let j=-5;j<=5;j++)box(fixed,'#d0eddb',j*.0783,.119,.21,.004,.002,j?.016:.034)
  batch(fixed)
  const ink=mat('#a03032'),light=mat('#63f1b4',false),idle=mat('#e2a655',false)
  // 같은 입력값을 주문표와 앞쪽 눈금에 함께 투영한다.
  const band=box(root,light,0,.121,.208,1,.006,.032)
  const gates=[-1,1].map(()=>rail(root,light,0,.126,.208,.012,.015,.044,.004))
  const pin=group(root)
  rod(pin,dark,0,0,0,.019,.017,.019,18)
  const cursor=rod(pin,light,0,.013,0,.014,.01,.014,18)
  const guide=group(root),carrier=group(root)
  rail(guide,rim,0,.056,-.268,.363,.105,.149,.024)
  rail(guide,red,0,.118,-.267,.343,.025,.138,.022)
  for(const side of [-1,1]){
    const x=.118*side
    rod(guide,nickel,x,.236,-.261,.018,.231)
    rod(guide,slate,x,.153,-.261,.031,.049)
    rod(guide,rim,x,.357,-.261,.024,.022)
    rod(carrier,slate,x,.091,-.261,.03,.066)
  }
  rail(carrier,slate,0,.091,-.26,.292,.048,.069,.016)
  rail(carrier,'#7c98a5',0,.09,-.146,.067,.031,.247,.015)
  rod(carrier,slate,0,.09,-.033,.049,.023)
  batch(guide);batch(carrier)
  const stamp=group(root)
  rod(stamp,dark,0,.014,0,.1,.027,.101,30)
  rod(stamp,'#d1a46c',0,.036,0,.101,.025,.094,30)
  rod(stamp,'#672d26',0,.055,0,.091,.018,.058,30)
  rod(stamp,red,0,.103,0,.043,.092,.031,24)
  rod(stamp,butter,0,.105,0,.037,.012)
  const symbol=logo(stamp,0,.096,.044,.051,butter)
  symbol.rotation.x=-.12
  batch(stamp)
  const grip=stampGrip(stamp)
  const ring=rod(root,idle,0,0,0,.102,.013,.102,36)
  const slip=group(root,0,.067,0)
  rail(slip,milk,0,.004,0,.29,.009,.308,.012)
  for(let j=0;j<8;j++)box(slip,'#cba57f',(j-3.5)*.031,.01,-.131,.019,.001,.005)
  const label=placard(slip,.23,.063)
  label.rotation.x=-PI/2;label.position.set(0,.012,.101)
  const seal=group(slip,0,.012,-.033)
  const trim=new T.Mesh(new T.TorusGeometry(.077,.0034,6,36),ink)
  trim.rotation.x=-PI/2;seal.add(trim)
  logo(seal,0,.001,0,.13,'#bc3030').rotation.x=-PI/2
  const target=new T.Mesh(new T.TorusGeometry(.065,.0034,6,32),mat('#d8b995'))
  target.position.set(0,.011,-.033);target.rotation.x=-PI/2;slip.add(target)
  const arrows=group(root)
  for(const side of [-1,1]){
    const mark=group(arrows,.141*side,0,0)
    for(const sign of [-1,1])box(mark,light,.014*side,.018*sign,0,.016,.056,.016).rotation.z=-.74*side*sign
  }
  const xFor=v=>(v-.5)*.783
  return (f,progress,t)=>{
    const pressed=f.hit?.ok,p=f.hit?.p||0
    const {low,high}=f.step
    const x=xFor(f.zoneCenter??(low+high)/2)
    const original=f.assisted?x:xFor(progress)
    const slide=pressed?mix(original,x,ease(p,0,.252)):original
    const ready=f.assisted||f.inZone||pressed
    const down=pressed?ease(p,0,.43)-ease(p,.52,.96):f.hit?.18*sin(PI*p):0
    stamp.position.set(x,.244-.164*down+.004*sin(t*2)*(1-down),-.033)
    guide.position.x=x
    carrier.position.set(x,stamp.position.y,0)
    ring.position.set(x,stamp.position.y+.024,-.033)
    stamp.rotation.y=!f.reduced&&pressed?.116*sin(p*PI):0
    grip(down)
    slip.position.x=slide
    const title=f.actions[0].label
    label.userData.show(title==='접수'?f.card.num+'번 접수':title,pressed&&p>.4?teal:dark,milk)
    seal.visible=!!pressed&&p>.4
    target.visible=!seal.visible
    pin.position.set(slide,.138,.215)
    band.position.x=x;band.scale.x=xFor(high)-xFor(low)
    gates[0].position.x=xFor(low);gates[1].position.x=xFor(high)
    arrows.visible=!!ready&&!pressed
    arrows.position.set(x,stamp.position.y+.048,-.027)
    band.material=ready?light:mat('#509481',false)
    cursor.material=ring.material=ready?light:idle
    return [x,.346,-.033]
  }
}

function receipt(root,actors){
  const hands=workHands(root,actors)
  const fixed=group(root)
  rail(fixed,dark,0,.082,0,.423,.166,.328,.057)
  rail(fixed,'#71434f',0,.167,0,.43,.058,.334,.05)
  rail(fixed,'#1f2232',0,.196,0,.294,.009,.067,.023)
  logo(fixed,0,.095,.165,.136,butter)
  box(fixed,teal,.139,.089,.168,.062,.024,.006)
  for(let i=0;i<5;i++)rail(fixed,milk,-.387,.016*i+.01,0,.181,.013,.24,.013).rotation.y=.124*i
  rod(fixed,'#fcf0cb',.351,.094,0,.098,.18,.098,28).rotation.z=PI/2
  rod(fixed,'#b78861',.351,.094,0,.042,.19,.042,28).rotation.z=PI/2
  batch(fixed)
  const note=group(root)
  rail(note,milk,0,.156,0,.227,.006,.311,.012).rotation.x=PI/2
  const number=placard(note,.184,.063)
  number.position.set(0,.181,.006)
  logo(note,0,.26,.006,.074)
  for(let i=0;i<5;i++)box(note,dark,0,.024+i*.022,.005,.121+.051*sin(i*4),.008,.001)
  return (f,p,t)=>{
    const pull=f.step.type==='swipe'?(f.hit?.ok?1:f.meter):ease(p)
    // 밑단은 출력구 물림 길이만 남는다. 오른손은 종이 모서리를 따라 움직인다.
    note.position.set(0,.122+.074*pull,0)
    note.rotation.x=-.067+.013*sin(t*4)-.055*pull
    hands(f.role,[],[.177-.059*pull,.346+.082*pull,.068-.036*pull,.881,-.23,-.21,.101,.397+.343*pull])
    number.userData.show(f.card.num+'번',teal)
    return [0,.411+.074*pull,0]
  }
}

function rest(root){
  const g=group(root)
  const bottle=group(g)
  rod(bottle,teal,0,.124,0,.082,.248,.082,28)
  rod(bottle,milk,0,.258,0,.079,.029,.079,28)
  rod(bottle,dark,0,.279,0,.069,.012,.069,28)
  logo(bottle,0,.128,.082,.104,butter)
  batch(bottle)
  shadow(root,0,.001,0,.33,.188)
  for(let i=0;i<3;i++)rail(root,milk,-.328,.012*i,0,.194,.012,.151,.009).rotation.y=.223*i
  const breakTime=placard(root,.239,.076)
  breakTime.position.set(.343,.097,0);breakTime.userData.show('잠시 휴식',dark)
  rod(root,dark,.343,.037,0,.013,.074)
  return (_f,p)=>{
    g.position.set(0,.188*p,0)
    g.rotation.x=-.46*p
    return [0,.213,.06]
  }
}

const tools={pour:dispenser,stamp:press,wrap:paper,wipe:cloth,wash:stream,print:receipt,rest}

// 받침의 [너비, 깊이, z]. rest는 기존 원형 음영을 그대로 쓴다.
const bases={
  pour:[.654,.543,0],stamp:[1.186,.496,0],wrap:[.743,.518,0],
  wipe:[1.279,.682,.016],wash:[.93,.592,0],print:[.423,.328,0]
}
export function machines(root,actors){
  const rigs=new Map()
  let current=null
  return f=>{
    const scene=f.step.scene
    if(current)current.visible=false
    if(!tools[scene])return null
    if(!rigs.has(scene)){
      const g=group(root,0,.909,0);g.name=scene
      const base=bases[scene]
      if(base)footprint(g,0,-.0035,base[2],base[0]*1.16,base[1]*1.24)
      rigs.set(scene,{g,draw:tools[scene](g,actors)})
    }
    const {g,draw}=rigs.get(scene)
    g.visible=true;current=g
    const p=f.hit?.ok?1:f.meter||0
    const amount=['stamp','print','rest'].includes(scene)?(f.hit?.p||0):p
    const pin=draw(f,scene==='stamp'?(f.meter??0):amount,f.reduced?0:f.t)
    const vertical=scene==='pour'||scene==='print'
    const pitch=vertical?1.485:scene==='wipe'?2.436:scene==='stamp'?2.343:2.089
    const focus=scene==='pour'?1.169:scene==='print'?1.169:scene==='wipe'?1.035:scene==='stamp'?1.088:1.025
    const span={pour:1.058,wash:1.258,stamp:1.273,wipe:1.399,wrap:.82,rest:.938,print:.962}[scene]
    const field={pour:31.3,wash:24.9,stamp:23.7,wipe:32.4,wrap:19.6,rest:22.1,print:33.1}[scene]
    if(scene==='wash')view(f.camera,f.aspect,[.02,2.213,1.368],[0,f.step.freshKit?1.153:1.086,-.052],f.step.freshKit?39:34,1.327)
    else view(f.camera,f.aspect,[.02,pitch,vertical?1.246:1.305],[0,focus,scene==='pour'?.02:0],field,span)
    const center=[pin[0],pin[1]+.909,pin[2]]
    if(scene==='print')center[1]-=.147
    if(scene==='stamp')center[1]-=.113
    if(scene==='pour'&&!f.step.lid)center[1]+=.048
    return [{id:f.actions[0].id,x:pin[0],y:pin[1]+.909,z:pin[2],center,radius:.267}]
  }
}

