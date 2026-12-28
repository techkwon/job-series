import * as T from './vendor/three.module.js'
import {makeMinjae,sculpt} from './minjae.js'
import {makeSora} from './sora.js'
import {makeProduct} from './sku.js'
import {at,view,mix,ease,plane,decal,words,mat} from './kit.js'

const {sin,cos,PI}=Math,TAU=PI*2
const wood='#9c5d44',oak='#ce885a',ink='#2a3944',ivory='#fff0ce',teal='#278980',gold='#ffbb37'
const cube=new T.BoxGeometry(),sphere=new T.SphereGeometry(1,9,7),tube=new T.CylinderGeometry(1,1,1,20)
const petal=new T.SphereGeometry(1,6,4)
const lit=new T.MeshStandardMaterial({roughness:.76})
const pale=new T.MeshBasicMaterial()
const vec=(...a)=>new T.Vector3(...a)
const up=vec(0,1,0)
function shape(parent,geo,c,x,y,z,w,h,d,unlit=false){
  const m=at(parent,new T.Mesh(geo,mat(c,!unlit)),x,y,z)
  m.scale.set(w,h,d)
  return m
}

// 움직이지 않는 집기와 벽의 세부 장식을 모양별로 묶는다.
function setDress(scene){
  const batches=new Map(),o=new T.Object3D()
  let seed=607
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
  function add(geo,c,x,y,z,w,h,d,a=/** @type {number|T.Quaternion} */(0),bright=false){
    o.position.set(x,y,z)
    o.scale.set(w,h,d)
    if(typeof a==='number')o.rotation.set(0,0,a)
    else o.quaternion.copy(a)
    o.updateMatrix()
    const k=geo.id*2+Number(bright)
    if(!batches.has(k))batches.set(k,{geo,bright,rows:[]})
    batches.get(k).rows.push([o.matrix.clone(),new T.Color(c)])
  }
  const block=(...a)=>add(cube,...a),orb=(...a)=>add(sphere,...a)
  const cyl=(c,x,y,z,r,h)=>add(tube,c,x,y,z,r,h,r)
  function rod(c,start,end,r){
    const a=vec(...start),b=vec(...end),mid=a.clone().lerp(b,.5)
    add(tube,c,mid.x,mid.y,mid.z,r,a.distanceTo(b),r,new T.Quaternion().setFromUnitVectors(up,b.sub(a).normalize()))
  }
  function finish(){
    for(const {geo,bright,rows} of batches.values()){
      const m=new T.InstancedMesh(geo,bright?pale:lit,rows.length)
      rows.forEach(([matrix,c],i)=>{m.setMatrixAt(i,matrix);m.setColorAt(i,c)})
      scene.add(m)
    }
  }
  function label(text,x,y,z,w,h,bg=teal,fg=ivory){
    const painted=decal((g,width,height)=>{
      g.fillStyle=bg;g.fillRect(0,0,width,height)
      g.strokeStyle=fg;g.lineWidth=3;g.strokeRect(9,9,width-18,height-18)
      words(g,text,width/2,height*.53,Math.round(height*.53),fg,width*.92)
    },768,Math.round(768*h/w))
    plane(scene,painted,x,y,z,w,h)
  }
  function blooms(x,y,z,r,palette){
    const flower=(...a)=>add(petal,...a)
    cyl('#b9654f',x,y+.106*r,z,.133*r,.21*r)
    cyl('#f39462',x,y+.198*r,z,.146*r,.044*r)
    for(let j=0;j<11;j++){
      const a=j*2.4,dx=r*.142*cos(a),dz=r*.14*sin(a)
      const top=y+(.397+.158*rand())*r
      rod('#53724e',[x,y+.195*r,z],[x+dx,top,z+dz],.009*r)
      flower(j%2?'#668958':'#74aa62',x+dx*.78,top-r*.096,z+dz*.77,.045*r,.105*r,.032*r,-cos(a))
      for(let k=0;k<5;k++){
        const b=k*TAU/5
        flower(palette[j%palette.length],x+dx+.041*r*cos(b),top+.041*r*sin(b),z+dz,.042*r,.026*r,.026*r,b)
      }
      flower('#ffbc38',x+dx,top,z+dz+.018*r,.026*r,.026*r,.021*r)
    }
  }
  function floor(y=0){
    for(let i=-8;i<=14;i++)block([oak,'#d89762','#bb805a'][Math.abs(i)%3],0,y-.04,i*.32,12,.08,.318)
  }
  function counter(){
    block(wood,0,.383,.633,5,.756,.6)
    for(let i=-14;i<15;i++)block(i%2?'#ce915f':'#e2a878',i*.15,.39,.952,.145,.742,.043)
    block('#744732',0,.774,.64,5,.068,.751)
    block('#f2bf82',0,.818,.64,5,.046,.758)
  }
  return {block,orb,cyl,rod,label,floor,counter,blooms,rand,finish}
}

