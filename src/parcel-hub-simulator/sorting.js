import * as T from './vendor/three.module.js'

const {sin,cos}=Math
const moods={
  night:['#d6e8ff','#7b798d',1.6,'#ffe5b9','#32487a','#293d5e'],
  dusk:['#ffe2cc','#ad8a8c',1.84,'#ffc689','#fa9c74','#89665e'],
  dawn:['#e7f1ff','#97b0be',1.97,'#ffdeb1','#addfee','#7897a8']
}
const pi=Math.PI,navy='#273749',graphite='#182531',iron='#536780'
const steel='#9badb7',warm='#fff1cc',yellow='#ffb83e'
const codes=['강변','달빛','노을'],tints=['#008878','#3665ba','#d85b30']

// 전광판의 글자와 테두리는 카메라가 움직여도 읽을 수 있게 자체 발광 재질에 인쇄한다.
function board(scene,i,x){
  const canvas=document.createElement('canvas')
  canvas.width=640
  canvas.height=218
  const g=canvas.getContext('2d')
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace
  map.anisotropy=4
  const sign=new T.Mesh(new T.PlaneGeometry(2.044,.697),new T.MeshBasicMaterial({map}))
  sign.position.set(x,2.13,-3.096)
  sign.rotation.x=-.087
  scene.add(sign)
  let active
  return selected=>{
    if(active===selected)return
    active=selected
    g.fillStyle=tints[i];g.fillRect(0,0,640,218)
    g.strokeStyle=selected?'#fff7ab':'#ffffff80'
    g.lineWidth=selected?10:4;g.strokeRect(10,10,620,198)
    g.fillStyle=selected?'#fff7bf':'#fff9ea'
    g.beginPath();g.roundRect(30,29,156,160,24);g.fill()
    g.fillStyle=tints[i]
    g.textAlign='center';g.textBaseline='middle'
    g.font='950 142px P, Pretendard, sans-serif'
    g.fillText('ABC'[i],108,118)
    g.fillStyle='#fff'
    g.font='900 136px P, Pretendard, Apple SD Gothic Neo, sans-serif'
    g.fillText(codes[i],356,119,285)
    g.beginPath();g.moveTo(542,68);g.lineTo(584,68);g.lineTo(584,119)
    g.lineTo(614,119);g.lineTo(563,166);g.lineTo(512,119);g.lineTo(542,119);g.fill()
    map.needsUpdate=true
  }
}

