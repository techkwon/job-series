import * as T from './vendor/three.module.js'
import {makeMinjae,sculpt} from './minjae.js'
import {makeSora} from './sora.js'
import {fatherRig} from './father.js'

const {sin,cos,PI}=Math
const TAU=2*PI
const ink='#162635',navy='#234456',reflect='#eaf9e9',trim='#608990',lime='#dff652'
const roles={
  minjae:{name:'민재',cap:'#ffb526',base:'#119e94',bib:lime,hair:'#34222b'},
  leader:{name:'다온',cap:'#fffbeb',base:'#147d87',bib:'#98ed68',hair:'#613128'},
  rookie:{name:'신입',cap:'#b7e548',base:'#344979',bib:'#5aa9e4',hair:'#814129'},
  father:{name:'성호',cap:'#315caa',base:'#80432f',bib:'#ff8c35',hair:'#858184'},
  partner:{name:'준호',cap:'#39ccb3',base:'#368486',bib:'#ffc240',hair:'#232031'}
}
const mix=(a,b,t)=>new T.Color(a).lerp(new T.Color(b),T.MathUtils.clamp(t,0,1))
const vec=(...p)=>new T.Vector3(...p)
const gloss=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.48})
const tagMaterial=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})

function star(panel,c,x,y,z,r){
  const point=i=>{
    const a=PI*i/4,w=i%2?r*.32:r
    return [x+w*sin(a),y+w*cos(a),z]
  }
  for(let i=0;i<8;i++)panel(c,[[x,y,z],point(i),point(i+1)])
}

// 작은 명찰은 서체를 불러오지 않고 획 단위로 그린다.
const letters={
  신:[[[3,11],[3,8.8],[0,4.8]],[[3,8.8],[6,4.8]],[[8.8,11],[8.8,3.9]],[[1.6,3],[1.6,0],[9.4,0]]],
  입:[[[8.78,11],[8.78,5.8]],[[1.08,4.1],[1.08,0],[8.71,0],[8.71,4.1]],[[1.08,2.48],[8.71,2.48]]],
  성:[[[3,11],[3,9],[0,5.7]],[[3,9],[6,5.7]],[[5,8.9],[8.6,8.9]],[[8.6,11],[8.6,5.3]]],
  민:[[[0,4],[0,10],[5,10],[5,4],[0,4]],[[8,11],[8,4]],[[1,2.7],[1,0],[9,0]]],
  재:[[[0,10],[5,10]],[[2.5,10],[2.5,6],[0,1]],[[2.5,6],[5,1]],[[6.4,11],[6.4,0]],[[6.4,6],[9.5,6]],[[9.5,11],[9.5,0]]],
  다:[[[5.5,10],[0,10],[0,1],[5.5,1]],[[7.4,11],[7.4,0]],[[7.4,6],[10,6]]],
  온:[[[0,4],[10,4]],[[5,4],[5,6]],[[1,2.5],[1,0],[9,0]]],
  준:[[[1,10.5],[9,10.5]],[[5,10.5],[5,9],[1,7]],[[5,9],[9,7]],[[0,5],[10,5]],[[5,5],[5,2]],[[1,3],[1,0],[9,0]]],
  호:[[[2.8,11],[7.2,11]],[[.5,9],[9.5,9]],[[0,0],[10,0]],[[5,0],[5,3]]]
}
function badge(name){
  const badge=sculpt(name+' 명찰',({panel,oval})=>{
    function rect(c,x,y,w,h,z){panel(c,[[x,y,z],[x+w,y,z],[x+w,y+h,z],[x,y+h,z]])}
    rect('#264451',-.065,-.033,.13,.064,-.002)
    rect(ink,-.063,-.029,.126,.058,0)
    rect('#fffae6',-.06,-.026,.12,.052,.0008)
    rect('#0b6565',-.06,-.026,.03,.052,.0011)
    star(panel,lime,-.045,0,.002,.013)
    rect('#e1a445',-.009,.021,.018,.011,.002)
    for(let i=0;i<2;i++){
      const letter=name[i],x=-.022+.043*i,step=.0035
      const paths=letters[letter].slice()
      if(letter==='입')paths.push(Array.from({length:21},(_,j)=>[3.04+2.61*cos(j*TAU/20),8.27+2.28*sin(j*TAU/20)]))
      if(letter==='성')paths.push(Array.from({length:21},(_,j)=>[5+3.31*cos(j*TAU/20),2.14+1.89*sin(j*TAU/20)]))
      if(letter==='온'||letter==='호')paths.push(Array.from({length:19},(_,j)=>
        [5+3.1*cos(j*TAU/18),(letter==='온'?8.55:5.45)+1.96*sin(j*TAU/18)]))
      for(const path of paths)for(let j=1;j<path.length;j++){
        const [a,b]=path[j-1],[u,v]=path[j],theta=Math.atan2(v-b,u-a)
        const line=(p,q,s)=>[x+p*step-s*.0023*sin(theta),-.019+q*step+s*.0023*cos(theta),.002]
        panel(ink,[line(a,b,1),line(u,v,1),line(u,v,-1),line(a,b,-1)])
        if(j===1||j===path.length-1)oval(ink,x+u*step,-.019+v*step,.002,.0023,.0023,.0001,0,6,3)
      }
    }
  })
  badge.material=tagMaterial
  return badge
}

