import * as T from './vendor/three.module.js'
import {at,plane,decal,words} from './kit.js'

const {PI,sin,cos}=Math,turn=2*PI
const cream='#fff3d6',tile='#fbebce',teal='#145154',pine='#123d43',mint='#5aaba3'
const brass='#d5a365',orange='#f27b39',iron='#263741',oak='#b97344',beech='#dda46b',walnut='#75432e'
const silver='#ced8d2',gray='#7e9396',ink='#23373a'
const shades={
  dawn:['#6e78b7','#ff8d79','#ffe4a4','#ffebd2','#d89478',1.58,'#ffc481',2.45,'#ffc7a6'],
  day:['#4584cb','#8cd9f1','#faf4df','#fffaf1','#d1b6a3',1.78,'#ffe6bf',2.26,'#bfddeb'],
  evening:['#141943','#494379','#e47c7a','#f5d2c4','#917197',1.25,'#9eb8ff',1.12,'#755b80']
}
function sequence(seed){
  return ()=>{seed=seed*16807%2147483647;return seed/2147483647}
}

// 움직이지 않는 집기와 그릇은 같은 형태와 재질별로 묶는다.
function build(scene){
  const cube=new T.BoxGeometry(),tube=new T.CylinderGeometry(1,1,1,16)
  const pot=new T.CylinderGeometry(1,.757,1,16),dome=new T.SphereGeometry(1,12,8)
  const loop=new T.TorusGeometry(1,.16,6,18),rough=new T.IcosahedronGeometry(1,0)
  const matt=new T.MeshLambertMaterial(),gloss=new T.MeshPhongMaterial({specular:'#8a9185',shininess:40})
  const light=new T.MeshBasicMaterial(),outside=new T.MeshLambertMaterial()
  const panes=new T.MeshBasicMaterial(),reflect=new T.MeshBasicMaterial({transparent:true,depthWrite:false,opacity:.116})
  const collections=new Map(),tmp=new T.Object3D()
  const put=(shape,material,color,x,y,z,w,h,d,a=0,b=0,c=0)=>{
    tmp.position.set(x,y,z)
    tmp.scale.set(w,h,d)
    tmp.rotation.set(a,b,c)
    tmp.updateMatrix()
    if(!collections.has(material))collections.set(material,new Map())
    const shapes=collections.get(material)
    if(!shapes.has(shape))shapes.set(shape,[])
    shapes.get(shape).push([tmp.matrix.clone(),new T.Color(color)])
  }
  const done=()=>{
    for(const [mat,shapes] of collections)for(const [shape,rows] of shapes){
      const obj=new T.InstancedMesh(shape,mat,rows.length)
      rows.forEach(([m,c],i)=>{obj.setMatrixAt(i,m);obj.setColorAt(i,c)})
      obj.receiveShadow=mat===matt||mat===gloss
      scene.add(obj)
    }
    collections.clear()
  }
  return {
    box:(...v)=>put(cube,matt,...v),metal:(...v)=>put(cube,gloss,...v),
    lit:(...v)=>put(cube,light,...v),glass:(...v)=>put(cube,reflect,...v),
    street:(...v)=>put(cube,outside,...v),window:(...v)=>put(cube,panes,...v),
    cyl:(c,x,y,z,r,h,a=0,b=0,d=0)=>put(tube,gloss,c,x,y,z,r,h,r,a,b,d),
    cone:(c,x,y,z,r,h,a=0,b=0,d=0)=>put(pot,matt,c,x,y,z,r,h,r,a,b,d),
    ring:(...v)=>put(loop,gloss,...v),oval:(...v)=>put(dome,matt,...v),
    leaves:(...v)=>put(rough,outside,...v),lamp:(...v)=>put(dome,light,...v),
    done,panes,outside
  }
}

function sunrise(g,x,y,r){
  g.save();g.translate(x,y);g.scale(r/100,r/100)
  g.strokeStyle='#ffbb6e';g.lineWidth=8;g.lineCap='round'
  for(let i=0;i<7;i++){
    const a=i*PI/6
    g.beginPath();g.moveTo(66*cos(a),-9-66*sin(a));g.lineTo(82*cos(a),-9-82*sin(a));g.stroke()
  }
  g.fillStyle='#fb914a';g.beginPath();g.arc(0,-8,52,PI,turn);g.fill()
  g.strokeStyle=cream;g.lineWidth=9
  g.beginPath();g.arc(64,20,18,-PI/2,PI*.65);g.stroke()
  g.fillStyle=cream;g.beginPath();g.roundRect(-65,3,130,57,[4,4,43,43]);g.fill()
  g.fillRect(-63,68,129,8)
  g.restore()
}

