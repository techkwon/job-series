import * as T from './vendor/three.module.js'
import {sculpt} from './minjae.js'

// 무대·관객석·식탁에 함께 보이는 성인 조연. 한 명당 스킨 메시 하나, 관절 12개.
// 피부, 머리, 옷깃과 신발까지 한 개의 정점 색 모델로 묶고 골격만 개별 구동한다.
const palettes=[
  ['#efba8c','#332025','#d9584a','#30374b','#ffdc94'],
  ['#e3a47c','#402735','#479592','#404653','#fbe7be'],
  ['#ffcba4','#a45635','#f1b546','#38415d','#fff1d6'],
  ['#aa6548','#282029','#7977b7','#24384d','#f0c4da'],
  ['#ffc09f','#33222d','#43719e','#725949','#badcde'],
  ['#d38d60','#7b392c','#fff0dd','#214157','#d7543d'],
  ['#e5a170','#776466','#a95761','#463a45','#ffcdaa'],
  ['#f7c29d','#432324','#27776b','#62544a','#f6bc47'],
  ['#e8ab7b','#241b26','#3576a7','#293446','#b9deff'],
  ['#ad694c','#2b2327','#d9854c','#3e4361','#ffdf8c'],
  ['#ffe0b7','#6d4940','#9e6487','#25384b','#ffecc9'],
  ['#ce8e68','#272434','#496858','#473552','#eaf7cb']
]
const rigs=new Map(),{sin,cos,PI}=Math
const strength=n=>Math.min(1,Math.max(0,n||0))
const material=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
const down=new T.Vector3(0,-1,0)
const elbow=new T.Quaternion().setFromUnitVectors(down,new T.Vector3(-.78,-.39,.45).normalize())
const invertElbow=elbow.clone().invert(),wrist=new T.Quaternion(),hand=new T.Vector3()

