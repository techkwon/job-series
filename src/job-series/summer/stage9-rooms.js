import {group,box,view,ease,dragTo} from './kit.js'
import {actor} from './actors.js'
import {batch} from './batch.js'
import {sin,cos,ink,iron,milk,gold,ice,rose,lit,soft,rod,ball,emblem,live,shade,halo,prop,spot,disk} from './stage9-craft.js'

// 대기실 곁에서 접수한 회신표를 두 서류함 중 한 곳으로 직접 옮긴다.
function responseDesk(room){
  const base=group(room),fixed=group(base)
  soft(fixed,'#543745',0,.554,.671,1.558,.722,.211,.04)
  soft(fixed,'#8e5953',0,.932,.669,1.595,.069,.257,.028)
  for(const s of [-1,1]){
    box(fixed,'#e3bb77',s*.747,.682,.78,.021,.446,.013)
    disk(fixed,gold,s*.744,.858,.793,.021,.013)
  }
  const bins=[-1,1].map(s=>{
    const x=s*.354
    soft(fixed,iron,x,.676,.805,.654,.331,.118,.037)
    soft(fixed,'#191b32',x,.774,.869,.555,.048,.029,.012)
    const btn=soft(base,lit('#574783'),x,.638,.865,.61,.175,.043,.017)
    const label=live(base,x,.639,.892,.543,.135,490,126)
    return {s,x,btn,label}
  })
  const paper=group(base),stock=group(paper)
  soft(stock,iron,0,0,0,.894,.31,.029,.013)
  soft(stock,milk,0,.001,.018,.869,.284,.015,.006)
  box(stock,'#e79569',-.378,0,.027,.04,.283,.005)
  for(let i=0;i<7;i++)box(stock,'#ac8271',.404-.049*i,-.106,.028,.016,.017,.003)
  soft(stock,'#aa7142',0,.15,.034,.185,.055,.034,.013)
  soft(stock,lit(gold),0,.142,.047,.169,.031,.015,.007)
  const origin=live(paper,.015,.082,.034,.612,.081,586,86)
  const team=live(paper,.012,-.033,.033,.657,.131,607,119)
  batch(fixed);batch(stock)
  return (f,show,x)=>{
    base.visible=show
    if(!show)return []
    const {actions,step,hit}=f
    base.position.x=x
    origin.put(step.banner,'#7d422c')
    team.put(step.screen)
    const got=hit?.ok?ease(hit.p,0,.78):0
    const delta=hit&&!hit.ok?.037*sin(19.6*hit.p):0
    const lane=hit?.id===actions[0].id?-1:1
    const lift=sin(Math.PI*got)
    paper.position.set(.354*lane*got+delta,1.072-.289*got+.107*lift,.831+.164*lift+.089*got)
    paper.rotation.set(-.045-1.365*got,.046*lift,-.047*(1-got))
    paper.scale.setScalar(1-.55*got)
    const reply=spot(base,step.source.id,-.385,f.height<240?1.204:1.09,.875)
    dragTo(f,paper,.099)
    reply.center=[x,1.07,.88]
    reply.radius=.275
    const markers=[reply]
    for(const [i,b] of bins.entries()){
      const a=actions[i],picked=hit?.id===a.id
      b.btn.material=lit(picked?(hit.ok?'#186253':'#a43d40'):f.hover===a.id?'#86551b':'#574783')
      b.label.put(a.label,milk)
      markers.push({...spot(base,a.id,b.x+.236*b.s,.795,.904),center:[x+b.x,.635,.902],radius:.188})
    }
    return markers
  }
}