function helmet(role){
  const {cap,hair}=roles[role],daon=role==='leader',junho=role==='partner'
  const edge=mix(cap,ink,.38)
  return sculpt('별빛 안전모와 턱끈',({grid,oval,shell,sweep,panel})=>{
    // 머리카락을 안전모의 안쪽 테두리까지만 만든다.
    grid(54,12,(u,v)=>{
      const a=(u-.5)*TAU,c=cos(a)
      const h=.021+(role==='father'?.013:0)-(daon?.156:junho?.112:.124)*T.MathUtils.smoothstep(1-c,.19,1.92)+.006*sin(a*13)
      const nape=T.MathUtils.smoothstep(1-c,.55,1.6)*(1-v)**3
      const r=sin((.5-v*.17)*PI)*(.153+.004*sin(15*a+v))-.042*nape
      return [vec(sin(a)*r,h+(.082-h)*v,-.01+cos(a)*r),mix('#170f1b',hair,.6+.29*cos(15*a+v))]
    })
    for(let j=-5;j<=5;j++){
      const a=PI+j*.25,h=daon?-.121:junho?-.084:-.098
      const path=[[.142,.049],[.155,.002],[.149,h*.53],[.122,h],[.099,h-.017+.01*sin(5*j)]]
      sweep(j%2?hair:mix(hair,ink,.26),path.map(([r,y])=>[r*sin(a),y,-.01+r*cos(a)]),
        .024,.009,[sin(a),0,cos(a)],true,8,5)
    }
    if(role!=='father')for(let j=-3;j<=3;j++){
      const x=.035*j,z=.152-.064*(x/.12)**2
      sweep(hair,[[x+.016,.073,z-.02],[x,.044,z],[x-.009,.028,z+.001],
        [x-.005,.011+.008*sin(j*2)+(junho?.014:0),z-.005]],.026,.009,[0,0,1],true,9,7)
    }
    for(const s of [-1,1]){
      sweep(hair,[[s*.122,.052,.071],[s*.139,.007,.045],[s*.136,-.052,.028]],.021,.011,[s,.1,.5],true)
      const anchor=[s*.126,-.095,.03]
      sweep(ink,[[s*.155,.056,.048],[s*.148,-.04,.036],anchor,[s*.086,-.145,.042],
        [s*.05,-.167,.078],[0,-.176,.084]],.009,.005,[s,0,1],false,14,6)
      sweep(navy,[[s*.136,.04,-.078],[s*.139,-.066,-.049],anchor],.006,.003,[s,0,0])
      oval(ink,s*.123,-.101,.034,.009,.015,.012)
      oval('#afc3c0',s*.129,-.102,.041,.005,.006,.007)
    }
    oval(ink,0,-.171,.084,.025,.009,.007)
    oval('#627884',0,-.171,.09,.016,.005,.003)
    if(role==='rookie'){
      for(const s of [-1,1]){
        for(let j=0;j<4;j++){
          const a=.965+.274*j,x=s*.143*sin(a),z=-.013+.145*cos(a)
          sweep(j%2?hair:'#673427',[[.91*x,.044,z-.012],[x,.015,z+.005],
            [x+.006*s,-.006-j*.003,z],[x,-.024-j*.003,z-.013]],
            .016,.011,[s,0,.36],true,12,6)
        }
      }
      for(let j=-3;j<=3;j++){
        const x=j*.032,z=.146-x*x*3.61
        sweep(j%2?hair:'#683924',[[x+.012,.054,z-.007],[x+.014,.032,z],
          [x+.012,.019+.005*sin(j*2.2),z+.005],[x-.009,.015+.005*cos(j),z+.006]],
          .016,.009,[0,0,1],true,10,7)
      }
    }
    if(role==='father'){
      for(const s of [-1,1])for(let i=0;i<6;i++){
        const z=.064-i*.009
        sweep(i%2?'#aca9a5':'#77767b',[[s*.131,.041,z],[s*.14,.004,z],[s*.135,-.049,z-.016]],
          .007,.004,[s,0,.21],true,10,6)
      }
    }
    if(daon){
      oval(hair,0,-.119,-.142,.082,.076,.076)
      oval('#db8357',0,-.086,-.143,.084,.015,.068)
      for(const s of [-1,1])sweep(hair,[[s*.098,.044,.108],[s*.125,.002,.083],[s*.132,-.062,.044],
        [s*.124,-.116,.059]],.012,.006,[s,0,1],true)
    }
    if(junho){
      for(const s of [-1,1]){
        grid(24,6,(u,v)=>{
          const a=TAU*u,b=TAU*v
          return [vec(s*(.058+.045*cos(a))+.003*cos(a)*sin(b),-.03+.029*sin(a)+.003*sin(a)*sin(b),
            .148-.012*cos(a)+.003*cos(b)),ink]
        })
        sweep(ink,[[s*.103,-.03,.136],[s*.13,-.022,.095],[s*.147,-.018,0]],.0035)
      }
      sweep(ink,[[-.014,-.028,.16],[0,-.022,.164],[.014,-.028,.16]],.003)
    }

    shell(cap,[[.046,.172,.184,-.012],[.094,.168,.178,-.012],[.14,.153,.161,-.012],
      [.178,.124,.136,-.014],[.205,.08,.093,-.016],[.215,.033,.045,-.015],[.216,0,0]],42)
    shell(edge,[[.03,.162,.174,-.011],[.043,.173,.187,-.012],[.052,.174,.185,-.012]],40)
    // 앞챙과 윗면의 보강 리브.
    const brim=[[.154,.166,.013],[.183,.192,.013],[.185,.196,.023],[.173,.184,.032]]
    grid(56,3,(u,v,j)=>{
      const [w,d,h]=brim[j],a=TAU*u,f=Math.max(0,cos(a))**5
      return [vec(w*sin(a),h+.022-.012*f,d*cos(a)-.011+.052*f*v),j<2?edge:cap]
    })
    for(const x of [-.063,0,.063]){
      const k=Math.abs(x)*.26
      sweep(cap,[[x,.119,.143-k],[x,.18-k,.111],[x,.217-k,.005],[x,.2-k,-.102],
        [x,.131,-.16+k]],x?.011:.018,.009,[0,1,0],true,16,8)
    }
    for(const s of [-1,1]){
      for(let j=0;j<4;j++)oval(edge,s*.16,.103,-.07+j*.028,.005,.012,.007,0,8,5)
      oval(reflect,s*.166,.07,-.024,.005,.009,.085)
      oval(ink,s*.171,.054,.042,.007,.013,.013)
    }
    oval('#124957',0,.105,.163,.034,.034,.011)
    star(panel,'#fff8b2',0,.105,.176,.027)
    star(panel,reflect,.018,.121,.176,.007)
  },gloss)
}

