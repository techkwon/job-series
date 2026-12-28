import * as T from './vendor/three.module.js'
import {makeProduct} from './sku.js'
import {codes,products} from './shift.js'
import {group,plane,decal,words,star,at} from './kit.js'
import {sculpt} from './minjae.js'

const {PI,sin,cos}=Math
const {smoothstep:ease}=T.MathUtils
const navy='#21344a',ink='#182a3c',iron='#3e596f',steel='#95aebe'
const cream='#fff2d2',mint='#35bfae',teal='#136465',orange='#e47b36',gold='#ffbd4b'
const cartons=['#c67b49','#efb165','#bc8459','#d99a5c','#d28742']

// 선반과 집기의 고정 부품은 모양과 재질에 따라 모아서 그린다.
function builder(parent){
  const batches=[[],[],[],[]],local=new T.Object3D(),base=new T.Matrix4()
  function origin(x=0,y=0,z=0,a=0){base.makeRotationY(a).setPosition(x,y,z)}
  function add(batch,color,x,y,z,w,h,d,rx=0,ry=0,rz=0){
    local.position.set(x,y,z)
    local.scale.set(w,h,d)
    local.rotation.set(rx,ry,rz)
    local.updateMatrix()
    batches[batch].push([base.clone().multiply(local.matrix),color])
  }
  function finish(){
    const cube=new T.BoxGeometry(),rod=new T.CylinderGeometry(1,1,1,8)
    const matte=new T.MeshLambertMaterial(),glow=new T.MeshBasicMaterial()
    const color=new T.Color()
    for(const [i,rows] of batches.entries()){
      if(!rows.length)continue
      const layer=new T.InstancedMesh(i===2?rod:cube,i===1?glow:matte,rows.length)
      layer.name=['작업장 구조물','통로등과 안전표시','난간과 배관','먼 선반과 천장'][i]
      rows.forEach(([m,c],j)=>{
        layer.setMatrixAt(j,m);layer.setColorAt(j,color.set(c))
      })
      layer.castShadow=layer.receiveShadow=i===0
      parent.add(layer)
    }
  }
  return {origin,finish,box:(...v)=>add(0,...v),lit:(...v)=>add(1,...v),far:(...v)=>add(3,...v),
    pipe:(c,x,y,z,r,h,rx=0,rz=0)=>add(2,c,x,y,z,r,h,r,rx,0,rz)}
}

