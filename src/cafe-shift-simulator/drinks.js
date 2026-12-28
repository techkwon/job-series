import * as T from './vendor/three.module.js'
import {sculpt} from './minjae.js'
import {stepsOf,cupFor} from './orders.js'
import {group,mesh,box,decal,words,ease,mix} from './kit.js'

const {PI,sin,cos,sqrt}=Math,TAU=2*PI
const jade='#125454',deep='#133c40',mint='#8acebc',cream='#fff2d8',gold='#efb56b'
const iron='#233239',steel='#bac9c7',milk='#fff2d0'
const glass=(color,opacity)=>new T.MeshPhongMaterial({color,transparent:true,opacity,depthWrite:false,shininess:98,specular:'#fff9ef'})
// 제조 중인 두 손의 월드 위치. 벡터와 uniform을 계속 재사용한다.
const touch={value:[new T.Vector3(0,-99,0),new T.Vector3(0,-99,0)]}
const pads={value:Array.from({length:5},()=>new T.Vector4(0,-99,0,1))}
function touched(material,holder=false){
  material.onBeforeCompile=shader=>{
    shader.uniforms.touch=touch
    shader.vertexShader=shader.vertexShader
      .replace('#include <common>','#include <common>\nvarying vec3 vTouch;')
      .replace('#include <project_vertex>',`#include <project_vertex>
        vTouch=(modelMatrix*vec4(transformed,1.)).xyz;`)
    shader.fragmentShader=shader.fragmentShader
      .replace('#include <common>','#include <common>\nvarying vec3 vTouch;\nuniform vec3 touch[2];')
      .replace('#include <color_fragment>',`#include <color_fragment>
        float handGap=min(distance(vTouch,touch[0]),distance(vTouch,touch[1]));
        diffuseColor.rgb*=mix(vec3(.54,.45,.40),vec3(1.),smoothstep(.045,.155,handGap));`)
    if(holder){
      shader.uniforms.pads=pads
      shader.fragmentShader=shader.fragmentShader
        .replace('uniform vec3 touch[2];','uniform vec3 touch[2];\nuniform vec4 pads[5];')
        .replace('#include <color_fragment>',`#include <color_fragment>
          float nearest=1.;
          for(int i=0;i<5;i++)nearest=min(nearest,distance(vTouch,pads[i].xyz)/pads[i].w);
          diffuseColor.rgb*=mix(vec3(.34,.24,.18),vec3(1.),smoothstep(.012,.061,nearest));`)
    }
  }
  return material
}
function pot(parent,material,x,y,z,r,h,r2=r,n=48){
  return mesh(parent,new T.CylinderGeometry(r,r2,h,n),material,x,y,z)
}
function oval(parent,material,x,y,z,w,h,d,n=24){
  const shape=mesh(parent,new T.SphereGeometry(1,n,Math.max(6,n/2)),material,x,y,z)
  shape.scale.set(w,h,d)
  return shape
}
function rim(parent,material,r,w,y){
  const o=mesh(parent,new T.TorusGeometry(r,w,9,64),material,0,y,0)
  o.rotation.x=-PI/2
  return o
}
function turned(parent,material,points,segments=64){
  const geo=new T.LatheGeometry(points.map(([x,y])=>new T.Vector2(x,y)),segments)
  return mesh(parent,geo,material,0,0,0)
}
function pipe(parent,material,points,radius,n=20){
  const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)))
  return mesh(parent,new T.TubeGeometry(curve,n,radius,9),material,0,0,0)
}
let softContact
function shadow(parent,x,y,z,w,d){
  if(!softContact){
    softContact=decal((g,width,height)=>{
      const radial=g.createRadialGradient(64,64,6,64,64,64)
      radial.addColorStop(0,'#291120bf');radial.addColorStop(.48,'#27141875');radial.addColorStop(1,'#28161b00')
      g.fillStyle=radial;g.fillRect(0,0,width,height)
    },128,128)
    softContact.alphaTest=0;softContact.depthWrite=false
  }
  const o=mesh(parent,new T.PlaneGeometry(w,d),softContact,x,y,z)
  o.rotation.x=-PI/2
  return o
}
function badge(parent,r,y,low){
  const mark=decal((g,w,h)=>{
    g.fillStyle=jade;g.beginPath();g.arc(256,256,241,0,TAU);g.fill()
    g.strokeStyle='#ffd590';g.lineWidth=7;g.beginPath();g.arc(256,256,224,0,TAU);g.stroke()
    g.lineWidth=13;g.lineCap='round'
    for(let i=0;i<7;i++){
      const a=PI*i/6
      g.beginPath();g.moveTo(256+115*cos(a),237-115*sin(a))
      g.lineTo(256+149*cos(a),237-149*sin(a));g.stroke()
    }
    g.fillStyle='#ff9955';g.beginPath();g.arc(256,237,91,-PI,0);g.fill()
    g.strokeStyle=cream;g.beginPath();g.arc(352,271,29,-PI/2,PI*.65);g.stroke()
    g.fillStyle=cream;g.beginPath();g.roundRect(149,244,211,88,[8,8,65,65]);g.fill()
    g.fillRect(150,336,209,10)
    words(g,'새벽 한 잔',w*.5,h*.788,49,cream,280)
  },512,512)
  const logo=mesh(parent,new T.CylinderGeometry(r,low,.192,48,1,true,-.55,1.10),mark,0,y,0)
  logo.rotation.y=-.088
  logo.name='해돋이 로고'
  logo.renderOrder=9
  for(const [kind,color,name] of [['vanilla','#ad4f29','시럽'],['oat','#134f48','귀리']]){
    const tag=decal((g,w,h)=>{
      g.fillStyle='#fff3cc';g.beginPath();g.roundRect(0,0,w,h,32);g.fill()
      g.strokeStyle=color;g.lineWidth=6;g.beginPath();g.roundRect(7,7,w-14,h-14,26);g.stroke()
      words(g,name,w/2,h*.516,82,color,w-37)
    },256,127)
    const tagMesh=mesh(parent,new T.CylinderGeometry(r+.001,low+.003,.158,30,1,true,.105,.846),tag,0,y,0)
    // 인쇄 띠의 위아래도 잔의 테이퍼를 그대로 따라간다.
    const pos=tagMesh.geometry.attributes.position
    for(let i=0;i<pos.count;i++)pos.setY(i,pos.getY(i)*.5)
    tagMesh.name=kind
    tagMesh.visible=false
    tagMesh.renderOrder=9
  }
}

function vessels(parent){
  const mug=group(parent),paper=group(parent),cold=group(parent)
  const porcelain=touched(new T.MeshPhongMaterial({color:'#fff4dc',shininess:85,specular:'#fff6da',side:T.DoubleSide}))
  // kit.js의 공유 캐시 재질은 수정하지 않고 홀더 전용 재질을 쓴다.
  const kraft=touched(new T.MeshStandardMaterial({color:'#c68e52',roughness:.88}),true)
  const celadon=new T.MeshPhongMaterial({color:'#3d918b',shininess:70,specular:'#c2f4ef'})
  turned(mug,porcelain,[[0,.008],[.135,.008],[.157,.022],[.175,.056],[.19,.109],[.203,.193],
    [.212,.333],[.212,.369],[.21,.376],[.198,.376],[.191,.367],[.185,.158],[.154,.055],[0,.045]])
  turned(mug,celadon,[[.132,.007],[.158,.018],[.18,.06],[.189,.104]])
  rim(mug,gold,.211,.004,.355)
  rim(mug,celadon,.205,.006,.375)
  pipe(mug,porcelain,[[.171,.102,0],[.246,.112,0],[.302,.172,0],[.307,.257,0],[.268,.301,0],[.207,.276,0]],.028)
  badge(mug,.217,.221,.198)
  turned(paper,porcelain,[[0,.006],[.142,.006],[.145,.015],[.192,.408],[.191,.416],[.181,.418],[.179,.407],[.132,.03],[0,.029]])
  turned(paper,kraft,[[.156,.089],[.163,.089],[.185,.299],[.18,.304]],64)
  for(const y of [.101,.287])rim(paper,'#995b34',.155+.104*y,.0021,y)
  rim(paper,cream,.188,.009,.416)
  badge(paper,.191,.199,.168)
  const film=glass('#ccecf6',.246)
  const wall=turned(cold,film,[[.135,.016],[.143,.016],[.148,.025],[.194,.42],[.191,.431]])
  wall.renderOrder=5
  rim(cold,glass('#15525a',.68),.192,.009,.423).renderOrder=6
  rim(cold,glass('#f4ffff',.98),.195,.0065,.43).renderOrder=7
  rim(cold,glass('#20494f',.56),.143,.008,.015).renderOrder=6
  for(const start of [-1.594,1.488]){
    mesh(cold,new T.CylinderGeometry(.194,.145,.404,6,1,true,start,.11),glass('#efffff',.73),0,.222,0).renderOrder=6
  }
  rim(cold,glass('#efffff',.69),.143,.006,.017).renderOrder=6
  const glint=new T.MeshBasicMaterial({color:'#fff9e9',opacity:.5,transparent:true,depthWrite:false})
  for(const [a,w] of [[-1.01,.086],[-.845,.032],[1.08,.044]]){
    const curve=new T.CylinderGeometry(.193,.151,.351,7,1,true,a,w)
    mesh(cold,curve,glint,0,.227,0).renderOrder=7
  }
  badge(cold,.183,.208,.16)
  // 매장에서 쓰는 잔은 두꺼운 바닥, 세로 면과 손잡이가 있는 유리잔이다.
  const tumbler=group(parent)
  tumbler.name='매장용 손잡이 유리잔'
  const edge=glass('#3b8789',.78),crystal=glass('#d5fffa',.65)
  const pane=turned(tumbler,glass('#cdf5f5',.155),[[.148,.013],[.164,.023],[.169,.055],[.178,.208],[.186,.392],[.181,.419]],16)
  pane.renderOrder=5
  const foot=turned(tumbler,crystal,[[0,.006],[.147,.006],[.162,.012],[.169,.027],[.167,.052],[.156,.058],[0,.055]],16)
  foot.renderOrder=6
  rim(tumbler,edge,.16,.008,.025).renderOrder=7
  rim(tumbler,crystal,.163,.005,.046).renderOrder=8
  rim(tumbler,edge,.182,.01,.409).renderOrder=6
  rim(tumbler,glass('#f9fffa',.96),.179,.008,.415).renderOrder=7
  const handle=[[.156,.093,0],[.229,.096,0],[.284,.143,0],[.284,.281,0],[.243,.33,0],[.168,.317,0]]
  pipe(tumbler,edge,handle,.028).renderOrder=4
  pipe(tumbler,crystal,handle,.022).renderOrder=5
  const facets=new T.InstancedMesh(new T.CylinderGeometry(.0038,.0056,.249,6),glass('#caffff',.55),16)
  const rib=new T.Object3D()
  for(let k=0;k<16;k++){
    const a=k*TAU/16
    rib.position.set(.176*sin(a),.181,.176*cos(a))
    rib.rotation.set(.048,a,0,'YXZ')
    rib.updateMatrix();facets.setMatrixAt(k,rib.matrix)
  }
  facets.renderOrder=7;tumbler.add(facets)
  badge(tumbler,.187,.227,.178)
  tumbler.getObjectByName('해돋이 로고').visible=false

  // 투명 컵은 불투명한 그림자가 생기므로 기존 접지 그림자만 쓴다.
  for(const cup of [mug,paper])for(const part of cup.children){
    if(part.material===porcelain||part.material===celadon)part.castShadow=true
  }
  return {mug,paper,cold,glass:tumbler}
}

