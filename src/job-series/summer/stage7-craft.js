import * as T from './vendor/three.module.js'
import {group,mat,mesh,plane,decal,words,star} from './kit.js'
import {batch} from './batch.js'
import {sculpt} from './minjae.js'
import {actor} from './actors.js'

export const pi=Math.PI
export const ink='#1c2945',night='#10182f',navy='#33476c',cream='#ffefc8',peach='#ffac7b',mint='#73d9cd',ruby='#cf4253',brass='#e0a162'
const {sin,cos,max,min}=Math
const forms=new Map()
function cached(id,load){
  if(!forms.has(id))forms.set(id,load())
  return forms.get(id)
}
export const unlit=c=>mat(c,false)

// 오프닝부터 좌석 점검과 습득물 인계까지 한 선배가 같은 유니폼과 이어셋을 쓴다.
export function theatreGuide(){
  const staff=actor('guest1','cinema')
  staff.root.name='은재 선배'
  const kit=cached('cinema-mentor',()=>sculpt('은재의 올림머리와 송수화기',({oval,sweep})=>{
    oval('#623334',.028,.165,-.107,.094,.077,.087,.18,18,10)
    for(let i=-3;i<=3;i++){
      const x=.028+.021*i,y=.245-.004*i*i
      sweep(i%2?'#86413a':'#a6523b',[[x-.037,.171,-.057],[x-.02,y-.019,-.071],[x,y,-.114],[x+.033,.183,-.166]],
        .009,.006,[0,1,0],true,10,6)
    }
    sweep('#217579',[[-.067,.159,-.085],[-.016,.189,-.019],[.067,.187,-.024],[.115,.163,-.087]],.012,.009)
    for(const s of [-1,1]){
      oval(ink,s*.176,-.032,.026,.023,.046,.039,.12*s)
      oval(brass,s*.194,-.033,.029,.007,.024,.023)
    }
    sweep(night,[[.182,-.03,.039],[.167,-.068,.098],[.119,-.092,.142],[.077,-.097,.164]],.004,.004,[1,0,0])
    oval(night,.066,-.097,.164,.019,.012,.012)
    oval(mint,.062,-.097,.175,.005,.004,.003,0,8,5)
  }))
  staff.head.add(kit.clone())
  return staff
}
export function orb(p,c,x,y,z,w,h=w,d=w,segments=12){
  const o=mesh(p,cached('o'+segments,()=>new T.SphereGeometry(1,segments,max(4,Math.floor(segments*.65)))),c,x,y,z)
  o.scale.set(w,h,d)
  return o
}
export function rod(p,c,x,y,z,r,h,b=r,n=24){
  const o=mesh(p,cached('r'+[r/b,n],()=>new T.CylinderGeometry(r/b,1,1,n)),c,x,y,z)
  o.scale.set(b,h,b)
  return o
}
export function ring(p,c,x,y,z,r,t=.006,n=28){
  return mesh(p,cached('t'+[r,t,n],()=>new T.TorusGeometry(r,t,6,n)),c,x,y,z)
}
export function strip(p,c,a,b,r){
  const x=new T.Vector3(...a),y=new T.Vector3(...b),q=x.clone().lerp(y,.5)
  const o=rod(p,c,q.x,q.y,q.z,r,x.distanceTo(y),r,10)
  o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),y.sub(x).normalize())
  return o
}
// 너비가 긴 안내판에서도 모서리의 둥글기가 일정하게 보이도록 외곽의 격자만 휜다.
export function soft(p,c,x,y,z,w,h,d,r=.016){
  const geo=cached('box'+[w,h,d,r],()=>{
    const g=new T.BoxGeometry(w,h,d,3,3,3),a=g.attributes.position,normal=g.attributes.normal
    const t=min(r,w*.49,h*.49,d*.49)
    const v=new T.Vector3(),q=new T.Vector3(),size=[w*.5,h*.5,d*.5]
    for(let j=0;j<a.count;j++){
      v.fromBufferAttribute(a,j)
      for(let k=0;k<3;k++){
        const f=v.getComponent(k),L=size[k]
        q.setComponent(k,Math.sign(f)*(L-t))
        v.setComponent(k,Math.sign(f)*(Math.abs(f)>L*.9?1:0))
      }
      v.normalize()
      normal.setXYZ(j,v.x,v.y,v.z)
      q.addScaledVector(v,t)
      a.setXYZ(j,q.x,q.y,q.z)
    }
    return g
  })
  return mesh(p,geo,c,x,y,z)
}
function fade(color,strength,glow){
  return cached((glow?'glow':'fade')+color+strength,()=>{
    const m=decal((g,w,h)=>{
      const a=g.createRadialGradient(w*.5,h*.5,0,w*.5,h*.5,w*.5)
      a.addColorStop(0,color);a.addColorStop(.38,color+(glow?'70':'ce'));a.addColorStop(1,color+'00')
      g.fillStyle=a;g.fillRect(0,0,w,h)
    },128,128)
    m.depthWrite=false;m.alphaTest=.001;m.opacity=strength
    if(glow)m.blending=T.AdditiveBlending
    return m
  })
}
export function shadow(p,x,y,z,w,d,strength=.46){
  const o=plane(p,fade('#0f0a1f',strength,false),x,y,z,w,d)
  o.rotation.x=-pi/2
  return o
}
export function halo(p,color,x,y,z,w,h=w,strength=.56){
  return plane(p,fade(color,strength,true),x,y,z,w,h)
}
export function print(p,text,x,y,z,w,h,c=cream,bg='',size=.75){
  const material=cached('ink'+[text,c,bg,size,w/h],()=>decal((g,W,H)=>{
    if(bg){g.fillStyle=bg;g.fillRect(0,0,W,H)}
    words(g,text,W*.5,H*.527,H*size,c,W*.93)
  },Math.max(128,Math.floor(150*w/h)),150))
  return plane(p,material,x,y,z,w,h)
}
// 숫자와 자리표는 바뀔 때만 다시 그린다. 자유 근무를 오래 해도 텍스처 수는 같다.
export function surface(p,x,y,z,w,h,draw,W=512,H=Math.round(W*h/w)){
  const m=decal(()=>{},W,H),o=plane(p,m,x,y,z,w,h),canvas=m.map.image
  let prior
  function write(value){
    if(value===prior)return
    prior=value
    const g=canvas.getContext('2d')
    g.clearRect(0,0,W,H);g.save();draw(g,W,H,value);g.restore()
    m.map.needsUpdate=true
  }
  return {o,write}
}
export function panel(p,x,y,z,w,h,c=ink,fit=.93,subSize=.27){
  const root=group(p,x,y,z)
  soft(root,c,0,0,-.019,w,h,.038,.015)
  const {write}=surface(root,0,0,.003,w*.96,h*.91,(g,W,H,txt)=>{
    const [title,sub]=txt.split('|')
    words(g,title,W*.5,H*(sub?.35:.525),H*(sub?.49:.63),cream,W*fit)
    if(sub)words(g,sub,W*.5,H*.756,H*subSize,mint,W*.94)
  })
  return {root,write}
}
export function moon(g,x,y,r,color){
  g.fillStyle=color;g.beginPath();g.arc(x,y,r,-.54*pi,1.04*pi)
  g.bezierCurveTo(x-.15*r,y+.19*r,x+.39*r,y-.53*r,x-r*.124,y-r*.993)
  g.fill();star(g,x-r*.44,y-r*.53,r*.275,color)
}
export function poster(p,x,y,z,variant=0,scale=1){
  const root=group(p,x,y,z)
  root.scale.setScalar(scale)
  soft(root,brass,0,0,-.035,.78,1.13,.066,.021)
  const artwork=cached('poster'+variant,()=>decal((g,w,h)=>{
    const colors=[['#1c326b','#935b97','#ff9371','#ffe7a5'],['#123e5b','#268e9f','#7fdac6','#fff6bb'],['#46144d','#cb5272','#ffa572','#ffe8a4']][variant]
    const sky=g.createLinearGradient(0,0,0,h*.78)
    colors.forEach((c,i)=>sky.addColorStop(i/3,c))
    g.fillStyle=sky;g.fillRect(0,0,w,h)
    g.fillStyle=cream;g.beginPath();g.arc(310,295,127,0,2*pi);g.fill()
    for(let i=0;i<22;i++)star(g,(i*73+18)%w,(i*i*135+27)%155,2+(i%4)*2,cream)
    for(let j=0;j<4;j++){
      g.fillStyle=[colors[1],colors[0],ink,night][j]
      g.beginPath();g.moveTo(0,h)
      for(let i=0;i<=w;i+=10)g.lineTo(i,376+68*j-56*sin(.012*i+3*j)-24*sin(.04*i+j))
      g.lineTo(w,h);g.fill()
    }
    if(variant===0){
      g.fillStyle=night;g.fillRect(0,474,530,46);g.fillRect(380,312,14,170)
      g.fillStyle=cream;g.beginPath();g.arc(387,300,31,0,2*pi);g.fill()
      g.fillStyle=ruby;g.fillRect(68,362,267,105)
      g.fillStyle=cream;g.fillRect(68,361,267,9);g.fillRect(68,429,267,6)
      for(let i=0;i<5;i++){g.fillStyle=ink;g.fillRect(80+50*i,379,43,39);g.fillStyle=peach;g.fillRect(81+50*i,384,34,26)}
      for(const a of [109,282]){g.fillStyle=night;g.beginPath();g.arc(a,462,22,0,pi*2);g.fill()}
    }else if(variant===1){
      for(let i=0;i<12;i++){g.strokeStyle='#ffe9ac';g.lineWidth=3;g.beginPath();g.moveTo(270+52*sin(i*7),359+8*i);g.lineTo(299+68*sin(i*7),359+8*i);g.stroke()}
      g.fillStyle=cream;g.beginPath();g.moveTo(145,302);g.lineTo(145,410);g.lineTo(213,410);g.closePath();g.fill()
      g.fillStyle=ruby;g.fillRect(121,414,105,14)
    }else{
      for(let i=0;i<7;i++){g.fillStyle=night;g.fillRect(12+87*i,(i%2)*49+340,54,199)}
    }
    words(g,['밤의 정류장','도착할 바다','석양으로'][variant],w*.5,611,76,cream,459)
    words(g,'한 여 름  기 획 전',w*.5,690,27,colors[2])
  },512,744))
  plane(root,artwork,0,0,.002,.75,1.09)
  return root
}

