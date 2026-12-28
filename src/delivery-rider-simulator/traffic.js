import {dirs,humpHeight} from './route.js'
import {makeCar,halfLength} from './vehicles.js'

const {PI,cos,sin,min,max,abs,hypot}=Math
const wrap=(s,length)=>(s%length+length)%length
const radius=2.72
const colours=['#85b7cf','#fff1ce','#57a593','#ffd262','#c9654c','#4c719d','#eeeae4','#c45747','#a0c5ad','#fcbe53','#eee1cf','#4c8393']
const kinds=['compact','van','taxi','compact','truck','compact','van','compact','truck','taxi','compact','van']

// 네 블록을 우회전으로 돌고, 외곽 반대편 차로는 큰 고리를 돈다.
// 위치와 접선이 직선과 원호의 이음새에서 연속이도록 거리로 샘플링한다.
function loop(cx,cz,corner){
  const outer=corner<0
  const half=outer?25.7:10.3
  const run=(half-radius)*2
  const side=run+radius*PI/2
  const length=4*side
  const gate=outer?null:side*corner+run-(7.7-1.7-radius)
  function sample(distance,p){
    const s=wrap(distance,length)
    const k=Math.min(3,Math.floor(s/side)),d=s-k*side
    const a=max(0,d-run)/radius
    const x=-half+radius*(1-cos(a)),z=half-radius-min(d,run)-radius*sin(a)
    const dx=sin(a),dz=-cos(a),flip=outer?-1:1
    if(k===0){p.x=x;p.z=z;p.dx=dx;p.dz=dz}
    if(k===1){p.x=-z;p.z=x;p.dx=-dz;p.dz=dx}
    if(k===2){p.x=-x;p.z=-z;p.dx=-dx;p.dz=-dz}
    if(k===3){p.x=z;p.z=-x;p.dx=dz;p.dz=-dx}
    p.x=cx+p.x*flip;p.z+=cz;p.dx*=flip
    p.curve=d>run
    return p
  }
  const zones=[]
  function junction(mid,half){
    const p=sample(mid,{})
    zones.push({x:Math.round(p.x/24)*24,z:Math.round(p.z/24)*24,start:wrap(mid-half,length),span:half*2})
  }
  for(let i=0;i<4;i++){
    junction(i*side+run+radius*PI/4,7.7+(outer?1.7:-1.7)-radius+radius*PI/4)
    if(outer)junction(i*side+run/2,7.7)
  }
  return {sample,length,gate,zones}
}
const routes=[loop(12,12,0),loop(-12,12,1),loop(-12,-12,2),loop(12,-12,3),loop(0,0,-1)]
const stopGap=4.2
const crossingSpan=2*(7.7-1.7-radius)+radius*PI/2
export const cycleLength=18,walkTime=6.7
// 교차로에 먼저 진입한 차가 빠져나갈 때까지 전방 신호는 적색이다.
// 차량이 남은 경우와 보행자 횡단을 따로 판정해 겹치지 않도록 한다.
export function junctionPhase(cycle,radius,occupied){
  if(occupied)return 'clearing'
  if(cycle<walkTime)return radius<6.74?'wait':'walk'
  return 'go'
}
export function riderLane(x,z,dir,edge=0){
  const [a,b]=dirs[dir]
  const lane=1.55*min(1,hypot(x-Math.round(x/24)*24,z-Math.round(z/24)*24)/4)+edge
  return {x:x-b*lane,z:z+a*lane,dx:a,dz:b}
}

