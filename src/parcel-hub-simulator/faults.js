import * as T from './vendor/three.module.js'
import {group,box,plane,mesh,decal,words,mat,ease,mix} from './kit.js'
import {lanes} from './shift.js'

const {PI,sin,cos}=Math
const navy='#1b2e3e',paper='#fffbe9'
const floor=(item)=>{item.rotation.x=-PI/2;return item}
const off=new T.Color('#ed4033'),amber=new T.Color('#ffac23'),ready=new T.Color('#5dffa6')
const twoSided=m=>{m.side=T.DoubleSide;return m}

// 이송 장치 쪽에는 점검 전까지 적색 정지등과 정지선을 표시한다.
function sensor(parent){
  const lamp=new T.MeshBasicMaterial()
  const glow=decal((g,w,h)=>{
    const bloom=g.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2)
    bloom.addColorStop(0,'#ffffffff')
    bloom.addColorStop(.32,'#ffffffa0')
    bloom.addColorStop(1,'#ffffff00')
    g.fillStyle=bloom;g.fillRect(0,0,w,h)
  },128,128)
  glow.depthWrite=false;glow.alphaTest=0;glow.blending=T.AdditiveBlending
  const caution=decal((g,w,h)=>{
    g.fillStyle=navy;g.fillRect(0,0,w,h)
    words(g,'!',w*.5,h*.555,116,'#fff5cf')
  },112,128)
  const mask=decal((g,w,h)=>{
    g.fillStyle=navy;g.fillRect(0,0,w,h)
    for(let x=-90;x<w+100;x+=78){
      g.fillStyle=paper
      g.beginPath();g.moveTo(x,0);g.lineTo(x+39,0)
      g.lineTo(x+115,h);g.lineTo(x+76,h);g.fill()
    }
  },640,88)
  const cap=new T.CylinderGeometry(.117,.117,.052,14)
  const beacon=new T.CylinderGeometry(.086,.097,.208,14)
  for(const s of [-1,1]){
    const x=s*1.214
    mesh(parent,cap,navy,x,1.967,1.518)
    mesh(parent,beacon,lamp,x,2.09,1.518)
    mesh(parent,cap,navy,x,2.201,1.518)
    plane(parent,glow,x,2.089,1.628,.84,.84).rotation.x=-.44
    plane(parent,caution,x,1.789,1.779,.193,.212)
    box(parent,lamp,x,1.367,1.714,.124,.115,.025)
  }
  floor(plane(parent,mask,0,.804,2.024,2.034,.294))
  for(const z of [1.837,2.208])box(parent,lamp,0,.805,z,2.04,.008,.045)
  const spill=glow.clone()
  spill.alphaTest=0
  const reflection=floor(plane(parent,spill,0,.812,1,2,1.7))
  return (t,p)=>{
    lamp.color.copy(p>.76?ready:p>0?amber:off)
    mask.color.copy(lamp.color)
    glow.color.copy(lamp.color)
    glow.opacity=p>.76?.48:.56+.32*cos(t*5.2)
    caution.visible=p<.76
    glow.visible=p<.966
    spill.color.copy(glow.color)
    spill.opacity=glow.opacity*.34
    reflection.visible=p<.966
  }
}

// 감열지 송장이 물에 번져 바코드가 끊어진 부분과 들린 모서리를 구분한다.
function blurred(parent){
  const smudge=decal((g,w,h)=>{
    g.fillStyle=paper;g.fillRect(0,0,w,h)
    g.fillStyle='#66717b';g.fillRect(0,0,w,86)
    for(let j=0;j<34;j++){
      g.fillStyle=j%3?'#293c47':'#6b8185'
      g.fillRect(16+j*9,104,3+j%5,85)
    }
    for(let j=0;j<13;j++){
      g.fillStyle=['#ae8866b0','#f0cfa4c4','#a78c72d5','#ffe5bb9e'][j%4]
      g.beginPath()
      g.ellipse(w*.46+sin(j*4)*92,h*.44+cos(j*7)*42,78,41,j*.73,0,PI*2)
      g.fill()
    }
    for(let j=0;j<5;j++){
      g.fillStyle='#4d565d90';g.fillRect(60-j*2,58+j*24,221+j*4,12)
    }
    words(g,'?',w*.82,h*.495,156,'#fff2c7')
  },384,208)
  const unreadable=decal((g,w,h)=>{
    g.fillStyle=paper;g.fillRect(0,0,w,h)
    g.fillStyle='#253549'
    let x=23
    for(let j=0;j<32;j++){
      const width=3+(j*7)%8
      g.fillRect(x,20,width,h-40)
      x+=width+4
    }
    g.strokeStyle='#ed3c2d';g.lineWidth=23;g.lineCap='round'
    g.beginPath();g.moveTo(85,h-15);g.lineTo(w-71,20);g.stroke()
    g.beginPath();g.moveTo(66,15);g.lineTo(w-59,h-22);g.stroke()
  },384,170)
  const torn=group(parent,0,.393,0)
  const old=twoSided(smudge)
  floor(plane(torn,old,0,.002,-.012,.719,.395))
  const front=plane(parent,old,-.04,-.083,.452,.603,.149)
  const corner=plane(torn,unreadable,-.013,.162,-.015,.749,.323)
  corner.rotation.set(-.35,.085,.122)
  const reprint=floor(plane(parent,smudge,0,.69,0,.564,.282))
  return (t,p,_b,parcel)=>{
    const pull=ease(p,.06,.49),lay=ease(p,.48,.93)
    torn.visible=p<.48
    torn.position.set(-.25*pull,.393+.32*pull,0)
    torn.rotation.set(.04*pull,.042+.43*pull,.035*sin(t*2)+.35*pull)
    torn.scale.setScalar(1-ease(p,.31,.49))
    front.visible=p<.45
    front.rotation.z=-.094
    front.scale.x=.603*(1-ease(p,.12,.46))
    reprint.visible=p>=.41&&p<.96
    reprint.material=p>=.65&&parcel.userData.original?parcel.userData.original:mat(paper,false)
    reprint.position.set(.221*(1-lay),.385+.415*(1-lay),-.21*(1-lay))
    reprint.rotation.set(-PI/2+.54*(1-lay),0,-.18*(1-lay))
  }
}

