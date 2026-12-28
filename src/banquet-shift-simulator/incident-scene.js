import * as T from './vendor/three.module.js'
import {makeHall} from './hall.js'
import {makeColleague,makeUsher,makeElder} from './cast.js'
import {makeGuest} from './barista.js'
import {prop} from './props.js'
import {sculpt} from './minjae.js'
import {at,box,plane,group,decal,words,view,ease,mix} from './kit.js'

const {PI,cos,sin}=Math,tau=PI*2
const navy='#22374d',teal='#21645a',rose='#8b3a52',gold='#dca55b',cream='#fff3d6',oak='#87523e'
const vec=(...p)=>new T.Vector3(...p)
const arc=(a,b,f,h=0)=>[mix(a[0],b[0],f),mix(a[1],b[1],f)+sin(PI*f)*h,mix(a[2],b[2],f)]
const spot=(id,[x,y,z])=>({id,x,y,z})
const foodProps=['bowl','used','glass','spoon','tissue','caution']
const tableHeight=.795

function plaque(parent,text,x,y,z,w,h,ink=teal){
  const face=decal((g,W,H)=>{
    g.beginPath();g.roundRect(4,4,W-8,H-8,H*.12)
    g.fillStyle=ink;g.fill();g.lineWidth=6;g.strokeStyle='#ffdb93';g.stroke()
    words(g,text,W*.5,H*.515,H*.59,cream,W*.91)
  },480,Math.round(480*h/w))
  face.map.minFilter=T.LinearFilter
  return plane(parent,face,x,y,z,w,h)
}
function bouquet(){
  return sculpt('한 송이씩 꽂은 장미와 들꽃',({oval,sweep,shell})=>{
    shell(j=>[gold,teal,teal,gold,gold][j],
      [[0,.09,.09],[.029,.084,.084],[.161,.059,.059],[.166,.068,.068],[.18,.065,.065]],16)
    for(let i=0;i<13;i++){
      const a=i*2.4,r=.051+.096*i/13,x=r*sin(a),z=r*cos(a),y=.38-i*.01
      sweep('#236f54',[[0,.13,0],[x*.48,.214,z*.53],[x,y,z]],.005,.005,[0,0,1],false,4,4)
      oval(i%2?'#377b63':'#7f9e57',x*1.19,y-.05,z*1.14,.038,.089,.028,-sin(a)*1.2,7,4)
      for(let n=0;n<5;n++){
        const b=tau*n/5
        oval(['#f08169','#fff2ce','#ffb994'][i%3],x+.026*cos(b),y+.028*sin(b),z,.025,.023,.029,b,7,4)
      }
      oval('#f0b350',x,y,z+.026,.017,.015,.013,0,7,4)
    }
  })
}

function counter(width,height,ink){
  const o=new T.Group()
  box(o,oak,0,height-.05,0,width,.06,.57)
  box(o,gold,0,height-.018,0,width,.018,.57)
  box(o,cream,0,height-.005,0,width-.02,.01,.55)
  box(o,ink,0,height/2-.038,0,width-.065,height-.094,.495)
  box(o,gold,0,.051,0,width-.041,.029,.518)
  for(const s of [-1,1])box(o,gold,s*(width/2-.067),height*.5,0,.018,height-.144,.516)
  box(o,ink,0,height+.002,0,width-.094,.006,.493)
  return o
}
function lectern(text,ink){
  const o=counter(.934,tableHeight,ink)
  if(text)plaque(o,text,0,.62,.254,.674,.164,ink)
  return o
}
function sourceCart(){
  const o=counter(1.20,.653,navy)
  const rim=at(o,prop('tray'),0,.661,0)
  rim.scale.set(1.12,1,.91)
  for(const s of [-1,1])box(o,gold,s*.544,.668,0,.043,.029,.431)
  return o
}
function dining(){
  const g=new T.Group()
  g.add(sculpt('손님용 원탁과 금실 테두리',({grid,shell})=>{
    grid(90,6,(u,v,j)=>{
      const a=tau*u,r=.481+.024*cos(a*21)*(1-v)
      return [vec(r*sin(a),.064+.714*v,r*cos(a)),j===1?gold:'#ffe0be']
    })
    shell(j=>[cream,gold,cream,cream][j],[[.778,.481,.481],[.789,.474,.474],[.796,.453,.453],[.796,.002,.002]],50)
  }))
  for(const side of [-1,1]){
    at(g,prop('plate'),side*.292,.798,0).scale.setScalar(.87)
    at(g,prop('napkin'),side*.292,.816,0).scale.setScalar(.88)
    at(g,prop('glass'),side*.198,.798,-.245)
  }
  return g
}

