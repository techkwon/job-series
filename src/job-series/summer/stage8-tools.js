import * as T from './vendor/three.module.js'
import {group,box,decal,plane,mat,mesh} from './kit.js'
import {batch} from './batch.js'
import {dice} from './dice.js'
import {sculpt} from './minjae.js'
import {ball,tube,rod,ring,plate,ornament,ovalShadow,dial,arch,ink,teal,red,cream,gold,blush,sea,tau} from './stage8-paint.js'

const {sin,cos,PI}=Math
const ease=T.MathUtils.smoothstep

export function signs(scene){
  const stable=group(scene),hand=group(stable)
  hand.name='안내원의 시범 팻말'
  const handle=group(hand)
  tube(handle,ink,0,-.446,0,.043,.585)
  tube(handle,gold,0,-.252,0,.053,.124)
  batch(handle)
  const circle=group(stable)
  circle.name='손끝의 궤적'
  for(let i=0;i<10;i++){
    const a=(i+1)*.474
    ball(circle,mat(i<3?'#ffd267':cream,false),-.162*sin(a),.162*cos(a),0,.022-i*.00123)
  }
  batch(circle)
  const pads=new Map(),cards=new Map()
  for(const id of ['wave','heart','beat','bow','go','stop','swap','help','mallet','leaf','sun','star']){
    const a=dial(stable,id);a.visible=false
    pads.set(id,a)
    const b=a.clone();b.visible=false;hand.add(b);cards.set(id,b)
  }
  // 고른 원판 주위에 입력으로 인식된 회전량만큼 흰 선을 채운다.
  const motion=mesh(stable,new T.RingGeometry(.516,.572,64,1,PI*.5),mat('#ffe480',false),0,0,0)
  motion.name='따라 그린 손짓'
  const motionBeat=(pad,p)=>{
    motion.visible=true
    motion.position.copy(pad.position)
    motion.quaternion.copy(pad.quaternion)
    motion.scale.copy(pad.scale)
    motion.translateZ(.065)
    motion.geometry.setDrawRange(0,6*Math.round(64*p))
  }
  let shown=''
  function reset(){
    stable.visible=false;motion.visible=hand.visible=circle.visible=false
    for(const pad of pads.values())pad.visible=false
  }
  function placard(id,x,y,z,k=.45){
    if(shown!==id){
      if(shown)cards.get(shown).visible=false
      shown=id
      cards.get(id).visible=true
    }
    stable.visible=hand.visible=true
    hand.position.set(x,y,z);hand.scale.setScalar(k)
  }
  function display(id,x,y,z,k,tilt=0,tap=0,angle=0){
    const pad=pads.get(id)
    stable.visible=pad.visible=true
    pad.position.set(x,y-.026*tap,z-.061*tap)
    pad.rotation.set(tilt,angle,tap*.042)
    pad.scale.setScalar(k*(1-.08*tap))
    return pad
  }
  function trace(x,y,z,angle){
    stable.visible=circle.visible=true
    circle.position.set(x,y,z)
    circle.rotation.z=angle
  }
  return {reset,placard,display,trace,motionBeat}
}
// 같은 관객을 산책로와 무대, 교대소에서 알아볼 수 있게 소품을 골격에 고정한다.
export function finishCostume(person,index){
  const office=index===0
  const body=person.root.getObjectByName('body')
  body.add(sculpt('동산 나들이 장식',({oval,sweep})=>{
    if(office){
      // 재킷의 주머니와 작은 기념 배지.
      sweep('#c2d7e4',[[-.067,.242,.144],[-.101,.246,.127],[-.141,.251,.094]],.005,.003)
      oval('#ce8844',-.123,.314,.129,.024,.024,.008)
      oval('#ffc24f',-.123,.314,.134,.022,.022,.006)
      oval(cream,-.129,.322,.141,.008,.008,.003)
    }else{
      // 앞치마에 접힌 천과 꽃잎 색의 매듭.
      for(const s of [-1,1]){
        sweep('#759255',[[s*.13,.136,.099],[s*.118,.044,.118],[s*.119,-.041,.126]],.004,.002)
        oval('#e37844',.124+s*.018,.315,.124,.023,.013,.009,.48*s)
      }
      oval('#ffdc94',.124,.315,.133,.011,.011,.008)
    }
  }))
  for(const part of person.root.children){
    if(part.name!=='forearm')continue
    part.add(sculpt('나들이 손목과 소매',({shell,oval})=>{
      if(office){
        for(const y of [-.133,-.085]){
          const r=y<-.1?.063:.068
          shell((j,a)=>j===1?'#536585':cos(5*a)>.5?'#657895':'#435370',[
            [y-.012,r-.006,r-.005],[y,r+.003,r+.004],[y+.016,r-.002,r-.001]
          ],18)
        }
        for(let j=0;j<2;j++)oval('#d3b675',0,-.186+.022*j,.056,.007,.007,.003,0,8,5)
      }else{
        shell(teal,[[-.211,.038,.04],[-.185,.039,.041]],14)
        shell(gold,[[-.202,.039,.041],[-.196,.04,.042]],14)
      }
    }))
  }
  return person
}