let shade
function shadow(parent,x,y,z,w,d){
  if(!shade){
    shade=decal((g,width,height)=>{
      const gradient=g.createRadialGradient(64,64,0,64,64,64)
      gradient.addColorStop(0,'rgba(45,21,32,.48)')
      gradient.addColorStop(.48,'rgba(45,21,32,.29)')
      gradient.addColorStop(1,'rgba(45,21,32,0)')
      g.fillStyle=gradient
      g.fillRect(0,0,width,height)
    },128,128)
    shade.alphaTest=0
    shade.depthWrite=false
  }
  const ellipse=plane(parent,shade,x,y,z,w,d)
  ellipse.rotation.x=-PI/2
  return ellipse
}

function product(parent,id,h,x,y,z){
  const p=at(parent,makeProduct(id),x,y,z)
  p.scale.setScalar(h/.5)
  return p
}
function person(group,name,x,z,scale=1,yaw=0){
  const a=name==='sora'?makeSora():makeMinjae()
  at(group,a.root,x,0,z)
  a.root.scale.setScalar(scale)
  a.root.rotation.y=yaw
  shadow(a.root,0,.013,.06,.794,.524)
  return a
}
function target(actor,x,y,z){
  return actor.root.worldToLocal(vec(x,y,z)).toArray()
}
function paint(node,c,preserve=false){
  node.geometry=node.geometry.clone()
  const col=new T.Color(c),attr=node.geometry.attributes.color
  for(let i=0;i<attr.count;i++){
    if(preserve&&attr.getX(i)>.61&&attr.getY(i)>.34)continue
    const f=.67+.39*attr.getY(i)
    attr.setXYZ(i,col.r*f,col.g*f,col.b*f)
  }
}
function spectacles(actor){
  actor.head.add(sculpt('둥근 안경',({grid,sweep})=>{
    for(const s of [-1,1]){
      grid(28,6,(u,v)=>{
        const a=u*TAU,b=v*TAU
        return [vec(s*(.054+.043*cos(a))+.003*cos(a)*sin(b),-.032+.029*sin(a)+.003*sin(a)*sin(b),
          .149-.012*cos(a)+.003*cos(b)),ink]
      })
      sweep(ink,[[s*.096,-.029,.136],[s*.129,-.022,.092],[s*.141,-.018,0]],.0035)
    }
    sweep(ink,[[-.012,-.028,.161],[0,-.022,.163],[.012,-.028,.161]],.003)
  }))
}
function light(group,day){
  const dawn=day===4
  group.add(new T.HemisphereLight(dawn?'#9eaeff':'#fff3db',dawn?'#a6686a':'#ffd3b2',dawn?.96:1.62))
  at(group,new T.DirectionalLight(dawn?'#ffbc77':'#ffeacf',dawn?1.29:1.78),-2.6,3.8,2.9)
  at(group,new T.DirectionalLight(dawn?'#819bff':'#ffd589',dawn?1.46:1.1),3.8,3.8,-2.6)
}
function frame(camera,aspect,t,x,y,width,height,pan=.17){
  const d=3.15
  const counter=innerHeight<=550&&aspect>1.27&&height<2
  const depth=counter?height*1.28:height
  view(camera,aspect,[x+pan*cos(t*.37),y+.18+.035*sin(t*.5),d+.12*cos(.33*t)],
    [x,y,.09],2*Math.atan(depth/(d*2))*180/PI,width,counter?.184:.088)
}

