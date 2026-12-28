import * as T from './vendor/three.module.js'
import {makeCook} from './cast.js'
import {sculpt} from './minjae.js'
import {prop} from './props.js'
import {ticket} from './special.js'
import {group,box,plane,decal,at,words,view,ease,mix} from './kit.js'

const {sin,cos,PI}=Math,tau=2*PI
const top=.96,ink='#273f41',mint='#206b61',clay='#a34327',gold='#f9bb52',cream='#fff4d6'
const wood='#915034',apricot='#d99056',blue='#407f84',iron='#37494c'
const vector=(...p)=>new T.Vector3(...p)

// 주방의 타일, 선반과 반복되는 작은 소품은 모양별로 한 번씩 그린다.
function fixtures(parent){
  const color=new T.Color(),scale=vector(),angle=new T.Euler()
  const shapes=[new T.BoxGeometry(),new T.CylinderGeometry(1,1,1,24),new T.SphereGeometry(1,12,8)]
  const lists=shapes.map(()=>[])
  const append=(n,c,x,y,z,w,h,d,rx=0,ry=0,rz=0)=>{
    const m=new T.Matrix4().makeRotationFromEuler(angle.set(rx,ry,rz))
    lists[n].push([m.scale(scale.set(w,h,d)).setPosition(x,y,z),c])
  }
  return {
    plank:(...args)=>append(0,...args),oval:(...args)=>append(2,...args),
    tube:(c,x,y,z,r,h,rx=0,rz=0)=>append(1,c,x,y,z,r,h,r,rx,0,rz),
    finish(){
      const material=new T.MeshLambertMaterial()
      for(const [i,rows] of lists.entries()){
        if(!rows.length)continue
        const batch=new T.InstancedMesh(shapes[i],material,rows.length)
        rows.forEach(([m,c],j)=>{
          batch.setMatrixAt(j,m)
          batch.setColorAt(j,color.set(c))
        })
        batch.receiveShadow=true
        parent.add(batch)
      }
    }
  }
}

