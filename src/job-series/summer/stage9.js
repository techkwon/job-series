import * as T from './vendor/three.module.js'
import {at,group,view,ease,mix} from './kit.js'
import {batch} from './batch.js'
import {sculpt} from './minjae.js'
import {actor} from './actors.js'
import {extra} from './actor-crowd.js'
import {PI,sin,cos,shade,walkie,halo,lit,ice,gold,disk,rod} from './stage9-craft.js'
import {fair,fairX,fairZ,h} from './stage9-fair.js'
import {makeWork,deskBoard,deskTilt} from './stage9-work.js'
import {makeAfter} from './stage9-after.js'

function productionLights(scene){
  const key=at(scene,new T.DirectionalLight('#ffedcb',2.17),-2.8,6,4.4)
  key.castShadow=true
  scene.add(key.target)
  key.shadow.mapSize.set(1024,1024)
  Object.assign(key.shadow.camera,{near:.1,far:21})
  key.shadow.bias=-.00018
  const sky=new T.HemisphereLight('#fcedff','#a596c1',1.92)
  const boothLamp=at(scene,new T.DirectionalLight('#ffefd6',0),.31,1.051,3.42)
  scene.add(sky)
  const right=at(scene,new T.DirectionalLight('#b0caff',1.24),4.3,2,-3.6)
  const left=at(scene,new T.DirectionalLight('#ff8d84',1.23),-3.17,1.2,-3.7)
  const rightBase=right.color.clone(),leftBase=left.color.clone()
  const sunset=new T.Color('#ffb58a'),stageGlow=new T.Color('#a98cff')

  // 첫 렌더 뒤에는 투영 행렬을 직접 갱신해야 하므로 범위가 바뀔 때만 실행한다.
  let extent=0
  function cover(r,height,normalBias){
    if(extent===r)return
    extent=r
    Object.assign(key.shadow.camera,{left:-r,right:r,top:height,bottom:-height})
    key.shadow.camera.updateProjectionMatrix()
    key.shadow.normalBias=normalBias
  }
  return (f)=>{
    const night=f.shot==='credits',wet=f.card?.wet
    const after=afterShots.has(f.shot)
    const stage=['drummer','credits','river'].includes(f.shot)||f.step?.board==='board'
    const board=f.mode==='work'&&!after?deskBoard(f.step):''
    const portrait=f.mode!=='work'&&!after&&!stage
    const dusk=portrait&&f.mode!=='normal'

    boothLamp.intensity=f.step?.board==='field'||['ack','room','band'].includes(f.step?.kind)?1.171:0
    right.color.copy(dusk?sunset:rightBase)
    left.color.copy(dusk?stageGlow:leftBase)
    right.intensity=dusk?1.95:1.24
    left.intensity=dusk?1.45:1.23

    if(board){
      // 책상 기준 왼쪽 위의 빛을 월드 방향으로 돌린다.
      const a=deskTilt(board),c=cos(a),s=sin(a)
      key.target.position.set(0,.911,.726)
      key.position.set(-.42*8.2,.911+(.36*c+.83*s)*8.2,.726+(.83*c-.36*s)*8.2)
      cover(2.1,2.1,.0032)
      key.intensity=wet?1.62:2.4
      sky.intensity=wet?1.34:1.55
      return
    }
    if(portrait){
      const pair=f.shot==='handover'||f.shot==='yellow'
      const x=pair?0:f.shot==='firstCall'?.424:f.aspect>1.15?1.529:1.779
      key.target.position.set(x,.92,.13)
      key.position.set(x-2.72,6.5,5.5)
      cover(1.55,1.55,.003)
      key.intensity=dusk?2.34:2.23
      sky.intensity=dusk?1.6:1.93
      return
    }
    const x=stage?fairX:0,z=stage?fairZ:0
    key.position.set(x-2.72,6.5,z+5.37)
    key.target.position.set(x,.92,z)
    cover(3.4,3.1,.0025)
    key.intensity=night?.29:wet?1.44:2.23
    sky.intensity=night?.66:wet?1.62:1.93
  }
}