function lids(parent){
  const hot=group(parent),iced=group(parent)
  const cap=new T.MeshPhongMaterial({color:deep,shininess:67,specular:'#bbdacc'})
  turned(hot,cap,[[.19,0],[.201,.004],[.2,.023],[.179,.028],[.171,.055],[.16,.06],[.146,.06],[.135,.042],[0,.042]])
  hot.children[0].castShadow=true
  rim(hot,jade,.191,.005,.021)
  oval(hot,'#112228',0,.061,.153,.027,.002,.008)
  oval(hot,iron,0,.045,-.093,.005,.002,.005)
  const clear=turned(iced,glass('#d7f3fa',.3),[[.196,0],[.204,.004],[.204,.022],[.187,.031],[.161,.041],[.024,.041],[.021,.03]])
  clear.renderOrder=6
  for(const [r,y] of [[.2,.021],[.16,.041],[.022,.041]]){
    rim(iced,glass('#f1ffff',.66),r,.003,y).renderOrder=7
  }
  return {hot,iced}
}

// 잔 윗면의 우유 무늬는 에스프레소와 별도 레이어에 그려 붓는 순서대로 펼친다.
function pattern(key){
  const mat=decal((g,w,h)=>{
    g.translate(w/2,h/2)
    g.fillStyle='#fff8dd';g.strokeStyle='#fff6da';g.lineCap='round'
    if(key==='heart'){
      // 두 개의 흰 곡면 사이로 얇은 크레마 선이 남는 겹하트.
      for(let j=0;j<2;j++){
        g.save()
        const scale=j?.72:1
        g.scale(scale,scale);g.translate(0,j?-14:0)
        g.beginPath();g.moveTo(0,171)
        g.bezierCurveTo(-53,127,-212,51,-187,-69)
        g.bezierCurveTo(-168,-167,-52,-163,0,-81)
        g.bezierCurveTo(47,-163,166,-171,187,-69)
        g.bezierCurveTo(212,51,53,127,0,171)
        g.fill()
        if(j){
          g.strokeStyle='#da9859';g.lineWidth=11;g.stroke()
        }
        g.restore()
      }
      g.strokeStyle='#fffaeb';g.lineWidth=8
      g.beginPath();g.moveTo(-1,-92);g.bezierCurveTo(10,-27,-15,109,0,188);g.stroke()
    }else if(key==='mocha'||key==='cocoa'){
      g.strokeStyle='#562010';g.lineWidth=14
      for(let i=0;i<3;i++){
        g.beginPath()
        for(let j=0;j<=160;j++){
          const a=TAU*j/160,r=70+i*55+13*cos(7*a)
          g.lineTo(r*sin(a),r*cos(a))
        }
        g.stroke()
      }
      for(let i=0;i<7;i++){
        g.rotate(TAU/7);g.beginPath();g.moveTo(-11,31)
        g.bezierCurveTo(-17,80,-14,168,0,217)
        g.bezierCurveTo(15,157,14,89,10,31);g.fill()
      }
    }else if(key==='berry'){
      for(let j=0;j<5;j++){
        g.rotate(TAU/5);g.fillStyle='#f97a88'
        g.beginPath();g.moveTo(0,0);g.bezierCurveTo(-137,-86,-67,-220,0,-163)
        g.bezierCurveTo(67,-220,137,-86,0,0);g.fill()
        g.fillStyle='#ffa1aa';g.beginPath();g.ellipse(0,-68,18,63,0,0,TAU);g.fill()
      }
      g.fillStyle='#ffb941';g.beginPath();g.arc(0,0,30,0,TAU);g.fill()
    }else{
      const n=key==='vanilla'?4:8
      g.scale(1,.95)
      for(let j=0;j<n;j++){
        const p=j/(n-1),y=142-p*220,w=174-104*p
        for(const sign of [-1,1]){
          g.save();g.scale(sign,1);g.beginPath();g.moveTo(0,y+(n===4?39:21))
          g.bezierCurveTo(w*.49,y+17,w*1.04,y+1,w,y-70)
          g.bezierCurveTo(w*.885,y-9,w*.31,y-5,0,y+(n===4?-4:5))
          g.closePath();g.fill();g.restore()
        }
      }
      g.beginPath();g.moveTo(0,-76);g.bezierCurveTo(-116,-143,-35,-209,0,-161)
      g.bezierCurveTo(35,-209,116,-143,0,-76);g.fill()
      g.beginPath();g.moveTo(-5,-91);g.quadraticCurveTo(-13,64,6,191);g.lineWidth=9;g.stroke()
    }
  },512,512)
  return mat.map
}

