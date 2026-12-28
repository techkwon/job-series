import * as T from './vendor/three.module.js'
import {sculpt} from './minjae.js'
import {decal,plane,words} from './kit.js'

const {sin,cos,PI,abs}=Math,tau=2*PI
const v=(x,y,z)=>new T.Vector3(x,y,z)
const clay='#fff6df',gold='#e4ad59',navy='#1d3340',tea='#1e675c'
const finish=(glint,sharp)=>new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,specular:glint,shininess:sharp})
const glaze=finish('#655145',48),silver=finish('#a4b4c2',83)
const pool=new Map()

// 회전 단면과 둥근 직사각 단면을 같은 정점색 메시로 묶는다.
function turn({grid},rows,n=36,x=0,z=0){
  grid(n,rows.length-1,(u,_t,j)=>{
    const [r,y,c]=rows[j],a=tau*u-PI
    return [v(x+r*sin(a),y,z+r*cos(a)),c]
  })
}
function round({grid},rows,n=32){
  const raised=(x,p)=>abs(x)<1e-7?0:Math.sign(x)*abs(x)**p
  grid(n,rows.length-1,(u,_t,j)=>{
    const [rx,y,rz,c,p=.24]=rows[j]
    const a=u*tau-PI
    return [v(rx*raised(sin(a),p),y,rz*raised(cos(a),p)),c]
  })
}
function blade({grid},color,x,y,z,len,w,angle,arch=0,tilt=0){
  grid(6,2,(u,t)=>{
    const a=(u-.5)*len,b=(t-.5)*w*(.8+.24*sin(PI*u))
    return [v(x+a*cos(angle)-b*sin(angle),y+arch*sin(PI*u)+tilt*(u-.5),z+a*sin(angle)+b*cos(angle)),color]
  })
}
function servingTray(d,w,z,rim,inside){
  round(d,[[0,0,0,navy],[w-.028,0,z-.028,navy],[w-.008,.007,z-.008,rim],[w,.033,z,rim],
    [w,.038,z,gold],[w-.002,.04,z-.002,clay],[w-.01,.04,z-.01,rim],
    [w-.013,.037,z-.013,rim],[w-.023,.014,z-.023,inside],[w-.032,.012,z-.032,inside],[0,.012,0,inside]],48)
}
function purse(d,body,shade,trim){
  const {sweep,oval,panel}=d
  round(d,[[0,0,0,shade],[.146,0,.061,shade],[.155,.015,.067,shade],[.152,.043,.068,body],
    [.14,.16,.05,body],[.134,.185,.042,body],[.133,.19,.04,trim],[.129,.185,.037,shade],[0,.18,0,shade]])
  for(const side of [-1,1]){
    sweep(shade,[[-.079,.154,.047*side],[-.076,.224,.046*side],[-.046,.272,.041*side],[0,.283,.039*side],
      [.046,.272,.041*side],[.076,.224,.046*side],[.079,.154,.047*side]],.009,.007,[0,0,1],false,21,7)
    for(const x of [-.08,.08]){
      oval(gold,x,.171,side*.049,.012,.015,.004,0,9,6)
      oval(shade,x,.15,side*.053,.01,.021,.004,0,9,6)
    }
    sweep(trim,[[-.133,.025,.05*side],[-.098,.018,.066*side],[0,.018,.069*side],[.098,.018,.066*side],[.133,.025,.05*side]],.0025)
  }
  panel(shade,[[-.124,.168,.054],[.124,.168,.054],[.121,.12,.059],[0,.074,.073],[-.121,.12,.059]])
  sweep(trim,[[-.122,.121,.06],[0,.078,.075],[.122,.121,.06]],.002)
  oval(gold,0,.092,.076,.022,.017,.006)
  oval('#97683f',0,.09,.082,.012,.006,.002)
  oval('#ffe6a4',0,.093,.084,.011,.004,.002)
}