function crowd(g){
  const folks=[]
  for(let i=0;i<12;i++){
    const a=extra(i)
    g.add(a.root)
    const j=i%6,k=i<6?0:1
    a.root.position.set(fairX+(j-2.5)*.663+(j<3?-.485:.485)+(k?.221:.015),0,fairZ+1.537+k*.71+cos(j*3.58)*.111)
    a.root.rotation.y=PI-.251+.099*j
    a.root.scale.setScalar(.937+.037*cos(i*3.109))
    // 객석의 첫 번째 팔꿈치 관절이 움직이면 손 안의 응원봉도 함께 움직인다.
    const baton=rod(a.root.skeleton.bones[3],lit(gold),0,-.417,.028,.026,.269,8)
    folks.push({a,baton})
  }
  return (t,cue)=>{
    for(const [i,{a,baton}] of folks.entries()){
      const row=Math.floor(i%6/2)
      const echo=cue?.hit?.ok?sin(PI*cue.hit.p):0
      const cheer=cue&&(cue.step.kind==='applause'||cue.step.lamp===row)
      const joined=cheer&&(cue.inZone||cue.assisted||cue.step.kind==='applause')
      baton.visible=!!cue&&(!cue.low||i<6)
      baton.material=lit(joined?ice:cheer?gold:'#79698a')
      a.animate(t+i*.503,{wave:.34+.32*sin(t*3.19+i*4.37)+(cheer?.26+.34*echo:0)+(joined?.22:0),
        nod:.4+.36*sin(t*1.85+i),yaw:.077*sin(t+i)})
    }
  }
}

// 무전 송신 중에는 한 손으로 송신 키를 감싸고, 다른 손의 두 손가락으로 이어셋을 누른다.
function comms(lead,mic){
  const skin='#e7a379',tip='#f2b486',nail='#ffd0ae'
  const grip=sculpt('송신 키를 감싼 왼손',({oval,sweep})=>{
    oval(skin,-.042,-.003,-.018,.025,.041,.035,.09)
    sweep(skin,[[-.045,.007,-.024],[-.019,.024,-.034],[.016,.041,-.031],[.041,.04,-.011]],.012,.012)
    oval(tip,.041,.042,-.009,.009,.01,.01,0,9,6)
    for(let i=0;i<4;i++){
      const y=.022-i*.0154,x=-.013-.006*Math.abs(i-1)
      sweep(skin,[[-.048,y,-.021],[-.055,y+.001,.003],[-.043,y+.001,.029],[x,y+.004,.038]],.0085,.0081,[0,1,0],v=>1.12-.217*v)
      oval(tip,x,y+.004,.038,.008,.0074,.0077,0,9,5)
      oval(nail,x-.002,y+.004,.045,.0055,.004,.0015,.13,9,5)
    }
  })
  mic.add(grip)
  const touch=sculpt('이어셋을 누르는 오른손',({oval,sweep})=>{
    oval(skin,.241,-.118,-.01,.032,.048,.04,.28)
    for(let i=0;i<4;i++){
      const x=[.195,.196,.207,.218][i],y=[-.035,-.04,-.069,-.097][i],z=.005-.017*i
      sweep(skin,[[.246,-.12,.019-.019*i],[.232,-.087-.009*i,z+.003],[x+.013,y-.007,z],[x,y,z]],.0105,.0094,[0,0,1],u=>1.14-.24*u)
      oval(tip,x,y,z,.01,.0097,.0096,0,11,6)
      oval(nail,x+.005,y+.007,z+.004,.006,.003,.005,.51,9,5)
    }
    sweep(skin,[[.243,-.137,.007],[.229,-.119,.028],[.211,-.106,.039],[.191,-.101,.038]],.014,.014)
    oval(tip,.191,-.101,.038,.014,.013,.012,0,10,6)
  })
  lead.head.add(touch)
  const led=disk(mic,lit(ice),.029,.087,.027,.0049,.003,12)
  const light=halo(mic,ice,.029,.087,.035,.054,.85)
  const target=new T.Vector3(),left=[]
  const shoulder=lead.root.children.filter(o=>o.name==='sleeve').at(-1)
  const forearm=lead.root.children.filter(o=>o.name==='forearm').at(-1)
  const wristband=sculpt('행사 손목띠',({shell,oval})=>{
    shell((i)=>i===2?'#dcf78d':'#392f58',[
      [-.231,.036,.036],[-.227,.038,.038],[-.222,.038,.038],[-.216,.039,.039],[-.203,.041,.041],[-.201,.038,.038]
    ],20)
    oval('#8e74cb',.035,-.212,0,.007,.013,.011)
  })
  forearm.add(wristband)
  const joint=sculpt('이어셋 쪽 소매 끝',({shell})=>{
    shell('#28223d',[[-.329,.061,.063],[-.322,.073,.075],[-.31,.077,.08],[-.289,.078,.082]],28)
    shell('#c7d887',[[-.314,.077,.081],[-.308,.078,.082]],28)
  })
  shoulder.add(joint)
  const down=new T.Vector3(0,-1,0),segment=new T.Vector3()
  function align(mesh,end,rest){
    segment.subVectors(end,mesh.position)
    mesh.scale.y=segment.length()/rest
    mesh.quaternion.setFromUnitVectors(down,segment.normalize())
  }
  return (active,t,pose=null,broadcast=0)=>{
    lead.handL.children[0].visible=lead.handR.children[0].visible=!active
    grip.visible=touch.visible=joint.visible=active
    led.material=lit(broadcast>.44?ice:gold)
    light.material.opacity=broadcast*.85
    if(!active)return
    lead.root.worldToLocal(mic.localToWorld(target.set(-.045,-.007,-.017))).toArray(left)
    lead.animate(t,{...pose,left})
    // 귀 쪽으로 손을 접을 때 팔꿈치는 어깨 아래에서 약간 앞으로 나와야 한다.
    lead.root.worldToLocal(lead.head.localToWorld(target.set(.243,-.145,-.009)))
    forearm.position.set(.423-.016*broadcast,1.092+.015*broadcast,.14)
    align(shoulder,forearm.position,.369)
    forearm.position.z+=.044
    align(forearm,target,.247)
  }
}