function windows(scene,build){
  const {far,lit,box,pipe}=build
  const clock={value:0},night={value:1}
  const sky=new T.Mesh(new T.SphereGeometry(68,24,12),new T.ShaderMaterial({
    uniforms:{clock,night},
    side:T.BackSide,depthWrite:false,
    vertexShader:`
      varying vec3 dir;
      void main(){
        vec4 p=projectionMatrix*viewMatrix*vec4(cameraPosition+position,1.);
        dir=position;
        gl_Position=p.xyww;
      }`,
    fragmentShader:`
      varying vec3 dir;
      uniform float clock,night;
      float cloud(vec2 xy){
        return .43*sin(xy.x+.21*sin(xy.y))+.29*cos(2.9*xy.x+xy.y)+.17*sin(4.7*xy.y+1.3*xy.x);
      }
      void main(){
        vec3 d=normalize(dir);
        vec3 sky=mix(vec3(1.,.708,.392),vec3(1.,.394,.308),smoothstep(-.08,.19,d.y));
        sky=mix(sky,vec3(.148,.356,.652),smoothstep(.16,.49,d.y));
        float cloudMask=cloud(d.xy*vec2(4.7,18.)+vec2(.019*clock,0.));
        sky=mix(sky,vec3(1.,.798,.667),.41*smoothstep(.418,.553,cloudMask)*smoothstep(.06,.23,d.y));
        float sun=distance(d,normalize(vec3(.34,.116,-1.)));
        sky+=vec3(1.,.8,.43)*(.56*exp(-sun*9.)+2.*(1.-smoothstep(.032,.033,sun)));
        vec3 midnight=mix(vec3(.094,.087,.221),vec3(.004,.009,.05),smoothstep(-.14,.33,d.y));
        midnight+=vec3(.035,.043,.067)*smoothstep(.40,.57,cloudMask);
        vec2 starPoint=d.xy*94.;
        float speck=fract(sin(dot(floor(starPoint),vec2(53.41,329.07)))*1753.9);
        midnight+=vec3(.55,.69,1.)*step(.94,speck)*(1.-smoothstep(.02,.15,length(fract(starPoint)-.5)));
        float disk=distance(d,normalize(vec3(-.175,.079,-1.)));
        float cut=distance(d,normalize(vec3(-.161,.09,-1.)));
        midnight+=vec3(.81,.904,1.)*(.17*exp(-26.*disk)+(1.-smoothstep(.031,.033,disk))*smoothstep(.027,.028,cut));
        gl_FragColor=vec4(mix(sky,midnight,night),1.);
        #include <colorspace_fragment>
      }`
  }))
  sky.frustumCulled=false;sky.renderOrder=-1
  scene.add(sky)
  scene.fog=new T.Fog('#b8beda',16,45)
  const ambient=new T.HemisphereLight('#ffefd7','#b0c7dc',1.79)
  const key=at(scene,new T.DirectionalLight('#ffe0ae',1.85),-4.3,9,4.2)
  key.castShadow=true
  Object.assign(key.shadow.camera,{near:.1,far:27,left:-8,right:8,bottom:-9,top:9})
  key.shadow.mapSize.set(1024,1024)
  key.shadow.bias=-.00024;key.shadow.normalBias=.009
  scene.add(ambient)
  at(scene,new T.DirectionalLight('#a3dcff',1.02),5,5,-7)

  // 2층 높이의 창 너머 도심. 창틀과 건물은 한 평면에 인쇄하지 않는다.
  far('#8c89a0',0,-4.669,-21.839,51,9.438,5.129)
  for(let j=-16;j<=16;j++){
    const h=4.09+1.22*sin(j*2.77)+.79*cos(j*4.36)
    const z=-21.7+1.74*sin(j)
    far(j%2?'#8f6683':'#706782',1.41*j,h/2,z,1.32,h,1.22)
    far('#697491',1.41*j+.28,h+.24,z,.59,.53,.61)
    for(let n=0;n<3;n++)for(let k=0;k<5;k++){
      if((n*7+k+j*5)%3===0)continue
      lit('#ffcf7a',1.41*j-.44+.44*n,h-.4-k*.61,z+.623,.18,.22,.029)
    }
  }
  far('#517080',0,.68,-8.63,31,1.36,.28)
  far(navy,0,1.27,-8.391,30,.142,.296)
  for(let i=-10;i<=10;i++)far('#466575',i*1.42,5.69,-8.53,.104,8.36,.192)
  for(const y of [1.48,3.84,6.41,8.57])far(iron,0,y,-8.53,31,.116,.258)
  for(const x of [-9.84,-5.73,5.73,9.84])far(navy,x,5,-8.26,.212,10,.254)

  // 채광창과 트러스는 추적 카메라보다 뒤쪽 또는 위쪽에 둔다.
  for(const x of [-11,-6.72,0,6.72,11]){
    far(iron,x,10.413,-4.09,.193,.289,9.21)
    far(x?'#657c8f':'#607a84',x,10.643,-4.09,x===0?3.18:2.42,.19,9.18)
  }
  for(const z of [-8.07,-4.19,-.31]){
    far(navy,0,10.243,z,28,.242,.224)
    far(iron,0,9.396,z,28,.16,.14)
    for(let x=-13;x<13;x++)far(steel,x+.5,9.798,z,1.296,.058,.089,0,0,x%2?.668:-.668)
    for(const x of [-9,-4.82,0,4.82,9]){
      for(const s of [-1,1])pipe(steel,x+s*1.261,8.946,z,.018,.91)
      far(iron,x,8.438,z,3.079,.178,.435)
      lit('#fff3c4',x,8.325,z,2.97,.079,.382)
    }
  }
  for(const s of [-1,1]){
    far('#657c8f',s*12.89,4.945,0,.269,10.16,35)
    for(let j=-3;j<6;j++)far(navy,s*12.72,4.676,j*2.91,.212,9.358,.218)
    pipe(orange,s*11.91,8.44,0,.078,28,PI/2)
  }

  box(navy,0,2.235,-8.161,5.221,.935,.279)
  lit(mint,0,2.235,-8.006,5.193,.85,.083)
  const board=decal((g,w,h)=>{
    g.fillStyle='#19364e';g.fillRect(0,0,w,h)
    star(g,116,h*.5,66,gold)
    words(g,'별빛',299,h*.52,125,gold,246)
    words(g,'물류센터',712,h*.52,125,cream,508)
  },1024,173)
  plane(scene,board,0,2.235,-7.954,5.131,.798)
  let previous=''
  return (t,period)=>{
    clock.value=t
    if(previous===period)return
    previous=period
    const dark=period==='night'
    night.value=dark?1:0
    scene.fog.color.set(dark?'#414578':'#b8beda')
    ambient.color.set(dark?'#d5e4ff':'#ffefd7')
    ambient.intensity=dark?1.55:1.79
    key.color.set(dark?'#ffeaca':'#ffe0ae')
  }
}