// 수저의 긴 축은 z이며 손잡이가 손님 쪽(+z)으로 온다.
function utensil(d,kind,x=0,y=0){
  const {grid,sweep}=d
  const knife=kind==='knife'
  const shape=[[.115,.001],[.113,.008],[.106,.011],[.082,.01],[.04,.008],[-.01,.006],[-.046,.006]]
  if(knife)shape.push([-.063,.012],[-.096,.012],[-.111,.009],[-.115,.002])
  grid(10,shape.length-1,(u,_t,j)=>{
    const [z,w]=shape[j],a=u*tau,edge=knife&&j>6
    const c=['#d3dae1','#eafaff','#94a0aa','#8a9ea4','#415668','#aebdca','#f8ebc7','#eeffff','#a6abb8','#6b8b9b','#d3dae1'][Math.round(u*10)]
    const trim=j===2||j===4&&Math.sin(a)>.68
    return [v(x+w*cos(a)+(edge?-.006:0),y+.004+.004*(edge?0:1)+.003*sin(a),z),trim?gold:c]
  })
  for(const dz of [.08,.097]){
    const width=dz>.09?.01:.0095
    sweep(gold,[[x-width,y+.009,dz],[x,y+.012,dz],[x+width,y+.009,dz]],.0018,.0012,[0,0,1],false,6,5)
  }
  if(knife)return
  if(kind==='fork'){
    for(let j=0;j<4;j++){
      const dx=(j-1.5)*.009
      sweep(j%2?'#bdd1d9':'#e5f3f3',[[x,y+.008,-.041],[x+dx,y+.008,-.066],[x+dx,y+.012,-.108],[x+dx,y+.013,-.115]],
        .003,.002,[0,1,0],t=>t<.65?1:1-(t-.65)*2.4,8,6)
    }
    return
  }
  grid(24,6,(u,t)=>{
    const a=u*tau
    const c=t===1?'#eef8ff':cos(a)>.28?'#7c9aa9':cos(a)<-.38?'#b3c8d4':'#e8edeb'
    return [v(x+.023*t*sin(a)*(1-.13*cos(a)),y+.001+.011*t*t-.003*t*cos(a),-.08+.035*t*cos(a)),c]
  })
}

function caution(root){
  const sign=sculpt('접이식 미끄럼 안내판',({panel,sweep,oval})=>{
    const amber='#ffb526'
    for(const s of [-1,1]){
      const z=y=>s*(.162-.25*y)
      const p=(x,y)=>[x,y,z(y)]
      panel(amber,[p(-.17,.115),p(.17,.115),p(.148,.566),p(-.148,.566)])
      for(const j of [-1,1]){
        sweep('#ffb728',[p(j*.169,.014),p(j*.147,.548),p(j*.143,.607)],.021,.014,[0,0,1],false,5,6)
        sweep(navy,[p(j*.171,.009),p(j*.169,.047)],.024,.016,[0,0,1],false,2,8)
      }
      sweep('#fec844',[p(-.15,.606),p(.15,.606)],.02,.012,[0,0,1],false,2,7)
      for(const h of [.145,.533])sweep('#df7e19',[p(-.147,h),p(.147,h)],.008,.01,[0,0,1],false,2,6)
    }
    oval('#805132',0,.612,0,.163,.018,.018,0,18,6)
  },glaze)
  root.add(sign)
  if(typeof document==='undefined')return
  const paper=decal((g,w,h)=>{
    g.fillStyle='#ffcb35';g.fillRect(0,0,w,h)
    g.strokeStyle=navy;g.lineCap='round';g.lineJoin='round';g.lineWidth=17
    g.beginPath();g.moveTo(186,20);g.lineTo(20,296);g.lineTo(352,296);g.closePath();g.stroke()
    g.beginPath();g.arc(214,132,24,0,tau);g.fillStyle=navy;g.fill()
    g.lineWidth=22
    for(const points of [[[212,173],[167,219],[218,229],[241,258]],[[244,182],[161,165],[153,131]],[[166,218],[104,239],[92,216]]]){
      g.beginPath()
      for(const pt of points)g.lineTo(...pt)
      g.stroke()
    }
    g.lineWidth=8;g.beginPath();g.moveTo(88,270);g.lineTo(168,270);g.stroke()
    words(g,'미끄럼',186,367,90,navy,318)
    words(g,'주 의',186,451,75,navy,314)
  },372,520)
  for(const s of [-1,1]){
    const o=plane(root,paper,0,.338,s*.081,.256,.369)
    o.rotation.set(-Math.atan(.25),s===1?0:PI,0,'YXZ')
  }
}

