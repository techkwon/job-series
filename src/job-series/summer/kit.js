import * as T from './vendor/three.module.js'

const materials=new Map()
const cube=new T.BoxGeometry(),quad=new T.PlaneGeometry()
export function mat(color,lit=true){
  const key=color+String(lit)
  if(!materials.has(key))materials.set(key,lit?new T.MeshStandardMaterial({color,roughness:.78}):new T.MeshBasicMaterial({color}))
  return materials.get(key)
}
export function at(parent,o,x=0,y=0,z=0){
  o.position.set(x,y,z)
  parent.add(o)
  return o
}
export const group=(parent,...coords)=>at(parent,new T.Group(),...coords)
export function mesh(parent,geo,c,x,y,z){
  const o=new T.Mesh(geo,typeof c==='string'?mat(c):c)
  o.castShadow=o.receiveShadow=!!o.material.isMeshStandardMaterial
  return at(parent,o,x,y,z)
}
export function box(parent,color,x,y,z,w,h,d){
  const o=mesh(parent,cube,color,x,y,z)
  o.scale.set(w,h,d)
  return o
}
export function plane(parent,m,x,y,z,w,h){
  const o=mesh(parent,quad,m,x,y,z)
  o.scale.set(w,h,1)
  return o
}
export function decal(draw,width=512,height=256){
  const c=document.createElement('canvas')
  c.width=width;c.height=height
  const g=c.getContext('2d')
  g.textAlign='center';g.textBaseline='middle'
  draw(g,width,height)
  const map=new T.CanvasTexture(c)
  map.colorSpace=T.SRGBColorSpace
  map.anisotropy=4
  return new T.MeshBasicMaterial({map,transparent:true,alphaTest:.22})
}
export function words(g,text,x,y,size,c,limit=1000){
  g.fillStyle=c
  g.font='850 '+size+'px P, Apple SD Gothic Neo, sans-serif'
  g.fillText(text,x,y,limit)
}
export function star(g,x,y,r,c){
  g.fillStyle=c;g.beginPath()
  for(let i=0;i<10;i++){
    const a=i*Math.PI/5-Math.PI/2,rad=i%2?r*.49:r
    g.lineTo(x+Math.cos(a)*rad,y+Math.sin(a)*rad)
  }
  g.closePath();g.fill()
}
export function view(camera,aspect,eye,target,fov,span,shift=0,side=0){
  camera.clearViewOffset()
  camera.aspect=aspect
  camera.position.fromArray(eye)
  camera.lookAt(...target)
  const distance=camera.position.distanceTo(new T.Vector3(...target))
  camera.fov=Math.max(fov,360/Math.PI*Math.atan(span/(2*distance*aspect)))
  camera.setViewOffset(aspect*1000,1000,side*aspect*1000,shift*1000,aspect*1000,1000)
  camera.updateProjectionMatrix()
  camera.updateMatrixWorld()
}
export const ease=(t,a=0,b=1)=>T.MathUtils.smoothstep(t,a,b)
export const mix=T.MathUtils.lerp

// 물체 중심의 화면상 깊이를 보존한다. 카메라 시점과 원래 자세를 결정한 뒤 호출한다.
// 놓을 때는 실제 손끝부터 기존 애니메이션에 합류한다. 키보드·단일 클릭 경로에는 영향이 없다.
const dragPoint=new T.Vector3()
export function dragTo(f,object,lift=0){
  const grab=f.dragSource||f.hit?.dragSource
  if(!grab||!object?.parent)return false
  const w=f.dragSource?1:f.reduced?0:1-ease(f.hit?.elapsed??.2,0,.12)
  if(w<=0)return false
  object.getWorldPosition(dragPoint).project(f.camera)
  if(!Number.isFinite(dragPoint.z)||Math.abs(dragPoint.z)>1)return false
  dragPoint.set(grab.x*2-1,1-grab.y*2,dragPoint.z).unproject(f.camera)
  if(lift)dragPoint.lerp(f.camera.position,lift)
  object.parent.worldToLocal(dragPoint)
  object.position.lerp(dragPoint,w)
  grab.follows=true
  return true
}
export function lamps(scene){
  scene.background=new T.Color('#223342')
  const key=at(scene,new T.DirectionalLight('#fff0d2',2.18),-3,7,4)
  key.castShadow=true
  Object.assign(key.shadow.camera,{left:-4,right:4,top:4,bottom:-4,near:.1,far:20})
  key.shadow.mapSize.set(1024,1024)
  key.shadow.bias=-.0003;key.shadow.normalBias=.005
  scene.add(new T.HemisphereLight('#fffbe9','#b5a9c8',1.82))
  at(scene,new T.DirectionalLight('#9edffd',.88),4,2,-4)
}
