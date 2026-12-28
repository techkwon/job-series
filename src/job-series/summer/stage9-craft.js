import * as T from './vendor/three.module.js'
import {at,mesh,plane,group,mat,decal,words,box} from './kit.js'

export const ink='#29223f',iron='#3a344b',ice='#83e5e2',milk='#ffefca',gold='#ffbd57',rose='#ee7675',berry='#895cc1'
export const {PI,sin,cos}=Math
export const vec=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
export const lit=c=>mat(c,false)
const finishes=new Map()
// 색과 거칠기가 같으면 재질을 재사용한다. 공유 재질이므로 반환값을 수정하지 않는다.
export function finish(color,roughness=.5){
  const key=color+'/'+roughness
  if(!finishes.has(key))finishes.set(key,new T.MeshStandardMaterial({color,roughness}))
  return finishes.get(key)
}
const rounded=new Map(),forms=new Map()
function shape(key,make){
  if(!forms.has(key))forms.set(key,make())
  return forms.get(key)
}

// 반지름만큼 압축한 상자 바깥의 점을 모서리 곡면으로 보내 빛을 받는 테두리를 만든다.
export function soft(g,color,x,y,z,w,h,d,r=.025){
  r=Math.min(r,w/2,h/2,d/2)
  const k=[w,h,d,r].join(',')
  if(!rounded.has(k)){
    const geo=new T.BoxGeometry(w,h,d,4,4,4)
    const {position,normal}=geo.attributes
    const limit=vec(w/2-r,h/2-r,d/2-r),minus=limit.clone().negate()
    const p=vec(),q=vec(),v=vec()
    for(let i=0;i<position.count;i++){
      p.fromBufferAttribute(position,i)
      for(const axis of ['x','y','z']){
        const edge=limit[axis]+r
        if(Math.abs(p[axis])>edge*.1&&Math.abs(p[axis])<edge*.9)p[axis]=Math.sign(p[axis])*limit[axis]
      }
      q.copy(p).clamp(minus,limit)
      v.subVectors(p,q).normalize()
      q.addScaledVector(v,r)
      position.setXYZ(i,q.x,q.y,q.z)
      normal.setXYZ(i,v.x,v.y,v.z)
    }
    rounded.set(k,geo)
  }
  return mesh(g,rounded.get(k),color,x,y,z)
}
export function rod(g,c,x,y,z,r,h,n=16,tip=1){
  const o=mesh(g,shape('r'+n+','+tip,()=>new T.CylinderGeometry(tip,1,1,n)),c,x,y,z)
  o.scale.set(r,h,r)
  return o
}
export function disk(g,c,x,y,z,r,d,n=24){
  const o=rod(g,c,x,y,z,r,d,n)
  o.rotation.x=PI/2
  return o
}
export function ball(g,c,x,y,z,a,b=a,d=a){
  const o=mesh(g,shape('ball',()=>new T.SphereGeometry(1,14,9)),c,x,y,z)
  o.scale.set(a,b,d)
  return o
}
const up=vec(0,1,0)
export function bar(g,c,a,b,r=.014,n=8){
  const v=vec().fromArray(a),w=vec().fromArray(b)
  const mid=v.clone().lerp(w,.5),length=w.distanceTo(v)
  const o=rod(g,c,mid.x,mid.y,mid.z,r,length,n)
  o.quaternion.setFromUnitVectors(up,w.sub(v).normalize())
  return o
}
export function arc(g,c,x,y,z,r,tube,n=36){
  const o=mesh(g,shape('arc'+[r,tube,n].join(','),()=>new T.TorusGeometry(r,tube,7,n)),c,x,y,z)
  return o
}
export function emblem(g,c,x,y,z,size){
  const geo=shape('star',()=>{
    const s=new T.Shape()
    for(let i=0;i<10;i++){
      const a=i*PI/5+PI/2,r=i%2?.53:1
      if(i)s.lineTo(cos(a)*r,sin(a)*r)
      else s.moveTo(0,1)
    }
    s.closePath()
    return new T.ExtrudeGeometry(s,{depth:.145,bevelThickness:.04,bevelSize:.055,bevelSegments:2})
  })
  const o=mesh(g,geo,c,x,y,z)
  o.scale.setScalar(size)
  return o
}
export function sign(g,text,x,y,z,w,h,c=milk,bg=''){
  const sy=128,sx=Math.max(128,Math.min(1024,Math.floor(w/h*sy)))
  return plane(g,decal((ctx,a,b)=>{
    if(bg){ctx.fillStyle=bg;ctx.fillRect(0,0,a,b)}
    words(ctx,text,a/2,b*.515,b*.78,c,a*.94)
  },sx,sy),x,y,z,w,h)
}
// CPU에서 그린 기계 표시는 내용이 달라지는 순간에만 다시 전송한다.
export function live(g,x,y,z,w,h,sx=768,sy=256){
  const material=decal(()=>{},sx,sy)
  const canvas=material.map.image
  const ctx=canvas.getContext('2d')
  const face=plane(g,material,x,y,z,w,h)
  let key
  function draw(value,fn){
    if(key===value)return
    key=value
    ctx.clearRect(0,0,sx,sy)
    ctx.save();fn(ctx,sx,sy);ctx.restore()
    material.map.needsUpdate=true
  }
  const put=(label,c=ink,bg='')=>draw(label+c+bg,(p,a,b)=>{
    if(bg){p.fillStyle=bg;p.fillRect(0,0,a,b)}
    words(p,label,a/2,b*.52,b*.8,c,a*.94)
  })
  return {face,draw,put}
}

