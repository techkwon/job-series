import * as T from './vendor/three.module.js'

const PI=Math.PI, TAU=2*PI
const walnut='#784631', darkWood='#563337', brass='#e99f46', cream='#fff1cb'
const ink='#32304a', teal='#167364', sage='#72a692', red='#bb4044'
const spines=[ink,'#4a6c94',sage,'#e09653','#b85f54','#81608a','#efd9a4','#2d746e']

// 종이를 책상 위에서 +Z 방향을 보고 있는 사람에게 맞춘다.
function paperMap(mode){
  const paper=document.createElement('canvas')
  paper.width=1024;paper.height=690
  const g=paper.getContext('2d')
  g.fillStyle='#fff0cc';g.fillRect(0,0,1024,690)
  g.lineJoin=g.lineCap='round'
  const pen='#394670',faint='#7996a744'
  function line(points,color=pen,width=4){
    g.strokeStyle=color;g.lineWidth=width
    g.beginPath();g.moveTo(points[0],points[1])
    for(let i=2;i<points.length;i+=2)g.lineTo(points[i],points[i+1])
    g.stroke()
  }
  function rect(x,y,w,h,fill,color=pen,width=4){
    if(fill){g.fillStyle=fill;g.fillRect(x,y,w,h)}
    g.strokeStyle=color;g.lineWidth=width;g.strokeRect(x,y,w,h)
  }
  function oval(x,y,w,h,fill,color=pen,width=4){
    g.beginPath();g.ellipse(x,y,w,h,0,0,TAU)
    if(fill){g.fillStyle=fill;g.fill()}
    g.strokeStyle=color;g.lineWidth=width;g.stroke()
  }
  if(mode==='save'){
    for(let x=28;x<1024;x+=30)line([x,0,x,690],faint,1)
    for(let y=24;y<690;y+=30)line([0,y,1024,y],faint,1)
    // 창가에 두 의자를 나란히 둔 가게 도면과 작은 입면 스케치
    const wall='#465782',aqua='#c1ded6'
    rect(59,74,438,475,null,wall,10)
    rect(77,89,400,52,aqua)
    for(let i=0;i<7;i++)line([127+i*50,89,127+i*50,141])
    for(const x of [192,311]){
      rect(x,237,66,52,'#ffcb86')
      line([x-6,282,x-6,301,x+72,301,x+72,282])
    }
    rect(121,165,309,50,'#f3dfb4')
    for(const x of [112,245])for(let i=0;i<3;i++)rect(x+i*31,351,31,145,'#eddeb7')
    rect(394,359,59,133,aqua)
    line([61,590,493,590],wall,2)
    for(const x of [61,493])line([x-11,601,x+11,579],wall,2)
    rect(570,216,393,277,null,wall,6)
    rect(591,262,202,220,'#d2e4da')
    rect(813,262,124,227,null)
    line([692,263,692,482,692,412,792,412,590,412])
    line([837,343,837,398],wall,7)
    for(let j=0;j<9;j++){
      g.fillStyle=j%2?'#e89061':'#efcb8e'
      g.beginPath();g.moveTo(580+j*41,156);g.lineTo(621+j*41,156)
      g.lineTo(549+(j+1)*48,235);g.lineTo(549+j*48,235);g.closePath()
      g.fill();g.strokeStyle=wall;g.lineWidth=3;g.stroke()
    }
    for(const x of [620,709]){
      rect(x,486,59,13,'#f6ca8a')
      line([x+6,500,x,552]);line([x+52,500,x+58,552])
    }
    line([547,557,980,557],wall,4)
    oval(913,570,34,9,aqua)
    line([911,541,911,485,882,454,911,485,940,449],teal)
  }else{
    rect(74,57,886,566,null,'#b79b70',3)
    for(let i=0;i<4;i++){
      const y=128+141*i
      line([74,y+69,960,y+69],'#c3ad87',2)
      if(i===0){
        for(let j=-2;j<=2;j++)oval(198+j*24,y+j*j*6,22,40-j*j*4,'#e6aa54','#874828',5)
      }else if(i===1){
        oval(198,y,64,45,'#ffdc83','#975e31',5)
        for(let j=-1;j<=1;j++){
          line([169+j*21,y-21,216+j*22,y+21],'#b07740',3)
          line([216+j*21,y-21,169+j*22,y+21],'#b07740',3)
        }
      }else if(i===2){
        rect(146,y-32,104,74,'#e6ab6f','#965532',6)
        rect(155,y-23,86,58,'#ffedb5','#f7d598',3)
        oval(198,y-31,62,24,'#ffedb5','#965532',5)
      }else{
        oval(198,y,66,40,'#de9050','#875027',5)
        for(let j=-1;j<=1;j++)line([185+j*25,y-22,208+j*25,y+20],'#fff0be',7)
      }
      for(let j=0;j<6-i;j++)line([389+j*28,y-31,402+j*28,y+28])
      if(i<2)line([375,y+15,508,y-15])
      oval(694,y,44,44,null)
      line([694,y-31,694,y,694+26*Math.cos(i*2),y+26*Math.sin(i*2)])
      for(let j=0;j<12;j++)oval(694+35*Math.cos(j*PI/6),y+35*Math.sin(j*PI/6),1,1,pen,pen,2)
      rect(835,y-24,46,46,null,'#9b8e77')
      if(i<3)line([839,y-3,856,y+14,897,y-32],red,6)
    }
    for(const x of [313,600,772])line([x,57,x,623],'#c3ad87',2)
  }
  const map=new T.CanvasTexture(paper)
  map.colorSpace=T.SRGBColorSpace
  map.anisotropy=8
  return map
}

