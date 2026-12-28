import * as T from './vendor/three.module.js'
import {sculpt} from './minjae.js'
import {decal,plane,words} from './kit.js'

const {sin,cos,PI,abs}=Math,tau=2*PI
const v=(x,y,z)=>new T.Vector3(x,y,z)
const clay='#fff6df',gold='#e4ad59',navy='#1d3340',tea='#1e675c'
const finish=(glint,sharp)=>new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,specular:glint,shininess:sharp})
const glaze=finish('#655145',48),silver=finish('#a4b4c2',83)
const pool=new Map()
const contacts={
  noodle:[.225,.225,0,.34,.6],spicy:[.225,.225,0,.34,.6],
  dumpling2:[.25,.25,0,.52,.5],dumpling4:[.25,.25,0,.52,.5],dumpling:[.25,.25,0,.52,.5],kimchi:[.115,.115,0,.46,.5],sauce:[.095,.095,0,.45,.5],
  water:[.08,.08,0,.42,.55],bottle:[.1,.1,0,.48,.55],
  tray:[.52,.335,1,.8,.5],chop:[.066,.146,1,.74,.3],
  bag:[.235,.18,1,.7,.5],purse:[.2,.11,1,.68,.55]
}
const lacquer=finish('#80604f',72)
lacquer.name='옻칠'
lacquer.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
    vec3 trayEye=normalize(vViewPosition);
    vec3 trayBounce=normalize((vec4(reflect(-trayEye,normal),0.)*viewMatrix).xyz);
    float trayEdge=pow(1.-clamp(dot(normal,trayEye),0.,1.),5.);
    float trayWindow=smoothstep(.04,.52,trayBounce.y)
      *(.5+.5*smoothstep(-.35,.65,-trayBounce.x));
    outgoingLight+=vec3(1.,.83,.6)*trayWindow*(.05+.95*trayEdge)*.37;
    #include <opaque_fragment>`)
}
lacquer.customProgramCacheKey=()=>'diner-lacquer-1'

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
  // 옻칠 안쪽에 실금과 두 겹의 매화 문양을 새긴다.
  round(d,[[w-.031,.0132,z-.031,gold],[w-.034,.0132,z-.034,gold]],56)
  for(const u of [-1,1])for(const t of [-1,1]){
    const x=u*(w-.078),q=t*(z-.077)
    for(let j=0;j<5;j++){
      const a=j*tau/5
      blade(d,'#d8974a',x+.014*sin(a),.0136,q+.014*cos(a),.019,.009,PI/2-a)
    }
    d.oval(clay,x,.0137,q,.004,.001,.004,0,7,4)
  }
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
    return [v(x+w*cos(a)+(edge?.006:0),y+.004+.004*(edge?0:1)+.003*sin(a),z),j===2?gold:c]
  })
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
    if(contacts[name])root.userData.contact=contacts[name]
    pool.set(name,root)
  }
  return pool.get(name).clone()
}

