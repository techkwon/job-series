import * as T from './vendor/three.module.js'
import {sculpt} from './minjae.js'
import {forearm,faceArm} from './stage10-sleeve.js'

const {PI,sin,cos}=Math
const radius=.076,rise=.055,cy=.167
// 손잡이와 손가락 안쪽은 같은 타원체를 쓴다. 손목과 손은 도장과 함께 내려간다.
function surface(a,b){
  return new T.Vector3(radius*cos(a)*cos(b),cy+rise*sin(a)*cos(b),radius*sin(b))
}
function outside(p){
  return new T.Vector3(p.x/(radius*radius),(p.y-cy)/(rise*rise),p.z/(radius*radius)).normalize()
}

export function stampGrip(stamp){
  const knob=sculpt('접수 도장 · 손잡이',({grid})=>{
    grid(64,32,(u,v)=>[surface(2*PI*u,(v-.5)*PI),'#bd352c'])
  })
  stamp.add(knob)
  const base='#efaf82',light='#ffcea2',crease='#ce784f'
  const hand=sculpt('도장을 감싼 오른손',({sweep,oval})=>{
    oval(base,.081,.187,.015,.051,.041,.064,-.116,24,16)
    oval(light,.103,.189,.031,.041,.034,.051,.04,22,15)
    oval(base,.128,.18,.037,.042,.033,.043,0,18,11)
    for(let i=0;i<3;i++)sweep('#db9465',[
      [.12+i*.005,.212,.018],[.123+i*.005,.213,.037],[.127+i*.005,.206,.058]
    ],.00072,.0006,[0,1,0],true,7,5)
  })
  // 손바닥 안쪽은 단단한 손잡이에서 멈추고, 볼록한 손등만 바깥에 남긴다.
  const palm=hand.geometry.attributes.position
  for(let i=0;i<palm.count;i++){
    const x=palm.getX(i),y=palm.getY(i)-cy,z=palm.getZ(i)
    const len=Math.hypot(x/radius,y/rise,z/radius)
    if(len<1.008)palm.setXYZ(i,x*1.008/len,cy+y*1.008/len,z*1.008/len)
  }
  hand.geometry.computeVertexNormals()
  stamp.add(hand)
  for(let i=0;i<5;i++){
    const thumb=i===4
    const b=[-.584,-.199,.18,.521][i]
    const start=[.625,.58,.557,.511][i],end=[3.34,3.65,3.47,2.93][i]
    const make=t=>thumb?surface(.018-.368*t,.457+1.08*t):surface(start+(end-start)*t,b)
    const finger=sculpt(thumb?'도장 엄지':'도장 손가락 '+(i+1),({grid,oval,sweep})=>{
      const r=thumb?.018:.014-i*.00057
      // 단면 안쪽 첫 정점을 손잡이에 두고 나머지 정점을 바깥으로 감는다.
      const n=24
      grid(12,n,(u,v)=>{
        const p=make(v),normal=outside(p)
        const tangent=make(v+.001).sub(make(v-.001)).normalize()
        const lateral=tangent.cross(normal).normalize()
        const breadth=r*(1.075-.139*v+.056*cos(4.5*PI*v))
        const a=u*2*PI
        const out=p.addScaledVector(normal,breadth*(1-cos(a))).addScaledVector(lateral,breadth*sin(a))
        const tint=new T.Color(light).lerp(new T.Color(base),.41+.38*sin(a)).lerp(new T.Color(crease),.28*Math.max(0,cos(a))**2)
        return [out,tint]
      })
      const p=make(1),normal=outside(p)
      const endPoint=p.clone().addScaledVector(normal,r*.963)
      oval(light,endPoint.x,endPoint.y,endPoint.z,r*.91,r*.92,r*.95,0,14,9)
      const tip=p.clone().addScaledVector(normal,r*1.78)
      if(thumb)oval('#ffe2be',tip.x,tip.y,tip.z,.011,.009,.002,.17,13,7)
      else oval('#ffe1c2',tip.x,tip.y,tip.z,.002,.009,.007,-.18,13,7)
      const q=make(0)
      q.addScaledVector(outside(q),r*1.11)
      const z=thumb?.059:q.z
      sweep(base,[[.116,.187,z*.64+.019],[.097,thumb?.184:.203,z*.88+.009],[q.x,q.y,q.z]],
         r*1.109,r*1.143,[0,1,0],false,10,10)
      for(const f of [.32,.67]){
        const p=make(f),normal=outside(p)
        const t=make(f+.002).sub(make(f-.002)).normalize().cross(normal)
        const top=p.addScaledVector(normal,r*1.94)
        const points=[-.55,0,.55].map(s=>top.clone().addScaledVector(t,s*r).addScaledVector(normal,-s*s*.53*r).toArray())
        sweep('#d6946d',points,.00063,.00065,[0,1,0],true,6,5)
      }
    })
    stamp.add(finger)
  }
  const arm=forearm(1)
  arm.position.set(.13,.182,.039)
  stamp.add(arm)
  const direction=new T.Vector3()
  return down=>{
    const a=stamp.rotation.y
    const x=.59,z=.316
    faceArm(arm,direction.set(cos(a)*x-sin(a)*z,-.074+.11*down,sin(a)*x+cos(a)*z))
  }
}
