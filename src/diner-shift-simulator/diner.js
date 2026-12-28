import * as T from './vendor/three.module.js'
import {at,group,decal,plane,words} from './kit.js'
import {sculpt} from './minjae.js'

const {PI,sin,cos}=Math
const fir='#154c42',jade='#287363',beech='#e6b982',honey='#bf7848',toast='#8e4e31'
const pepper='#c25532',persimmon='#f48138',rice='#fff1d4',brass='#daaa5d',steel='#ccd6cf',pewter='#79939a',ink='#273337'
const positions=[[-1.92,-1.62],[1.92,-1.62],[1.92,1.54],[-1.92,1.54]]
const times={
  morning:['#689bd0','#ffb181','#fff1be','#ffefd8','#e5b195',1.48,'#ffce92',2.42,'#fbd0a5'],
  noon:['#478abc','#9ddcf6','#f2f6dc','#f6fbff','#ddbc93',1.76,'#ffebc0',2.38,'#c1d9e3'],
  sunset:['#4b4b89','#ef7474','#ffb85e','#fbe5d6','#9e7377',1.39,'#ff9a4f',1.97,'#de8f7c']
}
function random(seed){
  return ()=>{seed=seed*16807%2147483647;return seed/2147483647}
}

// 같은 모양의 가구와 주방 집기를 한 번에 그린다.
function batches(parent){
  const cube=new T.BoxGeometry(),tube=new T.CylinderGeometry(1,1,1,16)
  const cone=new T.CylinderGeometry(1,.62,1,16)
  const ball=new T.SphereGeometry(1,10,6),leaf=new T.IcosahedronGeometry(1,0)
  const ring=new T.TorusGeometry(1,.074,5,20)
  const paint=new T.MeshLambertMaterial(),metal=new T.MeshPhongMaterial({specular:'#9c9e93',shininess:46})
  const luminous=new T.MeshBasicMaterial(),outdoor=new T.MeshLambertMaterial(),windows=new T.MeshBasicMaterial()
  const model=new T.Object3D(),pool=new Map()
  const add=(shape,material,c,x,y,z,w,h,d,rx=0,ry=0,rz=0)=>{
    model.position.set(x,y,z)
    model.scale.set(w,h,d)
    model.rotation.set(rx,ry,rz)
    model.updateMatrix()
    if(!pool.has(material))pool.set(material,new Map())
    const list=pool.get(material)
    if(!list.has(shape))list.set(shape,[])
    list.get(shape).push([model.matrix.clone(),new T.Color(c)])
  }
  function finish(){
    for(const [material,shapes] of pool)for(const [geometry,values] of shapes){
      const mesh=new T.InstancedMesh(geometry,material,values.length)
      mesh.receiveShadow=material===paint||material===metal
      mesh.castShadow=parent.isScene&&(material===paint||material===metal)
      values.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,c)})
      parent.add(mesh)
    }
    pool.clear()
  }
  return {box:(...a)=>add(cube,paint,...a),metal:(...a)=>add(cube,metal,...a),lit:(...a)=>add(cube,luminous,...a),
    oval:(...a)=>add(ball,paint,...a),glow:(...a)=>add(ball,luminous,...a),
    skybox:(...a)=>add(cube,outdoor,...a),hill:(...a)=>add(leaf,outdoor,...a),window:(...a)=>add(cube,windows,...a),
    cyl:(c,x,y,z,r,h,rx=0,ry=0,rz=0)=>add(tube,metal,c,x,y,z,r,h,r,rx,ry,rz),
    bowl:(c,x,y,z,r,h,rx=0)=>add(cone,paint,c,x,y,z,r,h,r,rx),
    ring:(...a)=>add(ring,metal,...a),outdoor,windows,finish}
}

function grain(){
  const rand=random(6712)
  const print=decal((g,w,h)=>{
    g.fillStyle='#e8be89';g.fillRect(0,0,w,h)
    for(let j=0;j<6;j++){
      const y=j*h/6
      g.fillStyle=['#e8bb86','#eabd87','#ecc18e','#e8ba83','#edc28d','#e9bc88'][j]
      g.fillRect(0,y,w,h/6)
      g.fillStyle='#99633e3d';g.fillRect(0,y,w,1.15)
      for(let i=0;i<155;i++){
        const u=rand()*w,v=y+rand()*(h/6-2)+1,len=rand()*435
        g.strokeStyle=i%3?'#76472019':'#fffbd62e'
        g.lineWidth=.3+rand()*1.4
        g.beginPath();g.moveTo(u,v);g.bezierCurveTo(u+len*.3,v+rand()*9-4,u+len*.65,v-3,u+len,v);g.stroke()
      }
    }
    g.strokeStyle='#cf955a';g.lineWidth=4
    g.strokeRect(1,1,w-2,h-2)
  },1024,660)
  return new T.MeshLambertMaterial({map:print.map,side:T.DoubleSide})
}

