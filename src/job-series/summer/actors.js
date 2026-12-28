import * as T from './vendor/three.module.js'
import {makeMinjae} from './minjae.js'
import {makeBarista,makeGuest} from './barista.js'
import {makeSora} from './sora.js'
import {isUniform,wear} from './actor-uniforms.js'
import {jinwooHead} from './actor-jinwoo.js'

const {sin,cos}=Math
const {lerp,clamp}=T.MathUtils
const weight=v=>clamp(v||0,0,1)
// 안내할 때는 주먹을 쥐지 않고 손끝을 펴며, 박수 때는 두 손바닥이 마주 본다.
const show=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(
  new T.Vector3(0,-1,0),new T.Vector3(-.6,0,-.8),new T.Vector3(.8,0,-.6)))
const cheer=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),-2.43)
const prev=new T.Vector3(),next=new T.Vector3()
function gesture(palm,amount,rotation){
  palm.position.set(0,0,0)
  if(!amount)return
  prev.set(0,.053,0).applyQuaternion(palm.quaternion)
  palm.quaternion.slerp(rotation,amount)
  next.set(0,.053,0).applyQuaternion(palm.quaternion)
  palm.position.subVectors(prev,next)
  palm.morphTargetInfluences[0]=lerp(palm.morphTargetInfluences[0],.44,amount)
  palm.morphTargetInfluences[1]*=1-amount
}

// 1편과 같은 얼굴색이 손과 손목에도 이어진다.
const tints=new Map()
function warmSkin(a){
  a.root.traverse(part=>{
    if(part.name!=='hand'&&part.name!=='forearm')return
    const key=part.geometry.uuid
    if(!tints.has(key)){
      const geo=part.geometry.clone(),c=geo.attributes.color
      for(let i=0;i<c.count;i++)c.setXYZ(i,c.getX(i)*.9,c.getY(i)*.72,c.getZ(i)*.58)
      tints.set(key,geo)
    }
    part.geometry=tints.get(key)
  })
}
export function actor(id='jinwoo',outfit='street'){
  const guest=/^guest[0-5]$/.test(id)?Number(id.at(-1)):-1
  const casual=outfit==='street'||!isUniform(outfit)
  const jin=id==='jinwoo'
  // 등장 순서와 무관하도록 각 인물에 고유한 깜빡임 시점을 둔다.
  const offbeat=guest>=0?.29+guest*.523:id==='seoyun'?1.88:0
  const a=guest>=0?(guest===2?makeSora():makeGuest(guest)):id==='seoyun'?makeBarista('street'):makeMinjae(id==='minjae'&&casual?'street':'shirt')
  const {root,head,handL,handR}=a
  const face=jin?jinwooHead(head):null
  if(jin){root.name='김진우';warmSkin(a)}
  const clothes=!casual||jin?wear(a,guest>=0?'동료':root.name.slice(-2),casual?'street':outfit):null
  const left=[0,0,0],right=[0,0,0]
  function animate(t,pose={}){
    const wave=weight(pose.wave),walk=weight(pose.walk),carry=weight(pose.carry)
    const clap=weight(pose.clap),point=weight(pose.point),nod=weight(pose.nod)
    const smile=weight(pose.smile),talk=weight(pose.talk)
    const headTurn=pose.yaw||0,pitch=(pose.pitch||0)+nod*(.11+.105*sin(6.4*t))
    const stride=walk*sin(t*7.05),rise=.014*walk*(1-Math.abs(sin(t*7.05)))+.0025*sin(t*2.25)
    if(clothes){
      const {folds,bag}=clothes
      if(bag)bag.visible=!pose.sit
      folds[0]=pose.sit?1:0
      folds[1]=pose.sit?0:Math.max(0,-stride)
      folds[2]=pose.sit?0:Math.max(0,stride)
    }
    for(const s of [-1,1]){
      const h=s<0?left:right
      h[0]=lerp(s*.263,s*.144,carry)
      h[1]=lerp(.732+rise+.038*Math.abs(stride),1.045+rise,carry)
      h[2]=lerp(.074-s*stride*.225,.353,carry)
      if(s<0 && wave){
        h[0]=lerp(h[0],-.382+.043*sin(5.3*t),wave)
        h[1]=lerp(h[1],1.466+.013*cos(t*5.3),wave)
        h[2]=lerp(h[2],.223,wave)
      }
      if(s>0 && point){
        h[0]=lerp(h[0],.571,point)
        h[1]=lerp(h[1],1.275+rise,point)
        h[2]=lerp(h[2],.374,point)
      }
      if(clap){
        h[0]=lerp(h[0],s*(.022+.178*(.5+.5*cos(t*13.1))),clap)
        h[1]=lerp(h[1],1.217+rise,clap)
        h[2]=lerp(h[2],.318,clap)
      }
      if(pose.sit)h[1]-=.335
    }
    a.animate(t,{wave,smile,walk,talk,yaw:headTurn,pitch,sit:pose.sit,
      offbeat,gaze:pose.gaze,gazeY:pose.gazeY,surprise:weight(pose.surprise),
      left:pose.left||((carry||wave||clap)?left:null),
      right:pose.right||((carry||point||clap)?right:null)})
    gesture(handL.children[0],clap,cheer)
    gesture(handR.children[0],clap||point,clap?cheer:show)
    if(face)face(t,smile,talk,clamp(pose.gaze??(.17*sin(t*1.86)+headTurn*.72),-1,1),weight(pose.surprise))
  }
  animate(0)
  return {root,head,handL,handR,animate}
}