// 글자가 잘리는 측면은 간판의 뒷면처럼 취급한다. 정면에 들어온 판만 글자를 보인다.
const eye=new T.Vector3()
function fits(frame,camera){
  frame.updateWorldMatrix(true,false)
  const corners=frame.geometry.attributes.position
  for(let i=0;i<corners.count;i++){
    eye.fromBufferAttribute(corners,i).applyMatrix4(frame.matrixWorld).project(camera)
    if(Math.abs(eye.x)>.974||Math.abs(eye.y)>.974||Math.abs(eye.z)>1)return false
  }
  return true
}
function hangingMenu(scene,b){
  const board=decal((g,w,h)=>{
    g.fillStyle='#133f42';g.fillRect(0,0,w,h)
    g.strokeStyle='#f1c285';g.lineWidth=4;g.strokeRect(16,16,w-32,h-32)
    sunrise(g,305,113,82)
    words(g,'새벽 한 잔',605,114,88,cream)
    g.fillStyle='#bd9f6a';g.fillRect(57,200,w-114,3)
    const menu=[['아메리카노','3,000'],['카페라테','3,800'],['바닐라라테','4,300'],['카페모카','4,500'],['초코우유','3,900'],['딸기라테','4,600']]
    menu.forEach(([item,price],i)=>{
      const y=276+80*(i%3),x=i<3?50:514
      g.textAlign='left';words(g,item,x,y,49,cream,269)
      g.textAlign='right';words(g,price,x+421,y,48,'#ffd695')
    })
    g.fillStyle='#baab8c';g.fillRect(w*.5,240,2,228)
  },992,528)
  const face=decal((g,w,h)=>{
    g.fillStyle='#123f42';g.fillRect(0,0,w,h)
    g.strokeStyle='#f1c285';g.lineWidth=6;g.strokeRect(18,18,w-36,h-36)
    sunrise(g,494,177,136)
    words(g,'새벽 한 잔',w/2,390,126,cream,790)
  },992,528)
  const x=-2.604,y=2.254,z=-1.227,angle=1.055
  const dx=cos(angle),dz=-sin(angle)
  const sign=plane(scene,board,x,y,z,1.531,.815)
  sign.rotation.y=angle
  sign.name='카페 메뉴판'
  b.box(walnut,x+.042*dz,y,z-.042*dx,1.62,.903,.064,0,angle)
  b.metal(brass,x+.014*dz,y,z-.014*dx,1.556,.843,.014,0,angle)
  for(const u of [-.552,.552]){
    const ax=x+dx*u+.036*dz,az=z+dz*u-.036*dx
    b.cyl(iron,ax,3.21,az,.012,1.14)
    b.cyl(brass,ax,2.721,az,.029,.079)
    b.cyl(brass,ax,3.741,az,.039,.095)
  }
  return (camera,compact)=>{
    sign.material=compact?face:board
    sign.visible=fits(sign,camera)
  }
}

function plant(b,x,y,z,s,flower=false){
  const {cone,cyl,oval}=b
  cone(flower?'#ffdd9e':'#bd6341',x,y+.139*s,z,.178*s,.278*s)
  cyl(flower?cream:'#db8059',x,y+.254*s,z,.184*s,.046*s)
  cyl(walnut,x,y+.277*s,z,.159*s,.013*s)
  for(let j=0;j<8;j++){
    const a=j*2.4,d=(.104+.04*sin(j)) * s,h=(.42+.033*(j%4))*s
    const u=x+d*sin(a),v=z+d*cos(a)
    oval(j%2?'#548154':'#86a952',u,y+h,v,.062*s,.204*s,.046*s,.7*cos(a),a,-.81*sin(a))
    if(flower&&j%2){
      cyl('#6d904a',u,y+h,v,.009*s,.367*s)
      for(let i=0;i<5;i++)oval(j===1?'#ffa96c':cream,u+.055*s*sin(i*turn/5),y+h+.204*s+.055*s*cos(i*turn/5),v,.047*s,.044*s,.033*s)
      oval('#ffbb39',u,y+h+.204*s,v+.027*s,.035*s,.035*s,.029*s)
    }
  }
}

function mug(b,x,y,z,s,color=cream,dir=1){
  const {cone,cyl,ring}=b
  cone(color,x,y+.064*s,z,.085*s,.128*s)
  cyl('#66412f',x,y+.128*s,z,.074*s,.004*s)
  ring(color,x+dir*.082*s,y+.068*s,z,.044*s,.041*s,.044*s)
}

