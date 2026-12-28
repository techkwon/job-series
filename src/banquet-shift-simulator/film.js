import * as T from './vendor/three.module.js'
import {sculpt} from './minjae.js'
import {makeBarista} from './barista.js'
import {makeUsher,makeColleague,makeElder} from './cast.js'
import {makeHall} from './hall.js'
import {at,box,group,decal,plane,mix,ease,view,words} from './kit.js'
export {makeUsher} from './cast.js'

const {PI,cos,sin}=Math,tau=2*PI
const walnut='#754536',oak='#bb7750',cream='#fff1d5',rose='#bb5c66',wine='#6c3044'
const brass='#daac62',mint='#5ca092',teal='#205c59',ink='#203140'
const v=(...p)=>new T.Vector3(...p)
const toward=(a,b,f)=>a.map((e,i)=>mix(e,b[i],f))

// 손잡이, 기물과 종이는 각자의 실제 위치에서 양손의 목표점을 구한다.
function hold(actor,item,offset,rest,amount=1){
  const target=actor.root.worldToLocal(item.localToWorld(v(...offset))).toArray()
  return rest?toward(rest,target,amount):target
}
function place(a,x,z,yaw){
  a.root.position.set(x,0,z)
  a.root.rotation.set(0,yaw,0)
  a.root.visible=true
}
function shadow(parent,x,y,z,width,depth){
  const shade=decal(g=>{
    const grad=g.createRadialGradient(64,64,0,64,64,64)
    grad.addColorStop(0,'#42212b81');grad.addColorStop(.45,'#52273548');grad.addColorStop(1,'#44232e00')
    g.fillStyle=grad;g.fillRect(0,0,128,128)
  },128,128)
  shade.depthWrite=false;shade.alphaTest=0
  plane(parent,shade,x,y,z,width,depth).rotation.x=-PI/2
}
function plate(text,bg=teal){
  return decal((g,w,h)=>{
    g.fillStyle=bg;g.fillRect(0,0,w,h)
    g.strokeStyle='#edca8d';g.lineWidth=4;g.strokeRect(10,10,w-20,h-20)
    words(g,text,w/2,h*.542,h*.514,cream,w*.906)
  },768,188)
}
function sunshine(parent,late=false){
  parent.add(new T.HemisphereLight(late?'#ffe7dc':'#fff3df','#c1a8b4',1.622))
  at(parent,new T.DirectionalLight(late?'#ffd2a1':'#ffedc9',1.776),-2.4,3.68,3.06)
  at(parent,new T.DirectionalLight('#ffe6c1',1.215),3.01,1.96,-3.8)
  at(parent,new T.DirectionalLight('#9cd1ff',.604),2.072,1.819,4.13)
}

function flowers(){
  return sculpt('야생화와 공단 리본',({sweep,oval,panel})=>{
    for(let j=0;j<13;j++){
      const a=j*2.39,x=.168*sin(a),z=.088*cos(a),y=.256+.068*cos(j*5.279)-Math.abs(x)*.32
      sweep('#478354',[[-.243*x,-.141,-.216*z],[0,0,0],[x,y,z]],.004,.004,[0,0,1],false,7,5)
      oval(j%2?'#5c9974':'#417350',x*.8,y-.076,z,.029,.077,.015,.93*cos(a),8,5)
      for(let i=0;i<6;i++){
        const t=i*tau/6,p=[cream,'#f2a48c','#fff5b7','#ee7784'][j%4]
        oval(p,x+.025*sin(t),y+.025*cos(t),z,.015,.026,.013,-t,8,5)
      }
      oval('#e69839',x,y,z+.013,.014,.014,.01,0,10,6)
    }
    for(const s of [-1,1]){
      sweep(wine,[[0,0,.041],[s*.082,.044,.053],[s*.089,.011,.032],[0,0,.037],[s*.068,-.112,.04]],.016,.004)
      panel('#e7b688',[[0,-.107,.023],[s*.154,.105,.043],[0,.058,.061]])
    }
    oval(rose,0,.006,.068,.022,.017,.011)
  })
}
function seat(parent){
  const chair=group(parent)
  chair.name='남겨 둔 한 자리'
  const frame=sculpt('월계수 무늬 등받이',({shell,sweep,oval,grid})=>{
    for(const s of [-1,1]){
      for(const k of [-1,1]){
        const x=.188*s,z=.166*k
        shell((i)=>[walnut,brass,'#95642e',brass,walnut][i],[
          [.003,.027,.027,z*1.14,x*1.12],[.046,.018,.018,z*1.11,x*1.1],
          [.327,.023,.023,z,x],[.36,.035,.035,z,x],[.415,.023,.023,z,x]],12)
      }
      sweep(brass,[[s*.199,.34,-.161],[s*.197,.592,-.234],[s*.158,.78,-.28]],.02)
    }
    shell(j=>[walnut,brass,brass,teal,mint,'#78aa96'][j],[
      [.367,.218,.214],[.378,.274,.237],[.394,.272,.236],[.411,.27,.232],[.44,.244,.221],[.447,0,0]],32)
    oval(teal,0,.752,-.271,.235,.211,.041,0,28,16)
    grid(48,7,(u,w)=>{
      const a=u*tau,b=w*tau
      return [v((.227+.017*cos(b))*sin(a),.751+(.206+.017*cos(b))*cos(a),-.264+.018*sin(b)),brass]
    })
    for(const s of [-1,1]){
      sweep(brass,[[0,.732,-.224],[.061*s,.775,-.226],[.096*s,.845,-.232]],.003,.002)
      for(let j=0;j<4;j++)oval('#f5d58e',s*(.036+.018*j),.741+.024*j,-.224,.007,.018,.004,s*.491)
    }
  })
  chair.add(frame)
  shadow(chair,0,.012,0,.794,.752)
  return chair
}