function uniform(role){
  const {base,bib}=roles[role]
  return sculpt('형광 조끼와 반사띠',({shell,sweep,grid,oval,panel})=>{
    shell('#eab184',[[.422,.068,.065],[.5,.054,.059],[.591,.058,.061,.006]])
    shell(navy,[[-.101,.164,.121],[.2,.153,.113],[.352,.176,.125],[.42,.2,.094],[.468,.077,.076],[.479,.071,.068]])
    shell(ink,[[.456,.097,.087],[.482,.076,.073],[.484,.066,.061]])
    const rows=[[-.084,.183,.144],[-.076,.19,.149],[0,.184,.14],[.084,.173,.128],[.195,.172,.13],
      [.3,.192,.143],[.364,.2,.14],[.409,.224,.119],[.438,.207,.099],[.465,.106,.083]]
    const point=(u,y,pad=0)=>{
      let j=0
      while(j<rows.length-2&&rows[j+1][0]<y)j++
      const [h,w,d]=rows[j],[k,x,z]=rows[j+1],v=(y-h)/(k-h)
      const wrink=.003*sin(8*u+4*y)+.002*cos(17*u-10*y)
      return vec((w+(x-w)*v+wrink+pad)*sin(u),y,(d+(z-d)*v+wrink+pad)*cos(u))
    }
    const gap=y=>.036+.69*T.MathUtils.smoothstep(y,.312,.464)
    const band=(c,y,h,d,n=3)=>grid(44,n,(u,v)=>{
      const t=y+v*h,a=gap(t)+(TAU-2*gap(t))*u
      return [point(a,t,d),typeof c==='function'?c(t,a):c]
    })
    band((y,a)=>mix(base,bib,.81+.1*sin(8*a+6*y)+.08*cos(12*a)), .024,.441,0,24)
    band(base,-.081,.115,.003,8)
    band(ink,-.084,.011,.004)
    for(const y of [.047,.152]){
      band(trim,y-.004,.049,.004)
      band(reflect,y,.039,.006)
    }
    for(const s of [-1,1]){
      for(const back of [false,true]){
        const strip=(c,d,width)=>grid(5,16,(u,v)=>{
          const y=.19+.266*v,a=.7+.28*v+(u-.5)*width
          return [point((back?PI:0)+s*a,y,d),c]
        })
        strip(trim,.004,.35)
        strip(reflect,.006,.299)
      }
      const line=rows.map(([y])=>point(s*gap(y),y,.003).toArray())
      sweep(base,line,.009,.005,[0,0,1],false,24,6)
      grid(10,6,(u,v)=>[point(s*(.15+.72*u),.102+.046*v,.006),base])
      oval(ink,s*.071,.13,.126,.006,.006,.004)
    }
    sweep(ink,rows.slice(0,6).map(([y])=>point(0,y,.005).toArray()),.006,.006)
    oval('#acc8c6',0,.281,.152,.006,.015,.004)
    const emblem=role==='minjae'?.077:-.077
    oval(base,emblem,.296,.136,.034,.034,.01)
    star(panel,'#fff4ac',emblem,.296,.148,.028)
    oval(base,0,.296,-.141,.061,.061,.014)
    star(panel,'#fff6b7',0,.296,-.157,.047)
    star(panel,reflect,.036,.331,-.157,.012)
  })
}

