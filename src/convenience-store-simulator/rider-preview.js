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

function scooter(){
  const gloss=new T.MeshStandardMaterial({vertexColors:true,roughness:.42,metalness:.1,side:T.DoubleSide})
  return sculpt('골목 배달 스쿠터',tools=>{
    const {oval,sweep,loft,slab,hub,rim}=parts(tools)
    const y=.238,front=-.68,rear=.643
    for(const x of [front,rear]){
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
    }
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
      sweep(iron,[[.13,.263,s*.078],[.06,.028,s*.145]],.019)
      slab(rubber,.053,.018,s*.143,.12,.027,.051,.005)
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
      oval('#ed573b',.882,.582,.115*s,.037,.035,.05)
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
  mark.position.set(x,.007,z)
  mark.rotation.x=-PI/2
  parent.add(mark)
}

export function riderPreview(scene){
  const bike=new T.Group()
  bike.name='정차한 배달 스쿠터'
  const cap=helmet()
  cap.position.set(.055,.008,.016)
  bike.add(scooter(),headlamp(),deliveryBox(),cap)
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
