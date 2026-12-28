import * as T from './vendor/three.module.js'
import {makeMinjae,sculpt} from './minjae.js'
import {makePorchWeather} from './stop-weather.js'

const {PI,sin,cos}=Math
const cream='#fff3d0',wood='#a8613c',dark='#663f34',brass='#ebac57',ink='#263d41'
// 색상과 진열은 가게명에, 집과 손님은 배달지에 각각 연결한다.
const stores={
  봄날분식:['#b73928','#f9ad6a','떡볶이와 김밥'],
  달빛빵집:['#385e86','#86b1c0','생일 케이크'],
  마루도시락:['#26705b','#a4d8ae','도시락'],
  바다김밥:['#295b84','#92c9ea','김밥'],
  유자찻집:['#91501c','#ffd166','유자차'],
  라온죽집:['#a44834','#efa999','죽']
}
// 주문표와 부속 소품이 함께 읽히는 범위에서 가게마다 매대 높이와 접근 방향을 달리한다.
const shopAngles={
  봄날분식:[.183,.091],달빛빵집:[.14,-.218],마루도시락:[.312,.176],
  바다김밥:[.236,-.26],유자찻집:[.122,.187],라온죽집:[.28,-.158]
}
// 문패, 문, 벽, 발판, 손님 옷 색, 손님 키
const houses={
  해솔빌라:['#1b685c','#639279','#ffdda6','#cb8247','#849451',1],
  노을주택:['#983d38','#bd6553','#ffcfac','#507e79','#aa7356',.963],
  은하맨션:['#594c85','#8365ac','#dde3ed','#8c78b9','#436690',1.01],
  다온빌라:['#366584','#659cca','#f9dbcf','#739a84','#9678ad',.935],
  나루주택:['#924258','#c87987','#bee5d8','#daa75a','#da965a',1.03],
  별빛빌라:['#365f8c','#5a76a9','#eadfe9','#e59b67','#488875',.964]
}
function add(parent,node,x=0,y=0,z=0){
  node.position.set(x,y,z)
  parent.add(node)
  return node
}
function group(parent,...position){
  return add(parent,new T.Group(),...position)
}

// 고정 소품은 모양별로 한 번에 그린다. 문짝과 봉투는 각자 로컬 좌표를 유지한다.
const primitives={
  cube:new T.BoxGeometry(),
  oval:new T.SphereGeometry(1,14,9),
  can:new T.CylinderGeometry(1,1,1,24),
  pot:new T.CylinderGeometry(1,.78,1,28)
}
function parts(parent){
  const batches=new Map(),part=new T.Object3D()
  function put(shape,c,x,y,z,w,h,d,rx=0,ry=0,rz=0){
    part.position.set(x,y,z)
    part.rotation.set(rx,ry,rz)
    part.scale.set(w,h,d)
    part.updateMatrix()
    if(!batches.has(shape))batches.set(shape,[])
    batches.get(shape).push([part.matrix.clone(),new T.Color(c)])
  }
  function finish(){
    const material=new T.MeshStandardMaterial({roughness:.82})
    for(const [shape,rows] of batches){
      const mesh=new T.InstancedMesh(primitives[shape],material,rows.length)
      rows.forEach(([matrix,color],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,color)})
      mesh.castShadow=mesh.receiveShadow=true
      parent.add(mesh)
    }
    return material.color
  }
  return {
    box:(...p)=>put('cube',...p),oval:(...p)=>put('oval',...p),
    can:(c,x,y,z,r,h,rx=0,rz=0)=>put('can',c,x,y,z,r,h,r,rx,0,rz),
    pot:(c,x,y,z,r,h)=>put('pot',c,x,y,z,r,h,r),
    finish
  }
}


function print(parent,x,y,z,w,h,draw){
  const canvas=document.createElement('canvas')
  canvas.width=512
  canvas.height=Math.round(canvas.width*h/w)
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace
  map.anisotropy=4
  const tag=add(parent,new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map})),x,y,z)
  const g=canvas.getContext('2d')
  g.scale(5.12,5.12)
  g.textAlign='center'
  g.textBaseline='middle'
  function repaint(data){
    draw(g,data)
    map.needsUpdate=true
  }
  repaint()
  return {tag,repaint}
}
function text(g,value,x,y,size,color=ink){
  g.fillStyle=color
  g.font='900 '+size+'px P, Apple SD Gothic Neo, sans-serif'
  g.fillText(value,x,y,94)
}
function sign(parent,x,y,z,w,h){
  return print(parent,x,y,z,w,h,(g,[name,accent]=['',ink])=>{
    const height=100*h/w
    g.fillStyle=accent
    g.fillRect(0,0,100,height)
    g.strokeStyle=cream;g.lineWidth=.38
    g.strokeRect(1.4,1.4,97.2,height-2.8)
    for(const u of [5,95]){
      g.beginPath();g.arc(u,height/2,1,0,2*PI);g.fillStyle=cream;g.fill()
    }
    text(g,name,50,height*.51,Math.min(17,height*.69),cream)
  }).repaint
}
function shadeMap(){
  const c=document.createElement('canvas')
  c.width=c.height=128
  const g=c.getContext('2d'),a=g.createRadialGradient(64,64,8,64,64,64)
  a.addColorStop(0,'#3c1913aa');a.addColorStop(1,'#3c191300')
  g.fillStyle=a;g.fillRect(0,0,128,128)
  return new T.CanvasTexture(c)
}
function shadow(parent,map,x,y,z,w,d){
  const mark=add(parent,new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false})),x,y+.002,z)
  mark.rotation.x=-PI/2
  return mark
}

function parcel(map){
  const root=new T.Group()
  const paper=sculpt('종이 봉투와 꼬임끈',({panel,sweep,oval})=>{
    const side='#bf7538',front='#edb35f',rim='#ffe09c'
    for(const s of [-1,1]){
      panel(front,[[-.154,0,s*.096],[.154,0,s*.096],[.146,.282,s*.049],[-.146,.282,s*.049]])
      panel(side,[[s*.154,0,.096],[s*.154,0,-.096],[s*.146,.282,-.049],[s*.146,.282,.049]])
      panel('#d28b49',[[s*.154,.005,.094],[s*.147,.276,.047],[s*.154,.047,0]])
      panel('#ae6538',[[s*.154,.005,-.094],[s*.147,.276,-.047],[s*.154,.047,0]])
      sweep(rim,[[s*.154,0,.096],[s*.15,.141,.0725],[s*.146,.282,.049]],.0028)
      sweep(dark,[[-.075,.265,s*.051],[-.075,.355,s*.022],[-.047,.393,s*.013],[.048,.393,s*.013],[.075,.355,s*.022],[.075,.265,s*.051]],.005,.005,[0,0,1],false,24)
      for(const x of [-.075,.075])oval(dark,x,.262,s*.054,.011,.011,.002)
    }
    panel('#df984b',[[-.146,.282,-.049],[.146,.282,-.049],[.146,.282,.049],[-.146,.282,.049]])
    panel('#f8c275',[[-.148,.281,.051],[.148,.281,.051],[.148,.243,.059],[-.148,.243,.059]])
    panel(brass,[[-.154,0,.097],[.154,0,.097],[.154,.013,.095],[-.154,.013,.095]])
  })
  root.add(paper)
  const {tag,repaint}=print(root,0,.14,.0755,.221,.172,(g,[name,num,accent]=['',0,ink])=>{
    g.fillStyle='#fff9eb';g.fillRect(0,0,100,79)
    g.fillStyle=accent;g.fillRect(0,0,100,21)
    text(g,name,50,11,13,'#fff8df')
    text(g,num,50,44,41)
    g.fillStyle=ink
    for(let i=0;i<35;i++)g.fillRect(15+i*2,66,.45+(i*13%11)/11,7)
  })
  tag.rotation.x=-.165
  const shade=shadow(root,map,0,0,0,.56,.36)
  return {root,repaint,shade}
}