// 원래 수첩의 두 번째 단계는 양쪽 명패로, 새 수첩은 가까이 다가가 회신표로 확인한다.
export function dressingRooms(parent){
  const room=group(parent),fixed=group(room)
  box(fixed,'#352e52',0,1.67,-1.74,14,7,.12)
  box(fixed,'#423955',0,-.051,-.41,14,.098,8)
  for(let i=-4;i<=4;i++)box(fixed,'#615269',i*.847,.001,.4,.009,.003,5.94)
  for(let k=0;k<2;k++){
    const y=.211+k*2.312
    box(fixed,ink,0,y,-1.588,14,.093,.117)
    box(fixed,'#695884',0,y+.038,-1.526,14,.019,.017)
  }
  for(const s of [-1,1]){
    const x=s*2.18
    // 무대 옆의 이동 상자와 무대 동선을 표시한 테이프.
    for(let i=0;i<2;i++){
      const crate=group(fixed,x,.297+i*.591,-.719)
      crate.rotation.y=-s*(.21+i*.273)
      soft(crate,'#28283e',0,0,0,.877,.579,.66,.041)
      for(const h of [-.251,.142,.246])box(crate,'#9e94ad',0,h,.339,.928,.034,.029)
      for(const a of [-1,1])box(crate,'#91889c',a*.418,0,.339,.036,.574,.027)
      soft(crate,'#16152a',0,.019,.339,.265,.117,.044)
      box(crate,s<0?gold:ice,.149,-.144,.349,.274,.062,.026).rotation.z=.047*i
    }
    box(fixed,'#d2ae63',s*1.584,.004,1.398,.038,.007,2.621)
    for(let i=0;i<4;i++)box(fixed,'#f2c175',.176*s,.005,1.078+i*.48,.374,.006,.062).rotation.y=-s*.423
  }
  for(let i=-10;i<=10;i++){
    const x=i*.309
    box(fixed,'#524564',x,2.863,-.737,.273,.531,.046)
    ball(fixed,lit('#ffd99a'),x,2.672,-.682,.041)
  }
  for(const s of [-1,1]){
    box(fixed,'#776290',1.823*s,3.268,-.612,3.127,.052,.063)
    box(fixed,lit(s<0?rose:ice),1.824*s,3.268,-.573,3.121,.013,.019)
  }
  emblem(fixed,lit(gold),0,3.268,-.535,.169)
  const booths=[-1,1].map((s,i)=>{
    const x=.704*s
    const bay=group(room,x,0,0)
    const booth=group(fixed,x,0,0)
    const tint=s<0?'#905278':'#405494'
    soft(booth,ink,0,1.249,-.543,1.404,2.476,.337,.06)
    soft(booth,tint,0,1.199,-.346,1.318,2.24,.097,.056)
    for(let k=-5;k<=5;k++)rod(booth,k%2?tint:s<0?'#804765':'#424a7d',k*.114,1.19,-.284,.073,2.198,10)
    for(const a of [-1,1]){
      const j=a*.605
      soft(booth,ink,j,1.143,-.063,.138,2.166,.281,.026)
      box(booth,'#b7875c',j,1.136,.084,.073,2.102,.023)
      for(let k=0;k<8;k++)ball(booth,lit('#ffe4ac'),j,.328+.238*k,.104,.035)
    }
    soft(booth,'#302645',0,2.08,.026,1.342,.414,.239,.034)
    const drapes=[-1,1].map(side=>{
      const pleats=group(bay,side*.519,1.135,.111)
      for(let k=0;k<4;k++)rod(pleats,k%2?'#5b3866':'#814c77',side*(.004-.041*k),0,0,.045,1.954,10)
      soft(pleats,'#e9b570',-side*.05,-.18,.019,.174,.073,.075,.03)
      return batch(pleats)
    })
    const top=soft(bay,iron,0,2.078,.154,1.192,.323,.052,.023)
    const label=live(bay,0,2.086,.19,.773,.258,468,176)
    const panel=soft(bay,ink,0,.711,.421,1.148,.316,.111,.036)
    const title=live(bay,0,.718,.487,1.031,.226,614,126)
    for(const a of [-1,1])box(booth,iron,.479*a,.386,.397,.034,.765,.044)
    const led=soft(bay,lit(gold),0,.537,.457,.737,.034,.032,.011)
    const light=halo(bay,ice,0,.542,.488,.606,.55)
    const sign=emblem(bay,lit(gold),-s*.423,2.084,.191,.081)
    const artist=actor(s<0?'guest1':'guest0')
    bay.add(artist.root)
    const item=prop(s<0?artist.handR:artist.handL,s<0?'ring':'egg')
    batch(item)
    item.position.set(0,s<0?.129:.084,.032)
    item.scale.setScalar(.852)
    shade(bay,0,.006,0,.862,.58)
    return {x,s,i,drapes,top,label,panel,title,led,light,sign,artist,item}
  })
  const showDesk=responseDesk(room)
  batch(fixed)
  return f=>{
    const {card,step,actions,t}=f,first=step.kind==='room'
    const entering=f.reduced?1:ease(f.age,0,.29)
    const bob=f.reduced?0:.027*sin(t*1.254)
    const compare=!first&&!!card.roomNames
    const center=booths[card.steps[0].actions.findIndex(a=>a.label===card.room)].x
    if(compare)view(f.camera,f.aspect,[center+bob,1.37,3.27+.142*(1-entering)],[center,1.213,.477],40.5,2.016,-.023)
    else view(f.camera,f.aspect,[.094*(1-entering)+bob,1.391,4.419],[0,first?1.227:1.16,0],first?34.1:33.2,3.116,-.018)
    const points=showDesk(f,compare,center)
    for(const {x,s,i,drapes,top,label,panel,title,led,light,sign,artist,item} of booths){
      const action=actions[i],picked=!compare&&f.hit?.id===action.id,ok=picked&&f.hit.ok
      const calling=ok?ease(f.hit.p,0,.78):0
      const roomNo=card.steps[0].actions[i].label
      const liveCall=!first&&roomNo===card.room
      const attention=liveCall||ok||(!compare&&f.hover===action.id)
      const color=ok?'#256852':picked?'#87364c':first?'#413564':'#29223f'
      top.material=lit(first?color:liveCall?'#1a675b':'#51446a')
      panel.material=lit(first?'#302947':color)
      label.put(roomNo,first?milk:liveCall?ice:milk)
      panel.visible=title.face.visible=led.visible=!compare
      title.put(card.roomNames?.[i]??card.steps[1].actions[i].label,first?'#fee6af':milk)
      led.material=lit(picked&&!ok?rose:attention?ice:gold)
      light.visible=attention&&!compare
      light.material.opacity=.42+.12*sin(5*t)
      sign.rotation.z=.093*sin(t*1.66+i)+calling*.57
      sign.material=lit(attention?ice:gold)
      const answer=liveCall?.617+.069*sin(4*t)+.29*calling:calling
      const opened=liveCall?1:calling
      for(const drape of drapes)drape.scale.x=1.169-.95*opened
      artist.root.position.set(0,.016,-.038+.162*opened+.076*calling)
      artist.root.rotation.y=-s*(.116+.049*answer)
      const reach=[-s*.226,1.023+.188*answer,.298]
      artist.animate(t+.588*i,{smile:.516+.34*answer,talk:.45*answer,nod:.27*answer,
        left:s>0?reach:null,right:s<0?reach:null,wave:attention?.724:0})
      item.rotation.z=.173*cos(3.21*t+i)+answer*.222*s
      item.rotation.x=.058+.125*sin(3*t)
      if(!compare)points.push({id:action.id,x:x+.435*s,y:first?2.078:.911,z:first?.221:.495,
        center:[x,first?2.071:.719,first?.196:.481],radius:.267})
    }
    return points
  }
}
