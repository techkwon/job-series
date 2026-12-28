import {products} from './shift.js'

export const racks=products.map((_,i)=>({x:i<3?-2.5:2.5,z:[4.6,0,-4.6][i%3]}))
export const quantities=s=>products.map((_,i)=>s.story.order.filter(id=>id===i).length-s.picked.filter(id=>id===i).length)
export const nextItem=s=>{
  const remaining=quantities(s)
  return s.story.order.find(i=>remaining[i]>0)??-1
}
export function getCart(s,p){
  const key=s.free?'free':'story'
  const cart=p.carts[key]
  if(cart&&cart.index===s.index&&cart.seed===s.seed)return cart
  return p.carts[key]={index:s.index,seed:s.seed,x:0,z:5.76,yaw:Math.PI,walked:false,quick:!!s.picked.length}
}
export function nearby(c){
  return racks.findIndex(q=>Math.abs(c.x-q.x)<1.31&&Math.abs(c.z-q.z)<1.42)
}
export const movementKeys={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0],KeyW:[0,-1],KeyS:[0,1],KeyA:[-1,0],KeyD:[1,0]}
export function vector(keys,stick){
  let x=stick.x,z=stick.z
  for(const k of keys){
    const pair=movementKeys[k]
    if(pair){x+=pair[0];z+=pair[1]}
  }
  const m=Math.max(1,Math.hypot(x,z))
  return {x:x/m,z:z/m}
}
export function drive(c,v,dt){
  const x=Math.max(-2.55,Math.min(2.55,c.x+v.x*dt*3.7))
  const z=Math.max(-5.85,Math.min(5.85,c.z+v.z*dt*3.7))
  const dist=Math.hypot(c.x-x,c.z-z)
  if(dist>.00001)c.yaw=Math.atan2(x-c.x,z-c.z)
  c.x=x;c.z=z
  return dist
}
export function approach(c,item){
  const end=racks[item]
  const distance=Math.hypot(c.x-end.x,c.z-end.z)
  return {fromX:c.x,fromZ:c.z,toX:end.x,toZ:end.z,distance,travel:distance/4.56,
    heading:distance>.06?Math.atan2(end.x-c.x,end.z-c.z):c.yaw}
}
export function follow(c,path,time){
  const fraction=path.travel>0?Math.min(1,time/path.travel):1
  c.x=path.fromX+(path.toX-path.fromX)*fraction
  c.z=path.fromZ+(path.toZ-path.fromZ)*fraction
  c.yaw=path.heading
  return fraction===1
}
export function joystick(el,change){
  let pointer=null,base={x:0,y:0}
  const reset=()=>{
    pointer=null
    el.style.setProperty('--jx','0px');el.style.setProperty('--jz','0px')
    change(0,0)
  }
  const move=e=>{
    if(pointer!==e.pointerId)return
    const x=e.clientX-base.x,z=e.clientY-base.y
    const m=Math.hypot(x,z),r=el.offsetWidth*.31
    const speed=Math.min(1,Math.max(0,(m-4)/(r-4)))/Math.max(m,.01)
    el.style.setProperty('--jx',x*speed*r+'px');el.style.setProperty('--jz',z*speed*r+'px')
    change(x*speed,z*speed)
  }
  el.onpointerdown=e=>{
    if(pointer!==null||e.button!==0)return
    const r=el.getBoundingClientRect()
    pointer=e.pointerId;base={x:r.left+r.width/2,y:r.top+r.height/2}
    el.setPointerCapture(pointer);move(e)
  }
  el.onpointermove=move
  el.onlostpointercapture=el.onpointercancel=el.onpointerup=e=>{if(e.pointerId===pointer)reset()}
  return reset
}