function plant(p,x,y,z,s){
  const {can,oval}=p
  p.pot('#be6346',x,y+.117*s,z,.144*s,.23*s)
  can('#90503c',x,y+.035*s,z,.109*s,.016*s)
  can('#ef976e',x,y+.21*s,z,.143*s,.052*s)
  can(dark,x,y+.235*s,z,.12*s,.01*s)
  for(let j=0;j<14;j++){
    const a=j*2.4,rad=(.12-.004*j)*s
    oval(['#408161','#82b260','#4e9663'][j%3],x+sin(a)*rad,y+(.28+j*.014)*s,z+cos(a)*rad,
      .055*s,.141*s,.035*s,.12,a,-1.18+j*.071)
  }
}
function shopSet(scene,map){
  const root=group(scene),p=parts(root),{box,can}=p
  const canopy=parts(root),boards=parts(root)
  box('#efd4a1',0,1,-1.04,8,6,.11)
  for(let i=-11;i<=11;i++){
    box(i%2?'#d87a49':'#bf6741',i*.19,2.06,-.75,.189,.94,.43)
    canopy.box(i%2?'#fffbee':'#d1cbd0',i*.19,1.79,-.526,.189,.415,.029)
    canopy.oval(i%2?'#fffbee':'#d1cbd0',i*.19,1.58,-.527,.094,.062,.015)
  }
  for(let i=-9;i<=9;i++){
    box('#b77b51',i*.3,.39,-.95,.294,2.45,.07)
    box(i%2?'#f6dbac':'#ffe3b7',i*.3,.39,-.919,.28,2.45,.04)
  }
  // 벽에 걸린 메뉴와 진열대
  box(dark,0,1.446,-.50,1.16,.284,.066)
  box(brass,0,1.446,-.467,1.128,.252,.016)
  const title=sign(root,0,1.446,-.457,1.09,.221)
  for(const side of [-1,1]){
    for(let j=0;j<3;j++){
      const u=side*(.675+j*.143)
      box(wood,u,1.36,-.57,.127,.33,.037)
      box(cream,u,1.367,-.545,.112,.31,.017)
      for(let i=0;i<3;i++)box(i===2?'#ce5345':ink,u,1.436-i*.075,-.532,.056,.027,.013)
    }
    box(wood,side*1.23,1.02,-.61,1.3,.049,.56)
    for(let j=0;j<8;j++){
      const u=side*(.69+j*.128)
      can(['#c8523d','#e5a74b','#579b75'][j%3],u,1.112,-.43,.052,.135)
      can('#eee7d2',u,1.18,-.43,.054,.016)
      can(cream,u,1.12,-.43,.053,.053)
    }
  }
  box('#9b5535',0,.43,-.3,7,.77,1.46)
  for(let i=0;i<11;i++){
    const z=.4-i*.141
    box(i%2?'#da9356':'#e4a267',0,.815,z,7,.085,.14)
    for(let j=0;j<4;j++)box('#cf8a55',sin(i+j*18)*.8,.858,z+j*.03-.05,.25+.33*Math.abs(sin(j+i)),.001,.002)
  }
  box('#793520',0,.75,.465,7,.046,.025)
  box(wood,0,.694,.455,7,.052,.065)
  for(let i=-5;i<=5;i++)box('#84432e',i*.32,.341,.44,.045,.664,.035)
  box(dark,0,.87,0,.966,.026,.397)
  box('#f6c281',0,.888,0,.933,.011,.361)
  box(wood,0,.903,.199,.968,.052,.023)
  box(wood,0,.903,-.199,.968,.052,.023)
  for(const side of [-1,1])box(wood,side*.476,.903,0,.023,.052,.39)
  const tray=group(root,0,.893,0)
  const menuLabel=print(root,0,.899,.215,.566,.062,(g,[menu,color]=['',ink])=>{
    g.fillStyle=color;g.fillRect(0,0,100,12)
    text(g,menu,50,5.75,7.3,cream)
  }).repaint
  plant(p,.77,.86,-.17,.81)
  const displays={}
  for(const name in stores){
    const sample=group(root,0,1.03,-.151)
    sample.name=name+' 진열'
    const dish=parts(sample)
    // 봉투 손잡이 사이의 진열대와 선반 바깥쪽에 같은 메뉴를 전시한다.
    dish.can('#ffe4ae',0,0,0,.105,.014)
    dish.can('#b96039',0,-.078,0,.071,.151)
    dish.can('#ffe4ae',0,-.151,0,.093,.018)
    if(name==='봄날분식'){
      dish.can('#c04926',0,.03,0,.098,.05)
      for(let j=0;j<9;j++){
        const a=j*2.39
        dish.can(j%2?'#ff9e4b':'#e8662e',.055*cos(a),.067+j*.002,.037*sin(a),.012,.069,PI/2,a)
        dish.oval('#78a243',.048*cos(a),.088,.05*sin(a),.006,.005,.014,a)
      }
      dish.can(cream,-.04,.137,0,.003,.183,0,.28)
    }else if(name==='달빛빵집'){
      dish.can('#d9724b',0,.039,0,.09,.066)
      dish.can('#ffdfb5',0,.045,0,.091,.018)
      dish.can('#ffefd2',0,.078,0,.093,.026)
      for(let j=0;j<7;j++){
        const a=j*PI*2/7
        dish.oval('#d9342b',.062*cos(a),.108,.062*sin(a),.018,.025,.018)
      }
      dish.can('#e9905b',0,.129,0,.007,.086)
      dish.oval('#ffd461',0,.185,0,.009,.015,.009)
    }else if(name==='마루도시락'){
      for(let j=0;j<3;j++){
        const y=.033+j*.049
        dish.box('#653c32',0,y,0,.173,.044,.131)
        dish.box('#ca5632',0,y+.019,0,.176,.009,.134)
        dish.box('#ebb859',0,y,0,.033,.046,.14)
      }
      dish.oval('#fff8de',-.03,.16,0,.044,.019,.043)
      dish.oval('#e86d2a',-.03,.179,0,.015,.01,.015)
      for(let j=-1;j<=1;j++)dish.oval(j?'#829d50':'#d97237',.048,.158,j*.036,.028,.024,.021)
    }else if(name==='바다김밥'){
      for(let row=0;row<3;row++)for(let col=0;col<3-row;col++){
        const x=(col-1+row*.5)*.058,y=.038+row*.05
        dish.can('#273f39',x,y,0,.03,.095,PI/2)
        dish.can('#fff2d4',x,y,.05,.027,.006,PI/2)
        for(let i=0;i<4;i++)dish.box(['#f1883a',brass,'#568451','#ef7a63'][i],x+.011*cos(i*1.57),y+.011*sin(i*1.57),.054,.013,.014,.005)
      }
    }else if(name==='유자찻집'){
      dish.can('#d38727',0,.088,0,.063,.16)
      dish.can('#fff2d4',0,.101,0,.064,.066)
      dish.can('#6d8d49',0,.177,0,.068,.023)
      dish.can('#ffd476',0,.101,.066,.026,.007,PI/2)
      dish.oval('#86b642',.013,.125,.069,.017,.008,.006,.39)
      dish.oval('#ffba22',.066,.029,.045,.029,.03,.029)
      dish.oval('#ffce42',-.06,.03,.04,.03,.03,.03)
    }else{
      dish.can('#7a869b',0,.032,0,.066,.045)
      dish.can('#f5dfc0',0,.069,0,.094,.056)
      dish.can('#bb755a',0,.1,0,.096,.009)
      dish.oval('#ffe2a3',0,.102,0,.089,.018,.089)
      for(let j=0;j<8;j++)dish.oval(j%2?'#5f8f4a':'#d36d3b',.043*cos(j),.119,.031*sin(j),.013,.008,.009)
      dish.can(wood,.055,.162,-.013,.006,.14,0,-.61)
    }
    dish.finish()
    const side=sample.clone()
    side.position.set(-.681,1.089,.046)
    side.scale.setScalar(1.47)
    root.add(side)
    displays[name]=[sample,side]
  }
  for(let j=0;j<4;j++){
    const x=j*.176-.266
    box(cream,x,1.031,-.715,.138,.309,.129)
    can('#9a5637',x,1.211,-.715,.067,.071)
    box('#da8056',x,1.062,-.648,.095,.109,.01)
  }
  boards.box('#dcb995',0,1.108,-.34,1.125,.422,.141)
  for(let j=0;j<5;j++)boards.box(j%2?'#d4b6a1':'#f9d1ae',0,.942+j*.083,-.255,1.117,.081,.031)
  shadow(root,map,.77,.86,-.17,.34,.34)
  p.finish()
  // 테마가 바뀌어도 기존 진열대와 간판을 그대로 사용한다.
  const canopyTint=canopy.finish(),boardTint=boards.finish()
  function change(name,menu){
    const [accent,fabric,label]=stores[name]
    title([name,accent])
    menuLabel([menu||label,accent])
    canopyTint.set(fabric)
    boardTint.set(fabric)
    for(const key in displays)for(const obj of displays[key])obj.visible=key===name
  }
  return {root,tray,change}
}