function counter(scene,b){
  const {box,metal,lit,cyl}=b
  box(walnut,0,.442,0,6.73,.877,1.003)
  box(pine,0,.431,.502,6.739,.715,.022)
  for(let i=-37;i<=37;i++)box(teal,.089*i,.432,.519,.079,.706,.024)
  for(const y of [.106,.784])metal(brass,0,y,.536,6.756,.019,.011)
  lit('#ffca74',0,.826,.527,6.756,.025,.019)
  box(oak,0,.882,0,6.896,.114,1.098)
  box(beech,0,.931,0,6.9,.016,1.10)
  const rand=sequence(1965)
  const texture=decal((g,w,h)=>{
    g.fillStyle='#dfaa72';g.fillRect(0,0,w,h)
    for(let j=0;j<6;j++){
      g.fillStyle=['#f1bd82','#e9b67e','#e6ad73'][j%3]
      g.fillRect(0,j*h/6,w,h/6)
      g.fillStyle='#b38155';g.globalAlpha=.27;g.fillRect(0,j*h/6,w,1);g.globalAlpha=1
    }
    for(let j=0;j<860;j++){
      const x=rand()*w,y=rand()*h,len=w*rand()*.35
      g.strokeStyle=j%3?'#95593215':'#fff5c123'
      g.lineWidth=.35+rand()*1.3
      g.beginPath();g.moveTo(x,y)
      g.quadraticCurveTo(x+.28*len,y+rand()*3-1,x+len,y+rand()*3-1);g.stroke()
    }
  },2048,328)
  const wood=new T.MeshLambertMaterial({map:texture.map})
  const top=plane(scene,wood,0,.94,0,6.898,1.099)
  top.rotation.x=-PI/2;top.receiveShadow=true
  for(const s of [-1,1]){
    cyl(brass,s*1.398,.102,.658,.036,.254,PI/2)
    box(oak,s*3.411,.443,0,.073,.86,1.066)
  }
  cyl(brass,0,.132,.704,.023,6.48,0,0,PI/2)
  const crest=decal((g,w,h)=>{
    g.fillStyle='#103e40';g.beginPath();g.roundRect(3,3,w-6,h-6,118);g.fill()
    g.strokeStyle='#e6b275';g.lineWidth=7;g.stroke()
    sunrise(g,126,126,94)
    words(g,'새벽 한 잔',467,126,106,cream,447)
  },768,254)
  // 글자와 받침·고정핀을 같은 조립체로 묶어 카메라에서 한 번에 가린다.
  const badge=new T.Group(),trim=build(badge)
  badge.name='카운터 간판'
  scene.add(badge)
  const p=plane(badge,crest,0,.449,.567,1.46,.483)
  p.name='새벽 한 잔 · 해돋이와 컵'
  // 간판 양끝의 금속 마개와 뒤쪽 그림자.
  for(const s of [-1,1]){
    trim.cyl(pine,s*.488,.441,.542,.243,.042,PI/2)
    trim.cyl(brass,s*.597,.45,.569,.018,.009,PI/2)
    trim.cyl(walnut,s*.597,.45,.578,.006,.006,PI/2)
    for(let j=0;j<3;j++){
      trim.box('#b08c61',s*(.916+j*.109),.448,.537,.034,.117-.038*j,.009,0,0,s*.41)
    }
  }
  trim.box(pine,0,.442,.548,1.006,.493,.033)
  trim.done()
  for(let i=0;i<24;i++)box(walnut,-3.169+i*.274,.871,.551,.0021,.049,.002)
  box('#834626',0,.849,.552,6.806,.011,.003)
  return p
}

function espresso(b){
  const {box,metal,lit,cyl,cone,oval,ring}=b
  const x=-2.15
  for(const s of [-1,1]){
    for(const z of [-.244,.271])cyl(iron,x+s*.448,.972,z,.052,.064)
    metal(teal,x+s*.517,1.269,-.071,.096,.53,.546)
    metal(brass,x+s*.519,1.185,.211,.072,.38,.021)
  }
  metal(iron,x,1.072,-.018,1.124,.157,.692)
  metal(silver,x,1.15,.092,1.042,.034,.479)
  for(let i=-14;i<=14;i++)box(iron,x+i*.034,1.169,.181,.015,.004,.203)
  metal(gray,x,1.351,-.153,1,.436,.073)
  metal(teal,x,1.554,.001,1.17,.252,.646)
  metal(mint,x,1.68,.001,1.136,.026,.592)
  metal(brass,x,1.473,.331,1.154,.02,.017)
  metal(iron,x,1.61,.332,1.079,.093,.022)
  for(const s of [-1,1]){
    const u=x+s*.237
    for(let j=0;j<5;j++){
      const cx=u+(j-2)*.067
      cyl(j===2?orange:silver,cx,1.614,.352,.022,.018,PI/2)
      lit(j===2?'#ff9740':'#beffe9',cx,1.616,.364,.018,.011,.005)
    }
    cyl(iron,u,1.422,.171,.115,.061)
    cyl(silver,u,1.385,.171,.098,.041)
    cyl(iron,u,1.35,.171,.075,.032)
    metal(brass,u,1.37,.265,.047,.039,.127)
    cyl(iron,u,1.37,.403,.036,.232,PI/2)
    cyl(silver,u,1.365,.522,.031,.018,PI/2)
    for(const k of [-1,1])cyl(silver,u+.032*k,1.318,.171,.013,.049)
    cyl(silver,x+s*.46,1.559,.348,.047,.067,PI/2)
    cyl(iron,x+s*.46,1.559,.395,.038,.034,PI/2)
    cyl(silver,x+s*.447,1.333,.259,.012,.266,0,0,s*.243)
    for(let j=0;j<2;j++)mug(b,u+s*(j-.5)*.204,1.698,.113,.837,cream,s)
  }
  cyl(brass,x,1.577,.35,.082,.049,PI/2)
  cyl(cream,x,1.577,.376,.065,.01,PI/2)
  box(ink,x+.01,1.591,.384,.008,.067,.005,0,0,-.514)
  cyl(iron,x,1.577,.39,.009,.016,PI/2)
  mug(b,x-.23,1.171,.138,.96)
  cone(silver,x+.398,1.243,.18,.065,.155)
  ring(silver,x+.467,1.244,.18,.032,.044,.036)

  // 압력계의 눈금과 도구 보관대
  for(let i=-4;i<=4;i++){
    const a=i*.48
    box(iron,x+.052*sin(a),1.577+.052*cos(a),.383,.003,.012,.005,0,0,-a)
  }
  metal(brass,x,1.703,-.278,1.139,.031,.022)
  for(const s of [-1,1])metal(brass,x+s*.562,1.703,.001,.027,.031,.58)
  for(let i=-2;i<=2;i++)metal(iron,x+.568,1.283+i*.039,.016,.006,.019,.27)
  // 분쇄기 호퍼, 다이얼, 원두와 받침.
  const a=-3.014
  cyl(iron,a,.986,.061,.188,.072)
  cyl(teal,a,1.195,-.049,.133,.421)
  cyl(brass,a,1.433,-.049,.151,.048)
  for(let j=0;j<12;j++)metal(iron,a+.125*sin(j*turn/12),1.403,-.049+.125*cos(j*turn/12),.038,.034,.037)
  metal(gray,a,1.324,.101,.094,.081,.2)
  cone(iron,a,1.262,.163,.059,.095)
  cone('#643d2b',a,1.567,-.049,.149,.202)
  for(let j=0;j<27;j++){
    const angle=2.4*j
    oval(j%2?'#936045':'#462f27',a+.137*sin(angle),1.551+.029*(j%5),-.049+.137*cos(angle),.022,.03,.019,0,angle,.34)
  }
  cyl(gray,a,1.739,-.049,.176,.032)
  cyl(iron,a,1.774,-.049,.06,.046)
  // 카운터 측면의 탬퍼와 말린 행주
  metal(iron,-1.477,.956,.303,.156,.025,.264)
  cyl(silver,-1.477,.982,.337,.064,.022)
  cyl(walnut,-1.477,1.038,.337,.027,.091)
  oval('#754532',-1.477,1.089,.337,.057,.04,.051)
  for(let j=0;j<4;j++)cone(cream,-1.488,.994+j*.027,-.269,.078,.106)
  cyl(pine,-1.488,1.134,-.269,.08,.018)
}

