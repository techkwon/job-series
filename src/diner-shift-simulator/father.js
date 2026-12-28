import * as T from './vendor/three.module.js'
import {makeMinjae,sculpt} from './minjae.js'

const {PI,abs,cos,sin,sqrt}=Math
const {smoothstep,lerp,clamp}=T.MathUtils
const tint=(a,b,f)=>new T.Color(a).lerp(new T.Color(b),clamp(f,0,1))
const fall=v=>Math.exp(-v*v)
const graphite='#37323a',pepper='#57515a',ash='#a8a6a2',warm='#d69775'
const cocoa='#854a36',cuff='#62352f',tee='#f7e7ce'

// 얼굴, 눈꺼풀, 눈동자와 표정 모프에 같은 좌표 변화를 적용한다.
function mature(head){
  const shapes=new Map()
  for(const name of ['face','brows','eyes','iris','smile']){
    const geometry=head.getObjectByName(name).geometry.clone()
    const {position,color}=geometry.attributes
    for(const a of [position,...(geometry.morphAttributes.position||[])]){
      for(let i=0;i<a.count;i++){
        const x=a.getX(i),y=a.getY(i),z=a.getZ(i),sx=abs(x)
        const front=smoothstep(z,.058,.126)
        const jaw=smoothstep(-y,.035,.146)
        const cheek=fall((y+.073)/.044)
        const nose=fall(x/.027)*fall((y+.064)/.032)*front
        const eye=fall((y+.031)/.032)*smoothstep(z,.04,.095)*smoothstep(sx,.009,.03)
        const brows=name==='brows'?.35*(y-.01)-.004*smoothstep(sx,.049,.096):0
        const u=x*(1+.135*jaw+.035*cheek+.205*nose)
        const v=y-.006*jaw-.215*(y+.03)*eye-.009*smoothstep(sx,.042,.103)*eye+brows
        const w=z+.007*nose+.0023*cheek*front+.003*jaw*front
        a.setXYZ(i,u,v,w)
        if(a!==position)continue
        const c=new T.Color().fromBufferAttribute(color,i)
        if(name==='face'){
          const beard=smoothstep(-y,.091,.15)*front
          c.lerp(new T.Color(warm),.36).lerp(new T.Color('#8f6755'),.14*beard)
        }else if(name==='brows')c.lerp(new T.Color(pepper),.5).lerp(new T.Color(ash),smoothstep(sx,.065,.113)*.31)
        else if(name==='smile')c.lerp(new T.Color('#884339'),.19)
        color.setXYZ(i,c.r,c.g,c.b)
      }
    }
    geometry.computeVertexNormals()
    shapes.set(name,geometry)
  }
  return shapes
}

