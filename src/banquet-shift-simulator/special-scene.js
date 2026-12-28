import * as T from './vendor/three.module.js'
import {at,group,plane,decal,words,ease} from './kit.js'
import {sculpt} from './minjae.js'
import {act,status} from './special.js'

const {PI,sin,cos}=Math,turn=2*PI
const point=(x,y,z)=>new T.Vector3(x,y,z)
const gold='#c88e46',light='#ffd78a',green='#196657',cream='#fff9ea'
const fabric=new T.MeshPhongMaterial({side:T.DoubleSide,vertexColors:true,specular:'#3f3327',shininess:34})
const flat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
function horizontal(parent,material,w,d,y){
  const o=plane(parent,material,0,y,0,w,d)
  o.rotation.x=-PI/2
  return o
}

// 컴퓨터의 그림자 품질과 무관하게 의자와 식탁의 접지면이 보이도록 그린다.
function floor(scene){
  const oak=decal((g,w)=>{
    let seed=73
    const random=()=>((seed=Math.imul(seed,48271)>>>0)/4294967296)
    for(let i=0;i<8;i++)for(let j=0;j<8;j++){
      const edge=w/8
      g.save()
      g.translate((i+.5)*edge,(j+.5)*edge)
      if((i+j)%2)g.rotate(PI/2)
      g.translate(-edge/2,-edge/2)
      g.fillStyle=['#d4a17e','#cd9876','#e0b18a','#daad89'][Math.floor(random()*4)]
      g.fillRect(-1,-1,edge+2,edge+2)
      for(let k=0;k<43;k++){
        g.fillStyle=k%2?'#7d3a230e':'#f9ebbf1a'
        g.fillRect(0,random()*edge,edge,random()*2+.5)
      }
      g.strokeStyle='#83482c35';g.lineWidth=1
      g.strokeRect(0,0,edge,edge)
      g.restore()
    }
  },768,768)
  oak.map.wrapS=oak.map.wrapT=T.RepeatWrapping;oak.map.repeat.set(10,10)
  oak.transparent=false
  horizontal(scene,oak,48,48,0)
  const sun=decal((g,w)=>{
    const light=g.createLinearGradient(0,0,w,w*.4)
    for(const [f,c] of [[0,'#ad8c6630'],[.29,'#ffecb646'],[.34,'#ffecb600'],[.61,'#ffecb600'],[.67,'#ffe7aa57'],[.95,'#ac77512b']])light.addColorStop(f,c)
    g.fillStyle=light;g.fillRect(0,0,w,w)
  },128,128)
  sun.alphaTest=0;sun.depthWrite=false
  horizontal(scene,sun,24,24,.001)
}

function carpet(){
  const material=decal((g,w)=>{
    g.translate(w/2,w/2)
    function circle(r,c,stroke=0){
      g.beginPath();g.arc(0,0,r,0,turn)
      if(stroke){g.lineWidth=stroke;g.strokeStyle=c;g.stroke()}
      else {g.fillStyle=c;g.fill()}
    }
    function shade(x,y,r){
      const shade=g.createRadialGradient(x,y,0,x,y,r)
      shade.addColorStop(0,'#231629bd');shade.addColorStop(.67,'#33212973');shade.addColorStop(1,'#33212900')
      g.fillStyle=shade;g.fillRect(x-r,y-r,2*r,2*r)
    }
    circle(375,'#25484f');circle(370,'#f3c074',4);circle(339,'#bf8e60',3)
    circle(335,'#587170')
    for(let i=0;i<72;i++){
      g.rotate(turn/72);g.fillStyle='#ecc28c'
      for(const f of [-1,1]){
        g.beginPath();g.ellipse(f*5,353,4.8,10.5,-.68*f,0,turn);g.fill()
      }
    }
    shade(27,-21,295)
    for(let i=0;i<8;i++){
      g.rotate(turn/8);shade(7,275,81)
    }
  },768,768)
  material.transparent=false
  return material
}

