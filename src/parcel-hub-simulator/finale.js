import * as T from './vendor/three.module.js'
import {makeWorker} from './worker.js'
import {sculpt} from './minjae.js'
import {stories} from './shift.js'
import {at,box,decal,ease,group,mix,plane,star,view,words} from './kit.js'

const {PI,sin,cos}=Math,TAU=PI*2
const ink='#453842',navy='#244269',teal='#18736c',orange='#ed793c',coral='#d05049'
const cream='#fff5d6',gold='#ffbc38',oak='#af6f4c'
const thanks=['다음 권이 왔어요!','둘 다 뽀송해요.','첫 골을 넣었어요!','첫 커피를 따랐어요.','“좋은 아침이에요.”']

// 수령인이 직접 그린 작은 엽서. 종이, 색연필 결, 우표 가장자리는 한 번만 칠한다.
function postcard(day){
  return decal((g,w,h)=>{
    const bg=['#c6e9e6','#d2e9fb','#ffd8b0','#fbd1ce','#c7d5ef'][day]
    g.lineCap='round';g.lineJoin='round'
    function fill(c,stroke=ink,width=6){
      if(c){g.fillStyle=c;g.fill()}
      if(stroke){g.lineWidth=width;g.strokeStyle=stroke;g.stroke()}
    }
    function oval(x,y,rx,ry,c,stroke=ink,d=6,angle=0){
      g.beginPath();g.ellipse(x,y,rx,ry,angle,0,TAU);fill(c,stroke,d)
    }
    function rect(x,y,width,height,r,c,stroke=ink,d=6){
      g.beginPath();g.roundRect(x,y,width,height,r);fill(c,stroke,d)
    }
    function path(points,c=null,stroke=ink,d=6){
      g.beginPath()
      points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y))
      if(c)g.closePath()
      fill(c,stroke,d)
    }
    function arc(x,y,r,a,b,c=ink,width=5){
      g.beginPath();g.arc(x,y,r,a,b);fill(null,c,width)
    }
    rect(0,0,w,h,16,'#fff8e5',null)
    rect(16,16,w-32,284,12,bg,null)
    for(let j=0;j<15;j++)star(g,48+j*39,49+((j*73)%219),j%3===0?11:6,'#fffdeb')
    g.save()
    g.translate(320,155);g.rotate(-.037)
    if(day===0){
      // 그림책 표지의 작은 집과 초승달
      for(const side of [-1,1]){
        const x=side*105
        path([[x-102,-53],[x-46,-71],[x+101,-53],[x+105,100],[x-52,86],[x-98,93]],cream,teal,8)
        for(let j=0;j<4;j++)path([[x-74,j*23-14],[x+46,j*23-17]],null,'#8aa89b',4)
      }
      rect(-98,-122,193,248,15,'#fcf2d9',navy,9)
      rect(-103,-125,192,243,12,navy)
      g.save();g.translate(-10,-36)
      oval(0,0,47,47,cream,null);oval(17,-18,43,47,navy,null)
      for(const [x,y] of [[-62,-38],[34,33],[51,-43],[-54,39],[5,68]])star(g,x,y,9,gold)
      g.restore()
      path([[-91,88],[-45,57],[3,81],[56,54],[82,81],[82,111],[-91,111]],'#60ac85',null)
      rect(-41,59,69,48,0,cream,null)
      path([[-52,61],[-6,28],[42,61]],coral,null)
      rect(-11,76,17,30,0,ink,null)
    }else if(day===1){
      for(let i=0;i<27;i++){
        const x=(i*73)%536-260,y=(i*163)%212-120
        path([[x,y],[x-7,y+17]],null,'#88b5df',5)
      }
      for(const s of [-1,1]){
        const x=s*113
        oval(x,-56,74,69,gold)
        oval(x,-56,52,43,'#ffdda6')
        for(const side of [-1,1])oval(x+side*21,-59,6,8,ink,null)
        arc(x,-45,13,0,PI)
        path([[x-47,-21],[x-99,23],[x-81,51],[x-51,36],[x-66,107],
          [x+67,105],[x+50,33],[x+77,52],[x+102,21],[x+46,-21],[x+1,4]],'#ffca35')
        for(const k of [20,47,74])oval(x,k,5,5,ink,null)
        rect(x+22,48,26,26,7,s<0?coral:teal,null)
      }
    }else if(day===2){
      rect(-199,-85,186,135,12,cream)
      rect(-150,-42,92,72,4,null,coral)
      for(let k=0;k<6;k++){
        path([[-166+k*23,22],[-119+k*14,108]],null,navy,4)
        path([[-158+k*22,22],[-145+k*14,108]],null,navy,4)
      }
      rect(-190,10,156,16,6,orange)
      oval(72,-5,112,112,'#f98839')
      path([[-39,-5],[183,-5]])
      path([[72,-117],[72,107]])
      arc(-43,-5,73,-1.13,1.13)
      arc(190,-5,76,PI-1.13,PI+1.13)
      path([[179,-89],[219,-106]],null,coral,9)
      path([[200,-34],[233,-35]],null,coral,9)
      star(g,-165,-92,27,gold)
    }else if(day===3){
      for(const s of [-1,1]){
        oval(82+s*68,-76,36,35,'#bf8053')
        oval(82+s*68,-76,18,17,'#f4bf83',null)
        oval(82+s*61,83,49,39,'#c48d60')
      }
      oval(82,47,68,63,'#c68c5e')
      oval(82,-37,85,74,'#cf9563')
      oval(82,-13,44,29,'#ffdda4',null)
      for(const s of [-1,1])oval(82+s*34,-42,7,9,ink,null)
      oval(82,-18,13,10,ink,null)
      for(const s of [-1,1])oval(82+s*26,42,29,16,coral,ink,4,s*.4)
      oval(-49,35,44,43,'#68b9b2')
      oval(-49,35,25,26,bg,null)
      rect(-202,-27,141,134,27,'#74c8c0')
      oval(-131,-26,70,15,'#80573a')
      for(let i=0;i<6;i++)oval(-130+19*cos(i*PI/3),44+19*sin(i*PI/3),17,14,cream,null)
      oval(-130,44,12,12,gold,null)
      for(let i=0;i<2;i++)path([[-153+i*44,-56],[-142+i*44,-79],[-152+i*44,-105]],null,cream,10)
    }else{
      rect(-96,-109,174,56,13,null,ink,13)
      rect(-166,-78,332,182,18,'#ae603b')
      rect(-151,-66,303,154,10,'#eab16c')
      rect(-138,-51,155,125,13,'#483841')
      for(let k=0;k<9;k++)for(let j=0;j<7;j++)oval(-124+k*16,-38+j*16,4,4,'#bfa081',null)
      rect(30,-49,105,34,4,'#95d5bb')
      for(let k=0;k<8;k++)rect(39+k*12,-45,3,15,0,ink,null)
      rect(78,-45,6,26,0,coral,null)
      for(const x of [56,112]){
        oval(x,34,22,22,cream)
        path([[x,34],[x+4,17]])
      }
      for(let j=0;j<3;j++)arc(-152,8,46+j*28,PI-.787,PI+.787,teal,9)
      star(g,214,-57,29,cream)
    }
    g.restore()
    // 얇은 대각선 해칭과 종이 결
    g.save()
    g.beginPath();g.rect(16,16,w-32,284);g.clip()
    g.globalAlpha=.081
    for(let i=-325;i<648;i+=6)path([[i,300],[i+317,0]],null,'#fff9cc',2)
    g.restore()
    words(g,thanks[day],w/2,353,49,ink,w-58)
    words(g,stories[day].place,w/2,413,30,teal,w-84)
    for(let j=0;j<500;j++){
      g.fillStyle=j%2?'#ffffff26':'#692b180c'
      g.fillRect(24+(j*1669)%593,19+(j*1373)%409,2.4,2.4)
    }
  },640,452)
}