// 각 집을 기억할 수 있도록 문고리 장식과 문 옆의 작은 물건을 짝지었다.
function doorstepProps(hinge,root){
  const sets={}
  for(const name in houses){
    const charm=group(hinge,.56,1.466,.152)
    const side=group(root,1.129,0,.21)
    sets[name]=[charm,side]
    const front=parts(charm),floor=parts(side)
    if(name==='해솔빌라'){
      // 해와 화분
      front.can('#ffd66b',0,0,0,.044,.016,PI/2)
      for(let j=0;j<8;j++){
        const a=j*PI/4
        front.box(brass,.069*cos(a),.069*sin(a),0,.026,.011,.01,0,0,a)
      }
      plant(floor,0,0,0,.69)
      for(let j=0;j<3;j++)floor.oval('#ffb546',.069*(j-1),.317+.04*cos(j),.046,.037,.045,.036)
    }else if(name==='노을주택'){
      // 빨간 튤립과 장화
      for(const s of [-1,1]){
        front.oval('#ed6755',s*.029,.022,0,.026,.06,.021,-s*.47)
        front.oval('#72a55d',s*.035,-.046,0,.019,.044,.013,-s*.8)
        floor.can('#c05548',s*.083,.121,0,.062,.231)
        floor.can('#e7ad64',s*.083,.232,0,.067,.027)
        floor.oval('#c05845',s*.083,.048,.055,.066,.047,.128)
        floor.oval(dark,s*.083,.018,.046,.068,.017,.14)
      }
      front.can('#679465',0,-.044,0,.007,.086)
    }else if(name==='은하맨션'){
      // 초승달과 우산꽂이
      for(let j=0;j<=12;j++){
        const a=PI*(.37+1.24*j/12)
        front.oval(cream,.012+.071*cos(a),.061*sin(a),0,.007+.014*sin(PI*j/12),.011,.009)
      }
      floor.can('#5976a4',0,.132,0,.108,.26)
      floor.can(brass,0,.246,0,.112,.029)
      for(let j=-1;j<=1;j++){
        const x=j*.057
        floor.can(['#c56854','#3d526f','#8eb68f'][j+1],x,.321,0,.026,.237,0,-j*.122)
        floor.can(wood,x*1.26,.467,0,.009,.087)
        floor.oval(wood,x*1.26,.518,0,.024,.025,.021)
      }
    }else if(name==='다온빌라'){
      // 문과 화분에 같은 꽃
      for(let j=0;j<6;j++){
        const a=PI*j/3
        front.oval('#ffc3ba',.04*cos(a),.04*sin(a),0,.04,.025,.018,a)
        floor.oval('#ffa398',.047*cos(a),.264+.047*sin(a),.064,.049,.031,.022,a)
      }
      front.oval('#ffd258',0,0,.015,.03,.03,.018)
      floor.can('#e28d6f',0,.077,0,.091,.15)
      floor.can('#86b861',0,.203,0,.009,.13)
      floor.oval('#f9c54f',0,.264,.089,.03,.03,.02)
    }else if(name==='나루주택'){
      // 돛단배와 고양이 모양 도자기
      front.box('#70bbd5',0,-.048,0,.142,.03,.018)
      front.box(cream,-.018,.012,0,.054,.072,.016,0,0,-.11)
      front.box('#e68b45',.037,.004,0,.034,.052,.016,0,0,.11)
      front.can(wood,.012,.018,0,.005,.115)
      floor.oval('#f6c784',0,.102,0,.104,.102,.081)
      floor.oval(cream,0,.231,0,.116,.101,.091)
      for(const d of [-1,1]){
        floor.oval('#f6c784',d*.083,.299,0,.027,.053,.029,d*.32)
        floor.oval(ink,d*.05,.235,.084,.011,.015,.008)
      }
      floor.oval('#dc6e68',0,.214,.092,.011,.009,.01)
    }else{
      // 다섯 갈래 별과 작은 등불
      for(let j=0;j<5;j++){
        const a=PI*.4*j
        front.oval('#ffd575',.038*sin(a),.038*cos(a),0,.022,.051,.012,-a)
      }
      floor.can(ink,0,.03,0,.108,.053)
      floor.can('#ffde9f',0,.154,0,.088,.206)
      floor.can(ink,0,.266,0,.106,.022)
      floor.oval(ink,0,.292,0,.082,.05,.083)
      for(const d of [-1,1])floor.can(ink,d*.077,.146,.037,.008,.23)
    }
    front.finish()
    floor.finish()
  }
  return name=>{
    for(const site in sets)for(const obj of sets[site])obj.visible=site===name
  }
}