function greeting(from,to,k){
  return from.map((pos,i)=>mix(pos,to[i],k))
}
function library(scene,s){
  const {block,orb,rod,label,floor,rand}=s
  floor()
  block('#fce3bd',0,1.7,-1.39,12,6,.1)
  const palette=['#529b9f','#d65358','#efba5b','#8e6d9f','#eb956e','#70a486']
  for(let col=-2;col<=2;col++){
    const x=col*1.397
    block('#8c5946',x,1.45,-1.214,1.39,2.9,.114)
    for(const sign of [-1,1])block(oak,x+sign*.667,1.45,-1.07,.055,2.9,.33)
    for(let j=0;j<7;j++){
      const y=.1+j*.45
      block(oak,x,y,-1.049,1.36,.055,.36)
      for(let k=-7;k<=7;k++){
        const h=.219+rand()*.158,px=x+k*.084
        block(palette[Math.floor(rand()*6)],px,y+.03+h*.5,-1,.078,h,.208)
        block(ivory,px,y+.074,-.894,.066,.019,.007)
        block('#ffdf96',px,y+h-.02,-.893,.044,.031,.008)
      }
    }
  }
  block('#6c4135',0,1.944,-.814,1.461,.33,.128)
  label('강변 작은도서관',0,1.944,-.741,1.414,.284)
  for(const side of [-1,1]){
    rod(ink,[1.19*side,2.9,-.51],[1.19*side,1.87,-.51],.009)
    orb('#e68a48',1.19*side,1.861,-.51,.161,.091,.162)
    orb('#fff5ab',1.19*side,1.822,-.51,.119,.059,.121,0,true)
  }
  const reader=person(scene,'reader',-.373,.061,1,.63)
  const librarian=person(scene,'sora',.397,.008,.982,-.71)
  spectacles(librarian)
  const book=product(scene,0,.314,.21,.92,.357)
  return (t,aspect,camera,reply)=>{
    const offer=ease(t,.32,1.75),receive=ease(t,1.28,2.27),take=ease(t,2.28,3.61)
    const x=.19-.17*offer-.263*take,y=1.172-.094*offer+.053*take+.012*sin(3*t)
    const z=.375+.045*sin(offer*PI)-.031*take
    book.position.set(x,y-.157,z)
    book.rotation.set(-.044,-.21+.36*take,-.046+.102*take)
    const grip=(a,hand,to,v)=>vec(...hand).lerp(vec(...target(a,...to)),v).toArray()
    reader.animate(t,{smile:.41+.59*receive,talk:.71*(1-offer),pitch:.048+.245*receive-.126*take-.13*reply,
      yaw:-.56*reply,
      left:grip(reader,[-.211,.88,.26],[x-.125,y-.063,z+.012],receive),
      right:grip(reader,[.23,.94,.27],[x+.067+.059*take,y-.146+.081*take,z+.008],receive)})
    librarian.animate(t+.42,{smile:.81+.17*reply,pitch:.247-.113*take-.076*reply,talk:.78*offer*(1-take)+.5*reply,
      yaw:.31*reply,waveSide:1,wave:reply,
      left:grip(librarian,[-.19,.891,.202],[x-.103,y+.087,z-.018],1-take),
      right:greeting(grip(librarian,[.16,.912,.22],[x+.115,y+.036,z],1-take),[.373,1.442,.203],reply)})
    frame(camera,aspect,t,-.044*take+.04*reply,1.256,1.684+.278*reply,2.041)
  }
}