export function prop(name){
  if(!pool.has(name)){
    const root=new T.Group()
    root.name=name
    if(name==='caution')caution(root)
    else{
      const entry=items[name]
      if(!Object.hasOwn(items,name))throw new Error('소품 이름 확인 필요 · '+name)
      const [label,draw,material]=entry
      root.add(sculpt(label,draw,material))
      if(name==='glass'||name==='glassBad')addGlass(root)
      if(name==='glassBad')addRimMark(root)
    }
    // 의자나 쟁반에 바로 올려도 뜨지 않도록 복제할 원본에서만 접지면을 맞춘다.
    const b=new T.Box3().setFromObject(root,true),offset=b.getCenter(v(0,0,0))
    offset.y=b.min.y
    const scale=v(1,1,1)
    if(name==='caution')scale.y=.63/(b.max.y-b.min.y)
    if(name==='bag')scale.set(1,.48/(b.max.y-b.min.y),.26/(b.max.z-b.min.z))
    for(const obj of root.children){
      obj.position.sub(offset).multiply(scale)
      obj.scale.multiply(scale)
    }
    pool.set(name,root)
  }
  return pool.get(name).clone()
}

// 좌석마다 같은 정점과 재질을 공유한다. 컵 몸체와 반짝이는 두께는 별도로 그린다.
// 투과되는 벽과 돌리는 방향에 따라 달라지는 창가의 빛을 한 번에 그린다.
// 조명마다 별도 텍스처나 후처리 화면을 만들지 않는다.
const glassMaterial=new T.ShaderMaterial({
  side:T.DoubleSide,transparent:true,depthWrite:false,
  vertexShader:`
    varying vec3 n,v;
    varying float facet;
    void main(){
      vec4 local=vec4(position,1.);
      vec3 direction=normal;
      #ifdef USE_INSTANCING
        local=instanceMatrix*local;
        direction=mat3(instanceMatrix)*normal;
      #endif
      vec4 p=modelViewMatrix*local;
      v=-p.xyz;
      n=normalMatrix*direction;
      facet=atan(position.z,position.x);
      gl_Position=projectionMatrix*p;
    }`,
  fragmentShader:`
    varying vec3 n,v;
    varying float facet;
    void main(){
      vec3 normal=normalize(n),eye=normalize(v);
      vec3 ray=reflect(-eye,normal);
      float edge=pow(max(0.,1.-abs(dot(normal,eye))),1.73);
      float line=pow(max(cos(facet*14.),0.),17.);
      float windowLight=pow(max(0.,1.-abs(ray.x-.37)*3.6),3.);
      float band=pow(max(0.,1.-abs(ray.x+.54)*4.8),4.);
      float shine=windowLight+band*.81+line*.19;
      vec3 color=mix(vec3(.108,.285,.343),vec3(.87,1.,1.),edge*.77+shine);
      gl_FragColor=vec4(color,.154+edge*.35+shine*.38);
      #include <colorspace_fragment>
    }`
})
function addGlass(root){
  const wall=sculpt('투명한 유리 몸체',d=>turn(d,[
    [.039,.006,clay],[.04,.019,clay],[.0514,.176,clay],[.0486,.177,clay],
    [.036,.02,clay],[0,.015,clay]
  ],32),glassMaterial)
  wall.castShadow=false
  wall.renderOrder=1
  root.add(wall)
}
function glass(d){
  const {sweep}=d
  // 바닥의 두꺼운 굴절선과 창문 반사는 입이 닿는 검사면보다 낮게 둔다.
  turn(d,[[0,0,'#a2b8bb'],[.036,0,'#48737b'],[.0397,.002,'#e8fafb'],[.0402,.005,'#edfef7'],
    [.0404,.008,'#568295'],[.0405,.011,'#3e6472'],[.0405,.014,'#dff9fb'],[.039,.016,'#86adba'],
    [.0359,.017,'#e6fff7'],[.029,.016,'#b1ccd5'],[0,.015,'#94b8bd']],32)
  const crescent=Array.from({length:7},(_,i)=>{
    const a=-1.48+.24*i
    return [.0407*sin(a),.013+.0016*sin(i*PI/6),.0407*cos(a)]
  })
  sweep('#fffff6',crescent,.0017,.0012,[0,0,1],true,11,4)
  turn(d,[[.05,.174,'#6b939b'],[.052,.176,'#d5eff0'],[.051,.18,'#ffffff'],
    [.049,.18,'#f8f9e4'],[.048,.176,'#81a7b3']],32)
  for(let j=0;j<14;j++){
    const a=j*tau/14+.74
    sweep(j%3?'#d7ebe8':'#fffefa',[[.04*sin(a),.009,.04*cos(a)],[.041*sin(a),.034,.041*cos(a)],
      [.044*sin(a),.065+.011*sin(7*a),.044*cos(a)]],.0012,.001,[sin(a),0,cos(a)],true,4,4)
  }
  for(const a of [-.89,.96,2.59]){
    sweep('#f8fff3',[[.041*sin(a),.04,.041*cos(a)],[.046*sin(a),.105,.046*cos(a)],[.051*sin(a),.17,.051*cos(a)]],
      .0025,.0012,[sin(a),0,cos(a)],true,8,5)
  }
}