// 한 사람의 관절·표정 리그 위에 손님별 머리 모양과 옷을 맞춘다.
function styleGuest(guest){
  const cloth=[],hair=guest.head.getObjectByName('tousled hair')
  guest.root.traverse(node=>{
    if(!['shirt','sleeve','tousled hair'].includes(node.name))return
    const original=node.geometry.getAttribute('color')
    node.geometry=node.geometry.clone()
    cloth.push({original,colors:node.geometry.getAttribute('color'),isHair:node===hair})
  })
  const specs=group(guest.head),glasses=parts(specs)
  for(const s of [-1,1]){
    add(specs,new T.Mesh(new T.TorusGeometry(.049,.004,6,24),new T.MeshStandardMaterial({color:ink})),s*.059,-.031,.15)
    glasses.box(ink,s*.121,-.026,.091,.008,.007,.123,0,-s*.174)
  }
  glasses.box(ink,0,-.021,.151,.031,.007,.006)
  glasses.finish()
  const hat=group(guest.head),cap=parts(hat)
  cap.oval('#ac4e43',0,.104,-.012,.188,.154,.19)
  cap.can('#e7995b',0,.071,-.011,.191,.059)
  cap.oval(cream,0,.253,-.014,.042,.04,.042)
  cap.finish()
  const bob=group(guest.head),locks=parts(bob)
  locks.oval('#473238',0,-.052,-.073,.182,.239,.123)
  for(const d of [-1,1])locks.oval('#473238',d*.141,-.088,.009,.044,.178,.077,d*.045)
  locks.oval('#facf87',-.144,.002,.083,.021,.044,.016,-.35)
  locks.finish()
  const pony=group(guest.head),tie=parts(pony)
  tie.oval('#55332b',0,.179,-.071,.092,.105,.094)
  tie.oval('#ec856a',0,.197,-.026,.095,.022,.059)
  tie.finish()
  const fabric=new T.Color()
  return name=>{
    const [,,,,shirt,height]=houses[name]
    guest.root.scale.setScalar(height)
    specs.visible=name==='해솔빌라'||name==='별빛빌라'
    hat.visible=name==='은하맨션'
    hair.scale.setScalar(hat.visible?.92:1)
    bob.visible=name==='다온빌라'
    pony.visible=name==='노을주택'||name==='별빛빌라'
    const silver=name==='나루주택'
    const auburn=name==='노을주택'||name==='해솔빌라'
    fabric.set(shirt)
    for(const {original,colors,isHair} of cloth){
      for(let i=0;i<colors.count;i++){
        const r=original.getX(i),g=original.getY(i),b=original.getZ(i)
        if(isHair){
          if(silver)colors.setXYZ(i,.23+r*3,.21+g*3,.2+b*3)
          else if(auburn)colors.setXYZ(i,r*1.91,g*1.49,b*.89)
          else colors.setXYZ(i,r,g,b)
        }else if(b>r&&b>g)colors.setXYZ(i,b*fabric.r*2.16,b*fabric.g*2.16,b*fabric.b*2.16)
      }
      colors.needsUpdate=true
    }
  }
}

function warmClothes(guest){
  const scarf=sculpt('현관에서 두른 목도리',({shell})=>{
    shell('#985331',[[.37,.112,.103],[.393,.149,.124],[.42,.135,.114],[.443,.129,.111],[.45,.133,.116],[.477,.107,.094],[.485,.078,.073]])
    shell('#f8c280',[[.424,.138,.118],[.434,.135,.116]])
  })
  guest.root.getObjectByName('body').add(scarf)
  const knit=sculpt('겨울 뜨개 소매',({shell,oval})=>{
    const wool='#425778'
    oval(wool,0,-.011,0,.061,.071,.061)
    shell(wool,[[-.246,.038,.039],[-.205,.044,.044],[-.183,.052,.053],
      [-.122,.055,.059],[-.068,.061,.063],[-.045,.059,.061],[-.018,.064,.065],[.021,.056,.056]])
    shell('#ffecbc',[[-.236,.041,.043],[-.221,.044,.044]])
  })
  const layers=[scarf]
  for(const arm of guest.root.children.filter(o=>o.name==='forearm')){
    const sleeve=knit.clone()
    arm.add(sleeve);layers.push(sleeve)
  }
  return cold=>{for(const layer of layers)layer.visible=cold}
}
function doorstep(scene,map){
  const root=group(scene),p=parts(root),{box,oval,can}=p
  // 현관문이 안으로 열리도록 왼쪽 문설주를 회전축으로 삼는다.
  const hinge=group(root,-.56,.015,0)
  const door=parts(hinge),panel=parts(hinge),wall=parts(root),mat=parts(root)
  panel.box('#a3a5a6',.56,1.043,0,1.11,2.086,.077)
  for(let i=0;i<8;i++)panel.box(i%2?'#ffffff':'#efebeb',.085+i*.135,1.042,.043,.129,2.02,.013)
  for(const y of [.49,1.527]){
    panel.box('#c6bcbe',.56,y,.05,.952,.85,.036)
    panel.box('#ffefd1',.56,y,.056,.9,.794,.034)
    panel.box('#e6e9e7',.56,y,.06,.87,.771,.039)
  }
  door.can(brass,.56,1.52,.094,.029,.034,PI/2)
  door.can(ink,.56,1.52,.114,.018,.013,PI/2)
  door.box(ink,.981,1.038,.101,.127,.39,.076)
  door.box('#36474b',.981,1.11,.146,.105,.204,.029)
  door.can(brass,.981,.944,.161,.041,.107,PI/2)
  door.box(brass,.911,.944,.217,.176,.043,.041)
  const wreath=add(hinge,new T.Mesh(new T.TorusGeometry(.137,.008,8,32),new T.MeshStandardMaterial({color:wood})),.56,1.49,.102)
  wreath.castShadow=true
  for(let i=0;i<17;i++){
    const a=PI*.12+i*PI*.76/16
    const x=.56-.139*cos(a),y=1.49-.139*sin(a)
    door.oval(i%2?'#aec35c':'#46774f',x,y,.12,.017,.042,.013,0,0,1.04-a)
    if(i%3===0)door.oval(i%2?'#ffcf68':'#e8523e',x,y,.135,.018,.018,.015)
  }
  door.finish()
  for(const s of [-1,1]){
    const x=s*2.56
    wall.box('#ffffff',x,1.67,-.14,4,6,.22)
    for(let i=0;i<7;i++)wall.box(i%2?'#dfd3bd':'#ddd0bc',x,.06+i*.102,-.022,4,.098,.037)
    box('#bf8965',x,.703,-.014,4,.056,.056)
    box('#8a563d',x,.063,0,4,.126,.102)
    box(dark,s*.601,1.084,.021,.09,2.172,.16)
    box('#bf8058',s*.64,1.094,.092,.032,2.188,.056)
  }
  wall.box('#f6efe5',0,3.6,-.134,1.12,3,.23)
  box(dark,0,2.139,.022,1.224,.084,.159)
  box('#ce8f61',0,2.189,.072,1.339,.043,.097)
  box('#bca787',0,-.084,1.4,9,.16,10)
  for(let i=-8;i<=8;i++)for(let k=0;k<11;k++){
    box((i+k)%2?'#d3bea4':'#dfcaae',i*.54,-.021,.28+k*.54,.533,.042,.533)
  }
  box('#966749',0,.017,.026,1.141,.05,.22)
  box('#995532',0,.009,.399,.976,.018,.494)
  mat.box('#fffcf6',0,.022,.399,.941,.014,.46)
  for(let i=-4;i<=4;i++)mat.box('#d1b9bf',0,.029,.401+i*.045,.931,.003,.007)
  for(const s of [-1,1])box('#7c4833',s*.407,.03,.399,.019,.006,.453)
  plant(p,-.986,0,.298,1.43)
  plant(p,-1.327,0,.375,.87)
  shadow(root,map,-.986,.001,.3,.86,.59)
  box(wood,.896,1.683,.013,.472,.183,.053)
  const title=sign(root,.896,1.683,.043,.45,.147)
  box('#f2e0c5',.846,1.282,.023,.207,.347,.092)
  box(ink,.846,1.339,.064,.181,.194,.031)
  can('#596872',.846,1.354,.093,.052,.027,PI/2)
  can(ink,.846,1.354,.11,.035,.015,PI/2)
  oval('#f9eed8',.833,1.368,.124,.009,.009,.004)
  can('#a58f74',.846,1.171,.085,.049,.039,PI/2)
  can(brass,.846,1.171,.11,.036,.026,PI/2)
  box('#4c6358',-.945,1.875,.019,.162,.401,.119)
  can('#ffe5a4',-.945,1.877,.148,.103,.253)
  for(const y of [1.725,2.029])can(ink,-.945,y,.148,.132,.059)
  // 문 안쪽의 복도와 선반
  box('#df955c',0,1.37,-2.81,5,3,.12)
  box('#ffc890',0,.046,-1.497,3,.084,2.8)
  box(wood,0,.72,-2.34,1.42,.1,.49)
  for(let j=0;j<9;j++)box([ink,cream,'#dd5733'][j%3],j*.084-.58,.929,-2.33,.081,.325,.277)
  plant(p,.463,.775,-2.194,.78)
  box(dark,.454,1.56,-2.719,.706,.797,.049)
  box(cream,.454,1.56,-2.68,.646,.737,.048)
  oval('#f7a252',.454,1.608,-2.636,.213,.213,.021)
  box('#517975',.454,1.378,-2.608,.553,.113,.021)
  p.finish()

  const guest=makeMinjae()
  guest.root.name='동네 손님'
  root.add(guest.root)
  const dress=styleGuest(guest)
  const winter=warmClothes(guest)
  const trim=doorstepProps(hinge,root)
  const stand=group(root,.785,0,.314)
  stand.name='처마 안 마른 배달 받침'
  const tray=parts(stand)
  tray.box('#1c4449',0,.031,0,.421,.062,.39)
  tray.box('#b0cec4',0,.063,0,.434,.013,.397)
  for(let i=-4;i<=4;i++)tray.box('#3b7073',0,.072,i*.042,.418,.01,.033)
  for(const s of [-1,1])tray.box('#ffc263',s*.173,.035,.197,.042,.021,.004)
  tray.finish()
  const doorTint=panel.finish(),wallTint=wall.finish(),matTint=mat.finish()
  shadow(guest.root,map,0,0,.12,.65,.35)
  shadow(root,map,1.129,0,.21,.42,.34)
  function change(name){
    const [accent,doorColor,plaster,rug]=houses[name]
    title([name,accent])
    doorTint.set(doorColor)
    wallTint.set(plaster)
    matTint.set(rug)
    dress(name)
    trim(name)
  }
  return {root,hinge,guest,change,stand,winter}
}