function raincoat(actor,pocketColor){
  const {root,head}=actor
  root.getObjectByName('shirt').removeFromParent()
  root.getObjectByName('body').add(sculpt('노란 비옷',({shell,oval,sweep})=>{
    shell(gold,[[-.165,.215,.16],[-.151,.219,.164],[.28,.18,.14],[.389,.218,.137],
      [.441,.188,.125],[.496,.093,.102],[.58,.087,.093]])
    shell(ivory,[[-.128,.218,.164],[-.105,.216,.164]])
    sweep('#dd8315',[[0,.479,.111],[0,.315,.143],[0,.027,.155],[0,-.148,.165]],.004)
    for(let j=0;j<5;j++)oval(ink,0,.349-j*.103,.144+j*.006,.014,.014,.008)
    for(const side of [-1,1]){
      oval(pocketColor,side*.104,.03,.123,.06,.051,.018)
      sweep(ivory,[[side*.05,.054,.158],[side*.108,.055,.14],[side*.156,.055,.11]],.009)
    }
  }))
  const tag=decal((g,w,h)=>{
    g.fillStyle='#fffbe5';g.fillRect(0,0,w,h)
    words(g,'돌봄',w*.5,h*.52,72,'#14575a')
  },184,88)
  const staff=plane(root.getObjectByName('body'),tag,.083,.29,.125,.115,.057)
  staff.rotation.y=.371
  head.add(sculpt('비옷의 모자',({shell,sweep,oval})=>{
    shell(gold,[[-.214,.155,.158,-.014,0,.52],[-.135,.194,.176,-.009,0,.71],
      [.022,.208,.226,-.012,0,.82],[.092,.196,.234,-.012,0,.7],
      [.154,.173,.193,-.004],[.211,.115,.115,-.003],[.239,0,0]])
    oval(gold,0,.139,.083,.166,.057,.155)
    for(const side of [-1,1]){
      sweep('#f29121',[[side*.073,-.214,.124],[side*.137,-.116,.124],
        [side*.157,.01,.145],[side*.139,.075,.173],[0,.087,.186]],.012)
    }
  }))
  for(const part of root.children){
    if(part.name==='sleeve'||part.name==='forearm')paint(part,'#ffbe26')
    if(part.name==='sneaker')paint(part,pocketColor)
  }
}

function rain(scene,s){
  const {block,orb,label,rand,blooms}=s
  block('#a2cada',0,1.7,-1.039,14,6,.19)
  block('#7499aa',0,-.057,0,12,.111,10)
  block('#dfb486',0,-.039,-.94,12,.086,1.7)
  for(let k=-4;k<=4;k++){
    const x=1.81*k
    block(teal,x,1.209,-.873,1.78,2.41,.144)
    block('#ffc789',x,1.332,-.781,1.61,1.779,.05)
    for(let i=-3;i<=3;i++){
      const px=x+.218*i
      block(wood,px,.777,-.713,.214,.478,.12)
      block('#96583c',px,.778,-.634,.193,.448,.052)
      block([teal,'#ffd451','#cf6671'][Math.abs(i)%3],px,.664,-.57,.158,.145,.064)
      block(ivory,px,.68,-.533,.097,.044,.01)
      orb('#d4ebbf',px,1.22+rand()*.172,-.66,.057,.057,.057)
    }
  }
  for(let i=-16;i<=16;i++){
    const c=i%2?'#438b89':ivory
    block(c,.245*i,2.372,-.321,.245,.116,1.29)
    orb(c,.245*i,2.316,.303,.122,.101,.04)
  }
  label('달빛 돌봄교실',0,2.083,-.63,1.412,.253,'#31686f')
  for(const sign of [-1,1])blooms(1.159*sign,0,-.164,.991,['#ff868e','#ffffac'])
  for(let j=0;j<35;j++)orb('#a3c5d4',(rand()-.5)*5,.006,.15+rand()*2.6,.088+.231*rand(),.007,.077)
  const twins=[-1,1].map(k=>{
    const actor=person(scene,'teacher',k*.337,0,1,-k*.063)
    raincoat(actor,k<0?'#ed7034':'#159d9f')
    if(k>0)spectacles(actor)
    return actor
  })
  const drops=Array.from({length:162},()=>[rand()*5-2.5,rand()*3,.31+rand()*1.26])
  const shower=new T.InstancedMesh(cube,new T.MeshBasicMaterial({color:'#ddf7ff',opacity:.53,transparent:true,depthWrite:false}),drops.length)
  const dummy=new T.Object3D()
  dummy.rotation.z=-.14
  dummy.scale.set(.004,.078,.003)
  shower.frustumCulled=false
  scene.add(shower)
  return (t,aspect,camera,reply)=>{
    twins.forEach((a,i)=>{
      const k=i?1:-1,phase=t+i*.39,step=ease(t,.38,3.94)
      a.root.position.set(k*.358+.009*sin(phase*5),0,-.193+step*.867+i*.039)
      const hi=greeting([k*.253,.741,.067],[k*.328,1.454+.045*sin(phase*4),.217],reply)
      a.animate(phase,{walk:.76*sin(step*PI),smile:.93,talk:i===0?.63*(1-ease(t,2,3)):.53*reply,
        waveSide:k,wave:i?0:reply,left:i||!reply?undefined:hi,
        right:i&&reply?greeting([.273,.764,.135],[.08,1.162,.205],reply):undefined,
        pitch:-.091+.029*cos(3*t),yaw:-k*.41*sin(PI*ease(t,.21,3.53))})
    })
    drops.forEach(([x,y,z],j)=>{
      const h=((y-2.65*t)%3+3)%3
      dummy.position.set(x+.14*h,h,z)
      dummy.updateMatrix()
      shower.setMatrixAt(j,dummy.matrix)
    })
    shower.instanceMatrix.needsUpdate=true
    frame(camera,aspect,t,0,1.219,1.976+.701*reply,2.712,.082)
  }
}

