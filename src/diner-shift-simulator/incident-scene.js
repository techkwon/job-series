import * as T from './vendor/three.module.js'
import {makeDiner} from './diner.js'
import {makeGuest} from './barista.js'
import {makeServer,makeSenior,makeCook} from './cast.js'
import {prop} from './props.js'
import {sculpt} from './minjae.js'
import {group,at,mesh,box,plane,decal,words,view,ease,mix} from './kit.js'

const {sin,cos,PI}=Math,tau=2*PI
const green='#186155',dark='#183844',ink='#2c4044',red='#af432e',cream='#fff3d4'
const wood='#854623',honey='#d8894e',gold='#edb958',silver='#b4c6c7'
const vec=(...p)=>new T.Vector3(...p)
const place=(parent,obj,x,y,z,k=1,q=0)=>{
  const child=at(parent,obj,x,y,z)
  child.scale.setScalar(k);child.rotation.y=q
  return child
}

// 문자열은 incident.js에서 만든 가상 전표만 그린다. 같은 종이를 계속 쓰고 바뀐 줄만 다시 그린다.
function print(parent,width,height,w=560,h=168){
  const m=decal(()=>{},w,h)
  const surface=plane(parent,m,0,0,0,width,height)
  const g=m.map.image.getContext('2d')
  let stamp=''
  return {surface,write(text,paint){
    if(text===stamp)return
    stamp=text
    g.clearRect(0,0,w,h)
    paint(g,w,h);m.map.needsUpdate=true
  }}
}
function smallSign(parent,text,x,y,z,w,h,background=green,color=cream){
  const label=decal((g,W,H)=>{
    g.fillStyle=background;g.fillRect(0,0,W,H)
    words(g,text,W*.5,H*.51,H*.71,color,W*.91)
  },460,Math.round(460*h/w))
  return plane(parent,label,x,y,z,w,h)
}
function cylinder(parent,color,x,y,z,r,h){
  const c=mesh(parent,new T.CylinderGeometry(r,r,h,32),new T.MeshPhongMaterial({color}),x,y,z)
  c.castShadow=c.receiveShadow=true
  return c
}
function bell(){
  return sculpt('황동 호출 벨',({shell,oval})=>{
    shell(dark,[[0,0,0],[.002,.105,.105],[.023,.107,.107],[.03,.095,.095],[.033,0,0]])
    shell(gold,[[.03,.091,.091],[.038,.095,.095],[.062,.09,.09],[.088,.074,.074],[.112,.044,.044],[.117,0,0]])
    shell(wood,[[.116,.011,.011],[.146,.011,.011]])
    oval(gold,0,.149,0,.037,.012,.037)
    oval(cream,-.042,.088,.061,.018,.008,.004,.45)
  })
}
function freshGreens(){
  return sculpt('물기를 턴 상추 접시',({shell,grid,sweep})=>{
    shell(green,[[.002,0,0],[.004,.117,.117],[.051,.194,.194],[.057,.193,.193]])
    shell(cream,[[.047,.194,.194],[.06,.197,.197],[.061,.185,.185],[.018,.106,.106],[.018,0,0]])
    for(let i=0;i<8;i++){
      const a=i*2.39,h=i*.006
      const point=(u,t)=>{
        const r=.148*t,p=(u-.5)*.153*sin(PI*t)**.52
        return [r*sin(a)+p*cos(a),.037+h+.025*t+.026*t*t+.023*Math.abs(u-.5)
          +.007*sin(16*u+9*t+i)+.011*t*sin(17*t+21*u),r*cos(a)-p*sin(a)]
      }
      grid(12,15,(u,t)=>[vec(...point(u,t)),t<.38?'#9ebd4b':i%2?'#56973e':'#60ad4f'])
      sweep('#b3d768',Array.from({length:8},(_,j)=>point(.5,j/8)),.004,.003,[0,1,0],true,14,5)
    }
  })
}
function marker(stop){
  const g=new T.Group()
  g.add(sculpt(stop?'국물 운반 보류 표시':'동료와 함께 확인한 자리',({shell,sweep,oval})=>{
    shell(wood,[[.001,0,0],[.002,.071,.071],[.021,.073,.073],[.029,0,0]])
    shell(gold,[[.021,.009,.009],[.221,.009,.009]])
    oval(stop?red:green,0,.18,0,.088,.088,.013)
    sweep(cream,stop?[[-.052,.18,.014],[.052,.18,.014]]:[[-.043,.176,.013],[-.014,.153,.016],[.044,.211,.014]],
      .011,.007,[0,0,1],false,10,8)
  }))
  return g
}
function pram(){
  const carriage=new T.Group()
  carriage.add(sculpt('통로 옆의 접이식 유모차',({grid,oval,sweep})=>{
    for(const s of [-1,1]){
      const x=.204*s
      for(const t of [-1,1]){
        const z=t*.278
        oval(ink,x,.101,z,.047,.099,.099)
        oval('#e1ab64',x+s*.032,.101,z,.028,.057,.057)
        sweep(silver,[[x,.092,z],[x,.37,-z*.14],[x,.51,-z*.69]],.017,.017,[s,0,0])
      }
      sweep(ink,[[x,.296,.082],[x,.522,-.199],[x,.874,-.42]],.021,.021,[s,0,0])
    }
    sweep(wood,[[-.204,.874,-.42],[.204,.874,-.42]],.027)
    grid(24,17,(u,t)=>{
      const a=PI*u,b=t*1.821
      return [vec(.233*cos(a),.594+.277*sin(a)*sin(b),-.103-.262*sin(a)*cos(b)),
        t>.91?gold:t<.03||Math.abs(t-.55)<.023?'#e0ddaa':'#3c8d8b']
    })
    oval('#17575a',0,.471,.018,.226,.131,.333)
    oval('#79ac99',0,.555,.031,.21,.051,.29)
    oval(cream,0,.448,.324,.046,.036,.014)
  }))
  box(carriage,'#15555b',0,.355,.048,.422,.094,.472)
  return carriage
}
function clockFace(){
  const root=new T.Group()
  const shell=cylinder(root,red,0,.111,0,.109,.059)
  shell.rotation.x=PI/2
  const face=decal(g=>{
    g.fillStyle=cream;g.beginPath();g.arc(128,128,126,0,tau);g.fill()
    for(let i=0;i<12;i++){
      const a=tau*i/12
      g.fillStyle=ink;g.beginPath();g.arc(128+103*sin(a),128+103*cos(a),i%3?4:7,0,tau);g.fill()
    }
    g.fillStyle=red;g.beginPath();g.arc(128,128,11,0,tau);g.fill()
  },256,256)
  plane(root,face,0,.111,.031,.194,.194)
  for(const [type,length] of [['hour',.044],['minute',.066]]){
    const axis=group(root,0,.111,type==='hour'?.034:.037)
    axis.name=type
    box(axis,dark,0,Number(length)/2,0,.008,Number(length),.002)
  }
  for(const x of [-.069,.069])box(root,gold,x,.025,0,.024,.049,.043)
  return root
}
function showHour(obj,label){
  const [h,m]=label.split(' ')[0].split(':').map(Number)
  obj.getObjectByName('hour').rotation.z=-tau*(h%12+m/60)/12
  obj.getObjectByName('minute').rotation.z=-tau*m/60
}
function scroller(text,subtitle,shade=ink){
  const root=new T.Group()
  box(root,ink,0,.14,0,.164,.282,.024)
  const display=decal((g,w,h)=>{
    g.fillStyle='#fff4dc';g.fillRect(0,0,w,h)
    g.fillStyle=shade;g.fillRect(0,0,w,108)
    words(g,text,w/2,58,54,cream,w*.884)
    words(g,subtitle,w/2,217,68,ink,w*.91)
    for(let j=0;j<4;j++){
      g.fillStyle=j%2?'#e4c797':shade;g.fillRect(31,305+j*37,w-62-j*24,15)
    }
    g.fillStyle=shade;g.beginPath();g.roundRect(26,h-88,w-52,61,25);g.fill()
    words(g,'내역',w/2,h-55,39,cream)
  },318,552)
  plane(root,display,0,.139,.014,.148,.258)
  return root
}

