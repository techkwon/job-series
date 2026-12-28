import {group,box,at,plane,decal,view,ease,dragTo,mix,words} from './kit.js'
import {batch} from './batch.js'
import {actor} from './actors.js'
import {lens} from './stage7-world.js'
import {theatreGuide,ink,night,navy,cream,brass,ruby,pi,soft,orb,rod,ring,panel,halo,strip,kernel,workHand,unlit,shadow,print,mint,surface} from './stage7-craft.js'
import {bench,switchKey,marker,spot,ok,pressed,keyModel,footing} from './stage7-counter.js'
const {sin,cos,max}=Math

function communicator(root){
  const shell=group(root),support=group(shell),p=group(shell,0,1.105,.02)
  footing(support,{x:.2,y:.938,z:.165,h:.034,d:.06,width:.92,depth:.5})
  const brace=workHand(shell,false,true),finger=workHand(shell)
  const leftEdge=[-.87,.307,.926],rightEdge=[.87,.307,.926]
  p.rotation.x=-.735
  const radio=group(p)
  box(support,navy,0,1,-.08,.306,.123,.231)
  soft(radio,night,0,0,0,.691,.424,.131,.058)
  soft(radio,'#445370',0,.007,.024,.659,.367,.094,.042)
  for(const s of [-1,1]){
    orb(radio,night,.291*s,.147,.074,.013,.012,.007)
    orb(radio,night,.291*s,-.136,.074,.013,.012,.007)
    for(let j=0;j<6;j++)box(radio,ink,.256*s,.044+j*.018,.072,.066,.009,.007)
    rod(radio,ruby,.345*s,.014,.003,.027,.156)
    soft(radio,night,.354*s,-.115,.064,.08,.186,.146,.031)
    for(let j=-2;j<=2;j++)box(radio,navy,.354*s,-.115+j*.026,.137,.061,.011,.008)
  }
  const antenna=group(radio,-.314,.169,0)
  antenna.rotation.z=.89
  rod(antenna,ink,0,.126,0,.014,.267,.018)
  rod(antenna,night,0,.042,0,.029,.089,.033)
  for(let j=0;j<3;j++)rod(antenna,brass,0,.046+.012*j,0,.031,.005)
  orb(antenna,night,0,.258,0,.014)
  const indicator=panel(p,0,.104,.089,.369,.08,'#164353')
  for(const side of [-1,1]){
    soft(radio,'#1a2436',.233*side,-.08,.071,.076,.057,.012,.006)
    for(let k=-1;k<=1;k++)box(radio,'#697b90',.233*side,-.08+k*.014,.078,.054,.005,.003)
    for(const dx of [-1,1])box(radio,'#7d3733',.345*side,.037*dx,.03,.015,.023,.019)
    for(let j=-2;j<=2;j++)box(radio,'#779193',.213*side,.093+.019*j,.075,.014,.008,.003)
  }
  soft(radio,'#7897a2',0,.104,.067,.386,.099,.027,.01)
  soft(radio,'#22303c',0,.167,.053,.289,.039,.04,.01)
  const activity=Array.from({length:13},(_,i)=>box(p,unlit(mint),.018*(i-6),.166,.079,.012,.01,.004))
  const signal=halo(p,mint,0,.166,.085,.335,.088,.49)
  // 기록과 답신은 한 화면에서 동시에 대조한다.
  const holder=group(p)
  soft(holder,night,0,.333,-.026,.615,.245,.086,.025)
  soft(holder,brass,0,.34,.014,.591,.219,.027,.013)
  for(const x of [-.199,.199])soft(holder,ink,x,.215,-.025,.048,.112,.081,.018)
  batch(holder)
  const evidence=[panel(p,0,.389,.049,.56,.09,navy),panel(p,0,.293,.049,.56,.09,'#16595b')]
  const pads=Array.from({length:3},()=>switchKey(p,0,-.061,.079,.161,.101,ink))
  const msg=panel(p,0,-.149,.149,.251,.082,'#9b4333')
  msg.write('접수 완료')
  batch(radio)
  return {root:shell,tick(f){
    const {step,actions,card}=f,mail=step.view==='notify'
    const contact=step.view==='radio'
    const height=mail?1.105:.745
    shell.position.z=mail?0:1.047
    support.visible=mail
    p.position.y=height
    p.rotation.x=mail?-.735:-.34
    msg.root.visible=mail
    const q=ok(f)
    const sent=step.correcting&&!!f.hit?.ok
    const readout=step.check?['신고   '+step.check.expected,'답신   '+(sent?step.check.expected:step.check.received)]:step.readout?.split('|')
    holder.visible=!!readout
    for(const [i,row] of evidence.entries()){
      row.root.visible=!!readout
      if(readout)row.write(readout[i])
    }
    indicator.write(sent?'정정 완료':step.correcting?'정정 송신':q?'전송 확인':contact?'연락할 곳':mail?'접수 답신':readout?'업무 확인':card.id==='delay'?'입구로 보내기':'위치 전송')
    const t=f.reduced?.5:f.t
    for(const [i,bar] of activity.entries()){
      bar.scale.y=.005+(.021-.0017*Math.abs(i-6))*(.4+.6*Math.abs(sin(t*6.6+i*3.08)+.31*cos(i*1.77)))
      bar.material=unlit(f.hit&&!f.hit.ok?'#ff9570':q||mail?mint:'#ffe0a4')
    }
    signal.visible=mail||q>0
    const chosen=actions.findIndex(a=>a.id===f.hit?.id||a.id===f.held)
    const pulse=chosen<0?0:pressed(f,actions[chosen].id)
    const hx=(chosen-(actions.length-1)*.5)*(actions.length===3?.221:.235)
    const touch=f.dragSource?0:pulse
    // 가까운 손으로 스위치의 아래 턱을 누른다. 이동 중에도 가운데 글자가 남는다.
    const l=hx<0?touch:0,r=hx>=0?touch:0
    brace.pose(mix(-.396,hx-.081,l),height-mix(mail?.047:.104,mail?.016:.076,l),.229-.055*l,
      .07,.054+.249*l,1.094,mail?null:leftEdge)
    finger.pose(mix(.393,hx+.081,r),height-mix(mail?.086:.129,mail?.016:.076,r),.237-.063*r,
      -.083,-.054-.249*r,1.103,mail?null:rightEdge)
    const slots=actions.map((a,i)=>{
      const pad=pads[i],x=(i-(actions.length-1)*.5)*(actions.length===3?.221:.235)
      pad.base.position.set(x,mail?.002:-.047,.079)
      pad.base.scale.x=actions.length===2?1.286:1
      pad.set(a.label.replace(' 담당',''),pressed(f,a.id))
      const pin=marker(a.id,p,mail?x*2.36:x,mail?.005:-.12,.126)
      if(!mail)return pin
      const center=marker(a.id,p,x,.002,.124)
      return {...pin,center:[center.x,center.y,center.z]}
    })
    pads[2].base.visible=actions.length===3
    if(mail){
      const target=actions.findIndex(a=>!a.bad)
      msg.root.position.set((target-.5)*.235*q,-.149+.145*q,.149)
      slots.push(marker('message',p,.188,-.157,.167))
    }
    if(mail)lens(f,[-.025,1.104,-.014],.98,.619,.788,-.018)
    else lens(f,[-.012,.896,1.077],1.064,.966,.172,f.aspect<.88?.041:-.049)
    if(mail)dragTo(f,msg.root,.068)
    return slots
  }}
}