function tables(scene,b){
  const {box,metal,cyl}=b
  const surface=grain(),bases=[]
  for(const [x,z] of positions){
    const table=plane(scene,surface,x,.76,z,1.58,1.02)
    table.rotation.x=-PI/2
    table.receiveShadow=table.castShadow=true
    box(beech,x,.721,z,1.58,.076,1.02)
    box(toast,x,.686,z,1.566,.021,1.005)
    box(honey,x,.625,z,1.457,.097,.909)
    for(const s of [-1,1]){
      box(fir,x+s*.612,.331,z,.089,.571,.647)
      metal(ink,x+s*.612,.041,z,.15,.075,.746)
      box(jade,x+s*.611,.519,z,.119,.049,.67)
      for(const a of [-1,1]){
        const u=x+a*.43,v=z+s*.856
        box(toast,u,.397,v,.473,.057,.428)
        box(honey,u,.433,v,.48,.045,.444)
        box('#cc7149',u,.454,v,.437,.02,.399)
        for(const e of [-1,1]){
          box('#e19b68',u+e*.205,.465,v,.006,.002,.371)
          box('#e19b68',u,.465,v+e*.184,.41,.002,.007)
          cyl(brass,u+e*.17,.776,v+s*.244,.009,.012,PI/2)
        }
        for(const e of [-1,1]){
          const r=u+e*.195
          for(const n of [-1,1]){
            box(toast,r,.199,v+n*.173,.049,.397,.053,.044*n)
            cyl(ink,r,.021,v+n*.181,.036,.034)
          }
          box(honey,r,.609,v+s*.193,.044,.441,.048,.106*s)
          box(honey,r,.224,v,.031,.034,.336)
        }
        box(honey,u,.773,v+s*.213,.454,.111,.051,.092*s)
        box(toast,u,.842,v+s*.222,.473,.032,.056,.092*s)
        box(brass,u,.725,v+s*.245,.357,.008,.005)
        box(honey,u,.596,v+s*.198,.433,.038,.041)
      }
    }
    // 좌석을 사용 중일 때 식탁 아래의 따뜻한 반사광이 강해진다.
    const material=new T.MeshBasicMaterial({color:'#f3b95b'})
    const strip=new T.Mesh(new T.BoxGeometry(1.386,.015,.012),material)
    at(scene,strip,x,.671,z+.458)
    bases.push(material)
  }
  return bases
}

function floor(scene){
  const texture=decal((g,w,h)=>{
    const rand=random(318)
    const xy=(x,z)=>[(x+5)*w/10,(z+6)*h/12]
    g.fillStyle='#b49372';g.fillRect(0,0,w,h)
    for(let j=0;j<24;j++)for(let i=0;i<20;i++){
      const x=i*w/20,y=j*h/24
      g.fillStyle=['#eed6ad','#eed7ae','#f0d9b4','#f0d7ab'][Math.floor(rand()*4)]
      g.fillRect(x+1,y+1,w/20-2,h/24-2)
      for(let k=0;k<16;k++){
        g.fillStyle=k%3?'#9d692c24':'#ffffdd6a'
        g.fillRect(x+rand()*w/20,y+rand()*h/24,rand()*2+.44,1.85)
      }
    }
    const stain=(x,z,rx,rz,alpha)=>{
      const [a,d]=xy(x,z)
      g.save();g.translate(a,d);g.scale(rx*w/10,rz*h/12)
      const f=g.createRadialGradient(0,0,.01,0,0,1)
      f.addColorStop(0,'rgba(56,36,21,'+alpha+')')
      f.addColorStop(.64,'rgba(77,38,23,'+alpha*.47+')')
      f.addColorStop(1,'rgba(84,51,24,0)')
      g.fillStyle=f;g.fillRect(-1,-1,2,2);g.restore()
    }
    for(const [x,z] of positions){
      stain(x,z,1.32,1.49,.42)
      for(const sx of [-1,1]){
        stain(x+sx*.621,z,.201,.75,.63)
        for(const sz of [-1,1])stain(x+sx*.43,z+sz*.856,.464,.43,.32)
      }
    }
    // 중앙 통로에는 밝은 타일과 유약 장식을 넣어 의자 사이로 길이 이어져 보이게 한다.
    for(const z of [-3,-1.5,0,1.5,3]){
      const [x,y]=xy(0,z)
      g.save();g.translate(x,y);g.rotate(PI/4)
      g.fillStyle='#548375';g.fillRect(-12,-12,24,24)
      g.fillStyle='#ffda9d';g.fillRect(-8,-8,16,16)
      g.fillStyle='#c77542';g.fillRect(-4,-4,8,8);g.restore()
    }
    for(let j=-4;j<=4;j++)stain(j,-4.032,1.39,.72,.62)
    for(const s of [-1,1]){
      stain(s*4.287,0,.765,12,.58)
      for(let j=0;j<8;j++){
        const [a,b]=xy(s*3.974,j-3.5)
        g.save();g.translate(a,b);g.rotate(.785)
        g.fillStyle='#886e44a0';g.fillRect(-9,-9,18,18)
        g.restore()
      }
    }
  },1200,1440)
  texture.map.anisotropy=8
  const ground=plane(scene,new T.MeshLambertMaterial({map:texture.map}),0,0,0,10,12)
  ground.rotation.x=-PI/2;ground.receiveShadow=true
}