function kitchen(scene){
  scene.background=new T.Color('#ffd8a4')
  scene.fog=new T.Fog('#fbc794',7.8,15)
  scene.add(new T.HemisphereLight('#fff3db','#f4cbb5',1.553))
  const sun=at(scene,new T.DirectionalLight('#ffe1b1',1.46),-3.81,6.5,-2.16)
  Object.assign(sun.shadow.camera,{top:3.7,bottom:-3.7,left:-4.3,right:4.3,near:.2,far:14})
  sun.shadow.bias=-.0004;sun.shadow.normalBias=.009
  sun.shadow.mapSize.set(1024,1024)
  sun.castShadow=true
  at(scene,new T.DirectionalLight('#eef9ff',.74),1.8,2.3,4.9)
  const f=fixtures(scene),{plank,tube}=f
  plank('#c89664',0,-.08,0,18,.14,14)
  for(let j=0;j<22;j++)plank(j%2?'#bf8354':'#cf945b',j*.47-4.965,0,0,.466,.01,10)
  plank('#bed1ba',0,1.7,-3.48,15,4,.21)
  for(let j=0;j<41;j++)for(let k=0;k<9;k++){
    plank(['#9fcdc7','#accdc0','#c5ddc8','#afcec6'][(j+3*k)%4],.293*j-5.87+k%2*.145,.98+.173*k,-3.36,.287,.164,.041)
  }
  plank(mint,0,.44,-3.11,13,.88,.616)
  plank(wood,0,.912,-3.043,13,.086,.75)
  for(let k=-12;k<=12;k++){
    plank(blue,k*.487,.45,-2.779,.477,.68,.055)
    plank('#dea96d',k*.487,.719,-2.737,.134,.027,.018)
  }
  for(const side of [-1,1]){
    const x=3.42*side
    plank(wood,x,1.054,-.72,.847,2.11,4.43)
    for(let j=-4;j<=4;j++){
      plank(j%2?'#b85e3a':'#a95633',side*2.971,1.015,-.842+j*.477,.052,2.021,.468)
    }
    plank(wood,side*1.972,1.729,-3.184,2.846,.07,.327)
    for(let j=0;j<4;j++){
      const X=side*(.91+j*.336)
      for(let k=0;k<3+j;k++){
        tube(cream,X,1.796+.036*k,-3.139,.141,.04)
        tube(mint,X,1.82+.036*k,-3.139,.136,.012)
      }
      tube(j%2?clay:'#f5a43a',X,1.102,-3.033,.087,.277)
      tube(cream,X,1.258,-3.033,.093,.043)
      tube(cream,X,1.082,-3.033,.088,.067)
    }
  }
  // 배식대에 가려지지 않는 부분에는 오븐, 국솥과 채소 바구니를 둔다.
  plank(iron,0,.491,-2.978,1.15,.932,.795)
  plank('#242e34',0,.54,-2.581,.792,.401,.022)
  for(let j=-2;j<=2;j++)tube(j===2?gold:cream,j*.171,.836,-2.556,.037,.037,PI/2)
  plank('#ddb16e',0,1.91,-3.253,1.293,1.514,.128)
  plank('#ffe4a1',0,1.91,-3.166,1.178,1.396,.054)
  for(const j of [-1,0,1])plank(wood,j*.556,1.88,-3.12,.028,1.398,.036)
  plank(wood,0,1.96,-3.122,1.172,.04,.038)
  const cooks=group(scene)
  const chef=makeCook()
  const cook=at(cooks,chef.root,-.071,.078,0)
  cook.scale.setScalar(.884)
  cook.rotation.y=.19
  const rack=fixtures(cooks)
  rack.plank(wood,0,.785,.427,6.6,.23,.59)
  rack.plank('#cc8d54',0,.923,.427,6.65,.069,.633)
  for(const side of [-1,1]){
    const x=side*1.55
    for(let j=0;j<4;j++){
      const X=x+.227*j*side
      rack.tube(j%2?mint:clay,X,1.08,.404,.09,.254)
      rack.tube(cream,X,1.214,.404,.095,.033)
      rack.tube('#f8d787',X,1.081,.404,.091,.093)
    }
  }
  for(let i=0;i<6;i++){
    rack.tube(cream,-1.147,.972+i*.032,.416,.185,.028)
    rack.tube(mint,-1.147,.986+i*.032,.416,.181,.008)
  }
  rack.tube(wood,1.024,1.031,.449,.211,.157)
  for(let j=0;j<21;j++){
    const a=j*2.41
    rack.oval(['#78ae51','#56a858','#92c855'][j%3],1.024+.136*sin(a),1.147+.041*cos(3*a),.45+.121*cos(a),
      .044,.131,.046,.46*cos(a),.172*sin(a),-.55*sin(a))
  }
  // 뒤 선반의 작은 간판과 뚜껑 달린 양념 통, 대파와 고추.
  for(const x of [-1.466,1.466])rack.plank('#844a30',x,.954,-.356,2.32,.151,.489)
  const sign=plane(cooks,decal((g,w,h)=>{
    g.fillStyle='#983b26';g.fillRect(0,0,w,h)
    g.strokeStyle='#ffd99b';g.lineWidth=7;g.strokeRect(13,13,w-26,h-26)
    g.fillStyle=gold;g.beginPath();g.arc(113,107,60,0,PI);g.fill()
    g.fillRect(81,164,63,10)
    g.strokeStyle=cream;g.lineWidth=7
    for(const x of [89,112,135]){
      g.beginPath();g.moveTo(x,89);g.bezierCurveTo(x+15,72,x-14,62,x,41);g.stroke()
    }
    words(g,'한 상의 온도',432,113,91,cream,446)
  },696,220),-1.451,1.173,-.311,1.14,.323)
  sign.rotation.x=-.623
  for(const x of [-2.251,-.713,.473,.71,2.133,2.387]){
    rack.tube(x>0?mint:clay,x,1.153,-.357,.1,.246)
    rack.tube('#efd69e',x,1.279,-.357,.103,.035)
    rack.tube(wood,x,1.302,-.357,.042,.02)
  }
  for(const x of [1.126,1.634]){
    rack.tube(apricot,x,1.094,-.351,.239,.151)
    rack.tube(wood,x,1.16,-.351,.249,.046)
    for(let j=0;j<20;j++){
      const a=j*2.39
      const c=x>1.5?(j%2?'#98ad43':'#679246'):(j%3?'#ed6332':'#b53122')
      const X=x+.143*sin(a),Z=-.35+.139*cos(a)
      rack.oval(c,X,1.203+.031*cos(j*1.339),Z,.039,x>1.5?.166:.076,.047,.775*sin(a),.45*PI*cos(a),.752*cos(a))
    }
  }
  rack.finish()
  const pot=group(cooks,.573,.969,.451)
  pot.add(sculpt('무와 파를 넣은 육수 솥',({shell,sweep,oval})=>{
    shell('#93aeb2',[[.002,0,0],[.009,.241,.241],[.041,.269,.269],[.25,.269,.269],[.256,.284,.284],[.269,.284,.284],[.27,.259,.259]])
    shell('#dfaa59',[[.242,.26,.26],[.242,0,0]])
    shell('#f7ead3',[[.049,.27,.27],[.066,.27,.27]])
    for(const s of [-1,1]){
      sweep(ink,[[s*.262,.214,-.08],[s*.321,.207,-.063],[s*.32,.208,.063],[s*.262,.214,.08]],.018)
    }
    for(let i=0;i<17;i++)oval(i%2?'#fef3c8':'#77a743',.19*sin(i*2.42),.239,.188*cos(i*2.42),.034,.009,.026)
  }))
  const ladle=group(pot)
  ladle.add(sculpt('나무 손잡이 국자',({sweep,oval})=>{
    oval('#bdc9c3',0,0,0,.096,.033,.089)
    sweep('#657e82',[[0,0,0],[-.122,.19,.016],[-.317,.425,.007]],.012)
    sweep(wood,[[-.146,.21,.015],[-.344,.46,.007]],.026)
  }))

  const counter=group(scene)
  const table=fixtures(counter)
  table.plank(wood,0,.728,.45,9,.345,3.22)
  for(let j=0;j<18;j++)table.plank(['#e6af73','#da9957','#e3a367','#dea467'][j%4],0,.922,-1.269+.196*j,9,.076,.1935)
  for(let j=-12;j<=12;j++){
    table.plank(j%2?mint:'#276255',.375*j,.511,2.099,.369,.824,.099)
    table.plank(apricot,.375*j,.896,2.126,.381,.066,.074)
  }
  for(const side of [-1,1]){
    for(let j=0;j<9;j++){
      const x=side*(2.59+j*.093)
      table.tube(cream,x,1.036,-.24+j*.081,.049,.156)
      table.tube(mint,x,1.118,-.24+j*.081,.051,.01)
    }
  }
  table.finish()
  f.finish()
  const runner=plane(scene,decal((g,w,h)=>{
    g.fillStyle='#245853';g.fillRect(0,0,w,h)
    for(let j=0;j<h;j+=7){
      g.fillStyle=j%2?'#1b443e66':'#5077624d';g.fillRect(0,j,w,3)
    }
    for(let j=0;j<w;j+=11){
      g.fillStyle='#8fb28419';g.fillRect(j,0,2,h)
    }
    g.strokeStyle='#ecd890';g.lineWidth=3
    for(const y of [9,h-8]){
      g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke()
    }
    g.setLineDash([12,8]);g.strokeStyle='#e3cca88c';g.lineWidth=2
    for(const y of [19,h-19]){
      g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke()
    }
  },1536,320),0,top+.0015,1.274,8,.73)
  runner.rotation.x=-PI/2
  runner.material.transparent=false
  const sunshine=decal((g,w,h)=>{
    const fade=g.createLinearGradient(0,0,w,h)
    fade.addColorStop(0,'#fffdd3');fade.addColorStop(1,'#ffd27711')
    g.fillStyle=fade
    for(let j=0;j<5;j++){
      const x=j*.227*w
      g.beginPath()
      g.moveTo(x,0);g.lineTo(x+.203*w,0);g.lineTo(x+.415*w,h);g.lineTo(x+.212*w,h)
      g.fill()
    }
    g.clearRect(0,.217*h,w,.04*h)
  },1024,512)
  sunshine.depthWrite=false;sunshine.opacity=.236;sunshine.alphaTest=.005
  plane(scene,sunshine,0,top+.0006,.203,8,.196*16.8).rotation.x=-PI/2
  return (time,height,compact)=>{
    runner.position.z=onTable(height*.351)
    runner.scale.y=height>=3.6?1.157:.751
    cook.visible=sign.visible=!compact
    cooks.position.z=-1.57-.652*(height-3.32)
    const a=time*1.826
    ladle.position.set(.027+.057*sin(a),.228+.022*sin(2*a),.008+.062*cos(a))
    ladle.rotation.y=.183*sin(.65*a)
    chef.animate(time,{smile:.698+.124*sin(time*.96),yaw:.088+.13*sin(time*.8),pitch:-.375+.068*sin(time*.95),
      left:[-.158,.993,.358],right:[.239+.061*sin(a),1.344+.022*sin(2*a),.42+.092*cos(a)]})
    return [pot.position.x,pot.position.y+.265,pot.position.z+cooks.position.z]
  }
}

