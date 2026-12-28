import * as T from './vendor/three.module.js'
import {at,group,mesh,decal,mat,box,plane} from './kit.js'
import {batch} from './batch.js'
import {dice} from './dice.js'
import {tau,ball,tube,rod,arch,ring,plate,ornament,label,ink,teal,red,gold,blush,cream,sky,dark} from './stage8-paint.js'

const {PI,sin,cos}=Math
const panes=[red,teal,gold,blush,sky]
const light=mat('#fffcd4',false)
function wheel(p){
  const axle=group(p,4.65,3.68,-13.1)
  axle.rotation.y=-.24;axle.scale.setScalar(.85)
  const base=group(axle)
  for(const s of [-1,1]){
    for(const d of [-1,1])rod(base,cream,[0,-.09,.67*d],[s*1.46,-4.31,d*1.19],.135)
    rod(base,red,[s*.95,-3.23,.96],[s*.95,-3.23,-.96],.082)
  }
  for(const face of [-1,1]){
    tube(base,cream,0,0,face*.66,.75,.235).rotation.x=PI/2
    tube(base,red,0,0,face*.80,.613,.105).rotation.x=PI/2
    ring(base,gold,0,0,face*.852,.592,.036)
    ornament(base,cream,0,0,face*.927,.412)
  }
  batch(base)
  const rotor=group(axle),metal=group(rotor)
  for(const z of [-.3,.3]){
    ring(metal,cream,0,0,z,3.66,.072,60)
    ring(metal,red,0,0,z,3.36,.038,60)
    ring(metal,cream,0,0,z,1.28,.051)
    for(let i=0;i<12;i++){
      const a=tau*i/12,b=tau*(i+.5)/12
      rod(metal,cream,[0,0,z],[3.66*sin(a),3.66*cos(a),z],.034)
      for(const j of [0,1]){
        const c=tau*(i+j)/12
        rod(metal,cream,[3.66*sin(c),3.66*cos(c),z],[2.1*sin(b),2.1*cos(b),z],.022)
      }
      if(z>0)ball(metal,light,3.66*sin(b),3.66*cos(b),z,.078)
    }
  }
  batch(metal)
  const cabins=[]
  for(let i=0;i<12;i++){
    const a=i*tau/12,c=panes[i%5]
    const item=group(rotor,3.66*sin(a),3.66*cos(a),0)
    tube(item,ink,0,-.092,0,.047,.28)
    ball(item,c,0,-.56,0,.37,.30,.35)
    tube(item,'#356676',0,-.397,0,.318,.319)
    ball(item,c,0,-.216,0,.37,.112,.36)
    for(const s of [-1,1])tube(item,cream,s*.16,-.397,.267,.02,.341)
    tube(item,cream,0,-.54,0,.336,.058)
    batch(item)
    cabins.push(item)
  }
  return (t)=>{rotor.rotation.z=-.053*t-.064;for(const c of cabins)c.rotation.z=-rotor.rotation.z}
}
function pennants(p,a,b,h,n){
  const point=t=>a.map((v,i)=>v+(b[i]-v)*t-(i===1?sin(PI*t)*h:0))
  arch(p,ink,Array.from({length:9},(_,i)=>point(i/8)),.012,n*2)
  const vertices=[],colors=[]
  for(let i=0;i<n;i++){
    const u=point((i+.10)/n),v=point((i+.86)/n),w=point((i+.50)/n)
    w[1]-=.33+.053*cos(i*5);w[2]+=.06*sin(i*5)
    const c=new T.Color(panes[i%5])
    vertices.push(...u,...w,...v)
    for(let j=0;j<3;j++)colors.push(c.r,c.g,c.b)
    const pt=point(i/n)
    ball(p,light,pt[0],pt[1]-.032,pt[2],.043)
  }
  const geom=new T.BufferGeometry()
  geom.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  geom.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  const o=new T.Mesh(geom,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true}))
  p.add(o)
}
function tent(p,x,z,c){
  const k=group(p,x,0,z)
  k.rotation.y=x>0?-.3:.28
  const wall=group(k)
  tube(wall,c,0,.49,0,1.078,.968)
  for(let j=0;j<8;j++){
    const a=tau*j/8
    tube(wall,cream,cos(a),1.535,sin(a),.051,1.21)
  }
  for(const y of [.058,.874,1.03,2.09])tube(wall,y===.874?gold:cream,0,y,0,1.13,.107)
  tube(wall,dark,0,.99,0,1.164,.059)
  for(let i=0;i<16;i++){
    const a=tau*i/16
    const col=i%2?c:cream
    const patch=mesh(wall,new T.CylinderGeometry(.024,1.31,1.092,3,1,true,a,tau/16),col,0,2.642,0)
    const b=a+PI/16
    const scallop=ball(wall,col,1.264*sin(b),2.09,1.264*cos(b),.257,.185,.053)
    scallop.rotation.y=b
    patch.castShadow=false
  }
  tube(wall,gold,0,3.39,0,.027,.519)
  ball(wall,c,.242,3.529,0,.277,.122,.03).rotation.z=-.16
  // 점포 앞 기둥보다 앞으로 돌출된 처마 간판.
  const sign=group(k,0,1.657,1.247)
  for(const s of [-1,1])tube(sign,gold,.466*s,.275,0,.024,.275)
  plate(sign,gold,0,0,0,1.495,.504,.095,.218)
  plate(sign,ink,0,0,.052,1.444,.455,.054,.203)
  label(sign,x<0?'기념품점':'바람 매점',0,.006,.087,1.197,.346,cream)
  batch(sign)
  sign.visible=false
  return sign
}
function bench(p,x,z,turn){
  const k=group(p,x,0,z)
  k.rotation.y=turn
  for(const s of [-1,1]){
    tube(k,ink,.645*s,.214,.139,.047,.428)
    tube(k,ink,.645*s,.407,-.128,.046,.807)
  }
  for(let i=0;i<3;i++)box(k,'#dc8e57',0,.44,.152*(i-1),1.693,.075,.14)
  for(let i=0;i<2;i++)box(k,'#f4a465',0,.622+.172*i,-.177,1.693,.15,.057)
}
function tree(p,r,x,z,y){
  const k=group(p,x,0,z)
  k.scale.setScalar(y)
  tube(k,'#a66c4f',0,.655,0,.093,1.384)
  const color=r.pick(['#398d6c','#50a274','#359679'])
  for(let i=0;i<4;i++){
    const a=tau*i/3,w=.61+r.float()*.17
    const d=i===3?0:.39
    ball(k,i<3?color:'#7ab95f',d*sin(a),i===3?2.38:1.79,d*cos(a),w,w*1.24,w*.85)
  }
}
function lamp(p,x,z){
  const k=group(p,x,0,z)
  tube(k,ink,0,1.166,0,.045,2.338)
  tube(k,ink,0,.237,0,.086,.46)
  tube(k,gold,0,2.24,0,.151,.079)
  ball(k,light,0,2.433,0,.164,.216,.164)
  ball(k,ink,0,2.629,0,.213,.061,.213)
  ball(k,gold,0,2.72,0,.074)
}
function land(scene){
  const shell=new T.SphereGeometry(76,32,24)
  const vertices=shell.attributes.position
  const rgb=[],tint=new T.Color(),haze=new T.Color('#fef0cb'),blue=new T.Color('#54ccec'),deep=new T.Color('#4284cf')
  for(let i=0;i<vertices.count;i++){
    const y=vertices.getY(i)/76
    tint.copy(haze).lerp(blue,T.MathUtils.clamp((y+.06)*3.24,0,1)).lerp(deep,T.MathUtils.clamp(y*1.4-.33,0,1))
    rgb.push(tint.r,tint.g,tint.b)
  }
  shell.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  scene.add(new T.Mesh(shell,new T.MeshBasicMaterial({vertexColors:true,side:T.BackSide,fog:false})))
  const ground=decal((g,w,h)=>{
    g.fillStyle='#d29a6d';g.fillRect(0,0,w,h)
    const p=w/8,r=dice(238)
    for(let y=0;y<8;y++)for(let x=-1;x<8;x++){
      const sx=(x+(y%2)*.5)*p,sy=y*p
      g.fillStyle=r.pick(['#f8cc95','#ffd79f','#ffd5a2','#f9c999'])
      g.beginPath();g.roundRect(sx+1,sy+1,p-1,p-1,4);g.fill()
      g.fillStyle='rgba(255,255,245,.35)';g.fillRect(sx+4,sy+2,p-7,1)
    }
  },768,768)
  const tiles=ground.map
  tiles.wrapS=tiles.wrapT=T.RepeatWrapping
  tiles.repeat.set(14,14)
  const floor=plane(scene,new T.MeshStandardMaterial({map:tiles,roughness:.92}),0,-.008,0,48,48)
  floor.rotation.x=-PI/2;floor.castShadow=false
}
function balloons(scene,x,z,i){
  const cluster=group(scene,x,0,z)
  const items=group(cluster)
  for(let j=0;j<5;j++){
    const a=(j*2.4),d=j===3?0:.294
    const px=d*cos(a),pz=d*sin(a),y=j===3?2.892:2.443+.068*j
    rod(items,cream,[0,1,0],[px,y-.252,pz],.0052)
    ball(items,panes[(i+j)%5],px,y,pz,.214,.28,.209)
    ball(items,'#fff7cd',px-.098,y+.130,pz+.145,.032,.051,.016).rotation.z=-.46
    ball(items,panes[(i+j)%5],px,y-.269,pz,.03,.04,.03)
  }
  batch(items)
  return cluster
}
function bandstand(scene){
  const p=group(scene)
  tube(p,ink,0,-.075,0,2.55,.131)
  tube(p,teal,0,-.04,0,2.473,.10)
  tube(p,cream,0,-.031,0,2.386,.097)
  tube(p,'#ffc981',0,-.017,0,2.32,.086)
  tube(p,'#ffeecc',0,-.014,0,1.58,.091)
  for(let i=0;i<30;i++){
    const theta=i*tau/30
    const charm=ornament(p,panes[i%5],1.99*sin(theta),.036,1.99*cos(theta),.13)
    charm.rotation.set(-PI/2,0,theta)
  }
  for(const s of [-1,1]){
    const x=s*2.59
    tube(p,ink,x,.223,-1.023,.201,.45)
    tube(p,teal,x,1.512,-1.023,.083,2.83)
    for(let i=0;i<10;i++)tube(p,cream,x,.47+.23*i,-1.023,.087,.098)
    tube(p,gold,x,2.812,-1.023,.133,.141)
    ball(p,light,x,3.03,-1.023,.151,.203,.15)
    for(let i=0;i<2;i++){
      const a=group(p,s*(2.36-.29*i),.31+.28*i,-1.465)
      ball(a,panes[1+i],0,0,0,.38,.38,.38)
      ornament(a,cream,0,.053,.381,.198)
    }
  }
  // 등 뒤의 무대 아치가 객석과 멀리 있는 기념품점을 구분한다.
  const curve=(t,r)=>[r*cos(t),.539+2.271*sin(t),-2.618]
  for(const [r,c] of [[2.312,teal],[2.224,cream]])arch(p,c,Array.from({length:19},(_,i)=>curve(i*PI/18,r)),.056,38)
  for(let i=0;i<=30;i++){
    const [x,y,z]=curve(PI*i/30,2.286)
    if(i%5===0)ornament(p,gold,x,y,z+.084,.141)
    else ball(p,light,x,y,z+.054,.038)
  }
  pennants(p,[-2.59,3.073,-1.028],[2.59,3.073,-1.028],.081,13)
  batch(p)
  return p
}

