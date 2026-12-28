import * as T from './vendor/three.module.js'

const {PI,cos}=Math
const cream='#fff1cd',slate='#405365',ink='#23303f',tire='#1c2230'
const steel='#9faeba',silver='#d6dedb',teal='#287e7a',gold='#ffc050',orange='#e87832'
const times={
  night:{sky:'#222c54',fog:'#464773',ambient:'#d5dfff',ground:'#ab8da8',sun:'#ffd3a2',power:1.37,city:'#3d4664'},
  early:{sky:'#34476d',fog:'#756d93',ambient:'#cddbf6',ground:'#b0919f',sun:'#ffddba',power:1.5,city:'#525574'},
  dawn:{sky:'#94bdda',fog:'#ffc5aa',ambient:'#fff0dd',ground:'#a89ba4',sun:'#ffe4b4',power:1.75,city:'#897984'},
  dusk:{sky:'#ad7292',fog:'#fa9d79',ambient:'#ffe0d2',ground:'#ac8199',sun:'#ffc389',power:1.55,city:'#6e577e'}
}
function at(parent,node,x,y,z){
  node.position.set(x,y,z)
  parent.add(node)
  return node
}
function texture(w,h,draw){
  const c=document.createElement('canvas')
  c.width=w;c.height=h
  draw(c.getContext('2d'),w,h)
  const map=new T.CanvasTexture(c)
  map.colorSpace=T.SRGBColorSpace
  map.anisotropy=4
  return map
}
function plane(scene,map,x,y,z,w,h,flat=false,lit=false){
  const mat=lit?new T.MeshLambertMaterial({map}):new T.MeshBasicMaterial({map})
  const face=at(scene,new T.Mesh(new T.PlaneGeometry(w,h),mat),x,y,z)
  if(flat)face.rotation.x=-PI/2
  face.receiveShadow=lit
  return face
}
function lettering(g,line,x,y,size,color=cream,limit=470){
  g.fillStyle=color
  g.textAlign='center'
  g.textBaseline='middle'
  g.font='900 '+size+'px P, Pretendard, Apple SD Gothic Neo, sans-serif'
  g.fillText(line,x,y,limit)
}
function plaque(scene,line,x,y,z,w,h,bg=ink,fg=cream){
  const tex=texture(512,Math.round(512*h/w),(g,width,height)=>{
    g.fillStyle=bg;g.fillRect(0,0,width,height)
    g.strokeStyle=fg;g.lineWidth=4
    g.strokeRect(8,8,width-16,height-16)
    lettering(g,line,width/2,height*.519,Math.min(200,height*.72),fg)
  })
  return plane(scene,tex,x,y,z,w,h)
}

