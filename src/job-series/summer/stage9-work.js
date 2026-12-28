import * as T from './vendor/three.module.js'
import {group,box,plane,words,star,decal,ease,dragTo} from './kit.js'
import {batch} from './batch.js'
import {clipboard,gripRadio} from './stage9-handset.js'
import {stationery} from './stage9-stationery.js'
import {fairX} from './stage9-fair.js'
import {makeField} from './stage9-field.js'
import {recordBoard} from './stage9-log.js'
import {dressingRooms} from './stage9-rooms.js'
import {PI,cos,sin,ink,iron,milk,gold,rose,ice,berry,lit,finish,soft,rod,disk,ball,bar,emblem,sign,live,prop,spot,halo,walkie,shade} from './stage9-craft.js'

const tints=['#f58169','#5cd7c9','#9674df'],labels=['산호','민트','보라']
const mapIds=['lounge','office','gate']
const mapNames=['대기실','본부','안내대']
const active=(f,id)=>!!f.hit&&f.hit.id===id
const solved=f=>f.hit?.ok?ease(f.hit.p,0,.7):0
const wiggle=(f,id)=>active(f,id)&&!f.hit.ok&&!f.reduced?.02*sin(6*PI*f.hit.p):0
const mark=(f,id,main='#a6d7dd')=>active(f,id)?(f.hit.ok?'#adffad':'#fb9677'):main
function control(local,id,x,y,z,cx,cy,cz,radius=.16){
  const p=spot(local,id,cx,cy,cz)
  return {...spot(local,id,x,y,z),center:[p.x,p.y,p.z],radius}
}
const pressure=(f,id)=>f.held===id?1:active(f,id)?1-ease(f.hit.p,.48,1):0
function hinge(g,x,y,z,r=.029){
  disk(g,'#46506f',x,y,z,r,.018,12)
  box(g,'#adb0d2',x,y,z+.011,r*1.37,.006,.005).rotation.z=-.53
}
function plate(g,x,y,z,w,h,bg,c=ink,size=448){
  const root=group(g,x,y,z)
  const base=soft(root,bg,0,0,0,w,h,.044,.013)
  const label=live(root,0,0,.024,w*.88,h*.7,size,Math.floor(size*h/w))
  return {root,base,put:text=>label.put(text,c)}
}
// 도형은 캔버스 밖에 그리고 번진 그림자만 안쪽에 남긴다.
function stain(c,x,y,w,h,turn,blur,alpha){
  const away=c.canvas.width*3
  c.save()
  c.fillStyle='#fff'
  c.shadowColor='rgba(255,255,255,'+alpha+')'
  c.shadowBlur=blur
  c.shadowOffsetX=away
  c.translate(x-away,y);c.rotate(turn)
  c.fillRect(-w/2,-h/2,w,h)
  c.restore()
}
function contactPlane(parent,draw,sx,sy,z,w,h,opacity){
  const material=decal(draw,sx,sy)
  material.color.set('#1b1030')
  material.opacity=opacity
  material.alphaTest=.004
  material.depthWrite=false
  const o=plane(parent,material,0,0,z,w,h)
  o.renderOrder=-1
  return o
}
// 움직이지 않는 책상 소품의 접지는 텍스처 한 장으로 합친다.
function deskContacts(parent){
  return contactPlane(parent,(c,w,h)=>{
    const k=w/3.6
    const put=(x,y,a,b,turn,blur,alpha)=>
      stain(c,w/2+(x+.012)*k,h/2-(y-.012)*k,a*k,b*k,-turn,blur*k,alpha)
    put(0,0,2.12,1.31,0,.1,.85)
    put(.819,1.39,.772,.957,-.227,.1,.85)
    for(let i=0;i<2;i++){
      put(-.752,-1.398,.214,1.145,.447+.27*i,.065,.65)
      put(-1.242-i*.107,.025-i*.034,.076,.93,-.174-i*.06,.05,.85)
    }
    for(let i=0;i<3;i++)put(1.391+.025*i,.137+.012*i,.477,.693,.27-i*.14,.055,.5)
  },576,672,.0008,3.6,4.2,.5)
}
// [가로, 세로, 중심 x, 중심 y]
const footprints={
  radio:[1.65,1.115,0,.027],log:[2.033,1.243,0,0],sheet:[1.953,1.221,0,0],map:[1.991,1.216,0,0],
  table:[1.84,.84,0,.07],receipt:[1.981,1.174,0,0],close:[1.02,.85,0,.025]
}
function stationContact(parent){
  const o=contactPlane(parent,(c,w,h)=>stain(c,w/2,h/2,w*.8,h*.8,0,w*.066,1),256,256,.033,1,1,.46)
  return (id,kind)=>{
    const p=footprints[kind==='close'?'close':id]
    o.visible=!!p
    if(!p)return
    o.position.x=p[2];o.position.y=p[3]
    o.scale.set(p[0]/.8,p[1]/.8,1)
  }
}

function wood(g){
  const s=group(g)
  box(s,'#7a4853',0,0,-.084,8.68,6.96,.13)
  for(let n=0;n<27;n++){
    const y=.258*(n-13)
    soft(s,['#9d645d','#965852','#a06159'][(n+2)%3],0,y,-.059,8.68,.252,.109,.007)
    for(let j=0;j<5;j++){
      const x=2.4*sin(n+j*1.243)
      box(s,'#93514b',x,y+.088*cos(n*.43+j*2.74),-.003,.445+j*.106,.005,.003)
    }
  }
  const pad=group(s)
  soft(pad,'#363650',0,0,.012,2.12,1.31,.029,.013)
  for(const s of [-1,1]){
    box(pad,'#747493',0,.636*s,.028,2.071,.009,.004)
    box(pad,'#747493',s*1.038,0,.028,.009,1.267,.004)
  }
  // 세로 화면에서는 도구 위아래로 입장 팔찌와 접힌 진행 수첩이 살짝 보인다.
  const notebook=group(s,.819,1.39,.027)
  notebook.rotation.z=-.227
  soft(notebook,'#3a395a',0,0,0,.772,.957,.048)
  soft(notebook,'#ebb37d',0,0,.03,.714,.916,.024)
  soft(notebook,'#65508c',.019,0,.048,.747,.925,.027)
  soft(notebook,'#9474a9',-.229,0,.067,.054,.914,.019)
  emblem(notebook,lit('#f5c675'),.045,-.072,.078,.164)
  for(let j=0;j<6;j++)box(notebook,'#ada0c6',.045,.252-j*.028,.082,.348-j*.035,.009,.004)
  for(let k=0;k<2;k++){
    const band=group(s,-.752,-1.398,.016+k*.04)
    band.rotation.z=.447+.27*k
    soft(band,k?berry:ice,0,0,0,.214,1.145,.027)
    for(let j=0;j<4;j++)emblem(band,milk,0,-.332+j*.212,.023,.048)
    soft(band,iron,0,.429,.028,.211,.122,.054)
    disk(band,milk,0,.43,.061,.031,.011)
  }
  // 옆 테이블의 지워진 연필과 흩어진 출입증
  for(let k=0;k<3;k++){
    const ticket=group(s,1.391+.025*k,.137+.012*k,.016+k*.02)
    ticket.rotation.z=.27-k*.14
    soft(ticket,milk,0,0,0,.477,.693,.012,.004)
    box(ticket,k===2?berry:ice,0,.192,.009,.475,.271,.005)
    emblem(ticket,milk,0,.192,.013,.084)
    for(let i=0;i<17;i++)box(ticket,ink,(i-8)*.02,-.203,.019,i%2?.004:.012,.115,.007)
  }
  for(let k=0;k<2;k++){
    const p=group(s,-1.242-k*.107,-.02-k*.034,.045)
    p.rotation.z=-.174-k*.06
    rod(p,k?gold:rose,0,0,0,.038,.796,7)
    rod(p,milk,0,.461,0,.037,.132,7,.006)
    rod(p,milk,0,-.374,0,.04,.079,7)
  }
  deskContacts(s)
  return batch(s)
}

