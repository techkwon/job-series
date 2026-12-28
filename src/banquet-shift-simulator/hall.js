import * as T from './vendor/three.module.js'
import {sculpt} from './minjae.js'
import {at,group,plane,mesh} from './kit.js'

const {PI,sin,cos}=Math,turn=2*PI
const vec=(x,y,z)=>new T.Vector3(x,y,z)
const gold='#c18e47',honey='#f4c77d',cream='#fff1d9',jade='#276057',rose='#d96766'
const satin=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,specular:'#49372b',shininess:36})
const shine=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,specular:'#9d9a86',shininess:67})
const pressed=satin.clone()
pressed.specular.set('#2e2620')
pressed.shininess=18
pressed.onBeforeCompile=shader=>{
  shader.vertexShader=shader.vertexShader
    .replace('#include <common>','#include <common>\nvarying vec3 vCloth;')
    .replace('#include <begin_vertex>','#include <begin_vertex>\nvCloth=position;')
  shader.fragmentShader=shader.fragmentShader
    .replace('#include <common>','#include <common>\nvarying vec3 vCloth;')
    .replace('#include <color_fragment>',`#include <color_fragment>
      float clothTop=smoothstep(.758,.769,vCloth.y)*(1.-smoothstep(.775,.79,vCloth.y));
      vec2 clothThread=vCloth.xz*118.;
      vec2 clothPixel=fwidth(clothThread);
      float clothWeave=cos(clothThread.x*6.2832)*cos(clothThread.y*6.2832);
      clothWeave*=1.-smoothstep(.18,.42,max(clothPixel.x,clothPixel.y));
      diffuseColor.rgb*=1.-clothTop*(.07-.022*clothWeave);`)
    .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
      vec2 foldWidth=max(vec2(.007),fwidth(vCloth.xz)*1.3);
      vec2 foldAt=vCloth.xz/foldWidth;
      vec2 foldSlope=foldAt*exp(-foldAt*foldAt)*.2*(vec2(.007)/foldWidth);
      normal=normalize(normal+(viewMatrix*vec4(foldSlope.x,0.,foldSlope.y,0.)).xyz*clothTop);`)
}
pressed.customProgramCacheKey=()=>'wedding-pressed-linen-1'
function ink(a,b,f){
  return new T.Color(a).lerp(new T.Color(b),f)
}
function paint(w,h,draw){
  const c=document.createElement('canvas')
  c.width=w;c.height=h
  draw(c.getContext('2d'),w,h)
  const tex=new T.CanvasTexture(c)
  tex.colorSpace=T.SRGBColorSpace
  tex.anisotropy=4
  return tex
}
function onFloor(g,m,x,y,z,w,d){
  const o=plane(g,m,x,y,z,w,d)
  o.rotation.x=-PI/2
  return o
}
function shade(){
  const map=paint(64,64,g=>{
    const gradient=g.createRadialGradient(32,32,0,32,32,32)
    for(const [f,a] of [[0,.69],[.58,.54],[.82,.23],[1,0]])gradient.addColorStop(f,'rgba(48,24,27,'+a+')')
    g.fillStyle=gradient;g.fillRect(0,0,64,64)
  })
  return new T.MeshBasicMaterial({map,transparent:true,depthWrite:false})
}

export function chair(){
  return model('진주 단추와 살구색 매듭',({shell,oval,sweep,grid})=>{
    for(const s of [-1,1])for(const t of [-1,1]){
      const x=.19*s,z=.165*t
      shell((k)=>[gold,honey,'#73472e','#b37741',gold,honey][k],
        [[.008,.012,.012,z*1.12,x*1.1],[.065,.014,.014,z*1.09,x*1.08],[.068,.015,.015,z*1.09,x*1.08],
          [.35,.021,.021,z,x],[.364,.026,.026,z,x],[.393,.026,.026,z,x]],7)
    }
    shell((i)=>['#865831',gold,honey,'#88654c','#41736a','#508777','#67a393'][i],
      [[.353,.221,.207],[.358,.251,.233],[.377,.253,.235],[.383,.251,.232],
        [.402,.254,.235],[.435,.244,.228],[.442,.001,.001]],24)
    for(const s of [-1,1])sweep(gold,[[.19*s,.36,.166],[.184*s,.555,.209],[.157*s,.696,.25]],.019,.02,[0,0,1],false,5,7)
    oval('#397467',0,.71,.239,.194,.199,.042,0,16,10)
    grid(36,6,(u,v)=>{
      const a=u*turn,b=v*turn,r=.196+.015*cos(b)
      return [vec(r*sin(a),.71+r*cos(a),.239+.016*sin(b)),ink(gold,honey,.5+.48*cos(b))]
    })
    for(const s of [-1,1]){
      sweep('#ffe6b4',[[.172*s,.59,.224],[.119*s,.645,.19],[0,.676,.192]],.024,.005,[0,0,1],false,6,6)
      sweep('#f5a68c',[[.17*s,.596,.24],[.12*s,.65,.28],[0,.67,.291]],.024,.005,[0,0,1],false,6,6)
      sweep('#eb846e',[[0,.67,.296],[.094*s,.705,.315],[.111*s,.661,.315],[0,.666,.301]],.023,.009,[0,0,1],false,10,6)
      sweep('#e7826b',[[0,.67,.296],[.034*s,.609,.305],[.045*s,.565,.298],[.075*s,.485+.025*s,.317]],.023,.006,[0,0,1],false,7,5)
    }
    oval(honey,0,.673,.322,.027,.029,.016,0,10,6)
    oval(cream,0,.705,.194,.012,.012,.009,0,8,5)
  },satin,true)
}

// 주름 전체를 재생성하지 않고 각 방향 끝만 실제로 맞춰 내려뜨린다.
function tablecloth(){
  const folds=[],segments=192
  const mesh=model('네 방향으로 펴는 샴페인색 테이블보',({shell,grid})=>{
    grid(segments,9,(u,_v,k)=>{
      const a=u*turn,j=Math.round(u*4),f=Math.max(0,cos(4*a))**.62
      const d=[0,.068,.074,.102,.111,.42,.79,.964,.99,1][k]
      const lobe=.043*sin(32*a+.61*sin(8*a))+.016*cos(48*a)+.013*sin(16*a)
      const r=1.285+(.026+lobe)*(1-d)**.68
      const y=.746-(.601+.017*cos(16*a)+.01*sin(29*a))*(1-d)
      const p=vec(r*sin(a),y,r*cos(a))
      if(f>.001&&d<1)folds.push({j:j%4,idx:k*(segments+1)+Math.round(segments*u),f:f*(1-d)**1.23,a})
      const c=k===2||k===3?gold:k===4?honey:ink('#e2bda3','#fff2d7',.62+.28*d+.083*sin(32*a))
      return [p,c]
    })
    shell(i=>[cream,'#e5ca9b','#fff7e7','#f4d4a8','#fff2dd','#fff9f2','#fffbf4'][i],
      [[.746,1.285,1.285],[.763,1.28,1.28],[.77,1.257,1.257],[.77,1.241,1.241],[.77,1.232,1.232],[.77,.87,.87],[.77,.001,.001]],segments)
  },pressed,true)
  const {position}=mesh.geometry.attributes,rest=position.array.slice()
  const amount=new Array(4).fill(0)
  let last=-1,mask=-1
  function unfold(t,bits){
    if(mask===bits&&amount.every((a,i)=>a===1-((bits>>i)&1))){last=t;return}
    const dt=last<0||t<last||t-last>.55?1:Math.min((t-last)*3.5,1)
    last=t;mask=bits
    for(let i=0;i<4;i++){
      const end=1-((bits>>i)&1)
      amount[i]+=T.MathUtils.clamp(end-amount[i],-dt,dt)
    }
    for(const {j,idx,f,a} of folds){
      const w=T.MathUtils.smoothstep(amount[j],0,1)*f
      position.setXYZ(idx,rest[3*idx]+w*(.345-.564*w)*sin(a),rest[3*idx+1]+w*.725,rest[3*idx+2]+w*(.345-.564*w)*cos(a))
    }
    position.needsUpdate=true
    mesh.geometry.computeVertexNormals()
  }
  return {mesh,unfold}
}

function walnut(g){
  const wood=paint(512,512,(g,w,h)=>{
    g.fillStyle='#ae6f44';g.fillRect(0,0,w,h)
    for(let i=0;i<335;i++){
      g.beginPath()
      g.strokeStyle=i%3?'#4d25151c':'#ffdd9f2c'
      g.lineWidth=i%17?.83:3
      for(let n=0;n<=48;n++)g.lineTo(w*n/48,i*1.62+3*sin(i*.07+n*.31)+1.3*cos(i*.19-n*.6))
      g.stroke()
    }
    for(const r of [242,246]){
      g.beginPath();g.arc(256,256,r,0,turn);g.strokeStyle=honey;g.lineWidth=1.1;g.stroke()
    }
  })
  const o=mesh(g,new T.CylinderGeometry(1.29,1.282,.067,96),new T.MeshPhongMaterial({map:wood,shininess:29}),0,.7365,0)
  o.receiveShadow=o.castShadow=true
  return o
}

function makeTables(g,shadow,prototype){
  const wood=walnut(g)
  const cloth=tablecloth()
  g.add(cloth.mesh)
  const pedestal=model('황동 발과 원목 기둥',({shell})=>shell(i=>i===1||i===4?honey:'#75432e',[
    [.01,.64,.64],[.037,.64,.64],[.095,.365,.365],[.145,.198,.198],[.181,.218,.218],
    [.207,.19,.19],[.614,.19,.19],[.688,.557,.557],[.717,1.26,1.26]],32),satin,true)
  g.add(pedestal)
  onFloor(g,shadow,0,.004,0,3.41,3.41)

  // 좌석과 접지 그림자의 같은 변환을 두 번의 그리기 호출로 처리한다.
  const seats=new T.InstancedMesh(prototype.geometry,prototype.material,8)
  const pads=new T.InstancedMesh(new T.PlaneGeometry(.847,.819).rotateX(-PI/2),shadow,8)
  seats.name=prototype.name
  seats.castShadow=seats.receiveShadow=true
  g.add(seats,pads)
  const pose=new T.Matrix4(),distances=new Float64Array(8)
  function arrange(chairs){
    let changed=false
    for(let i=0;i<8;i++){
      const r=1.64+.35*(chairs?.[i]||0)
      if(distances[i]===r)continue
      distances[i]=r;changed=true
      const a=turn*i/8,x=r*sin(a),z=r*cos(a)
      seats.setMatrixAt(i,pose.makeRotationY(a).setPosition(x,0,z))
      pads.setMatrixAt(i,pose.setPosition(x,.006,z))
    }
    if(changed){
      seats.instanceMatrix.needsUpdate=pads.instanceMatrix.needsUpdate=true
      seats.boundingSphere=pads.boundingSphere=null
    }
  }
  arrange([])
  return (t,linen,corners,chairs)=>{
    wood.visible=!linen
    cloth.mesh.visible=linen
    if(linen)cloth.unfold(t,corners)
    arrange(chairs)
  }
}

function illuminate(scene){
  scene.background=new T.Color('#ffe1c2')
  const sun=at(scene,new T.DirectionalLight('#ffe8c6',2.05),-3,7,4)
  scene.add(sun.target)
  sun.castShadow=true
  Object.assign(sun.shadow.camera,{left:-4.8,right:4.8,top:4.8,bottom:-4.8,near:.2,far:19})
  sun.shadow.mapSize.set(1024,1024)
  sun.shadow.bias=-.00033;sun.shadow.normalBias=.007
  const sky=at(scene,new T.HemisphereLight('#fff8e9','#d5b6ab',1.64))
  const rim=at(scene,new T.DirectionalLight('#bde0fc',.84),4,3,-5)

  // 같은 그림자 맵을 쓰고, 한 자리를 보는 동안만 투영 범위를 좁힌다.
  const room={x:0,y:0,z:0,half:4.8,bias:-.00033,normal:.007}
  const place={x:0,y:.79,z:.72,half:1.2,bias:-.0001,normal:.0031}
  let framed=room
  function frameShadow(next){
    if(next===framed)return
    framed=next
    const {x,y,z,half}=next
    sun.target.position.set(x,y,z)
    sun.position.set(x-3,y+7,z+4)
    Object.assign(sun.shadow.camera,{left:-half,right:half,top:half,bottom:-half})
    sun.shadow.camera.updateProjectionMatrix()
    sun.shadow.bias=next.bias
    sun.shadow.normalBias=next.normal
  }

  let before=''
  return (period,focus='')=>{
    frameShadow(focus==='place'?place:room)
    if(period===before)return
    before=period
    const evening=period==='sunset',noon=period==='noon',afternoon=period==='afternoon'
    sun.color.set(evening?'#ffd5b6':afternoon?'#ffe7c2':noon?'#fff2db':'#ffe8c6')
    sun.intensity=evening?1.75:afternoon?2.07:noon?2.08:1.93
    sky.color.set(evening?'#f9e2f1':afternoon?'#fff8ed':'#fff7f0')
    sky.intensity=evening?1.43:1.68
    rim.color.set(evening?'#ffc9a9':afternoon?'#c0dfff':'#a6dbff')
  }
}

// 반복되는 작은 장식은 정점 색으로 묶어 움직이는 대상만 따로 남긴다.
function model(name,draw,material,casts=false){
  const o=sculpt(name,tools=>{
    const {panel,shell}=tools
    function block(c,x,y,z,w,h,d){
      const v=[]
      for(let i=0;i<8;i++)v.push([x+(i&1?w:-w)/2,y+(i&2?h:-h)/2,z+(i&4?d:-d)/2])
      for(const face of [[0,2,3,1],[4,5,7,6],[0,4,6,2],[1,3,7,5],[0,1,5,4],[2,6,7,3]])panel(c,face.map(j=>v[j]))
    }
    function column(c,x,y,z,r,h,n=16,d=r){
      shell(c,[[y-h/2,r,d,z,x],[y+h/2,r,d,z,x],[y+h/2,.0001,.0001,z,x]],n)
    }
    draw({...tools,block,column})
  },material||satin)
  o.castShadow=casts
  return o
}
function copies(parent,source,poses,shadow=false){
  const obj=new T.InstancedMesh(source.geometry,source.material,poses.length)
  const pose=new T.Matrix4()
  poses.forEach(([x,y,z,a=0,s=1],i)=>{
    pose.makeRotationY(a).scale(vec(s,s,s)).setPosition(x,y,z)
    obj.setMatrixAt(i,pose)
  })
  obj.name=source.name;obj.castShadow=shadow;obj.receiveShadow=source.receiveShadow
  parent.add(obj)
  return obj
}

function parquet(root){
  const grain=paint(1024,1024,(g,w,h)=>{
    g.fillStyle='#b4876d';g.fillRect(0,0,w,h)
    const tiles=['#d4af8b','#c99d80','#cfaa8c','#dab292','#e5c2a1','#c79a76']
    for(let i=0;i<8;i++)for(let j=0;j<8;j++){
      g.save();g.translate(i*128+64,j*128+64)
      if((i+j)%2)g.rotate(PI/2)
      for(let n=0;n<4;n++){
        g.fillStyle=tiles[(i*11+j*19+n*n+3*n*j)%tiles.length]
        g.fillRect(-63,-63+32*n,126,31)
        for(let k=0;k<6;k++){
          g.beginPath();g.strokeStyle=k%2?'#ffe0ac3a':'#74331d13'
          const y=-61+n*32+5*k
          g.moveTo(-63,y);g.bezierCurveTo(8,y+3*sin(i+3*k),41,y+6*cos(n+j+k),63,y);g.stroke()
        }
      }
      g.restore()
    }
  })
  grain.wrapS=grain.wrapT=T.RepeatWrapping;grain.repeat.set(5,5)
  const floor=onFloor(root,new T.MeshPhongMaterial({map:grain,specular:'#4b3324',shininess:26}),0,0,0,24,24)
  floor.receiveShadow=true
  const map=paint(1024,1024,(g,w,h)=>{
    g.translate(w/2,h/2)
    function rim(r,c,n){
      g.beginPath();g.arc(0,0,r,0,turn);g.strokeStyle=c;g.lineWidth=n;g.stroke()
    }
    g.fillStyle='#668285';g.fillRect(-512,-512,1024,1024)
    for(let i=0;i<512;i++){
      g.fillStyle='#fff1d507';g.fillRect(-512,i*2-512,1024,1)
      g.fillStyle='#190e2208';g.fillRect(i*2-512,-512,1,1024)
    }
    rim(493,'#344f58',38);rim(480,'#dab390',3);rim(505,'#f8e0b8',4)
    rim(450,'#415e61',47);rim(421,'#c4ae8b',3);rim(416,'#3f5858',3)
    for(let i=0;i<64;i++){
      g.rotate(turn/64)
      g.fillStyle=i%2?'#d2ad83':'#eccda2'
      g.beginPath();g.moveTo(0,-474);g.quadraticCurveTo(12,-448,0,-432);g.quadraticCurveTo(-12,-448,0,-474);g.fill()
      for(const s of [-1,1]){
        g.beginPath();g.moveTo(0,-435);g.quadraticCurveTo(22*s,-438,23*s,-462)
        g.quadraticCurveTo(11*s,-458,0,-435);g.fill()
      }
      g.beginPath();g.arc(0,-493,i%2?2:4.5,0,turn);g.fill()
      if(i%8===0){
        g.beginPath();g.moveTo(-96,-405);g.quadraticCurveTo(2,-378,96,-405)
        g.strokeStyle='#b7b49577';g.lineWidth=2;g.stroke()
      }
    }
    rim(273,'#c3b59a',4);rim(266,'#355864',8);rim(260,'#dbc7ae',2)
  })
  const rug=mesh(root,new T.CircleGeometry(2.564,132),new T.MeshLambertMaterial({map}),0,.002,0)
  rug.rotation.x=-PI/2;rug.receiveShadow=true
}

function flowers(b,x,y,z,r,palette=0){
  const {oval}=b
  const petals=['#fff6e5','#ffc3ac','#ec8077','#efacc1','#fff1c3']
  const petal=petals[palette%5]
  for(let j=0;j<5;j++){
    const a=turn*j/5+palette*.48
    oval(petal,x+.525*r*sin(a),y+.12*r*cos(a),z+.525*r*cos(a),.55*r,.52*r,.55*r,a,7,4)
  }
  oval(palette===2?'#ffbf83':'#ef9a57',x,y+.399*r,z+.16*r,.4*r,.263*r,.4*r,0,7,4)
}

// 윗자리와 옆자리에서 함께 보이도록 겹꽃은 바깥을 향해 기울인다.
function peony({grid,oval},x,y,z,r,i,a){
  const base=['#fcdec3','#f59184','#f5aab7','#fff6da','#f9786b'][i%5]
  const tip=['#fffbdf','#ffdcb7','#ffdce5','#fffdfa','#ffaf99'][i%5]
  const lean=.24+.067*i,up=cos(lean),out=sin(lean)
  for(let layer=0;layer<2;layer++)grid(30,4,(u,v)=>{
    const t=turn*u+.6*layer,p=cos(turn*u*5)
    const radius=r*(.166+(1-.38*layer)*(.75+.096*p)*v)
    const lift=r*(.022+(.57-.23*layer)*sin(v*1.88)+.29*layer+.09*v*p)
    const w=radius*sin(t),d=radius*cos(t)*up+lift*out
    const c=ink(base,tip,.18+.57*v+.11*p)
    return [vec(x+cos(a)*w+sin(a)*d,y+lift*up-radius*cos(t)*out,z-sin(a)*w+cos(a)*d),c]
  })
  oval('#ecae57',x+.61*r*sin(a)*out,y+.61*r*up,z+.61*r*cos(a)*out,r*.265,r*.24,r*.265,0,8,5)
}

export function bouquet(shadow=null){
  const vase=new T.Group()
  const bloom=model('신부의 작약과 스위트피',b=>{
    const {oval,sweep,shell}=b
    shell((j,a)=>ink(j===1?honey:gold,'#fff2c8',.3+.27*sin(19*a)),[
      [.003,.186,.186],[.016,.186,.186],[.024,.161,.161],[.024,.001,.001]],40)
    shell(j=>j===1?cream:gold,[[.19,.071,.071],[.202,.072,.072],[.209,.071,.071]],32)
    for(let i=0;i<14;i++){
      const a=i*2.4,r=.04+.091*Math.sqrt(i/14)
      const x=r*sin(a),z=r*cos(a),h=.375-.091*i/14+.025*sin(i*13)
      sweep('#4c7455',[[-.029*cos(a),.029,-.042*sin(a)],[.026*sin(a),.18,.026*cos(a)],[x,h,z]],.0039,.0037,[0,0,1],false,4,4)
      peony(b,x,h,z,i%3===0?.071:.061,i,a)
      oval(i%3?'#4b865c':'#7c994d',.128*sin(a),.237+.017*cos(a),.128*cos(a),.033,.061,.036,-1.016*sin(a),8,5)
      if(i%2===1){
        const bx=.164*sin(a),bz=.162*cos(a),by=.252+.017*cos(i)
        sweep('#679367',[[0,.185,0],[bx,by,bz]],.0036,.0036,[0,0,1],false,1,4)
        flowers(b,bx,by,bz,.031,(i+1)%5)
      }
    }
    for(const s of [-1,1]){
      sweep('#f5baa0',[[0,.169,.08],[.082*s,.19,.072],[.083*s,.138,.077],[0,.165,.081]],.012,.004,[0,0,1],false,11,6)
      sweep('#f7b090',[[0,.16,.08],[.038*s,.12,.091],[.067*s,.052+.011*s,.104]],.014,.004,[0,0,1],false,5,5)
    }
    oval(honey,0,.161,.085,.016,.015,.01,0,8,5)
  })
  bloom.castShadow=true
  vase.add(bloom)
  const glass=new T.MeshPhongMaterial({vertexColors:true,transparent:true,opacity:.53,depthWrite:false,specular:'#ffffff',shininess:76})
  const crystal=model('물이 반쯤 찬 유리 화병',({shell})=>{
    shell((j,a)=>ink(j===0||j===4?'#6fa8b1':'#9ac5c4','#f6ffff',.5+.47*cos(14*a)),[
      [.026,.072,.072],[.033,.085,.085],[.102,.096,.096],[.109,.094,.094],
      [.111,.094,.094],[.186,.071,.071],[.209,.069,.069]],28)
  },glass)
  crystal.renderOrder=1
  vase.add(crystal)
  if(shadow)onFloor(vase,shadow,0,.002,0,.475,.475)
  return vase
}

function dinnerware(){
  return model('곁상에 가지런히 놓인 식기와 냅킨',({block,column,shell,panel})=>{
    shell(i=>['#c9b29a','#fffdf0',honey,'#fffefa','#e4d7ca','#fff8eb'][i],[
      [.001,.114,.114],[.023,.159,.159],[.025,.155,.155],[.025,.151,.151],[.013,.115,.115],[.013,.002,.002]],19)
    panel(jade,[[-.086,.034,.017],[.103,.034,.059],[0,.102,-.097]])
    panel('#427b6c',[[.081,.037,.062],[.039,.115,.005],[.005,.12,-.126],[-.087,.034,-.003]])
    block(honey,0,.072,.019,.108,.011,.021)
    for(const s of [-1,1]){
      block('#c3c2ba',s*.209,.011,0,.016,.011,.217)
      block(honey,s*.209,.014,.045,.018,.012,.107)
    }
    for(let i=-1;i<=1;i++)block('#dbcfc6',-.209+i*.012,.012,-.134,.007,.009,.06)
    column('#f9eed7',-.185,.008,-.206,.043,.007)
    column('#bfbebe',-.185,.045,-.206,.008,.072,7)
    shell(i=>['#a4b9b8','#d1e6e5','#ecefdc','#a2b8b8'][i],[
      [.079,.01,.01,-.206,-.185],[.11,.046,.046,-.206,-.185],[.174,.043,.043,-.206,-.185],[.174,.04,.04,-.206,-.185]],13)
  },shine)
}

// 작은 화면에서는 원탁 두 개를 뒤로 배치해 일행, 수저, 그림자가 한눈에 들어오게 한다.
// 표식과 하객도 이 좌표를 함께 쓴다.
export const sideTables={hall:{x:4.4,z:-1.7},compact:{x:2.34,z:-3.94}}
function flankingTables(root,shadow,vase,chairFrame){
  const cloth=tablecloth().mesh,dishes=dinnerware(),seats=[],places=[]
  for(let i=0;i<8;i++){
    const a=i*turn/8+PI/8
    seats.push([1.508*sin(a),0,1.508*cos(a),a,.947])
    places.push([.906*sin(a),.77,.906*cos(a),a,1])
  }
  const sides=[-1,1].map(sign=>{
    const table=group(root)
    const clothMesh=at(table,cloth.clone(),0,.77*(1-.918),0)
    clothMesh.scale.setScalar(.918);clothMesh.castShadow=false
    onFloor(table,shadow,0,.003,0,3.02,3.02)
    const flowers=at(table,vase.clone(),0,.77,0)
    flowers.scale.setScalar(.92)
    flowers.children[0].castShadow=false
    copies(table,chairFrame,seats)
    copies(table,dishes,places)
    return {sign,table}
  })
  let before
  return (layout,visible)=>{
    for(const {table}of sides)table.visible=visible
    if(before===layout)return
    before=layout
    for(const {sign,table}of sides)table.position.set(layout.x*sign,0,layout.z)
  }
}

// 같은 건물과 능선을 유지한 채 하늘과 켜진 집의 불빛만 바꾼다.
function panorama(period){
  const night=period==='sunset',noon=period==='noon',afternoon=period==='afternoon'
  return paint(1792,512,(g,w,h)=>{
    let seed=2341
    const random=()=>{seed=seed*16807%2147483647;return seed/2147483647}
    const sky=g.createLinearGradient(0,0,0,h)
    sky.addColorStop(0,night?'#292359':afternoon?'#6fb5e8':noon?'#499ade':'#80bdda')
    sky.addColorStop(.44,night?'#93658e':afternoon?'#bfe2f2':noon?'#a2def0':'#ffe1bf')
    sky.addColorStop(.68,night?'#ff9568':'#fff0bc')
    sky.addColorStop(1,night?'#ffda90':'#ffeebc')
    g.fillStyle=sky;g.fillRect(0,0,w,h)
    const blob=(x,y,r,ry,c)=>{
      g.fillStyle=c;g.beginPath();g.ellipse(x,y,r,ry,0,0,turn);g.fill()
    }
    const sun=night?1400:afternoon?1210:noon?490:285
    for(let i=2;i>0;i--)blob(sun,night?193:afternoon?152:122,41+19*i,41+19*i,'#fffac51a')
    blob(sun,night?193:afternoon?152:122,41,41,'#fffde2')
    for(let i=0;i<22;i++){
      const x=random()*w,y=49+random()*189
      const c=night?'#ec94a640':'#fffded9c'
      blob(x,y,70,6,c);blob(x+25,y-6,28,9,c);blob(x-1,y-10,19,15,c)
    }
    for(let i=0;i<87;i++){
      const x=random()*w,y=random()*162
      if(night)blob(x,y,1,1,'#fffbd8')
    }
    for(let j=0;j<3;j++){
      g.fillStyle=(night?['#9a7e96','#795b79','#574c67']:['#c0cacc','#9eb5b3','#7498a4'])[j]
      g.beginPath();g.moveTo(0,h)
      for(let i=0;i<=140;i++){
        const x=i*w/140
        g.lineTo(x,274+j*24+sin(x*.009+j*2)*29+cos(x*.024-j)*14+11*random())
      }
      g.lineTo(w,h);g.fill()
    }
    for(let j=0;j<3;j++)for(let x=0;x<w;){
      const width=29+random()*(37+13*j),height=37+random()*(93-14*j),y=340+57*j-height
      const palette=night?['#6e536d','#554564','#414564','#313b58','#273754']:['#d3b3a8','#d5c8b7','#b0aba5','#a88c84','#98766d']
      g.fillStyle=palette[j+Math.floor(random()*3)]
      g.fillRect(x,y,width,h-y)
      g.fillRect(x+8,y-6,width*.43,6)
      g.fillStyle=night?'#f19b7c':'#ffedca';g.fillRect(x-1,y,width+2,2)
      for(let k=0;k<width-10;k+=12)for(let m=0;m<height-9;m+=15){
        const lit=random()>.42
        g.fillStyle=night?(lit?'#ffdc91':'#35395a'):(lit?'#fff0cf':'#627c8b')
        g.fillRect(x+6+k,y+7+m,7,8)
      }
      x+=width+2+random()*6
    }
    for(let i=0;i<93;i++){
      const x=random()*w,y=h-20-random()*31
      blob(x,y,35,56,night?'#263c50':'#487979')
      blob(x+6,y-28,24,35,night?'#374c58':'#699372')
    }
    const glass=g.createLinearGradient(0,0,104,0)
    glass.addColorStop(0,'#ffffff00');glass.addColorStop(.89,'#fffded10');glass.addColorStop(1,'#fffbf017')
    for(let i=0;i<w;i+=355){
      g.save();g.transform(1,0,-.35,1,i,0);g.fillStyle=glass;g.fillRect(0,0,103,h);g.restore()
    }
  })
}

function architecture(root){
  const inside=group(root)
  inside.position.z=-6.63
  const panels=model('살구빛 회벽과 아치 몰딩',({block,grid,oval,column,sweep})=>{
    block('#e6c6ab',0,5,-.16,16.6,10,.24)
    for(const side of [-1,1]){
      block('#e8ceb0',side*8.25,5,6.3,.24,10,13.1)
      block('#436b65',side*8.11,.49,6.3,.11,.98,13.05)
      for(const y of [.14,.89,1])block(gold,side*8.04,y,6.3,.07,.044,13.1)
      for(let j=0;j<5;j++){
        const z=1.37+2.58*j
        for(const y of [1.33,4.086])block('#ce9c71',side*8.071,y,z,.065,.045,2.183)
        for(const sideZ of [-1,1]){
          block('#cd9d72',side*8.071,2.71,z+sideZ*1.075,.065,2.781,.045)
          block('#ffefbf',side*8.047,2.71,z+sideZ*1.026,.022,2.65,.021)
        }
        block('#e1b68d',side*8.11,2.67,z,.22,3.48,.28)
        block(gold,side*7.974,2.47,z,.131,.394,.124)
        block(honey,side*7.906,2.337,z,.212,.047,.178)
        column('#cf9860',side*7.84,2.392,z,.087,.117,10)
        column(honey,side*7.84,2.756,z,.087,.038,10)
        for(const y of [1.09,4.32])block(honey,side*8.11,y,z,.28,.09,.34)
      }
    }
    block('#477564',0,.27,.005,16.38,.54,.12)
    for(const y of [.11,.47,4.68,4.93])block(y===4.93?honey:gold,0,y,.087,16.39,.057,.14)
    block('#ffdfae',0,4.81,.1,16.39,.18,.09)
    for(const x of [-7.98,-5.16,-2.4,2.4,5.16,7.98]){
      column('#edd5bc',x,2.57,.12,.136,4.08,13)
      for(const [y,r,h] of [[.58,.219,.13],[.71,.165,.089],[4.34,.167,.063],[4.47,.211,.146],[4.57,.25,.047]])column(y===4.47?'#ffdea3':gold,x,y,.13,r,h)
      for(let j=0;j<5;j++){
        const a=(j-2)*.59
        column('#fff3df',x+.133*sin(a),2.48,.12+.133*cos(a),.012,3.4,5)
      }
      block(gold,x,2.36,.37,.065,.322,.08)
      oval('#f4ac71',x,2.49,.427,.088,.086,.081,0,8,5)
    }
    for(const x of [-6.57,-3.78,3.78,6.57]){
      const top=3.09
      for(const s of [-1,1]){
        block('#886545',x+s*1.173,1.827,.042,.128,2.57,.12)
        block(honey,x+s*1.24,1.829,.106,.038,2.58,.056)
        block('#fff3cf',x+s*1.094,1.829,.099,.036,2.57,.053)
      }
      grid(52,6,(u,_v,j)=>{
        const a=u*PI,r=[1.066,1.086,1.1,1.14,1.205,1.235,1.27][j],z=[.034,.126,.108,.111,.052,.114,.018][j]
        return [vec(x+r*cos(a),top+r*sin(a),z),[gold,cream,cream,gold,'#835741',honey,'#c08d63'][j]]
      })
      block('#916545',x,1.85,.05,.043,2.5,.086)
      for(const y of [1.61,3.09])block('#916545',x,y,.054,2.21,.052,.076)
      for(let k=1;k<6;k++){
        const a=PI*k/6
        sweep('#8c6951',[[x,top,.047],[x+1.1*cos(a),top+1.1*sin(a),.047]],.022,.017,[0,0,1],false,1,5)
      }
      oval(gold,x,top,.074,.102,.103,.047,0,12,7)
      block('#f2c587',x,.546,.084,2.54,.095,.267)
      // 창 양옆의 주름은 금장 끈이 닿는 지점에서 좁아진다.
      for(const s of [-1,1]){
        grid(24,15,(u,v)=>{
          const fold=cos(u*8*PI),profile=Math.abs(v-.323)
          const w=.147+.541*profile+.074*sin(PI*(v-.28))**2
          const d=.31+.06*fold+.063*cos(turn*v)
          return [vec(x+s*(1.245-w*u),.046+4.606*v+.052*sin(6*PI*u)*(1-v)**8,d),ink('#b1645c','#ffc6a9',.36+.27*fold+.22*v)]
        })
        block(honey,x+s*1.17,1.53,.355,.234,.097,.09)
        oval(cream,x+s*1.108,1.519,.401,.047,.051,.031,0,8,5)
        sweep(gold,[[x+s*1.121,1.53,.403],[x+s*1.047,1.433,.421],[x+s*1.059,1.28,.442]],.009,.009,[0,0,1],false,5,4)
        oval(honey,x+s*1.059,1.247,.442,.024,.069,.024,0,7,4)
      }
    }
  })
  inside.add(panels)
  const shape=new T.BufferGeometry(),pos=[],uv=[],indices=[]
  for(const x of [-6.57,-3.78,3.78,6.57]){
    const base=pos.length/3
    const edge=(a,b)=>{
      pos.push(a,b,.009)
      uv.push(.5+a/15.8,(b-.48)/3.76)
    }
    edge(x,.55)
    edge(x+1.12,.55)
    for(let i=0;i<=44;i++)edge(x+1.12*cos(PI*i/44),3.09+1.12*sin(PI*i/44))
    edge(x-1.12,.55)
    for(let j=1;j<47;j++)indices.push(base,base+j,base+j+1)
  }
  shape.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  shape.setAttribute('uv',new T.Float32BufferAttribute(uv,2));shape.setIndex(indices)
  const views={}
  const glass=new T.MeshBasicMaterial()
  inside.add(new T.Mesh(shape,glass))
  const lamps=model('창가의 우유빛 구슬등',({oval})=>{
    for(const x of [-7.98,-5.16,-2.4,2.4,5.16,7.98])oval('#fff7cb',x,2.628,.422,.124,.148,.125,0,10,8)
    for(const s of [-1,1])for(let j=0;j<5;j++)oval('#fff6bc',s*7.839,2.572,1.37+2.58*j,.145,.221,.14,0,10,6)
  },new T.MeshBasicMaterial({vertexColors:true}))
  inside.add(lamps)
  let prev=''
  return period=>{
    if(period===prev)return
    prev=period
    if(!views[period])views[period]=panorama(period)
    glass.map=views[period]
  }
}

function wedding(root){
  const g=group(root,0,0,-5.63)
  const stage=model('꽃길 끝의 금빛 아치',b=>{
    const {grid,oval,sweep,block,column}=b
    for(let i=0;i<3;i++){
      block(i===0?'#b88869':'#d5b289',0,.055+.118*i,-.04*i,4.51-.144*i,.11,2.11-.32*i)
      block('#ffeddb',0,.116+.118*i,-.04*i,4.565-.144*i,.023,2.134-.32*i)
      block(gold,0,.076+.118*i,1.055-.2*i,4.51-.144*i,.034,.022)
    }
    // 무대 뒤의 세 겹 벨벳 병풍과 두 줄의 가는 금테.
    for(const i of [-1,0,1]){
      const w=i===0?1.427:.76,h=i===0?2.16:1.65,z=i===0?-.409:-.59
      const x=i*1.406
      grid(98,6,(u,v)=>{
        const k=(u-.5)*PI,fold=.5+.5*cos(26*k)
        return [vec(x+w*sin(k),.326+v*(h-.326+w*cos(k)),z+.044*fold),i?ink('#b97467','#ffc3a2',.21+.41*fold+.28*v):ink('#124044','#4e8c79',.12+.26*fold+.54*v)]
      })
      for(const j of [0,1]){
        const r=w-j*.072
        for(const s of [-1,1])column(j?cream:gold,x+s*r,(h+.31)*.5,z+.09,j?.015:.036,h-.31,9)
        grid(53,6,(u,v)=>{
          const a=u*PI,t=v*turn,thick=j?.015:.037
          return [vec(x+(r+thick*cos(t))*cos(a),h+(r+thick*cos(t))*sin(a),z+.09+thick*sin(t)),j?cream:ink(gold,honey,v)]
        })
      }
    }
    for(const s of [-1,1]){
      for(const d of [0,1]){
        const r=.317-.034*d
        grid(54,7,(u,v)=>{
          const a=u*turn,q=v*turn
          return [vec(s*.209+(r+.019*cos(q))*cos(a),2.122+(r+.019*cos(q))*sin(a),-.139+.047*s*cos(a)*sin(a)+.019*sin(q)),ink('#ca8a43','#fff8b0',.49+.45*sin(q))]
        })
      }
      // 비둘기 두 마리와 바깥을 따라 내려오는 리본.
      oval(cream,s*.676,2.49,-.16,.142,.061,.056,s*.32,12,7)
      oval('#fff8df',s*.563,2.548,-.159,.053,.051,.043,0,10,6)
      oval('#f4aa45',s*.51,2.544,-.15,.029,.012,.011,0,6,4)
      oval('#55352f',s*.54,2.563,-.114,.007,.007,.005,0,5,4)
      for(let j=0;j<5;j++){
        oval(j%2?'#fff4d1':'#fffdf3',s*(.675+.048*j),2.603-.021*j,-.12,.042,.141-.01*j,.019,-s*(.49+.133*j),8,5)
      }
      sweep('#fff1d7',[[s*1.72,2.939,.05],[s*1.452,2.349,.073],[s*1.739,1.76,.095],[s*1.729,1.145,.165],[s*1.842,.724,.11]],.115,.017,[0,0,1],false,25,7)
      sweep('#f4bf91',[[s*1.62,2.92,.041],[s*1.89,2.365,.12],[s*1.812,1.95,.1],[s*2.06,1.106,.133]],.06,.013,[0,0,1],false,21,6)
      for(let i=0;i<5;i++){
        const x=s*(.39+i*.068),k=.0065,y=2.846-.047*i
        sweep(gold,[[x,y,.001],[x,3.5-.039*i,.004]],k,k,[0,0,1],false,1,5)
        oval(honey,x,y,.011,.017,.033,.017,0,6,4)
      }
      for(let j=0;j<9;j++){
        const x=s*(1.529+j*.038),y=2.882+.05*sin(j*1.32)
        oval(j%2?'#497854':'#8d9f60',x,y,.098,.061,.203,.056,-1.017*s+.42*cos(j),7,4)
        if(j%2===0)flowers(b,x,y,.217,.098,(j+2)%5)
      }
      for(let j=0;j<3;j++){
        const y=.847+.114*j,x=(1.193+j*.284)*s
        column('#fcdfbc',x,.357+(y-.357)*.5,.328,.072,y-.357,10)
        column(gold,x,y,.328,.09,.04,12)
        column('#ffedc9',x,y+.079,.328,.074,.13,12)
        oval('#fff0bb',x,y+.183,.328,.031,.083,.031,0,7,4)
      }
      for(let i=0;i<12;i++){
        const x=(.999+.081*i)*s,h=.42+.11*sin(i*8)**2
        oval(i%2?'#4f7850':'#629365',x,h,.645,.093,.129,.082,.64*s,6,4)
        if(i%2===0)flowers(b,x,h+.068,.673,.104,(i+1)%5)
      }
      for(const d of [-1,1]){
        const x=s*1.523
        sweep('#f79b82',[[x,2.61,.207],[x+d*.174,2.73,.239],[x+d*.199,2.572,.221],[x,2.61,.207]],.064,.019,[0,0,1],false,14,7)
        sweep('#efa38b',[[x,2.621,.215],[x+d*.077,2.247,.238],[x+d*.142,2.031+.133*d,.266]],.043,.013,[0,0,1],false,9,5)
      }
      oval(honey,s*1.523,2.603,.246,.069,.068,.028,0,10,6)
    }
    for(let i=0;i<43;i++){
      const a=PI*(i+.32)/43
      const r=1.41+.094*cos(i*4)
      const x=r*cos(a),y=2.16+r*sin(a)
      oval(i%3?'#447958':'#719656',x,y,.021,.078,.17,.059,-a+i*1.9,7,4)
      if(i%2===0||i%5===0)flowers(b,x,y,.115,.112+.031*sin(1.74*i),i%5)
      if(i%3===0)flowers(b,x*.958,y-.105,.196,.064,(i+1)%5)
    }
    for(let k=0;k<13;k++){
      const a=k*PI/12
      oval(honey,.014+(k-6)*.09,1.527-.111*sin(a),-.125,.014,.031,.017,a-1.2,6,4)
    }
    for(const s of [-1,1])for(const i of [0,1,2]){
      const x=s*(.538+.189*i),y=.779+.095*i
      column(gold,x,(.389+y)*.5,.029,.021,y-.389,9)
      column(honey,x,y,.029,.072,.027,12)
      column('#eac999',x,.384,.029,.092,.053,9)
      oval('#fffbdf',x,y+.07,.03,.062,.089,.065,0,9,6)
    }
    block('#d19974',0,.609,.174,.628,.514,.338)
    block(honey,0,.657,.349,.535,.327,.021)
    block('#fcdfb9',0,.656,.37,.499,.294,.021)
    block(cream,0,.895,.169,.75,.082,.44)
    for(let i=0;i<9;i++)flowers(b,(i-4)*.087,.992+.077*cos(i*.728),.203,.109,(4+i)%5)
  })
  g.add(stage)
  const bulbs=[]
  const lamps=model('무대로 이어지는 구슬 조명',({sweep,oval})=>{
    for(const s of [-1,1])for(let k=0;k<2;k++){
      const wire=[]
      for(let j=0;j<=27;j++){
        const t=j/27,x=s*(.092+7.84*t),y=4.386-.372*k-(.56+.23*k)*sin(PI*t)-.39*t
        wire.push([x,y,.471+.135*cos(PI*t)])
        if(j%2===0)bulbs.push([x,y-.054,.513+.135*cos(PI*t),k?.417:.298])
        oval(k?'#ffe49f':'#fff8da',x,y-.054,.471+.135*cos(PI*t),.035,.046,.035,0,7,5)
      }
      sweep('#bf9763',wire,.008,.008,[0,0,1],false,27,4)
    }
  },new T.MeshBasicMaterial({vertexColors:true}))
  g.add(lamps)
  // 촛대와 유리 전구의 실제 위치에만 부드러운 빛을 더한다. 전체 무대를 한 번에 그린다.
  for(const s of [-1,1])for(let i=0;i<3;i++)bulbs.push([s*(.538+.189*i),.849+.095*i,.108,.56])
  const glowMap=paint(96,96,ctx=>{
    const fade=ctx.createRadialGradient(48,48,0,48,48,48)
    for(const [f,a] of [[0,.99],[.14,.69],[.41,.228],[.75,.065],[1,0]])fade.addColorStop(f,'rgba(255,195,102,'+a+')')
    ctx.fillStyle=fade;ctx.fillRect(0,0,96,96)
  })
  const glow=new T.MeshBasicMaterial({map:glowMap,blending:T.AdditiveBlending,transparent:true,depthWrite:false})
  const lights=new T.InstancedMesh(new T.PlaneGeometry(1,1),glow,bulbs.length),pose=new T.Matrix4()
  bulbs.forEach(([x,y,z,r],i)=>lights.setMatrixAt(i,pose.makeScale(r,r,1).setPosition(x,y,z)))
  g.add(lights)
  const flecks=model('금빛 별자수',({panel})=>{
    for(let i=0;i<21;i++){
      const a=i*2.41,x=1.073*sin(a),y=2.166+.755*cos(a),r=.019+.023*(.5+.5*sin(i*6.95))
      if(y>2.41&&Math.abs(x)>.526)continue
      panel('#fff3b6',[[x-r,y,-.079],[x,y-r*1.6,-.079],[x+r,y,-.079],[x,y+r*1.6,-.079]])
    }
  },new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide}))
  g.add(flecks)
  return t=>{
    flecks.material.opacity=.76+.24*cos(t*1.61)
    glow.opacity=.89+.074*cos(t*1.724)+.034*sin(t*4.319)
  }
}

function buffet(root,shadow){
  const serving=model('주름치마를 두른 뷔페',({block,grid})=>{
    block('#815642',0,.412,0,4.901,.809,.993)
    block('#2f6059',0,.768,0,4.916,.144,1.04)
    block(gold,0,.821,0,4.968,.041,1.072)
    block('#f6ddc6',0,.865,0,4.98,.061,1.093)
    grid(165,5,(u,_v,j)=>{
      const y=[.041,.103,.131,.136,.66,.807][j]
      return [vec(4.91*(u-.5),y,.547+.026*cos(u*80*PI)),j===1||j===2?honey:ink('#1f474e','#508275',.55+.29*cos(u*80*PI))]
    })
    block(gold,0,.784,.567,4.924,.056,.027)
    block('#d69977',0,1.02,-.386,4.75,.24,.199)
    block('#ffdbad',0,1.163,-.384,4.801,.043,.247)
  })
  const dishes=model('보온기와 접시, 작은 집게',b=>{
    const {block,column,oval,sweep,grid,shell}=b
    const silver='#bec6c4'
    for(let j=0;j<3;j++){
      const x=-1.236+j*1.076
      for(const s of [-1,1]){
        block('#6d6350',x+s*.29,.992,.025,.029,.18,.321)
        block(gold,x+s*.29,.914,.025,.053,.03,.371)
      }
      block('#626261',x,1.002,.061,.779,.073,.478)
      block(silver,x,1.047,.061,.843,.052,.53)
      block('#877f72',x,1.078,.061,.782,.019,.452)
      for(const s of [-1,1]){
        sweep(gold,[[x+s*.408,1.053,.135],[x+s*.472,1.069,.143],[x+s*.472,1.069,-.026],[x+s*.408,1.053,-.019]],.016,.016,[0,1,0],false,6,6)
        block(honey,x+s*.378,1.086,.047,.012,.011,.438)
      }
      grid(24,12,(u,v)=>{
        const a=(u-.5)*PI,q=(v-.5)*PI
        const reflect=Math.max(0,.74*cos(8*a+q*.63)+.41*sin(7*q))
        return [vec(x+.438*sin(a),1.104+.387*cos(a)*cos(q),-.212+.174*cos(a)*sin(q)),ink('#737977','#fffdea',.32+.46*reflect+.12*sin(a))]
      })
      sweep(honey,[[x-.092,1.476,-.207],[x-.083,1.54,-.22],[x+.083,1.54,-.22],[x+.092,1.476,-.207]],.017,.017,[0,0,1],false,8,6)
      oval(gold,x,1.128,-.155,.043,.036,.025,0,7,5)
      column('#c6c8bc',x+.041,.929,.112,.088,.056,9)
      // 집게는 음식 안에 묻히지 않도록 받침에 얹는다.
      column('#f2e4d6',x+.192,.907,.422,.17,.013,14,.062)
      for(const s of [-1,1]){
        sweep(silver,[[x+.014,.929,.426],[x+.153,.939,.423+s*.015],[x+.283,.912,.424+s*.036]],.013,.009,[0,1,0],false,4,5)
        oval('#bdc4c0',x+.293,.922,.423+s*.036,.047,.017,.021,0,7,4)
      }
      block('#734638',x-.25,.923,.441,.209,.027,.093)
      block('#20434b',x-.25,.987,.446,.197,.106,.018)
      block(gold,x-.25,.995,.456,.134,.011,.004)
      block(cream,x-.25,.97,.456,.081,.006,.004)
    }
    for(const x of [-2.08,2.079])for(const d of [-1,1]){
      const n=d<0?9:6
      for(let i=0;i<n;i++){
        const y=.892+i*.027
        shell(j=>j===1?'#fffdf3':j===2?'#e8ca98':'#c6beb4',[
          [y,.113,.113,d*.192,x],[y+.033,.168,.168,d*.192,x],[y+.035,.167,.167,d*.192,x],
          [y+.026,.123,.123,d*.192,x],[y+.026,.001,.001,d*.192,x]],16)
      }
    }
    for(let i=0;i<3;i++){
      const r=.115+i*.063,y=1.309-.146*i
      column('#f9ede2',1.604,y,.056,r,.023,24)
      column(gold,1.604,y-.016,.056,r,.016,24)
    }
    column(gold,1.604,1.151,.056,.018,.51)
    oval(gold,1.604,1.43,.056,.034,.041,.034)
  },shine)
  const meal=variant=>model(variant?'전과 샐러드, 과일':'구이와 채소, 작은 케이크',({block,oval,column})=>{
    const palette=variant?['#f5ae49','#499557','#fc8468']:['#98512c','#ffba44','#5c993c']
    for(let j=0;j<3;j++){
      for(let i=0;i<5;i++)for(let n=0;n<3;n++){
        const x=-1.52+j*1.076+i*.141,z=-.074+n*.14,h=1.102+.022*sin(i*4+n)
        oval(palette[j],x,h,z,.087,.059,.079,.78*sin(n+i),7,4)
        if((n+i)%2===0)oval(j===2?'#e0292e':'#88b93f',x+.013,h+.045,z+.034,.034,.028,.029,.21*n,6,4)
        else oval(variant?'#fff1ac':'#ed7e34',x-.017,h+.045,z,.045,.016,.027,.52,6,4)
      }
      for(let i=0;i<4;i++){
        const x=-1.47+j*1.076+i*.155
        column('#fff3d6',x,1.225,-.378,.062,.075,9)
        oval('#7fac54',x,1.273,-.38,.053,.038,.046,0,6,4)
        oval(rose,x,1.292,-.355,.022,.021,.017,0,6,4)
      }
    }
    for(let j=0;j<3;j++)for(let i=0;i<4+j*2;i++){
      const a=turn*i/(4+j*2),r=.075+.052*j
      const x=1.604+r*sin(a),z=.056+r*cos(a),y=1.346-.146*j
      block(i%2?'#ffdfac':'#a85437',x,y,z,.071,.056,.069)
      block(cream,x,y+.031,z,.074,.012,.071)
      oval(variant?'#df5475':'#a32435',x,y+.049,z,.021,.021,.021,0,7,4)
    }
  })
  for(const s of [-1,1]){
    const counter=group(root,5.07*s,0,-4.895)
    counter.add(serving.clone(),dishes.clone(),meal(s>0))
    onFloor(counter,shadow,0,.004,0,6.1,1.737)
  }
}

function makeRoom(root,shadow,seat){
  parquet(root)
  const vase=at(root,bouquet(shadow),0,.77,0)
  const flank=flankingTables(root,shadow,vase,seat)
  const backdrop=group(root)
  const windows=architecture(backdrop),stars=wedding(backdrop)
  const food=group(backdrop)
  buffet(food,shadow)
  return (t,period,mode,ready,light,focus)=>{
    const layout=mode==='compact'?sideTables.compact:sideTables.hall
    // 가까운 응대 장면에서만 먼 보조 원탁과 뷔페 장식을 덜어 낸다. 자리 선택 중에는 여덟 의자가 모두 필요하다.
    flank(layout,!light||focus!=='greet')
    food.visible=!light||focus!=='greet'
    backdrop.position.z=layout.z-sideTables.hall.z
    backdrop.visible=mode!=='setting'&&mode!=='seats'
    if(backdrop.visible){windows(period);stars(t)}
    vase.visible=ready
  }
}

export function makeHall(scene){
  const root=group(scene),shadow=shade()
  const light=illuminate(scene)
  const seat=chair()
  const table=makeTables(root,shadow,seat)
  const hall=makeRoom(root,shadow,seat)
  return ({t=0,period='morning',mode='title',linen=true,corners=15,chairs=undefined,focus='',light:lean=false}={})=>{
    light(period,focus)
    table(t,linen,corners,chairs)
    hall(t,period,mode,linen&&corners===15,lean,focus)
  }
}

