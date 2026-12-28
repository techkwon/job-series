import * as T from './vendor/three.module.js'

const {PI,sin,cos}=Math
const ink='#223c45',milk='#fff4d7',wood='#a45d33',red='#b23c30',green='#146854',yellow='#ffb93b'
const shapes={
  box:new T.BoxGeometry(),
  round:new T.SphereGeometry(1,14,10),
  tube:new T.CylinderGeometry(1,1,1,24),
  cup:new T.CylinderGeometry(1,.76,1,24)
}
function group(parent,x=0,y=0,z=0){
  const node=new T.Group()
  node.position.set(x,y,z)
  parent.add(node)
  return node
}

// 가게와 현관은 같은 카메라를 쓴다. 소품은 해당 사건이 처음 등장할 때만 만든다.
function parts(root){
  const batches=new Map(),node=new T.Object3D()
  function put(shape,color,x,y,z,w,h,d,rz=0,rx=0){
    node.position.set(x,y,z)
    node.scale.set(w,h,d)
    node.rotation.set(rx,0,rz)
    node.updateMatrix()
    if(!batches.has(shape))batches.set(shape,[])
    batches.get(shape).push([node.matrix.clone(),new T.Color(color)])
  }
  function finish(){
    const material=new T.MeshStandardMaterial({roughness:.81})
    for(const [name,items] of batches){
      const mesh=new T.InstancedMesh(shapes[name],material,items.length)
      items.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,c)})
      mesh.receiveShadow=mesh.castShadow=true
      root.add(mesh)
    }
  }
  return {
    box:(...args)=>put('box',...args),ball:(...args)=>put('round',...args),
    can:(c,x,y,z,r,h,rz=0,rx=0)=>put('tube',c,x,y,z,r,h,r,rz,rx),
    cup:(c,x,y,z,r,h)=>put('cup',c,x,y,z,r,h,r),finish
  }
}
function note(parent,x,y,z,w,h,bg,paint){
  const canvas=document.createElement('canvas')
  canvas.width=384;canvas.height=Math.round(canvas.width*h/w)
  const g=canvas.getContext('2d')
  g.scale(canvas.width/100,canvas.width/100)
  const height=h/w*100
  g.fillStyle=bg;g.fillRect(0,0,100,height)
  g.textAlign='center';g.textBaseline='middle'
  function text(str,cy,size,c=ink,cursive=false){
    g.fillStyle=c
    g.font=(cursive?'italic 750 ':'900 ')+size+'px P,Apple SD Gothic Neo,sans-serif'
    g.fillText(str,50,cy,91)
  }
  paint(g,height,text)
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace
  map.anisotropy=4
  const mesh=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}))
  mesh.position.set(x,y,z)
  parent.add(mesh)
  return mesh
}
function label(parent,x,y,z,w,h,back,words,color=milk){
  return note(parent,x,y,z,w,h,back,(_,height,text)=>text(words,height*.52,height*.62,color))
}
function invitation(root,done,answer){
  const p=parts(root)
  p.box(wood,0,.012,0,.19,.024,.092)
  p.box('#df9347',0,.025,.024,.183,.018,.023)
  const card=group(root,0,.117,.007)
  card.rotation.set(-.12,0,done?-.07:.04)
  const front=parts(card)
  front.box('#f5c877',0,0,0,.20,.184,.004)
  front.finish()
  note(card,0,0,.003,.196,.18,'#fff4d1',(g,_h,text)=>{
    const accent=done?green:red
    g.fillStyle=accent;g.fillRect(0,0,100,25)
    text(answer===2?'저녁 안내':done?'식권 보관':'한 끼 식권',13,15,milk)
    text('기사님,',40,14,ink,true)
    text(answer===2?'식사 시간에':'꼭 드세요!',58,14,ink,true)
    g.strokeStyle=accent;g.setLineDash([3,3]);g.beginPath();g.moveTo(0,70);g.lineTo(100,70);g.stroke()
    text(answer===2?'퇴근 후':done?'✓':'식사 초대',82,12,accent)
  })
  p.can(green,0,.241,-.029,.017,.006,0,PI/2)
  p.box('#e5a34e',0,.215,-.029,.018,.052,.019)
  p.finish()
}
function soup(root,done,answer){
  const p=parts(root)
  if(answer===2){
    p.can('#397f8a',0,.086,0,.087,.167)
    p.can('#c7f7de',0,.176,0,.099,.027)
    p.box(milk,0,.193,0,.04,.01,.186)
    p.box(milk,.0,.172,.092,.04,.048,.009)
    p.finish()
    label(root,0,.083,.092,.154,.047,green,'용기 교체')
    return
  }
  p.cup('#ffde93',0,.065,0,.084,.127)
  p.cup('#b44625',0,.073,0,.082,.065)
  p.can(milk,0,.128,0,.086,.009)
  p.can('#d94a1c',0,.135,0,.081,.008)
  if(done){
    p.can('#ffeab0',0,.142,0,.091,.015)
    p.can(milk,0,.15,0,.083,.005)
    p.box(green,0,.154,0,.034,.005,.187)
    p.box(green,0,.129,.093,.034,.051,.005)
    label(root,0,.068,.083,.114,.043,green,'밀봉 완료')
  }else{
    p.can(milk,.004,.164,-.023,.089,.011,.23,-.22)
    p.ball('#cc4724',.032,.11,.074,.011,.041,.009)
    p.ball('#de6129',.043,.004,.093,.059,.0038,.033)
    p.ball('#dc5424',-.041,.003,.103,.009,.003,.011)
    label(root,-.018,.066,.082,.068,.042,red,'국물')
  }
  p.finish()
  if(done)return
  const drop=group(root,.038,.08,.08),drip=parts(drop)
  drip.ball('#f86b2c',0,0,0,.008,.013,.008)
  drip.finish()
  return t=>{drop.position.y=.092-.083*(t%1)**2}
}
function timer(root,done){
  const p=parts(root),accent=done?green:red
  p.box(accent,0,.016,0,.163,.033,.085)
  p.can(accent,0,.114,0,.103,.066,0,PI/2)
  p.can(ink,0,.114,.034,.093,.007,0,PI/2)
  p.can(milk,0,.114,.039,.087,.006,0,PI/2)
  for(let i=0;i<12;i++){
    const a=i*PI/6
    p.box(ink,.075*sin(a),.114+.075*cos(a),.044,.004,i%3?.011:.018,.003,-a)
  }
  p.can(accent,0,.114,.051,.012,.009,0,PI/2)
  p.can(ink,0,.221,0,.014,.021)
  p.can(yellow,0,.236,0,.03,.014)
  label(root,0,.015,.044,.149,.041,accent,done?'준비 완료':'조리 중')
  p.finish()
  const hand=group(root,0,.114,.046),pointer=parts(hand)
  pointer.box(accent,0,.026,0,.011,.062,.004)
  pointer.finish()
  return t=>{hand.rotation.z=done?0:1.5-t*1.6}
}
function winter(root,done,answer){
  const p=parts(root)
  // 작은 탁상 안내판 뒤로 장갑과 솔을 걸어 둔다.
  p.box(yellow,0,.103,0,.161,.212,.016,0,-.165)
  p.box('#df892e',0,.103,-.035,.155,.212,.013,0,.165)
  p.box(ink,0,.186,-.002,.082,.014,.02)
  const tag=note(root,0,.091,.013,.152,.145,'#ffcc55',(g,_h,text)=>{
    text(answer===2?'옆길':done?'미끄럼':'발판',19,21)
    text(answer===2?'통행 ▶':done?'주의':'물기 주의',49,23,red)
    g.lineWidth=4;g.strokeStyle=ink
    g.beginPath();g.moveTo(16,83);g.lineTo(80,75);g.stroke()
    g.fillStyle='#16688d'
    for(let j=0;j<4;j++){g.beginPath();g.arc(26+j*15,70-j*2,4,0,PI*2);g.fill()}
  })
  tag.rotation.x=-.165
  p.box('#8e6e54',.083,.105,-.032,.011,.234,.012,-.22)
  p.box('#bc6533',.064,.041,-.03,.061,.026,.025)
  for(let i=-4;i<=4;i++)p.box('#ffe1a1',.064+i*.007,.019,-.03,.006,.031,.018)
  const x=-.107
  p.ball('#4978ad',x,.013,.03,.038,.014,.055)
  p.ball('#385977',x-.032,.013,.052,.015,.011,.028,.31)
  p.box(milk,x,.016,-.009,.074,.026,.028)
  p.finish()
  const mat=group(root,-.39,-.061,.201)
  mat.scale.setScalar(.7)
  const rug=parts(mat)
  rug.box('#376176',0,0,0,.432,.112,.011)
  for(let i=-7;i<=7;i++)rug.box('#6d9eaf',i*.028,0,.007,.008,.105,.004)
  if(!done)for(let j=0;j<12;j++)rug.ball(j%3?'#a3c9db':'#e2f1f6',.18*sin(8*j),.032*cos(3*j),.011,.023,.011,.004)
  rug.finish()
}
function receipt(root,done,answer){
  const p=parts(root)
  p.box(ink,0,.061,0,.193,.121,.139)
  p.box('#55757c',0,.115,0,.192,.034,.144)
  p.box('#122331',0,.133,0,.143,.006,.021)
  p.ball(done?'#7dff96':'#ffc047',.067,.084,.071,.01,.01,.005)
  label(root,0,.043,.075,.17,.045,'#36545d',answer===2?'조회 완료':done?'대조 완료':'요청 미도착')
  p.finish()
  const slip=group(root,0,.133,0)
  const paper=note(slip,0,.073,0,.127,.146,'#fffaf1',(g,_h,text)=>{
    text(answer===2?'번호표':'주문서',17,19)
    g.fillStyle=ink
    for(let j=0;j<5;j++)g.fillRect(9,32+j*8,53+j%3*12,2.6)
    for(let i=0;i<19;i++)g.fillRect(11+i*4,79,1+(i*3)%2,21)
  })
  paper.rotation.x=-.11
  slip.scale.y=done?.99:.18
}

