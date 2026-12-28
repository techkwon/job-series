import {Vector3} from './vendor/three.module.js'
import {group,box,ease,mix,words} from './kit.js'
import {lens} from './stage7-world.js'
import {batch} from './batch.js'
import {ink,night,cream,brass,mint,ruby,soft,unlit,orb,rod,ring,panel,surface,workHand} from './stage7-craft.js'

// 입장 안내대의 세 레버는 같은 손님을 기다리게 하거나 다른 줄로 보내거나 검표한다.
// 표의 관·회차와 입장판의 현재 안내는 서로 다른 출처다.
export function laneBoard(parent,guest){
  const root=group(parent)
  const desk=group(root,0,1.131,.174)
  const body=group(desk)
  soft(body,night,0,-.027,-.092,.963,.61,.154,.044)
  soft(body,'#a67249',0,0,-.034,.978,.658,.067,.033)
  soft(body,'#2e3b51',0,0,-.004,.951,.632,.037,.017)
  for(const s of [-1,1]){
    for(const y of [-.286,.286]){
      rod(body,brass,.445*s,y,.016,.013,.017,.013,12).rotation.x=Math.PI/2
      box(body,ink,.445*s,y,.025,.013,.002,.002).rotation.z=.3*s
    }
    for(let j=0;j<6;j++)box(body,night,.43*s,.074+j*.027,.012,.022,.008,.008)
  }
  const post=group(root,0,1.106,.061)
  soft(post,night,0,-.136,0,.811,.112,.41,.044)
  soft(post,'#714332',0,-.196,.019,.842,.028,.448,.011)
  batch(post)
  const screens=[-1,1].map(s=>{
    const frame=group(body,s*.202,.176,.029)
    const paper=s===-1
    frame.rotation.z=paper?.028:0
    soft(frame,night,0,0,-.006,.395,.234,.027,.013)
    soft(frame,paper?'#fcddaa':'#346d73',0,0,.005,.382,.216,.014,.006)
    if(paper){
      for(let k=-5;k<=5;k++)box(frame,'#917654',k*.032,-.094,.014,.016,.004,.001)
      for(const u of [-1,1])soft(frame,brass,u*.146,.101,.018,.049,.043,.011)
    }else for(const u of [-1,1])orb(frame,unlit(mint),u*.155,.053,.019,.009)
    const text=surface(desk,s*.202,.176,.045,.36,.188,(ctx,w,h,v)=>{
      const color=paper?'#482a29':cream
      words(ctx,paper?'손님 표':'입장 중',w*.5,h*.221,h*.282,paper?'#8c302b':mint,w*.63)
      words(ctx,v,w*.5,h*.657,h*.446,color,w*.974)
    },506,264)
    text.o.rotation.z=frame.rotation.z
    return text
  })
  const keys=[-1,0,1].map(s=>{
    const x=.286*s
    const label=panel(desk,x,-.004,.052,.258,.093,night,.964)
    soft(body,ink,x,-.175,.025,.241,.211,.021,.009)
    soft(body,'#11182d',x,-.169,.037,.051,.166,.017,.008)
    for(const sign of [-1,1]){
      for(let i=0;i<5;i++)box(body,i===4?brass:'#627492',x+.071*sign,-.22+i*.026,.037,i===4?.04:.021,.006,.006)
      box(body,'#e3d2a3',x+.015*sign,-.084,.05,.038,.008,.008).rotation.z=-sign*.59
    }
    const grip=group(desk,x,-.218,.07)
    soft(grip,'#42253a',0,-.01,.01,.156,.067,.056,.021)
    soft(grip,'#ae5840',0,0,.017,.158,.068,.059,.022)
    const brassFace=soft(grip,brass,0,0,.046,.143,.046,.009,.004)
    for(let i=-2;i<=2;i++)box(grip,'#99572f',i*.021,0,.052,.004,.026,.003)
    const led=orb(desk,unlit('#879599'),x+.086,-.088,.049,.008)
    ring(body,night,x+.086,-.088,.043,.011,.003)
    return {x,s,grip,brassFace,led,label}
  })
  batch(body)
  const hand=workHand(desk,'rail'),contact=new Vector3(),badge=new Vector3()
  const elbow=[.494,-.752,.599]
  function tick(f){
    const {aspect,actions,step,hit,card}=f
    const tight=aspect<1.26,short=f.height<230,square=tight&&aspect>.77
    const t=f.reduced?.17:f.t
    const pressed=hit?.id||f.held
    const chosen=actions.findIndex(a=>a.id===pressed)
    const success=!!hit?.ok
    const lift=hit?1-ease(hit.p,.47,.98):Math.min(1,f.meter)
    // 가로에서는 상판을 세우고 눈높이를 낮춰 판을 바라보는 손님의 얼굴까지 담는다.
    desk.rotation.x=tight?-.609:-.238
    root.position.y=tight?0:.101
    post.position.set(0,1.106-root.position.y,tight?.061:-.099)
    guest.root.visible=true
    guest.root.position.set(tight?.035:-1.025,0,tight?-.857:-1.148)
    guest.root.rotation.y=tight?-.092:.458
    const glance=chosen<0?Math.sin(2.64*t)*.69:chosen-1
    guest.animate(t,{yaw:glance*.142,pitch:.175+.025*Math.sin(t*1.7),nod:success?.696:0,smile:success?.812:hit?.08:.26,
      gazeY:success?.17:-.55,gaze:glance*.434,surprise:hit&&!success?.521:0,
      left:[-.239,1.071+.097*lift,.288],right:[.083+.044*lift,1.227+.041*lift,.189]})
    const ticket=card.show,now=step.queue
    screens[0].write(ticket.room+'관 '+ticket.slot+'회')
    screens[1].write(now.room+'관 '+now.slot+'회')
    if(tight)lens(f,[0,1.337,.133],square?1.088:1.035,square?1.154:1.055,square?.365:.435,-.014)
    else lens(f,[-.139,1.266,.15],1.307,short?.866:.832,.079,-.031)
    const pins=[]
    for(const [i,key] of keys.entries()){
      const active=i===chosen
      const p=active?lift:0
      const tone=active&&hit?success?mint:ruby:f.hover===actions[i].id?'#ffe9a7':brass
      key.label.write(actions[i].label)
      key.grip.position.y=-.222+.106*p
      key.grip.rotation.x=.097-.243*p
      key.led.material=unlit(active&&hit?tone:p>.75?mint:'#899aac')
      key.brassFace.material=unlit(tone)
      const center=desk.localToWorld(contact.copy(key.grip.position))
      const pin=desk.localToWorld(badge.set(key.x+.092,-.249,.094))
      pins.push({id:actions[i].id,x:pin.x,y:pin.y,z:pin.z,center:center.toArray(),radius:.137})
    }
    const use=keys[chosen]
    const factor=use?(hit?1-ease(hit.p,.45,1):ease(f.meter,0,.12)):0
    if(use&&factor>0){
      hand.pose(mix(.365,use.x,factor),mix(-.322,use.grip.position.y,factor),.137,.18,.055,.976,elbow)
    }else hand.base.visible=false
    return pins
  }
  return {root,tick}
}
