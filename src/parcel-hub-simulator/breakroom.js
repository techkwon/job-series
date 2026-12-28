import * as T from './vendor/three.module.js'
import {makeWorker} from './worker.js'
import {sculpt} from './minjae.js'
import {at,box,decal,ease,group,mix,plane,star,view,words} from './kit.js'

const {sin,PI}=Math
const teal='#16635f',sand='#ffedcd',wood='#ab7150',dark='#293641',aqua='#70cfd2'

function room(scene){
  scene.background=new T.Color('#eeb989')
  scene.add(new T.HemisphereLight('#fff6de','#e7cad8',1.69))
  at(scene,new T.DirectionalLight('#ffe3b4',1.84),-2.7,4.1,3.7)
  at(scene,new T.DirectionalLight('#9ec7ff',1.26),2.2,2.9,-3.4)
  at(scene,new T.PointLight('#ffb764',.69,2.7),.1,2.15,.93)

  box(scene,'#d0b08b',0,-.041,.28,11,.08,8)
  box(scene,'#f1c790',0,1.8,-1.62,12,4,.1)
  box(scene,'#7caa96',0,.55,-1.53,12,1.1,.08)
  box(scene,wood,0,1.102,-1.465,12,.038,.073)
  box(scene,wood,0,.069,-1.455,12,.139,.085)
  const night=decal((g,w,h)=>{
    const sky=g.createLinearGradient(0,0,0,h)
    sky.addColorStop(0,'#203761');sky.addColorStop(1,'#7c80a7')
    g.fillStyle=sky;g.fillRect(0,0,w,h)
    for(let i=0;i<50;i++)star(g,(i*233)%w,(i*71)%(h*.64),i%3?2:4,'#ffe4a7')
    for(let i=0;i<21;i++){
      const x=i*52,y=151+Math.round(sin(19*i)*46)
      g.fillStyle=i%2?'#253554':'#394668';g.fillRect(x,y,51,h)
      for(let j=0;j<12;j++)if((i*2+j*3)%7<2){
        g.fillStyle='#ffcb79';g.fillRect(x+8+13*(j%3),y+7+17*Math.floor(j/3),7,9)
      }
    }
  },1024,256)
  box(scene,wood,0,1.729,-1.408,3.8,1.214,.135)
  plane(scene,night,0,1.73,-1.326,3.696,1.113)
  for(const k of [-1,1])box(scene,wood,k*.75,1.729,-1.281,.05,1.114,.054)
  box(scene,'#f2b47f',0,1.162,-1.267,3.905,.059,.314)
  const sign=decal((g,w,h)=>{
    g.fillStyle=teal;g.fillRect(0,0,w,h)
    g.strokeStyle='#fddc99';g.lineWidth=3;g.strokeRect(9,9,w-18,h-18)
    words(g,'별빛 휴게실',w/2,h*.52,81,sand,w*.7)
    for(const s of [-1,1])star(g,w/2+245*s,h/2,23,'#ffde83')
  },608,145)
  const plaque=group(scene)
  box(plaque,wood,0,2.041,-1.158,.832,.229,.121)
  plane(plaque,sign,0,2.041,-1.091,.799,.196)
  for(const s of [-1,1])box(scene,dark,s*.31,2.213,-1.158,.014,.244,.017)

  // 벤치와 정수기, 물병을 둘 수 있는 낮은 선반을 작업대와 구분한다.
  box(scene,wood,.091,.301,-.818,2.21,.244,.598)
  for(let i=-1;i<=1;i++){
    box(scene,'#527f71',.091+.704*i,.691,-1.046,.694,.542,.153).rotation.x=-.112
    box(scene,'#87b99e',.091+.704*i,.441,-.782,.693,.114,.48)
  }
  const water=group(scene,-1.342,0,-.726)
  box(water,'#f6f5e3',0,.555,0,.399,1.083,.378)
  box(water,teal,0,.81,.188,.334,.336,.025)
  for(let i=0;i<6;i++)box(water,'#9ca9a5',0,.249+.032*i,.193,.24,.014,.008)
  for(const x of [-.074,.074])box(water,dark,x,.88,.23,.026,.047,.03)
  box(water,'#819397',0,.645,.226,.33,.034,.103)
  for(const k of [-1,1])box(water,k<0?'#e86d57':'#69b6dc',.073*k,.931,.226,.067,.092,.066)
  box(scene,wood,1.544,.664,-.888,.589,1.328,.47)
  for(let i=0;i<3;i++){
    box(scene,'#dca574',1.544,.266+i*.41,-.634,.533,.388,.042)
    box(scene,dark,1.544,.364+i*.41,-.605,.122,.026,.022)
  }
  box(scene,'#fde0aa',1.544,1.323,-.869,.64,.04,.512)
  scene.add(sculpt('물통과 조명, 작은 화분',({oval,shell,sweep})=>{
    shell('#5697aa',[[1.074,.153,.147,-.726,-1.342],[1.127,.163,.153,-.726,-1.342],
      [1.238,.173,.165,-.726,-1.342],[1.514,.173,.165,-.726,-1.342],[1.567,.123,.119,-.726,-1.342],
      [1.57,0,0,-.726,-1.342]])
    for(const y of [1.2,1.416,1.477])shell(aqua,[[y,.176,.17,-.726,-1.342],[y+.016,.176,.17,-.726,-1.342]])
    shell('#c5503f',[[1.337,.097,.105,-.789,1.511],[1.52,.134,.136,-.789,1.511]])
    for(let i=0;i<9;i++){
      const x=1.51+.105*sin(i*2),height=1.626+.029*i
      sweep(teal,[[1.511,1.468,-.78],[x,height,-.796]],.009)
      oval(i%2?'#83bc68':'#528461',x,height,-.791,.056,.117,.049,-sin(i*2))
    }
    for(const s of [-1,1]){
      sweep(dark,[[s*1.597,2.968,-.613],[s*1.597,2.011,-.613]],.007)
      oval('#cc7243',s*1.597,2.024,-.613,.168,.089,.17)
      oval('#fff2c4',s*1.597,1.979,-.613,.112,.051,.109)
    }
  }))
  return plaque
}

