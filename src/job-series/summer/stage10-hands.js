import * as T from './vendor/three.module.js'
import {handOcclusion} from './minjae.js'
import {group} from './kit.js'
import {rod,rail,orb} from './stage10-food.js'
import {batch} from './batch.js'
import {forearm,faceArm} from './stage10-sleeve.js'

// 근무자 시점이라 화면 왼쪽이 앞에서 본 배우의 오른쪽 관절이다.
// 일하는 손과 물줄기 끝, 세척용 천의 실제 위치를 매 프레임 함께 옮긴다.
const cleanGlove=new T.MeshStandardMaterial({color:'#f4fff8',roughness:.63,side:T.DoubleSide})
// 손목 고무와 손꿈치에는 정점 색이 없으므로 장갑 손에만 별도 재질을 쓴다.
const gloveSkin=cleanGlove.clone()
gloveSkin.vertexColors=true
const gloveShapes=new WeakMap()
function gloveShape(source,s){
  if(gloveShapes.has(source))return gloveShapes.get(source)
  const geo=new T.BufferGeometry(),p=source.attributes.position
  const rgb=new Float32Array(p.count*3)
  const white=new T.Color('#ffffff'),fold=new T.Color('#927d76'),c=new T.Color()
  for(let i=0;i<p.count;i++){
    c.copy(white).lerp(fold,handOcclusion(p.getX(i),p.getY(i),p.getZ(i),s))
    c.toArray(rgb,i*3)
  }
  geo.setIndex(source.index)
  geo.setAttribute('position',p)
  geo.setAttribute('normal',source.attributes.normal)
  geo.setAttribute('color',new T.BufferAttribute(rgb,3))
  geo.morphAttributes.position=source.morphAttributes.position
  geo.morphAttributes.normal=source.morphAttributes.normal
  gloveShapes.set(source,geo)
  return geo
}

export function workHands(parent,actors,glove=false,cleaning=false){
  const g=group(parent)
  const matrix=new T.Matrix4()
  const X=new T.Vector3(),Y=new T.Vector3(),Z=new T.Vector3()
  const elbow=new T.Vector3(),wrist=new T.Vector3()
  const palms=[-1,1].map(side=>{
    const grip=side<0?'handR':'handL'
    const palm=actors.minjae[grip].children[0].clone()
    if(glove){
      palm.material=gloveSkin
      palm.geometry=gloveShape(palm.geometry,-side) // 화면 왼쪽(side=-1)은 handR(s=1)
    }
    const arm=forearm(side,false,glove)
    const pale=arm.geometry,warm=forearm(side,true).geometry
    const heel=glove?orb(g,cleanGlove,0,0,0,.039,.041,.042):null
    g.add(palm,arm)
    return (role,x,y,z,sideReach,downward,turn,spread,curl)=>{
      const source=actors[role]
      palm.visible=arm.visible=Number.isFinite(x)
      if(heel)heel.visible=palm.visible
      if(!palm.visible)return
      if(!glove)palm.geometry=source[grip].children[0].geometry
      arm.geometry=role==='jinwoo'?warm:pale
      const size=cleaning?1.16:1.33
      palm.scale.setScalar(size)
      palm.morphTargetInfluences[0]=spread
      palm.morphTargetInfluences[1]=curl
      palm.position.set(x,y,z)
      Y.set(side*sideReach,downward,1).normalize()
      Z.set(-side,turn,.04)
      X.crossVectors(Y,Z).normalize()
      Z.crossVectors(X,Y)
      palm.quaternion.setFromRotationMatrix(matrix.makeBasis(X,Y,Z))
      wrist.copy(palm.position).addScaledVector(Y,.047*size)
      if(glove)elbow.set(side*Math.max(.443,side*wrist.x+.192),.171,Math.max(.819,wrist.z+.398))
      else elbow.set(side*(cleaning?.633:.43),cleaning?.137:.169,cleaning?.556:.693)
      if(!glove&&z>.64)elbow.z=Math.max(elbow.z,wrist.z+.357)
      arm.position.copy(wrist)
      faceArm(arm,Y.subVectors(elbow,wrist))
      if(heel)heel.position.lerpVectors(wrist,palm.position,.47)
    }
  })
  function draw(role,left=[],right=[]){
    palms[0](role,...left)
    palms[1](role,...right)
  }
  return draw
}

// 패티는 뒤집개로 받치고 다른 재료는 집게로 잡는다. 접점의 회전·너비에 손잡이와 장갑을 맞춘다.
export function kitchenGrip(parent,actors){
  const rig=group(parent),hands=workHands(rig,actors,true),tool=group(rig)
  const steel='#b7d1d9',dark='#3b4d5b'
  const server=group(tool)
  rail(server,steel,0,-.008,.014,.228,.016,.278,.027)
  for(let j=-2;j<=2;j++)rail(server,dark,.036*j,.001,.014,.012,.002,.192,.005)
  rail(server,steel,0,.019,.198,.051,.016,.139,.006).rotation.x=-.42
  rail(server,'#96323a',0,.072,.335,.061,.052,.207,.022).rotation.x=-.282
  for(const z of [.27,.396])rod(server,steel,0,.099+(z-.33)*.28,z,.01,.008)
  batch(server)
  const tongs=group(tool)
  for(const side of [-1,1]){
    const arm=group(tongs,side*.018,.077,.336)
    arm.rotation.y=-side*.438
    arm.rotation.x=-.21
    rail(arm,dark,0,.0,-.131,.012,.024,.368,.006)
    rail(arm,steel,0,.004,-.2,.014,.023,.232,.006)
    rail(arm,'#377d79',0,0,-.022,.026,.042,.166,.009)
    const end=group(arm,0,.006,-.315)
    end.rotation.y=side*.438
    rail(end,steel,0,0,-.037,.023,.037,.113,.009)
    for(let j=0;j<4;j++)rod(end,steel,-.008*side,.003,-.073+.026*j,.011,.033)
  }
  rod(tongs,steel,0,.081,.368,.019,.043)
  batch(tongs)
  const resting=[server.clone(),tongs.clone()]
  for(const [i,part] of resting.entries()){
    parent.add(part)
    part.scale.setScalar(.89)
    part.position.set(i?.553:-.553,.089,.172)
    part.rotation.y=i?.079:-.079
  }
  function park(){
    rig.visible=false
    for(const part of resting)part.visible=true
  }
  function pick(role,pos,kind,side,size,release){
    rig.visible=true
    const patty=kind==='patty'
    tongs.visible=!patty;server.visible=patty
    resting[patty?0:1].visible=false
    // 바깥 칸을 집을 때는 손잡이가 화면 바깥으로 향하지 않도록 손목을 안쪽으로 세운다.
    const yaw=side*(.676-.714*T.MathUtils.smoothstep(Math.abs(pos.x),.035,.388))*(1-.56*release)
    const retreat=(release**2)*.139
    const s=size/1.73
    tool.scale.set(s,1,s)
    tool.rotation.y=yaw
    const x=pos.x+Math.sin(yaw)*retreat,z=pos.z+Math.cos(yaw)*retreat
    tool.position.set(x,pos.y+(patty?0:kind==='crown'?.014:.004)+.16*release,z)
    const hand=[x+Math.sin(yaw)*.342*s,tool.position.y+.104,z+Math.cos(yaw)*.342*s,.779,.246,-.317,.053,.848]
    hands(role,side===1?[]:hand,side===1?hand:[])
  }
  return {rig,pick,park}
}

