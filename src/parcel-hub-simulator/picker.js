import * as T from './vendor/three.module.js'
import {makeFloor} from './floor.js'
import {makeWorker} from './worker.js'
import {makeProduct} from './sku.js'
import {sculpt} from './minjae.js'
import {group,plane,decal,star,view,ease,mix} from './kit.js'

const {PI,sin,cos,atan2,abs}=Math
const navy='#244357',ink='#172632',steel='#99b9bc',edge='#d8e6db'
const mint='#2ab9a4',deep='#107573',sun='#ffb835'
const vec=(...a)=>new T.Vector3(...a)
const rackZ=[4.6,0,-4.6]
const targets=Array.from({length:6},(_,i)=>({x:i<3?-3.5:3.5,y:1.53,z:rackZ[i%3]+.48}))
const trayY=.608
const gripY=1.027
const wrap=a=>atan2(sin(a),cos(a))

// 손잡이, 접힌 빈 포장재, 가벼운 상단 바구니를 한 번에 그린다.
function makeCart(scene){
  const cart=group(scene)
  cart.name='별빛 집품 카트'
  cart.add(sculpt('이단 운반대',({panel,sweep,oval})=>{
    function block(c,x,y,z,w,h,d){
      const l=x-w/2,r=x+w/2,a=y-h/2,b=y+h/2,f=z-d/2,g=z+d/2
      const p=[l,a,f],q=[r,a,f],s=[r,a,g],t=[l,a,g]
      const P=[l,b,f],Q=[r,b,f],S=[r,b,g],T=[l,b,g]
      for(const side of [[p,q,Q,P],[q,s,S,Q],[s,t,T,S],[t,p,P,T],[P,Q,S,T],[p,t,s,q]])panel(c,side)
    }
    for(const [h,color] of /** @type {[number,string][]} */ ([[.221,navy],[.568,deep]])){
      block(color,0,h,0,.95,.068,.773)
      block(h>.3?'#b2d8c8':steel,0,h+.036,0,.916,.007,.73)
      for(const s of [-1,1]){
        block(edge,s*.46,h-.006,0,.038,.021,.765)
        block(sun,s*.426,h+.003,.39,.069,.033,.012)
      }
    }
    for(let i=0;i<4;i++){
      block(i%2?'#c28d58':'#dda870',0,.27+.043*i,0,.683,.04,.553)
      block('#eed8a3',.108,.27+.043*i,0,.065,.042,.559)
    }
    for(const s of [-1,1]){
      for(const z of [-.313,.313]){
        block(navy,s*.391,.168,z,.118,.084,.122)
        sweep(steel,[[s*.424,.241,z],[s*.424,.579,z]],.024,.024,[0,0,1],false,2)
        oval(navy,s*.439,.302,z,.025,.026,.025)
      }
      const x=s*.458
      block(mint,x,.672,0,.026,.097,.764)
      block(mint,0,.672,s*.375,.924,.097,.019)
      for(let i=-4;i<=4;i++){
        block(deep,x,.747,i*.086,.029,.118,.021)
        block(deep,i*.096,.747,s*.375,.024,.118,.017)
      }
      block(mint,x,.817,0,.046,.045,.787)
      block(mint,0,.817,s*.37,.939,.045,.045)
      block(sun,x,.82,s*.371,.049,.055,.052)
      sweep(steel,[[s*.394,.271,-.35],[s*.394,.766,-.396],[s*.394,gripY-.044,-.443],
        [s*.372,gripY,-.45],[s*.306,gripY,-.45]],.023,.023,[0,0,1],false,18)
      block(navy,s*.394,.681,-.404,.069,.13,.063)
      oval(sun,s*.394,.691,-.437,.018,.018,.006)
    }
    sweep(ink,[[-.353,gripY,-.45],[.353,gripY,-.45]],.031,.031,[0,0,1],false,4,12)
    for(const sign of [-1,1]){
      sweep(sun,[[sign*.332,gripY,-.45],[sign*.351,gripY,-.45]],.032,.032,[0,0,1],false,2)
    }
  }))
  const badge=decal((g,w,h)=>{
    g.fillStyle=navy;g.beginPath();g.roundRect(0,0,w,h,24);g.fill()
    star(g,61,58,43,'#ffe08a')
    for(let i=0;i<3;i++){
      g.fillStyle=i===0?'#a9f7df':'#fffcdb'
      g.fillRect(123,24+i*26,106-i*17,14)
    }
  },256,117)
  for(const s of [-1,1]){
    const mark=plane(cart,badge,0,.724,s*.401,.337,.154)
    mark.rotation.y=s<0?PI:0
  }
  const tire=sculpt('완충 바퀴',({grid})=>{
    const profile=[[-.045,0],[-.045,.062],[-.034,.067],[-.034,.086],[-.025,.096],[.025,.096],[.034,.086],[.034,.067],[.045,.062],[.045,0]]
    grid(16,profile.length-1,(u,_v,j)=>{
      const [x,r]=profile[j],a=2*PI*u
      const c=j===0||j===9?navy:j<=2||j>=7?steel:ink
      return [vec(x,r*cos(a),r*sin(a)),c]
    })
  })
  const wheels=[]
  for(const x of [-.39,.39])for(const z of [-.308,.308]){
    const wheel=tire.clone()
    wheel.position.set(x,.096,z)
    cart.add(wheel)
    wheels.push(wheel)
  }
  return {cart,wheels}
}