// 송신기와 응원대에서 같은 눈금을 쓴다. 색을 보지 않아도 두 표시와 바늘을 구별할 수 있다.
function timingBar(root,y,z,width){
  const panel=group(root,0,y,z)
  const rail=soft(panel,lit('#192541'),0,0,0,width+.031,.062,.009,.005)
  const zone=box(panel,lit('#25a581'),0,0,.009,width,.038,.003)
  const ends=[-1,1].map(()=>box(panel,lit(milk),0,0,.011,.01,.056,.004))
  if(width>.7)panel.scale.y=1.32
  const previous=group(panel)
  previous.name='지난 송신 위치'
  box(previous,lit('#392432'),0,0,.013,.022,.056,.003)
  box(previous,lit('#ff8441'),0,0,.016,.014,.056,.003)
  box(previous,lit('#ff8441'),0,.038,.016,.025,.025,.005).rotation.z=PI*.25
  batch(previous)
  const cursor=box(panel,lit(milk),0,0,.018,.022,.061,.009)
  const gleam=halo(panel,ice,0,0,.021,.129,.39)
  function draw(f,visible,x=0){
    panel.visible=visible
    if(!visible)return
    previous.visible=f.step.kind==='send'&&Number.isFinite(f.lastTry)&&f.lastTry>=0&&f.lastTry<=1
    if(previous.visible)previous.position.x=(f.lastTry-.5)*width
    const active=f.inZone||f.assisted,light=f.hit&&!f.hit.ok
    const from=(f.step.low-.5)*width,to=(f.step.high-.5)*width
    panel.position.x=x
    rail.material=lit(light?'#922c49':'#192541')
    ends[0].position.x=from;ends[1].position.x=to
    zone.scale.x=to-from
    zone.position.x=(f.zoneCenter-.5)*width
    zone.material=lit(active?'#92f5ae':'#38c68b')
    gleam.visible=active
    gleam.position.x=cursor.position.x=(f.meter-.5)*width
    cursor.material=lit(active?'#ffffff':gold)
    cursor.scale.y=active?.083:.061
  }
  return draw
}
function radio(root){
  const grip=gripRadio(root)
  const chassis=group(root)
  soft(chassis,'#1e2137',0,0,.049,1.65,1.115,.184,.08)
  soft(chassis,finish('#474161',.46),0,.006,.133,1.562,1.014,.093,.043)
  soft(chassis,'#2a243f',0,.01,.189,1.479,.937,.059,.032)
  const transmit=soft(root,finish('#eeb356',.5),-.798,.073,.098,.084,.325,.174)
  for(const s of [-1,1]){
    for(const k of [-1,1])hinge(chassis,s*.69,k*.431,.222,.025)
    for(let k=0;k<4;k++)soft(chassis,'#17172e',s*.766,-.349+k*.074,.173,.039,.029,.036,.007)
  }
  for(let i=0;i<6;i++)soft(chassis,'#11172e',-.518,.349-i*.058,.219,.207,.029,.035,.012)
  const neck=group(root,-.59,.535,.103)
  neck.name='접이식 안테나'
  rod(neck,'#28213f',0,.055,0,.092,.137)
  rod(neck,'#191931',0,.199,0,.06,.258,13,.81)
  rod(neck,ink,0,.473,0,.038,.517,13,.83)
  rod(neck,'#46425a',0,.722,0,.037,.04,14)
  rod(neck,lit(gold),0,.681,0,.036,.021,13)
  batch(neck)
  for(let k=0;k<2;k++){
    rod(chassis,finish(iron,.46),.399+k*.265,.592,.09,.1,.162,12)
    rod(chassis,finish('#373449',.46),.399+k*.265,.637,.09,.106,.096,12)
    soft(chassis,k===0?rose:gold,.399+k*.265,.653,.209,.04,.065,.025)
  }
  soft(chassis,'#101a31',.119,.192,.233,1.049,.41,.042)
  soft(chassis,lit('#b1efe0'),.119,.192,.254,.975,.348,.028)
  const display=live(root,.119,.192,.273,.966,.341,704,246)
  const indicator=disk(root,lit(gold),-.514,-.049,.243,.054,.015)
  const glow=halo(root,ice,-.514,-.049,.278,.33)
  const wave=Array.from({length:9},(_,i)=>box(root,lit(ice),-.604+.023*i,.178,.244,.014,.03,.007))
  const ribbon=group(root)
  for(let i=-1;i<=1;i+=2){
    for(let j=0;j<5;j++)soft(ribbon,i<0?'#448992':'#a85a76',i*(.312+j*.069),-.264,.224,.034,.132-.018*j,.016,.006)
    disk(ribbon,lit('#bef7ed'),i*.65,-.264,.231,.019,.016)
  }
  batch(ribbon)
  const micIcon=decal(g=>{
    g.fillStyle=ink;g.strokeStyle=ink;g.lineWidth=12;g.lineCap='round'
    g.beginPath();g.roundRect(72,14,48,91,24);g.fill()
    g.beginPath();g.arc(96,76,49,0,PI);g.moveTo(96,126);g.lineTo(96,151);g.moveTo(70,151);g.lineTo(122,151);g.stroke()
  },192,168)
  const buttons=Array.from({length:3},(_,i)=>{
    const a=plate(root,0,-.264,.26,.419,.247,'#dfd9eb')
    const contact=shade(a.root,0,-.09,.025,.12,.072)
    contact.rotation.x=0
    const rim=group(a.root)
    soft(rim,'#1d1630',0,-.027,-.043,.442,.253,.048)
    const channels=group(a.root)
    for(let j=0;j<=i;j++)soft(channels,ink,(j-i*.5)*.064,0,.034,.038,.104+.02*j,.015,.008)
    batch(channels)
    const mic=plane(a.root,micIcon,0,0,.037,.201,.182)
    return {...a,mic,channels,contact}
  })
  const gauge=timingBar(root,.055,.276,.87)
  batch(chassis)
  return f=>{
    const {step,actions}=f
    // 가로 화면에서는 안테나 세 단을 접고 눈금이 보이게 한다.
    const folded=ease(f.aspect,.605,1.04)
    neck.scale.y=1-.451*folded
    neck.rotation.z=.037+.25*folded
    let fingerKey=null,depth=0
    const sending=step.kind==='send'&&step.type==='hold'
    const screen=step.screen,pressing=pressure(f,'send')
    const radioLive=!!f.held||!!f.hit?.ok||step.kind==='check'||step.kind==='message'
    const good=sending&&(f.inZone||f.assisted)
    gauge(f,sending&&!f.assisted,.119)
    ribbon.visible=actions.length===1
    transmit.position.x=-.798+.029*pressing
    glow.material.opacity=(radioLive?.62:.29)+.14*sin(f.t*3.107)
    indicator.material=lit(good||f.hit?.ok?'#70ffbb':step.calm||pressing?gold:ice)
    for(const [i,o] of wave.entries()){
      o.visible=radioLive
      if(!radioLive)continue
      const envelope=.5+.5*sin(17*f.t+i*2.2)
      o.scale.y=(.021+.096*envelope)*(1-Math.abs(4-i)*.108)
      o.material=lit(good?'#88ffb8':ice)
    }
    display.draw(screen+step.banner,(c,w)=>{
      c.fillStyle='#294547'
      c.fillRect(0,0,w,75)
      words(c,step.banner,w*.5,40,65,'#e5fff4',w*.735)
      c.fillStyle=ice
      for(let j=0;j<4;j++)c.fillRect(w-85+j*17,50-j*10,11,14+j*10)
      c.strokeStyle='#b7f3d7';c.lineWidth=5
      c.strokeRect(21,25,48,26)
      c.fillStyle='#b7f3d7'
      c.fillRect(73,31,5,14)
      for(let i=0;i<3;i++)c.fillRect(27+i*14,31,10,14)
      words(c,screen,w*.5,sending?132:159,sending?84:99,'#193d44',w*.945)
    })
    const spots=[]
    for(let i=0;i<buttons.length;i++){
      const b=buttons[i],a=actions[i]
      b.root.visible=!!a
      if(!a)continue
      const pressed=f.held===a.id||active(f,a.id)
      const press=pressure(f,a.id)*(f.held||f.reduced?1:ease(f.hit?.p??0,.29,.411))
      if(pressed){fingerKey=b.root;depth=press}
      b.root.position.x=.465*(i-(actions.length-1)/2)+wiggle(f,a.id)
      b.root.position.z=.286-.039*press
      const tone=mark(f,a.id,good?'#95f8c6':actions.length===1?gold:'#f3e6d7')
      // 평소에는 입체 키로, 정답·오답·적정 구간에서는 원래의 선명한 신호색으로 보인다.
      b.base.material=active(f,a.id)||good?lit(tone):finish(tone,.5)
      b.mic.visible=step.kind==='send'
      b.channels.visible=step.kind==='dial'&&!step.directory
      b.put(b.mic.visible||b.channels.visible?'':step.directory?.[i]||a.label)
      b.root.rotation.x=-.098*press
      if(f.hover===a.id&&!f.hit)b.base.material=lit('#fedba3')
    }
    const reach=grip(f,pressing,fingerKey,depth)
    for(const [i,a] of actions.entries()){
      const {root:key,contact}=buttons[i]
      contact.visible=fingerKey===key&&reach>.64
      if(contact.visible){
        contact.position.x=key.position.x<-.1?-.142:.142
        contact.material.opacity=.51*ease(reach,.64,1)
      }
      spots.push(control(key,a.id,0,-.18,.045,0,0,.03))
    }
    return spots
  }
}