export function buildRoom(scene,mode){
  const study=mode==='study',saving=mode==='save'
  const room=new T.Group()
  room.name='room-'+mode
  scene.add(room)
  const cube=new T.BoxGeometry(),sphere=new T.SphereGeometry(.5,14,10)
  const tube=new T.CylinderGeometry(.5,.5,1,20)
  const pot=new T.CylinderGeometry(.49,.38,1,20)
  const hood=new T.CylinderGeometry(.25,.5,1,32,1,true)
  const ring=new T.TorusGeometry(.5,.055,6,20)
  const standard=new T.MeshStandardMaterial({roughness:.77})
  const gloss=new T.MeshStandardMaterial({roughness:.25,metalness:.11})
  const lit=new T.MeshBasicMaterial()
  const batches=new Map(),dummy=new T.Object3D()
  function push(geo,mat,color){
    const key=geo.id+'-'+mat.id
    if(!batches.has(key))batches.set(key,{geo,mat,items:[]})
    dummy.updateMatrix()
    batches.get(key).items.push({matrix:dummy.matrix.clone(),color:new T.Color(color)})
  }
  function piece(geo,c,x,y,z,w,h,d,rx=0,ry=0,rz=0,mat=standard){
    dummy.position.set(x,y,z);dummy.scale.set(w,h,d)
    dummy.rotation.set(rx,ry,rz,'YXZ')
    push(geo,mat,c)
  }
  const box=(...a)=>piece(cube,...a)
  const ball=(...a)=>piece(sphere,...a)
  const cyl=(...a)=>piece(tube,...a)
  const axis=new T.Vector3(0,1,0),dir=new T.Vector3()
  function rod(c,a,b,width,mat=standard){
    dir.set(b[0]-a[0],b[1]-a[1],b[2]-a[2])
    dummy.position.set((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2)
    dummy.scale.set(width,dir.length(),width)
    dummy.quaternion.setFromUnitVectors(axis,dir.normalize())
    push(tube,mat,c)
  }
  let seed=4317
  const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
  function plant(x,y,z,k,flowers=false){
    const c=flowers?'#adc5c1':'#be6843'
    piece(pot,c,x,y+.09*k,z,.21*k,.18*k,.21*k)
    cyl(c,x,y+.17*k,z,.23*k,.045*k,.23*k)
    cyl('#554238',x,y+.195*k,z,.205*k,.008*k,.205*k)
    for(let i=0;i<9;i++){
      const a=TAU*i/9,dx=Math.sin(a),dz=Math.cos(a),h=(.34+.18*rnd())*k
      const X=x+.105*k*dx,Z=z+.105*k*dz
      rod('#42634a',[x,y+.19*k,z],[X,y+h,Z],.009*k)
      ball(['#57855c','#90b15b','#335c52'][i%3],X,y+h*.86,Z,.077*k,.17*k,.04*k,.88,a)
      if(flowers){
        for(let j=0;j<5;j++){
          ball(i%2?'#ffb6b5':'#ffddcf',X+Math.cos(j*1.257)*.023*k,y+h+Math.sin(j*1.257)*.023*k,Z,.036*k,.036*k,.028*k)
        }
        ball('#ffb233',X,y+h,Z+.01*k,.026*k,.026*k,.03*k)
      }
    }
  }

  // 창문은 실제로 뚫려 있어 바깥의 입체 도시와 하늘을 볼 수 있다.
  const plaster=study?'#465166':saving?'#d39a86':'#e3c8af'
  box(plaster,-2.76,1.52,-1.39,.52,3.04,.08)
  box(plaster,1.73,1.52,-1.39,2.56,3.04,.08)
  box(plaster,-1.025,.41,-1.39,2.95,.82,.08)
  box(plaster,-1.025,2.795,-1.39,2.95,.49,.08)
  for(const side of [-1,1]){
    box(plaster,side*3.045,1.52,1.1,.09,3.04,5.04)
    box(darkWood,side*2.985,.065,1.1,.03,.13,5.04)
  }
  box(darkWood,0,.065,-1.334,6,.13,.04)
  for(let i=0;i<23;i++){
    box(study?'#626271':i%2?'#895441':'#925f47',0,-.037,-1.225+i*.22,6,.074,.218)
  }
  const frame=study?'#203448':darkWood
  for(const x of [-2.49,-1.53,-.54,.44]){
    box(frame,x,1.69,-1.345,.054,1.79,.095)
    box(study?'#758597':'#b67b5c',x+.013,1.69,-1.294,.009,1.77,.008)
  }
  for(const y of [.82,2.55])box(frame,-1.025,y,-1.34,3.02,.085,.14)
  box(study?'#90929e':'#ad7352',-1.025,.818,-1.27,3.11,.064,.287)
  box(frame,-1.025,2.27,-1.332,2.96,.032,.079)

  if(!study){
    rod(ink,[-2.79,2.666,-1.12],[.76,2.666,-1.12],.024)
    for(const [x,w] of [[-2.76,.56],[.26,.41]]){
      const geo=new T.PlaneGeometry(w,2.25,54,9)
      const pos=geo.attributes.position
      for(let i=0;i<pos.count;i++){
        const u=geo.attributes.uv.getX(i),v=geo.attributes.uv.getY(i)
        const phase=u*TAU*5
        pos.setZ(i,Math.cos(phase)*.052+.042*(1-v)*Math.sin(v*5))
        pos.setX(i,pos.getX(i)+w*(.5-u)*Math.sin(v*PI)*.15)
        pos.setY(i,pos.getY(i)+.012*(1-v)*Math.cos(phase))
      }
      geo.computeVertexNormals()
      const drape=new T.Mesh(geo,new T.MeshStandardMaterial({color:'#f5ded3',roughness:.98,side:T.DoubleSide}))
      drape.position.set(x+w/2,1.51,-1.102)
      drape.receiveShadow=true;drape.castShadow=true
      room.add(drape)
      for(let j=0;j<6;j++)piece(ring,brass,x+w*j/5,2.646,-1.12,.063,.063,.063,0,PI/2)
    }
    plant(-2.01,.851,-1.21,.86)
    plant(.074,.851,-1.22,.75,true)
    // 도면 속 두 의자는 실제 창가에서도 보인다.
    if(saving){
      for(const x of [-1.92,-1.29]){
        box(walnut,x,.46,-.867,.456,.045,.405)
        for(const side of [-1,1]){
          box(darkWood,x+.195*side,.236,-1.036,.041,.472,.041)
          box(walnut,x+.195*side,.5,-.7,.041,1,.046)
        }
        for(let j=-2;j<=2;j++)box('#a36042',x+j*.072,.75,-.7,.032,.46,.032)
        box(walnut,x,.988,-.7,.438,.087,.06)
      }
    }else{
      box('#43505d',-1.61,.291,-.904,1.38,.548,.667)
      box('#f7e2bc',-1.61,.591,-.904,1.42,.087,.69)
      box('#6382a0',-1.34,.643,-.915,.91,.113,.696)
      ball('#eee7da',-2.032,.714,-.907,.471,.178,.643)
    }
  }

  function books(x,y,z,count){
    let p=x
    for(let i=0;i<count;i++){
      const h=.21+.112*rnd(),w=.032+.043*rnd()
      box(spines[Math.floor(rnd()*spines.length)],p+w/2,y+h/2,z,w,h,.187)
      for(const top of [.044,h-.053])box('#dec18d',p+w/2,y+top,z+.095,w*.74,.009,.004)
      p+=w+.004
    }
  }
  if(!study){
    // 책장, 간접등, 바깥 풍경이 작은 방의 깊이를 만든다.
    const x=1.92
    box('#815147',x,1.18,-1.307,1.65,2.34,.066)
    for(const dx of [-.81,0,.81])box(walnut,x+dx,1.18,-1.118,.046,2.36,.393)
    for(let i=0;i<6;i++){
      const y=i*.45+.086
      box('#b07250',x,y,-1.117,1.7,.049,.415)
      if(i===5)break
      if(i===2){
        cyl(brass,x-.431,y+.052,-1.108,.211,.054,.211,0,0,0,gloss)
        ball('#ffbd61',x-.431,y+.194,-1.108,.284,.286,.284,0,0,0,lit)
        plant(x+.398,y+.025,-1.115,.73)
      }else{
        books(x-.76,y+.025,-1.046,11)
        books(x+.052,y+.025,-1.046,10)
      }
    }
    const cx=.867
    box(cream,cx,1.567,-1.332,.337,.474,.017)
    box('#ca6c51',cx,1.747,-1.32,.337,.117,.012)
    for(let i=0;i<35;i++)box(i%7===0?red:'#746763',cx+((i%7)-3)*.042,1.631-Math.floor(i/7)*.059,-1.319,.015,.017,.008)
    box(brass,cx,1.801,-1.311,.094,.021,.019)
    for(let i=0;i<4;i++){
      const x=-2.976,y=1.22+i*.328
      box(walnut,x,y,.46,.049,.274,.422)
      box(i%2?'#b8c6ce':'#d1aa93',x+.026,y,.46,.01,.224,.372)
    }
  }else{
    // 야간 점포의 냉장고와 상품 진열, 따뜻한 선반 조명.
    box(teal,1.684,2.52,-1.33,2.59,.23,.042)
    box('#ef8c45',1.684,2.31,-1.33,2.59,.108,.042)
    box('#243852',1.794,1.12,-1.016,2.18,2.24,.45)
    box('#77adc8',1.794,1.16,-.771,2.06,1.87,.052,0,0,0,lit)
    for(let j=0;j<=2;j++){
      const x=.742+j*1.052
      box('#263349',x,1.128,-.631,.075,2.18,.33)
      if(j<2){
        box('#d3f7ff',x+.046,1.12,-.492,.023,1.96,.021,0,0,0,lit)
        box('#9eaaba',x+.14,1.12,-.419,.037,.479,.059)
      }
    }
    for(let row=0;row<6;row++){
      const y=.218+row*.319
      box('#beebee',1.79,y,-.623,2.054,.022,.271)
      for(let j=0;j<12;j++){
        const x=.853+Math.floor(j/6)*1.055+j%6*.156
        const col=spines[(row*4+Math.floor(j/3))%8]
        cyl(col,x,y+.119,-.62,.089,.213,.089)
        cyl('#ffedd4',x,y+.108,-.62,.091,.079,.091)
        cyl(col,x,y+.236,-.62,.05,.028,.05)
      }
    }
    for(let j=0;j<2;j++){
      const x=j?-1.778:-2.557
      box(ink,x,.686,-.824,.75,1.372,.143)
      for(let row=0;row<4;row++){
        const y=.174+.304*row
        box('#aa8775',x,y,-.661,.754,.038,.395)
        box('#ffc875',x,y+.018,-.46,.743,.019,.019,0,0,0,lit)
        for(let i=0;i<5;i++){
          const px=x+(i-2)*.144,col=spines[(i+row*2+j)%8]
          box(col,px,y+.131,-.627,.128,.223,.105)
          box(cream,px,y+.152,-.571,.097,.071,.013)
          box(brass,px,y+.097,-.568,.066,.021,.016)
        }
      }
    }
    box('#ff9540',-1.02,2.34,-1.339,2.922,.148,.19)
    box(teal,-1.02,2.488,-1.334,2.922,.148,.19)
    plant(-1.172,.854,-1.22,.84,true)
  }

  // 책상은 상판 높이 .745 m. 가운데에는 손과 봉투가 지나간다.
  const wood=study?'#af7750':saving?'#b77345':'#b77b52'
  box(study?ink:walnut,0,.695,.62,2.6,.09,.78)
  box(wood,0,.742,.62,2.599,.006,.779)
  box(study?'#58637e':'#d8905d',0,.716,1.01,2.599,.021,.009)
  if(study){
    box('#234a51',0,.339,.633,2.52,.676,.69)
    box('#f09b4f',0,.593,.986,2.512,.039,.023)
  }else{
    for(const dx of [-1.181,1.181])for(const z of [.316,.925])box(walnut,dx,.332,z,.077,.664,.077)
  }
  box('#6e4636',0,.415,0,.491,.056,.42)
  box(study?'#4a5f66':'#73617a',0,.45,0,.47,.022,.402)
  for(const s of [-1,1]){
    box(darkWood,.195*s,.204,.148,.043,.408,.041)
    box(walnut,.201*s,.525,-.214,.041,1.05,.046)
  }
  box(darkWood,0,.994,-.214,.478,.181,.042)
  for(const x of [-.089,0,.089])box(walnut,x,.714,-.214,.044,.434,.03)

  // 관절식 탁상 조명. 발광부만 여기서 만들고 광원은 컷신이 제어한다.
  const shell=study?'#34334a':'#405060'
  cyl(shell,1.118,.77,.665,.245,.046,.245,0,0,0,gloss)
  cyl(brass,1.118,.794,.665,.128,.007,.128)
  for(const z of [.644,.686]){
    rod(shell,[1.118,.79,z],[1.159,1.165,z],.018)
    rod(shell,[1.159,1.165,z],[.919,1.428,z],.019)
  }
  for(const [x,y] of [[1.118,.813],[1.159,1.165],[.919,1.428]]){
    cyl(shell,x,y,.665,.066,.067,.066,PI/2)
    cyl(brass,x,y,.665,.027,.08,.027,PI/2)
  }
  rod(ink,[.919,1.428,.665],[.89,1.36,.665],.045)
  piece(hood,shell,.862,1.313,.665,.281,.154,.281,0,0,-.36,gloss)
  cyl('#ffc976',.834,1.239,.665,.277,.013,.277,0,0,-.36,lit)
  ball('#fff4bf',.841,1.243,.665,.096,.091,.096,0,0,-.36,lit)
  const cupX=1.126,cupZ=.349
  cyl('#af7450',cupX,.822,cupZ,.103,.151,.103)
  cyl(brass,cupX,.897,cupZ,.107,.008,.107)
  cyl('#5c3634',cupX,.901,cupZ,.099,.004,.099)
  for(let i=0;i<6;i++){
    const dx=.038*Math.sin(i*1.783),dz=.035*Math.cos(i*1.783)
    rod(spines[i],[cupX+dx*.59,.823,cupZ+dz*.59],[cupX+dx*1.65,.968+.042*rnd(),cupZ+dz*1.65],.015)
  }

  if(!study){
    plant(-1.12,.746,.836,.92,saving)
    for(let i=0;i<3;i++){
      const w=.286-i*.018
      box(cream,-.696,.768+i*.043,.851,w,.039,.193,0,i*.105)
      box(spines[(i+3)%8],-.696,.789+i*.043,.851,w+.014,.006,.205,0,i*.105)
      box(spines[(i+3)%8],-.696,.768+i*.043,.95,w+.01,.04,.009,0,i*.105)
    }
  }
  if(mode==='letter'){
    box('#243e60',.735,.755,.445,.405,.017,.284)
    for(const s of [-1,1]){
      box(brass,.735,.765,.445+.121*s,.36,.002,.003)
      box(brass,.735+s*.179,.765,.445,.003,.002,.244)
    }
    rod(cream,[.568,.807,.478],[.919,.807,.401],.078)
    rod('#ae162e',[.719,.807,.445],[.767,.807,.434],.083)
    for(const i of [-1,1]){
      piece(ring,red,.742+i*.045,.857,.442,.09,.052,.059,.61,.26,i*.52)
      box(red,.744+i*.04,.821,.487,.027,.013,.117,.58,-i*.57)
    }
    ball('#99132d',.743,.852,.442,.044,.042,.044)
    box('#d58946',.731,.754,.683,.209,.018,.097)
    box(teal,.731,.765,.683,.194,.009,.085)
    box('#b2b1ae',.731,.772,.731,.04,.012,.043,0,0,0,gloss)
    box(cream,-.745,.878,.501,.282,.271,.018,.19)
    for(let i=0;i<7;i++){
      piece(ring,ink,-.854+.037*i,1.008,.524,.034,.04,.039,0,PI/2)
      for(let j=0;j<5;j++){
        const y=.791+j*.038
        box(i===0?'#e0a093':'#c2b496',-.853+.036*i,y,.515+(y-.875)*.192,.03,.03,.005,.19)
      }
    }
    box(teal,-.745,.984,.536,.271,.029,.007,.19)
  }else{
    box(saving?teal:'#704c37',0,.748,.56,.438,.004,.294)
    box(cream,0,.7525,.56,.42,.005,.282)
    const page=new T.Mesh(new T.PlaneGeometry(.42,.282),new T.MeshStandardMaterial({map:paperMap(mode),roughness:.96}))
    page.name='desk-page'
    page.position.set(0,.756,.56)
    page.rotation.set(-PI/2,0,PI)
    page.receiveShadow=true
    room.add(page)
    for(let j=0;j<14;j++)piece(ring,ink,.212,.757,.433+.0195*j,.026,.021,.027)
    for(let j=0;j<4;j++)box(spines[j+2],-.217,.752,.462+j*.057,.051,.004,.033)
    if(saving){
      const X=.619,Z=.557
      ball('#f48e85',X,.889,Z,.292,.253,.23,0,0,0,gloss)
      for(const a of [-1,1]){
        for(const b of [-1,1])cyl('#d46f6a',X+a*.084,.773,Z+b*.057,.05,.055,.047)
        ball('#ed938e',X+a*.071,.991,Z+.034,.069,.089,.044,0,.07,-a*.39)
        ball('#ba4a5b',X+a*.071,.996,Z+.051,.043,.056,.024,0,.07,-a*.39)
        ball('#482837',X+a*.054,.918,Z+.105,.019,.024,.019)
        ball('#ffede2',X+a*.054+.002,.922,Z+.114,.006,.006,.004)
      }
      ball('#e85b70',X,.879,Z+.115,.112,.071,.053,0,0,0,gloss)
      for(const a of [-1,1])ball('#843634',X+a*.018,.879,Z+.14,.014,.028,.013)
      box('#70333d',X,1.013,Z-.005,.077,.006,.014)
      piece(ring,'#f98479',X+.121,.928,Z-.052,.046,.039,.048,0,.31)
      for(let j=0;j<5;j++){
        const x=.364+j*.045,z=.879+.03*Math.sin(j*2.3)
        cyl(brass,x,.751,z,.049,.011,.049,0,0,0,gloss)
        cyl('#f7c572',x,.757,z,.033,.002,.033)
      }
    }else{
      // 간식 진열대의 마지막 빵, 카드 단말기, 구형 발주 계산기.
      box(ink,-1.049,.77,.576,.287,.045,.198)
      box(ink,-1.049,.927,.513,.054,.31,.054)
      box('#28314c',-1.049,1.103,.559,.434,.292,.055,-.23,-.12)
      box('#39576a',-1.049,1.098,.593,.401,.25,.016,-.23,-.12)
      box('#9cc4cf',-1.048,1.171,.618,.315,.021,.008,-.23,-.12,0,lit)
      box('#283045',.703,.769,.47,.19,.042,.26)
      box('#91b698',.703,.793,.55,.156,.009,.058)
      for(let j=0;j<4;j++)for(let i=0;i<4;i++){
        box(i===3?brass:cream,.646+.038*i,.797,.376+.038*j,.031,.015,.028)
      }
      const x=-.675,z=.765
      box('#bc7641',x,.762,z,.386,.031,.274)
      for(const side of [-1,1]){
        for(let n=0;n<4;n++){
          box(n%2?'#9e5b32':'#d79852',x,.791+n*.016,z+side*.135,.396,.015,.014)
          box(n%2?'#d18b4d':'#9f572f',x+side*.19,.791+n*.016,z,.015,.015,.268)
        }
      }
      ball('#d98f4c',x,.828,z,.185,.124,.175)
      for(let i=-1;i<=1;i++)ball('#f6cc86',x+.035*i,.884-.009*Math.abs(i),z,.017,.014,.093,.04,.18)
      box('#4c3c40',-.644,.772,.422,.151,.043,.127)
      rod('#393548',[-.644,.782,.422],[-.664,.948,.438],.056)
      ball(ink,-.664,.96,.436,.155,.08,.129)
      box('#ff6142',-.664,.964,.497,.091,.013,.006,0,0,0,lit)
    }
  }
  // 얇은 종이와 컵 아래의 접촉 그림자는 같은 상판 텍스처에 담는다.
  const board=document.createElement('canvas')
  board.width=1536;board.height=461
  const c=board.getContext('2d')
  c.fillStyle=wood;c.fillRect(0,0,board.width,board.height)
  if(!study){
    for(let i=0;i<1060;i++){
      const a=board.width*rnd(),b=board.height*rnd(),length=11+316*rnd()
      c.strokeStyle=i%3?'rgba(79,42,38,.12)':'rgba(255,226,158,.24)'
      c.lineWidth=.4+1.25*rnd()
      c.beginPath();c.moveTo(a,b)
      c.bezierCurveTo(a+length*.36,b-3,a+length*.55,b+5,a+length,b)
      c.stroke()
    }
    for(let i=1;i<7;i++){
      c.fillStyle='rgba(81,45,31,.43)';c.fillRect(0,i*66,1536,1.4)
      c.fillStyle='rgba(255,216,142,.29)';c.fillRect(0,i*66+1.5,1536,1)
    }
  }
  function contact(x,z,w,d,a=.45){
    c.save()
    c.translate((x+1.3)*board.width/2.6,(z-.23)*board.height/.78)
    c.scale(w*board.width/2.6,d*board.height/.78)
    const g=c.createRadialGradient(0,0,.08,0,0,.5)
    g.addColorStop(0,'rgba(47,24,33,'+a+')');g.addColorStop(1,'rgba(57,28,24,0)')
    c.fillStyle=g;c.fillRect(-.5,-.5,1,1);c.restore()
  }
  contact(cupX,cupZ,.23,.22);contact(1.118,.665,.419,.344)
  if(study){
    contact(-1.049,.58,.559,.36)
    contact(-.675,.765,.71,.49)
    contact(-.644,.422,.27,.28)
    contact(.703,.47,.37,.47)
  }else{
    contact(-1.12,.836,.38,.31)
    contact(-.696,.851,.566,.394)
    if(saving)contact(.619,.557,.44,.35)
    else {contact(.735,.445,.794,.499);contact(-.745,.501,.53,.13)}
  }
  if(mode!=='letter')contact(.004,.563,.84,.544,.34)
  const grain=new T.CanvasTexture(board)
  grain.colorSpace=T.SRGBColorSpace;grain.anisotropy=4
  const top=new T.Mesh(new T.PlaneGeometry(2.6,.78),new T.MeshStandardMaterial({map:grain,roughness:study?.37:.66}))
  top.position.set(0,.7454,.62)
  top.rotation.x=-PI/2
  top.receiveShadow=true
  room.add(top)
  if(study){
    for(let row=0;row<4;row++){
      const y=.536+.376*row
      box('#b6835d',2.81,y,.479,.388,.052,2.78)
      box('#ffbd5c',2.612,y-.031,.479,.022,.017,2.753,0,0,0,lit)
      for(let i=0;i<16;i++){
        const z=-.783+.169*i
        box(spines[(row+Math.floor(i/3))%8],2.772,y+.156,z,.124,.26,.154)
        box('#fff0cd',2.708,y+.196,z,.013,.109,.126)
        box(brass,2.708,y+.11,z,.011,.039,.061)
      }
    }
  }else{
    // 옆 벽엔 기념사진과 엽서를 붙인 코르크보드를 둔다.
    box(walnut,2.959,1.457,.568,.085,.981,1.488)
    box('#b47d5c',2.9,1.457,.568,.04,.914,1.416)
    for(let i=0;i<6;i++){
      const y=1.261+Math.floor(i/3)*.387,z=.129+(i%3)*.448
      box(cream,2.875,y,z,.014,.327,.361)
      box(spines[(i+1)%8],2.864,y+.024,z,.011,.219,.314)
      box('#51615f',2.855,y-.027,z,.01,.094,.314)
      ball('#f5c675',2.848,y+.064,z-.072,.012,.083,.083)
      ball(i%2?red:brass,2.852,y+.14,z,.035,.031,.031)
    }
  }
  for(const {geo,mat,items} of batches.values()){
    const mesh=new T.InstancedMesh(geo,mat,items.length)
    items.forEach(({matrix,color},i)=>{
      mesh.setMatrixAt(i,matrix)
      mesh.setColorAt(i,color)
    })
    mesh.receiveShadow=mesh.castShadow=mat!==lit
    room.add(mesh)
  }
  return room
}
