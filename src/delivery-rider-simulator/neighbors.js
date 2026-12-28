import * as T from './vendor/three.module.js'

const {PI,sin,cos,sqrt,abs}=Math, tau=2*PI
const smooth=T.MathUtils.smoothstep
const cream='#fff1cf',charcoal='#292739',gold='#ffc351',denim='#354f72',leather='#8d553c'
const skins=['#ffc292','#df9468','#f4b887','#ffcda0','#e3a074']
const hair=['#49313a','#7f4936','#292333','#d3c2ba','#342f3d','#995a38']
const clothes=[
  ['#df6255','#ffce8a','#36374d'],['#3c92ae','#ffdf92',denim],
  ['#f3b642','#377c69','#684334'],['#6556a0','#f8bb80','#392e45'],
  ['#3e9073','#ffa56d','#36344d'],['#d26a87','#fce6a2','#485680'],
  ['#435889','#8fcdbb','#7f6247'],['#ff8c40','#9b3e3b','#364960'],
  ['#c06247','#37768b','#503a45'],['#60ad87','#ffde76','#38405d']
]

// 방수 천의 골마다 곡률과 색을 다르게 둔다. 빗살과 손잡이는 캐릭터의 팔에 연결한다.
function canopy(){
  const positions=[],colors=[],indices=[]
  for(let panel=0;panel<10;panel++){
    const start=positions.length/3
    for(let h=0;h<=4;h++)for(let j=0;j<=4;j++){
      const a=(panel+j/4)*tau/10,r=h/4,fold=sin(PI*j/4)
      const y=.237*(1-r*r)+.034*r*fold
      const shade=(panel%2?.76:1)*(.95+.05*fold)
      positions.push(r*.49*sin(a),y,r*.49*cos(a))
      colors.push(shade,shade,shade)
      if(h<4&&j<4){
        const n=start+h*5+j
        indices.push(n,n+5,n+1,n+1,n+5,n+6)
      }
    }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  g.setIndex(indices)
  g.computeVertexNormals()
  return g
}

// 옷과 머리 모양을 공유 기하로 조립한다. 그릴 사람만 인스턴스 버퍼 앞쪽에 넣는다.
function crowd(scene,total){
  const paints=new Map(),local=new T.Object3D(),combined=new T.Matrix4()
  const solid=new T.MeshLambertMaterial()
  const fabric=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
  const soft=new T.MeshBasicMaterial({transparent:true,opacity:.28,depthWrite:false})
  const groups=[]
  const pose=new T.Matrix4()
  /** @param {T.MeshLambertMaterial|T.MeshBasicMaterial} [material] */
  function batch(name,geom,max,material=solid){
    const mesh=new T.InstancedMesh(geom,material,max*total)
    mesh.name=name
    mesh.frustumCulled=false
    mesh.receiveShadow=true
    mesh.count=0
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    mesh.setColorAt(0,new T.Color())
    mesh.instanceColor.setUsage(T.DynamicDrawUsage)
    groups.push(mesh)
    scene.add(mesh)
    return mesh
  }
  const skin=batch('주민과 강아지',new T.SphereGeometry(1,10,7),62)
  const coat=batch('옷과 관절',new T.CylinderGeometry(.91,1,1,10),34)
  const block=batch('생활 소품',new T.BoxGeometry(),19)
  const wire=batch('안경과 가방 끈',new T.TorusGeometry(1,.075,5,16),5)
  const fabricTop=batch('비 오는 날의 우산',canopy(),1,fabric)
  const feet=batch('보도 위 그림자',new T.CircleGeometry(1,16),2,soft)
  function matrix(out,x,y,z,rx=0,ry=0,rz=0,w=1,h=w,d=w){
    local.position.set(x,y,z)
    local.rotation.set(rx,ry,rz,'YXZ')
    local.scale.set(w,h,d)
    local.updateMatrix()
    return out.copy(local.matrix)
  }
  function put(mesh,c,x,y,z,w,h,d,rx=0,ry=0,rz=0){
    matrix(combined,x,y,z,rx,ry,rz,w,h,d)
    combined.premultiply(pose)
    if(!paints.has(c))paints.set(c,new T.Color(c))
    mesh.setMatrixAt(mesh.count,combined)
    mesh.setColorAt(mesh.count++,paints.get(c))
  }
  function rod(c,x,y,z,endX,endY,endZ,r,d=r){
    const dx=endX-x,dy=endY-y,dz=endZ-z
    const length=sqrt(dx*dx+dy*dy+dz*dz)
    local.position.set((x+endX)/2,(y+endY)/2,(z+endZ)/2)
    // 원기둥의 두 끝이 각 관절에 닿도록 축을 돌린다.
    local.quaternion.setFromUnitVectors(vertical,axis.set(dx,dy,dz).multiplyScalar(1/length))
    local.scale.set(r,length,d)
    local.updateMatrix()
    combined.multiplyMatrices(pose,local.matrix)
    if(!paints.has(c))paints.set(c,new T.Color(c))
    coat.setMatrixAt(coat.count,combined)
    coat.setColorAt(coat.count++,paints.get(c))
  }
  const vertical=new T.Vector3(0,1,0),axis=new T.Vector3()
  const torso=new T.Matrix4(),body=new T.Matrix4(),head=new T.Matrix4()
  const oval=(...a)=>put(skin,...a),can=(...a)=>put(coat,...a),box=(...a)=>put(block,...a)

  function face(person,t,near,motion,snow){
    const covered=snow||person.student||person.style===4
    const {tone,hairColor,style,student,shirt,accent}=person
    const fringe=style===1||style===3
    oval(tone,0,0,.013,.169,.186,.165)
    oval(hairColor,0,.05,-.018,.183,.161,.178)
    if(!covered)oval(hairColor,0,.138,.036,.166,.078,.124)
    for(const s of [-1,1]){
      oval(tone,s*.16,-.031,.001,.035,.048,.03)
      oval(hairColor,s*.144,.061,.064,.041,.101,.062,0,0,s*.26)
      if(fringe)oval(hairColor,s*.124,-.077,-.071,.069,.177,.077,0,0,s*.085)
    }
    if(style===3&&!covered)oval(hairColor,.003,.144,-.165,.093,.105,.103)
    if(style===1)oval(hairColor,0,-.093,-.158,.081,.181,.067,-.18+.12*motion)
    if(near){
      const blink=Math.abs((t+person.seed)%3.8-1.3)<.066
      for(const s of [-1,1]){
        oval(charcoal,s*.065,-.03,.165,.016,blink?.004:.024,.012)
        if(!blink)oval('#fffbe1',s*.065+.003,-.021,.176,.005,.006,.004)
        oval('#ec906f',s*.103,-.065,.133,.027,.011,.009,0,s*.52,0)
        oval(hairColor,s*.065,.013,.165,.031,.005,.007,0,0,-s*.08)
        if(person.glasses)put(wire,charcoal,s*.063,-.03,.182,.053,.051,.054)
      }
      if(person.glasses)box(charcoal,0,-.025,.183,.029,.006,.008)
      for(const s of [-1,1])oval('#974f48',s*.012,-.092,.151,.016,.005,.006,0,0,s*.31)
      oval(tone,0,-.06,.173,.015,.015,.014)
      for(let i=-1;i<=1;i++)oval(hairColor,.071*i-.008,.078+.01*abs(i),.132,.046,covered?.052:.079,.037,0,0,.34+.33*i)
    }
    if(snow){
      oval(shirt,0,.154,-.009,.214,.149,.209)
      can(accent,0,.104,-.006,.224,.071,.219)
      oval(cream,0,.309,-.01,.061,.058,.059)
    }else if(student||style===4){
      const cap=student?gold:shirt
      oval(cap,0,.136,-.005,.213,.121,.21)
      can(cap,0,.102,-.006,.217,.056,.218)
      oval(cap,0,.09,.155,.173,.019,.125,.09)
      oval(cream,0,.158,.196,.033,.032,.013)
    }
  }

  const dogRoot=new T.Matrix4()
  function pet(t,phase,walking,facing,person,night){
    const fur='#ca7038'
    // 반려견은 보도를 따라 앞서거나 뒤따르며 제자리에서 주인과 함께 방향을 바꾼다.
    const horizontal=person.horizontal,a=facing-(horizontal?PI/2:0)
    const ahead=.695+.023*sin(t*3),side=.027*person.side*(horizontal?-1:1)
    const dogX=side*cos(a)-ahead*sin(a),dogZ=side*sin(a)+ahead*cos(a)
    rod(leather,-.212,.793,.197*cos(a),dogX,.308,dogZ,.009)
    matrix(dogRoot,dogX+.061*.753,0,dogZ-.042,0,0,0,.753)
    pose.multiply(dogRoot)
    const z=0
    put(feet,'#3e2928',-.061,.034,z,.153,.259,1,-PI/2)
    oval(fur,-.061,.237,z,.121,.121,.198)
    oval(cream,-.061,.223,z+.117,.098,.097,.106)
    can(night?'#ffcb36':'#dc4641',-.061,.311,z+.131,.104,.041,.105)
    oval(fur,-.061,.362,z+.162,.131,.127,.121)
    oval(cream,-.061,.337,z+.246,.094,.071,.072)
    oval(charcoal,-.061,.36,z+.313,.025,.02,.018)
    for(const s of [-1,1]){
      oval(fur,-.061+s*.084,.443,z+.142,.042,.085,.039,0,0,-s*.29)
      oval('#f8ab7c',-.061+s*.084,.445,z+.166,.023,.05,.021,0,0,-s*.29)
      oval(charcoal,-.061+s*.05,.384,z+.265,.012,.017,.011)
      for(const k of [-1,1]){
        const x=-.061+.069*s
        const a=k*s*sin(2*phase)*walking
        const p=z+k*.12+.058*a,y=.039+Math.max(0,k*s*cos(2*phase))*.039*walking
        rod(fur,x,.232,z+k*.121,x,y,p,.036)
        oval(cream,x,y,p+.013,.039,.037,.049)
      }
    }
    const wag=.064*sin(t*7+facing)
    rod(fur,-.061,.257,z-.146,-.061+wag,.396,z-.217,.037)
    oval(cream,-.061+wag,.4,z-.188,.036,.039,.065)
  }

  function resident(person,t,x,z,yaw,phase,walking,weather,near,night,ground=.135){
    const {shirt,accent,pants,tone,student,dog,shopping,seed}=person
    const rain=weather==='rain',snow=weather==='snow'
    const swing=sin(phase)*walking,step=cos(phase)*walking
    const hip=.789+.025*abs(step),sway=.012*swing
    matrix(body,x,ground,z,0,yaw,0,person.height)
    pose.copy(body)
    put(feet,'#402e3b',0,.027,.018,.262,.311,1,-PI/2)
    for(const s of [-1,1]){
      const x=s*.092,lift=.09*Math.max(0,s*step)
      const y=.086+lift,z=.201*s*swing
      const dy=hip-y,d=sqrt(dy*dy+z*z)
      const bend=sqrt(Math.max(.001,.369*.369-d*d*.25))/d
      const kneeY=(hip+y)*.5+z*bend,kneeZ=z*.5+dy*bend
      rod(pants,x,hip,0,x,kneeY,kneeZ,.086)
      oval(pants,x,kneeY,kneeZ,.079,.079,.08)
      rod(pants,x,kneeY,kneeZ,x,y,z,.067)
      oval(cream,x,y-.046,z+.042,.079,.035,.134)
      oval(shirt,x,y-.018,z+.034,.079,.055,.121)
      if(near)box(cream,x,y+.025,z+.078,.077,.011,.051,.11)
    }
    matrix(torso,sway,hip,0,.018+walking*.032,.072*swing,-swing*.027)
    torso.premultiply(body)
    pose.copy(torso)
    oval(pants,0,.018,0,.16,.121,.127)
    can(shirt,0,.21,0,.203,.472,.147)
    oval(shirt,0,.418,0,.225,.073,.139)
    can(night?'#ffe792':accent,0,.011,0,.205,.039,.15)
    can(tone,0,.504,0,.062,.13,.059)
    if(student||person.style===4){
      box(accent,0,.22,-.16,.309,.371,.19)
      box(shirt,0,.163,-.258,.257,.155,.04)
      box(cream,0,.21,-.284,.153,.012,.005)
      for(const s of [-1,1])rod(accent,s*.126,.48,.077,s*.149,.072,.118,.024)
    }
    if(near){
      for(let j=0;j<3;j++)oval(cream,0,.37-j*.109,.149,.012,.012,.009)
      box(accent,.093,.299,.13,.077,.071,.012)
      box(cream,.093,.326,.14,.079,.013,.01)
      if(!snow)for(const s of [-1,1])box(cream,.077*s,.432,.13,.079,.07,.018,0,0,s*.39)
    }
    if(snow){
      can(accent,0,.49,0,.165,.104,.148)
      box(accent,.094,.352,.164,.099,.236,.037,.04,0,.109)
      box(cream,.103,.266,.185,.097,.014,.008)
    }else{
      can(cream,0,.472,0,.121,.027,.106)
    }
    matrix(head,0,.668,.013,.025+.019*sin(phase),.206*sin(t*.67+seed)-.013*swing,.012*cos(t+seed))
    head.premultiply(torso)
    pose.copy(head)
    face(person,t,near,swing,snow)
    pose.copy(body)
    for(const s of [-1,1]){
      const grip=s>0&&rain,leash=s<0&&dog,carry=s<0&&shopping
      const ex=.221*s,ey=hip+.174,ez=grip?.025:-.064*s*swing
      const hx=.212*s,hy=grip?1.074:leash?.793:hip-.077
      const hz=grip?.231:leash?.197*cos(yaw-(person.horizontal?PI/2:0)):carry?.089-.063*s*swing:.06-.194*s*swing
      oval(shirt,s*.196,hip+.406,.01,.071,.076,.076)
      rod(shirt,s*.196+sway,hip+.414,0,ex,ey,ez,.069)
      oval(shirt,ex,ey,ez,.061,.06,.061)
      rod(shirt,ex,ey,ez,hx,hy,hz,.055)
      oval(tone,hx,hy,hz,.049,.062,.05)
      if(near){
        oval(tone,hx-s*.032,hy-.001,hz+.028,.026,.034,.027)
        const f=.86
        rod(accent,ex+(hx-ex)*.77,ey+(hy-ey)*.77,ez+(hz-ez)*.77,ex+(hx-ex)*f,ey+(hy-ey)*f,ez+(hz-ez)*f,.058)
      }
      if(carry){
        put(wire,leather,hx,hy-.092,hz,.087,.094,.086,0,PI/2)
        box('#f2c684',hx,hy-.285,hz,.128,.256,.277)
        box('#c9844b',hx,hy-.173,hz,.137,.048,.284)
        oval('#e58842',hx,hy-.123,hz-.059,.053,.095,.045,-.13)
        oval('#6da14c',hx,hy-.124,hz+.062,.044,.067,.05)
      }
    }
    if(rain){
      rod(charcoal,.219,.984,.231,.026,2.05,.093,.011)
      const y=1.803+.016*sin(t*2+seed)
      put(fabricTop,accent,.048,y,.084,1,1,1,-.057,swing*.036,.046)
      oval(charcoal,.039,y+.246,.072,.026,.037,.026)
    }
    if(dog)pet(t,phase,walking,yaw,person,night)
  }
  function begin(){for(const mesh of groups)mesh.count=0}
  function end(){
    for(const mesh of groups){
      mesh.visible=mesh.count>0
      if(!mesh.visible)continue
      for(const attr of [mesh.instanceMatrix,mesh.instanceColor]){
        attr.clearUpdateRanges()
        attr.addUpdateRange(0,mesh.count*attr.itemSize)
        attr.needsUpdate=true
      }
    }
  }
  return {begin,end,resident}
}

function routes(){
  const people=[]
  function add(horizontal,road,center,side,half){
    const id=people.length,role=(id*7+3)%11
    const student=role===3||role===6,shopping=role===8||role===1
    const dog=role===5||role===0
    const [shirt,accent,pants]=clothes[(id*7+2)%clothes.length]
    const normal=road+side*4.227
    const middle=center+half*3.73-(dog?.339:0)
    const span=dog?.9:1.21
    const height=student?.816:.925+.093*(.5+.5*sin(id*7.008))
    const speed=(student?.923:.783)+.13*sin(id*3.47)
    people.push({horizontal,normal,middle,span,height,student,shopping,dog,side,
      style:(id*5+3)%6,tone:skins[(id*2+1)%skins.length],hairColor:hair[(id*7+2)%hair.length],
      glasses:role===2||role===10,shirt,accent,pants,seed:id*3.286+.557,
      duration:2*span/speed+ramp,rest:1.07+.25*(1+cos(id*5.81))+(shopping||id%5===2?1.42:0)})
  }
  for(const horizontal of [false,true])for(const road of [-24,0,24])for(const center of [-12,12]){
    for(const side of [-1,1])for(const half of [-1,1]){
      // 격자 가운데는 가로등, 바깥길은 가로수 턱이 있어 두 구간을 별도로 쓴다.
      if(road!==0&&half!==(horizontal?side:-side))continue
      add(horizontal,road,center,side,half)
    }
  }
  // 마지막 갈림길에서 보이는 산책로도 차도에서 가장 먼 보도 쪽에 둔다.
  for(const horizontal of [false,true])for(const road of [-24,0,24])for(const end of [-1,1]){
    add(horizontal,road,36*end,horizontal?end:-end,-end)
  }
  return people
}

// 도로의 맞은편 블록까지 선분을 따라가며 건물이 시야를 막는 경우만 제외한다.
function behindShops(eye,x,z){
  const u=x-eye.x,v=z-eye.z,n=Math.ceil(Math.max(abs(u),abs(v))/2)
  for(let i=1;i<n;i++){
    const ax=eye.x+u*i/n,az=eye.z+v*i/n
    if(abs(ax-24*Math.round(ax/24))>6.5&&abs(az-24*Math.round(az/24))>6.5)return true
  }
  return false
}
const ramp=.47
const rampLength=v=>v<0?0:v<ramp?v*v/(2*ramp):v-ramp*.5

export function makeNeighbors(scene){
  const people=routes()
  // 반대편에서도 성인 이웃이 출발한다. 보도와 횡단보도의 높이는 다르다.
  const actors=crowd(scene,people.length+1)
  const commuter={...people[1],student:false,shopping:false,dog:false,style:3,glasses:true,
    shirt:'#d55142',accent:'#facc81',pants:'#304356',height:.984,seed:6.71}
  const view=new T.Frustum(),clip=new T.Matrix4()
  const bounds=new T.Sphere(new T.Vector3(),1.41)
  return function update({t,camera,x,z,weather='clear',period='day',crosswalk=null,shade=null}){
    if(camera){
      camera.updateMatrixWorld()
      clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
      view.setFromProjectionMatrix(clip)
    }
    actors.begin()
    for(const person of people){
      const {normal,horizontal,middle,span,duration,rest,seed}=person
      const cycle=duration+rest
      const local=(t+seed)%(2*cycle),back=local>=cycle
      const now=local%cycle
      const u=(rampLength(now)-rampLength(now-duration+ramp))/(duration-ramp)
      const along=middle+(back?-1:1)*span*(2*u-1)
      const px=horizontal?along:normal,pz=horizontal?normal:along
      const distance=(px-x)**2+(pz-z)**2
      if(distance>1156)continue
      bounds.center.set(px,1,pz)
      if(camera&&(!view.intersectsSphere(bounds)||behindShops(camera.position,px,pz)))continue
      // 가게 쪽으로 반쯤 돌아서 멈추고, 다음 발을 짚은 뒤 되돌아간다.
      const turning=.5*(smooth(now,duration,duration+.52)+smooth(now,cycle-.52,cycle))
      const inward=horizontal?-person.side:person.side
      const yaw=(horizontal?PI/2:0)+inward*PI*(back?1-turning:turning)
      const walk=smooth(now,0,ramp)*(1-smooth(now,duration-ramp,duration))+.32*sin(tau*turning)**2
      const phase=((back?1+u:u)*span*2/(1.026*person.height)+turning)*tau
      actors.resident(person,t,px,pz,yaw,phase,walk,weather,distance<420,period==='night')
      shade?.person(px,pz,yaw,person.height,.165)
    }
    if(crosswalk){
      const {x:px,z:pz,yaw,progress}=crosswalk
      bounds.center.set(px,1,pz)
      if(!camera||view.intersectsSphere(bounds)){
        actors.resident(commuter,t,px,pz,yaw,progress*tau*8.64,1,weather,true,period==='night',.023)
        shade?.person(px,pz,yaw,commuter.height,.03)
      }
    }
    actors.end()
  }
}
