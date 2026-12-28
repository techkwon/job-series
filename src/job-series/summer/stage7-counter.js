import {group,box,ease,dragTo,mix,plane} from './kit.js'
import {batch} from './batch.js'
import {lens} from './stage7-world.js'
import {laneBoard} from './stage7-lane.js'
import {ink,night,navy,mint,peach,brass,ruby,pi,soft,rod,ring,shadow,unlit,panel,ticket,halo,orb,strip,print,cream,workHand} from './stage7-craft.js'
import * as T from './vendor/three.module.js'
import {actor} from './actors.js'
import {sculpt} from './minjae.js'

const {sin}=Math
const scratch=new T.Vector3()
export function marker(id,p,x=0,y=0,z=0){
  p.localToWorld(scratch.set(x,y,z))
  return {id,x:scratch.x,y:scratch.y,z:scratch.z}
}
export const bounce=f=>f.hit?sin(pi*f.hit.p):0
export const ok=f=>f.hit?.ok?ease(f.hit.p,0,.86):0
export const pressed=(f,id)=>f.hit?.id===id?bounce(f):f.held===id?.88:0
export const spot=(id,x,y,z)=>({id,x,y,z})
const benchMaterials=new Map()
let grainMap,weaveMap
function tile(w,h,rx,ry,draw){
  const c=document.createElement('canvas')
  c.width=w;c.height=h
  draw(c.getContext('2d'),w,h)
  const map=new T.CanvasTexture(c)
  map.colorSpace=T.SRGBColorSpace
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.repeat.set(rx,ry)
  map.anisotropy=4
  return map
}
const noise=n=>{const v=sin(n*127.1)*43758.5453;return v-Math.floor(v)}
function timber(){
  return grainMap??=tile(1024,512,4,1,(g,w,h)=>{
    const rows=8,ph=h/rows
    for(let r=0;r<rows;r++){
      const top=r*ph,t=Math.round(238+15*noise(r+1))
      g.fillStyle=`rgb(${t},${t-4},${t-8})`
      g.fillRect(0,top,w,ph)
      for(let i=0;i<18;i++){
        const n=r*31+i,y=top+7+(ph-14)*noise(n+3)
        const amp=.6+2.4*noise(n+9),turns=1+Math.floor(3*noise(n+17))
        g.strokeStyle=`rgba(82,42,30,${(.05+.12*noise(n+23)).toFixed(3)})`
        g.lineWidth=.6+1.1*noise(n+29)
        g.beginPath()
        // 정수 주기라 좌우 반복 경계가 이어진다.
        for(let x=0;x<=w;x+=32)g.lineTo(x,y+amp*sin(x/w*pi*2*turns+n))
        g.stroke()
      }
      g.fillStyle='rgba(60,28,24,.5)'
      g.fillRect(0,top,w,2)
      g.fillRect(Math.floor(40+(w-80)*noise(r+41)),top,2,ph)
      g.fillStyle='rgba(255,255,255,.3)'
      g.fillRect(0,top+2,w,1)
    }
  })
}
function weave(){
  return weaveMap??=tile(128,128,14,9,(g,w,h)=>{
    g.fillStyle='#f2f4f3';g.fillRect(0,0,w,h)
    for(let y=0;y<h;y+=4)for(let x=0;x<w;x+=4){
      const a=.05+.1*noise(x*.37+y*5.3+1)
      g.fillStyle=(x+y)/4%2?`rgba(18,34,40,${a.toFixed(3)})`:`rgba(255,255,255,${(a*2).toFixed(3)})`
      g.fillRect(x,y,4,3)
    }
  })
}
function benchMaterial(color,map,roughness){
  if(!benchMaterials.has(color))benchMaterials.set(color,new T.MeshStandardMaterial({color,map,roughness}))
  return benchMaterials.get(color)
}
function surfaceSheet(parent,material,y,w,d){
  const sheet=plane(parent,material,0,y,0,w,d)
  sheet.rotation.x=-pi/2
  sheet.castShadow=false
  return sheet
}
export function bench(root,snack=false){
  const base=group(root)
  const top=snack?'#77635a':'#825148'
  soft(base,ink,0,.419,0,4.91,.834,1.442,.078)
  soft(base,brass,0,.829,0,5.018,.061,1.535,.028)
  soft(base,top,0,.875,0,5.095,.05,1.58,.023)
  surfaceSheet(base,benchMaterial(top,timber(),.7),.9003,5.04,1.52)
  for(const z of [-.687,.687])box(base,'#f1c186',0,.9006,z,5,.0007,.009)
  for(let k=-24;k<=24;k++)box(base,k%3?'#575274':'#333651',k*.096,.394,.725,.059,.751,.035)
  for(const s of [-1,1]){
    // 양옆 창구. 옆에서 봐도 영수증 롤과 표 정리함이 같은 상판 위에 남는다.
    const x=s*1.34,station=group(base,x,.901,-.27)
    station.rotation.y=-s*.26
    soft(station,'#513644',0,.142,0,.465,.28,.472,.028)
    soft(station,brass,0,.041,0,.483,.021,.488,.009)
    soft(station,'#344c61',0,.162,.218,.428,.189,.062,.024)
    for(const y of [.126,.212]){
      soft(station,night,0,y,.247,.347,.054,.02,.006)
      box(station,brass,0,y,.26,.122,.012,.007)
    }
    for(let i=-5;i<=5;i++)box(station,'#b37450',-s*.233,.16,.035*i,.009,.173,.013)
    soft(station,'#8e543c',0,.292,0,.484,.053,.482,.019)
    soft(station,brass,0,.311,0,.49,.01,.49,.005)
    rod(station,brass,0,.46,-.171,.014,.283)
    const monitor=group(station,0,.619,-.154)
    monitor.rotation.x=-.135
    soft(monitor,brass,0,0,0,.439,.264,.064,.024)
    soft(monitor,ink,0,0,.028,.429,.25,.046,.018)
    soft(monitor,'#23505b',0,0,.049,.385,.205,.009,.004)
    for(let j=0;j<3;j++){
      box(monitor,unlit(j?mint:peach),-.043+.022*j,.057-j*.054,.058,.198-.04*j,.011,.004)
      box(monitor,cream,.119,.057-j*.054,.058,.049,.011,.004)
    }
    if(s<0){
      soft(station,'#465e70',0,.393,.039,.311,.148,.237,.025)
      soft(station,'#abbdba',0,.46,.033,.308,.029,.23,.011)
      soft(station,night,0,.468,.041,.213,.038,.053,.009)
      box(station,cream,0,.514,.043,.178,.078,.005).rotation.x=-.1
      for(let j=0;j<3;j++)box(station,navy,0,.535-j*.015,.05,.128-.016*j,.003,.004)
      orb(station,unlit(mint),.112,.414,.159,.008)
    }else{
      for(let i=0;i<3;i++){
        const slot=group(station,0,.327+.046*i,.114-.088*i)
        soft(slot,'#25354d',0,0,0,.36,.046,.087,.011)
        for(let j=-1;j<=1;j++){
          const paper=group(slot,j*.115,.065,0)
          paper.rotation.x=-.24
          soft(paper,[navy,ruby,'#147276'][(i+j+1)%3],0,0,0,.105,.127,.017,.005)
          box(paper,cream,0,.035,.009,.087,.015,.002)
          box(paper,brass,0,.014,.009,.061,.006,.002)
        }
      }
    }
    shadow(base,x,.9012,-.179,.824,.761)
  }
  if(snack){
    // 대기 줄에서도 수령하는 곳이 보이는 매점 앞판.
    soft(base,brass,0,.613,.764,.584,.164,.019,.009)
    soft(base,night,0,.613,.777,.567,.148,.017,.008)
    print(base,'주 문   수 령',0,.613,.788,.439,.097,cream)
    for(const side of [-1,1])for(let i=-1;i<=1;i++)box(base,brass,.415*side,.61+.032*i,.747,.184-.052*Math.abs(i),.008,.009)
  }else{
    soft(base,night,0,.908,0,1.13,.016,.729,.007)
    soft(base,'#325058',0,.918,0,1.109,.008,.715,.003)
    surfaceSheet(base,benchMaterial('#325058',weave(),.94),.9221,1.1,.706)
    for(const s of [-1,1]){
      for(let j=-16;j<=16;j++)box(base,'#dfb885',j*.032,.9225,.333*s,.013,.0005,.0025)
      for(let j=-10;j<=10;j++)box(base,'#dfb885',.536*s,.9225,j*.031,.0025,.0005,.013)
      for(const v of [-1,1])orb(base,brass,s*.519,.9226,v*.316,.006,.002,.006,8)
    }
  }
  batch(base)
}
export function keyModel(parent){
  const p=group(parent)
  ring(p,brass,-.042,0,0,.036,.005,22)
  soft(p,'#95a6af',.019,0,-.003,.089,.065,.026,.012)
  soft(p,ink,.017,0,0,.085,.06,.027,.01)
  soft(p,'#b8c8ce',.096,0,0,.091,.017,.012,.005)
  box(p,'#788999',.087,-.003,.007,.063,.003,.002)
  ring(p,'#8ba3b8',-.029,.007,.01,.014,.0025)
  for(const i of [0,1,3,4])box(p,'#a8bac9',.079+i*.013,.011,0,.007,.009,.008)
  soft(p,ruby,.011,0,.017,.019,.027,.009,.004)
  soft(p,navy,.037,0,.017,.02,.029,.009,.004)
  ring(p,cream,.011,.003,.021,.004,.001,12)
  box(p,cream,.011,-.003,.022,.011,.007,.002)
  orb(p,unlit('#47f5d9'),.048,.018,.015,.003,.003,.002,6)
  batch(p)
  return p
}
// 기울어진 기기의 앞턱을 받치는 고무발과 접지 그림자.
export function footing(parent,{x,y,z,h,d,width,depth,shade=.5}){
  const feet=group(parent)
  for(const s of [-1,1])soft(feet,night,s*x,y,z,.09,h,d,.008)
  batch(feet)
  shadow(parent,0,.925,.03,width,depth,shade)
}
export function switchKey(p,x,y,z,w=.246,h=.106,c=ink,fit=.93){
  const base=group(p,x,y,z)
  soft(base,night,0,0,-.013,w+.014,h+.014,.022,.011)
  const body=panel(base,0,0,.022,w,h,c,fit)
  function set(label,press=0){
    body.root.position.z=.022-press*.014
    body.write(label)
  }
  return {base,set}
}
function scanner(root,guest){
  const shell=group(root),p=group(shell,0,1.168,.025)
  footing(shell,{x:.19,y:.934,z:.095,h:.026,d:.05,width:.8,depth:.44})
  const plate=group(p)
  const booking=group(shell)
  soft(booking,cream,0,0,0,.235,.133,.006,.003)
  box(booking,navy,0,.038,.004,.231,.053,.003)
  print(booking,'달빛극장',0,.037,.008,.157,.037,cream)
  for(let i=0;i<22;i++)box(booking,night,(i-10.5)*.008,-.026,.004,.002+i%3*.001,.043,.002)
  batch(booking)
  box(plate,ink,0,-.041,-.147,.196,.122,.25).rotation.x=.62
  soft(plate,ink,0,0,-.041,.56,.344,.073,.031)
  soft(plate,brass,0,0,-.007,.518,.311,.017,.008)
  soft(plate,night,0,0,.005,.496,.286,.017,.007)
  // 검표면의 물리 버튼과 읽음 표시가 같은 좌표에 남도록 받침을 분리한다.
  soft(plate,'#754235',0,-.032,-.089,.572,.353,.089,.037)
  soft(plate,navy,0,-.166,-.165,.672,.052,.31,.022).rotation.x=.62
  for(const sign of [-1,1]){
    soft(plate,brass,sign*.282,-.049,-.097,.043,.102,.212,.015).rotation.x=.62
    soft(plate,'#427179',.242*sign,0,.012,.013,.26,.018,.006)
    for(const top of [-1,1])orb(plate,cream,.261*sign,.143*top,.003,.006,.006,.004,7)
    for(let i=0;i<4;i++)box(plate,'#553646',sign*(.151+i*.021),-.15,.003,.014,.006,.005)
  }
  const indicators=[-.04,0,.04].map(x=>orb(p,unlit(mint),x,-.149,.006,.01,.005,.004,9))
  const card=ticket(p,0,0,.024)
  const loading=group(p,0,0,.021)
  soft(loading,'#18364a',0,0,-.008,.459,.225,.012,.005)
  const guideMarks=group(loading)
  for(const side of [-1,1])for(const end of [-1,1]){
    box(guideMarks,unlit(mint),.183*side,.088*end,0,.052,.006,.004)
    box(guideMarks,unlit(mint),.206*side,.074*end,0,.006,.035,.004)
  }
  print(loading,'손님 표',0,.034,.004,.238,.086,cream)
  print(loading,'입장 기준 키로 ↓',0,-.044,.004,.344,.059,mint)
  batch(loading)
  const brows=guest.head.getObjectByName('brows')
  const brace=workHand(p,'rail',true),stylus=workHand(p)
  const leftElbow=[-.51,-.629,.905],rightElbow=[.51,-.629,.905]
  // 왼손이 손잡이를 감싸고 오른손은 기기 앞턱에서 선택한 키로 움직인다.
  for(const s of [-1,1]){
    soft(plate,'#39475a',s*.289,-.113,.003,.046,.126,.079,.021)
    strip(plate,brass,[s*.246,-.124,.047],[s*.323,-.124,.047],.016)
    for(const y of [-.157,-.076])rod(plate,night,s*.291,y,.042,.014,.046,.014,12).rotation.z=pi*.5
  }
  const shelf=group(p,0,-.167,.023)
  const options=[-1,0,1].map(i=>switchKey(shelf,i*.17,0,.015,.158,.068,navy,.823))
  const status=panel(p,0,.233,-.035,.509,.098,night)
  box(plate,navy,0,.213,-.092,.239,.191,.052)
  const beam=group(p,0,-.075,.026)
  const laser=box(beam,unlit('#ff5837'),0,0,0,.008,.067,.003)
  const guide=group(p,0,0,.028)
  for(const s of [-1,1])for(const t of [-1,1]){
    box(guide,unlit('#9a4324'),s*.059,t*.044+.003,0,.013,.005,.002)
    box(guide,unlit('#9a4324'),s*.064,t*.038+.003,0,.004,.016,.002)
  }
  batch(guide)
  const sweep=halo(beam,'#ff7128',0,0,.003,.084,.113,.56)
  const found=halo(beam,mint,0,0,.003,.115,.116,.85)
  const bracket=group(p,0,-.076,.027)
  for(const s of [-1,1]){
    const x=.02+.066*s
    for(const y of [-.025,.025])box(bracket,unlit(mint),x-s*.012,y,0,.026,.005,.002)
    box(bracket,unlit(mint),x,0,0,.006,.053,.002)
  }
  const light=box(p,unlit(mint),0,-.12,.028,.135,.004,.002)
  batch(bracket)
  const instant=panel(p,0,-.167,.042,.222,.075,'#155f5b')
  const trigger=group(p,.285,-.092,.061)
  const cap=group(trigger)
  soft(cap,'#155f5b',0,0,0,.093,.109,.054,.02)
  soft(cap,'#41b59e',0,0,.024,.076,.093,.017,.007)
  for(let k=-3;k<=3;k++)box(cap,cream,k*.008,0,.034,k%2?.003:.005,.042,.003)
  batch(cap)
  const stamp=panel(p,0,0,.049,.29,.097,'#146861')
  stamp.write('입장 확인')
  stamp.root.rotation.z=.03
  batch(plate)
  function tick(f){
    const {step,card:c,actions,meter}=f
    const reading=step.view==='scan',decide=step.view==='admit'
    const narrow=f.aspect<1.232
    const q=ok(f)
    const wrong=f.hit&&!f.hit.ok
    const receive=step.source?.id==='booking'
    const returned=c.steps[0].source?.id==='booking'&&!receive
    const released=returned?1:receive&&f.dragSource?1:receive?q:0
    const time=f.reduced?.41:f.t
    const tall=1-ease(f.aspect,.65,.85),small=f.height<225
    const mistake=wrong&&!f.reduced?sin(f.hit.p*pi):0
    const engaged=f.reduced?.54:.5+.5*sin(time*2.1)
    const quote=!!step.quote,scanGuest=reading&&c.id==='entry'
    const detail=scanGuest&&returned
    guest.root.visible=!detail
    trigger.visible=detail
    const present=narrow?1.34:small?1.17:1.117
    const height=present+.013*engaged-.034*q+.039*mistake
    const depth=narrow?.253:.362,spread=small?1.394:narrow?1:1.126
    const ask=!reading&&f.age<1.09
    const look=f.reduced?.64:ease(f.age,.12,.88)
    const release=scanGuest?1:released
    const swivel=quote?.218:scanGuest?-.157:0
    const offset=quote?-.119:scanGuest?.094:0
    guest.root.position.set(narrow?-.032+offset:-.854+(quote?.049:scanGuest?-.03:0),.001+.027*tall-(small?.035:0),
      narrow?mix(-1.189,-.968,tall):small?-1.109:-1.25)
    guest.root.rotation.y=narrow?.069+swivel:.276+(quote?.127:scanGuest?-.13:0)
    // 종이 양끝을 잡던 손은 질문할 때 손바닥을 펴고, 승인될 때는 표를 돌려받을 준비를 한다.
    const grip=.119*spread
    const left=quote?[-.226-.06*look,1.132+.107*look+.015*engaged,.362]:
      scanGuest?[-.229+.083*q,1.231+.043*look+.087*q,.297+.158*q]:[-.271,1.159,.274]
    const right=quote?[.174-.095*look,1.341+.031*engaged,.258-.07*look]:
      scanGuest?[.093+.012*engaged,1.184+.05*engaged,.196]:[.24,1.166,.301]
    const thanks=scanGuest?q:0
    guest.animate(time,{
      pitch:(quote?.041+.124*look:scanGuest?.223-.081*look:.103)-.093*q+.082*mistake,
      yaw:(narrow?-.03:.036)+(quote?.147-.24*look:scanGuest?.154*look:0)+.19*mistake,
      nod:.062+(scanGuest?.81:.56)*q,smile:wrong?.04:quote?.105+.187*engaged+.42*q:scanGuest?.34+.272*look+.38*q:.19+.17*engaged,
      gazeY:wrong?-.61:quote?.047-.55*look:scanGuest?-.61+.56*look:.12-.413*look,
      gaze:(narrow?.062:.32)+(quote?.38-.48*look:scanGuest?-.371+.522*look:0),
      surprise:mistake*.52+(quote?.3*(1-q):0),talk:ask?(quote?.84:.45):thanks*.66,
      wave:quote?.218*look*(1-q):0,
      left:[mix(-grip,left[0],release),mix(height,left[1],release),mix(depth,left[2],release)],
      right:[mix(grip,right[0],release),mix(height+.006,right[1],release),mix(depth,right[2],release)]})
    if(quote)guest.head.rotation.z+=.107*(1-q)*look
    brows.position.y=mistake*.009+(ask?.004:0)
    booking.position.set(0,height+.007,depth+.009).applyQuaternion(guest.root.quaternion).add(guest.root.position)
    booking.rotation.set(-.114,guest.root.rotation.y,.027+.04*mistake)
    booking.scale.setScalar(mix(spread,1,f.dragSource||f.hit?.dragSource?1:q))
    booking.visible=!scanGuest&&!returned&&(!receive||q<.78)
    loading.visible=receive&&q<.72
    card.root.visible=!loading.visible
    p.rotation.x=detail?-.824:narrow?-.379:-.229
    shelf.visible=decide
    const passed=q>=.5
    const count=reading?3:step.inspect?0:step.field+Number(passed)
    const mask=step.quote?1|(passed?1<<step.field:0):step.checkedField&&!passed?1|(1<<step.checkedField):(1<<count)-1
    const onPaper=step.inspect?c.exception:c.show
    card.update(onPaper,'F열 8번',onPaper.date,count,small||narrow,mask)
    card.root.scale.set(small?1.091:1.04,small?1.081:1.026,1)
    for(const [i,led]of indicators.entries()){
      const miss=wrong&&actions.findIndex(a=>a.id===f.hit.id)===i
      led.material=unlit(miss?'#ff7965':step.inspect?(q&&i===step.field?mint:'#699198'):(mask&(1<<i))?mint:!decide&&!step.quote&&i===step.field?'#ffe48e':'#55556c')
    }
    const focus=actions.findIndex(a=>a.id===f.hover)
    guide.visible=!reading&&!decide&&!f.hit&&(focus>=0||f.assisted)
    const touch=actions.findIndex(a=>a.id===f.hit?.id||a.id===f.held)
    const press=touch<0||wrong||receive&&(f.dragSource||f.hit?.dragSource)?0:pressed(f,actions[touch].id)
    brace.pose(-.281,-.123,.049,.038,.064,1,leftElbow)
    const reach=reading?.214:(touch-1)*(decide?.17:.142)
    // 대기할 때에는 오른쪽 손잡이 위, 누를 때에는 키의 글자보다 아래로 접근한다.
    const idle=decide?.323:.294
    const restY=decide?-.098:-.155
    const dip=decide?.15*sin(press*pi):0
    if(detail){
      // 손끝 아래의 검표 키가 같은 순간 눌린다.
      trigger.position.z=.061-.016*press
      stylus.pose(.371-.009*press,-.087-.012*press,.097-.016*press,-.138,-.123,1.03,rightElbow)
    }else stylus.pose(mix(idle,reach+.073,press),mix(restY,decide?-.244:reading?-.189:-.193,press)-dip,
      .078+.018*press,-.226+.162*press,-.124-.145*press,1,rightElbow)
    const shift=reading||step.field||f.reduced?0:-(1-ease(f.age,0,.21))*.037
    card.root.position.set(wrong&&!f.reduced?sin(f.hit.p*pi*4)*.013:0,shift,.021)
    guide.position.set(((focus<0?step.field??1:focus)-1)*.142,shift,.028)
    const current=step.queue||c.show
    status.write(step.inspect?c.show.date+' · '+c.show.slot+'회 · '+c.show.room+'관':
      step.quote?'손님 말씀   '+step.quote:reading||step.queue?'입장 중   '+current.room+'관 '+current.slot+'회':'오늘    '+c.show.date)
    beam.visible=bracket.visible=instant.root.visible=reading
    for(const led of indicators)led.visible=!reading
    if(reading){
      const width=.366*(step.high-step.low),x=.366*(f.zoneCenter-.5)
      const good=f.inZone||f.assisted||q>0
      const back=f.age/step.seconds%2>1
      instant.write(wrong?'다시':q?'확인':good?'지금!':back?'← 대기':'대기 →')
      instant.root.position.x=x
      beam.position.x=(meter-.5)*.366
      laser.material=unlit(good?'#007c68':'#ea3226')
      found.visible=good;sweep.visible=!good
      bracket.scale.set(width/.132,good?1.2:1,1)
      bracket.position.x=x-.02*bracket.scale.x
      light.visible=good
      light.position.x=x;light.scale.x=width
    }else light.visible=false
    stamp.root.visible=reading&&q>0
    stamp.root.scale.setScalar(.84+.21*bounce(f))
    // 정면 인계 → 옆에서 표 대조 → 안내대 → 바코드에 가까운 시점. 시선을 바꿔도 입력 위치는 정지시킨다.
    if(detail){
      // 첫 손님의 질문을 마친 뒤, 작업대 위로 시선을 내려 바코드와 실제 검표 키에 집중한다.
      lens(f,[.016,1.196,.021],.807,.672,.857,.156)
      const pos=marker('read',trigger,0,0,.035)
      return [{...marker('read',trigger,0,.092,.043),center:[pos.x,pos.y,pos.z],radius:.242}]
    }
    if(narrow){
      if(quote)lens(f,[-.04,mix(1.323,1.437,tall),.016],.883,.953,mix(.25,.353,tall),-.113)
      else if(scanGuest)lens(f,[.016,mix(1.32,1.413,tall),.024],.792,.951,mix(.224,.36,tall),.072)
      else lens(f,[0,mix(1.337,1.471,tall),.016],.835,.939,mix(.245,.397,tall),-.019)
    }else if(quote)lens(f,[-.166,1.23,.014],1.234,small?.682:.715,.058,-.128)
    else if(scanGuest)lens(f,[-.115,1.192,.027],1.19,small?.677:.692,.042,.085)
    else lens(f,[-.134,small?1.165:1.204,.008],1.17,small?.697:.716,small?.026:.042,-.019)
    if(reading)return [marker('read',p,.245,-.076,.047)]
    const points=actions.map(({id,label},i)=>{
      if(decide)options[i].set(label,pressed(f,id)+Number(!!f.dragSource&&f.hover===id)*.36)
      const x=(i-1)*(decide?.17:.142)
      const pos=marker(id,p,x,decide?-.167:-.014,decide?.059:.028)
      const pinX=decide?x:(i-1)*.153
      return {...marker(id,p,pinX,decide?(small?-.268:-.243):-.159,.044),center:[pos.x,pos.y,pos.z]}
    })
    if(receive){
      const origin=marker('booking',booking,narrow?-.193:-.188,0,.011)
      const center=marker('center',booking)
      points.push({...origin,center:[center.x,center.y,center.z]})
      // 집은 종이가 단말기 앞에서 움직여야 입장판이나 손님 몸에 파묻히지 않는다.
      const dock=marker('dock',p,0,-.012,.151)
      // 투입 성공 시 판 앞으로 가져오고, 틀렸으면 기기 위로 들어 올려 손님에게 돌려준다.
      const carrying=f.dragSource||f.hit?.dragSource
      const near=carrying?wrong?1-ease(f.hit.p,.215,.87):1:q
      booking.position.lerp(dock,1-ease(1-near,.34,1))
      booking.position.y+=.434*sin(near*pi)
      if(dragTo(f,booking,.065)){
        const weight=f.dragSource?1:1-ease(f.hit?.elapsed??.2,0,.12)
        booking.position.y+=.145*weight*ease(1.334-booking.position.y,0,.217)
        booking.rotation.set(-.217,0,-.043)
      }
    }
    return points
  }
  return {root:shell,tick}
}
function entrance(root,guest){
  const p=group(root)
  const shadowAt=shadow(p,0,.027,0,.728,.591)
  // 표를 건네기 전에는 손님이 기둥 사이에서 기다린다. 고른 관의 문이 열린 뒤 통로로 돌아선다.
  const reader=group(p,0,0,-.408),station=group(reader)
  rod(station,ink,0,.355,.03,.073,.656)
  rod(station,brass,0,.07,.023,.188,.069,.295)
  soft(station,ink,0,.687,0,.924,.476,.104,.04).rotation.x=-.404
  soft(station,brass,0,.695,.027,.877,.459,.059,.021).rotation.x=-.404
  soft(station,night,0,.703,.053,.862,.438,.036,.017).rotation.x=-.404
  for(let k=-2;k<=2;k++)orb(station,unlit(mint),k*.078,.528,.155,.014,.009,.008,9)
  const path=group(p)
  for(const side of [-1,1]){
    for(const z of [.91,1.348])strip(path,'#dc9b61',[.212*side,.025,z],[0,.025,z-.176],.012)
    box(path,brass,.963*side,.023,.59,.012,.004,1.72)
  }
  batch(path);batch(station)
  const card=ticket(reader,0,.727,.079,1.786)
  const ready=panel(reader,0,.708,.094,.726,.225,'#17555b')
  // 휴대폰의 작은 표에서도 상영관 칸을 읽도록 렌즈를 댄다.
  const roomTag=panel(card.root,.146,.003,.042,.125,.109,'#173e55',.86)
  const tab=group(card.root)
  soft(tab,brass,.146,.003,.005,.135,.119,.004,.002)
  batch(tab)
  ready.root.rotation.x=-.404
  const threshold=group(p)
  for(const s of [-1,1]){
    strip(threshold,unlit('#99ffda'),[.231*s,.032,.328],[0,.032,.071],.019)
    strip(threshold,unlit('#99ffda'),[.19*s,.032,.066],[0,.032,-.117],.014)
  }
  batch(threshold)
  function tick(f){
    const {room}=f.card.show,wait=f.reduced?.84:f.t
    const t=f.hit?.ok?(f.reduced?1:f.hit.p):0
    const receive=ease(t,.02,.35),walk=ease(t,.241,.964)
    const side=room===1?-1:1,home=.641*side,end=(room-2)*1.43
    const portrait=f.aspect<1.03
    // 바깥 관은 같은 쪽 통로로 진입한다. 중앙의 안내 표찰 앞을 가로지르지 않는다.
    const startX=portrait?.722*side:home
    const x=mix(startX,end,walk),z=mix(portrait?-.607:-1.424,-2.401,walk),turn=ease(t,.08,.38)
    const approach=room===2?-.404:.318
    const over=f.hover?.startsWith('hall')
    guest.root.position.set(x,.02,z)
    guest.root.rotation.y=-side*(.26+turn*(pi-.26)+approach*sin(pi*walk))+.058*sin(wait*1.64)*(1-turn)
    guest.animate(wait,{walk:!f.reduced&&walk>0&&walk<1?1:0,
      wave:turn?0:over?.81:.32+.095*sin(wait*2.1),smile:.72+.28*receive,talk:.18*(1-turn),
      nod:.24+.44*receive,yaw:.132*side*(1-turn)})
    shadowAt.position.set(x,.024,z)
    card.update(f.card.show,'F열 8번',f.card.show.date,0,true)
    roomTag.write(room+'관')
    const front=portrait?.741:0
    const offset=portrait?-.118*side:0
    reader.position.z=-.408+front
    card.root.position.set(mix(offset,end,receive),.707+.64*receive+.215*sin(pi*receive),.089-(1.84+front)*receive)
    card.root.rotation.set(-.403+.175*receive,0,.018*sin(wait*2.22)*(f.held?1:0))
    card.root.scale.setScalar(mix(portrait?3.092:1.989,.893,receive))
    card.root.visible=receive<1
    ready.root.visible=receive>.46||!!f.dragSource
    if(ready.root.visible)ready.write(room+'관   '+(receive>.46?'입장':'안내'))
    threshold.visible=t>0
    threshold.position.set(end,.002,-2.02)
    lens(f,[0,portrait?1.288:1.395,-2.107],portrait?3.936:4.46,3.482,portrait?.167:.086)
    if(dragTo(f,card.root,.079))card.root.rotation.x=-.126
    const source=marker('ticket',reader,offset-(portrait?.817:.532),.681,.093)
    return [{...source,center:[offset,source.y,source.z]},...f.actions.map((a,i)=>spot(a.id,(i-1)*1.43,1.17,-2.401))]
  }
  return {root:p,tick}
}
function pairOfTickets(root){
  const p=group(root)
  const stubs=[0,1].map(()=>ticket(p,0,0,0,.84))
  const today=panel(p,0,1.142,-.196,.618,.099,ink)
  const label=group(p,0,1.23,-.21)
  soft(label,brass,0,0,0,.273,.08,.025,.01)
  print(label,'입장 기준',0,.003,.016,.223,.064,ink)
  batch(label)
  const slots=[-.206,.206].map(x=>switchKey(p,x,1.106,-.093,.328,.108,navy))
  function tick(f){
    const {show,today:now,exception}=f.card,q=ok(f)
    const choosing=f.step.view==='twins'
    const answer=f.actions.findIndex(a=>!a.bad)
    const vertical=choosing&&!!exception&&f.aspect<.919
    today.root.visible=label.visible=choosing||!!exception
    const tall=vertical?1.28:choosing?1.145:1.32
    today.root.position.y=tall
    today.root.scale.setScalar(vertical?.877:1)
    label.position.y=tall+.087
    label.visible=choosing
    slots.forEach((a,i)=>{
      a.base.visible=!choosing
      a.set(f.actions[i].label,pressed(f,f.actions[i].id))
    })
    today.write(exception?show.date+' · '+show.slot+'회 · '+show.room+'관':'오늘  '+show.date)
    stubs.forEach(({root:o,update},i)=>{
      const valid=now===i
      const slip=valid?show:exception||{...show,date:show.next}
      update(slip,'F열 8번',slip.date)
      o.visible=choosing||!valid
      o.position.set(choosing?(i-.5)*.414-.034*pressed(f,'t'+i):(answer-.5)*.412*q,choosing?1.004+.074*pressed(f,'t'+i):.997+.115*q,choosing?.068-.017*i:.239-.349*q)
      o.rotation.set(choosing?-.644:-.818+.329*q,0,choosing?(i-.5)*-.095:0)
      o.scale.setScalar(choosing?.837:.867-.195*q)
      if(vertical){
        o.position.set(.022,1.069+.039*pressed(f,'t'+i),-.043+.328*i)
        o.rotation.set(-1.146,0,(i-.5)*.043)
        o.scale.setScalar(1.139)
      }
    })
    if(vertical)lens(f,[0,1.102,.026],.696,.885,.992)
    else lens(f,[0,choosing?1.099:exception?1.119:1.036,.024],.91,choosing?.608:exception?.753:.564,.446)
    if(choosing)return stubs.map(({root:o},i)=>{
      if(!vertical)return marker('t'+i,o,0,-.105,.018)
      const pin=marker('t'+i,o,-.251,0,.012)
      const center=marker('t'+i,o,.001,0,.012)
      return {...pin,center:[center.x,center.y,center.z]}
    })
    const item=stubs[1-now].root
    if(dragTo(f,item,.12))item.rotation.x=-.39
    return [marker('ticket',p,.235,1.008,.242),...slots.map((a,i)=>marker(f.actions[i].id,a.base,0,-.066,.045))]
  }
  return {root:p,tick}
}
function kiosk(root){
  const p=group(root),base=group(p,0,1.159,-.033)
  base.rotation.x=-.339
  const fixed=group(base)
  soft(fixed,night,0,0,-.053,.788,.463,.095,.044)
  soft(fixed,navy,0,0,-.006,.739,.408,.027,.012)
  soft(fixed,ink,0,-.24,-.028,.806,.041,.262,.018)
  shadow(p,0,.925,-.032,.96,.467)
  for(const side of [-1,1]){
    soft(fixed,'#d09b61',side*.379,0,-.01,.013,.39,.047,.006)
    for(const y of [-.192,.192])orb(fixed,brass,.349*side,y,.01,.006,.006,.008,8)
    for(let j=0;j<4;j++)box(fixed,ink,side*.34,.109+j*.017,.008,.032,.007,.026)
    for(let j=0;j<5;j++)box(fixed,unlit('#feaf67'),side*(.164+j*.036),-.221,.047,.021,.006,.008)
  }
  const waiting=group(base)
  soft(waiting,night,0,-.198,.103,.342,.063,.02,.009)
  print(waiting,'달빛극장',0,-.197,.117,.21,.056,cream)
  batch(waiting)
  const selector=group(base)
  const seats=[-.28,-.14,.14,.28].map(x=>{
    const chair=group(selector,x,-.014,.014)
    soft(chair,'#155a57',0,.01,.004,.115,.128,.036,.013)
    soft(chair,'#4fc3a0',0,.018,.018,.103,.098,.024,.009)
    soft(chair,'#8df4c9',0,.05,.03,.087,.021,.019,.008)
    soft(chair,'#297c73',0,-.041,.025,.124,.032,.07,.013)
    soft(chair,'#71d4b7',0,-.023,.039,.104,.019,.061,.01)
    for(const s of [-1,1]){
      soft(chair,'#154956',.055*s,-.018,.038,.013,.046,.068,.005)
      box(chair,brass,.055*s,.006,.041,.012,.005,.039)
    }
    batch(chair)
    const marker=group(chair,0,.017,.079)
    soft(marker,ink,0,0,0,.11,.122,.016,.007)
    for(const sign of [-1,1])box(marker,unlit(peach),0,0,.009,.018,.093,.004).rotation.z=.72*sign
    return {chair,marker}
  })
  const status=panel(base,0,.139,.021,.621,.077,night)
  const aisle=group(selector)
  for(let i=-2;i<=2;i++)box(aisle,unlit('#ecc48b'),0,.004+i*.026,.016,.009,.013,.004)
  batch(aisle)
  const labels=[-.208,.208].map(x=>panel(selector,x,-.13,.022,.225,.071,navy))
  const printer=group(base)
  const actions=[-.155,.155].map(x=>switchKey(printer,x,-.07,.035,.246,.129,'#16605f'))
  const teeth=group(printer)
  soft(teeth,'#8693af',0,.054,.026,.667,.053,.039,.012)
  soft(teeth,night,0,.052,.045,.642,.036,.023,.009)
  for(let i=-19;i<=19;i++)box(teeth,'#bdc1c1',i*.016,.04,.057,.009,.01,.009).rotation.z=.785
  batch(teeth)
  const palms=[workHand(p,false,true),workHand(p)]
  const tickets=[-.161,.161].map(x=>ticket(printer,x,.039,.048,.69))
  const cut=group(printer)
  for(let j=0;j<12;j++)box(cut,unlit('#ffe597'),0,.037-j*.012,.103,.003,.008,.002)
  batch(cut)
  const pull=group(printer)
  for(const side of [-1,1]){
    const wing=group(pull,side*.036,-.139,.103)
    for(const y of [-1,1])box(wing,unlit(mint),0,.008*y,0,.039,.006,.004).rotation.z=-side*y*.559
  }
  batch(pull)
  batch(fixed)
  function tick(f){
    const {card,step}=f,q=ok(f),rip=step.view==='rip'
    const pick=step.view==='map'
    selector.visible=pick;printer.visible=!pick
    for(const [i,hand]of palms.entries()){
      const separate=rip?Math.max(f.meter,q):0
      hand.pose((i?1:-1)*(.354-.073*Number(rip)+.083*separate),1.048+.073*separate,.156+.091*separate,(i?-1:1)*.466,.077,1.12)
    }
    status.write(pick?card.row+'열     /     빈자리 2석':card.show.room+'관  '+card.show.slot+'회   ·   '+card.seat+' · '+(card.pair?8:5))
    seats.forEach(({chair,marker},i)=>{
      marker.visible=card.pair?i===0:i===3
      const pair=Math.floor(i/2)
      const hover=f.hover===f.actions[pair]?.id?1:0
      chair.position.z=.014+(card.pair===pair?q*.039:0)+.011*hover
      chair.position.y=-.014+.008*hover
    })
    labels.forEach((a,i)=>a.write(card.row+(i?'7  ·  8':'4  ·  5')))
    cut.visible=pull.visible=rip&&f.meter<.42
    if(pull.visible)pull.scale.x=1+.381*(f.reduced?0:sin(f.t*5))
    if(!pick){
      for(let i=0;i<2;i++){
        const a=actions[i],s=tickets[i]
        if(!rip)a.set(f.actions[i].label,pressed(f,f.actions[i].id))
        s.update(card.show,card.row+'열 '+((card.pair?7:4)+i)+'번')
        a.base.visible=!rip
        const lift=.093*(rip?Math.max(q,f.meter):0)
        const feed=rip?1:q
        s.root.position.set((i-.5)*(.306+lift),.116-.15*feed+.27*lift,.061+(rip?.063:0)+lift)
        s.root.rotation.set(rip?-.284-.18*lift:.02,0,(i-.5)*lift*5.5)
        s.root.visible=rip||q>.18
      }
    }
    lens(f,[0,1.168,-.042],.889,.593,.392)
    if(rip)return [marker('stubs',base,0,-.139,.144)]
    return f.actions.map((a,i)=>marker(a.id,base,(i-.5)*(pick?.417:.413),pick?.062:-.153,.082))
  }
  return {root:p,tick}
}
// 검표대와 입장구에 같은 외투를 입은 손님이 이어진다. 기존 관절에 옷깃과 소맷단을 맞춘다.
function cinemaGuest(){
  const guest=actor('guest4')
  const coat='#455775',piping='#899cb0',scarf='#347f82'
  const body=guest.root.getObjectByName('body')
  // 창구의 종이에서 반사되는 빛. 공용 얼굴 재질은 다른 동료도 쓰므로 손님의 것만 분리한다.
  const face=guest.head.getObjectByName('face')
  face.material=face.material.clone()
  face.material.emissive.set('#451f1a')
  face.material.emissiveIntensity=.39
  guest.head.getObjectByName('정돈한 머리와 옆머리 결').position.y=.005
  guest.head.add(sculpt('옆머리와 앞머리 결',({sweep,oval})=>{
    for(const s of [-1,1]){
      for(let i=0;i<5;i++){
        const x=.122+.007*i
        sweep(i%2?'#573a45':'#422e3e',[[.064*s,.17,.044],[x*s,.109,.088],
          [(x+.014)*s,.029,.097-.011*i],[(x+.017)*s,-.084,.083-.009*i],
          [(x+.011)*s,-.187+.006*i,.079-.009*i]],.0033,.0022,[s,.15,.53],true,17,5)
      }
      oval('#e5b975',s*.149,-.082,.047,.009,.013,.008,0,9,6)
    }
    for(let i=-5;i<=5;i++){
      const x=i*.023,z=.172-.055*(x/.127)**2
      sweep(i%2?'#724a4d':'#593744',[[-.028,.19,.06],[x*.6-.007,.144,z*.764],[x,.084,z],
        [x+.008+.008*sin(i),.037+.014*sin(i*2),z-.013]],.0025,.0016,[0,.12,1],true,14,5)
    }
    sweep('#cf965f',[[.126,.056,.103],[.143,.07,.082],[.167,.065,.06]],.005,.003,[1,.1,.44])
    oval('#fbdc9f',.133,.061,.106,.009,.009,.006,0,9,6)
  }))
  body.add(sculpt('관객의 스카프와 재킷',({sweep,panel,oval})=>{
    for(const s of [-1,1]){
      sweep(piping,[[s*.092,.443,.103],[s*.134,.399,.121],[s*.104,.359,.152],[s*.129,.347,.142],[s*.038,.215,.158]],.0037,.0029)
      sweep('#30425c',[[s*.134,.296,.126],[s*.118,.256,.139],[s*.079,.224,.151]],.0028,.0026)
      for(let i=0;i<3;i++)oval(brass,s*.026,.047+i*.048,.143,.006,.006,.004,0,8,6)
    }
    panel(scarf,[[-.065,.45,.148],[0,.429,.186],[.065,.45,.148],[.028,.389,.177],[-.021,.389,.177]])
    panel('#579d96',[[-.013,.412,.187],[-.035,.371,.172],[-.014,.29,.169],[.023,.32,.176],[.011,.406,.187]])
    sweep('#f1d49b',[[-.032,.367,.177],[-.011,.347,.178],[.015,.348,.184]],.0029,.002)
    oval('#266469',0,.412,.185,.029,.028,.016)
    oval('#ffdb91',.002,.419,.2,.009,.009,.004,0,10,6)
    oval('#d79d57',.142,.297,.126,.021,.021,.006)
    oval('#203955',.142,.297,.132,.016,.016,.004)
  }))
  const cuff=sculpt('재킷의 손목과 단추',({shell,sweep,oval})=>{
    shell(coat,[[-.211,.058,.059],[-.184,.063,.064],[-.174,.058,.058],[-.141,.064,.065]])
    for(const y of [-.22,-.19])shell(piping,[[y,.058,.061],[y+.004,.06,.063]])
    sweep('#30425c',[[.02,-.204,.057],[.023,-.173,.058],[.021,-.14,.062],[.024,-.105,.065]],.003,.003)
    for(const y of [-.207,-.178])oval('#f6ce8a',.016,y,.06,.007,.007,.004,0,10,6)
  })
  for(const limb of guest.root.children)if(limb.name==='forearm')limb.add(cuff.clone())
  return guest
}
export function admissions(scene){
  const root=group(scene),table=group(root)
  bench(table)
  const guest=cinemaGuest()
  root.add(guest.root)
  let lane
  const enter=entrance(root,guest),machine=scanner(table,guest),twins=pairOfTickets(table),pos=kiosk(table)
  return {root,tick(f){
    const view=f.step.view
    const active=view==='lane'?(lane??=laneBoard(table,guest)):view==='doors'?enter:['scan','ticket','admit'].includes(view)?machine:['map','print','rip'].includes(view)?pos:twins
    for(const part of [enter,machine,twins,pos])part.root.visible=part===active
    if(lane)lane.root.visible=active===lane
    guest.root.visible=active===machine||active===enter||active===lane
    table.visible=active!==enter
    return active.tick(f)
  }}
}