function limbs(){
  const sleeve=sculpt('작업복 소매',({shell,sweep})=>{
    shell((j,a)=>mix(ink,navy,.68+.16*cos(a*5+j*.6)+.12*cos(j*2.45)),[
      [-.327,.041,.043],[-.298,.046,.049,-.004],[-.268,.042,.046,-.004],[-.253,.048,.052],
      [-.238,.044,.045],[-.225,.049,.054,.003],[-.203,.046,.051,.005],
      [-.172,.048,.055,.006],[-.145,.053,.061,.006],[-.089,.059,.065,.004],
      [-.057,.061,.066],[-.026,.062,.065],[.004,.056,.06],[.023,.043,.045],[.038,.019,.024],[.041,0,0]])
    shell('#478c94',[[-.133,.056,.064,.005],[-.102,.06,.067,.004]])
    shell(reflect,[[-.124,.059,.066,.005],[-.112,.06,.068,.004]])
    for(const side of [-1,1])sweep('#507487',[[side*.039,.012,.036],[side*.049,-.025,.042],[side*.044,-.087,.05]],.002,.002,[0,0,1],false,6,4)
  })
  const forearm=sculpt('작업복 소맷단',({shell,oval})=>{
    oval(navy,0,0,0,.043,.048,.043)
    shell((j,a)=>mix(ink,navy,.72+.19*cos(a*6+j*.64)+.09*cos(j*2.23)),[
      [-.221,.036,.037],[-.198,.04,.041],[-.183,.043,.047],[-.168,.04,.043],[-.154,.045,.048],
      [-.142,.042,.045],[-.096,.046,.051],[-.064,.048,.051],[-.038,.044,.046],[.012,.042,.044]])
    shell('#89b9b5',[[-.244,.034,.035],[-.196,.041,.043]])
    shell(lime,[[-.212,.041,.043],[-.203,.042,.045]])
    oval('#8bb5b3',0,-.244,0,.036,.034,.037)
  })
  const boot=sculpt('보강 안전화',({shell,oval,sweep})=>{
    shell(ink,[[0,.072,.134,.043],[.011,.077,.138,.043],[.035,.077,.14,.042],
      [.073,.074,.132,.04],[.103,.068,.104,.021],[.151,.065,.07],[.166,.061,.066]])
    shell('#42586a',[[.027,.078,.141,.042],[.039,.078,.141,.042]])
    oval('#344a56',0,.061,.121,.071,.037,.064)
    for(const s of [-1,1])sweep(lime,[[s*.065,.089,-.027],[s*.075,.085,.019],[s*.062,.071,.084]],.005)
    for(let i=0;i<4;i++)sweep('#83abae',[[-.037,.128-i*.008,.026+.021*i],[0,.143-i*.009,.033+.021*i],
      [.037,.128-i*.008,.026+.021*i]],.0035,.003,[0,0,1],false,5,4)
  })
  return {sleeve:sleeve.geometry,forearm:forearm.geometry,sneaker:boot.geometry}
}

