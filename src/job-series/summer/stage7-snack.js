import * as T from './vendor/three.module.js'
import {group,box,ease,at,mat,dragTo,plane,decal,mix,words} from './kit.js'
import {batch} from './batch.js'
import {actor} from './actors.js'
import {lens} from './stage7-world.js'
import {bench,marker,spot,ok,pressed,switchKey} from './stage7-counter.js'
import {ink,night,navy,cream,mint,brass,ruby,pi,soft,orb,rod,ring,shadow,unlit,panel,bucket,drink,print,halo,kernel,strip,workHand,surface} from './stage7-craft.js'

const {sin,cos,min,max}=Math
// 같은 번호의 전표가 팝콘·음료·수령대에서 이어진다. 주문 내용이 바뀔 때만 종이를 다시 그린다.
function docket(parent,x,y,z,width){
  const root=group(parent,x,y,z),h=.189*width
  const frame=group(root)
  soft(frame,brass,0,0,-.013,width+.018,h+.018,.028,.012)
  soft(frame,cream,0,0,.003,width,h,.01,.005)
  const paper=surface(root,0,0,.009,width,h,(g,W,H,data)=>{
    const [no,part]=data.split('|')
    g.fillStyle='#fff5ce';g.fillRect(0,0,W,H)
    g.fillStyle='#163f4d';g.fillRect(0,0,W*.248,H)
    words(g,no+'번',W*.125,H*.524,H*.528,cream,W*.216)
    for(let i=0;i<7;i++){g.fillStyle='#9f7262';g.fillRect(W*.27,i*H/7,2,H*.074)}
    words(g,part,W*.634,H*.519,H*.517,ink,W*.686)
  },854,161)
  batch(frame)
  return {root,write:(n,t)=>paper.write(n+'|'+t)}
}
function sideStock(root){
  const cart=group(root)
  for(const s of [-1,1]){
    const x=.843*s
    soft(cart,'#39273b',x,.067,-.037,.241,.135,.337,.021)
    soft(cart,'#c78955',x,.135,-.037,.249,.026,.343,.011)
    soft(cart,ink,x,.155,-.037,.217,.029,.312,.012)
    for(let j=-3;j<=3;j++)box(cart,brass,x+.027*j,.065,.134,.005,.083,.005)
    if(s<0){
      for(let i=-1;i<=1;i+=2){
        const tray=group(cart,x,.168,i*.076-.04)
        soft(tray,'#277474',0,.053,0,.156,.108,.126,.012)
        for(let n=-3;n<=3;n++){
          const k=group(tray,n*.014,.09,.015*sin(4*n))
          k.rotation.z=-n*.08
          rod(k,n%2?cream:ruby,0,.076,0,.006,.162,.006,8)
          rod(k,n%2?ruby:cream,0,.129,0,.0064,.019,.0064,8)
        }
      }
    }else{
      for(let j=0;j<6;j++)soft(cart,j%2?'#fce4be':'#efcea8',x,.176+j*.016,-.04,.172,.015,.223,.006).rotation.y=.026*sin(j*1.7)
      box(cart,ruby,x,.224,.073,.042,.096,.006)
      box(cart,ruby,x,.266,-.04,.042,.004,.225)
    }
    shadow(cart,x,.003,-.024,.342,.414,.35)
  }
  batch(cart)
}
function machine(p){
  const base=group(p)
  soft(base,'#aa3542',0,.259,-.255,.899,.494,.057,.022)
  soft(base,ink,0,.194,-.218,.808,.348,.067,.033)
  for(const s of [-1,1]){
    box(base,brass,s*.417,.265,-.149,.036,.482,.242)
    box(base,'#ffd9a0',s*.417,.282,-.03,.014,.409,.025)
  }
  soft(base,'#ab3844',0,.493,-.112,.931,.172,.372,.041)
  soft(base,brass,0,.41,-.125,.9,.034,.344,.012)
  for(let j=0;j<19;j++)orb(base,unlit('#fff0b6'),-.415+j*.046,.437,.077,.009,.009,.006,7)
  base.userData.brand=print(base,'달빛 매점',0,.512,.079,.44,.095,cream)
  // 천막 가장자리의 놋쇠 장식과 전구. 통을 바꾸어도 기계의 위치는 고정한다.
  for(const s of [-1,1]){
    for(let j=0;j<3;j++)box(base,'#ecc289',s*(.283+.012*j),.49+.017*j,.078,.122-.022*j,.007,.006)
    for(let i=0;i<2;i++)box(base,unlit(cream),s*.367,.514,.081,.008,.038,.003).rotation.z=i*pi/2
    box(base,'#612c31',.443*s,.217,-.046,.026,.411,.032)
    for(let j=0;j<4;j++)orb(base,'#fec574',s*.418,.082+j*.088,-.014,.0051)
  }
  for(const s of [-1,1]){
    rod(base,'#d5b684',s*.246,.399,-.118,.117,.037)
    rod(base,unlit('#ffda90'),s*.246,.377,-.118,.093,.007)
  }
  batch(base)
  return base
}
// 팝콘은 기계 눈금 하나에 목표와 지난 시도, 현재 위치를 함께 표시한다.
function gauge(parent,y,z,h,width=1){
  const root=group(parent,0,y,z)
  root.scale.x=width
  const frame=group(root),machine=width>1
  if(machine){
    root.name='팝콘 계량기'
    soft(frame,'#b98042',0,h*.5,-.006,.067,h+.044,.022,.009)
    soft(frame,ink,0,h*.5,-.002,.062,h+.038,.021,.009)
    for(const v of [-1,1])box(frame,brass,v*.023,-.058,-.076,.009,.117,.157)
  }
  soft(frame,night,0,h*.5,0,.047,h+.019,.021,.009)
  for(let i=0;i<=10;i++)box(frame,i%5?navy:brass,.014,h*i*.1,.011,i%5?.007:.015,.002,.002)
  batch(frame)
  const track=box(root,unlit('#456078'),-.005,0,.012,.018,h,.003)
  const zone=box(root,unlit(machine?'#19ac91':'#1e846d'),-.005,0,.013,machine?.031:.022,1,.003)
  const bounds=Array.from({length:2},()=>box(root,unlit('#9ff6cf'),0,0,.015,machine?.056:.047,machine?.008:.004,.002))
  const light=halo(root,mint,0,0,.017,.139,.161,.52)
  const cursor=group(root)
  const last=group(root)
  if(machine){
    last.name='지난 계량 위치'
    cursor.name='현재 계량 위치'
    // 목표 띠의 빗금, 과거의 주황 마름모와 흰 바늘은 색이 잘 보이지 않아도 구별된다.
    for(let i=-1;i<=1;i++)box(zone,unlit('#78efc8'),0,i*.265,.86,.89,.074,.18).rotation.z=.163
    const diamond=group(last,-.037,0,.023)
    diamond.scale.x=1/width
    for(const [size,depth,color] of [[.032,0,night],[.026,.004,cream],[.019,.008,'#ff6d31']]){
      box(diamond,unlit(color),0,0,depth,size,size,.003).rotation.z=pi*.25
    }
    box(last,unlit('#ff8a40'),-.017,0,.022,.024,.006,.003)
    box(cursor,unlit(night),0,0,.024,.055,.018,.002)
    batch(last)
  }
  box(cursor,unlit(cream),0,0,machine?.027:.017,machine?.051:.044,machine?.009:.005,.003)
  const pointer=box(cursor,unlit(cream),machine?.027:-.029,0,machine?.028:.017,machine?.013:.011,machine?.019:.011,.003)
  pointer.rotation.z=pi*.25
  return (f,x,active)=>{
    root.visible=active
    if(!active)return
    root.position.x=x
    if(machine){
      root.scale.y=f.card.big?1.28:1
      last.visible=Number.isFinite(f.lastTry)&&!f.assisted
      if(last.visible)last.position.y=h*f.lastTry
    }
    const low=f.step.low*h,high=f.step.high*h,good=f.inZone||f.assisted
    zone.position.y=h*f.zoneCenter
    zone.scale.y=high-low
    bounds[0].position.y=low;bounds[1].position.y=high
    track.scale.y=max(.001,h*f.meter)
    track.position.y=track.scale.y*.5
    track.material=unlit(good?mint:'#ffbf74')
    light.visible=good;light.position.y=cursor.position.y=h*f.meter
    cursor.scale.setScalar(good?(machine?1.13:1.28):1)
    pointer.material=unlit(f.hit&&!f.hit.ok?'#ff7962':good?'#8ffbd6':cream)
  }
}
function popcorn(root){
  const p=group(root,0,.9,.03)
  const shell=machine(p)
  const tubs=[bucket(p,-.192,.003,.026,.86),bucket(p,.192,.003,.026,1.22)]
  const tray=group(p)
  const flavours=[-1,1].map(sign=>{
    const bin=group(tray,.191*sign,.003,-.047)
    soft(bin,'#ba794c',0,.087,0,.358,.173,.326,.017)
    soft(bin,'#eec685',0,.177,0,.364,.035,.337,.016)
    soft(bin,'#785443',0,.195,0,.327,.013,.302,.006)
    for(let k=0;k<62;k++){
      const X=(k%8-3.5)*.039+.009*sin(k*39),Z=(Math.floor(k/8)-3.5)*.035+.009*cos(k*37),Y=sin(k*40)*.017+.247-(X*X+Z*Z)
      const color=sign===1?['#964622','#bf672d','#de8d45','#ffac50'][Math.floor(k*3.449)%4]:['#ffd36b','#fff7df','#ffefb4','#ffecc0'][Math.floor(k*3.449)%4]
      kernel(bin,color,X,Y,Z,.025).rotation.set(1.1*k,.7*k,1.34*k)
    }
    const badge=panel(bin,0,.102,.179,.301,.102,sign===1?'#80362a':ink)
    badge.write(sign===1?'달콤한 맛':'고소한 맛')
    batch(bin)
    return bin
  })
  const shovel=group(tray,0,.08,.297)
  soft(shovel,'#bdcedb',0,0,0,.262,.025,.151,.012)
  for(const side of [-1,1])box(shovel,side>0?'#7f939d':'#dce6e8',side*.125,.033,0,.014,.058,.151)
  soft(shovel,'#ae7639',0,.012,.14,.058,.049,.184,.018)
  box(shovel,brass,0,.017,.101,.062,.049,.017)
  shadow(shovel,0,-.072,.06,.33,.39)
  batch(shovel)
  // 계량용 받침, 보온 창과 열리는 투입구를 통과 같은 단위로 모델링한다.
  const cabinet=group(p)
  const bay=group(cabinet)
  soft(bay,'#311d26',0,.014,.035,.803,.028,.507,.026)
  soft(bay,'#ba7942',0,.03,.035,.791,.014,.496,.026)
  soft(bay,'#674337',0,.042,.041,.762,.013,.468,.02)
  for(let i=-14;i<=14;i++){
    const x=i*.025
    box(bay,i%2?'#a07866':'#957369',x,.049,.031,.013,.003,.405)
  }
  rod(bay,navy,0,.055,.036,.196,.018,.196,48)
  rod(bay,'#27324b',0,.065,.036,.178,.01,.178,48)
  ring(bay,brass,0,.071,.036,.157,.003,48).rotation.x=pi/2
  soft(bay,'#81353b',0,.211,-.165,.715,.322,.045,.018)
  soft(bay,'#422c36',0,.217,-.136,.665,.275,.03,.018)
  for(const s of [-1,1]){
    box(bay,'#e7a358',s*.314,.22,-.115,.008,.256,.012)
    for(let i=0;i<51;i++){
      const x=s*(.086+(i%7)*.035+.008*sin(i*1.92))
      const y=.112+Math.floor(i/7)*.030+.009*cos(2.461*i)-.052*Math.abs(x)
      kernel(bay,['#ffdc8d','#ffbe57','#ffeaad','#ef9c49'][i%4],x,y,-.102+.009*sin(i),.022).rotation.set(1.4*i,.3*i,4.2*i)
    }
    soft(bay,'#c6884d',s*.182,.112,-.047,.29,.044,.036,.012)
    const glass=box(bay,new T.MeshStandardMaterial({color:'#ffe7b1',transparent:true,opacity:.19,depthWrite:false,roughness:.17}),s*.182,.228,-.062,.287,.207,.006)
    box(bay,unlit('#ffe8bd'),s*.28,.264,glass.position.z+.005,.003,.091,.003).rotation.z=-.14
  }
  for(const s of [-1,1]){
    const x=.618*s
    shadow(bay,x,.002,-.04,.371,.283)
    rod(bay,'#a92939',x,.081,-.04,.102,.151,.076)
    ring(bay,'#efb35f',x,.013,-.04,.078,.005).rotation.x=pi/2
    for(let i=0;i<4;i++){
      if(i)rod(bay,i%2?ruby:'#ab3539',x,.14+.031*i,-.04,.1,.031,.094)
      ring(bay,cream,x,.155+.031*i,-.04,.101,.006).rotation.x=pi/2
    }
    rod(bay,'#e5c18d',x,.248,-.04,.097,.001)
    ring(bay,'#c0946f',x,.249,-.04,.075,.011).rotation.x=pi/2
    rod(bay,'#ae795f',x,.250,-.04,.068,.001)
  }
  const chute=group(cabinet)
  soft(chute,ink,0,.339,-.018,.244,.107,.14,.015)
  soft(chute,'#af5831',0,.341,.034,.266,.086,.102,.012)
  soft(chute,'#ffe0a1',0,.346,.082,.222,.04,.019,.007)
  for(let j=-4;j<=4;j++)box(chute,'#703229',j*.02,.345,.094,.012,.019,.003)
  for(const side of [-1,1]){
    rod(chute,brass,side*.127,.312,.075,.017,.018,.017,12).rotation.x=pi/2
    halo(bay,'#ffbe57',side*.215,.289,-.022,.326,.206,.32)
  }
  batch(bay);batch(chute)
  const rail=ring(cabinet,unlit(mint),0,.067,.036,.19,.006,48)
  rail.rotation.x=pi/2
  const signal=group(cabinet,.261,.12,.13)
  box(signal,unlit(mint),-.016,-.002,0,.033,.008,.006).rotation.z=-.789
  box(signal,unlit(mint),.007,.004,0,.055,.008,.006).rotation.z=.918
  batch(signal)
  // 손잡이를 당길 때만 투입구가 열린다. 두 손은 통 바깥과 기계의 손잡이에만 닿는다.
  const mount=group(cabinet,.278,.139,.085)
  soft(mount,navy,0,-.032,0,.127,.153,.087,.021)
  soft(mount,brass,0,.009,.042,.091,.069,.027,.012)
  for(const s of [-1,1])orb(mount,ink,.036*s,.01,.059,.006)
  rod(mount,night,0,.009,.065,.029,.084,.029,20).rotation.z=pi*.5
  batch(mount)
  const lever=group(cabinet,.278,.148,.15)
  strip(lever,'#ccdbc9',[0,0,.006],[0,0,.129],.013)
  strip(lever,ink,[-.078,0,.127],[.078,0,.127],.022)
  strip(lever,'#a83634',[-.067,0,.127],[.067,0,.127],.023)
  for(const x of [-.057,.057])rod(lever,brass,x,0,.127,.024,.009).rotation.z=pi*.5
  batch(lever)
  const grip=workHand(p,'rail'),left=workHand(p,false,true)
  const offLeft=[-.54,-.158,.69],offRight=[.634,-.242,.681]
  // 팔꿈치는 상판 아래로 내려가지 않게 하고 카메라를 향해 화면 밖으로 잇는다.
  const nearLeft=[-.347,.146,1.639],nearRight=[.221,.171,1.64]
  const scale=gauge(p,.17,.163,.271,1.925)
  const chips=[]
  for(let j=0;j<27;j++){
    chips.push(kernel(p,cream,0,0,0,.016+.003*sin(j*.94)))
  }
  const price=panel(p,.258,.277,.124,.217,.148,'#1a3048',.939,.348)
  const order=docket(p,0,.501,.114,.542)
  const spoon=group(p,-.01,.333,.029)
  soft(spoon,'#bd8757',0,-.036,.04,.207,.018,.092,.01)
  soft(spoon,'#f9bd6b',0,-.026,.083,.212,.018,.012,.004)
  for(const s of [-1,1])box(spoon,brass,s*.102,-.022,.04,.01,.037,.09)
  for(let i=0;i<9;i++)kernel(spoon,i%3?'#ffdf8e':'#fff5b7',.077*sin(i),-.011,.038+.027*cos(3*i),.018)
  batch(spoon)
  function tick(f){
    const {view}=f.step,choose=view==='size',scoop=view==='flavour'
    const {big,sweet,show}=f.card
    const q=ok(f),m=f.meter+(f.zoneCenter-f.meter)*q
    const active=!choose&&!scoop,weight=big?1.22:.86
    const portrait=f.aspect<1.06
    const holdX=portrait?.228:.278
    cabinet.visible=active
    shell.userData.brand.visible=active
    order.root.visible=!active
    if(!active){
      order.root.position.y=scoop?.468:.503
      order.write(show.no,(big?'큰 통':'작은 통')+' · '+(sweet?'달콤':'고소')+'한 맛')
    }
    // 큰 통에는 위쪽 공간을 더 둬서 마지막 팝콘이 노즐에 닿지 않게 한다.
    const lift=active&&big?.117:0
    shell.scale.y=1+lift/.404
    chute.position.y=lift
    spoon.position.y=.333+lift
    const good=!!(f.inZone||f.assisted||f.hit?.ok)
    const pull=f.held==='fill'&&!f.hit
    const push=f.hit?1-ease(f.hit.elapsed??f.hit.p,.002,.125):pull?ease(m,0,.055):0
    const travel=active?push:0
    const angle=-.064+.587*travel
    lever.position.x=mount.position.x=holdX
    lever.rotation.x=angle
    grip.base.visible=true
    left.base.visible=!scoop
    if(active){
      const pressY=.148-.127*sin(angle),pressZ=.15+.127*cos(angle)
      // 대기부터 손가락으로 레버를 감싼다. 놓은 직후에만 손이 펴졌다가 다시 손잡이를 잡는다.
      const release=f.hit?ease(f.hit.p,0,.26)*(f.hit.ok?1:1-ease(f.hit.p,.51,.95)):0
      grip.pose(holdX+.003+(portrait?.046:.063)*release,pressY+.021*release,pressZ+.005+.026*release,
        -.04-.26*release,-.052-.204*release,1.104,portrait?nearRight:offRight,release)
      const steady=.017*travel
      left.pose(-.105*weight-.068+steady,.086+.012*travel,.036+.089*weight,.199,.133,1.06,portrait?nearLeft:offLeft)
    }
    signal.position.set(.262,.389,.107)
    signal.visible=active&&good
    rail.material=unlit(good?mint:'#e7a457')
    scale(f,big?-.307:-.278,active)
    tray.visible=scoop
    spoon.visible=price.root.visible=active
    price.write(show.no+'번|'+(sweet?'달콤한 맛':'고소한 맛'))
    for(const [i,tub] of tubs.entries()){
      const visible=choose||!scoop&&Number(big)===i
      tub.root.visible=visible
      if(!visible)continue
      tub.root.position.x=choose?(i-.5)*.384:0
      const touch=pressed(f,i?'large':'small')
      tub.root.position.y=(active?.073:.003)+.067*touch
      tub.root.rotation.set(0,0,-.085*touch)
      tub.flavour(sweet)
      tub.corn.visible=!choose&&m>.043
      const rise=Math.min(1,m/.746)
      const rebound=f.reduced?0:sin(q*pi)*.012
      tub.corn.scale.set(.629+.274*rise,.074+.92*rise,.629+.274*rise)
      tub.corn.position.y=.205*rise+.026*max(0,m-.746)-rebound
      tub.corn.rotation.y=.14*sin(m*8)
    }
    for(const [i,k] of chips.entries()){
      k.visible=active&&m>0&&pull
      if(!k.visible)continue
      k.material=mat((sweet?['#dc914f','#e6a968','#be6927']:['#ffd765','#ffe694','#fff2cc'])[i%3])
      const phase=(m*6.1+i*.379)%1
      const travel=min(1,phase/.78)
      const hop=f.reduced?0:sin(pi*max(0,phase-.78)/.22)
      const radius=.068*weight*(.45+.55*travel+.24*hop)
      const surface=.073+weight*(min(.222,m*.306)+.012)
      const start=max(surface+.009,.323+lift)
      k.position.set(radius*sin(i*4.13)+.012*sin(m*14),start-(start-surface)*travel*travel+.031*hop,.075-.046*travel+radius*cos(i*2.13))
      k.rotation.set(m*8+i*1.2,m*3,travel*7)
    }
    spoon.rotation.x=-.016+.713*travel
    spoon.position.x=f.reduced?0:.018*sin(m*21)*travel
    for(const [i,bin] of flavours.entries())bin.rotation.x=.052*pressed(f,i?'sweet':'salt')
    shovel.position.set((sweet?.191:-.191)*q,.069+sin(q*pi)*.083+.205*q,.29-.325*q)
    shovel.rotation.x=q*.31
    if(choose){
      // 통의 크기를 확인하는 동안 가장자리만 받친다.
      const l=pressed(f,'small'),r=pressed(f,'large')
      left.pose(-.326-.008*l,.051+.069*l,.104,.218,.132,1.04,portrait?nearLeft:offLeft)
      grip.pose(.363+.008*r,.058+.073*r,.113,-.221,-.142,1.073,portrait?nearRight:offRight,1)
      lens(f,[0,portrait?1.26:1.15,.076],1.047,.745,.27)
      return tubs.map((a,i)=>marker(f.actions[i].id,a.root,0,.236,.018))
    }
    if(scoop){
      lens(f,[0,portrait?1.163:1.063,.087],1.034,.883,.546)
      if(dragTo(f,shovel,.167))shovel.rotation.x=.32
      const {x,y,z}=shovel.position
      const angle=shovel.rotation.x
      grip.pose(x+.01,y+.017-.138*sin(angle),z+.138*cos(angle),-1.364,-.081,1.06,portrait?nearRight:offRight)
      return [...flavours.map((bin,i)=>marker(f.actions[i].id,bin,0,.231,.053)),spot('scoop',0,.995,.35)]
    }
    if(portrait)lens(f,[.031,1.269+.51*lift,.044],1.013,.814+1.287*lift,.422,-.012)
    else lens(f,[.016,1.189+.54*lift,.055],.961,.743+1.3*lift,.302,-.04)
    return [marker('fill',lever,0,0,.127)]
  }
  return {root:p,tick}
}
// 탄산과 시트러스의 색·실루엣을 다르게 둬서 기계의 작은 글자를 읽기 전에도 구별할 수 있다.
function tapBadge(p,x,fruit){
  const y=.563,z=.116
  const mark=decal((g,w,h)=>{
    g.translate(w/2,h/2)
    const circle=(x,y,r,t)=>{g.fillStyle=t;g.beginPath();g.arc(x,y,r,0,2*pi);g.fill()}
    if(fruit){
      circle(0,0,91,'#ffae47')
      circle(0,0,77,cream)
      for(let i=0;i<8;i++){
        g.rotate(pi/4);g.beginPath();g.moveTo(9,3);g.arc(0,0,67,.063,.716)
        g.fillStyle=i%2?'#ff9539':'#ffc754';g.fill()
      }
    }else{
      circle(0,0,89,'#ba4a36');circle(0,0,73,'#7d2933')
      for(const [a,b,r] of [[-22,22,22],[27,12,15],[-1,-30,13],[28,-44,7],[-40,-14,6]]){
        circle(a,b,r,cream);circle(a,b,r*.68,'#7d2933')
      }
    }
  },192,192)
  plane(p,mark,x-.091,y,z,.063,.063)
  print(p,fruit?'시트러스':'콜라',x+.026,y,z,.182,.083,cream,'',.705)
}
function iceBlock(parent,i){
  const p=group(parent)
  const c=i%2?'#c4e9ff':'#a3d2f2'
  soft(p,c,0,0,0,.043,.043,.043,.009)
  soft(p,'#deeff4',0,.021,0,.027,.002,.031,.001)
  strip(p,'#f8ffff',[-.017,.017,.016],[-.017,-.009,.016],.002)
  strip(p,'#edf9ff',[-.017,.017,.016],[.01,.017,.016],.002)
  return p
}
// 준비된 컵을 실제로 보면서 전표와 대조한다. 얼음이 담긴 컵은 공용 통에 비우지 않는다.
function cupStation(parent){
  const root=group(parent,0,.901,0),frame=group(root)
  soft(frame,'#6e3432',0,.219,-.172,.934,.44,.127,.034)
  soft(frame,'#b04936',0,.397,-.141,.965,.18,.146,.028)
  soft(frame,brass,0,.495,-.135,.932,.015,.129,.006)
  soft(frame,night,0,.026,.031,.945,.051,.43,.023)
  soft(frame,'#235860',0,.009,.421,.646,.016,.333,.008)
  for(const s of [-1,1])for(let i=-7;i<=7;i++)box(frame,brass,.04*i,.018,.422+s*.134,.021,.002,.003)
  const order=docket(root,0,.402,-.047,.713)
  const docks=[-.298,0,.298].map((x,i)=>{
    const bay=group(frame,x,0,0)
    soft(bay,ink,0,.209,-.078,.283,.197,.044,.016)
    soft(bay,'#30696a',0,.199,-.049,.262,.101,.047,.018)
    print(bay,['얼음 추가','그대로','새 빈 컵'][i],0,.206,-.022,.244,.087,cream)
    soft(bay,'#97b6c0',0,.055,.053,.281,.027,.315,.012)
    for(let k=-5;k<=5;k++)box(bay,'#556b7e',.023*k,.069,.053,.004,.002,.256)
    const guide=ring(root,unlit(brass),x,.074,.075,.104,.005)
    guide.rotation.x=pi/2
    return {x,guide}
  })
  const well=group(frame,-.29,.061,.067)
  soft(well,'#426179',0,.026,0,.243,.06,.174,.016)
  for(let i=0;i<10;i++)iceBlock(well,i).position.set((i%5-2)*.043,.064+.01*sin(i),i<5?-.03:.03)
  for(let i=0;i<3;i++){
    const z=.08+.023*i
    rod(frame,'#327e80',.298,z,.064,.065,.06,.059)
    ring(frame,cream,.298,z+.029,.064,.065,.003).rotation.x=pi/2
  }
  rod(frame,cream,.298,.159,.064,.061,.003)
  batch(frame)
  const cup=drink(root,0,.018,.42,1.269)
  cup.lid.visible=cup.liquid.visible=false
  const cubes=Array.from({length:4},(_,i)=>batch(iceBlock(cup.root,i)))
  const hand=workHand(root,'rail')
  const elbow=[.507,-.177,1.387]
  return {root,tick(f){
    const {card,step,actions}=f,done=ok(f)
    const index=actions.findIndex(a=>a.id===(f.hit?.id||f.hover))
    const chosen=docks[index]
    const ready=!!step.prepared
    order.write(card.show.no,(card.citrus?'시트러스':'콜라')+' · '+(card.ice?'얼음 추가':'얼음 빼기'))
    lens(f,[0,1.119,.117],1.116,.957,.588,-.017)
    const pins=docks.map(({x,guide},i)=>{
      const over=i===index
      guide.material=unlit(over?(f.hit&&!f.hit.ok?ruby:mint):brass)
      return {...marker(actions[i].id,root,x,.126,.092),center:[x,1.019,.08],radius:.151}
    })
    cup.root.position.set((chosen?.x??0)*done,.018+.057*done+.082*sin(done*pi),.42-.342*done)
    const start=marker('prep',root,-.128,.066,.501)
    pins.push({...start,center:[0,1.017,.42],radius:.158})
    const moving=dragTo(f,cup.root,.087)
    cup.root.rotation.z=moving?-.075:0
    // 집는 지점은 컵 바닥이 아니라 손잡이 높이다. 명판 앞에서는 컵을 받침 높이에 맞춘다.
    const carry=moving?(f.dragSource?1:1-ease(f.hit.elapsed,0,.12)):0
    cup.root.scale.setScalar(1.269-.203*carry)
    if(moving){
      cup.root.position.y=mix(cup.root.position.y,max(.047,min(.089,cup.root.position.y-.136)),carry)
      cup.root.position.z=mix(cup.root.position.z,max(.247,cup.root.position.z),carry)
    }
    const {x,y,z}=cup.root.position
    hand.pose(x+.102-.014*carry,y+.073-.012*carry,z+.036,-.752,-.127,1.06,elbow)
    const ice=ready?1-(card.ice?0:done):done
    for(const [i,block] of cubes.entries()){
      block.visible=ice>.015
      block.position.set(.026*sin(i*1.57),.175+.01*cos(i*3)+(!ready?.114*(1-ice):0),.026*cos(i*1.57))
      block.scale.setScalar(ice)
      block.rotation.set(.233*i,.81*i+.36*done,.177*i)
    }
    return pins
  }}
}
function dispenser(root){
  const p=group(root,0,.9,.02)
  const stand=group(p)
  soft(stand,ink,0,.33,-.17,.697,.66,.181,.036)
  soft(stand,navy,0,.032,.008,.724,.056,.408,.023)
  soft(stand,'#b9cdcd',0,.067,.075,.626,.013,.216,.006)
  soft(stand,'#6d4245',0,.019,.198,.678,.009,.036,.004)
  for(let k=0;k<21;k++)box(stand,night,.028*(k-10),.075,.074,.009,.005,.174)
  for(const s of [-1,1]){
    const x=.16*s
    box(stand,brass,.325*s,.337,-.069,.017,.482,.012)
    soft(stand,'#2e344b',x,.463,.013,.281,.059,.237,.026)
    for(let j=-3;j<=3;j++)box(stand,'#384b65',x+.032*j,.262,-.076,.012,.317,.015)
    soft(stand,'#acb6c7',x,.283,-.046,.045,.202,.012,.006)
    soft(stand,'#566680',x,.189,-.041,.079,.035,.021,.009)
    const head=group(stand,x,.444,.087)
    rod(head,night,0,-.008,0,.058,.021,.054)
    rod(head,'#b6c5cf',0,-.029,0,.048,.034,.036)
    rod(head,brass,0,-.041,0,.038,.007)
    rod(head,night,0,-.055,0,.027,.029,.027)
    ring(head,cream,0,-.069,0,.023,.0028).rotation.x=pi/2
    soft(stand,'#652635',x,.558,.096,.282,.119,.017,.008)
    soft(stand,s<0?'#852638':'#147267',x,.559,.104,.267,.103,.015,.007)
    tapBadge(stand,x,s>0)
    for(const outer of [-1,1])orb(stand,brass,x+outer*.126,.495,.121,.006,.006,.003,7)
    for(let k=-3;k<=3;k++)box(stand,'#6e2c32',x+k*.026,.641,.094,.015,.007,.009)
  }
  soft(stand,'#aa3541',0,.559,.012,.714,.218,.166,.039)
  soft(stand,'#813438',0,.688,.004,.733,.052,.192,.023)
  soft(stand,'#dfa561',0,.669,.01,.726,.014,.189,.007)
  for(let k=0;k<19;k++)orb(stand,unlit('#ffe6a5'),-.324+k*.036,.688,.103,.006,.006,.005,7)
  for(const side of [-1,1]){
    const x=side*.472
    rod(stand,'#125756',x,.086,.043,.067,.157,.05)
    for(let i=0;i<5;i++){
      const y=.166+i*.016
      rod(stand,'#327e80',x,y-.008,.043,.069,.018,.061)
      ring(stand,cream,x,y,.043,.069,.003).rotation.x=pi/2
    }
    rod(stand,'#dec198',x,.231,.043,.066,.001)
    shadow(stand,x,.003,.043,.251,.235)
  }
  shadow(stand,0,.002,.099,.972,.441)
  batch(stand)
  const lamps=[-.16,.16].map(x=>{
    const node=group(p,x,0,0)
    const bar=box(node,unlit(mint),0,.46,.134,.114,.009,.004)
    const glow=halo(node,'#8bffe4',0,.459,.137,.23,.099,.59)
    const ringLight=ring(node,unlit(mint),0,.079,.089,.086,.004,32)
    ringLight.rotation.x=pi/2
    return {bar,glow,ringLight}
  })
  const cup=drink(p,0,.078,.088,1.07)
  const scale=gauge(p,.089,.116,.19)
  const cola=new T.MeshStandardMaterial({color:'#58221b',roughness:.24})
  const orange=new T.MeshStandardMaterial({color:'#ffa21d',roughness:.25})
  const stream=rod(p,cola,0,.26,.087,.011,1,.008)
  const cubes=Array.from({length:4},(_,i)=>batch(iceBlock(cup.root,i)))
  const foam=group(cup.root)
  for(let j=0;j<23;j++){
    const a=j*2.399,b=.048*Math.sqrt((j+1)/23)
    orb(foam,j%2?'#ffd895':'#ffefc3',b*cos(a),.004*sin(j*1.28),b*sin(a),.008,.005,.01,6)
  }
  batch(foam)
  const iceRack=group(p,-.153,.079,.111)
  soft(iceRack,'#586980',0,.069,0,.232,.14,.189,.019)
  soft(iceRack,'#b0cfda',0,.136,0,.246,.032,.202,.014)
  soft(iceRack,'#2d4f66',0,.15,0,.221,.013,.171,.006)
  soft(iceRack,'#36566d',0,.072,.095,.172,.071,.016,.008)
  print(iceRack,'얼 음',0,.073,.107,.14,.056,cream)
  for(let i=0;i<16;i++){
    const ice=iceBlock(iceRack,i)
    ice.position.set(.051*(i%4-1.5),.165+.012*sin(i*3.43),.036*(Math.floor(i/4)-1.5))
    ice.rotation.set(i*1.18,.63*i,.134*i)
  }
  batch(iceRack)
  const scoop=group(p)
  soft(scoop,'#b6cbd7',0,0,0,.135,.011,.107,.005)
  for(const side of [-1,1])box(scoop,'#95afc6',0,.013,side*.05,.131,.033,.008)
  soft(scoop,'#587685',-.099,.019,0,.107,.027,.031,.013)
  rod(scoop,brass,-.074,.019,0,.016,.012).rotation.z=pi*.5
  batch(scoop)
  const fizz=Array.from({length:12},(_,i)=>orb(cup.root,i%2?cream:'#ffdfa2',0,0,0,.002+.0014*sin(i*4)**2,.003,.0025,7))
  const dash=group(p)
  for(let i=0;i<5;i++)orb(dash,'#ffedd0',.005*sin(i*1.1),i*.029,.008,.0017,.009,.002,6)
  batch(dash)
  const notice=panel(p,0,.204,.117,.175,.109,ink)
  const order=docket(p,0,.742,.102,.543)
  const matBase=group(p,0,.003,.4)
  soft(matBase,'#143347',0,0,0,.494,.016,.319,.007)
  soft(matBase,'#214357',0,.009,0,.469,.004,.299,.002)
  for(let i=0;i<18;i++)box(matBase,'#d1aa72',-.199+.023*i,.012,.128,.012,.001,.003)
  for(const sign of [-1,1])ring(matBase,brass,sign*.169,.012,-.013,.029,.002).rotation.x=pi/2
  batch(matBase)
  const seal=group(cup.lid,0,.01,0),ringBase=group(seal),points=group(seal)
  for(let i=0;i<20;i++){
    const angle=.1*pi*i
    for(const group of [ringBase,points]){
      box(group,unlit(group===points?'#73ffe2':'#204c60'),.07*sin(angle),group===points?.003:0,.07*cos(angle),.018,.007,.008).rotation.y=angle
    }
  }
  batch(points);batch(ringBase)
  const arcs=points.children.find(c=>c.isMesh)
  const stride=arcs.geometry.index.count/20
  const hand=workHand(p),tongs=workHand(p,true,true)
  function tick(f){
    const {ice,citrus,show}=f.card,{view}=f.step
    const x=citrus?.16:-.16,q=ok(f),make=view==='filldrink',shut=view==='lid'
    const m=shut?.77:make?mix(f.meter,f.zoneCenter,q):0
    const amount=max(q,f.meter)
    scale(f,x+Math.sign(x)*.111,make)
    iceRack.visible=view==='ice'
    order.root.visible=iceRack.visible||view==='spout'
    if(order.root.visible)order.write(show.no,(citrus?'시트러스':'콜라')+' · '+(ice?'얼음 추가':'얼음 빼기'))
    matBase.visible=seal.visible=shut
    for(const [i,item] of lamps.entries()){
      const over=f.hover===(i===0?'cola':'soda')
      const picked=make&&citrus===!!i
      const active=over||picked||view==='spout'&&q>0&&citrus===!!i
      const paint=active?(picked&&!f.inZone&&!f.assisted?'#ffd375':'#90f9d0'):'#54778b'
      item.bar.material=item.ringLight.material=unlit(paint)
      item.ringLight.visible=view==='spout'||make
      item.glow.visible=active
    }
    const held=view==='spout'&&!!f.dragSource
    cup.root.position.set(iceRack.visible?.134:view==='spout'?x*q:shut?0:x,shut?.018:.078,shut?.398:.087)
    cup.root.rotation.z=0
    cup.lid.visible=shut
    cup.lid.position.y=.184+(shut?.081*(1-ease(amount,0,.73))-.004*sin(q*pi):0)
    cup.lid.rotation.set(0,shut?amount*2:0,shut?-.21*(1-ease(amount,0,.58)):0)
    hand.base.visible=shut&&amount<.996
    if(shut){
      arcs.geometry.setDrawRange(0,stride*Math.floor(amount*20))
      const leave=ease(amount,.8,1)
      const offset=.011*sin(amount*14)
      hand.pose(.098+.272*leave+.01*cos(amount*6),.018+1.07*(cup.lid.position.y+.019)+.084*leave,.439+offset,-.019-sin(amount*4)*.2,cup.lid.rotation.z,1.05)
    }
    cup.liquid.visible=m>0
    cup.liquid.material=stream.material=citrus?orange:cola
    const rise=min(.176,.156*min(1,m/.779)+.009)
    cup.liquid.scale.y=max(.001,rise-.009)
    cup.liquid.position.y=.009+.5*cup.liquid.scale.y
    cup.liquid.scale.x=cup.liquid.scale.z=.031+.011*min(1,m/.799)
    foam.visible=m>.06&&(!shut||amount<.58)
    foam.position.y=rise+.003
    const width=.78+.19*min(1,m/.73)
    foam.scale.set(width,.817+.18*sin(m*43),width)
    notice.root.visible=make
    notice.root.position.x=-x*.42
    notice.write(show.no+'번|'+(ice?'얼음 추가':'얼음 없이'))
    stream.visible=make&&m>0&&!f.hit
    const surface=.078+1.07*rise
    stream.position.set(x,.5*(.374+surface),.087)
    stream.scale.y=max(.012,.374-surface)
    dash.visible=!f.reduced&&stream.visible
    dash.position.set(x-.003,.375-stream.scale.y*(.842+.1*sin(m*48)),.087)
    dash.scale.y=stream.scale.y*7
    for(const [j,bubble] of fizz.entries()){
      const phase=(m*9+j*.428)%1
      bubble.visible=make&&!f.reduced&&!!f.held&&m>.22
      bubble.position.set(.035*sin(j*2.399)*phase,rise+.037*sin(pi*phase),.04*cos(j*2.399)*phase)
    }
    scoop.visible=iceRack.visible&&ice&&q>0&&q<1
    const transfer=ease(q,0,.565)
    scoop.position.set(-.152+.246*transfer,.263+.093*sin(pi*transfer*.64),.105)
    scoop.rotation.z=-1.073*ease(q,.455,.935)
    tongs.base.visible=scoop.visible
    if(tongs.base.visible){
      const a=scoop.rotation.z
      tongs.pose(scoop.position.x-.118*cos(a)-.022*sin(a),scoop.position.y-.118*sin(a)+.022*cos(a),.105,.021,a,.8)
    }
    for(const [i,k] of cubes.entries()){
      k.visible=ice&&(!iceRack.visible||q>.01)
      if(!k.visible)continue
      const fall=iceRack.visible?ease(q,.46+.049*i,1):1
      const dx=mix(scoop.position.x,.134,fall)-.134
      const dy=mix(scoop.position.y+.032,.117,fall*fall)-.078
      const idle=make?sin(m*13+i*7)*.005:0
      k.position.set(.022*sin(i*1.57)+(iceRack.visible?dx/1.07:0),iceRack.visible?dy/1.07:.037+rise*.743+idle,.022*cos(i*1.57))
      k.rotation.set(.27+i*.92,.38*i+m*3.9,.43+i*.8)
    }
    if(iceRack.visible){
      lens(f,[0,1.292,.07],.921,.904,.282)
      return [marker('ice',iceRack,0,.235,.012),marker('skip',cup.root,0,.243,0)]
    }
    if(view==='spout'){
      lens(f,[0,1.312,.022],.925,.898,.184)
      if(dragTo(f,cup.root,.15))cup.root.rotation.z=held?.069:0
      return [spot('cup',0,1.151,.112),spot('cola',-.16,1.31,.164),spot('soda',.16,1.31,.164)]
    }
    if(make){
      lens(f,[x*.154,1.239,.094],.828,.733,.347,Math.sign(x)*.028)
      return [spot('tap',x,1.273,.127)]
    }
    lens(f,[.011,1.075,.405],.494,.541,.664)
    return [marker('lid',cup.root,.075,.216,.013)]
  }
  return {root:p,tick}
}
function collect(root){
  const p=group(root),pairs=[]
  const order=docket(p,0,1.259,-.06,.512)
  for(let i=0;i<2;i++){
    const tray=group(p)
    soft(tray,'#ab4740',0,.015,0,.476,.024,.278,.011)
    soft(tray,'#ffc186',0,.028,0,.464,.007,.252,.003)
    for(const s of [-1,1])soft(tray,ruby,.231*s,.038,0,.016,.038,.272,.007)
    shadow(tray,0,.001,0,.638,.41)
    const tub=bucket(tray,-.104,.033,-.005,.917)
    const glasses=[drink(tray,.069,.032,.042,.852),drink(tray,.17,.032,-.048,.852)]
    const badge=panel(tray,0,.056,.146,.228,.091,ink)
    const a=actor(i?'guest2':'guest3')
    at(p,a.root,(i-.5)*.952,0,-.917)
    const slip=panel(a.root,0,1.184,.332,.425,.167,'#26625d')
    pairs.push({tray,a,slip,badge,tub,glasses})
  }
  function tick(f){
    const {hand,show}=f.card,take=f.step.view==='pass',q=ok(f)
    const approach=f.reduced?0:sin(q*pi),lift=take&&f.held==='tray'&&!f.hit?.ok?1:0
    const receiver=f.card.receiver??1-hand
    const side=2*receiver-1
    order.root.visible=!take
    if(!take)order.write(show.no,'음료 '+show.cups+'잔')
    for(const [i,{a,tray,slip,badge,tub,glasses}] of pairs.entries()){
      const double=(i===hand?show.cups:3-show.cups)===2
      tub.flavour(f.card.sweet)
      tub.root.scale.setScalar(f.card.big?1:.79)
      glasses[1].root.visible=double
      glasses[0].root.position.x=double?.069:.11
      const n=show.no+(i===hand?0:1)
      badge.write(n+'번')
      slip.write((show.no+(i===receiver?0:1))+'번')
      a.root.visible=take
      a.root.rotation.y=(.5-i)*.38
      const receive=i===receiver?ease(q,.1,.87):0
      slip.root.position.set(0,1.184-.236*receive,.332-.181*receive)
      slip.root.scale.setScalar(1-.57*receive)
      slip.root.visible=receive<.85
      const attentive=f.hover==='person'+i?1:0
      const tilt=.054*attentive+(i===receiver?.108*approach:.028)
      a.animate((f.reduced?.8:f.t)+i,{smile:.58+.13*attentive+.37*receive,nod:receive*.36,
        yaw:sin(f.t*1.8)*.038,pitch:.058+tilt,talk:.44*receive,
        left:[-.212-.02*receive,1.171-.138*receive,.313+.041*receive],
        right:[.212+.02*receive,1.161-.128*receive,.309+.045*receive]})
      tray.visible=!take||i===hand
      if(take){
        // 수령인의 두 손 사이에서 쟁반의 이동과 회전이 끝난다.
        const yaw=-side*.19
        tray.position.set((side*.476+.354*sin(yaw))*q,.901+.101*q+.067*approach+.035*lift,.124-(1.041-.354*cos(yaw))*q)
        tray.rotation.set(-.021*approach,yaw*q,-.019*side*approach)
      }else{
        tray.position.set((i-.5)*.5,.901+.054*pressed(f,'tray'+i),.047)
        tray.rotation.set(0,(i-.5)*.075,0)
      }
    }
    if(!take){
      lens(f,[0,1.093,.063],1.162,.647,.305)
      return pairs.map(({tray},i)=>marker('tray'+i,tray,0,.298,0))
    }
    const upright=f.aspect<1.07
    lens(f,[0,upright?1.342:1.248,-.33],upright?1.607:1.736,1.26,.136)
    const tray=pairs[hand].tray
    if(dragTo(f,tray,.078)){
      // 손가락과 받는 이의 번호표를 가리지 않도록 쟁반은 목표점 바로 아래로 움직인다.
      tray.rotation.x=.025
      const remaining=f.dragSource?1:1-ease(f.hit?.elapsed??.2,0,.12)
      tray.position.y-=remaining*Math.min(.304,Math.max(0,tray.position.y-.88))
    }
    return [spot('tray',0,1.132,.156),...pairs.map(({a},i)=>marker('person'+i,a.root,(i-.5)*.476,1.22,.342))]
  }
  return {root:p,tick}
}