function sticker(parent,w,h,width,height){
  const m=decal(()=>{},width,height)
  const canvas=m.map.image,g=canvas.getContext('2d')
  const paper=plane(parent,m,0,0,0,w,h)
  let prior=''
  return {paper,draw(key,paint){
    if(key===prior)return
    prior=key
    g.clearRect(0,0,width,height)
    paint(g,width,height)
    m.map.needsUpdate=true
  }}
}
function printTicket(g,w,h,card,left){
  const pack=card.main==='box',tone=left.done?mint:pack?clay:ink
  g.fillStyle=cream;g.fillRect(0,0,w,h)
  g.fillStyle=tone;g.fillRect(0,0,w,104)
  g.fillStyle=left.done?'#bdf5d6':gold
  g.beginPath();g.roundRect(12,13,119,76,14);g.fill()
  words(g,card.label,71,52,49,ink,102)
  const order=card.first==='main'?'국수 먼저':card.first==='dumpling'?'만두 먼저':'순서 자유'
  words(g,left.done?'준비 완료':order,264,54,49,cream,218)
  g.lineWidth=4;g.strokeStyle='#deb78a'
  g.setLineDash([11,9])
  for(const y of [186,270]){
    g.beginPath();g.moveTo(16,y);g.lineTo(w-16,y);g.stroke()
  }
  g.setLineDash([])
  function line(x,y,label,yes,width=293,c=ink){
    g.lineCap='round';g.lineJoin='round';g.lineWidth=5
    g.beginPath();g.roundRect(x,y-19,38,38,6)
    if(yes){
      g.fillStyle=mint;g.fill()
      g.strokeStyle='#ffffff';g.beginPath()
      g.moveTo(x+7,y);g.lineTo(x+16,y+9);g.lineTo(x+31,y-8);g.stroke()
    }else{
      g.strokeStyle='#a38e72';g.stroke()
    }
    words(g,label,x+55+width/2,y+3,53,yes?'#527565':c,width)
  }
  if(pack){
    line(22,146,'면',!left.main,79)
    line(176,146,'국물',!left.soup,134)
  }else{
    const name=card.main==='noodle'?'잔치':'비빔'
    const text=card.count>1?name+' '+(card.count-left.main)+' / '+card.count:name+'국수'
    line(21,146,text,!left.main,291,card.main==='spicy'?clay:ink)
  }
  line(21,227,'만두 '+(card.pieces-left.pieces)+' / '+card.pieces,!left.pieces,291)
  if(card.dip)line(21,310,'간장 따로',!left.dip,291)
  else {
    g.strokeStyle='#b34731';g.lineWidth=6;g.beginPath()
    g.moveTo(25,295);g.lineTo(54,324);g.moveTo(54,295);g.lineTo(25,324);g.stroke()
    words(g,'간장 빼기',222,312,49,'#93412b',286)
  }
  if(left.done){
    g.fillStyle='#e6fbd224';g.fillRect(0,104,w,h-104)
  }
}
function clip(scene){
  const root=group(scene)
  const sheet=sticker(root,1,1,400,358)
  box(root,'#e8c586',0,0,-.016,1.039,1.046,.021)
  box(root,wood,0,.472,-.052,1.05,.148,.058)
  const f=fixtures(root)
  for(const x of [-.345,.345]){
    f.plank(iron,x,.506,.013,.094,.097,.024)
    f.plank(gold,x,.47,.032,.101,.028,.021)
    f.tube('#f5d799',x,.552,.027,.017,.023,PI/2)
  }
  f.finish()
  return {root,paint(c,left){
    const key=[c.id,c.main,c.count,c.pieces,c.dip,c.first,...c.placed].join('/')
    sheet.draw(key,(g,w,h)=>printTicket(g,w,h,c,left))
  }}
}