// 손가락 관절의 모든 모프를 보존하고, 장갑의 코팅 면과 손등 색만 바꾼다.
function glove(source,s){
  const g=source.clone(),{position,color}=g.attributes
  for(let i=0;i<position.count;i++){
    const x=s*position.getX(i),y=position.getY(i)
    const knit=T.MathUtils.smoothstep(x+.23*y,-.004,.014)
    const c=mix('#143943','#bad9ce',knit)
    const ridge=.5+.5*Math.sin(y*246+x*49)
    const joint=Math.exp(-Math.pow((y+.055)/.005,2))+.8*Math.exp(-Math.pow((y+.092)/.005,2))
    c.multiplyScalar(.94+knit*.1*ridge-.24*joint)
    color.setXYZ(i,c.r,c.g,c.b)
  }
  return g
}

const sets=new Map()

// 민재의 모든 장면은 동일한 장비 메시를 공유한다. 정점색만 바꿔 손동작과 표정은 유지한다.
export function dressWorker({cap,vest}){
  if(roles.minjae.cap===cap)return
  roles.minjae.cap=cap;roles.minjae.base=vest
  const kit=sets.get('minjae')
  if(!kit)return
  for(const [original,updated] of [[kit.head,helmet('minjae')],[kit.vest,uniform('minjae')]]){
    const colors=original.geometry.getAttribute('color')
    colors.copyArray(updated.geometry.getAttribute('color').array)
    colors.needsUpdate=true
    updated.geometry.dispose()
  }
}
let shared
function kit(role,rig){
  if(!shared)shared={...limbs(),handL:glove(rig.handL.children[0].geometry,-1),handR:glove(rig.handR.children[0].geometry,1)}
  if(!sets.has(role)){
    const face=new Map()
    if(role==='leader'){
      const model=makeSora()
      for(const f of model.head.children)if(rig.head.getObjectByName(f.name))face.set(f.name,f.geometry)
    }
    if(role==='rookie'){
      // 짧은 갈색 곱슬머리와 둥근 턱, 옅은 주근깨를 가진 신입.
      for(const name of ['face','brows','eyes','iris','smile']){
        const g=rig.head.getObjectByName(name).geometry.clone()
        const {position,color}=g.attributes
        for(const p of [position,...(g.morphAttributes.position||[])]){
          for(let i=0;i<p.count;i++){
            const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
            const chin=T.MathUtils.smoothstep(-y,.036,.163)
            p.setXYZ(i,x*(1+.072*chin),y+.004*chin,z)
            if(p!==position)continue
            const c=new T.Color().fromBufferAttribute(color,i)
            if(name==='face'){
              c.lerp(new T.Color('#c57752'),.28)
              if(Math.abs(x)>.06&&Math.abs(x)<.092&&y<-.055&&y>-.073&&z>.093&&i%7===0)c.lerp(new T.Color('#8b4527'),.76)
            }else if(name==='brows')c.lerp(new T.Color('#753c27'),.62)
            color.setXYZ(i,c.r,c.g,c.b)
          }
        }
        g.computeVertexNormals()
        face.set(name,g)
      }
    }
    const vest=uniform(role),tag=badge(roles[role].name)
    if(role==='father'){
      vest.geometry.scale(1.055,1,1.066)
      tag.geometry.translate(-.004,0,.009)
    }
    sets.set(role,{head:helmet(role),vest,tag,face})
  }
  return sets.get(role)
}