function shape(i){
  const [skin,hair,shirt,pants,accent]=palettes[i]
  // 이름과 인덱스를 반대로 찾아낼 필요 없이 추가한 순서대로 뼈를 연결한다.
  const joints=[],ids=[],seams=[]
  let joint=0
  function bind(parent,x,y,z){
    joint=joints.length
    joints.push({parent,x,y,z})
    return joint
  }
  function mark(n){for(let k=0;k<n;k++)ids.push(joint,0,0,0)}
  const wide=[.96,1,.93,1.06,1.05,.91,1,.99,.985,1.01,.92,1.04][i]
  const ink='#2b1c26'
  const mesh=sculpt('관객 '+(i+1),({shell,oval,grid})=>{
    const ring=(c,rows,n=10)=>{
      shell(c,rows,n)
      for(let j=0;j<rows.length;j++)seams.push([ids.length/4+j*(n+1),n])
      mark((n+1)*rows.length)
    }
    const orb=(c,x,y,z,a,b,d,rot=0,n=8,m=5)=>{
      oval(c,x,y,z,a,b,d,rot,n,m);mark((n+1)*(m+1))
    }
    const torso=bind(-1,0,.858,0)
    ring(pants,[[-.063,.026,.032],[-.059,.135*wide,.104],[-.033,.153*wide,.116],[.079,.15*wide,.104]],10)
    ring(skin,[[.345,.069,.066],[.483,.054,.052],[.577,.059,.052]],8)
    ring(shirt,[[-.033,.17*wide,.128],[.021,.182*wide,.133],[.17,.167*wide,.128],[.334,.185*wide,.137],[.4,.201*wide,.118],[.444,.128*wide,.084],[.46,.063,.069]],14)
    ring(accent,[[.418,.148*wide,.107],[.436,.14*wide,.107],[.471,.066,.071]],14)
    const stripe=i%3===1
    if(stripe)for(const y of [.25,.31])ring(accent,[[y,.187*wide,.141],[y+.024,.192*wide,.145]],12)
    else if(i%3===0){
      ring(pants,[[.023,.187*wide,.139],[.056,.184*wide,.139]],14)
      for(const s of [-1,1])orb(accent,s*.033,.408,.116,.042,.029,.016,s*.7,7,4)
    }else{
      ring(accent,[[.111,.036,.015,.141,.093],[.201,.047,.014,.138,.093]],7)
      orb(accent,.097,.194,.137,.048,.011,.013,0,7,3)
    }
    bind(torso,0,.672,0)
    const low=i%3===0
    ring(skin,[[-.17,.027,.025,.039],[-.138,.086,.097,.024],[-.074,.129,.133,.006],[.011,.145,.148],[.1,.136,.124,-.004],[.143,.082,.094],[.153,.01,.006]],18)
    for(const s of [-1,1]){
      orb(skin,s*.145,-.043,-.01,.023,.038,.025,0,6,4)
      orb('#fff9f5',s*.06,-.028,.128,.033,.0125,.011,0,7,4)
      orb(ink,s*.059,-.028,.134,.0135,.014,.011,0,6,4)
      orb('#fff6db',s*.058-.004,-.024,.145,.004,.004,.003,0,4,3)
      orb(hair,s*.059,.006,.139,.034,.005,.006,-s*.023,7,3)
      orb('#e08e7a',s*.077,-.069,.11,.019,.008,.005,0,7,4)
    }
    orb(skin,0,-.063,.139,.017,.019,.017,0,6,4)
    grid(6,1,(u,v)=>[new T.Vector3((u-.5)*.068,-.112+.007*v+.031*(u-.5)**2,.13-.004*(u-.5)**2), '#843d45'])
    mark(14)
    const bob=[1,5,6,10].includes(i)
    const offset=(i%4)*.61
    grid(18,8,(u,v)=>{
      const q=2*PI*(u-.5),c=cos(q)
      const fringe=.05+.014*sin(5*q+offset)+.009*cos(9*q)
      const end=fringe-(bob?.255:.139)*T.MathUtils.smoothstep(Math.abs(q),.79,1.87)
      const y=end+(.19-end)*v
      const r=(.165+.006*cos(5*q+v*4))*Math.sqrt(Math.max(0,1-(Math.max(0,y-.026)/.164)**2))
      return [new T.Vector3(r*sin(q),y,-.01+r*c),hair]
    })
    mark(19*9)
    orb(hair,-.053+.03*(i%3),low?.056:.098,low?.132:.101,low?.074:.102,low?.027:.052,low?.025:.046,.375*(i%2?1:-1),10,5)
    if(bob)orb(hair,0,-.089,-.079,.14,.114,.106,0,10,6)
    if(i===2||i===10)orb(hair,.011,.143,-.103,.092,.084,.09,0,9,5)
    if(low){
      ring(pants,[[.071,.171,.182,-.013],[.145,.148,.159,-.013],[.203,.08,.094,-.022],[.208,.009,.007,-.026]],12)
      orb(accent,0,.071,.154,.157,.011,.096,0,10,4)
    }else if(i%4===1){
      for(const s of [-1,1]){
        grid(10,1,(u,v)=>{
          const r=.044+.006*v,x=s*.062+r*cos(2*PI*u)
          return [new T.Vector3(x,-.032+r*.78*sin(2*PI*u),.165-x*x*2.27),ink]
        })
        mark(22)
      }
      orb(ink,0,-.025,.164,.02,.004,.004,0,6,3)
    }
    for(const s of [-1,1]){
      const ax=.186*s*wide,arm=bind(torso,ax,.392,0)
      ring(shirt,[[.095,.026,.023,0,ax],[.113,.062,.066,0,ax],[.152,.072,.074,0,ax],[.312,.079,.084,0,ax],[.408,.069,.076,0,ax],[.443,.02,.036,0,ax],[.451,.002,.002,0,ax]],9)
      ring(accent,[[.127,.068,.071,0,ax],[.148,.074,.075,0,ax]],9)
      bind(arm,0,-.265,0)
      ring(skin,[[-.177,.027,.034,0,ax],[-.068,.044,.05,0,ax],[.116,.054,.058,0,ax],[.155,.025,.029,0,ax]],8)
      orb(skin,ax,-.183,.007,.028,.048,.042,0,7,4)
      for(let k=0;k<4;k++)orb(skin,ax-.006*s,-.229+(k===3?.008:0),.032-.018*k,.013,.034,.011,-.128*s,5,3)
      orb(skin,ax,.127,0,.056,.055,.059,0,8,4)
      orb(skin,ax-.021*s,-.195,.032,.016,.035,.015,-.34*s,6,3)
      const hip=bind(torso,.088*s,0,0)
      ring(pants,[[-.447,.048,.057,0,.088*s],[-.387,.074,.074,0,.088*s],[-.091,.083*wide,.101,0,.088*s],[.004,.076,.085,0,.088*s],[.027,.061,.067,0,.088*s],[.047,.019,.024,0,.088*s]],10)
      orb(pants,.088*s,-.398,0,.076,.079,.086,0,10,6)
      const knee=bind(hip,0,-.398,0)
      ring(pants,[[-.775,.046,.041,0,.088*s],[-.74,.061,.066,0,.088*s],[-.709,.055,.064,0,.088*s],[-.509,.07,.076,0,.088*s],[-.396,.073,.075,0,.088*s],[-.363,.051,.054,0,.088*s]],9)
      bind(knee,0,-.361,0)
      ring('#fff7dd',[[-.855,.063,.126,.044,.088*s],[-.8,.07,.132,.041,.088*s],[-.746,.061,.081,0,.088*s],[-.737,.06,.064,0,.088*s],[-.73,.024,.024,0,.088*s]],10)
      ring(ink,[[-.858,.064,.125,.044,.088*s],[-.844,.067,.13,.044,.088*s]],10)
    }
  },material)
  const geo=mesh.geometry,positions=geo.attributes.position
  if(ids.length!==positions.count*4)throw Error('배경 인물 관절 수가 맞지 않습니다.')
  // 몸통 골반을 기준으로 모델링한 위치를 뼈대의 기본 자세로 옮긴다.
  for(let i=0;i<positions.count;i++){
    const j=ids[i*4]
    positions.setY(i,positions.getY(i)+.858+(j===1?.672:0))
  }
  const normal=geo.attributes.normal,n1=new T.Vector3(),n2=new T.Vector3()
  for(const [start,n] of seams){
    n1.fromBufferAttribute(normal,start).add(n2.fromBufferAttribute(normal,start+n)).normalize()
    normal.setXYZ(start,n1.x,n1.y,n1.z)
    normal.setXYZ(start+n,n1.x,n1.y,n1.z)
  }
  geo.setAttribute('skinIndex',new T.Uint16BufferAttribute(ids,4))
  const weights=new Float32Array(ids.length)
  for(let i=0;i<weights.length;i+=4)weights[i]=1
  geo.setAttribute('skinWeight',new T.BufferAttribute(weights,4))
  return {geo,joints}
}

