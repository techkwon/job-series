import * as T from './vendor/three.module.js'
import {group,box,plane,decal,words,view,ease,mix} from './kit.js'
import {extra} from './actor-crowd.js'
import {batch} from './batch.js'
import {rail,rod,food,milk,dark,red,teal,butter,shadow,logo,bunMark,writing,setMeal,mealTicket,printStrip} from './stage10-food.js'

const {PI,sin,cos}=Math
const staff=['minjae','seoyun','jinwoo']
const tick={minjae:.75,seoyun:1.57,jinwoo:2.41,courier:.18,guest:1.24,neighbor:.54,regular:.92}

export function person(a,role,x,z,yaw,t,pose={}){
  const p=a[role]
  p.root.visible=true
  p.root.position.set(x,0,z);p.root.rotation.y=yaw
  p.animate(t+tick[role],pose)
  return p.root
}

function cashbox(g){
  const base=group(g)
  rail(base,dark,0,.051,0,.286,.1,.214,.021)
  rail(base,'#354354',0,.111,0,.297,.041,.209,.023)
  rail(base,'#151322',0,.133,0,.214,.006,.056,.008)
  box(base,teal,.106,.108,.108,.035,.012,.004)
  box(base,'#81ffda',.106,.11,.11,.024,.008,.005)
  logo(base,0,.056,.111,.082,butter)
  return batch(base)
}

function roll(g,ending=false){
  return printStrip(g,0,0,0,.18,.36,(c,w,h)=>{
    c.fillStyle=milk;c.fillRect(0,0,w,h)
    bunMark(c,w/2,104,79,red)
    words(c,ending?'같이 일한 사람들':'노을버거',256,219,48,dark)
    c.fillStyle=dark;c.fillRect(43,277,426,5)
    words(c,ending?'100번  ·  12세트':'21',256,363,ending?48:101,red)
    const lines=ending?['포장　 민재','주방　 한서윤','홀　　 김진우','그리고 마지막 교대']:['11:00　 매장','노을버거','감자튀김 · 자몽차','결제 완료']
    for(let i=0;i<4;i++)words(c,lines[i],256,504+i*88,46,dark,431)
    for(let i=0;i<55;i++)c.fillRect(55+i*7.4,889,2+i%5,63)
    c.clearRect(14,986,484,31)
  })
}

function rainLines(room){
  const count=248,points=new Float32Array(count*6)
  const geometry=new T.BufferGeometry()
  const position=new T.BufferAttribute(points,3)
  geometry.setAttribute('position',position)
  const lines=new T.LineSegments(geometry,new T.LineBasicMaterial({color:0xd7f4ff,transparent:true,opacity:.65}))
  lines.frustumCulled=false;room.add(lines)
  return t=>{
    for(let i=0;i<count;i++){
      const y=3.94-((i*.853+t*(1.5+(i%7)*.192))%4.13)
      const x=4.5*sin(i*38.7)+y*.24,z=-2.25-(i%11)*.24
      position.setXYZ(2*i,x,y,z);position.setXYZ(2*i+1,x+.029,y+.132,z)
    }
    position.needsUpdate=true
  }
}
function rameon(room){
  const g=group(room)
  rod(g,'#feefcc',0,.06,0,.047,.111,.067,28)
  rod(g,red,0,.066,0,.056,.056,.065,28)
  rod(g,milk,0,.12,0,.07,.009,.07,28)
  writing(g,'라면',0,.069,.066,.061,.028)
  for(const s of [-1,1]){
    const chop=rod(g,'#b06b48',0,.13,s*.008,.002,.222)
    chop.rotation.z=1.57
  }
  return g
}