// 부스에 놓인 교체용 종이함. 세 칸이 차례로 채워져 소리 없이도 처리 순서를 읽을 수 있다.
function noticeSteps(root){
  const tray=group(root,-.29,1.026,.034)
  tray.rotation.z=.064
  const frame=group(tray)
  soft(frame,iron,0,0,0,1.166,.536,.057,.02)
  soft(frame,'#7b6057',0,.016,.036,1.128,.474,.019,.009)
  for(const x of [-.39,0,.39]){
    soft(frame,'#9f8669',x,.008,.039,.374,.427,.033,.011)
    soft(frame,'#ffecbd',x,.017,.062,.355,.41,.019,.007)
    box(frame,'#cbad84',x,.028,.074,.326,.008,.004)
    for(const s of [-1,1])disk(frame,iron,x+s*.101,.197,.08,.019,.007,11)
  }
  const labels=['대조','취소선','확인']
  const marks=labels.map((label,i)=>{
    const x=(i-1)*.39
    sign(frame,label,x,-.076,.075,.318,.14,'#472c42')
    const lamp=soft(tray,ice,x,.098,.077,.264,.064,.021,.01)
    const done=group(tray,x,.1,.091)
    for(const side of [-1,1])box(done,lit(milk),side*.026,side*.006,0,side<0?.046:.081,.016,.009).rotation.z=side*.762
    batch(done)
    return {lamp,done}
  })
  batch(frame)
  return f=>{
    tray.visible=f.aspect<.785
    if(!tray.visible)return
    const next=f.index+Number(f.hit?.ok&&f.hit.p>=.4)
    for(const [i,{lamp,done}] of marks.entries()){
      done.visible=i<next
      lamp.material=lit(i<next?'#147366':i===next?'#f19838':'#c6ab8f')
    }
  }
}