function centerpiece({oval},x,y,z,r,color){
  for(let i=0;i<5;i++){
    const a=i*turn/5
    oval(color,x+r*.57*sin(a),y,z+r*.57*cos(a),r*.64,r*.42,r*.64,0,6,4)
  }
  oval(light,x,y+r*.35,z,r*.4,r*.25,r*.4,0,6,4)
}

// 한 벌의 식기와 냅킨을 포함한 여덟 상차림을 한 번에 그린다.
function roundTable(){
  return sculpt('진주 테두리와 꽃자수 식탁보',tools=>{
    const {grid,shell,oval,panel}=tools
    grid(144,6,(u,v,j)=>{
      const a=turn*u,r=1.23+(.043*sin(32*a)+.02*cos(16*a)+.045)*(1-v)
      return [point(r*sin(a),.115+.643*v+.04*cos(8*a)*(1-v),r*cos(a)),j===1?gold:j===2?light:'#ffe6cd']
    })
    shell(j=>['#efc88b',cream,gold,'#f3d5a6',cream,cream,'#ffe3c8'][j],[
      [.755,1.232,1.232],[.775,1.219,1.219],[.778,1.182,1.182],[.778,1.168,1.168],
      [.778,1.154,1.154],[.778,.41,.41],[.778,.001,.001]],92)
    for(let i=0;i<8;i++){
      const a=turn*i/8,s=sin(a),c=cos(a)
      const pos=(side,y,d)=>[c*side+s*d,y,c*d-s*side]
      const [x,,z]=pos(0,0,.943)
      shell(j=>['#b07f58','#fffaf0',gold,'#fffdf7','#fffdf7'][j],
        [[.781,.15,.15,z,x],[.804,.201,.201,z,x],[.81,.191,.191,z,x],[.809,.176,.176,z,x],[.793,.002,.002,z,x]],20)
      panel('#a83959',[pos(-.116,.818,1.006),pos(.011,.831,.809),pos(.116,.818,1.006)])
      panel('#ea8884',[pos(-.116,.818,1.006),pos(.011,.831,.809),pos(.045,.825,1.031)])
      panel(light,[pos(-.09,.827,.975),pos(.066,.829,.975),pos(.05,.836,.943),pos(-.077,.833,.943)])
      for(const f of [-1,1]){
        const d=.246*f
        panel('#b99a79',[pos(d-.015,.791,.797),pos(d+.015,.791,.797),pos(d+.011,.791,1.08),pos(d-.011,.791,1.08)])
      }
      const [gx,,gz]=pos(.24,0,.68)
      shell(j=>['#89a6ad','#dde9ed','#86aaaf','#e4f7fc','#96c4d1'][j],[
        [.782,.055,.055,gz,gx],[.796,.019,.019,gz,gx],[.85,.068,.068,gz,gx],[.886,.062,.062,gz,gx],[.882,.002,.002,gz,gx]],10)
    }
    for(const sign of [-1,1])for(let i=0;i<9;i++){
      const x=(i-4)*.115,z=sign*(.41-.032*Math.abs(i-4))
      oval(i%2?'#46856b':'#82aa72',x,.795,z,.118,.03,.077,0,7,4)
      centerpiece(tools,x,.847,z,.083,['#ff8d79','#ffbb99','#ffe8dc'][i%3])
    }
  },fabric)
}