function board(scene){
  const wall=group(scene,0,1.616,-1.272)
  const frame=group(wall)
  box(frame,'#744331',0,0,-.095,1.788,1.099,.108)
  box(frame,'#eab16f',0,0,-.041,1.756,1.065,.057)
  plane(frame,decal((g,w,h)=>{
    g.fillStyle='#bb8060';g.fillRect(0,0,w,h)
    let seed=1923
    const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
    for(let i=0;i<32572;i++){
      g.fillStyle=i%2?'#734a382f':'#ffdc9c3a'
      g.fillRect(rand()*w,rand()*h,rand()*4+1,rand()*2+1)
    }
  },1536,960),0,0,-.009,1.688,.994)
  const title=plane(wall,decal((g,w,h)=>{
    g.fillStyle=teal;g.fillRect(0,0,w,h)
    g.strokeStyle='#ffe1a1';g.lineWidth=3;g.strokeRect(6,6,w-12,h-12)
    words(g,'별빛에 온 편지',w/2,h/2,77,'#fff1cd',w*.75)
    for(const s of [-1,1])star(g,w/2+s*w*.426,h/2,27,'#ffcc52')
  },702,131),0,.401,.012,.649,.121)
  const sticker=decal((g,w,h)=>{
    star(g,w/2,h/2,98,'#713b33')
    star(g,w/2,h/2-3,96,'#fff2ce')
    star(g,w/2,h/2-3,85,'#e8882e')
    star(g,w/2,h/2-7,79,'#ffcf48')
    star(g,86,79,25,'#fff7a7')
  },210,210)
  const tape=decal((g,w,h)=>{
    g.fillStyle='#f9e3afdd';g.fillRect(0,0,w,h)
    for(let j=-1;j<12;j++){
      g.fillStyle='#d07a473e'
      g.beginPath();g.moveTo(j*26,0);g.lineTo(j*26+12,0);g.lineTo(j*26+32,h);g.lineTo(j*26+20,h);g.fill()
    }
  },256,57)
  const shadow=decal((g,w,h)=>{
    g.fillStyle='#41212b5c';g.fillRect(0,0,w,h)
  },64,48)
  const glint=decal(g=>{
    g.beginPath()
    for(let j=0;j<8;j++){
      const a=j*PI/4,r=j%2?12:64
      g.lineTo(64+r*cos(a),64+r*sin(a))
    }
    g.closePath();g.fillStyle='#fff7cf';g.fill()
  },128,128)
  const cards=stories.map((_,i)=>{
    const paper=group(wall)
    paper.rotation.z=[.058,-.029,-.054,-.045,.042][i]
    plane(paper,shadow,.009,-.011,-.003,.465,.328)
    box(paper,'#d4ad72',0,0,0,.456,.321,.005)
    plane(paper,postcard(i),0,0,.003,.458,.323)
    plane(paper,tape,-.097,.159,.005,.138,.031).rotation.z=i%2?.097:-.126
    plane(paper,sticker,.184,.13,.006,.118,.118).rotation.z=-.147
    const sparkle=plane(paper,glint,.203,.148,.009,.037,.037)
    return {paper,sparkle}
  })
  return (t,narrow)=>{
    frame.scale.set(narrow?.727:1,narrow?1.387:1,1)
    title.position.y=narrow?.588:t>=16?.539:.398
    for(const [i,{paper,sparkle}] of cards.entries()){
      const x=narrow?(i===4?0:(i%2-.5)*.534):i<3?(i-1)*.529:(i-3.5)*.534
      const y=narrow?.326-Math.floor(i/2)*.391:i<3?.132:-.262
      paper.position.set(x,y,.013+i*.001)
      const peak=i===4?.479:1.706+i*.451
      const scale=.067*Math.sin(PI*ease(t,peak-.283,peak+.283))
      sparkle.visible=scale>.001
      sparkle.scale.setScalar(scale)
      sparkle.rotation.z=.089+t
    }
  }
}