function letter(item,a){
  const {label,prop:kind}=item
  const ink=['written','arrow','quantity'].includes(kind)?teal:kind==='ticket'||kind==='seating'?rose:navy
  const o=new T.Group(),slant=group(o)
  slant.rotation.x=-.242
  const width=.561,height=.273
  box(slant,ink,0,.138,0,width,height,.018)
  box(slant,gold,0,.138,.009,width-.008,height-.012,.006)
  const face=decal((g,w,h)=>{
    g.fillStyle='#fff7df';g.fillRect(0,0,w,h)
    g.fillStyle=ink;g.fillRect(0,0,w,63)
    const heading={ticket:'접수 메모',schedule:'교대표',written:'현장 기록',quantity:'배식대',notice:'기다리는 분께',seating:'함께 온 일행',arrow:'안내 부탁',sheet:'주방에 전달'}
    words(g,heading[kind]||'현장 연락',w/2,34,39,cream,w*.88)
    if(kind==='sheet'){
      words(g,a.items[1].label,w/2,111,55,ink,513)
      words(g,a.items[2].label,w/2,181,55,ink,513)
    }else words(g,label,w/2,145,77,ink,558)
    g.fillStyle='#dda357';g.fillRect(28,220,w-56,5)
    for(let j=0;j<11;j++)g.fillRect(51+j*50,251,27,5)
  },624,288)
  face.map.minFilter=T.LinearFilter
  plane(slant,face,0,.14,.014,width-.02,height-.024)
  if(kind==='seating'||kind==='notice')box(o,oak,0,.011,0,.512,.022,.162)
  else box(slant,gold,0,.27,.016,.101,.032,.031)
  return o
}

function physical(kind){
  if(kind==='bowl')return sculpt('연습용 빈 수프 그릇',({shell})=>{
    shell(j=>[oak,gold,cream,'#edd1ad',gold,cream,cream,'#dfc7a6',cream][j],
      [[.002,.072,.072],[.018,.073,.073],[.026,.096,.096],[.089,.133,.133],
        [.102,.136,.136],[.11,.132,.132],[.107,.127,.127],[.042,.087,.087],[.035,.001,.001]],32)
  })
  if(kind==='tissue')return sculpt('얇은 옥색 자수를 놓은 깨끗한 냅킨',({shell,grid,sweep,oval})=>{
    for(let i=0;i<3;i++){
      const y=.012*i
      grid(56,5,(u,v,j)=>{
        const a=tau*u,corner=t=>Math.sign(t)*Math.abs(t)**.24
        const w=.142+.004*sin(PI*v)-.004*i
        return [vec(w*corner(sin(a)),y+.012*v+.0015*cos(4*a),.106*corner(cos(a))),j===0?'#cacabb':'#fffefa']
      })
      shell(cream,[[y,.129,.096],[y+.008,.129,.096],[y+.01,0,0]],18)
    }
    grid(28,14,(u,v)=>{
      const x=(u-.5)*.271,z=(v-.5)*.212
      const y=.037+.006*sin(PI*v)+.003*cos(PI*u)+.005*sin(PI*2*u)
      return [vec(x,y,z),u===2/28||u===26/28?'#77b1a7':'#ffffff']
    })
    sweep('#70ad9f',[[-.116,.04,.105],[-.118,.026,.106],[-.118,0,.106]],.004,.002)
    for(let i=0;i<5;i++)oval('#7eafa0',.069+.015*cos(tau*i/5),.048,.038+.015*sin(tau*i/5),.011,.002,.008,0,8,4)
    oval(gold,.069,.048,.038,.009,.003,.009,0,8,4)
  })
  if(kind==='spoon'){
    const o=new T.Group()
    box(o,teal,0,.009,0,.194,.018,.288)
    for(let i=0;i<2;i++)box(o,oak,-.045+i*.023,.024,.004,.01,.012,.258)
    at(o,prop('spoon'),.036,.021,0)
    return o
  }
  return prop(kind)
}