// 피부 격자를 따라 웃음선과 눈가의 짧은 주름을 얹는다.
function details(face){
  const points=face.attributes.position
  const row=(x,j)=>{
    let i=77*j+38
    while(i<77*j+56&&points.getX(i+1)<x)i++
    const u=clamp((x-points.getX(i))/(points.getX(i+1)-points.getX(i)),0,1)
    return [lerp(points.getY(i),points.getY(i+1),u),lerp(points.getZ(i),points.getZ(i+1),u)]
  }
  function front(x,y){
    let j=1,last=row(x,0)
    while(j<52){
      const next=row(x,j++)
      if(next[0]>=y)return lerp(last[1],next[1],(y-last[0])/(next[0]-last[0]))
      last=next
    }
    return last[1]
  }
  return sculpt('눈가와 웃음선',({sweep})=>{
    for(const side of [-1,1]){
      const crease=(coords,w=.00094,c='#ce8262')=>{
        const path=coords.map(([x,y])=>[side*x,y,front(x,y)+.00074])
        sweep(c,path,w,.00073,[0,0,1],true,13,5)
      }
      crease([[.027,-.082],[.041,-.088],[.051,-.101],[.053,-.119]],.00117)
      crease([[.032,-.051],[.059,-.058],[.079,-.057],[.091,-.049]],.00097,'#d88d70')
      crease([[.092,-.036],[.105,-.032],[.113,-.027]],.00102)
      crease([[.091,-.041],[.103,-.042],[.112,-.046]],.00108)
      crease([[.041,-.111],[.044,-.115],[.043,-.12]],.00109)
      crease([[.004,.036],[.035,.038],[.067,.034]],.00071,'#ce896d')
    }
  })
}
function silverHair(){
  return sculpt('성호의 옆가르마와 흰 머리칼',({grid,sweep})=>{
    const silver='#bbb7b0'
    // 관자놀이와 목덜미는 짧게 정리하고, 앞머리는 오른쪽 가르마에서 빗어 넘긴다.
    function scalp(a,v,extra=0){
      const c=cos(a)
      const edge=.058-.153*smoothstep(1-c,.08,1.82)+.005*sin(8*a)+.015*fall((a-.488)/.19)
      const h=Math.acos((edge-.019)/.174)*(1-v)
      const taper=.014*(1-smoothstep(v,0,.063))
      const r=(.156+.0014*cos(27*a+4*v)+extra-taper)*sin(h)
      return new T.Vector3(r*sin(a)-.004*v,.019+.174*cos(h),-.011+(r+.008*sin(h))*c)
    }
    grid(112,33,(u,v)=>{
      const a=PI*2*(u-.5),temple=smoothstep(abs(sin(a)),.53,.95)
      const tone=tint(graphite,ash,.09+.025*sin(29*a+v*5)+.56*temple*(1-v)**1.38)
      return [scalp(a,v),tone]
    })
    for(const s of [-1,1]){
      for(let i=0;i<32;i++){
        const a=.849+2.32*i/31
        const temple=fall((a-1.36)/.52)
        const shade=tint(graphite,silver,.086+.14*(i%4===0?1:0)+temple*(.44+.23*cos(i*3.4)))
        const normal=[s*sin(a),.29,cos(a)]
        const root=scalp(s*(a-.37),.61,.001).toArray()
        const path=[root,...[.19,.45,.74,1].map(t=>scalp(s*(a-.37+.465*t),.6*(1-t)+.026,.004).toArray())]
        sweep(shade,path,.013,.0062,normal,true,15,7)
      }
      sweep('#8d8786',[[.134*s,.064,.058],[s*.143,.021,.046],[s*.14,-.026,.028],[s*.132,-.049,.018]],
        .018,.006,[s,0,.33],true,14,7)
    }
    // 정면의 머리칼을 이마 곡면에 맞추어 측면에서도 두상과 이어지게 한다.
    function forelock(t,f,right,offset=0){
      const x=lerp(.071-.024*f,right?.133+.006*f:-.134-.001*f,t)
      const y=.065+f*.052+(.007+f*(right?.008:.054))*sin(t*PI)-(right?.054:.023)*t+.006*sin(PI*t*2)*sin(3*f+1)
      const z=-.011+.165*sqrt(Math.max(.004,1-(x/.157)**2-((y-.019)/.175)**2))
      return [x,y,z+offset]
    }
    for(const right of [false,true]){
      for(let j=0;j<12;j++){
        const f=j/11
        const path=Array.from({length:14},(_,i)=>forelock(i/13,f,right,.003))
        const color=tint(graphite,ash,.116+.07*cos(j*1.92)+(j===2||j===8?.109:0))
        sweep(color,path,.0095,.0085,[0,.45,1],true,22,9)
        if(j%2===0){
          const line=Array.from({length:12},(_,i)=>forelock(.09+.072*i,f,right,.011))
          sweep(j%4?pepper:'#93918f',line,.0018,.0015,[0,.3,1],true,18,5)
        }
      }
    }
  })
}

