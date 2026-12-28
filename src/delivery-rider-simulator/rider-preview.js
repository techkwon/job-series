import * as T from './vendor/three.module.js'
import {makeMinjae,sculpt} from './minjae.js'

const {PI,sin,cos,abs,sign}=Math
const circle=2*PI
const ink='#1a2430',rubber='#202733',iron='#414e59',steel='#aabac0',silver='#e4ecde'
const shell='#138678',mint='#55cbb5',deep='#155a58',cream='#fff1c9',sun='#ffb33f',carrot='#f26831'
const felt='#4a302c',leather='#874832'

// 한 차체 안의 고정 부품을 같은 메시로 묶는다. 바퀴 두 축은 좌우(z축)로 향한다.
function parts({grid,oval,panel,sweep}){
  const signed=(v,n)=>sign(v)*abs(v)**n
  function loft(c,rows,n=.75,segments=32){
    grid(segments,rows.length-1,(u,_v,i)=>{
      const [y,x,w,d,z=0]=rows[i],a=circle*u
      return [new T.Vector3(x+w*signed(sin(a),n),y,z+d*signed(cos(a),n)),c]
    })
  }
  function slab(c,x,y,z,w,h,d,r){
    const l=y-h/2,b=y+h/2,a=w/2,f=d/2
    loft(c,[[l,x,0,0,z],[l,x,a-r,f-r,z],[l+r,x,a,f,z],[b-r,x,a,f,z],[b,x,a-r,f-r,z],[b,x,0,0,z]],.24,20)
  }
  function hub(c,x,y,z,r,w,n=24){
    const rings=[[0,-w],[r,-w],[r,w],[0,w]]
    grid(n,3,(u,_v,i)=>{
      const [rad,h]=rings[i],a=u*circle
      return [new T.Vector3(x+rad*cos(a),y+rad*sin(a),z+h*.5),c]
    })
  }
  function rim(c,x,y,z,r,w,d=w,start=0,end=circle){
    grid(36,10,(u,v)=>{
      const a=start+(end-start)*u,b=v*circle,f=r+cos(b)*w
      return [new T.Vector3(x+f*cos(a),y+f*sin(a),z+d*sin(b)),c]
    })
  }
  return {oval,panel,sweep,loft,slab,hub,rim}
}