function drink(parent,impact){
  const body=new T.CylinderGeometry(1,1,1,80,1,true)
  const uniforms={
    bottom:{value:new T.Color()},middle:{value:new T.Color()},top:{value:new T.Color()},
    ratio:{value:1},flow:{value:0},phase:{value:0}
  }
  const liquid=new T.ShaderMaterial({uniforms,side:T.DoubleSide,
    vertexShader:`varying vec2 vUv; varying vec3 vN; uniform float ratio;
      void main(){vUv=uv;vN=normal;vec3 p=position;p.xz*=mix(ratio,1.,uv.y);
      gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
    fragmentShader:`varying vec2 vUv;varying vec3 vN;uniform vec3 bottom,middle,top;
      uniform float phase,flow;
      void main(){
        float a=6.283185*vUv.x,y=vUv.y;
        float ripple=sin(a*4.+sin(y*9.+phase))*.032+sin(7.*a-y*3.+phase)*.024;
        float stir=sin(15.*a+5.*cos(y*3.+phase))*.018;
        float edge=y+ripple+stir+flow*.11*sin(4.*a+y*15.-phase);
        vec3 col=mix(bottom,middle,smoothstep(.02,.47,edge));
        col=mix(col,top,smoothstep(.61,.99,edge));
        col*=.81+.25*max(0.,dot(normalize(vN),normalize(vec3(-.5,.4,1.))));
        col+=.06*pow(max(0.,vN.z),7.);
        gl_FragColor=vec4(col,1.);
        #include <colorspace_fragment>
      }`})
  const fill=mesh(parent,body,liquid,0,0,0)
  const patterns=['latte','vanilla','mocha','cocoa','berry','heart'].map(pattern)
  const surface=new T.ShaderMaterial({
    uniforms:{color:{value:new T.Color()},foam:{value:new T.Color()},froth:{value:0},
      time:{value:0},flow:uniforms.flow,hit:{value:impact},radius:{value:.19},crema:{value:0},
      design:{value:patterns[0]},reveal:{value:0},pourColor:{value:new T.Color()}},
    vertexShader:`varying vec2 pos;uniform float flow,time,radius; uniform vec2 hit;
      void main(){
        pos=position.xy;
        vec3 p=position;
        float dist=length(pos-hit/radius);
        p.z+=.0024*flow*sin(18.*dist-time*12.)*exp(-dist*2.);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }`,
    fragmentShader:`varying vec2 pos;
      uniform vec3 color,foam,pourColor;
      uniform float froth,time,flow,reveal,radius,crema;
      uniform vec2 hit;
      uniform sampler2D design;
      float hash(vec2 q){return fract(sin(dot(q,vec2(71.87,103.1)))*43631.121);}
      void main(){
        float r=length(pos),a=atan(pos.x,pos.y);
        float swirl=sin(4.*a+r*17.+time*.45)*.02+sin(7.*a-r*32.)*.017;
        float rim=smoothstep(.78,.989,r+swirl);
        vec3 col=mix(color,foam,clamp(froth+rim*.8,0.,1.));
        if(crema>.001){
          float bloom=.5+.5*sin(2.*a+r*18.-time*.61+sin(r*11.+a)*1.82);
          float strand=smoothstep(.61,.92,bloom)*.34*smoothstep(.14,.93,r);
          float glint=smoothstep(.962,.995,sin(3.*a-1.+sin(a*4.)))*smoothstep(.72,.89,r);
          col=mix(col,vec3(.79,.358,.091),crema*clamp(strand+.62*rim,0.,.88));
          col+=crema*vec3(.34,.206,.082)*glint;
        }
        vec2 d=pos-hit/radius;
        float f=length(d);
        float whirl=.5+.5*sin(atan(d.y,d.x)*3.+15.*f-time*3.4+cos(f*21.));
        float current=smoothstep(.97,.998,1.-f*.15)+.51*whirl*exp(-f*2.);
        col=mix(col,pourColor,clamp(current*flow,0.,.94));
        col+=sin(19.*f-9.*time+sin(4.*a+time))*flow*.012*(1.-r);
        if(reveal>.001){
          vec2 wave=vec2(sin(pos.y*24.+time),cos(pos.x*25.-time))*.003*flow;
          vec4 pattern=texture2D(design,.5+pos*.516+wave);
          float edge=smoothstep(-.8,-.74,2.1*reveal+pos.y-1.72+swirl*.6);
          col=mix(col,pattern.rgb,pattern.a*edge);
        }
        float fleck=hash(floor(pos*93.));
        col*=.958+.069*fleck;
        col+=.11*smoothstep(.963,1.,r);
        gl_FragColor=vec4(col,1.);
        #include <colorspace_fragment>
      }`})
  const pool=mesh(parent,new T.RingGeometry(.00001,1,72,14),surface,0,0,0)
  pool.rotation.x=-PI/2
  const bubbles=group(parent)
  const pearl=new T.MeshBasicMaterial({color:'#ffe0a2',transparent:true,opacity:.67,depthWrite:false})
  const field=new T.InstancedMesh(new T.SphereGeometry(1,7,5),pearl,48)
  bubbles.add(field)
  const placement=new T.Matrix4()
  for(let j=0;j<48;j++){
    const a=j*2.41,r=.87+.082*sin(j*5.43),k=.006+.013*((1+cos(j*2.18))*.5)
    field.setMatrixAt(j,placement.makeScale(k,k*.4,k).setPosition(r*sin(a),.002,r*cos(a)))
  }
  const mixColor=new T.Color(),roast=new T.Color('#80421d')
  return function update(t,cup,state,filling,recipe,action){
    const {r0,r1,base,height}=cup
    const {shot,water,dairy,choco,berry,vanilla,foam,ice}=state
    const level=Math.min(.923,shot*.174+water*.703+dairy*.678+berry*.202+choco*.166+vanilla*.058+foam*.079+ice*.137)
    const radius=mix(r0,r1,level),y=base+level*(height-base)
    fill.visible=pool.visible=level>.005
    fill.position.y=(base+y)/2
    fill.scale.set(radius,Math.max(.001,y-base),radius)
    pool.position.y=y
    pool.scale.setScalar(radius)
    uniforms.ratio.value=r0/radius
    uniforms.flow.value=filling
    uniforms.phase.value=t*(filling?1.98:.077)
    const dark=choco>.01?'#492419':vanilla&&!shot?'#c3732c':'#5e2c14'
    const baseTone=berry>.01?'#c92741':dairy&&!shot&&!choco?'#efd9b5':dark
    uniforms.bottom.value.set(baseTone)
    uniforms.middle.value.set(berry>.01?'#f36779':dark)
    mixColor.set(state.oat?'#f0cc91':'#fff5da')
    uniforms.middle.value.lerp(mixColor,dairy*(berry?.59:choco?.36:.62))
    uniforms.top.value.copy(uniforms.middle.value).lerp(mixColor,dairy*.86)
    if(shot)uniforms.top.value.lerp(roast,ice?.92:dairy?.45:1)
    const coffee=dairy?'#9c5227':'#633116'
    const topping=surface.uniforms
    topping.time.value=t
    topping.crema.value=shot*(1-dairy)*(1-water)*(1-ice)
    topping.radius.value=radius
    const ingredient=action==='milk'||action==='oat'||action==='foam'
    if(ingredient)topping.pourColor.value.copy(mixColor)
    else topping.pourColor.value.set(action==='berry'?'#be1936':action==='water'?'#b56e38':dark)
    topping.color.value.set(berry?'#da475d':choco?'#642d18':vanilla&&!shot?dark:coffee)
    topping.foam.value.set(berry?'#ffe4dc':choco?'#da9d69':'#f7cf81')
    if(berry)topping.color.value.lerp(mixColor,dairy*.88)
    topping.froth.value=foam*.206+(choco?.13:shot?.051:0)
    const foamed=recipe.menu>0&&recipe.menu<4&&!recipe.oat
    const artF=ease(foamed?foam:dairy,.12,.977)*(1-ease(ice,0,.74))
    topping.reveal.value=artF
    topping.design.value=patterns[recipe.event===7?5:berry?4:choco?(shot?2:3):vanilla?1:0]
    bubbles.visible=level>.06&&!!(dairy||shot)
    bubbles.position.y=y+.0009
    bubbles.scale.setScalar(radius)
    return y
  }
}

// 얼음의 각 모서리를 구형으로 둥글려 잘린 단면과 반사광을 만든다.
function iceTray(parent){
  const root=group(parent)
  const geo=new T.BoxGeometry(1,1,1,7,7,7),p=geo.attributes.position
  const v=new T.Vector3(),q=v.clone()
  for(let j=0;j<p.count;j++){
    v.fromBufferAttribute(p,j)
    q.copy(v).clampScalar(-.341,.341)
    v.sub(q).setLength(.159).add(q)
    p.setXYZ(j,v.x,v.y,v.z)
  }
  geo.computeVertexNormals()
  const mat=glass('#a9d4de',.395)
  const cubes=[]
  for(let i=0;i<8;i++){
    const cube=mesh(root,geo,mat,0,0,0)
    cube.renderOrder=3
    cubes.push(cube)
  }
  return (f,y,t)=>{
    root.visible=f>0
    if(!root.visible)return
    cubes.forEach((cube,i)=>{
      const drop=ease(f,.078*i,.271+.078*i)
      cube.visible=drop>0
      const a=i*TAU/7,r=i===0?.009:.083+.067*y+.006*sin(i*3.26)
      const top=Math.min(.374,Math.max(.085+.041*(i%2),y+.01+.014*cos(i*3.946)+.003*sin(t*2+i)))
      cube.scale.setScalar(.074+.014*sin(i*4.178))
      cube.position.set(mix(-.123,r*cos(a),drop),mix(.691,top,drop*drop),r*sin(a))
      cube.rotation.set(.311+i*.763+1.17*drop,a,.332*sin(i*5)+.061*cos(t+i))
    })
  }
}

// 저울 앞쪽 LED 띠와 바늘은 화면 계량 눈금과 같은 비율로 움직인다.
function dial(scale){
  const arc=group(scale,0,.055,0)
  const segment=(from,to,color,y)=>{
    const shape=new T.RingGeometry(.254,.3,60,1,PI*(1-to),PI*(to-from))
    const light=mesh(arc,shape,new T.MeshBasicMaterial({color,side:T.DoubleSide}),0,y,0)
    light.rotation.x=PI/2
    return light
  }
  segment(0,1,'#8f6737',0)
  segment(.55,.85,'#41e39d',.001)
  const tick=box(arc,new T.MeshBasicMaterial({color:cream}),0,.003,0,.012,.009,.074)
  const trace=segment(0,1,'#ffce6f',.002)
  return live=>{
    arc.visible=!!live
    if(!live)return
    const angle=PI*(1-live.progress),count=Math.round(live.progress*60)
    tick.position.set(.277*cos(angle),.008,.277*sin(angle))
    tick.rotation.y=PI/2-angle
    trace.geometry.setDrawRange((60-count)*6,count*6)
    trace.material.color.set(live.ready?'#afffdc':live.progress>.85?'#ff7655':'#ffd16a')
  }
}

function tableware(parent){
  const saucer=group(parent)
  const glaze=new T.MeshPhongMaterial({color:cream,shininess:53,side:T.DoubleSide})
  turned(saucer,glaze,[[0,0],[.173,0],[.208,.005],[.292,.019],[.305,.036],[.299,.043],[.253,.032],[.19,.02],[0,.02]])
  saucer.children[0].receiveShadow=true
  rim(saucer,jade,.289,.003,.042)
  const scale=group(parent)
  pot(scale,iron,0,.013,0,.292,.025,.288)
  pot(scale,deep,0,.034,0,.302,.029,.304)
  rim(scale,'#bb9467',.29,.006,.051)
  for(let j=0;j<3;j++)rim(scale,'#386564',.234+.014*j,.002,.052)
  const contact=shadow(parent,0,.002,.013,.886,.766)
  return {saucer,scale,contact}
}
const sizes={
  glass:{r0:.157,r1:.178,height:.41,base:.056},
  mug:{r0:.149,r1:.196,height:.375,base:.059},
  paper:{r0:.128,r1:.181,height:.416,base:.032},
  cold:{r0:.138,r1:.188,height:.427,base:.026}
}
// 카페 창과 작업대가 비치는 금속 재질. 반사 무늬가 용기를 따라 회전하지 않는다.
function metalSurface(){
  const matcap=decal((g,w,h)=>{
    const grad=g.createLinearGradient(0,0,w,0)
    for(const [u,c] of [[0,'#182c33'],[.089,'#576764'],[.162,'#f6dba7'],[.23,'#baa590'],
      [.27,'#fbefdc'],[.319,'#a0b9ba'],[.427,'#e3eef7'],[.456,'#61727c'],[.522,'#263644'],
      [.556,'#131f22'],[.602,'#ccd0ce'],[.65,'#ffffff'],[.78,'#839697'],[.85,'#324e53'],[1,'#ffe1b7']]){
      grad.addColorStop(u,c)
    }
    g.fillStyle=grad;g.fillRect(0,0,w,h)
    const light=g.createLinearGradient(0,0,0,h)
    for(const [u,c] of [[0,'#fff3c7dd'],[.17,'#ffffff66'],[.43,'#ffffff00'],[.69,'#43231037'],[.835,'#563621aa'],[1,'#17252bd9']])light.addColorStop(u,c)
    g.fillStyle=light;g.fillRect(0,0,w,h)
    for(let j=0;j<4;j++){
      g.fillStyle='#fff4cf85';g.fillRect(36+j*34,89,28,106)
    }
  },512,512).map
  return touched(new T.MeshMatcapMaterial({matcap,side:T.DoubleSide}))
}

// 피처에 비친 창의 같은 환경 맵을 사용한다. 얇게 비치는 중심과 휘어진 가장자리를 나눈다.
function clearStream(windowMap){
  return new T.ShaderMaterial({
    name:'물의 굴절과 창 반사',transparent:true,depthWrite:false,
    uniforms:{glassLight:{value:windowMap},time:{value:0}},
    vertexShader:`varying vec3 nView,eye;varying vec2 p;
      void main(){
        vec4 v=modelViewMatrix*vec4(position,1.);
        p=uv;nView=normalMatrix*normal;eye=-v.xyz;
        gl_Position=projectionMatrix*v;
      }`,
    fragmentShader:`varying vec3 nView,eye;varying vec2 p;
      uniform sampler2D glassLight;uniform float time;
      void main(){
        float wave=sin(24.*p.y+time*17.+sin(p.y*7.))*.024;
        vec3 n=normalize(nView+vec3(wave,.011*cos(13.*p.y+time*9.),0.));
        vec3 ray=normalize(eye);
        vec3 transmitted=refract(-ray,n,.75);
        vec3 reflected=reflect(-ray,n);
        float edge=pow(1.-clamp(dot(n,ray),0.,1.),1.25);
        vec3 through=texture2D(glassLight,clamp(.5+transmitted.xy*.89+vec2(wave,.17*p.y),.025,.975)).rgb;
        vec3 shine=texture2D(glassLight,clamp(.5+reflected.xy*.47,.025,.975)).rgb;
        float spark=smoothstep(.834,.997,reflected.x+.055*sin(time*12.+p.y*9.));
        float glare=clamp(.64*edge+.45*shine.g+.43*spark,0.,1.);
        float band=1.-smoothstep(.025,.247,abs(n.x+.41+wave));
        float thread=1.-smoothstep(.005,.136,abs(n.x-.37-wave));
        vec3 tint=mix(.047+.68*through,vec3(.956,.989,1.),clamp(glare+thread,0.,1.));
        tint=mix(tint,vec3(.029,.092,.128),.77*band+.08*(1.-glare));
        gl_FragColor=vec4(tint,clamp(.205+.47*glare+.33*band+.36*thread,0.,.82));
        #include <colorspace_fragment>
      }`
  })
}
// 줄기가 주둥이에서 출발해 가속하며 가늘어지고, 마지막 방울까지 물 표면에 닿는다.
function stream(parent,impact=null,environment=null){
  const geo=new T.CylinderGeometry(1,1,1,12,23,true)
  const mat=new T.MeshPhongMaterial({color:milk,specular:'#fff1d3',shininess:60,side:T.DoubleSide,transparent:true})
  const glass=environment?clearStream(environment):null
  const body=mesh(parent,geo,mat,0,0,0)
  body.name='재료 흐름'
  body.frustumCulled=false;body.renderOrder=2
  const p=/** @type {T.Float32BufferAttribute} */(geo.attributes.position),uv=geo.attributes.uv
  p.setUsage(T.DynamicDrawUsage)
  return (amount=0,x=0,y=0,z=0,endY=0,dx=0,dz=0,r=.02,c=milk,time=0,water=false)=>{
    body.visible=amount>.008&&y>endY
    if(!body.visible)return
    if(impact)impact.set(x+dx,-z-dz)
    if(water&&glass){
      glass.uniforms.time.value=time;body.material=glass
    }else{
      mat.color.set(c);body.material=mat
    }
    for(let j=0;j<p.count;j++){
      const a=uv.getX(j)*TAU,v=1-uv.getY(j),fall=v*(.36+.64*v)
      const radius=r*(1+(water?.076:.043)*sin(time*27-v*14))*sqrt(amount)/(1+(water?.61:.46)*v)
      const ripple=water?.0018*sin(v*12-time*13)*sin(PI*v):0
      p.setXYZ(j,x+dx*v+ripple+radius*sin(a),mix(y,endY-.003,fall),
        z+dz*v+.003*sin(v*4)*sin(5*time)+radius*cos(a))
    }
    p.needsUpdate=true
    geo.computeVertexNormals()
  }
}

// 제조대에서는 카메라가 서윤의 눈 쪽을 향한다. 인물 리그의 같은 손과 소매를
// 확대하고, 도구의 로컬 접점에 손을 먼저 붙인 다음 손목으로 팔의 방향을 정한다.
// 제조대에서 손목이 꺾여도 손바닥과 팔 사이가 벌어지지 않도록 같은 관절에서
// 팔꿈치까지 휘어진 단면을 갱신한다. 메시 수와 버퍼 크기는 고정이다.
const dialWrist=.013
function forearmCurve(limb,palm){
  // 펼침·쥠 모두 손목의 마지막 단면이 같다. 팔을 그 단면의 위치·색·법선에서 시작한다.
  const {columns,index}=palm.userData.wrist
  // [팔 길이에 대한 위치, 원단 두께, 접힘 기울기, 색] 순서다. 솔기 부분만 단면을 촘촘히 둔다.
  const wrist=[0,.035,.065,.081,.092,.116,.146,.184,.219,.263,.303,.333]
  const cuff=[
    [.334,.001,-.57,'#af7654'],[.339,.006,-.62,'#ca9870'],[.346,.009,-.24,'#fff3dd'],
    [.369,.009,0,'#ffedd0'],[.372,.009,0,'#48806e'],[.383,.009,0,'#407063'],
    [.386,.009,0,'#f6dfbf'],[.409,.009,.119,'#fff4dc'],[.417,.007,.44,'#dfb788'],
    [.418,.004,.55,'#ab7851'],[.423,.005,-.39,'#e2bf94'],[.436,.008,-.206,'#fff2d8'],
    [.476,.009,.11,'#fff0d1'],[.487,.007,.31,'#dfb588'],[.491,.006,-.22,'#dfb588'],
    [.512,.008,-.2,'#fcebcf'],[.534,.01,0,'#fff4da'],[.571,.008,.2,'#eed0ae'],
    [.643,.008,0,'#ffebc9'],[.711,.008,0,'#f7e2c6'],[.826,.009,0,'#ffefd3'],
    [.923,.009,0,'#f4d6ac'],[1,.009,0,'#e5c09b']
  ]
  const bands=wrist.length+cuff.length-1
  const edge=palm.geometry.attributes
  const vertex=edge.position
  const length=vertex.getY(index),thick=vertex.getX(index+columns/4)
  const offset=(vertex.getZ(index)+vertex.getZ(index+columns/2))*.5
  const width=vertex.getZ(index)-offset
  const g=new T.CylinderGeometry(1,1,1,columns,bands,true)
  const position=/** @type {T.BufferAttribute} */(g.getAttribute('position'))
  const normal=/** @type {T.BufferAttribute} */(g.getAttribute('normal'))
  const color=new T.Float32BufferAttribute(new Float32Array(position.count*3),3)
  const skin=new T.Color('#f2b58c'),elbowTone=new T.Color('#f9c59d'),shade=new T.Color()
  g.setAttribute('color',color)
  position.setUsage(T.DynamicDrawUsage);normal.setUsage(T.DynamicDrawUsage)
  limb.position.set(0,0,0);limb.quaternion.identity();limb.scale.setScalar(1)
  limb.geometry=g;limb.frustumCulled=false
  const center=new T.Vector3(),tangent=new T.Vector3(),across=new T.Vector3(),around=new T.Vector3()
  const start=new T.Vector3(),pivot=new T.Vector3(),axis=new T.Vector3(),toward=new T.Vector3(),wide=new T.Vector3()
  const seam=new T.Vector3()
  // 손목에서 팔꿈치로 넓어지는 실제 단면 위에 접어 올린 소매를 잇는다.
  const c=new Float32Array(columns+1),s=new Float32Array(columns+1)
  const sections=Array.from({length:bands+1},(_,row)=>{
    const cloth=cuff[row-wrist.length]
    const t=cloth?Number(cloth[0]):wrist[row]
    const fold=cloth?Number(cloth[1]):0
    const muscle=ease(t,.121,.63),bone=ease(t,0,.062)*(1-ease(t,.074,.156))
    const breadth=width-.0021*ease(t,0,.134)+.0026*bone+.0208*muscle+fold
    const depth=thick-.0013*bone+.019*muscle+fold
    return {t,muscle,breadth,depth,tilt:cloth?Number(cloth[2]):0}
  })
  for(let i=0;i<=columns;i++){c[i]=cos(i*TAU/columns);s[i]=sin(i*TAU/columns)}
  for(let i=0;i<position.count;i++){
    const row=Math.floor(i/(columns+1)),t=sections[row].t,a=i%(columns+1)
    const cloth=cuff[row-wrist.length]
    if(cloth){
      shade.set(String(cloth[3])).multiplyScalar(.965+.055*sin(5*a*TAU/columns+t*19))
    }else{
      shade.fromBufferAttribute(edge.color,index+columns-a).lerp(skin,ease(t,0,.152)).lerp(elbowTone,ease(t,.087,.47))
      shade.multiplyScalar(row===3?.937:row===11?.818:1+.033*sin(t*PI)*cos(3*a*TAU/columns))
    }
    color.setXYZ(i,shade.r,shade.g,shade.b)
  }
  return (hand,elbow,scale)=>{
    axis.set(0,1,0).applyQuaternion(hand.quaternion)
    wide.set(0,0,1).applyQuaternion(hand.quaternion)
    start.copy(hand.position).addScaledVector(axis,(hand.visible?length:dialWrist)*scale).addScaledVector(wide,offset*scale)
    pivot.copy(start).addScaledVector(axis,.092*scale)
    toward.subVectors(elbow,pivot)
    for(let i=0;i<=bands;i++){
      const ring=sections[i],t=ring.t,u=1-t
      center.copy(start).multiplyScalar(u*u).addScaledVector(pivot,2*t*u).addScaledVector(elbow,t*t)
      tangent.subVectors(pivot,start).multiplyScalar(u).addScaledVector(toward,t).normalize()
      // 손바닥의 넓은 축을 따라 단면을 운반한다. 손목뼈와 팔의 굵기가 다른 축으로 변한다.
      if(!i)across.copy(wide)
      across.addScaledVector(tangent,-across.dot(tangent)).normalize()
      around.crossVectors(across,tangent)
      const breadth=scale*ring.breadth,depth=scale*ring.depth
      const taper=.105*sin(t*PI)
      for(let j=0;j<=columns;j++){
        const k=i*(columns+1)+j
        const fabric=i<wrist.length?1:1+.016*sin(TAU*j*5/columns+t*13)
        const x=c[j]*breadth*(1+taper*s[j])*fabric,y=s[j]*depth*(1-.083*c[j]*ring.muscle)*fabric
        position.setXYZ(k,center.x+across.x*x+around.x*y,center.y+across.y*x+around.y*y,center.z+across.z*x+around.z*y)
        const u=c[j]*depth,v=s[j]*breadth,len=1/sqrt(u*u+v*v)
        if(i===0){
          seam.fromBufferAttribute(edge.normal,index+columns-j).applyQuaternion(hand.quaternion)
          normal.setXYZ(k,seam.x,seam.y,seam.z)
          continue
        }
        seam.copy(across).multiplyScalar(u*len).addScaledVector(around,v*len).addScaledVector(tangent,ring.tilt).normalize()
        normal.setXYZ(k,seam.x,seam.y,seam.z)
      }
    }
    position.needsUpdate=normal.needsUpdate=true
  }
}

// 손목은 작업대의 기존 단면을 공유한다. 손가락은 홀더의 테이퍼를 따라 돌아가고
// 엄지만 반대 방향에서 잡는다. 잡는 위치와 접촉 그늘은 같은 곡선에서 얻는다.
function paperHold(source,side,basis){
  const origin=new T.Vector3(side*.217,.192,.05),scale=2.06
  const rotation=new T.Quaternion().setFromEuler(new T.Euler(-.09,side*.36,0,'YXZ')).multiply(basis)
  const frame=new T.Matrix4().compose(origin,rotation,new T.Vector3(scale,scale,scale))
  const wrist=source.geometry.attributes,{columns,index}=source.userData.wrist
  const knuckle=new T.Color('#ffcca5'),warm=new T.Color('#be7153')
  const surface=(a,y,r)=>new T.Vector3(side*r*cos(a),y,r*sin(a))
  const contacts=[]
  const {geometry}=sculpt('종이컵 그립',({grid})=>{
    const sections=[[-.034,.0001,.001],[-.029,.016,.055],[-.009,.029,.077],[.014,.034,.087],
      [.037,.036,.092],[.055,.036,.091],[.091,.036,.085],[.117,.038,.075],[.143,.041,.066]]
    grid(columns,sections.length,(u,_v,j)=>{
      const a=u*TAU,k=index+Math.round(u*columns)
      if(j===sections.length)return [new T.Vector3().fromBufferAttribute(wrist.position,k).applyMatrix4(frame),new T.Color().fromBufferAttribute(wrist.color,k)]
      const [z,b,h]=sections[j],y=.192+cos(a)*h
      const x=side*(.215+.105*(y-.192)+.029*ease(z,.048,.167))-sin(a)*b
      return [new T.Vector3(x,y,z),warm.clone().lerp(knuckle,.77-.16*side*sin(a))]
    })
    for(let i=0;i<5;i++){
      const thumb=i===4,base=thumb?.028:.022-i*.0011,from=thumb?.15:.22,to=thumb?1.037:-1.079+i*.096
      const pad=(t,a,polish=0)=>{
        const phase=mix(from,to,t)
        const curve=thumb?.207+.029*sin(t*PI*.94):.262-.046*i+.006*sin(PI*t)-.007*t
        const fold=Math.exp(-(((t-.42)/.052)**2))+(thumb?0:.82*Math.exp(-(((t-.717)/.048)**2)))
        const radius=base*(1.037+.042*fold-.126*t)
        const cap=(.56+.44*ease(t,0,.185))*sqrt(Math.max(.0001,1-(Math.max(0,t-.833)/.167)**2))
        const y=curve+radius*cap*cos(a)
        const r=.154+.105*y+.00053+(thumb?.014:.017)*(1-ease(t,0,.26))+radius*(1+cap*sin(a))+polish
        const skin=warm.clone().lerp(knuckle,.72+.217*sin(a)-.172*fold)
        return {point:surface(phase,y,r),skin}
      }
      contacts.push(pad(.62,-PI/2).point)
      grid(16,24,(u,t)=>{
        const rounded=t<.833?t:.833+.167*sin(PI*.5*(t-.833)/.167)
        const {point,skin}=pad(rounded,u*TAU)
        return [point,skin]
      })
      grid(14,5,(u,v)=>{
        const t=.817+v*.106*sin(TAU*u)
        const {point}=pad(t,(thumb?1.069:1.47)+v*.592*cos(TAU*u),.00072)
        const nail=v>.92?'#cb8165':t>.878?'#fff3df':v>.66?'#ecb9a2':'#ffd8bd'
        return [point,nail]
      })
    }
  })
  geometry.applyMatrix4(frame.invert())
  for(const key of ['position','normal','color']){
    const attr=geometry.attributes[key],original=wrist[key]
    for(let j=index;j<=index+columns;j++)attr.setXYZ(j,original.getX(j),original.getY(j),original.getZ(j))
  }
  return {geometry,origin,rotation,scale,contacts}
}

function workHands(root,actor){
  const down=new T.Vector3(0,-1,0)
  const basis=new T.Quaternion().setFromRotationMatrix(
    new T.Matrix4().makeBasis(new T.Vector3(-1,0,0),new T.Vector3(0,0,1),new T.Vector3(0,1,0)))
  const wr=new T.Vector3(),line=new T.Vector3(),angles=new T.Euler()
  function arm(side,source){
    const joint=group(root)
    const hand=source.children[0].clone()
    const limb=actor.root.getObjectByName('forearm').clone()
    const bend=forearmCurve(limb,hand)
    const standard=hand.geometry,wrap=paperHold(hand,side,basis)
    const elbow=new T.Vector3()
    const sleeve=actor.root.getObjectByName('sleeve').clone()
    joint.add(hand,limb,sleeve)
    hand.scale.setScalar(2.06);sleeve.scale.setScalar(1.81)
    function grip(tool,x,y,z,yaw=0,roll=0,curl=.84,pitch=0,scale=2.06,dial=false,lift=0){
      hand.geometry=standard
      hand.visible=!dial
      hand.scale.setScalar(scale)
      joint.visible=true
      hand.position.set(x,y,z)
      hand.quaternion.setFromEuler(angles.set(pitch,yaw,roll,'YXZ')).multiply(basis)
      if(tool){
        hand.position.multiply(tool.scale).applyQuaternion(tool.quaternion).add(tool.position)
        hand.quaternion.premultiply(tool.quaternion)
        hand.position.y+=lift
      }
      hand.getWorldPosition(touch.value[side<0?0:1])
      hand.morphTargetInfluences[0]=0
      hand.morphTargetInfluences[1]=curl
      wr.set(0,.049*scale,0).applyQuaternion(hand.quaternion).add(hand.position)
      elbow.set(wr.x+side*.644,Math.max(.136,wr.y-.223),wr.z+.53)
      bend(hand,elbow,scale)
      line.subVectors(wr,elbow).normalize()
      sleeve.quaternion.setFromUnitVectors(down,line)
      sleeve.position.copy(elbow).addScaledVector(line,-.48)
    }
    function brace(y){
      const p=wrap.origin
      grip(null,p.x,p.y+y,p.z,side*.36,0,0,-.09,wrap.scale)
      hand.geometry=wrap.geometry
    }
    return {joint,grip,hand,brace,wrap}
  }
  const left=arm(-1,actor.handR),right=arm(1,actor.handL)
  let dx=0,dy=0
  return {
    clear(){
      for(const p of touch.value)p.set(0,-99,0)
      for(const p of pads.value)p.set(0,-99,0,1)
    },
    paper: left.wrap,
    brace(side,y){(side<0?left:right).brace(y)},
    shade(rig,side,turn=1,scale=1){
      const contacts=(side<0?left:right).wrap.contacts
      rig.updateWorldMatrix(true,false)
      for(let i=0;i<contacts.length;i++){
        const {x,y,z}=contacts[i]
        line.set(turn*x,y,turn*z).applyMatrix4(rig.matrixWorld)
        pads.value[i].set(line.x,line.y,line.z,scale)
      }
    },
    reset(drag,settle=1){
      left.joint.visible=right.joint.visible=false
      if(drag?.pitcher&&drag.inside){
        // 주둥이가 손끝을 따라가되, 컵 밖으로 넘치기 전에 중심으로 돌아온다.
        dx=.06*drag.u*settle;dy=-.04*drag.v*settle
        return
      }
      dx=drag&&!drag.inside?T.MathUtils.clamp(drag.u*.119,-.348,.348):0
      dy=drag&&!drag.inside?T.MathUtils.clamp(-drag.v*.076,-.077,.1):0
    },
    follow(tool){tool.position.x+=dx;tool.position.y+=dy},
    left:left.grip,right:right.grip,knobHand:left.hand,basis
  }
}

function espresso(parent,chrome,flowA,flowB,hands){
  const handle=group(parent),press=group(parent),head=group(parent)
  turned(handle,chrome,[[.022,-.069],[.086,-.048],[.093,-.018],[.098,.009],[.104,.016],
    [.104,.025],[.088,.026],[.088,.013],[.074,-.022],[.029,-.04]])
  handle.children[0].castShadow=true
  rim(handle,chrome,.104,.007,.014)
  const grains=decal((g,w,h)=>{
    g.fillStyle='#452a20';g.fillRect(0,0,w,h)
    let seed=42
    const random=()=>{seed=seed*16807%2147483647;return seed/2147483647}
    for(let i=0;i<6700;i++){
      g.fillStyle=['#d8924f7b','#6e4226b2','#241011ab','#8d59399f'][i%4]
      g.fillRect(random()*w,random()*h,random()*2.5,random()*2.7)
    }
  },192,192)
  const grounds=mesh(handle,new T.CircleGeometry(.088,48),grains,0,.014,0)
  grounds.rotation.x=-PI/2
  box(handle,chrome,-.11,-.013,0,.088,.046,.045)
  const grip=pot(handle,iron,-.24,-.014,0,.033,.246,.026)
  grip.rotation.z=PI/2
  oval(handle,deep,-.354,-.014,0,.025,.034,.034)
  pot(handle,chrome,-.153,-.014,0,.031,.026).rotation.z=PI/2
  for(const s of [-1,1]){
    pot(handle,chrome,s*.037,-.066,0,.015,.051)
    pot(handle,iron,s*.037,-.091,0,.012,.004)
  }
  pot(press,chrome,0,.019,0,.088,.038)
  pot(press,steel,0,.046,0,.074,.017,.086)
  turned(press,'#754434',[[.051,.05],[.044,.066],[.031,.087],[.032,.116],[.059,.152],
    [.062,.175],[.048,.19],[0,.197]])
  rim(press,gold,.049,.065*.049,.066)
  const lamp=new T.MeshBasicMaterial({color:cream})
  const top=head
  pot(top,chrome,0,.061,0,.147,.074)
  pot(top,iron,0,.102,0,.144,.02)
  pot(top,jade,0,.139,0,.151,.072)
  pot(top,chrome,0,.178,0,.134,.017)
  pot(top,deep,0,.192,0,.086,.013)
  rim(top,gold,.149,.004,.128)
  for(const s of [-1,1]){
    box(top,steel,.091*s,.103,-.146,.066,.068,.196)
    pot(top,lamp,s*.047,.147,.148,.012,.013).rotation.x=PI/2
  }
  box(top,deep,0,.146,-.295,.353,.197,.157)
  box(top,jade,0,.192,-.343,.423,.106,.181)
  const dark=new T.Color('#4a2414'),tawny=new T.Color('#bb6b29'),tone=dark.clone()
  return (key,f,t,y,amount,small,recipe,live)=>{
    lamp.color.set(live?live.ready?'#58ffba':live.progress>.85?'#ff6542':'#ffae39':cream)
    const active=key==='shot',phase=active?f:0
    const across=ease(phase,.229,.419)*(1-ease(phase,.89,1))
    const raise=ease(phase,.165,.344)*(1-ease(phase,.923,1))
    const parked=active?(small?-.362:-.406):-.532
    const x=mix(parked,0,across),z=mix(.037,-.017,across)
    const scale=small?.819:1
    handle.visible=active||!small&&key!=='finish'&&key!=='lid'
    press.visible=active?phase<.313||phase>.937:handle.visible
    head.visible=active&&across>.007
    handle.position.set(x,.134+.54*raise,z)
    handle.scale.setScalar(scale)
    handle.rotation.y=(active?1.178:.62)*(1-across)+.103*across
    head.position.set(x,handle.position.y+.438*(1-across),z)
    head.scale.setScalar(scale)
    press.scale.setScalar(scale)
    const engage=ease(phase,0,.062)*(1-ease(phase,.184,.262))
    const parkX=small?-.444:-.912
    press.position.set(mix(parkX,parked,engage),
      .043+.219*ease(phase,0,.035)-.109*ease(phase,.068,.113)+.216*ease(phase,.152,.219)+
        .366*ease(phase,.227,.313)-.692*ease(phase,.937,1),mix(-.102,.037,engage))
    grounds.position.y=.011-.012*ease(phase,.078,.118)
    grounds.visible=recipe.menu<4
    if(!active)return
    hands.follow(handle);hands.follow(head)
    hands.left(handle,-.276,.036,.039,-.58,-PI/2,.99)
    if(phase>.019&&phase<.237)hands.right(press,.047,.134,.047,.85,.28,.88)
    const c=tone.copy(dark).lerp(tawny,ease(f,.52,.868))
    flowA(amount,x-.037*scale,handle.position.y-.087*scale,z,y,.014,0,.0102,c,t)
    flowB(amount,x+.037*scale,handle.position.y-.087*scale,z,y,-.014,0,.0102,c,t+.31)
  }
}

// 데우기는 원래 잔에 재료를 붓기 전 피처에서 진행한다.
// 레시피에 따라 온수 추출구와 스팀 완드를 구분하며 실제 온도 지시값은 쓰지 않는다.
function housing(station,material,x,y,z,w,h,d,corner){
  const a=w*.5,b=h*.5,r=corner
  const path=new T.Shape()
  path.moveTo(-a+r,-b);path.lineTo(a-r,-b);path.quadraticCurveTo(a,-b,a,-b+r)
  path.lineTo(a,b-r);path.quadraticCurveTo(a,b,a-r,b)
  path.lineTo(-a+r,b);path.quadraticCurveTo(-a,b,-a,b-r)
  path.lineTo(-a,-b+r);path.quadraticCurveTo(-a,-b,-a+r,-b)
  const profile=new T.ExtrudeGeometry(path,{depth:d-.012,bevelThickness:.006,bevelSize:.006,bevelSegments:3,curveSegments:5})
  return mesh(station,profile,material,x,y,z-.5*d+.006)
}
function machineTrim(station,chrome){
  const gauge=group(station,.168,.671,.031)
  pot(gauge,chrome,0,0,0,.066,.028,.067).rotation.x=PI/2
  const face=decal((g,w,h)=>{
    g.translate(w/2,h/2)
    g.fillStyle='#fff0cf';g.beginPath();g.arc(0,0,126,0,TAU);g.fill()
    g.lineWidth=8;g.lineCap='round'
    for(let i=0;i<=16;i++){
      const a=PI*(1.14+i*.105)
      g.strokeStyle=i>13?'#db7954':i>6?'#068272':'#203b3a'
      g.beginPath();g.moveTo(99*cos(a),99*sin(a));g.lineTo((i%4?80:66)*cos(a),(i%4?80:66)*sin(a));g.stroke()
    }
    words(g,'새벽',0,53,32,'#204947')
  },256,256)
  const d=mesh(gauge,new T.PlaneGeometry(.116,.116),face,0,0,.015)
  d.renderOrder=3
  const needle=group(gauge,0,0,.019)
  box(needle,'#b93023',0,.019,0,.0045,.05,.003)
  oval(needle,iron,0,0,.004,.009,.009,.004)
  const slit=new T.InstancedMesh(new T.BoxGeometry(.008,.003,.33),new T.MeshBasicMaterial({color:'#243638'}),24)
  const transform=new T.Matrix4()
  for(let i=0;i<24;i++)slit.setMatrixAt(i,transform.makeTranslation(-.396+i*.028,.11,-.01))
  station.add(slit)
  return f=>{needle.rotation.z=1.28-2.32*f}
}

function warmer(parent,chrome,hands){
  const station=group(parent)
  housing(station,deep,-.069,.047,-.055,.724,.082,.498,.025)
  box(station,chrome,-.067,.1,-.055,.727,.019,.496)
  const enamel=new T.MeshStandardMaterial({color:'#145855',metalness:.32,roughness:.37})
  const trim=new T.MeshStandardMaterial({color:'#183f3f',metalness:.27,roughness:.29})
  housing(station,enamel,-.071,.37,-.238,.671,.557,.123,.035)
  housing(station,trim,-.071,.67,-.151,.714,.157,.338,.037)
  housing(station,chrome,-.071,.753,-.166,.673,.013,.252,.005)
  housing(station,deep,-.071,.765,-.163,.66,.014,.231,.006)
  const slots=new T.InstancedMesh(new T.BoxGeometry(.012,.003,.157),new T.MeshBasicMaterial({color:'#071c21'}),18)
  const pose=new T.Matrix4()
  for(let i=0;i<18;i++)slots.setMatrixAt(i,pose.makeTranslation(-.354+.033*i,.779,-.169))
  station.add(slots)
  housing(station,chrome,-.071,.591,-.151,.717,.016,.341,.008)
  const pressure=machineTrim(station,chrome)
  const panel=decal((g,w,h)=>{
    g.fillStyle='#103b3c';g.fillRect(0,0,w,h)
    words(g,'온수',104,58,62,'#ffdb92')
    words(g,'스팀',352,58,62,'#f5fff0')
  },490,112)
  const display=mesh(station,new T.PlaneGeometry(.418,.096),panel,-.135,.673,.019)
  display.renderOrder=4
  const knob=group(station,-.35,.413,-.056)
  pot(knob,chrome,0,0,0,.076,.17).rotation.x=PI/2
  pot(knob,jade,0,0,.104,.074,.052).rotation.x=PI/2
  const tick=box(knob,gold,0,.05,.134,.013,.041,.007)
  // 돌출된 손잡이를 집어 돌리므로 손가락이 조절판 뒤로 들어가지 않는다.
  pot(knob,chrome,0,0,.149,.029,.058).rotation.x=PI/2
  pot(knob,deep,0,0,.198,.034,.102).rotation.x=PI/2
  pot(knob,gold,0,0,.251,.017,.004).rotation.x=PI/2
  // 집게와 중지는 손잡이 위를 감싸고 엄지는 아래에서 받친다.
  // 손등과 노브가 한 회전축을 공유하므로 돌리는 동안에도 접점이 유지된다.
  const origin=new T.Vector3(-.084,-.007,.201)
  const yaw=-1.255,roll=-.09,pitch=.016,size=1.71
  const orientation=new T.Quaternion().setFromEuler(new T.Euler(pitch,yaw,roll,'YXZ')).multiply(hands.basis)
  const {columns,index}=hands.knobHand.userData.wrist
  const wrist=hands.knobHand.geometry.attributes
  const grasp=sculpt('온수 조절 손',({oval,sweep,grid})=>{
    const flesh='#f1b48c',light='#ffd2ad'
    // 일반 손과 같은 손목 단면·정점색에서 시작해 손가락 뿌리로 이어진다.
    const palm=[[dialWrist,1,1,0],[.007,1.012,1.014,.0001],[-.004,1.15,1.082,.003],
      [-.016,1.18,1.05,.005],[-.028,.986,.927,.007],[-.034,.563,.588,.007],[-.038,.02,.02,.007]]
    const skin=new T.Color(flesh)
    grid(columns,palm.length-1,(u,v,j)=>{
      const i=index+columns-Math.round(u*columns),[y,wide,deep,dz]=palm[j]
      const point=new T.Vector3(wrist.position.getX(i)*wide,y,wrist.position.getZ(i)*deep+dz)
      point.applyQuaternion(orientation).multiplyScalar(size).add(origin)
      const color=new T.Color().fromBufferAttribute(wrist.color,i).lerp(skin,ease(v,0,.48))
      return [point,color]
    })
    for(let i=0;i<4;i++){
      const z=.157+.021*i,x=.042-.004*Math.abs(i-1),y=.046-.003*Math.abs(i-1)
      const shade=new T.Color('#b67155'),lit=new T.Color('#ffd7b5')
      const finger=(t,a)=>shade.clone().lerp(lit,.7-.21*Math.abs(cos(a))+.12*cos(t*PI*6))
      sweep(finger,[[-.085,.018,z],[-.061,.031,z],[-.026,y,z],[.013,y,z],[x,.027,z],[x,.005,z]],.011,.011,[0,0,1],t=>.963+.048*sin(t*PI*5),21,12)
      oval(flesh,x,.006,z,.011,.013,.011,0,13,9)
      oval('#c57d61',x+.0098,.009,z,.0019,.0077,.0069,0,10,6)
      oval('#ffdfc9',x+.0107,.009,z,.0016,.0063,.0055,0,10,6)
    }
    sweep(flesh,[[-.085,-.008,.212],[-.061,-.029,.226],[-.031,-.041,.227],[.002,-.042,.227]],.016,.015,[0,0,1],null,20,12)
    oval(flesh,.002,-.042,.227,.016,.014,.014)
    oval(light,.001,-.043,.24,.009,.009,.002)
  })
  const surfaceNormal=new T.Vector3()
  for(let i=0;i<=columns;i++){
    surfaceNormal.fromBufferAttribute(wrist.normal,index+columns-i).applyQuaternion(orientation)
    grasp.geometry.attributes.normal.setXYZ(i,surfaceNormal.x,surfaceNormal.y,surfaceNormal.z)
  }
  knob.add(grasp)

  tick.castShadow=false
  const wand=group(station)
  pipe(wand,chrome,[[.197,.588,-.074],[.197,.535,-.074],[.069,.472,-.01],[.038,.334,.031]],.015)
  pot(wand,iron,.196,.569,-.074,.035,.035)
  const spout=group(station)
  pot(spout,chrome,.03,.535,-.014,.035,.116)
  pot(spout,deep,.03,.474,-.014,.022,.015)
  const activeLine=box(station,new T.MeshBasicMaterial({color:'#f7ce76'}),0,.627,.024,.115,.008,.006)
  const led=new T.MeshBasicMaterial({color:gold})
  const dot=oval(station,led,-.375,.677,.024,.017,.017,.009)
  const mist=steam(station)
  const flow=stream(station,null,chrome.matcap)
  const froth=new T.InstancedMesh(new T.SphereGeometry(1,6,5),new T.MeshBasicMaterial({color:'#fff8d4'}),20)
  const dummy=new T.Object3D()
  station.add(froth)
  return (enabled,f,t,water,top)=>{
    station.visible=enabled
    if(!enabled)return
    const running=ease(f,.045,.219)*(1-ease(f,.77,.978))
    pressure(running)
    knob.rotation.z=-.67*running
    dot.material.color.set(f>.8?'#74ffae':running>.1?'#ffc168':'#789588')
    activeLine.position.x=water?-.254:-.045
    spout.visible=water;wand.visible=!water
    wand.position.y=.122*(1-running)
    hands.left(knob,origin.x,origin.y,origin.z,yaw,roll,.97,pitch,size,true)
    flow(water?running:0,.03,.465,-.014,top,.001,.002,.015,'#e9f8ff',t,true)
    mist(t,top,f>.21,'heat')
    froth.visible=running>.15
    froth.material.color.set(water?'#d1f7ff':'#fff9d9')
    if(froth.visible){
      for(let i=0;i<20;i++){
        const a=i*2.38+t,r=.019+.077*(i%9)/9
        dummy.position.set(.032+cos(a)*r,top+.005,.028+sin(a)*r)
        dummy.scale.setScalar((water?.49:1)*(.004+.005*Math.abs(sin(i+t*10))))
        dummy.updateMatrix();froth.setMatrixAt(i,dummy.matrix)
      }
      froth.instanceMatrix.needsUpdate=true
    }
  }
}

function pitcher(parent,chrome,flow,hands){
  const jug=group(parent)
  // 피처의 한쪽 가장자리를 돌출해 주둥이와 액체 줄기의 시작점을 맞춘다.
  const vessel=turned(jug,chrome,[[0,.002],[.103,.002],[.128,.012],[.135,.034],
    [.133,.076],[.113,.211],[.113,.281],[.113,.285],[.104,.285],[.103,.243],
    [.123,.042],[.105,.017],[0,.017]])
  const p=vessel.geometry.attributes.position
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
    if(x<0){
      const pour=ease(y,.167,.28)*Math.exp(-((z/.034)**2))
      p.setXYZ(i,x-.061*pour,y+.005*pour,z)
    }
  }
  vessel.geometry.computeVertexNormals()
  const ear=pipe(jug,chrome,[[.098,.247,0],[.184,.245,0],[.194,.191,0],[.192,.085,0],[.121,.061,0]],.014)
  vessel.castShadow=ear.castShadow=true
  const foot=shadow(parent,0,0,0,.36,.34)
  foot.name='피처 접지'
  function ground(y,visible){
    foot.visible=visible
    if(!visible)return
    foot.position.set(jug.position.x,y,jug.position.z)
    foot.scale.setScalar(jug.scale.x*1.07)
  }
  // 피처는 기울어도 자유 수면은 수평이다. 몸통의 원형 단면과 좁은 주둥이를 함께 채운다.
  const geo=new T.PlaneGeometry(1,1,39,4)
  const level=mesh(jug,geo,new T.MeshPhongMaterial({color:cream,side:T.DoubleSide,transparent:true,shininess:69,specular:'#e0eeeb'}),0,0,0)
  const surface=/** @type {T.Float32BufferAttribute} */(geo.attributes.position)
  surface.setUsage(T.DynamicDrawUsage)
  level.frustumCulled=false
  const tip=new T.Vector3(),up=new T.Vector3(),inverse=new T.Quaternion()
  function levelAt(travel,f,time=0){
    up.set(0,1,0).applyQuaternion(inverse.copy(jug.quaternion).invert())
    const pitch=up.x/up.y,roll=up.z/up.y
    const left=mix(-.103,-.172,travel),lip=mix(.219-f*.132,.288,travel)
    const right=Math.min(.115,left+(lip-.021)/Math.max(.01,pitch))
    for(let i=0;i<surface.count;i++){
      const x=mix(left,right,geo.attributes.uv.getX(i))
      const y=lip-(x-left)*pitch
      const r=.103+.019*ease(.243-y,0,.202)
      const tipWidth=.025*ease(x,-.172,-.117)*(1-ease(x,-.101,-.082))
      const width=Math.max(tipWidth,sqrt(Math.max(0,r*r-x*x)))
      const z=(2*geo.attributes.uv.getY(i)-1)*width
      const ripple=time?.0032*sin(41*x+time*11)*cos(34*z-time*7):0
      surface.setXYZ(i,x,Math.max(.018,Math.min(.288,y-roll*z+ripple)),z)
    }
    surface.needsUpdate=true
    geo.computeVertexNormals()
  }
  const warm=warmer(parent,chrome,hands)
  const band=rim(jug,'#e4b25d',.126,.008,.12)
  return (key,f,t,y,amount,small,recipe)=>{
    const preparing=key==='heat'
    const active=key==='milk'||key==='oat'||key==='foam'||key==='water'
    const water=key==='water'||preparing&&recipe.menu===0
    const oat=key==='oat'||recipe.oat&&(key==='foam'||preparing)
    const c=water?'#dceaf0':oat?'#f5d59a':milk
    level.material.opacity=water?.42:1
    jug.visible=active||preparing||(!small&&recipe.menu!==0&&key!=='lid'&&key!=='finish')
    band.visible=active?oat:recipe.oat
    const scale=preparing?1.22:small?.83:.913
    jug.scale.setScalar(scale)
    const volume=water?1-ease(f,.05,.862):.144
    warm(preparing,f,t,water,.112+scale*(.219-volume*.132))
    if(preparing){
      jug.rotation.set(0,.08,0)
      jug.position.set(.032,.112,.032)
      ground(.1112,true)
      hands.right(jug,.237,.163,.024,.189,-.154,.931)
      level.material.color.set(c);level.visible=true
      levelAt(0,volume,t)
      return
    }
    const travel=active?ease(f,0,.178)*(1-ease(f,.86,1)):0
    const art=active&&!water&&!recipe.cold?ease(f,.423,.82):0
    const arc=water?ease(f,.17,.82)*TAU:0
    const angle=travel*(.737+.36*f+.073*art+(water?.038*sin(arc):0))
    jug.rotation.set(.127*travel,.18*travel,angle)
    tip.set(-.172,.287,0).multiplyScalar(scale).applyQuaternion(jug.quaternion)
    const rosetta=.087*sin(93*f)*art*(1-ease(f,.69,.816))
    const x=.069-.029*art+rosetta+.032*sin(arc)
    const z=-.018+.094*art-.21*ease(f,.708,.846)*art+.024*(1-cos(arc))
    jug.position.set(mix(active?(small?.334:.408):.73,x-tip.x,travel),
      mix(active?.176:.036,.555-.047*art-tip.y+.014*sin(.5*arc),ease(travel,0,.81)),
      mix(-.081,z-tip.z,travel))
    ground(.0378,jug.visible&&!active)
    level.visible=active
    if(!active)return
    hands.follow(jug)
    hands.right(jug,.244,.16,.036,.154,-.114,.91)
    level.material.color.set(c)
    levelAt(travel,f,t)
    tip.add(jug.position)
    // 피처 안쪽 수면부터 줄기를 시작해 입술과 줄기 사이에 틈이 생기지 않게 한다.
    flow(amount,tip.x+(water?.009:0),tip.y+(water?.009:0),tip.z,y,water?-.041-.017*travel:-.048,.008,water?.0195:.022-.009*art,c,t,water)
  }
}

function syrups(parent,flow,hands){
  const dispenser=group(parent)
  const caramel=new T.MeshPhongMaterial({color:'#d28836',shininess:64})
  turned(dispenser,caramel,[[.011,0],[.015,.043],[.024,.079],[.052,.095],
    [.072,.11],[.079,.132],[.079,.286],[.072,.303],[0,.305]])
  pot(dispenser,iron,0,.086,0,.055,.055)
  rim(dispenser,steel,.056,.003,.061)
  pot(dispenser,cream,0,.199,0,.0796,.074)
  const logo=oval(dispenser,caramel,0,.197,.079,.022,.031,.004)
  const tones={choco:'#51271e',vanilla:'#c37529',berry:'#cf2340'}
  return (key,f,t,y,amount)=>{
    const c=tones[key]
    dispenser.visible=!!c
    if(!c)return
    const travel=ease(f,0,.165)*(1-ease(f,.866,1))
    dispenser.position.set(-.056-.338*(1-travel)+.041*cos(f*TAU*3),.557-.273*(1-travel),-.039+.041*sin(f*TAU*3))
    dispenser.rotation.z=.149+.641*travel+.065*sin(23*f)
    hands.follow(dispenser)
    hands.left(dispenser,-.095,.222,.055,-.64,-.135,.735)
    caramel.color.set(c)
    logo.rotation.z=-.35
    const p=dispenser.position
    flow(amount,p.x,p.y,p.z,y,.022,.008,key==='berry'?.019:.012,c,t)
  }
}

function workspace(parent,chrome){
  // 스푼은 깨끗한 천 위에 두고 저울과 잔을 놓을 중앙은 비운다.
  const rubber=group(parent,-.704,.02,0)
  box(rubber,iron,0,0,0,.634,.026,.447)
  const ribs=new T.InstancedMesh(new T.BoxGeometry(.009,.009,.393),new T.MeshLambertMaterial({color:'#3d5453'}),15)
  const matrix=new T.Matrix4()
  for(let i=-7;i<=7;i++)ribs.setMatrixAt(i+7,matrix.makeTranslation(i*.038,.018,0))
  rubber.add(ribs)
  const fabric=group(parent,.774,.012,-.015)
  fabric.rotation.y=-.17
  const textile=new T.MeshLambertMaterial({color:'#f6e9cc'})
  box(fabric,textile,0,0,0,.475,.023,.669)
  box(fabric,cream,-.024,.017,.01,.459,.014,.657)
  for(const j of [-1,1]){
    box(fabric,mint,0,.027,j*.247,.4,.005,.034)
    box(fabric,jade,0,.027,j*.277,.409,.005,.011)
  }
  const spoon=group(fabric,.005,.052,.149)
  spoon.rotation.y=-.364
  oval(spoon,chrome,.13,0,0,.072,.016,.052)
  oval(spoon,chrome,-.034,0,0,.133,.007,.015)
  oval(spoon,chrome,-.145,0,0,.049,.009,.021)
  shadow(parent,-.678,.003,.04,.962,.701)
  shadow(parent,.78,.003,0,.788,.916)
}
function scoop(parent,chrome,hands){
  const bucket=group(parent)
  const steelCup=new T.CylinderGeometry(.116,.094,.263,29,1,true,0,PI)
  const bottom=mesh(bucket,steelCup,chrome,0,0,0)
  bottom.rotation.z=-PI/2
  pot(bucket,chrome,-.128,0,0,.095,.014).rotation.z=-PI/2
  pot(bucket,jade,-.218,.013,0,.022,.179,.027).rotation.z=-PI/2
  return (key,f)=>{
    bucket.visible=key==='ice'
    if(!bucket.visible)return
    const k=ease(f,0,.174)*(1-ease(f,.77,.996))
    bucket.position.set(-.239-(1-k)*.13,.713-.342*(1-k),.012)
    bucket.rotation.set(.19,.114,-.114-.396*k)
    hands.follow(bucket)
    hands.left(bucket,-.226,.049,.038,-.615,-PI/2,.97)
  }
}
function steam(parent){
  const mat=new T.ShaderMaterial({
    transparent:true,depthWrite:false,uniforms:{time:{value:0},power:{value:0}},
    vertexShader:'varying vec2 p;void main(){p=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec2 p;uniform float time,power;
      void main(){
        float u=4.*(p.x-.5),y=p.y;
        float drift=sin(7.*y-time*1.8)*.39*y+.18*sin(y*12.-time*2.);
        float w=.83+.89*y;
        float bend=.19*sin(8.*y-time*2.12)+.11*sin(16.*y-time*2.84);
        float left=(u-.85*drift+.79+bend)/w;
        float right=(u+.66*drift-.52-.21*sin(y*10.-time*1.63))/w;
        float a=.79*exp(-25.*left*left)+.59*exp(-27.*right*right);
        float veil=.14*exp(-1.87*left*left)+.112*exp(-1.43*right*right);
        float vapour=(veil+a*(.73+.22*sin(y*15.-time*3.1)))*smoothstep(0.,.2,y)*(1.-smoothstep(.34,.985,y));
        gl_FragColor=vec4(1.,.962,.879,power*vapour);
      }`
  })
  const haze=mesh(parent,new T.PlaneGeometry(.419,.382),mat,0,.44,-.051)
  haze.name='따뜻한 김'
  haze.renderOrder=10
  return (t,y,active,weather)=>{
    haze.visible=active
    if(!active)return
    haze.position.y=y+.177
    haze.scale.y=weather==='pour'?1.31:1
    mat.uniforms.time.value=t
    mat.uniforms.power.value=weather==='pour'?.78:weather==='heat'?.58:weather==='rain'?.41:.34
  }
}
function condensation(parent,straight=false){
  const geo=new T.SphereGeometry(1,8,5)
  const spots=new T.InstancedMesh(geo,glass('#e7fbfe',.5),48)
  const dummy=new T.Object3D()
  for(let i=0;i<48;i++){
    const y=.057+.33*((i*13)%47)/47
    const a=(i%2?1:-1)*(.612+.673*(.5+.5*cos(i*2.351)))
    const r=straight?.168+.044*y:.144+.118*y,k=.0017+.0028*Math.abs(cos(i*1.435))
    dummy.position.set(r*sin(a),y,r*cos(a))
    dummy.scale.set(k,k*1.35,k)
    dummy.updateMatrix()
    spots.setMatrixAt(i,dummy.matrix)
  }
  spots.renderOrder=7
  spots.visible=false
  parent.add(spots)
  return spots
}
function berries(parent){
  const bits=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshLambertMaterial(),32)
  const tmp=new T.Object3D()
  for(let i=0;i<32;i++){
    const a=i*2.4,h=.039+(i%7)*.012
    const r=.136+h*.113
    tmp.position.set(r*sin(a),h,r*cos(a))
    tmp.rotation.set(i*1.8,i*.913,i*.567)
    tmp.scale.set(.016+.007*sin(i),.014+.006*cos(i),.009)
    tmp.updateMatrix()
    bits.setMatrixAt(i,tmp.matrix)
    bits.setColorAt(i,new T.Color(i%3?'#b8283d':'#ee5260'))
  }
  parent.add(bits)
  return (value,visible,straight)=>{
    bits.visible=value>0&&visible
    const width=(.967+.033*value)*(straight?1.157:1)
    bits.scale.set(width,value,width)
    bits.position.y=.028*(1-value)+(straight?.029:0)
    bits.count=Math.round(value*32)
  }
}