function bakery(scene,b){
  const {box,metal,lit,glass,cyl,cone,oval}=b
  const x=2.448
  box(teal,x,1.001,-.01,1.614,.121,.834)
  metal(brass,x,1.068,-.01,1.626,.034,.847)
  for(const s of [-1,1]){
    for(const z of [-.388,.377])metal(brass,x+s*.79,1.405,z,.027,.68,.029)
    glass('#d8ffff',x+s*.79,1.414,0,.009,.645,.76)
    metal(brass,x,1.414,s*.382,1.589,.022,.019)
  }
  glass('#dbfaff',x,1.414,.387,1.56,.65,.007)
  glass('#fff8da',x-.527,1.551,.397,.087,.274,.003,0,0,-.426)
  glass('#fff8da',x-.456,1.551,.400,.022,.266,.003,0,0,-.426)
  box('#e6d6b7',x,1.414,-.005,1.562,.015,.743)
  metal(oak,x,1.76,-.004,1.633,.062,.817)
  for(const y of [1.398,1.723])lit('#ffe4a6',x,y,.32,1.493,.014,.018)
  for(const s of [-1,1])for(const y of [1.097,1.431]){
    box(walnut,x+s*.375,y,-.01,.704,.023,.642)
    box('#fff2d4',x+s*.375,y+.014,-.008,.666,.008,.612)
  }
  // 소금빵 반죽을 감싼 세 겹과 윗면 소금.
  for(const xx of [x-.577,x-.222])for(const zz of [-.145,.147]){
    oval('#d4833c',xx,1.18,zz,.161,.076,.093)
    for(let j=-1;j<=1;j++)oval(j?'#ec9b48':'#ffba60',xx+j*.074,1.2-.014*Math.abs(j),zz,.052,.078,.102,0,j*.27,-j*.284)
    for(let k=0;k<4;k++)box(cream,xx-.063+.032*k,1.278-.011*Math.abs(k-2),zz+.015*cos(4*k),.012,.008,.017)
  }
  for(const xx of [x+.215,x+.548])for(const zz of [-.146,.146]){
    cone('#995539',xx,1.18,zz,.115,.124)
    oval('#693f32',xx,1.25,zz,.133,.087,.124)
    for(let j=0;j<5;j++)oval(j%2?'#e6a85e':'#442731',xx+.077*sin(j*2.2),1.32,zz+.059*cos(j*2.2),.021,.017,.02)
  }
  for(const s of [-1,1])for(let i=0;i<3;i++){
    const xx=x+s*.372+(i-1)*.215
    const zz=i===1?-.123:.173
    for(let j=0;j<3;j++){
      box(s<0?'#e7a860':'#68382d',xx,1.484+j*.049,zz,.191,.035,.242)
      box(s<0?cream:'#fbd1a0',xx,1.505+j*.049,zz,.193,.016,.243)
    }
    oval(cream,xx,1.63,zz,.075,.037,.088)
    cone(s<0?'#dd3935':'#a56640',xx,1.679,zz,.044,.069,.106)
    oval('#5e994c',xx+.018,1.717,zz,.033,.009,.019)
  }
  for(const [i,name] of ['소금빵','초코 머핀'].entries()){
    const plate=decal((g,w,h)=>{
      g.fillStyle='#fff8e2';g.fillRect(0,0,w,h)
      words(g,name,w/2,h*.52,42,ink,w-18)
    },218,56)
    plane(scene,plate,x+(i-.5)*.751,1.073,.444,.407,.102)
  }
  // 쇼케이스 상단 식빵 봉투와 작은 꽃병
  for(const s of [-1,1]){
    const x=2.989+.12*s
    box('#ae7340',x,1.947,-.183,.206,.316,.122)
    box('#d69a55',x,2.124,-.19,.208,.087,.064,.12)
    box('#eed09d',x,2.158,-.174,.216,.023,.059)
    box(cream,x,1.944,-.116,.139,.13,.011)
    cyl(s===1?teal:orange,x,1.944,-.106,.046,.014,PI/2)
  }
  plant(b,1.529,.944,-.261,.669,true)
}