function linen(parent){
  const stack=group(parent)
  for(const [i,c] of [teal,cream,wine].entries()){
    const apron=group(stack,0,.023+.036*i,0)
    apron.rotation.y=.078*(i-1)
    box(apron,c,0,0,0,.391,.043,.289)
    apron.add(sculpt('포개 둔 앞치마',({sweep,oval})=>{
      for(let j=-1;j<=1;j+=2){
        sweep(c,[[j*.17,0,-.134],[j*.199,.002,0],[j*.197,0,.133]],.019,.014)
        sweep(c,[[.153*j,.013,.139],[.151*j,-.009,.221],[.097*j,-.102,.267],
          [.102*j,-.173,.259]],.015,.004,[0,0,1])
      }
      sweep(brass,[[-.191,.02,.112],[0,.023,.112],[.196,.02,.112]],.002)
      oval(brass,0,0,.149,.007,.007,.003)
    }))
  }
  return stack
}

function room(parent,type){
  const food=type==='lunch',storage=type==='locker',staff=type==='rest'
  sunshine(parent,!food)
  box(parent,food?'#ecc892':'#f5dac0',0,1.57,-1.631,17,6,.143)
  box(parent,food?'#436c5b':'#9b7564',0,.484,-1.486,17,.979,.158)
  for(let i=-9;i<10;i++)box(parent,food?'#304e43':'#805949',i*.487,.467,-1.379,.021,.935,.035)
  box(parent,'#c48a59',0,.966,-1.39,13,.062,.103)
  box(parent,'#f6ca92',0,1.004,-1.383,13,.015,.108)
  for(let i=0;i<16;i++)box(parent,i%2?'#d39165':'#d89869',0,-.047,-1.381+i*.362,16,.093,.36)
  box(parent,walnut,0,3.468,-.833,14,.163,.331)
  const window=sun=>decal((g,w,h)=>{
    const grad=g.createLinearGradient(0,0,0,h)
    grad.addColorStop(0,food?'#5d9ac8':'#ac7ea3')
    grad.addColorStop(.69,food?'#ffeab1':'#ffc486')
    grad.addColorStop(1,'#fa9b66')
    g.fillStyle=grad;g.fillRect(0,0,w,h)
    if(sun){g.fillStyle='#fff0bc';g.beginPath();g.arc(w*.586,h*.406,57,0,tau);g.fill()}
    for(let i=0;i<16;i++){
      const x=i*56,y=h*.678+39*sin(i*12.94)
      g.fillStyle=i%2?'#8d7285':'#786b87';g.fillRect(x,y,52,h)
      for(let j=0;j<9;j++)if((j*23+i)%3) {
        g.fillStyle='#fbce88';g.fillRect(x+9+j%3*14,y+9+Math.floor(j/3)*18,9,12)
      }
    }
  },768,512)
  for(const side of [-1,1]){
    const x=side*2.38
    box(parent,walnut,x,1.8,-1.464,2.105,1.687,.148)
    plane(parent,window(side>0),x,1.8,-1.366,1.967,1.55)
    box(parent,oak,x,1.8,-1.338,.057,1.578,.054)
    box(parent,oak,x,1.915,-1.338,2.035,.05,.053)
    box(parent,walnut,x,1.01,-1.284,2.297,.074,.281)
    if(!food&&!staff&&!storage){
      for(let i=0;i<9;i++){
        const u=side*(1.131+i*.07)
        box(parent,i%2?'#dca391':'#f5c5b3',u,1.453,-1.119,.102,2.886,.128+.084*sin(1.17*i))
      }
      box(parent,brass,side*1.471,.876,-1.009,.629,.077,.228)
    }
    const holder=group(parent,side*1.574,0,-.683)
    box(holder,oak,0,.397,0,.431,.794,.49)
    box(holder,'#e7b879',0,.807,0,.493,.048,.52)
    holder.add(sculpt('나팔꽃 화병',({shell})=>{
      shell(teal,[[.822,.094,.094],[.874,.15,.15],[1.012,.136,.136],[1.096,.081,.081]])
    }))
    at(holder,flowers(),0,1.091,0)
  }
  // 퇴근 기념사진을 찍는 벽에는 행사표나 개인 정보가 없다.
  if(!food&&!staff&&!storage){
    for(const x of [-1.072,0,1.072]){
      for(const s of [-1,1])box(parent,'#e6bb92',x+s*.46,1.809,-1.527,.024,1.408,.034)
      for(const y of [1.11,2.514])box(parent,'#e6bb92',x,y,-1.527,.941,.027,.033)
    }
  }
  parent.add(sculpt('황동 펜던트와 빛',({oval,shell,sweep})=>{
    for(const side of [-1,1]){
      const x=side*(food?1.088:1.273)
      sweep(ink,[[x,3.533,-.872],[x,2.135,-.872]],.006)
      shell(food?teal:brass,[[1.979,.169,.165,-.872,x],[2.108,.088,.083,-.872,x],[2.135,.031,.033,-.872,x]])
      oval('#ffefaf',x,1.979,-.872,.151,.059,.152)
    }
  }))
  if(food){
    plane(parent,plate('한 상의 온도'),0,1.902,-1.478,1.385,.333)
    box(parent,oak,0,.321,.749,3.969,.741,.442)
    box(parent,'#e4a966',0,.723,.739,4.07,.064,.532)
    parent.add(sculpt('점심을 마친 자리',({shell,oval,sweep})=>{
      for(const s of [-1,1]){
        const x=s*.778
        shell(cream,[[.756,.076,.076,.671,x],[.866,.144,.144,.671,x],[.878,.135,.135,.671,x],[.781,.06,.06,.671,x],[.78,0,0,.671,x]])
        shell(teal,[[.846,.138,.138,.671,x],[.859,.143,.143,.671,x]])
        for(let j=0;j<2;j++)sweep(walnut,[[x-.172,.878,.664+.016*j],[x+.165,.878,.664+.016*j]],.004)
        oval(cream,x-.21,.762,.69,.064,.015,.065)
      }
    }))
  }else if(staff){
    plane(parent,plate('휴게실',wine),0,1.844,-1.474,1.069,.258)
    box(parent,oak,0,.433,-.822,2.01,.128,.414)
    for(const x of [-.728,.728])box(parent,walnut,x,.204,-.842,.076,.41,.433)
  }
}