const axleY=.238,frontX=-.68,rearX=.643
function wheel(tools,x=0,y=0){
  const {rim,hub,sweep}=parts(tools)
  rim(rubber,x,y,0,.189,.049,.067)
  rim(iron,x,y,0,.146,.015,.046)
  for(const s of [-1,1]){
    rim(cream,x,y,.056*s,.176,.007)
    rim(steel,x,y,.047*s,.147,.009)
    for(let j=0;j<6;j++){
      const a=j*PI/3
      sweep(steel,[[x+.03*cos(a),y+.03*sin(a),s*.031],[x+.14*cos(a+.17),y+.14*sin(a+.17),s*.031]],.013,.009,[0,0,1],false,2,6)
    }
    hub(iron,x,y,.047*s,.102,.015)
    hub(steel,x,y,.058*s,.088,.012)
    for(let i=0;i<12;i++){
      const a=i*PI/6
      hub(iron,x+.072*cos(a),y+.072*sin(a),s*.065,.0065,.004,6)
    }
    hub(ink,x,y,s*.069,.048,.045)
    hub(silver,x,y,s*.094,.024,.012,6)
  }
  // 회전하는 타이어의 접지면과 공기 주입 밸브
  for(let i=0;i<20;i++){
    const a=i*circle/20
    const edge=[x+.227*cos(a-.111),y+.227*sin(a-.111)]
    sweep('#35404e',[[...edge,-.041],[x+.238*cos(a),y+.238*sin(a),0],[...edge,.041]],
      .0038,.0027,[cos(a),sin(a),0],false,4,5)
  }
  hub(ink,x+.128,y,.065,.007,.035,8)
  hub(sun,x+.128,y,.083,.007,.01,8)
}
function scooter(parked=true){
  const gloss=new T.MeshStandardMaterial({vertexColors:true,roughness:.42,metalness:.1,side:T.DoubleSide})
  return sculpt('골목 배달 스쿠터',tools=>{
    const {oval,sweep,loft,slab,hub,rim}=parts(tools)
    const y=axleY,front=frontX,rear=rearX
    if(parked)for(const x of [front,rear])wheel(tools,x,y)
    // 전면 머드가드, 앞 포크와 브레이크
    rim(deep,front,y,0,.255,.017,.092,.26,2.77)
    rim(shell,front,y,0,.262,.026,.092,.28,2.79)
    for(const s of [-1,1]){
      const z=s*.087
      sweep(steel,[[front,y,z],[-.561,.683,z]],.018)
      sweep(iron,[[front,y,z],[-.635,.415,z]],.027)
      sweep(cream,[[-.622,.443,z],[-.584,.597,z]],.023)
      rim(mint,front,y,s*.077,.272,.006,.007,1.95,2.74)
      hub(iron,front,y,z,.038,.035)
      hub(steel,front,y,s*.108,.021,.015,6)
      slab(carrot,-.593,.306,s*.064,.055,.077,.03,.009)
    }
    // 발판과 스탠드, 하부 장치
    slab(deep,-.045,.237,0,.943,.079,.367,.025)
    slab(mint,-.07,.27,0,.85,.044,.389,.014)
    slab(ink,-.059,.291,0,.786,.029,.36,.011)
    for(let i=0;i<8;i++)slab(iron,-.28+i*.048,.307,0,.02,.008,.325,.003)
    for(const s of [-1,1]){
      if(parked){
        sweep(iron,[[.13,.263,s*.078],[.06,.028,s*.145]],.019)
        slab(rubber,.053,.018,s*.143,.12,.027,.051,.005)
      }
      sweep(iron,[[.206,.30,s*.092],[rear,y,s*.107]],.043,.027)
      hub(steel,.247,.287,s*.116,.082,.065)
      hub(iron,.247,.287,s*.154,.059,.021)
      hub(ink,.247,.287,s*.169,.036,.019)
      sweep(ink,[[.325,.201,s*.141],[.555,.216,s*.154],[.84,.262,s*.154]],.051,.042)
      sweep(steel,[[.423,.20,s*.192],[.744,.247,s*.201]],.028,.009)
      for(const xx of [.476,.712])hub(iron,xx,.205+(xx-.45)*.14,s*.211,.009,.008,6)
    }
    // 유선형 주름을 따라 이어지는 오리지널 외장
    loft(shell,[[.292,.31,.082,.064],[.319,.431,.226,.127],[.372,.48,.315,.17],[.48,.497,.397,.205],
      [.565,.473,.44,.219],[.631,.45,.423,.208],[.673,.397,.368,.182],[.714,.32,.292,.143],[.722,.316,0,0]])
    for(const s of [-1,1]){
      const p=(x,h,z)=>[x,h,z*s]
      oval(mint,.505,.507,.191*s,.333,.119,.039,.018)
      oval(cream,.519,.513,.202*s,.324,.11,.035,.032)
      for(let i=0;i<3;i++)oval(deep,.353+i*.049,.512,s*.237,.012,.047,.005,-.34)
      sweep(sun,[p(.524,.547,.239),p(.667,.552,.237),p(.77,.576,.226)],.009,.006)
      sweep(carrot,[p(.542,.518,.239),p(.665,.525,.237),p(.75,.552,.227)],.005,.005)
      sweep(steel,[p(.215,.361,.184),p(.41,.347,.192),p(.728,.363,.173),p(.867,.434,.118)],.012)
      oval(ink,.855,.578,.104*s,.052,.045,.055)
      if(parked)oval('#ed573b',.882,.582,.115*s,.037,.035,.05)
      sweep(iron,[p(.516,.6,.171),p(.652,.79,.178),p(.948,.79,.178)],.018)
      sweep(steel,[p(.86,.48,.108),p(.944,.788,.171)],.016)
    }
    slab(iron,.829,.809,0,.456,.04,.418,.014)
    // 2단 봉제 가죽 안장
    loft(felt,[[.687,.325,0,0],[.689,.325,.329,.182],[.716,.325,.352,.19],[.754,.325,.352,.194],[.764,.325,.327,.18],[.766,.325,0,0]],.62)
    loft(leather,[[.752,.326,.346,.19],[.772,.324,.35,.194],[.805,.341,.329,.188],[.834,.451,.217,.17],[.849,.514,.129,.135],[.85,.515,0,0]],.69)
    loft('#e19b63',[[.751,.325,.353,.195],[.758,.325,.354,.196]],.62)
    // 2색 레그실드와 앞 헤드라이트 하우징
    loft(shell,[[.215,-.329,.012,.14],[.231,-.331,.076,.171],[.304,-.362,.081,.183],[.405,-.381,.089,.205],
      [.556,-.45,.129,.233],[.739,-.532,.126,.233],[.845,-.545,.11,.177],[.911,-.541,.083,.116],[.937,-.531,0,0]],.73)
    loft(cream,[[.478,-.507,.033,.071],[.56,-.562,.066,.121],[.73,-.607,.075,.134],[.819,-.611,.059,.094],[.863,-.594,.024,.038],[.871,-.592,0,0]],.77)
    oval(sun,-.68,.724,0,.017,.041,.044)
    oval(cream,-.699,.724,0,.009,.019,.02)
    for(const s of [-1,1]){
      const z=.189*s
      sweep(mint,[[-.399,.337,.157*s],[-.46,.531,.232*s],[-.54,.729,.237*s],[-.532,.827,.181*s]],.008)
      oval(cream,-.593,.712,z*.993,.039,.095,.03,-.33)
      oval('#ff942a',-.614,.724,z*1.037,.029,.072,.029,-.33)
      sweep(iron,[[-.532,.94,0],[-.483,.994,s*.218],[-.435,1,s*.356]],.02,.02,[0,1,0])
      sweep(ink,[[-.477,.999,s*.249],[-.441,1.003,s*.358]],.029,.029,[0,1,0])
      oval(steel,-.438,1.003,.36*s,.028,.028,.014)
      sweep(steel,[[-.518,1.015,.169*s],[-.588,1.179,.282*s],[-.619,1.195,.302*s]],.009)
      oval(iron,-.621,1.201,.33*s,.034,.058,.073,.113)
      oval('#accbd2',-.594,1.21,.33*s,.013,.043,.061,.113)
      oval(steel,-.642,1.22,.363*s,.004,.018,.016,-.31)
      sweep(steel,[[-.521,.996,s*.203],[-.538,.959,s*.235],[-.503,.957,s*.328]],.007,.007,[0,1,0])
    }
    oval(shell,-.546,.99,0,.126,.104,.246)
    oval(cream,-.564,1.044,.005,.082,.066,.121)
  },gloss)
}