function emptyRack(){
  const rack=new T.Group()
  box(rack,cream,0,.013,0,.388,.026,.372)
  for(const side of [-1,1])for(let i=0;i<4;i++)box(rack,teal,.146*side,.099,i*.084-.128,.019,.18,.017)
  return rack
}

function puddle(){
  return sculpt('통로에 쏟아진 음식',({grid,oval})=>{
    grid(58,1,(u,v)=>{
      const a=tau*u,r=v*(.287+.032*sin(a*5)+.026*cos(a*7))
      return [vec(r*sin(a),.011,.619*r*cos(a)),'#c6743e']
    })
    for(let j=0;j<14;j++){
      const r=.07+j*.017,a=j*2.4
      oval(j%3===0?'#658544':'#ffab4e',r*sin(a),.014,r*.67*cos(a),.021,.009,.016,0,7,4)
    }
  })
}
function fruit(half){
  const o=prop('plate')
  o.add(sculpt('마감 직전 남은 과일',({oval})=>{
    for(let j=0;j<(half?5:11);j++){
      const a=j*2.4,r=.025+.008*j
      oval(j%2?'#ed7651':'#98b256',r*cos(a),.061-.0026*j,r*sin(a),.032,.034,.031,0,10,7)
    }
  }))
  return o
}

function ledger(){
  const o=new T.Group()
  box(o,oak,0,.295,-.148,.678,.584,.048)
  const form=decal((g,w,h)=>{
    g.fillStyle=cream;g.fillRect(0,0,w,h);g.fillStyle=teal;g.fillRect(0,0,w,114)
    words(g,'교대표',w/2,60,72,cream)
    for(const [i,text] of ['회차 준비','점심 휴게','다음 회차'].entries()){
      const y=180+i*103
      g.fillStyle=i===1?'#ffe1b5':'#ffedcb';g.fillRect(25,y-43,w-50,85)
      words(g,text,w/2,y,52,i===1?rose:navy)
    }
  },600,476)
  plane(o,form,0,.294,-.122,.626,.524)
  box(o,gold,0,.586,-.134,.157,.04,.052)
  return o
}

function queue(){
  return sculpt('입구 순번을 기다리는 줄',({shell,sweep})=>{
    for(const side of [-1,1]){
      const x=side*.366
      shell(j=>[navy,gold,oak,gold,gold,cream,gold][j],[
        [.008,.124,.124,0,x],[.034,.119,.119,0,x],[.065,.044,.044,0,x],
        [.131,.025,.025,0,x],[.745,.028,.028,0,x],[.799,.065,.065,0,x],[.857,.002,.002,0,x]],16)
    }
    sweep(rose,[[-.367,.733,0],[0,.595,.041],[.367,.733,0]],.037,.037,[0,0,1],false,16,8)
  })
}

// 서윤이 바라보는 쪽에 맞춰 확인을 요청한 손님과 동료가 각각 반응한다.
function cast(role){
  if(role==='usher')return makeUsher()
  if(role==='guest'){
    const guest=makeGuest(3)
    guest.root.getObjectByName('body').add(sculpt('손님 재킷의 실크 스카프',({sweep,oval})=>{
      for(const side of [-1,1])sweep('#be766e',[[.086*side,.438,.128],[.062*side,.398,.179],[0,.316,.182]],.044,.016,[0,0,1],false,11,8)
      for(const s of [-1,1])oval('#a65459',s*.037,.319,.184,.045,.022,.015,s*.36)
      oval(gold,0,.321,.201,.014,.016,.008)
    }))
    return guest
  }
  if(role==='elder')return makeElder()
  return makeColleague(role)
}
function place(o,p,yaw=0,k=1){
  o.position.fromArray(p);o.rotation.set(0,yaw,0);o.scale.setScalar(k)
  return o
}
function underPointer(camera,drag,source){
  const p=vec(...source).project(camera)
  return p.set(drag.u*2-1,1-drag.v*2,p.z).unproject(camera).toArray()
}
function positions(a){
  const slots=a.targets.map((target,i)=>{
    const pitch=a.targets.length===2?1.268:a.story===1?1.05:a.story===8?1.112:1.008
    const x=(i-(a.targets.length-1)/2)*pitch
    const aisle=a.story===1&&target.id!=='clean'
    return {...target,x,aisle,y:aisle ? .018 : tableHeight,z:aisle?3.518:3.177}
  })
  return slots
}
function dressStain(){
  return sculpt('소매에 튄 소스',({oval})=>{
    for(const [x,y,z,r] of [[0,-.145,.059,.026],[.018,-.169,.054,.013],[-.024,-.121,.056,.013],[.01,-.088,.065,.009]]){
      oval('#e97d34',x,y,z,r,r*1.3,.007,.23,10,6)
    }
  })
}