function lounge(scene){
  scene.background=new T.Color('#ffce94')
  scene.add(new T.HemisphereLight('#fff2d4','#e6baca',1.49))
  at(scene,new T.DirectionalLight('#ffe0b4',1.734),-3.1,3.7,3.985)
  at(scene,new T.DirectionalLight('#ffad72',1.9),1.55,2.15,-2.6)
  at(scene,new T.DirectionalLight('#bddfff',.478),3.17,1.589,2.44)
  const flash=at(scene,new T.PointLight('#fff3da',0,7,1.75),.302,1.978,2.378)
  box(scene,'#e5a36a',0,1.424,-1.745,13,7,.12)
  box(scene,'#609086',0,.464,-1.582,13,1.001,.12)
  box(scene,'#975d41',0,1.017,-1.513,13,.091,.093)
  box(scene,'#c98555',0,.072,-1.513,13,.144,.092)
  for(let j=0;j<16;j++)box(scene,j%2?'#d8a473':'#e3b082',0,-.041,j*.337-1.476,13,.082,.335)
  box(scene,'#7b5648',0,3.103,-.732,12,.119,.238)
  box(scene,'#ffcd81',0,3.017,-.729,12,.047,.192)
  const city=showSun=>decal((g,w,h)=>{
    const sky=g.createLinearGradient(0,0,.1,h)
    sky.addColorStop(0,'#64629f');sky.addColorStop(.51,'#f89c80')
    sky.addColorStop(.72,'#ffd990');sky.addColorStop(1,'#fee1a9')
    g.fillStyle=sky;g.fillRect(0,0,w,h)
    for(let j=0;j<46;j++)star(g,(j*419)%w,(j*691)%(h*.4),j%3?2:4,'#ffe2a6')
    if(showSun){
      const glow=g.createRadialGradient(224,289,15,224,289,184)
      glow.addColorStop(0,'#fffaad');glow.addColorStop(1,'#ffe39900')
      g.fillStyle=glow;g.fillRect(0,0,w,h)
      g.fillStyle='#ffefba';g.beginPath();g.arc(224,289,41,0,TAU);g.fill()
    }
    for(let r=0;r<2;r++)for(let j=0;j<13;j++){
      const x=j*59-16*r,y=h*.66+49*r+41*sin(17*j+r)
      g.fillStyle=r?'#6e5267':'#986e7e';g.fillRect(x,y,61,h)
      for(let k=0;k<16;k++)if((7*j+9*k)%13<3){
        g.fillStyle='#ffdb89';g.fillRect(x+7+12*(k%4),y+8+19*Math.floor(k/4),8,11)
      }
    }
  },704,512)
  for(const side of [-1,1]){
    const x=side*2.154
    box(scene,'#75443c',x,1.795,-1.509,2.378,1.904,.131)
    plane(scene,city(side>0),x,1.795,-1.421,2.262,1.8)
    box(scene,oak,x,1.805,-1.378,.064,1.824,.062)
    box(scene,oak,x,2.292,-1.381,2.264,.061,.063)
    box(scene,'#e5a66d',x,.931,-1.356,2.418,.079,.28)
  }
  box(scene,oak,0,.34,-.812,2.939,.232,.643)
  for(let j=-2;j<=2;j++){
    box(scene,'#538178',j*.573,.69,-1.094,.557,.499,.159).rotation.x=-.109
    box(scene,'#8eb79b',j*.573,.449,-.794,.566,.132,.499)
  }
  for(const s of [-1,1]){
    box(scene,'#82503f',s*1.839,.568,-.809,.568,1.136,.574)
    box(scene,'#fed298',s*1.839,1.141,-.79,.6,.046,.636)
    for(let j=0;j<3;j++){
      box(scene,'#db9064',s*1.839,.234+.345*j,-.501,.533,.319,.054)
      box(scene,navy,s*1.839,.278+.345*j,-.464,.138,.019,.023)
    }
  }
  scene.add(sculpt('새벽 근무가 끝난 교대실',({sweep,shell,oval,panel})=>{
    // 선반의 물통과 종이컵, 작은 동백 화분
    const bottleX=-1.869
    shell('#78bacb',[[1.155,.147,.15,-.813,bottleX],[1.203,.165,.161,-.813,bottleX],
      [1.531,.165,.162,-.813,bottleX],[1.572,.091,.094,-.813,bottleX],[1.593,.065,.061,-.813,bottleX]])
    shell(teal,[[1.585,.071,.071,-.813,bottleX],[1.624,.071,.071,-.813,bottleX],[1.625,0,0,-.813,bottleX]])
    shell('#fbf0df',[[1.175,.168,.164,-.813,bottleX],[1.366,.168,.164,-.813,bottleX]])
    for(const x of [-1.662,-1.792])shell(cream,[[1.16,.041,.044,-.584,x],[1.271,.059,.058,-.584,x]])
    shell('#c35d4c',[[1.149,.108,.102,-.702,1.854],[1.395,.165,.155,-.702,1.854]])
    for(let j=0;j<11;j++){
      const x=1.84+.147*sin(j*4.27),y=1.511+.219*(.5+.5*cos(j*3.518)),z=-.69+.137*cos(1.52*j)
      sweep(teal,[[1.846,1.337,-.712],[x,y,z]],.008)
      oval(j%2?'#4a9467':'#95bb69',x,y-.07,z,.052,.089,.043,sin(j*3.847))
      for(let k=0;k<5;k++)oval(j%2?'#ff7e72':cream,x+.034*sin(TAU*k/5),y+.034*cos(TAU*k/5),z,.033,.032,.024)
      oval(gold,x,y,z+.017,.021,.021,.018)
    }
    for(const s of [-1,1]){
      sweep('#463946',[[s*1.368,3.088,-.651],[s*1.368,2.217,-.651]],.007)
      shell('#27746a',[[2.123,.188,.188,-.651,s*1.368],[2.244,.099,.099,-.651,s*1.368],
        [2.269,.042,.043,-.651,s*1.368]])
      oval('#fff1ad',s*1.368,2.114,-.651,.157,.042,.157)
    }
    // 3차원 줄과 교대실의 작은 축하 깃발
    const line=[]
    for(let k=-12;k<=12;k++){
      const x=k*.245,y=2.382+.114*cos(x*2.495)
      line.push([x,y,-1.021])
      if(k%2)panel([teal,orange,cream][(k+13)%3],[[x-.121,y,-1.025],[x+.121,y,-1.025],[x,y-.167,-1.024]])
    }
    sweep(ink,line,.007,.006,[0,0,1],false,56,5)
  }))
  const halo=decal(g=>{
    const grad=g.createRadialGradient(64,64,0,64,64,64)
    grad.addColorStop(0,'#fff5c5');grad.addColorStop(.21,'#ffdd86a8');grad.addColorStop(1,'#ffbf4500')
    g.fillStyle=grad;g.fillRect(0,0,128,128)
  },128,128)
  halo.depthWrite=false;halo.alphaTest=0;halo.blending=T.AdditiveBlending
  for(let k=-6;k<=6;k++){
    const x=k*.49,y=2.358+.114*cos(x*2.495)
    plane(scene,halo,x,y,-.984,.199,.199)
  }
  const dust=new T.InstancedMesh(new T.SphereGeometry(.007,6,4),
    new T.MeshBasicMaterial({color:'#ffe6a9',transparent:true,opacity:.62,depthWrite:false}),52)
  const mote=new T.Object3D()
  dust.frustumCulled=false
  scene.add(dust)
  return t=>{
    flash.intensity=3.9*sin(PI*ease(t,19.218,19.439))**2
    for(let j=0;j<dust.count;j++){
      mote.position.set(2.27*sin(5.791*j)+.108*sin(t*.667+j),.254+((j*.729+t*.053)%2.293),-.92+.924*cos(j*4.21))
      mote.scale.setScalar(.62+.413*sin(j*2.419+t*1.349))
      mote.updateMatrix()
      dust.setMatrixAt(j,mote.matrix)
    }
    dust.instanceMatrix.needsUpdate=true
  }
}

