import * as T from './vendor/three.module.js'
import {group,box,words,plane,decal,view,ease} from './kit.js'
import {batch} from './batch.js'
import {actor} from './actors.js'
import {lens} from './stage7-world.js'
import {theatreGuide,ink,night,cream,brass,navy,peach,pi,soft,orb,rod,ring,strip,unlit,halo,shadow,panel,surface} from './stage7-craft.js'

const {sin,cos}=Math
const talk=t=>.27+.22*sin(t*13.05)+.108*cos(t*23.5)

function phone(p){
  const root=group(p)
  soft(root,night,0,0,0,.124,.237,.017,.008)
  const face=decal((g,w,h)=>{
    g.fillStyle='#fbf0d9';g.fillRect(0,0,w,h)
    g.fillStyle='#142036';g.fillRect(0,0,w,h*.171)
    words(g,'동네 중고 장터',w*.5,h*.09,48,cream,w*.91)
    g.fillStyle='#ffbc7c';g.fillRect(0,178,w,416)
    function segment(x,y,a,b,c,line){
      g.strokeStyle=c;g.lineWidth=line;g.beginPath();g.moveTo(x,y);g.lineTo(a,b);g.stroke()
    }
    for(const i of [1,2,3,4]){
      const x=i*92
      segment(x,375,x,530,ink,15)
      segment(x-25,527,x+25,527,night,16)
      segment(x,396,179,436,ink,13)
    }
    for(const [x,y,r,c] of /** @type {[number,number,number,string][]} */([[111,306,78,brass],[329,277,83,brass],[172,371,63,ink],[283,369,62,ink],[114,422,69,navy],[338,422,64,navy]])){
      segment(x,y,x,450,ink,9)
      g.fillStyle=c;g.beginPath();g.ellipse(x,y,r,r*.37,0,0,pi*2);g.fill()
      g.strokeStyle=cream;g.lineWidth=6;g.stroke()
    }
    words(g,'전자드럼 한 세트',w*.5,666,49,ink,408)
    g.fillStyle='#227572';g.fillRect(26,754,w-52,87);words(g,'관심 목록에 저장',w*.5,799,39,cream)
  },450,900)
  plane(root,face,0,0,.009,.11,.221)
  return root
}
function bus(p){
  const root=group(p),fixed=group(root)
  box(fixed,night,0,-.067,.27,5,.137,7)
  box(fixed,'#32415d',0,.34,-.461,5,.68,.127)
  box(fixed,'#26797f',0,1.941,-.461,5,.433,.133)
  const ceiling=box(root,'#e3b688',0,2.103,.38,5,.123,3)
  for(const x of [-1.98,-.71,.71,1.98]){
    soft(fixed,'#2b2433',x,1.197,-.409,.141,1.119,.126)
    rod(fixed,brass,x,1.384,-.21,.021,1.441)
    strip(fixed,'#d4bc9d',[x,1.873,-.21],[x,1.873,-.431],.025)
  }
  for(const y of [.677,1.722])box(fixed,'#171e34',0,y,-.426,5,.068,.145)
  for(const x of [-.828,0,.828]){
    soft(fixed,ink,x,.663,-.132,.735,.965,.144,.056)
    soft(fixed,'#2a566b',x,.78,-.062,.689,.713,.096,.044)
    soft(fixed,'#327e80',x,.411,.103,.689,.103,.424,.044)
    for(let j=0;j<4;j++)box(fixed,'#458c8e',x,.624+j*.126,-.009,.652,.007,.005)
    soft(fixed,'#316477',x,.256,0,.356,.467,.219,.051)
  }
  box(fixed,unlit('#101329'),0,1.43,-4.243,16,5,.03)
  const homes=group(root)
  for(let i=-9;i<=9;i++){
    const roof=1.28+.52*(i%2)+.394*sin(i*4.56)
    const x=i*.938
    box(homes,i%2?'#423256':'#294367',x,.48,-3.16,.89,roof+.32,.41)
    for(let k=0;k<3;k++)for(let n=0;n<4;n++){
      const y=.223+roof*.47-.232*n
      box(homes,(n+k+i)%3?unlit(peach):unlit('#638e9c'),x+(k-1)*.238,y,-2.932,.128,.106,.02)
    }
    if(i%2===0){
      rod(homes,ink,x,.86,-1.822,.019,1.74)
      orb(homes,unlit(cream),x,1.711,-1.822,.063)
      halo(homes,'#ffba73',x,1.711,-1.797,.796,.796)
    }
  }
  batch(fixed);batch(homes)
  const page=group(root)
  soft(page,'#b15b37',0,0,-.008,.421,.296,.018)
  soft(page,'#ffdf99',0,.008,.002,.399,.283,.014,.006)
  soft(page,cream,.006,.014,.011,.388,.274,.008,.004)
  let px=0,py=0
  const sticker=surface(page,.006,.014,.016,.381,.269,(g,w,h,count)=>{
    g.fillStyle='#e2ccac'
    for(let i=0;i<6;i++)g.fillRect(31,77+i*52,w-62,2)
    words(g,'오늘의 엔딩 크레딧',w*.5,42,37,ink)
    const names=['검표   김진우','매점   정바다','플로어   고은재','현장 녹음   윤해솔']
    for(let j=0;j<names.length;j++){
      const line=names[j].slice(0,Math.max(0,count-11*j))
      g.fillStyle=j===3?'#974035':'#28485f';g.textAlign='left';g.font='740 34px P';g.fillText(line,61,108+j*52)
      if(count>=j*11){
        px=.006+.381*((71+g.measureText(line).width)/w-.5)
        py=.014+.269*(.5-(116+j*52)/h)
      }
    }
  },512,360)
  page.position.set(0,.751,.363)
  page.rotation.x=-.909
  const pencil=group(page)
  rod(pencil,'#f2ad52',0,.118,0,.009,.202,.009,6)
  rod(pencil,'#f3c48a',0,.01,0,.01,.021,.0004,7)
  pencil.rotation.z=-.96
  pencil.rotation.x=.58
  return {root,tick(f,a,s){
    const note=f.shot==='note',t=f.reduced?.7:f.t
    homes.position.x=5.47-((t*1.82)%10.96)
    ceiling.visible=!note
    const n=f.reduced?44:Math.floor(44*ease(s,0,.84))
    sticker.write(note?n:0)
    pencil.position.set(px,py,.023)
    pencil.visible=note
    a.root.position.set(0,.015,.031)
    a.root.rotation.y=0
    a.animate(t,{smile:.32+.26*s,pitch:note?.33:.046+.092*s,sit:true,yaw:note?.03:-.622*(1-s),left:[-.219,.711,.349],right:note?[px+.134,.85+.61*py,.318-.79*py]:[.212,.679,.317]})
    if(note)lens(f,[0,.774,.379],.545,.545,1.09,.068,.028)
    else lens(f,[0,1.176,.12],1.046,1.054,-.025,-.31+.248*s,.048)
  }}
}
function drums(p){
  const root=group(p),room=group(root),full=group(root),desk=group(root)
  box(room,'#98584a',0,-.091,0,9,.178,9)
  box(room,'#263959',0,1.47,-1.533,8,4.35,.16)
  for(let i=-7;i<=7;i++)soft(room,i%2?'#3a5776':'#3a4d69',i*.384,1.642,-1.409,.324,2.328,.092,.035)
  for(let i=-12;i<=12;i++){
    const y=1.91+.364*sin(i*.482)
    strip(room,ink,[i*.211,y,-1.213],[(i+1)*.211,1.91+.364*sin((i+1)*.482),-1.213],.005)
    orb(room,unlit('#ffdd9c'),i*.211,y,-1.211,.026)
    if(i%2===0)halo(room,'#ffb866',i*.211,y,-1.196,.37,.364,.5)
  }
  soft(desk,'#a9603d',0,.941,.488,1.562,.072,.632,.033)
  for(const x of [-.666,.666])for(const z of [.261,.728])box(desk,ink,x,.454,z,.076,.905,.076)
  rod(desk,ink,0,1.005,.454,.234,.063)
  rod(desk,'#b4d1c9',0,1.04,.454,.22,.012)
  for(let i=-2;i<=2;i++){
    const x=.25*i,y=1.04+Math.abs(i)*.06,z=.441-.037*i**2
    rod(full,night,x,.488,z,.026,.976)
    rod(full,brass,x,.856,z,.019,.292+Math.abs(i)*.111)
    rod(full,ink,x,y-.037,z,.119,.047)
    rod(full,i%2?'#75959c':'#344761',x,y-.006,z,.111,.019)
    ring(full,cream,x,y+.002,z,.114,.005).rotation.x=pi/2
  }
  for(const s of [-1,1]){
    rod(full,ink,s*.631,.714,.252,.014,1.436)
    rod(full,brass,s*.631,1.392,.252,.045,.047,.199,38)
    rod(full,'#474754',s*.631,1.438,.252,.016,.044)
  }
  strip(full,night,[-.645,.764,.298],[.645,.764,.298],.034)
  const label=panel(root,0,.917,.716,.331,.085,ink)
  const sticks=[group(root),group(root)]
  for(const s of sticks){
    rod(s,'#ffd392',0,.174,0,.007,.348,.011,10)
    orb(s,'#ffeacb',0,.352,0,.01)
    batch(s)
  }
  batch(room);batch(full);batch(desk)
  return {root,tick(f,a,s){
    const t=f.reduced?.55:f.t
    const pad=!f.prize
    desk.visible=pad;full.visible=!pad
    label.write(['연습 패드','합주실','전자드럼'][f.prize]||'연습 패드')
    a.root.position.set(0,0,0)
    a.root.rotation.y=0
    a.animate(t,{smile:.71,pitch:.18+.04*sin(5*t),left:[-.227,1.18+.022*sin(t*9.8),.261],right:[.227,1.18-.022*sin(t*9.8),.261]})
    for(let i=0;i<2;i++){
      const sign=i*2-1,stroke=.5+.5*sin(t*9.8+pi*i)
      const o=sticks[i]
      o.position.set(sign*.227,1.18+.021*stroke,.26)
      const end=new T.Vector3(sign*.09,1.05+.283*stroke,.52)
      o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),end.sub(o.position).normalize())
    }
    lens(f,[0,1.29,.245],pad?.974:1.565,1.173+s*.347,.093+.123*s,-.216+.37*s,.045)
  }}
}
function closeUps(root){
  const p=group(root)
  const jin=actor('jinwoo','cinema'),guide=theatreGuide(),patron=actor('guest3')
  p.add(jin.root,guide.root,patron.root)
  const broom=group(p,.831,.015,.703)
  rod(broom,brass,0,.646,0,.017,1.312)
  soft(broom,'#d1a473',0,.061,0,.527,.074,.091)
  soft(broom,'#b3b1ab',0,.033,0,.569,.042,.154)
  shadow(broom,0,.008,0,.65,.293)
  const record=panel(guide.root,0,1.091,.351,.336,.179,'#2b5662')
  const hat=group(patron.root)
  rod(hat,'#d18a46',0,0,0,.14,.103,.192,34)
  rod(hat,'#85464b',0,-.039,0,.185,.027,.196,34)
  rod(hat,'#e5b260',0,-.061,0,.241,.016,.242,38)
  batch(hat)
  return {root:p,tick(f,s){
    const t=f.reduced?.642:f.t,shot=f.shot
    const screen=shot==='wait'||shot==='credit',mentor=shot==='mentor'
    const notify=shot==='reply'||shot==='found',last=shot==='last'
    const voice=shot==='voice'
    patron.root.visible=!notify
    jin.root.visible=mentor||last||notify
    guide.root.visible=mentor||notify
    broom.visible=last
    record.root.visible=notify
    hat.visible=voice
    if(screen){
      patron.root.position.set(0,.017,0);patron.root.rotation.y=0
      patron.animate(t,{sit:true,pitch:-.093,point:shot==='credit'?.87:0,smile:.47})
      const reveal=shot==='credit'
      view(f.camera,f.aspect,[-.216+.288*s,1.582-.138*s,-1.877],[0,1.961,4.814],reveal?44-7*s:52-5*s,reveal?3.56:4.12,.018)
    }else if(voice){
      patron.root.position.set(.021,-.216*(1-ease(s,0,.26)),.469)
      patron.root.rotation.y=.381
      const settle=ease(s,0,.51),lower=ease(s,.57,.93)
      const lift=.031*(1-settle)
      hat.position.set(.027*(1-settle),1.757+lift,-.005)
      hat.rotation.z=.063*(1-settle)
      patron.animate(t,{talk:talk(t),yaw:.155,smile:.885,right:[.234+.153*sin(lower*pi),1.664+lift-.832*lower,.098+.104*sin(lower*pi)]})
      lens(f,[.054,1.457,.479],.98,1.037,.023,.45+.129*s,.06)
    }else if(notify){
      jin.root.position.set(.449,0,.013);jin.root.rotation.y=-.72
      guide.root.position.set(-.348,0,-.128);guide.root.rotation.y=.586
      jin.animate(t,{smile:shot==='reply'?.82:.254,nod:.378,yaw:-.286})
      guide.animate(t,{smile:.63,talk:talk(t),carry:1,yaw:.18})
      record.write(shot==='reply'?'F열 8번|인계 확인':'인계 수첩')
      lens(f,[.006,1.377,.088],1.594,1.392-.221*s,.092,.117,.077)
    }else{
      patron.root.position.set(0,.017,0);patron.root.rotation.y=0
      patron.animate(t,{sit:true,smile:.447,point:last?.83*ease(s,.36,.903):0,pitch:-.083})
      jin.root.position.set(mentor?1.51:1.213,0,mentor?.179:.562);jin.root.rotation.y=-.691
      jin.animate(t,{smile:.439,yaw:-.247,nod:.077,left:last?[-.258-.057*(1-s),1.114,.303+.026*(1-s)]:undefined})
      if(mentor){
        guide.root.position.set(.719,0,.753);guide.root.rotation.y=.307
        guide.animate(t,{smile:.649,talk:talk(t),yaw:.178,left:[-.427,1.179,.121],right:[.182,.835,.199]})
      }
      broom.rotation.z=.073*(1-s)
      lens(f,[mentor?.739:.622,1.287,.312],mentor?2.384:2.097,1.834-.159*s,.116,-.119+.107*s,.043)
    }
  }}
}
export function movie(scene){
  const root=group(scene),first=phone(root)
  const solo=actor('jinwoo','street')
  root.add(solo.root)
  let cabin,practice,cast
  return {root,tick(f){
    const t=f.reduced?.74:f.t,s=f.reduced?.47:ease(f.shotTime)
    const busShot=f.shot==='ride'||f.shot==='note',drum=f.shot==='beat',dream=f.shot==='dream'
    solo.root.visible=dream||drum||busShot
    first.visible=dream
    if(cabin)cabin.root.visible=busShot
    if(practice)practice.root.visible=drum
    if(cast)cast.root.visible=!busShot&&!drum&&!dream
    if(dream){
      solo.root.position.set(.07,0,-.016)
      solo.root.rotation.y=-.203
      solo.animate(t,{smile:.53,pitch:.142,talk:talk(t),yaw:-.153,left:[-.215,1.248,.307]})
      first.position.set(-.224,1.34+.018*sin(t*1.6),.297)
      first.rotation.set(-.123,.214-.065*s,.04)
      first.scale.setScalar(1.22)
      lens(f,[-.071,1.442,.125],.939,1.156-.167*s,.047,.123-.18*s,.08)
    }else if(busShot){cabin??=bus(root);cabin.tick(f,solo,s)}
    else if(drum){practice??=drums(root);practice.tick(f,solo,s)}
    else{cast??=closeUps(root);cast.tick(f,s)}
    return []
  }}
}