// 국물 위의 국수는 굵기가 일정한 두 가닥을 서로 다른 반지름으로 감아 올린다.
function noodles(d,hot){
  const rim=hot?'#ad3929':'#16545a',accent=hot?'#ee7852':'#60a59a'
  const {grid,oval}=d
  turn(d,[[0,0,rim],[.078,0,rim],[.082,.006,rim],[.082,.017,clay],[.114,.028,'#c1bba7'],
    [.144,.049,clay],[.172,.083,clay],[.189,.109,clay],[.191,.115,rim],[.194,.117,rim],
    [.195,.121,clay],[.198,.127,clay],[.20,.13,rim],[.20,.135,rim],[.196,.137,accent],
    [.191,.134,clay],[.184,.12,clay],[.175,.106,clay],[.154,.077,clay],[.133,.061,clay],[0,.043,clay]],56)
  const broth=hot?'#ae3018':'#d99c44'
  turn(d,[[.001,.111,broth],[.177,.111,broth],[.177,.115,hot?'#e84416':'#f3bd4c'],[0,.115,broth]],44)
  grid(36,6,(u,t)=>{
    const a=(u-.5)*tau,r=.157*(1-t)
    return [v(r*sin(a),.111+.044*t,r*cos(a)),hot?'#ac311d':'#d8a345']
  })
  for(let k=0;k<2;k++)grid(202,6,(u,w)=>{
    const a=u*15*PI+k*PI,b=w*tau
    const r=.148-.125*u+.011*sin(3*a+u*9+k)+.006*sin(5*a-8*u)+.0045*cos(b)
    const y=.1185+u*.04+.003*cos(6*a+2*k)+.0042*sin(b)-.016*Math.max(0,1-18*u)
    const c=hot?(sin(b)>.25?'#ff7631':'#df4014'):(sin(b)>.25?'#fff2ad':'#e2b456')
    return [v(r*sin(a),y,r*cos(a)),c]
  })
  for(let j=0;j<6;j++){
    // 중심에서 서로 엇갈린 면발. 양끝이 먼저 감은 면 아래로 들어간다.
    const path=[]
    for(let k=0;k<=12;k++){
      const t=k/12,theta=(t-.5)*tau+j*1.711
      const r=.096-.054*sin(PI*t)+.008*sin(4*theta)
      path.push([r*sin(theta),.127+.034*sin(PI*t)+.004*cos(3*theta),r*cos(theta)])
    }
    d.sweep(hot?j%2?'#f25f1a':'#d43f16':j%2?'#fff3b5':'#ffe091',path,.004,.004,[0,1,0],false,32,5)
  }
  for(let j=0;j<9;j++){
    const a=j*2.41
    const r=.169-.011*(j%2)
    oval(hot?'#e84c16':'#ffd46c',r*sin(a),.116,r*cos(a),.006,.002,.004,0,6,4)
  }
  for(let j=-3;j<=3;j++){
    const off=j*.009
    blade(d,j%2?'#ffe674':'#f5a126',-.046+off*.52,.15+.004*cos(j),off+.022,.105-.006*sin(j),.013,.34+.11*cos(j),.017,.012)
    blade(d,j%2?'#257342':'#96c943',.048+off,.148+.004*cos(j),-.021+off*.48,.108+.01*cos(j),.012,1.83+.14*sin(6.84*j),.018,.003)
    blade(d,j%2?'#252d3a':'#204131',.031+off,.159+.0012*j,.042-off*.22,.071+.017*sin(3.71*j),.008,.88+.72*sin(4*j),.012,-.012)
  }
  for(let i=0;i<10;i++){
    const a=i*2.4,r=.096+.027*cos(i*3.1)
    const x=sin(a)*r,z=cos(a)*r
    const y=.122+.044*(.16-r)/.14
    turn(d,[[.009,y,'#447f32'],[.009,y+.005,'#87b63e'],[.006,y+.006,'#cde187'],[.005,y,'#539534']],9,x,z)
  }
  if(hot){
    oval('#fff3cc',-.048,.158,-.053,.053,.025,.043,-.17,24,10)
    oval('#ffa422',-.045,.18,-.051,.031,.009,.026,-.17)
    for(let j=0;j<22;j++){
      const a=j*2.4,r=.07+.055*cos(2.2*j)
      oval('#ffdd87',r*sin(a),.163-.153*r,r*cos(a),.003,.002,.0019,0,5,4)
    }
  }else{
    for(let j=0;j<6;j++)blade(d,j%2?'#e65018':'#ff8224',-.041+j*.013,.15,-.067,.073,.012,-.32,.012)
  }
}