// 적재함 안쪽에서만 천장등 4개의 빛과 모서리 차폐를 계산한다.
function lightTrailer(material,bayLamp){
  material.onBeforeCompile=shader=>{
    shader.uniforms.bayLamp=bayLamp
    shader.vertexShader=shader.vertexShader
      .replace('#include <common>','#include <common>\nvarying vec3 vBay;')
      .replace('#include <begin_vertex>',`#include <begin_vertex>
        vec4 bayPoint=vec4(transformed,1.);
        #ifdef USE_INSTANCING
          bayPoint=instanceMatrix*bayPoint;
        #endif
        vBay=(modelMatrix*bayPoint).xyz;`)
    shader.fragmentShader=shader.fragmentShader
      .replace('#include <common>','#include <common>\nvarying vec3 vBay;\nuniform float bayLamp;')
      .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
        // 미분은 분기 밖에서 구한다.
        vec3 bayCross=cross(dFdx(vBay),dFdy(vBay));
        if(abs(vBay.x)<2.17&&vBay.y>.6&&vBay.y<3.35&&vBay.z>-5.56&&vBay.z<.02){
          vec3 bayN=bayCross/max(length(bayCross),1e-9);
          vec3 bayA=1.-abs(bayN);
          float bayIn=1.-smoothstep(-.35,.02,vBay.z);
          float bayAO=1.-.40*bayA.x*exp(-3.2*max(2.13-abs(vBay.x),0.));
          bayAO*=1.-.36*bayA.y*exp(-3.5*max(vBay.y-.62,0.));
          bayAO*=1.-.26*bayA.y*exp(-2.6*max(3.32-vBay.y,0.));
          bayAO*=1.-.34*bayA.z*exp(-2.1*max(vBay.z+5.47,0.));
          float baySum=0.;
          for(int i=0;i<4;i++){
            vec3 toLamp=vec3(clamp(vBay.x,-.7,.7),3.322,-1.142-1.41*float(i))-vBay;
            float r2=dot(toLamp,toLamp)+.12;
            baySum+=max(dot(bayN,toLamp),0.)*max(toLamp.y,0.)/(r2*r2);
          }
          diffuseColor.rgb*=mix(1.,bayAO,bayIn);
          totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.78,.48)
            *min(baySum,.6)*.62*bayLamp*bayIn;
        }`)
  }
  material.customProgramCacheKey=()=>'dock-trailer-v1'
}

// 아연도금 프레임과 적재대 등 고정 부품은 기하별로 묶어 그린다.
function pieces(scene){
  const base=new T.Matrix4(),local=new T.Object3D(),batches=new Map()
  function origin(x=0,y=0,z=0,yaw=0){
    base.makeRotationY(yaw).setPosition(x,y,z)
  }
  function put(kind,c,x,y,z,w,h,d,rx=0,ry=0,rz=0){
    local.position.set(x,y,z)
    local.rotation.set(rx,ry,rz)
    local.scale.set(w,h,d)
    local.updateMatrix()
    if(!batches.has(kind))batches.set(kind,[])
    batches.get(kind).push([new T.Matrix4().multiplyMatrices(base,local.matrix),new T.Color(c)])
  }
  function finish(bayLamp){
    const cube=new T.BoxGeometry(),can=new T.CylinderGeometry(1,1,1,12)
    const matte=new T.MeshLambertMaterial()
    lightTrailer(matte,bayLamp)
    for(const [kind,rows] of batches){
      const emitting=kind==='lamp'
      const mesh=new T.InstancedMesh(kind==='can'?can:cube,emitting?new T.MeshBasicMaterial():matte,rows.length)
      rows.forEach(([matrix,color],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,color)})
      mesh.castShadow=!emitting&&kind!=='roof'
      mesh.receiveShadow=!emitting
      mesh.name=emitting?'작업등과 반사띠':kind==='can'?'차축과 배관':'도크 구조물과 집기'
      scene.add(mesh)
    }
  }
  return {origin,finish,box:(...p)=>put('box',...p),lamp:(...p)=>put('lamp',...p),roof:(...p)=>put('roof',...p),
    can:(c,x,y,z,r,h,rx=0,rz=0)=>put('can',c,x,y,z,r,h,r,rx,0,rz)}
}

function patterns(){
  const stripe=texture(128,128,(g,w,h)=>{
    g.fillStyle='#27303a';g.fillRect(0,0,w,h)
    g.fillStyle='#ffba41'
    for(let j=-2;j<2;j++){
      const x=128*j
      g.beginPath();g.moveTo(x,0);g.lineTo(x+64,0);g.lineTo(x+192,h);g.lineTo(x+128,h);g.fill()
    }
  })
  stripe.wrapS=stripe.wrapT=T.RepeatWrapping
  stripe.repeat.set(1,2.75)
  const cloth=texture(512,512,(g,w,h)=>{
    g.fillStyle='#325258';g.fillRect(0,0,w,h)
    for(let j=0;j<128;j++){
      g.fillStyle=j%7?'#426466':'#486969';g.fillRect(4*j,0,1,h)
    }
    g.fillStyle='#253e45';g.fillRect(0,0,6,h)
    g.fillStyle='#73908a';g.fillRect(6,0,3,h)
    for(const y of [22,468]){
      g.fillStyle='#bed9bc'
      for(let j=0;j<8;j++)g.fillRect(64*j+19,y,28,6)
    }
    for(const y of [75,437])for(let j=0;j<3;j++){
      const x=197+30*j
      g.beginPath();g.moveTo(x-16,y-25);g.lineTo(x,y-25);g.lineTo(x+19,y)
      g.lineTo(x,y+25);g.lineTo(x-16,y+25);g.lineTo(x+3,y)
      g.fillStyle='#a2d7b9';g.fill()
    }
  })
  cloth.wrapS=T.RepeatWrapping
  cloth.repeat.set(5,1)
  const shade=texture(192,192,(g,w,h)=>{
    const grad=g.createRadialGradient(96,96,0,96,96,96)
    grad.addColorStop(0,'#20162adb');grad.addColorStop(.62,'#231d3466');grad.addColorStop(1,'#231d3400')
    g.fillStyle=grad;g.fillRect(0,0,w,h)
  })
  return {stripe,cloth,shade}
}

function mainTruck(scene,parts,tex){
  const {box,can,lamp}=parts
  // 적재함의 안쪽은 x=±2.12, 천장은 y=3.32, 첫 줄 상자는 z=-1.2까지 비운다.
  box(tire,0,.341,-2.78,4.53,.441,5.56)
  box(slate,0,.566,-2.763,4.52,.099,5.64)
  box('#765944',0,.6,-2.79,4.321,.02,5.63)
  for(let i=-8;i<=8;i++){
    box(['#be885f','#ad7650','#c28e60'][Math.abs(i)%3],i*.251,.606,-2.809,.248,.028,5.535)
  }
  box(steel,0,.584,.031,4.47,.072,.131)
  box('#59657a',0,1.967,-5.563,4.37,2.697,.113)
  for(let i=-8;i<=8;i++)box('#708094',i*.245,1.972,-5.474,.061,2.58,.061)
  for(const y of [1.083,2.716]){
    box(slate,0,y,-5.421,4.25,.18,.052)
    box(steel,0,y+.063,-5.384,4.22,.015,.024)
    for(let i=-8;i<=8;i++)box(ink,i*.232,y,-5.38,.123,.047,.021)
  }
  box('#647588',0,3.412,-2.784,4.564,.129,5.61)
  for(let j=0;j<8;j++){
    const z=-.437-j*.705
    box(slate,0,3.335,z,4.37,.03,.064)
    if(j%2===1)lamp('#ffe4ab',0,3.322,z,1.4,.024,.087)
  }
  for(const s of [-1,1]){
    box('#99a8ae',s*2.204,1.974,-2.806,.119,2.71,5.57)
    for(let j=0;j<15;j++)box('#c8cecb',s*2.139,1.975,-.239-j*.364,.036,2.621,.063)
    for(const y of [.764,1.453,2.512,3.225])box(slate,s*2.145,y,-2.84,.039,.086,5.346)
    box(ink,s*2.208,1.985,-.005,.191,2.756,.161)
    box(silver,s*2.246,1.985,.076,.096,2.748,.067)
    box('#56667a',s*2.159,1.97,.077,.069,2.742,.033)
    box(teal,s*2.312,1.997,-.122,.064,2.624,.343)
    for(const y of [.872,1.768,2.515,3.143]){
      box(steel,s*2.254,y,.124,.172,.14,.052)
      can(silver,s*2.313,y,.148,.039,.19)
      for(const dy of [-.038,.038])can(ink,s*2.198,y+dy,.154,.013,.019,PI/2)
    }
    for(const y of [1.32,2.9]){
      const tape=plane(scene,tex.stripe,s*2.23,y,.118,.108,.365)
      tape.name='적재함 모서리 주의'
    }
    box(ink,s*1.837,.316,.114,.597,.251,.132)
    for(let j=0;j<3;j++){
      const x=s*(1.67+j*.17)
      can(j===0?'#f1b34c':'#c0433c',x,.326,.181,.073,.028,PI/2)
      lamp(j===0?'#ffd983':'#ff6454',x,.34,.197,.091,.022,.011)
    }
    box('#2a3848',s*2.095,.218,.091,.215,.298,.174)
    box('#e3a13a',s*2.115,.218,.184,.101,.158,.017)
    // 화물 고정띠는 안쪽 벽에 걸어 앞줄을 비운다.
    for(let j=0;j<3;j++){
      const z=-1.94-j*1.332
      can('#696676',s*2.086,.709,z,.033,.175,PI/2)
      box('#937248',s*2.099,1.653,z,.026,1.77,.062)
      box(silver,s*2.073,1.45,z,.033,.142,.095)
    }
    for(const z of [-.808,-2.84,-4.8]){
      can(tire,2.113*s,.299,z,.296,.349,0,PI/2)
      can(slate,2.315*s,.299,z,.188,.06,0,PI/2)
    }
    box('#d3dadd',s*1.978,.488,.121,.566,.057,.033)
  }
  box('#cad3cf',0,3.457,.005,4.634,.232,.238)
  box(ink,0,3.47,.135,4.55,.156,.03)
  for(const s of [-1,1]){
    for(let j=0;j<3;j++)lamp('#ffdf9b',s*(1.035+j*.399),3.474,.158,.269,.05,.019)
    lamp('#f7664c',s*2.149,3.474,.158,.152,.068,.019)
    box(ink,s*1.42,3.333,.07,.873,.091,.134)
    lamp('#ffedc4',s*1.42,3.325,.142,.759,.053,.029)
  }
  box(ink,0,3.519,.186,1.639,.39,.058)
  box(teal,0,3.519,.215,1.583,.354,.018)
  const text=texture(768,148,()=>{})
  plane(scene,text,0,3.519,.234,1.55,.343)
  const ctx=text.image.getContext('2d')
  let prevMode,prevCount
  return (mode,progress)=>{
    const count=Math.round(T.MathUtils.clamp(progress,0,1)*12)
    if(prevMode===mode&&prevCount===count)return
    prevMode=mode;prevCount=count
    ctx.fillStyle='#123b46';ctx.fillRect(0,0,768,148)
    lettering(ctx,'03',105,74,116,'#ffe7ad')
    ctx.fillStyle='#60949b';ctx.fillRect(204,18,5,112)
    lettering(ctx,mode==='load'?'상차':'하차',464,58,91,cream)
    for(let j=0;j<12;j++){
      ctx.fillStyle=j<count?'#ffcc68':'#58767a'
      ctx.fillRect(244+42*j,111,34,16)
    }
    text.needsUpdate=true
  }
}

// 중앙은 고무 벨트, 양 끝은 회전축이 보이는 강철 롤러다.
function conveyor(scene,parts,tex){
  const {box,can,lamp}=parts
  const z=1.55
  box(ink,0,.406,z,13.4,.201,1.202)
  box('#152f35',0,.565,z,6.64,.104,1.24)
  const belt=plane(scene,tex.cloth,0,.62,z,6.63,1.24,true,true)
  belt.name='주 컨베이어'
  const rollerMap=texture(96,128,(g,w,h)=>{
    const grad=g.createLinearGradient(0,0,w,0)
    for(const [f,c] of [[0,'#586575'],[.21,'#c4cfd0'],[.31,'#8b98a0'],[.62,'#d7dede'],[1,'#586575']])grad.addColorStop(f,c)
    g.fillStyle=grad;g.fillRect(0,0,w,h)
    for(const y of [9,114]){
      g.fillStyle='#6b7f8e';g.fillRect(0,y,w,5)
      g.fillStyle='#fce8b0';g.fillRect(0,y,w,1)
    }
  })
  const rotateRollers=addRollers()
  function addRollers(){
    const geom=new T.CylinderGeometry(.077,.077,1.215,14,1,false)
    geom.rotateX(PI/2)
    const mesh=new T.InstancedMesh(geom,new T.MeshLambertMaterial({map:rollerMap}),42)
    const mat=new T.Matrix4()
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    function turn(angle){
      mat.makeRotationZ(angle)
      for(let j=0;j<42;j++){
        const x=(j<21?-1:1)*(3.402+(j%21)*.161)
        mesh.setMatrixAt(j,mat.setPosition(x,.543,z))
      }
      mesh.instanceMatrix.needsUpdate=true
    }
    turn(0)
    mesh.receiveShadow=true
    mesh.name='회전 롤러'
    scene.add(mesh)
    return turn
  }
  for(const s of [-1,1]){
    box(slate,0,.425,z+.631*s,13.47,.269,.086)
    box('#819297',0,.547,z+.641*s,13.54,.113,.072)
    box(gold,0,.601,z+.639*s,13.54,.032,.072)
    if(s>0)box('#c9964e',0,.366,z+.68*s,13.54,.034,.019)
    for(let j=-6;j<=6;j++){
      box(ink,j,.276,z+.467*s,.125,.444,.136)
      box(silver,j,.055,z+.467*s,.211,.079,.219)
      if(s<0)continue
      box(steel,j,.448,z+.684*s,.182,.128,.031)
      for(const dx of [-.056,.056])can(ink,j+dx,.446,z+.699*s,.017,.022,PI/2)
    }
    for(let j=0;j<21;j++){
      const x=s*(3.402+j*.161)
      can('#405761',x,.542,z+.679,.047,.015,PI/2)
      can(silver,x,.542,z+.696,.022,.027,PI/2)
    }
    box('#e2a03a',s*1.586,.455,2.247,1.021,.119,.041)
    for(let j=0;j<7;j++)box(ink,s*(1.17+j*.137),.454,2.272,.059,.115,.01,0,0,-.45)
  }
  // 긴급 정지 버튼과 조작 표시기. 벨트 면보다 아래에 붙인다.
  box(ink,0,.354,2.285,1.733,.393,.154)
  box('#5a747a',0,.38,2.365,1.642,.318,.029)
  box(tire,-.064,.388,2.394,.893,.275,.038)
  for(const s of [-1,1])for(const dy of [-.094,.094])can(silver,s*.76,.38+dy,2.393,.018,.018,PI/2)
  can('#ffc246',.602,.382,2.414,.108,.057,PI/2)
  can('#d83731',.602,.382,2.47,.075,.081,PI/2)
  can('#ffc785',-.607,.38,2.41,.037,.066,PI/2)
  const state=texture(512,144,()=>{})
  const ctx=state.image.getContext('2d')
  plane(scene,state,-.064,.386,2.419,.821,.229)
  // 스캐너는 앞쪽 별도 거치대에 둔다.
  box(ink,-2.693,.362,2.373,.587,.166,.379)
  box(slate,-2.693,.454,2.412,.551,.071,.336)
  box('#252c39',-2.684,.532,2.492,.126,.11,.368,0,-.29)
  box('#ec9436',-2.646,.559,2.498,.054,.074,.143,0,-.29)
  box('#26394c',-2.724,.609,2.36,.315,.163,.235,0,-.29)
  box('#5d7085',-2.722,.684,2.36,.287,.041,.193,0,-.29)
  box('#10333a',-2.722,.712,2.36,.222,.016,.142,0,-.29)
  lamp('#83f6bd',-2.722,.725,2.36,.184,.011,.105,0,-.29)
  for(let i=-1;i<=1;i++)box('#4d5c62',-2.724+.044*i,.737,2.369+.014*i,.017,.011,.077,0,-.29)
  lamp('#ffbe55',-2.613,.608,2.503,.03,.062,.02)
  const cable=new T.CatmullRomCurve3([
    [-2.739,.552,2.631],[-2.649,.49,2.714],[-2.449,.354,2.661],[-2.352,.28,2.537],
    [-2.333,.262,2.412],[-2.408,.329,2.344],[-2.495,.35,2.384]
  ].map(p=>new T.Vector3(...p)))
  const wire=at(scene,new T.Mesh(new T.TubeGeometry(cable,22,.014,7),new T.MeshLambertMaterial({color:tire})),0,0,0)
  wire.name='바코드 스캐너 연결선'
  const beacons=[]
  const lampPaint=new T.MeshBasicMaterial({color:0xfcc561})
  const bulb=new T.CylinderGeometry(.073,.079,.156,16)
  const glow=texture(128,128,(g,w,h)=>{
    const fill=g.createRadialGradient(64,64,1,64,64,64)
    fill.addColorStop(0,'#ffffdd');fill.addColorStop(.29,'#ffffeb90');fill.addColorStop(1,'#ffffff00')
    g.fillStyle=fill;g.fillRect(0,0,w,h)
  })
  const halo=new T.SpriteMaterial({map:glow,transparent:true,blending:T.AdditiveBlending,depthWrite:false})
  for(const side of [-1,1]){
    const x=side<0?-3.694:6.19
    can(ink,x,.66,.782,.102,1.31)
    can(silver,x,1.324,.782,.123,.049)
    can(ink,x,1.529,.782,.081,.039)
    const m=at(scene,new T.Mesh(bulb,lampPaint),x,1.431,.782)
    m.name='상태 경광등'
    const sprite=at(scene,new T.Sprite(halo),x,1.43,.867)
    beacons.push(sprite)
    for(const y of [.198,.378,.558,.738,.918,1.098])can(gold,x,y,.782,.106,.073)
  }
  let prev,last,travel=0
  return (t,running)=>{
    const dt=last===undefined?0:Math.max(0,Math.min(.1,t-last))
    last=t
    if(running&&dt){
      travel+=dt*1.61
      tex.cloth.offset.x=-(travel/1.326)%1
      rotateRollers(-(travel/.077)%(2*PI))
    }
    if(prev!==running){
      prev=running
      const color=running?'#62fac0':'#ffbd56'
      lampPaint.color.set(color);halo.color.set(color)
      ctx.fillStyle='#101c25';ctx.fillRect(0,0,512,144)
      if(running){
        ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(55,35);ctx.lineTo(111,72);ctx.lineTo(55,109);ctx.fill()
      }else{
        ctx.fillStyle=color;ctx.fillRect(47,39,22,65);ctx.fillRect(88,39,22,65)
      }
      lettering(ctx,running?'가동':'정지',299,74,109,color)
      state.needsUpdate=true
    }
    const pulse=running?.65+.18*cos(t*4):.56
    halo.opacity=pulse
    for(const sprite of beacons)sprite.scale.setScalar(.38+.19*pulse)
  }
}

function rack(parts,x,z,width){
  const {box}=parts
  for(let j=0;j<4;j++){
    const y=.196+j*1.082
    box('#879296',x,y,z,width,.067,1.006)
    for(const s of [-1,1]){
      box('#c9683a',x,y,z+s*.463,width+.094,.142,.111)
      for(const k of [-1,1])box('#395464',x+k*width*.5,2.112,z+s*.466,.103,4.224,.128)
    }
    const n=j%2?3:4,w=(width-.24)/n
    for(let i=0;i<n;i++){
      const u=x+(i-(n-1)*.5)*w,h=.406+.113*((i+3*j)%4)
      const c=['#b37948','#c4955e','#d9a16b','#d1a064'][(i+j)%4]
      box(c,u,y+.066+h*.5,z,w-.056,h,.747)
      box('#edd19d',u,y+.07+h,z,.124,.012,.746)
      box('#e0c18c',u,y+.066+h*.5,z+.377,.118,h,.009)
      box(cream,u+w*.193,y+.114+h*.502,z+.39,w*.259,.164,.016)
      box('#494957',u+w*.193,y+.11+h*.502,z+.408,w*.205,.041,.009)
    }
  }
}

function lift(parts){
  const {box,can,lamp,origin}=parts
  origin(-4.794,0,-2.318,.59)
  // 정차한 지게차의 포크는 바닥에 내려 둔다.
  box(tire,0,.206,0,1.155,.312,1.672)
  box('#ed9732',0,.548,-.174,1.181,.602,1.694)
  box('#ffc34c',0,.781,-.764,1.154,.309,.562)
  box(ink,0,.721,-.854,1.106,.087,.469)
  box('#ffbd42',0,.8,.49,1.168,.169,.461)
  box(tire,0,.97,-.147,.572,.152,.564)
  box(tire,0,1.176,-.356,.559,.518,.122,-.181)
  can(ink,0,1.092,.192,.041,.418,-.36)
  can(ink,0,1.313,.118,.177,.039,-.36)
  box(gold,0,2.195,-.119,1.271,.114,1.476)
  box(ink,0,2.128,-.101,1.178,.044,1.374)
  can(ink,.369,2.282,-.578,.101,.064)
  lamp('#ffb340',.369,2.373,-.578,.137,.166,.136)
  for(const s of [-1,1]){
    for(const z of [.568,-.554]){
      can(tire,s*.569,.334,z,.316,.218,0,PI/2)
      can('#576271',s*.693,.334,z,.194,.046,0,PI/2)
      can('#e59839',s*.727,.334,z,.137,.04,0,PI/2)
      can(ink,s*.758,.334,z,.044,.023,0,PI/2)
    }
    for(const z of [.511,-.631])box(ink,s*.543,1.445,z,.071,1.498,.079)
    box(ink,s*.451,1.218,.828,.121,2.217,.139)
    can(steel,s*.346,1.126,.812,.036,1.763)
    box('#48505b',s*.318,.445,.944,.147,.754,.123)
    box(slate,s*.318,.061,1.442,.153,.074,1.103)
    lamp('#ffdb98',s*.473,2.056,.622,.21,.092,.069)
    box('#ffc05c',s*.63,.607,-.138,.039,.196,.349)
  }
  for(const y of [.218,.762,2.25])box(ink,0,y,.875,1.002,.139,.092)
  origin()
}

function warehouse(scene,parts,tex){
  const {box,lamp,can,roof}=parts
  box('#717785',0,-.095,1,44,.19,25)
  const mat=texture(480,166,(g,w,h)=>{
    g.fillStyle='#344c58';g.fillRect(0,0,w,h)
    g.fillStyle='#243845'
    for(let x=8;x<w;x+=10)g.fillRect(x,7,4,h-14)
    g.strokeStyle='#7f9291';g.lineWidth=3;g.strokeRect(4,4,w-8,h-8)
    for(const x of [w*.40,w*.60]){
      g.fillStyle='#90a59e'
      g.beginPath();g.roundRect(x-19,36,38,60,[18,18,7,7]);g.fill()
      g.beginPath();g.roundRect(x-17,103,34,25,[5,5,10,10]);g.fill()
    }
    for(const x of [17,w-24]){
      g.fillStyle='#ecbd6d'
      for(let y=13;y<h-15;y+=21)g.fillRect(x,y,7,14)
    }
  })
  plane(scene,mat,0,.009,3.26,2.703,.94,true,true)
  for(let i=-5;i<=5;i++){
    box('#646a75',i*2.41,.001,0,.013,.002,15)
    box('#626c78',0,.001,i*2.44,30,.002,.018)
  }
  for(const s of [-1,1]){
    for(const x of [2.446,3.394])box('#eeb156',s*x,.005,-.871,.041,.01,3.252)
    for(let i=0;i<6;i++)box(cream,s*3.096,.006,-.52*i,.361,.011,.052)
    box(gold,s*3.949,.004,2.525,2.819,.008,.082)
    box(gold,s*3.353,.006,-1.362,1.799,.009,.083)
    box('#334a61',s*2.604,2.36,-1.172,.399,4.72,.441)
    box('#547386',s*2.604,2.349,-.924,.321,4.68,.084)
    box('#374c5d',s*2.604,2.389,-.873,.197,4.67,.051)
    box(ink,s*2.615,.731,-.833,.414,1.41,.277)
    plane(scene,tex.stripe,s*2.615,.753,-.687,.344,1.229)
    box(cream,s*2.604,2.752,-.826,.093,1.463,.072)
    lamp('#ffe89b',s*2.604,2.752,-.775,.058,1.371,.037)
    box(slate,s*5.821,2.386,-2.953,.295,4.791,.382)
    box('#516979',s*5.318,4.317,-1.546,5.624,.287,.521)
    for(let i=0;i<13;i++)box('#869392',s*5.392,3.606+.071*i,-2.478,5.152,.064,.068)
    can(orange,s*4.622,3.573,-2.274,.052,4.078,0,PI/2)
    for(const x of [3.59,4.937]){
      box(ink,s*x,3.262,-2.106,1.03,.113,.224)
      lamp('#ffe5af',s*x,3.226,-1.968,.864,.057,.055)
    }
    const id=s<0?'02':'04'
    const sx=s<0?-4.252:4.536,sz=s<0?-3.206:-1.892
    box(ink,sx,2.852,sz,1.424,.543,.136)
    plaque(scene,'도크  '+id,sx,2.852,sz+.09,1.317,.453,s<0?'#405368':'#28736e')
    box('#546675',s*7.748,1.951,-7.415,.298,3.902,.398)
    for(let i=0;i<4;i++){
      const x=s*(2.114+i*1.936)
      box(ink,x,.723,-9.426,.104,1.446,.103)
      box(steel,x,1.139,-9.415,1.94,.038,.039)
      lamp('#ffe68d',x,1.456,-9.426,.112,.093,.122)
    }
  }
  // 다음 도크로 이어지는 외부 난간과 바닥 유도선
  for(let i=0;i<9;i++){
    box('#e5bb75',-5.7,.013,-.67-i*.76,.111,.007,.44)
    const u=-7.71+i*.62
    if(i%2===0)box('#5a6966',u,.49,-5.732,.078,.976,.079)
  }
  for(const y of [.49,.951])box('#ebaa47',-5.236,y,-5.732,5.011,.06,.068)
  lift(parts)
  rack(parts,4.925,-2.451,2.514)
  rack(parts,-7.652,-.613,2.753)
  for(let j=0;j<2;j++){
    const x=3.598+j*.893
    for(const side of [-1,1])box('#805438',x+side*.269,.074,-.463,.105,.148,.873)
    for(let k=0;k<5;k++)box('#c79561',x,.165,-.783+k*.164,.813,.067,.14)
    for(let i=0;i<j+1;i++){
      const y=.398+i*.404
      box('#2f777f',x,y,-.433,.762,.381,.65)
      box('#65c0bd',x,y+.166,-.433,.785,.075,.682)
      box(ink,x,y+.075,-.095,.214,.061,.023)
      box(cream,x-.203,y-.064,-.097,.191,.105,.016)
    }
  }
  const shadow=new T.MeshBasicMaterial({map:tex.shade,transparent:true,depthWrite:false})
  const contact=(x,z,w,d)=>{
    const m=at(scene,new T.Mesh(new T.PlaneGeometry(w,d),shadow),x,.014,z)
    m.rotation.x=-PI/2
  }
  contact(0,-1.151,6.2,4.182)
  contact(-4.559,-2.393,3.626,3.314)
  contact(4.16,-.665,3.381,2.329)
  contact(0,1.55,18.4,2.15)
  // 천장 아래 트러스와 케이블 덕트, 도크 상단의 센터 표지
  for(const s of [-1,1]){
    for(const x of [2.66,5.84]){
      box(ink,x*s,4.232,-1.174,.247,2.332,.354)
      box('#708299',x*s,4.277,-.991,.118,2.262,.044)
    }
    for(let i=0;i<4;i++){
      box(slate,(.338+i*.654)*s,4.06,-1.151,.084,.811,.103,0,0,(i%2?1:-1)*s*.899)
    }
    roof(slate,s*2.844,5.233,-.11,.14,.249,9.213)
    roof('#e69c5c',s*2.727,5.083,-.11,.087,.09,9.321)
    box('#576d81',s*1.736,4.529,-.982,.048,.768,.046)
    box(ink,s*1.736,4.178,-.992,1.183,.116,.35)
    lamp('#fff1bd',s*1.736,4.109,-.954,1.118,.067,.327)
  }
  box('#3d5060',0,3.813,-1.18,10.327,.152,.272)
  box('#9caeb6',0,3.758,-1.038,10.288,.032,.022)
  box(ink,0,4.362,-1.196,13.888,.195,.212)
  for(let j=-5;j<=5;j++){
    roof('#394c60',0,5.421,.753*j,16,.096,.737)
    roof('#56677b',0,5.323,.753*j,16,.122,.113)
  }
  box(ink,0,4.679,-.908,2.805,.676,.121)
  const sign=plaque(scene,'별빛 물류센터',0,4.683,-.771,2.696,.563,'#245866')
  // 외부 야적장 너머의 옥상과 불 켜진 창
  let seed=2817
  const random=()=>((seed=seed*16807%2147483647)/2147483647)
  for(let i=-11;i<=11;i++){
    const x=i*2.412,h=.91+random()*2.36,z=-14.5-random()*4
    const c=['#47556e','#344458','#566481','#576a79'][i&3]
    box(c,x,h*.5-.817,z,2.25,h+1.734,2.4)
    box(c,x+.382,h+.213,z,.82,.408,.937)
    for(let j=0;j<5;j++)for(let k=0;k<5;k++){
      if(random()<.48)continue
      lamp(j%3?'#ffc786':'#fae7c6',x+(j-2)*.364,h-.294-k*.441,z+1.208,.212,.17,.016)
    }
  }
  return sign
}

export function makeDock(scene){
  const parts=pieces(scene),maps=patterns()
  const board=mainTruck(scene,parts,maps)
  const belt=conveyor(scene,parts,maps)
  const sign=warehouse(scene,parts,maps)
  const bayLamp={value:1}
  parts.finish(bayLamp)
  scene.background=new T.Color()
  scene.fog=new T.Fog('#504964',10,34)
  const horizon=texture(1024,368,()=>{})
  const sky=plane(scene,horizon,0,5.3,-23,55,18)
  sky.material.fog=false
  function paintSky(mood,period){
    const g=horizon.image.getContext('2d')
    const grad=g.createLinearGradient(0,0,0,302)
    grad.addColorStop(0,mood.sky)
    grad.addColorStop(.64,mood.sky)
    grad.addColorStop(1,mood.fog)
    g.fillStyle=grad;g.fillRect(0,0,1024,368)
    if(period==='night'){
      for(let i=0;i<320;i++){
        const x=i*3571%1024,y=(i*59+i*i*3)%220
        g.fillStyle=i%2?'#bdcce8':'#fff3cb'
        g.fillRect(x,y,i%3===0?1.8:1.1,1.2)
      }
    }
    g.fillStyle=mood.city
    g.beginPath();g.moveTo(0,368)
    for(let i=0;i<=64;i++)g.lineTo(i*16,217+26*Math.sin(i*.614)+9*Math.sin(i*.872))
    g.lineTo(1024,368);g.fill()
    horizon.needsUpdate=true
  }
  const ambient=at(scene,new T.HemisphereLight(0xffffff,0xffffff,1.5),0,4,0)
  const key=at(scene,new T.DirectionalLight(0xffdfa9,1.7),-3.1,6.8,4.1)
  key.castShadow=true
  key.shadow.mapSize.set(1024,1024)
  Object.assign(key.shadow.camera,{left:-6,right:6,bottom:-4,top:5,near:.15,far:21})
  key.shadow.normalBias=.009
  key.shadow.bias=-.00036
  const ceiling=at(scene,new T.PointLight('#ffe4bb',3.9,6.4,1.8),.12,3.912,1.914)
  const fill=at(scene,new T.DirectionalLight('#d8e9ff',.78),4.56,2.875,4.281)
  const rim=at(scene,new T.DirectionalLight('#97d4ff',.76),-2.152,3.13,-3.834)
  let previous
  function update({t=0,mode='unload',running=false,progress=0,period='night',checking=false}={}){
    if(previous!==period){
      previous=period
      const mood=times[period]||times.night
      scene.background.set(mood.sky)
      paintSky(mood,period)
      scene.fog.color.set(mood.fog)
      ambient.color.set(mood.ambient)
      ambient.groundColor.set(mood.ground)
      key.color.set(mood.sun)
      key.intensity=mood.power
      bayLamp.value=period==='night'?1:period==='dusk'?.8:.5
    }
    // 기존 조명을 집결지 쪽으로 옮겨 얼굴과 작업복의 윤곽을 살린다.
    ceiling.position.set(checking?11.5:.12,checking?2.8:3.912,1.914)
    ceiling.intensity=checking?2.6:period==='night'?5.89:3.86
    fill.intensity=checking?1.06:period==='dawn'?.83:.73
    rim.color.set(checking?'#ffc476':'#97d4ff')
    rim.intensity=checking?2.63:period==='night'?1.035:.79
    board(mode,progress)
    belt(t,running)
  }
  update()
  return Object.assign(update,{sign})
}

