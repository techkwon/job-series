import {group,box,dragTo,ease,mix,words} from './kit.js'
import {batch} from './batch.js'
import {stampGrip} from './stage9-stationery.js'
import {PI,sin,ink,iron,milk,gold,ice,soft,disk,lit,sign,live,shade,spot} from './stage9-craft.js'

// 새로 공지할 시각과 정정 문자를 보낸 곳이 함께 맞아야 교대 기록이 된다.
export function recordBoard(parent){
  // 한 손에 들어오는 근무표. 어느 부스가 정정을 요청했는지나 시각은 적혀 있지 않다.
  const rota=group(parent,-.294,1.044,.05)
  rota.rotation.z=.061
  soft(rota,'#392a42',.012,-.019,-.018,1.194,.538,.042,.014)
  soft(rota,'#ecbe8a',0,-.014,.008,1.162,.541,.019,.007)
  soft(rota,'#ffefd0',0,.004,.027,1.159,.537,.018,.007)
  for(const side of [-1,1]){
    const y=side*.102,tone=side>0?'#166859':'#973953'
    soft(rota,lit(tone),-.278,y,.041,.475,.176,.008,.004)
    sign(rota,side>0?'안내대':'대기실',-.278,y,.048,.382,.129,milk)
    sign(rota,side>0?'관객':'출연팀',.286,y,.044,.364,.13,ink)
    box(rota,'#ac8168',.026,y,.046,.053,.009,.004)
    for(const k of [-1,1])box(rota,'#ac8168',.042,y+k*.013,.046,.037,.009,.006).rotation.z=-k*.71
  }
  soft(rota,iron,0,.254,.062,.332,.075,.029,.008)
  box(rota,gold,0,.25,.081,.193,.024,.007)
  batch(rota)
  const fixed=group(parent)
  soft(fixed,'#443651',0,0,.044,2.033,1.243,.038,.021)
  soft(fixed,'#ad8259',0,.014,.066,1.986,1.168,.026,.012)
  for(let i=-9;i<=9;i++)box(fixed,'#644469',i*.1,.589,.085,.062,.009,.006)
  soft(fixed,ink,0,.426,.096,1.934,.262,.042,.018)
  soft(fixed,lit('#285552'),-.665,.43,.121,.556,.218,.013,.006)
  const original=live(parent,-.665,.43,.132,.512,.202,490,202)
  const quote=live(parent,.292,.431,.123,1.246,.188,853,147)
  const forms=[-1,0,1].map((side,index)=>{
    const x=.641*side
    const paper=group(fixed,x,.016,.112)
    soft(paper,'#735145',.014,-.026,-.015,.603,.509,.02,.01)
    soft(paper,'#e3cdb3',0,-.012,0,.596,.49,.017,.008)
    soft(paper,'#ffefd0',-.004,0,.012,.595,.493,.019,.009)
    for(const s of [-1,1])disk(paper,'#ba916f',s*.247,.218,.024,.012,.005,11)
    soft(paper,'#695361',0,.243,.027,.161,.041,.021,.01)
    soft(paper,gold,0,.236,.039,.133,.022,.014,.005)
    box(paper,'#b29782',0,-.067,.024,.485,.006,.004)
    for(let k=0;k<4;k++)box(paper,'#bc9d84',-.179+k*.072,-.156,.024,.038,.007,.003)
    const text=live(parent,x,.085,.141,.519,.269,512,284)
    const inked=group(parent,x+.169,-.13,.148)
    inked.rotation.z=-.113-.132*side
    disk(inked,lit('#146454'),0,0,0,.077,.004,34)
    disk(inked,milk,0,0,.003,.063,.004,34)
    sign(inked,'확인',0,0,.006,.12,.076,'#146454')
    const strip=soft(parent,ink,x,-.21,.142,.568,.022,.012)
    return {index,x,text,inked,strip}
  })
  soft(fixed,iron,0,-.438,.096,1.934,.253,.029)
  soft(fixed,'#241933',0,-.43,.125,.536,.228,.028,.012)
  for(const side of [-1,1]){
    const x=side*.663
    for(let i=0;i<3;i++)box(fixed,'#997e94',x+side*i*.084,-.434,.128,.042,.042,.019).rotation.z=PI*.25
  }
  sign(fixed,'정정',-.481,-.437,.123,.208,.119,milk)
  sign(fixed,'도장',.481,-.437,.123,.209,.119,milk)
  const stamp=group(parent)
  soft(stamp,'#471e2c',0,.002,0,.308,.156,.06,.022)
  soft(stamp,'#923338',0,.002,.037,.298,.151,.04,.017)
  soft(stamp,lit('#c3463a'),0,.001,.062,.245,.134,.028,.012)
  sign(stamp,'확 인',0,0,.079,.23,.103,milk)
  for(const s of [-1,1])box(stamp,'#ef9457',s*.12,.001,.08,.01,.077,.005)
  const contact=shade(parent,0,-.436,.146,.401,.218,.57)
  contact.rotation.x=0
  batch(fixed);batch(stamp)
  const hand=stampGrip(stamp)
  // 오답일 때 기록지에서 놓친 항목을 알려 준다. 맞는 칸이나 정답 시각은 보여 주지 않는다.
  const reminder=live(parent,0,-.139,.151,.34,.094,442,123)
  let missed=null,until=0
  return f=>{
    const {step,actions,hit}=f
    // 좁은 책상은 위쪽, 가로로 넓을 때는 출입증 위에 담당표를 얹는다.
    const side=f.aspect>=1.55
    if(side)rota.position.set(1.536,.023,.116)
    else rota.position.set(-.294,1.044,.05)
    rota.rotation.z=side?-.043:.061
    rota.scale.setScalar(side?.761:1)
    original.draw(step.prior,(ctx,w)=>{
      words(ctx,'연기 전',w*.5,46,68,ice,w*.94)
      words(ctx,step.prior+' +20분',w*.5,140,80,milk,w*.96)
    })
    quote.put('“'+step.screen+'”',milk)
    if(hit&&!hit.ok){
      const chosen=actions.findIndex(a=>a.id===hit.id)
      if(chosen>=0){
        const opt=actions[chosen],target=actions.find(a=>!a.bad)
        missed={step,x:forms[chosen].x,reason:opt.site!==target.site?'구역 확인':'시각 확인'}
        until=f.t+3.8
      }
    }else if(hit?.ok||missed?.step!==step||f.t>until)missed=null
    reminder.face.visible=!!missed&&!f.dragSource&&f.width>=720&&f.height>=340
    if(reminder.face.visible){
      reminder.face.position.x=missed.x+.045
      reminder.draw(missed.reason,(ctx,w,h)=>{
        ctx.fillStyle='#8d302b';ctx.fillRect(0,0,w,h)
        words(ctx,missed.reason,w*.5,h*.51,87,milk,w*.88)
      })
    }
    const points=[]
    let to=0,angle=0
    for(const {index,x,text,inked,strip} of forms){
      const option=actions[index],pressed=hit?.id===option.id
      if(pressed){to=inked.position.x;angle=inked.rotation.z}
      text.draw(option.label,(ctx,w)=>{
        words(ctx,option.site,w*.5,61,104,'#664330',w*.95)
        words(ctx,option.time,w*.5,207,146,ink,w*.95)
      })
      inked.visible=pressed&&hit.ok&&hit.p>=.43
      strip.material=lit(pressed?(hit.ok?'#218358':'#b63441'):f.hover===option.id?gold:'#b59574')
      const center=spot(parent,option.id,x,.026,.141)
      points.push({...spot(parent,option.id,x-.187,-.144,.153),center:[center.x,center.y,center.z],radius:.174})
    }
    const p=hit?ease(hit.p,0,.43)*(1-ease(hit.p,.64,1)):0
    const arc=sin(PI*p)
    stamp.position.set(mix(0,to,p),mix(-.43,-.13,p)+.034*arc,.185+.12*arc-.011*p)
    stamp.rotation.z=angle*p
    stamp.scale.setScalar(1-.15*p)
    const dragging=dragTo(f,stamp,.069)
    hand.visible=dragging||!!hit||f.held==='seal'
    if(dragging){
      // 놓을 구역은 포인터로 정한다. 모형만 빈 날인 자리로 옮겨 시각이 가려지지 않게 한다.
      const at=stamp.position
      const index=Math.max(0,Math.min(2,Math.round(at.x/.641)+1))
      const near=forms[index]
      const align=ease(at.y,-.293,-.132)*(1-ease(at.y,.239,.462))*(1-ease(Math.abs(near.x-at.x),.203,.324))
      at.x=mix(at.x,near.inked.position.x,align)
      at.y=mix(at.y,-.15,align)
      at.z=mix(at.z,.208,align)
      stamp.rotation.z=mix(stamp.rotation.z,near.inked.rotation.z,align)
      stamp.scale.setScalar(mix(stamp.scale.x,.84,align))
    }
    contact.position.x=stamp.position.x
    contact.position.y=stamp.position.y-.014
    contact.material.opacity=.57*(1-.75*arc)*(f.dragSource?.25:1)
    const c=spot(parent,'seal',0,-.434,.179)
    const sealX=f.height<235?-.238:f.width<430?-.28:-.197
    points.push({...spot(parent,'seal',sealX,f.height<235?-.482:-.434,.185),center:[c.x,c.y,c.z],radius:.135})
    return points
  }
}