export function extra(index=0,{sit=false}={}){
  const i=(Math.trunc(index)%palettes.length+palettes.length)%palettes.length
  if(!rigs.has(i))rigs.set(i,shape(i))
  const {geo,joints}=rigs.get(i)
  const root=new T.SkinnedMesh(geo,material),bones=[]
  root.name='동네 관객 '+(i+1)
  for(const {parent,x,y,z} of joints){
    const bone=new T.Bone()
    bone.position.set(x,y,z)
    const anchor=parent<0?root:bones[parent]
    anchor.add(bone)
    bones.push(bone)
  }
  root.bind(new T.Skeleton(bones))
  root.boundingSphere=new T.Sphere(new T.Vector3(0,.88,.12),1.07)
  const hip=bones[0],head=bones[1]
  const phase=i*2.41
  function animate(t,pose={}){
    const seat=pose.sit??sit,walk=seat?0:strength(pose.walk)
    const wave=strength(pose.wave),nod=strength(pose.nod)
    const step=t*7.1+phase,breath=sin(t*2.06+phase)
    const swing=walk*sin(step),bounce=.055*swing*swing
    hip.position.y=seat?.527:.858-bounce
    hip.rotation.y=.047*swing
    head.rotation.set(.018*breath+nod*(.11+.12*sin(t*6.4)),.041*sin(t*1.58+phase)+(pose.yaw||0),.014*cos(t*1.03+phase),'YXZ')
    for(let k=0;k<2;k++){
      const s=k?1:-1,j=2+k*5
      const stride=s*swing,lift=walk*Math.max(0,s*cos(step))
      // 밟은 발과 들어 올린 발의 목표 높이를 따로 두고 허벅지와 종아리 각도를 구한다.
      const y=.759-bounce-.086*lift,z=stride*.256
      const d=Math.min(.759,Math.hypot(y,z))
      const thigh=Math.acos(T.MathUtils.clamp((d*d+.398**2-.361**2)/(.796*d),-1,1))
      const upper=seat?-1.402:Math.atan2(z,y)-thigh
      const lower=seat?1.402:thigh+Math.acos(T.MathUtils.clamp((d*d+.361**2-.398**2)/(.722*d),-1,1))
      bones[j+2].rotation.x=upper
      bones[j+3].rotation.x=lower
      bones[j+4].rotation.x=-upper-lower+.2*lift
      const arm=k?0:wave
      bones[j].rotation.set(seat?-.19:-.052-.31*stride,0,s*.12,'ZXY')
      bones[j+1].rotation.set(seat?-1.25:-.171,0,0)
      if(arm){
        wrist.setFromUnitVectors(down,hand.set(-.066+.24*sin(5.3*t+phase),.95,.26).normalize()).premultiply(invertElbow)
        bones[j].quaternion.slerp(elbow,arm)
        bones[j+1].quaternion.slerp(wrist,arm)
      }
    }
  }
  animate(0)
  return {root,head,animate}
}