function bottle(){
  return sculpt('시원한 물 한 병',({shell,oval,sweep,panel})=>{
    shell('#80c9dd',[[-.143,0,0],[-.143,.047,.047],[-.132,.06,.06],[-.113,.058,.058],
      [-.092,.061,.061],[.065,.061,.061],[.094,.059,.059],[.113,.042,.042],[.119,.031,.031],[.138,.031,.031]])
    for(const y of [-.117,-.095,.071,.085])shell('#b0e2ee',[[y,.062,.062],[y+.007,.061,.061]])
    shell('#216584',[[.126,.034,.034],[.151,.034,.034],[.155,.03,.03],[.155,0,0]])
    shell(sand,[[-.063,.062,.062],[.056,.062,.062]])
    shell(teal,[[-.063,.063,.063],[-.052,.063,.063]])
    oval('#21869c',0,-.002,.062,.023,.023,.003)
    panel('#21869c',[[-.022,.004,.063],[0,.036,.063],[.022,.004,.063]])
    sweep('#c9fcf9',[[-.016,-.002,.065],[-.011,-.013,.066],[-.004,-.015,.066]],.0025)
    oval('#ddffff',-.036,.086,.049,.007,.021,.004)
  },new T.MeshStandardMaterial({vertexColors:true,roughness:.28,side:T.DoubleSide}))
}

// 물병을 기준으로 양쪽 손의 위치를 계산해 인계 중에도 한 물체를 함께 잡는다.
function reach(actor,rest,grasp,fraction){
  const local=actor.root.worldToLocal(new T.Vector3(...grasp))
  return local.lerp(new T.Vector3(...rest),1-fraction).toArray()
}