function filmCamera(parent){
  const turn=tau,vec=v
  const camera=group(parent)
  camera.name='서윤의 필름 카메라'
  const silver='#b8cbc5',black='#17242d'
  const metal=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.356,metalness:.249})
  box(camera,black,0,0,0,.241,.133,.086)
  box(camera,teal,0,-.009,0,.243,.084,.093)
  box(camera,silver,0,.052,0,.244,.035,.091)
  box(camera,silver,0,-.062,0,.246,.014,.093)
  box(camera,black,.034,.075,-.002,.083,.024,.067)
  box(camera,'#46637a',.034,.074,.036,.058,.012,.009)
  box(camera,black,-.084,.053,.048,.053,.024,.012)
  box(camera,cream,-.084,.054,.056,.043,.014,.006)
  box(camera,walnut,-.101,-.006,.049,.037,.084,.023)
  box(camera,'#cc704d',-.101,-.006,.059,.03,.078,.012)
  const body=sculpt('필름 감개와 청록색 초점 링',({grid,shell,sweep,oval})=>{
    /** @type {[number,number,string][]} */
    const rings=[[.043,.069,silver],[.051,.072,silver],[.056,.071,black],[.066,.067,black],
      [.078,.067,'#366768'],[.094,.065,black],[.101,.066,silver],[.105,.061,black],[.107,.05,black],
      [.102,.043,'#428397'],[.098,.039,'#1b3847'],[.094,.022,'#2a5059'],[.091,0,'#111b28']]
    grid(60,rings.length-1,(u,_v,j)=>{
      const [z,r,c]=rings[j],a=u*turn
      return [vec(.008+r*sin(a),-.006+r*cos(a),z),c]
    })
    for(let j=0;j<44;j++){
      const a=turn*j/44,u=.008+.067*sin(a),v=-.006+.067*cos(a)
      sweep('#455860',[[u,v,.068],[u,v,.089]],.0019,.002,[1,0,0],false,2,4)
    }
    oval('#8ed6e9',-.016,.008,.103,.012,.006,.002,.685)
    oval('#ffdda8',.03,-.022,.099,.004,.004,.002)
    oval('#ce532f',.102,.052,.049,.008,.008,.005)
    for(const x of [-.09,.091]){
      shell(black,[[.066,.022,.022,0,x],[.081,.022,.022,0,x],[.081,.017,.017,0,x]])
      if(x>0)shell(silver,[[.081,.018,.018,0,x],[.087,.018,.018,0,x],[.087,0,0,0,x]])
    }
    sweep('#d15139',[[.121,.035,0],[.148,.001,.005],[.142,-.143,.006],[.156,-.181,.011],
      [.181,-.126,.005],[.149,.013,-.002],[.12,.031,.002]],.005,.002,[0,0,1],false,34)
    oval(brass,.121,.031,.001,.009,.009,.012)
  },metal)
  camera.add(body)
  at(camera,sculpt('셔터 버튼',({shell})=>{
    shell('#eca451',[[0,.015,.015],[.011,.015,.015],[.013,.012,.012],[.013,0,0]])
  },metal),-.09,.081,0)
  const mark=decal((g,w,h)=>{
    words(g,'35',w/2,h/2,73,cream,97)
  },118,88)
  plane(camera,mark,.094,-.017,.048,.031,.022)
  return camera
}