function chair(){
  return sculpt('비취빛 벨벳 쿠션과 금빛 등받이',({shell,sweep,grid,oval})=>{
    for(const s of [-1,1])for(const f of [-1,1]){
      shell(gold,[[.003,.017,.017,f*.194,s*.201],[.404,.023,.023,f*.167,s*.178]],6)
    }
    shell(j=>['#845436',gold,light,green,'#298276','#45a58a'][j],[
      [.346,.231,.219],[.356,.278,.268],[.383,.284,.272],[.405,.28,.265],
      [.466,.257,.252],[.474,.004,.004]],22)
    for(const s of [-1,1]){
      sweep(gold,[[.19*s,.398,.16],[.18*s,.538,.204],[.161*s,.687,.265]],.018,.018,[0,0,1],false,4,5)
    }
    oval('#296c5b',0,.698,.26,.204,.179,.046,0,12,6)
    grid(22,5,(u,v)=>{
      const a=u*turn,b=v*turn
      return [point((.204+.017*cos(b))*sin(a),.698+(.179+.017*cos(b))*cos(a),.26+.017*sin(b)),cos(b)>.1?light:gold]
    })
    for(const s of [-1,1])oval('#fa8d80',s*.066,.681,.313,.079,.036,.022,s*.24,8,4)
    oval(light,0,.68,.335,.025,.026,.018,0,6,4)
  },fabric)
}

function handbag(){
  return sculpt('잠시 자리를 비운 손님의 손가방',({sweep,shell,oval})=>{
    shell(j=>['#852e22','#d85b1b','#ff8025','#ff9e39','#ad3d1f','#78271a'][j],[
      [.472,.199,.126],[.492,.244,.155],[.664,.224,.141],[.742,.216,.13],
      [.752,.214,.103],[.753,.205,.004]],16)
    for(const f of [-1,1]){
      sweep('#ffebc7',[[-.123,.717,f*.095],[-.116,.85,f*.078],[0,.893,f*.078],[.116,.85,f*.078],[.123,.717,f*.095]],.022,.021,[0,0,1],false,9,6)
      oval(light,0,.68,f*.142,.047,.039,.011,0,8,5)
    }
  },fabric)
}

const jackets=['#4e6489','#97516e','#a86747','#4f806d','#754576','#4584a0','#ae6858','#625886']
function guest(i){
  const coat=jackets[i%8],skin=['#e6a07c','#fab794','#cc8763','#f9bb8a'][i%4]
  const hair=['#372631','#542d29','#675962','#2a2532','#543933','#654131','#2f2732','#362938'][i%8]
  return sculpt('식사하러 온 손님',tools=>{
    const {shell,oval,sweep}=tools
    shell(coat,[[.465,.172,.115],[.769,.156,.122],[.934,.212,.143],[.98,.132,.082]],14)
    shell(cream,[[.891,.161,.138],[.989,.123,.103]],12)
    oval(skin,0,1.131,-.021,.182,.187,.182,0,12,8)
    oval(hair,0,1.213,.013,.201,.182,.191,0,14,8)
    for(const f of [-1,1]){
      oval(skin,f*.174,1.13,-.021,.029,.04,.024,0,7,4)
      oval('#452631',f*.068,1.134,-.19,.015,.015,.01,0,6,4)
      sweep(coat,[[f*.135,.907,.015],[f*.251,.832,-.123],[f*.177,.846,-.333]],.084,.071,[0,0,1],false,7,6)
      oval(cream,f*.168,.846,-.347,.065,.045,.051,0,7,4)
      oval(skin,f*.151,.844,-.407,.049,.043,.071,0,8,4)
      sweep('#303248',[[f*.09,.546,0],[f*.117,.443,-.253],[f*.126,.079,-.273]],.094,.09,[1,0,0],false,6,5)
      oval('#44343f',f*.125,.068,-.315,.072,.06,.104,0,7,4)
    }
    if(i%2){
      oval(hair,0,1.279,.17,.12,.098,.113,0,10,6)
      centerpiece(tools,.096,1.334,.125,.057,'#ffb09a')
    }else{
      for(let j=-2;j<=2;j++)oval(hair,.053*j,1.285-.016*j*j,-.102,.065,.077,.079,-.27,8,4)
    }
    sweep('#aa5e53',[[-.037,1.081,-.191],[0,1.068,-.193],[.037,1.081,-.191]],.007,.006,[0,0,1],true,5,4)
  },fabric)
}