function room(scene,b){
  const {box,metal,cyl,cone,lit,lamp,ring}=b
  box('#b57e5c',0,-.062,.64,11.52,.12,8)
  for(let i=-9;i<=9;i++)for(let j=0;j<10;j++){
    box((i+j)%2?'#e8c698':'#f5d9b1',i*.625,.001,-2.881+.75*j,.618,.014,.741)
  }
  for(const s of [-1,1]){
    box(tile,s*5.453,1.946,.65,.18,3.91,8.2)
    box(pine,s*5.338,.685,.66,.07,1.37,8.2)
    box(oak,s*5.277,1.346,.66,.142,.083,8.2)
  }
  box('#ffe2b4',0,3.939,.78,11.4,.198,8.5)
  for(const z of [-2.975,-.882,1.3,3.4])box(walnut,0,3.762,z,11.2,.166,.213)
  for(const x of [-4.025,-1.447,1.38,4.272])box(oak,x,3.783,.75,.149,.178,8.26)
  for(const x of [-3.55,-.075,3.52]){
    const y=x===-.075?3.105:2.747
    cyl(ink,x,(3.752+y)*.5,-.572,.009,3.752-y)
    cyl(brass,x,y+.064,-.572,.054,.153)
    cone(x===-.075?orange:teal,x,y-.067,-.572,.216,.168,PI)
    cyl(brass,x,y-.151,-.572,.219,.025)
    lamp('#fff2c1',x,y-.178,-.572,.092,.089,.092)
  }
  box('#d1b591',-2.967,1.921,-3.143,4.992,3.85,.167)
  const rand=sequence(1193)
  for(let i=0;i<20;i++)for(let j=0;j<12;j++){
    box(rand()>.36?tile:'#f0dbbc',-5.323+i*.245,1.002+j*.244,-3.041,.239,.237,.041)
  }
  const board=hangingMenu(scene,b)
  // 카운터 너머 벽에는 허브와 잔이 놓인 낮은 선반을 단다.
  box(oak,-1.981,1.927,-2.807,2.524,.076,.37)
  for(const x of [-3,-.97])box(teal,x,1.797,-2.949,.063,.292,.076)
  plant(b,-2.822,1.965,-2.767,.882)
  plant(b,-1.075,1.966,-2.769,1.063,true)
  for(let i=0;i<4;i++)mug(b,-2.39+.267*i,1.97,-2.739,.916,i%2?mint:cream)
  box(teal,-2.962,.442,-2.672,4.937,.887,.862)
  box(oak,-2.962,.894,-2.636,4.958,.087,.905)
  for(let i=0;i<7;i++){
    const x=-5.03+i*.672
    box(pine,x,.484,-2.223,.645,.699,.037)
    metal(brass,x,.731,-2.181,.175,.019,.045)
  }
  for(const y of [1.639,2.39]){
    box(oak,-4.315,y,-2.754,1.582,.073,.497)
    for(let i=0;i<5;i++){
      const x=-4.887+.287*i
      const h=.237+.058*(i%3)
      cyl(i%2?cream:mint,x,y+.037+h/2,-2.705,.118,h)
      cyl(walnut,x,y+.051+h,-2.705,.12,.046)
      box(i%2?orange:teal,x,y+h*.6,-2.581,.132,.065,.006)
    }
  }
  for(let i=0;i<5;i++){
    const x=-2.558+i*.234
    cyl(i%2?'#784331':'#d49255',x,1.09,-2.576,.101,.312)
    cyl(i%2?teal:brass,x,1.263,-2.576,.102,.041)
    box(cream,x,1.117,-2.463,.148,.097,.019)
  }
  for(let i=0;i<3;i++)mug(b,-1.297+i*.23,.942,-2.479,.922,i%2?mint:cream)
  for(let j=0;j<5;j++)cyl(cream,-3.162,.961+.038*j,-2.59,.221,.033)
  plant(b,-3.946,.937,-2.614,1.1)
  box(teal,2.453,.439,-3.118,5.988,.877,.193)
  box(beech,2.419,.915,-2.971,5.942,.104,.48)
  for(const x of [-.543,1.903,4.21,5.335]){
    box(pine,x,2.347,-3.096,.091,2.957,.148)
    box(oak,x+.042,2.353,-3.005,.031,2.948,.031)
  }
  for(const y of [.986,3.231,3.739])box(pine,2.416,y,-3.077,5.965,.078,.136)
  box(teal,2.423,3.599,-2.899,5.933,.329,.353)
  for(let j=0;j<17;j++)box('#1c6765',-.271+.338*j,3.487,-2.71,.127,.134,.022)
  plant(b,2.219,.967,-2.922,1.293)
  plant(b,4.585,.964,-2.913,1.341)
  // 창가 끝에 낮은 의자와 원형 테이블을 둔다.
  for(const [x,z] of [[-4.097,1.797],[4.071,1.817],[3.976,-1.72],[-4.198,3.5],[4.187,3.553]]){
    cyl(beech,x,.737,z,.492,.072)
    cyl(teal,x,.366,z,.065,.701);cyl(pine,x,.057,z,.264,.079)
    cyl(oak,x,.711,z,.495,.029)
    plant(b,x,.776,z,.478)
    for(const s of [-1,1]){
      const u=x+s*.737
      cyl(oak,u,.419,z,.258,.052)
      cyl(mint,u,.451,z,.247,.037)
      for(const j of [-1,1]){
        for(const a of [-1,1])cyl(walnut,u+j*.147,.222,z+a*.144,.026,.401)
        cyl(teal,u+s*.194,.697,z+j*.173,.019,.501)
      }
      box(oak,u+s*.194,.877,z,.073,.182,.427)
    }
  }
  plant(b,-4.47,.01,.73,2.204)
  plant(b,4.529,.01,.514,2.293)
  // 벽걸이 컵과 원두 포장용 호두나무 선반
  metal(brass,-2.116,1.745,-2.715,2.215,.024,.021)
  for(let j=0;j<6;j++){
    const x=-3.056+.371*j
    ring(brass,x,1.681,-2.715,.036,.079,.042)
    mug(b,x-.079,1.525,-2.719,.829,[cream,orange,mint][j%3])
  }
  lit('#ffeca9',-2.105,1.881,-2.636,2.167,.011,.018)
  // 바구니에 담긴 빨대와 냅킨, 작은 탁상 시계.
  cyl(cream,-3.269,1.047,.271,.103,.209)
  for(let i=0;i<8;i++)cyl(i%2?mint:orange,-3.269+.058*sin(i*2.4),1.201,.265+.063*cos(i*2.4),.009,.281,.17*cos(i),0,.121*sin(i))
  cyl(oak,-3.143,2.89,-3.01,.294,.101,PI/2)
  cyl(cream,-3.143,2.89,-2.949,.268,.029,PI/2)
  box(teal,-3.143,2.991,-2.93,.017,.205,.01)
  box(ink,-3.086,2.919,-2.927,.014,.134,.01,0,0,-1.08)
  ring(brass,-3.143,2.89,-2.926,.27,.27,.089)
  return board
}