function symbol(g,x,y,r,bright){
  g.save();g.translate(x,y);g.scale(r/100,r/100)
  g.fillStyle=bright;g.beginPath();g.arc(0,0,98,0,2*PI);g.fill()
  g.lineCap='round';g.lineWidth=8;g.strokeStyle=rice
  for(const a of [-1,0,1]){
    g.beginPath();g.moveTo(31*a,-19)
    g.bezierCurveTo(31*a+22,-39,31*a-22,-42,31*a,-65);g.stroke()
  }
  g.fillStyle=rice;g.beginPath();g.roundRect(-68,0,136,49,[5,5,52,52]);g.fill()
  g.fillRect(-42,55,84,9)
  g.fillStyle=bright;g.fillRect(-58,9,116,6)
  g.restore()
}

function signs(scene,b){
  const {box,metal,lit}=b
  box(toast,0,2.55,-4.271,3.462,.866,.178)
  for(const s of [-1,1]){
    box(honey,s*1.677,2.551,-4.198,.029,.883,.154)
    for(const y of [2.197,2.91])b.cyl(brass,s*1.668,y,-4.115,.018,.024,PI/2)
  }
  box(beech,0,2.55,-4.173,3.398,.822,.035)
  const label=decal((g,w,h)=>{
    g.fillStyle='#17493c';g.fillRect(0,0,w,h)
    g.strokeStyle='#e7bb70';g.lineWidth=5;g.strokeRect(12,12,w-24,h-24)
    symbol(g,156,145,105,'#eb672f')
    words(g,'한 상의 온도',715,151,158,rice,822)
  },1240,280)
  const sign=plane(scene,label,0,2.55,-4.151,3.334,.757)
  // 메뉴 화면에서는 제목 뒤에 같은 글자를 다시 쓰지 않고 주방의 문양만 내건다.
  const emblem=decal((g,w,h)=>{
    g.fillStyle='#113d37';g.fillRect(0,0,w,h)
    for(let y=0;y<5;y++)for(let x=0;x<11;x++){
      g.strokeStyle='#256053';g.lineWidth=3
      for(let n=1;n<=3;n++){
        g.beginPath();g.arc(136*x-(y%2)*68,69*y,22*n,PI,2*PI);g.stroke()
      }
    }
    g.strokeStyle='#d79950';g.lineWidth=8;g.strokeRect(10,10,w-20,h-20)
    symbol(g,w/2,h/2,106,'#cf5427')
    for(const x of [w*.263,w*.737]){
      g.strokeStyle='#f8bc6d';g.lineWidth=4
      for(const s of [-1,1]){
        g.beginPath()
        g.moveTo(x+44*s,h/2);g.lineTo(x+153*s,h/2);g.stroke()
      }
      g.save();g.translate(x,h*.5);g.rotate(PI/4)
      g.fillStyle='#ebac6a';g.fillRect(-18,-18,36,36);g.restore()
    }
  },1240,280)
  for(const x of [-1.228,1.228])metal(ink,x,3.262,-4.255,.044,.712,.044)
  lit('#ffeaaa',0,2.106,-4.236,3.214,.017,.042)
  box(toast,-2.725,1.999,-4.836,1.795,1.552,.107)
  const board=decal((g,w,h)=>{
    g.fillStyle='#fff2d2';g.fillRect(0,0,w,h)
    g.strokeStyle='#b37044';g.lineWidth=4;g.strokeRect(15,15,w-30,h-30)
    words(g,'차림표',w/2,109,82,fir)
    g.fillStyle='#cb683a';g.fillRect(70,171,w-140,5)
    const menu=[['국수','7,000'],['비빔국수','8,000'],['만두','4,000']]
    menu.forEach(([dish,price],i)=>{
      const y=273+137*i
      g.textAlign='left';words(g,dish,66,y,68,ink,300)
      g.textAlign='right';words(g,price,w-70,y,68,'#ad4528')
      g.fillStyle='#c69d74';g.fillRect(67,y+66,w-134,2)
    })
  },768,664)
  plane(scene,board,-2.725,1.999,-4.773,1.693,1.46)
  for(const s of [-1,1])box(fir,-2.725+s*.61,2.948,-4.834,.062,.411,.069)
  const mat=decal((g,w,h)=>{
    g.fillStyle='#ffdd9d';g.fillRect(0,0,w,h)
    symbol(g,w/2,h*.445,126,pepper)
    words(g,'한 상의 온도',w/2,h*.801,43,fir)
  },353,409)
  plane(scene,mat,0,.448,-3.772,.565,.654)
  return title=>{sign.material=title?emblem:label}
}