export function festivalGuest(person,i){
  const torso=group(person.root.skeleton.bones[0]),head=group(person.head)
  const c=[teal,'#ca5042',gold,red,'#746992','#2988ab',teal][i]
  if(i%2===0){
    // 비스듬히 멘 가방, 어깨끈과 금속 단추.
    const strap=group(torso)
    rod(strap,ink,[-.137,.405,.079],[-.089,.323,.14],.017)
    rod(strap,ink,[-.089,.323,.14],[.123,.041,.147],.017)
    const pack=group(strap,.107,.049,.154)
    pack.rotation.z=.174
    plate(pack,c,0,0,0,.164,.128,.071,.031)
    plate(pack,cream,0,.026,.036,.16,.064,.012,.014)
    ball(pack,gold,0,.003,.047,.015)
  }else{
    // 행사 기념 즉석 카메라. 끈과 렌즈를 각각 한 덩어리로 만든다.
    for(const s of [-1,1])rod(torso,ink,[s*.109,.432,.074],[s*.064,.211,.157],.009)
    plate(torso,ink,0,.182,.155,.191,.128,.064,.027)
    plate(torso,c,0,.182,.182,.189,.077,.023,.014)
    plate(torso,cream,.042,.247,.158,.058,.031,.044,.009)
    for(const [j,color] of [cream,ink,'#487d9a'].entries())tube(torso,color,0,.182,.206+j*.016,.051-.014*j,.021).rotation.x=PI/2
    ball(torso,cream,-.008,.189,.252,.007)
  }
  if(i===0){
    // 표식 리본과 하얀 꽃잎.
    const pin=group(head,-.103,.103,.109)
    pin.rotation.y=-.511
    for(let j=0;j<5;j++)ball(pin,cream,.038*cos(j*tau/5),.038*sin(j*tau/5),0,.024)
    ball(pin,gold,0,0,.015,.03)
    for(const s of [-1,1])ball(head,gold,.152*s,-.07,.018,.012,.017,.013)
  }else if(i===1||i===4){
    tube(head,c,0,.095,-.008,.179,.028)
    ornament(head,cream,0,.128,.166,.048)
    ball(head,c,0,.213,-.02,.024,.019,.024)
  }
  batch(torso);batch(head)
}