export function makeSorting(scene){
  const ambient=new T.HemisphereLight(),key=new T.DirectionalLight()
  key.position.set(-3,8,4)
  key.castShadow=true
  key.shadow.mapSize.set(768,768)
  Object.assign(key.shadow.camera,{left:-6,right:4,bottom:-3.6,top:5.6,near:3,far:14})
  key.shadow.bias=-.0003
  key.shadow.normalBias=.012
  const rim=new T.DirectionalLight('#9cbfff',1.05)
  rim.position.set(4,3,-7)
  scene.add(ambient,key,rim)
  scene.background=new T.Color('#3b485a')
  scene.fog=new T.Fog('#40546b',11,30)
  const cube=new T.BoxGeometry(),barrel=new T.CylinderGeometry(1,1,1,12),ball=new T.SphereGeometry(1,8,5)
  const painted=new T.MeshLambertMaterial(),lit=new T.MeshBasicMaterial()
  const metal=new T.MeshPhongMaterial({specular:'#7d92aa',shininess:23})
  const transform=new T.Object3D()
  const groups=new Map()
  function put(shape,mat,c,x,y,z,w,h,d,rx=0,ry=0,rz=0){
    transform.position.set(x,y,z)
    transform.scale.set(w,h,d)
    transform.rotation.set(rx,ry,rz)
    transform.updateMatrix()
    if(!groups.has(mat))groups.set(mat,new Map())
    const types=groups.get(mat)
    if(!types.has(shape))types.set(shape,[])
    types.get(shape).push([transform.matrix.clone(),new T.Color(c)])
  }
  function box(...p){put(cube,painted,...p)}
  function led(...p){put(cube,lit,...p)}
  function pipe(c,x,y,z,r,w){put(barrel,metal,c,x,y,z,r,w,r,0,0,pi/2)}
  function flush(){
    for(const [mat,types] of groups)for(const [shape,rows] of types){
      const mesh=new T.InstancedMesh(shape,mat,rows.length)
      rows.forEach(([matrix,color],i)=>{
        mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,color)
      })
      // 고정 설비는 그림자를 받기만 해 그림자 패스를 가볍게 유지한다.
      mesh.receiveShadow=mat===painted||mat===metal
      scene.add(mesh)
    }
    groups.clear()
  }
  // 고정 프레임과 이송 롤러의 최상단을 동일한 높이에 맞춘다.
  const rollers=[]
  function line(x,start,end,width){
    const depth=end-start,z=(end+start)/2
    box(graphite,x,.632,z,width,.133,depth)
    for(const s of [-1,1]){
      box(iron,x+s*width*.5,.676,z,.083,.211,depth)
      box(steel,x+s*width*.5,.775,z,.086,.026,depth)
      for(let i=start+.24;i<end;i+=1.52){
        box(iron,x+s*(width*.5-.08),.31,i,.123,.61,.123)
        box(graphite,x+s*(width*.5-.08),.039,i,.215,.078,.209)
        box(yellow,x+s*(width*.5-.08),.174,i,.127,.141,.127)
      }
    }
    const count=Math.ceil(depth/.143)
    for(let j=0;j<count;j++){
      const z=start+(j+.5)*depth/count
      pipe('#90a4b1',x,.736,z,.064,width-.057)
      if(j%4===0)rollers.push([x,z,width-.057])
    }
  }
  line(0,1.4,6.2,2.111)
  const names=[],rail=[],arrows=[]
  for(let i=0;i<3;i++){
    const x=(i-1)*2.25,col=tints[i]
    line(x,-6.42,-1.1,2.133)
    const strip=new T.MeshBasicMaterial({color:col})
    rail.push(strip)
    for(const s of [-1,1]){
      box(navy,x+s*1.036,1.476,-3.22,.063,1.54,.09)
      box(yellow,x+s*1.036,.98,-3.22,.073,.258,.099)
      box(graphite,x+s*1.041,.827,-3.779,.088,.095,5.27)
      put(cube,strip,'#ffffff',x+s*1.041,.877,-3.779,.082,.009,5.27)
      put(cube,strip,'white',x+s*.978,1.681,-3.188,.149,.045,.085)
      for(let j=0;j<10;j++){
        box(iron,x+s*1.041,.861,-1.27-j*.528,.095,.061,.046)
      }
    }
    box(graphite,x,2.13,-3.256,2.163,.824,.212)
    box(iron,x,2.13,-3.144,2.113,.756,.027)
    names.push(board(scene,i,x))
    box(graphite,x,2.582,-3.21,.72,.116,.166)
    for(let j=-2;j<=2;j++)put(cube,strip,'white',x+j*.131,2.582,-3.123,.115,.071,.021)
    box(graphite,x,.551,-6.62,2.202,1.062,.286)
    box(col,x,.884,-6.604,2.178,.15,.25)
    for(let n=0;n<10;n++)box(iron,x-.919+.205*n,.504,-6.506,.045,.795,.073)
    const marker=new T.InstancedMesh(cube,new T.MeshBasicMaterial({color:'#fff7ac'}),6)
    scene.add(marker)
    marker.frustumCulled=false
    arrows.push(marker)
  }
  // 여러 방향으로 회전하는 볼은 상자를 지지하고, 가드는 분기 테이블 양 끝에만 둔다.
  box(iron,0,.602,.15,6.716,.27,2.5)
  box('#536c7a',0,.712,.15,6.628,.069,2.493)
  for(let i=-13;i<=13;i++){
    box(steel,i*.246,.745,.15,.006,.003,2.493)
    for(let j=0;j<10;j++){
      const z=-.98+j*.25
      put(ball,metal,'#bdc8c7',i*.246,.736,z,.064,.064,.064)
    }
  }
  for(const side of [-1,1]){
    box(navy,side*3.362,.701,.15,.123,.289,2.5)
    box(yellow,side*3.362,.856,.15,.125,.036,2.5)
    box(iron,side*2.215,.62,1.403,2.236,.204,.064)
    for(let i=0;i<13;i++)box(i%2?graphite:yellow,side*(1.226+i*.167),.676,1.447,.153,.081,.02,0,0,.28)
    for(const z of [-.833,1.145]){
      box(iron,side*2.91,.286,z,.177,.553,.173)
      box(graphite,side*2.91,.055,z,.284,.093,.282)
    }
    // 스캔 광학계는 투입구 옆쪽에 달아 진행 경로와 카메라 시야를 비운다.
    const x=side*1.214
    box(graphite,x,.889,1.578,.173,1.739,.175)
    box(yellow,x,.319,1.578,.18,.494,.18)
    box(steel,x,.987,1.686,.043,.703,.04)
    box('#ec9d37',x,1.787,1.518,.294,.329,.431)
    box(navy,x,1.787,1.744,.221,.223,.033)
    box(graphite,x-side*.142,1.787,1.518,.037,.231,.312)
    for(const d of [-1,1])box(steel,x+.063*d,1.786,1.763,.029,.153,.011)
  }
  const optics=new T.MeshBasicMaterial()
  for(const s of [-1,1]){
    put(cube,optics,'white',s*1.046,1.78,1.518,.012,.096,.235)
    put(cube,optics,'white',s*1.214,1.986,1.518,.118,.068,.157)
  }
  // 프레임 아래의 접지 음영과 통로의 안전 표시.
  for(const [z,w,d] of [[-2.43,6.966,8.012],[3.849,2.324,4.886]]){
    box('#344357',.068,.007,z,w,.006,d)
    box('#2b384b',.061,.011,z,w-.312,.005,d-.224)
  }
  const floor='#526373'
  box(floor,0,-.102,0,38,.2,45)
  for(let i=-9;i<=9;i++){
    box('#465664',0,.001,i*1.66,37,.004,.013)
    box('#465664',i*1.66,.001,0,.013,.004,43)
  }
  for(const s of [-1,1]){
    box('#375a61',s*2.798,.004,4.47,2.3,.006,5.64)
    for(const w of [1.63,3.941])box(yellow,s*w,.01,4.48,.078,.012,5.714)
    for(let j=0;j<9;j++)box(warm,s*1.882,.013,1.85+j*.589,.064,.011,.269)
    for(let i=0;i<3;i++)for(const a of [-1,1])box('#90b4aa',s*2.793+a*.126,.011,2.051+i*1.69,.331,.006,.081,0,-a*.656)
    for(const z of [-8.82,-4.33,.6])box('#364452',s*6.3,.009,z,2.416,.008,4.502)
    for(let i=0;i<4;i++){
      box(yellow,s*4.169,.53,1.406-i*2.652,.083,1.05,.09)
      box(graphite,s*4.169,.048,1.406-i*2.652,.223,.092,.195)
    }
    for(const y of [.546,1.04])box(yellow,s*4.169,y,-2.57,.072,.071,8.043)
  }
  // 2층 난간 너머로 보이는 외벽, 상자 적치대와 야간 창문.
  const windows=new T.MeshBasicMaterial()
  box('#495c72',0,4.25,-12.19,37,8.5,.25)
  for(const z of [-11.4,-5.45,.623]){
    box('#37495d',0,6.283,z,22,.159,.247)
    box('#914339',0,5.882,z,22,.095,.097)
    for(let i=-5;i<=5;i++)box(steel,i*2.2,6.088,z,.078,.452,.071)
  }
  for(const x of [-3.721,0,3.721]){
    box(graphite,x,1.301,-11.684,3.232,2.493,.077)
    for(let j=0;j<9;j++)box('#637687',x,.218+.248*j,-11.623,2.978,.22,.095)
    led('#fdcd84',x,2.389,-11.424,1.325,.104,.119)
  }
  for(let i=-8;i<=8;i++){
    const x=i*1.81
    box(iron,x,3.992,-11.827,.116,7.98,.38)
    for(let j=0;j<3;j++)put(cube,windows,'white',x+.904,3.64+.658*j,-11.962,1.7,.602,.095)
    box(steel,x+.907,5.441,-11.839,1.751,.085,.233)
    if(i%2===0)led(warm,x,2.531,-11.644,1.2,.088,.108)
  }
  for(const s of [-1,1]){
    for(const reset of [-8.877,-3.983,.856]){
      const x=s*6.322
      for(const off of [-1,1]){
        for(const z of [-1,1])box('#42748b',x+off*.728,2.167,reset+z*2.12,.115,4.26,.123)
      }
      for(let level=0;level<4;level++){
        const y=.242+level*1.183
        box('#cd7345',x,y,reset,1.788,.11,4.399)
        for(let j=-1;j<=1;j++){
          const z=reset+j*1.365
          const h=.517+.091*((j+2+level)%5)
          box(['#cb975b','#d1a879','#af7748'][(level+j+1)%3],x,y+h*.5+.056,z,1.343,h,1.218)
          box('#f8db92',x,y+h*.5+.056,z,1.354,h+.009,.134)
          box('#fff4dc',x-s*.676,y+h*.5+.093,z+.35,.024,.215,.293)
        }
      }
    }
  }
  for(const h of [2.623,2.79,3.071,3.45]){
    box(h>3?yellow:navy,0,h,-9.33,32,.084,.074)
  }
  box(navy,0,2.553,-9.672,31,.16,1.485)
  for(let i=-10;i<=10;i++){
    box(yellow,i*1.128,3.013,-9.315,.055,.884,.054)
    if(i%3===0)box(iron,i*1.128,1.252,-9.756,.198,2.5,.195)
  }
  for(const i of [-1,0,1]){
    const x=i*2.25
    box(iron,x,1.289,-6.842,2.22,.188,.624)
    box(graphite,x,.541,-6.821,.159,1.104,.15)
  }
  box(iron,0,1.489,-7.871,25,.21,1.547)
  for(let i=-39;i<=39;i++)put(barrel,metal,steel,i*.285,1.566,-7.871,.123,1.462,.123,pi/2)
  for(const z of [-7.081,-8.661])box(yellow,0,1.686,z,24,.062,.046)
  for(let i=-3;i<=3;i++){
    box(iron,i*4.32,4.843,-8.928,.188,9.71,.212)
    box(iron,i*4.32,5.242,-2.211,.187,.24,16)
    led('#ffefd1',i*4.32,5.102,-2.211,.124,.054,15)
  }
  // 후방 이송대의 상자, 테이프와 송장을 인스턴스 하나로 이송한다.
  const parcels=new T.InstancedMesh(cube,painted,21)
  parcels.frustumCulled=false
  const parts=[]
  for(let j=0;j<7;j++){
    const h=.48+.152*(j%3)
    /** @type {[string,number,number,number,number,number,number][]} */
    const pieces=[[j%2?'#daa568':'#be844d',0,0,0,.866,h,.77],['#efd8a9',0,0,0,.135,h+.016,.778],['#fff4e3',-.198,.04,.394,.203,.128,.008]]
    for(const [c,x,y,z,w,d,f] of pieces){
      parcels.setColorAt(parts.length,new T.Color(c))
      const mat=new T.Matrix4().makeScale(w,d,f)
      mat.setPosition(x,y+1.696+h*.5,z-7.871)
      parts.push({mat,x,j})
    }
  }
  scene.add(parcels)
  const bands=new T.InstancedMesh(cube,new T.MeshBasicMaterial({color:'#e1ece6'}),rollers.length)
  bands.frustumCulled=false
  scene.add(bands)
  flush()
  let last=0,travel=0,mood
  return ({t=0,running=false,lane=-1,scan=0,period='night',rejected=false})=>{
    if(period!==mood){
      mood=period
      const [above,below,brightness,daylight,sky,fog]=moods[period]||moods.night
      ambient.color.set(above);ambient.groundColor.set(below);ambient.intensity=brightness
      key.color.set(daylight);key.intensity=1.78
      windows.color.set(sky)
      scene.fog.color.set(fog)
    }
    const dt=Math.max(0,Math.min(.15,t-last))
    last=t
    if(running)travel+=dt
    rollers.forEach(([x,z,w],i)=>{
      const theta=travel*12+i*.822
      transform.position.set(x,.734+.064*cos(theta),z-.064*sin(theta))
      transform.rotation.set(-theta,0,0)
      transform.scale.set(w,.003,.015)
      transform.updateMatrix()
      bands.setMatrixAt(i,transform.matrix)
    })
    bands.instanceMatrix.needsUpdate=true
    optics.color.set(rejected?'#ff2733':scan>=1?'#70ffc5':scan>0?'#a5eaff':'#ff8a68')
    for(let i=0;i<3;i++){
      const selected=lane===i
      names[i](selected)
      rail[i].color.set(selected?'#ffed70':tints[i])
      arrows[i].visible=selected
      if(!selected)continue
      for(let j=0;j<6;j++){
        const s=j%2?1:-1
        transform.position.set((i-1)*2.25+s*.194,.7999,-1.502-(travel*1.126+Math.floor(j/2)*1.56)%4.68)
        transform.rotation.set(0,s*.931,0)
        transform.scale.set(.145,.0001,.495)
        transform.updateMatrix()
        arrows[i].setMatrixAt(j,transform.matrix)
      }
      arrows[i].instanceMatrix.needsUpdate=true
    }
    parts.forEach(({mat,x,j},i)=>{
      mat.elements[12]=x+(travel*.83+2.94*j)%20.58-10.29
      parcels.setMatrixAt(i,mat)
    })
    parcels.instanceMatrix.needsUpdate=true
  }
}