function dumplings(d,count=5){
  const {grid}=d
  turn(d,[[0,0,tea],[.133,0,tea],[.136,.007,clay],[.175,.013,clay],[.201,.028,clay],
    [.21,.033,tea],[.21,.037,tea],[.205,.039,clay],[.196,.036,clay],[.19,.033,tea],[.187,.033,tea],
    [.16,.02,clay],[0,.018,clay]],52)
  for(let k=0;k<count;k++){
    const spin=k*tau/count+(count===2?1.528:.11)
    const point=(x,y,z)=>v(x*cos(spin)+z*sin(spin),y,-x*sin(spin)+z*cos(spin))
    grid(28,12,(u,t)=>{
      const a=PI*u,b=t*tau,fill=sin(a)**.71
      const x=.07*cos(a),y=.019+.032*(1+cos(b))*fill
      const z=.086+fill*(.03+.04*sin(b))
      const c=cos(b)>.4?'#fff2c9':cos(b)>-.33?'#ffe2aa':'#d6944b'
      return [point(x,y,z),c]
    })
    // 만두피의 이음매를 따라 일정 간격으로 주름의 앞뒤를 번갈아 꺾는다.
    grid(48,6,(u,t)=>{
      const a=PI*u,f=sin(a)**.68,fold=sin(6*tau*u+t*1.2)
      return [point(.068*cos(a),.021+(.046+t*.028+.003*fold)*f,
        .086+(.025+.006*fold+.008*t)*f),fold<0?'#f0bc76':'#fff2be']
    })
  }
  for(let j=0;j<8;j++)blade(d,j%2?'#52a553':'#276d3d',.015*sin(j),.022,.019*cos(j),.064,.02,j*1.14,.006)
}
function sideDish(d,kimchi){
  const r=kimchi?.085:.068,h=kimchi?.037:.046
  turn(d,[[0,0,tea],[.63*r,0,tea],[.66*r,.008,clay],[.81*r,h*.38,clay],[r,h-.008,clay],
    [r,h,tea],[r-.005,h+.002,tea],[r-.012,h-.005,clay],[r*.7,.012,clay],[0,.011,clay]],28)
  const {oval,grid}=d
  if(kimchi){
    oval('#cd4020',0,.024,0,.067,.016,.064)
    for(let j=0;j<10;j++){
      const a=j*2.41,radius=.051-.0048*j
      grid(6,4,(u,t)=>{
        const x=(u-.5)*.058,z=(t-.5)*.033,y=.028+j*.004+.004*cos(3*u)+.003*sin(t*9+j)
        return [v(x*cos(a)+(radius+z)*sin(a),y,-x*sin(a)+(radius+z)*cos(a)),t<.4?'#ffab4b':u<.64?'#dc4418':'#b92216']
      })
    }
    for(let j=0;j<3;j++)blade(d,'#4c8238',j*.009-.01,.067,.007*j,.043,.005,j*.7,.003)
  }else{
    turn(d,[[0,.036,'#792e19'],[.054,.036,'#6a180c'],[.054,.037,'#a42c1a'],[0,.037,'#68180f']],26)
    for(let j=0;j<15;j++){
      const a=j*2.45,r=.012+.0022*j
      oval(j%3?'#e9bd80':'#5ca043',r*sin(a),.038,r*cos(a),.004,.002,.0026,0,7,4)
    }
  }
}

function utensils(d){
  const {panel,sweep}=d
  const sheet=(x,z,w,h,y,c)=>panel(c,[[x,y,z],[x+w,y,z],[x+w,y,z+h],[x,y,z+h]])
  sheet(-.0525,-.13,.105,.26,0,'#fff0cd')
  sheet(-.0525,.077,.105,.021,.0002,tea)
  sheet(-.0525,.103,.105,.004,.0002,gold)
  utensil(d,'spoon',-.021)
  for(const x of [.017,.034]){
    sweep('#bccad4',[[x,.006,-.119],[x,.006,.081],[x,.006,.117]],.0047,.0047,[0,1,0],t=>.6+t*.4,5,7)
    sweep(navy,[[x,.006,.052],[x,.006,.116]],.005,.005,[0,1,0],false,2,7)
    sweep(gold,[[x,.006,.087],[x,.006,.092]],.0055,.0055,[0,1,0],false,2,7)
  }
}