// 1인칭에서는 손등을 향해 본다. 팔꿈치부터 손목과 손바닥까지 같은 단면을 잇고,
// 각 손가락의 굽힘만 정점 위치로 섞는다. 착용 전에는 손목띠로 좌우를 구분한다.
export function fieldHand(side){
  const shade=new T.Color('#b96545'),skin=new T.Color('#eb9d71'),light=new T.Color('#ffd3a7')
  const tone=(_n,a,v)=>skin.clone().lerp(shade,.18-.08*cos(a)).lerp(light,.27*v+.1*cos(a))
  const model=spread=>sculpt('산책로 손등',({shell,oval,sweep})=>{
    shell(tone,[
      [-.604,.082,.079],[-.437,.078,.072],[-.297,.071,.067,.002,side*.004],
      [-.201,.062,.056,.004,side*.006],[-.146,.056,.052,.002,side*.004],
      [-.102,.049,.047,0],[-.072,.048,.041],[-.05,.048,.039,.002,side*.0016],
      [-.038,.05,.039,.002,side*.002],[-.021,.049,.038,.002,side*.002],
      [-.008,.057,.038],[.019,.066,.036,.002,-side*.003],[.042,.072,.034,.002],
      [.064,.073,.033],[.077,.072,.031],[.089,.068,.027,0,-side*.002],
      [.099,.06,.023,0,-side*.004],[.104,.044,.014],[.108,.018,.007]
    ],24)
    // 새끼손가락 쪽 손목 돌출과 손등으로 퍼지는 힘줄은 손가락을 펼 때에만 살짝 드러낸다.
    oval('#eb9d71',side*.039,-.041,.016,.013,.016,.015,0,10,6)
    for(let i=0;i<4;i++){
      const finger=[.109,.122,.112,.086][i]
      const x=side*[-.052,-.017,.019,.053][i],fan=side*[-.024,-.005,.013,.032][i]
      const y=i===3?.069:.081
      const bend=.024+.005*i+(1-spread)*[.029,.047,.055,.061][i]
      const r=[.0165,.017,.016,.014][i]
      const dx=fan*(.65+.59*spread)
      const tipY=y+finger*(1-(1-spread)*(.104+.034*i))
      const points=[
        [x*.86,y-.02,.003],[x,y+.01,.008],[x+dx*.36,y+finger*.435,.011-bend*.125],
        [x+dx*.74,y+finger*(.61+.063*spread),.006-bend*.432],[x+dx,tipY,-bend]
      ]
      sweep((t,a)=>skin.clone().lerp(light,.23+.11*cos(a)+.16*t),points,r,r*1.06,[0,0,1],
        t=>1.18-.347*t+.053*cos(t*4*PI),14,10)
      const h=x*.948
      const knuckleZ=.028-.008*Math.abs(x)/.052
      oval('#eba47e',h,y,knuckleZ-.006,r*.934,.018,.01,side*.07,10,6)
      const tendon=[[-side*.003,-.041,.039],[h*.392,.009,.036],[h*.78,.054,.032-.006*Math.abs(x)/.052],[h,y,knuckleZ]]
      sweep('#f1b48d',tendon,.0029,.0017+.0027*spread,[0,0,1],true,8,5)
      oval('#f5b58d',x+dx,tipY,-bend,r*.878,r*.925,r*.897,0,12,8)
      oval('#fcd0b2',x+dx*.929,tipY-.003,-bend+.014,r*.583,.009,.005,-dx*2,10,6)
    }
    const x=-side*(.092+.024*spread)
    sweep('#eda67d',[[-side*.022,-.025,.021],[-side*.05,.014,.019],[-side*.076,.048,-.002]],.021,.012,[0,0,1],true,11,7)
    sweep((_t,a)=>skin.clone().lerp(light,.208+.142*cos(a)),
      [[-side*.038,-.008,-.006],[-side*.061,.021,-.011],[-side*.083,.046,-.016],[x,.073,-.022],[x,.105,-.037]],
      .024,.024,[0,0,1],t=>1.28-.537*t,15,10)
    oval('#f4b48c',x,.105,-.037,.018,.019,.018,0,12,8)
    oval('#ffd2b2',x,.104,-.022,.01,.011,.005,0,10,6)
  })
  const hand=model(0),relaxed=model(1)
  // 손목에서 꺾이는 정도만큼 손등과 손톱도 함께 회전한다. 팔뚝은 같은 자리에 둔다.
  for(const [index,shape] of [hand,relaxed].entries()){
    const {position}=shape.geometry.attributes
    for(let i=0;i<position.count;i++){
      const x=position.getX(i),y=position.getY(i),z=position.getZ(i)
      const a=ease(y,-.078,.043)*(index?.081:-.256),dy=y+.047
      position.setXYZ(i,x+dy*sin(a)*side*.344,dy*cos(a)-z*sin(a)-.047,dy*sin(a)+z*cos(a))
    }
    shape.geometry.computeVertexNormals()
  }
  for(const name of ['position','normal'])hand.geometry.morphAttributes[name]=[relaxed.geometry.attributes[name]]
  hand.updateMorphTargets()
  relaxed.geometry.dispose()
  const band=sculpt('손목띠와 소매',({shell,oval,sweep})=>{
    shell('#096758',[[-1.36,.116,.117],[-.49,.098,.096],[-.399,.085,.082],[-.375,.087,.084]])
    shell('#0e8171',[[-.426,.097,.094],[-.407,.1,.098],[-.363,.094,.092],[-.353,.084,.081]])
    shell(gold,[[-.376,.096,.095],[-.367,.096,.095]])
    if(side<0){
      shell('#0d655e',[[-.162,.06,.056],[-.099,.054,.051],[-.094,.052,.049]])
      shell(teal,[[-.158,.061,.057],[-.102,.055,.052]])
      for(const y of [-.155,-.106])shell(cream,[[y,.061,.057],[y+.004,.06,.057]])
      oval(gold,0,-.127,.057,.033,.033,.009,0,16,8)
      oval('#144057',0,-.127,.063,.028,.028,.008,0,16,8)
      for(const [x,y] of [[.001,.021],[.014,-.005]])sweep(cream,[[0,-.127,.072],[x,-.127+y,.072]],.0028,.0019,[0,0,1],false,3,5)
    }
  })
  hand.add(band)
  return hand
}