// 두 사람의 손은 같은 좌표계에서 어깨의 한 점을 따라간다.
function shoulder(from,to,side,rest,amount,lift=0){
  const place=to.root.localToWorld(new T.Vector3(.215*side,1.349+lift,.058))
  return from.root.worldToLocal(place).lerp(new T.Vector3(...rest),1-amount).toArray()
}


// 가슴에 손을 대거나 어깨를 토닥일 때는 손가락이 아래팔의 연장선과 다른 쪽을 향한다.
// 손목의 회전을 먼저 정한 뒤, 기존 리그의 상완·하완 길이로 팔꿈치를 다시 푼다.
function gesture(actor,side,action='pat'){
  const chest=action==='heart',peace=action==='peace'
  const {root}=actor
  const joint=name=>root.children.filter(o=>o.name===name)[side>0?1:0]
  const upper=joint('sleeve'),lower=joint('forearm')
  const grip=side>0?actor.handR:actor.handL,palm=grip.children[0]
  const axis=new T.Vector3(),down=new T.Vector3(0,-1,0)
  const wrist=new T.Vector3(),elbow=new T.Vector3(),pole=new T.Vector3()
  const q=new T.Quaternion(),basis=new T.Matrix4()
  if(peace)twoFingers(palm)
  function position(part,a,b,length){
    part.position.copy(a)
    axis.subVectors(b,a)
    part.scale.y=axis.length()/length
    part.quaternion.setFromUnitVectors(down,axis.normalize())
  }
  return amount=>{
    if(amount<=0)return
    if(action==='press'){
      q.setFromEuler(new T.Euler(0,0,-1.069)).premultiply(root.quaternion.clone().invert())
    }else if(peace){
      basis.makeBasis(new T.Vector3(0,0,-1),new T.Vector3(-.138,-.99,0),new T.Vector3(-.99,.138,0))
      q.setFromRotationMatrix(basis).normalize().premultiply(root.quaternion.clone().invert())
    }else if(chest){
      basis.makeBasis(new T.Vector3(0,0,1),new T.Vector3(.8,-.6,0),new T.Vector3(.6,.8,0))
      q.setFromRotationMatrix(basis)
    }else{
      q.setFromEuler(new T.Euler(-.934,side*PI/2,0))
      q.premultiply(root.quaternion.clone().invert())
    }
    palm.quaternion.slerp(q,amount)
    palm.morphTargetInfluences[1]=mix(.75,peace?0:.128,amount)
    if(peace)palm.morphTargetInfluences[0]=amount
    wrist.set(0,.058,0).applyQuaternion(palm.quaternion).add(grip.position)
    const shoulder=upper.position
    axis.subVectors(wrist,shoulder)
    const dist=Math.max(axis.length(),.001)
    axis.normalize()
    pole.set(side*.69,-.81,chest?.183:-.64)
    pole.addScaledVector(axis,-axis.dot(pole)).normalize()
    const length=Math.max(.519,dist*1.002),a=length*.524,b=length-a
    const projection=(dist*dist+a*a-b*b)/(2*dist)
    elbow.copy(shoulder).addScaledVector(axis,projection)
      .addScaledVector(pole,Math.sqrt(Math.max(0,a*a-projection*projection)))
      .lerp(lower.position,1-amount)
    position(upper,shoulder,elbow,.322)
    position(lower,elbow,wrist,.247)
  }
}