function kitchen(scene,b){
  const {box,lit,cyl,bowl,metal,oval,ring}=b
  // 출식대 중앙은 쟁반이 놓일 자리다.
  box(fir,0,.434,-4.201,7.115,.869,.793)
  for(let j=-37;j<=37;j++)box(j%3?jade:fir,j*.094,.431,-3.799,.082,.692,.027)
  box(toast,0,.105,-3.777,7.123,.13,.062)
  metal(brass,0,.756,-3.778,7.119,.031,.053)
  box(honey,0,.86,-4.2,7.214,.108,.899)
  box(beech,0,.909,-4.2,7.223,.042,.9)
  lit('#ffe7a0',0,.804,-3.771,7.061,.013,.019)
  // 나무 국자 걸이, 통마늘과 묶어 놓은 말린 고추.
  for(const sign of [-1,1]){
    const x=sign*3.82
    metal(brass,x,2.747,-5.625,.041,.135,.044)
    const bundle=sculpt(sign<0?'마늘 묶음':'말린 고추',({oval,sweep})=>{
      sweep('#bc8855',[[0,0,0],[.023,-.177,.018],[-.015,-.519,.038],[0,-.674,.01]],.009,.012,[0,0,1],false,9,5)
      for(let i=0;i<6;i++){
        const u=i%2?.034:-.034,v=-.119-.091*i
        if(sign<0){
          for(let j=0;j<4;j++)oval(j%2?'#ffe7a9':'#fff6d5',u+.027*sin(j*PI*.5),v,.02+.028*cos(j*PI*.5),.037,.047,.033,.083,7,4)
        }else{
          const d=i%2?1:-1
          sweep(i%2?'#ac2b20':'#da4623',[[u,v,0],[u+d*.024,v-.063,.027],[u+d*.074,v-.148,.023],[u+d*.128,v-.157,.027]],.033,.025,[0,0,1],t=>.055+.946*Math.pow(sin(PI*t),.556),12,7)
          oval('#628142',u,v,.009,.018,.02,.016,.098,7,4)
        }
      }
    })
    at(scene,bundle,x,2.752,-5.609)
  }
  const lens=new T.MeshBasicMaterial({color:'#466f5d'})
  const call=at(scene,new T.Mesh(new T.CylinderGeometry(.069,.077,.087,16),lens),1.913,1.064,-4.023)
  call.name='출식대 준비등'
  cyl(ink,1.913,.982,-4.023,.092,.094)
  cyl(ink,1.913,1.114,-4.023,.079,.022)
  // 왼쪽의 양은 냄비와 대나무 찜기, 오른쪽의 수저와 나가는 그릇.
  for(let j=0;j<3;j++){
    const y=.981+j*.097
    cyl('#cf8d4d',-2.082,y,-4.18,.237,.091)
    cyl('#8f522f',-2.082,y-.034,-4.18,.24,.012)
  }
  bowl(beech,-2.082,1.253,-4.18,.249,.073,PI)
  ring(toast,-2.082,1.293,-4.18,.068,.039,.138)
  for(let j=0;j<3;j++){
    const x=2.277+j*.383,z=-4.248
    cyl(honey,x,.952,z,.17,.032)
    for(let i=0;i<5-j;i++){
      const y=1.025+.041*i
      bowl(rice,x,y,z,.17,.109)
      cyl(j===1?pepper:fir,x,y+.043,z,.167,.013)
      cyl('#d0be9e',x,y+.056,z,.145,.006)
    }
  }
  for(const x of [2.33,2.662]){
    cyl(pewter,x,1.039,-3.948,.091,.217)
    cyl(steel,x,1.148,-3.948,.097,.018)
    cyl(ink,x,1.159,-3.948,.077,.007)
    for(let j=0;j<8;j++){
      const u=x+.055*sin(j*2.4),z=-3.948+.046*cos(j*2.4)
      cyl(x<2.5?'#b16f38':steel,u,1.235,z,.009,.254,0,0,.121*cos(j))
      if(x>2.5)oval(steel,u-.014*cos(j),1.371,z,.021,.045,.008,0,0,.124*cos(j))
    }
  }
  box(toast,3.211,1.025,-3.994,.324,.191,.218)
  box(rice,3.211,1.126,-3.994,.272,.013,.092)
  box('#fff8e8',3.211,1.166,-3.994,.127,.086,.014,0,0,-.24)
  for(const x of [-3.282,-3.086,-2.884]){
    cyl('#f5eee0',x,1.051,-4.163,.078,.242)
    cyl(x<-3?persimmon:fir,x,1.186,-4.163,.081,.05)
    cyl(ink,x,1.236,-4.163,.017,.058)
  }
  metal(pewter,0,.45,-5.781,8.63,.877,.961)
  metal(steel,0,.891,-5.742,8.699,.089,1.018)
  for(const s of [-1,1])box('#c3b899',s*3.032,1.686,-6.255,2.871,3.44,.103)
  for(let i=-14;i<15;i++)for(let j=0;j<11;j++){
    const x=i*.306,y=1.053+j*.24
    if(Math.abs(x)<1.53&&y>1.4&&y<2.95)continue
    box(j===1?jade:(i+j)%3?rice:'#f5dfb9',x,y,-6.18,.298,.232,.052)
  }
  for(let i=-6;i<=6;i++)box(jade,i*.629,.504,-5.279,.61,.736,.065)
  for(let i=-2;i<=2;i++){
    const x=i*.648
    box(ink,x,.958,-5.745,.603,.068,.526)
    metal(steel,x,.994,-5.748,.44,.024,.386)
    for(let j=0;j<3;j++)metal(ink,x+(j-1)*.104,1.016,-5.777,.049,.037,.428)
    for(const a of [-1,1])cyl(ink,x+a*.142,.842,-5.224,.043,.054,PI/2)
  }
  for(const x of [-1.231,.969]){
    cyl(pewter,x,1.236,-5.678,.319,.412)
    cyl(steel,x,1.455,-5.678,.334,.042)
    for(const y of [1.061,1.296,1.327])cyl(steel,x,y,-5.678,.321,.009)
    metal(ink,x,1.363,-5.354,.127,.051,.009)
    cyl('#ae652e',x,1.478,-5.678,.29,.015)
    for(let j=0;j<5;j++)oval(j%2?jade:rice,x+.115*cos(j*2),1.49,-5.685+.107*sin(j*2),.064,.009,.032,j*.3)
    for(const a of [-1,1])box(ink,x+a*.354,1.356,-5.678,.136,.037,.091)
    cyl(steel,x+.151,1.615,-5.702,.016,.409,0,0,-.35)
  }
  for(const x of [-1.781,1.781]){
    metal(ink,x,1.515,-4.396,.066,1.164,.091)
    metal(brass,x,1.534,-4.341,.024,.985,.025)
  }
  // 상단 가림막, 주문표 레일과 세척한 국자.
  metal(steel,0,2.883,-5.722,3.287,.247,.969)
  metal(pewter,0,2.739,-5.676,3.597,.109,1.039)
  lit('#ffefb5',0,2.679,-5.342,3.402,.023,.139)
  metal(ink,0,2.109,-4.729,3.195,.042,.052)
  for(let i=0;i<5;i++){
    // 다섯 전표를 레일 왼쪽에 모아 계산대 시야에 뒷면이 걸리지 않게 한다.
    const x=-1.491+i*.171
    box(i%2?'#ffedcc':rice,x,1.991,-4.727,.144,.223,.009,0,0,.032*sin(i))
    metal(brass,x,2.09,-4.701,.05,.061,.036)
    for(let j=0;j<4;j++)box(j?ink:pepper,x,2.038-.031*j,-4.713,.112-.015*j,.008,.006)
  }
  for(let j=0;j<4;j++){
    const x=1.008+j*.163
    cyl(steel,x,1.922,-4.727,.013,.37)
    oval(steel,x,1.717,-4.734,.061,.082,.028)
  }
  for(const x of [-1.45,1.45]){
    cyl(brass,x,1.428,-5.826,.069,.166)
    cyl(pepper,x,1.523,-5.826,.065,.037)
  }
  for(const x of [-2.11,-2.528,-2.946]){
    box(steel,x,1.022,-5.658,.367,.178,.5)
    metal(ink,x,1.123,-5.658,.34,.013,.471)
    box(x<-2.7?pepper:x<-2.4?'#549044':'#e4c471',x,1.134,-5.661,.311,.009,.446)
  }
  // 벽의 여분 앞치마는 등판과 고리, 주머니를 각각 조형한다.
  box(honey,3.136,2.668,-5.952,1.726,.103,.151)
  for(const s of [-1,1]){
    const x=3.12+s*.37,color=s<0?pepper:jade
    cyl(brass,x,2.669,-5.806,.039,.188,PI/2)
    const apron=sculpt('주방 앞치마',({grid,sweep,panel})=>{
      sweep(toast,[[-.123,2.247,.015],[-.016,2.688,0],[.127,2.247,.015]],.018,.009)
      grid(27,8,(u,v)=>{
        const w=.282-.137*T.MathUtils.smoothstep(v,.42,.766)
        return [new T.Vector3((u*2-1)*w,1.317+.938*v+.014*cos(8*u),.026+.019*sin(25*u)*(1-v)),color]
      })
      panel('#f7cc91',[[-.137,1.549,.052],[.139,1.549,.052],[.133,1.737,.055],[-.133,1.737,.055]])
      sweep('#f4d194',[[-.26,1.831,.036],[0,1.814,.064],[.26,1.831,.031]],.014,.011)
    })
    at(scene,apron,x,0,-5.723)
  }
  return {lens,sign:signs(scene,b)}
}