function dinerUniform(){
  const a=makeBarista('cafe'),body=a.root.getObjectByName('body')
  body.getObjectByName('아침 해와 커피잔 자수').removeFromParent()
  const mesh=/** @type {T.Mesh} */(body.getObjectByName('shirt'))
  mesh.geometry=mesh.geometry.clone()
  const colors=mesh.geometry.attributes.color
  const base=new T.Color('#b94935')
  for(let i=0;i<colors.count;i++){
    const green=colors.getY(i)
    if(green>1.45*colors.getX(i)&&colors.getZ(i)>colors.getX(i)){
      const f=.61+green*3
      colors.setXYZ(i,base.r*f,base.g*f,base.b*f)
    }
  }
  body.add(sculpt('국수 그릇 자수',({sweep,oval})=>{
    oval(cream,0,.192,.172,.052,.021,.007)
    for(let k=-1;k<=1;k++){
      const x=k*.017
      sweep(cream,[[x,.221,.169],[x+.004,.239,.17],[x,.256,.17]],.002)
    }
  }))
  return a
}
function schedule(parent,invite=false){
  const card=group(parent)
  const w=invite?.286:.396,h=invite?.171:.289
  box(card,oak,0,0,0,w+.018,h+.019,.013)
  const map=decal((g,width,height)=>{
    g.fillStyle='#fff5de';g.fillRect(0,0,width,height)
    g.fillStyle=wine;g.fillRect(0,0,width,120)
    words(g,invite?'주말 연회부 모집':'토요일  ·  연회 A홀',width/2,64,61,cream,width*.9)
    if(invite){
      words(g,'홀 정리와 안내',width/2,222,55,teal,width*.87)
      for(let i=0;i<3;i++){
        g.fillStyle=[teal,rose,'#ceb16c'][i]
        g.fillRect(width*.22+i*136,286,106,16)
      }
    }else{
      for(const [i,item] of ['접시','좌석','음료'].entries()){
        const x=126+i*204
        g.beginPath();g.arc(x,249,66,0,tau)
        g.fillStyle=['#cf987e','#83b79d','#aca5b6'][i];g.fill()
        for(let j=0;j<8;j++){
          g.beginPath();g.arc(x+84*sin(tau*j/8),249+84*cos(tau*j/8),11,0,tau)
          g.fillStyle=teal;g.fill()
        }
        words(g,item,x,398,45,teal,148)
      }
    }
  },666,invite?382:476)
  plane(card,map,0,0,.009,w,h)
  return card
}
function restaurant(stage,actors){
  room(stage,'lunch')
  const {server,lead}=actors
  const card=schedule(stage,true)
  return (t,aspect,camera)=>{
    const offer=ease(t,.37,1.505),take=ease(t,1.587,2.702),answer=ease(t,2.253,3.129)
    const nod=sin(PI*ease(t,2.613,3.59))
    place(server,-.414,.042,.728)
    place(lead,.419,0,-.741)
    card.position.set(.283-.259*offer-.198*take,1.108+.065*offer-.034*take,.363)
    card.rotation.set(-.104,.239-.421*offer+.356*take,.058-.083*take)
    lead.animate(t+.13,{pitch:.029+.095*take,yaw:-.284,smile:.681+.271*answer,
      left:hold(lead,card,[-.119,-.031,0],[-.172,.931,.212],1-take),
      right:hold(lead,card,[.144,-.044,.007],[.212,.908,.185],1-answer),
      talk:.836*(1-ease(t,2.08,2.478))})
    server.animate(t+.763,{pitch:.265*offer-.264*answer+.234*nod,yaw:.346*(1-offer)+.396*answer,
      smile:.361+.587*take,talk:.7*sin(PI*ease(t,2.687,3.811)),
      left:hold(server,card,[-.138,-.032,.008],[-.235,.823,.173],ease(t,.884,1.812)),
      right:hold(server,card,[.082,-.072,0],[.162,1.029,.246],take)})
    view(camera,aspect,[-.286+.453*offer,1.406,3.116-.319*take],[.035-.103*take,1.295,.102],33.71,1.885,.091)
  }
}
function locker(stage,{hero}){
  room(stage,'locker')
  const bank=group(stage,-.344,0,.022)
  bank.rotation.y=.628
  for(const i of [-2,-1,0]){
    const cell=group(bank,i*.623,0,0)
    box(cell,teal,0,1.012,-.411,.612,2.024,.062)
    for(const k of [-1,1])box(cell,'#649287',k*.299,1.012,-.188,.03,2.027,.44)
    for(const y of [.029,.955,1.983])box(cell,'#658279',0,y,-.187,.607,.056,.451)
    if(i){
      box(cell,'#89b49f',0,1.004,.035,.613,2,.049)
      for(let k=0;k<4;k++)box(cell,teal,0,1.82-.05*k,.063,.238,.017,.012)
      box(cell,ink,.216,1.077,.078,.038,.191,.034)
    }
  }
  const coat=group(bank,0,1.642,-.276)
  for(const side of [-1,1])box(coat,oak,.094*side,-.046,0,.218,.018,.023).rotation.z=-side*.441
  box(coat,'#aa6a45',0,-.303,0,.339,.465,.068)
  box(coat,'#654034',0,-.338,.041,.022,.373,.016)
  const door=group(bank,-.299,0,.024)
  box(door,'#a0c0ab',.296,1.006,.012,.595,1.968,.048)
  for(let k=0;k<4;k++)box(door,teal,.293,1.835-.047*k,.047,.262,.016,.008)
  box(bank,ink,-.294,1.951,.048,.042,.105,.055)
  const grip=group(door,.51,1.131,.071)
  box(grip,ink,0,0,0,.052,.168,.038)
  plane(door,plate('연회부'),.298,1.465,.041,.293,.087)
  const cameraBody=filmCamera(stage)
  return (t,aspect,camera)=>{
    const set=ease(t,.173,1.334),release=ease(t,1.271,1.738),shut=ease(t,1.693,2.829)
    const turn=ease(t,2.259,3.653),collar=ease(t,2.826,3.455),letGo=ease(t,2.725,3.065)
    place(hero,.127+.195*turn,.082+.052*turn,-1.264+1.289*turn)
    cameraBody.position.set(-.086-.306*set,1.154-.098*set,.391-.446*set)
    cameraBody.rotation.set(-.086+.086*set,-.329+.771*set,.043-.043*set)
    door.rotation.y=(-2.298)*(1-shut)
    const left=hold(hero,cameraBody,[-.104,-.021,.004],[-.183,1.117,.281],1-release)
    const right=hold(hero,cameraBody,[.126,.01,0],[.166,.913,.246],1-release)
    const handle=hold(hero,grip,[0,0,.02])
    hero.animate(t+.531,{pitch:.293-.18*turn+.14*collar,yaw:-.149+.171*turn,smile:.34+.531*turn,
      left:toward(toward(left,handle,ease(t,2.02,2.384)*(1-letGo)),[-.112,1.254,.168],collar),
      right:toward(right,[.115,1.182,.163],collar)})
    view(camera,aspect,[.561+.117*turn,1.473,2.592+.293*turn],[-.036+.227*turn,1.298,.108],
      37.941,1.755,.093)
  }
}
function quietChair(stage,{hero,lead}){
  room(stage,'rest')
  const chair=seat(stage)
  const cup=at(stage,sculpt('물컵',({shell})=>{
    shell(cream,[[-.061,.046,.046],[.063,.06,.06],[.066,.054,.054],[.034,.052,.052],[.033,0,0]])
  }))
  // 무릎과 발목이 좌판을 따라 이동하는 동안 앉는 자세와 서는 자세를 같은 리그에서 섞는다.
  const bones=hero.root.children.map(node=>({node,p:v(),q:new T.Quaternion(),s:v()}))
  const limbs=name=>hero.root.children.filter(o=>o.name===name)
  const thighs=limbs('upper leg'),calves=limbs('lower leg'),feet=limbs('sneaker')
  const down=v(0,-1,0),axis=v(),pole=v(),ankle=v()
  function bend(i){
    const hip=thighs[i].position,knee=calves[i].position
    ankle.copy(feet[i].position);ankle.y+=.097
    axis.subVectors(ankle,hip)
    const length=axis.length(),a=.396,b=.382
    const projection=(length*length+a*a-b*b)/(2*length)
    axis.normalize()
    pole.set(0,0,1);pole.addScaledVector(axis,-axis.z).normalize()
    knee.copy(hip).addScaledVector(axis,projection)
      .addScaledVector(pole,Math.sqrt(Math.max(0,a*a-projection*projection)))
    thighs[i].quaternion.setFromUnitVectors(down,axis.subVectors(knee,hip).normalize())
    calves[i].quaternion.setFromUnitVectors(down,axis.subVectors(ankle,knee).normalize())
    thighs[i].scale.y=hip.distanceTo(knee)/.392
    calves[i].scale.y=knee.distanceTo(ankle)/.36
  }
  return (t,aspect,camera)=>{
    const slide=ease(t,.086,1.064),sit=ease(t,1.132,2.143),give=ease(t,1.798,2.857),receive=ease(t,2.328,3.384)
    place(hero,-.362,.232-.194*sit,.443+.154*sit)
    place(lead,.384,.006,-.832)
    chair.position.set(.051-.413*slide,0,-.246+.265*slide)
    chair.rotation.y=.433*slide
    cup.position.set(.306-.338*give-.137*receive,1.164-.232*give+.012*receive,.327)
    const pose={smile:.315+.664*sit,pitch:.149*sin(sit*PI)-.32*sit,yaw:.21,
      talk:.714*sin(PI*ease(t,2.881,3.899)),
      left:hold(hero,cup,[-.048,-.002,0],[-.174,.794-.14*sit,.266],receive),
      right:hold(hero,cup,[.032,-.058,.009],[.187,.784-.08*sit,.274],give)}
    hero.animate(t+.39,pose)
    if(sit>0){
      for(const {node,p,q,s} of bones){p.copy(node.position);q.copy(node.quaternion);s.copy(node.scale)}
      hero.animate(t+.39,{...pose,sit:true})
      for(const {node,p,q,s} of bones){node.position.lerp(p,1-sit);node.quaternion.slerp(q,1-sit);node.scale.lerp(s,1-sit)}
      bend(0);bend(1)
    }
    lead.animate(t+.639,{pitch:.277*sit,yaw:-.274,smile:.868,talk:.697*(1-ease(t,1.852,2.48)),
      left:hold(lead,chair,[.179,.842,-.221],[-.175,.912,.178],1-ease(t,.845,1.365)),
      right:hold(lead,cup,[.058,.017,.006],[.226,.842,.182],1-receive)})
    view(camera,aspect,[.281-.71*sit,1.412,3.117],[-.016,1.216-.123*sit,.096],37.893,1.87,.102)
  }
}