// 앞뒤 덮개를 접는 선을 축으로 벌렸다가, 검수가 끝나면 새 테이프로 감싼다.
function looseTape(parent){
  const flaps=[],width=group(parent,0,.389,0)
  box(width,'#6b3d25',0,-.003,0,.989,.008,.837)
  for(const s of [-1,1]){
    const flap=group(width,0,0,s*.424)
    box(flap,s<0?'#dbab70':'#e0a264',0,.005,-s*.19,.997,.016,.38)
    box(flap,'#774929',0,.006,-s*.379,.998,.021,.011)
    box(flap,'#ffd589',0,.017,-s*.346,.998,.01,.058)
    flaps.push(flap)
  }
  const strip=group(width,-.359,.095,.102)
  const linen=mat('#ffca50',false)
  const tails=[[.08,.069,.719],[.234,.091,-.405],[.39,.14,.951],[.464,.323,1.431],[.521,.5,1.163]]
  for(const [x,y,a] of tails)box(strip,linen,x,y,0,.206,.032,.192).rotation.z=a
  const warning=decal((g,w,h)=>{
    g.fillStyle='#e2572e';g.fillRect(0,0,w,h)
    for(let i=0;i<7;i++){
      g.fillStyle='#ffefb4';g.beginPath();g.moveTo(i*45,0);g.lineTo(i*45+21,0);g.lineTo(i*45+41,h);g.lineTo(i*45+20,h);g.fill()
    }
  },300,37)
  const broken=plane(flaps[0],warning,0,.022,.274,.987,.079)
  broken.rotation.x=-PI/2
  const seal=group(width,-.495,.025,0)
  box(seal,'#ffda83',.497,0,0,.994,.012,.141)
  for(const s of [-1,1])box(seal,'#ffcb60',.497,0,s*.063,.994,.016,.014)
  return (t,p,b)=>{
    width.scale.x=b.w-.045
    const close=ease(p,.156,.572)
    flaps[0].rotation.x=-1.315*(1-close)
    flaps[1].rotation.x=.218*(1-close)
    strip.rotation.z=.05*sin(t*3)
    strip.scale.setScalar(1-ease(p,.01,.317))
    const fixed=ease(p,.51,.91)
    seal.scale.x=fixed
    parent.visible=p<.955
    width.scale.y=1-ease(p,.91,.98)
    width.position.y=.389-.032*ease(p,.85,.96)
  }
}

function mismatch(parent){
  const inks=lanes.map(l=>decal((g,w,h)=>{
    g.fillStyle=paper;g.fillRect(0,0,w,h)
    g.fillStyle=l.color;g.fillRect(8,8,w-16,h-16)
    words(g,l.code,w/2,h*.555,164,'#fff')
  },214,208))
  const tag=group(parent,0,.396,0)
  const left=plane(tag,inks[0],-.25,.197,0,.399,.386)
  const right=plane(tag,inks[1],.25,.197,-.024,.399,.386)
  left.rotation.z=.155;right.rotation.z=-.109
  const wrong=decal((g,w,h)=>{
    g.fillStyle='#ff492e';g.beginPath();g.arc(w/2,h/2,w*.455,0,PI*2);g.fill()
    g.strokeStyle=paper;g.lineWidth=10;g.stroke()
    words(g,'×',w/2,h*.5,115,paper)
  },128,128)
  const cross=plane(tag,wrong,-.087,.082,.034,.227,.227)
  tag.rotation.x=-.418
  return (t,p,b)=>{
    const side=(b.lane+1)%3
    left.material=inks[side];right.material=inks[b.lane]
    const removed=ease(p,.23,.674),apply=ease(p,.59,.929)
    left.visible=cross.visible=p<.65
    left.position.set(-.25-.186*removed,.197+.414*removed,0)
    left.scale.set(.399*(1-removed),.386*(1-removed),1)
    cross.position.y=.082+.021*sin(t*3.16)
    right.position.set(.25*(1-apply),.197-.195*apply,-.024)
    right.rotation.z=-.109*(1-apply)
    tag.rotation.x=mix(-.418,-PI/2,apply)
    tag.visible=p<.93
  }
}

export function makeFaults(scene){
  const root=group(scene)
  const events={jam:sensor,label:blurred,tape:looseTape,mismatch}
  const effects=new Map()
  root.visible=false
  return ({t,event,progress=0,parcel,box:b})=>{
    root.visible=!!(event&&parcel&&b)
    if(!root.visible)return
    if(!effects.has(event)){
      const obj=group(root)
      effects.set(event,{obj,draw:events[event](obj)})
    }
    for(const [name,{obj}] of effects)obj.visible=name===event
    const {obj,draw}=effects.get(event)
    if(event!=='jam'){
      obj.position.copy(parcel.position)
      obj.quaternion.copy(parcel.quaternion)
      obj.scale.copy(parcel.scale)
    }
    draw(t,progress,b,parcel)
  }
}