// 준호의 오른손에서만 펼친 자세를 손가락 두 개를 세운 모양으로 바꾼다.
// 모델이 공유하는 원본 손과 민재의 기본 동작은 그대로 둔다.
function twoFingers(palm){
  const g=palm.geometry=palm.geometry.clone()
  const [open,closed]=g.morphAttributes.position
  const [nOpen,nClosed]=g.morphAttributes.normal
  // 같은 손가락 면의 정점들은 한 방향으로 움직여야 장갑이 갈라지지 않는다.
  const part=Array.from({length:open.count},(_,i)=>i)
  const find=i=>part[i]===i?i:part[i]=find(part[i])
  const index=g.index.array
  for(let i=0;i<index.length;i+=3){
    const a=find(index[i])
    part[find(index[i+1])]=a
    part[find(index[i+2])]=a
  }
  const centers=new Map()
  for(let i=0;i<open.count;i++){
    const key=find(i)
    if(!centers.has(key))centers.set(key,{y:0,z:0,n:0})
    const c=centers.get(key)
    c.y+=open.getY(i);c.z+=open.getZ(i);c.n++
  }
  for(let i=0;i<open.count;i++){
    const {y:sumY,z:sumZ,n}=centers.get(part[i])
    const x=open.getX(i),y=open.getY(i),z=open.getZ(i)
    if(sumZ>0&&sumY/n<-.032){
      const f=ease(-y,.012,.088)
      open.setXYZ(i,x,y-.011*f,z+.021*f*(sumZ/n>.03?1:-1))
    }else{
      const f=sumY/n<-.032?.796:1
      open.setXYZ(i,closed.getX(i),closed.getY(i)*f,closed.getZ(i))
      nOpen.setXYZ(i,nClosed.getX(i),nClosed.getY(i),nClosed.getZ(i))
    }
  }
}

function lens(actor,x,amount){
  if(!amount)return
  const iris=actor.head.getObjectByName('iris')
  const a=iris.morphTargetInfluences,lid=actor.head.getObjectByName('eyes').morphTargetInfluences
  lid[0]=a[0]=mix(a[0],0,amount)
  iris.visible=a[0]<.75
  const y=.44
  const gaze=[(1-x)*(1-y),(1-x)*y,x*(1-y),x*y]
  for(let k=0;k<4;k++)a[k+1]=mix(a[k+1],gaze[k],amount)
}


// 렌즈는 로컬 +Z를 향한다. 손에 들었을 때와 삼각대에 걸었을 때 같은 카메라를 쓴다.
const seat=[0,1.251,2.869]
function keepsake(scene){
  const camera=group(scene),stand=group(scene,seat[0],0,seat[2])
  camera.name='성호의 카메라'
  stand.name='교대실 삼각대'
  const metal='#b7c7c9',black='#202532',leather='#693f31'
  const steel=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,metalness:.26,roughness:.39})
  box(camera,black,0,0,0,.272,.156,.097)
  box(camera,leather,0,-.007,0,.276,.099,.106)
  box(camera,metal,0,.062,0,.283,.038,.105)
  box(camera,metal,0,-.072,0,.282,.018,.103)
  box(camera,black,.026,.088,-.005,.081,.027,.071)
  box(camera,'#394759',.026,.088,.033,.051,.011,.009)
  box(camera,black,-.096,.054,.056,.059,.027,.012)
  box(camera,'#fbf7d3',-.096,.055,.063,.045,.018,.004)
  box(camera,'#231c24',-.111,-.005,.057,.043,.109,.027)
  box(camera,leather,-.111,-.005,.072,.032,.102,.007)
  box(camera,black,.018,.001,-.059,.181,.111,.012)
  box(camera,'#39656c',.018,.001,-.067,.158,.09,.008)
  camera.add(sculpt('렌즈와 셔터, 가죽 손목끈',({grid,oval,shell,sweep})=>{
    /** @type {[number,number,string][]} */
    const rings=[
      [.049,.082,metal],[.06,.086,metal],[.066,.086,black],[.071,.077,black],
      [.078,.079,metal],[.091,.079,black],[.113,.076,black],[.117,.076,metal],
      [.122,.074,black],[.128,.071,black],[.128,.058,'#141d25'],[.122,.051,'#347583'],
      [.116,.046,'#0f2635'],[.112,.021,'#1c455a'],[.109,0,'#111b31']
    ]
    grid(52,rings.length-1,(u,_v,j)=>{
      const [z,r,c]=rings[j],a=u*TAU
      return [new T.Vector3(.015+r*sin(a),-.006+r*cos(a),z),c]
    })
    for(let j=0;j<36;j++){
      const a=TAU*j/36,x=.015+.077*sin(a),y=-.006+.077*cos(a)
      sweep('#34404b',[[x,y,.087],[x,y,.111]],.0022,.002,[1,0,0],false,2,4)
    }
    oval('#8ee4f7',-.006,.018,.124,.016,.007,.003,.666)
    oval(cream,.026,-.031,.119,.005,.005,.003)
    for(const x of [-.102,.096]){
      shell(black,[[.08,.024,.024,0,x],[.093,.024,.024,0,x],[.093,.019,.019,0,x]])
      shell(x<0?'#eab05c':metal,[[.094,.02,.02,0,x],[.102,.02,.02,0,x],[.102,0,0,0,x]])
    }
    sweep(leather,[[.132,.037,.001],[.157,.022,.017],[.189,-.086,0],[.16,-.191,-.003],
      [.147,-.141,-.03],[.152,-.025,-.019],[.132,.023,0]],.005,.008,[0,0,1],false,26)
  },steel))
  const light=at(camera,new T.Mesh(new T.SphereGeometry(.013,16,12),new T.MeshBasicMaterial({color:'#ff2b18'})),.111,.028,.055)
  const halo=decal(g=>{
    const gradient=g.createRadialGradient(64,64,2,64,64,64)
    gradient.addColorStop(0,'#fff6b3');gradient.addColorStop(.18,'#ff4839ed');gradient.addColorStop(1,'#ff000000')
    g.fillStyle=gradient;g.fillRect(0,0,128,128)
  },128,128)
  halo.depthWrite=false
  halo.alphaTest=0
  halo.blending=T.AdditiveBlending
  const glow=plane(camera,halo,.111,.028,.072,.117,.117)
  stand.add(sculpt('삼각대와 고정 손잡이',({shell,sweep,oval})=>{
    shell(black,[[.701,.025,.025],[1.117,.025,.025],[1.123,.063,.063],[1.158,.063,.063],[1.16,0,0]])
    shell(metal,[[.861,.026,.026],[1.048,.026,.026]])
    shell(ink,[[.763,.058,.058],[.809,.058,.058]])
    for(let i=0;i<3;i++){
      const a=.414+i*TAU/3
      const p=y=>[sin(a)*(.051+.367*(.796-y)),y,cos(a)*(.051+.367*(.796-y))]
      sweep(black,[p(.788),p(.31)],.025)
      sweep(metal,[p(.33),p(.024)],.016)
      sweep('#c7793f',[p(.361),p(.319)],.027)
      sweep(ink,[[0,.607,0],p(.422)],.008)
      oval(black,...p(.017),.032,.021,.032)
    }
    sweep(black,[[0,1.135,0],[.079,1.134,.046],[.204,1.017,.225]],.012)
    sweep(leather,[[.148,1.065,.142],[.212,1.012,.231]],.024)
  },steel))
  box(stand,metal,0,1.16,0,.181,.016,.088)
  return {camera,stand,tick(t){
    const phase=Math.max(0,t-14.136)
    const blink=t>=14.136&&t<19.297&&((phase*1.571+phase*phase*.172)%1)<.512
    light.material.color.set(blink?'#ff3b21':'#62282e')
    glow.visible=blink
  }}
}