function headlamp(){
  const lamp=new T.Group()
  lamp.position.set(-.634,1.018,0)
  lamp.rotation.y=-PI/2
  lamp.add(sculpt('헤드램프 테두리',tools=>{
    const {hub,rim}=parts(tools)
    hub(deep,0,0,0,.114,.113,36)
    hub(steel,0,0,.056,.105,.028,36)
    rim(cream,0,0,.073,.1,.009)
    rim(iron,0,0,.076,.088,.006)
  }))
  lamp.add(sculpt('램프 유리',tools=>{
    const {oval,sweep}=parts(tools)
    oval('#ffd677',0,0,.075,.086,.086,.018,0,32,12)
    oval('#fff6c4',0,.003,.08,.078,.077,.017,0,32,12)
    for(const x of [-.035,0,.035])sweep('#fffdf0',[[x,-.042,.095],[x,.055,.095]],.006)
  },new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})))
  return lamp
}

function deliveryBox(){
  return sculpt('잠금쇠를 채운 보온함',tools=>{
    const {slab,hub,panel,sweep}=parts(tools)
    const x=.836
    slab(ink,x,.865,0,.576,.081,.536,.026)
    slab(carrot,x,1.097,0,.563,.424,.526,.036)
    slab('#e95631',x,.917,0,.567,.062,.529,.015)
    slab(ink,x,1.236,0,.58,.034,.557,.009)
    slab('#ff8c38',x,1.286,0,.593,.082,.56,.024)
    slab(sun,x,1.326,0,.519,.016,.501,.007)
    for(const s of [-1,1]){
      const z=.266*s
      slab(cream,x,.956,z,.51,.022,.009,.003)
      for(const shift of [-.208,.208]){
        slab(iron,x+shift,1.237,.281*s,.048,.103,.018,.004)
        slab(ink,x+shift,1.224,.291*s,.055,.052,.012,.004)
        slab(silver,x+shift,1.222,.299*s,.036,.016,.005,.002)
      }
      // 택배를 감싼 리본과 짧은 주행선
      const p=(u,v)=>[x+u,1.098+v,s*.272]
      hub(cream,x,1.098,s*.267,.111,.01)
      panel(deep,[p(-.066,.038),p(0,.072),p(.066,.038),p(.066,-.038),p(0,-.074),p(-.066,-.038)].map(([a,b])=>[a,b,s*.274]))
      sweep(cream,[[x-.065,1.136,s*.276],[x,1.104,s*.276],[x+.065,1.136,s*.276]],.004,.004,[0,0,1],false,6,6)
      sweep(cream,[[x,1.104,s*.276],[x,1.029,s*.276]],.004,.004,[0,0,1],false,4,6)
      slab(cream,x+.156,1.128,z,.055,.013,.008,.003)
      slab(cream,x+.178,1.098,z,.086,.012,.008,.003)
      slab(cream,x+.158,1.07,z,.048,.012,.008,.003)
    }
    slab(cream,.553,.956,0,.008,.022,.476,.002)
    slab('#fff4cd',.552,1.103,0,.013,.117,.294,.005)
    slab(iron,.541,1.103,0,.012,.089,.264,.005)
    slab(ink,.529,1.103,0,.012,.059,.224,.004)
    slab(sun,.518,1.111,0,.012,.02,.148,.004)
  })
}

