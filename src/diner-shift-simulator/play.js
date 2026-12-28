import * as T from './vendor/three.module.js'
import {makeDiner} from './diner.js'
import {makeServer,makeSenior,makeCook} from './cast.js'
import {makeGuest} from './barista.js'
import {makeFather} from './father.js'
import {prop} from './props.js'
import {sculpt} from './minjae.js'
import {group,mesh,box,plane,decal,words,mat,view,ease,mix} from './kit.js'
import {chapters,edition} from './work.js'
import {timecard,cardKey} from './timecard.js'
import {route} from './walk.js'
import {makeContacts} from './contact.js'
import {grip} from './grip.js'

const {PI,sin,cos}=Math
const green='#15534b',ink='#1a3139',paper='#fff5d9',red='#b8492a',silver='#9db3b2'
const tables=[[-1.92,-1.62],[1.92,-1.62],[1.92,1.54],[-1.92,1.54]]
const top=.762,desk=.932,vec=(...p)=>new T.Vector3(...p)
const tilt=(o,x=-PI/2)=>{o.rotation.x=x;return o}
const text=(g,str,x,y,size,c=ink,max=490)=>words(g,str,x,y,size,c,max)
function plaque(parent,label,x,y,z,w,h,fill=green){
  const m=decal((g,W,H)=>{
    g.fillStyle=fill;g.beginPath();g.roundRect(0,0,W,H,12);g.fill()
    text(g,label,W/2,H*.535,H*.716,paper,W-21)
  },384,Math.round(384*h/w))
  return plane(parent,m,x,y,z,w,h)
}
function plate(){
  const o=new T.Group()
  o.add(sculpt('백자 접시',({shell})=>{
    shell(j=>[green,green,paper,paper,paper,green,green,paper,paper][j],[
      [0,0,0],[.001,.117,.117],[.009,.118,.118],[.018,.153,.153],[.038,.209,.209],
      [.045,.218,.218],[.048,.219,.219],[.048,.209,.209],[.016,0,0]],48)
  }))
  return o
}
function cloth(){
  const root=new T.Group()
  for(let i=0;i<3;i++)box(root,i===1?'#379a9a':'#79cabe',0,.016+i*.024,0,.231,.026,.169)
  for(const s of [-1,1])box(root,'#edffea',s*.093,.078,0,.012,.004,.163)
  return root
}
function stain(){
  const node=new T.Group()
  const color=new T.MeshBasicMaterial({color:'#925328',transparent:true,opacity:.69,depthWrite:false})
  tilt(mesh(node,new T.RingGeometry(.082,.096,23),color,0,.003,0))
  for(let j=0;j<8;j++){
    const a=2.4*j
    tilt(mesh(node,new T.CircleGeometry(.019+j%3*.007,9),color,.166*sin(a),.004,.143*cos(a)))
  }
  return node
}
function puddle(){
  const root=new T.Group()
  const m=new T.MeshPhongMaterial({color:'#64bce3',specular:'#fffdef',shininess:16,transparent:true,opacity:.83,depthWrite:false})
  for(let j=0;j<9;j++){
    const r=j===0?.459:j<4?.227:.074+.024*(j%2)
    const o=tilt(mesh(root,new T.CircleGeometry(r,28),m,sin(j*2.2)*j*.111,.008+j*.0004,cos(j*2.2)*j*.046))
    o.scale.set(1.22,.81,1)
  }
  for(let j=0;j<4;j++){
    const r=tilt(mesh(root,new T.RingGeometry(.129,.142,24,1,.23,2.22),mat('#e0fcff',false),
      -.324+j*.217,.02,.117*sin(3*j)))
    r.scale.y=.48
  }
  return root
}
function mop(){
  const root=new T.Group()
  box(root,'#f1f5eb',0,.028,0,.42,.055,.173)
  box(root,'#488e86',0,.062,0,.43,.037,.137)
  const handle=mesh(root,new T.CylinderGeometry(.018,.017,1.293,12),silver,0,.721,0)
  handle.name='손잡이'
  mesh(root,new T.CylinderGeometry(.024,.024,.24,12),green,0,1.243,0)
  return root
}