function paper(type){
  const book=type==='menu'||type==='prices',folder=type==='folder'||type==='calendar'
  const card=type==='card',ticket=type==='receipt'
  const tone=type==='less'||type==='calendar'||type==='prices'?red:type==='order'||ticket?dark:green
  const w=card?.274:book?.271:folder?.274:.241,d=card?.159:book?.221:folder?.203:.166
  const root=new T.Group()
  if(book||folder){
    box(root,tone,0,.012,0,w,.023,d)
    box(root,cream,.003,.022,.004,w-.011,.011,d-.016)
    box(root,tone,0,.032,0,w+.004,.008,d+.002)
    box(root,gold,-w*.394,.037,0,.005,.002,d)
  }else{
    box(root,card?tone:'#eac588',0,.006,0,w,.011,d)
  }
  const mark=decal((g,W,H)=>{
    const base=book||card||folder
    g.fillStyle=base?tone:'#fff8de';g.fillRect(0,0,W,H)
    if(book||folder){
      const label={menu:'점자 메뉴판',prices:'메뉴와 가격',folder:'상담 자료',calendar:'근무표'}[type]
      g.lineWidth=3;g.strokeStyle=gold;g.strokeRect(18,15,W-36,H-30)
      words(g,label,W/2,90,52,cream,W*.84)
      if(type==='menu'){
        // 닫힌 메뉴판 표지의 촉각 안내 그림. 실제 점자 문장을 대신하지 않는다.
        g.strokeStyle=cream;g.lineWidth=12;g.lineCap='round'
        g.beginPath();g.moveTo(165,229);g.lineTo(165,149);g.moveTo(185,212);g.lineTo(185,173);g.moveTo(205,207);g.lineTo(205,183)
        g.moveTo(145,222);g.lineTo(131,202);g.stroke()
        for(let j=0;j<6;j++){
          g.beginPath();g.arc(237+26*(j%2),146+30*Math.floor(j/2),8,0,tau);g.fill()
        }
      }else for(let j=0;j<4;j++){
        g.fillStyle=gold;g.fillRect(85,143+j*27,270-j*19,8)
      }
    }else if(card){
      g.fillStyle=gold;g.fillRect(42,63,78,61)
      for(let j=0;j<4;j++)g.fillRect(46+84*j,178,55,12)
      g.fillStyle='#f0f0df';g.fillRect(41,213,177,9)
    }else{
      g.fillStyle=tone;g.fillRect(0,0,W,58)
      const heading={less:'양념 적게',order:'주방 전표',handover:'책임자에게',compare:'내역 대조표',receipt:'영수증',log:'퇴근 기록'}
      words(g,heading[type]||'인계 메모',W/2,31,38,cream,W*.86)
      for(let i=0;i<4;i++){
        g.fillStyle='#bc9872';g.fillRect(31,97+30*i,226-(i%2)*30,10)
        g.fillStyle=ink;g.fillRect(294,97+30*i,72,10)
      }
      g.fillStyle=tone;g.fillRect(33,230,W-66,11)
    }
  },406,266)
  plane(root,mark,0,book||folder?.038:.012,0,w-.006,d-.005).rotation.x=-PI/2
  return root
}