// 검사대에서는 잔 모델을 1.29배 확대한다. 네 손가락은 뒷면, 엄지는 앞면을 타며 입구 아래에서 멈춘다.
export function inspectionGrip(){
  return sculpt('잔 아랫부분을 감싼 손',({sweep,oval})=>{
    const warm='#d48260',skin='#ecaa83',peach='#ffc89f'
    const finger=(points,r)=>{
      sweep((t,a)=>new T.Color(skin).lerp(new T.Color(peach),.35+.31*cos(a))
        .lerp(new T.Color(warm),.31*Math.exp(-(((t-.6)/.054)**2))),points,r,r,[0,1,0],t=>1.09-.28*t,17,12)
      const [x,y,z]=points.at(-1)
      oval(peach,x,y,z,.819*r,.801*r,.819*r,0,10,7)
    }
    for(let n=0;n<4;n++){
      const h=.1055-.0197*n,r=.0097-.00049*n
      const radius=.04*1.29+(h-.019*1.29)*.0726+r*1.066+.00112
      const curve=Array.from({length:9},(_,k)=>{
        const a=1.39+(1.878-.141*n)*k/8
        return [radius*sin(a),h+.002*sin(PI*k/8),radius*cos(a)]
      })
      finger([[.093,.078+(h-.078)*.66,.041],[.075,h,.026],...curve],r)
    }
    sweep(skin,[[.084,.075,.018],[.086,.079,.039],[.096,.083,.075],[.126,.089,.119]],.028,.039,
      [0,1,0],t=>.874+.143*sin(t*PI),12,13)
    oval(skin,.079,.083,.06,.024,.026,.032,-.24,11,8)
    finger([[.088,.079,.075],[.068,.089,.073],[.045,.094,.067],[.02,.094,.069],[.002,.091,.073],[-.014,.086,.07]],.0141)
    oval('#ffdfce',-.007,.088,.0828,.0082,.0056,.0015,.335,10,6)
    const arm=t=>[.125+.29*t,.089+.104*t,.113+.473*t]
    sweep(skin,[[.108,.087,.093],arm(0),arm(.16)],.031,.029,[0,1,0],t=>.815+.296*t,8,14)
    sweep((t,a)=>new T.Color('#f9e9d0').lerp(new T.Color('#cbb499'),.13+.12*cos(a*4-4*t)),
      [.173,.215,.289,.487,.946,1.87,3.9].map(arm),.055,.052,[0,1,0],t=>.91+.72*t+.022*sin(t*33),24,19)
    sweep('#76364c',[.094,.125,.165,.205].map(arm),.053,.049,[0,1,0],t=>.887+.106*t,6,21)
    for(const t of [.123,.184])sweep('#ddb272',[arm(t),arm(t+.008)],.054,.05,[0,1,0],false,1,21)
    const [x,y,z]=arm(.158)
    oval('#fee2a2',x,y+.049,z,.008,.004,.008,0,10,6)
  })
}