function steamMaterial(){
  return new T.ShaderMaterial({
    uniforms:{time:{value:0}},transparent:true,depthWrite:false,side:T.DoubleSide,
    vertexShader:'varying vec2 p;void main(){p=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`
      varying vec2 p;
      uniform float time;
      void main(){
        float y=p.y, x=6.*(p.x-.5), a=y*8.-time*2.5;
        float drift=.58*sin(a)+.265*sin(2.1*a+.7);
        float d=x-y*drift;
        float w=exp(-11.*pow(abs(d+.867),2.))+exp(-9.*pow(abs(d-.826),2.));
        w+=.83*exp(-9.*pow(abs(x+.77*y*sin(a+.5)),2.));
        gl_FragColor=vec4(1.,.975,.878,w*.73*smoothstep(0.,.14,y)*(1.-smoothstep(.26,.99,y)));
      }`
  })
}

function carry(kind,steam,service=false){
  const tray=prop('tray')
  const noodle=prop(kind==='spicy'?'spicy':'noodle')
  noodle.position.set(-.157,.015,.005)
  tray.add(noodle)
  const two=kind.startsWith('combo')
  const extra=prop(two?'dumpling'+kind.slice(5):'kimchi')
  extra.position.set(.207,.015,service?.044:-.044)
  extra.scale.setScalar(two?(kind==='combo2'?.635:.756):1.2)
  tray.add(extra)
  if(two)noodle.position.z=service?.047:-.047
  for(const side of two?[-1,1]:[1]){
    const cutlery=prop('chop')
    cutlery.name='guestUtensils'+side
    cutlery.position.set(.205*side,.017,service?-.185:.185)
    cutlery.rotation.y=PI/2
    if(two)cutlery.scale.setScalar(.879)
    tray.add(cutlery)
  }
  // 김은 쟁반을 따라 흔들리되, 손님의 국수 위에서부터 피어오른다.
  if(kind!=='spicy'){
    const vapor=plane(tray,steam,-.151,.348,.013,.403,.386)
    vapor.name='vapor'
  }
  return tray
}

// 통로로 나가기 전 쟁반을 서윤의 눈높이에서도 볼 수 있다.
// 손과 음식, 전표를 같은 부모에 묶어서 화면 방향이 바뀌어도 손이 떨어지지 않는다.
function inHand(kind,steam){
  const tray=carry(kind,steam,true)
  for(const s of [-1,1]){
    const hand=grip('tray')
    hand.position.set(s*.439,.034,.143)
    hand.scale.x=s
    tray.add(hand)
    // 엄지가 테두리 안쪽 옻칠 면을 누르는 자리.
    const press=new T.Object3D()
    press.position.set(s*.425,.0142,.148)
    press.userData.contact=[.045,.052,0,.2,.5]
    tray.add(press)
  }
  const slip=decal((g,w,h)=>{
    g.fillStyle='#fffbe8';g.fillRect(0,0,w,h)
    g.strokeStyle='#b96135';g.lineWidth=11;g.strokeRect(7,7,w-14,h-14)
    text(g,kind.startsWith('combo')?(kind==='combo'?'2인분':'만두 '+kind.slice(5)+'개'):'한 상',w/2,h*.555,h*.71,green,w*.87)
  },256,128)
  const ticket=plane(tray,slip,.218,.137,-.204,.308,.15)
  ticket.rotation.x=-.236
  box(tray,'#dc743a',.218,.081,-.219,.136,.081,.036)
  return tray
}
function floorSlip(no,water){
  const o=new T.Group()
  const ink=water?'#255579':green
  const print=decal((g,w,h)=>{
    g.fillStyle='#fff8df';g.fillRect(0,0,w,h)
    g.lineWidth=10;g.strokeStyle='#d7a261';g.strokeRect(12,12,w-24,h-24)
    g.fillStyle=ink;g.beginPath();g.roundRect(37,39,259,282,28);g.fill()
    text(g,water?'호출':no+'번',166,190,136,'#fff8df',224)
    text(g,water?'물 보충':'빈자리',502,136,110,ink,322)
    text(g,water?'동료에게 인계':'의자 확인',502,253,74,'#99472c',302)
    g.strokeStyle='#c29667';g.lineWidth=4;g.setLineDash([15,10]);g.beginPath()
    g.moveTo(335,197);g.lineTo(669,197);g.stroke()
  },730,360)
  box(o,'#69412a',0,0,0,.897,.46,.044)
  box(o,'#bb7943',0,0,.025,.876,.441,.013)
  plane(o,print,0,0,.036,.845,.413)
  box(o,'#695041',0,.208,.057,.222,.058,.022)
  box(o,'#dab480',0,.215,.071,.192,.058,.014)
  box(o,ink,0,.212,.08,.138,.016,.015)
  const hand=grip('tray')
  hand.position.set(.395,-.078,.054);hand.rotation.x=1.325;hand.scale.setScalar(1.921)
  o.add(hand)
  return o
}

function foreground(tray,camera,aspect,key,reach,drag,t){
  const meal=key==='deliver'||key==='pass'
  const width=Math.min(key==='pass'?.577:meal?.419:.436,(key==='pass'?.53:.438)/aspect)
  const x=(key==='pass'?.5:meal?.553:.483)+(drag?Math.max(-.11,Math.min(.11,(drag.u-.53)*.225)):0)
  const y=(key==='pass'?.82:meal?.879:.861)+.267*reach-(drag?.036:0)
  const p=vec(2*x-1,1-2*y,.94).unproject(camera)
  const scale=vec(2*x-1+2*width,1-2*y,.94).unproject(camera).distanceTo(p)
  tray.position.copy(p)
  tray.quaternion.copy(camera.quaternion)
  tray.rotateX((meal?.691:-.195)+.009*sin(t*3.01))
  tray.rotateZ((meal?-.032:.049)+(drag?.047:0))
  tray.scale.setScalar(scale)
  return {id:key,x:p.x,y:p.y,z:p.z,reach:[width*.512,width*aspect*.273]}
}

// 포장대 안에서 현관을 바라볼 때만 유리문과 빗물 맺힌 길 건너편이 보인다.
function entry(raining=true){
  const o=new T.Group()
  const outside=decal((g,w,h)=>{
    const sky=g.createLinearGradient(0,0,0,h)
    sky.addColorStop(0,'#648899');sky.addColorStop(1,'#e4d9bd')
    g.fillStyle=sky;g.fillRect(0,0,w,h)
    for(let j=0;j<8;j++){
      const x=j*139-14,y=27+85*(1+sin(j*4))
      g.fillStyle=j%2?'#8297a3':'#78919b'
      g.fillRect(x,y,123,h-y)
      for(let col=0;col<3;col++)for(let row=0;row<4;row++){
        g.fillStyle=(row+col)%3?'#9aaab1':'#ffda8f'
        g.fillRect(x+13+col*36,y+18+row*37,22,24)
      }
    }
    g.fillStyle='#616e78';g.fillRect(0,h-83,w,83)
    for(let i=0;i<12;i++){
      g.fillStyle='#ebeada'
      g.fillRect(i*85+23,h-59,43,38)
    }
  },1024,448)
  plane(o,outside,0,1.742,.294,10.568,4.518).rotation.y=PI
  for(const x of [-3.587,-1.241,0,1.241,3.587]){
    box(o,green,x,1.605,0,.101,3.21,.147)
  }
  for(const y of [.11,.96,2.715,3.079])box(o,green,0,y,0,8.696,.081,.135)
  for(const s of [-1,1]){
    box(o,'#be884e',s*.139,1.307,-.141,.05,.512,.058)
    box(o,'#c88049',s*2.624,.46,-.059,2.564,.889,.12)
  }
  if(!raining)return o
  const glass=new T.MeshBasicMaterial({transparent:true,opacity:.52,depthWrite:false,color:'#d0f8fe',side:T.DoubleSide})
  const drops=new T.InstancedMesh(new T.PlaneGeometry(),glass,103)
  o.add(drops)
  const tmp=new T.Object3D()
  o.userData.rain=t=>{
    for(let i=0;i<drops.count;i++){
      tmp.position.set(sin(i*6.121)*3.24,2.762-(i*1.23+t*1.275)%2.5,.106)
      tmp.rotation.z=.173
      tmp.scale.set(.012,.113+.042*sin(38*i),1)
      tmp.updateMatrix();drops.setMatrixAt(i,tmp.matrix)
    }
    drops.instanceMatrix.needsUpdate=true
  }
  return o
}

function creditCard(color){
  // 지갑에서 꺼낸 카드의 칩과 끝선을 모서리가 둥근 한 조각에 고정한다.
  return sculpt('손님의 결제 카드',({grid,panel,sweep})=>{
    const point=(u,v,y)=>{
      const a=2*u-1,b=2*v-1,h=Math.max(0,Math.abs(a)-.86)/.14
      return vec(.121*a,y,(.076-.014*h*h)*b)
    }
    grid(24,6,(u,v)=>[point(u,v,0),new T.Color(color).lerp(new T.Color('#d6d8c5'),.02+.102*u)])
    for(const s of [-1,1])grid(24,1,(u,v)=>[point(u,s>0?1:0,-.004*v),ink])
    panel('#ecc16a',[[-.085,.002,-.036],[-.042,.002,-.036],[-.042,.002,-.005],[-.085,.002,-.005]])
    for(const u of [-.078,-.057])sweep('#91611d',[[u,.0024,-.036],[u,.0024,-.005]],.0012,.0011,[0,1,0],false,1,4)
    for(let i=0;i<4;i++){
      const x=-.087+.048*i
      panel('#eee5cd',[[x,.002,.032],[x+.037,.002,.032],[x+.037,.002,.04],[x,.002,.04]])
    }
    for(const r of [.014,.024,.034])sweep('#e2f1e7',[[.073+r*.71,.002,-.031-r*.46],[.073+r,.002,-.031],[.073+r*.71,.002,-.031+r*.46]],.0014,.001,[0,1,0],false,6,5)
  })
}

// 포스 아래 접촉식 단말기와 금전 서랍. 결제가 끝나면 전표를 같은 창구로 건넨다.
const padX=index=>(1-index)*.564
// 카드는 계산대 위에 든다. 금액 위에서 손을 놓으면 그 자리에서 판독기로 옮긴다.
function heldCard(camera,point,menu){
  const index=menu.findIndex(q=>q.id===point.dest)
  if(index>=0)return vec(padX(index),desk+.204,-4.425)
  const ray=vec(point.u*2-1,1-point.v*2,.52).unproject(camera).sub(camera.position).normalize()
  const depth=(-4.277-camera.position.z)/ray.z
  const height=ray.y<0?(desk+.173-camera.position.y)/ray.y:Infinity
  return ray.multiplyScalar(Math.min(depth,height)).add(camera.position)
}
function registerDeck(){
  const root=new T.Group()
  box(root,'#173737',0,.016,0,.391,.031,.192)
  box(root,'#1b3332',0,.042,.096,.367,.083,.047)
  box(root,'#081311',0,.077,.073,.327,.013,.008)
  box(root,'#477571',0,.036,0,.371,.013,.171)
  box(root,'#163237',0,.045,0,.334,.009,.137)
  root.userData.light=box(root,mat('#e3a44c',false),0,.051,-.076,.19,.006,.012)
  for(const side of [-1,1]){
    box(root,'#e7be71',.154*side,.052,0,.008,.004,.093)
    box(root,'#0e2f31',.441*side,-.278,-.343,.873,.245,.045)
    box(root,'#2a5851',.441*side,-.252,-.374,.858,.214,.028)
    box(root,'#214c45',.441*side,-.264,-.392,.813,.17,.019)
    box(root,'#173832',.441*side,-.249,-.405,.294,.045,.037)
    box(root,'#b87732',.441*side,-.247,-.427,.272,.026,.015)
    box(root,'#f7c977',.441*side,-.237,-.432,.269,.009,.008)
  }
  box(root,'#a45e2d',0,-.115,-.357,2.292,.041,.072)
  box(root,'#cd9656',0,-.094,-.384,2.291,.018,.024)
  return root
}

// 영수증은 좁은 종이에 승인 순서와 실제 금액을 두 줄로 인쇄한다.
function approvalSlip(index,amount){
  const slip=new T.Group()
  const paperColor='#fff8e7'
  const shade=index?'#783f41':'#15534b'
  const face=decal((g,w,h)=>{
    g.fillStyle=paperColor;g.fillRect(0,0,w,h)
    g.fillStyle=shade;g.fillRect(0,0,w,129)
    text(g,(index+1)+'차 승인',w/2,69,85,paperColor,443)
    text(g,amount.toLocaleString('ko-KR')+'원',w/2,227,119,ink,476)
    g.fillStyle=shade
    for(let i=0;i<26;i++)g.fillRect(28+i*18,318,11,4)
  },512,362)
  box(slip,paperColor,0,.003,0,.421,.007,.297)
  tilt(plane(slip,face,0,.007,0,.42,.296))
  slip.userData.print=feed=>{
    face.map.repeat.y=feed
    face.map.offset.y=1-feed
  }
  return slip
}

// 의자 아래에 손을 내릴 때 서윤의 무릎을 굽힌다. 엉덩이가 올라가도 신발은 바닥에 둔다.
function bendLegs(person,drop,pass,side){
  const hip=person.root.getObjectByName('body').position.y
  const down=vec(0,-1,0),joint=vec()
  for(const part of person.root.children){
    const shoe=part.name==='sneaker',thigh=part.name==='upper leg'
    if(!shoe&&!thigh&&part.name!=='lower leg')continue
    const s=Math.sign(part.position.x)
    const step=s*side<0?ease(pass,0,.5):ease(pass,.5,1)
    const lift=.048*sin(PI*step),stride=step-pass
    const ankle=.097+drop+lift,half=(hip-ankle)*.5
    const dx=-.34*stride*side,dz=.283*stride
    if(shoe){part.position.set(s*.096+dx,drop+lift,dz);continue}
    const bend=Math.sqrt(Math.max(.001,.385**2-half**2-(dx*dx+dz*dz)*.25))
    const knee=vec(s*.117+dx*.5,hip-half,bend+dz*.5)
    if(thigh)joint.subVectors(knee,part.position)
    else{
      part.position.copy(knee)
      joint.set(s*.096+dx,ankle,dz).sub(knee)
    }
    part.scale.y=joint.length()/(thigh?.392:.36)
    part.quaternion.setFromUnitVectors(down,joint.normalize())
  }
  person.root.position.y=-drop
}

function markedBag(number,label){
  const bag=prop('bag')
  const tag=decal((g,w,h)=>{
    g.fillStyle=paper;g.fillRect(0,0,w,h)
    g.fillStyle=label==='방문'?green:red;g.fillRect(0,0,w,153)
    text(g,String(number),w/2,84,139,'#fff8e1')
    text(g,label,w/2,192,59)
  },290,230)
  plane(bag,tag,0,.341,.131,.228,.181)
  return bag
}
function custodyForm(){
  const board=new T.Group()
  box(board,green,0,.012,0,.958,.024,.693)
  for(const side of [-1,1]){
    box(board,'#2d7462',.466*side,.027,0,.014,.005,.659)
    box(board,'#ffd07d',0,.027,.335*side,.916,.004,.006)
  }
  const sheet=decal((g,w,h)=>{
    g.fillStyle=paper;g.fillRect(0,0,w,h)
    g.fillStyle=green;g.fillRect(0,0,w,165)
    text(g,'분실물 인계표',w*.364,92,83,paper,614)
    g.fillStyle='#fbd896'
    for(let i=0;i<3;i++)g.fillRect(779+47*i,70,29,34)
    text(g,'갈색 손가방',w*.196,252,53,green,281)
    text(g,'담당 은정',w*.493,252,53,ink,235)
    g.fillStyle='#dfc896';g.fillRect(348,215,4,64)
    g.lineWidth=5;g.strokeStyle='#c49e5d'
    g.beginPath();g.moveTo(50,310);g.lineTo(w-50,310);g.stroke()
    text(g,'식탁 번호',w*.31,415,74,ink,453)
    g.fillStyle='#f7e3b8';g.fillRect(579,333,131,156)
    g.strokeRect(579,333,131,156)
    g.fillStyle=green
    for(let i=0;i<41;i++)g.fillRect(57+i*10,553,3+(i%3)*2,43)
    text(g,'보관용',w*.597,577,46,green,163)
  },1000,641)
  for(const [z,y] of [[.018,.027],[.011,.031],[.005,.035]])box(board,'#f3dfbe',0,y,z,.872,.005,.585)
  tilt(plane(board,sheet,0,.039,0,.87,.581))
  box(board,'#b47c3c',0,.046,-.306,.279,.019,.069)
  box(board,'#dfb460',0,.061,-.295,.258,.018,.037)
  box(board,ink,0,.062,-.356,.145,.024,.064)
  return board
}
const writingPath=n=>[
  [],
  [[-.026,-.026],[0,-.057],[0,.054]],
  [[-.035,-.034],[-.013,-.055],[.015,-.052],[.03,-.028],[.019,-.004],[-.028,.044],[-.033,.051],[.034,.051]],
  [[-.033,-.044],[.003,-.055],[.029,-.04],[.023,-.015],[.002,-.003],[.025,.008],[.031,.035],[.007,.053],[-.033,.044]],
  [[.016,.054],[.016,-.056],[-.031,.013],[.034,.013]]
][n].map(([x,z])=>vec(x,0,z))
function sampleLabel(count){
  const plate=new T.Group()
  box(plate,paper,0,.007,0,.348,.014,.142)
  const foot=box(plate,green,0,-.039,-.019,.318,.044,.086)
  foot.rotation.x=-.486
  const face=decal((g,w,h)=>{
    g.fillStyle=green;g.fillRect(0,0,w,h)
    g.strokeStyle='#fbd681';g.lineWidth=8;g.strokeRect(8,8,w-16,h-16)
    text(g,count?count+'개':'두 분',w/2,h*.537,h*.831,paper,w*.893)
  },420,168)
  tilt(plane(plate,face,0,.015,0,.345,.142))
  return plate
}
function seal(){
  const root=new T.Group()
  const ink=decal((g,w,h)=>{
    g.strokeStyle='#a72b20';g.lineWidth=16;g.beginPath();g.arc(w/2,h/2,w*.43,0,2*PI);g.stroke()
    text(g,'확인',w/2,h*.518,h*.292,'#a72b20',w*.724)
  },192,192)
  tilt(plane(root,ink,0,0,0,.124,.124))
  return root
}
function noteCard(title,sub,color=green,large=false){
  const root=new T.Group()
  box(root,paper,0,.003,0,.421,.007,.298)
  const face=decal((g,w,h)=>{
    g.fillStyle=paper;g.fillRect(0,0,w,h)
    g.fillStyle=color;g.fillRect(0,0,w,131)
    text(g,title,w/2,73,76,paper,443)
    text(g,sub,w/2,228,large?101:61,color,large?472:431)
    for(let i=0;i<32;i++)g.fillRect(65+i*12,302,2+(i%3)*2,31)
  },512,362)
  tilt(plane(root,face,0,.007,0,.419,.295))
  return root
}

// 기존 식당의 의자 한 개를 구성하는 조각들을 저장해, 인계할 때와 마무리할 때 다시 원위치한다.
function chairs(scene){
  const parts=tables.map(()=>[])
  const m=new T.Matrix4(),v=vec()
  scene.traverse(o=>{
    if(!o.isInstancedMesh)return
    for(let i=0;i<o.count;i++){
      o.getMatrixAt(i,m)
      v.setFromMatrixPosition(m)
      if(v.y>.88||v.y<.009)continue
      tables.forEach(([x,z],j)=>{
        if(Math.abs(v.x-(x-Math.sign(x)*.43))<.267&&Math.abs(v.z-z-.856)<.263)parts[j].push([o,i,m.clone()])
      })
    }
  })
  let was=-1,last=0
  return (id,p)=>{
    if(was===id&&p===last)return
    for(const index of new Set([was,id])){
      if(index<0)continue
      const k=index===id?p:0
      for(const [obj,i,base] of parts[index]){
        m.copy(base)
        m.elements[14]+=.396*k
        m.elements[12]-=.105*k*Math.sign(tables[index][0])
        obj.setMatrixAt(i,m)
        obj.instanceMatrix.needsUpdate=true
      }
    }
    was=id;last=p
  }
}

// 한 대의 가상 포스에서 같은 금액, 다른 주문과 분할 승인 후의 잔액을 각각 보여 준다.
function terminal(a){
  const root=new T.Group(),monitor=group(root,0,.401,-.158)
  box(root,ink,0,.026,-.193,.81,.052,.391)
  box(root,silver,0,.196,-.199,.17,.358,.112)
  monitor.rotation.x=-.416
  box(monitor,ink,0,0,0,1.394,.722,.078)
  if(a.id==='pay'){
    box(monitor,'#c6985f',0,-.346,.042,.867,.009,.005)
    for(const s of [-1,1])box(monitor,'#366057',s*.679,0,.042,.013,.66,.008)
    for(let j=0;j<5;j++)box(monitor,'#718281',.473+.031*j,-.344,.042,.012,.014,.004)
  }
  const mat=decal(()=>{},896,432)
  plane(monitor,mat,0,0,.041,1.329,.657)
  const g=mat.map.image.getContext('2d')
  let previous=''
  root.userData.display=(l,r,processing=0,preview=0)=>{
    const check=a.id==='check',n=l+r,key=l+'-'+r+'-'+processing+'-'+preview
    if(previous===key)return
    previous=key
    g.fillStyle='#fff4dc';g.fillRect(0,0,896,432)
    g.fillStyle=green;g.fillRect(0,0,896,92)
    const header=n===2?'결제 완료':n?'두 번째 손님':'첫 손님'
    text(g,check?'식탁별 주문 대조':header,448,51,check?55:64,paper,808)
    if(check){
      for(const [j,yes] of [l,r].entries()){
        const x=j?667:227
        g.fillStyle=yes?'#dbf1e3':'#ffe0c0'
        g.fillRect(x-201,116,402,282)
        text(g,a.bills[j]+'번 식탁',x,171,59,green)
        text(g,a.foodAt[yes?j:1-j],x,263,63,yes?green:red)
        text(g,'4,000원',x,346,48)
      }
    }else{
      const won=n=>n.toLocaleString('ko-KR')+'원'
      const first=a.shares?.[0]??a.total/2
      const paid=n===2?a.total:n?first:0
      if(processing){
        text(g,'이번 승인　'+won(n?a.total-first:first),448,156,69,ink,829)
        text(g,'승인 전 잔액　'+won(a.total-paid),448,244,69,green,831)
      }else if(!n){
        text(g,a.soup+'　'+won(a.price)+' × 2',448,156,69,ink,829)
        text(g,'만두　4,000원 × '+a.portions,448,244,69,green,831)
      }else{
        text(g,'1차 승인　'+won(first),448,156,69,ink,829)
        text(g,n===2?'2차 승인　'+won(a.total-first):'총액　'+won(a.total),448,244,69,green,831)
      }
      g.fillStyle='#143b3d';g.fillRect(19,298,858,115)
      const state=processing===1?'카드 승인 중':processing===2?'카드 반환 중':processing===3?'전표 발급 중':'남은 금액　'+won(a.total-paid)
      text(g,preview?'선택　'+won(preview):state,448,361,71,preview?'#aef5e2':'#ffdb89',820)
    }
    mat.map.needsUpdate=true
  }
  return root
}

// 미리 보이는 점선과 실제 자동 이동에 같은 통로 경로를 사용한다.
function floorRoute(){
  const mat=new T.MeshBasicMaterial({color:'#127466'})
  const dots=new T.InstancedMesh(new T.CircleGeometry(1,12).rotateX(-PI/2),mat,36)
  const point=new T.Matrix4()
  dots.frustumCulled=false
  dots.userData.draw=(pos,no,t,lane)=>{
    const path=route(pos,no,lane)
    let count=0
    for(const leg of path.legs){
      const {from,point:to,start,end}=leg
      for(let i=0;i<Math.ceil((end-start)/.231)&&count<36;i++){
        const q=(i+.54)/Math.ceil((end-start)/.231)
        const r=.057+.017*sin(7*t-count*1.187)
        point.makeScale(r,1,r).setPosition(mix(from.x,to.x,q),.029,mix(from.z,to.z,q))
        dots.setMatrixAt(count++,point)
      }
    }
    dots.count=count;dots.instanceMatrix.needsUpdate=true
  }
  return dots
}

function cart(){
  const frame=new T.Group()
  frame.add(sculpt('수거 카트 · 고무 바퀴와 손잡이',({sweep,oval,panel})=>{
    for(const sx of [-1,1])for(const sz of [-1,1]){
      const x=sx*.286,z=sz*.187
      oval('#36444a',x,.074,z,.036,.073,.073,0,12,8)
      oval('#d2d5cb',x+sx*.028,.074,z,.017,.032,.032,0,8,5)
      sweep('#b9ccc8',[[x,.118,z],[x,.854,z]],.022,.022,[0,0,1],false,1,8)
    }
    for(const s of [-1,1]){
      sweep('#d2d8cd',[[-.285,.816,s*.186],[-.285,.89,s*.186],[.285,.89,s*.186],[.285,.816,s*.186]],.024,.024,[0,0,1],false,9,8)
      panel('#28665c',[[-.279,.299,.186],[-.279,.741,.186],[.279,.741,.186],[.279,.299,.186]])
    }
  }))
  for(const h of [.18,.768]){
    box(frame,'#40585b',0,h,0,.677,.066,.46)
    box(frame,'#d5e2d7',0,h+.032,0,.635,.026,.423)
  }
  for(let i=0;i<4;i++){
    const pile=plate()
    pile.position.set(-.09,.814+i*.022,0)
    pile.scale.setScalar(.647)
    frame.add(pile)
  }
  const flask=prop('bottle');flask.position.set(.168,.812,.007);frame.add(flask)
  plaque(frame,'식기 수거',0,.533,.196,.514,.159)
  const handle=box(frame,'#e7872f',0,.907,.187,.374,.065,.057)
  handle.castShadow=false
  return frame
}

export function makePlay(scene){
  const room=makeDiner(scene),pull=chairs(scene)
  const objects=new Map(),cast=new Map(),steam=steamMaterial()
  const contacts=makeContacts(scene,(u,y,v)=>{
    if(v>-4.68&&v<-3.72&&y>desk-.06)return desk
    if(y>top-.06)for(const [x,z] of tables){
      if(Math.abs(u-x)<.8&&Math.abs(v-z)<.52)return top
    }
    return 0
  })
  const shade=new T.Box3()
  const cover=(x0,x1,y1,z0,z1)=>{
    shade.min.set(Math.max(-4.3,x0),0,z0)
    shade.max.set(Math.min(4.3,x1),y1,z1)
    return shade
  }
  function object(name,make,x,y,z,scale=1,yaw=0){
    if(!objects.has(name)){
      const o=make()
      scene.add(o);objects.set(name,o)
    }
    const o=objects.get(name)
    o.visible=true
    o.position.set(x,y,z)
    o.rotation.set(0,yaw,0)
    o.scale.setScalar(scale)
    return o
  }
  function food(key,kind,...args){return object(key+'-'+kind,()=>prop(kind),...args)}
  function card(key,title,sub,x,y,z,scale,ink=green){
    return object(key+title+sub,()=>noteCard(title,sub,ink),x,y,z,scale)
  }
  function actor(name,x,z,yaw,t,pose={}){
    if(!cast.has(name)){
      const who=name==='server'?makeServer():name==='dad'?makeFather():name==='senior'?makeSenior():name==='cook'?makeCook():makeGuest(name)
      // 피부에 밀착된 눈동자·표정은 얼굴과 별도의 그림자를 그릴 필요가 없다.
      who.root.traverse(node=>{if(['eyes','iris','smile','brows'].includes(node.name))node.castShadow=false})
      cast.set(name,who);scene.add(who.root)
    }
    const person=cast.get(name)
    person.root.visible=true
    person.root.scale.setScalar(1)
    person.root.position.set(x,0,z)
    person.root.rotation.y=yaw
    person.animate(t,pose)
    return person
  }
  return ({t,age,aspect,camera,screen,g,a,move,drag,selected,reduced,actorPos,inspect=false,survey=0})=>{
    const time=reduced?1.53:t,elapsed=reduced?2:age
    const info=chapters[(g?.day||0)%chapters.length]
    const id=screen==='work'?a.id:screen
    const done=k=>g?.done.some(e=>e.id===k)
    const f=k=>move?.id===k?ease(move.f):done(k)?1:0
    const settled=!!a&&a.items.every(it=>done(it.id))
    const timed=1-ease(elapsed,1.7,3.7)
    const drops=id==='rain'||id==='water'||id==='parcel'
    const size=aspect<1.08,front=screen==='title'
    const here=(a?.table||1)-1
    const [x,z]=tables[here]
    const side=Math.sign(x)
    const spots=[],sources=[],zones=[]
    let hero
    const aim=(eye,target,degrees,span,shift=0,dx=0)=>view(camera,aspect,eye,target,degrees,span,shift,dx)
    const spot=(id,x,y,z,mark='')=>spots.push({id,x,y,z,mark})
    const motion=(o,key)=>{
      const payment=key==='payA'||key==='payB'
      if(move?.drop&&move.id===key){
        const pos=o.position.clone().project(camera)
        pos.set(move.drop.u*2-1,1-move.drop.v*2,pos.z).unproject(camera)
        o.position.lerp(pos,1-ease(move.f,0,.76))
      }
      if(move||done(key))return o
      if(a?.items.some(q=>q.id===key&&q.to)){
        const {x,y,z}=o.position
        const lift=id==='cover'?.012:id==='parcel'?.174:key==='waterDone'?.075:payment?.017:.06
        sources.push({id:key,x,y:y+lift,z})
      }
      if(drag?.id===key&&!payment){
        const origin=o.position.clone().project(camera)
        o.position.set(drag.u*2-1,1-drag.v*2,origin.z).unproject(camera)
        o.rotation.z=-.07
      }else if(selected===key&&!payment){
        o.position.y+=(id==='check'?.033:.062)+.012*sin(time*4.3)
        o.scale.multiplyScalar(1.044)
      }
      return o
    }
    const sit=(guest,n,offset,options={})=>{
      const [u,v]=tables[n]
      const contact=offset<0?.068:-.068
      const rest=guest==='dad'?{left:[-.141,.813,.503],right:[.176,.935,.318],relax:[.91,.27],turn:[1.23,.14]}:
        guest===2?{left:[-.15,.804,.583],right:[.191,.675,.249],relax:[.84,.31],turn:[1.16,.237]}:
        guest===4?{left:[-.164,.785,.431],right:[.129,.855,.535],relax:[.93,.81],turn:[1.31,.87]}:
        guest===5?{left:[-.047,.833,.49],right:[.067,.794,.443],relax:[.216,.641],turn:[.38,1.18]}:
        {left:[-.149+.05*sin(n),.814,.457],right:[.124,.724+.076*(n%2),.252],relax:[.726,.15],turn:[1.146,.068]}
      return actor(guest,u+offset*.43,v-.856,-offset*.17,time+.4*n+.2*offset,{
        sit:true,smile:settled?.97:.63,yaw:contact+.023*sin(time+n),pitch:.061+.023*sin(time),
        ...rest,...options})
    }
    const server=(u,v,yaw,pose)=>{
      const person=actor('server',u,v,yaw,time,pose)
      hero={x:u,y:1.19,z:v}
      return person
    }
    const holders=(height,width,depth,letGo=0)=>{
      const grip=s=>[s*mix(width,.249,letGo),mix(height,.736,letGo),mix(depth,.097,letGo)]
      return {left:grip(-1),right:grip(1)}
    }
    for(const obj of objects.values())obj.visible=false
    for(const who of cast.values())who.root.visible=false
    const mode=front?'title':screen!=='work'?'film':a.mode==='floor'?'floor':a.mode==='table'?'table':'service'
    const occupied=tables.map((_,i)=>id!=='scan'||i!==here)
    const served=!!a?.walk&&f('deliver')>0
    let area=null
    if(front||screen==='brief'||screen==='report')area=cover(-4.3,4.3,2.1,-6.1,1.3)
    else if(a?.lane&&!done('pass'))area=cover(-3,3,2.7,-4.7,.1)
    else if(id==='check'||id==='pay'||id==='ticket'||id==='cover')area=cover(-3,3,2.6,-6.2,-2.5)
    else if(served&&inspect)area=cover(x-3.4,x+3.4,2,z-1,4.2)
    else if(served||settled&&(id==='scan'||id==='water')||
      id==='bag'||id==='size'||id==='closing'||id==='complaint')area=cover(x-4,x+4,2,-4.7,z+1.5)
    else if(a?.walk||id==='scan'||id==='water')area=cover(-4.3,4.3,2.2,-4.7,3.6)
    room({t:time,period:front?'morning':info.period,weather:drops||info.rain?'rain':'clear',mode,occupied,
      ready:!!a?.walk||id==='ticket',shade:area})
    steam.uniforms.time.value=time
    pull(here,id==='scan'?f('chair'):id==='bag'?1-f('purse'):0)

    if(front){
      const welcome=ease(elapsed,.15,1.1),bob=.006*sin(time*2.45)
      const q=-.277+.071*welcome+.021*sin(time*.84)
      const y=1.044+bob+.038*welcome,dist=.369+.069*welcome
      const dish=object('welcome',()=>carry('combo',steam),sin(q)*dist,y,cos(q)*dist,.891,q)
      dish.rotation.x=.024
      dish.getObjectByName('vapor').rotation.y=-q
      server(0,0,q,{...holders(y+.012,.392,dist),
        smile:.94,pitch:.034+.187*(1-welcome),yaw:.228+.061*sin(time*.69)})
      const pass=.5+.5*sin(time*1.39)
      actor('cook',1.198,-4.963,-.24,time+.31,{smile:.51,pitch:.204+.099*pass,
        left:[-.196,1.068,.417],right:[.038+.138*pass,1.179+.051*pass,.473]})
      food('kitchen','noodle',1.098,.939,-4.39)
      object('kitchenMist',()=>plane(scene,steam,0,0,0,1,1),1.098,1.301,-4.389,.387)
      if(size)aim([.034,1.768,2.356],[-.048,1.322,-.041],41.6,1.369,.031)
      else aim([.064+.038*sin(time*.3),1.785,2.348],[0,1.283,-.051],36.2,2.837,.005,-.187)
    }else if(screen==='brief'||screen==='report'){
      const after=screen==='report',father=g?.day===1&&!after
      const nod=sin(ease(elapsed,.2,1.91)*PI)
      if(after){
        // 전표 양끝에 손을 고정한 채 둘이 함께 들어 올린다.
        const lift=ease(elapsed,.09,.88),height=.927+.156*lift+.004*sin(2.5*time)
        const wave=ease(elapsed,.49,1.06)
        const team=card('shift','오늘의 한 상','업무 '+g.jobs.length+'건 완료',0,height,.147,1.05)
        team.rotation.x=1.447
        server(.4,-.207,-.204,{smile:.94,talk:.66*timed,pitch:.182*nod,yaw:.158,
          left:[-.104,height-.023,.384]})
        actor('senior',-.4,-.207,.204,time+.531,{smile:.925,yaw:-.149,pitch:.084*nod,
          right:[.104,height-.023,.384],wave,left:[-.323-.048*wave,.84+.561*wave,.161+.126*wave]})
        aim([.056-.091*ease(elapsed,0,6),1.476,2.207],[0,1.252,-.123],35.6,1.827,.027)
      }else{
        server(.402,-.206,-.647,{smile:.872,pitch:.132*nod,yaw:.081,right:[.227,.93+.114*nod,.211]})
        actor(father?2:'senior',-.397,-.223,.647,time+.531,{smile:.893,talk:.711*timed,yaw:-.199,
          left:[-.245,1.012+.179*nod,.241],pitch:.042*nod})
        aim([.134-.211*ease(elapsed,0,6),1.517,2.319],[0,1.235,-.207],36,1.632,.037)
      }
    }else if(a.lane&&!done('pass')){
      // 출식대 앞에서는 손과 쟁반만 보인다. 통로를 고른 다음 홀 전체로 시점을 옮긴다.
      const handoff=f('pass')
      const kind=id==='lunch'?'combo'+(a.portion||''):a.food
      aim([0,2.594,-.157],[0,.436,-2.43],39,3.147)
      object('collection',cart,a.lane.cartSide*.411,0,a.lane.at,1)
      for(const s of [-1,1]){
        const marker=object('lane'+s,()=>{
          const o=new T.Group()
          box(o,'#f0c273',0,.019,0,.635,.016,.385)
          box(o,green,0,.032,0,.589,.012,.342)
          for(const a of [-1,1])box(o,paper,a*.093,.045,0,.245,.009,.05).rotation.y=a*.584
          return o
        },s*.714,0,-2.143)
        marker.rotation.y=0
        // 카트 앞 간판과 쟁반 손잡이 사이, 바닥 화살표의 바깥쪽에 놓는다.
        spot(s===-1?'laneL':'laneR',s*.964,.135,-2.206)
      }
      const viewTray=object('trayView'+kind+a.table,()=>inHand(kind,steam),0,0,0)
      sources.push(foreground(viewTray,camera,aspect,'pass',handoff,drag,time))
    }else if(a.walk||id==='scan'||id==='water'){
      const serve=f('deliver'),close=a.walk&&serve>0
      // 통로는 위에서 한눈에, 도착 뒤에는 국수 그릇과 손님의 표정이 함께 보이는 각도에서.
      if(survey&&!settled){
        const [u,v]=tables[survey-1]
        aim([u-Math.sign(u)*.113,1.817,v+2.059],[u,1.072,v-.214],36,2.146)
      }else if(close&&inspect){
        object('frontWindow',()=>entry(false),0,0,4.231)
        aim([x+.044,1.668,z-.773],[x,.776,z-.013],39.5,1.692)
      }else if(close){
        const end=settled?ease(elapsed,0,.76):0
        aim([x-side*(.62-.21*end),1.981+.164*end,z+1.957-.431*end],
          [x-side*(.293-.196*end),1.105-.07*end,z-.182],35,2.09-.404*end)
      }else if(settled&&id==='scan'){
        aim([x-side*1.781,1.261,z+1.307],[x-side*.387,.382,z+.793],37,1.818)
      }else if(settled&&id==='water'){
        aim([x-side*.67,1.794,z+2.317],[x-side*.39,1.089,z-.075],35,2.191)
      }else if(a.walk){
        aim([0,7.047,4.511],[0,.59,-.08],43.5,6.735,.009)
        if(a.lane)object('collection',cart,a.lane.cartSide*.411,0,a.lane.at)
      }else aim([0,7.074,4.617],[0,.247,-.165],45,7.195,.026)
      // 손님은 쟁반이 탁자에 닿은 뒤에야 물컵을 집는다.
      const greeting=close&&settled&&!inspect&&!reduced?ease(elapsed,.29,1.17):0
      const drink=greeting*(1-ease(elapsed,2.26,3.29))
      const thank=sin(PI*ease(elapsed,.21,1.18))
      const handSide=id==='last'&&here%2?1:-1
      const lift=[handSide*mix(.208,.036,drink),mix(.817,1.076,drink),mix(.543,.218,drink)]
      const palm=vec(x+handSide*.555,top+.055,z-.284)
      tables.forEach(([u,v],i)=>{
        if(survey&&i!==survey-1)return
        const key='t'+(i+1)
        spot(key,survey?u:u-Math.sign(u)*(id==='scan'?.094:.42),.832,v+(survey?.143:id==='scan'?.407:.538),
          id==='scan'?a.targets[i].label:'')
        zones.push({id:key,x:u,y:top,z:v,surface:[.787,.51]})
        if((close||settled)&&i!==here)return
        if(id==='scan'&&(i===here||i===(here+1)%4))return
        if(i===here&&id==='fatherLunch')food('parcel','bag',u+.469,top,v-.024)
        if(i===here&&close&&inspect)return
        if(i===here&&a.walk){
          const who=id==='lunch'?4:id==='fatherLunch'?'dad':[0,3,4,1][i]
          const waving=id==='last'&&!close
          const guest=sit(who,i,handSide,{
            [handSide<0?'left':'right']:close?lift:[handSide*.139,.813,.39],
            ...(waving?{wave:1,left:[-.339,1.329,.095]}:{}),
            smile:.718+.196*serve,pitch:.118+.103*thank-.143*drink,
            yaw:-handSide*.206*(1-drink),talk:settled?.41*timed*(1-drink):0})
          if(close)(handSide<0?guest.handL:guest.handR).getWorldPosition(palm)
          if(id==='lunch')sit(5,i,1,{pitch:.048+.137*thank,yaw:-.29,talk:settled?.67*timed:0,
            right:[.14,.815+.105*thank,.43+.089*thank],relax:[.17,.35+.55*thank],turn:[.36,.73+.55*thank]})
        }else if(i===here&&id==='water'){
          const guest=sit([0,3,4,1][i],i,i%2?1:-1,{wave:1,left:[-.339,1.348,.061],right:[.237,1.134,.225]})
          const hand=guest.handR.getWorldPosition(vec())
          food('signalCup','water',hand.x,hand.y-.05,hand.z,1.14)
        }else sit([0,3,4,1][i],i,i%2?1:-1)
        if(i===here&&(id==='water'||id==='last')&&!close&&!settled&&!survey){
          const call=object('signal-'+id,()=>{
            const o=new T.Group()
            plaque(o,id==='water'?'물 한 잔':'주문했어요',0,0,0,1.08,.334,id==='water'?'#245c7e':green)
            return o
          },u-Math.sign(u)*.384,1.68+.02*sin(time*4),v-.98)
          call.quaternion.copy(camera.quaternion)
        }
        if(i!==here){
          food('ate'+i,i%2?'dumpling':'noodle',u+(i%2?.365:-.365),top,v-.115,.86)
          food('glass'+i,'water',u+(i%2?.654:-.654),top,v-.217)
        }
      })
      if((id==='scan'||id==='water')&&!settled&&!survey){
        const water=id==='water',key=water?'refill':'chair'
        const handoff=object('order-'+id+a.table,()=>floorSlip(a.table,water),0,0,0)
        sources.push(foreground(handoff,camera,aspect,key,ease(f(key),0,.497),drag,time))
      }
      if(id==='scan'){
        const p=f('chair'),u=x-side*.457,v=z+.826
        food('purse','purse',u-side*.048*p,.012,v+.085*p,1.21,-side*.17)

      }else if(id==='water'){
        const r=f('refill')
        const u=.778*side,v=z
        const lift=mix(.937,top,r)+.115*sin(PI*r)
        const reach=mix(.286,.603,r),release=ease(r,.68,1)
        if(r>0)actor('senior',u,v,side*PI/2,time,{smile:.891,pitch:.213,
          right:[.12*side,mix(lift+.126,.874,release),mix(reach,.162,release)]})
        if(r>0)food('bottle','bottle',u+side*reach,lift,v-.12,1.125)
        food('glass','water',x-side*.337,top,v-.195,1.317)

      }else{
        const {x:u,z:v,yaw,speed}=close?{x:side*.78,z,yaw:side*PI/2,speed:0}:
          actorPos||{x:0,z:-3.25,yaw:0,speed:0}
        const bob=reduced?0:.014*speed*sin(time*11.38),stride=speed*sin(time*5.69)
        const reach=.397+.163*ease(serve,0,.53)
        const settle=ease(serve,.12,.73),slide=ease(serve,.04,.99),letGo=ease(serve,.46,.99)
        const y=mix(1.013+bob,top,settle)+.053*sin(PI*settle)
        const mealX=x-(id==='fatherLunch'?.163:0)
        const tray=object('serving'+id+a.food+(a.portion||''),()=>carry(id==='lunch'?'combo'+(a.portion||''):a.food,steam,true),
          mix(u+sin(yaw)*.397,mealX,slide),y,
          mix(v+cos(yaw)*.397,z-.032,slide),.886,yaw*(1-ease(serve,0,.79)))
        if(id==='lunch'){
          const set=ease(serve,.73,1)
          for(const s of [-1,1]){
            const pack=tray.getObjectByName('guestUtensils'+s)
            pack.position.set(s*mix(.205,.55,set),mix(.017,.002,set)+.086*sin(PI*set),mix(-.185,-.029,set))
            pack.rotation.y=PI/2*(1-set)
          }
        }
        tray.rotation.z=.021*stride
        tray.rotation.x=bob*.66
        const vapor=tray.getObjectByName('vapor')
        if(vapor)vapor.rotation.y=-tray.rotation.y-.156*side
        if(!close&&!survey){
          const target=move?.target||drag?.dest
          const position=object('serverLocation',()=>{
            const o=new T.Group()
            const ring=mesh(o,new T.RingGeometry(.378,.459,44).rotateX(-PI/2),new T.MeshBasicMaterial({color:'#f6feeb',side:T.DoubleSide}),0,.018,0)
            ring.renderOrder=1
            mesh(o,new T.RingGeometry(.447,.493,44).rotateX(-PI/2),new T.MeshBasicMaterial({color:green}),0,.019,0)
            return o
          },u,.001,v)
          position.scale.setScalar(1+.033*sin(time*5))
          if(/^t[1-4]$/.test(target)){
            const trail=object('servingPath',floorRoute,0,0,0)
            trail.userData.draw({x:u,z:v,yaw,speed},Number(target.slice(1)),time,a.lane)
          }
        }else if(close){
          const cup=food('sharedWater','water',palm.x-handSide*.025,palm.y-.055,palm.z-.011,1.135)
          cup.rotation.x=-.41*drink
          cup.rotation.z=-handSide*.041*drink
          if(id==='lunch')food('friendWater','water',x+.56,top,z-.284,1.135)
          if(id==='lunch')food('smallSide','kimchi',x+.142,top,z-.389,.979)
        }
        const who=server(u,v,yaw,{...holders(y+.018,.382,reach,letGo),
          walk:reduced?0:speed,smile:.742+.21*serve,pitch:.11+.18*sin(PI*serve),yaw:-side*.12*serve})
        // 감사 인사 컷에서 서빙을 마친 서윤은 프레임 밖이다.
        if(settled||survey)who.root.visible=false
        if(survey)tray.visible=false
        if(!close&&!survey){
          who.root.scale.setScalar(1.196)
          tray.position.y*=1.196
          tray.position.x=u+(tray.position.x-u)*1.196
          tray.position.z=v+(tray.position.z-v)*1.196
          tray.scale.multiplyScalar(1.196)
          const pos=tray.position
          sources.push({id:'deliver',x:pos.x,y:pos.y+.129,z:pos.z,reach:[.073,.085]})
        }
      }
    }else if(id==='flavor'||id==='switch'){
      const n=(g.jobs.find(q=>q.id==='fatherLunch')?.table||2)-1
      const [u,v]=tables[n]
      const flavor=id==='flavor'
      aim([u-Math.sign(u)*.224,2.056,v+1.843],[u,1.017,v-.179],36.1,1.957,.019)
      const reply=sin(PI*(flavor?f('none'):f('father')))
      sit('dad',n,-1,{talk:flavor?.73*timed:0,smile:.84,pitch:.182,yaw:.204,
        right:[.121,.89+.076*reply,.489+.047*sin(time*2.18)],turn:[1.03,.18],relax:[.84,.62]})
      sit(2,n,1,{talk:flavor?0:.85*timed,pitch:.248,smile:.763,yaw:-.271,
        left:[-.228,.814,.511],right:[.167,.789,.463],relax:[.91,.27],turn:[1.15,.48]})
      const seats=flavor?['left','right']:['here','out']
      for(const i of [0,1]){
        const dir=i?1:-1,ax=u+dir*.339,flag=flavor?f(i?'sauce':'none'):f(i?'son':'father')
        const label=flavor?'요청란':i?'포장':'매장'
        const head=flavor?'잔치국수  1':i?'민재 · 국수':'성호 · 국수'
        const title=flavor?head:(flag>.76?label:head)
        const sub=flavor?(flag>.76?(i?'별도 종지':'양념 빼기'):label):(i?(f('bowlSauce')>.75?'종지 동봉':'종지 별도'):'양념 빼기')
        const slip=card('orderLog'+i,title,sub,ax,top+.006,v-.129,1.198,i?red:green)
        slip.rotation.y=-dir*.042
        food('pair'+i,'chop',u+.677*dir,top+.001,v-.083,1.17)
        const dest=seats[i]
        spot(dest,ax,.859,v-.33)
        zones.push({id:dest,x:ax,y:top,z:v-.126,surface:[.27,.181]})
        if(flag>.79&&(flavor||!i||f('bowlSauce')>.79)){
          const tick=object('seal'+i,()=>seal(),ax+.188,top+.031,v-.045,.92)
          tick.rotation.y=.241
        }
      }
      for(const [i,it] of a.items.entries()){
        const p=f(it.id),left=it.to===seats[0],off=(i-(a.items.length-1)/2)*.396
        if(p>=1)continue
        const col='#6e4728'
        const tag=card('request'+it.id,flavor?'양념 요청':'변경 전표',it.label,
          u+mix(off,left?-.339:.339,p),top+.006+.201*sin(PI*p)+.026*p,v+mix(.299,-.13,p),.829,col)
        tag.rotation.y=off*.169
        motion(tag,it.id)
        if(drag?.id===it.id||move?.id===it.id&&p>.013&&p<.85){
          const point=tag.position
          const hand=object('requestHand',()=>grip('napkin'),point.x+.099,point.y+.019,point.z-.017,1.12)
          hand.rotation.y=-.111
        }
      }
    }else if(id==='bag'||id==='size'||id==='closing'||id==='complaint'){
      const helper=x-side*1.088
      if(id==='bag'){
        const take=f('purse'),clean=f('cloth'),cut=f('chop')
        const logging=a.registration&&done('purse')&&!done('location')
        if(logging){
          aim([x+.023,2.016,z+.957],[x,.847,z-.021],40.1,1.591)
          object('recordBoard',custodyForm,x-.202,top+.001,z-.04)
          const bag=food('secured','purse',x+.479,top,z-.17,1.131,-.231)
          bag.rotation.y=-.231
          const tag=object('storage-tag',()=>{
            const root=new T.Group()
            box(root,ink,0,.011,0,.331,.021,.095)
            box(root,'#c49547',0,.058,0,.327,.094,.013)
            plaque(root,'임시 보관',0,.058,.008,.311,.08)
            return root
          },x+.479,top+.001,z+.009,1,-.109)
          tag.rotation.x=-.197
          const progress=f('location'),writing=ease(progress,.128,.87)
          const origin=[x-.076,top+.042,z+.05]
          const stroke=object('record'+a.table,()=>{
            const curve=new T.CatmullRomCurve3(writingPath(a.table))
            const ink=sculpt('기록한 식탁 번호',({sweep})=>sweep('#124a47',writingPath(a.table).map(v=>v.toArray()),.0052,.002,[0,1,0],false,54,8))
            ink.userData.curve=curve
            return ink
          },origin[0],origin[1],origin[2])
          stroke.geometry.setDrawRange(0,Math.floor(54*writing)*8*6)
          const tip=stroke.userData.curve.getPoint(writing)
          const down=ease(progress,0,.123)*(1-ease(progress,.87,1))
          const pen=object('custodyPen',()=>grip('pen'),origin[0]+mix(.239,tip.x,down),
            origin[1]+.001+.035*(1-down),origin[2]+mix(.179,tip.z,down),1.123)
          pen.rotation.set(-.116*(1-down),-.077+.023*writing,.014*(1-down))
          if(!move){
            const shaft=pen.localToWorld(vec(.044,.081,.013))
            sources.push({id:'location',x:shaft.x,y:shaft.y,z:shaft.z,reach:[.081,.105]})
          }
          // 펜을 직접 잡아 번호로 옮겨도 놓는 순간부터 같은 번호 획에 합류한다.
          const point=drag?.id==='location'?drag:move?.drop
          if(point&&!reduced){
            const projected=pen.position.clone().project(camera)
            projected.set(point.u*2-1,1-point.v*2,projected.z).unproject(camera)
            pen.position.lerp(projected,drag?1:1-ease(progress,0,.128))
          }
          for(let index=1;index<=4;index++)spot('t'+index,x-.179+(index-2.5)*.243,top+.05,z+.415)
          contacts(objects)
          return {spots,sources,zones,hero}
        }
        const u=x-side*.109,v=z+.826
        const arrival=Math.min(1,take/.791),hold=sin(PI*arrival),support=ease(take,.48,.85)
        if(settled)aim([x-side*.381,1.82,z+2.523],[x-side*.481,.884,z+.258],39,2.578)
        else aim([x-side*.223,1.568,z+3.054],[x-side*.207,.751,z+.401],44,2.912)
        const exchange=take>0&&!done('purse')
        if(exchange)aim([x-side*.426,1.497,z+3.41],[x-side*.29,.868,z+.616],49.6,2.892)
        const grasp=[side*(.151+.141*support),1.137+.072*hold,.263+.122*hold+.178*support]
        const steady=[side*(-.218+.476*support),.81+.015*support,.17+.313*support]
        const nod=sin(PI*cut)+Number(settled)*sin(PI*ease(elapsed,0,1.19))
        const person=actor('senior',helper,z+.571,side*.623,time,{smile:.5+.268*support+.172*cut,pitch:.26-.094*support+.144*nod,
          yaw:.11*side,relax:side>0?[.66,.44-.41*support]:[.44-.41*support,.66],talk:take===1?.37*timed+.334*nod:0,
          left:side>0?steady:grasp,right:side>0?grasp:steady})
        const hand=(side>0?person.handR:person.handL).getWorldPosition(vec())
        const purse=food('purse','purse',mix(u,hand.x,ease(arrival,.365,.999)),mix(.012,hand.y-.333,arrival)+.253*hold,
          mix(v,hand.z,arrival),1.196,-.223*side)
        motion(purse,'purse')
        if(exchange){
          // 손잡이 양쪽을 잠깐 함께 잡은 뒤 은정 선배 쪽에 무게를 실어 준다.
          const rise=ease(arrival,.169,.818),pass=ease(arrival,.34,.989),release=ease(take,.828,.998)
          const point=purse.localToWorld(vec(.071*side,.274,.039))
          const px=x+side*mix(.146,-.04,pass),pz=z+mix(1.647,1.243,pass)
          const drop=.462*(1-rise),turn=-side*mix(1.933,1.739,pass)
          const dx=point.x-px,dz=point.z-pz
          const offer=[mix(cos(turn)*dx-sin(turn)*dz,-.156*side,release),
            mix(point.y+drop-.004,1.074,release),mix(sin(turn)*dx+cos(turn)*dz,.224,release)]
          const rest=[side*.092,1.099+.063*support,.194+.129*support]
          const server=actor('server',px,pz,turn,time,{smile:.279+.449*support,pitch:.54-.392*rise,
            yaw:-.215*side+.427*side*pass,talk:.4*support,left:side>0?offer:rest,right:side>0?rest:offer,
            relax:side>0?[.127,.807]:[.807,.127]})
          bendLegs(server,drop,pass,side)
        }
        if(done('location')){
          const pos=purse.position
          const tag=object('bag-confirm'+a.table,()=>noteCard('보관',a.table+'번 식탁',green,true),pos.x,pos.y+.136,pos.z+.113,.657)
          tag.rotation.set(1.522,-side*.143,.041)
        }
        if(a.registration&&done('location')&&!settled){
          const turn=ease(clean,.396,.91)
          aim([x-side*.419,1.882+.063*turn,z+2.477],[x-side*.412,.953,z-.027],39.4,2.73)
        }
        if(!done('purse')){
          const handle=purse.localToWorld(vec(0,.238,.039))
          sources.push({id:'purse',x:handle.x,y:handle.y,z:handle.z})
        }
        if(clean<.961){
          const trace=object('stain',stain,x,top,z,1-ease(clean,.296,.947))
          trace.rotation.y=-.17
          const handX=x+.513-clean*1.031+.219*sin(clean*PI*4),handZ=z+.069*cos(clean*PI*4)
          const towel=object('towel',cloth,handX,top,handZ)
          towel.rotation.y=.142*sin(PI*clean*4)
          if(clean===0)sources.push({id:'cloth',x:handX,y:top+.063,z:handZ})
          if(clean>0){
            const palm=object('wipingHand',()=>grip('setSpoon'),handX+.004,top+.088,handZ-.018,1.097)
            palm.rotation.y=.38
          }
        }
        // 서윤이 수저 받침에서 두 벌을 차례로 가져와 손님이 잡는 쪽을 맞춘다.
        const restX=x-.535,restZ=z-.215
        if(cut<.97){
          object('rests',()=>{
            const root=new T.Group()
            box(root,green,0,.015,0,.329,.029,.479)
            box(root,'#d2a66c',0,.032,0,.302,.005,.45)
            for(const side of [-1,1])box(root,green,0,.044,.124*side,.294,.023,.027)
            return root
          },restX,top+.001,restZ,1-ease(cut,.794,.972))
        }
        for(const s of [-1,1]){
          const set=s<0?ease(cut,0,.475):ease(cut,.478,.967)
          const raise=sin(PI*set)
          const u=mix(restX+s*.063,x+s*.373,set)
          const v=mix(restZ,z-.061,set)+.11*raise
          const h=top+.006+.049*(1-set)+.117*raise
          const pair=food('tableSet'+s,'chop',u,h,v,1.112)
          pair.rotation.y=PI*set
          if(raise>.041){
            const hand=object('settingHand',()=>grip('setSpoon'),u-.024,h+.016,v+.045,1.013)
            hand.rotation.y=.272+.204*raise
          }
        }
        if(!done('chop'))sources.push({id:'chop',x:restX,y:top+.085,z:restZ})
        spot('purse',u,.125,v+.203,'↑ 들기')
        spot('cloth',x+.487,.821,z+.271,'↔ 닦기')
        spot('chop',restX,.859,z-.492,'→ 밀기')
      }else if(id==='size'&&a.portion){
        const p=f('recommend'),approved=f('confirmSize'),isSmall=a.portion===2
        const lift=sin(PI*p),answer=ease(p,.63,1),nod=sin(PI*approved)
        const readback=a.readback&&done('recommend')
        aim([x+.08,2.018,z+1.842],[x,1.041,z-.147],36,1.972,.019)
        sit(4,here,-1,{talk:timed*.73,pitch:.153+.169*nod,yaw:.223,
          left:[-.198,.798,.456],right:[.151,.902+.03*lift,.473+.164*answer],
          relax:[.82,.97],turn:[1.14,.26]})
        sit(5,here,1,{talk:.51*answer,pitch:.182+.112*nod,yaw:-.289,
          left:[-.112,.798,.563],right:[.161,1.063-.211*answer,.24+.211*answer],relax:[.743,.175],turn:[1.324,.19]})
        for(const i of [0,1]){
          const key=i?'large':'small',chosen=!!i!==isSmall
          // 복창할 때는 선택한 접시만 남긴다. 수량표 대신 실제 견본을 보고 세어야 한다.
          if(readback&&!chosen)continue
          const q=chosen?p:0,u=x+(i?.349:-.349),w=z+.003-.168*q
          const scale=i?1.23:.856
          const sample=food('sample'+i,i?'dumpling4':'dumpling2',u,top+.002+.126*sin(PI*q),w,scale)
          sample.rotation.x=.158*sin(PI*q)
          if(!readback){
            const tag=object('sampleLabel'+i,()=>sampleLabel(i?4:2),u,top+.061,z+.352,.952)
            tag.rotation.set(.486,i?-.062:.043,0)
          }
          if(!done('recommend')){
            spot(key,u,.944,z-.292)
            zones.push({id:key,x:u,y:top,z:w,surface:[.217*scale,.219*scale]})
          }
          if(chosen&&q>.018&&q<.997){
            const hand=object('sampleGrip',()=>grip('plate'),u,top+.032+.126*lift,w+.191*scale,1.27)
            hand.rotation.y=.119
          }
        }
        if(!done('recommend')){
          const request=object('sizeOrder',()=>sampleLabel(0),x,top+.019,z+.342,.72)
          request.rotation.x=.42
          motion(request,'recommend')
        }else if(a.readback){
          const mark=approved>.7
          const note=card('confirm-slip','국수 1그릇',mark?'만두 '+a.portion+'개':'만두  ? 개',
            x+(isSmall?.277:-.277),top+.075+.046*nod,z+.016,1.034)
          note.rotation.x=.465
          motion(note,'confirmSize')
          if(mark){
            const stamp=note.localToWorld(vec(.147,.009,.053))
            const check=object('sizedCheck',seal,stamp.x,stamp.y,stamp.z,.844)
            check.rotation.copy(note.rotation)
          }
          a.targets.filter(k=>k.count).forEach(({id},index)=>spot(id,x+(index-1)*.42,top+.032,z+.455))
        }else{
          card('sized'+a.portion,'주문표','만두 '+a.portion+'개',x,top+.028+.078*nod,z+.34,.687)
          if(approved>.88)object('sizedCheck',()=>seal(),x+.146,top+.055,z+.36,.778)
          spot('confirmSize',x,.931,z+.321)
        }
      }else if(id==='size'){
        aim([x,1.899,z+1.958],[x,1.028,z-.154],37,1.898)
        sit(4,here,-1,{talk:.75*timed});sit(5,here,1)
        for(const i of [0,1]){
          const key=i?'large':'small',u=x+(i?.346:-.346),p=f(key)
          const o=object(key,plate,u,top+.14*sin(PI*p),z+.238-.311*p,i?1.21:.724)
          o.rotation.x=.216*sin(PI*p)
          motion(o,key)
          spot(key,u,.866,z+.198-.263*p)
        }
      }else if(id==='complaint'){
        const confirm=f('return'),talk=f('listen'),help=f('assist')
        aim([x-side*.238,1.827,z+2.266],[x-side*.345,1.097,z-.293],37,2.422)
        sit(0,here,1,{talk:talk<1?.798*timed:0,smile:.095+.873*confirm,yaw:-.356})
        actor('senior',helper,z-.043,side*1.033,time,{smile:.344+.482*confirm,
          pitch:.128,talk:.743*sin(help*PI),left:[-.121,1.006,.154+.127*help]})
        const foodPos=x+.181
        food('problem','dumpling',foodPos,top+.134*sin(confirm*PI),z+.059,1.124)
        if(confirm>.43)object('refreshedSteam',()=>plane(scene,steam,0,0,0,1,1),foodPos,top+.268,z+.054,.398)
        food('cup','water',x+.563,top,z-.278,1.073)
        spot('listen',x+.435,1.014,z-.544)
        spot('assist',helper,1.217,z)
        spot('return',foodPos,.77,z+.524)
      }else{
        const p=f('dishes'),q=f('wipe')
        const reading=a.clock&&done('wipe')&&!done('time')
        if(a.cleanup&&!done('wipe')){
          if(!done('dishes')){
            aim([x,2.17,z+1.936],[x,1.018,z-.051],37,1.85)
            for(const s of [-1,1]){
              const side=s<0?'L':'R',clear=side===a.clearSide
              const progress=clear?p:0,u=x+s*.389
              sit(s<0?4:3,here,s,{talk:timed*(clear?.84:.15),pitch:.156,yaw:-s*.142,
                left:[-.185,.816,.45],right:[.137,.997+.056*sin(time*2),.343]})
              const label=clear?'다 먹었어요':'더 먹을게요'
              const sign=object('guestReply'+label,()=>{
                const note=new T.Group()
                plaque(note,label,0,0,0,.593,.146)
                return note
              },u,1.061,z-.344)
              sign.rotation.x=-.31
              const ax=u-.147*s*progress,ay=top+.193*progress,az=z-.075+.665*progress
              if(clear)object('emptyDish',plate,ax,ay,az,1.146)
              else food('inUse','dumpling2',ax,ay,az,.978)
              food('cutlery'+s,'chop',ax+.272*s,ay+.007,az,1.019)
              if(progress>.015){
                const hand=object('takingPlate',()=>grip('plate'),ax+.08*s,ay+.032,az+.214,1.18)
                hand.scale.x*=s
              }
              spot('dish'+side,u,top+.074,z+.324)
              zones.push({id:'dish'+side,x:u,y:top+.038,z:z-.075,surface:[.29,.243]})
            }
          }else{
            aim([x+.008,2.153,z+1.135],[x,top,z+.011],35,1.901)
            const dx=a.stainSide==='L'?-.379:.379
            const wipe=ease(q,0,.294),arc=sin(PI*q)
            const u=x+dx*wipe+.212*sin(PI*q*4)*wipe
            const v=z+mix(.29,-.094,wipe)+.085*sin(q*PI*5)*arc
            object('stain',stain,x+dx,top+.001,z-.091,1-ease(q,.326,.949)*.998)
            const clothPiece=object('towel',cloth,u,top+.117*arc*(1-wipe),v,1.081)
            clothPiece.rotation.y=.116*cos(PI*4*q)
            motion(clothPiece,'wipe')
            if(q>0||drag?.id==='wipe'){
              const pt=clothPiece.position
              const hand=object('wipingHand',()=>grip('napkin'),pt.x+.025,pt.y+.09,pt.z+.027,1.28)
              hand.rotation.y=.29
            }
            for(const s of [-1,1]){
              const id=s<0?'wipeL':'wipeR'
              spot(id,x+s*.379,top+.071,z+.312)
              zones.push({id,x:x+s*.379,y:top,z:z-.091,surface:[.322,.248]})
            }
          }
        }else if(reading){
          aim([x+.026,1.878,z+.777],[x,.797,z+.037],41,1.219)
          const day=g.free?'오늘':edition.days[g.day]
          object(cardKey(a.clock,day),()=>timecard(a.clock,5,day),x,top+.013,z-.088)
          a.targets.filter(t=>!a.cleanup||t.step==='time').forEach(({id},i)=>spot(id,x+(i-1)*.354,top+.064,z+.249))
        }else{
          aim([x,2.163,z+1.478],[x,.744,z-.016],34,1.942)
          const hour=card('hours','근무표',a.clock?.time||'10:30 – 16:00',x+.481,top+.006+.072*sin(PI*f('time')),z-.169,1.013)
          hour.rotation.y=-.121
        }
        if(!a.cleanup&&p<1){
          const empty=object('dirty',plate,x-.429,top+.223*p,z-.071+.681*p,1.195)
          motion(empty,'dishes')
          food('used','chop',x-.128,top+.26*p,z+.683*p,1.024)
        }
        if(!a.cleanup&&q<1){
          object('stain',stain,x-.269,top,z,1-q)
          motion(object('towel',cloth,x+.107-.668*q,top,z+.18*cos(q*PI*3)),'wipe')
        }
        if(!a.cleanup){
          spot('dishes',x-.429,.86,z-.084);spot('wipe',x+.106,.878,z+.18);spot('time',x+.495,.861,z-.166)
        }
      }
    }

    else if(id==='rain'){
      const show=f('block'),dry=f('dry'),check=f('look')
      aim([-.18,2.139,5.186],[0,.562,3.009],42,3.179)
      const area=object('water',puddle,0,.014,3.163,1.031-dry*.984)
      area.visible=dry<1
      const board=food('caution','caution',-.943+.161*show,.006+.204*(1-show)+.121*sin(PI*show)+.178*check,3.371-.23*show,1.164,.185)
      board.rotation.x=-1.46*(1-show)-1.38*check
      board.visible=check<1
      const delta=.682*sin(dry*PI*2.31)*sin(PI*dry)
      const staff=actor('senior',.967,2.643,-.031,time,{smile:.719,pitch:.38,right:[.086,1.058,.351]})
      const handle=staff.handR.getWorldPosition(vec())
      if(dry<1){
        const mopRoot=object('mop',mop,1.048*(1-dry)-delta,0,3.161)
        const d=handle.sub(mopRoot.position)
        mopRoot.scale.y=d.length()/1.04
        mopRoot.quaternion.setFromUnitVectors(vec(0,1,0),d.normalize())
      }
      spot('block',-.906,.421,3.112)
      spot('dry',.923,.431,3.104)
      spot('look',0,.167,3.297)
    }else if(id==='parcel'){
      aim([0,1.888,-5.896],[0,1.235,-3.863],38,2.446)
      object('entrance',entry,0,0,4.231).userData.rain(time)
      const visit=f('visit'),one=f('first'),two=f('second')
      const clerk=actor(4,.661,-3.342,-PI+.09,time,{
        smile:.452+.519*visit,talk:.68*timed,left:[-.162,1.289,.333],right:[.223,.908,.227]})
      const rider=actor(5,-.627,-3.322,PI-.078,time+.6,{
        smile:.432+.55*Math.min(one,two),talk:.67*two,
        left:[-.239,1.291,.378],right:[.23,1.321,.328]})
      for(const [key,u,no,label,hand] of [
        ['first',.644,a.delivery,'국수',rider.handL],['visit',0,a.take,'방문',clerk.handL],
        ['second',-.63,a.delivery,'국물',rider.handR]
      ]){
        const r=f(key),dest=hand.getWorldPosition(vec())
        const o=object('tag'+no+label,()=>markedBag(no,label),mix(u,dest.x,r),
          mix(desk,dest.y-.414,r)+.15*sin(PI*r),mix(-4.178,dest.z,r),mix(1.185,.852,r),PI)
        motion(o,key)
      }
      spot('guest',.68,1.89,-3.395);spot('rider',-.649,1.89,-3.395)
    }else if(id==='ticket'){
      aim([.022,1.867,-2.629],[0,1.239,-4.24],38,2.183)
      const mark=f('note'),pass=f('notify')
      const cook=actor('cook',.56,-4.948,-.257,time,{smile:.482+.443*pass,talk:.576*pass,
        left:[-.198,1.219,.299+.127*pass],pitch:.22})
      const hand=cook.handL.getWorldPosition(vec())
      const receipt=card('ticket','국수 2',mark<.5?'매장 2':'매장 1 · 포장 1',mix(-.411,hand.x,pass),mix(.947,hand.y-.069,pass)+.175*sin(PI*pass),mix(-4.023,hand.z,pass),1.392)
      receipt.rotation.x=.218+1.014*pass
      receipt.position.y+=.041*(1-pass)
      const pen=object('pen',()=>{
        const o=new T.Group()
        box(o,'#114254',0,0,0,.027,.026,.29)
        box(o,'#e0bf67',0,0,-.155,.017,.018,.043)
        return o
      },-.082-.104*sin(PI*mark),.987,-3.964)
      pen.rotation.y=.641+.45*mark
      pen.visible=pass<.2
      food('takeout','bag',.921,desk,-4.182,.83)
      if(mark>0&&mark<1){
        const writer=object('writer',()=>grip('napkin'),pen.position.x+.008,pen.position.y+.024,pen.position.z+.011,1.09)
        writer.rotation.y=pen.rotation.y
      }
      spot('note',-.413,1.277,-4.161);spot('notify',.526,1.179,-4.362)
    }else if(id==='pay'){
      // 주고받기 순서는 손님 → 판독기 → 손님 → 전표다.
      // 단말기 위에 카드가 남은 동안에는 전표를 내보내지 않는다.
      aim([0,1.941,-5.935],[0,1.237,-4.093],41.1,2.05,size?-.012:0)
      object('cashDoor',()=>entry(false),0,0,4.231)
      const left=f('payA'),right=f('payB')
      const register=object('pay'+a.total+'-'+(a.shares?.[0]||0),()=>terminal(a),0,desk,-3.956,size?.622:.517,PI)
      const reading=move?.id==='payA'||move?.id==='payB'
      const turn=reading?move.f:0
      const stage=!reading?0:turn<.404?1:turn<.676?2:3
      // 카드를 대면 금액만 미리 보여 준다. 승인과 잔액은 손을 놓은 뒤 한 번만 바뀐다.
      const preview=drag&&a.targets.some(q=>q.id===drag.dest)?Number(drag.dest):0
      register.userData.display(Number(done('payA')),Number(done('payB')),stage,preview)
      const reader=object('reader',registerDeck,0,desk,-4.248)
      reader.userData.light.material=mat(stage>=2||settled?'#70e9a0':'#e3a44c',false)
      for(const [j,paid] of [left,right].entries()){
        const key=j?'payB':'payA',s=j?-1:1
        const moving=move?.id===key,dragging=drag?.id===key
        const p=moving?turn:done(key)?1:0
        const active=j?done('payA')&&!done('payB'):!done('payA')
        const hold=(j?ease(left,.904,.996):ease(elapsed,.018,.357))*(1-ease(p,.166,.358))
        const receive=ease(p,.443,.616)*(1-ease(p,.632,.785))
        const note=ease(p,.792,.936)
        const hand=[s*(.035+.062*hold+.042*receive-.011*note),1.124+.033*j+.084*receive+.094*note,
          .197+.28*hold+.246*receive+.215*note]
        const wait=[-s*(.188+.078*receive),j?.977+.029*hold:1.098-.124*hold,.211+.104*receive]
        const guest=actor(j?3:4,s*((size?.821:.776)+.017*paid),-3.446-.049*hold,PI+s*(.166+.081*hold),time+j*.74,{
          pitch:.082+.121*hold+.167*sin(PI*note)+.073*note,yaw:active?s*(.022+.071*hold):j?-.311:.209,
          smile:.392+.485*note,
          talk:active?.69*timed:0,left:j?hand:wait,right:j?wait:hand,
          relax:j?[.128,.692]:[.82,.111]})
        for(const part of guest.root.children){
          if(part.name==='sleeve')part.scale.x=part.scale.z=.924
          if(part.name==='forearm')part.scale.x=part.scale.z=.907
        }
        const palm=(j?guest.handL:guest.handR).getWorldPosition(vec())
        const back=ease(p,.428,.608),atPad=ease(p,.119,.341)-back
        const held=ease(1-atPad,.697,.988)
        let contact
        if((active||moving)&&p<.67){
          const credit=object(key,()=>creditCard(j?'#b14c3b':'#187f7f'),
            mix(palm.x,0,atPad),mix(desk+.065,palm.y-.014,held)+.039*sin(PI*atPad),
            mix(-4.248,palm.z-.113,held)-.057*sin(PI*atPad),.949)
          credit.rotation.set(mix(.03,.25+.175*back,held),PI+s*.131*(1-atPad),.034*s*(1-atPad),'YXZ')
          if(!moving)motion(credit,key)
          if(dragging||moving&&move.drop&&p<.341){
            const dock=moving?ease(p,0,.341):0
            credit.position.copy(heldCard(camera,dragging?drag:move.drop,a.targets)).lerp(vec(0,desk+.065,-4.248),dock)
            credit.rotation.set(mix(.059,.03,dock),PI+s*.082*(1-dock),0,'YXZ')
          }
          if((moving&&p<.65)||dragging)contact=credit.position
        }
        if(done(key)||moving&&p>=.676){
          const sum=a.shares?.[j]??a.total/2
          const raised=ease(p,.875,.966),feed=.008+.992*ease(p,.676,.822)
          const slip=object('receipt'+key+sum,()=>approvalSlip(j,sum),palm.x*note,
            mix(desk+.079,palm.y-.092,raised),mix(-4.151-.103*feed,palm.z-.118,raised),mix(.718,size?.994:.922,raised))
          slip.rotation.set(.088+.808*raised,PI+s*.042*note,0,'YXZ')
          slip.scale.z*=feed
          slip.userData.print(feed)
          if(moving&&p>.729)contact=slip.position
        }
        if(contact){
          const gripTime=p<.67?ease(p,.014,.14)*(1-ease(p,.569,.642)):ease(p,.724,.811)*(1-ease(p,.878,.993))
          const pickup=dragging||moving&&move.drop&&p<.14?1:gripTime
          if(pickup>0){
            const handOver=object('cardHand',()=>grip('cashGrip'),contact.x+s*((p<.67?.103:.148)+.118*(1-pickup)),
              contact.y-.012-.141*(1-pickup),contact.z-.021-.536*(1-pickup),.984,PI)
            handOver.scale.x*=-s
          }
        }
      }
      for(const [j,target] of a.targets.entries()){
        const u=padX(j),press=move?.target===target.id?sin(move.f*PI):drag?.dest===target.id?.469:0
        const y=desk-.021*press
        object('amount'+j,()=>{
          const pad=new T.Group()
          box(pad,ink,0,.027,0,.51,.051,.204)
          box(pad,'#2c655f',0,.054,0,.489,.012,.186)
          box(pad,'#174945',0,.062,0,.425,.009,.166)
          for(const s of [-1,1])box(pad,'#e9ac53',s*.217,.062,0,.014,.004,.125)
          return pad
        },u,y,-4.497)
        spot(target.id,u,y+.068,-4.497)
      }
    }else if(id==='check'){
      aim([0,2.141,-2.414],[0,1.093,-4.119],38.74,1.956)
      const register=object('pos'+id+a.bills.join('-')+a.foodAt[0],()=>terminal(a),0,desk,-4.186)
      const left=f(a.items.find(i=>i.to==='two').id)
      const right=f(a.items.find(i=>i.to==='four').id)
      register.userData.display(Number(left>.5),Number(right>.5))
      for(let j=0;j<a.targets.length;j++){
        const target=a.targets[j],u=(j-(a.targets.length-1)*.5)*.627
        const press=move?.target===target.id?sin(move.f*PI):0
        const pad=object('pad'+target.id,()=>{
          const root=new T.Group()
          box(root,ink,0,.025,0,.492,.051,.198)
          box(root,'#cc9e56',0,.054,0,.414,.006,.118)
          return root
        },u,desk-.018*press,-3.907)
        pad.rotation.x=.117
        spot(target.id,u,1.077,-3.893)
      }
      for(let j=0;j<2;j++){
        const item=a.items[j],p=f(item.id),side=item.to==='two'?-1:1
        const from=j?.346:-.346
        const receipt=card('registerSlip',item.label,'1접시 · 4,000원',mix(from,side*.32,p),mix(.989,1.205,p)+.111*sin(PI*p),
          mix(-3.618,-4.246,p),1.072*(1-ease(p,.75,1)),j?red:green)
        receipt.rotation.x=.813-.293*p
        if(p===1)receipt.visible=false
        else{
          motion(receipt,item.id)
          if(drag?.id===item.id||move?.id===item.id||!move&&selected===item.id){
            const dir=j?1:-1
            const finger=object('receiptHand',()=>grip('plate'),receipt.position.x+.219*dir,receipt.position.y-.039,receipt.position.z+.052,1.14)
            finger.rotation.x=.695;finger.scale.x*=dir
          }
        }
      }
    }else if(id==='cover'){
      aim([0,1.793,-2.614],[0,1.214,-4.179],37,2.034)
      const water=f('waterDone'),meal=f('pending')
      actor('senior',.561,-4.958,-.332,time,{smile:.683,talk:.671, left:[-.215,1.174,.37],pitch:.158})
      const fillSlip=card('closed',water>.514?'완료 ✓':'홀 회신','물병 채움',-.426,desk+.116*sin(PI*water),-4.052,1.17)
      const newSlip=card('pending',meal>.514?'인계 ✓':'찜기 작동','추가 만두',.43,desk+.118*sin(PI*meal),-4.052,1.17,meal>.514?green:red)
      food('bottle','bottle',-.426,desk,-4.392,1.111)
      object('orderOnHeat',()=>{
        const o=new T.Group()
        for(const [r,y,h,c] of [[.16,.055,.11,'#b4692b'],[.165,.028,.019,'#6c3419'],[.169,.102,.012,'#7e381a'],[.158,.123,.026,'#ce853e'],[.042,.147,.025,'#754a2b']]){
          mesh(o,new T.CylinderGeometry(Number(r),Number(r),Number(h),28),String(c),0,Number(y),0)
        }
        return o
      },.43,desk+sin(PI*meal)*.146,-4.401)
      for(const [ticket,key] of [[fillSlip,'waterDone'],[newSlip,'pending']]){
        motion(ticket,key)
        if(drag?.id===key||move?.id===key){
          const point=ticket.position
          const sign=key==='waterDone'?-1:1
          const hand=object('slipHand',()=>grip('napkin'),point.x+.104*sign,point.y+.018,point.z+.05,1.08)
          hand.rotation.y=.16*sign;hand.scale.x*=sign
        }
      }
      spot('closed',-.426,.934,-3.788);spot('open',.429,.934,-3.788)
    }
    contacts(objects)
    return {spots,sources,zones,hero}
  }
}