// 입장 표시 장치는 객석을 등지고 스크린 쪽을 보는 자세에서 다룬다. 스위치 밑의 손이
// 선택한 방향으로 움직일 때까지 원래 핀은 같은 곳에 두어 짧은 터치도 놓치지 않는다.
function usherSignal(parent){
  const root=group(parent,.201,1.533,-.724)
  root.rotation.y=pi
  const pad=group(root,0,0,0),frame=group(pad)
  pad.rotation.x=-.372
  soft(frame,'#183143',0,0,-.035,.812,.409,.076,.031)
  soft(frame,'#3f5f63',0,.018,.002,.786,.348,.023,.009)
  for(const s of [-1,1]){
    soft(frame,'#c88c4e',s*.39,0,.012,.017,.338,.027,.008)
    for(const e of [-1,1])orb(frame,brass,s*.358,e*.153,.021,.009,.009,.004,8)
    for(let j=0;j<4;j++)box(frame,night,s*(.267+j*.024),.093,.025,.011,.056,.013)
    soft(frame,'#173446',s*.355,-.071,-.061,.123,.206,.065,.022)
  }
  soft(frame,night,0,.111,.018,.491,.178,.022,.01)
  const count=panel(pad,0,.251,.055,.313,.078,ink)
  count.write('객석  1명')
  const lamp=group(pad,0,.226,0)
  for(let j=-6;j<=6;j++)box(lamp,unlit(mint),j*.041,0,0,.03,.019,.015)
  batch(lamp)
  batch(frame)
  const display=panel(pad,0,.111,.047,.469,.153,'#122238',.93,.349)
  const keys=[-.172,.172].map(x=>switchKey(pad,x,-.062,.045,.31,.109,ink))
  const left=workHand(root,false,true),right=workHand(root)
  const led=orb(pad,unlit('#f9c865'),-.305,.038,.039,.015,.015,.008)
  const leftEdge=[-.78,-.522,.838],rightEdge=[.78,-.522,.838]
  return {root,tick(f){
    const {step,actions}=f,t=f.reduced?.1:f.t
    const q=ok(f)
    const focus=actions.findIndex(a=>f.hit?.id===a.id||f.held===a.id)
    const touch=focus>=0?pressed(f,actions[focus].id):0
    const target=focus<0?0:keys[focus].base.position.x
    const readout=step.readout
    display.write(q>.5?'전송 완료|'+actions.find(a=>!a.bad).label:readout)
    const compare=!step.issue&&step.changed!=null
    count.root.visible=compare&&q<.02
    lamp.visible=q>.03
    led.material=unlit(f.hit&&!f.hit.ok?'#f26d5c':q?mint:'#f9c865')
    const lower=compare?.29*(1-ease(f.aspect,.72,1.12)):0
    root.position.y=1.533-lower+.004*sin(t*2.9)-.01*touch
    const l=focus===0?touch:0,r=focus===1?touch:0
    left.pose(mix(-.425,target-.089,l),-.091-.009*l,.09+.024*l,.32-.24*l,.127,1.19,leftEdge)
    right.pose(mix(.424,target+.089,r),-.091-.009*r,.09+.024*r,-.27+.193*r,-.127,1.16,rightEdge)
    const points=keys.map((key,i)=>{
      const id=actions[i].id
      key.set(actions[i].label,pressed(f,id))
      const loc=marker(id,key.base,0,0,.036)
      return {...marker(id,key.base,0,-.091,.026),center:[loc.x,loc.y,loc.z]}
    })
    lens(f,[.201,1.647-.26*lower,-.752],Math.min(1.064,1.928*f.aspect),.969,.156,pi)
    return points
  }}
}