export function makeDrinks(scene,actor){
  const root=group(scene,0,.941,0)
  root.name='새벽 한 잔 · 제조대'
  root.visible=false
  const setup=group(root),drinkRig=group(setup)
  const cups=vessels(drinkRig),covers=lids(drinkRig)
  const equipment=group(root),chrome=metalSurface()
  const sides=group(equipment)
  workspace(sides,chrome)
  const impact=new T.Vector2()
  const flow=stream(equipment,impact,chrome.matcap),twin=stream(equipment)
  const hands=workHands(equipment,actor)
  const pull=espresso(equipment,chrome,flow,twin,hands),pour=pitcher(equipment,chrome,flow,hands)
  const sauce=syrups(equipment,flow,hands),drop=scoop(equipment,chrome,hands)
  const vapor=steam(drinkRig),fruit=berries(drinkRig)
  const {saucer,scale,contact}=tableware(setup)
  const needle=dial(scale)
  const updateLiquid=drink(drinkRig,impact),ice=iceTray(drinkRig)
  const drops=condensation(cups.cold),mistDrops=condensation(cups.glass,true)
  const amt={shot:0,milk:0,oat:0,dairy:0,water:0,berry:0,choco:0,vanilla:0,foam:0,ice:0}
  const keys=Object.keys(amt)
  function update({t=0,mode,recipe,steps=[],pouring=null,live=null,next=null,inspect=0,lid=false,aspect=1,weather='clear',placement=null,matching=false}){
    // 조기 반환보다 먼저 지워 서빙·타이틀 컵에 이전 손 음영이 남지 않게 한다.
    hands.clear()
    const serve=!!placement
    root.visible=!!recipe&&(mode==='brew'||serve)
    if(!root.visible)return
    const kind=cupFor(recipe)
    const handled=kind==='mug'||kind==='glass'
    const cup=sizes[kind]
    const action=pouring?.key??live?.key,f=T.MathUtils.clamp(pouring?.f??live?.fraction??0,0,1)
    const tool=action||next
    setup.visible=tool!=='heat'
    if(serve&&!steps.length)steps=stepsOf(recipe)
    for(const k of keys){
      amt[k]=steps.includes(k)?1:action===k?ease(f,k==='shot'?.427:.16,.88):0
    }
    amt.dairy=Math.max(amt.milk,amt.oat)
    for(const k in cups)cups[k].visible=k===kind
    const surface=cups[kind]
    const syrup=amt.vanilla>.78,oat=amt.oat>.78,marked=syrup||oat
    surface.getObjectByName('해돋이 로고').visible=!matching&&kind!=='glass'
    surface.getObjectByName('해돋이 로고').rotation.y=marked?-.472:-.088
    for(const key of ['vanilla','oat']){
      const sticker=surface.getObjectByName(key)
      sticker.visible=!matching&&(key==='vanilla'?syrup:oat)
      const offset=syrup&&oat?(key==='vanilla'?.042:-.042):0
      sticker.position.y=(handled?.221:kind==='cold'?.208:.199)+offset
      sticker.scale.setScalar(1)
      sticker.scale.x=sticker.scale.z=(kind==='glass'?1.021:1.035)+offset*.51
    }
    // 제조 확대 화면과 실제 카운터에서 같은 잔, 내용물과 표시를 이어 쓴다.
    if(serve){
      root.position.copy(placement.point)
      root.scale.setScalar(placement.scale)
      root.rotation.y=placement.turn
    }else{
      root.position.set(0,.941,0)
      root.scale.setScalar(1)
      root.rotation.y=0
    }
    contact.visible=!serve||placement.point.y<.95
    const finish=recipe.toGo?0:action==='finish'?ease(f,.058,.944):serve||lid||steps.includes('finish')?1:0
    scale.visible=!serve
    saucer.visible=(finish>0||tool==='finish')&&mode!=='title'
    saucer.position.set(-.458*(1-finish),serve?0:.055,.139*(1-finish))
    saucer.scale.set(.99,1,.99)
    const sole=kind==='cold'?.011:.006
    drinkRig.position.y=(serve?0:.055)+.021*finish+.127*sin(finish*PI)-sole
    if(mode==='serve'&&!matching&&kind==='paper')hands.shade(drinkRig,-1,-1,placement.scale)
    const lidF=action==='lid'?ease(f,.09,.87):serve||lid||steps.includes('lid')?1:0
    const closed=recipe.toGo&&lidF>0
    const showCover=closed||tool==='lid'
    covers.iced.visible=showCover&&recipe.cold
    covers.hot.visible=showCover&&!recipe.cold
    const cover=recipe.cold?covers.iced:covers.hot
    const over=serve?1:ease(f,0,.342)
    cover.position.y=cup.height-.001+.28*(1-lidF)-.201*(1-over)
    cover.position.x=.092*(1-lidF)+.247*(1-over)
    cover.position.z=-.114*(1-over)
    cover.rotation.z=.26*(1-lidF)-.522*(1-over)
    const flowing=action&&!['finish','lid','ice','heat'].includes(action)?(action==='shot'?ease(f,.427,.493):ease(f,.166,.269))*(1-ease(f,.79,.865)):0
    const y=updateLiquid(t,cup,amt,flowing,recipe,action)
    drops.visible=kind==='cold'&&amt.ice>.56
    mistDrops.visible=kind==='glass'&&amt.ice>.56
    ice(amt.ice,y,t)
    const hotPour=action==='water'&&!recipe.cold&&flowing>.01
    vapor(t,hotPour?Math.max(y,cup.height-.057):y,!recipe.cold&&!closed&&(hotPour||y>.13&&!flowing),hotPour?'pour':weather)
    fruit(amt.berry,recipe.cold,kind==='glass')
    equipment.visible=!serve
    if(!serve){
      const target=y+drinkRig.position.y
      needle(live&&!['lid','finish','heat'].includes(action)?live:null)
      hands.reset(live?.drag||pouring?.carry,live?1:1-ease(f,.12,.296))
      const gripY=drinkRig.position.y+.156
      // 손목에서 일정 거리만 빼면 얇은 종이컵은 손가락이 관통한다.
      // 왼손 손끝 네 개와 엄지가 각 용기의 바깥 면에 닿는 각도다.
      const steady=(side=-1)=>{
        const hold=side===1?hands.right:hands.left
        if(kind==='mug')hold(null,side*.281,gripY+.015,.127,side*.025,side*.084,.03,.246)
        else if(kind==='glass')hold(null,side*.254,gripY+.025,.123,side*.025,side*.144,.03,.229)
        else if(kind==='cold')hold(null,side*.242,gripY+.023,.094,side*.025,-side*.01,.03,.44)
        else{
          hands.brace(side,drinkRig.position.y)
          hands.shade(drinkRig,side)
        }
      }
      if(!tool&&inspect>.5){
        steady()
      }else if(tool==='lid'){
        hands.follow(cover)
        steady()
        hands.right(cover,.143,.15,.089,.836,1.4,.37,.026,2.06,false,drinkRig.position.y)
      }else if(tool==='finish'){
        hands.follow(saucer)
        hands.left(saucer,-.37,.067,.149,-.251,-1.021,.105,.182,1.83)
        hands.right(null,kind==='mug'?.38:.35,gripY+.054,.055,.94,-.083,.91)
      }else if(['water','milk','oat','foam'].includes(tool)){
        steady()
      }else if(tool&&tool!=='heat'){
        if(handled)hands.right(null,kind==='mug'?.353:.322,gripY+.018,.117,.68,-.53,.4,.273)
        else steady(1)
      }
      flow();twin()
      const compact=aspect<1.93||tool==='heat'||tool==='finish'||tool==='lid'
      sides.visible=!compact
      pull(tool,f,t,target,flowing,compact,recipe,live)
      pour(tool,f,t,target,flowing,compact,recipe)
      sauce(tool,f,t,target,flowing)
      drop(tool,f)
    }
  }
  return {update,cups,chrome,setup,paperGrip:hands.paper}
}