// 사진을 찍는 사람 뒤편. 삼각대 구도에서는 프레임 밖으로 빠진다.
function lockers(scene){
  const room=group(scene)
  box(room,'#e5ad77',0,1.63,4.759,15,6,.14)
  box(room,'#48807b',0,.52,4.668,15,1.128,.105)
  box(room,'#c58c57',0,-.041,4.17,12,.082,1.341)
  box(room,'#96523a',0,1.083,4.593,15,.054,.091)
  box(room,'#9c6347',0,.057,4.598,15,.122,.089)
  box(room,'#835237',0,2.875,4.611,15,.107,.118)
  box(room,'#ae7450',-1.668,.628,4.096,1.141,.089,.476)
  for(const x of [-2.118,-1.217]){
    box(room,'#764433',x,.304,4.085,.083,.618,.372)
    box(room,'#d29761',x,.957,4.269,.081,.656,.092)
  }
  box(room,'#c4825b',-1.664,1.037,4.265,1.145,.162,.099)
  const steel='#536e76'
  const tags=['다온','성호','민재','준호']
  for(let i=0;i<4;i++){
    const x=-.941+i*.44
    box(room,steel,x,1.027,4.393,.444,2.058,.428)
    box(room,i===1?'#9ecabf':'#73aaa2',x,1.024,4.162,.423,2.004,.053)
    for(let k=0;k<4;k++)box(room,steel,x,1.911-k*.043,4.127,.214,.014,.023)
    box(room,ink,x+.158,1.053,4.124,.051,.205,.048)
    box(room,'#e3ba70',x+.158,1.064,4.093,.032,.041,.014)
    const tag=decal((g,w,h)=>{
      g.fillStyle=cream;g.fillRect(0,0,w,h)
      words(g,tags[i],w/2,h/2,51,teal,w*.74)
    },168,68)
    plane(room,tag,x,1.576,4.123,.235,.098).rotation.y=PI
  }
  box(room,'#805341',1.779,1.756,4.536,1.978,1.49,.152)
  plane(room,decal((g,w,h)=>{
    const sunrise=g.createLinearGradient(0,0,0,h)
    sunrise.addColorStop(0,'#9489b1');sunrise.addColorStop(.708,'#ffe6a1')
    g.fillStyle=sunrise;g.fillRect(0,0,w,h)
    for(let i=0;i<17;i++){
      g.fillStyle=i%2?'#805f75':'#756181'
      g.fillRect(38*i,215+27*sin(i*23),39,161)
    }
  },640,312),1.779,1.756,4.452,1.87,1.39).rotation.y=PI
  box(room,'#805341',1.779,1.756,4.425,.05,1.435,.041)
  box(room,'#81523c',1.779,1.319,4.425,1.905,.051,.051)
  const clock=decal(g=>{
    const disk=(r,c)=>{g.fillStyle=c;g.beginPath();g.arc(160,160,r,0,TAU);g.fill()}
    disk(159,ink);disk(147,cream)
    for(let j=0;j<12;j++){
      const a=TAU*j/12
      g.fillStyle=ink;g.fillRect(156+123*cos(a),156+123*sin(a),8,8)
    }
    g.beginPath();g.lineWidth=11;g.strokeStyle=ink;g.lineCap='round'
    g.moveTo(160,53);g.lineTo(160,160);g.lineTo(201,231);g.stroke()
    disk(11,orange)
  },320,320)
  plane(room,clock,-1.559,1.884,4.627,.516,.516).rotation.y=PI

  // 마지막 교대가 끝나면 건넬 작은 꽃다발. 접힌 포장지와 리본, 편지를 함께 둔다.
  const bouquet=group(room,-1.646,.679,4.117)
  bouquet.rotation.y=PI
  bouquet.add(sculpt('퇴근길 꽃다발',({shell,sweep,oval,panel})=>{
    shell('#d08052',[[0,.076,.071],[.114,.064,.057],[.242,.145,.119],[.423,.217,.173]])
    for(let j=0;j<8;j++){
      const a=j*PI/4
      panel(j%2?'#ffce81':'#f6ac68',[[.101*cos(a),.161,.091*sin(a)],
        [.212*cos(a-.55),.389,.176*sin(a-.55)],[.24*cos(a),.483,.186*sin(a)],
        [.209*cos(a+.52),.397,.179*sin(a+.52)]])
    }
    for(let i=0;i<15;i++){
      const a=i*2.4,x=.175*cos(a),z=.138*sin(a),y=.541+.068*sin(i*1.783)
      sweep(teal,[[.03*cos(a),.243,.031*sin(a)],[x,y,z]],.008,.008,[0,0,1],false,4,4)
      oval(i%2?'#39775f':'#689b59',x,y-.064,z,.049,.113,.036,.86*sin(i),9,5)
      for(let k=0;k<5;k++){
        const b=k*TAU/5
        oval([cream,'#ff826c','#ffdd72'][i%3],x+.036*cos(b),y+.036*sin(b),z,.039,.021,.028,b,8,5)
      }
      oval('#f58535',x,y,z+.023,.023,.023,.016,0,10,6)
    }
    shell('#cb4140',[[.134,.093,.079],[.18,.111,.092]])
    for(const s of [-1,1])sweep('#dc5353',[[0,.167,.089],[s*.114,.209,.117],[s*.123,.159,.107],
      [0,.164,.094],[s*.062,.049,.092]],.018,.006)
    oval('#af343e',0,.16,.123,.029,.027,.016)
  }))
  const note=decal((g,w,h)=>{
    g.fillStyle=cream;g.fillRect(0,0,w,h)
    words(g,'고맙습니다',w*.5,h*.5,52,'#963938',w*.864)
  },280,91)
  plane(bouquet,note,0,.338,.182,.252,.085).rotation.z=.109

  return room
}

