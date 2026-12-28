export function origin(){return {x:0,z:-3.18,yaw:0,speed:0}}
export function table(n){
  const side=n===1||n===4?-1:1
  return {x:side*.78,z:n<=2?-1.62:1.54,yaw:side*Math.PI/2}
}
// 실제 카트의 폭과 쟁반의 돌출부를 합친 여유 공간이다.
// 수동과 자동 보행 모두 같은 통과 지점과 금지 구역을 쓴다.
export const openSide=lane=>-.63*lane.cartSide
export const obstructed=(x,z,lane)=>!!lane&&Math.abs(z-lane.at)<.421&&x*lane.cartSide>-.316
export function nearest(pos,lane=null){
  if(lane&&pos.z<lane.at+.438)return 0
  for(let i=1;i<=4;i++){
    const p=table(i)
    if(Math.hypot(pos.x-p.x,pos.z-p.z)<.65)return i
  }
  return 0
}
export const arrows={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0],KeyW:[0,-1],KeyA:[-1,0],KeyS:[0,1],KeyD:[1,0]}
function clamp(value,min,max){return Math.min(max,Math.max(min,value))}
export function walk(pos,keys,pad,dt,lane=null){
  let [x,z]=pad
  for(const key of keys){const a=arrows[key];if(a){x+=a[0];z+=a[1]}}
  const l=Math.max(1,Math.hypot(x,z))
  x/=l;z/=l
  const rawX=clamp(pos.x+x*dt*2.55,-.815,.815),rawZ=clamp(pos.z+z*dt*2.55,-3.29,2.72)
  let nx=rawX,nz=rawZ
  if(obstructed(nx,pos.z,lane))nx=pos.x
  if(obstructed(nx,nz,lane)||lane&&nx*lane.cartSide>-.316&&(pos.z-lane.at)*(nz-lane.at)<0)nz=pos.z
  const dx=nx-pos.x,dz=nz-pos.z
  pos.x=nx;pos.z=nz
  pos.speed=Math.min(1,Math.hypot(dx,dz)/(dt*2.55))
  if(pos.speed>.01)pos.yaw=Math.atan2(dx,dz)
  return rawX!==nx||rawZ!==nz
}
export function route(pos,no,lane=null){
  const goal=table(no),a={...pos}
  const points=[]
  if(lane&&pos.z<lane.at+.492){
    const x=openSide(lane)
    points.push({x,z:pos.z},{x,z:lane.at+.492},{x:0,z:lane.at+.492})
  }else if(Math.abs(pos.z-goal.z)>=.4)points.push({x:0,z:pos.z})
  if(points.length)points.push({x:0,z:goal.z})
  points.push(goal)
  let length=0,last=a
  const legs=points.map(point=>{
    const start=length,from=last
    length+=Math.hypot(point.x-last.x,point.z-last.z)
    last=point
    return {start,from,point,end:length}
  })
  return {length,goal,legs}
}
export function travel(pos,path,f){
  const n=path.length*f
  const leg=path.legs.find(p=>n<p.end)
  if(!leg){Object.assign(pos,path.goal,{speed:0});return}
  const {start,from,point,end}=leg
  const dx=point.x-from.x,dz=point.z-from.z
  Object.assign(pos,{x:from.x+dx*(n-start)/(end-start),z:from.z+dz*(n-start)/(end-start),yaw:Math.atan2(dx,dz),speed:.92})
}
export function paddle(el,set){
  let id=null
  function off(){
    id=null;set([0,0])
    el.style.setProperty('--x','0px');el.style.setProperty('--z','0px')
  }
  function aim(e){
    if(id!==e.pointerId)return
    const r=el.getBoundingClientRect()
    const x=e.clientX-r.x-r.width/2,z=e.clientY-r.y-r.height/2
    const d=Math.max(r.width*.32,Math.hypot(x,z))
    set([x/d,z/d])
    el.style.setProperty('--x',x/d*r.width*.32+'px');el.style.setProperty('--z',z/d*r.width*.32+'px')
  }
  el.onpointerdown=e=>{
    if(id!==null||e.button!==0)return
    id=e.pointerId;el.setPointerCapture(id);aim(e)
  }
  el.onpointermove=aim
  el.onpointerup=el.onpointercancel=el.onlostpointercapture=off
  return off
}