const cotton=new T.MeshStandardMaterial({vertexColors:true,roughness:1,side:T.DoubleSide})

// 물건을 받쳐 누르는 손과 손잡이를 감싸는 손을 구별한다. 손끝을 기준으로 움직이며,
// 손목부터 화면 밖 팔꿈치까지의 길이와 방향은 매 프레임 새로 맞춘다.
/** @param {boolean|'rail'} [grasp] */
export function workHand(parent,grasp=false,left=false){
  const base=group(parent),palm=group(base),s=left?-1:1
  const mesh=cached('work-glove'+grasp,()=>sculpt(grasp?'도구를 쥔 장갑':'물건을 누르는 장갑',({oval,sweep})=>{
    const skin='#e5e4dd',top='#faf8f1',tip='#fffdf6'
    const finger=(_,a)=>Math.abs(sin(a))>.82?'#c6c5c0':top
    if(grasp==='rail'){
      // 검표기 손잡이를 향해 한 마디씩 말려 들어가는 손. 끝은 손잡이 뒤에 숨긴다.
      oval(skin,.02,.022,.008,.052,.026,.036,.03)
      for(let i=0;i<4;i++){
        const x=(i-1.5)*.018
        const reach=[.024,.03,.028,.022][i]
        sweep(finger,[[x+.008,.029,-.006],[x,.026,.021],[x-.004,.003,.033],
          [x-.004,-reach,.022],[x-.002,-reach-.006,-.002],[x,-.017,-.014]],
          .0106,.0101,[1,0,0],t=>1.05-.25*t,14,8)
      }
      sweep(top,[[.054,.025,.009],[.039,.041,.027],[.019,.042,.039],[-.009,.032,.042],[-.021,.021,.042]],.014,.011,[0,0,1],t=>1.14-.24*t)
      oval(tip,-.021,.022,.041,.011,.012,.01,0,9,7)
      sweep('#a6a9ae',[[.053,.035,.024],[.042,.044,.023],[.029,.048,.017]],.0016,.0013,[0,0,1])
    }else if(grasp){
      oval(skin,.011,.022,-.003,.046,.024,.037)
      for(let i=0;i<4;i++){
        const x=(i-1.5)*.018,z=.035-.002*i
        sweep(finger,[[x,.022,-.012],[x-.003,.003,-z],[x,-.016,-.026],[x+.001,-.022,.009]],.011,.01,[1,0,0],t=>1.1-.26*t,10,7)
        oval(tip,x,-.021,.009,.009,.009,.009,0,8,6)
      }
      sweep(top,[[.039,.022,.008],[.019,.014,.032],[-.016,.006,.026],[-.027,-.005,.02]],.014,.013,[0,0,1],t=>1.15-.32*t)
      oval(tip,-.027,-.005,.02,.013,.011,.011)
    }else{
      oval(skin,.024,.024,-.003,.051,.021,.042,.03)
      for(let i=0;i<4;i++){
        const z=(1.5-i)*.019-.004,x=[-.077,-.083,-.073,-.058][i],y=.009+.003*(i%2)
        sweep(finger,[[.013,.024,z],[-.025,.024,z],[-.046,.017,z],[x,y,z-.003*i]],.011,.011,[0,0,1],t=>1.1-.23*t,11,7)
        oval(tip,x,y,z-.003*i,.009,.009,.009,0,9,6)
      }
      sweep(top,[[.047,.022,.017],[.026,.023,.043],[-.001,.019,.059],[-.027,.011,.059]],.014,.012,[0,0,1],t=>1.07-.33*t)
      oval(tip,-.027,.011,.059,.011,.009,.01)
    }
    oval(skin,.055,.024,0,.032,.024,.031)
    // 손등 곡면을 따르는 세 줄의 도드라진 재봉선. 손가락과 같은 메시를 써서 함께 굽힌다.
    const [x,y,z,w,h,d]=grasp==='rail'?[.02,.022,.008,.052,.026,.036]:
      grasp?[.011,.022,-.003,.046,.024,.037]:[.024,.024,-.003,.051,.021,.042]
    for(const row of [-1,0,1]){
      const line=[]
      for(let i=0;i<5;i++){
        const a=-.53+i*.244,b=row*(.43-i*.037)
        line.push([x+a*w,y+h*Math.sqrt(1-a*a-b*b)+.0003,z+b*d])
      }
      sweep((_,a)=>cos(a)>.55?tip:'#a9acb1',line,.00155,.00145,[0,1,0],true,8,6)
    }
  },cotton)).clone()
  // 계량 레버를 놓으면 손끝부터 펴진다. 같은 그립을 쓰는 고정식 검표기에는 적용하지 않는다.
  if(grasp==='rail'&&!left){
    const geo=mesh.geometry.clone(),pose=geo.getAttribute('position').clone()
    for(let i=0;i<pose.count;i++){
      const bend=T.MathUtils.smoothstep(.023-pose.getY(i),0,.064)
      pose.setXYZ(i,pose.getX(i)-.049*bend,pose.getY(i)+.035*bend,pose.getZ(i)-.018*bend)
    }
    geo.morphAttributes.position=[pose]
    mesh.geometry=geo
    mesh.updateMorphTargets()
  }
  palm.add(mesh)
  palm.scale.x=s
  // 손목에서 팔꿈치로 갈수록 두꺼워지는 단면과 접어 올린 소맷단을 한 메시로 공유한다.
  const arm=cached('usher-sleeve',()=>sculpt('영화관 근무복 소매',({shell,sweep,oval})=>{
    const pale=new T.Color('#dfa680'),tone=new T.Color('#b77a5d')
    // 손목 안쪽은 가늘고 팔꿈치 쪽으로 굽은 근육의 바깥 단면이 넓어진다.
    shell((j,a)=>tone.clone().lerp(pale,j<2?.23:.49+.32*cos(a-.22)+.087*sin(a*4+j*.31)),[
      [-.011,.024,.022],[.035,.026,.024],[.05,.025,.022],[.072,.028,.024,.001,-.001],
      [.098,.03,.027,.001,-.002],[.144,.034,.031,.002,-.002],[.191,.04,.035,.003,-.001],
      [.223,.043,.037,.003,.001],[.255,.044,.037,.003,.002],[.322,.046,.043,.002,.003],[.434,.042,.041,0,.006]
    ],22)
    for(const side of [-1,1])sweep('#d39771',[[side*.012,.048,.019],[side*.014,.075,.022],[side*.017,.118,.025],
      [side*.024,.215,.032]],.0013,.0013,[0,0,1],true,9,5)
    shell((j,a)=>j===1||j===4?navy:j===3?'#526288':cos(a*3)>.36?'#26375a':ink,[
      [.255,.043,.038,.002,.002],[.261,.05,.045,.002,.002],[.287,.053,.046,.003,.002],
      [.333,.055,.049,.002,.003],[.348,.051,.048,.004,.005],[.372,.054,.049,.003,.005],
      [.387,.063,.051,0,.006],[.422,.062,.053,0,.008],[.45,.057,.05,.003,.008],
      [.488,.062,.061,.003,.006],[.553,.067,.058,.002,.003],[.696,.07,.062,-.004],
      [.737,.063,.063,-.003],[.78,.071,.065],[1.04,.076,.071]
    ],20)
    for(const [i,y] of [.276,.314].entries()){
      shell(i?cream:brass,[[y,.056,.051,.003,.003],[y+.009,.056,.051,.003,.003]],20)
    }
    sweep('#566789',[[.024,.354,.048],[.03,.441,.048],[.028,.545,.055],[.02,.756,.058]],.002,.002,[1,0,0],undefined,7,5)
    oval(brass,.016,.378,.053,.006,.009,.003,0,9,5)
  })).clone()
  base.add(arm)
  // 손목을 감싸는 고무단은 손을 꺾을 때에도 팔의 방향을 따라간다.
  const band=cached('usher-glove-cuff',()=>sculpt('면장갑 손목 주름',({grid})=>{
    const folds=[[-.013,.023],[-.001,.031],[.008,.033],[.012,.031],[.015,.033],[.02,.0315],
      [.024,.03],[.027,.032],[.032,.031],[.035,.028],[.037,.026]]
    grid(26,folds.length-1,(u,_,i)=>{
      const a=u*2*pi,[y,r]=folds[i]
      const radius=r+.0012*sin(4*a+i*.32)+.0007*cos(9*a)
      const shade=i===3||i===6?'#acb0b3':i===9?'#8991a1':i===4||i===7?'#fdfcf4':'#e3e5e2'
      return [new T.Vector3(radius*sin(a),y+.0024*cos(3*a+i*.31),radius*cos(a)),shade]
    })
  },cotton)).clone()
  base.add(band)
  const up=new T.Vector3(0,1),wrist=new T.Vector3(),axis=new T.Vector3()
  const elbow=new T.Vector3()
  function pose(x,y,z,yaw=-.32,roll=0,reach=1,exit=null,relax=0){
    base.visible=true
    if(mesh.morphTargetInfluences)mesh.morphTargetInfluences[0]=relax
    palm.position.set(x,y,z)
    palm.rotation.set(0,yaw,roll,'YXZ')
    palm.scale.set(s*reach,reach,reach)
    wrist.set(.068*s,.024,0).multiplyScalar(reach).applyQuaternion(palm.quaternion).add(palm.position)
    if(exit)elbow.fromArray(exit)
    else elbow.set(.612*s*reach,wrist.y+.108*reach,.764*reach)
    axis.subVectors(elbow,wrist)
    arm.scale.set(reach,axis.length(),reach)
    arm.position.copy(wrist)
    arm.quaternion.setFromUnitVectors(up,axis.normalize())
    band.position.copy(wrist)
    band.scale.setScalar(reach)
    band.quaternion.copy(arm.quaternion)
  }
  return {base,pose}
}