function pagePair(root){
  const frame=group(root),write=stationery(root),notice=noticeSteps(root)
  soft(frame,'#493349',0,0,.061,1.953,1.221,.059)
  const documents=[-1,1].map((side,i)=>{
    const page=group(root,side*.465,0,.116)
    const fixture=group(page)
    for(let k=0;k<3;k++){
      soft(fixture,k===2?'#fff3d7':'#e9d1b6',.006*k,.003*k,.006*k,.838,1.023,.011,.005).rotation.z=(k-2)*.024
    }
    box(fixture,'#725882',.012,.341,.024,.821,.195,.007)
    box(fixture,'#d3b497',.012,.034,.024,.715,.009,.005)
    box(fixture,'#d3b497',.012,-.266,.024,.715,.009,.005)
    for(let j=0;j<7;j++)disk(fixture,'#593845',.116*(j-3),-.489,.025,.016,.006,9)
    const code=live(page,.012,.336,.03,.746,.138,512,96)
    const name=live(page,.012,.132,.03,.714,.123,496,86)
    const date=live(page,.012,-.114,.03,.795,.21,512,140)
    soft(fixture,'#4c4663',.012,.49,.058,.295,.113,.051)
    soft(fixture,'#c0b5bd',.012,.546,.071,.239,.052,.05)
    const line=group(page,-.363,.193,.045)
    line.rotation.z=-.514
    const slash=box(line,lit('#c84d4d'),.411,0,0,.822,.026,.017)
    const stamp=group(page,.138,-.338,.06)
    stamp.rotation.z=.126
    sign(stamp,'확 인',0,0,.026,.24,.1,'#206a61')
    for(let k=-1;k<=1;k+=2){
      box(stamp,'#2f7167',0,k*.064,0,.297,.013,.007)
      box(stamp,'#2f7167',k*.148,0,0,.013,.137,.007)
    }
    batch(fixture);batch(stamp)
    return {page,stamp,code,name,date,line,slash,side,i}
  })
  batch(frame)
  return f=>{
    const {card,actions,index,meter}=f
    notice(f)
    const spots=[]
    for(const o of documents){
      const label=card.pages[o.i],id=actions[o.i].id
      o.code.put('발행  '+label.issue,milk)
      o.name.put(card.team,ink)
      o.date.put('공연  '+label.time,'#352c53')
      const good=active(f,id)?solved(f):0
      o.page.position.y=.008*sin(o.i)+wiggle(f,id)
      o.page.position.z=.116+((index&&label.current)?.054:0)+.05*good
      o.page.rotation.z=o.side*-.044
      o.line.visible=!label.current&&(index===2||(index===1&&((f.held===id&&meter>0)||good)))
      const length=Math.min(1,index===2?1:meter+good)
      o.slash.scale.x=.822*length
      o.slash.position.x=.411*length
      o.stamp.visible=!!(label.current&&index===2&&good)
      o.stamp.scale.setScalar(1+.6*(1-good))
      spots.push(control(o.page,id,-.211,-.352,.089,0,0,.058,.27))
    }
    write(f,documents)
    return spots
  }
}

function miniature(root){
  const fixed=group(root)
  soft(fixed,'#aa795f',0,0,.064,1.991,1.216,.068)
  const art=decal((g,w,h)=>{
    g.fillStyle='#fff0c9';g.fillRect(0,0,w,h)
    for(let i=0;i<3;i++){
      g.strokeStyle=['#f6d4ac','#2695ab','#7ad9d3'][i]
      g.lineWidth=[120,90,39][i]
      g.beginPath();g.moveTo(0,355)
      g.bezierCurveTo(539,624,709,195,1222,362)
      g.stroke()
    }
    for(const k of [1,2,3]){
      g.fillStyle='#fff4cc';g.fillRect(k*325-104,346,122,16)
    }
    words(g,'물결   /   축제장 안내도',w*.5,h*.065,45,'#643d72',722)
    star(g,69,57,23,'#e7785a');star(g,w-69,57,23,'#e7785a')
  },1220,760)
  plane(fixed,art,0,0,.101,1.939,1.17)
  const stands=mapNames.map((name,i)=>{
    const tint=['#b5576a','#7551a2','#2f8183'][i]
    const x=(i-1)*.593,y=.186
    const stand=group(root,x,y,.129)
    soft(stand,'#ead0a8',0,-.024,.022,.478,.343,.044,.021)
    soft(stand,'#fff6d7',0,0,.064,.388,.253,.091)
    for(const k of [-1,1]){
      box(stand,iron,k*.093,-.01,.114,.065,.12,.025)
      box(stand,ice,k*.093,-.024,.132,.048,.086,.016)
    }
    const roof=group(stand,0,.105,.118)
    for(let j=0;j<7;j++)soft(roof,j%2?'#fff1d1':tint,.064*(j-3),0,0,.066,.172,.069,.009)
    roof.rotation.x=-.493
    soft(stand,tint,0,-.196,.123,.486,.182,.053)
    sign(stand,name,0,-.196,.153,.424,.139,milk)
    // 지붕보다 앞으로 내민 완료 표식은 앞에 있는 명패나 끌기 번호와 겹치지 않는다.
    const beacon=group(root,x+.156,y+.15,.423)
    beacon.name='전달 완료 '+name
    disk(beacon,lit('#594026'),0,0,0,.092,.012,24)
    const badge=emblem(beacon,lit('#ffe076'),0,0,.012,.076)
    const pulse=halo(root,ice,x+.156,y+.15,.412,.303)
    const path=[]
    for(let k=0;k<4;k++){
      const dot=disk(root,lit(tint),x*(k+1)/5,-.341+(k+1)*.062,.167,.019,.014,10)
      path.push(dot)
    }
    batch(stand)
    return {stand,beacon,badge,pulse,x,y,path,id:mapIds[i]}
  })
  for(const side of [-1,1]){
    for(let j=0;j<3;j++){
      const x=side*(.812-.107*j),y=-.462+.043*sin(j*3.2)
      rod(fixed,'#79473c',x,y,.136,.023,.122,7)
      ball(fixed,'#409487',x,y+.067,.181,.069,.111,.078)
    }
  }
  // 두 번째 전달에서는 현장 지도를 사용한다. 완료한 구역의 별은 그대로 남긴다.
  const pin=group(root)
  soft(pin,iron,0,-.012,0,.196,.052,.04,.012)
  soft(pin,'#bb7541',0,.016,.027,.186,.045,.031,.01)
  disk(pin,lit(gold),0,.029,.054,.034,.044,14)
  batch(pin)
  const crest=plate(root,0,-.4,.186,.59,.256,'#fff5df')
  box(crest.root,rose,-.29,0,.006,.03,.221,.034)
  batch(fixed)
  return f=>{
    const {step,held,hit}=f
    const spots=[]
    const target=hit?stands.find(b=>b.id===hit.id):null
    const p=solved(f)
    const lift=held==='ticket'?.068:0
    crest.root.position.set((target?.x||0)*p,-.4+p*.51,.186+lift+p*.18+.12*sin(p*PI))
    crest.root.rotation.z=.053-.12*p+wiggle(f,hit?.id)
    crest.root.scale.setScalar(1-.4*p)
    crest.put(step.address)
    const moving=dragTo(f,crest.root,.11)
    pin.visible=!!step.posting
    if(pin.visible){
      pin.position.copy(crest.root.position)
      pin.position.y+=.108*crest.root.scale.y
      pin.position.z+=.025+(moving?.028:0)
      pin.rotation.z=crest.root.rotation.z
      pin.scale.copy(crest.root.scale)
    }
    spots.push(control(root,'ticket',-.343,-.4,.215,0,-.4,.202,.167))
    for(const b of stands){
      const done=b.id===step.sent||(target===b&&p>.6)
      b.beacon.visible=b.pulse.visible=done
      b.badge.rotation.z=f.reduced?0:.14*sin(3*f.t)
      b.pulse.material.opacity=.52+.12*sin(4*f.t)
      b.stand.position.x=b.x+wiggle(f,b.id)
      b.stand.position.z=.129+Number(done)*.047+(f.hover===b.id?.029:0)
      for(const [k,dot] of b.path.entries())dot.visible=done||f.hover===b.id||(target===b&&p>.18*k)
      spots.push(control(b.stand,b.id,.006,.04,.254,0,-.088,.172,.17))
    }
    return spots
  }
}