// 현관 왼쪽 등 아래의 여백에 표지를 단다. 오른쪽 초인종과 실제 문패는 계속 보인다.
function wallSign(root,accent,title,caption){
  const p=parts(root)
  p.box(ink,-.929,1.16,.008,.529,.333,.064)
  p.box(milk,-.929,1.16,.044,.512,.315,.013)
  p.finish()
  note(root,-.929,1.16,.052,.498,.298,milk,(g,_h,text)=>{
    g.fillStyle=accent;g.fillRect(0,0,100,30)
    text(title,16,17,milk)
    text(caption,45,14,ink)
  })
}
function gate(root,done){
  const p=parts(root),c=done?green:red
  p.box(ink,-.698,.025,.609,.256,.05,.215)
  p.box('#e6a94c',-.698,.397,.609,.182,.729,.154)
  p.box(ink,-.698,.77,.609,.208,.217,.174)
  p.box(c,-.698,.839,.701,.172,.029,.009)
  p.can(c,-.698,.896,.61,.056,.052)
  p.can(milk,-.698,.926,.61,.052,.009)
  for(let j=0;j<5;j++)p.box('#c07d47',-.698,.165+j*.028,.687,.128,.009,.006)
  p.finish()
  wallSign(root,c,'방문자 출입',done?'통행 가능':'확인 중')
  const pivot=group(root,-.698,.733,.725)
  const arm=parts(pivot)
  arm.box(milk,.645,0,0,1.298,.069,.045)
  for(let i=0;i<6;i++)arm.box('#c14536',.142+i*.204,0,.024,.093,.068,.004)
  arm.can(ink,0,0,.022,.049,.045,0,PI/2)
  arm.can(yellow,0,0,.048,.032,.009,0,PI/2)
  arm.finish()
  if(done)return t=>{
    const open=T.MathUtils.smoothstep(t,0,.64)
    pivot.scale.x=1-.98*open
    pivot.visible=open<1
  }
}
function twins(root,done){
  wallSign(root,done?green:red,done?'이 동':'옆 동',done?'주소 확인  ✓':'옆 입구  →')
  if(done)return
  const p=parts(root)
  for(let i=0;i<2;i++){
    const x=-1.047+i*.224,c=i?green:'#c58f65'
    p.box(c,x,1.45,.011,.167,.177,.07)
    for(let a=-1;a<=1;a+=2)for(let b=0;b<2;b++)
      p.box(milk,x+.038*a,1.46+b*.046,.05,.034,.028,.01)
    p.box(ink,x,1.385,.047,.047,.051,.014)
  }
  p.finish()
}
function stairs(root,done){
  if(done)return
  wallSign(root,'#165277','계단 이용','계단  ↑')
  const p=parts(root)
  for(let i=0;i<3;i++){
    const h=(3-i)*.106,z=.26+i*.218
    p.box('#9b9282',0,h*.5,z,1.094,h,.216)
    p.box('#dfd4c5',0,h,z,1.108,.024,.224)
    p.box(yellow,0,h+.011,z+.083,1.1,.005,.031)
  }
  for(const side of [-1,1]){
    for(let i=0;i<2;i++)p.can('#586974',side*.55,.432-.104*i,.209+.482*i,.016,.799-.208*i)
    p.box('#9e6a4e',side*.55,.725,.452,.047,.043,.699,0,.41)
  }
  p.finish()
}
function address(root,done){
  if(done)return
  wallSign(root,red,'옛 주소','이사 안내')
  const p=parts(root)
  p.can(red,-.929,1.513,.079,.096,.053,0,PI/2)
  p.can(milk,-.929,1.513,.11,.039,.014,0,PI/2)
  p.box(red,-.929,1.461,.054,.137,.137,.035,PI/4)
  for(let i=0;i<2;i++){
    const x=.66+i*.35
    p.box('#9e643b',x,.396,.612,.041,.796,.043)
    p.box(wood,x,.038,.612,.139,.076,.218)
  }
  p.box(yellow,.835,.58,.656,.554,.156,.043)
  for(let j=-2;j<=2;j++)p.box(ink,.835+j*.109,.58,.68,.055,.146,.005,-.24)
  p.finish()
}
function thanks(root,done){
  const p=parts(root)
  p.box(wood,-.929,.832,.156,.52,.032,.331)
  for(let i=-1;i<=1;i+=2)p.box(ink,-.929+.21*i,.743,.108,.031,.196,.034,0,.87)
  if(!done){
    p.can('#7dd2d4',-.806,.978,.194,.068,.256)
    p.can(milk,-.806,.988,.194,.069,.139)
    p.ball('#7dd2d4',-.806,1.108,.194,.068,.046,.068)
    p.can('#2c719b',-.806,1.168,.194,.038,.048)
    label(root,-.806,.99,.266,.11,.051,'#318096','생수')
  }
  p.box('#f8e39d',-1.045,.978,.207,.238,.266,.019,.061)
  const card=note(root,-1.045,.978,.218,.232,.258,'#fff1c6',(_g,_h,text)=>{
    text('기사님',22,21,ink,true)
    text(done?'조심히':'드세요!',51,21,ink,true)
    text(done?'가세요!':'감사해요',82,18,red,true)
  })
  card.rotation.z=.061
  p.box('#dc9169',-1.045,1.105,.22,.106,.032,.009,.12)
  p.finish()
}