// 민재가 혼자 든 상자는 두 장갑의 손바닥·엄지·소매가 상자의 회전과 높이를 따라간다.
// 장갑은 포장·공동 운반과 같은 손가락 관절과 작업복 재질을 쓴다.
export function carryingHands(parent,worker){
  const root=new T.Group()
  root.name='민재의 운반 장갑'
  parent.add(root)
  // 보이지 않는 민재의 어깨까지 팔을 늘리지 않고, 손목에서 소매로 갈수록 얇게 사라진다.
  const uniform=worker.root.getObjectByName('forearm')
  const geometry=uniform.geometry.clone()
  const {position,color}=geometry.attributes
  const tint=new T.Float32BufferAttribute(new Float32Array(position.count*4),4)
  for(let i=0;i<position.count;i++){
    const opacity=T.MathUtils.smoothstep(-position.getY(i),.065,.201)
    tint.setXYZW(i,color.getX(i),color.getY(i),color.getZ(i),opacity)
  }
  geometry.setAttribute('color',tint)
  const material=uniform.material.clone()
  material.transparent=true
  material.depthWrite=false
  const arms=[-1,1].map(side=>{
    const hand=(side<0?worker.handL:worker.handR).children[0].clone()
    const cuff=new T.Mesh(geometry,material)
    root.add(hand,cuff)
    const y=vec(side*.739,-.603,.305).normalize()
    const x=vec().crossVectors(y,vec(0,1,0)).normalize()
    const z=vec().crossVectors(x,y)
    const aim=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z))
    return {side,hand,cuff,aim}
  })
  const down=vec(0,-1,0),axis=vec()
  function hold(model,b,pressure=1){
    root.visible=pressure>.012
    if(!root.visible)return
    const wide=b.w===2,k=wide?2.72:2.93,open=1-pressure
    root.position.copy(model.position)
    root.quaternion.copy(model.quaternion)
    for(const {side,hand,cuff,aim} of arms){
      hand.scale.setScalar(k)
      hand.position.set(side*((wide?.86:.566)+open*.105),(wide?-.118:-.185)-.117*open,(wide?.58:.493)+.137*open)
      hand.quaternion.copy(aim)
      hand.morphTargetInfluences[0]=.48*open
      hand.morphTargetInfluences[1]=.71*pressure
      axis.set(side*.48,-.58,.65).normalize()
      cuff.position.set(0,.055*k,0).applyQuaternion(aim).add(hand.position).addScaledVector(axis,.421)
      cuff.quaternion.setFromUnitVectors(down,axis.negate())
      cuff.scale.set(k*.94,.421/.244,k*.94)
    }
  }
  return {root,hold}
}

export function makeWorker(role='minjae'){
  const actor=role==='father'?fatherRig():makeMinjae()
  const {root,head,handL,handR}=actor
  const gear=kit(role,actor)
  root.name=roles[role].name
  root.userData.workwear=true
  head.getObjectByName('tousled hair').removeFromParent()
  for(const part of head.children)if(gear.face.has(part.name))part.geometry=gear.face.get(part.name)
  head.add(gear.head.clone())
  const body=root.getObjectByName('body')
  body.getObjectByName('shirt').removeFromParent()
  const tag=gear.tag.clone()
  tag.scale.set(1.28,1.37,1)
  // 건네받는 손과 지퍼가 이름을 덮지 않도록 민재의 명찰은 반대쪽 가슴에 단다.
  const side=role==='minjae'?-1:1
  tag.position.set(side*.073,.314,.147)
  tag.rotation.y=side*.297
  body.add(gear.vest.clone(),tag)
  for(const limb of root.children)if(limb instanceof T.Mesh&&shared[limb.name])limb.geometry=shared[limb.name]
  handL.children[0].geometry=shared.handL
  handR.children[0].geometry=shared.handR
  return actor
}