function lunch(root,x,col){
  const parcel=group(root,x,.086,.161)
  const paper='#db9a63'
  soft(parcel,paper,0,-.019,0,.39,.44,.128,.014)
  soft(parcel,'#f6ca8b',0,.17,0,.397,.086,.163,.011)
  box(parcel,'#ac674f',0,.132,.085,.386,.012,.012)
  for(const s of [-1,1]){
    bar(parcel,milk,[s*.094,.187,.04],[s*.065,.305,.028],.013)
    box(parcel,'#e2945d',s*.169,-.046,.066,.013,.326,.01)
    disk(parcel,'#aa6e43',s*.092,.177,.082,.019,.013,10)
  }
  soft(parcel,milk,0,.306,.026,.152,.023,.033,.009)
  soft(parcel,'#fff5d9',0,-.025,.071,.267,.203,.018,.011)
  const no=live(parcel,0,-.038,.088,.237,.117,228,114)
  box(parcel,col,0,.073,.088,.159,.041,.006)
  emblem(parcel,ink,0,-.181,.068,.031)
  batch(parcel)
  return {parcel,no}
}

// 각 장의 윗띠와 보관함의 색을 맞춰 앞 조가 남긴 인수 기록을 찾는다.
function receipts(root){
  const tray=group(root)
  soft(tray,ink,0,0,.044,1.981,1.174,.041)
  sign(tray,'이전 조 인수증',0,.477,.107,.841,.132,milk)
  const stubs=tints.map((color,i)=>{
    const slip=group(root,(i-1)*.612,-.072,.134)
    const stack=group(slip)
    for(let k=0;k<3;k++)soft(stack,k===2?'#fff5dc':'#dcbbac',0,0,k*.014,.532,.813,.017,.007).rotation.z=(k-2)*.033
    soft(stack,lit(color),0,.247,.039,.522,.261,.017,.008)
    sign(stack,labels[i],0,.241,.052,.394,.154,ink)
    sign(stack,String(i+1),0,-.024,.054,.187,.214,ink)
    for(let k=0;k<3;k++)box(stack,'#b0a29a',0,-.182-k*.045,.052,.338-.04*k,.011,.004)
    soft(stack,'#45395a',-.188,.369,.056,.084,.146,.029,.014)
    box(stack,gold,-.188,.382,.073,.041,.042,.007)
    for(let j=0;j<28;j++)box(stack,iron,(j-13.5)*.013,-.338,.054,j%3?.005:.01,.057,.004)
    const stamp=group(slip,.021,-.196,.073)
    soft(stamp,lit('#187360'),0,0,0,.403,.161,.019,.019)
    sign(stamp,'인수 확인',0,0,.02,.367,.114,milk)
    batch(stack)
    return {slip,stamp}
  })
  batch(tray)
  return f=>stubs.map(({slip,stamp},i)=>{
    const {id}=f.actions[i],done=active(f,id)&&f.hit.ok,press=pressure(f,id)
    slip.position.z=.134+.084*press+(f.hover===id?.043:0)
    slip.rotation.z=(1-i)*.035+wiggle(f,id)
    stamp.visible=!!done
    stamp.rotation.z=-.076
    stamp.scale.setScalar(.879+.181*press)
    return control(slip,id,-.196,-.334,.112,0,.085,.034,.212)
  })
}
// 좁은 책상은 위쪽, 가로로 긴 책상은 오른쪽에 내역을 끼운다.
// 수령표는 세 사람을 같은 서식으로 보여 주고, 요청서는 챙긴 행만 체크한다.
function orderForm(root){
  const pad=group(root)
  const base=group(pad)
  soft(base,'#4b3043',0,-.01,-.028,1.026,1.044,.044,.019)
  soft(base,'#d89f6c',0,-.008,-.006,1.011,1.018,.028,.012)
  soft(base,lit('#fff1d2'),0,0,.009,1,1,.017,.007)
  soft(base,iron,0,.492,.024,.216,.065,.018,.007)
  box(base,'#d5cdd5',0,.487,.036,.159,.022,.006)
  batch(base)
  const print=live(pad,0,-.017,.019,.965,.919,1024,576)
  return f=>{
    const slip=f.step.slip
    pad.visible=!!slip
    if(!slip)return
    const side=f.aspect>=1.79
    pad.position.set(side?1.864:0,side?.018:.975,.124)
    pad.scale.set(side?1.435:1.948,side?1.082:.56,1)
    const {title,rows,done}=slip
    print.draw(title+rows+done+side,(c,pixels,h)=>{
      const w=h*pad.scale.x*.965/(pad.scale.y*.919)
      c.scale(pixels/w,1)
      const meal=f.step.kind==='supper',tone=meal?'#813557':'#18595a'
      const left=side?0:w*.246,top=side?142:0
      const line=(h-top)/rows.length
      c.fillStyle=tone
      c.fillRect(0,0,side?w:left-25,side?124:h)
      if(side)words(c,title,w/2,65,89,milk,w-60)
      else title.split(' ').forEach((part,j)=>words(c,part,(left-25)/2,189+j*198,138,milk,left-53))
      rows.forEach(([label,text],j)=>{
        const y=top+line*(j+.5),filled=j<done
        const column=w*(side?.243:.18),size=side?83:132
        c.fillStyle=filled?'#c5e1ca':j%2?'#f5dbbb':'#fff1d2'
        c.fillRect(left,top+line*j,w-left,line-3)
        c.fillStyle='#b48d77'
        c.fillRect(left+column,y-line*.33,4,line*.66)
        words(c,filled?'완료':label,left+column/2,y+3,size,filled?'#225c3e':tone,column-20)
        words(c,text,(w+left+column)/2,y+3,size,filled?'#34584e':ink,w-left-column-25)
      })
    })
  }
}
function props(root){
  const order=orderForm(root)
  const bundle=group(root)
  const liner=group(bundle)
  soft(liner,'#eee2bd',0,0,-.043,.688,.245,.042,.019)
  for(const s of [-1,1])soft(liner,'#bf875e',.323*s,0,-.016,.033,.235,.041,.014)
  batch(liner)
  const gear=['sticks','ring','egg','bell','bottle'].map(id=>{
    const body=prop(bundle,id)
    batch(body)
    return {id,body}
  })
  const cells=[0,1,2].map(i=>{
    const x=.625*(i-1),col=tints[i]
    const slot=group(root,x,.064,.066)
    const rack=group(slot)
    soft(rack,'#837997',0,0,0,.572,.816,.051)
    soft(rack,'#342f52',0,0,.021,.518,.769,.052)
    for(const s of [-1,1]){
      for(const end of [-1,1])hinge(rack,s*.245,end*.358,.052,.013)
    }
    const diskPlate=plate(root,x,-.439,.136,.543,.174,milk)
    const flight=group(root,x,.12,.112)
    soft(flight,iron,0,0,.05,.501,.416,.121,.044)
    soft(flight,col,0,0,.113,.46,.376,.063)
    soft(flight,ink,0,-.197,.144,.172,.11,.041)
    soft(flight,'#c4c4d9',0,-.197,.177,.105,.058,.029)
    for(const s of [-1,1]){
      soft(flight,'#ffdcb6',s*.164,.012,.16,.039,.363,.032)
      box(flight,iron,s*.084,.237,.044,.033,.079,.038)
    }
    soft(flight,ink,0,.273,.044,.201,.043,.042)
    const open=group(root,x,.172,.132)
    const frame=group(open)
    soft(frame,iron,0,0,0,.513,.381,.096,.037)
    soft(frame,'#17182b',0,0,.079,.424,.303,.073,.016)
    for(const s of [-1,1]){
      soft(frame,col,.239*s,0,.084,.049,.385,.126,.02)
      soft(frame,col,0,.178*s,.084,.472,.046,.119,.018)
    }
    soft(frame,col,0,.276,.123,.508,.199,.077,.029)
    soft(frame,ink,0,.166,.159,.298,.036,.026,.01)
    for(const s of [-1,1])box(frame,gold,.134*s,.174,.174,.029,.041,.009)
    batch(frame)
    const socket=group(root,x,.195,.103)
    soft(socket,iron,0,0,.036,.446,.328,.125,.044)
    soft(socket,'#211e35',0,0,.102,.349,.136,.044)
    for(const s of [-1,1])box(socket,gold,s*.073,0,.128,.02,.012,.014)
    soft(socket,lit(col),.137,-.118,.12,.068,.023,.006)
    soft(socket,milk,0,.119,.112,.154,.098,.029,.014)
    const num=sign(root,String(i+1),x,.106,.274,.235,.177,ink)
    batch(rack);batch(flight);batch(socket)
    const light=soft(root,lit(ice),x,-.053,.271,.344,.026,.023,.008)
    return {x,slot,diskPlate,flight,socket,num,col,open,light,...lunch(root,x,col)}
  })
  const tin=group(root)
  const latch=group(tin)
  soft(latch,iron,0,0,0,.65,.304,.099)
  soft(latch,'#e3e9df',0,0,.051,.528,.216,.057)
  soft(latch,'#665979',0,0,.092,.321,.05,.026)
  for(const s of [-1,1])box(latch,lit('#384158'),s*.041,.054,.112,.102,.018,.013).rotation.z=s*.413
  batch(latch)
  const lock=soft(tin,lit('#8bf6be'),0,-.078,.124,.304,.025,.016,.007)
  const radio=walkie(root)
  batch(radio)
  const boxLabel=plate(root,.231,-.385,.179,.331,.206,milk)
  function item(id,x,y,z,scale,rot){
    const entry=gear.find(o=>o.id===id)
    entry.body.visible=true
    entry.body.position.set(x,y,z)
    entry.body.rotation.set(.076,-.096,rot)
    entry.body.scale.setScalar(scale)
  }
  return f=>{
    const {card,step,hit,actions,t}=f
    order(f)
    const p=solved(f),spots=[]
    const supper=step.kind==='supper'
    const pick=step.kind==='prop'||step.kind==='water'||supper
    const have=step.kind==='prop'?card.items:actions.map(a=>a.id)
    const pack=step.kind==='pack',close=step.kind==='close',absent=step.kind==='absent',back=step.kind==='return'
    const target=cells[card.target]
    bundle.position.set(0,0,0)
    bundle.rotation.z=0
    liner.visible=pack
    for(const o of gear)o.body.visible=false
    for(const [k,b] of cells.entries()){
      const id=have[k],a=actions.find(o=>o.id===id)
      const {x,diskPlate:label}=b
      b.slot.visible=pick||absent||pack||back
      b.slot.position.y=(pick||absent)?.04:.143
      b.slot.scale.y=pick||absent?1:.74
      b.flight.visible=(absent&&target!==b)||(close&&target===b)
      b.open.visible=pack
      b.open.position.x=x+wiggle(f,id)
      b.light.visible=(pack||back)&&(f.hover===id||active(f,id))
      b.light.material=lit(active(f,id)&&!hit.ok?rose:ice)
      b.flight.position.set(close?0:x+wiggle(f,id),close?.025:.245,.121)
      b.flight.scale.setScalar(close?2.04:1)
      b.num.visible=!close&&(b.flight.visible||back||pack)
      b.num.scale.set(back?.137:.235,back?.133:.177,1)
      b.num.position.y=back?.307:pack?.445:.268
      b.num.position.z=back?.246:pack?.297:.287
      b.socket.visible=back
      b.parcel.visible=supper
      label.root.visible=!close&&!back&&!supper
      label.root.position.y=pick||absent?-.407:-.127
      label.base.material=lit(mark(f,id,pick?(a?milk:'#93c8b0'):b.col))
      if(pick){
        const taken=!a,raising=active(f,id)?p:0
        if(supper){
          b.parcel.position.set(x+wiggle(f,id),.087+.093*raising,.161+.104*raising)
          b.parcel.rotation.z=.047*(k-1)+.165*raising
          b.no.face.scale.set(step.slip?.265:.237,step.slip?.143:.117,1)
          b.no.put(String(card.codes[k]),ink)
        }else if(!taken)item(id,x+wiggle(f,id),.093+.089*raising,.206+.108*raising,1.42-.318*raising,.09*sin(2.3*t+k)+raising*.245)
        label.put(taken?'담았어요':a.label)
        if(a)spots.push(control(b.slot,id,0,-.234,.321,0,.053,.187,.226))
      }else if(!close){
        label.put(labels[k])
        spots.push(control(root,id,x-.181,.091,.319,x,.22,.297,.211))
      }
    }
    if(pack){
      const q=hit?.ok?p:0
      bundle.position.set(target.x*q,-.405+.568*q,.232+.234*sin(PI*q)+.058*q)
      bundle.rotation.z=f.held==='parcel'?-.064:0
      liner.scale.x=1-.435*q
      card.order.forEach((id,j)=>{
        const off=card.order.length===1?0:(j-.5)*(.317-.129*q)
        item(id,off,0,.056,.871-.316*q,(1-q)*1.38)
      })
      dragTo(f,bundle,.136)
      spots.push(control(root,'parcel',-.277,-.406,.227,0,-.406,.238,.192))
    }
    tin.visible=close
    if(close){
      const v=Math.max(p,f.meter)
      tin.position.set(0,-.072-.318*v,.52)
      tin.rotation.x=.24*(1-v)
      lock.visible=v>.884
      spots.push(spot(root,'latch',0,-.21,.51))
    }
    radio.visible=boxLabel.root.visible=back
    if(back){
      radio.position.set(-.091+(target.x+.091)*p,-.369+p*.544,.286+.119*sin(p*PI))
      const moving=f.dragSource?1:f.hit?.dragSource?1-ease(f.hit.elapsed??.14,0,.12):0
      radio.rotation.z=(1.179-.934*moving)*(1-p)
      radio.scale.setScalar(2.176-.323*p)
      dragTo(f,radio,.104)
      boxLabel.put((card.target+1)+'번')
      spots.push(control(root,'radio',-.356,-.385,.286,-.098,-.414,.301,.167))
    }
    return spots
  }
}