function location(type){
  const r=new T.Group()
  if(type==='window'||type==='bench'){
    const glass=type==='window'
    box(r,wood,0,.096,-.084,.277,.181,.021)
    box(r,glass?'#b4e1e1':'#df805b',0,.098,-.071,.25,.145,.012)
    for(const x of [-.044,.044])box(r,wood,x,.098,-.063,.011,.155,.012)
    box(r,honey,0,.027,.013,.319,.044,.21)
    if(glass){
      box(r,wood,0,.111,-.062,.26,.01,.012)
      place(r,prop('water'),.096,.05,.041,.671)
    }else box(r,red,0,.058,.01,.293,.032,.158)
    place(r,prop('chop'),-.073,.079,.023,.52,.32)
  }else if(type==='path'){
    for(let j=0;j<5;j++)box(r,j%2?'#dea365':'#edbe8e',0,.014,.052*j-.104,.312,.025,.05)
    for(const s of [-1,1])box(r,green,.116*s,.026,0,.017,.04,.24)
    const arrow=decal(g=>{
      g.fillStyle=green;g.beginPath()
      g.moveTo(120,0);g.lineTo(240,119);g.lineTo(167,119);g.lineTo(167,249)
      g.lineTo(73,249);g.lineTo(73,119);g.lineTo(0,119);g.closePath();g.fill()
    },240,250)
    plane(r,arrow,0,.034,0,.133,.183).rotation.x=-PI/2
  }else if(type==='cash'){
    box(r,ink,0,.022,0,.295,.044,.221)
    box(r,green,0,.054,-.063,.274,.029,.079)
    for(let j=0;j<3;j++)for(let k=0;k<5;k++)box(r,k===4?gold:cream,k*.05-.103,.055,.008+j*.036,.036,.019,.027)
  }else if(type==='plate'){
    cylinder(r,green,0,.021,0,.133,.032)
    cylinder(r,cream,0,.038,0,.118,.012)
    place(r,prop('chop'),.146,0,0,.71)
  }else{
    box(r,wood,0,.021,0,.281,.038,.178)
    place(r,paper('prices'),.012,.036,0,.73,.112)
  }
  return r
}
function makeProps(){
  const library=new Map()
  // 각 소품의 바닥 중앙을 기준으로 두어 쟁반 위치와 손으로 드는 위치가 일치한다.
  function make(type){
    if(['pram','lettuce','stop','flag','clock','bell'].includes(type)){
      return type==='pram'?pram():type==='lettuce'?freshGreens():type==='clock'?clockFace():type==='bell'?bell():marker(type==='stop')
    }
    if(type==='bag1'||type==='bag2'){
      const r=new T.Group(),two=type==='bag2'
      place(r,prop('bag'),two?-.076:0,0,two?.025:0,two?.46:.593,.056)
      if(two)place(r,prop('bag'),.082,0,-.024,.451,-.225)
      return r
    }
    if(type.startsWith('phone')){
      const r=new T.Group()
      const subtitle=type==='phone'?'배정 확인':type.slice(5)
      const device=at(r,scroller('배달',subtitle,green))
      device.rotation.x=-.54
      return r
    }
    if(type==='double'){
      const r=new T.Group()
      for(const s of [-1,1])place(r,prop('dumpling'),s*.09,0,s*.041,.428)
      return r
    }
    if(['window','bench','path','cash','plate','stand'].includes(type))return location(type)
    if(['noodle','spicy','dumpling','sauce'].includes(type))return prop(type)
    return paper(type)
  }
  return type=>{
    if(!library.has(type))library.set(type,make(type))
    return library.get(type).clone()
  }
}
const sizeOf={noodle:.678,spicy:.682,dumpling:.719,pram:.282,lettuce:.742,sauce:1.284,phone:.815}
const centerOf={noodle:.089,spicy:.095,dumpling:.059,double:.056,lettuce:.059,bag1:.13,bag2:.116,stop:.156,flag:.156,
  phone:.12,pram:.133,sauce:.044,menu:.031,prices:.031,clock:.125,folder:.034,calendar:.034,bell:.084,window:.089,bench:.074}