function breeze(scene){
  const steam=new T.ShaderMaterial({
    uniforms:{time:{value:0}},transparent:true,depthWrite:false,side:T.DoubleSide,
    vertexShader:'varying vec2 p;void main(){p=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`
      uniform float time;
      varying vec2 p;
      void main(){
        float y=p.y;
        float x=(p.x-.5)*6.5;
        float a=y*8.-time*2.02;
        float u=.75*sin(a)+.37*cos(1.69*a+.9);
        float v=.5*sin(y*7.-time*1.38)+.19*cos(1.8*a);
        float s=exp(-8.*pow(abs(x-y*u+.73),2.))+exp(-8.*pow(abs(x-y*v-.58),2.));
        s+=.63*exp(-4.*pow(abs(x+y*u),2.));
        float m=smoothstep(.0,.14,y)*(1.-smoothstep(.27,.99,y));
        gl_FragColor=vec4(1.,.986,.865,m*s*.44);
      }`
  })
  for(const x of [-1.231,.969])plane(scene,steam,x,1.864,-5.617,1.121,.806)
  plane(scene,steam,-2.082,1.569,-4.131,.72,.544)
  return t=>steam.uniforms.time.value=t
}

function windows(scene,b){
  const {box,metal,oval,cyl,bowl,lit}=b
  for(const x of [-1.61,-.504,.601,1.61])box(fir,x,2.088,-6.049,.066,1.77,.106)
  for(const y of [1.357,2.531,2.95])box(fir,0,y,-6.042,3.313,.096,.124)
  box(beech,0,1.351,-5.986,3.441,.055,.31)
  for(const s of [-1,1]){
    const x=4.357*s
    box(fir,x,.428,-.366,.166,.859,11.735)
    for(let j=-22;j<=17;j++)box(j%2?jade:'#216353',x-s*.085,.429,j*.265,.018,.738,.253)
    box(toast,x-s*.046,.112,-.392,.173,.188,11.657)
    box(beech,x-s*.06,.879,-.395,.294,.083,11.602)
    for(const y of [.967,2.799,3.338])box(fir,x,y,-.65,.082,.09,11.202)
    for(let j=-4;j<4;j++)box(fir,x,2.081,j*1.56,.086,2.421,.092)
    box(pepper,x,3.397,-.741,.155,.247,10.814)
    for(let j=-13;j<=10;j++)box(j%2?rice:pepper,x-s*.034,3.162,j*.431,.113,.242,.431)
    for(const z of [-3.21,.206,3.174]){
      const u=x-s*.103
      bowl(s<0?pepper:rice,u,1.015,z,.116,.191)
      cyl(toast,u,1.115,z,.098,.018)
      for(let j=0;j<9;j++){
        const a=j*2.4
        oval([fir,'#78a159','#47845a'][j%3],u+.088*sin(a),1.209+.019*(j%4),z+.112*cos(a),.044,.181,.067,.732*cos(a),a,-.673*sin(a))
      }
    }
    for(const u of [-3.85,-1.561,0,1.561,3.85])box(fir,u,3.219,-6.106,.082,.938,.146)
    // 주방 양쪽의 정리함은 작업 통로 바깥에 둔다.
    const station=s*3.992
    box(fir,station,.475,-4.105,.618,.924,.848)
    metal(pewter,station,.945,-4.105,.646,.051,.896)
    bowl(rice,station,1.018,-4.183,.229,.102)
    for(let i=0;i<6;i++)cyl(i%2?steel:rice,station,1.082+.039*i,-4.183,.236,.033)
    box(brass,station,.702,-3.673,.301,.047,.044)
    lit('#ffedc9',s*4.204,3.25,-1.21,.013,.019,9.557)
  }
  // 상부 구조물은 내려다보는 장면에서 한꺼번에 숨긴다.
  const high=group(scene),h=batches(high)
  h.box('#f7e5be',0,3.739,-.551,9.121,.131,11.659)
  for(const z of [-4.527,-2.95,.112,3.02])h.box(toast,0,3.571,z,8.764,.189,.216)
  for(const x of [-3.73,-.859,.859,3.73])h.box(honey,x,3.613,-.544,.14,.161,11.232)
  for(const s of [-1,1])for(const z of [-3.22,-.408,1.56]){
    const x=s*(z===-3.22?2.511:1.908)
    h.cyl(ink,x,3.13,z,.012,.866)
    h.cyl(brass,x,2.794,z,.068,.185)
    h.bowl(s<0?fir:pepper,x,2.625,z,.236,.221,PI)
    h.cyl(brass,x,2.511,z,.24,.019)
    h.glow('#fff3b6',x,2.482,z,.093,.088,.093)
  }
  h.finish()
  return high
}

function district(scene,b){
  const {skybox:box,hill,window:lit}=b
  const rand=random(582)
  const uniforms={top:{value:new T.Color()},edge:{value:new T.Color()},low:{value:new T.Color()},sun:{value:new T.Vector3()},wet:{value:0}}
  const sky=new T.Mesh(new T.SphereGeometry(57,28,18),new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,uniforms,
    vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`
      varying vec3 p;uniform vec3 top,edge,low,sun;uniform float wet;
      void main(){
        vec3 d=normalize(p);
        vec3 col=mix(low,edge,smoothstep(-.055,.189,d.y));
        col=mix(col,top,smoothstep(.108,.493,d.y));
        float k=length(normalize(sun)-d);
        col+=vec3(1.,.8,.46)*(1.-wet)*(1.48*(1.-smoothstep(.035,.037,k))+.47*exp(-k*15.));
        gl_FragColor=vec4(col,1.);
        #include <colorspace_fragment>
      }`
  }))
  sky.renderOrder=-10
  scene.add(sky)
  box('#68788c',0,-.273,0,45,.16,43)
  for(const s of [-1,1]){
    box('#c6b29c',s*5.371,-.161,-1,2.267,.244,32)
    for(let i=-9;i<=8;i++)box('#bea78b',s*5.343,-.034,i*1.55,2.27,.027,1.519)
    for(let j=-7;j<7;j++)box('#f4ba4b',s*8.729,-.181,j*2.68,.095,.008,1.296)
    for(let i=-3;i<=3;i++)box(rice,s*(8.599+i*.631),-.182,-3.018,.293,.011,2.255)
    for(let j=-4;j<=3;j++){
      const z=j*4.128-.382,h=3.466+rand()*4.885
      const color=['#d09778','#e1bd87','#b2b9b8'][(j+6)%3]
      box(color,s*13.7,h*.5,z,4.338,h,3.913)
      box('#526166',s*13.7,h,z,4.511,.137,4.087)
      box(fir,s*11.472,1.236,z,.201,2.406,3.624)
      for(let i=-1;i<=1;i++){
        lit('#ffe2ac',s*11.319,1.105,z+i*1.103,.092,1.718,1.015)
        for(let l=0;l<2;l++){
          if(h>3.67+l*1.94)lit(i?'#f7cb8a':'#8895a7',s*11.504,3.378+1.94*l,z+1.221*i,.081,1.036,.89)
        }
      }
      const awning=[pepper,fir,'#61809a'][(j+6)%3]
      for(let i=0;i<14;i++)box(i%2?rice:awning,s*10.99,2.049,z+.275*(i-6.5),.879,.122,.271,0,0,s*.28)
      if(j>-3&&j<3){
        const signs=['다락책방','하루세탁','마을문구','봄꽃','정류장']
        const name=signs[(j+(s>0?2:4))%5]
        const face=decal((g,w,h)=>{
          g.fillStyle=awning;g.fillRect(0,0,w,h)
          words(g,name,w*.5,h*.54,72,rice,w-51)
        },422,99)
        plane(scene,face,s*11.303,2.71,z,3.448,.815).rotation.y=-s*PI/2
      }
    }
    for(let j=-3;j<=2;j++){
      const z=j*5.86+2.427
      box('#795545',s*6.139,1.184,z,.224,2.416,.222)
      for(let k=0;k<8;k++){
        const a=k*2.4
        hill(['#83a754','#b9b560','#548568'][k%3],s*6.139+.582*sin(a),2.136+.16*k,z+.627*cos(a),.739,.815,.8)
      }
    }
  }
  for(let j=-11;j<=11;j++){
    const x=j*2.312+rand()-.73
    const h=1.199+rand()*2.886
    box('#7f8496',x,h*.5,-18.839,2.116,h,2.221)
    for(let k=-1;k<=1;k++)for(let v=0;v<3;v++){
      if(rand()>.34)lit('#ffe1a4',x+.614*k,h-.349-v*.689,-17.703,.341,.337,.04)
    }
    hill('#758b96',x*1.396,-2.511,-24,5.62,3.068+rand()*2.526,5.009)
  }
  const drops=new T.InstancedMesh(new T.PlaneGeometry(),new T.MeshBasicMaterial({
    color:'#e7f4ff',transparent:true,opacity:.48,depthWrite:false,side:T.DoubleSide
  }),264)
  const seeds=Array.from({length:drops.count},(_,i)=>[i%2?1:-1,rand(),rand(),rand(),i%4])
  const tmp=new T.Object3D()
  drops.frustumCulled=false;scene.add(drops)
  return (t,period,wet)=>{
    const colors=times[period]
    uniforms.top.value.set(wet?'#526f87':colors[0])
    uniforms.edge.value.set(wet?'#a5b9c2':colors[1])
    uniforms.low.value.set(wet?'#d8e2ed':colors[2])
    uniforms.wet.value=wet?1:0
    uniforms.sun.value.set(-.7,period==='noon' ? .428 : .147,-.725)
    drops.visible=wet
    if(!wet)return
    seeds.forEach(([s,u,y,q,k],i)=>{
      const v=(y+t*(.6+q*.47))%1
      if(k===0)tmp.position.set(4.12*u-2.126+.221*v,3.167-1.951*v,-6.436-q*1.658)
      else tmp.position.set(s*(4.474+q*2.32),3.517-2.717*v,-6+u*11.606+.401*v)
      tmp.rotation.set(-.136,k===0?0:PI/2,.147)
      tmp.scale.set(.012,.084+q*.14,1)
      tmp.updateMatrix()
      drops.setMatrixAt(i,tmp.matrix)
    })
    drops.instanceMatrix.needsUpdate=true
  }
}

export function makeDiner(scene){
  const b=batches(scene)
  const ambient=at(scene,new T.HemisphereLight(),0,5,0)
  const sun=at(scene,new T.DirectionalLight(),-4.4,6.966,-.881)
  const fill=at(scene,new T.DirectionalLight('#ffebd3',1.094),2.72,3.544,5.987)
  const worklight=at(scene,new T.PointLight('#ffbd68',2.97,5,1.56),0,2.753,-3.827)
  sun.castShadow=true
  Object.assign(sun.shadow.camera,{left:-6,right:6,bottom:-6,top:6,near:.05,far:23})
  sun.shadow.mapSize.set(1024,1024)
  sun.shadow.normalBias=.007;sun.shadow.bias=-.00034
  // 해의 목표가 원점이므로 두 축과 해 위치의 내적은 0이다.
  const back=sun.position.clone().normalize()
  const across=new T.Vector3(0,1,0).cross(back).normalize()
  const upward=back.clone().cross(across)
  const covered=new T.Box3(),corner=new T.Vector3()
  let fitted=false
  function fitSun(area){
    if(area?fitted&&area.equals(covered):!fitted)return
    fitted=!!area
    let left=-6,right=6,bottom=-6,upper=6
    if(area){
      covered.copy(area)
      left=bottom=Infinity;right=upper=-Infinity
      const {min,max}=area
      for(let i=0;i<8;i++){
        corner.set(i&1?max.x:min.x,i&2?max.y:min.y,i&4?max.z:min.z)
        const u=corner.dot(across),v=corner.dot(upward)
        left=Math.min(left,u);right=Math.max(right,u)
        bottom=Math.min(bottom,v);upper=Math.max(upper,v)
      }
      left-=.06;right+=.06;bottom-=.06;upper+=.06
    }
    Object.assign(sun.shadow.camera,{left,right,bottom,top:upper})
    sun.shadow.camera.updateProjectionMatrix()
    const ratio=Math.max(right-left,upper-bottom)/12
    sun.shadow.bias=-.00034*ratio
    sun.shadow.normalBias=.007*ratio
  }
  scene.fog=new T.Fog('#efc28b',9.4,34)
  scene.background=new T.Color('#f9d5ac')
  floor(scene)
  const bases=tables(scene,b),{lens:call,sign}=kitchen(scene,b),roof=windows(scene,b)
  const sky=district(scene,b),steam=breeze(scene)
  b.finish()
  let last
  return ({t=0,period='morning',weather='clear',mode='floor',occupied=[],ready=false,shade=null}={})=>{
    fitSun(shade)
    sign(mode==='title')
    roof.visible=mode==='title'||mode==='film'
    const wet=weather==='rain'
    if(last!==period+weather){
      last=period+weather
      const [,,,above,below,power,sunlight,key,fog]=times[period]
      ambient.color.set(above);ambient.groundColor.set(below)
      ambient.intensity=power
      sun.color.set(wet?'#c1d5ea':sunlight);sun.intensity=wet?1.02:key
      fill.intensity=wet?1.269:1.096
      worklight.intensity=period==='sunset'?3.768:2.894
      scene.fog.color.set(wet?'#819db7':fog)
      b.outdoor.color.set(wet?'#7791af':period==='sunset'?'#be8d8c':'#fff8f0')
      b.windows.color.set(period==='noon'?'#b2bfc0':'#ffe2bc')
    }
    bases.forEach((mat,i)=>mat.color.set(occupied?.[i]?'#ffca68':'#75482e'))
    const issued=Array.isArray(ready)?ready.some(Boolean):!!ready
    call.color.set(issued?'#58ffba':'#455f51')
    if(issued)call.color.multiplyScalar(.93+.17*sin(3.88*t))
    steam(t)
    sky(t,period,wet)
  }
}