// 짧은 성공 피드백은 하나의 인스턴스 메시와 고정 속도 곡선으로 계산한다.
function starShower(root){
  const pieces=18
  const mesh=new T.InstancedMesh(new T.BoxGeometry(.025,.045,.007),new T.MeshBasicMaterial({side:T.DoubleSide}),pieces)
  mesh.frustumCulled=false
  const d=new T.Object3D()
  for(let i=0;i<pieces;i++)mesh.setColorAt(i,new T.Color([milk,rose,gold,ice][i%4]))
  root.add(mesh)
  return f=>{
    const n=f.step.lamp
    mesh.visible=!!f.hit?.ok&&!f.reduced
    if(!mesh.visible)return
    const f0=f.hit.p
    for(let i=0;i<pieces;i++){
      const dx=i%2?1:-1
      const x=n==null?.06*sin(i):.661*(n-1)
      const v=(1.278+.23*(i%5))*f0
      d.position.set(x+dx*(.128+.052*(i%7))*f0,.386+v-1.95*f0*f0,.16+.086*sin(i*2.44))
      d.rotation.set(i+f0*8.219,i*.622+f0*3.61,dx*f0*9.1)
      d.scale.setScalar(.964*(1-ease(f0,.648,1)))
      d.updateMatrix()
      mesh.setMatrixAt(i,d.matrix)
    }
    mesh.instanceMatrix.needsUpdate=true
  }
}
function cheering(root){
  const animateShower=starShower(root)
  const gauge=timingBar(root,-.106,.124,.434)
  const console=group(root)
  soft(console,ink,0,0,0,1.982,.341,.138,.064)
  soft(console,'#54466b',0,.037,.079,1.934,.197,.047,.019)
  for(const s of [-1,1]){
    rod(console,iron,s*.788,-.533,.01,.038,.99,12)
    soft(console,'#5f4c6e',s*.788,-.328,.008,.109,.241,.101)
    soft(console,ice,s*.788,-.256,.008,.118,.031,.105)
  }
  const ready=group(root)
  for(const s of [-1,1])for(let i=0;i<5;i++){
    const w=.089-.008*i
    soft(ready,lit(i<3?ice:gold),s*(.368+.118*i),.039,.131,w,.054,.024,.01)
  }
  batch(ready)
  const lamps=[]
  for(let i=0;i<3;i++){
    const x=(i-1)*.661
    soft(console,'#1f1e37',x,-.106,.094,.519,.048,.015,.006)
    lamps.push(soft(root,lit(ice),x,-.106,.106,.473,.032,.019,.009))
  }
  const flags=Array.from({length:3},(_,j)=>{
    const x=(j-1)*.661
    const foot=group(root,x,.04,.123)
    const tint=tints[j]
    const panel=soft(foot,lit(tint),0,0,0,.541,.157,.055,.026)
    const label=live(foot,0,0,.03,.451,.118,402,108)
    const flash=halo(root,tint,x,.061,.158,.64,.54)
    const stick=group(root,x,.093,.034)
    soft(stick,'#df9669',0,.096,0,.042,.295,.029)
    const charm=emblem(stick,lit(gold),0,.301,0,.161)
    disk(stick,lit('#fff3c4'),0,.301,.035,.046,.011,12)
    return {x,foot,tint,panel,label,flash,stick,charm}
  })
  soft(console,'#322a46',0,.254,-.081,2.035,.552,.106,.045)
  for(const sx of [-1,1])box(console,lit('#7a628d'),sx*.993,.27,-.013,.008,.467,.01)
  batch(console)
  return f=>{
    const {step,actions,meter,t}=f,spots=[]
    animateShower(f)
    const timing=step.kind==='cue',applause=step.kind==='applause'
    const inZone=timing&&(f.inZone||f.assisted)
    ready.visible=!timing
    gauge(f,timing&&!f.assisted,.661*(step.lamp-1))
    for(const [i,b] of flags.entries()){
      const a=timing?actions[i]:i===1?actions[0]:null
      lamps[i].material=lit(timing&&step.lamp===i?(inZone?'#99ffc8':gold):!timing&&a?ice:'#393555')
      b.foot.visible=!!a
      b.stick.visible=!!a&&(timing||applause)
      b.flash.visible=!!a&&(!timing||step.lamp===i)
      if(!a)continue
      const correct=active(f,a.id)&&f.hit.ok,pressed=pressure(f,a.id)
      b.panel.material=lit(mark(f,a.id,b.flash.visible?(inZone?'#9dffce':gold):'#b5afcd'))
      b.label.draw(step.kind+i,(g,w,h)=>{
        const x=w*.5,y=h*.5
        g.fillStyle=ink;g.strokeStyle=ink;g.lineCap='round';g.lineJoin='round';g.lineWidth=18
        if(timing&&i===1){
          g.beginPath();g.moveTo(x-42,y+5);g.lineTo(x,y-36);g.lineTo(x+42,y+5);g.moveTo(x,y-28);g.lineTo(x,y+39);g.stroke()
        }else if(timing){
          const s=i===0?-1:1
          for(const d of [-1,1]){
            const u=x+d*39
            g.beginPath();g.moveTo(u-s*21,y-31);g.lineTo(u+s*21,y);g.lineTo(u-s*21,y+31);g.stroke()
          }
        }else if(applause){
          star(g,x,y,49,ink)
        }else{
          g.beginPath();g.arc(x,y,39,0,PI*2);g.stroke()
          g.beginPath();g.arc(x,y,15,0,PI*2);g.fill()
          if(!timing)for(const s of [-1,1])g.fillRect(x+s*91-24,y-7,48,14)
        }
      })
      const current=!timing||step.lamp===i
      b.flash.material.opacity=(inZone?.626:.349)+.136*sin(t*5.41)
      b.charm.material=lit(current?inZone?'#91ffcb':gold:'#9487aa')
      b.stick.scale.setScalar(current?.926:.651)
      b.stick.rotation.z=applause?.651*sin(meter*13):correct?.179*sin(PI*f.hit.p):current?.082*sin(t*3.14):0
      b.stick.position.y=(applause?.272:current?.208+(inZone?.064:0):.202)+pressed*.115
      b.stick.position.x=b.x+wiggle(f,a.id)
      if(f.hover===a.id)b.stick.position.y+=.031
      b.foot.position.z=.127-pressed*.032
      spots.push(control(root,a.id,b.x,.233,.195,b.x,.132,.14,.224))
    }
    return spots
  }
}