// 선반에서는 봉투가 가까운 쪽 손을 쓰고, 현관에서는 오른손으로 건넨다.
function handoffGlove(){
  return sculpt('봉투를 쥔 라이더의 오른손',({sweep,oval})=>{
    const leather='#202c3e',pad='#506477'
    // 장갑의 끝을 손목 관절에 붙이고 가방 끈을 감싸는 손가락은 가방 좌표를 따른다.
    oval(leather,.079,.389,.031,.044,.038,.04,-.31)
    oval(leather,.042,.397,.017,.071,.046,.045,-.18)
    oval(pad,.047,.41,.046,.049,.025,.016,-.18)
    for(let i=0;i<4;i++){
      const x=-.034+i*.024
      sweep(leather,[[x,.41,.026],[x-.004,.406,-.015],[x-.004,.374,-.024],[x,.361,.003]],.0135,.014,[1,0,0],t=>1-.21*t)
      oval(pad,x,.419,.018,.011,.009,.018)
    }
    sweep(leather,[[.079,.383,.035],[.033,.371,.039],[-.012,.39,.043]],.018,.017,[0,0,1],t=>1-.28*t)
    oval(leather,-.012,.39,.043,.014,.013,.013)
  })
}

// 배달함에서 봉투를 꺼낼 때와 건네는 순간, 손목은 끈을 따라가며 팔꿈치는 아래로 굽힌다.
function workingArm(scene,glove){
  const root=group(scene)
  root.name='라이더의 인수·인계 동작'
  const teal='#1c8875',deep='#14574f',band='#ffe4a2',navy='#203648'
  const upper=sculpt('배달 재킷 어깨와 윗팔',({shell,oval})=>{
    oval(teal,0,-.036,0,.109,.097,.108)
    shell(teal,[[-.37,.066,.068],[-.341,.081,.082],[-.321,.079,.084],[-.298,.086,.09],
      [-.238,.084,.088],[-.157,.097,.103],[-.092,.106,.11],[-.035,.106,.106],[.005,.101,.10]])
    shell(deep,[[-.264,.088,.094],[-.203,.094,.099]])
    shell(band,[[-.249,.091,.097],[-.218,.093,.100]])
  })
  const lower=sculpt('라이더의 팔꿈치와 손목',({shell,oval})=>{
    oval(navy,0,0,0,.073,.075,.075)
    shell(teal,[[-.315,.043,.046],[-.274,.048,.051],[-.248,.048,.052],[-.232,.055,.058],
      [-.205,.055,.065],[-.132,.068,.071],[-.087,.073,.074],[-.03,.065,.066]])
    shell(navy,[[-.337,.038,.04],[-.305,.046,.05],[-.28,.046,.052]])
    shell(cream,[[-.273,.051,.053],[-.252,.052,.056]])
    shell(deep,[[-.095,.074,.075],[-.078,.078,.079],[-.069,.075,.079],[-.05,.081,.083],[-.015,.075,.078],[.018,.068,.069]])
  })
  const jacket=sculpt('라이더의 옆모습과 안전모',({shell,oval})=>{
    for(const x of [.095,.308]){
      shell(navy,[[-1.30,.081,.094,.012,x],[-.899,.085,.109,.045,x],[-.834,.098,.119,.052,x],
        [-.784,.087,.11,.047,x],[-.71,.097,.122,.025,x],[-.53,.112,.148,0,x],[-.43,.097,.132,0,x]],18)
    }
    shell(navy,[[-.588,.194,.137,0,.201],[-.51,.215,.152,0,.201],[-.422,.205,.141,0,.201]])
    shell(deep,[[-.484,.224,.161,0,.214],[-.409,.233,.174,0,.214]])
    shell(teal,[[-.429,.232,.174,0,.221],[-.398,.226,.17,0,.221],[-.39,.227,.167,0,.222],
      [-.11,.247,.155,0,.218],[0,.218,.138,0,.21],[.068,.148,.112,0,.2],[.105,.086,.081,0,.19]])
    shell(deep,[[-.206,.251,.177,0,.217],[-.129,.251,.171,0,.217]])
    shell(band,[[-.184,.254,.179,0,.217],[-.147,.255,.175,0,.217]])
    oval(navy,.19,.114,0,.135,.078,.119)
    oval('#f5d6a6',.19,.288,-.013,.188,.196,.19)
    shell(navy,[[.139,.128,.137,-.01,.19],[.166,.156,.155,-.01,.19],[.201,.17,.171,-.01,.19]])
    oval('#ef7c3d',.19,.296,-.009,.047,.197,.20)
  })
  root.add(upper,lower,jacket)
  const wrist=new T.Vector3(),elbow=new T.Vector3(),shoulder=new T.Vector3(),axis=new T.Vector3(),pole=new T.Vector3()
  const down=new T.Vector3(0,-1,0),edge=new T.Vector3()
  function limb(mesh,a,b,reference){
    mesh.position.copy(a)
    edge.subVectors(b,a)
    mesh.scale.y=edge.length()/reference
    mesh.quaternion.setFromUnitVectors(down,edge.normalize())
  }
  return (age,release,atDoor,atShop,side)=>{
    root.visible=glove.visible&&glove.parent.visible
    if(!root.visible)return
    glove.localToWorld(wrist.set(.082,.39,.032))
    jacket.visible=atDoor||atShop
    if(atDoor){
      const enter=1-T.MathUtils.smoothstep(age,.12,.46)
      shoulder.set(.753+.175*enter+.598*release,1.265-.13*enter+.034*release,.827+.24*enter+.16*release)
    }else if(atShop){
      shoulder.set(.763*side,1.318,.68)
    }else shoulder.copy(wrist).add(edge.set(.647,.068,.497))
    jacket.position.copy(shoulder)
    jacket.scale.x=side
    jacket.rotation.y=.26*side
    jacket.rotation.x=atDoor?-.1*sin(PI*T.MathUtils.smoothstep(age,.35,.94)):0
    axis.subVectors(wrist,shoulder)
    const length=axis.length()
    axis.normalize()
    pole.set(.12,-1,.22)
    pole.addScaledVector(axis,-pole.dot(axis)).normalize()
    const total=Math.max(.711,length*1.012)
    const a=total*.53,b=total-a
    const reach=(length*length+a*a-b*b)/(2*length)
    elbow.copy(shoulder).addScaledVector(axis,reach).addScaledVector(pole,Math.sqrt(Math.max(0,a*a-reach*reach)))
    limb(upper,shoulder,elbow,.37)
    limb(lower,elbow,wrist,.332)
  }
}