// 상품의 바닥점이 바구니 안에서 서로 다른 칸에 놓인다.
const sizes=[1.01,.661,.716,.696,.941,.574]
const size=(id,index)=>id===5&&index===2 ? .982 : sizes[id]
function bin(id,index){
  const x=[-.218,.218,0][index]
  return vec(x+(id===1 ? .062 : 0),trayY,index<2 ? -.169 : .181)
}
function shadow(root,w,d,z){
  const mark=plane(root,new T.ShaderMaterial({
    transparent:true,depthWrite:false,
    vertexShader:'varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'varying vec2 v;void main(){float a=max(0.,1.-dot(v,v));gl_FragColor=vec4(.04,.07,.09,.46*a*a);}'
  }),0,.028,z,w,d)
  mark.rotation.x=-PI/2
}

export function makePicker(scene){
  const floor=makeFloor(scene)
  const worker=makeWorker(),actor=worker.root
  scene.add(actor)
  const {cart,wheels}=makeCart(scene)
  shadow(actor,1.29,.987,0)
  shadow(cart,1.927,1.489,0)
  const stored=[],moving=new Map()
  const axis=vec(0,1,0),cameraAim=vec()
  let spin=0,previous=null,stepTime=0,heading=PI
  function load(picked){
    while(stored.length>picked.length)stored.pop().model.removeFromParent()
    for(let i=0;i<picked.length;i++){
      const id=picked[i]
      if(stored[i]?.id===id)continue
      stored[i]?.model.removeFromParent()
      const model=makeProduct(id)
      model.position.copy(bin(id,i))
      model.rotation.y=PI
      model.scale.setScalar(size(id,i))
      cart.add(model)
      stored[i]={id,model}
    }
  }
  return ({t,aspect,camera,x,z,yaw,speed,picked,counts,active,reach=-1,item=-1,reduced=false,period='night'})=>{
    const taking=reach>=0&&item>=0&&item<6
    const f=taking?reach:0
    const target=taking?item:active
    const held=taking&&f>=.305?item:-1
    const time=reduced?0:t
    floor({t:time,period,active,counts,held,z})
    load(picked)
    const side=taking?(item<3?-1:1):Math.sign(x)
    const gap=Math.min(...rackZ.map(k=>abs(z-k)))
    const park=taking?1:ease(abs(x),1.6,2.5)*(1-ease(gap,.05,1.19))
    // 선반 앞에서는 카트를 통로와 나란하게 돌려 세운다.
    const dt=previous===null?0:T.MathUtils.clamp(t-previous,0,.094)
    previous=t
    const desired=yaw+wrap(PI-yaw)*park
    const limit=dt*10.8
    heading=dt===0||taking||reduced?desired:heading+T.MathUtils.clamp(wrap(desired-heading),-limit,limit)
    const px=x+side*.34*park,pz=z-.29*park
    cart.position.set(px+.406*sin(heading),0,pz+.406*cos(heading))
    cart.rotation.y=heading
    const approach=ease(f,.025,.304),withdraw=ease(f,.328,.663)
    const turn=approach-withdraw
    const bodyYaw=heading+wrap(side*(PI/2+.126)-heading)*turn
    const restX=px-.414*sin(heading),restZ=pz-.414*cos(heading)
    actor.position.set(mix(restX,side*3.554,turn),0,mix(restZ,z+.036,turn))
    actor.rotation.y=bodyYaw
    const walk=reduced?0:taking?Math.max(sin(PI*approach),sin(PI*withdraw))*.89:speed
    spin+=dt*speed*25
    stepTime+=dt*(1+.65*walk)
    for(const wheel of wheels)wheel.rotation.x=reduced?0:spin
    for(const [id,obj] of moving)obj.visible=id===held
    const lift=ease(f,.305,.696),lower=ease(f,.735,.926)
    const scale=taking?mix(1.25,size(item,picked.length),lift):1
    const origin=taking?vec(side*4.11,1.02,rackZ[item%3]):null
    let product=null
    if(taking){
      const slot=bin(item,picked.length).applyAxisAngle(axis,heading).add(cart.position)
      // 손잡이 위에서 놓은 다음, 알맞은 칸으로 내려앉힌다.
      const lip=vec(mix(restX,slot.x,.51),1.066,cart.position.z+.252)
      product=origin.lerp(lip,lift).lerp(slot,lower)
      product.y+=.154*sin(PI*lift)
      if(held>=0){
        if(!moving.has(item)){
          const obj=makeProduct(item)
          scene.add(obj)
          moving.set(item,obj)
        }
        const prop=moving.get(item)
        prop.visible=true
        prop.position.copy(product)
        prop.scale.setScalar(scale)
        prop.rotation.y=mix(-side*.73,0,lift)
      }
    }
    const hand=sign=>{
      const handle=vec(sign*.224,gripY,-.45).applyAxisAngle(axis,heading).add(cart.position)
      if(taking){
        const grip=product.clone()
        const rad=scale
        grip.y+=rad*.212
        const span=[.17,.189,.214,.168,.154,.307][item]*rad
        grip.add(vec(sign*span,0,-.118*rad).applyAxisAngle(axis,bodyYaw))
        const contact=ease(f,.032,.3)*(1-ease(f,.684,.851))
        handle.lerp(grip,contact)
      }
      return handle.sub(actor.position).applyAxisAngle(axis,-bodyYaw).toArray()
    }
    worker.animate(reduced?2:stepTime,{walk,smile:.51,pitch:.12+.19*turn+.368*sin(PI*lower),
      left:hand(-1),right:hand(1),yaw:!taking&&target>=0?(target<3?-.135:.135)*cos(heading):0})
    // 카메라는 진열대 사이를 똑바로 바라보며, 선택한 쪽으로만 부드럽게 이동한다.
    const portrait=aspect<1.2
    const zoom=ease(abs(x),.18,2.5)
    const pan=x*(.27+.55*zoom)
    cameraAim.set(pan,.83,z-.78)
    view(camera,aspect,[pan,5.55-.61*zoom,z+6.2-.94*zoom],
      cameraAim.toArray(),46,portrait?11.45-2.67*zoom:10.52-1.7*zoom,aspect<1 ? .045 : 0)
    return targets
  }
}