function carton(put,x,y,z,w,h,d,variant){
  put(cartons[variant%cartons.length],x,y+h/2,z,w,h,d)
  put('#f6c78b',x,y+h*.897,z+d/2+.003,w*.14,h*.21,.009)
  put('#f8cc8d',x,y+h+.004,z,w*.14,.013,d)
  put('#fff1d8',x+w*.241,y+h*.481,z+d/2+.005,w*.257,h*.22,.012)
}
function outerShelves(build){
  const {origin,far,lit,pipe}=build
  for(const side of [-1,1]){
    for(let j=-1;j<3;j++){
      origin(8.96*side,0,j*4.6,-side*PI/2)
      for(let tier=0;tier<5;tier++){
        const y=.24+tier*1.209
        far(orange,0,y,0,4.52,.172,1.23)
        far(steel,0,y+.08,0,4.5,.043,1.195)
        for(let k=0;k<4;k++){
          const variant=(j+2)*7+tier*3+k+(side+1)*2
          carton(far,(k-1.5)*1.063,y+.103,.016,.946,.56+.121*(variant%4),.944,variant)
        }
      }
      for(const s of [-1,1])for(const v of [-1,1])far(navy,s*2.204,3.06,v*.564,.127,6.12,.149)
    }
    origin()
    for(let j=-3;j<=4;j++){
      pipe(steel,side*6.063,.508,j*2,.039,.993)
      pipe(ink,side*6.063,.076,j*2,.121,.141)
    }
    for(const y of [.58,.947])pipe(gold,side*6.063,y,1,.032,14,PI/2)
    for(const x of [6.25,7.91])lit('#ffd575',side*x,.004,1,.064,.006,14)
  }
}

function lightPools(scene){
  const m=new T.ShaderMaterial({
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`
      varying vec2 uvWorld;
      void main(){
        uvWorld=(modelMatrix*vec4(position,1.)).xz;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec2 uvWorld;
      float focus(vec2 p){return exp(-dot(p,p));}
      void main(){
        float x=uvWorld.x,z=uvWorld.y;
        vec2 pane=fract(vec2(x*.705+z*.235,z*.284)+.5)-.5;
        float light=1.-smoothstep(-7.,2.1,z);
        float grid=(1.-smoothstep(.432,.49,abs(pane.x)))*(1.-smoothstep(.407,.459,abs(pane.y)));
        float paneLight=light*(.045+.08*grid);
        float aisle=focus(vec2((abs(x)-3.)*1.36,(mod(z+2.3,4.6)-2.3)*.88));
        float glow=focus(vec2(x*.72,z*.123));
        gl_FragColor=vec4(vec3(.38,.62,.93)*paneLight+vec3(.97,.71,.356)*.16*aisle+vec3(.22,.66,.84)*.121*glow,(1.-smoothstep(5.1,6.916,abs(z+.42)))*(1.-smoothstep(3.27,3.98,abs(x))));
      }`
  })
  const reflection=plane(scene,m,0,.013,-.416,8,14.08)
  reflection.rotation.x=-PI/2
}