function takeout(d){
  const {panel,sweep,oval}=d
  round(d,[[0,0,0,'#c3824b'],[.185,0,.13,'#bb703b',.12],[.182,.027,.129,'#e0a05a',.12],
    [.18,.323,.106,'#f3bd78',.12],[.177,.33,.103,'#e8a260',.12],[.164,.311,.1,'#9d562b',.12],[0,.303,0,'#af6838']],40)
  for(const s of [-1,1]){
    panel('#c48244',[[s*.184,.005,.121],[s*.183,.302,0],[s*.184,.005,-.121]])
    for(const x of [-.082,.082])oval('#69432c',x,.305,s*.113,.01,.01,.004)
    sweep('#704429',[[-.082,.304,s*.112],[-.076,.429,s*.079],[-.039,.47,s*.052],[.047,.47,s*.052],[.076,.429,s*.079],[.082,.304,s*.112]],
      .0065,.0065,[0,0,1],false,24,7)
  }
  // 식당 앞치마와 같은 보리 이삭과 국수 그릇.
  oval(navy,0,.161,.119,.088,.088,.008,0,24,10)
  for(let j=-1;j<=1;j++)sweep(clay,[[j*.023,.17,.13],[j*.023+.005,.19,.13],[j*.023,.214,.13]],.0035,.002,[0,0,1],false,8,5)
  oval(gold,0,.16,.128,.059,.007,.003)
  for(let j=0;j<14;j++){
    const a=j*PI/14,b=(j+1)*PI/14
    panel(clay,[[0,.154,.129],[.055*cos(a),.154-.04*sin(a),.129],[.055*cos(b),.154-.04*sin(b),.129]])
  }
  sweep(clay,[[-.027,.112,.129],[.027,.112,.129]],.004,.002,[0,0,1],false,2,6)
}

const items={
  noodle:['잔치국수',d=>noodles(d,false),glaze],
  spicy:['비빔국수',d=>noodles(d,true),glaze],
  dumpling:['주름만두 다섯 개',dumplings,glaze],
  dumpling2:['두 알 견본',d=>dumplings(d,2),glaze],
  dumpling4:['네 알 견본',d=>dumplings(d,4),glaze],
  sauce:['양념장',d=>sideDish(d,false),glaze],
  kimchi:['배추김치',d=>sideDish(d,true),glaze],
  chop:['종이 받침과 수저',utensils,silver],
  water:['물컵',d=>turn(d,[[0,0,'#7c939d'],[.035,0,'#5c7886'],[.039,.008,'#a5bac6'],[.044,.091,'#e1ebe7'],[.045,.095,'#728f99'],[.043,.097,'#fff5d3'],[.04,.094,'#5a757f'],[.039,.073,'#739ca9'],[.039,.074,'#b6e7f8'],[0,.074,'#87becf']]),silver],
  bottle:['보온 물병',d=>turn(d,[[0,0,navy],[.049,0,navy],[.057,.009,'#789aa3'],[.06,.022,'#c9e5d6'],[.06,.179,'#b5ddd9'],[.058,.201,'#f5fff6'],[.04,.219,'#aecccc'],[.039,.226,navy],[.044,.23,gold],[.045,.234,tea],[.045,.263,tea],[.041,.27,tea],[0,.27,tea]]),glaze],
  tray:['옻칠 쟁반',d=>servingTray(d,.46,.275,'#803d24','#583327'),lacquer],
  bag:['종이 포장 봉투',takeout],
  soup:['밀봉한 국물 용기',d=>{
    turn(d,[[0,0,'#9a5936'],[.103,0,'#9a5936'],[.105,.01,'#d69c60'],[.117,.106,'#ebba77'],[.125,.11,clay],[.125,.127,clay],[.121,.132,'#fffcef'],[.111,.132,clay],[.108,.126,'#efddb3'],[0,.126,'#fff0d0']])
    blade(d,tea,0,.133,0,.239,.036,.02)
    d.oval('#c5533c',0,.134,0,.029,.002,.029)
  },glaze],
  purse:['가죽 손가방',d=>purse(d,'#ac593a','#703327','#e99861')]
}