// 접시의 만두 개수는 실제로 놓인 수와 같다. 피에 잡은 주름, 소와 찜 자국도 함께 만든다.
function dumplings(count){
  return sculpt('찐만두 '+count+'개',({grid,shell,oval,sweep})=>{
    shell(mint,[[0,0,0],[.004,.151,.151],[.026,.195,.195],[.034,.204,.204]])
    shell(cream,[[.031,.205,.205],[.044,.205,.205],[.046,.184,.184],[.021,.142,.142],[.019,0,0]])
    shell('#bb7743',[[.046,.197,.197],[.048,.19,.19]])
    for(let i=0;i<count;i++){
      const a=count===2?.25:count===3?tau*i/3+.4:count===4?(i%2?-.235:.235):.531
      const scale=count<4?1.076:count===5?.865:.913
      const X=count===2?0:count===3?.092*sin(a):count===4?(i%2?-.082:.082):(i-2)*.039
      const Z=count===2?(i?-.081:.037):count===3?.092*cos(a):count===4?(i>1?.067:-.095):(i-2)*.062-.02
      const p=(x,y,z)=>[X+(x*cos(a)+z*sin(a))*scale,.019+y*scale,Z+(z*cos(a)-x*sin(a))*scale]
      grid(20,8,(u,v)=>{
        const b=u*PI,theta=v*tau
        const x=.078*cos(b),r=sin(b)**.74
        return [vector(...p(x,.038+r*.035*cos(theta),r*(.025+.041*sin(theta)))),
          v>.667?'#db9a52':v<.297?'#ffdd9b':'#f2bf77']
      })
      const fold=[]
      for(let j=0;j<22;j++){
        const angle=j*PI/21
        fold.push(p(.078*cos(angle),.039+.037*sin(angle),.021*sin(angle)+.006*cos(j*2.3)))
      }
      sweep('#fff3ce',fold,.0065,.009,[0,1,0],true,25,5)
      oval('#659048',-.144+.009*sin(i),.035,-.04+.019*i,.014,.006,.007,a,7,4)
    }
  })
}
function boxNoodles(){
  return sculpt('밀봉한 포장 면',({shell,sweep,oval})=>{
    shell('#dfaa59',[[0,0,0],[.001,.135,.135],[.123,.163,.163],[.132,.174,.174]])
    shell('#fef9de',[[.126,.176,.176],[.148,.176,.176],[.149,.157,.157],[.146,.142,.142],[.146,0,0]])
    shell(mint,[[.151,.146,.146],[.151,.133,.133]])
    for(let j=-2;j<=2;j++){
      const x=j*.026
      sweep('#d88732',[[x,.149,-.088],[x+.009,.149,-.053],[x-.009,.149,-.019],[x,.149,.005]],.007,.006,[0,1,0],false,12,6)
    }
    oval(mint,0,.151,.026,.094,.004,.011)
    for(let j=0;j<6;j++)oval(mint,0,.151,.034+j*.011,.091-.009*j,.003,.009)
    oval(gold,0,.151,.106,.049,.005,.008)
  })
}
function prepareFood(){
  const catalog={noodle:prop('noodle'),spicy:prop('spicy'),soup:prop('soup'),box:boxNoodles(),dip:prop('sauce')}
  for(let j=2;j<=5;j++)catalog['d'+j]=dumplings(j)
  return catalog
}
function hand(scene){
  const skin='#f4b188',pink='#e5a272'
  const arm=sculpt('접시를 받치는 서윤의 손',({sweep,oval})=>{
    oval(skin,.043,-.036,.018,.063,.035,.089,-.34)
    for(let j=0;j<4;j++){
      const x=-.024+j*.024,z=.048-.009*j
      sweep(j%2?skin:'#efac82',[[x+.034,-.044,z],[x,-.046,z-.026],[x-.023,-.037,z-.078],[x-.017,-.027,z-.113]],
        .014-j*.0005,.013,[0,1,0],true,12,7)
    }
    sweep(skin,[[.082,-.027,.066],[.024,.024,.067],[-.014,.039,.045],[-.039,.039,.026]],.019,.019,[0,1,0],true)
    oval('#f8c6ab',-.019,.054,.052,.013,.003,.008)
    sweep(pink,[[.064,-.035,.073],[.11,-.048,.168],[.174,-.107,.323],[.236,-.16,.481]],.058,.051,[0,1,0],false)
    sweep(cream,[[.143,-.077,.253],[.222,-.112,.425],[.306,-.21,.613],[.517,-.316,1.72]],.103,.093,[0,1,0],false)
    for(let j=0;j<3;j++){
      const v=j*.028
      sweep(j===2?'#dba875':'#fff6dd',[[.141+v*.51,-.071-v*.3,.248+v],[.156+v*.52,-.075-v*.3,.273+v]],.109,.101,[0,1,0],false,3,10)
    }
  })
  return at(scene,arm)
}
function haze(scene){
  const mat=decal((g,w,h)=>{
    const gradient=g.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2)
    gradient.addColorStop(0,'#fff9ebdf');gradient.addColorStop(1,'#fff9eb00')
    g.fillStyle=gradient;g.fillRect(0,0,w,h)
  },96,96)
  mat.opacity=.252;mat.depthWrite=false;mat.alphaTest=.008
  const cloud=new T.InstancedMesh(new T.PlaneGeometry(),mat,55)
  cloud.frustumCulled=false;cloud.renderOrder=2
  scene.add(cloud)
  const scale=vector(),m=new T.Matrix4(),position=vector()
  return (cam,t,centers)=>{
    let n=0
    for(const [j,[x,y,z,size]] of centers.entries()){
      for(let i=0;i<(j===0?8:5);i++){
        if(n>=55)break
        const q=(i*.241+j*.325+t*.467)%1,a=j*3.25+i*.844
        position.set(x+size*(.059*sin(a+t*.773)+.014*sin(q*7.28)),y+size*(.046+.269*q),z+size*.024*cos(a))
        const s=(.04+.077*sin(q*PI))*size
        m.compose(position,cam.quaternion,scale.set(s,s*1.65,1))
        cloud.setMatrixAt(n++,m)
      }
    }
    cloud.count=n
    cloud.instanceMatrix.needsUpdate=true
  }
}
function matShadow(){
  const material=decal((g,w,h)=>{
    const glow=g.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2)
    glow.addColorStop(0,'#2a1310c4');glow.addColorStop(.45,'#6d301e8b');glow.addColorStop(1,'#803f2100')
    g.fillStyle=glow;g.fillRect(0,0,w,h)
  },128,128)
  material.alphaTest=.01
  material.depthWrite=false
  return material
}
function station(scene,shadow){
  const root=group(scene)
  const tray=prop('tray')
  tray.scale.set(1.061,1,1.465)
  root.add(tray)
  const pad=plane(root,decal((g,w,h)=>{
    g.fillStyle='#c7864c';g.fillRect(0,0,w,h)
    for(let j=0;j<h;j+=16){
      g.fillStyle=j%32?'#eac183':'#f6cb89'
      g.fillRect(0,j,w,14)
    }
    for(let j=0;j<w;j+=42){
      g.fillStyle='#94603550';g.fillRect(j,0,4,h)
    }
    g.fillStyle='#134343'
    g.beginPath();g.arc(w/2,h/2,86,0,tau);g.fill()
    g.fillStyle='#ffcf6e'
    g.beginPath();g.arc(w/2,h/2-2,49,0,PI);g.fill();g.fillRect(218,251,76,9)
    g.strokeStyle=cream;g.lineWidth=6
    for(let i=-1;i<=1;i++){
      const x=w/2+i*17
      g.beginPath();g.moveTo(x,h/2-15);g.bezierCurveTo(x+10,h/2-26,x-11,h/2-37,x,h/2-51);g.stroke()
    }
  },512,392),0,.024,0,.885,.715)
  pad.rotation.x=-PI/2
  plane(root,shadow,0,.001,.027,1.356,1.061).rotation.x=-PI/2
  const bar=box(root,mint,0,.015,.404,.48,.037,.029)
  bar.material=bar.material.clone()
  const bag=prop('bag')
  root.add(bag)
  const order=clip(scene)
  return {root,bar,order,bag}
}
function label(parent){
  const item=sticker(parent,1,1,244,112)
  return {root:item.paper,set(i,amount,selected){
    item.draw(i+'-'+amount+'-'+selected,(g,w,h)=>{
      g.fillStyle=selected?'#ffc05b':'#fff4d8'
      g.beginPath();g.roundRect(0,0,w,h,36);g.fill()
      g.fillStyle=ink;g.beginPath();g.arc(59,56,46,0,tau);g.fill()
      words(g,String(i),59,56,64,cream)
      words(g,'×'+amount,168,58,61,ink,120)
    })
  }}
}