function holder(parent,source){
  const root=group(parent),item=group(root),sign=group(root)
  const w=source?.368:.429,h=source?.086:.102
  const label=print(sign,w,h)
  box(sign,wood,0,0,-.009,w+.016,h+.016,.014)
  const localPad=group(root)
  box(localPad,source?wood:honey,0,.012,0,source?.379:.442,.024,source?.245:.317)
  box(localPad,source?'#d5ad6b':'#f1d7a7',0,.025,0,source?.364:.422,.005,source?.23:.3)
  for(const x of [-1,1])box(localPad,source?gold:green,(source?.171:.198)*x,.029,0,.007,.003,source?.223:.289)
  let kind=''
  return {root,item,sign,pad:localPad,
    object(model,key){
      if(key===kind)return
      item.clear()
      item.add(model(key));kind=key
    },
    draw(text,done,active){
      label.write(text+'|'+done+'|'+active,(g,W,H)=>{
        g.fillStyle=active?'#ffc562':done?'#216954':source?'#ffedc8':ink
        g.fillRect(0,0,W,H)
        const fg=active?ink:done?cream:source?'#492b22':cream
        words(g,text,done?W*.57:W*.5,H*.526,111,fg,W*(done?.747:.923))
        if(done){
          g.strokeStyle='#b4efd0';g.lineWidth=17;g.lineCap='round'
          g.beginPath();g.moveTo(27,87);g.lineTo(53,111);g.lineTo(95,54);g.stroke()
        }
      })
    }}
}
function makeBase(scene){
  const root=group(scene)
  const desk=group(root)
  box(desk,wood,0,-.119,0,1.903,.226,.928)
  box(desk,'#df9f66',0,-.024,0,1.971,.045,1.074)
  box(desk,green,0,-.57,0,1.892,.739,.891)
  for(let i=0;i<19;i++)box(desk,'#34594d',-.893+.099*i,-.484,.452,.089,.617,.019)
  smallSign(desk,'한 상의 온도',0,-.411,.475,.953,.231,green)
  box(desk,gold,0,-.15,.471,1.901,.021,.018)
  const mat=decal((g,w,h)=>{
    g.fillStyle=green;g.fillRect(0,0,w,h)
    for(let i=0;i<240;i++){
      g.fillStyle=i%2?'#ffeeac0b':'#0d27320e'
      g.fillRect(i*5,0,3,h);g.fillRect(0,i*3,w,1.72)
    }
    g.lineWidth=4;g.strokeStyle='#f2bc6b';g.strokeRect(12,12,w-24,h-24)
    g.setLineDash([13,8]);g.strokeStyle='#e8e49088';g.strokeRect(24,24,w-48,h-48)
    g.beginPath();g.moveTo(18,h*.568);g.lineTo(w-18,h*.568);g.stroke()
  },1200,732)
  const board=group(root)
  const fabric=plane(board,mat,0,.003,.007,1.535,.917)
  fabric.rotation.x=-PI/2;fabric.receiveShadow=true
  const targets=Array.from({length:3},()=>holder(board,false))
  const sources=Array.from({length:3},()=>holder(board,true))
  return {root,board,desk,targets,sources}
}
function register(){
  const root=new T.Group()
  box(root,dark,0,.038,0,.473,.068,.32)
  box(root,'#345751',0,.175,-.118,.103,.267,.048)
  const panel=group(root,0,.306,-.005)
  panel.rotation.x=-.32
  box(panel,ink,0,0,0,.526,.33,.044)
  const display=print(panel,.473,.28,616,320)
  display.surface.position.z=.024
  for(let i=0;i<3;i++)for(let k=0;k<6;k++)box(root,k===5?gold:cream,-.159+.059*k,.082,.026+.044*i,.051,.017,.035)
  root.userData.paint=(a)=>{
    const cost=a.story===7?a.targets.find(x=>x.id==='sum').detail:'8,000원'
    display.write(cost,(g,w,h)=>{
      g.fillStyle='#fdf3d6';g.fillRect(0,0,w,h)
      g.fillStyle=green;g.fillRect(0,0,w,76)
      words(g,a.story===7?'세 분의 합계':'금액이 같은 두 건',w/2,39,46,cream)
      words(g,cost,w/2,183,88,ink)
      g.fillStyle=red;g.fillRect(53,264,w-106,13)
    })
  }
  return root
}