// 서명 대신 인사를 건넬 때 쓰는 왼손. 오른손으로 잡았던 봉투는 계속 손님 손에 둔다.
function farewellGlove(){
  const arm=new T.Group()
  const palm=sculpt('배달을 마치고 흔드는 손',({sweep,oval})=>{
    const glove='#233348',pad='#425670'
    oval(glove,0,.065,0,.072,.09,.034)
    oval(pad,-.005,.082,.027,.052,.046,.013,.08)
    for(let i=0;i<4;i++){
      const x=(i-1.5)*.032,h=[.193,.224,.235,.218][i]
      const tip=[x*1.46,h,-.032]
      sweep(glove,[[x,.107,0],[x*1.19,.158,-.004],tip],.016,.017,[0,0,1],t=>1-.18*t)
      oval(glove,tip[0],tip[1],tip[2],.013,.014,.013)
      oval(pad,x,.121,.022,.012,.014,.008)
    }
    sweep(glove,[[.042,.047,.001],[.087,.078,-.012],[.103,.119,-.036]],.021,.018,[0,0,1],t=>1-.22*t)
    oval(glove,.103,.119,-.036,.016,.016,.016)
    oval('#198e80',-.002,-.008,0,.065,.03,.049)
  })
  arm.add(palm)
  arm.add(sculpt('반사띠 소매',({sweep})=>{
    sweep(t=>t<.075?'#117c72':t<.102?cream:'#29aa94',
      [[0,-.018,.0],[-.045,-.19,.121],[-.226,-.54,.393],[-.503,-1.33,1.11]],
      .064,.063,[1,0,0],t=>1+.93*t,64,12)
  }))
  return {arm,palm}
}


// 음식을 열지 않고 배달함 밖에서 밀봉 상태와 수평을 확인한다.
function makeLoadCheck(scene,map){
  const root=group(scene,0,.09,1.01)
  shadow(root,map,0,-.083,.012,1.46,.9)
  root.name='주차 후 배달함 점검'
  const tray=parts(root),orange='#ed793d',rail='#233a47',foam='#416476',stitch='#e4b268'
  tray.box(rail,0,.018,0,.984,.082,.595)
  tray.box('#718c9a',0,.064,0,.93,.038,.534)
  tray.box(orange,0,.132,.285,.977,.162,.054)
  tray.box(rail,0,.217,.285,.977,.023,.059)
  tray.box(rail,0,.133,.317,.87,.102,.01)
  for(const side of [-1,1]){
    const x=.464*side
    for(const end of [-1,1])tray.box(rail,x*.84,-.05,.207*end,.122,.078,.106)
    tray.box(orange,x,.175,0,.054,.24,.56)
    tray.box(rail,x,.298,0,.058,.018,.575)
    tray.box(foam,side*.434,.174,0,.018,.218,.539)
    tray.box(stitch,side*.382,.105,.322,.047,.128,.022)
    tray.box('#d7e2e4',side*.382,.142,.338,.055,.041,.016)
    tray.box('#ffdea0',side*.255,.142,.324,.106,.039,.012)
  }
  tray.box(orange,0,.30,-.272,.982,.54,.062)
  tray.box(rail,0,.307,-.235,.957,.5,.025)
  tray.box(foam,0,.312,-.215,.902,.45,.018)
  for(let i=-4;i<=4;i++)tray.box('#6a8495',i*.1,.315,-.202,.004,.417,.006)
  tray.box(rail,-.02,.163,.016,.029,.162,.454)
  tray.box('#96b1ba',-.02,.25,.016,.035,.022,.468)
  tray.can(rail,.181,.096,.018,.169,.027)
  tray.can('#8ca5ae',.181,.115,.018,.143,.015)
  tray.can(rail,.181,.123,.018,.122,.008)
  tray.finish()
  const delivery=parcel(map)
  add(root,delivery.root,-.218,.083,.04)
  delivery.root.scale.setScalar(.94)
  delivery.root.rotation.y=.13
  const label=sign(root,0,.444,-.195,.54,.1)
  const bottle=group(root)
  bottle.name='밀봉 용기'
  const vessel=parts(bottle)
  vessel.pot('#1c807e',0,.128,0,.129,.256)
  vessel.can('#205553',0,.022,0,.108,.025)
  vessel.can('#f5cc81',0,.085,0,.12,.037)
  vessel.can('#1e555a',0,.254,0,.14,.027)
  vessel.can('#cfedd9',0,.276,0,.148,.03)
  vessel.can('#9dc6ba',0,.296,0,.129,.014)
  vessel.can('#d4efdc',0,.303,0,.119,.007)
  vessel.box(cream,0,.309,0,.055,.006,.296)
  for(const side of [-1,1])vessel.box(cream,0,.271,.148*side,.055,.077,.004)
  vessel.finish()
  sign(bottle,0,.162,.13,.151,.067)(['밀봉',ink])
  const brace=group(root),pad=parts(brace)
  brace.name='완충 칸막이'
  pad.box('#17384c',0,.175,.034,.074,.17,.331)
  pad.box('#66868a',-.034,.18,.034,.019,.152,.327)
  pad.box('#8fb3b9',0,.253,.034,.082,.026,.335)
  pad.box('#fee39f',0,.268,.021,.086,.012,.071)
  pad.finish()
  const latch=group(root),bar=parts(latch)
  bar.box('#143447',0,0,0,.173,.041,.015)
  bar.box('#ffdd9f',0,0,.009,.106,.023,.012)
  bar.finish()
  const marker=sign(root,0,.134,.326,.392,.09)
  const glove=sculpt('밀봉한 용기를 받치는 손',({oval,sweep})=>{
    const leather='#1c3146',pad='#51697c'
    oval(leather,.164,.182,.034,.053,.074,.092,.24)
    oval(pad,.189,.192,.055,.034,.057,.067)
    for(let i=0;i<4;i++){
      const y=.227-i*.032,x=.078+i*.006
      sweep(leather,[[.164,y,.057],[.141,y+.006,.104],[.104,y,.132],[x,y-.011,.128]],.018,.016,[0,1,0],t=>1.07-.2*t)
      oval(pad,x,y-.011,.128,.014,.015,.014)
    }
    sweep(leather,[[.164,.194,-.02],[.146,.233,-.074],[.111,.24,-.117],[.094,.217,-.119]],.023,.021,[1,0,0],t=>1-.18*t)
    sweep('#166e62',[[.189,.178,.041],[.356,.138,.153],[.705,.102,.415]],.061,.055,[0,1,0],t=>1+.76*t)
    sweep(leather,[[.18,.18,.026],[.225,.169,.066],[.255,.161,.085]],.06,.063,[0,1,0],()=>1)
    sweep('#ffe4a2',[[.274,.157,.099],[.298,.151,.116]],.068,.07,[0,1,0])
  })
  bottle.add(glove)
  shadow(root,map,.19,.13,.01,.407,.38)
  let last=-1,settled
  function update(progress,shop,number){
    root.visible=progress>=0
    if(!root.visible)return
    if(last!==number){
      delivery.repaint([shop,number,stores[shop][0]])
      last=number
    }
    const ready=progress===1
    if(ready!==settled){
      label(ready?['고정 완료 · 봉인 유지','#0b695a']:['배달함 · 봉인 유지',ink])
      marker(ready?['수평 확인  ✓','#0d695d']:['←  밀어 고정','#9c411f'])
      settled=ready
    }
    const slide=T.MathUtils.smoothstep(progress,0,.79)
    const tilt=(1-slide)*.48,seat=.028*sin(slide*PI)
    bottle.position.set(.229-.048*slide,.129+.106*sin(tilt)+seat,.019)
    bottle.rotation.z=-tilt
    const lock=T.MathUtils.smoothstep(progress,.69,1)
    brace.position.x=.394-.051*lock
    latch.position.set(.329,.212+.042*(1-lock),.303)
    latch.rotation.z=(1-lock)*.28
    const back=1-T.MathUtils.smoothstep(progress,0,.18)+T.MathUtils.smoothstep(progress,.75,1)
    glove.position.set(back*.46,back*.157,back*.17)
    glove.visible=back<.995
  }
  const point=new T.Vector3(),aim=new T.Vector3()
  function target(camera){
    bottle.localToWorld(point.set(0,.184,0)).project(camera)
    root.localToWorld(aim.set(.181,.307,.019)).project(camera)
    return {u:(point.x+1)/2,v:(1-point.y)/2,reach:Math.max(.025,(point.x-aim.x)/2)}
  }
  return {root,update,target}
}