// 빈자리는 흰 +, 선택한 인원이 이어서 앉는 후보는 금빛 테두리,
// 단독 일행이 사용하는 원탁에 남은 의자는 × 표시로 구별한다.
function mark(closed,chosen){
  return sculpt(closed?'단독 사용':'빈 의자',({grid,panel})=>{
    if(chosen||closed)grid(28,1,(u,v)=>{
      const a=u*turn,r=chosen ? .26+.059*v : .216*v
      return [point(r*sin(a),.495,r*cos(a)),chosen?'#ffca32':'#612e4b']
    })
    for(const sign of [-1,1]){
      const a=sign*(closed?PI/4:0)+(sign>0&&!closed?PI/2:0)
      panel(chosen?'#fff19f':'#fffef4',[[-.148,-.039],[.148,-.039],[.148,.039],[-.148,.039]].map(([x,z])=>
        [x*cos(a)+z*sin(a),.507,z*cos(a)-x*sin(a)]))
    }
  },flat)
}

function tablePositions(count,aspect){
  const row=(n,z)=>Array.from({length:n},(_,i)=>[(i-(n-1)*.5)*4.31,z])
  if(count===3&&aspect>1.75)return row(3,0)
  if(count===3&&aspect<.52)return row(3,0).map(([x,y])=>[y,x])
  if(count===4&&aspect>2.32)return row(4,0)
  if(count===4)return [...row(2,-2.15),...row(2,2.15)]
  if(count===5&&aspect>.81&&aspect<1.29){
    return [[-3.08,-3.08],[3.08,-3.08],[0,0],[-3.08,3.08],[3.08,3.08]]
  }
  const positions=[...row(count===3?2:3,-1.91),...row(count===3?1:2,1.91)]
  return aspect<.81?positions.map(([x,y])=>[y,x]):positions
}

function frame(camera,aspect,positions){
  const extent=i=>Math.max(...positions.map(p=>Math.abs(p[i])))+2.37
  const tilt=.39,fov=23
  const d=Math.max(extent(0)/aspect,extent(1)*.95)/Math.tan(fov*PI/360)
  camera.clearViewOffset()
  camera.aspect=aspect;camera.fov=fov
  camera.position.set(0,.69+d*cos(tilt),.29+d*sin(tilt))
  camera.lookAt(0,.69,.29)
  camera.updateProjectionMatrix();camera.updateMatrixWorld()
}

// 일행을 선택해도 다음 수의 해답을 미리 알려 주지는 않는다.
// 요청과 빈 줄의 길이만 보여 주고, 실제 이동 좌석은 순수 모델과 일치시킨다.
function candidates(table,party){
  const set=new Set()
  if(!party||table.private||party.wants.length&&!party.wants.includes(table.id))return set
  for(let i=0;i<8;i++){
    const row=Array.from({length:party.private?8:party.size},(_,j)=>(i+j)%8)
    if(row.every(k=>table.seats[k]===null))for(const k of row)set.add(k)
  }
  return set
}