function helmet(){
  return sculpt('바이저가 달린 안전모',tools=>{
    const {oval,loft,sweep,hub}=parts(tools)
    const x=.157
    loft(cream,[[.815,x,0,0],[.823,x,.147,.129],[.89,x,.188,.158],[.963,x,.19,.16],
      [1.044,x,.18,.151],[1.108,x,.139,.118],[1.139,x,.078,.068],[1.15,x,0,0]],1,36)
    loft(ink,[[.812,x,.142,.131],[.834,x,.159,.139]],1)
    oval(ink,.06,.98,0,.124,.087,.161)
    oval('#32506c',.058,.982,0,.125,.076,.166)
    oval('#80becb',.019,1.007,.147,.06,.008,.009,.084)
    oval('#add9df',.01,.991,.151,.031,.003,.006,.065)
    sweep(carrot,[[.037,1.111,0],[.16,1.15,0],[.279,1.119,0],[.344,1.006,0],[.335,.882,0]],.012,.029)
    for(const s of [-1,1]){
      hub(ink,.158,.962,.161*s,.033,.018)
      hub(sun,.158,.962,.175*s,.022,.009)
      hub(cream,.158,.962,.182*s,.009,.005)
      sweep(shell,[[.046,.878,.111*s],[.163,.875,.154*s],[.286,.891,.122*s]],.009,.006)
    }
  },new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.34}))
}

function parcel(){
  return sculpt('배달용 종이 봉투',tools=>{
    const {slab,sweep,panel}=parts(tools)
    slab('#d28c46',0,-.207,0,.226,.242,.142,.008)
    slab('#e5a958',0,-.101,0,.239,.049,.145,.005)
    slab('#fff1c6',0,-.156,.075,.076,.137,.004,.002)
    for(let i=0;i<3;i++)slab(iron,0,-.137-i*.017,.079,.057-i*.009,.005,.002,.0008)
    for(const s of [-1,1])sweep(felt,[[-.063,-.11,s*.044],[-.043,-.035,s*.016],[0,-.017,0],[.043,-.035,s*.016],[.063,-.11,s*.044]],.004)
    panel(carrot,[[-.068,-.277,.072],[0,-.244,.072],[.068,-.277,.072],[0,-.31,.072]])
  })
}

function shadow(parent,x,z,w,d){
  const geometry=new T.PlaneGeometry(w,d)
  const material=new T.ShaderMaterial({
    transparent:true,depthWrite:false,
    vertexShader:'varying vec2 p;void main(){p=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'varying vec2 p;void main(){gl_FragColor=vec4(.086,.035,.082,.6*max(0.,1.-dot(p,p))*max(0.,1.-dot(p,p)));}'
  })
  const mark=new T.Mesh(geometry,material)
  mark.renderOrder=3
  mark.position.set(x,.007,z)
  mark.rotation.x=-PI/2
  parent.add(mark)
}