// 주문을 다시 보여 준 손님에게 새 음료를 만드는 대신 두 장의 전표를 나란히 확인한다.
function duplicateOrder(parent){
  const root=group(parent),desk=group(root,0,1.033,.021)
  desk.rotation.x=-1.084
  const base=group(desk)
  soft(base,night,0,.014,-.042,.832,.599,.084,.038)
  soft(base,'#5e7775',0,.036,.002,.809,.535,.016,.007)
  for(const side of [-1,1]){
    soft(base,'#345458',side*.195,.119,.012,.373,.325,.013,.006)
    soft(base,ink,side*.195,.29,.022,.34,.026,.025,.009)
  }
  const paper=[-1,1].map((side,i)=>{
    const slip=group(desk,side*.195,.116,.042)
    const flat=group(slip)
    soft(flat,'#8f856e',.005,-.005,-.006,.338,.295,.009)
    soft(flat,i?'#dcf3ea':'#fff4cc',0,0,0,.338,.295,.008)
    soft(flat,i?'#1d675f':'#853442',0,.092,.005,.338,.082,.007)
    const heading=surface(slip,0,.092,.011,.293,.059,(g,w,h,s)=>words(g,s,w*.5,h*.51,h*.8,cream,w*.97),448,96)
    for(let j=0;j<17;j++)box(flat,'#3c3b45',.014*(j-8),-.103,.006,.0035*(1+j%3),.042,.004)
    for(let j=-6;j<=6;j++)box(flat,'#887864',j*.023,-.065,.007,.014,.002,.003)
    const record=surface(slip,0,-.01,.011,.308,.101,(g,w,h,value)=>words(g,value,w*.5,h*.52,h*.75,ink,w*.98),604,196)
    batch(flat)
    return {slip,record,heading}
  })
  const pads=[-1,1].map(s=>switchKey(desk,.19*s,-.138,.029,.34,.108,s<0?'#312c43':'#243d54'))
  drink(root,.513,.916,-.087,1.32)
  bucket(root,-.558,.915,-.057,1.27)
  const check=workHand(root)
  batch(base)
  return {root,tick(f){
    const q=ok(f),{check:order,correcting}=f.step
    const expected=order?.expected??(f.card.show.no+'번 '+f.card.show.cups+'잔')
    // 정정 버튼을 누른 채 읽을 때와 실수 후에는 처음 받은 잘못된 전표를 그대로 둔다.
    const sent=correcting&&!!f.hit?.ok
    const received=sent?expected:order?.received??'준비 중'
    const touch=f.actions.findIndex(a=>f.hit?.id===a.id||f.held===a.id)
    const reach=touch<0?0:pressed(f,f.actions[touch].id)
    check.pose(.347-reach*(touch===1?.092:.483),.974+.034*reach,.346-.081*reach,-.42+.266*reach,-.044,1.08)
    for(const [i,item] of paper.entries()){
      item.heading.write(i?sent?'포장대 · 정정됨':'포장대':'손님 표')
      item.record.write(i?received:expected)
      const straighten=f.hit?.ok&&(!order||sent||order.expected===order.received)?q:0
      item.slip.rotation.z=(i?-.04:.027)*(1-straighten)
      const feed=(!order&&!i||sent&&i)&&!f.reduced
      item.slip.position.y=.116+(feed?.032*(1-(sent?q:ease(f.age,0,.31))):0)
    }
    // 완료 안내가 뜨는 큰 화면에서도 포장대의 정정 표시와 손님 표 제목을 읽게 한다.
    const headroom=f.aspect>1.21&&f.height>337
    lens(f,headroom?[0,1.064,.032]:[0,1.043,.068],.91,headroom?.701:.684,1.06,.021)
    return pads.map((button,i)=>{
      const action=f.actions[i]
      button.set(action.label,pressed(f,action.id))
      const p=marker(action.id,button.base,0,-.092,.024)
      const contact=marker(action.id,button.base,0,0,.024)
      return {...p,center:[contact.x,contact.y,contact.z],radius:.132}
    })
  }}
}
export function snackStand(scene){
  const root=group(scene)
  bench(root,true)
  const supplies=group(root,0,.9,0)
  sideStock(supplies)
  const pop=popcorn(root),drink=dispenser(root),pass=collect(root)
  let review,prep
  return {root,tick(f){
    const active=f.step.view==='receipt'?(review??=duplicateOrder(root)):f.step.prepared!=null?(prep??=cupStation(root)):
      f.card.id==='corn'?pop:f.card.id==='drink'?drink:pass
    supplies.visible=active!==pass&&f.aspect>1.73
    for(const a of [pop,drink,pass,review,prep])if(a)a.root.visible=a===active
    return active.tick(f)
  }}
}
