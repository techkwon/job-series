import * as T from './vendor/three.module.js'
import {buildRoom} from './room.js'
import {buildStreet} from './street.js'
import {riderPreview} from './rider-preview.js'
import {makeStudio} from './people.js'
import {makeOwner} from './customers.js'
import {makeMinjae} from './minjae.js'
import {customer,product} from './models.js'

const {sin,cos,PI}=Math
const smooth=(v,a=0,b=1)=>T.MathUtils.smoothstep(v,a,b)
const mix=T.MathUtils.lerp
const vec=(x,y,z)=>new T.Vector3(x,y,z)
function at(parent,object,x,y,z){
  object.position.set(x,y,z)
  parent.add(object)
  return object
}
const cube=new T.BoxGeometry()
const paints=new Map()
function material(color){
  if(!paints.has(color))paints.set(color,new T.MeshStandardMaterial({color,roughness:.76}))
  return paints.get(color)
}
function piece(parent,geometry,color,x,y,z){
  const model=new T.Mesh(geometry,material(color))
  model.castShadow=model.receiveShadow=true
  return at(parent,model,x,y,z)
}
function box(parent,color,x,y,z,w,h,d){
  const model=piece(parent,cube,color,x,y,z)
  model.scale.set(w,h,d)
  return model
}

function paint(parent,x,y,z,w,h,draw){
  const canvas=document.createElement('canvas')
  canvas.width=640;canvas.height=Math.round(canvas.width*h/w)
  draw(canvas.getContext('2d'),canvas.width,canvas.height)
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace
  map.anisotropy=4
  const panel=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map,side:T.DoubleSide}))
  panel.receiveShadow=true
  return at(parent,panel,x,y,z)
}

function randomSeed(seed){
  let x=seed
  return ()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296}
}

const palettes={
  dusk:['#372d68','#f9808a','#ffcc8c','#ffe3bd','#834a68','#ffbe7e'],
  night:['#101331','#334176','#cd7391','#bdc9ff','#8b5775','#acb7fc'],
  morning:['#448cc7','#9fd7ee','#ffde9c','#fff0d4','#d89879','#ffdda6']
}