// 책상 위 작업이면 판 이름을, 부스·대기실·응원대면 빈 문자열을 돌려준다.
export function deskBoard(step){
  if(!step||['room','band','ack'].includes(step.kind))return ''
  const id=step.kind==='receipt'?'receipt':step.board
  return id==='field'||id==='board'?'':id
}
export const deskTilt=id=>id==='radio'?.614:id==='map'||id==='sheet'||id==='receipt'||id==='log'?1.238:.975

// 좁은 세로 화면에서만 판 끝의 근무표도 읽힌다. 책상에 올려놓는 도구마다 필요한 메모가 바뀐다.
function radioMemo(step,task){
  if(step.kind==='time')return task.id==='shower'?'관객에게 알릴 시각':'공연 전 점검은 몇 시?'
  if(step.kind==='check')return '추측하지 않고 한 번 더'
  if(step.kind==='message')return '방금 들은 내용 기록'
  if(step.kind==='send')return '송신 뒤 회신 듣기'
  if(step.kind==='readback')return '확정 시각과 회신 비교'
  return '담당 구역 확인'
}
function dutySlip(parent){
  const card=group(parent,.1,-1.007,.035),paper=group(card)
  card.rotation.z=-.041
  soft(paper,iron,0,0,-.022,1.174,.46,.039,.018)
  soft(paper,'#fff2d3',0,0,0,1.126,.426,.014,.006)
  for(let i=0;i<7;i++)box(paper,'#ce6d68',-.525+i*.032,.17,.008,.022,.024,.003)
  soft(paper,iron,.025,.183,.038,.255,.113,.045,.019)
  soft(paper,'#b3afc4',.025,.182,.065,.204,.068,.017)
  for(let i=0;i<2;i++)disk(paper,'#515370',-.048+i*.144,.182,.075,.013,.009)
  const ticket=live(card,0,-.021,.013,1.042,.296,754,220)
  shadowCard()
  batch(paper)
  function shadowCard(){
    const shadow=contactPlane(card,(c,w,h)=>stain(c,w/2,h/2,w*.822,h*.725,0,17,1),324,171,-.035,1.427,.646,.49)
    shadow.position.x=.02;shadow.position.y=-.023
  }
  return (id,f)=>{
    card.visible=!f.step.slip&&f.aspect<(id==='radio'?.945:.826)&&id!=='board'&&id!=='log'
    if(!card.visible)return
    const compact=id==='radio'?ease(f.aspect,.785,.951):0
    card.position.x=id==='radio'&&f.step.kind==='send'?-.218:.1
    card.position.y=-1.007+.088*compact
    card.scale.setScalar(1-.098*compact)
    const {step,card:task}=f
    const logged=step.kind==='dial'?step.radioNote:task.team?task.team+' · '+task.zone:task.zone
    const cue=id==='radio'?radioMemo(step,task):
      id==='sheet'?({find:'발행 시각 비교',strike:'이전 표에 취소선',stamp:'최신본 확인'})[step.kind]:id==='map'?(step.posting?'안내대 전달 완료':'출연진과 관객 모두에게'):id==='receipt'?'수령인과 수량 확인':
      step.kind==='pack'?'팀별 상자에 구분':step.kind==='prop'?'사용할 악기만 담아요':task.title
    ticket.draw(logged+cue,(c,w)=>{
      words(c,logged,w*.5,55,61,'#965237',w*.947)
      words(c,cue,w*.5,157,78,'#36283e',w*.962)
    })
  }
}
export function makeWork(parent){
  const desk=group(parent,0,1.001,.861)
  const surface=wood(desk)
  const seat=stationContact(desk)
  const slip=dutySlip(desk)
  const log=clipboard(desk)
  const builders={log:recordBoard,radio,sheet:pagePair,map:miniature,table:props,board:cheering,receipt:receipts}
  const booth=group(parent),rooms=group(parent)
  let outdoor,calling
  const stations=new Map()
  return f=>{
    const {camera,aspect,step}=f
    const id=step.kind==='receipt'?'receipt':step.board,cheer=id==='board'
    rooms.visible=step.kind==='room'||step.kind==='band'
    booth.visible=id==='field'||step.kind==='ack'
    desk.visible=!booth.visible&&!rooms.visible
    if(rooms.visible){calling??=dressingRooms(rooms);return calling(f)}
    if(booth.visible){outdoor??=makeField(booth);return outdoor(f)}
    if(!stations.has(id)){
      const root=group(desk)
      stations.set(id,{root,show:builders[id](root)})
    }
    for(const [key,station] of stations)station.root.visible=key===id
    surface.visible=!cheer
    seat(id,step.kind)
    slip(id,f)
    log(f)
    // 부스에서 보는 위쪽·비스듬한 시점은 입체 소품의 두께가 보이도록 판과 살짝 어긋난다.
    const flat=id==='map'||id==='sheet'||id==='receipt'||id==='log'
    const tilt=cheer?.177:deskTilt(id)
    const a=tilt-(cheer?.097:flat?.12:step.kind==='message'?.083:step.kind==='send'?.031:.056)
    const d=cheer?2.891:step.kind==='message'?2.913:step.kind==='send'?2.622:2.726
    desk.rotation.x=-tilt
    desk.position.set(cheer?fairX:0,cheer?.84:.911,cheer?-.937:.726)
    const framing=cheer?1.998:id==='radio'?2.014:1.463
    const width=cheer?2.238:id==='radio'?2.302:2.235
    // 담당표 전체와 기록지 세 장을 함께 담되 정답이나 시각을 따로 표시하지 않는다.
    const sideLog=id==='log'&&aspect>=1.55
    const topLog=id==='log'&&!sideLog&&aspect>=.795
    const sideForm=step.slip&&aspect>=1.79
    const topForm=step.slip&&!sideForm
    const dx=sideForm?.813:sideLog?.461:0
    const span=Math.max(topForm?2.34:topLog?2.242:framing,(sideForm?3.99:sideLog?3.44:width)/aspect)
    const aim=topForm?.406:id==='radio'?.172*ease(aspect,.674,1.076):topLog?.354:0
    const center=cheer?(.206+.056*ease(aspect,1.17,1.84))*span:aim*cos(tilt)
    const depth=desk.position.z-aim*sin(tilt)
    camera.clearViewOffset()
    camera.aspect=aspect
    camera.fov=360/PI*Math.atan(span/(2*d))
    camera.position.set(desk.position.x+dx,desk.position.y+center+sin(a)*d,depth+cos(a)*d)
    camera.lookAt(desk.position.x+dx,desk.position.y+center,depth)
    camera.updateProjectionMatrix();camera.updateMatrixWorld(true)
    return stations.get(id).show(f)
  }
}