function cast(scene){
  const people=new Map()
  const make={
    senior:()=>{
      const a=makeSenior()
      // 공용 머리 모형은 유지하고 이번 장면의 앞머리만 두건 안쪽으로 정리한다.
      const hair=a.head.getObjectByName('은정의 앞머리와 머릿수건')
      const geo=hair.geometry.clone(),pos=geo.attributes.position
      for(let i=0;i<pos.count;i++){
        const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i)
        if(y<.064||z<-.036)continue
        const k=ease(y,.064,.114)
        pos.setXYZ(i,x*(1-.163*k),y*(1-.032*k),z*(1-.187*k))
      }
      geo.computeVertexNormals()
      hair.geometry=geo
      a.head.add(sculpt('은정의 머릿수건 윗감',({grid})=>{
        grid(66,18,(u,v)=>{
          const angle=u*tau,arc=v*(1.019+.235*(1-cos(angle)))
          const r=sin(arc)*(1+.005*sin(angle*15))
          return [vec(.182*r*sin(angle),.023+.192*cos(arc),-.013+.216*r*cos(angle)),v>.914?cream:'#ef9844']
        })
      }))
      return a
    },server:makeServer,cook:makeCook,
    customer:()=>makeGuest(3),visitor:()=>makeGuest(4),rider:()=>makeGuest(5)
  }
  function pose(role,x,z,yaw,t,expression){
    if(!people.has(role)){
      const actor=make[role]()
      scene.add(actor.root)
      people.set(role,actor)
    }
    const actor=people.get(role)
    actor.root.visible=true
    actor.root.position.set(x,0,z)
    actor.root.rotation.y=yaw
    actor.animate(t,expression)
    return actor
  }
  return {pose,reset(){for(const actor of people.values())actor.root.visible=false}}
}
function meeting(parent,model){
  const root=group(parent),pos=register(),route=model('pram')
  const clipboard=model('receipt')
  let built=null
  const add=(type,x,z,scale=1,q=0)=>place(root,model(type),x,.003,z,scale,q)
  const serve=(type,x,z,scale=1,q=0)=>place(root,prop(type),x,.003,z,scale,q)
  return {root,route,clipboard,arrange(a){
    const key=a.story===5?a.items[1].to:a.story
    if(built===key)return
    root.clear()
    built=key
    if(a.story===1){
      add('lettuce',-.392,.116,1.34,.125)
      add('flag',-.156,-.167,1.196)
      add('slip',.424,.085,1.49,-.169)
    }else if(a.story===2){
      add('menu',-.358,.048,1.5,.278)
      add('prices',.326,.057,1.32,-.198)
      serve('water',-.646,-.145,1.19)
    }else if(a.story===3){
      serve('noodle',-.36,.078,.962)
      serve('noodle',.36,.078,.962)
      serve('sauce',.102,-.124,1.34)
      add('less',-.147,-.212,.851)
    }else if(a.story===5){
      serve(a.items[1].to==='dumpling'?'dumpling':'noodle',-.343,.107,1.123)
      serve('water',.438,.19,1.20)
      serve('chop',-.623,.107,1.057,-.157)
      add('order',.278,-.042,1.114)
    }else if(a.story===6){
      serve('bag',.498,.107,1.021,-.16)
      serve('bag',-.439,.01,.968,.195)
      serve('bag',.094,-.162,.915,-.067)
      add('receipt',-.064,.221,.857,.182)
    }else if(a.story===7||a.story===8){
      place(root,pos,.377,.002,.031,.943,-.18)
      if(a.story===7){
        for(let j=0;j<3;j++)add('card',-.521+.115*j,.09-.041*j,1.2,.44-.324*j).position.y+=j*.016
      }else{
        for(const j of [-1,1])add('receipt',-.365+j*.156,.08,.99,j*.09)
      }
    }else if(a.story===9){
      add('clock',.428,-.104,1.388,-.414)
      add('calendar',-.279,.119,1.253,.242)
      add('slip',.146,.125,1.227,-.171)
    }
  },update(a){
    if(a.story===7||a.story===8)pos.userData.paint(a)
    if(a.story===9)showHour(root,a.items[2].label)
  }}
}