function atRest(scene,shadow){
  const root=group(scene)
  const card=group(root)
  box(card,'#aa7644',0,0,-.015,1.683,.346,.031)
  plane(card,decal((g,w,h)=>{
    g.fillStyle=cream;g.fillRect(0,0,w,h)
    g.strokeStyle=clay;g.lineWidth=4;g.strokeRect(11,11,w-22,h-22)
    words(g,'오늘도 수고했어요',w/2,h/2+1,73,mint,645)
    for(const x of [76,w-76]){
      for(let j=0;j<6;j++){
        const a=tau*j/6
        g.fillStyle='#f59a72';g.beginPath();g.arc(x+.15*h*cos(a),h/2+.15*h*sin(a),.091*h,0,tau);g.fill()
      }
      g.fillStyle=gold;g.beginPath();g.arc(x,h/2,.12*h,0,tau);g.fill()
    }
  },920,181),0,0,.004,1.657,.325)
  card.rotation.x=-1.154
  card.rotation.z=.025
  card.position.y=.109
  for(const side of [-1,1]){
    const setting=group(root,side*1.056,.009,0)
    const vessel=prop('water')
    vessel.scale.setScalar(1.795)
    setting.add(vessel)
    plane(setting,shadow,.008,.002,.027,.306,.271).rotation.x=-PI/2
    const chop=prop('chop')
    chop.rotation.y=side*.236
    at(setting,chop,side*.194,0,0)
  }
  return root
}
const basic={noodle:1,spicy:1,box:1.12,soup:1.4,dip:1.71}
const targetPos=vector(0,top,0),eye=vector(0,5.75,4.16)
const distance=eye.distanceTo(targetPos),pitch=(eye.y-top)/distance,depth=eye.z/distance
const onTable=y=>y*distance/(pitch*distance+y*depth)
function finishPos(source,c,id){
  const p=source.root.position,k=source.root.scale
  const used=c.placed.filter(a=>a===id).length
  let x=-.226,z=-.164,size=.817
  if(id==='soup'||used&&id===c.main)x=.108
  if(id==='dip'){x=.346;z=-.033;size=.884}
  else if(id!==c.main&&id!=='soup'){
    x=-.286+c.placed.filter(a=>/^d\d$/.test(a)).length*.286
    z=.172;size=.594
  }
  return {x:p.x+x*k.x,y:top+.03,z:p.z+z*k.z,size:size*Math.min(k.x,k.z)}
}