function gym(scene,s){
  const {block,cyl,rod,floor,label}=s
  floor()
  block('#fbdaab',0,2,-1.574,13,6,.151)
  block('#6a958d',0,.713,-1.481,13,1.42,.047)
  block('#cc6141',0,1.48,-1.458,13,.076,.053)
  for(let j=-5;j<=5;j++){
    block(wood,j*.91-.25,1.727,-1.426,.085,3.46,.11)
    block('#64999f',j*.91+.207,2.4,-1.43,.76,1.1,.067)
    block('#aadddd',j*.91+.207,2.4,-1.388,.724,1.022,.045,0,true)
    block(ivory,j*.91+.207,2.36,-1.36,.740,.03,.04)
  }
  label('노을 체육관',-.646,2.21,-1.24,1.13,.281,'#ac4a32')
  block(wood,-.24,.361,-.738,2.41,.076,.47)
  for(const k of [-1,1])block(ink,-.24+k*.86,.176,-.72,.105,.35,.31)
  cyl('#78b5bf',-1.147,.574,-.676,.067,.352)
  cyl('#355166',-1.147,.765,-.676,.057,.041)
  shadow(scene,.206,.406,-.646,.326,.217)
  const old=product(scene,2,.245,.206,.404,-.646)
  old.scale.y*=.64
  old.children[0].material=old.children[0].material.clone()
  old.children[0].material.color.set('#937064')
  const hx=.647,hy=1.902,hz=-.136
  block(ink,hx,1.36,-.66,.107,2.72,.084)
  block('#f0ebe1',hx,2.148,-.484,1.018,.69,.049)
  for(const k of [-1,1]){
    block('#c65031',hx+.225*k,2.045,-.446,.018,.318,.022)
    block('#c65031',hx,2.045+.151*k,-.446,.464,.019,.022)
  }
  block('#cd4b24',hx,hy,-.392,.137,.041,.146)
  const hoop=shape(scene,new T.TorusGeometry(.228,.016,8,38),'#d64620',hx,hy,hz,1,1,1)
  hoop.rotation.x=PI/2
  for(let k=0;k<12;k++)for(const d of [-1,1]){
    const a=TAU*k/12,b=a+d*.62
    rod(ivory,[hx+.226*cos(a),hy,hz+.226*sin(a)],[hx+.152*cos(b),hy-.322,hz+.152*sin(b)],.004)
  }
  const athlete=person(scene,'player',-.602,.18,1.013,.814)
  const body=athlete.root.getObjectByName('body')
  body.getObjectByName('shirt').removeFromParent()
  body.add(sculpt('체육관 유니폼',({shell,panel})=>{
    shell('#edb895',[[.416,.065,.062],[.587,.061,.053]])
    shell('#b13d34',[[-.086,.186,.127],[.281,.175,.13],[.394,.219,.127],[.446,.188,.102],[.46,.071,.076]])
    shell(ivory,[[.436,.201,.113],[.456,.091,.08]])
    panel(ivory,[[-.055,.314,.134],[.042,.314,.134],[.042,.294,.134],[-.055,.294,.134]])
    panel(ivory,[[.012,.3,.134],[.041,.3,.134],[-.012,.161,.134],[-.044,.161,.134]])
  }))
  for(const p of athlete.root.children)if(p.name==='sleeve')paint(p,'#fffcdb')
  const ball=product(scene,2,.238,-.25,.984,.396)
  const center=at(scene,new T.Group()),mark=shadow(scene,0,.01,0,.34,.22)
  center.add(ball)
  ball.position.set(0,-.119,0)
  return (t,aspect,camera,reply)=>{
    const raise=ease(t,.57,1.64),reach=ease(t,1.24,1.69),recover=ease(t,1.831,2.26)
    const dt=Math.max(0,t-1.7),release=[-.143,1.754,.344]
    const x=-.246+.103*reach,y=1.03+.724*raise,z=.501-.157*raise
    const cheer=ease(t,2.304,2.81)-.62*ease(t,3.13,3.753)
    athlete.root.rotation.y=.814-.48*reply
    athlete.root.position.x=-.602+.145*reply
    const pose=sign=>target(athlete,x+sign*.059-recover*(sign<0?.541:.116),
      y-.038-.83*recover+(sign<0?.544:.198)*cheer,z-sign*.096+.08*recover)
    athlete.animate(t,{left:greeting(pose(-1),[-.239,1.339,.26],reply),right:greeting(pose(1),[.281,1.279,.23],reply),
      pitch:-.123-.224*raise+.43*recover-.19*reply,smile:.22+recover*.78,yaw:.235-.51*reply,
      talk:sin(PI*ease(t,2.56,3.5))+.6*reply})
    if(!dt)center.position.set(x,y,z)
    else{
      const time=Math.min(dt,.986)
      const u=Math.min(1.16,time/.595)
      center.position.set(mix(release[0],hx,u),Math.max(.123,release[1]+3.163*time-4.89*time*time),mix(release[2],hz,u))
      if(dt>.986)center.position.y=.123+Math.abs(sin((dt-.986)*6.42))*.378*Math.exp(-1.88*(dt-.986))
    }
    center.rotation.x=-Math.min(dt,1.7)*5
    mark.position.set(center.position.x,.01,center.position.z)
    mark.visible=center.position.y<.831
    frame(camera,aspect,t,.072-.153*reply,1.435-.105*reply,2.433-.277*reply,2.895-.346*reply,.104)
  }
}