function shiftClock(root,done,answer){
  const p=parts(root)
  p.box(wood,0,.013,0,.21,.026,.095)
  p.can(done?green:red,0,.136,0,.103,.045,0,PI/2)
  p.can(milk,0,.136,.025,.09,.008,0,PI/2)
  for(let i=0;i<12;i++){
    const a=i*PI/6
    p.box(ink,.077*sin(a),.136+.077*cos(a),.032,.005,.011,.004,-a)
  }
  p.box(ink,-.018,.149,.034,.009,.051,.005,.94)
  p.box(red,.018,.165,.037,.007,.068,.005,-.56)
  p.can(ink,0,.136,.041,.008,.01,0,PI/2)
  p.finish()
  label(root,0,.033,.055,.212,.054,done?green:ink,answer===2?'알림 유지':done?'추가 콜 끔':'오늘의 일정')
}
function mapCard(root,done,answer){
  const p=parts(root)
  p.box(wood,0,.017,0,.22,.034,.082)
  p.box(wood,0,.132,-.018,.208,.215,.012)
  p.finish()
  note(root,0,.132,-.009,.195,.2,'#c7dfbc',(g,h,text)=>{
    g.fillStyle=milk
    for(const x of [20,62])g.fillRect(x,0,11,h)
    for(const y of [47,82])g.fillRect(0,y,100,10)
    g.strokeStyle=green;g.lineWidth=4
    g.beginPath();g.moveTo(25,95);g.lineTo(25,52);g.lineTo(67,52);g.lineTo(67,34);g.stroke()
    g.fillStyle=red;g.beginPath();g.arc(67,32,8,0,PI*2);g.fill()
    g.fillStyle=ink;g.fillRect(0,0,100,21);text(answer===2?'직원 안내':done?'위치 공유 ✓':'픽업 위치',11,14,milk)
  })
}
function water(root,done,answer){
  const p=parts(root)
  p.can('#eee5db',0,.008,0,.094,.015)
  if(!done||answer===2){
    p.cup('#629aa8',0,.079,0,.064,.123)
    p.can(milk,0,.144,0,.064,.01)
    p.can('#a9d5dc',0,.15,0,.055,.004)
    for(let i=0;i<16;i++){
      const a=i*PI/8
      p.ball('#619aa6',.057+.035*sin(a),.085+.033*cos(a),0,.009,.009,.009)
    }
  }
  p.finish()
  label(root,-.009,.034,.122,.202,.06,green,answer===2?'몸 풀기':done?'잘 쉬었어요':'따뜻한 물')
}
function bollard(root,done){
  wallSign(root,done?green:red,'보행로',done?'안전 신고 접수':'통행 주의')
  const post=group(root,-.715,.03,.69)
  post.rotation.z=-.49
  const p=parts(post)
  p.can('#354652',0,.37,0,.077,.77)
  p.can(yellow,0,.71,0,.079,.07)
  p.can(yellow,0,.59,0,.079,.05)
  p.ball(ink,0,.749,0,.079,.036,.079)
  p.finish()
  if(done){
    const cone=parts(root)
    cone.box(ink,-.233,.026,.789,.32,.052,.29)
    for(let i=0;i<15;i++)cone.can((i<5||i>9)?'#f46530':milk,-.233,.071+i*.033,.789,.126-i*.007,.034)
    cone.finish()
    label(root,-.233,.535,.813,.385,.155,yellow,'보행 주의',ink)
  }
}
function privateSlip(root,done,answer){
  const p=parts(root)
  p.box(wood,0,.026,0,.207,.052,.11)
  p.box(ink,0,.133,-.008,.16,.199,.016)
  p.finish()
  note(root,0,.135,.004,.142,.178,'#fff8e0',(g,_h,text)=>{
    text('주문표',18,18)
    g.fillStyle='#384e5a'
    for(let i=0;i<13;i++)g.fillRect(12+i*6,36,1+i%3,27)
    if(answer!==2){
      text('연락처',80,14,red)
      text('•••　••••',99,16)
      if(done){g.fillStyle=ink;g.fillRect(4,70,92,42)}
    }else text('번호만',88,19,green)
  })
  label(root,0,.028,.058,.206,.055,done?green:red,answer===2?'번호표 교체':done?'가림 완료':'정보 확인')
}
const sites={shop:{privacy:privateSlip,family:shiftClock,directions:mapCard,shelter:water,meal:invitation,seal:soup,rush:timer,snowmat:winter,label:receipt},door:{gate,twins,stairs,address,thanks,post:bollard}}