let fade
function radial(){
  if(!fade){
    fade=decal((g,w,h)=>{
      const ramp=g.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2)
      ;[[0,1],[.12,.81],[.29,.53],[.58,.19],[.82,.04],[1,0]].forEach(([p,a])=>ramp.addColorStop(p,'rgba(255,255,255,'+a+')'))
      g.fillStyle=ramp;g.fillRect(0,0,w,h)
    },96,96).map
  }
  return fade
}
export function shade(g,x,y,z,w,d,alpha=.48){
  const material=new T.MeshBasicMaterial({map:radial(),color:'#160e2d',transparent:true,opacity:alpha,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1})
  const o=plane(g,material,x,y,z,w,d)
  o.rotation.x=-PI/2
  return o
}
export function halo(g,c,x,y,z,size,opacity=.55){
  const material=new T.SpriteMaterial({map:radial(),color:c,transparent:true,opacity,depthWrite:false,blending:T.AdditiveBlending})
  const o=at(g,new T.Sprite(material),x,y,z)
  o.scale.set(size,size,1)
  return o
}

export function walkie(parent){
  const s=group(parent)
  soft(s,ink,0,.022,0,.084,.155,.048,.011)
  soft(s,iron,0,.025,.024,.073,.125,.012,.008)
  rod(s,iron,-.029,.142,0,.006,.108,10,.79)
  rod(s,ink,-.029,.107,0,.01,.032,10,.84)
  rod(s,gold,-.029,.185,0,.0055,.006,10)
  for(let i=0;i<2;i++)rod(s,i?iron:ink,.003+i*.023,.105,0,.009,.017,14)
  soft(s,lit('#a2ead7'),0,.063,.032,.056,.021,.005,.002)
  for(let i=0;i<4;i++)box(s,lit('#165058'),.004+.005*i,.059+.0013*i,.035,.003,.004+.0026*i,.001)
  for(const x of [-.02,-.012])soft(s,lit(ink),x,.063,.035,.004,.011,.002,.001)
  box(s,gold,-.042,.031,0,.007,.037,.019)
  box(s,'#5e527a',0,-.033,.028,.061,.006,.006)
  for(let i=0;i<4;i++)soft(s,ink,0,.032-i*.009,.032,.05,.004,.005,.002)
  for(let i=-1;i<2;i++)disk(s,i===0?rose:gold,.02*i,-.015,.032,.006,.005,8)
  return s
}

export function plectrum(g,c=gold){
  const h=group(g)
  rod(h,'#e3af76',0,.108,0,.008,.366,10,.74)
  ball(h,c,0,.296,0,.009,.014,.009)
  rod(h,ink,0,-.022,0,.009,.072,10)
  return h
}
export function prop(g,id){
  const o=group(g)
  if(id==='sticks'){
    for(const s of [-1,1]){
      const stick=plectrum(o,milk)
      stick.position.set(.047*s,-.13,0)
      stick.rotation.z=-.16*s
    }
  }else if(id==='ring'){
    arc(o,rose,0,0,0,.151,.018)
    arc(o,milk,0,0,.013,.145,.005)
    for(let i=0;i<10;i++){
      const q=i*PI/5
      const h=group(o,.153*sin(q),.153*cos(q),0)
      h.rotation.z=-q
      for(const j of [-1,1])rod(h,'#e9c079',j*.011,0,0,.027,.008,12,.67).rotation.z=PI/2
    }
  }else if(id==='egg'){
    rod(o,'#bc784e',0,-.073,0,.024,.234,16,1.18)
    ball(o,ice,0,.07,0,.092,.116,.092)
    rod(o,gold,0,.07,0,.094,.026,24)
    for(const s of [-1,1])rod(o,rose,0,.07+s*.023,0,.092,.015,24)
  }else if(id==='bell'){
    rod(o,'#92543c',0,.097,0,.023,.186,16,.82)
    ball(o,'#b65d42',0,.182,0,.029)
    rod(o,'#f9af48',0,-.051,0,.112,.193,28,.46)
    ball(o,gold,0,.026,0,.069,.052,.069)
    rod(o,'#ffcc70',0,-.142,0,.122,.032,28,1)
    rod(o,'#703e39',0,-.159,0,.098,.009,24)
    ball(o,'#bf7954',0,-.167,0,.023)
  }else if(id==='bottle'){
    rod(o,'#93d5fa',0,-.02,0,.071,.266,22)
    rod(o,'#b2e4fa',0,.13,0,.071,.05,22,.45)
    rod(o,'#3556a3',0,.172,0,.037,.044,22)
    rod(o,'#3a8bc3',0,-.009,0,.073,.107,22)
    emblem(o,milk,0,-.009,.077,.037)
  }
  return o
}
export function spot(local,id,x=0,y=0,z=0){
  const pt=local.localToWorld(vec(x,y,z))
  return {id,x:pt.x,y:pt.y,z:pt.z}
}