function florist(scene,s){
  const {block,counter,orb,blooms,label,rod}=s
  counter()
  shadow(scene,.403,.847,.574,.441,.313)
  shadow(scene,-.014,.847,.509,.281,.17)
  block('#f5c487',0,1.9,-1.367,10,5,.159)
  const palette=['#fff0cf','#ffbc36','#d24462','#ff907b']
  for(const side of [-1,1]){
    block('#98ba91',side*1.46,1.38,-1.19,1.47,2.92,.16)
    for(let j=0;j<3;j++){
      const y=.258+j*.674
      block(wood,1.12*side,y,-.832,1.5,.052,.582)
      for(let n=side===1&&j===2?1:0;n<3;n++)blooms(side*(.509+n*.499),y+.027,-.779,n%2?1.09:.886,palette)
    }
    blooms(side*.873,.844,.525,.874,palette)
  }
  for(let i=-10;i<11;i++){
    const x=.189*i,y=2.046+.12*cos(x*3.53)
    rod(ink,[x,y,-.425],[x+.189,2.046+.12*cos((x+.189)*3.53),-.425],.004)
    orb('#fff2a9',x,y-.032,-.421,.023,.034,.023,0,true)
  }
  label('강변 꽃집',.481,1.766,-.446,.764,.219,'#a94051')
  const owner=person(scene,'sora',-.195,.064,.984,.165)
  product(scene,1,.184,-.014,.844,.509)
  const teddy=product(scene,4,.414,.402,.844,.59)
  teddy.rotation.y=-.221
  const kettle=at(scene,new T.Group())
  kettle.add(sculpt('첫 커피',({shell,oval,sweep})=>{
    shell('#357e85',[[-.122,0,0],[-.118,.115,.115],[-.067,.122,.122],[.083,.086,.086],[.091,.091,.091]])
    oval(ivory,0,.096,0,.09,.022,.09)
    oval(wood,0,.118,0,.031,.022,.031)
    sweep('#285359',[[-.089,.062,0],[-.179,.065,0],[-.182,-.052,0],[-.101,-.074,0]],.014)
    sweep('#387c86',[[.09,-.078,0],[.15,-.043,0],[.187,.065,0],[.229,.072,0]],.023,.023,[0,0,1],t=>1.44-.97*t)
  }))
  const stream=shape(scene,tube,'#602f21',-.014,1,.509,.005,0,.005)
  const coffee=shape(scene,tube,'#562418',-.014,.92,.509,.066,.003,.066)
  const steam=Array.from({length:3},()=>shape(scene,sphere,'#fff6cd',0,0,.51,.009,.025,.008,true))
  return (t,aspect,camera,reply)=>{
    const pour=ease(t,.51,1.36)-ease(t,3.023,3.914)
    kettle.rotation.z=-.62*pour
    kettle.position.set(-.288+.054*pour,1.123+.072*pour-.153*ease(t,3.935,4.938),.509)
    const tip=kettle.localToWorld(vec(.229,.072,0))
    const hand=kettle.localToWorld(vec(-.18,.008,0))
    coffee.position.y=.886+.122*ease(t,1.08,3.64)
    stream.visible=pour>.56
    stream.position.set(tip.x,(tip.y+coffee.position.y)/2,tip.z)
    stream.scale.y=tip.y-coffee.position.y
    owner.animate(t,{smile:.43+.57*ease(t,2.145,3.891),pitch:.339-.183*ease(t,3.6,5.21)-.116*reply,
      yaw:.38*ease(t,3.257,4.95)-.712*reply,talk:.48*reply,waveSide:1,wave:reply,
      left:target(owner,hand.x,hand.y,hand.z),right:greeting(target(owner,.108,.927,.492),[.266,1.424,.231],reply)})
    steam.forEach((m,i)=>{
      const p=(t*.831+i/3)%1
      m.position.set(-.018+.023*sin(p*6+i),1.043+.183*p,.509+.012*i)
      m.scale.setScalar(.009*sin(p*PI)*ease(t,2.1,3.51))
      m.scale.y*=2.1
    })
    frame(camera,aspect,t,.031,1.287,1.793,1.637,.171)
  }
}