// 무대의 둥글북은 손님을 맞고, 접수 담당자는 초대권이 놓인 쟁반을 아래에서 받친다.
export function trayHand(s){
  return sculpt('안내 동료의 손',({oval,sweep})=>{
    const tone=(t,a)=>new T.Color('#e89063').lerp(new T.Color('#ffd2a7'),.25+.2*t+.134*cos(a))
    const wrap=(color,points,r,d=r,taper=undefined,n=10,m=10)=>{
      sweep(color,points.map(([x,y,z])=>[x*s,y,z]),r,d,[0,0,1],taper,n,m)
    }
    // 아래에서 비스듬히 들어오는 팔목과 유니폼의 배색 끝단.
    wrap('#176b5c',[[1.623,-1.04,-.058],[1.49,-.748,-.018],[1.385,-.543,.005]],.122,.114,t=>1.14-.176*t)
    wrap(gold,[[1.417,-.601,-.004],[1.407,-.58,.002]],.123,.118)
    wrap(tone,[[1.411,-.59,.004],[1.332,-.455,.019],[1.241,-.339,.029]],.091,.082,t=>1.078-.233*sin(t*PI))
    oval('#efa678',s*1.232,-.337,.025,.138,.115,.083,.541*s,16,10)
    for(let i=0;i<4;i++){
      const x=1.067+i*.058,dy=.013*i
      wrap(tone,[[1.218,-.385,.013],[x+.032,-.344-dy,.031],[x,-.317-dy,.073],[x+.008,-.27-dy,.106]],.031,.028,t=>1.22-.371*t)
      oval('#fcc098',(x+.008)*s,-.27-dy,.106,.027,.026,.024,0,10,6)
    }
    // 엄지 끝은 표의 활자보다 바깥쪽, 쟁반 테두리 위에 닿는다.
    wrap(tone,[[1.311,-.36,.031],[1.301,-.262,.084],[1.252,-.185,.114],[1.215,-.133,.129]],.051,.052,t=>1.34-.552*t)
    oval('#f4ae81',1.215*s,-.133,.129,.041,.046,.04,-.459*s,14,8)
    oval('#ffd8b7',1.217*s,-.129,.165,.025,.027,.006,-.459*s,12,8)
  })
}
export function walkway(scene){
  const walkway=group(scene),tracks=[]
  const sides=group(walkway)
  for(const s of [-1,1]){
    for(let i=-4;i<2;i++)tube(sides,s<0?'#ea7254':teal,s*1.855,.008,i*1.86,.154,.018)
    box(sides,cream,1.855*s,.019,-2,.055,.016,10.38)
  }
  batch(sides)
  const garden=group(walkway)
  for(const s of [-1,1]){
    // 양옆 꽃등이 뒤로 흐르며 입구에서 관람 구역까지 걸어온 거리를 보여 준다.
    for(let k=0;k<3;k++){
      const x=2.259*s,z=1.619-1.829*k
      tube(garden,teal,x,.244,z,.061,.456)
      tube(garden,ink,x,.061,z,.167,.094)
      tube(garden,gold,x,.137,z,.094,.059)
      const petal=group(garden,x,.564,z)
      petal.rotation.y=-.54*s
      for(let j=0;j<6;j++){
        const a=j*PI/3
        ball(petal,[cream,'#f68da2',gold][k],.143*cos(a),.143*sin(a),0,.091,.091,.054)
      }
      ball(petal,[gold,cream,teal][k],0,0,.022,.118,.118,.072)
    }
  }
  batch(garden)
  for(const x of [-.999,0,.999]){
    const root=group(walkway,x,0,.953)
    // 왼쪽 앞에서 오는 해에 맞춰 접지 음영을 오른쪽 뒤로 조금 민다.
    ovalShadow(root,.045,-.035,1.2,1.12)
    const disk=group(root)
    tube(disk,ink,0,.019,0,.406,.044)
    tube(disk,teal,0,.051,0,.394,.039)
    tube(disk,'#fff0c1',0,.078,0,.337,.028)
    ball(disk,'#e9cca4',-.046,.09,.07,.103,.018,.151).rotation.y=.22
    ball(disk,'#e9cca4',.077,.09,-.088,.098,.018,.135).rotation.y=-.21
    batch(disk)

    const target=group(root)
    // 밝은 고리와 어두운 경계를 병합해 드로우 콜 한 번으로 그린다.
    const rim=group(target)
    ring(rim,mat('#fff8af',false),0,.123,0,.416,.025,40).rotation.x=PI/2
    ring(rim,mat(ink,false),0,.114,0,.449,.015,40).rotation.x=PI/2
    batch(rim)
    tube(target,red,0,.105,0,.34,.022)
    const star=ornament(target,gold,0,.28,0,.216)
    const echo=ring(target,mat('#fff6bd',false),0,.117,0,.434,.012,32)
    echo.rotation.x=PI*.5
    const aisle=group(root)
    for(let j=0;j<7;j++)for(const s of [-1,1]){
      box(aisle,'#fbf0d2',s*.458,.014,-.09-.434*j,.035,.019,.289)
    }
    batch(aisle)
    const cone=group(root,0,.009,-.788)
    plate(cone,ink,0,.032,0,.594,.493,.073,.061).rotation.x=PI/2
    for(let i=0;i<4;i++){
      const r=.24-.051*i
      mesh(cone,new T.CylinderGeometry(r-.051,r,.185,14),i%2?cream:red,0,.186+.178*i,0)
    }
    ball(cone,red,0,.812,0,.044)
    batch(cone)
    const rope=group(root,0,.011,-.695)
    for(const s of [-1,1]){
      tube(rope,ink,s*.344,.052,0,.128,.104)
      tube(rope,teal,s*.344,.424,0,.048,.741)
      ball(rope,gold,s*.344,.861,0,.086)
    }
    arch(rope,'#ba3040',[[-.342,.769,0],[0,.579,.044],[.342,.769,0]],.051)
    for(const s of [-1,1])box(rope,cream,s*.157,.612,.053,.068,.099,.083).rotation.z=.368*s
    batch(rope)
    const rimLight=ring(root,mat(cream,false),0,.103,0,.377,.016,30)
    rimLight.rotation.x=PI/2
    rimLight.visible=false
    tracks.push({root,target,star,echo,aisle,cone,rope,disk,rimLight})
  }
  const stop=group(walkway)
  const button=group(stop)
  tube(button,ink,0,.054,0,.343,.105)
  tube(button,red,0,.115,0,.308,.048)
  const paddle=group(button,0,.376,0)
  paddle.rotation.x=-.372
  mesh(paddle,new T.CylinderGeometry(.324,.324,.081,8),ink,0,0,0).rotation.set(PI/2,PI/8,0)
  mesh(paddle,new T.CylinderGeometry(.284,.284,.036,8),'#d8493c',0,0,.049).rotation.set(PI/2,PI/8,0)
  plate(paddle,cream,0,0,.079,.296,.083,.036,.021)
  batch(button)
  return {walkway,tracks,stop,sides,garden}
}
// 카메라, 북과 하트에서 쓰는 판정 눈금. 양 끝과 커서를 같은 좌표계에 둔다.
function rail(scene){
  const root=group(scene),shell=group(root)
  plate(shell,ink,0,0,-.013,1.168,.155,.038,.077)
  plate(shell,mat('#123649',false),0,0,.018,1.09,.105,.029,.05)
  for(const s of [-1,1])ball(shell,gold,s*.554,0,.008,.013)
  for(let i=-5;i<=5;i++)box(shell,mat('#728c97',false),i*.1,0,.035,.006,.043,.006)
  batch(shell)
  const band=box(root,mat('#18a881',false),0,0,.04,1,.057,.009)
  const ends=[-1,1].map(s=>{
    const stop=group(root)
    box(stop,mat(cream,false),0,0,.049,.014,.123,.018)
    for(const y of [-1,1])box(stop,mat(cream,false),-s*.019,y*.055,.049,.039,.011,.018)
    return batch(stop)
  })
  const needle=box(root,mat(cream,false),0,0,.067,.024,.125,.018)
  function show(f,x,y,z,width,charm=null){
    const {low,high}=f.step,active=f.inZone||f.assisted
    root.visible=true;root.position.set(x,y,z);root.scale.setScalar(width)
    band.position.x=f.zoneCenter-.5
    band.scale.x=high-low
    band.material=mat(active?'#58f4b2':'#18a881',false)
    ends[0].position.x=low-.5
    ends[1].position.x=high-.5
    needle.position.x=f.meter-.5
    needle.visible=!charm
    needle.scale.y=active?.162:.117
    if(charm){
      charm.visible=true
      charm.position.set(x+(f.meter-.5)*width,y,z+.088*width)
      charm.scale.setScalar(width*(active?.089:.076))
      charm.rotation.set(0,0,(f.meter-.5)*.38)
    }
  }
  return {root,show}
}
// 번호핀과 키는 같은 행동 배열을 따른다. 북채 고장 시 북채 자리 자체가 없다.
function instruments(parent){
  const rail=group(parent),keys=new Map()
  const bar=group(rail)
  plate(bar,ink,0,.113,.923,2.414,.154,.358,.066)
  plate(bar,'#105c58',0,.097,1.098,2.361,.164,.051,.065)
  for(const s of [-1,1])ball(bar,gold,s*1.126,.097,1.126,.023)
  batch(bar)
  for(const id of ['wave','beat','heart','bow']){
    const key=group(rail),p=group(key)
    key.name='안무 소품 · '+id
    const light=tube(key,mat(cream,false),0,.089,0,.197,.031)
    tube(p,ink,0,.061,0,.203,.077)
    tube(p,teal,0,.108,0,.194,.022)
    tube(p,cream,0,.127,0,.171,.023)
    if(id==='wave'){
      tube(p,teal,0,.181,0,.061,.091)
      ball(p,'#f69236',0,.271,.009,.092,.094,.053)
      for(let j=0;j<4;j++){
        const x=(j-1.5)*.043
        ball(p,gold,x,.355-.013*Math.abs(j-1.14),0,.023,.088,.028).rotation.z=-x*2
      }
      ball(p,gold,-.089,.262,.019,.038,.076,.036).rotation.z=.609
      ball(p,'#ffda80',.031,.278,.054,.032,.023,.009)
    }else if(id==='beat'){
      for(const s of [-1,1]){
        rod(p,'#754029',[-s*.118,.132,0],[s*.118,.384,s*.039],.022)
        ball(p,s<0?gold:red,s*.118,.383,s*.039,.061)
        ring(p,cream,s*.118,.383,s*.039,.061,.006,12).rotation.x=PI/2
      }
    }else if(id==='heart'){
      ornament(p,'#ec405e',0,.274,.014,.163,'heart')
      ball(p,'#ffb8a3',-.061,.355,.032,.023,.031,.01).rotation.z=-.517
    }else{
      ball(p,'#1e566e',0,.217,0,.147,.121,.142)
      tube(p,ink,0,.177,0,.178,.051)
      tube(p,gold,0,.209,0,.149,.028)
      tube(p,teal,0,.331,0,.055,.057)
      ball(p,red,0,.376,0,.043)
      ornament(p,cream,0,.266,.137,.037)
    }
    batch(p)
    keys.set(id,{key,light})
  }
  function show(f,i,id,press){
    const {key,light}=keys.get(id)
    const n=f.actions.length
    rail.visible=key.visible=true
    key.position.set((i-(n-1)*.5)*(n===4?.601:.794),.116-.037*press,.851)
    key.rotation.set(-.151,0,f.reduced?0:.056*press)
    const hit=f.hit?.id===id
    light.material=mat(hit?f.hit.ok?'#69ffc7':'#fc7961':f.held===id||f.hover===id?cream:'#66cbad',false)
    return key
  }
  function reset(){
    rail.visible=false
    for(const {key} of keys.values())key.visible=false
  }
  return {show,reset}
}
// 무대에 달아 둔 등 셋이 관객과 함께 주고받을 동작을 보여 준다.
// 그 동작을 마치면 별이 켜진다. 재시도 중에는 앞서 켜 둔 별을 유지한다.
function rhythmLights(scene){
  const root=group(scene),frame=group(root)
  root.name='셋을 세는 무대 등'
  const lights=[]
  for(let i=0;i<3;i++){
    const x=(i-1)*.647,y=2.486+.028*Math.abs(i-1),z=-1.816
    rod(frame,ink,[x,2.953,z],[x,y,z],.018)
    tube(frame,gold,x,y+.229,z,.072,.049)
    const lamp=group(root,x,y,z)
    lamp.name='박자등 '+(i+1)
    ring(frame,ink,x,y,z,.242,.034,32)
    const lens=tube(lamp,cream,0,0,0,.224,.049)
    lens.rotation.x=PI/2
    const halo=ring(lamp,cream,0,0,.016,.223,.015,32)
    const heart=ornament(lamp,'#dc3651',0,0,.053,.172,'heart')
    const drum=group(lamp)
    for(const s of [-1,1]){
      rod(drum,'#773f28',[-.106*s,-.129,.054],[.096*s,.086,.055+s*.025],.023)
      ball(drum,s>0?red:teal,.096*s,.088,.064,.059)
    }
    batch(drum)
    const star=ornament(lamp,mat('#ffdf6c',false),0,0,.056,.177)
    lights.push({lens,halo,heart,drum,star})
  }
  batch(frame)
  function show(f,t){
    root.visible=true
    const current=f.step.phrase??(f.index===0? -1:3)
    for(const [i,{lens,halo,heart,drum,star}] of lights.entries()){
      const done=i<current||i===current&&f.hit?.ok
      const active=i===current&&!done
      const tap=active&&!f.reduced?.5+.5*cos(t*6):0
      lens.material=mat(done?'#116a5d':active?'#fff0b8':'#b4d0cc',false)
      halo.material=mat(done?'#9dffd1':active?'#ffaf32':ink,false)
      halo.scale.setScalar(1+.061*tap)
      const pose=f.card.refrain[i]==='heart'
      heart.visible=!done&&pose;drum.visible=!done&&!pose
      star.visible=!!done
      star.scale.setScalar(.177+(f.reduced||i!==current?0:.07*sin(PI*(f.hit?.p||0))))
    }
  }
  return {root,show}
}