export function park(scene){
  scene.background=new T.Color('#a3e1ef')
  scene.fog=new T.FogExp2('#f9e5c8',.057)
  const sun=at(scene,new T.DirectionalLight('#ffe9cd',2.23),-4,6.7,4.4)
  sun.castShadow=true
  sun.shadow.mapSize.set(1024,1024)
  Object.assign(sun.shadow.camera,{left:-4,right:4,bottom:-4,top:4,near:.2,far:20})
  sun.shadow.normalBias=.0053
  sun.shadow.bias=-.00025
  scene.add(new T.HemisphereLight('#fff9f1','#f6c9c8',1.73))
  at(scene,new T.DirectionalLight('#a6e9ff',1.15),3.3,2.8,-4.9)
  at(scene,new T.DirectionalLight('#fff4c8',.38),.4,.7,5.6)
  // 산책로에서는 카메라를 기준으로 원경과 바닥, 점포의 상대 거리를 동시에 유지한다.
  const avenue=group(scene)
  avenue.name='동산 산책로'
  const skybox=group(avenue),scenery=group(avenue)
  land(skybox)
  const r=dice(8438)
  // 원경의 파도 모양 언덕과 굽이치는 레일.
  for(let i=-4;i<=4;i++){
    ball(scenery,'#71c3a5',i*9,.1,-31+r.float()*8,8+r.float()*5,4+r.float()*6,6)
    const clouds=group(scenery,i*10-3,4.9+r.float()*7,-25+r.float()*7)
    for(let j=-2;j<=2;j++)ball(clouds,light,j*1.1,-Math.abs(j)*.21,0,1.72,1.45-Math.abs(j)*.39,1.51)
  }
  const rail=[]
  for(let i=0;i<22;i++){
    const x=i*1.06-14,y=4+2.78*sin((x+10)*.48)+.38*sin(x+.3)
    rail.push([x,y,-17])
    tube(scenery,'#326b79',x,y/2,-17,.071,y)
    if(i>0)rod(scenery,'#4c94a0',rail[i-1],[x,.1,-17],.052)
  }
  arch(scenery,red,rail,.15,66)
  arch(scenery,cream,rail.map(([x,y,z])=>[x,y+.34,z]),.051,66)
  for(const s of [-1,1]){
    for(let i=0;i<9;i++)tree(scenery,r,s*(5.4+r.float()*4),i*2.13-13.6,1+r.float())
    for(let i=0;i<15;i++)ball(scenery,r.pick(['#3a946d','#60ab69','#75ba72']),4.93*s,.11,i-9,.7,.564+r.float()*.393,.835)
    for(let i=0;i<4;i++)lamp(scenery,3.9*s,1.84-3*i)
    for(let i=0;i<3;i++)bench(scenery,s*3.49,-3.52*i,s*-1.14)
    for(let i=0;i<4;i++)tree(scenery,r,s*(2+r.float()*4+i),-10+r.float(),.78+r.float()*.43)
  }
  const signs=[tent(scenery,-3.32,-6.57,red),tent(scenery,3.12,-6.45,teal)]
  for(let i=-1;i<=1;i+=2){
    const x=2.47*i
    tube(scenery,teal,x,1.65,-9,.26,3.31)
    tube(scenery,cream,x,.26,-9,.364,.52)
    tube(scenery,gold,x,3.17,-9,.321,.29)
    ball(scenery,light,x,3.55,-9,.253,.29,.253)
  }
  arch(scenery,teal,[[-2.47,3.019,-9],[-1.52,3.84,-9],[0,4.07,-9],[1.52,3.84,-9],[2.47,3.019,-9]],.173,30)
  const gate=group(avenue)
  plate(gate,gold,0,3.52,-8.77,3.62,1.14,.153,.56)
  plate(gate,teal,0,3.52,-8.65,3.48,.993,.126,.48)
  label(gate,'바람숲 동산',0,3.52,-8.571,2.56,.589)
  for(const s of [-1,1])ornament(gate,cream,s*1.44,3.52,-8.54,.149)
  batch(gate)
  gate.traverse(o=>{o.castShadow=false;o.receiveShadow=false})
  for(let i=0;i<17;i++)ball(scenery,'#91c577',i*.86-6.7,.12,-12.8,.65,.78+r.float()*.35,.8)
  pennants(scenery,[-6.6,4.4,-4.1],[-2.47,3.3,-9],.38,9)
  pennants(scenery,[2.47,3.3,-9],[8,5.8,-2.3],.64,11)
  batch(scenery)
  scenery.traverse(o=>{o.castShadow=false;o.receiveShadow=false})
  const turn=group(avenue),spin=wheel(turn)
  const clumps=[balloons(avenue,-2.88,-3.38,0),balloons(avenue,2.88,-3.58,2)]
  const stage=bandstand(scene)
  const sunStart=new T.Vector3(3,6.7,4.4),sunStage=new T.Vector3(-4,6.7,4.4)
  const light1=new T.Color('#ffe9cd'),light2=new T.Color('#ffbf89')
  const fog1=new T.Color('#f9e5c8'),fog2=new T.Color('#ffc795')
  let sunFit=null
  function fitSun(tight){
    if(sunFit===tight)return
    sunFit=tight
    Object.assign(sun.shadow.camera,tight
      ?{left:-1.6,right:1.9,bottom:-1.4,top:2.8}
      :{left:-4,right:4,bottom:-4,top:4})
    sun.shadow.camera.updateProjectionMatrix()
    // 텍셀보다 큰 법선 보정으로 둥근 얼굴의 자기 그림자 줄무늬를 줄인다.
    sun.shadow.normalBias=tight?.0075:.012
  }
  function move(t,concert,warm,cover=false,indoors=false,near=false){
    avenue.position.set(0,0,0)
    fitSun(cover&&!indoors)
    skybox.visible=scenery.visible=turn.visible=!indoors
    stage.visible=!indoors&&concert
    gate.visible=!indoors&&!concert&&!near
    for(const sign of signs)sign.visible=gate.visible&&!cover
    for(const clump of clumps)clump.visible=!indoors
    if(indoors){sun.position.copy(sunStage);sun.color.copy(light2);return}
    scene.fog.color.copy(fog1).lerp(fog2,warm)
    sun.position.copy(cover?sunStart:sunStage)
    sun.color.copy(light1).lerp(light2,warm)
    turn.position.set(cover?-8.629:0,0,cover?-.77:0)
    spin(t)
    for(const [i,clump] of clumps.entries()){
      clump.position.x=(i?1:-1)*(gate.visible&&!cover?3.819:2.88)
      clump.rotation.z=Math.sin(t*1.62+i*3)*.046
      clump.position.y=Math.sin(t*1.85+i*2.6)*.045
    }
  }
  // 화면을 돌렸을 때 프레임 끝에 잘린 글자가 걸리지 않도록 한다.
  const corner=new T.Vector3()
  function fitSigns(camera){
    if(!gate.visible)return
    for(const sign of signs){
      if(!sign.visible)continue
      for(const s of [-1,1]){
        const top=sign.localToWorld(corner.set(.754*s,.262,.092)).project(camera)
        if(Math.abs(top.x)>.99||top.y>.99)sign.visible=false
      }
    }
    gate.visible=gate.localToWorld(corner.set(0,4.153,-8.562)).project(camera).y<.994
  }
  return {move,avenue,fitSigns}
}