function tailor(scene,s){
  const {block,counter,orb,cyl,rod,label,rand}=s
  counter()
  // 푸른 새벽 거리와 다섯 시를 가리키는 시계
  block('#513e58',0,1.77,-1.491,11,5,.134)
  const sky=decal((g,w,h)=>{
    const grad=g.createLinearGradient(0,0,0,h)
    grad.addColorStop(0,'#142858')
    grad.addColorStop(.39,'#545494')
    grad.addColorStop(.62,'#e58e88')
    grad.addColorStop(1,'#ffd299')
    g.fillStyle=grad;g.fillRect(0,0,w,h)
  })
  plane(scene,sky,.84,1.569,-1.308,2.75,1.894)
  shadow(scene,.347,.846,.554,.682,.375)
  shadow(scene,-.542,.846,.52,.841,.361)
  for(let i=0;i<70;i++)orb('#ffedcd',-.49+rand()*2.64,1.42+rand(),-1.285,.005,.005,.003,0,true)
  for(let i=0;i<10;i++){
    const x=-.442+.284*i,h=.481+rand()*.661
    block('#343954',x,.617+h/2,-1.25,.28,h,.07)
    for(let k=0;k<2;k++)for(let j=0;j<3;j++)block(rand()>.79?'#ffb46b':'#4c5481',
      x-.063+k*.119,h+.489-j*.158,-1.192,.058,.081,.034,0,true)
  }
  for(const x of [-.561,.832,2.248])block(wood,x,1.526,-1.091,.074,1.97,.112)
  block(wood,.84,1.79,-1.091,2.88,.054,.101)
  label('달빛 수선집',.573,1.783,-.761,.848,.219,'#293351','#fff0c3')
  for(let i=0;i<2;i++){
    const y=.716+.53*i
    block(wood,-1.308,y,-.847,1.401,.064,.515)
    for(let j=0;j<7;j++){
      const x=-1.829+j*.18
      cyl(ivory,x,y+.18,-.81,.038,.306)
      cyl(['#c98452','#467c74','#dbbd84','#af5756'][j%4],x,y+.179,-.811,.079,.237)
    }
  }
  orb(wood,-.737,1.837,-1.07,.222,.222,.03)
  orb(ivory,-.737,1.837,-1.037,.206,.206,.014)
  for(let j=0;j<12;j++)orb(ink,-.737+.182*sin(j*PI/6),1.837+.182*cos(j*PI/6),-1.014,.009,.009,.004)
  rod(ink,[-.737,1.837,-1.01],[-.737,1.995,-1.01],.009)
  rod(ink,[-.737,1.837,-1.008],[-.672,1.724,-1.008],.013)
  // 재봉틀, 실, 접힌 천, 작업등
  const body='#38575f'
  block(body,-.538,.879,.519,.586,.066,.282)
  block(body,-.729,.999,.533,.146,.279,.173)
  block(body,-.527,1.157,.535,.542,.112,.171)
  block(body,-.315,1.094,.535,.103,.133,.161)
  block('#e6cb89',-.522,1.169,.624,.508,.014,.008)
  orb(ink,-.819,1.137,.542,.036,.078,.079)
  rod('#c8cfcc',[-.312,1.014,.543],[-.312,.923,.543],.005)
  cyl(ivory,-.573,1.258,.523,.027,.087)
  cyl('#be5e47',-.573,1.259,.523,.036,.062)
  block('#b86b6b',-.357,.92,.556,.301,.011,.261)
  block('#e99989',-.336,.929,.577,.278,.008,.233)
  cyl(ink,-.925,.863,.424,.108,.043)
  rod(ink,[-.923,.875,.425],[-1.171,1.309,.437],.017)
  rod(ink,[-1.171,1.309,.437],[-.757,1.544,.471],.017)
  orb('#e09757',-.735,1.528,.465,.143,.099,.143)
  orb('#ffedb1',-.735,1.471,.465,.115,.067,.114,0,true)
  at(scene,new T.PointLight('#ffa764',1.061,1.863),-.655,1.445,.665)
  const owner=person(scene,'sora',-.089,.063,1,-.029)
  spectacles(owner)
  paint(owner.head.getObjectByName('밤색 단발과 꽃 머리핀'),'#756369',true)
  for(const piece of owner.root.children)if(piece.name==='sleeve'||piece.name==='forearm')paint(piece,'#4d777e')
  paint(owner.root.getObjectByName('살구색 가디건과 꽃 목걸이'),'#4d777e',true)
  const radio=product(scene,5,.321,.347,.842,.554)
  radio.rotation.y=-.159
  shape(radio,cube,ink,-.128,.458,.068,.105,.021,.043)
  const power=shape(radio,cube,gold,-.153,.48,.068,.053,.032,.043)
  const led=shape(scene,sphere,'#ffc06c',.458,1.05,.679,.009,.009,.007,true)
  const light=at(scene,new T.PointLight('#ffb064',0,1.6),.34,1.298,.844)
  const waves=[0,1,2].map(i=>shape(scene,new T.TorusGeometry(.084+i*.068,.005,5,19,1.042),'#ffe696',.448,1.159,.634,1,1,1,true))
  return (t,aspect,camera,reply)=>{
    const turn=ease(t,.443,1.53),on=ease(t,1.03,1.613),listen=ease(t,1.74,3.89)
    const reach=turn-.83*listen
    const thank=reply*(.083+.07*sin(t*3.8))
    owner.animate(t,{smile:.132+.853*listen,pitch:.326-.401*listen+thank,yaw:-.149+.548*turn-.198*listen-.19*reply,
      talk:.43*sin(PI*ease(t,3.819,5.53))+.48*reply,
      left:greeting(target(owner,-.227,.97,.445),[-.056,1.163,.181],reply),
      right:greeting(target(owner,.051+.21*reach-.124*listen,.946+.244*reach+.099*listen,.394+.21*reach-.211*listen),
        [.077,1.109,.195],reply)})
    power.position.x=-.153+.05*on
    led.visible=on>.56
    light.intensity=.27*on+.064*on*sin(t*5.445)
    waves.forEach((m,i)=>{
      m.rotation.z=.174
      m.visible=on>.485&&((t*1.06-i*.154)%1)>.238
    })
    frame(camera,aspect,t,.011+.042*listen,1.322,1.991-.117*listen,1.928-.091*listen,.099)
  }
}

const locations=[library,rain,gym,florist,tailor]
export function makeTomorrow(scene){
  const sets=[]
  let last
  return ({t,day,aspect,camera,reply=-1})=>{
    if(!sets[day]){
      const group=at(scene,new T.Group()),s=setDress(group)
      light(group,day)
      const draw=locations[day](group,s)
      s.finish()
      sets[day]={group,draw}
    }
    const current=sets[day]
    if(last!==current){
      if(last)last.group.visible=false
      current.group.visible=true
      scene.background=new T.Color(['#f3cca1','#9dc2cc','#edc590','#ffdb95','#273054'][day])
      last=current
    }
    current.draw(t,aspect,camera,ease(reply,0,.615))
  }
}