function homeClothes(){
  const torso=sculpt('니트와 면 티셔츠',({shell,sweep,oval})=>{
    shell('#eab184',[[.415,.073,.071],[.462,.07,.073],[.601,.063,.063,.005]])
    shell(tee,[[-.053,.176,.135],[.101,.166,.14],[.27,.179,.141],[.415,.178,.117],[.458,.079,.074]])
    shell('#d4bb9b',[[.457,.085,.081],[.468,.08,.078]])
    const rows=[[-.065,.184,.142,0,0,.044],[-.038,.194,.152,0,0,.045],[.071,.192,.154,0,0,.052],
      [.172,.188,.15,0,0,.057],[.247,.192,.152,0,0,.062],[.331,.194,.143,0,0,.252],
      [.416,.225,.119,0,0,.392],[.456,.169,.088,0,0,.59],[.474,.084,.082,0,0,.68]]
    shell((_j,a)=>tint(cuff,cocoa,.79+.14*cos(56*a)),rows,136)
    shell(cuff,[[-.063,.189,.149,0,0,.044],[-.037,.196,.157,0,0,.045],[-.023,.196,.157,0,0,.047]])
    for(const side of [-1,1]){
      const edge=rows.map(([y,w,d,,,a])=>[side*w*sin(a),y,d*cos(a)])
      edge.push([side*.069,.481,.018],[side*.06,.481,-.048],[0,.478,-.078])
      sweep(cuff,edge,.014,.008,[0,.27,1],false,30,8)
      sweep('#a66849',edge.map(([x,y,z])=>[x,y,z+.005]),.006,.005,[0,.27,1],false,30,8)
      for(let j=0;j<4;j++)oval(side<0?'#ceb189':cuff,side*.012,.004+j*.077,.162,.008,.009,.004)
      sweep('#6e3d33',[[side*.075,.081,.145],[side*.124,.092,.12],[side*.165,.106,.077]],.008)
    }
  })
  // 무릎을 굽히면 앞섶이 허리 쪽으로 접힌다. 몸통 원래의 앉기 동작을 그대로 쓴다.
  const seated=torso.geometry.attributes.position.clone()
  for(let i=0;i<seated.count;i++){
    const y=seated.getY(i),z=seated.getZ(i)
    const fold=Math.max(0,.139-y)*smoothstep(z,.002,.1)
    seated.setY(i,y+.813*fold)
    seated.setZ(i,z+.134*fold)
  }
  torso.geometry.morphAttributes.position=[seated]
  const sleeve=sculpt('니트 어깨',({shell})=>{
    shell((_j,a)=>tint(cuff,cocoa,.73+.16*cos(6*a)),[
      [-.321,.061,.065],[-.247,.079,.081],[-.122,.087,.089],[-.019,.084,.087],[.011,.08,.075],[.03,.059,.058],[.039,.027,.03],[.042,.003,.003]])
  })
  const arm=sculpt('니트 소매',({shell,oval})=>{
    oval(cocoa,0,0,0,.077,.078,.077)
    shell((_j,a)=>tint(cuff,cocoa,.8+.13*cos(7*a)),[[-.226,.054,.049],[-.168,.068,.066],[-.091,.073,.074],[.018,.078,.076]])
    shell((_j,a)=>tint(cuff,cocoa,.25+.21*cos(20*a)),[[-.243,.044,.045],[-.2,.054,.056]],64)
    oval('#efa977',0,-.246,0,.035,.033,.034)
  })
  const slipper=sculpt('실내화',({shell})=>{
    shell('#5e493b',[[.003,.054,.128,.047],[.019,.072,.133,.042],[.034,.073,.133,.043]])
    shell('#d3a073',[[.031,.074,.134,.045],[.064,.069,.122,.046],[.099,.054,.084,.043],[.11,.025,.053,.032]])
    shell('#f1e2cb',[[.067,.052,.052],[.164,.049,.05]])
  })
  return {torso,hair:silverHair(),sleeve:sleeve.geometry,forearm:arm.geometry,sneaker:slipper.geometry}
}

let features,lines,home
export function fatherRig(){
  const actor=makeMinjae()
  const {head,root}=actor
  root.name='성호'
  root.getObjectByName('body').scale.y=.977
  features??=mature(head)
  lines??=details(features.get('face'))
  for(const part of head.children)if(features.has(part.name))part.geometry=features.get(part.name)
  head.add(lines.clone())
  return actor
}

export function makeFather(){
  const actor=fatherRig()
  const {root,head}=actor
  home??=homeClothes()
  head.getObjectByName('tousled hair').removeFromParent()
  head.add(home.hair.clone())
  const shirt=/** @type {T.Mesh} */(root.getObjectByName('shirt'))
  shirt.geometry=home.torso.geometry
  shirt.updateMorphTargets()
  for(const part of root.children)if(part instanceof T.Mesh&&home[part.name])part.geometry=home[part.name]
  return actor
}