export function riderPreview(scene){
  const bike=new T.Group()
  bike.name='정차한 배달 스쿠터'
  const cap=helmet()
  cap.position.set(.055,.008,.016)
  bike.add(scooter(),headlamp(),deliveryBox(),rearTrim(),cap)
  scene.add(bike)
  shadow(bike,.073,0,2.6,.87)
  for(const x of [-.68,.643])shadow(bike,x,0,.438,.302)
  const hero=makeMinjae('apron')
  const order=parcel()
  hero.handR.add(order)
  scene.add(hero.root)
  return (t,_cut,portrait)=>{
    const move=.5-.5*cos(t*.43)
    const hi=.92+.08*sin(t*3.8)
    bike.position.set(portrait?2.488:2.26,0,2.13)
    bike.rotation.y=portrait?.524:.421
    hero.root.position.set(portrait?1.105:.94,0,portrait?.833:1.184)
    hero.root.rotation.y=.265
    hero.animate(t,{smile:.95,talk:.55*(1-T.MathUtils.smoothstep(t,2.2,3.1)),pitch:.018,yaw:-.02,
      wave:hi,left:[-.363+.048*sin(t*5.04),1.47+.043*cos(t*2),.213],right:[.262,1.179+.016*sin(t*2.3),.28]})
    order.rotation.z=.044*sin(t*2.21)
    return portrait?{eye:[2.08+.178*move,1.17,5.48],target:[2.184,.47,2.132],fov:50,fit:49}:
      {eye:[1.6+.38*move,1.151,5.255],target:[1.925,.549,2.11],fov:46,fit:56}
  }
}

// 왼발은 발판을 먼저 벗어난 뒤 땅을 딛는다. 세 자세의 꼭짓점 순서가 같다.
function leftLeg(){
  function pose(knee,ankle){
    const [x,y,z]=ankle
    return sculpt('왼발과 다리',tools=>{
      const {oval,sweep,slab}=parts(tools),denim='#273955'
      sweep(denim,[[.184,.86,.118],[.5*(.184+knee[0]),.5*(.86+knee[1]),.5*(.118+knee[2])+.032],knee],.099,.087)
      oval(denim,...knee,.099,.098,.087)
      sweep(denim,[knee,ankle],.087,.074,[0,0,1],t=>1-.28*t)
      oval(ink,x-.038,y-.008,z,.135,.066,.07)
      slab(cream,x-.042,y-.059,z,.267,.033,.142,.012)
      oval(shell,x-.015,y-.009,z+.066,.055,.016,.006,.21)
    })
  }
  const leg=pose([-.154,.739,.165],[-.088,.391,.126])
  const out=pose([-.139,.698,.26],[-.075,.404,.332])
  const ground=pose([-.029,.473,.268],[.074,.076,.347])
  for(const key of ['position','normal']){
    leg.geometry.morphAttributes[key]=[out.geometry.attributes[key],ground.geometry.attributes[key]]
  }
  leg.updateMorphTargets()
  return leg
}

function rearTrim(){
  return sculpt('후면 반사띠와 배달함 버클',tools=>{
    const {slab,sweep,panel,oval}=parts(tools)
    slab(cream,1.12,.957,0,.009,.024,.46,.003)
    for(const s of [-1,1]){
      slab(ink,1.132,1.227,.171*s,.025,.094,.051,.007)
      slab(steel,1.148,1.228,.171*s,.011,.024,.037,.003)
      slab('#ffae47',1.128,.961,.21*s,.01,.026,.046,.003)
      for(let j=0;j<3;j++)slab(cream,1.126,1.098+(j-1)*.026,(.137+.01*j)*s,.008,.009,.048,.002)
      oval('#ffbf57',.893,.575,.167*s,.036,.025,.025)
    }
    oval(cream,1.12,1.092,0,.009,.104,.104)
    const p=(u,v)=>[1.133,1.092+v,u]
    panel(deep,[p(0,.074),p(.065,.04),p(.065,-.035),p(0,-.073),p(-.065,-.035),p(-.065,.04)])
    sweep(cream,[p(-.066,.04),p(0,.005),p(.066,.04)].map(([x,y,z])=>[x+.004,y,z]),.004,.004,[1,0,0],false,6)
    slab(cream,1.137,1.057,0,.006,.075,.008,.001)
    slab(ink,1.129,1.284,0,.014,.041,.312,.006)
    slab('#8b2726',1.136,1.284,0,.006,.025,.284,.004)
    // 2탄을 나타내는 작은 기념 번호판
    slab(ink,.927,.469,0,.025,.126,.233,.012)
    slab(cream,.942,.47,0,.012,.104,.213,.007)
    for(const z of [-.035,.035]){
      for(const y of [.435,.505])slab(deep,.951,y,z,.006,.01,.046,.002)
    }
    for(const s of [-1,1]){
      slab(deep,.951,.47,.035+.02*s,.006,.07,.009,.002)
      oval(steel,.951,.496,.085*s,.003,.006,.006)
    }
    slab(deep,.951,.47,-.035,.006,.01,.047,.002)
    slab(deep,.951,.488,-.055,.006,.036,.009,.002)
    slab(deep,.951,.453,-.015,.006,.036,.009,.002)
  })
}