// 첫 홀 준비와 마지막 감사 인사는 실제 한 회차를 치르는 연회장에 같은 테이블을 두고 찍는다.
function reception(stage,{hero,lead,cook,elder}){
  const hall=makeHall(stage)
  const plan=schedule(stage)
  return (t,aspect,camera,beat)=>{
    const work=beat===2
    hall({t,period:work?'morning':'afternoon',mode:'film',linen:true,corners:15,chairs:[]})
    plan.visible=work
    if(work){
      place(lead,-.423,2.838,.778)
      place(hero,.414,2.893,-.77)
      const explain=ease(t,.279,1.352),answer=ease(t,1.829,3.185)
      plan.position.set(-.074+.044*explain,1.051+.073*explain,3.178)
      plan.rotation.set(-.147,-.098+.182*explain,.022)
      lead.animate(t+.25,{pitch:.213-.157*answer,smile:.69,yaw:.109+.248*answer,
        left:hold(lead,plan,[-.211,-.046,.013]),
        right:hold(lead,plan,[-.169+.071*explain,-.159,.011],[.202,.959,.262],1-answer),
        talk:.711*(1-ease(t,2.21,2.84))})
      hero.animate(t+.679,{smile:.423+.546*answer,yaw:-.085-.344*answer,
        pitch:.271+.117*sin(PI*answer)-.201*answer,
        left:hold(hero,plan,[.158,-.134,-.01]),right:hold(hero,plan,[.218,-.007,.012]),
        talk:.743*sin(PI*ease(t,2.667,3.744))})
      view(camera,aspect,[mix(-.36,.177,answer),1.503,6.728-.983*explain],[-.026,1.273,2.961],34.099,1.745,.116)
      return
    }

    const turn=ease(t,1.202,2.576)
    const first=ease(t,.03,.395)-ease(t,1.017,1.742)
    const second=ease(t,1.855,2.537)
    const thanks=sin(PI*ease(t,2.588,3.472))
    place(cook,-.805,2.877,.919)
    place(elder,-.067+.122*turn,3.011,-.825+1.669*turn)
    place(hero,.803,2.882,-.929)
    const join=(actor,side,k,other)=>{
      const hand=actor.root.worldToLocal(v(.403*side+.018*other,
        1.027+.044*sin(9*t)*k,3.293))
      return toward([-other*.215,.833,.138],hand.toArray(),k)
    }
    cook.animate(t+.467,{smile:.571+.415*first,pitch:.264*sin(PI*ease(t,.287,1.313)),
      yaw:.283,right:join(cook,-1,first,-1)})
    elder.animate(t+.208,{smile:.942,yaw:.262*(2*turn-1),
      pitch:.228*sin(PI*ease(t,.334,1.118))+.195*thanks,talk:.785*(1-ease(t,2.665,3.189)),
      left:join(elder,-1,first,1),right:join(elder,1,second,-1)})
    hero.animate(t+.745,{smile:.351+.638*second,pitch:.303*thanks,yaw:-.218,
      talk:.667*sin(PI*ease(t,2.975,3.838)),left:join(hero,1,second,1),
      right:[.237-.089*second,.812+.214*second,.154+.146*second]})
    view(camera,aspect,[-.188+.313*turn,1.372,6.159],[mix(-.34,.326,turn),1.225,2.988],32.11,1.956,.107)
  }
}