function street(scene,b){
  const {street:block,window:win,leaves,lit}=b
  const rand=sequence(8726),signs=[]
  const uniforms={zenith:{value:new T.Color()},sunset:{value:new T.Color()},fog:{value:new T.Color()},
    disc:{value:new T.Vector3()},rain:{value:0},night:{value:0}}
  const dome=new T.Mesh(new T.SphereGeometry(68,28,18),new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,uniforms,
    vertexShader:'varying vec3 ray;void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`
      varying vec3 ray;
      uniform vec3 zenith,sunset,fog,disc;
      uniform float rain,night;
      void main(){
        vec3 d=normalize(ray);
        vec3 a=mix(fog,sunset,smoothstep(-.029,.168,d.y));
        a=mix(a,zenith,smoothstep(.111,.41,d.y));
        float x=length(normalize(disc)-d);
        float r=.041-night*.016;
        a+=mix(vec3(1.,.85,.43),vec3(.72,.81,1.),night)*(1.-rain)*(1.45*(1.-smoothstep(r,r+.002,x))+(.414-.234*night)*exp(-x*15.));
        vec2 uv=d.xy*34.;
        float star=fract(sin(dot(floor(uv),vec2(15.37,23.41)))*9241.3);
        vec2 jitter=vec2(.16+.68*fract(star*23.74),.16+.68*fract(star*3.48));
        a+=vec3(1.,.96,.8)*night*step(.619,star)*(1.-smoothstep(.016,.058,length(fract(uv)-jitter)))*(1.-rain);
        gl_FragColor=vec4(a,1.);
        #include <colorspace_fragment>
      }`
  }))
  dome.renderOrder=-20
  scene.add(dome)
  block('#7d808e',0,-.233,-9,31,.16,12.5)
  for(const z of [-11.8,-4.017]){
    block('#dfc2a2',0,-.113,z,33,.194,2)
    for(let j=-9;j<=9;j++)block('#e7d9bb',j*1.56,-.041,z+.99*(z<-8?1:-1),1.556,.112,.167)
  }
  for(let j=-6;j<=6;j++)block('#fff6c9',j*2.6,-.146,-7.76,1.474,.015,.086)
  for(let j=0;j<7;j++)block(cream,1.259,-.139,-5.549-.689*j,1.92,.012,.331)
  // 골목 가게와 옥상 안테나. 낮은 쪽 지붕은 해가 뜨는 방향을 향한다.
  for(let j=-4;j<=5;j++){
    const x=j*4.73-.825
    const h=j===1||j===0?1.44+rand()*.224:2.55+rand()*3.84
    block(['#c78e77','#c0ad95','#91acb2'][(j+6)%3],x,h*.5,-14.957,4.389,h,3.766)
    block('#57505a',x,h+.075,-14.945,4.582,.15,3.872)
    for(let i=0;i<3;i++){
      block('#495970',x-1.298+i*1.32,.678,-13.052,1.213,1.194,.131)
      win('#ffcd94',x-1.298+i*1.32,.687,-12.956,1.058,1.059,.013)
      if(h>2.8)win('#bfe1e4',x-1.298+i*1.32,2.12,-12.929,.951,.849,.065)
    }
    const awning=['#ce6040',teal,'#5975a0'][(j+6)%3]
    for(let i=0;i<14;i++)block(i%2?cream:awning,x-2.05+i*.316,1.208,-12.719,.316,.103,.763,.27)
    if(j===0||j===1){
      const name=j===0?'새봄 문구':'하루 서점'
      const sign=decal((g,w,h)=>{
        g.fillStyle=awning;g.fillRect(0,0,w,h)
        words(g,name,w*.5,h*.53,67,'#fff4cf')
      },424,91)
      signs.push(plane(scene,sign,x,1.735,-12.973,3.329,.612))
    }
  }
  for(let i=-11;i<=11;i++){
    const x=i*2.288+rand()
    const h=(.981+rand()*2.798)*(i===2||i===1 ? .341 : 1)
    const z=-19.4-rand()*5
    block('#6d6585',x,h/2,z,2.026,h,1.663)
    block('#796886',x+.491,h+.266,z,.734,.541,.548)
    for(let j=0;j<3;j++)for(let k=0;k<4;k++)
      if(rand()>.36)win('#ffe6af',x-.614+j*.60,h-.387-k*.557,z+.864,.342,.266,.039)
  }
  for(let i=0;i<13;i++){
    const x=-24.6+4.3*i,z=-34-rand()*3.6
    leaves('#8c89ad',x,-.273,z,6.34,2.766+rand()*1.287,7.61)
  }
  // 골목 건물 모서리의 차양, 창틀과 작은 실외기
  for(const x of [-5.555,8.626,13.348]){
    for(const y of [1.639,2.786]){
      block('#d8d3bf',x,y,-12.879,3.637,.08,.239)
      for(let k=-1;k<=1;k++){
        block('#b7b8ab',x+k*1.319,y+.417,-12.855,.067,.839,.037)
        block('#657c77',x+k*1.319,y+.107,-12.79,.887,.116,.29)
        leaves('#89a961',x+k*1.319,y+.253,-12.732,.447,.211,.205)
      }
    }
    block('#6b7985',x-2.056,1.676,-12.838,.082,3.384,.094)
  }
  for(const x of [-5.297,-1.843,7.652,11.749]){
    block(walnut,x,.972,-10.996,.151,1.986,.17)
    for(let j=0;j<9;j++){
      leaves(['#548475','#98aa6b','#c6b563'][j%3],x+.574*sin(j*2.4),1.467+.133*j,-11.11+.459*cos(j*2.4),.676,.72,.768)
    }
  }
  for(const x of [-4.93,7.55]){
    block(iron,x,1.78,-9.987,.085,3.565,.088)
    block(iron,x-.44,3.527,-9.987,.957,.075,.074)
    lit('#ffe9bb',x-.864,3.454,-9.986,.419,.135,.18)
  }
  for(let n=0;n<2;n++)for(let i=-8;i<8;i++){
    block('#485067',i*1.035,4.761+.157*n+.0044*(i+.5)**2,-10.362-.141*n,1.041,.012,.012,0,0,.009*(i+.5))
  }
  return (period,raining,title,portrait,camera)=>{
    for(const sign of signs)sign.visible=!title&&fits(sign,camera)
    const [a,c,d]=shades[period]
    const dark=period==='evening'
    uniforms.zenith.value.set(raining?dark?'#1b2d49':'#4b6c86':a)
    uniforms.sunset.value.set(raining?dark?'#354d66':'#819cb3':c)
    uniforms.fog.value.set(raining?dark?'#687589':'#c4cfda':d)
    uniforms.disc.value.set(title?(portrait?.209:.142):.174,title?.205:period==='day' ? .281 : .137,-1)
    uniforms.night.value=period==='evening'?1:0
    uniforms.rain.value=raining?1:0
  }
}

function rainGlass(scene){
  const layer=new T.InstancedMesh(new T.PlaneGeometry(),new T.MeshBasicMaterial({
    transparent:true,opacity:.36,color:'#f5fdff',depthWrite:false
  }),195)
  layer.frustumCulled=false
  scene.add(layer)
  const rand=sequence(711),dummy=new T.Object3D()
  const drops=Array.from({length:layer.count},(_,i)=>({
    x:rand(),y:rand(),z:rand(),v:i<131?1.948+rand()*2.002:.083+rand()*.277
  }))
  return (t,wet)=>{
    layer.visible=wet
    if(!wet)return
    drops.forEach(({x,y,z,v},i)=>{
      const behind=i<131,k=(y+t*v*.21)%1
      dummy.position.set(behind?x*8.561-k*.738:x*5.609-.417,3.226-2.192*k,behind?-4.89-z*3.47:-3.236)
      dummy.rotation.z=behind?-.195:-.04
      dummy.scale.set(behind?.014:.013+z*.011,behind?.122+.101*y:.017+.071*z,1)
      dummy.updateMatrix()
      layer.setMatrixAt(i,dummy.matrix)
    })
    layer.instanceMatrix.needsUpdate=true
  }
}


// 작은 유리잔과 진열대의 접지 그림자, 전구 빛 번짐.
function finish(scene){
  const fade=(alpha,color,blend=false)=>new T.ShaderMaterial({
    transparent:true,depthWrite:false,blending:blend?T.AdditiveBlending:T.NormalBlending,
    uniforms:{tone:{value:new T.Color(color)},alpha:{value:alpha}},
    vertexShader:'varying vec2 p;void main(){p=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}',
    fragmentShader:`
      uniform vec3 tone;
      uniform float alpha;
      varying vec2 p;
      void main(){
        float a=max(0.,1.-dot(p,p));
        gl_FragColor=vec4(tone,alpha*a*a);
        #include <colorspace_fragment>
      }`
  })
  const shade=fade(.43,'#3e261e'),light=fade(.42,'#ffb983',true)
  const spots=[
    [-2.15,.941,-.011,1.876,1.137],[-3.014,.941,.022,.753,.766],
    [-1.493,.941,-.25,.401,.391],[1.528,.941,-.256,.406,.409],
    [2.455,.941,0,2.386,1.348],[-3.253,.941,.274,.438,.365],
    [-1.125,.942,-2.466,1.33,.537],[-2.276,.942,-2.558,1.837,.537],
    [-3.882,.942,-2.656,.852,.677],[-3.2,.942,-2.566,.706,.642],
    [1.921,.969,-2.9,.674,.379],[4.585,.969,-2.903,.844,.4],
    [0,.012,.462,9.672,1.534],[-3.941,.012,1.767,1.852,1.518],
    [4.095,.012,1.771,1.907,1.573]
  ]
  const flares=[[-3.55,2.573,-.476,1.238,1.151],[-.075,2.93,-.466,1.153,1.197],
    [3.52,2.573,-.476,1.23,1.214],[2.448,1.663,.392,2.417,.422],
    [2.448,1.35,.392,2.373,.309],[-2.031,2.906,-2.932,3.73,1.591]]
  const matrix=new T.Object3D(),quad=new T.PlaneGeometry()
  /** @type {[rows:number[][], material:T.ShaderMaterial, angle:number][]} */
  const layers=[[spots,shade,-PI/2],[flares,light,0]]
  for(const [rows,mat,angle] of layers){
    const group=new T.InstancedMesh(quad,mat,rows.length)
    matrix.rotation.x=angle
    rows.forEach(([x,y,z,w,h],i)=>{
      matrix.position.set(x,y,z);matrix.scale.set(w,h,1);matrix.updateMatrix()
      group.setMatrixAt(i,matrix.matrix)
    })
    scene.add(group)
  }
  const steam=new T.ShaderMaterial({
    uniforms:{time:{value:0}},transparent:true,depthWrite:false,
    vertexShader:'varying vec2 p;void main(){p=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`
      uniform float time;
      varying vec2 p;
      void main(){
        float y=p.y;
        float x=5.*(p.x-.5);
        float curl=sin(7.3*y-2.*time)+sin(11.*y-3.*time)*.4;
        float s=exp(-26.*pow(abs(x-.45*curl*y),2.));
        s+=.57*exp(-34.*pow(abs(x+.19+.29*curl),2.));
        gl_FragColor=vec4(1.,.968,.877,.42*s*smoothstep(0.,.23,y)*(1.-smoothstep(.23,1.,y)));
      }`
  })
  const puff=plane(scene,steam,-1.095,1.271,-2.422,.47,.468)
  return (t,period,mode)=>{
    steam.uniforms.time.value=t
    puff.visible=mode!=='brew'
    light.uniforms.alpha.value=period==='evening' ? .355 : .182
  }
}

export function makeCafe(scene){
  const b=build(scene)
  const hemi=at(scene,new T.HemisphereLight(),0,5,0)
  const sun=at(scene,new T.DirectionalLight(),3.7,4.555,-5.65)
  const soft=at(scene,new T.DirectionalLight('#fff1da',1.407),-2.801,4.16,4.72)
  const orangeLight=at(scene,new T.PointLight('#ffb36c',1.767,3.4,1.55),-1.133,2.428,1.314)
  sun.castShadow=true
  // 그림자를 만드는 인물·도구는 모두 카운터 중앙에 있다.
  sun.target.position.set(0,.94,0)
  scene.add(sun.target)
  Object.assign(sun.shadow.camera,{left:-1.6,right:1.6,bottom:-1.75,top:1.65,near:2.5,far:13})
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.mapSize.set(1024,1024)
  sun.shadow.normalBias=.004
  sun.shadow.bias=-.0002
  scene.fog=new T.Fog('#eeb782',9,42)
  scene.background=new T.Color('#f8c69b')
  const sky=street(scene,b),rain=rainGlass(scene)
  const board=room(scene,b)
  const crest=counter(scene,b)
  espresso(b)
  bakery(scene,b)
  b.done()
  const detail=finish(scene)
  let previous
  return ({t=0,period='dawn',weather='clear',mode='order',portrait=false,camera,compact=false})=>{
    const wet=weather==='rain'
    board(camera,compact)
    crest.parent.visible=mode!=='clean'&&fits(crest,camera)
    const key=period+weather+mode+portrait+compact+camera.aspect
    if(key!==previous){
      previous=key
      const [,,,above,below,intensity,light,power,fog]=shades[period]
      hemi.color.set(above);hemi.groundColor.set(below)
      hemi.intensity=intensity*(period==='evening' ? .807 : 1)
      // 가로 타이틀은 해가 인물 왼쪽에 보이므로 머리·어깨 역광도 왼쪽 뒤에서 온다.
      if(mode==='title'&&!portrait)sun.position.set(-1.2,3.9,-7)
      else sun.position.set(3.7,4.555,-5.65)
      sun.position.add(sun.target.position)
      sun.color.set(wet?'#b9d4f3':light);sun.intensity=wet ? .88 : power
      soft.intensity=mode==='title'?1.828:mode==='brew'?1.614:1.358
      orangeLight.intensity=period==='evening'?2.124:1.121
      scene.fog.color.set(wet?(period==='evening'?'#47516b':'#a4b6cc'):fog)
      b.panes.color.set(period==='day'?'#b2d2dd':'#ffe3bc')
      b.outside.color.set(wet?'#85a6c4':period==='evening'?'#8e85a2':period==='dawn'?'#dfafa2':'#ffffff')
      sky(period,wet,mode==='title',portrait,camera)
    }
    detail(t,period,mode)
    rain(t,wet)
  }
}

