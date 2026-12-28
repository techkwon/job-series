import * as T from './vendor/three.module.js'
import {cardboard,waybill,edgeStock} from './carton.js'
import {makeProduct} from './sku.js'
import {products,codes,rackName} from './shift.js'
import {box,group,decal,plane,mat,words,star,lamps,ease,mix,view} from './kit.js'

const navy='#263e53',oak='#ba7040',cream='#fff4df',green='#31776e'
function printCode(i){
  return decal((g,w,h)=>{
    g.fillStyle=cream;g.fillRect(0,0,w,h)
    g.fillStyle=navy;g.fillRect(0,0,194,h)
    words(g,codes[i],97,h/2,56,cream,180)
    words(g,products[i].name,349,h/2,62,navy,289)
  },512,94)
}
function background(scene){
  const dummy=new T.Object3D(),poses=[]
  function prop(color,x,y,z,w,h,d){
    dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.updateMatrix()
    poses.push([dummy.matrix.clone(),new T.Color(color)])
  }
  prop('#8998a0',0,-1.01,-2,35,.12,24)
  prop('#486a75',0,-.474,-.04,4.94,.95,.96)
  prop('#65808b',0,3,-6,34,6,.25)
  for(let s=-1;s<=1;s+=2){
    for(let x=0;x<6;x++){
      const px=s*(3.5+x*1.72)
      for(let j=0;j<5;j++){
        const y=.25+j*1.12
        prop('#32637a',px,y-.52,-2,.1,2.28,.108)
        prop('#da7937',px+s*.86,y,-2,1.72,.104,.91)
        for(let n=0;n<2;n++){
          const height=.48+(j+n*x)%3*.13
          const u=px+s*(.45+n*.78)
          prop((j+n)%3?'#bf834a':'#dcad76',u,y+.06+height/2,-2,.69,height,.83)
          prop('#ead0a4',u,y+.06+height/2,-1.58,.109,height,.01)
          prop('#fff4dc',u-.153,y+.27,-1.583,.19,.13,.012)
        }
      }
    }
    prop('#edb133',s*2.81,-.94,0,.09,.02,14)
    for(let j=-4;j<6;j++)prop('#f5ecd8',s*2.67,-.94,j,.05,.02,.52)
  }
  for(let j=-6;j<=6;j++){
    const x=1.04*j
    prop(navy,x,3,-5.5,.066,6,.08)
    prop('#384967',x+.52,3.1,-5.68,.96,2.7,.04)
    prop('#ffdfaa',x+.52,2.53,-5.64,.89,.05,.04)
  }
  for(const z of [-4,-2,0,2,4]){
    prop(navy,0,4.8,z,28,.14,.14)
    for(let j=-2;j<=2;j++)prop('#fff5d1',j*3.9,4.6,z,3.1,.14,.29)
  }
  const layer=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial(),poses.length)
  poses.forEach(([m,c],i)=>{layer.setMatrixAt(i,m);layer.setColorAt(i,c)})
  scene.add(layer)
}