// 같은 얼룩을 좌판과 흡수지에 남긴다. 닦아 낸 뒤에는 방울이 아닌 섬유의 짙은 자국만 남는다.
let moisture
function dampPatch(parent,y,w,d){
  if(!moisture){
    moisture=decal((g,W,H)=>{
      g.translate(W/2,H/2)
      g.scale(W*.42,H*.388)
      for(const {scale,tint} of [{scale:1.08,tint:'#43153140'},{scale:1.01,tint:'#37142472'},{scale:.91,tint:'#58132c45'}]){
        g.beginPath()
        for(let j=0;j<=100;j++){
          const a=pi*j*.02,r=scale*(.934+.068*cos(a*3)+.046*sin(a*8)+.031*sin(a*15))
          g.lineTo(r*cos(a),r*sin(a))
        }
        g.closePath();g.fillStyle=tint;g.fill()
      }
    },256,192)
    moisture.alphaTest=.02
    moisture.depthWrite=false
  }
  const mark=plane(parent,moisture,0,y,0,w,d)
  mark.rotation.x=-pi/2
  return mark
}

function blotter(parent){
  const sheet=group(parent)
  soft(sheet,cream,0,0,0,.226,.012,.148,.005)
  for(const side of [-1,1])box(sheet,'#628f92',.095*side,.006,0,.004,.002,.138)
  batch(sheet)
  return {sheet,stain:dampPatch(sheet,.007,.169,.122)}
}

// 물기 재점검은 확인했던 좌석, 마른 종이, 동료의 동작을 한 시야에 둔다.
function recheck(parent){
  const root=group(parent)
  const staff=theatreGuide()
  root.add(staff.root)
  const {sheet:ticket,stain}=blotter(root)
  ticket.position.set(.024,.486,.255)
  const seatMark=dampPatch(root,.476,.456,.32)
  seatMark.position.z=.205
  const note=panel(root,0,1.103,.118,.58,.19,ink,.93,.358)
  const pad=group(root,0,.43,.773),fixed=group(pad)
  pad.rotation.x=-.458
  soft(fixed,'#164553',0,0,-.02,.979,.305,.05,.022)
  soft(fixed,brass,0,.132,.008,.934,.011,.009,.004)
  for(const s of [-1,1])for(let i=0;i<5;i++)box(fixed,'#5a8188',s*(.269+.041*i),-.118,.01,.024,.01,.006)
  const tag=panel(pad,0,.078,.021,.684,.079,'#153746')
  const pads=[-.221,.221].map(x=>switchKey(pad,x,-.035,.035,.401,.116,'#22334b'))
  const palm=workHand(root),left=workHand(root,false,true)
  const elbowR=[.918,-.179,1.63],elbowL=[-.918,-.179,1.63]
  batch(fixed)
  return {root,tick(f){
    const {step,actions}=f,q=ok(f),t=f.reduced?.49:f.t
    const side=f.card.seat===2?-1:1
    const seat=(f.card.seat-1)*.69
    root.position.x=seat
    stain.visible=seatMark.visible=!!step.wet
    staff.root.position.set(side*.69,.023,.086)
    staff.root.rotation.y=-side*.403
    const observe=!!step.observe
    const show=observe?1-ease(q,.22,.98):0
    const reaching=[-.354*side,.747-.027*show+(.083-.071*show)*q,.456+.071*show]
    staff.animate(t,{sit:true,smile:(step.wet?.122:.41)+.46*q,pitch:.23-.132*q,nod:.18+.187*q,
      gaze:-side*.54,gazeY:-.55+.44*q,
      yaw:side*.087,talk:.356,left:side>0?reaching:undefined,right:side<0?reaching:undefined})
    // 동료가 내민 흡수지를 눈으로 확인한 뒤에만 재점검 결과를 표시한다.
    ticket.position.set(.024*(1-show),.486+.251*show,.255+.17*show)
    ticket.rotation.set(show*1.176,.23*side*(1-show),-.067*side*show)
    ticket.scale.setScalar(1+.81*show)
    const [line,status]=step.readout.split('|')
    const update=!!step.sign&&step.changed&&q>.477
    const current=update?(step.wet?'사용 보류':'사용 가능'):status
    note.root.visible=!observe||q>.46
    note.write(step.sign?'좌석 표지|'+current:'동료 확인|'+(step.wet?'물기 남음':'건조 확인'))
    note.root.rotation.x=step.sign&&step.changed&&!f.reduced?-pi*2*q:0
    pad.position.x=.288*side
    tag.write('F열 '+(f.card.seat+7)+'번   ·   '+(step.sign||observe?line:status))
    const focus=actions.findIndex(a=>f.hit?.id===a.id||f.held===a.id)
    const touch=focus<0||f.hit&&!f.hit.ok?0:pressed(f,actions[focus].id)
    const l=focus===0?touch:0,r=focus===1?touch:0
    left.pose(pad.position.x-.519+.17*l,.383+.023*l,.817,.27-.2*l,.026,1.28,elbowL)
    palm.pose(pad.position.x+.517-.17*r,.385+.023*r,.84,-.304+.2*r,.041,1.27,elbowR)
    lens(f,[seat+side*.299,.738,.276],1.697,1.714,.195,-.059*side)
    return pads.map((pad,i)=>{
      const id=actions[i].id
      pad.set(actions[i].label,pressed(f,id))
      const loc=marker(id,pad.base,0,0,.031)
      return {...marker(id,pad.base,0,-.095,.039),center:[loc.x,loc.y,loc.z]}
    })
  }}
}