// 뻥 튀긴 주름과 알맹이는 같은 기하를 돌려 재사용한다.
export function kernel(p,c,x,y,z,size){
  const shape=cached('popped',()=>{
    const geo=new T.SphereGeometry(1,9,6),a=geo.attributes.position
    for(let i=0;i<a.count;i++){
      const x=a.getX(i),y=a.getY(i),z=a.getZ(i)
      const lobe=1+.254*cos(3*Math.atan2(z,x)+y*1.5)*(1-y*y)+.148*sin(5*y+2*x)
      a.setXYZ(i,x*lobe,y*.89*lobe+.08*sin(4*z),z*lobe)
    }
    geo.computeVertexNormals()
    return geo
  })
  const piece=mesh(p,shape,c,x,y,z)
  piece.scale.setScalar(size)
  return piece
}

// 통은 위·아래 지름이 다르다. 관객이 다가올수록 안쪽의 팝콘 낱알이 드러난다.
const bucketArt=()=>cached('bucket',()=>decal((g,w,h)=>{
  g.fillStyle='#fff1ce';g.fillRect(0,0,w,h)
  for(let i=0;i<12;i++){g.fillStyle='#d73743';g.fillRect(i*w/12,0,w/24,h)}
  for(let i=0;i<2;i++){
    const x=w*(.25+.5*i)
    g.fillStyle='#edad67';g.beginPath();g.ellipse(x,h*.52,133,122,0,0,2*pi);g.fill()
    g.fillStyle='#22385b';g.beginPath();g.ellipse(x,h*.52,122,113,0,0,2*pi);g.fill()
    moon(g,x,h*.435,53,'#ffdb83');words(g,'달빛극장',x,h*.69,39,cream)
  }
  g.fillStyle='#df784b';g.fillRect(0,h*.91,w,h*.02);g.fillRect(0,h*.068,w,h*.02)
},1024,410))
export function bucket(p,x,y,z,scale=1){
  const root=group(p,x,y,z),shell=group(root),corn=group(root,0,.209,0)
  root.scale.setScalar(scale)
  const wall=mesh(shell,cached('tube',()=>new T.CylinderGeometry(.128,.094,.211,40,1,true)),bucketArt(),0,.106,0)
  wall.castShadow=true;wall.rotation.y=-pi/2
  rod(shell,'#e2bb83',0,.105,0,.126,.21,.093,40).material=cached('carton',()=>new T.MeshStandardMaterial({color:'#edc89f',side:T.BackSide}))
  rod(shell,cream,0,.005,0,.093,.009,.093,28)
  for(const [dy,r] of [[.006,.095],[.211,.128]])ring(shell,cream,0,dy,0,r,.005,40).rotation.x=pi/2
  shadow(root,0,.001,0,.33,.27)
  for(let i=0;i<77;i++){
    const a=i*2.399963,r=Math.sqrt(i/77)*.114
    const piece=kernel(corn,['#ffdb87','#ffefbc','#fff5d7','#ffd481'][i%4],r*cos(a),.041-r*.26+.008*sin(i*53),r*sin(a),.021)
    piece.rotation.set(i*.73,1.1,i*1.7)
    if(i%4===1)orb(corn,'#f1aa56',piece.position.x+.012,piece.position.y+.012,piece.position.z,.008,.008,.008,6)
  }
  rod(corn,'#f9cb73',0,-.098,0,.123,.2,.09,26)
  batch(corn);batch(shell)
  function flavour(sweet){
    for(const part of corn.children)part.material.color.set(sweet?'#e98e46':'#ffffff')
  }
  return {root,corn,flavour}
}
export function drink(p,x,y,z,scale=1){
  const root=group(p,x,y,z),shell=group(root)
  root.scale.setScalar(scale)
  const material=cached('cup',()=>decal((g,w,h)=>{
    g.fillStyle='#237883';g.fillRect(0,0,w,h)
    for(let i=0;i<11;i++)star(g,(i*51+19)%w,68+80*sin(i),20,mint)
    for(const X of [w*.25,w*.75])moon(g,X,h*.54,51,cream)
    g.fillStyle=peach;g.fillRect(0,h*.86,w,h*.05)
  },512,245))
  const tube=mesh(shell,cached('cupform',()=>new T.CylinderGeometry(.064,.046,.18,32,1,true)),material,0,.092,0)
  tube.castShadow=true;tube.rotation.y=-pi/2
  rod(shell,cream,0,.092,0,.063,.18,.045,32).material=cached('inner',()=>new T.MeshStandardMaterial({color:'#fff3c4',side:T.BackSide}))
  rod(shell,'#fff4ce',0,.005,0,.047,.01)
  ring(shell,cream,0,.184,0,.064,.003).rotation.x=pi/2
  shadow(root,0,.001,0,.19,.15)
  const liquid=rod(root,'#482535',0,.11,0,.061,.17,.043,32)
  const lid=group(root,0,.185,0)
  rod(lid,cream,0,.005,0,.067,.01,.068,30)
  rod(lid,'#ffdda6',0,.014,0,.058,.01,.063,30)
  ring(lid,cream,0,.019,0,.05,.0025).rotation.x=pi/2
  ring(lid,'#dfa971',0,.019,0,.012,.0016).rotation.x=pi/2
  const straw=group(lid,0,.016,0)
  straw.rotation.z=-.08
  rod(straw,ruby,0,.046,0,.005,.093,undefined,12)
  rod(straw,cream,0,.086,0,.0053,.009,undefined,12)
  rod(straw,'#731b27',0,.093,0,.0037,.0005,undefined,12)
  batch(lid);batch(shell)
  return {root,liquid,lid}
}
export function ticket(p,x,y,z,scale=1){
  const root=group(p,x,y,z)
  root.scale.setScalar(scale)
  const back=soft(root,'#dba975',0,0,-.004,.44,.23,.008,.003)
  const {o,write}=surface(root,0,0,.001,.438,.228,(g,w,h,text)=>{
    const [date,slot,hall,seat,film,done,large]=text.split('|')
    const stock=g.createLinearGradient(0,0,0,h)
    stock.addColorStop(0,'#ffd695');stock.addColorStop(.63,'#fff4d7');stock.addColorStop(1,'#ffe6b9')
    g.fillStyle=stock;g.fillRect(0,0,w,h)
    g.fillStyle='#20344d';g.fillRect(0,0,w,h*.267)
    g.fillStyle='#e59c5e';g.fillRect(0,h*.257,w,6)
    moon(g,57,60,39,'#ffbd85')
    words(g,film,283,64,57,cream,346)
    words(g,seat,708,64,57,'#ffca92',304)
    g.fillStyle='#847c7e'
    for(let i=0;i<4;i++)g.fillRect(494,7+30*i,4,15)
    for(let j=0;j<34;j++){g.fillStyle='#bb9069';g.fillRect(16+26*j,h*.71,14,3)}
    for(const x of [0,w]){g.fillStyle='#4d3428';g.beginPath();g.arc(x,h*.71,16,0,2*pi);g.fill()}
    for(const [i,v] of [date,slot+'회',hall+'관'].entries()){
      const X=w*(.183+i*.314)
      const marked=(Number(done)&(1<<i))!==0
      if(marked){
        g.fillStyle='#bde9cc';g.beginPath();g.roundRect(X-w*.148,h*.291,w*.295,h*.396,15);g.fill()
        g.strokeStyle='#13715c';g.lineWidth=9;g.lineCap='round'
        g.beginPath();g.moveTo(X+76,177);g.lineTo(X+88,188);g.lineTo(X+108,162);g.stroke()
      }
      words(g,['관람일','회차','상영관'][i],X-(marked?19:0),h*.366,large?57:51,'#553830',marked?174:217)
      words(g,v,X,h*.56,large?81:73,'#1a2641',257)
      if(i<2){g.fillStyle='#dcb08a';g.fillRect(X+w*.157,h*.31,4,h*.35)}
    }
    g.fillStyle=ink
    for(let k=0;k<89;k++)if(k%4!==1)g.fillRect(55+9*k,h*.762,4+(k*17%5),h*.147)
  },912,476)
  // 엄지가 누르는 오른쪽 모서리를 축으로 종이가 부드럽게 휜다.
  function bend(){
    const paper=new T.PlaneGeometry(1,1,18,3),a=paper.attributes.position
    for(let i=0;i<a.count;i++){
      const x=a.getX(i),y=a.getY(i)
      a.setZ(i,-.037*(x-.32)**2+.019*y*(x-.5))
    }
    paper.computeVertexNormals()
    o.geometry=paper
    o.material.side=T.DoubleSide
    back.visible=false
  }
  return {root,bend,update:(show,seat='F열 8번',date=show.date,count=0,large=false,mask=(1<<count)-1)=>write([date,show.slot,show.room,seat,show.movie,mask,large?'1':''].join('|'))}
}