function makeIntro(g){
  const lead=actor('jinwoo','festival'),staff=actor('guest4','festival')
  g.add(lead.root,staff.root)
  const mic=walkie(g)
  batch(mic)
  const pose=comms(lead,mic)
  const giver=new T.Vector3(),receiver=new T.Vector3()
  const giverRest=new T.Vector3(.268,.752,.098),receiverRest=new T.Vector3(-.263,.824,.117)
  const shadeA=shade(g,0,.005,0,1.26,.86),shadeB=shade(g,0,.005,0,1.24,.852)
  return f=>{
    const {t,shot,shotTime=0,aspect,camera}=f
    const wide=aspect>1.15,p=ease(shotTime)
    const followup=shot==='yellow',single=shot==='firstCall',handover=shot==='handover'||followup
    const quiet=f.reduced?0:1
    const dx=(f.pointer?.x||0)*quiet*.052,dy=(f.pointer?.y||0)*quiet*.03
    const bob=.014*quiet*sin(1.64*t)
    staff.root.visible=shadeB.visible=handover
    mic.visible=true
    if(handover){
      pose(false,t)
      const q=followup?1:ease(shotTime,.15,.84)
      staff.root.position.set(-.462,0,.163);staff.root.rotation.y=.862
      lead.root.position.set(.462,0,.163);lead.root.rotation.y=-.862
      mic.position.set(mix(-.091,.131,q),1.152+bob+.051*sin(PI*q),.329+.036*q)
      mic.rotation.set(.066,.168,mix(.17,-.09,q))
      mic.scale.setScalar(1.27)
      // 두 사람이 모두 쥔 뒤에만 먼저 쥔 손을 놓는다.
      giver.set(-.041,.016,-.026);receiver.set(.043,-.016,-.021)
      staff.root.worldToLocal(mic.localToWorld(giver)).lerp(giverRest,ease(shotTime,.557,.948))
      lead.root.worldToLocal(mic.localToWorld(receiver)).lerp(receiverRest,followup?0:1-ease(shotTime,.066,.471))
      const indicate=[.221,1.216+.021*sin(2.9*t),.407]
      staff.animate(t,{smile:followup?.48:.79,talk:1,yaw:.15,nod:.29,point:followup?.71:0,right:followup?indicate:giver.toArray()})
      lead.animate(t,{smile:followup?.14:.77,nod:.54,pitch:.18,yaw:-.32,left:receiver.toArray()})
      view(camera,aspect,[.1-.15*p,1.438,2.313-.31*p],[.02,1.335,.198],39,1.519,.048)
    }else{
      const fail=f.mode==='normal'
      const x=single?.424:wide?1.529:1.779
      const call=single?ease(shotTime,.04,.51):.54+.437*sin(1.79*t-.461)
      const yaw=single?-.223:-.292
      lead.root.position.set(x,0,.134)
      lead.root.rotation.y=yaw
      mic.position.set(-.139-.046*(1-call),1.141+.169*call+bob,.299+.034*call)
      lead.root.localToWorld(mic.position)
      mic.rotation.set(.084+.072*call,-.281+.051*call,.113+.112*call)
      mic.scale.setScalar(1.316)
      pose(true,t,{smile:fail?.099:.154+.14*call,yaw:-.324-.135*(1-call)+dx,
        pitch:fail?.227:-.088+.069*call+dy,talk:fail?0:.868*call,gaze:-.62+.136*call,nod:.06},call)
      if(single)view(camera,aspect,[x+.184-.173*p,1.484,2.031-.266*p],[x-.042,1.361,.244],40,1.117,.047)
      else{
        const rise=.131+.086*ease(aspect,.468,.628)
        view(camera,aspect,[x-.044+dx,1.397+dy,wide?2.083:1.975],[x-.008,1.42+bob*.33,.14],
          wide?35:360/PI*Math.atan(1.004/1.832),wide?1.529:1.096,wide?.021:rise,wide?-.163:0)
      }
    }
    shadeA.position.x=lead.root.position.x
    shadeB.position.x=staff.root.position.x
  }
}
const afterShots=new Set(['wire','checkout','answer','lid','pad','studio','electric','ensemble'])
export function makeStage(scene){
  const illuminate=productionLights(scene)
  const grounds=group(scene)
  const village=group(grounds)
  const fairFrame=fair(village)
  const guests=group(grounds)
  const crew=group(grounds)
  const boards=group(grounds)
  const closing=group(scene)
  const intro=makeIntro(crew)
  let dance,work,after
  scene.background=new T.Color('#211937')
  return function frame(f){
    if(f.step&&f.zoneCenter==null){
      const {low=.57,high=.88}=f.step
      f={...f,zoneCenter:(low+high)/2,inZone:f.meter>=low&&f.meter<=high}
    }
    if(f.reduced)f={...f,t:.84,shotTime:.62}
    const {shot,aspect,camera,mode,t,shotTime=0}=f
    const finish=afterShots.has(shot),job=mode==='work'
    const wet=!!f.card?.wet
    const distant=shot==='river'||shot==='credits'||shot==='drummer'
    const cheer=job&&f.step.board==='board'
    const p=ease(shotTime)
    illuminate(f)
    grounds.visible=!finish
    closing.visible=finish
    if(finish){
      after??=makeAfter(closing)
      after(f)
      return []
    }
    guests.visible=!wet&&(shot==='river'||cheer)
    if(guests.visible){
      dance??=crowd(guests)
      dance(t,cheer?f:null)
    }
    crew.visible=!job&&!distant
    boards.visible=job
    const backstage=job&&!cheer
    // 책상에 가까이 다가갈 때 가려진 무대와 원경은 그림자 패스에서도 제외한다.
    village.visible=!backstage||f.step.board==='field'||f.step.kind==='ack'
    if(village.visible)fairFrame(t,mode==='normal'?'yellow':shot,wet,backstage||(f.low&&shot!=='river'),!backstage,cheer?f:null,job?f.shift:3)
    if(job){
      work??=makeWork(boards)
      return work(f)
    }
    if(shot==='river'){
      view(camera,aspect,[fairX+3.173-4.84*p,3.493-.827*p,fairZ+10.352-3.15*p],
        [fairX,2.155,fairZ-.381],39,6.77,.049)
    }else if(shot==='drummer'){
      view(camera,aspect,[fairX+.918-.693*p,h+1.19,fairZ+.943-.601*p],
        [fairX,h+1.011,fairZ-.942],38,1.139,.036)
    }else if(shot==='credits'){
      view(camera,aspect,[fairX,2.842,fairZ+3.756-.48*p],[fairX,2.354,fairZ-2.6],42,6.525,.056)
    }else intro(f)
    return []
  }
}