function handAt(actor,item,offset,rest,contact){
  if(contact===0)return rest
  const location=item.localToWorld(new T.Vector3(...offset))
  return actor.root.worldToLocal(location).lerp(new T.Vector3(...rest),1-contact).toArray()
}

function family(scene){
  const crew=group(scene)
  const daon=makeWorker('leader'),father=makeWorker('father')
  const minjae=makeWorker(),junho=makeWorker('partner')
  const together=gesture(father,1),peace=gesture(junho,1,'peace')
  const push=gesture(minjae,-1,'press')
  const gratitude=gesture(father,-1,'heart')
  const {camera,stand,tick}=keepsake(scene)
  const reverse=lockers(scene)
  const shade=decal(g=>{
    const grad=g.createRadialGradient(64,64,0,64,64,64)
    grad.addColorStop(0,'#44253899');grad.addColorStop(1,'#44253800')
    g.fillStyle=grad;g.fillRect(0,0,128,128)
  },128,128)
  shade.alphaTest=0;shade.depthWrite=false
  for(const actor of [daon,father,minjae,junho]){
    crew.add(actor.root)
    plane(actor.root,shade,0,.009,.03,.796,.524).rotation.x=-PI/2
  }
  const f=father.root,m=minjae.root,d=daon.root,j=junho.root
  function handover(t){
    const raise=ease(t,4.823,6.069)-ease(t,6.797,7.976)
    const turn=ease(t,6.495,8.497),look=ease(t,7.186,8.722)
    const request=ease(t,7.756,8.97),catchBase=ease(t,8.554,9.42)
    const give=ease(t,9.367,10.031),take=ease(t,9.469,10.489)
    const invite=ease(t,10.129,10.944)-ease(t,11.546,12.081)
    const nod=sin(PI*ease(t,10.443,11.97))
    f.position.set(-.391,0,1.878-.134*turn)
    f.rotation.y=PI-.285-.951*turn
    m.position.set(.454-.039*request,0,.312+1.449*look)
    m.rotation.y=-.276-1.752*look
    // 동료들을 향한 카메라를 아버지의 손에서 민재의 두 손으로 옮긴다.
    const start=f.localToWorld(new T.Vector3(.005,1.078+.396*raise+.107*turn,.387-.085*raise))
    camera.position.copy(start).lerp(new T.Vector3(.184,1.133,1.387),take)
    camera.rotation.set(-.038*raise,PI-.204+.204*look,.037*(1-raise)*(1-look))
    const release=ease(t,7.56,8.283)
    father.animate(t+.143,{
      smile:.581+.336*give,pitch:.023-.049*raise+.119*turn-.149*give+.255*nod,
      yaw:.032-.268*turn-.122*give,talk:.817*ease(t,4.077,4.354)*(1-ease(t,6.129,6.573)),
      left:handAt(father,camera,[-.155,-.016,-.021],[-.229,.901,.188],1-release),
      right:handAt(father,camera,[.154,.016,-.031],[.218,.936,.175],1-give)
    })
    minjae.animate(t+.426,{
      walk:.982*sin(PI*look),smile:.316+.577*give,
      pitch:.159*request-.202*take,yaw:.337*look+.389*take-.62*invite,
      talk:.834*ease(t,8.068,8.38)*(1-ease(t,11.371,11.803)),
      left:handAt(minjae,camera,[-.143,.016,-.001],[-.212-.409*invite,.88+.346*invite,.202-.112*invite],request-.996*invite),
      right:handAt(minjae,camera,[.018,-.093,.002],[.231,.91,.188],catchBase)
    })
    const hand=minjae.handL.children[0]
    hand.morphTargetInfluences[0]=invite*.689
    hand.morphTargetInfluences[1]*=1-invite
  }
  function timer(t){
    const lock=ease(t,12.094,13.356),move=ease(t,13.354,13.957)
    const press=ease(t,13.998,14.192)-ease(t,14.207,14.404)
    const release=ease(t,14.482,15.104)
    const clear=ease(t,15.001,16.157)
    m.position.set(.461+.582*clear,0,3.055-.913*clear)
    m.rotation.y=-1.994-.913*clear
    camera.position.set(.123*(1-lock),seat[1]+.105*(1-lock),seat[2]+.018*(1-lock))
    camera.rotation.set(0,PI,.039*(1-lock))
    minjae.animate(t+.426,{
      smile:.567+.33*release,yaw:.306-.56*clear,pitch:.207+.072*move-.274*release,
      talk:.571*ease(t,14.51,14.716)*(1-ease(t,15.383,15.692)),walk:.934*sin(PI*clear),
      left:handAt(minjae,camera,[-.151,.003+.17*move-.033*press,-.005],[-.258,.839,.105],1-release),
      right:handAt(minjae,camera,[.153,-.016,-.038],[.222,.835,.146],1-ease(t,13.302,14.06))
    })
    push(move*(1-release))
  }
  function photo(t){
    t=Math.min(19.31,t)
    const walk=ease(t,15.68,18.397),pivot=ease(t,17.342,18.612)
    const approach=ease(t,16.093,17.947)
    const join=ease(t,17.967,18.761),pose=ease(t,18.084,18.973)
    const heart=ease(t,16.014,17.086)-ease(t,17.197,18.741)
    const welcome=sin(PI*ease(t,16.331,18.32))
    const look=ease(t,18.503,19.183)
    d.position.set(-.827+.054*join,0,-.05+.095*join)
    d.rotation.y=.494-.273*join
    j.position.set(.853-.073*join,0,-.091+.14*join)
    j.rotation.y=-.57+.334*join
    f.position.set(-.281+.031*join,0,.131)
    f.rotation.y=.162+.271*welcome-.113*join
    m.position.set(1.042-.779*approach,0,2.187-2.013*walk)
    m.rotation.y=-2.812+2.743*pivot
    daon.animate(t+.259,{smile:.838+.162*join,yaw:.236-.027*join,
      left:[-.258-.137*pose,.798+.702*pose,.175+.095*pose],wave:pose,
      right:[.203,.836+.166*join,.186+.041*join]})
    junho.animate(t+.753,{smile:.738+.26*pose,yaw:-.161+.345*join,
      talk:.672*ease(t,16.71,17.095)*(1-ease(t,18.351,18.906)),
      left:[-.197,.835+.115*join,.169+.074*join],
      right:[.236+.132*pose,.879+.59*pose,.161+.101*pose]})
    peace(pose)
    minjae.animate(t+.271,{smile:.731+.261*join,walk:Math.min(1,1.164*sin(PI*walk)),
      yaw:-.378*sin(PI*pivot)+.031*pose,pitch:.094*(1-join)-.015*join})
    father.animate(t+.986,{
      smile:.579+.421*join,yaw:.358*(1-look)+.201*welcome,
      pitch:-.046+.104*sin(PI*ease(t,17.592,18.572)),
      left:[-.215+.22*heart,.796+.38*heart,.148+.032*heart],
      right:shoulder(father,minjae,-1,[.214,1.031+.092*welcome,.228],join)
    })
    gratitude(heart)
    together(join)
    lens(daon,.574,look)
    lens(father,.528,look)
    lens(minjae,.469,look)
    lens(junho,.415,look)
  }
  return t=>{
    crew.visible=t>=4
    camera.visible=t>=4&&t<16
    stand.visible=t>=12&&t<16
    reverse.visible=t>=4&&t<16
    tick(t)
    if(t<4)return
    d.visible=j.visible=t>=16
    m.visible=t>=7.264
    f.visible=t<12||t>=16
    if(t<12)handover(t)
    else if(t<16)timer(t)
    else photo(t)
  }
}