// 출발 전에는 바이저를 올리고 이야기 속 민재의 눈과 표정을 그대로 쓴다.
function openHelmet(posture){
  const {head,animate}=makeMinjae()
  const hair=head.getObjectByName('tousled hair')
  hair.scale.set(.851,.724,.886)
  hair.position.y=-.006
  const casing=sculpt('올린 바이저와 안전모 턱끈',({grid,sweep,oval})=>{
    // 얼굴 쪽은 이마까지, 뒤와 귀 쪽은 목까지 감싸는 단면이다.
    const rim=a=>2.31-1.02*T.MathUtils.smoothstep(cos(a),.26,.68)
    function dome(a,b,r=1){
      return new T.Vector3(.184*r*sin(a)*sin(b),.004+.206*r*cos(b),.2*r*cos(a)*sin(b)-.018)
    }
    grid(52,21,(u,v)=>{
      const a=(u-.5)*circle
      return [dome(a,rim(a)*(1-v)),cream]
    })
    grid(4,24,(u,v)=>{
      const b=-1.29+3.59*v
      return [new T.Vector3((u-.5)*.049,.006+.207*cos(b),-.018-.203*sin(b)),carrot]
    })
    const edge=Array.from({length:49},(_,i)=>{
      const a=(i/48-.5)*circle
      return dome(a,rim(a)).toArray()
    })
    sweep(ink,edge,.007,.008,[0,1,0],false,68)
    // 테두리보다 앞으로 나온 바이저에 하늘의 밝은 반사선을 얹는다.
    grid(26,6,(u,v)=>{
      const a=(u-.5)*2.84
      const b=1.36+.215*Math.abs(sin(a))-.34*v
      return [dome(a,b,1.101),v<.13?ink:v>.77?'#507587':'#254459']
    })
    sweep('#b1dbe3',[[.02,.106,.171],[.06,.101,.166],[.092,.096,.154]],.004,.003,[0,0,1],true)
    for(const s of [-1,1]){
      oval(ink,.186*s,-.014,.016,.018,.035,.036)
      oval(carrot,.2*s,-.014,.016,.009,.023,.024)
      oval(cream,.208*s,-.014,.016,.006,.011,.011)
      sweep(ink,[[.179*s,-.056,.022],[.143*s,-.107,.035],[.091*s,-.148,.038],[.04*s,-.176,.039],[0,-.18,.039]],.013,.008)
    }
  },new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.43}))
  head.add(casing)
  posture.add(head)
  return (visible,t)=>{
    head.visible=visible
    if(!visible)return
    animate(t,{smile:.92,yaw:.56+.113*sin(t*.89),pitch:.055+.038*sin(t*1.89)})
    head.position.set(-.039,1.561+.003*sin(t*2.25),0).sub(posture.position)
    head.rotation.y-=PI/2
  }
}