// 자국은 유리면의 곡률을 따라가며 양 끝에서 작은 흔적들로 흩어진다.
function addRimMark(root){
  const material=new T.ShaderMaterial({
    transparent:true,depthWrite:false,side:T.FrontSide,
    vertexShader:`
      varying vec2 tex;
      void main(){
        tex=uv;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec2 tex;
      float rimTrace(vec2 center,vec2 size){
        vec2 v=(tex-center)/size;
        return 1.-smoothstep(.55,1.,dot(v,v));
      }
      void main(){
        float u=tex.x,v=tex.y;
        float stain=rimTrace(vec2(.38,.73),vec2(.257,.22))+.82*rimTrace(vec2(.628,.70),vec2(.156,.166));
        stain+=.54*rimTrace(vec2(.268,.555),vec2(.123,.108))+.69*rimTrace(vec2(.825,.826),vec2(.064,.127));
        stain+=.7*rimTrace(vec2(.56,.464),vec2(.04,.098))+.64*rimTrace(vec2(.111,.81),vec2(.041,.083));
        stain+=.95*rimTrace(vec2(.238,.958),vec2(.031,.044))+.81*rimTrace(vec2(.785,.58),vec2(.033,.051));
        stain+=.72*rimTrace(vec2(.607,.939),vec2(.04,.036))+.82*rimTrace(vec2(.371,.375),vec2(.021,.038));
        float streak=.68+.15*sin(101.*u+4.*v)+.17*cos(49.*u-14.*v);
        float alpha=min(.94,stain*streak+.3*stain);
        if(alpha<.038)discard;
        vec3 tint=mix(vec3(.216,.038,.025),vec3(.632,.167,.056),v*.6+.24*cos(13.*u));
        gl_FragColor=vec4(tint,alpha);
        #include <colorspace_fragment>
      }`
  })
  const outer=new T.Mesh(new T.CylinderGeometry(.0526,.051,.029,34,3,true,-.755,1.51),material)
  outer.position.y=.166
  outer.renderOrder=2
  root.add(outer)
}
function plate(d,y=0,n=36){
  const ring='#af7335'
  turn(d,[[0,y,'#decaa4'],[.082,y,'#c29e72'],[.084,y+.005,clay],[.105,y+.008,clay],
    [.139,y+.019,'#f3e7d5'],[.145,y+.021,ring],[.145,y+.024,'#f9d88b'],[.143,y+.026,clay],
    [.139,y+.026,clay],[.138,y+.026,ring],[.135,y+.025,ring],[.134,y+.025,clay],
    [.115,y+.022,clay],[.103,y+.016,'#efe3cf'],[.092,y+.013,'#fffaf0'],[0,y+.013,clay]],n)
}
function full(d){
  const {oval,grid}=d
  plate(d)
  // 주름진 잎 위로 소스와 과일, 연어를 영역별로 올린다.
  for(let j=0;j<5;j++){
    const a=j*.53+.07
    grid(6,4,(u,t)=>{
      const l=.03+.083*u,r=(t-.5)*.41
      return [v(l*sin(a+r),.022+.018*u*u+.005*cos(t*13+j)+.002*j,l*cos(a+r)),t<.51?'#6eae39':'#8fc44e']
    })
  }
  for(let j=0;j<3;j++){
    const x=-.056+j*.024,z=.015+j*.019
    oval('#fff6db',x,.036,z,.029,.016,.018,.07,15,7)
    oval('#ec6b35',x,.051,z,.036,.009,.018,.076,16,8)
    for(let k=-1;k<=1;k++)blade(d,'#ffc19a',x+.014*k,.0578,z,.031,.002,1.83,.002)
  }
  for(let j=0;j<3;j++){
    const a=j*2.094
    const x=-.04+.033*cos(a),z=-.047+.028*sin(a)
    oval('#86412b',x,.038,z,.029,.023,.027,0,14,8)
    oval('#b95323',x,.047,z,.027,.017,.025,0,14,8)
    for(let i=-1;i<=1;i++)blade(d,'#75301b',x+.01*i,.06,z,.031,.0025,1.8,.006)
  }
  for(let j=0;j<3;j++){
    const x=.028+j*.026,z=-.072+j*.012
    oval('#6c9e41',x,.032,z,.011,.027,.012,.1,9,6)
    for(let k=0;k<6;k++){
      const a=k*2.4,r=.012
      oval(k%2?'#377731':'#589c3b',x+r*cos(a),.053+k*.001,z+r*sin(a),.012,.012,.011,0,7,5)
    }
  }
  for(const [x,z] of [[.084,.028],[.048,.065]]){
    oval('#e53921',x,.053,z,.022,.023,.022,0,13,8)
    oval('#ff9775',x-.008,.071,z+.004,.006,.003,.005,0,8,5)
    for(let i=0;i<3;i++)blade(d,'#416433',x,.076,z,.02,.004,i*1.1)
  }
  for(let j=0;j<7;j++)blade(d,j%2?'#ffb92d':'#ec7723',.046+.003*j,.054+.002*j,-.016+j*.007,.069,.007,.28,.008)
}
function leftovers(d){
  const {grid,oval}=d
  plate(d)
  grid(33,4,(u,t)=>{
    const a=(u-.64)*PI*1.32,r=.056+.011*sin(3*a)+.019*t*sin(u*PI)*(.6+.39*sin(a*5))
    return [v(r*sin(a),.014,r*cos(a)),t<.5?'#ae582f':'#d18140']
  })
  for(let j=0;j<14;j++){
    const a=j*2.38,r=.02+.068*abs(cos(j*1.71))
    oval(j%2?'#c67732':'#a35835',r*sin(a),.015,r*cos(a),.004+.004*abs(sin(a)),.002,.004,0,7,4)
  }
  for(let j=0;j<3;j++)blade(d,'#93a642',-.042+.011*j,.016,-.042+.009*j,.041,.009,j*1.33,.004)
  oval('#d87629',.041,.016,.026,.015,.006,.012)
}