export function makeBreakroom(scene,withDad=false){
  const plaque=room(scene)
  // 손바닥 안쪽을 원통에 맞추고, 병을 건넬 때만 손가락을 굽힌다.
  const orientation=new T.Quaternion(),body=new T.Quaternion()
  const y=new T.Vector3(),xAxis=new T.Vector3(),zAxis=new T.Vector3(),basis=new T.Matrix4()
  function wrapBottle(actor,side,fraction){
    if(fraction<=0)return
    const glove=actor.handL.children[0]
    y.set(.82*side,.175,-.554).normalize()
    xAxis.set(-.554*side,.02,-.82).projectOnPlane(y).normalize()
    zAxis.crossVectors(xAxis,y)
    orientation.setFromRotationMatrix(basis.makeBasis(xAxis,y,zAxis))
    actor.handL.getWorldQuaternion(body)
    glove.quaternion.slerp(orientation.premultiply(body.invert()),fraction)
    glove.morphTargetInfluences[1]=.74+.22*fraction
  }
  const minjae=makeWorker(),colleague=makeWorker(withDad?'father':'partner'),drink=at(scene,bottle())
  at(scene,minjae.root,-.402,0,.033).rotation.y=.524
  at(scene,colleague.root,.402,0,0).rotation.y=-.592
  const shadow=decal(g=>{
    const gradient=g.createRadialGradient(64,64,0,64,64,64)
    gradient.addColorStop(0,'#422b3280');gradient.addColorStop(1,'#422b3200')
    g.fillStyle=gradient;g.fillRect(0,0,128,128)
  },128,128)
  shadow.alphaTest=0;shadow.depthWrite=false
  for(const actor of [minjae,colleague])plane(actor.root,shadow,0,.011,.067,.836,.529).rotation.x=-PI/2
  return ({t,aspect,camera})=>{
    plaque.position.y=aspect>.95?-.118:0
    t=Math.min(4,Math.max(0,t))
    const offer=ease(t,.073,1.1),receive=ease(t,.516,1.286),support=ease(t,.992,1.535)
    const release=ease(t,1.56,2.206),take=ease(t,1.671,2.534)
    const bow=Math.sin(PI*ease(t,2.317,3.317)),nod=Math.sin(PI*ease(t,3.105,3.887))
    const pass=offer*(1-release),holding=receive*(1-take)
    const x=.145*(1-offer)-.185*take,y=1.015+.042*offer+.039*take-.049*bow,z=.313+.031*sin(PI*offer)
    minjae.root.rotation.y=.512+.153*holding+.055*take
    colleague.root.rotation.y=-.574-.098*pass
    drink.position.set(x,y,z)
    drink.rotation.set(-.044,.1-.192*take,.068*(1-offer)-.027*take)
    minjae.animate(t+.456,{
      smile:.153+.816*receive,talk:.77*ease(t,2.341,2.641)*(1-ease(t,3.427,3.95)),
      pitch:.06+.174*offer-.244*take+.244*bow,yaw:.513-.421*offer+.384*take,
      lean:.043+.104*holding+.17*bow,tilt:-.044-.043*holding+.041*take,
      stance:.039,brace:.16+.118*holding+.148*bow,
      left:reach(minjae,[-.223,.758,.132],[x-.07,y-.032,z+.025],support),
      right:reach(minjae,[.205,.854,.186],[x+.028,y-.148,z+.045],receive)
    })
    colleague.animate(t+.972,{
      smile:.582+.346*take,talk:.738*(1-ease(t,.944,1.504)),pitch:.033+.12*offer-.16*release+.202*nod,
      yaw:-.482+.24*offer-.331*release,
      lean:.042+.08*pass+.082*nod,tilt:.048+.022*pass-.045*release,
      stance:.038,brace:.065+.198*pass,
      left:reach(colleague,[-.178,.979,.248],[x+.053,y+.028,z+.056],1-release),
      right:[.234,.809+.061*release,.112+.077*release]
    })
    wrapBottle(colleague,1,1-release)
    wrapBottle(minjae,-1,support)
    const pan=ease(t,0,4)
    view(camera,aspect,[mix(-.156,.119,pan),1.402,2.985-.246*pan],[-.033*take,1.252,.119],26.75,1.539,aspect<.9?.05:.013)
  }
}