// 손잡이 축에 손바닥을 맞춘다. 하트를 올리고 두 조각을 이을 때도 손이 따라간다.
function halfHeart(scene,s){
  const half=group(scene)
  half.name=s<0?'왼쪽 하트 조각':'오른쪽 하트 조각'
  const platePart=group(half)
  const shape=s<0?'leftHeart':'rightHeart'
  ornament(platePart,s<0?'#d83c58':'#df475e',0,0,0,1,shape)
  ornament(platePart,s<0?'#f45769':'#ff6979',0,0,.046,.916,shape)
  // 끝을 맞춘 뒤 하나로 읽히도록 하트 안에 황금빛 바느질과 부드러운 하이라이트를 둔다.
  for(let i=0;i<5;i++){
    const u=i/5,dx=.073+.108*i
    box(platePart,'#ffe7c5',s*dx,-.601+.477*u,.143,.038,.069,.017).rotation.z=-s*.84
  }
  ball(platePart,'#ffab9c',s*.465,.617,.139,.127,.054,.022).rotation.z=-s*.49
  for(const y of [-.104,.321]){
    rod(platePart,gold,[s*.612,y,-.034],[s*1.026,y,.038],.047)
    ball(platePart,cream,s*.676,y,.124,.049)
  }
  tube(platePart,ink,s*1.025,.111,.038,.063,.449)
  for(const y of [-.11,.328])tube(platePart,gold,s*1.025,y,.038,.078,.084)
  batch(platePart)
  const grip=group(half,s*1.025,.111,.075)
  grip.name='하트 손잡이'
  return {half,grip}
}