// -X는 전방, -Z는 오른쪽이다. 접지점과 그림자는 바깥 그룹에 둔다.
export function rider(){
  const bike=new T.Group(),banked=new T.Group(),chassis=new T.Group(),posture=new T.Group()
  bike.name='골목을 달리는 라이더'
  banked.name='기울기와 차축'
  chassis.name='앞뒤 하중 이동'
  posture.name='민재의 중심'
  bike.add(banked)
  banked.add(chassis)
  const cap=ridingHelmet()
  cap.position.set(-.034,1.539,0)
  const person=sculpt('반사띠 재킷과 보호 장갑',tools=>{
    const {loft,oval,sweep,slab}=parts(tools)
    const denim='#273955',aqua='#39bfab'
    oval(denim,.15,.858,0,.163,.098,.182)
    loft(deep,[[.883,.154,.157,.18],[.92,.149,.163,.184]])
    loft(aqua,[[.913,.149,.164,.185],[.96,.137,.182,.195],[1.125,.095,.161,.197],
      [1.245,.06,.157,.231],[1.313,.046,.138,.195],[1.351,.034,.085,.103],[1.355,.033,0,0]])
    loft(cream,[[1.19,.077,.163,.222],[1.222,.068,.163,.23]])
    oval(shell,.095,1.313,0,.144,.064,.172)
    oval(mint,.069,1.339,0,.143,.059,.166)
    oval(ink,.024,1.373,0,.095,.082,.098)
    oval('#edb088',-.012,1.419,0,.066,.074,.068)
    for(const s of [-1,1]){
      const pt=(x,y,z)=>[x,y,z*s]
      if(s<0){
        sweep(denim,[pt(.184,.86,.118),pt(.027,.799,.178),pt(-.154,.74,.165)],.099,.087)
        oval(denim,-.154,.739,.165*s,.099,.098,.087)
        sweep(denim,[pt(-.155,.744,.165),pt(-.113,.578,.14),pt(-.088,.391,.123)],.087,.074,[0,0,1],t=>1-.28*t)
        oval(ink,-.126,.383,.126*s,.135,.066,.07)
        slab(cream,-.13,.332,.126*s,.267,.033,.142,.012)
        oval(shell,-.103,.382,.192*s,.055,.016,.006,.21)
      }
      oval(aqua,.037,1.23,.198*s,.103,.101,.094)
      sweep(aqua,[pt(.042,1.232,.196),pt(-.069,1.125,.263),pt(-.177,1.036,.305)],.092,.085)
      oval(aqua,-.176,1.036,.305*s,.094,.091,.084)
      sweep(aqua,[pt(-.176,1.036,.305),pt(-.274,1.033,.309),pt(-.395,1.014,.304)],.089,.083,[0,0,1],t=>1-.32*t)
      sweep(cream,[pt(-.304,1.029,.308),pt(-.337,1.024,.306)],.075,.071)
      oval(deep,-.39,1.015,.304*s,.031,.068,.062)
      oval(ink,-.455,1.015,.304*s,.075,.056,.056)
      oval(iron,-.47,1.045,.304*s,.048,.028,.048)
    }
  })
  const left=leftLeg()
  const front=sculpt('앞바퀴',wheel)
  const rear=front.clone()
  rear.name='뒷바퀴'
  front.position.set(frontX,axleY,0)
  rear.position.set(rearX,axleY,0)
  const glow=new T.MeshBasicMaterial({side:T.DoubleSide})
  const tail=sculpt('브레이크등',tools=>{
    const {oval,slab}=parts(tools)
    slab(cream,1.143,1.284,0,.006,.023,.281,.004)
    for(const s of [-1,1])oval(cream,.882,.582,.115*s,.037,.035,.05)
  },glow)
  // 뒤에서 본 왼쪽과 오른쪽에 독립적인 방향지시등을 둔다.
  bike.userData.rear=tail
  const indicators=[-1,1].map(side=>{
    const bulb=new T.MeshBasicMaterial({color:0x793e14,side:T.DoubleSide})
    chassis.add(sculpt(side<0?'왼쪽 방향지시등':'오른쪽 방향지시등',tools=>{
      const {slab,oval}=parts(tools)
      slab(cream,1.146,1.285,-.237*side,.016,.052,.091,.009)
      oval(cream,.881,.592,-.212*side,.033,.032,.043)
    },bulb))
    return {side,bulb}
  })
  bike.userData.indicate=(turn,t)=>{
    for(const {side,bulb} of indicators)bulb.color.set(turn===side&&t%.82<.47?0xffdd51:0x97441a)
  }
  posture.position.set(.15,.86,0)
  person.position.sub(posture.position)
  cap.position.sub(posture.position)
  posture.add(person,cap)
  let glance
  bike.userData.parked=(visible,t)=>{
    if(visible&&!glance)glance=openHelmet(posture)
    cap.visible=!visible
    if(glance)glance(visible,t)
  }
  // 노면 높이에 맞춘 바퀴는 차체가 제동 하중을 받을 때 함께 내려가지 않는다.
  banked.add(front,rear)
  const rack=new T.Group(),caseBody=deliveryBox()
  rack.name='고정 끈의 배달함 흔들림'
  rack.position.set(.78,.875,0)
  caseBody.position.sub(rack.position)
  rack.add(caseBody)
  // 도장이 쌓이면 뒤쪽에 반사 별, 양쪽 날개, 금색 둘레가 차례로 열린다.
  const badges=[1,3,5].map(level=>{
    const emblem=sculpt('안전 운송 도장 '+level,tools=>{
      const {panel,oval}=parts(tools)
      const point=(y,z)=>[1.152,1.092+y,z]
      if(level===1){
        oval(deep,1.145,1.092,0,.006,.099,.099)
        const star=i=>{const a=i*PI/5,k=i%2?.043:.094;return point(k*cos(a),k*sin(a))}
        for(let i=0;i<10;i++)panel(sun,[point(0,0),star(i),star(i+1)])
      }else if(level===3){
        for(const s of [-1,1])for(let i=0;i<3;i++){
          const z=s*(.118+.04*i)
          panel(cream,[point(.006,z),point(.052,z+.024*s),point(.052,z+.052*s),point(.006,z+.027*s),point(-.04,z+.052*s),point(-.04,z+.024*s)])
        }
      }else{
        for(let i=0;i<28;i++){
          const arc=(n,k)=>point(k*cos(n*circle/28),k*sin(n*circle/28))
          panel(sun,[arc(i,.099),arc(i,.112),arc(i+1,.112),arc(i+1,.099)])
        }
      }
    })
    emblem.position.sub(rack.position)
    emblem.visible=false;rack.add(emblem)
    return {emblem,level}
  })
  bike.userData.mark=count=>{for(const {emblem,level} of badges)emblem.visible=count>=level}
  chassis.add(scooter(false),headlamp(),rack,rearTrim(),left,posture,tail)
  shadow(bike,.073,0,2.6,.87)
  for(const x of [frontX,rearX])shadow(bike,x,0,.438,.302)
  const smooth=T.MathUtils.smoothstep
  // 연출 장면은 지정한 시점의 자세를 즉시 쓴다. 게임에서는 초 단위 dt를 받아
  // 이진 출발·정지 입력 사이를 보간하되 바퀴는 항상 누적 실거리를 따른다.
  let pace=0,bank=0,load=0,damping=0
  bike.userData.ride=(distance,speed,lean,braking,dt,preview=0,reduced=false,reflex=0,shake=0)=>{
    rack.rotation.x=shake*.105
    if(!dt||reduced){
      pace=speed
      bank=lean
      load=damping=0
    }else{
      const limit=dt*3.16,delta=T.MathUtils.clamp(speed-pace,-limit,limit)
      pace+=delta
      bank+=(lean-bank)*(1-Math.exp(-dt*13))
      // 임계 감쇠 스프링의 해를 사용해 프레임이 길어져도 차체가 튀지 않게 한다.
      const target=T.MathUtils.clamp(-delta/dt*.46,-.62,1)
      const stretch=load-target,slope=damping+18*stretch,fall=Math.exp(-18*dt)
      load=target+(stretch+slope*dt)*fall
      damping=(damping-18*slope*dt)*fall
    }
    const turn=bank*smooth(pace,.18,.58)*(reduced?.43:1)
    const step=1-smooth(pace,.24,.59)
    const planted=1-smooth(pace,0,.24)
    left.morphTargetInfluences[0]=step-planted
    left.morphTargetInfluences[1]=planted
    banked.rotation.x=-turn*.278
    chassis.rotation.z=.027*load+.024*reflex
    chassis.position.y=-Math.abs(load)*.018
    left.position.y=-planted*chassis.position.y
    const spin=(distance/axleY)%circle
    front.rotation.set(0,-turn*.117,spin,'YXZ')
    rear.rotation.z=spin
    const dip=.046*load+.084*reflex
    posture.rotation.z=.043*pace+dip
    posture.rotation.x=-turn*.063
    cap.rotation.set(turn*.09,-turn*.31-preview*.26,-.028*pace+dip*.75)
    glow.color.set(braking?0xff3929:0x972329)
  }
  bike.userData.ride(0,0,0,true)
  return bike
}

// 새벽 출근 전 헬멧과 주차된 스쿠터를 각각 소품으로 사용한다.
export function parkedScooter(){
  const bike=new T.Group()
  bike.add(scooter(),headlamp(),deliveryBox(),rearTrim())
  shadow(bike,.073,0,2.6,.87)
  for(const x of [-.68,.643])shadow(bike,x,0,.438,.302)
  return bike
}
export function ridingHelmet(){
  const cap=helmet()
  cap.geometry.translate(-.157,-.978,0)
  return cap
}