export function makeSpecial(scene){
  const room=kitchen(scene),foods=prepareFood(),shadow=matShadow()
  const arm=hand(scene),steam=haze(scene),closing=atRest(scene,shadow)
  const trays=Array.from({length:3},()=>station(scene,shadow))
  const slots=Array.from({length:8},()=>{
    const root=group(scene)
    const mat=fixtures(root)
    mat.tube('#a75632',0,.008,0,.211,.016)
    mat.tube('#e9b477',0,.019,0,.207,.008)
    mat.tube('#bb7148',0,.025,0,.191,.008)
    mat.tube('#f1c188',0,.029,0,.181,.006)
    mat.finish()
    return {root,badge:label(scene)}
  })
  const active=new Map(),hot=[]
  let picked=null
  const tmp=vector()
  function plate(key,id,p){
    let o=active.get(key)
    if(!o){
      o=group(scene)
      o.add(foods[id].clone())
      const base=plane(o,shadow,0,.0007,.004,.474,.433)
      base.rotation.x=-PI/2
      active.set(key,o)
    }
    o.visible=true
    o.position.set(p.x,p.y,p.z)
    o.scale.setScalar(p.size*(basic[id]||1))
    if(id==='noodle'||id[0]==='d'&&id!=='dip')hot.push([p.x,p.y+p.size*(id==='noodle'?.162:.089),p.z,p.size*.675])
    return o
  }

  return function update({s,t=0,age=0,camera,aspect,move=null,selected='',drag=null,reduced=false}){
    const time=reduced?1.316:t
    const batch=s.waves[s.wave],count=batch.cards.length
    view(camera,aspect,eye.toArray(),targetPos.toArray(),29.36,3.82)
    const compact=innerWidth<356||innerHeight<360
    const spacious=innerWidth>=962&&innerHeight>=574
    const height=distance*2*Math.tan(camera.fov*PI/360)
    const width=Math.min(5.2,height*aspect)
    const lift=reduced?0:.021*(1-ease(age,0,.58))
    const tableZ=onTable(.043*height)
    const step=width*(count===2?.372:.304)
    hot.length=0
    hot.push([...room(time,height,compact),1.47])
    for(const obj of active.values())obj.visible=false
    arm.visible=false
    const spots=[],sources=[],zones=[]
    for(const [i,rack] of trays.entries()){
      const c=batch.cards[i]
      rack.root.visible=rack.order.root.visible=!!c
      if(!c)continue
      const left=ticket(c),x=(i-(count-1)/2)*step
      const board=rack.order.root
      const w=Math.min(width*(count===2?.337:.285),height*(compact?.492:spacious?.369:.418))
      const h=Math.min(w*.998,height*(compact?.354:spacious?.248:.277))
      const up=.087*height+.5*h+lift
      board.position.set(x,top+up*depth,-up*pitch)
      board.quaternion.copy(camera.quaternion)
      board.scale.set(w,h,1)
      rack.order.paint(c,left)
      const k=Math.min(1.32,step*.892)
      rack.root.position.set(x,top+.002,tableZ)
      rack.root.scale.set(k,1,Math.min(1.193,height*.328))
      rack.bag.visible=c.main==='box'
      rack.bag.position.set(.354,.034,-.31)
      rack.bag.scale.setScalar(.443)
      const serving=move?.target===c.id
      rack.bar.material.color.set(serving?gold:left.done?mint:ink)
      if(!left.done){
        spots.push({id:c.id,x,y:top+.035,z:tableZ+.435*rack.root.scale.z})
        // 한 주문은 쟁반과 종이 전표 어느 쪽에 놓아도 같은 곳으로 처리한다.
        zones.push({id:c.id,x,y:top+.032,z:tableZ},{id:c.id,x,y:board.position.y,z:board.position.z})
      }
      const prior={...c,placed:[]}
      for(const [j,id] of c.placed.entries()){
        plate(c.id+'-'+j+'-'+id,id,finishPos(rack,prior,id))
        prior.placed.push(id)
      }
    }
    closing.visible=s.progress===s.total
    closing.position.set(0,top+.012,onTable(height*.347))
    const cards=batch.stock.filter(x=>x.left)
    const rows=height>=3.6&&cards.length>=5?2:1,cols=Math.ceil(cards.length/rows)
    const range=Math.min(width*.872,cols*.679)
    const stepX=range/cols
    let activePlate=null,origin=null
    for(let i=0;i<slots.length;i++){
      const {root,badge}=slots[i],item=cards[i]
      root.visible=badge.root.visible=!!item
      if(!item)continue
      const {id,left}=item,row=Math.floor(i/cols)
      const nx=Math.min(cols,cards.length-row*cols)
      const z=onTable(height*(rows===1?.332:.257+.15*row))
      const scale=Math.min(stepX*.776/.422,rows===1?1.158:.978)
      const x=(i%cols-(nx-1)/2)*stepX*(1-depth*z/distance)
      root.position.set(x,top+.001,z);root.scale.setScalar(scale)
      const selectedHere=!move&&selected===id
      const pos={x,y:top+.035*scale,z,size:scale*.918}
      // 표식은 들어 올린 음식의 위치가 아니라 원래 진열된 접시의 가운데에 고정한다.
      const center=id==='dip'?.041:id.startsWith('d')?.049:.123
      sources.push({id,x,y:pos.y+pos.size*center,z})
      if(selectedHere&&!drag)pos.y+=.059+.012*sin(time*4)
      if(move?.id===id||!move&&drag?.id===id){
        activePlate=item;origin=pos
        if(item.left>1)plate('stock-'+id,id,pos)
      }else plate('stock-'+id,id,pos)
      const label=badge.root
      label.quaternion.copy(camera.quaternion)
      label.position.set(x,top+.05,z+(rows===1?.302:.227)*scale)
      label.scale.set(.341*scale,.148*scale,1)
      badge.set(i+1,left,selectedHere)
    }
    if(!move)picked=null
    if(activePlate){
      const id=activePlate.id
      if(move&&picked?.id===id)origin=picked
      const cardIndex=batch.cards.findIndex(c=>c.id===move?.target)
      const end=cardIndex>=0?finishPos(trays[cardIndex],batch.cards[cardIndex],id):origin
      const f=move?Math.max(0,Math.min(1,move.f)):0
      const u=ease(f,.09,.921),arc=sin(PI*u)
      const p={
        x:mix(origin.x,end.x,u),
        y:mix(origin.y,end.y,u)+(reduced?0:arc*.197),
        z:mix(origin.z,end.z,u),
        size:mix(origin.size,end.size,u)
      }
      if(!move&&drag){
        tmp.set(p.x,p.y+.14,p.z).project(camera)
        tmp.set(drag.u*2-1,1-drag.v*2,tmp.z).unproject(camera)
        p.x=tmp.x;p.y=tmp.y;p.z=tmp.z
        if(drag.u>=0&&drag.u<=1&&drag.v>=0&&drag.v<=1)picked={...p,id}
      }
      const flying=plate('carrying-'+id,id,p)
      const grip=move?ease(f,0,.146)*(1-ease(f,.816,1)):1
      arm.visible=!reduced&&grip>.01
      arm.position.copy(flying.position)
      arm.position.z+=p.size*(id==='dip'?.084:.153)+1.095*(1-grip)
      arm.position.y+=.048*p.size+.139*(1-grip)
      arm.scale.setScalar(.836+.163*p.size)
      arm.rotation.y=-.236*p.x
    }
    steam(camera,time,hot)
    return {spots,sources,zones}
  }
}