// 접힌 천 위로 산과 골이 번갈아 펼쳐진다. 리본은 접힌 폭이 가장 좁은 자리에 고정한다.
function napkin(d){
  const {grid,oval,sweep}=d
  for(const s of [-1,1])grid(20,8,(u,t)=>{
    const w=.023+.062*t,a=2*u-1
    const z=-.091*t+.01-.044*t*cos(PI*a*.5)
    const y=.012+.013*t+.049*t*(1-a*a)+.009*(1+cos(u*10*PI))+.002*s
    return [v(a*w,y,z),cos(u*10*PI)>.35?'#ffc6a9':s<0?'#ca6557':'#ee9178']
  })
  for(let j=-1;j<=1;j++)grid(5,3,(u,t)=>{
    const y=.014+.006*j+.009*sin(PI*u)
    return [v((u-.5)*.043+j*(.008+.024*t),y,.004+.103*t-.01*abs(j)),j?'#ec8a71':'#ffab89']
  })
  grid(26,2,(u,t)=>{
    const a=u*tau
    return [v(.042*sin(a),.022+.022*cos(a),-.014+t*.034),t===.5?'#da9841':gold]
  })
  for(const z of [-.014,.02]){
    const ring=Array.from({length:17},(_,j)=>[.042*sin(j*PI/8),.022+.022*cos(j*PI/8),z])
    sweep('#ffdc83',ring,.0015,.0015,[0,0,1],false,24,5)
  }
  oval(tea,0,.047,.003,.012,.005,.009)
  oval('#9eeecc',-.003,.051,.004,.004,.002,.003)
}

const items={
  plate:['금테 접시',plate,glaze],
  full:['뷔페 음식이 든 접시',full,glaze],
  used:['소스와 부스러기가 남은 접시',leftovers,glaze],
  stack:['쌓은 접시',d=>{for(let i=0;i<5;i++)plate(d,.014*i,i===4?32:24)},glaze],
  glass:['유리잔 광택',glass,silver],
  glassBad:['얼룩이 묻은 유리잔',glass,silver],
  napkin:['산호색 부채 냅킨과 금색 고리',napkin],
  fork:['포크',d=>utensil(d,'fork'),silver],
  knife:['나이프',d=>utensil(d,'knife'),silver],
  spoon:['스푼',d=>utensil(d,'spoon'),silver],
  tray:['연회용 쟁반',d=>servingTray(d,.44,.265,'#795335',navy),glaze],
  purse:['보랏빛 손가방',d=>purse(d,'#9d5d9d','#583461','#efb4b2')]
}