function pavement(build){
  const {box,far,lit,pipe}=build
  box('#7f949e',0,-.079,3,31,.148,29)
  for(let x=-5;x<=5;x++)far('#718893',x*2.332,-.0028,2,.019,.003,22)
  for(let z=-3;z<=5;z++)far('#718893',0,-.0028,z*2.3,26,.003,.022)
  box('#426b73',0,.001,2,2.562,.007,17)
  for(const side of [-1,1]){
    box('#c6ded1',side*1.19,.007,2,.049,.005,17)
    for(const z of [-4.6,0,4.6]){
      box('#567f82',side*2.984,.004,z-.208,1.756,.01,2.392)
      for(const s of [-1,1]){
        box('#e9ebd6',side*2.949,.014,z-.208+1.155*s,1.649,.008,.052)
      }
      box('#dfe8d9',side*2.129,.013,z-.208,.046,.008,2.307)
      for(const s of [-1,1]){
        const guard=z+s*1.618
        box('#234458',side*3.612,.004,guard,.526,.012,1.176)
        lit('#ffc361',side*3.364,.013,guard,.079,.009,1.176)
        for(let j=-1;j<=1;j++)box(gold,3.619*side,.015,guard+j*.296,.535,.009,.085,0,side*.485)
      }
    }
    for(let i=-3;i<=4;i++){
      box('#dde4c8',side*.173,.009,2.3*i+.58,.439,.007,.079,0,-side*.61)
    }
  }
  // 북쪽 레일은 카트의 작업 공간과 운반 로봇 통로를 분리한다.
  box('#315365',0,.006,-7.653,25,.016,1.409)
  for(const z of [-6.875,-8.35])lit('#ffe6af',0,.023,z,25,.014,.063)
  for(let i=-8;i<=8;i++){
    box('#d8b468',i*1.494,.021,-7.653,.512,.011,.063)
    pipe(ink,i*1.494,.071,-6.869,.114,.141)
    pipe(gold,i*1.494,.402,-6.869,.047,.797)
    pipe(navy,i*1.494,.249,-6.869,.05,.147)
  }
  for(const h of [.312,.746])pipe('#ffae45',0,h,-6.869,.044,24,0,PI/2)
}

