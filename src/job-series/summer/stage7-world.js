import * as T from './vendor/three.module.js'
import {at,box,group,plane,decal,words,star,view,ease} from './kit.js'
import {batch} from './batch.js'
import {pi,ink,navy,night,ruby,cream,brass,peach,unlit,strip,orb,rod,ring,soft,print,moon,halo,poster,shadow} from './stage7-craft.js'

const {sin,cos,max}=Math,velvet='#8f2841',dark='#42203a',lamp=unlit('#ffe3ae'),gold=unlit('#f59b5b')

// 작은 화면에서도 짧은 쪽이 잘리지 않도록 렌즈 대신 촬영 거리를 바꾼다.
// lens가 정한 구도를 그림자와 안개가 함께 쓴다. 프레임마다 새 객체를 만들지 않는다.
const framing={x:0,y:0,z:0,radius:3.5,distance:1,live:false}

export function lens(f,center,span,height,angle=.24,swivel=0,up=0,side=0){
  const dist=max(height,span/f.aspect)*1.68
  const [x,y,z]=center
  const eye=[x+sin(swivel)*cos(angle)*dist,y+sin(angle)*dist,z+cos(swivel)*cos(angle)*dist]
  view(f.camera,f.aspect,eye,center,33.15,0,up,side)
  const tall=dist*.595 // 2*tan(33.15도/2)
  framing.x=x;framing.y=y;framing.z=z
  framing.distance=dist
  framing.radius=Math.min(3.5,max(.75,.625*Math.hypot(tall,tall*f.aspect)+.25))
  framing.live=true
}

export function cinemaLights(scene){
  const warm=at(scene,new T.DirectionalLight('#fff0d6',2.02),-3.2,6.4,4.3)
  warm.castShadow=true
  Object.assign(warm.shadow.camera,{left:-3.5,right:3.5,top:3.5,bottom:-3.5,near:.25,far:20})
  warm.shadow.mapSize.set(1024,1024)
  warm.shadow.bias=-.0003;warm.shadow.normalBias=.004
  const bounce=at(scene,new T.HemisphereLight('#fff1ee','#9786a6',1.63))
  const rim=at(scene,new T.DirectionalLight('#ffb283',2.18),3,4,-4)
  at(scene,new T.DirectionalLight('#a3e6ff',.64),-4,1,-2)
  const fill=at(scene,new T.DirectionalLight('#fff4f2',1.26),1,.48,5.18)
  scene.background=new T.Color(night)
  scene.fog=new T.FogExp2('#2a2242',.063)
  scene.add(warm.target)
  const offset=new T.Vector3(-3.2,6.4,4.3)
  function aim(x,y,z,r,near,far,bias,normalBias){
    warm.target.position.set(x,y,z)
    warm.position.copy(offset).add(warm.target.position)
    const c=warm.shadow.camera
    if(c.right===r&&c.near===near&&c.far===far)return
    c.left=c.bottom=-r
    c.right=c.top=r
    c.near=near;c.far=far
    c.updateProjectionMatrix()
    warm.shadow.bias=bias
    warm.shadow.normalBias=normalBias
  }
  function light(darkened=false){
    framing.live=false
    warm.intensity=darkened?1.18:1.53
    fill.intensity=darkened?1.025:1.31
    bounce.intensity=darkened?1.17:1.68
    rim.intensity=darkened?1.86:2.05
    scene.fog.density=darkened?.067:.045
  }
  // active.tick()이 구도를 정한 뒤 호출한다.
  light.fit=(work,people)=>{
    if(!work||!framing.live){
      aim(0,0,0,3.5,.25,20,-.0003,.004)
      warm.shadow.intensity=1
      return
    }
    const {x,y,z,radius:r,distance}=framing
    aim(x,y,z,r,4.2,12.6,-.00018,.0012+r*2/1024*.6)
    warm.intensity=1.75
    fill.intensity=.9
    bounce.intensity=1.1
    rim.intensity=1.15
    // 얼굴에 앞머리 그림자가 짙게 앉지 않게 한다.
    warm.shadow.intensity=people?.55:1
    // 소품은 약 2.5%만, 뒤쪽 문과 기둥은 더 많이 물러나게 한다.
    scene.fog.density=Math.min(.17,max(.045,.16/distance))
  }
  return light
}