function flagMaterial(){
  return decal((g,w,h)=>{
    g.fillStyle='#fffeff';g.fillRect(0,0,w,h)
    const R=h*.25,rot=Math.atan(2/3)
    g.translate(w*.5,h*.5);g.rotate(rot)
    g.fillStyle='#0047a0';g.beginPath();g.arc(0,0,R,0,pi*2);g.fill()
    g.fillStyle='#cd2e3a';g.beginPath();g.arc(0,0,R,pi,2*pi);g.fill()
    for(const side of [-1,1]){
      g.fillStyle=side<0?'#cd2e3a':'#0047a0'
      g.beginPath();g.arc(side*R/2,0,R/2,0,2*pi);g.fill()
    }
    g.rotate(-rot);g.fillStyle='#0e1520'
    for(const [x,y,split] of /** @type {[number,number,number[]][]} */([[-1,-1,[0,0,0]],[1,-1,[1,0,1]],[-1,1,[0,1,0]],[1,1,[1,1,1]]])){
      g.save();g.rotate(Math.atan2(y*2,x*3))
      for(let i=0;i<3;i++){
        const a=h*(.375+i/16),t=h/24
        if(!split[i])g.fillRect(a,-h/8,t,h/4)
        else{g.fillRect(a,-h/8,t,h*11/96);g.fillRect(a,h/96,t,h*11/96)}
      }
      g.restore()
    }
    g.fillStyle='#d6d5db';g.fillRect(-w*.5,-h*.5,3,h)
  },600,400)
}
function envelope(p,scale=1){
  const root=group(p)
  root.scale.setScalar(scale)
  const stock=group(root)
  soft(stock,'#e6ac6f',0,0,0,.393,.231,.024,.011)
  for(const s of [-1,1]){
    strip(stock,'#b47146',[s*.192,.107,.014],[0,0,.014],.003)
    box(stock,'#fcdd9d',s*.175,0,.013,.003,.18,.002)
  }
  box(stock,cream,0,-.043,.014,.342,.103,.007)
  soft(stock,'#994134',-.022,.064,.02,.184,.056,.009,.004)
  print(stock,'습 득 물',-.022,.065,.027,.153,.044,cream)
  ring(stock,'#994134',.127,.051,.021,.021,.003)
  for(const s of [-1,1])box(stock,'#994134',.127,.051,.024,.004,.025,.001).rotation.z=s*.79
  batch(stock)
  const label=panel(root,0,-.045,.024,.318,.087,'#314a64')
  return {root,label}
}
function cleanup(parent){
  const root=group(parent),mess=group(root),boxset=group(root)
  const spill=group(mess),soaked=dampPatch(mess,0,.456,.32)
  for(let i=0;i<19;i++){
    const a=i*2.4,r=.042+.039*(i%5),x=r*cos(a),z=.681*r*sin(a),size=.008+.013*(1+sin(7*i))
    orb(spill,'#7c2639',x,.003,z,size,.007,size*.84,10)
    orb(spill,'#ffdabf',x-size*.347,.009,z+size*.19,size*.36,.0017,size*.23,8)
  }
  batch(spill)
  const kernels=Array.from({length:21},(_,i)=>kernel(mess,['#fff1bd','#fbd070','#fff5cf'][i%3],.175*cos(i*2.4),.02,.115*sin(i*13),.024+.004*cos(i*3)))
  const key=keyModel(mess)
  key.position.set(.073,.022,.011)
  key.rotation.set(-1.032,.19,-.27)
  key.scale.setScalar(1.34)
  const flash=halo(mess,'#ffe192',.028,.078,.089,.368,.24,.6)
  const sign=panel(root,0,.28,.81,.45,.159,'#844222')
  sign.write('정리 중')
  const holder=group(sign.root)
  soft(holder,'#eaa237',0,.002,-.048,.514,.232,.044,.021)
  soft(holder,'#a85127',0,-.023,-.124,.52,.261,.032,.015).rotation.x=.46
  for(const side of [-1,1])strip(holder,brass,[side*.244,-.118,-.019],[side*.244,-.118,-.199],.01)
  for(let i=-5;i<=5;i++)box(holder,ink,i*.042,-.096,-.021,.024,.026,.005).rotation.z=.59
  batch(holder)
  const mop=group(mess),cloth=group(mop)
  soft(cloth,'#23666c',0,.024,0,.19,.045,.144,.022)
  soft(cloth,'#70cbc0',0,.046,-.004,.188,.026,.142,.012)
  for(let i=-3;i<=3;i++)box(cloth,i%3?'#44b6b3':cream,.022*i,.059,-.002,.004,.002,.124)
  for(let i=-8;i<=8;i++)box(cloth,i%3?'#4caba9':cream,.009*i,.033,.071,.004,.013,.008).rotation.x=.22
  batch(cloth)
  const bristles=group(mop)
  for(let i=0;i<14;i++)box(bristles,i%2?'#8e4a22':'#b07139',i*.013-.085,.024,0,.011,.047,.084)
  soft(bristles,'#c58748',0,.059,0,.201,.043,.097,.013)
  soft(bristles,ink,0,.08,0,.187,.009,.083,.005)
  strip(bristles,brass,[0,.079,0],[.061,.145,.018],.018)
  strip(bristles,'#613926',[.053,.143,.018],[.181,.143,.018],.023)
  strip(bristles,brass,[.167,.143,.018],[.176,.143,.018],.024)
  batch(bristles)
  const pan=group(mess,0,-.049,.276)
  soft(pan,'#18686a',0,.009,.016,.376,.016,.17,.007)
  for(const side of [-1,1])box(pan,'#1c7e81',.178*side,.041,.015,.014,.07,.169)
  soft(pan,ink,0,.037,.094,.364,.071,.018,.007)
  strip(pan,'#d2ebe0',[-.171,.014,-.064],[.171,.014,-.064],.0055)
  strip(pan,ink,[-.127,.026,.092],[-.307,.037,.133],.021)
  strip(pan,brass,[-.142,.029,.098],[-.169,.031,.102],.022)
  batch(pan)
  const palm=workHand(mess),grip=workHand(mess,true),support=workHand(mess,true,true)
  const {sheet:checkPad,stain:transfer}=blotter(mess)
  const paperShadow=shadow(mess,0,.003,0,.346,.24,.43)
  const highlight=group(root)
  for(const side of [-1,1])for(const edge of [-1,1]){
    box(highlight,unlit(mint),side*.219,0,edge*.161,.075,.006,.014)
    box(highlight,unlit(mint),side*.249,0,edge*.132,.014,.006,.065)
  }
  batch(highlight)
  const flag=flagMaterial()
  const returns=[-1,1].map((sign,i)=>{
    const pennant=group(boxset,.69*sign,.48,.237)
    strip(pennant,brass,[-.17,.022,0],[-.17,.371,0],.006)
    orb(pennant,brass,-.17,.376,0,.011)
    plane(pennant,flag,-.003,.248,0,.33,.22)
    const bag=envelope(boxset)
    bag.label.write('F열 '+(7+2*i)+'번')
    return {pennant,bag}
  })
  function pennants(f){
    const q=ok(f),index=f.index,focus=f.step.seat
    const targets=[]
    lens(f,[0,.604,.215],2.369,1.411,.206)
    for(let i=0;i<2;i++){
      const n=7+2*i,s=2*i-1,{pennant,bag}=returns[i]
      const took=focus===n?q:index?1:0
      bag.root.position.set(.692*s,.299,.567)
      bag.root.rotation.x=-.336
      pennant.visible=took<1
      pennant.position.set(.69*s,.445-.19*took+.222*sin(took*pi),.22+.28*took)
      pennant.rotation.z=.106*sin(i*2-.78)
      pennant.rotation.x=-.29-.18*took
      pennant.scale.setScalar(1-.58*took)
      targets.push(marker('bag'+n,bag.root,.186,.069,.03))
      if(focus===n){
        dragTo(f,pennant,.132)
        targets.push(spot('flag',s*.69-.176,.611,.33))
      }
    }
    return targets
  }
  function tick(f,room){
    const {card,step,actions}=f
    const v=step.view,spillMode=!!card.spill,keys=v==='key'
    const flags=v==='flags',wipe=v==='clean',clear=v==='clear',signOn=v==='mark'
    boxset.visible=flags;mess.visible=!flags;sign.root.visible=signOn
    highlight.visible=false
    if(flags)return pennants(f)
    const seat=keys?card.seat-7:card.seat,x=(seat-1)*.69,q=ok(f)
    const m=clear?1:wipe?max(f.meter,q):0
    mess.position.set(x,.477,.205)
    soaked.visible=spillMode
    soaked.scale.set(.456,.32,1).multiplyScalar(card.residual?1:1-m)
    spill.visible=spillMode&&!clear&&m<.993
    spill.scale.set(1-m*.34,1,Math.max(.001,1-m))
    spill.position.z=.11*m
    support.base.visible=pan.visible=wipe&&!spillMode&&m<.981
    if(pan.visible)support.pose(-.239,-.014,.393,.18,-.06,1.2)
    for(const [i,k] of kernels.entries()){
      k.visible=!spillMode&&!keys&&!clear&&m<.981
      if(!k.visible)continue
      // 솔이 지나간 자리에 있는 알갱이부터 앞쪽 받이 안에 내려앉힌다.
      const sx=.18*cos(i*2.4),sz=.115*sin(i*13)
      const touch=ease(m,.039+.39*(sz+.115)*3,.389+.39*(sz+.115)*3)
      const collected=mix(sz,.283+.034*sin(i*17),touch)
      const fall=ease(collected,.156,.256)
      k.position.set(mix(sx,.119*sin(i*7.1),touch),.023+.016*sin(touch*pi)-.034*fall,collected)
      k.rotation.set(touch*7,.52*i,i*1.17+touch*6)
    }
    flash.visible=key.visible=keys
    key.position.y=.024+.27*q
    key.rotation.x=-1.032+.707*q
    flash.scale.setScalar(.324+(f.reduced?0:.072*sin(f.t*3)))
    sign.root.position.set(q*x,.28+.34*q,.768-.39*q)
    sign.root.rotation.x=-.19+.114*q
    mop.visible=wipe
    cloth.visible=spillMode
    bristles.visible=!spillMode
    const sweep=sin(m*pi*4-1.57),dx=.153*sweep,dz=-.116+.235*m
    const leave=ease(m,.87,1)
    mop.position.set(dx+.127*leave,.165*leave,dz+.178*leave)
    mop.rotation.y=.126*sweep
    const dry=clear&&spillMode
    palm.base.visible=(wipe||clear)&&spillMode
    grip.base.visible=wipe&&!spillMode
    checkPad.visible=dry
    paperShadow.visible=wipe||keys||dry
    if(wipe){
      const {x,y,z}=mop.position
      if(spillMode)palm.pose(x+.01,y+.057,z,-.264,.034,1.19)
      else grip.pose(x+.12,y+.144,z+.018-sin(mop.rotation.y)*.119,mop.rotation.y,.033,1.21)
      paperShadow.position.set(x,.003,z)
    }else if(dry){
      const test=ease(q,.05,.47),lift=ease(q,.59,1)
      const y=.114-.105*test
      transfer.visible=!!card.residual&&test>.91
      checkPad.position.set(.024,y,.05)
      checkPad.rotation.y=card.seat===2?-.23:.23
      palm.pose(.089+.136*lift,y+.006+.135*lift,.05+.172*lift,-.155,.035,1.15)
      paperShadow.position.set(.024,.003,.05)
    }else if(keys)paperShadow.position.set(.076,.003,.016)
    if(clear&&!spillMode)room.pads[seat].rotation.x=-(.34+.98*q)
    if(clear||wipe){
      const tray=wipe&&!spillMode
      lens(f,[x,tray?.55:.612,tray?.235:.208],1.104,tray?.873:.807,.537,-.033)
      return [spot(actions[0].id,x,.615,.334)]
    }
    lens(f,[0,.585,.211],2.39,signOn?1.744:1.473,.427)
    const points=actions.map((a,i)=>spot(a.id,(i-1)*.69,keys?.727:.682,.223))
    if(signOn){
      dragTo(f,sign.root,.075)
      points.push(spot('sign',.285,.296,.793))
    }
    const index=actions.findIndex(a=>a.id===f.hover)
    if(index>=0&&!f.hit){
      highlight.visible=true
      highlight.position.set((index-1)*.69,.484,.207)
    }
    return points
  }
  return {root,tick}
}
function logbook(parent){
  const root=group(parent),pad=group(root,0,.953,.059)
  pad.rotation.x=-pi*.367
  // 메모판 뒷면에 가려지는 받침. 판의 위치와 판정 좌표는 그대로다.
  soft(root,ink,0,.981,-.02,.52,.118,.2,.02)
  shadow(root,0,.925,.01,.86,.56,.45)
  const hard=group(pad)
  soft(hard,'#8d4737',0,0,0,.692,.475,.017,.008)
  soft(hard,'#ffdfa5',0,0,.011,.661,.446,.015,.007)
  soft(hard,cream,0,.007,.021,.642,.422,.009,.004)
  for(let j=-3;j<=3;j++)box(hard,'#d5ad72',0,j*.051,.027,.594,.0018,.002)
  soft(hard,ink,0,.212,.034,.166,.053,.021)
  soft(hard,'#7a92a5',0,.225,.045,.105,.036,.009,.004)
  for(const x of [-.117,.117])orb(hard,'#a77f67',x,.193,.033,.009,.009,.005,9)
  for(let i=0;i<9;i++)box(hard,ink,-.275+i*.014,-.182,.029,.005+i%3*.002,.025,.002)
  for(const sign of [-1,1])soft(hard,'#ddd5ca',.339*sign,.04,.016,.015,.138,.009,.004)
  batch(hard)
  const title=panel(pad,0,.134,.033,.568,.069,ink)
  // F열의 좌우 방향과 키의 모양만 그린다. 좌석 번호는 기록이 끝나야 적힌다.
  const sketch=surface(pad,0,.095,.036,.594,.149,(g,w,h,tag)=>{
    const [index,mode]=tag.split('|')
    g.fillStyle='#efd5a6';g.beginPath();g.roundRect(0,0,w,h,16);g.fill()
    words(g,mode,w*.192,h*.344,h*.253,ink,w*.338)
    words(g,'F열   __ 번',w*.192,h*.692,h*.225,'#813830',w*.338)
    for(let i=0;i<3;i++){
      const x=w*(.482+i*.19)
      const block=(c,dx,y,b,d)=>{
        g.fillStyle=c;g.beginPath();g.roundRect(x+(dx-b/2)*h,y*h,b*h,d*h,.048*h);g.fill()
      }
      block('#653345',0,.123,.55,.696)
      block('#af4247',0,.166,.465,.31)
      block('#d75a4e',0,.477,.45,.274)
      for(const s of [-1,1])block(ink,.255*s,.435,.092,.379)
      if(i!==Number(index))continue
      g.save();g.translate(x,.534*h);g.rotate(-.52);g.scale(h,h)
      g.lineWidth=.043;g.strokeStyle=cream;g.beginPath();g.arc(-.163,0,.103,0,pi*2);g.stroke()
      g.fillStyle=cream;g.fillRect(-.074,-.038,.353,.076);g.fillRect(.171,.012,.055,.104);g.fillRect(.24,.012,.051,.073)
      g.fillStyle=ink;g.beginPath();g.roundRect(-.069,-.108,.205,.215,.042);g.fill()
      g.fillStyle='#f8c169';g.fillRect(-.009,-.046,.082,.092)
      g.restore()
    }
  },940,236)
  const cells=Array.from({length:3},(_,i)=>switchKey(pad,(i-1)*.187,0,.048,.16,.089,navy))
  const key=keyModel(pad),inkmark=group(pad)
  const check=group(inkmark)
  strip(check,ruby,[-.024,.003,0],[-.011,-.012,0],.004)
  strip(check,ruby,[-.011,-.012,0],[.025,.018,0],.004)
  batch(check)
  inkmark.position.set(.047,-.176,.032)
  const left=workHand(root,false,true),right=workHand(root,true)
  const nib=group(root),pencil=group(nib,0,.195,0)
  nib.rotation.set(.466,0,-.92,'YXZ')
  const paper=group(pad,0,.08,.031)
  soft(paper,'#e6b574',0,0,-.008,.608,.153,.016,.006)
  const slip=panel(paper,0,0,.03,.592,.132,'#254654')
  for(const s of [-1,1])box(paper,brass,s*.271,.056,.041,.019,.01,.004)
  const edgeR=[.773,.811,1.239],edgeL=[-.773,.811,1.239]
  rod(pencil,'#304966',0,0,0,.014,.302)
  rod(pencil,brass,0,-.157,0,.015,.012)
  rod(pencil,ink,0,-.18,0,.014,.031,.002)
  rod(pencil,brass,0,.17,0,.016,.05)
  box(pencil,cream,.012,.119,.014,.007,.104,.007)
  batch(pencil)
  function tick(f){
    const {view}=f.step,{show,tag}=f.card
    const seats=view==='record',choose=view==='slot',claim=view==='claim',q=ok(f)
    pad.position.y=1.064
    paper.visible=claim
    const draw=!!f.step.sketch&&q<.56
    sketch.o.visible=draw
    if(draw)sketch.write((f.card.seat-7)+'|'+(seats?'습득 메모':'인계 확인'))
    title.root.visible=!claim&&!draw
    if(claim)slip.write('손님   ·   '+tag+'|'+f.step.readout.split('|')[1])
    title.root.position.y=choose?.151:.134
    if(title.root.visible)title.write(seats?'습득 위치   ·   '+tag:choose?tag+'   /   '+show.room+'관 '+show.slot+'회':'다음 조 확인   ·   '+tag)
    key.visible=choose
    const next=f.actions.findIndex(a=>!a.bad)
    const touched=f.actions.findIndex(a=>f.hit?.id===a.id||f.held===a.id)
    const press=touched<0?0:pressed(f,f.actions[touched].id)
    key.position.set((next-.5)*.263*q,-.093+.122*q,.077+.127*sin(q*pi))
    key.rotation.z=.26-.2*q
    inkmark.visible=!choose&&q>.73
    inkmark.scale.x=Math.max(.01,ease(q,.73,.97))
    const arr=f.actions.map((a,i)=>{
      const {base,set}=cells[i]
      const x=(i-.5*(f.actions.length-1))*(seats?.19:.262)
      base.position.set(x,choose?.013:claim||f.step.sketch?-.056:-.026,.048)
      base.scale.x=seats?1:claim?1.495:1.355
      set(a.label,pressed(f,a.id))
      return marker(a.id,pad,x,choose?.085:claim||f.step.sketch?-.134:-.103,.086)
    })
    cells[2].base.visible=seats
    if(choose)arr.push(marker('key',pad,-.139,-.128,.079))
    lens(f,[.011,1.077,.04],1.011,.713,1.068,.036)
    if(choose)dragTo(f,key,.123)
    const target=cells[touched<0?0:touched].base
    const tip=marker('pencil',target,-.012,-.043,.029)
    nib.rotation.x=.466+.752*press
    nib.rotation.z=-.92+.28*press
    const mark=marker('mark',inkmark,.023,.005,.001)
    const finish=choose?0:ease(q,.58,.86)*(1-ease(q,.93,1))
    const write=choose?0:press*(1-finish)
    nib.position.set(mix(.104,tip.x,write),mix(.993,tip.y,write),mix(.243,tip.z,write))
    nib.position.lerp(mark,finish)
    const grip=marker('grip',nib,0,.118+.019*press,0)
    left.pose(-.374,.965,.245,.476,.083,1.04,edgeL)
    right.pose(grip.x,grip.y,grip.z,-.303,.438,1.02,edgeR)
    return arr
  }
  return {root,tick}
}
function dispatch(parent){
  const root=group(parent)
  const parcel=group(root)
  const bags=[envelope(parcel),envelope(parcel)]
  const people=[theatreGuide(),actor('guest0','street')]
  for(const [i,a] of people.entries()){
    at(root,a.root,(i-.5)*.912,0,-.959)
    a.root.rotation.y=(.5-i)*.393
  }
  const desk=[-.456,.456].map((x,i)=>{
    const sign=panel(root,x,1.065,-.474,.612,.167,i?navy:'#2e6361')
    sign.write(i?'손님':'분실물 담당')
    return sign
  })
  function tick(f){
    const q=ok(f),two=f.card.id==='flags'
    const t=f.reduced?.4:f.t
    const picked=f.hover==='staff'
    const staff=f.card.staff??0,side=staff*2-1
    parcel.position.set(side*.386*q,.98+q*.277+sin(q*pi)*.159,.13-q*.695)
    for(const [i,a] of people.entries()){
      const location=i===0?staff:1-staff
      a.root.position.x=desk[i].root.position.x=(location-.5)*.912
      a.root.rotation.y=(.5-location)*.393
      const receive=ease(q,.19,.95),spread=two?.246:.145
      const wrong=i&&f.hit&&!f.hit.ok&&!f.reduced
      a.animate(t+i,{smile:i?.31+.21*q:.58+.4*receive,nod:i?0:q,carry:i?0:.64+.36*q,
        yaw:i?-.14+.07*sin(t*2)+(wrong?.152*sin(f.hit.p*6.28):0):.037+.043*sin(t),
        talk:i?0:receive*.52,pitch:i?.083:.043+.112*sin(q*pi)+(picked?.042:0),
        left:i?undefined:[-spread,1.067+.155*receive,.289+.074*receive],
        right:i?undefined:[spread,1.067+.155*receive,.289+.074*receive]})
      const o=bags[i]
      o.root.visible=!i||two
      o.root.position.set((i-.5)*(two?.42-.129*q:0),0,0)
      o.root.rotation.set(-1.166+q*.82,-side*.135*q,.083*(i-.5))
      o.root.scale.setScalar((two?1:1.183)-.28*q)
      o.label.write(two?'F열 '+(7+i*2)+'번':f.card.tag+' · '+f.card.show.slot+'회')
    }
    lens(f,[0,1.289,-.299],1.873,1.317,.21)
    if(dragTo(f,parcel,.09)){
      // 와이드·세로 모두 담당자 팻말이 봉투 위에 남도록, 잡은 끝이 손가락을 따라간다.
      const carry=f.dragSource?1:1-ease(f.hit?.elapsed??.2,0,.12)
      parcel.position.y-=carry*Math.min(.318,Math.max(0,parcel.position.y-.997))
      for(const o of bags)o.root.rotation.x=mix(o.root.rotation.x,-.913,carry)
    }
    return [spot('bags',two?0:-.268,1.016,.182),...f.actions.map(a=>marker(a.id,desk[a.id==='staff'?0:1].root,0,.127,.011))]
  }
  return {root,tick}
}
export function auditorium(scene){
  const root=group(scene),area=group(root)
  bench(area)
  const radio=communicator(root),aisle=cleanup(root),notes=logbook(area),handoff=dispatch(area)
  const signal=usherSignal(root),check=recheck(root)
  const patron=actor('guest3','street')
  at(root,patron.root,0,0,0)
  return {root,tick(f,room){
    const viewName=f.step.view
    const active=['radio','announce','notify'].includes(viewName)?radio:
      ['slot','confirm','record','claim'].includes(viewName)?notes:viewName==='return'?handoff:
      viewName==='signal'?signal:viewName==='reopen'?check:aisle
    const last=viewName==='last'
    area.visible=active===handoff||active===notes||viewName==='notify'
    for(const part of [radio,aisle,notes,handoff,signal,check])part.root.visible=active===part&&!last
    patron.root.visible=last||active===signal||active===radio&&!area.visible
    if(patron.root.visible){
      const wait=f.card.id==='delay'
      if(last||active===signal)patron.root.position.set(active===signal&&f.aspect>=1.12?-.69:0,.018,0)
      else patron.root.position.set(-.69,.171,-1.14)
      patron.root.rotation.y=last||active===signal?0:.422
      patron.animate(f.reduced?.8:f.t,{sit:true,smile:.21,pitch:-.163,point:last?.23:0,wave:!wait?.753:0})
    }
    if(last){
      view(f.camera,f.aspect,[.139,1.539,-1.915],[0,1.913,4.821],42,3.58,0)
      return [spot('screen',0,1.38,4.816)]
    }
    return active.tick(f,room)
  }}
}