export function makeStops(){
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(38,1,.025,18)
  scene.background=new T.Color('#f0bb8b')
  const map=shadeMap()
  const shop=shopSet(scene,map),door=doorstep(scene,map)
  const parcels=[parcel(map),parcel(map)]
  const greeting=farewellGlove()
  const handle=new T.Vector3(),approach=new T.Vector3()
  door.root.add(greeting.arm)
  const glove=handoffGlove()
  parcels[0].root.add(glove)
  const moveArm=workingArm(scene,glove)
  let loadCheck,lastCheck=false,lastSpace=0
  // 카메라 시점이 달라도 같은 손잡이와 영수증을 누를 수 있도록 현지 좌표에서 판정한다.
  const beam=new T.Raycaster(),pointer=new T.Vector2(),inverse=new T.Matrix4(),ray=new T.Ray()
  const grip=new T.Box3(new T.Vector3(-.17,-.009,-.105),new T.Vector3(.17,.409,.105))
  function parcelAt(u,v){
    if(lastType!=='shop'||lastDelivery!=='waiting')return -1
    beam.setFromCamera(pointer.set(2*u-1,1-2*v),camera)
    return parcels.findIndex(({root})=>{
      if(!root.visible)return false
      ray.copy(beam.ray).applyMatrix4(inverse.copy(root.matrixWorld).invert())
      return ray.intersectsBox(grip)
    })
  }
  const ambient=add(scene,new T.HemisphereLight('#fff4e0','#f1bdaa',1.75))
  const lamp=add(scene,new T.DirectionalLight('#ffe2bb',1.9),-2,4,3)
  lamp.castShadow=true
  lamp.shadow.mapSize.set(1024,1024)
  Object.assign(lamp.shadow.camera,{left:-1.9,right:1.9,bottom:-1.9,top:1.9,near:.2,far:11})
  lamp.shadow.normalBias=.002
  lamp.shadow.bias=-.0003
  const inside=add(scene,new T.PointLight('#ffcd7c',1.3,2.4),.4,1.9,-.2)
  const outside=add(scene,new T.PointLight('#ffe6b1',0,3.5),-.55,1.95,.87)
  const precipitation=makePorchWeather(scene)
  function light(period,atShop,weather){
    const evening=period==='dusk',night=period==='night'
    ambient.color.set(night?'#99b7fd':evening?'#ffd1cd':'#fff4e0')
    ambient.groundColor.set(night?'#9382b3':'#f1bdaa')
    ambient.intensity=night?1.08:evening?1.43:1.75
    lamp.color.set(night?'#9fafff':evening?'#ffa472':'#ffe2bb')
    lamp.intensity=night?.58:evening?1.65:1.9
    inside.intensity=night?2.25:1.3
    outside.intensity=night?(atShop?1.45:2.15):evening?.7:0
    if(weather==='rain'||weather==='snow'){
      const snowy=weather==='snow'
      ambient.color.lerp(new T.Color(snowy?'#c8dffc':'#accaf1'),night?.44:.74)
      ambient.groundColor.lerp(new T.Color('#788aa8'),.63)
      ambient.intensity*=snowy?1.05:.85
      lamp.color.lerp(new T.Color(snowy?'#d9eaff':'#c6dcfb'),.76)
      lamp.intensity*=snowy?.71:.5
      inside.intensity+=atShop?1.12:.66
      outside.intensity+=atShop?.89:1.17
    }
  }
  let stateTime=0,lift=false,lastAspect,lastShop,lastHome,lastNumber,lastType,lastDelivery,lastReverse,lastMenu,lastLight
  function update({type,bakery,number,t,aspect,delivery,reverse=false,shopName,homeName,menu,period='day',weather='clear',focusBag=-1,retry=0,motion=true,handoff=-1,farewell=-1,matched=true,oneHand=false,presentation=false,inspection=-1,space=.44,summary=false}){
    const store=Object.hasOwn(stores,shopName)?shopName:bakery?'달빛빵집':'봄날분식'
    const home=Object.hasOwn(houses,homeName)?homeName:bakery?'노을주택':'해솔빌라'
    const atShop=type==='shop',quiet=delivery==='quiet',bell=delivery==='bell'
    if(store!==lastShop||menu!==lastMenu)shop.change(store,menu)
    if(home!==lastHome)door.change(home)
    if(period+weather!==lastLight||type!==lastType)light(period,atShop,weather)
    precipitation(weather,period,atShop,t,motion)
    door.stand.visible=!atShop&&weather!=='clear'
    door.winter(weather==='snow')
    if(store!==lastShop||number!==lastNumber){
      parcels.forEach(({repaint},i)=>repaint([store,number+i,stores[store][0]]))
    }
    if(type!==lastType||delivery!==lastDelivery||reverse!==lastReverse||number!==lastNumber||home!==lastHome){
      lift=motion&&atShop&&delivery==='packed'&&lastType===type&&lastDelivery==='waiting'&&lastNumber===number
      stateTime=t
      shop.root.visible=atShop
      door.root.visible=!atShop
      parcels.forEach(({root,shade},i)=>{
        shade.visible=!bell
        root.visible=atShop?(i===1||delivery!=='packed'):i===0&&(quiet||bell)
        const side=i===Number(reverse)?-1:1
        const anchor=atShop?shop.tray:bell?door.guest.handR:door.root
        anchor.add(root)
        if(atShop)root.position.set(side*.222,.002,0)
        else if(bell)root.position.set(0,-.393,0)
        else root.position.set(.726,.001,.311)
        root.rotation.set(0,atShop?-side*.068:bell?-.08:.13,0)
      })
    }
    const checking=inspection>=0
    const frameChanged=type!==lastType||aspect!==lastAspect||delivery!==lastDelivery||store!==lastShop||checking!==lastCheck||lastSpace!==space
    lastCheck=checking;lastSpace=space
    lastType=type;lastDelivery=delivery;lastReverse=reverse;lastNumber=number;lastAspect=aspect
    lastShop=store;lastHome=home;lastMenu=menu;lastLight=period+weather
    // 첫 렌더가 늦어져도 증빙 사진에는 바닥에 놓인 봉투가 담겨야 한다.
    const age=handoff>=0?handoff:Math.max(0,t-stateTime),wide=aspect>=1.23
    const release=atShop?1-T.MathUtils.smoothstep(age,0,.126):bell?
      T.MathUtils.smoothstep(age,.774,.974):T.MathUtils.smoothstep(age,.183,.318)
    const push=bell?(motion?T.MathUtils.smoothstep(age,.17,1.12):1):0
    greeting.arm.visible=bell&&motion&&matched&&farewell>=0&&farewell<1.34
    if(greeting.arm.visible){
      const rise=T.MathUtils.smoothstep(farewell,0,.33)*(1-T.MathUtils.smoothstep(farewell,.93,1.34))
      greeting.arm.position.set(-.386+.028*rise,.084+rise*1.064,1.04)
      greeting.palm.rotation.set(-.22,-.21,.088+.295*sin(farewell*11.5)*rise)
    }
    glove.visible=motion&&release<1&&(atShop?lift&&age<.604:quiet||bell)
    const handSide=atShop&&!reverse?-1:1
    glove.scale.x=handSide
    glove.position.set(.566*release*handSide+(bell?.036:0),.051*release,.386*release+(bell?.016:0))
    if(atShop){
      parcels.forEach(({root,shade},i)=>{
        const raised=i===focusBag&&motion
        const taking=lift&&i===0&&age<.604
        const move=taking?T.MathUtils.smoothstep(age,.12,.604):0
        root.visible=i===1||delivery!=='packed'||taking
        root.position.y=.002+(raised?.025:0)+Math.sin(move*PI)*.164-move*move*.73
        root.position.z=(raised?.026:0)+move*.61
        root.rotation.z=i===1&&motion&&retry>0?.082*Math.sin(retry*36)*retry/.4:0
        shade.visible=!taking&&!raised
      })
    }else{
      // 비대면 전달은 봉투가 자리에 닿은 뒤에만 완료 사진을 찍는다.
      if(quiet){
        const settle=motion?1-T.MathUtils.smoothstep(age,0,.19):0
        parcels[0].root.position.set(door.stand.visible?.785:.726,(door.stand.visible?.078:.001)+.31*settle,.311+.33*settle)
        parcels[0].shade.visible=settle<.07
      }
      const open=bell?(motion?T.MathUtils.smoothstep(age,0,.485):1):0
      door.hinge.rotation.y=open*1.48
      const guest=door.guest
      guest.root.visible=bell
      if(bell){
        const smooth=T.MathUtils.smoothstep
        // 회전하는 현관문을 먼저 열고, 문짝이 비켜난 뒤 복도에서 걸어 나온다.
        const step=motion?smooth(age,.235,.765):1
        const reach=motion?smooth(age,.45,.748):1
        const settle=motion?smooth(age,.78,1.25):1
        const smile=motion?smooth(age,.7,1.19):1
        const nod=motion?sin(PI*smooth(age,.91,1.82)):0
        const bow=oneHand||home==='노을주택'||home==='나루주택'
        const wave=matched&&!bow?smooth(age,1.04,1.48)*(1-smooth(age,2.34,3.05)):0
        const support=reach*(1-smooth(age,.95,1.28))
        const find=motion?smooth(age,.26,.64)*(1-smooth(age,.94,1.47)):0
        const hold=motion?smooth(age,.635,.763):1
        const breath=motion?.014*sin(t*2.78):0
        guest.root.position.set(.025+.147*(1-step)-.02*support,.085,-1.43+step*1.235+.031*support)
        guest.animate(t,{
          smile:matched?.11+.86*smile:.06,talk:smile*(1-smooth(age,1.8,2.66)),walk:sin(step*PI),
          pitch:.27*find+nod*(bow?.333:.14),yaw:.2*find+.13*wave,lookDown:find,
          handle:hold,leftRest:oneHand?.91:.57+.23*support,rightRest:1-hold,
          // 한 손 수령을 부탁한 손님은 반대쪽 손을 몸 가까이 쉬게 한다.
          wave,left:oneHand?[-.144+.028*step,1.051+breath+.019*find,.175+.019*find]:
            [-.246+.296*support-.094*wave+breath,.861+breath+.035*support+.542*wave,.136+.391*support+.095*wave],
          right:[.247-.056*reach,.863+(oneHand?.204:.332)*reach-(oneHand?.021:.069)*settle+
            .015*settle*sin(t*1.92),.159+.375*reach-.189*settle]
        })
        // 손님은 손잡이 왼쪽, 라이더는 오른쪽을 쥔다. 손님이 잡은 다음 라이더의 손을 뗀다.
        const bag=parcels[0].root
        bag.visible=age>.117||!motion
        bag.rotation.x=motion?-.074*sin(reach*PI)+.031*settle*sin(3*t):0
        bag.rotation.z=motion?.051*sin(PI*settle):0
        handle.set(-.034,.39,0).applyQuaternion(bag.quaternion)
        const lift=motion?smooth(age,.117,.41):1
        guest.handR.worldToLocal(approach.set(.287,.659+.262*lift,1.03))
        bag.position.copy(approach).multiplyScalar(1-reach).sub(handle)
      }
    }
    moveArm(age,release,bell,atShop,handSide)
    if(checking)loadCheck??=makeLoadCheck(scene,map)
    loadCheck?.update(inspection,store,number)
    if(!frameChanged&&!bell)return
    if(checking){
      const height=wide?Math.max(1.10,(space<.56?1.46:1.33)/(space*aspect)):Math.max(1.22/aspect,1.02/space)
      const distance=height*.5/Math.tan(camera.fov*PI/360)
      camera.position.set(.048*distance,.372+distance*sin(.746),1.03+distance*cos(.746))
      camera.lookAt(0,.372,1.03)
      camera.setViewOffset(aspect,1,wide?aspect*(.5-space*(space<.56?.454:.494)):0,wide?0:.5-.51*space,aspect,1)
      return
    }
    // 휴대폰이 가리지 않는 쪽에 카메라 중심을 맞춘다.
    /** @type {[number,number,number]} */
    const focus=atShop?[0,1.149,0]:quiet?[door.stand.visible?.77:.692,door.stand.visible?.304:.232,.311]:[.036+.039*push,1.115+.104*push,0]
    const close=!wide&&presentation&&bell
    const height=atShop?(wide?Math.max(1.013,1.48/aspect):Math.max(2.8,1.24/aspect)):
      quiet?(wide?1.47:Math.max(2.69,1.26/aspect,summary?.79/space:0)):(wide?2.37-.44*push:close?5.0-1.21*push:6.11-1.56*push)
    const tilt=atShop?shopAngles[store][0]:quiet?.433:.056
    const yaw=atShop?shopAngles[store][1]:quiet?-.192:.046
    const distance=height*.5/Math.tan(camera.fov*PI/360)
    camera.position.set(focus[0]+distance*sin(yaw)*cos(tilt),focus[1]+distance*sin(tilt),focus[2]+distance*cos(yaw)*cos(tilt))
    camera.lookAt(...focus)
    camera.setViewOffset(aspect,1,wide?aspect*.202:0,wide?0:close?.257:atShop?.281:quiet?(summary?.5-.49*space:.289):.242,aspect,1)
  }
  const inspectionTarget=()=>loadCheck?.root.visible?loadCheck.target(camera):null
  return {scene,camera,update,parcelAt,inspectionTarget}
}