export function cinema(scene,room,actors){
  const props=group(scene)
  const guests=room.seats.map((_,i)=>{
    if(i===8)return null
    const guest=extra(i,{sit:true})
    room.dining.add(guest.root)
    return guest
  })
  const tray=setMeal(props,0,0,0,.94)
  const dinner=setMeal(props,0,0,0,.87,'last')
  const onTray=dinner.getObjectByName('last')
  const note=mealTicket(props,0,0,0)
  const printer=cashbox(props),slip=roll(props),credits=roll(props,true)
  const doggie=food(props,'bag',0,0,0,.84)
  const bowl=rameon(props)
  const pin=group(props)
  rod(pin,'#bf7736',0,.012,0,.002,.161)
  box(pin,'#ffcc53',.047,.071,0,.093,.06,.006)
  writing(pin,'100',.047,.073,.004,.08,.05,dark)
  const shadowMeal=shadow(props,0,0,0,.47,.34)
  const rain=group(props),sprinkle=rainLines(rain)
  const table=group(props)
  rail(table,'#634046',0,.731,0,.96,.077,.643,.065)
  box(table,room.wood,0,.776,0,.904,.017,.612)
  rod(table,'#774137',0,.352,0,.057,.687)
  const poster=group(props)
  const candle=decal((c,w,h)=>{
    c.fillStyle=butter;c.fillRect(0,0,w,h)
    bunMark(c,w*.5,h*.34,w*.232,red)
    words(c,'피클 빼기',w*.5,h*.74,62,dark,w*.9)
  },328,202)
  plane(poster,candle,0,0,0,.129,.078)
  const handFood=food(props,'last',0,0,0,.837)
  const marker=group(props)
  rod(marker,teal,0,.056,0,.008,.123)
  rod(marker,dark,0,-.011,0,.002,.019,.007)
  const circle=new T.Mesh(new T.TorusGeometry(.046,.00198,5,42),new T.MeshBasicMaterial({color:0xf45330}))
  circle.rotation.x=-PI/2;props.add(circle)
  const ringCount=circle.geometry.index.count
  const label=group(props)
  box(label,milk,0,.002,0,.21,.004,.16)
  logo(label,-.056,.005,0,.064).rotation.x=-PI/2
  writing(label,'피클 빼기',.032,.006,0,.102,.043,dark).rotation.x=-PI/2
  batch(label)
  const tiny=setMeal(props,-.369,.907,.335,.812)
  const check=group(poster,0,-.094,-.011)
  rod(check,'#d59d66',0,.027,0,.003,.199)
  const propsById=[marker,circle,label,tray,dinner,note,printer,slip,credits,doggie,bowl,pin,shadowMeal,rain,table,poster,handFood,tiny]
  return function movie(f){
    const {aspect,camera,role='jinwoo',mode,shot}=f
    const title=mode==='title'||mode==='report'
    const t=f.reduced?.78:f.t
    const k=f.reduced?.65:ease(f.shotTime??0)
    const small=aspect<1.15
    const sceneView=(eye,look,fov,span,shift=.07,side=0)=>view(camera,aspect,eye,look,fov,span,shift,side)
    const use=(id,x,z,angle=0,pose={})=>person(actors,id,x,z,angle,t,pose)
    const place=(p,x,y,z,yaw=0)=>{
      p.visible=true;p.position.set(x,y,z);p.rotation.set(0,yaw,0);return p
    }
    props.visible=mode!=='work'
    if(!props.visible)return
    for(const p of propsById)p.visible=false
    const outdoors=['window','rain','door','gather','sit','memory','relayJ'].includes(shot)
    room.shop.visible=!outdoors;room.lobby.visible=outdoors
    room.counter.visible=!['present','relayM','receive'].includes(shot)
    room.dining.visible=['gather','sit'].includes(shot)
    room.door.rotation.y=0
    onTray.visible=shot!=='sit'
    const number=mode==='intro'&&shot!=='clock'?['21','36','72'][f.shift]:'100'
    note.userData.digits.userData.show(number||'100',milk,dark)
    if(title||shot==='together'||shot==='snapshot'){
      const photo=shot==='snapshot',main=title?role:'seoyun'
      const friends=staff.filter(p=>p!==main)
      const wave=.785+.126*sin(t*1.96)
      use(friends[0],-.528,-.909,.31,{smile:1,wave:photo?0:wave,nod:photo?.7:0,right:[.093,1.127,.27],yaw:-.107})
      const greet=photo?0:.5+.5*sin(t*1.38)
      use(friends[1],.544,-.94,-.3,{smile:.91,yaw:.11+.133*greet,pitch:.078-.074*greet,clap:photo?.84:0,nod:.12,
        right:photo?null:[.186,1.025+.201*greet,.303],left:photo?null:[-.161,.971,.282],talk:.29*greet})
      const bob=.009*sin(t*2.1)
      use(main,0,-.705,.03,{smile:1,nod:.107,yaw:title?.068*sin(.91*t):0,pitch:.087*(1-greet),
        talk:title?.11:.77,left:[-.193,1.094+bob,.363],right:[.193,1.094+bob,.363]})
      place(tray,.009,1.109+bob,-.35,.051)
      if(title||photo)place(pin,-.054,1.272+bob,-.311,.084)
      place(note,-.432,1.092,-.597,.261).rotation.x=-.149
      place(doggie,.529,.906,-.024,-.355)
      place(tiny,-.388,.907,.235,.189)
      const move=f.reduced?0:.043*(f.pointer?.x||0)+.019*sin(t*.63)
      const distance=title?2.34:mix(2.61,2.135,k)
      sceneView([.21+move,1.654+.024*sin(.89*t),distance],[.001,1.439,-.679],title?22.1:24.9,
        title?(small?1.83:2.83):1.92,small?.159:.036,title&&!small?-.187:0)
    }else if(['window','rain','relayJ'].includes(shot)){
      const wet=shot==='rain'
      if(wet){rain.visible=true;sprinkle(t)}
      room.door.rotation.y=-.21
      const h=wet?'minjae':'jinwoo'
      const pair=wet||shot==='relayJ'
      const x=pair?-.57:-.93
      use(h,x,-.75,-.49+.37*k,{smile:.67,talk:.72,point:.56+.16*k,yaw:mix(.46,.059,k)})
      if(wet)use('jinwoo',.412,-1.059,-.48,{smile:.6,nod:.56})
      if(shot==='relayJ'){
        use('guest',.471,-1.36,-.56,{smile:.69,talk:.36,left:[-.105,1.148,.258]})
        place(note,.208,1.179,-1.148)
      }
      sceneView([pair?-.03:x+.3,1.54,2.62-1.28*k],[pair?-.053:x+.306,1.426,-.849],28,pair?1.746:1.394,.079)
    }else if(shot==='printer'){
      const shift=ease(k,.19,.93)
      const root=use(role,0,-.732,-.027,{smile:.9,talk:.4,pitch:.194,left:[-.205,1.097+shift*.181,.51],right:[.241,1.109,.317]})
      place(printer,-.158,.906,-.24)
      place(slip,-.158,1.1+.175*shift,-.241,-.014).scale.y=.36*(.335+.665*shift)
      place(tiny,.214,.906,-.057)
      sceneView([.23,1.512,1.469+shift*.43],[root.position.x-.069,1.174+.223*shift,-.404],29,.92,.027)
    }else if(['clock','hold','counter'].includes(shot)){
      const talking=mode!=='normal'&&shot!=='hold'&&f.shift===3
      const who=talking?'neighbor':mode==='normal'&&shot==='hold'?role:'jinwoo'
      use(who,-.132,-.792,.191,{smile:.689,talk:.878,right:[.274,1.17,.379],yaw:.008})
      use(talking?'jinwoo':'neighbor',.797,-.96,-.5,{smile:.68,nod:.63})
      place(note,.212,1.228,-.451,-.121)
      place(printer,-.391,.906,-.142)
      place(doggie,.731,.905,-.199)
      sceneView([.373,1.498,1.862-.184*k],[.297,1.391,-.565],31,1.655,.07)
    }else if(shot==='door'){
      const g=ease(k,.11,.96)
      const angle=-1.298-.176*ease(k,0,.518)
      room.door.rotation.y=angle
      // 손잡이는 출입문과 함께 회전하므로 매 프레임 현재 위치를 배우의 오른손 목표로 옮긴다.
      const actorX=-1.017,actorZ=-1.085,yaw=.518
      const dx=-.73+1.32*cos(angle)+.064*sin(angle)-actorX
      const dz=-2.04-1.32*sin(angle)+.064*cos(angle)-actorZ
      const hold=[dx*cos(yaw)-dz*sin(yaw),1.099,dx*sin(yaw)+dz*cos(yaw)]
      use('minjae',actorX,actorZ,yaw,{smile:.846,yaw:.054,right:hold,nod:.264})
      use('guest',.135,mix(-2.836,-.805,g),-.23,{smile:.76,talk:.86,walk:sin(g*PI),left:[-.202,.878,.31],right:[.229,.922,.288]})
      place(doggie,-.134,.632,mix(-2.55,-.536,g),-.17)
      place(note,.329,.955,mix(-2.479,-.448,g),-.186)
      sceneView([.213,1.451,2.276-.317*k],[-.377,1.307,-1.114],28,2.021,.081)
    }else if(shot==='relayS'){
      const q=ease(k,.017,.771)
      const a=2*PI*q
      const x=.021+.046*cos(a),z=-.201-.046*sin(a),lift=.119*ease(k,.8,1)
      use('seoyun',-.016,-.724,.012,{smile:.69,pitch:.34,left:[-.182,.937,.527],right:[x+.041,.991+lift,z+.757]})
      place(label,-.016,.907,-.201)
      place(marker,x,.937+lift,z)
      marker.rotation.set(0,0,-.382)
      circle.visible=true;circle.position.set(.021,.917,-.201)
      circle.geometry.setDrawRange(0,Math.floor(q*ringCount/3)*3)
      place(doggie,.345,.905,-.239,-.129)
      sceneView([.154,1.558,.412],[.001,1.009,-.251],22+13*k,.483+.245*k,.052)
    }else if(['present','relayM','receive'].includes(shot)){
      const late=shot==='receive'
      const give=late?1:mix(.025,.925,k)
      const server='minjae'
      const x=mix(-.152,.121,give),z=mix(-.209,.158,give),y=1.118+.023*sin(PI*give)
      const hands=(cx,cz,a,v)=>{
        const dx=x-cx,dz=z-cz+(cz>0?.079:-.079)
        const grip=s=>[mix((cz>0?-1:1)*s*.179,cos(a)*(dx+s*.177)-sin(a)*dz,v),mix(.984,y-.013,v),mix(.234,sin(a)*(dx+s*.177)+cos(a)*dz,v)]
        return {left:grip(1),right:grip(-1)}
      }
      const mo=hands(-.189,-.501,.395,1-ease(give,.565,.833))
      use(server,-.189,-.501,.395,{smile:.971,talk:late?0:.8,left:mo.right,right:mo.left})
      use('guest',.215,.484,-2.582,{smile:.89,talk:late?.86:0,...hands(.215,.484,-2.582,ease(give,.218,.478)),yaw:.195})
      place(table,0,.13,0)
      place(dinner,x,y,z,.023)
      place(poster,x-.064,y+.239,z+.011,late?-2.117:-.965).rotation.x=-.142
      place(shadowMeal,x,.918,z)
      if(late){
        sceneView([-1.246,1.627,-.392],[.169,1.438,.39],32,1.064,.039)
      }else if(shot==='relayM')sceneView([-.844,1.693,1.223],[x,1.278,z],25,small?1.493:.772,.046)
      else sceneView([-2.424+.265*k,1.712,1.54],[.006,1.38,.002],27,1.673,.064)
    }else if(room.dining.visible){
      const sit=shot==='sit',seat=room.seats[8]
      for(let i=0;i<guests.length;i++){
        const a=guests[i],s=room.seats[i]
        if(!a)continue
        a.root.position.set(s.x,0,s.z)
        a.root.rotation.y=s.yaw
        a.animate(t,{wave:sit?.07:.64+.33*sin(2*t+i),nod:.195,yaw:.042*(2-i%6)})
      }
      const slider=sit?0:ease(k,.25,.96)
      seat.seat.position.z=seat.z+.426*slider
      place(dinner,seat.x,.767,.457,.103)
      if(sit){
        const bite=.034*sin(PI*k)
        use('guest',seat.x,seat.z,-2.992,{sit:true,smile:.973,talk:.831,left:[-.092,.952+bite,.27],right:[.094,.952+bite,.275]})
        place(handFood,seat.x-.036,.903+bite,seat.z-.266,.866)
        sceneView([seat.x-.278+.237*k,1.407,-.274],[seat.x,1.163,seat.z-.121],34,.891,.068)
      }else{
        const mobile=aspect<1
        sceneView(mobile?[3.62-k*.329,3.68,4.59-.379*k]:[.39-.691*k,2.427,5.116-.514*k],[.03,1.057,.059],32,mobile?5.453:5.872,.075)
      }
    }else if(shot==='memory'){
      use(role,-1.85,-1.167,-.53,{smile:.77,pitch:.022+.133*sin(PI*k),yaw:-.551+.48*k,left:role==='seoyun'?[-.034,.963,.588]:null})
      place(table,-1.932,0,-.533)
      if(role==='jinwoo')place(bowl,-2.098,.785,-.537)
      else if(role==='seoyun'){
        place(note,-2.087,.92,-.524,-.136).rotation.x=-.677
        place(poster,-2.287,.967,-.487,-.121)
      }else place(doggie,-2.06,.788,-.507,-.386)
      sceneView([-2.775,1.465,2.38-.719*k],[-2.232,1.298,-1.217],28,1.641,.064)
    }else{
      place(printer,0,.906,-.268)
      const height=.37+.63*ease(k,.05,.62)
      place(credits,0,1.04+.18*height,-.222)
      credits.scale.set(.18,.36*height,1)
      place(tiny,-.315,.907,-.062)
      place(doggie,.36,.909,-.099,-.172)
      sceneView([-.065+.091*k,1.332,.783-.183*k],[0,1.224,-.222],35,.441,.092)
    }
  }
}