// 입장문 옆의 조명 기둥. 실제 돌출된 장식과 유리관을 겹쳐 정면과 측면을 살린다.
function column(p,x,z){
  const pole=group(p,x,0,z)
  rod(pole,ink,0,1.8,0,.122,3.6)
  for(const h of [.1,.22,1.07,2.24,2.64,3.17])rod(pole,brass,0,h,0,.136,.04)
  for(let i=-3;i<4;i++){
    const a=i*.44
    rod(pole,i===0?lamp:gold,.123*sin(a),1.655,.123*cos(a),.011,1.11,.011,7)
    rod(pole,brass,.119*sin(a),.656,.119*cos(a),.012,.802,.012,7)
  }
  halo(pole,'#ff9347',0,1.654,.16,.52,1.47,.37)
}
function marquee(p){
  const arch=group(p,0,2.635,-2.322)
  soft(arch,'#7d2636',0,0,0,6.1,.733,.77,.07)
  soft(arch,brass,0,0,.395,5.84,.572,.081,.03)
  soft(arch,ink,0,0,.424,5.76,.494,.12,.03)
  const letters=decal(g=>{
    moon(g,888,98,71,peach);words(g,'달 빛 극 장',1486,114,182,'#ffdda4')
    for(const x of [158,326,498,672,2150,2319,2485,2652])star(g,x,104,31,x%2?peach:cream)
  },2816,216)
  const sign=plane(arch,letters,0,0,.487,5.65,.443)
  for(let i=-17;i<=17;i++)for(const s of [-1,1]){
    const x=i*.168
    orb(arch,(i+s)%3===0?unlit(peach):lamp,x,.298*s,.403,.038,.038,.031,7)
    if(i%4===1)halo(arch,'#ff9b67',x,.297*s,.496,.272,.254,.64)
  }
  for(const s of [-1,1])box(arch,gold,0,s*.36,.36,5.9,.028,.05)
  for(let i=-17;i<=17;i++)orb(arch,lamp,i*.168,-.372,-.074,.041,.019,.041,6)
  return sign
}
function corridor(){
  return decal((g,w,h)=>{
    const grad=g.createLinearGradient(0,0,w,0)
    for(const [x,c] of [[0,'#371f40'],[.51,'#101932'],[1,'#371f40']])grad.addColorStop(x,c)
    g.fillStyle=grad;g.fillRect(0,0,w,h)
    g.fillStyle='#c14c4f';g.beginPath();g.moveTo(0,h);g.lineTo(w*.39,h*.53);g.lineTo(w*.61,h*.53);g.lineTo(w,h);g.closePath();g.fill()
    for(const s of [-1,1])for(let k=1;k<7;k++){
      const x=w*(.5+s*(.09+.059*k)), y=(.5+.069*k)*h
      g.fillStyle=k===6?'#fff4c2':'#edbd94';g.fillRect(x-2*k,y,4*k,3*k)
      g.fillRect(x-1.3*k,h-y,2.6*k,3*k)
    }
    moon(g,w*.5,h*.352,w*.113,cream)
  },300,492)
}
function doorway(p,i,tunnel){
  const x=1.43*(i-2),gate=group(p,x,0,-2.68)
  const fixed=group(gate)
  box(fixed,'#71364a',0,1.068,0,1.29,2.136,.16)
  plane(fixed,tunnel,0,1.028,.082,1.218,2.055)
  const parts=[-1,1].map(side=>{
    const hinge=group(gate,.604*side,0,.108),cx=-side*.303
    box(hinge,velvet,cx,1.02,0,.598,2.04,.05)
    soft(hinge,'#4a2337',cx,1.22,.036,.49,1.348,.027)
    for(let j=-2;j<=2;j++)box(hinge,'#883345',cx+j*.092,1.22,.057,.011,1.26,.012)
    box(hinge,brass,cx,.25,.04,.531,.338,.02)
    rod(hinge,brass,-side*.509,.94,.094,.017,.45,.017,10)
    for(const k of [-1,1])box(hinge,brass,-side*.509,.94+k*.158,.061,.032,.026,.083)
    box(fixed,gold,.625*side,1.06,.108,.017,2.11,.022)
    batch(hinge)
    return hinge
  })
  const number=group(gate,0,1.65,.186)
  const frame=group(number)
  soft(frame,brass,0,0,0,.821,.377,.063,.031)
  soft(frame,ink,0,0,.01,.782,.339,.064,.031)
  for(const s of [-1,1]){
    for(const z of [-1,1])strip(frame,gold,[s*.261,0,.049],[s*.315,z*.058,.049],.012)
    orb(frame,unlit(cream),s*.342,0,.049,.013,.013,.007)
  }
  print(frame,i+'관',0,.005,.05,.441,.305,cream,'',.898)
  batch(frame)
  box(fixed,lamp,0,2.087,.102,1.25,.021,.02)
  halo(fixed,'#ffa062',0,2.09,.143,1.46,.36,.43)
  const signal=group(gate)
  for(const s of [-1,1]){
    box(signal,unlit('#96ffcf'),s*.606,1.06,.145,.031,2.082,.024)
    halo(signal,'#57ead5',s*.61,.985,.172,.333,1.936,.58)
  }
  box(signal,unlit('#96ffcf'),0,2.087,.124,1.238,.064,.039)
  const bright=halo(signal,'#60edce',0,.022,.424,1.328,1.38,.555)
  bright.rotation.x=-pi/2
  batch(signal)
  const ringLight=box(number,unlit('#96ffcf'),0,-.162,.048,.708,.018,.012)
  const wrong=box(gate,unlit('#ff9954'),0,2.088,.124,1.234,.067,.036)
  batch(fixed)
  return f=>{
    const visible=f.step?.view==='doors'
    const good=visible&&f.card.show.room===i&&f.hit?.ok
    const k=good?(f.reduced?1:ease(f.hit.p,0,.47)):0
    parts[0].rotation.y=-k*1.283;parts[1].rotation.y=k*1.283
    const hovered=visible&&f.hover==='hall'+i
    wrong.visible=visible&&!f.hit?.ok&&f.hit?.id==='hall'+i
    ringLight.visible=hovered||!!good
    ringLight.material=unlit(wrong.visible?'#ff9954':'#96ffcf')
    signal.visible=!!good
    // 입장 중에도 안내판은 머리 위에 남아 세 문의 번호를 계속 읽을 수 있다.
    number.visible=visible
    number.scale.set(1,.872-.08*k,1)
    number.position.y=1.965+.136*k
  }
}
function queue(p,x,z,n){
  for(let i=0;i<n;i++){
    rod(p,brass,x,.494,z-i*.78,.022,.86,.025,9)
    rod(p,brass,x,.043,z-i*.78,.052,.083,.145,18)
    orb(p,brass,x,.96,z-i*.78,.063)
    shadow(p,x,.008,z-i*.78,.49,.53)
    if(i===n-1)break
    for(let j=0;j<7;j++){
      const coord=t=>[x,.882-.133*sin(t*pi),z-(i+t)*.78]
      strip(p,velvet,coord(j/7),coord((j+1)/7),.029)
    }
  }
}
export function foyer(scene){
  const root=group(scene),architecture=group(root)
  const floor=group(architecture),ropes=group(root),posters=group(root)
  // 근무 중에는 천장이 주광을 막지 않도록 따로 병합한다.
  const ceiling=group(root)
  box(floor,'#19283c',0,-.079,0,16,.15,12)
  for(let i=-10;i<=10;i++)box(floor,'#715756',i*.74,.001,0,.005,.005,12)
  for(let i=-5;i<5;i++)box(floor,'#715756',0,.002,i*.74,16,.004,.008)
  box(floor,velvet,0,.009,-.48,2.92,.014,4.04)
  for(const s of [-1,1]){
    for(const x of [1.31,1.35])box(floor,brass,s*x,.017,-.48,.014,.008,4.04)
    queue(ropes,1.083*s,-.198,2)
  }
  box(architecture,ink,0,1.94,-2.857,16,4,.2)
  box(ceiling,night,0,3.635,-1.53,16,.12,11)
  for(const side of [-1,1]){
    for(let i=0;i<6;i++){
      if(side===1)box(i<2?architecture:ceiling,i<2?gold:navy,0,3.536,-2.65+i*.74,12,.019,.048)
      rod(architecture,lamp,i*side*.89,3.56,-.55,.18,.035,.18,16)
    }
    for(let j=0;j<5;j++){
      const x=side*(2.95+j*1.18)
      box(architecture,'#3d3b59',x,1.61,-2.712,1.14,3.22,.112)
      poster(posters,x,1.47,-2.542,(j+(side>0?1:2))%3,1.28)
      box(architecture,brass,x,.53,-2.547,1.117,.026,.115)
      box(architecture,lamp,x,2.32,-2.537,.94,.034,.105)
    }
    for(const x of [.72,2.16,3.54,4.87])column(architecture,x*side,-2.364)
    for(let row=0;row<5;row++)box(architecture,row%2===0?brass:lamp,side*4.72,2.56+.1*row,-2.57,3.64,.024,.03)
  }
  // 세로로 보이는 객석 입구의 높은 천장에는 붉은 차양과 황동 격자를 이어 붙인다.
  const canopy=group(root)
  box(canopy,'#331f39',0,3.611,3.15,12,.062,5.74)
  for(const [row,z] of [.42,1.76,3.16,4.79].entries()){
    box(canopy,'#773341',0,3.528,z,11,.121,.219)
    for(const s of [-1,1])box(canopy,gold,0,3.458,z+.087*s,11,.016,.021)
    for(let i=-2;i<=2;i++){
      if((row+i)%2)continue
      const x=i*.723
      rod(canopy,brass,x,3.424,z,.109,.073,.117,18)
      rod(canopy,night,x,3.391,z,.098,.021,.099,18)
      orb(canopy,lamp,x,3.366,z,.076,.041,.076,12)
    }
  }
  for(const s of [-1,1])for(let j=0;j<4;j++){
    const x=s*(.361+j*.723)
    box(canopy,brass,x,3.481,2.47,.025,.044,5.021)
    box(canopy,'#9d4852',x,3.531,2.47,.117,.053,5.021)
  }
  batch(canopy)
  for(const o of canopy.children)o.castShadow=false
  const tunnel=corridor()
  const doors=[1,2,3].map(i=>doorway(root,i,tunnel))
  const sign=marquee(architecture)
  root.userData.frame=f=>{
    for(const o of ceiling.children)o.castShadow=f.mode!=='work'
    sign.visible=ropes.visible=f.step?.view==='doors'
    canopy.visible=sign.visible&&f.aspect<1.03
    posters.visible=f.card?.zone!=='매점'
    for(const door of doors)door(f)
  }
  batch(architecture);batch(ceiling);batch(ropes);batch(posters)
  return root
}