export function actionProps(scene){
  const drum=group(scene)
  for(const [y,r,c,h] of [[.242,.365,'#ee7142',.389],[.084,.392,ink,.078],[.398,.393,ink,.094],[.443,.378,cream,.036]]){
    tube(drum,c,0,y,0,r,h)
  }
  for(let i=0;i<10;i++){
    const a=i*tau/10
    ball(drum,gold,sin(a)*.378,.39,cos(a)*.378,.026)
    box(drum,cream,sin(a)*.366,.25,cos(a)*.366,.031,.221,.027).rotation.set(0,a,.377*(i%2?1:-1))
  }
  ring(drum,gold,0,.465,0,.312,.012).rotation.x=PI*.5
  batch(drum)
  const cradle=group(scene)
  tube(cradle,ink,0,-.169,0,.046,.351)
  tube(cradle,teal,0,-.338,0,.225,.042)
  tube(cradle,gold,0,-.306,0,.129,.031)
  tube(cradle,ink,0,.009,0,.249,.061)
  box(cradle,ink,-.306,.101,0,.072,.045,.093)
  tube(cradle,teal,-.345,.109,0,.047,.129)
  ring(cradle,gold,-.345,.172,0,.047,.008,16).rotation.x=PI/2
  batch(cradle)
  const mallet=group(scene)
  tube(mallet,'#75452f',0,.099,0,.022,.419)
  tube(mallet,teal,0,-.059,0,.025,.099)
  tube(mallet,gold,0,.242,0,.033,.044)
  ball(mallet,'#b42542',0,.312,0,.069,.069,.069)
  ball(mallet,red,0,.325,.013,.063,.062,.064)
  ring(mallet,cream,0,.314,0,.066,.008,16).rotation.x=PI/2
  batch(mallet)
  const pedals=instruments(scene),lights=rhythmLights(scene)
  const target=ornament(scene,mat('#ffda46',false),0,1,0,.16)
  const heart=ornament(scene,'#e94e70',0,.98,.69,.2,'heart')
  const glow=ring(scene,mat('#fff9d6',false),0,1,0,.28,.017,40)
  const pieces=[halfHeart(scene,-1),halfHeart(scene,1)]
  const meter=rail(scene)
  const sparks=group(scene)
  for(let i=0;i<6;i++){
    const a=tau*i/6+.229
    box(sparks,mat(i%2?cream:gold,false),cos(a)*.335,sin(a)*.337,0,.135,.031,.025).rotation.z=a
  }
  batch(sparks)
  const cloth=group(scene)
  plate(cloth,teal,0,0,0,.29,.202,.033,.035)
  plate(cloth,'#b8ecd5',.017,.026,.023,.278,.187,.018,.027)
  box(cloth,teal,-.04,.039,.034,.009,.15,.003)
  box(cloth,teal,-.075,.039,.034,.015,.15,.003)
  batch(cloth)
  const dust=group(scene)
  const smudge=decal((g,w,h)=>{
    const r=dice(116)
    for(let i=0;i<89;i++){
      g.fillStyle=i%2?'#e1d5bd':'#fff2db'
      g.beginPath()
      g.ellipse(r.float()*w,r.float()*h,8+r.int(27),4+r.int(19),r.float()-.5,0,tau)
      g.fill()
    }
  },512,328)
  smudge.alphaTest=.01;smudge.depthWrite=false
  for(const s of [-1,1])plane(dust,smudge,s*.16,.032,.021,.31,.21)
  const towel=group(scene)
  for(let j=0;j<3;j++){
    plate(towel,j===1?'#b8ead3':cream,.006*j,.043*j,0,.327,.054,.181,.023)
    box(towel,j===1?teal:gold,.085,.044*j,.093,.022,.041,.009)
  }
  batch(towel)
  const stick=group(scene),tip=group(scene)
  tube(stick,'#77462c',0,.078,0,.021,.33)
  tube(stick,teal,0,-.021,0,.025,.124)
  tube(stick,gold,0,.241,0,.025,.029)
  ball(tip,red,0,0,0,.079)
  ring(tip,cream,0,.012,0,.079,.006,18).rotation.x=PI/2
  batch(stick);batch(tip)
  const parts=[lights.root,cloth,dust,drum,cradle,mallet,heart,glow,target,meter.root,sparks,towel,stick,tip,...pieces.map(p=>p.half)]
  const reset=()=>{for(const p of parts)p.visible=false;pedals.reset()}
  return {reset,drum,cradle,mallet,towel,stick,tip,lanterns:lights.show,pedal:pedals.show,target,heart,glow,pieces,rail:meter.root,meter:meter.show,sparks,cloth,dust,smudge}
}
export function sparkles(scene){
  const p=group(scene),r=dice(1807),bits=[]
  const geometry=new T.PlaneGeometry(.052,.037)
  const paint=[gold,red,sea,blush,cream].map(c=>new T.Color(c))
  const inst=new T.InstancedMesh(geometry,new T.MeshBasicMaterial({side:T.DoubleSide}),64)
  inst.frustumCulled=false;p.add(inst)
  for(let i=0;i<inst.count;i++){
    inst.setColorAt(i,r.pick(paint))
    bits.push({x:r.float()*2-1,y:r.float()*1.32+.84,z:r.float()*1.9-1.4,w:r.float()+.44,spin:r.float()*7-3})
  }
  const tmp=new T.Object3D()
  function show(t,age,ambient=false){
    p.visible=ambient||age>=0&&age<=1.01
    if(!p.visible)return
    for(let i=0;i<bits.length;i++){
      const a=bits[i]
      const progress=ambient?(i*.219+t*.25*a.w)%1:age
      const x=ambient?a.x*3.5+.25*sin(i+t*1.4):a.x*(.35+2*ease(progress,-.35,.91))
      const y=ambient?3.22-progress*3.24:1.32+a.y*progress*1.91-4*progress*progress
      tmp.position.set(x,y,a.z)
      tmp.rotation.set(.42*t+i,1.08*t+i,progress*a.spin*4)
      tmp.scale.setScalar(a.w*(ambient?.77:1-ease(progress,.59,1)))
      tmp.updateMatrix();inst.setMatrixAt(i,tmp.matrix)
    }
    inst.instanceMatrix.needsUpdate=true
  }
  return show
}
export function shadow(parent,w,d){
  return ovalShadow(parent,0,0,w,d)
}