function look(actor,x,t){
  const iris=actor.head.getObjectByName('iris')
  const gaze=iris.morphTargetInfluences,lid=actor.head.getObjectByName('eyes')
  lid.morphTargetInfluences[0]=gaze[0]=mix(gaze[0],0,t)
  if(t>.75)iris.visible=true
  const weights=[(1-x)*.556,(1-x)*.444,x*.556,x*.444]
  for(let i=0;i<4;i++)gaze[i+1]=mix(gaze[i+1],weights[i],t)
}

// 삼각대의 셔터를 누르는 동안 손끝은 아래를, 손목은 소맷단을 향한다.
function pressButton(hero,amount){
  const hand=hero.handL.children[0],arm=hero.root.children.find(p=>p.name==='forearm')
  const aim=new T.Quaternion().setFromEuler(new T.Euler(0,0,-1.054))
    .premultiply(hero.root.quaternion.clone().invert())
  hand.quaternion.slerp(aim,amount)
  hand.morphTargetInfluences[1]=mix(.75,.097,amount)
  const wrist=v(0,.059,0).applyQuaternion(hand.quaternion).add(hero.handL.position)
    .sub(arm.position)
  arm.scale.y=wrist.length()/.247
  arm.quaternion.setFromUnitVectors(v(0,-1,0),wrist.normalize())
}