// 실제 민재 작업복의 안전 장갑과 팔뚝 메시를 재사용한다.
// 손가락의 기울기는 모서리 접촉 → 덮개 누르기 → 테이프 손잡이 쥐기를 따라간다.
function packingHands(parent,worker){
  const unit=new T.Vector3(0,-1,0),up=new T.Vector3(0,1,0)
  const wrist=new T.Vector3(),reach=new T.Vector3()
  const pair=[-1,1].map(side=>{
    const palm=(side<0?worker.handR:worker.handL).children[0].clone()
    const cuff=worker.root.getObjectByName('forearm').clone()
    const sleeve=worker.root.getObjectByName('sleeve').clone()
    parent.add(palm,cuff,sleeve)
    const basis=new T.Matrix4().makeBasis(new T.Vector3(0,-side,0),new T.Vector3(0,0,1),new T.Vector3(-side,0,0))
    const rest=new T.Quaternion().setFromRotationMatrix(basis)
    return {palm,cuff,sleeve,rest,side}
  })
  return (scale,depth,tape,fold,grab,t)=>{
    const theta=(1-fold)*1.97
    const front=(.605-.589*Math.cos(theta))*depth
    const top=.852+.593*Math.sin(theta)
    for(const {palm,cuff,sleeve,rest,side} of pair){
      const grip=side>0?grab:0
      const brace=side<0?Math.sin(Math.PI*fold)*.047:0
      const k=2.28+.31*scale
      palm.scale.setScalar(k)
      palm.position.set(mix(side*.83*scale,tape.position.x+.11,grip),
        mix(top+.093+.003*Math.sin(2*t+side)-brace,tape.position.y+.54,grip),
        mix(front+.135,tape.position.z+.085,grip))
      palm.quaternion.copy(rest)
      palm.rotateOnWorldAxis(up,side*(.16+.235*grip+.068*fold))
      palm.rotateX(.09*fold-.14*grip)
      palm.morphTargetInfluences[0]=.31*(1-grip)
      palm.morphTargetInfluences[1]=.54+.33*grip+.12*Math.sin(Math.PI*fold)
      wrist.set(0,.052*k,0).applyQuaternion(palm.quaternion).add(palm.position)
      sleeve.position.set(side*(.58+1.29*scale),.58,2.3)
      reach.subVectors(wrist,sleeve.position)
      reach.normalize()
      cuff.position.copy(wrist).addScaledVector(reach,-.244*k)
      cuff.position.x+=side*.083
      cuff.position.y-=.037
      reach.subVectors(wrist,cuff.position)
      cuff.scale.set(k,reach.length()/.244,k)
      cuff.quaternion.setFromUnitVectors(unit,reach.normalize())
      reach.subVectors(cuff.position,sleeve.position)
      sleeve.scale.set(k*.95,reach.length()/.322,k*.95)
      sleeve.quaternion.setFromUnitVectors(unit,reach.normalize())
    }
  }
}