function skyline(scene,time){
  const rand=randomSeed(624)
  const [top,sky,mist]=palettes[time]
  const night=time==='night'
  const uniforms={high:{value:new T.Color(top)},low:{value:new T.Color(sky)},horizon:{value:new T.Color(mist)},sun:{value:vec(-.53,night?.36:.21,-1).normalize()}}
  const dome=new T.Mesh(new T.SphereGeometry(95,32,24),new T.ShaderMaterial({
    uniforms,side:T.BackSide,depthWrite:false,
    vertexShader:'varying vec3 vDir;void main(){vDir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`
      varying vec3 vDir;
      uniform vec3 high,low,horizon,sun;
      void main(){
        vec3 d=normalize(vDir);
        float h=clamp(d.y,0.,1.);
        vec3 col=mix(horizon,low,smoothstep(-.05,.27,h));
        col=mix(col,high,smoothstep(.11,.61,h));
        float a=length(d-sun);
        col+=vec3(1.,.75,.41)*(.32*exp(-a*8.)+1.3*(1.-smoothstep(.034,.035,a)));
        gl_FragColor=vec4(col,1.);
        #include <colorspace_fragment>
      }`
  }))
  dome.renderOrder=-10
  scene.add(dome)
  scene.fog=new T.Fog(mist,8,48)
  const buildings=[],windows=[]
  function emit(list,x,y,z,w,h,d,color){list.push({x,y,z,w,h,d,color})}
  for(let row=0;row<3;row++)for(let i=-14;i<=13;i++){
    const x=i*2.45+rand(),z=-10-row*7-rand()*3
    const h=1.6+rand()*3.2+row*1.3
    const shade=night?['#252641','#272946','#45476b']:['#735779','#605672','#675981','#8e7791']
    emit(buildings,x,h*.5-1.55,z,2.22,h+3,2.06,shade[(rand()*shade.length)|0])
    emit(buildings,x+.4,h+.13,z,.85,.5,.9,'#4b425e')
    for(let j=0;j<5;j++)for(let k=0;k<4;k++){
      if(rand()<.42||h-.55-j*.81<0)continue
      emit(windows,x-.79+.52*k,h-.56-j*.81,z+1.04,.255,.32,.04,
        night||time==='dusk'?(rand()>.4?'#ffd486':'#ffead5'):'#bbd4e8')
    }
  }
  const m=new T.Matrix4(),tint=new T.Color()
  for(const list of [buildings,windows]){
    const mesh=new T.InstancedMesh(cube,new T.MeshBasicMaterial(),list.length)
    list.forEach(({x,y,z,w,h,d,color},i)=>{
      mesh.setMatrixAt(i,m.makeScale(w,h,d).setPosition(x,y,z))
      mesh.setColorAt(i,tint.set(color))
    })
    scene.add(mesh)
  }
  const stars=[]
  if(time!=='morning'){
    for(let i=0;i<650;i++){
      const theta=rand()*PI*2,y=rand()*.68+.10
      stars.push(sin(theta)*48,y*48,cos(theta)*48)
    }
    const geometry=new T.BufferGeometry()
    geometry.setAttribute('position',new T.Float32BufferAttribute(stars,3))
    scene.add(new T.Points(geometry,new T.PointsMaterial({size:.067,color:0xffefca,fog:false,transparent:true,opacity:night?.91:.6})))
  }
}
function light(scene,time,inside){
  const palette=palettes[time]
  scene.add(new T.HemisphereLight(palette[3],palette[4],time==='night'?1.27:1.69))
  const key=at(scene,new T.DirectionalLight(palette[5],time==='night'?1.18:inside?2.17:1.77),-3.8,4.6,inside?-2.8:3.4)
  key.castShadow=true
  const radius=inside?2.5:5.7
  Object.assign(key.shadow.camera,{left:-radius,right:radius,bottom:-radius,top:radius,near:.12,far:23})
  key.shadow.mapSize.set(1024,1024)
  key.shadow.normalBias=.009
  key.shadow.bias=-.00035
  key.shadow.radius=3
  const fill=at(scene,new T.DirectionalLight(inside?'#fff2d6':'#b0cbff',inside?1.05:.86),3.8,2.9,4.7)
  fill.castShadow=false
  if(inside)at(scene,new T.PointLight('#ffba78',time==='night'?2.4:1.1,3,1.8),.84,1.247,.665)
  else{
    at(scene,new T.PointLight('#ffbe8c',6.8,6.6,1.65),1.1,2.9,1.96)
    at(scene,new T.DirectionalLight('#ffe6d0',.53),-2.6,.65,2.4)
    at(scene,new T.DirectionalLight('#ffccb1',.29),1.6,-1.68,1.3)
  }
}

function motes(scene,inside,time){
  const random=randomSeed(469)
  const blossom=time==='morning'&&!inside
  const n=blossom?60:44
  const bits=new T.InstancedMesh(new T.SphereGeometry(1,6,4),new T.MeshBasicMaterial({
    color:blossom?'#ffb7cc':'#ffeab6',transparent:true,opacity:blossom?.86:.52,depthWrite:false
  }),n)
  const particles=Array.from({length:n},()=>({x:random()-.5,y:random(),z:random(),t:random()*9}))
  const obj=new T.Object3D()
  bits.frustumCulled=false
  scene.add(bits)
  return t=>{
    particles.forEach(({x,y,z,t:phase},i)=>{
      const h=inside?2.8:4.2
      const size=(blossom?.018:inside?.003:.007)*(.76+.21*sin(t*1.7+phase))
      obj.position.set(x*(inside?4:9)+.23*sin(phase+t*.61),((y*h+t*(blossom?-.36:.043))%h+h)%h,z*(inside?2.4:3.4)-(inside?1:0))
      obj.rotation.set(phase+t*1.3,t*.8,phase+t*.85)
      obj.scale.set(size*(blossom?1.6:1),size,size*(blossom?.17:1))
      obj.updateMatrix()
      bits.setMatrixAt(i,obj.matrix)
    })
    bits.instanceMatrix.needsUpdate=true
  }
}

function envelope(parent){
  const paper=at(parent,new T.Group(),0,0,0)
  const shell=box(paper,'#ffe9c8',0,0,0,.304,.178,.006)
  shell.castShadow=false
  const fold=at(paper,new T.Group(),0,.089,.004)
  const shape=new T.Shape()
  shape.moveTo(-.152,0);shape.lineTo(0,-.104);shape.lineTo(.152,0);shape.closePath()
  const face=piece(fold,new T.ShapeGeometry(shape),'#fff3d6',0,0,0)
  face.material=new T.MeshStandardMaterial({color:'#fff2d7',side:T.DoubleSide})
  const letter=paint(paper,0,0,.002,.27,.164,(c,w,h)=>{
    c.fillStyle='#fffef1';c.fillRect(0,0,w,h)
    c.textAlign='center';c.fillStyle='#22304a';c.font='900 63px Town,sans-serif';c.fillText('입 영 통 지 서',320,86)
    c.fillStyle='#c54a30';c.font='900 74px monospace';c.fillText('D-100',320,186)
    c.fillStyle='#b2b4b3'
    for(let j=0;j<5;j++)c.fillRect(60,220+26*j,520-(j%2)*120,9)
  })
  // 타이틀과 오프닝에서 같은 종이비행기 우표가 보이는 편지다.
  const stamp=paint(paper,0,0,-.0035,.302,.176,(c,w,h)=>{
    c.fillStyle='#fff0cb';c.fillRect(0,0,w,h)
    c.strokeStyle='#cd9765';c.lineWidth=5;c.strokeRect(8,8,w-16,h-16)
    c.fillStyle='#d76a49';c.fillRect(496,26,108,116)
    c.fillStyle='#fff5cc';c.beginPath();c.moveTo(505,80);c.lineTo(594,47)
    c.lineTo(561,124);c.lineTo(545,95);c.lineTo(569,70);c.lineTo(538,90);c.fill()
    c.fillStyle='#926750'
    for(let j=0;j<3;j++)c.fillRect(89,182+43*j,297-j*62,11)
  })
  stamp.rotation.y=PI
  return {paper,fold,letter}
}

/** @typedef {T.Object3D & {isMesh?: true}} ActorNode */
function avatar(scene,outfit){
  const guy=makeMinjae(outfit)
  guy.root.traverse(/** @param {ActorNode} obj */ obj=>{
    if(obj.isMesh){obj.castShadow=true;obj.receiveShadow=true}
  })
  scene.add(guy.root)
  return guy
}

function room(scene,kind){
  buildRoom(scene,kind)
  box(scene,kind==='study'?'#495775':'#f5dfc9',0,3.04,1.02,6.17,.03,5.12).castShadow=false
  const hero=avatar(scene,kind==='study'?'apron':'shirt')
  if(kind==='letter'){
    const {paper,fold,letter}=envelope(scene)
    paper.rotation.order='YXZ'
    paper.rotation.y=PI
    return (t,cut)=>{
      const open=cut==='read'?smooth(t,.03,.78):0
      const up=cut==='read'?smooth(t,.53,1.58):0
      const breathe=sin(t*1.8)*.004
      const z=.431
      paper.position.set(0,.936+breathe,z)
      paper.rotation.x=-.59
      fold.rotation.x=2.88*open
      letter.position.set(.012*up,.165*up,-.001)
      letter.visible=open>0
      hero.animate(t,{sit:true,yaw:-.07,pitch:.28+.033*sin(t*.9)-.08*up,
        left:[-.15,.94+breathe,z],right:[.14,.941+.135*up+breathe,z+.07*up]})
      if(cut==='read')return {eye:[-.32+.065*smooth(t,0,6),1.49,-.045],target:[-.003,1.032,.473],fov:40,fit:46}
      return {eye:[1.42-.21*smooth(t,0,4),1.5,1.73],target:[-.085,.985,.215],fov:38,fit:37}
    }
  }
  const ink=new T.MeshBasicMaterial({color:kind==='study'?'#b54037':'#194376',side:T.DoubleSide})
  const segment=new T.PlaneGeometry(1,.0016)
  // 저축한 민재는 창가 주문대의 테두리를 그리고, 공부하는 민재는 판매 수량 아래에 선을 긋는다.
  const strokes=kind==='study'?Array.from({length:4},(_,i)=>{
    const z=.633-i*.0576
    return [.057,z,.002+.011*i,z]
  }):[[.16,.633,.036,.633],[.036,.633,.036,.614],[.036,.614,.16,.614],[.16,.614,.16,.633]]
  const marks=strokes.map(([x,z,u,v])=>{
    const line=new T.Mesh(segment,ink)
    scene.add(line)
    line.rotation.set(-PI/2,-Math.atan2(v-z,u-x),0,'YXZ')
    return line
  })
  return t=>{
    const row=Math.floor(t/3.5),i=row%4
    const stroke=(t%3.5)/3.5,move=smooth(stroke,.8,1)
    const travelLine=smooth(stroke,0,.8)
    const [x0,z0,x1,z1]=strokes[i],next=strokes[(i+1)%4]
    const x=mix(mix(x0,x1,travelLine),next[0],move)
    const z=mix(mix(z0,z1,travelLine),next[1],move)
    const lift=(kind==='study'?.022:.004)*sin(PI*move)
    for(let j=0;j<4;j++){
      const part=row>j?1:row===j?travelLine:0
      const [a,b,c,d]=strokes[j]
      marks[j].visible=part>0
      marks[j].scale.x=Math.hypot(c-a,d-b)*part
      marks[j].position.set(mix(a,c,part/2),.7566,mix(b,d,part/2))
    }
    hero.animate(t,{sit:true,smile:.38,pitch:.415+sin(t*1.8)*.042,yaw:.1+.073*sin(t*.83),
      writing:[x,.757+lift,z]})
    const travel=smooth(t,0,9)
    return {eye:[1.49-travel*.46,1.59-travel*.175,1.92],target:[-.07,.926,.25],fov:37,fit:37}
  }
}

function recruit(scene,street){
  const hero=avatar(scene,'street')
  const {paper}=envelope(hero.handR)
  paper.scale.setScalar(.83)
  const owner=makeOwner()
  owner.traverse(/** @param {ActorNode} m */ m=>{if(m.isMesh)m.castShadow=true})
  owner.getObjectByName('head')?.traverse(m=>{m.receiveShadow=false})
  scene.add(owner)
  const notice=paint(scene,-.55,1.43,.09,.71,.57,(c,w,h)=>{
    c.fillStyle='#fff9dc';c.fillRect(0,0,w,h)
    c.lineWidth=16;c.strokeStyle='#1e7566';c.strokeRect(14,14,w-28,h-28)
    c.textAlign='center';c.fillStyle='#075a54';c.font='900 90px Town,sans-serif';c.fillText('같이 일할 분',320,139)
    c.fillStyle='#d45218';c.font='900 115px Town,sans-serif';c.fillText('찾습니다',320,284)
    c.fillStyle='#153336';c.font='bold 53px Town,sans-serif';c.fillText('우리동네 마트',320,412)
  })
  notice.rotation.z=.046
  return (t,cut,portrait)=>{
    const wide=['title','report','gallery','fired'].includes(cut)
    const enter=cut==='arrive'
    const title=cut==='title'
    const farewell=cut==='report'
    const progress=wide?0:enter?smooth(t,.03,2.7):1
    const turn=wide||enter?0:cut==='owner'?smooth(t,.2,1.68):1
    const door=farewell?1:wide||enter?0:cut==='owner'?smooth(t,.02,1.38):1
    notice.visible=paper.visible=!farewell
    hero.root.position.set(mix(1.51,-.72,progress),0,mix(2.96,1.29,progress))
    hero.root.rotation.y=3.68+.29*sin(progress*PI)-.57*smooth(progress,.55,1)-1.19*turn
    // 타이틀에서는 플레이어를 보고 인사하다가 편지를 내려다본다.
    // 몸과 손을 실제 관절로 움직여 매장 간판과 편지가 함께 읽히도록 한다.
    if(title){
      const beat=t%8.6
      const wave=1-smooth(beat,1.67,2.54)+smooth(beat,7.88,8.6)
      const read=smooth(beat,2.73,3.48)*(1-smooth(beat,5.45,6.23))
      hero.root.position.set(portrait?-.092:-.68,-.136,portrait?4.56:4.73)
      hero.root.rotation.y=portrait?-.41:-.61
      paper.position.set(-.077,.048,-.018)
      paper.rotation.set(-.12-.43*read,PI-.12-.24*read,.08+.14*read)
      hero.animate(t,{smile:.88-.48*read,pitch:.018+.35*read,yaw:-.17+.37*read+.16*wave,wave,
        left:[-.26-.1*wave,.733+.71*wave,.08+.17*wave],
        right:[.189-.039*read,1.028+.16*read,.286+.118*read]})
    }else if(farewell){
      // 퇴근할 때는 이미 가방에 넣은 입영 통지서 대신 점장님과 인사를 나눈다.
      const bow=smooth(t,.17,.57)*(1-smooth(t,.61,1.17))
      hero.root.position.set(1.47,.003,2.68)
      hero.root.rotation.y=3.83
      hero.animate(t,{smile:.85,pitch:.026+.39*bow,yaw:-.28+.045*sin(t*1.2)})
    }else{
      paper.rotation.set(.2,.88,-.32)
      paper.position.set(0,-.067,0)
      hero.animate(t,{walk:enter?sin(progress*PI):0,smile:.24+.49*turn,pitch:wide?.028*cos(t*1.42):.07+.047*cos(t*1.8),
        talk:cut==='yes'?.74*(1-smooth(t,2.9,3.36)):0,
        yaw:wide?.29+.15*sin(t*.57):.14*sin(t*.71)})
    }
    street.door.position.x=door*1.44
    owner.visible=door>.04
    owner.position.set(.84,.005,-.56+1.07*door)
    owner.rotation.y=farewell?.15:-1.13
    owner.userData.animate(t,door<1,{wave:farewell?.9:cut==='owner'?turn*(.74+.14*sin(t*4)):0,smile:.69,
      gaze:-.22,talk:cut==='owner'?turn*(.5+.43*sin(18*t))*(1-smooth(t,3.1,3.58)):0})
    if(wide){
      const sway=.16*sin(t*.18)
      return portrait?{eye:[-1.36+sway,title?1.18:1.38,6.51],target:[.83,1.89,1.28],fov:53,fit:42}:
        {eye:[-2.61+sway,title?1.27:1.55,6.91],target:[-.22,title?1.65:1.74,.94],fov:45,fit:44}
    }
    if(enter)return {eye:[-2.93,1.9,5.24-.86*progress],target:[mix(1.04,-.41,progress),1.14,mix(2.42,.64,progress)],fov:43,fit:43}
    if(cut==='owner')return {eye:[-.36,1.53,3.35],target:[.1,1.16,.71],fov:39,fit:53}
    return {eye:[1.03+.24*smooth(t,0,5),1.63,3.08],target:[-.14,1.035,.78],fov:41,fit:54}
  }
}

function meeting(scene){
  const hero=avatar(scene,'street')
  hero.root.position.set(.75,0,1.92);hero.root.rotation.y=-1.29
  const others=[1,2,4].map((idx,i)=>{
    const p=customer(idx)
    p.traverse(/** @param {ActorNode} o */ o=>{if(o.isMesh)o.castShadow=true})
    p.position.set([-1.93,-1.23,-.44][i],0,[1.47,1.01,1.86][i])
    p.rotation.y=[.9,.8,1.17][i]
    scene.add(p);return p
  })
  const postcard=paint(scene,0,1,2,.208,.144,(c,w,h)=>{
    c.fillStyle='#fff5d4';c.fillRect(0,0,w,h)
    for(let i=0;i<6;i++){
      c.fillStyle='#f29879'
      const a=i*PI/3
      c.beginPath();c.arc(w*.5+cos(a)*87,h*.43+sin(a)*87,54,0,PI*2);c.fill()
    }
    c.fillStyle='#f2b033';c.beginPath();c.arc(w*.5,h*.43,47,0,PI*2);c.fill()
    c.fillStyle='#156657';c.textAlign='center';c.font='900 53px Town,sans-serif';c.fillText('다시 만나요',320,388)
  })
  const from=vec(0,0,0),to=vec(0,0,0)
  return t=>{
    const pass=smooth(t,.9,2.4),take=smooth(t,.28,1.39)
    hero.animate(t,{smile:.85,talk:.6*pass*(1-smooth(t,3.8,4.6)),pitch:.108+.115*sin(t*2.67),left:[-.214,1.0+take*.17,.28+.26*take-.18*pass]})
    others.forEach((p,i)=>p.userData.animate(t+i,false,{wave:i!==2?.81:0,talk:i===2?1-pass:0,smile:1,reach:i===2?1-pass*.8:0}))
    others[2].getObjectByName('pickup-hand').getWorldPosition(from)
    hero.handL.getWorldPosition(to)
    postcard.position.lerpVectors(from,to,pass)
    postcard.position.y+=.059+.052*sin(pass*PI)
    postcard.rotation.set(-.11,-.12,.29-.43*pass)
    return {eye:[.8-.5*smooth(t,0,7),1.46,5.87],target:[-.38,1.03,1.63],fov:34,fit:47}
  }
}

function rest(scene){
  const hero=avatar(scene,'shirt')
  const bench=at(scene,new T.Group(),.62,0,1.79)
  bench.rotation.y=-.31
  for(let i=0;i<5;i++)box(bench,'#96613e',0,.437,-.22+.11*i,2.14,.04,.096)
  for(let i=0;i<3;i++)box(bench,'#99593b',0,.62+i*.124,-.262-i*.031,2.14,.10,.056)
  for(const side of [-1,1]){
    box(bench,'#233440',side*.78,.42,-.238,.055,.84,.06).rotation.x=-.17
    box(bench,'#233440',side*.78,.22,.178,.055,.43,.06)
    box(bench,'#233440',side*.78,.399,0,.062,.065,.57)
  }
  bench.add(hero.root)
  const milk=product('milk')
  milk.scale.setScalar(.81)
  milk.position.set(-.04,-.074,.02)
  hero.handR.add(milk)
  box(milk,'#ffe2b7',-.046,.25,-.022,.009,.088,.009).rotation.z=.35
  return t=>{
    const sip=Math.pow(.5-.5*cos(t*1.05),2)
    hero.animate(t,{sit:true,smile:.59,pitch:-.19+.24*sip,yaw:-.27+.18*sip,
      left:[-.235,.62,.33],right:[.24-.172*sip,.69+.328*sip,.318-.091*sip]})
    return {eye:[-1.78+smooth(t,0,7)*.52,1.22,4.92],target:[.15,.83,1.67],fov:40,fit:34}
  }
}

function ownerScene(scene,street){
  const hero=avatar(scene,'apron')
  const key=at(hero.handR,new T.Group(),0,-.03,0)
  piece(key,new T.TorusGeometry(.041,.009,8,24),'#ffb94c',0,0,0)
  box(key,'#ffc657',0,-.078,0,.018,.09,.02)
  box(key,'#f8b32d',.014,-.105,0,.026,.022,.019)
  return (t,cut)=>{
    const progress=cut==='profit'?1:smooth(t,1.0,2.71)
    const turn=cut==='profit'?1:smooth(t,2.65,3.99)
    const door=progress*1.44
    street.door.position.x=door
    hero.root.position.set(.63+door,0,.57+.13*turn)
    hero.root.rotation.y=PI+PI*turn
    hero.animate(t,{wave:turn,talk:turn*.6*(1-smooth(t,5.4,6.2)),smile:.21+turn*.66,pitch:.217*(1-turn)+turn*.06*sin(t*2),walk:sin(progress*PI)*.55,
      right:[.19,1.134-.231*turn,.49-.34*turn],left:[-.23-turn*(.12+.055*sin(t*5)),.85+.60*turn,.115+.16*turn]})
    key.rotation.z=.88*sin(PI*smooth(t,.06,.93))+.19*sin(t*3.6)
    const wide=cut==='profit'?1:smooth(t,.73,2.71)
    return {eye:[-.29+.77*wide,1.33+.05*wide,1.07+2.39*wide],
      target:[.438+door-.098*wide,1.007+.135*wide,.121+.519*wide],fov:36,fit:35}
  }
}

// 가게 차양에 단 전구와 배경 장식은 인물 사진에도 함께 찍힌다.
function partyLights(scene){
  const rng=randomSeed(100)
  const colors=['#ffd261','#ff8b83','#73ffe2','#fff2b6','#bca5ff']
  const points=[]
  for(let i=0;i<57;i++){
    const x=i/56
    points.push(vec(-2.2+8.4*x,2.79-.28*Math.abs(sin(x*PI*3)),1.03))
  }
  const cable=piece(scene,new T.TubeGeometry(new T.CatmullRomCurve3(points),105,.011,5,false),'#2b293a',0,0,0)
  cable.castShadow=false
  const bulb=new T.SphereGeometry(.057,14,10)
  const caps=new T.CylinderGeometry(.024,.028,.075,8)
  const glass=colors.map(color=>new T.MeshBasicMaterial({color}))
  const lamp=new T.MeshBasicMaterial({color:'#1d2f37'})
  const card=document.createElement('canvas')
  card.width=card.height=128
  const ctx=card.getContext('2d'),r=ctx.createRadialGradient(64,64,0,64,64,64)
  r.addColorStop(0,'#fff');r.addColorStop(.29,'#ffffff62');r.addColorStop(1,'#ffffff00')
  ctx.fillStyle=r;ctx.fillRect(0,0,128,128)
  const map=new T.CanvasTexture(card)
  const glows=colors.map(color=>new T.SpriteMaterial({map,color,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:.6}))
  for(let i=0;i<points.length;i+=2){
    const {x,y,z}=points[i],shade=(i/2)%colors.length
    at(scene,new T.Mesh(caps,lamp),x,y-.035,z)
    at(scene,new T.Mesh(bulb,glass[shade]),x,y-.117,z)
    at(scene,new T.Sprite(glows[shade]),x,y-.115,z+.02).scale.setScalar(.43)
  }
  at(scene,new T.PointLight('#ff9756',4.4,7),-.72,2.6,3.3)
  at(scene,new T.PointLight('#8edaff',3.2,6),4.72,2.1,3.7)
  at(scene,new T.DirectionalLight('#ffefe4',.84),.5,1.38,3)
  const count=172
  const flakes=new T.InstancedMesh(new T.PlaneGeometry(.023,.057),new T.MeshBasicMaterial({side:T.DoubleSide}),count)
  const seed=Array.from({length:count},(_,i)=>{
    flakes.setColorAt(i,new T.Color(colors[i%colors.length]))
    return {x:1.9+(rng()-.5)*7.8,y:rng()*4.6,z:.48+rng()*2.78,phase:rng()*PI*2,rate:.48+rng()*.43}
  })
  scene.add(flakes)
  flakes.frustumCulled=false
  const particle=new T.Object3D()
  return t=>{
    for(const [i,{x,y,z,phase,rate}] of seed.entries()){
      const height=4.6-((y+t*rate)%4.6)
      const drift=phase+t*1.9
      particle.position.set(x+.2*sin(drift),height,z+.13*cos(drift))
      particle.rotation.set(sin(drift)*1.25,phase+t*2.15,phase+t*1.6)
      particle.scale.setScalar(smooth(height,0,.32)*(1-smooth(height,3.11,3.66)))
      particle.updateMatrix()
      flakes.setMatrixAt(i,particle.matrix)
    }
    flakes.instanceMatrix.needsUpdate=true
  }
}

// 인물 수첩의 기념사진. 휴대폰을 세우면 양쪽 손님이 뒤로 서서 두 줄이 된다.
function photograph(scene,festival=false){
  const celebrate=festival?partyLights(scene):null
  const team=[3,2,1,'owner','hero',0,4,5].map((id,i)=>{
    const hero=id==='hero'?avatar(scene,'apron'):null
    const root=typeof id==='number'?customer(id):hero?hero.root:makeOwner()
    if(!hero)scene.add(root)
    else{
      const snack=product('rice')
      snack.scale.setScalar(1.02)
      snack.rotation.x=-.12
      snack.position.set(-.041,.013,.003)
      hero.handR.add(snack)
    }
    const head=root.getObjectByName('head')
    if(festival){
      const cap=piece(head,new T.ConeGeometry(.084,.205,14),['#ff7170','#5ad6c6','#8a85eb','#f6a833'][i%4],.076,.298,-.025)
      cap.rotation.z=-.3
      piece(cap,new T.SphereGeometry(.024,10,7),'#fff3bc',0,.101,0)
      piece(cap,new T.TorusGeometry(.078,.009,6,20),'#ffedaa',0,-.087,0).rotation.x=PI/2
    }
    return {root,hero,head}
  })
  return (t,_cut,vertical)=>{
    celebrate?.(t)
    const narrow=vertical||innerWidth/innerHeight<1.24
    const positions=narrow?[-1.48,-1.095,-.54,-.37,.37,.20,1.095,1.32]:[-2.51,-1.82,-1.13,-.406,.32,1.079,1.777,2.47]
    for(const [i,{root,hero,head}] of team.entries()){
      const x=positions[i]
      const behind=i===0||i===2||i===5||i===7
      const z=narrow?(behind?1.04:2.86):2.52-.049*x*x
      const angle=Math.atan2(-x,6.2-z)
      const wave=(i===0||i===3||i===5) ? .86+.112*sin(t*2.08+i) : 0
      const pitch=narrow?(behind?-.304:-.42):.044
      root.position.set(1.89+x,0,z)
      root.rotation.y=angle+.084*cos(i*1.21)
      if(hero)hero.animate(t,{smile:1,pitch,talk:festival?.73:0,yaw:-.035,right:[.049,.873,.309],left:[-.057,.873,.312]})
      else{
        root.userData.animate(t+i*.27,false,{wave,talk:festival?.28+.22*sin(i+t*1.6):0,watch:i===7?.86:i===2?.48:0,smile:1,look:-.234*cos(i*1.21),gaze:-.16*sin(i)})
        head.rotation.x=pitch+.018*cos(t*1.57+i)
      }
    }
    return narrow?{eye:[1.89,3.51,6.52],target:[1.89,1.416,2.11],fov:66,fit:46}:
      {eye:[1.89,1.10,6.15],target:[1.89,1.39,2.4],fov:49,fit:81}
  }
}

function build(kind){
  if(kind==='cast')return makeStudio()
  const scene=new T.Scene()
  const inside=['letter','study','save'].includes(kind)
  const time=kind==='letter'||kind==='manager'?'morning':kind==='study'||kind==='rest'||kind==='festival'?'night':'dusk'
  skyline(scene,time)
  light(scene,time,inside)
  let action,ground
  if(inside)action=room(scene,kind)
  else{
    const street=buildStreet(scene,time)
    if(kind==='group'||kind==='festival')action=photograph(scene,kind==='festival')
    else if(kind==='rider')action=riderPreview(scene)
    else if(kind==='rest')action=rest(scene)
    else if(kind==='friends')action=meeting(scene)
    else if(kind==='manager')action=ownerScene(scene,street)
    else action=recruit(scene,street)
    ground=street.footprints()
  }
  const dust=motes(scene,inside,time)
  return {scene,action,dust,ground}
}

function release(scene){
  const used=new Set()
  scene.traverse(o=>{
    if(o.isLight)o.shadow?.dispose()
    if(o.isInstancedMesh)o.dispose()
    if(o.geometry)used.add(o.geometry)
    const list=Array.isArray(o.material)?o.material:[o.material]
    for(const mat of list)if(mat){
      used.add(mat)
      if(mat.map)used.add(mat.map)
    }
  })
  for(const item of used)item.dispose()
  scene.clear()
}

export function cinema(root){
  const renderer=new T.WebGLRenderer({antialias:true,alpha:true})
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=T.PCFSoftShadowMap
  const canvas=renderer.domElement
  canvas.id='cinema'
  canvas.setAttribute('aria-label','3D 이야기 장면 · 끌어서 시점 변경')
  const camera=new T.PerspectiveCamera(42,1,.033,146)
  const sets=new Map()
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  let current,cut,playing=false,t=0,previous=0,orbit=0,rise=0,drag,lastShot
  const center=vec(0,0,0),offset=vec(0,0,0),up=vec(0,1,0)
  function resize(){
    camera.aspect=innerWidth/innerHeight
    // 수첩 뒤의 배우가 보이도록 렌즈를 옮긴다. 시선과 손의 각도는 그대로 유지한다.
    const ledger=['brief','choice','absence','profit'].includes(cut)&&camera.aspect>1.15&&innerWidth>=880
    if(cut==='cast'&&playing){
      const frame=root.querySelector('.cast-window').getBoundingClientRect()
      current.layout(Math.max(1,frame.width),Math.max(1,frame.height),innerHeight)
      const left=innerWidth*.5-frame.left-frame.width*.5
      const top=innerHeight*.5-frame.top-frame.height*.5
      camera.setViewOffset(innerWidth,innerHeight,left,top,innerWidth,innerHeight)
      canvas.style.clipPath='inset(0 0 '+Math.max(0,innerHeight-frame.bottom)+'px 0)'
    }else if(ledger){
      const edge=root.querySelector('.paper').getBoundingClientRect().right
      const shift=T.MathUtils.clamp(edge+.22*innerHeight-innerWidth*.54,0,innerWidth*.26)
      camera.setViewOffset(innerWidth,innerHeight,-shift,0,innerWidth,innerHeight)
    }else if(camera.view?.enabled)camera.clearViewOffset()
    renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5,Math.sqrt(2500000/(innerWidth*innerHeight))))
    renderer.setSize(innerWidth,innerHeight,false)
    if(playing)draw()
  }
  function draw(){
    const portrait=camera.aspect<1
    let shot=current.action(t,cut,portrait)
    if(root.classList.contains('picture')&&root.dataset.angle==='close'){
      switch(root.dataset.back){
        case 'study':
        case 'save':
          shot={eye:[-.46,1.56,-.1],target:[0,.78,.56],fov:37,fit:31};break
        case 'friends':
          shot={eye:[.78,1.54,3.46],target:[.165,1.19,1.96],fov:42,fit:53};break
        case 'rest':
          shot={eye:[1.89,1.4,3.41],target:[.62,1.01,1.88],fov:38,fit:39};break
      }
    }
    current.ground?.()
    current.dust?.(t)
    const aspect=Math.max(.1,camera.aspect)
    const fit=2*Math.atan(Math.tan(shot.fit*PI/360)/aspect)*180/PI
    camera.fov=Math.min(99,Math.max(shot.fov,fit))
    camera.updateProjectionMatrix()
    center.fromArray(shot.target)
    offset.fromArray(shot.eye).sub(center).applyAxisAngle(up,orbit)
    offset.y+=rise
    camera.position.copy(center).add(offset)
    camera.lookAt(center)
    renderer.render(current.scene,camera)
  }
  function animate(now){
    if(!playing||document.hidden||now-previous<1000/30)return
    const dt=Math.min(.1,(now-previous)/1000)
    previous=now
    if(!reduced.matches){t+=dt;draw()}
  }
  function play(key,view,page){
    const kind=view==='intro'&&page<2?'letter':key
    const next=view==='intro'?['letter','read','arrive','owner','yes'][page]:view
    if(!sets.has(kind)){
      if(sets.size>=3){
        const oldest=sets.keys().next().value
        release(sets.get(oldest).scene)
        sets.delete(oldest)
      }
      sets.set(kind,build(kind))
    }
    current=sets.get(kind)
    sets.delete(kind);sets.set(kind,current)
    cut=next
    if(cut==='cast')current.reset(reduced.matches)
    canvas.style.removeProperty('clip-path')
    const id=kind+'/'+cut
    if(id!==lastShot||!playing){
      orbit=rise=0
      t=reduced.matches&&cut!=='title'?4.2:0
    }
    lastShot=id
    drag=null
    previous=performance.now()
    root.prepend(canvas)
    root.dataset.angle='wide'
    root.dataset.cut=cut
    playing=true
    resize()
    renderer.setAnimationLoop(animate)
  }
  function stop(){
    playing=false
    drag=null
    renderer.setAnimationLoop(null)
  }
  canvas.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0)return
    canvas.setPointerCapture(e.pointerId)
    drag={x:e.clientX,y:e.clientY,orbit,rise}
  }
  function rotate(x,y){
    const detail=root.dataset.angle==='close'&&['study','save'].includes(root.dataset.back)
    const max=(cut==='read'||cut==='group'||cut==='rider'||detail) ? .15 : root.classList.contains('picture') ? .74 : .36
    if(cut==='cast')root.dataset.rotated='true'
    orbit=cut==='cast'?x:T.MathUtils.clamp(x,-max,max)
    rise=cut==='cast'?0:T.MathUtils.clamp(y,-.19,.42)
    draw()
  }
  canvas.onpointermove=e=>{
    if(!drag)return
    const factor=cut==='cast'?Math.PI/Math.min(430,innerWidth*.68):.004
    rotate(drag.orbit+(e.clientX-drag.x)*factor,drag.rise+(e.clientY-drag.y)*.002)
  }
  root.addEventListener('keydown',e=>{
    if(!playing||cut==='cast'||root.dataset.view==='title'&&['ArrowDown','ArrowUp'].includes(e.key)||e.target instanceof HTMLSelectElement)return
    const x=Number(e.key==='ArrowRight')-Number(e.key==='ArrowLeft')
    const y=Number(e.key==='ArrowUp')-Number(e.key==='ArrowDown')
    if(!x&&!y)return
    e.preventDefault()
    rotate(orbit+x*.085,rise+y*.05)
  })
  canvas.onpointercancel=()=>{
    drag=null
    draw()
  }
  canvas.onpointerup=canvas.onlostpointercapture=()=>{drag=null}
  canvas.ondblclick=()=>{rise=orbit=0;draw()}
  addEventListener('resize',resize)
  function angle(){
    orbit=rise=0
    root.dataset.angle=root.dataset.angle==='close'?'wide':'close'
    draw()
  }
  function profile(id,close,greet){
    if(!playing||cut!=='cast')return
    if(greet||current.id!==id)orbit=rise=0
    current.id=id
    current.choose(id,close,greet,t,reduced.matches)
    resize()
  }
  async function snapshot(){
    if(!playing||cut!=='group')return
    // 새 프레임을 그린 직후 읽어서 WebGL 화면만 담고 조작 버튼은 제외한다.
    draw()
    const blob=await new Promise(resolve=>canvas.toBlob(resolve))
    if(!blob)return false
    const link=document.createElement('a')
    link.download=root.dataset.back==='festival'?'우리동네-축제.png':'우리동네-마트.png'
    link.href=URL.createObjectURL(blob)
    link.click()
    setTimeout(()=>URL.revokeObjectURL(link.href),5000)
    return true
  }
  return {play,stop,angle,profile,snapshot}
}