function finish(stage,{hero,lead,cook,wash}){
  room(stage,'photo')
  const chair=seat(stage),cloth=linen(chair)
  cloth.position.set(.003,.443,.014)
  const flower=at(chair,flowers(),-.013,.605,.04)
  flower.rotation.set(-.23,.056,-.939)
  const tripod=group(stage,.748,0,.919)
  const cameraBody=filmCamera(tripod)
  cameraBody.position.set(0,1.194,0)
  cameraBody.rotation.y=-2.721
  tripod.add(sculpt('타이머용 삼각대',({sweep,shell})=>{
    shell(ink,[[.591,.021,.021],[1.087,.021,.021],[1.117,.059,.059],[1.128,.059,.059]])
    for(let i=0;i<3;i++){
      const a=tau*i/3
      sweep(ink,[[.036*sin(a),.699,.036*cos(a)],[.321*sin(a),.012,.321*cos(a)]],.017)
    }
  }))
  box(cameraBody,ink,.026,.069,-.04,.064,.039,.025)
  box(cameraBody,'#5a878c',.026,.069,-.054,.047,.024,.005)
  box(cameraBody,'#1f3943',0,-.008,-.048,.178,.077,.007)
  const lamp=at(cameraBody,new T.Mesh(new T.SphereGeometry(.009,10,7),
    new T.MeshBasicMaterial({color:'#fe4935'})),.095,.056,-.049)
  const flash=at(stage,new T.PointLight('#fff3d5',0,6),.149,1.751,2.583)
  const team=[lead,cook,hero,wash]
  const prints=group(stage)
  return ({t,aspect,camera,beat,people,photo})=>{
    const pose=beat===6
    const chairs=beat===5||beat===7||beat===8&&!people
    const returnPrints=beat===8&&people
    chair.visible=chairs
    tripod.visible=beat===5||pose&&t<.717
    tripod.position.set(pose?0:.749,0,pose?3.029:.916)
    tripod.rotation.y=pose?-.421:0
    lamp.visible=pose&&t>.262&&t<.678
    prints.visible=returnPrints
    flash.intensity=(beat===7||pose)?3.15*sin(PI*ease(t,2.921,3.126))**2:0
    chair.position.set(beat===7?0:.031,0,beat===7?.125:-.133)
    chair.rotation.y=beat===7?-.163:.116
    flower.visible=cloth.visible=beat!==5
    if(beat===7){
      const push=ease(t,.104,2.846)
      view(camera,aspect,[mix(.593,-.134,push),1.276,2.684-.657*push],[.014,.606,.081],
        36.998,1.014,.139)
      return
    }
    if(beat===5||beat===8&&!people){
      const invite=beat===5,f=ease(t,.682,2.679),reply=ease(t,1.235,3.056)
      place(lead,-.851-.103*f,.022,.641)
      place(cook,-.279-.139*f,-.203,.412)
      place(wash,.306+.143*f,-.258,-.297)
      place(hero,1.071,.154,-.853)
      lead.animate(t+.277,{smile:.824,pitch:.147*sin(PI*f),yaw:.264,
        talk:.811*reply,left:[-.246,.809+.671*reply,.173],wave:.865*reply})
      cook.animate(t+.821,{smile:.932,pitch:.222*sin(PI*reply),yaw:.32,
        right:[.203,.853+.118*f,.184+.124*f]})
      wash.animate(t+.455,{smile:.882,yaw:.252,pitch:.189*sin(PI*reply),
        left:[-.197-.037*f,.827+.057*f,.218]})
      hero.animate(t+.628,{smile:.52+.416*reply,yaw:-.362,
        pitch:.207*reply,talk:.743*(1-ease(t,1.363,1.946)),
        left:invite?[-.224,1.217,.512]:[-.294,1.382,.218],wave:invite?0:.73})
      view(camera,aspect,[.201-.478*f,1.32,3.679-.128*f],[.074,1.049,.028],39.41,3.174,.111)
      return
    }
    if(pose&&t<.717){
      // 삼각대 뒷면의 타이머를 누른 뒤 그 렌즈의 시점으로 전환한다.
      const push=sin(PI*ease(t,.132,.485)),depart=ease(t,.372,.832)
      place(hero,.441+.382*depart,2.842-.192*depart,-1.256-.447*depart)
      hero.animate(t+.231,{smile:.822,pitch:.216,
        left:hold(hero,cameraBody,[-.154,.155-.019*push,-.013],[-.217,.917,.178],1-depart),
        right:[.173,.912,.212]})
      pressButton(hero,1-depart)
      place(lead,-.698,.016,.531)
      place(cook,-.187,.063,.436)
      place(wash,.588,.015,-.493)
      for(const actor of [lead,cook,wash])actor.animate(t+.46,{smile:.662})
      view(camera,aspect,[-.473,1.451,4.389],[.154,1.349,2.946],42.51,1.148,.086)
      return
    }
    if(pose){
      const walk=ease(t,0,2.32),step=ease(t,.064,1.66),join=ease(t,1.444,2.554)
      const cheery=ease(t,2.033,2.85)
      const time=Math.min(t,2.994)
      place(lead,-.698-.112*step,.016,.531-.349*join)
      place(cook,-.187-.084*step,.063,.436-.344*join)
      place(wash,.588+.215*step,.015,-.493+.281*join)
      place(hero,.949-.692*ease(t,.216,1.988),2.147-2.017*walk,-2.769+2.714*join)
      const sway=.364*sin(PI*step)
      lead.animate(time+.61,{smile:.695+.305*cheery,yaw:.117,
        left:[-.229-.111*cheery,.874+.623*cheery,.285],wave:cheery,walk:sway})
      cook.animate(time+.338,{smile:.581+.395*join,yaw:.227*(1-join),
        right:[.165,.749+.068*join,.151],walk:sway})
      wash.animate(time+.875,{smile:.712+.288*join,talk:.819*sin(PI*ease(t,1.081,2.866)),
        left:[-.189,.894,.204],right:[.238+.101*cheery,.875+.495*cheery,.21],walk:sway})
      hero.animate(time+.413,{smile:.69+.3*join,walk:Math.min(1,1.32*sin(PI*walk)),
        pitch:.054-.081*join,left:[-.198+.141*join,.787+.176*join,.114+.133*join],right:[.169-.143*join,.784+.172*join,.112+.114*join]})
      team.forEach((a,i)=>look(a,.598-i*.067,cheery))
      view(camera,aspect,[0,1.284,3.028],[0,aspect<.88?1.058:1.142,.02],40.193,2.913,aspect<.88?.117:.096)
      return
    }

    if(!prints.children.length){
      const map=new T.CanvasTexture(photo)
      map.colorSpace=T.SRGBColorSpace
      map.anisotropy=6
      const image=new T.MeshBasicMaterial({map})
      for(let i=0;i<4;i++){
        const p=group(prints)
        box(p,cream,0,0,0,.263,.177,.004)
        plane(p,image,0,.005,.003,.249,.141)
      }
    }
    const open=ease(t,.244,2.615),offer=ease(t,.771,2.237)
    const take=ease(t,2.189,3.485)
    const hands=ease(t,1.39,2.29)
    const [,,mine,extra]=prints.children
    mine.position.set(.226-.104*offer+.106*take,1.293-.168*open,.637-.211*open)
    extra.position.set(.226+.341*offer+.273*take,1.287-.213*open,.623-.138*open-.081*take)
    for(const [i,actor] of team.entries()){
      const side=i<2?1:-1
      place(actor,(i-1.5)*.612,i===2?.182:.014,.271*side+(i===2?.715:0)*sin(PI*ease(t,.7,3.583)))
      const p=prints.children[i]
      if(i<2)p.position.set((i-1.5)*.612+.079,1.068+.079*sin(2.6*i+open*PI),.406)
      p.rotation.set(-.03,.137*side,side*.043*cos(2*t+i))
      const left=hold(actor,p,[-.126,-.034,0])
      let right=hold(actor,p,[.128,-.041,0])
      if(i===2){
        const pass=hold(actor,extra,[.113-.22*offer,-.089,.009])
        right=toward(right,pass,ease(t,.416,.932)*(1-ease(t,2.248,2.848)))
      }
      actor.animate(t+.731*i,{
        smile:.829+.14*offer,pitch:.188*(1-offer)+.071*sin(t+i),
        yaw:i===2?.214*offer:side*.273*offer,
        left:i===3?toward([-.188,.79,.174],left,ease(t,1.997,3.065)):left,
        right:i===3?toward([.189,.91,.143],right,hands):right
      })
    }
    view(camera,aspect,[mix(.17,-.203,open),1.369,mix(1.323,3.819,open)],
      [mix(.225,0,open),mix(1.286,1.224,open),mix(.635,.02,open)],
      mix(28.86,33.771,open),mix(.493,2.983,open),.094)
  }
}

export function makeFilm(scene){
  const actors={hero:makeUsher(),server:dinerUniform(),lead:makeColleague('lead'),
    cook:makeColleague('kitchen'),wash:makeColleague('wash'),elder:makeElder()}
  for(const a of Object.values(actors)){
    scene.add(a.root)
    shadow(a.root,0,.013,.015,.779,.563)
  }
  const sets=new Map()
  let active
  function draw({t,aspect,camera,beat,people=true,picture=null}){
    const build=[restaurant,locker,reception,quietChair,reception,finish,finish,finish,finish][beat]
    if(!sets.has(build)){
      const stage=group(scene)
      sets.set(build,{stage,run:build(stage,actors)})
    }
    const current=sets.get(build)
    if(active!==current){
      if(active)active.stage.visible=false
      current.stage.visible=true
      scene.background=new T.Color('#ffe2be')
      active=current
    }
    for(const a of Object.values(actors))a.root.visible=false
    t=Math.max(0,Math.min(4,t))
    if(beat>=5)current.run({t,aspect,camera,beat,people,photo:picture})
    else current.run(t,aspect,camera,beat)
  }
  return draw
}