export function makeSpecial(scene){
  scene.background=new T.Color('#d6a781')
  const sun=at(scene,new T.DirectionalLight('#fff0d9',2.06),-5,11,4)
  sun.castShadow=true
  Object.assign(sun.shadow.camera,{left:-8,right:8,top:8,bottom:-8,near:.5,far:24})
  sun.shadow.mapSize.set(1024,1024);sun.shadow.normalBias=.009;sun.shadow.bias=-.00038
  at(scene,new T.DirectionalLight('#c3edff',.88),4,3,-5)
  scene.add(new T.HemisphereLight('#fffbea','#e1bcb2',1.7))
  floor(scene)

  const table=roundTable(),rug=carpet(),seat=chair(),bag=handbag()
  const marks=[mark(false,false),mark(false,true),mark(true,false)]
  const guests=jackets.map((_,i)=>guest(i))
  const signs=new Map()
  function sign(text){
    if(!signs.has(text)){
      const material=decal((g,w,h)=>{
        g.fillStyle='#512538';g.beginPath();g.roundRect(5,5,w-10,h-10,h/2);g.fill()
        g.lineWidth=6;g.strokeStyle='#ffe3aa';g.stroke()
        words(g,text,w/2,h/2+3,69,'#fff8eb',w-43)
      },336,112)
      material.map.minFilter=T.LinearFilter
      signs.set(text,material)
    }
    return signs.get(text)
  }
  const room=Array.from({length:5},()=>{
    const root=group(scene)
    horizontal(root,rug,4.29,4.29,.008)
    root.add(table.clone())
    const plaque=plane(root,sign('만석'),0,.965,0,1.55,.52)
    const chairs=Array.from({length:8},(_,j)=>{
      const a=j*turn/8
      const pivot=group(root)
      pivot.rotation.y=a
      const place=group(pivot,0,0,1.584)
      place.add(seat.clone())
      const person=guests[0].clone(),symbol=marks[0].clone()
      symbol.rotation.y=-a
      symbol.position.z=-.046
      place.add(person,symbol)
      return {place,person,symbol}
    })
    return {root,chairs,plaque}
  })
  let previous='',spots=[],choices,placement
  return function({s,t=0,camera,aspect,move=null,selected='',drag=null,reduced=false}){
    const id=drag?.id||selected
    const key=[s.level,s.seed,s.done.map(d=>d.id+d.target).join(','),id,move?.id,move?.target].join('/')
    if(previous!==key){
      previous=key
      const party=s.parties.find(p=>p.id===id)
      choices=s.tables.map(table=>candidates(table,party))
      spots=status(s).targets.map(({id})=>({id,x:0,y:.92,z:0}))
      placement=null
      if(move){
        const after=JSON.parse(JSON.stringify(s))
        if(act(after,move.id,move.target).ok)placement=after.done.at(-1)
      }
    }
    const positions=tablePositions(s.tables.length,aspect)
    frame(camera,aspect,positions)
    const f=reduced?1:move?.f??0
    for(const [i,{root,chairs,plaque}] of room.entries()){
      const info=s.tables[i]
      root.visible=!!info
      if(!info)continue
      const [x,z]=positions[i]
      root.position.set(x,0,z)
      const pin=spots.find(q=>q.id===info.id)
      if(pin){pin.x=x;pin.z=z}
      const moving=placement?.target===info.id
      plaque.visible=!pin||!!move
      if(plaque.visible){
        const left=info.seats.filter(v=>v===null).length
        const line=moving?s.parties.find(p=>p.id===placement.id).name+'팀 안내':
          info.name+(info.private?' 단독':!left?' 만석':pin?'':' 여유')
        plaque.material=sign(line)
        plaque.quaternion.copy(camera.quaternion)
        plaque.position.y=.965+(moving ? .23*sin(PI*f) : 0)
      }
      for(const [j,{place,person,symbol}] of chairs.entries()){
        const rank=moving?placement.seats.indexOf(j):-1
        const arrival=rank<0?1:ease(f,.09+.032*rank,.81+.031*rank)
        const occupant=rank<0?info.seats[j]:placement.id
        const empty=occupant===null,chosen=!move&&choices[i].has(j)
        const reserved=occupant==='away'
        place.position.z=1.584+.205*sin(PI*arrival)
        symbol.visible=empty
        if(empty){
          symbol.geometry=marks[info.private?2:chosen?1:0].geometry
          symbol.scale.setScalar(chosen&&!reduced?1+.056*sin(t*4):1)
        }
        person.visible=!empty&&arrival>.001
        if(!person.visible)continue
        const phase=s.seed%31+i*10+j
        const variant=occupant==='here'?phase%8:(Number(occupant.slice(1))+j%2*3)%8
        person.geometry=reserved?bag.geometry:guests[variant].geometry
        person.rotation.y=reserved ? .18 : reduced ? 0 : .11*sin(phase+t*.91)+.23*(1-arrival)
        person.position.y=reserved?0:(reduced?0:.008*sin(phase+t*2))+.45*(1-arrival)
        person.scale.setScalar(arrival)
      }
    }
    return {spots}
  }
}