const rooms={
  2:[-1.92,.763,1.54],3:[0,.934,-4.2],5:[1.92,.763,1.54],9:[-1.92,.763,-1.62]
}
const step=(n,i,space)=>space*(i-(n-1)/2)
const walkUp=[0,.04,.15,.03,.015,.035,.171,-.16,.03,.165]

export function makeIncident(scene){
  const room=makeDiner(scene),people=cast(scene),model=makeProps()
  const desk=makeBase(scene),meetingArea=meeting(desk.root,model)
  const {route,clipboard}=meetingArea
  const phone=model('phone'),log=model('log')
  scene.add(route,clipboard,phone,log)
  const q=vec()
  let carry=null
  return function update({t=0,age=0,aspect,camera,g,a,move=null,drag=null,selected='',reduced=false}){
    const n=a.story,time=reduced?1.31:t
    const [x,y,z]=rooms[n]||[0,.935,3.43]
    const seated=y<.8,pass=n===3,aisle=n===4
    const request=move?.id==='request',asked=g.done.some(i=>i.id==='request')
    const finished=g.done.length===a.items.length
    const last=move&&asked&&g.done.length===a.items.length-1
    const f=move?Math.max(0,Math.min(1,move.f)):0
    const focus=request?ease(f,.02,.967):!asked||finished?0:last?1-ease(f,.614,1):1
    const seeTable=reduced?Number(asked&&!finished):focus
    const intro=!asked||request,closing=finished||last&&f>.81
    const light=n===9?'sunset':n===2?'morning':'noon'
    room({t:time,period:light,mode:'film',weather:'clear',occupied:seated?[1,2,3,4]:[],ready:pass})
    desk.root.position.set(x,y,z)
    desk.desk.visible=!pass&&!seated&&(!aisle||seeTable>.04)
    desk.board.visible=!aisle&&(asked||seeTable>.68)||aisle&&seeTable>.25
    desk.board.position.y=request?-.071*(1-seeTable):0
    meetingArea.root.visible=intro&&seeTable<.68
    meetingArea.arrange(a)
    meetingArea.update(a)
    const swing=sin(PI*ease(f,0,.88))
    const blink=reduced?0:.021*sin(time*1.81)
    const listen=closing?.971:n===5?.138:.576
    const talking=(!asked||finished)&&!reduced?1-ease(age,1.432,3.577):0
    const side=seated?.43:.384
    const floorZ=z-(seated?.856:.731)
    people.reset()
    const holding=intro&&(n===6||n===7||n===8||n===9)
    const height=seated?.905:1.158
    const role=n===5?'visitor':a.actor
    const speaker=people.pose(role,x-side,floorZ,n===9?.274:.544,time+.531,{
      sit:seated,smile:listen,talk:.806*talking+.332*swing,yaw:.083+.192*seeTable,
      pitch:.066+.306*seeTable+.117*swing+blink,
      left:[-.182,height-.113+.049*swing,.32],right:[.139,height+(holding?.039:closing?-.157:.145*swing-.053),.314+.041*seeTable]})
    if(!aisle&&n!==9)people.pose('server',x+side,floorZ,-.59,time,{
      sit:seated,smile:n===5&&!closing?.26:.705,talk:.62*swing,
      yaw:-.203+.198*seeTable,pitch:.043+.331*seeTable+.101*swing-blink,
      left:[-.139,height-.082+.112*swing,.311+.065*swing],right:[.186,height-.148,.32]})
    phone.visible=intro&&n===6&&seeTable<.65
    log.visible=intro&&n===9&&seeTable<.65
    clipboard.visible=intro&&(n===7||n===8)&&seeTable<.65
    if(phone.visible||clipboard.visible||log.visible){
      const held=phone.visible?phone:log.visible?log:clipboard
      held.position.copy(speaker.handR.getWorldPosition(q))
      held.position.z+=.051;held.position.y-=phone.visible?.058:.013
      held.rotation.set(phone.visible?.345:.887,.074,-.093)
      held.scale.setScalar(phone.visible?.915:.756)
    }
    route.visible=aisle
    if(aisle){
      route.position.set(x+.425,0,z-.951)
      route.rotation.y=-.93
    }
    const eyeX=x+walkUp[n]+(reduced?0:.047*sin(.623*time))
    const eyeY=aisle?1.51:y+(seated?.671:.743)
    const aimY=aisle?.951:y+(seated?.254:.329)
    const eyeZ=z+(aisle?2.254:1.752)
    const endEye=[x,y+1.401,z+1.103]
    const target=[x,y+.079,z+.018]
    view(camera,aspect,[mix(eyeX,endEye[0],seeTable),mix(eyeY,endEye[1],seeTable),mix(eyeZ,endEye[2],seeTable)],
      [x,mix(aimY,target[1],seeTable),mix(z-(aisle?.771:.302),target[2],seeTable)],
      mix(aisle?36.7:37.2,34.1,seeTable),mix(1.846,1.836,seeTable))

    const spots=[],sources=[],zones=[]
    const project=(id,px,py,pz)=>({id,x:x+px,y:y+py,z:z+pz})
    if(!asked)spots.push(project('request',aisle?-.36:0,aisle?.074:seated?.078:.098,aisle?-.51:.199))
    const targets=a.targets,items=a.items.slice(1)
    const used=id=>g.done.some(record=>record.id===id)
    const destX=index=>step(targets.length,index,targets.length===2?.735:.506)
    for(let i=0;i<desk.targets.length;i++){
      const bin=desk.targets[i],dest=targets[i]
      bin.root.visible=!!dest
      if(!dest)continue
      const dx=destX(i)
      const filled=g.done.some(record=>record.target===dest.id)
      const arrive=move?.target===dest.id?ease(f,.104,.704):filled?1:0
      bin.root.position.set(dx,0,-.168)
      bin.object(model,dest.prop==='phone'?'phone'+dest.detail.split(' ')[1]:dest.prop)
      if(dest.prop==='clock')showHour(bin.item,a.items[2].label)
      const bevel=['pram','phone'].includes(dest.prop)?.031:0
      bin.item.position.set(-.091*arrive,.031,-.013)
      bin.item.scale.setScalar((sizeOf[dest.prop]||1)*(1-.347*arrive))
      bin.item.rotation.set(0,dest.prop==='pram'?-.772:.068,0)
      bin.sign.position.set(0,.266+bevel,-.195)
      bin.sign.visible=seeTable>.564
      bin.sign.quaternion.copy(camera.quaternion)
      bin.draw(dest.detail,filled,move?.target===dest.id)
      if(asked&&!finished){
        spots.push(project(dest.id,dx,.078,-.006))
        zones.push(project(dest.id,dx,.135,-.22),project(dest.id,dx,.266+bevel,-.363))
      }
    }
    if(!move)carry=null
    for(let i=0;i<desk.sources.length;i++){
      const bin=desk.sources[i],entry=items[i]
      bin.root.visible=!!entry
      if(!entry)continue
      const key=entry.id,type=entry.prop
      const moving=move?.id===key,over=drag?.id===key,chosen=selected===key&&!move
      const delivered=used(key)
      const startX=step(items.length,i,items.length===2?.591:.417)
      const toX=destX(targets.findIndex(dest=>dest.id===entry.to))+.104
      const r=moving?ease(f,.051,last?.631:.916):delivered?1:0
      const m=sizeOf[type]||1
      const regular=type==='flag'||type==='stop'?.592:type.startsWith('bag')?.76:1
      const span=(centerOf[type]||.018)*regular
      const origin=moving&&carry?.key===key?carry:{x:startX,y:.031,z:.235}
      const p=bin.item.position
      bin.root.position.set(0,0,0)
      bin.pad.position.set(startX,0,.235)
      bin.sign.position.set(startX,.053,.394)
      bin.sign.quaternion.copy(camera.quaternion)
      bin.draw(entry.label,delivered,chosen||over)
      bin.object(model,type)
      if(type==='clock')showHour(bin.item,a.items[2].label)
      p.set(mix(origin.x,toX,r),mix(origin.y,.038,r)+(reduced?0:.179*sin(r*PI)),mix(origin.z,-.154,r))
      if(asked&&!finished&&!delivered){
        // 작은 화면에서 터치가 바로 위의 식탁 버튼으로 보정되지 않게 손이 닿는 앞쪽을 기준으로 삼는다.
        sources.push(project(key,startX,.031+Math.min(span,.039),.267))
      }
      if(over&&!moving){
        q.set(x+startX,y+.156,z+.231).project(camera)
        q.set(drag.u*2-1,1-drag.v*2,q.z).unproject(camera)
        p.set(q.x-x,q.y-y-span,q.z-z)
        if(drag.u>=0&&drag.u<=1&&drag.v>=0&&drag.v<=1)carry={key,x:p.x,y:p.y,z:p.z}
      }else if(chosen&&!delivered)p.y+=reduced?.021:.035+.006*sin(time*4)
      bin.item.scale.setScalar(m*mix(regular,.528,r))
      bin.item.rotation.set(0,(i-1)*.103*(1-r),over?-.119:.067*sin(PI*r))
    }
    return {spots,sources,zones}
  }
}