export function makeIncidentArt(scene,camera){
  const layer=group(scene),cache=new Map()
  layer.name='배달 현장 소품'
  let current,started
  const baseZoom=camera?.zoom??1
  return ({type,id,active,resolved,answer=0,ready=false,t,delivery,aspect})=>{
    const build=sites[type]?.[id]
    const visible=active&&typeof build==='function'&&delivery!=='quiet'&&delivery!=='bell'
    // 인수한 재밀봉 용기는 배달함으로 옮겼다. 매대의 다른 주문만 남긴다.
    layer.visible=Boolean(visible&&!(id==='seal'&&delivery==='packed'))
    // 낮은 가로 화면은 스마트폰 너비를 비워 놓고 매대 양쪽과 현관 벽을 더 보여 준다.
    const width=Math.max(1.48,aspect)
    const factor=type==='shop'?Math.min(.89,width*.417):Math.min(.94,aspect*.48)
    const zoom=visible&&aspect>=1.23?factor*baseZoom:baseZoom
    if(camera?.view?.enabled){
      const view=camera.view
      const dx=visible?(type==='shop'?.261:.229):.202
      const offset=aspect>=1.23?view.fullWidth*dx:0
      if(camera.zoom!==zoom||view.offsetX!==offset){
        camera.zoom=zoom
        view.offsetX=offset
        camera.updateProjectionMatrix()
      }
    }
    if(!visible){current=null;return}
    // 인수 뒤 이어하기는 카운터의 조리 대기 플래그를 보관하지 않는다.
    const done=id==='rush'?ready||delivery==='packed':resolved
    const key=id+'-'+answer+(done?'_done':'')
    if(!cache.has(key)){
      const root=type==='shop'?group(layer,.411,.86,.277):group(layer)
      root.name=key
      cache.set(key,{root,animate:build(root,!!done,answer)})
    }
    const entry=cache.get(key)
    if(current!==entry){
      for(const item of cache.values())item.root.visible=item===entry
      current=entry
      started=t
    }
    entry.animate?.(t-started)
  }
}