// 라디오와 책은 외장의 단색 면만 묶고, 인쇄면과 다이얼은 원래 모델을 쓴다.
const solid=new T.MeshStandardMaterial({roughness:.78})
function displayModel(i){
  const root=makeProduct(i)
  const parts=root.children.filter(o=>o.geometry?.type==='BoxGeometry'&&!o.material.map)
  if(parts.length>1){
    const panels=new T.InstancedMesh(parts[0].geometry,solid,parts.length)
    panels.castShadow=panels.receiveShadow=true
    parts.forEach((part,j)=>{
      part.updateMatrix()
      panels.setMatrixAt(j,part.matrix)
      panels.setColorAt(j,part.material.color)
      root.remove(part)
    })
    root.add(panels)
  }
  return root
}
function slot(scene,build,i){
  const {box,origin}=build,side=i<3?-1:1,z=4.6-(i%3)*4.6
  const trim=i<3?teal:'#34568b'
  origin(4.778*side,0,z,-side*PI/2)
  // 하단 보관함과 집품대, 가드가 있는 세로대.
  for(const u of [-1,1]){
    for(const v of [-1,1]){
      box(iron,u*2.034,1.084,v*.741,.109,2.146,.114)
      box(navy,u*2.034,.055,v*.741,.191,.111,.19)
      box(gold,u*2.034,.222,v*.741,.166,.372,.17)
      box(ink,u*2.034,.298,v*.741,.168,.065,.172)
    }
    for(let j=0;j<7;j++)box(steel,u*2.034,.54+j*.222,.802,.026,.066,.008)
    box('#416180',u*2.034,1.51,0,.103,.072,1.525)
    box(iron,u*2.034,1.041,0,.066,.059,2.14,.791)
  }
  box('#38536b',0,.836,-.734,4.01,1.585,.136)
  for(const y of [.17,.925]){
    box('#658091',0,y,0,4.138,.146,1.661)
    box(orange,0,y,.834,4.181,.167,.108)
    box('#ffb46c',0,y+.072,.891,4.185,.023,.018)
  }
  for(let j=-1;j<=1;j++){
    const u=j*1.244
    box(trim,u,.489,.129,1.139,.479,1.157)
    box('#6da9a4',u,.719,.129,1.181,.066,1.219)
    box(ink,u,.626,.718,.276,.087,.032)
    box(cream,u,.452,.716,.424,.186,.019)
    for(let k=-3;k<=3;k++)box(navy,u+k*.041,.451,.73,k%3?.024:.013,.114,.011)
  }
  for(let j=-3;j<=3;j++){
    box(navy,j*.536,1.474,-.742,.038,.937,.062)
  }
  box(iron,0,1.932,-.742,4.14,.091,.089)
  for(let k=0;k<2;k++){
    carton(box,k?1.34:-1.34,1.003,-.388,.897,.597+.147*((i+k)%2),.538,i+k)
  }
  box('#dbe1d2',0,1.009,.446,1.317,.022,1.024)
  box('#b3c7b4',0,1.018,.916,1.32,.036,.086)
  // 경사 안내판의 기둥은 상품 뒤쪽에 둔다.
  const angle=-side*.28
  box(iron,-1.268*side,2.101,-.516,.092,.702,.096)
  box(iron,-1.268*side,2.242,.167,.079,.079,1.432)
  origin()
  const product=displayModel(i)
  product.position.set(side*4.11,1.02,z)
  product.scale.setScalar(1.25)
  product.rotation.y=-side*.73
  scene.add(product)
  const spare=product.clone()
  spare.position.set(side*4.889,1.003,z-.17)
  spare.scale.setScalar(1.04)
  spare.rotation.y=-side*.931
  scene.add(spare)

  const label=group(scene,side*3.784,2.27,z-1.096)
  label.rotation.set(-.585,angle,0,'YXZ')
  const material=decal(()=>{},768,182)
  const g=material.map.image.getContext('2d')
  const print=plane(label,material,0,0,.063,2.077,.495)
  print.renderOrder=3
  material.depthWrite=false
  material.alphaTest=.01
  const sign=new T.Mesh(new T.BoxGeometry(2.139,.569,.113),new T.MeshStandardMaterial({color:ink}))
  sign.material.transparent=true
  sign.material.depthWrite=false
  sign.renderOrder=2
  label.add(sign)
  const pad=new T.Mesh(new T.BoxGeometry(.091,.141,1.236),new T.MeshBasicMaterial({color:mint}))
  pad.position.set(side*3.837,.923,z)
  scene.add(pad)
  const lane=group(scene,side*2.841,.021,z-.293)
  const tiles=[[-.621,0,.057,2.011],[.621,0,.057,2.011],[0,-.964,1.28,.068],[0,.964,1.28,.068]]
  const lamp=new T.MeshBasicMaterial({color:gold,transparent:true,depthWrite:false})
  const frame=new T.InstancedMesh(new T.BoxGeometry(),lamp,tiles.length)
  tiles.forEach(([u,w,a,b],k)=>frame.setMatrixAt(k,new T.Matrix4().makeScale(a,.018,b).setPosition(u,0,w)))
  lane.add(frame)
  let last=-1,litNow=null
  return (focus,count,held,t,cartZ)=>{
    // 지나온 표지판은 카메라 쪽으로 다가올 때 시야에서 사라진다.
    const alpha=1-ease(z-cartZ,2.23,4.1)
    label.visible=alpha>0
    label.scale.setScalar(1+.32*ease(cartZ-z,1,9)+(focus?.055:0))
    sign.material.opacity=material.opacity=alpha
    product.visible=!held
    if(last!==count||litNow!==focus){
      last=count;litNow=focus
      g.fillStyle=focus?'#ffd168':'#fff7de'
      g.fillRect(0,0,768,182)
      g.fillStyle=focus?'#864409':trim;g.fillRect(0,0,307,182)
      words(g,codes[i],154,93,101,cream,274)
      words(g,products[i].name,count?483:537,92,102,navy,count?307:415)
      if(count){
        g.fillStyle=focus?'#a74c20':'#0a7567'
        g.beginPath();g.arc(699,91,54,0,2*PI);g.fill()
        words(g,String(count),699,94,82,cream,79)
      }
      material.map.needsUpdate=true
      sign.material.color.set(focus?gold:ink)
      pad.material.color.set(count?mint:iron)
    }
    lane.visible=focus
    if(focus){
      const light=.77+.21*cos(4.21*t)
      pad.material.color.set(gold).multiplyScalar(light*1.32)
      lamp.opacity=light
    }
  }
}

function carrier(scene){
  const base=group(scene)
  base.name='분리 통로의 이송 로봇'
  const parts=builder(base)
  const {box,pipe,lit}=parts
  box(ink,0,.138,0,.949,.151,.638)
  box('#eb9546',0,.236,0,.991,.156,.661)
  box('#ffbc53',0,.32,0,.827,.044,.573)
  for(const s of [-1,1]){
    box(ink,s*.452,.218,0,.118,.127,.688)
    lit('#9affe5',s*.475,.237,.35,.067,.049,.019)
    lit('#9affe5',s*.494,.237,0,.039,.051,.367)
    pipe(ink,s*.272,.091,0,.089,.637,PI/2)
    pipe(steel,s*.272,.091,.327,.046,.025,PI/2)
  }
  carton(box,0,.343,0,.627,.436,.488,1)
  box(iron,0,.223,.344,.356,.099,.028)
  lit('#86fada',0,.221,.366,.303,.034,.017)
  parts.finish()
  return t=>{
    base.position.set(8.842*sin(t*.354),0,-7.634)
  }
}