export function makeStock(scene,worker){
  lamps(scene)
  background(scene)
  scene.fog=new T.Fog('#81949f',6,17)
  const root=group(scene),skus=[],pads=[]
  box(root,'#506379',0,1.64,-.59,4.97,3.46,.12)
  for(let j=0;j<4;j++){
    const x=(j-1.5)*1.62
    box(root,navy,x,1.68,0,.095,3.36,1.09)
    box(root,'#207375',x,1.51,.582,.062,2.98,.05)
    box(root,'#f4bf5b',x,.433,.58,.096,.45,.078)
  }
  for(const y of [.575,1.787,2.999]){
    box(root,'#d6884d',0,y,0,4.94,.196,1.122)
    box(root,'#ffbf60',0,y+.088,.569,4.94,.041,.04)
  }
  box(root,green,0,3.293,.002,4.96,.452,.98)
  plane(root,decal((g,w,h)=>{
    g.fillStyle='#125757';g.fillRect(0,0,w,h)
    words(g,'집품 구역     03',w*.5,h*.5,66,cream)
    for(const x of [132,w-132])star(g,x,h*.5,26,'#ffcf63')
  },1024,98),0,3.292,.655,4.86,.447)
  for(let i=0;i<6;i++){
    const x=(i%3-1)*1.62,y=i<3?1.887:.675
    const p=makeProduct(i)
    p.position.set(x,y+.054,.052)
    p.scale.setScalar(1.458)
    p.rotation.y=i===0?.16:-.12
    root.add(p)
    skus.push(p)
    box(root,'#c5cfca',x,y+.02,0,1.31,.054,.85)
    const pad=box(root,mat('#ffdb74',false),x,y+.016,.44,1.37,.062,.085)
    pads.push(pad)
    plane(root,printCode(i),x,y-.11,.611,1.42,.259)
  }
  const work=group(scene,0,.12,1.64)
  box(work,'#966039',0,0,0,5.05,.23,1.7)
  for(let j=0;j<4;j++)box(work,j%2?'#d49b62':'#e3ad73',0,.127,(j-1.5)*.42,5.05,.052,.414)
  box(work,navy,0,-.76,.006,3.804,.112,.136)
  box(work,'#314b56',0,-1.035,1.067,3.69,.057,1.403)
  for(let i=-10;i<=10;i++)box(work,'#45606a',i*.165,-1.003,1.067,.048,.013,1.223)
  for(const x of [-1.77,1.77]){
    for(const z of [-.63,.63])box(work,navy,x,-.55,z,.193,1.1,.193)
    box(work,'#f2b24d',x,-.815,.634,.204,.185,.204)
  }
  const fascia=box(work,navy,0,-.226,.748,4.712,.373,.156)
  fascia.castShadow=false
  for(const x of [-1.78,1.78])box(work,'#fab848',x,-.222,.84,.346,.146,.028)
  const basket=group(work,0,.162,0)
  box(basket,green,0,.018,0,2.66,.06,.91)
  for(const s of [-1,1]){
    box(basket,green,s*1.313,.124,0,.073,.248,.96)
    box(basket,s<0?green:'#509b90',0,.086,s*.45,2.69,.172,.061)
    box(basket,'#93cfab',0,.175,s*.45,2.73,.043,.092)
  }
  const station=group(work)
  const matSurface=decal((g,w,h)=>{
    g.fillStyle='#255659';g.fillRect(0,0,w,h)
    g.strokeStyle='#477677';g.lineWidth=1
    for(let i=16;i<w;i+=24){g.beginPath();g.moveTo(i,0);g.lineTo(i,h);g.stroke()}
    for(let i=18;i<h;i+=24){g.beginPath();g.moveTo(0,i);g.lineTo(w,i);g.stroke()}
    g.strokeStyle='#90a590';g.lineWidth=3;g.strokeRect(7,7,w-14,h-14)
    g.fillStyle='#f1ce86'
    for(let i=15;i<w-12;i+=12)g.fillRect(i,h-23,2,i%60===15?14:7)
  },1024,354)
  plane(station,matSurface,0,.155,0,4.82,1.57).rotation.x=-Math.PI/2
  const hands=packingHands(station,worker)
  function marks(parent,count,spacing,w,h,d,z,colors,angle=0){
    const shapes=new T.InstancedMesh(new T.BoxGeometry(w,h,d),mat('#ffffff'),count)
    const transform=new T.Matrix4().makeRotationZ(angle)
    for(let i=0;i<count;i++){
      shapes.setMatrixAt(i,transform.setPosition((i-(count-1)*.5)*spacing,0,z))
      shapes.setColorAt(i,new T.Color(colors[i%colors.length]))
    }
    parent.add(shapes)
  }
  const back=group(station,0,.76,-1.30)
  box(back,'#234554',0,0,0,7.4,5.2,.096)
  marks(back,37,.198,.012,5.2,.034,.056,['#305360'])
  box(back,'#122d39',0,-.456,.065,5.32,.293,.102)
  box(back,'#efaa56',0,-.37,.125,5.32,.046,.074)
  const panel=decal((g,w,h)=>{
    const paint=g.createLinearGradient(0,0,0,h)
    paint.addColorStop(0,'#132a34');paint.addColorStop(.42,'#345563');paint.addColorStop(1,'#1c3d44')
    g.fillStyle=paint;g.fillRect(0,0,w,h)
    for(let x=14;x<w;x+=25)for(let y=18;y<h;y+=25){
      g.fillStyle='#63818b';g.beginPath();g.arc(x,y+1,4,0,Math.PI*2);g.fill()
      g.fillStyle='#0f2630';g.beginPath();g.arc(x,y-1,3.6,0,Math.PI*2);g.fill()
    }
    for(const x of [18,804]){
      g.fillStyle='#183039';g.beginPath();g.roundRect(x,76,201,132,9);g.fill()
      for(let y=87;y<198;y+=14){
        g.fillStyle='#0b242c';g.fillRect(x+11,y,179,9)
        g.fillStyle='#537584';g.fillRect(x+10,y+7,181,3)
      }
    }
  },1024,488)
  plane(back,panel,0,1.039,.082,4.582,2.18)
  for(const x of [-1.024,1.024]){
    box(back,'#1a3441',x,1.036,.116,.073,2.187,.062)
    box(back,'#799fa8',x+.017,1.036,.153,.009,2.168,.009)
    for(const y of [.14,.784,1.418])box(back,'#9ab3b1',x,y,.164,.043,.052,.026)
  }
  box(back,'#112d3c',0,1.991,.158,3.24,.16,.183)
  box(back,mat('#ffeec7',false),0,1.97,.264,3.058,.042,.023)
  const ticket=group(back,0,.46,.30)
  ticket.rotation.x=-.59
  box(ticket,navy,0,0,0,1.658,.595,.055)
  const manifest=decal(()=>{},780,252)
  plane(ticket,manifest,0,0,.033,1.605,.52)
  for(const x of [-.55,.55]){
    box(ticket,'#728d91',x,.255,.048,.122,.073,.057)
    box(ticket,'#cce6e2',x,.292,.067,.064,.062,.021)
  }
  const ruler=group(station,0,-.3,.857)
  marks(ruler,17,.18,.131,.152,.023,0,[navy,'#ffa943'],-.28)
  const packing=group(work,0,.162,0)
  const card=cardboard('#c98d55')
  box(packing,oak,0,.02,0,2.35,.045,1.21)
  box(packing,'#f3cca3',0,.05,0,2.28,.028,1.137)
  for(const s of [-1,1]){
    box(packing,card,s*1.16,.347,0,.041,.694,1.23)
    box(packing,card,0,.347,s*.591,2.35,.694,.043)
  }
  const flaps=[-1,1].map(s=>{
    const hinge=group(packing,0,.69,s*.605)
    box(hinge,cardboard('#e4ae76'),0,0,-s*.303,2.35,.034,.597)
    const section=plane(hinge,edgeStock(),0,0,-s*.603,2.342,.032)
    if(s>0)section.rotation.y=Math.PI
    box(hinge,'#eac396',0,.017,-s*.012,2.314,.003,.015)
    return hinge
  })
  const strip=box(packing,'#f5d18a',0,.712,0,2.36,.014,.145)
  const label=decal(()=>{})
  const shipping=plane(packing,label,.33,.726,.269,.72,.36)
  let printed=''
  shipping.rotation.x=-Math.PI/2
  const wrap=group(packing)
  for(let i=0;i<6;i++)box(wrap,'#ffe4a9',(i%3-1)*.72,.269,i<3?-.464:.464,.69,.45,.157)
  const foam=new T.InstancedMesh(new T.SphereGeometry(1,8,5),mat('#ffedd0'),42)
  const stamp=new T.Matrix4()
  for(let i=0;i<42;i++){
    stamp.makeScale(.064,.057,.079).setPosition((i%21-10)*.102,.486+.014*Math.sin(6.71*i),i<21?-.458:.458)
    foam.setMatrixAt(i,stamp)
  }
  wrap.add(foam)
  const picked=[]
  const guide=group(work,-1.918,.21,.128)
  const bezel=(w,d,r,y,depth,color)=>{
    const profile=new T.Shape()
    profile.moveTo(-w/2+r,-d/2)
    for(const [a,b,c,f] of [[w/2,-d/2,w/2,-d/2+r],[w/2,d/2,w/2-r,d/2],[-w/2,d/2,-w/2,d/2-r],[-w/2,-d/2,-w/2+r,-d/2]]){
      profile.lineTo(a+(a===c?Math.sign(-a)*r:0),b+(b===f?Math.sign(-b)*r:0))
      profile.quadraticCurveTo(a,b,c,f)
    }
    const geo=new T.ExtrudeGeometry(profile,{depth,bevelEnabled:true,bevelSegments:2,bevelThickness:.009,bevelSize:.006,curveSegments:4})
    const shell=new T.Mesh(geo,mat(color))
    shell.rotation.x=-Math.PI/2;shell.position.set(0,y,-.126);guide.add(shell)
    shell.castShadow=shell.receiveShadow=true
  }
  box(guide,'#192d3e',0,.048,.053,.157,.108,.404)
  for(let i=0;i<5;i++)box(guide,'#365464',0,.108,.066+i*.036,.143,.015,.015)
  box(guide,'#ed9c38',.083,.064,.049,.027,.048,.083)
  bezel(.391,.338,.046,.067,.117,'#153645')
  bezel(.386,.32,.037,.171,.035,'#2e8681')
  bezel(.315,.221,.022,.202,.012,'#0f2732')
  const readout=decal(()=>{},320,188)
  plane(guide,readout,0,.225,-.144,.286,.177).rotation.x=-Math.PI/2
  for(const [i,tint]of [green,'#d9a051','#bcd7c8'].entries())box(guide,tint,(i-1)*.089,.215,.002,.059,.019,.023)
  box(guide,'#addbcb',0,.112,.257,.093,.086,.026)
  const cord=new T.CatmullRomCurve3([new T.Vector3(0,.1,.253),new T.Vector3(-.05,.031,.342),new T.Vector3(-.18,-.02,.287),
    new T.Vector3(-.284,-.013,.028),new T.Vector3(-.336,-.009,-.133),new T.Vector3(-.405,-.018,-.186)])
  guide.add(new T.Mesh(new T.TubeGeometry(cord,16,.012,6,false),mat('#101e2b')))
  const jack=new T.Mesh(new T.CylinderGeometry(.043,.046,.027,20),mat('#142936'))
  jack.position.set(-.405,-.029,-.186)
  guide.add(jack)
  box(guide,'#566f73',-.404,-.015,-.183,.042,.014,.04)
  guide.rotation.y=.29
  const tape=meshTape(work)
  let prior=''
  function draw(s,camera,aspect,t,move,zones){
    const isPack=s.phase==='pack'
    const sealing=move?.kind==='seal'
    const a=sealing?ease(move.f,.1,.73):0
    basket.visible=!isPack
    root.visible=!isPack
    packing.visible=station.visible=isPack
    const taped=ease(move?.f||0,.66,.92)
    strip.visible=sealing&&taped>0
    shipping.visible=sealing&&move.f>.905
    strip.scale.x=2.36*taped
    strip.position.x=-1.18*(1-taped)
    if(shipping.visible)shipping.position.y=.726+.36*(1-ease(move.f,.905,1))
    wrap.visible=isPack&&s.padding
    flaps.forEach((hinge,i)=>hinge.rotation.x=(i===0?-1:1)*(1-a)*1.97)
    const key=s.picked.join(',')+':'+s.phase
    if(key!==prior){
      prior=key
      for(const obj of picked)obj.removeFromParent()
      picked.length=0
      for(const i of s.picked){
        const copy=makeProduct(i)
        scene.add(copy);picked.push(copy)
      }
    }
    const labelKey=[s.orderBox.id,s.orderBox.lane,s.story.place,s.picked.length,s.orderBox.kind].join(':')
    if(isPack&&printed!==labelKey){
      printed=labelKey
      const scanner=readout.map.image.getContext('2d')
      scanner.fillStyle='#142e37';scanner.fillRect(0,0,320,188)
      words(scanner,s.orderBox.id+'번',160,74,99,'#b3ffdf',275)
      scanner.fillStyle='#85ecd7'
      for(let k=0;k<37;k++)scanner.fillRect(19+7.6*k,139,2+(k%5),26)
      readout.map.needsUpdate=true
      waybill(s.orderBox)(label.map.image.getContext('2d'),512,256)
      label.map.needsUpdate=true
      const g=manifest.map.image.getContext('2d')
      g.fillStyle='#fffae6';g.fillRect(0,0,780,252)
      g.fillStyle='#145c5b';g.fillRect(0,0,780,100)
      star(g,66,51,32,'#ffc253')
      words(g,'포장 지시서',302,50,56,cream)
      words(g,s.orderBox.id+'번',642,50,57,cream)
      words(g,s.story.place,390,153,64,navy,722)
      words(g,s.orderBox.kind==='fragile'?'깨지기 쉬움  ·  완충재 필수':'수량 확인  ·  '+s.picked.length+'개',390,217,41,'#a44525',716)
      manifest.map.needsUpdate=true
    }
    const size=s.story.order.reduce((a,i)=>a+products[i].size,0)
    const scale=size===1?.45:size===2?.71:1
    const depth=size===1?.77:1
    packing.scale.set(scale,1,depth)
    const reach=sealing?ease(move.f,.38,.66)*(1-ease(move.f,.92,1)):0
    const portrait=aspect<1.06
    ticket.visible=portrait
    ticket.position.y=size===1?.855:size===2?1.16:1.46
    ticket.scale.setScalar(.65+.67*scale)
    const home=isPack?1.18*scale+.369:1.92
    guide.position.x=isPack?-1.18*scale-.295:-1.918
    tape.position.set(mix(home,strip.position.x*scale*2+1.18*scale+.37,reach),.162+.741*reach,.07*(1-reach))
    tape.rotation.y=.23*(1-reach)
    tape.rotation.z=-.086*reach
    if(isPack){
      hands(scale,depth,tape,a,reach,t)
      const lens=portrait?(size===1?44:size===2?51:61):(size===1?30:34)
      const offset=portrait?(size===1?-.116:size===2?-.079:-.108):.012
      view(camera,aspect,[.085,4.43,3.31],[0,.674,1.598],lens,
        size===1?2.29:size===2?2.86:3.68,offset)
    }else view(camera,aspect,[0,2.73,6.7],[0,1.583,.12],43,5.57,aspect<.82?.052:.068)

    if(isPack){
      const needsPad=s.orderBox.kind==='fragile'&&!s.padding
      zones('inspect',s.orderBox.id,guide.position.x-.033,.531,1.638,.38,.395,s.orderBox.id+'번 포장 지시서 확인','scanner')
      zones(needsPad?'wrap':'tape',0,0,.81,1.673,2.35*scale,1.59,needsPad?'상자에 완충재 넣기':'상자를 밀봉하려면 누르거나 오른쪽으로 쓸기',needsPad?'wrap':'tape')
    }
    skus.forEach((obj,i)=>{
      const remain=s.story.order.filter(id=>id===i).length-s.picked.filter(id=>id===i).length
      obj.position.y=(i<3?1.887:.675)+.054+(remain>0?.028*(1+Math.sin(t*4)):0)
      pads[i].visible=remain>0
      if(!isPack)zones('sku',i,obj.position.x,(i<3?1.887:.675)+.34,.525,1.44,1.11,rackName(i)+' 집품')
    })
    picked.forEach((obj,i)=>{
      const x=(i-(picked.length-1)*.5)*.714
      const flat=isPack&&s.picked[i]===0
      obj.position.set(x,flat?.43:.36,1.64)
      obj.rotation.set(flat?-Math.PI/2:0,.07*(i-1),0)
      obj.scale.setScalar(isPack?.93:1.03)
    })
  }
  return draw
}
function meshTape(parent){
  const ring=group(parent,1.92,.153,.07)
  box(ring,navy,0,.055,0,.714,.11,.309)
  box(ring,green,.056,.117,0,.556,.045,.268)
  for(const side of [-1,1]){
    box(ring,navy,.155,.217,side*.114,.084,.226,.041)
    box(ring,'#e78837',-.297,.141,side*.104,.1,.116,.033)
  }
  /** @type {[outer:number, inner:number, color:string][]} */
  const layers=[[.205,.109,'#f5ae43'],[.109,.072,cream]]
  for(const [outer,inner,c] of layers){
    const arc=new T.Shape()
    arc.absarc(0,0,outer,0,Math.PI*2,false)
    const bore=new T.Path()
    bore.absarc(0,0,inner,0,Math.PI*2,true)
    arc.holes.push(bore)
    const roll=new T.Mesh(new T.ExtrudeGeometry(arc,{depth:.18,bevelEnabled:false,curveSegments:20}),mat(c))
    roll.position.set(.158,.34,-.09)
    ring.add(roll)
  }
  const flap=box(ring,'#f5d18a',-.14,.295,0,.406,.014,.149)
  flap.rotation.z=.48
  box(ring,'#c5d6da',-.328,.21,0,.036,.04,.253)
  for(let i=0;i<7;i++)box(ring,'#e4e6d2',-.328,.232,(i-3)*.034,.028,.014,.014)
  return ring
}