function chair(p,x,y,z,deluxe=false){
  const root=group(p,x,y,z)
  const detail=deluxe?.045:.015
  soft(root,dark,0,.588,-.127,.63,.98,.154,detail).rotation.x=-.118
  soft(root,velvet,0,.65,-.084,.588,.82,.114,detail).rotation.x=-.12
  soft(root,ruby,0,.865,-.062,.55,.371,.098,detail).rotation.x=-.105
  soft(root,velvet,0,.994,-.064,.47,.072,.134,.033)
  soft(root,ink,0,.22,0,.46,.4,.397,.052)
  for(const side of [-1,1]){
    box(root,night,side*.306,.277,.127,.068,.51,.484)
    soft(root,ink,side*.303,.527,.148,.084,.092,.545,.028)
    soft(root,'#79213c',side*.303,.583,.092,.084,.066,.405,.021)
    if(deluxe){
      rod(root,night,side*.303,.581,.357,.044,.013,.044,16)
      ring(root,'#a7a7b5',side*.303,.59,.357,.044,.005,20).rotation.x=pi/2
      ring(root,brass,side*.303,.589,.357,.037,.002,20).rotation.x=pi/2
      soft(root,'#952638',.248*side,.797,-.019,.067,.404,.119,.029).rotation.x=-.1
      soft(root,'#b13746',.253*side,.796,.008,.047,.283,.064,.023).rotation.x=-.1
      strip(root,'#ed8376',[.212*side,.723,.017],[.209*side,.969,-.008],.004)
      strip(root,'#b84755',[.333*side,.59,-.069],[.333*side,.59,.262],.004)
      box(root,'#434359',side*.306,.265,.376,.039,.404,.011)
      rod(root,'#bb875d',side*.306,.341,.384,.025,.016,.025,12).rotation.x=pi/2
    }
  }
  if(deluxe){
    soft(root,brass,0,.858,.01,.289,.136,.018,.009)
    soft(root,'#5f2038',0,.858,.019,.275,.12,.009,.004)
    for(let k=-2;k<=2;k++)soft(root,k%2?'#982c41':'#8d273f',k*.086,.592,-.016,.082,.185,.063,.03).rotation.x=-.12
    for(const side of [-1,1])orb(root,'#f4ac8b',.18*side,.86,.008,.01,.01,.006,8)
    soft(root,'#352e41',0,.191,.192,.443,.182,.056,.025)
    for(let k=-4;k<=4;k++)box(root,night,k*.04,.189,.221,.015,.076,.009)
    box(root,brass,0,.29,.208,.418,.009,.007)
  }
  const pad=deluxe?group(p,x,y+.374,z+.027):group(root,0,.374,.027)
  soft(pad,dark,0,0,.182,.548,.109,.412,.036)
  soft(pad,ruby,0,.054,.178,.539,.089,.419,.039)
  if(deluxe){
    soft(pad,'#b52b3d',0,.044,.383,.492,.045,.018,.009)
    strip(pad,'#f97a65',[-.223,.055,.396],[.223,.055,.396],.003)
    for(const side of [-1,1]){
      strip(pad,'#e36161',[.231*side,.098,.018],[.231*side,.098,.356],.003)
      box(pad,'#62203c',.25*side,.018,.385,.021,.032,.011)
    }
    batch(pad)
  }
  return pad
}
function creditMap(title){
  return decal((g,w,h)=>{
    g.fillStyle='#071226';g.fillRect(0,0,w,h)
    const list=[[title,''],['시나리오','박 라 온'],['연출','권 지 수'],['촬영','윤 하 루'],['조명','노 해 남'],['현장 녹음','윤 해 솔'],['미술','윤 동 우'],['의상','채 이 솔'],['운송','지 규 현'],['그리고','달빛극장 식구들']]
    list.forEach(([role,name],i)=>{
      const y=135+i*130
      if(i===0)words(g,role,w*.5,y,91,cream)
      else{
        words(g,role,w*.36,y,54,i===5?peach:'#8bc3da')
        words(g,name,w*.638,y,65,i===5?cream:'#d8efff')
      }
    })
    moon(g,w*.5,1665,102,peach)
  },1536,1824)
}
export function theatre(scene){
  const root=group(scene),hall=group(root),pads=[]
  const ceiling=group(root)
  box(hall,night,0,1.83,-4.52,13,5.32,.2)
  box(ceiling,night,0,4.35,.33,13,.21,11)
  box(hall,'#1c1d30',0,-.071,0,12,.14,12)
  for(let row=0;row<4;row++){
    const z=-row*1.14,y=row*.155
    box(hall,ink,0,y-.089,z,12,.167,1.15)
    for(let i=-5;i<=5;i++){
      const x=i*.69+(i<-1?-.99:i>1?.99:0)
      const close=row===0&&Math.abs(i)<2
      const seat=chair(hall,x,y,z,close)
      if(close){
        pads.push(seat)
        print(hall,'F '+(i+8),x,y+.862,z+.027,.258,.127,cream,'',.799)
        shadow(hall,x,.002,.075,.99,.86,.63)
      }
    }
    for(const s of [-1,1]){
      box(hall,'#852c45',1.535*s,y+.003,z,.956,.012,1.145)
      for(const edge of [-1,1])box(hall,'#b2514d',s*1.535+edge*.39,y+.01,z,.009,.003,1.127)
      for(let k=0;k<4;k++)box(hall,lamp,s*1.531+.155*(k-1.5),y+.009,z+.53,.063,.009,.042)
      box(hall,'#ac7840',s*1.535,y-.03,z+.577,.952,.012,.006)
      for(const x of [1.129,1.941])box(hall,gold,s*x,y-.089,z+.579,.079,.016,.007)
    }
  }
  for(const x of [-1.53,1.53])box(hall,'#852c45',x,.003,3.14,.945,.014,5.26)
  // 극장 통로의 직조 문양은 초점이 좌판에 남도록 채도를 낮춘다.
  const carpet=decal((g,w,h)=>{
    g.fillStyle='#271f34';g.fillRect(0,0,w,h)
    g.strokeStyle='#423045';g.lineWidth=2.1
    for(let y=-1;y<=21;y++)for(let x=0;x<9;x++){
      const u=64*x+(y%2)*32,v=48*y
      g.beginPath();g.moveTo(u,v-34);g.lineTo(u+25,v);g.lineTo(u,v+34);g.lineTo(u-25,v);g.closePath();g.stroke()
      if(!(x%2)&&!(y%3))star(g,u,v,6,'#674754')
    }
    for(const s of [-1,1])for(const dx of [9,15]){g.fillStyle='#9f5a58';g.fillRect(s<0?dx:w-dx,0,3,h)}
  },512,1024)
  plane(hall,carpet,0,.005,2.822,2.09,4.5).rotation.x=-pi/2
  for(let n=-7;n<=7;n++){
    const x=.61*n
    soft(hall,n%2?'#292843':'#26253d',x,2.141,-4.393,.594,3.93,.066,.03)
    if(n%2){
      box(hall,brass,x,1.876,-4.342,.049,1.224,.035)
      box(hall,lamp,x,1.888,-4.309,.021,1.053,.03)
      if(Math.abs(n)<4)halo(hall,'#ec8052',x,1.883,-4.288,.604,1.587,.31)
    }
  }
  for(const s of [-1,1]){
    box(hall,dark,s*5,2,.56,.21,4.7,11)
    for(let k=0;k<17;k++){
      const z=-4.24+.56*k
      soft(hall,k%2?velvet:ink,s*4.83,2,z,.28,4,.534,.07)
      if(k%3===0)box(hall,gold,s*4.64,1.85,z,.07,1.3,.039)
    }
    for(let k=0;k<5;k++)box(ceiling,navy,0,4.055,-3.4+k*1.65,11,.085,.139)
    for(let k=0;k<4;k++)box(hall,gold,s*(4.5-k*.074),4.09,.27,.039,.035,10.2)
    box(hall,brass,s*3.315,2.87,-4.37,2.34,.019,.031)
  }
  const screen=group(root,0,2.35,4.88);screen.rotation.y=pi
  box(screen,ink,0,0,-.058,8.39,3.72,.12)
  box(screen,unlit('#61809e'),0,0,.01,7.78,3.57,.029)
  const prints=new Map()
  function filmPrint(title){
    if(!prints.has(title)){
      const m=creditMap(title)
      m.map.repeat.set(1,.383)
      prints.set(title,m)
    }
    return prints.get(title)
  }
  const roll=plane(screen,filmPrint('밤의 정류장'),0,0,.032,7.73,3.517)
  // 신호 화면에서도 보고한 상태가 스크린에 그대로 보인다.
  const outage=plane(screen,decal((g,w,h)=>{
    const glow=g.createRadialGradient(w*.5,h*.5,1,w*.5,h*.5,w*.51)
    glow.addColorStop(0,'#243551');glow.addColorStop(1,'#0c1326')
    g.fillStyle=glow;g.fillRect(0,0,w,h)
    for(let i=0;i<53;i++)star(g,w*(.08+.84*Math.abs(sin(i*13.24))),h*(.14+.473*Math.abs(cos(i*.747))),i%7?.51:1.27,'#848ea5')
    moon(g,w*.5,h*.579,h*.078,'#efd191')
    for(let i=0;i<39;i++){
      const y=h*(.77-.1*Math.abs(sin(i*4.2)))
      g.fillStyle=i%3?'#141f36':'#192342'
      g.fillRect(i*w/39,y,w/38,h-y)
      g.fillStyle='#b48a72'
      for(let j=0;j<3;j++)if((j+i)%3)g.fillRect(i*w/39+2+3*j,y+4,1.4,1.9)
    }
  },512,240),0,0,.037,7.73,3.517)
  // 빛은 프로젝터에서 스크린까지, 먼지는 좌석과 스크린 사이에만 보인다.
  box(hall,night,0,3.016,-4.269,2,.415,.1)
  orb(hall,unlit('#f0fcff'),0,3,-4.169,.122)
  halo(hall,'#9ac9ff',0,3,-4.023,2.25,1.02,.92)
  const lightGeo=new T.BufferGeometry()
  lightGeo.setAttribute('position',new T.Float32BufferAttribute([0,3,-4.12,-3.8,4.08,4.76,3.8,4.08,4.76,-3.8,.74,4.76,3.8,.74,4.76],3))
  lightGeo.setIndex([0,1,2,0,3,1,0,4,3,0,2,4])
  const beam=new T.Mesh(lightGeo,new T.MeshBasicMaterial({color:'#c2deff',side:T.DoubleSide,transparent:true,depthWrite:false,opacity:.034,blending:T.AdditiveBlending}))
  root.add(beam)
  const sparkle=new T.BufferGeometry(),coords=[]
  for(let j=0;j<100;j++)coords.push(2.94*sin(j*17),2.2+.85*sin(j*38),.54+2.7*cos(j*6.1))
  sparkle.setAttribute('position',new T.Float32BufferAttribute(coords,3))
  const dust=new T.Points(sparkle,new T.PointsMaterial({size:.009,color:'#ffeac2',transparent:true,opacity:.52,depthWrite:false}))
  root.add(dust)
  batch(hall);batch(ceiling)
  return {root,pads,tick(f){
    const openLight=f.mode==='work'&&f.step?.view!=='last'
    for(const o of ceiling.children)o.castShadow=!openLight
    screen.visible=['credit','wait'].includes(f.shot)||['last','signal'].includes(f.step?.view)
    const signal=f.step?.view==='signal'
    outage.visible=signal&&f.step.issue&&f.step.changed!==false
    roll.visible=!outage.visible
    pads.forEach(o=>o.rotation.x=0)
    const p=f.mode==='work'?Math.min(1,f.age*.28):f.shotTime
    roll.material=filmPrint(f.card?.show?.movie||'밤의 정류장')
    roll.material.map.offset.y=f.shot==='credit'?(f.reduced?.377:.468-.172*p):.613-.023*p
    const t=f.reduced?.41:f.t
    dust.visible=!f.low
    dust.position.y=.045*sin(t*.62)
    dust.position.x=.15*cos(t*.37)
    beam.material.opacity=.029+.006*sin(6*t)
  }}
}