function crew(scene,side){
  const person=group(scene,side*7.064,0,0)
  person.name='다음 통로의 집품 작업자'
  const color=side>0?mint:'#e87939'
  const body=group(person)
  body.add(sculpt('안전모와 반사 조끼',({oval,shell})=>{
    const ball=(c,x,y,z,w,h,d)=>oval(c,x,y,z,w,h,d,0,10,6)
    shell(navy,[[.669,.177,.122],[.82,.172,.104]],13)
    shell(color,[[.775,.184,.126],[1.187,.205,.141],[1.252,.114,.079]],13)
    shell(cream,[[.891,.196,.135],[.952,.197,.135]],13)
    ball('#f7bd8d',0,1.403,0,.143,.191,.148)
    ball(ink,0,1.46,-.046,.162,.165,.149)
    ball(gold,0,1.557,0,.189,.139,.195)
    ball(gold,0,1.531,.093,.212,.029,.196)
    ball(ink,0,1.472,.195,.051,.037,.019)
    for(const s of [-1,1])ball(ink,s*.056,1.41,.132,.013,.019,.011)
  }))
  const limbs=[-1,1].map(s=>{
    const arm=group(body,s*.215,1.168,0)
    arm.add(sculpt('장갑과 소매',({oval})=>{
      oval(color,0,-.198,0,.068,.25,.071,0,8,6)
      oval(ink,0,-.431,.022,.068,.102,.072,0,8,6)
    }))
    const leg=group(person,s*.099,.744,0)
    leg.add(sculpt('작업 바지와 안전화',({oval})=>{
      oval(navy,0,-.316,0,.079,.379,.083,0,9,5)
      oval(ink,0,-.681,.045,.084,.062,.154,0,9,5)
    }))
    return {arm,leg,s}
  })
  return t=>{
    const phase=.273*t+side*1.54
    const travel=4.51*sin(phase)
    const step=sin(travel*5.43)*Math.min(1,Math.abs(cos(phase))*4)
    person.position.z=travel+.669
    person.rotation.y=PI*ease(-cos(phase),-.196,.196)
    body.position.y=.028*Math.abs(step)
    for(const {arm,leg,s} of limbs){
      arm.rotation.x=-.31*s*step
      leg.rotation.x=.386*s*step
    }
  }
}

export function makeFloor(scene){
  const build=builder(scene)
  const sky=windows(scene,build)
  pavement(build)
  lightPools(scene)
  outerShelves(build)
  const places=products.map((_,i)=>slot(scene,build,i))
  build.finish()
  const robot=carrier(scene)
  const left=crew(scene,-1),right=crew(scene,1)
  const glow=at(scene,new T.PointLight('#ffd58b',0,2.8,1.52))
  const stars=group(scene)
  const spark=new T.MeshBasicMaterial({color:'#fff4a2',side:T.DoubleSide})
  const shape=new T.Shape()
  for(let i=0;i<8;i++){
    const a=i*PI*.25,r=i%2?.24:1
    if(i)shape.lineTo(cos(a)*r,sin(a)*r)
    else shape.moveTo(1,0)
  }
  shape.closePath()
  const geom=new T.ShapeGeometry(shape)
  for(let i=0;i<3;i++)stars.add(new T.Mesh(geom,spark))
  stars.rotation.x=-.49
  return ({t,active,counts,held=-1,z:cartZ=6.5,period='night'})=>{
    sky(t,period)
    robot(t);left(t);right(t)
    places.forEach((show,i)=>show(i===active,counts[i]||0,i===held,t,cartZ))
    stars.visible=glow.visible=active>=0&&active<6&&held!==active
    if(!stars.visible)return
    const side=active<3?-1:1,z=4.6-active%3*4.6
    glow.position.set(side*3.625,1.907,z+.29)
    glow.intensity=1.059+.259*cos(t*4.21)
    stars.position.set(side*3.986,1.639,z)
    stars.children.forEach((star,i)=>{
      const a=2.46*t+i*2.094
      star.position.set(-side*(.137+.161*i),.11+.17*sin(a*.59),.506-.471*i)
      star.rotation.z=.13*sin(a)
      star.scale.setScalar(.088*(.53+.47*cos(a)))
    })
  }
}