export function makeIncident(scene){
  const hall=makeHall(scene)
  const assets=new Map(),actors=new Map(),shown=[]
  let stain,released=null
  function show(key,make,p,yaw=0,scale=1){
    if(!assets.has(key))assets.set(key,at(scene,typeof make==='function'?make():prop(make)))
    const o=assets.get(key)
    o.visible=true;shown.push(o)
    return place(o,p,yaw,scale)
  }
  function person(role,x,z,yaw,t,pose){
    if(!actors.has(role)){
      const a=cast(role)
      actors.set(role,a);scene.add(a.root)
      if(role==='guest'){
        stain=dressStain()
        a.root.children.filter(p=>p.name==='forearm')[1].add(stain)
      }
    }
    const actor=actors.get(role)
    actor.root.visible=true;shown.push(actor.root)
    place(actor.root,[x,0,z],yaw)
    actor.animate(t,pose)
  }

  // 앞쪽 이동식 받침대에는 지금 확인하거나 건넬 물건만 꺼낸다.
  const pots=group(scene)
  scene.add(sculpt('식장 위쪽의 작은 줄 조명',({oval,sweep})=>{
    for(let j=0;j<3;j++){
      const points=[]
      for(let i=0;i<=24;i++){
        const x=i*.49-5.88
        const y=5.16+.87*j+.57*cos(x*.88+j*PI)
        const z=-4.17-.35*j
        points.push([x,y,z])
        oval(cream,x,y-.041,z,.065,.077,.065,0,7,5)
        oval(gold,x,y+.018,z,.033,.034,.033,0,6,4)
      }
      sweep(gold,points,.012,.012,[0,0,1],false,54,4)
    }
  },new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})))
  for(const side of [-1,1]){
    const x=side*1.82
    at(pots,counter(.474,.72,teal),x,0,3.144)
    at(pots,bouquet(),x,.729,3.144).scale.setScalar(1.6)
  }
  at(scene,sourceCart(),0,0,4.012)
  return ({t=0,age=0,camera,aspect,g,a,move=null,drag=null,selected='',reduced=false})=>{
    for(const obj of shown)obj.visible=false
    shown.length=0
    const spots=[],sources=[],zones=[]
    if(!move||released?.card!==a||released?.id!==move?.id)released=null
    if(!a||a.id!=='incident')return {spots,sources,zones}
    if(reduced)t=1.35
    const {story}=a,slots=positions(a)
    const done=id=>g.done.some(d=>d.id===id)
    const step=id=>done(id)?1:move?.id===id?(reduced?1:ease(move.f)):0
    const asked=done('request'),reply=step('request')
    const current=a.items.find(item=>!done(item.id))
    const isAisle=story===1,two=slots.length===2
    const focus=slots.find(target=>target.id===a.focus)
    const change=move&&move.id!=='request'?step(move.id):0
    const look=sin(PI*reply)
    hall({t,mode:'incident',period:[3,6].includes(story)?'afternoon':'noon'})
    pots.visible=!isAisle
    const narrow=1-ease(aspect,.49,.88)
    if(isAisle)view(camera,aspect,[0,2.533+.31*narrow,6.638],[0,.944,3.283],35.55,3.908,.071*narrow)
    else view(camera,aspect,[0,1.981+.344*narrow,6.33],[0,1.094,3.17],two?31.4:30.7,two?3.08:3.59,.091*narrow)
    if(!asked)spots.push(spot('request',[story===8?-.399:focus.x,1.206,2.949]))
    const height=kind=>kind==='bowl' ? .055 : kind==='caution' ? .315 : kind==='glass' ? .09 :
      foodProps.includes(kind) ? .031 : .139

    // 입구와 세척대, 회차 전표, 연습 쟁반 등 실제 장소별로 인수 동작을 나눈다.
    for(const loc of slots){
      const {id,x,y,z,role,detail,aisle}=loc
      const boss=role==='lead',visitor=role==='guest'
      const ink=boss||role==='kitchen'?navy:visitor||role==='usher'?rose:teal
      const stage=story===8&&!role
      if(aisle){
        if(id===a.focus){
          show('spill',puddle,[x,.004,3.106])
          show('fallen','used',[x+.193,.008,3.135],-.13,.95)
        }
        const side=x<0?-1:1
        show('aisle'+id,()=>lectern(detail,ink),[x+side*.586,0,2.953],-side*.19,.617)
      }else if(stage){
        show('round'+id,dining,[x,0,z])
        show('tableTag'+detail,()=>{
          const o=new T.Group()
          plaque(o,detail,0,0,0,.595,.147)
          return o
        },[x,.607,z+.501])
      }else{
        const hideLabel=x===0&&current&&(!foodProps.includes(current.prop)||isAisle)||id==='line'&&story===4
        const caption=hideLabel?'':detail
        show('desk'+caption+ink,()=>lectern(caption,ink),[x,0,z])
        if(id==='plan')show('ledger',ledger,[x,y+.006,z])
        if(story===5)show('tray'+id,'tray',[x,y+.005,z],0,.947)
        if(id==='amount')show('fruit'+a.items[1].label,()=>fruit(a.items[1].label.startsWith('과일 반')),[x-.234,y+.008,z-.02],.081,1.203)
        if(story===4&&id==='line')show('line',queue,[x,0,z+.35])
        if(story===9&&id==='chef')show('emptyFood','tray',[x,y+.007,z],0,.853)
        if(story===9&&id==='wash')show('emptyDish',emptyRack,[x+.203,y+.008,z],0,.849)
        if(story===2&&id==='floor')show('supply','stack',[x-.262,y+.008,z],0,.817)
        if(story===7&&id==='guest')show('meal','full',[x-.269,y+.007,z],0,1.03)
      }
      const actorX=story===8&&boss ? .392 : x
      if(asked)spots.push(spot(id,[story===8&&boss ? .206 : x,aisle ? .473 : stage ? 1.027 : 1.191,aisle?z:z-.175]))
      zones.push(spot(id,[x,y+.078,z]))
      if(!role)continue
      zones.push(spot(id,[actorX,1.506,2.667]))
      const active=loc===focus&&story!==8
      const speaking=active&&!reduced?Math.max(look,.37*(1-reply)*(1-ease(age,.58,2.2))):0
      const receiving=move?.target===id&&move?.id!=='request'&&!aisle
      const catchIt=receiving?ease(change,.23,.64)*(1-ease(change,.732,1)):0
      const nod=receiving?sin(PI*change):0
      const tissue=story===7&&visitor
      const hold=tissue?ease(step('tissue'),.38,.77):0
      const lifting=story===4&&visitor
      const hand=side=>{
        let p=[side*.211,.947+.046*speaking,.226]
        if(story===5)p=[side*.292,.925,.302]
        if(active&&side>0)p=arc(p,[.284,1.185,.319],look)
        if(tissue&&side>0)p=[.266,1.254+.076*speaking,.393]
        if(lifting)p=[side*.157,1.024+.068*look,.336]
        if(aisle)p=[side*.39,1.014+.057*look,.197]
        if(hold)p=arc(p,[side*.154,1.079,.341],hold)
        const grip=move?.id==='tissue' ? .154 : move?.id==='usedDish' ? .146 : .218
        return arc(p,[side*grip,1.039,.365],catchIt)
      }
      const yaw=story===8 ? .072 : -(.121*x)*(1-catchIt)*(lifting||tissue?0:1)
      person(role,actorX,2.681,yaw,t+actorX*.51,{
        left:hand(-1),right:hand(1),yaw:-.062*x,pitch:.079+.16*nod+.091*look,
        smile:(story===1||tissue ? .097 : .441)+(current ? 0 : .281)+.087*nod,
        talk:Math.max(speaking,nod*.534)
      })
      if(lifting)show('mealTicket',()=>letter({label:'식사권',prop:'ticket'},a),[x,.927+.068*look,3.019],0,.586)
    }
    if(stain)stain.visible=story===7
    if(story===8){
      person('elder',-.393,2.707,.221,t+.63,{smile:.404+.32*step('party'),talk:look,yaw:.103,pitch:.135*look,
        left:[-.116,.98,.265],right:[.169,1.028+.11*look,.329]})
      show('waitingBag','purse',[-.339,.807,3.129],-.067)
    }

    for(const [i,item] of a.items.slice(1).entries()){
      const delivered=done(item.id),next=move&&a.items[i]?.id===move.id
      if(!delivered&&current!==item&&!next)continue
      const reveal=next&&!delivered?ease(step(move.id),.72,1):1
      if(reveal<.001)continue
      const f=step(item.id),kind=item.prop
      const obj=foodProps.includes(kind)
      const dest=slots.find(target=>target.id===item.to)
      const bowl=kind==='bowl',share=item.id.startsWith('share')
      const extra=kind==='tissue'
      let dx=share?(item.id==='shareOne'?-.176:.176):0
      if(story===7&&!extra)dx=i===1?-.212:.212
      if(story===6&&dest.id==='amount'||story===2&&dest.id==='floor'||story===8&&dest.id==='lead')dx=.161
      if(story===9&&dest.id==='wash')dx=-.117
      const slip=kind==='quantity'||kind==='written'||kind==='schedule'
      const end=extra?[dest.x,1.047,3.025]:
        [dest.x+dx,dest.y+(bowl ? .021 : dest.aisle ? 0 : .012),dest.z+(slip ? .086 : 0)]
      let start=[0,.681,4.012]
      const chosen=(selected===item.id||drag?.id===item.id)&&!done(item.id)
      if(chosen||next)start[1]+=.019+(reduced?0:.006*sin(t*4))
      if(current===item)sources.push(spot(item.id,[0,start[1]+height(kind),start[2]]))
      // 3D 공간 안에 놓았을 때는 받침대로 되돌아가지 않고 손을 뗀 점에서 이어 간다.
      if(released?.id===item.id)start=released.p
      const dragHere=!move&&drag?.id===item.id&&drag.u>=0&&drag.u<=1&&drag.v>=0&&drag.v<=1
      const arrive=dest.role&&!dest.aisle&&!bowl&&story!==8&&dest.id!=='actual'
      const palm=[dest.x,1.032-(obj ? .01 : .106),3.06]
      let p=arrive?(f<.65?arc(start,palm,ease(f,0,.65),.109):arc(palm,end,ease(f,.65,1),.059)):arc(start,end,f,.18)
      if(extra)p=arc(start,end,ease(f,.02,.738),.153)
      if(next&&item.id==='supply'){
        // 동료가 새 식기를 챙겨 주는 동안 서윤은 빈 접시와 분리해 받는다.
        const floor=slots.find(s=>s.id==='floor')
        p=arc([floor.x,1.06,3.051],start,reveal,.123)
      }
      if(dragHere){
        const origin=underPointer(camera,drag,[0,start[1]+height(kind),start[2]])
        p=[origin[0],origin[1]-height(kind),origin[2]]
        released={card:a,id:item.id,p}
      }
      const small=story===7&&!extra||story===6&&dest.id==='amount'||story===9&&dest.id==='wash'||story===2&&dest.id==='floor'||story===8&&dest.id==='lead'
      const k=kind==='caution'?mix(.757,1,f):kind==='glass'?1.37:obj?mix(1.24,1,f):mix(1.034,small ? .673 : .881,f)
      const key=item.id+':'+kind+':'+item.label+(kind==='sheet'?a.items[1].label:'')
      const o=show(key,()=>obj?physical(kind):letter(item,a),p,0,k*(item.id==='supply'?1:reveal))
      o.name='현장 연락 · '+item.id
      if(!obj)o.rotation.x=-.112*(1-f)
      if(kind==='caution')o.rotation.y=dest.x*.119*f
    }
    return {spots,sources,zones:asked?zones:[]}
  }
}