export function makeFinale(scene){
  const ambience=lounge(scene),cards=board(scene),actors=family(scene)
  return ({t,aspect,camera})=>{
    t=Math.min(Math.max(0,t),20.3)
    const narrow=aspect<.928
    ambience(t)
    cards(t,narrow)
    actors(t)
    if(t<4){
      // 마지막 편지의 라디오에서 출발해 다섯 장을 모두 보여 준다.
      const a=ease(t,.326,3.469)
      const x=mix(narrow?0:.267,0,a),y=1.616+mix(narrow?-.456:-.262,.032,a)
      const distance=mix(.938,narrow?3.356:2.347,a)
      const span=mix(.597,narrow?1.328:1.856,a)
      view(camera,aspect,[x+.071-.118*a,y+.056,-1.249+distance],[x,y,-1.249],37,span,.093)
    }else if(t<8){
      const a=ease(t,4,7.983)
      view(camera,aspect,[-.891+.846*a,1.465,.119],[-.369+.264*a,1.271,1.756],45,1.161+.386*a,.092)
    }else if(t<12){
      const a=ease(t,8,11.942)
      view(camera,aspect,[.082-.38*a,1.401,-.479],[.013,1.301,1.576],37.29,1.726,.093)
    }else if(t<14.62){
      const a=ease(t,12,14.62)
      view(camera,aspect,[-.374+.246*a,1.418,1.127+.123*a],[.169,1.311,2.891],44-1.971*a,1.431,.083)
    }else if(t<16){
      const a=ease(t,14.62,16)
      view(camera,aspect,[-.19+.087*a,1.334,2.032+.126*a],[0,1.23,2.824],34,.529,.076)
    }else{
      // 마지막 쇼트는 셀프타이머를 맞춘 카메라의 실제 렌즈 위치에서 바라본다.
      view(camera,aspect,[seat[0],seat[1],seat[2]-.128],[0,narrow?1.027:1.143,.099],
        44.417,2.796,narrow?.126:.099)
    }
  }
}