// 시간 기준으로 가속하고 정지선이나 앞차까지 남은 공간에 맞춰 감속한다.
const brakeFactor=7.6
export const brakeDistance=speed=>speed*speed/brakeFactor
export function movingSpeed(speed,dt,limit,topSpeed){
  return min(speed+dt*7.2,topSpeed,Math.sqrt(brakeFactor*limit))
}
export function trafficFlow(){
  const cars=[]
  for(const [j,path] of routes.entries()){
    const count=j===4?4:2
    for(let k=0;k<count;k++){
      const index=cars.length
      const c={index,path,kind:kinds[index],half:halfLength(kinds[index]),group:j,x:0,z:0,dx:0,dz:0,s:0,speed:0,mileage:0,
        braking:false,curve:false,cruise:4.05+((index*11)%7)*.29}
      cars.push(c)
    }
  }
  function reset(bike,variant=0){
    for(const c of cars){
      const {length,gate,sample}=c.path
      const slot=c.group===4?(c.index-8)/4:c.index%2/2
      c.s=(gate??0)+[18,14.6,22,15.2,4][c.group]+slot*length+(variant%4)*.8
      c.mileage=0;c.speed=3.7;c.braking=false
      // 이어하기 시 플레이어가 이미 점유 중인 교차로나 정차 위치에 차량을 두지 않는다.
      for(let tries=0;tries<80;tries++){
        sample(c.s,c)
        if(hypot(c.x-bike.x,c.z-bike.z)>6.5&&
          !c.path.zones.some(g=>nearZone(bike,g)&&passing(c,g))&&
          (gate===null||wrap(c.s-gate,length)>crossingSpan+.25)&&
          !cars.some(f=>f.index<c.index&&hypot(f.x-c.x,f.z-c.z)<3.2))break
        c.s=wrap(c.s+1.3,length)
      }
    }
  }
  function occupied(){
    return cars.some(c=>c.path.gate!==null&&wrap(c.s-c.path.gate,c.path.length)>.002&&
      wrap(c.s-c.path.gate,c.path.length)<crossingSpan-.35)
  }
  function occupiedAt(x,z){
    return cars.some(c=>c.path.zones.some(zone=>zone.x===x&&zone.z===z&&passing(c,zone)))
  }
  function nearZone(bike,zone){
    return max(abs(bike.x-zone.x),abs(bike.z-zone.z))<8.55
  }
  function passing(c,zone){
    const rel=wrap(c.s-zone.start,c.path.length)
    return rel>.002&&rel<zone.span-.002
  }
  function update(dt,bike,hold,weather){
    const factor=weather==='rain'?.84:weather==='snow'?.73:1
    for(const c of cars){
      const {gate,length,sample}=c.path
      let limit=Infinity
      if(hold&&gate!==null){
        const gap=wrap(gate-c.s,length)
        limit=gap>length-.002?0:gap
      }
      for(const other of cars)if(other!==c&&other.path===c.path){
        const gap=wrap(other.s-c.s,length)-5.4
        limit=min(limit,max(0,gap))
      }
      // 먼저 들어온 차는 빠져나가도록 두고 다음 차를 정지선에 세운다.
      for(const zone of c.path.zones)if(nearZone(bike,zone)){
        const gap=wrap(zone.start-c.s,length)
        limit=min(limit,gap>length-.002?0:gap)
      }
      const rx=bike.x-c.x,rz=bike.z-c.z
      const longitudinal=rx*c.dx+rz*c.dz
      const parallel=c.dx*bike.dx+c.dz*bike.dz
      if(longitudinal>0&&parallel>.92&&abs(rx*c.dz-rz*c.dx)<1.55){
        limit=min(limit,max(0,longitudinal-5.45))
      }
      const desired=min(c.cruise*factor*(c.curve?.86:1),Math.sqrt(7.5*limit))
      c.braking=desired<c.speed-.12||limit<.36
      c.speed=max(0,min(c.speed+2.75*dt,max(c.speed-4.9*dt,desired)))
      const step=min(limit,c.speed*dt)
      if(step===limit)c.speed=0
      c.s=wrap(c.s+step,length)
      c.mileage+=step
      sample(c.s,c)
    }
  }
  function clearance(bike,weather){
    let distance=Infinity,reason=''
    const follow=stopGap+(weather==='clear'?0:weather==='rain'?.65:1.05)
    for(const c of cars){
      for(const zone of c.path.zones){
        if(!nearZone(bike,zone)||!passing(c,zone))continue
        const approach=(zone.x-bike.x)*bike.dx+(zone.z-bike.z)*bike.dz
        const wait=max(0,approach-6.75)
        if(approach>=6.749&&wait<distance){distance=wait;reason='junction'}
      }
      const rx=c.x-bike.x,rz=c.z-bike.z
      const forward=rx*bike.dx+rz*bike.dz
      const side=abs(rz*bike.dx-rx*bike.dz)
      const parallel=c.dx*bike.dx+c.dz*bike.dz
      if(forward<=0||forward>11||side>1.8||parallel<.88)continue
      const gap=max(0,forward-follow)
      if(gap<distance){distance=gap;reason='front'}
    }
    return {distance,reason}
  }
  reset(riderLane(0,18,0))
  return {cars,reset,occupied,occupiedAt,update,clearance}
}

export function makeTraffic(scene){
  const flow=trafficFlow()
  const fleet=flow.cars.map(({index,kind})=>{
    const car=makeCar(kind,colours[index])
    scene.add(car)
    return car
  })
  function draw(camera,period,weather,t){
    let loudest=0,pan=0
    for(const c of flow.cars){
      const car=fleet[c.index]
      const x=c.x-camera.position.x,z=c.z-camera.position.z
      car.visible=x*x+z*z<46*46&&x*camera.matrixWorld.elements[8]+z*camera.matrixWorld.elements[10]<2
      const volume=(1-min(1,hypot(x,z)/13))*min(1,c.speed/4.6)
      if(volume>loudest){
        loudest=volume
        pan=max(-1,min(1,(x*camera.matrixWorld.elements[0]+z*camera.matrixWorld.elements[2])/5))
      }
      if(!car.visible)continue
      car.position.set(c.x,.024+humpHeight(c.x,c.z),c.z)
      car.rotation.y=Math.atan2(-c.dx,-c.dz)
      car.userData.drive(c.mileage,c.braking,period,weather,t)
    }
    return {loudest,pan}
  }
  return {...flow,draw}
}
