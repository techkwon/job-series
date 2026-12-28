import * as T from './vendor/three.module.js'
import {actor} from './actors.js'
import {tube,ball,ornament,ink,gold} from './stage8-paint.js'
import {extra} from './actor-crowd.js'
import {view,ease,mix,dragTo,mat} from './kit.js'
import {park} from './stage8-park.js'
import {drummer,guideLook,glove,footMarker} from './stage8-mascot.js'
import {shelter,patchDesk,frontDesk,queueItems,ropeBag,backdropMask,cameraBar,restingPrints,invitation} from './stage8-props.js'
import {rewards,studio} from './stage8-prize.js'
import {finishCostume,festivalGuest,fieldHand,trayHand,signs,walkway,actionProps,sparkles,shadow} from './stage8-tools.js'

const {PI,sin,cos}=Math
const lanes=['left','middle','right']
const laneX=id=>lanes.indexOf(id)-1
const smooth=(v)=>ease(v,0,1)
const pulse=v=>sin(PI*Math.max(0,Math.min(1,v)))
const eye=new T.Vector3(),focus=new T.Vector3()
function shot(f,from,aim,w,h,up=0,side=0){
  const d=eye.fromArray(from).distanceTo(focus.fromArray(aim))
  const distance=Math.max(h,w/f.aspect)
  const target=distance*.809
  const pos=target>d?from.map((v,i)=>aim[i]+(v-aim[i])*target/d):from
  view(f.camera,f.aspect,pos,aim,360/PI*Math.atan(h/(2*Math.max(d,target))),w,up,side)
}
function at(o,x,y,z,theta=0,size=1){
  o.visible=true
  o.position.set(x,y,z)
  o.rotation.set(0,theta,0)
  o.scale.setScalar(size)
}
function people(scene){
  const cast=[]
  function add(a,w,d){
    const contact=shadow(a.root,w,d)
    contact.position.y=.022
    scene.add(a.root)
    cast.push(a)
    return a
  }
  const jin=add(actor('jinwoo','park'),.82,.64)
  const drummerJin=add(actor('jinwoo','street'),.82,.64)
  const daon=add(guideLook(actor('guest2','park')),.82,.64)
  const guests=[add(actor('guest4'),.79,.74),add(actor('guest1'),.79,.74)].map(finishCostume)
  const drum=add(drummer(scene),1.46,1.07)
  const resting=drummer(scene)
  const audience=Array.from({length:7},(_,i)=>add(extra(i+2),.66,.61))
  audience.forEach(festivalGuest)
  const fans=audience.slice(0,2).map(person=>{
    const heart=ornament(person.root,'#ef365b',0,.954,.377,.205,'heart')
    heart.name='관객이 내민 하트'
    return heart
  })
  function reset(){
    for(const a of cast)a.root.visible=false
    resting.root.visible=false
    for(const heart of fans)heart.visible=false
  }
  function promenade(t,low,parade){
    const count=low?2:parade?4:5
    for(let i=0;i<count;i++){
      const person=audience[i],s=i%2?1:-1
      if(i<4){
        at(person.root,s*(2.78+sin(i*7.39)*.23),0,-1.41-.56*i,s*-.704)
        person.animate(t,{wave:.6+.32*sin(t*3.17+i),nod:.51})
      }else{
        const route=(t*.38+i*2.619)%9
        at(person.root,s*(route-4.5),0,-4.9+(i-5)*1.262,s*PI/2)
        person.animate(t,{walk:.85})
      }
    }
  }
  function greet(i,t,signal,wave,accent){
    const person=audience[i]
    const pose=signal==='heart'&&i<2
    const hello=signal==='wave'?.742+.139*sin(t*5.64+i):wave
    const thanks=signal==='bow'?.707:.207
    person.animate(t,{wave:pose?0:hello,nod:thanks+.344*accent})
    if(!pose)return
    person.root.rotation.y*=.361
    const fan=fans[i]
    fan.visible=true
    fan.rotation.z=.112*cos(t*2.3+i)
    // 관객의 두 팔이 가슴 높이에서 한 소품을 받친다.
    const joints=person.root.skeleton.bones
    for(const upper of [2,7]){
      const s=upper===2?-1:1
      joints[upper].rotation.set(-.237,0,.073*s)
      joints[upper+1].rotation.set(-1.246,0,-s*.267)
    }
  }
  function cheer(t,accent,pairs,signal){
    // 시야가 넓은 무대 가장자리에서 관객이 안내원의 박자에 답한다.
    for(let i=0;i<pairs*2;i++){
      const s=i%2?1:-1,person=audience[i],offset=i<2?0:1
      at(person.root,s*(3.257+offset*.67),.01,-1.438-offset*.211,-s*.873)
      greet(i,t+i*.181,signal,.274+.195*sin(t*3.76+i)+.33*accent,accent)
    }
  }
  // 세로에서는 무대 뒤의 두 관객을 좌우 가장자리 안에 둔다. 카메라 거리는 그대로 둔다.
  function sideGuests(f,t,wave){
    const camera=f.camera,z=-2.242
    for(let i=0;i<2;i++){
      const s=i?1:-1,person=audience[i]
      const ray=focus.set(s*.756,.123,.5).unproject(camera).sub(camera.position)
      const x=s*Math.min(2.237,Math.abs(camera.position.x+ray.x*(z-camera.position.z)/ray.z))
      const greeting=f.step.target==='wave'
      const respond=Math.min(1,(greeting?.731:.152)+.068*sin(t*3.462+i*1.71)+wave*(greeting?.641:.931))
      at(person.root,x,.016+(f.reduced?0:.021*wave),z,-s*.715,.947)
      if(i)person.root.scale.x*=-1
      greet(i,t+i*.224,f.step.target,respond,wave)
    }
  }
  function waiting(t,card,cue,tight=0){
    // 한 줄의 팀 대표가 앞사람 어깨 너머로 보이도록 뒤로 갈수록 간격을 조금 넓힌다.
    const side=card.lines.indexOf(card.ticket)?1:-1,count=card.count
    for(let i=0;i<count;i++){
      const visitor=audience[i]
      at(visitor.root,side*(.65+.316*i+.014*i*i)*(1-.064*tight),0,-1.46-(.55+.067*tight)*i,-side*.502)
      visitor.animate(t+.21*i,{wave:i===0?.316+.406*cue:0,nod:.317+.444*cue})
    }
  }
  return {jin,drummerJin,daon,drum,resting,guests,promenade,cheer,sideGuests,waiting,reset,audience}
}
export function makeStage(scene){
  const env=park(scene),players=people(scene)
  const {jin,drummerJin,daon,guests,drum,resting}=players
  const {room,sign,bench,flask,propeller,team,badges}=shelter(scene),counter=frontDesk(scene)
  const worktop=patchDesk(scene)
  const water=flask.clone()
  scene.add(water)
  const nums=queueItems(scene),lost=ropeBag(scene),mask=backdropMask(scene),device=cameraBar(scene)
  const consent=invitation(scene)
  const foot=footMarker(scene,jin.root.getObjectByName('sneaker'))
  const cuffs=[]
  for(const s of [-1,1]){
    const grip=trayHand(s)
    grip.castShadow=grip.receiveShadow=false
    consent.tray.root.add(grip)
    const hand=glove(s)
    hand.position.set(s*.379,-.229,.021)
    hand.scale.setScalar(.78)
    hand.rotation.set(.104,0,-s*.437)
    device.print.add(hand)
    const sleeve=tube(device.print,ink,s*.577,-.708,.006,.076,.891)
    sleeve.rotation.z=s*.394
    ball(device.print,ink,s*.415,-.336,.006,.076)
    const cuff=new T.Group()
    scene.add(cuff)
    const plush=new T.Group(),bare=new T.Group()
    cuff.add(plush,bare)
    plush.add(glove(s))
    tube(plush,ink,0,-.772,0,.093,1.346)
    tube(plush,gold,0,-.19,0,.098,.028)
    const handModel=fieldHand(s)
    bare.name=s<0?'진우의 왼손':'진우의 오른손'
    bare.add(handModel)
    cuff.traverse(o=>{o.castShadow=false;o.receiveShadow=false})
    cuffs.push({s,cuff,bare,plush,handModel})
  }
  let footfall=0
  function playerHands(f,narrow,t,hit){
    const plain=!!f.card?.plain&&!!f.step?.paths
    const swing=f.reduced||!f.step?.paths?0:.665*cos(PI*footfall)+.251*sin(t*2.68+.6)
    const press=f.step?.paths&&(f.hover||f.held||f.hit?.id)
    const toward=press==='left'?-1:press==='right'?1:0
    const reply=f.step?.source?.id==='glove'
    const answer=f.step?.mirror&&f.held==='swap'?f.meter:0
    for(const {s,cuff,bare,plush,handModel} of cuffs){
      const moving=reply&&s>0
      cuff.visible=plain||moving||narrow&&!f.openView
      if(!cuff.visible)continue
      bare.visible=plain;plush.visible=!plain
      const camera=f.camera,e=camera.projectionMatrix.elements
      const depth=.585,w=2*depth/e[0],h=2*depth/e[5]
      const confirming=f.hit?.ok&&(moving||f.step?.scene==='signals')
      const swingArm=swing*s
      const turn=s>0&&!f.reduced?answer:0
      const compact=!!f.step?.paths&&f.aspect>.73&&f.aspect<1.58
      const reach=plain&&press?(!toward||s===toward?1:.17)*(f.hit?.ok?pulse(hit):f.held?.552:.245):0
      const lift=f.reduced||moving?0:.013*sin(t*2.38+s)+(confirming?.093:.027)*pulse(hit)+.029*reach
        +(plain?.066:.029)*swingArm+.114*pulse(turn)+.056*sin(turn*PI*2)
      const edge=reply?ease(f.aspect,.729,1.23):0
      // 가로에서는 탈의 그늘에서 장갑을 살짝 앞으로 내어 답신할 손을 먼저 보여 준다.
      const forward=reply?ease(f.aspect,1.49,2.23):0
      const offset=(reply?.244+.083*edge-.057*forward:f.aspect<1.2?.215:.289)-(plain?.043*swingArm+.014*reach:0)
      const base=reply?-.367-.039*edge+.081*forward:compact?-.457:plain?-.391:f.aspect<1.2?-.347:-.373
      const x=offset*s+e[8]*.5-.052*(1-cos(turn*PI*2))
      cuff.position.set(w*x,h*(base+lift+e[9]*.5),-depth)
      cuff.position.applyQuaternion(camera.quaternion).add(camera.position)
      cuff.quaternion.copy(camera.quaternion)
      cuff.rotateZ(((plain?.321:.431)+(confirming&&!moving?.362*pulse(hit):0))*s+.163*swing)
      cuff.rotateX(plain?-.15+.106*swingArm:.171)
      if(plain){
        // 팔이 뒤로 빠지면 손가락을 펴고, 앞에 오면 엄지와 손목을 살짝 감는다.
        handModel.rotation.y=-s*(.232+.158*swingArm)
        handModel.morphTargetInfluences[0]=Math.min(1,.573-.312*swingArm+.392*reach)
      }
      cuff.scale.setScalar(Math.min(w,h)*(.573+(plain?.088*swingArm:0)))
      const squeeze=f.reduced?0:.096*pulse(hit)+.065*pulse(turn)
      plush.scale.set(1+.58*squeeze,1-squeeze,1+.62*squeeze)
      if(moving){
        point('glove',cuff,.085,-.073,.023,.169,[0,0,.047])
        if(confirming&&!f.reduced){
          const key=points.find(p=>p.id===f.hit.id)
          const end=focus.fromArray(key.center).project(camera)
          const pos=temp.set((end.x+e[8])*w/2,(end.y+e[9])*h/2,-depth)
          cuff.position.lerp(pos.applyQuaternion(camera.quaternion).add(camera.position),pulse(hit))
        }
        dragTo(f,cuff,.021)
      }
    }
  }
  const {photos,prints,pencil}=restingPrints(scene)
  const prize=rewards(scene),practice=studio(scene,prints)
  const boards=signs(scene),trail=walkway(scene),fx=actionProps(scene),burst=sparkles(scene)
  const wipeHand=cuffs[1].handModel.clone()
  fx.cloth.add(wipeHand)
  wipeHand.position.set(.099,-.083,.072)
  wipeHand.scale.setScalar(.793)
  wipeHand.rotation.set(-.012,-.117,.548)
  wipeHand.morphTargetInfluences[0]=.94
  const breaks=[room,worktop.bench,water,team,practice,counter,foot.root,nums.obj,nums.counts,nums.stamp,lost.bag,lost.balloon,device.device,device.remote,device.focusFrame,device.print,consent.root,consent.gallery,consent.marks,consent.tray.root,consent.belt.root,photos,trail.walkway]
  const points=[]
  const temp=new T.Vector3()
  function point(id,o,x=0,y=0,z=0,radius=.12,center=null){
    const mid=center?o.localToWorld(temp.fromArray(center)).toArray():undefined
    const loc=o.localToWorld(temp.set(x,y,z))
    points.push({id,x:loc.x,y:loc.y,z:loc.z,radius,center:mid})
  }
  function cover(f,t,portrait){
    const dx=f.reduced?0:f.pointer.x,dz=f.reduced?0:f.pointer.y
    const x=portrait?.387:.403
    const nod=.5+.5*sin(t*2.135)
    at(jin.root,-x,.008,.261,.241)
    jin.animate(t+.541,{smile:.83+.145*nod,wave:.789+.061*sin(t*2.8),talk:.061+.23*nod,
      yaw:-.024+.168*(1-nod)+dx*.118,gaze:.34*(1-nod)+dx*.55,right:[.246,.84,.079]})
    at(drum.root,x,.004,-.372,-.245,portrait?.91:.944)
    drum.animate(t,{wave:.779+.126*sin(t*2.714),tilt:.042*sin(t*1.841),smile:.882,greet:true,
      wink:1-ease(Math.abs(t%3.93-.91),.136,.288)})
    const up=portrait?.115+.066*ease(f.aspect,.47,.64):.029
    shot(f,[.092+.094*dx,1.15+.047*dz,3.343],[0,1.199,0],portrait?2.315:3.46,portrait?3.99:1.892,up,portrait?0:-.151)
  }
  function backstage(t,sit=1){
    room.visible=true
    sign.visible=false
    at(jin.root,-.298,.014,.071,.276)
    jin.animate(t,{sit:true,yaw:.154+.24*sit,smile:.69,pitch:.051-.056*sit,wave:.51*sit})
    at(resting.root,-1.129,.385,.044,.185,.604)
    resting.animate(t,{display:true})
  }
  function films(f,t,portrait){
    const cut=f.shot
    const p=f.reduced?.5:smooth(f.shotTime)
    const mid=portrait?.127:.091
    if(cut==='arrival'){
      players.promenade(t,f.low,false)
      at(jin.root,.002,.018,-1.71+p*1.66,.18)
      jin.animate(t+.3,{walk:1-p*p,yaw:-.336+.534*p,smile:.77,pitch:-.109})
      shot(f,[1.302-.935*p,1.563-.71*p,3.32+p*.052],[0,1.327,0],2.12,3.44-1.45*p,mid*.61)
    }else if(cut==='costume'){
      room.visible=true
      bench.visible=flask.visible=false
      at(daon.root,-.479,.015,.425,.56)
      daon.animate(t,{smile:.83,yaw:.124,talk:.56,right:[.341,1.035,.293],wave:.19})
      at(drum.root,.452,.02,-.238,-.252,.894)
      drum.animate(.162,{tilt:.042})
      shot(f,[.508-p*.688,1.579-p*.179,3],[.042,1.209,0],2.318,2.137-p*.202,mid)
    }else if(cut==='inside'||cut==='greeting'){
      const guide=cut==='greeting',x=guide?-.742+.694*p:portrait?-.24-.659*p:-.44-.76*p
      at(daon.root,x,0,.003)
      daon.animate(t,{smile:.872,talk:guide?.623:0,left:[-.4,1.457,.32],wave:.78,right:[.326,1.088,.258]})
      boards.placard('stop',x+.328,1.344,.26,.414)
      shot(f,[.028,1.332,2.818],[0,1.318,0],guide?1.63:2.25,guide?1.826:1.719,mid)
      return true
    }else if(cut==='bench'||cut==='second'||cut==='single'||f.mode==='rest'){
      const second=cut==='second'
      backstage(t,second?1:0)
      const restingView=f.mode==='rest'
      if(second||restingView)resting.root.visible=false
      // 노란 끈과 두 번째 공연자는 마지막 교대가 끝난 뒤에만 드러난다.
      if(second){
        at(drum.root,portrait?.894+.144*p:1.002+.179*p,0,-2.419,-.17)
        drum.animate(t,{other:true,wave:.79,walk:.49})
      }
      if(cut==='single'){
        at(daon.root,.69,.019,.257,-.515)
        daon.animate(t+.181,{talk:.796,smile:.805,yaw:-.456,nod:.327,left:[-.219,.998,.321],right:[.219,.997,.321]})
        at(nums.obj,.514,1.008,.575,-.489,.67)
        for(const {tray} of nums.trays)tray.visible=false
        at(nums.ticket,0,0,0)
        nums.line.set('다음 조')
        nums.count.set('대기표')
        shot(f,[.87-p*.58,1.288,3.029],[.18,1.196,0],1.976,1.708,mid*.65)
        return false
      }
      if(restingView){
        const lift=f.reduced?.31:.5+.5*sin(t*.962)
        const hold=ease(lift,.23,.97)
        const x=.216-.161*hold,h=.697+.316*hold,z=.36-.071*hold
        jin.animate(t+.58,{sit:true,yaw:.081,pitch:.141-.207*hold,smile:.763,right:[x,h,z]})
        jin.handR.getWorldPosition(temp)
        flask.rotation.x=-1.144*hold
        const center=focus.set(0,-.11,0).applyQuaternion(flask.quaternion)
        flask.position.copy(temp).add(center)
      }
      const target=second?.296:restingView?-.044:-.325
      shot(f,[.293-.42*p,1.26-.157*p,2.487],[target,1.045,0],second?2.036:restingView?2.55:1.662,second||restingView?1.796:1.531,restingView?.032:mid)
    }else if(cut==='laces'){
      at(drum.root,0,0,0,-.188+.173*p)
      drum.animate(t,{other:true,walk:.331})
      shot(f,[.559-.78*p,.291,1.866],[0,.174,.088],1.143,.904-.085*p,mid)
    }else if(cut==='prints'||cut==='sign'){
      at(photos,0,.642,0)
      const signing=cut==='sign'
      for(const {frame,sign:autograph,s} of prints){
        const appear=signing||s<0?1:ease(p,.02,.49)
        at(frame,s*(.257+.35*(1-appear)),.039+s*.009,-.031-(1-appear)*.792)
        frame.rotation.set(-PI*.5,0,-.106*s)
        autograph.visible=signing&&p>=(s<0?.23:.61)
      }
      const swish=signing?Math.max(0,1-ease(p,.802,1)):0
      const signature=prints[p<.48?0:1].frame
      pencil.rotation.set(-PI*.5+1.029*swish,.064,-.38-.08*swish)
      const hand=temp.set(0,.371,0).applyQuaternion(pencil.quaternion).clone()
      const dot=signature.localToWorld(temp.set(-.108+.197*((p*2.1)%1),-.239+.013*sin(p*117),.021))
      dot.add(hand)
      pencil.position.set(mix(.692,dot.x,swish),mix(.062,dot.y-.642,swish),mix(.057,dot.z,swish))
      shot(f,[.09-p*.13,2.54,.74-.292*p],[0,.639,0],1.33,1.399-.352*p,mid)
    }else if(cut==='promise'){
      practice.visible=true
      at(drummerJin.root,-.296,.021,.078)
      prize.present(f,drummerJin,t)
      const wide=f.prize===2
      shot(f,[.19+p*.288,1.498,2.568],[-.299,1.04,.173],wide?1.816:1.218,wide?1.641-.214*p:1.352-.194*p,mid*.625)
    }else if(cut==='festival'){
      players.promenade(t,f.low,false)
      at(jin.root,-.391,.008,0,.496)
      at(daon.root,.35,.008,-.042,-.516)
      jin.animate(t,{smile:.825,nod:.491,yaw:.357})
      daon.animate(t,{smile:.845,talk:.615,yaw:-.313,point:.904})
      shot(f,[-.635+p*.612,1.313-p*.154,3.533],[0,1.328,0],1.43+1.1*p,1.273+1.086*p,mid)
    }else cover(f,t,portrait)
    return false
  }
  function patch(id){
    const pos=drum.body.localToWorld(temp.set(0,-.416,.559))
    const badge=boards.display(id,pos.x,pos.y,pos.z,.187)
    drum.body.getWorldQuaternion(badge.quaternion)
    badge.scale.multiplyScalar(drum.root.scale.x)
  }
  function buttons(f,x=0,y=0,z=0,spacing=0,k=1,ids=f.actions.map(a=>a.id)){
    for(const [i,id] of ids.entries()){
      const up=f.hit?.id===id?pulse(f.hit.p):f.held===id?.68:f.hover===id?.24:0
      if(f.step.scene==='dance'){
        const token=fx.pedal(f,i,id,up)
        // 번호는 받침 앞쪽에 고정하고, 실제 소품 중앙도 터치할 수 있게 둔다.
        point(id,token,0,-.034,.286,.158,[0,.259,.054])
        if(id==='beat'&&f.step.target===id)points.at(-1).center=fx.drum.localToWorld(temp.set(0,.49,.025)).toArray()
      }else{
        const pos=x+(i-(ids.length-1)*.5)*spacing
        const symbol=f.step.situation==='mallet'&&id==='go'?'mallet':id
        const pad=boards.display(symbol,pos,y,z,k,-.296,up)
        if(f.step.mirror&&f.held===id)boards.motionBeat(pad,f.meter)
        point(id,pad,-.298,.323,.173,.132,[0,0,.11])
      }
    }
  }
  function change(f,_t,hit){
    room.visible=true
    const {card,step}=f
    sign.visible=false
    const clean=step.scene==='lens',badge=step.scene==='badge'
    const portrait=1-ease(f.aspect,.66,1.33)
    at(drum.root,-.036,.044,.128,.018,.923)
    drum.animate(.17,{display:true})
    if(clean){
      const progress=f.hit?.ok?1:f.meter
      at(fx.dust,.009,1.216,.704)
      fx.smudge.opacity=.879*(1-ease(progress,.09,.922))
      const touch=f.held==='cloth'||f.hit?.ok
      at(fx.cloth,-.251+.543*progress,1.181+.042*sin(progress*21),.773+(touch?-.018:.008))
      wipeHand.morphTargetInfluences[0]=touch?.969:.623
      wipeHand.rotation.z=.553-.226*sin(progress*11)
      fx.cloth.rotation.z=-.183+.32*sin(progress*11)
      point('cloth',fx.cloth,-.085,.038,.01,.247,[0,.012,.021])
      shot(f,[0,1.308,2.63],[0,1.146,.384],1.552,1.525)
    }else if(badge){
      team.visible=true
      for(const icon of badges)icon.icon.visible=icon.id===card.patch
      flask.visible=false
      worktop.bench.visible=worktop.rests.visible=true
      buttons(f,0,.706,.869,.589,.438,card.badges)
      shot(f,[.074,1.43,3.376],[-.117,1.09,.456],2.181,1.941,-.044*portrait)
    }else{
      const k=smooth(hit)
      worktop.bench.visible=true;worktop.rests.visible=false
      flask.visible=false
      const patch=boards.display(card.patch,mix(-.783,0,k),mix(.751,.693,k),mix(.769,.564,k),.352-.121*k,-.082)
      // 패치와 교대표가 넘어가는 동안에는 출발 핀이 목적지를 따라가지 않는다.
      point('patch',scene,-.913,.818,.816,.166,[-.783,.755,.82])
      point('face',drum.body,.31,.205,.56,.212,[0,.035,.55])
      point('waist',drum.body,0,-.422,.562,.172)
      shot(f,[.123,1.255,3.292],[-.108,1.048,.389],2.352-.174*portrait,1.844,-.058*portrait)
      dragTo(f,patch,.078)
    }
  }
  // 끌기의 기준은 발이 아니라 탈 자체이다. 얼굴을 덮기 전·후로 한 사람만 나타난다.
  function suit(f,t,hit){
    room.visible=true
    sign.visible=false
    const wear=f.step.wear
    const arc=f.reduced?0:pulse(hit)
    const amount=wear?smooth(hit):1-smooth(hit)
    const packed=amount>.923&&!f.dragSource
    const portrait=1-ease(f.aspect,.695,1.345)
    const x=.535+.054*portrait
    at(jin.root,x,.017,.636,-.437+.404*amount)
    jin.root.visible=!packed
    jin.animate(t,{smile:.729,pitch:.114-.207*arc,carry:.462+.529*arc,yaw:-.208*(1-amount)})
    at(drum.root,mix(-1.129,x,amount),mix(.385,.017,amount)+.678*arc,mix(.044,.636,amount)+.403*arc,
      .146-.204*amount,.604+.333*amount)
    drum.animate(t,{display:!packed,smile:.729,wave:packed?.533:0,compact:true})
    shot(f,[.104,1.493,3.941],[-.037-.076*portrait,1.074,.254],3.355-.496*portrait,2.675,-.084*portrait)
    if(f.dragSource||f.hit?.dragSource)dragTo(f,drum.body,.095)
    const left=wear?'mask':'stow',right=wear?'wear':'mask'
    point(left,scene,-1.138,.731,.348,.193,[-1.126,wear?1.057:.754,.294])
    point(right,scene,wear?.553:.787,wear?1.045:.793,1.114,.217,[x,1.163,.946])
  }
  // 가이드의 답을 따라가는 대신 발판 너머를 보고 손님 또는 장애물이 있는지 확인한다.
  function crossing(f,t,stepProgress){
    const {card,step}=f
    const dressed=!card.plain,waiting=step.target==='stop'
    // 직전 발을 디딘 움직임을 다음 화면까지 잇는다. 멈춤·오답에는 거리를 더하지 않는다.
    const previous=card.steps[f.index-1],final=f.index===card.steps.length-1
    const settle=previous&&previous.target!=='stop'&&!f.reduced?1-ease(f.age,0,.272):0
    const stride=waiting?0:f.reduced?Number(stepProgress>0):stepProgress*(final?1:.714)
    const distance=step.walked-.286*settle+stride
    footfall=distance
    const advance=(dressed?4.18/(card.steps.length-1):1.342)*distance-3.648
    const previousX=f.index?laneX(card.road[f.index-1]):0
    const beforeX=f.index>1?laneX(card.road[f.index-2]):0
    const sway=mix(mix(previousX,beforeX,.286*settle),laneX(card.road[f.index]),stride)
    env.avenue.position.set(-.287*sway,0,advance)
    trail.sides.position.z=advance
    trail.garden.visible=true
    trail.garden.position.z=advance
    const spacing=dressed?.859:1.001
    const move=i=>(i-(dressed?1.5:1))*spacing
    const near=.782
    for(const [i,cell] of trail.tracks.entries()){
      const id=lanes[i],path=step.paths[i],x=move(i)
      if(path==='guest'){
        const visitor=f.low||f.index%3===2?players.audience[(f.index+1)%2]:guests[f.index%3]
        const direction=i===0?1:-1
        const walk=f.reduced?0:ease(f.age,0,.724)
        at(visitor.root,x+direction*(.136*walk-.078+.137*stride),.011,-.092+.17*stride,direction*.91)
        visitor.animate(t,{walk:f.reduced?0:.427*(1-walk)+.434*stride,nod:.246*stepProgress,smile:.671,yaw:-.196*direction})
      }
      at(cell.root,x,0,near,0,spacing)
      cell.aisle.visible=true
      cell.cone.visible=path==='cone';cell.rope.visible=path==='rope'
      const chosen=(f.held||f.hit?.id)===id,over=chosen||f.hover===id
      const pressure=chosen&&!f.reduced?(f.hit?pulse(f.hit.p):.64):0
      cell.disk.scale.y=1-.325*pressure
      cell.rimLight.visible=over
      if(over)cell.rimLight.material=mat(f.hit&&!f.hit.ok?'#f95238':f.hit?'#72ffe0':'#ffb441',false)
      cell.target.visible=stepProgress>0&&id===step.target
      cell.echo.visible=!f.reduced&&cell.target.visible
      cell.echo.scale.setScalar(1+.233*stepProgress)
      cell.star.rotation.set(-.414,0,0)
      cell.star.position.y=.226+.179*pulse(stepProgress)
      cell.star.scale.setScalar(.155)
      point(id,cell.root,0,.115,.042,.13,[0,.113,.011])
    }
    trail.stop.visible=dressed
    if(dressed){
      at(trail.stop,move(3),waiting?.055*pulse(stepProgress):0,near)
      point('stop',trail.stop,0,.092,.186,.14,[0,.376,.069])
    }
    // 진로가 열린 뒤 안내 동료가 출구에서 맞이한다.
    at(daon.root,.862-.198*sway,.012,-2.082+advance,-.405)
    daon.animate(t,{smile:.718,nod:stepProgress*.494,wave:final?.543+.201*stepProgress:0})
    const lift=f.reduced?0:.104*Math.abs(sin(distance*PI))
    const moving=step.source?.id==='foot'
    const room=moving?ease(f.aspect,.675,1.35):0
    shot(f,[.47*sway,2.489+lift,4.93-.162*distance],
      [0,.835-.499*room,.071],dressed?4.24:3.903,(dressed?3.448:3.207)+.52*room)
    if(moving){
      // 신발을 놓을 곳과 눈에 보이는 바닥이 같은 평면을 쓰도록 발끝 높이에 맞춘다.
      const cam=f.camera
      const ray=focus.set(0,-.714,.5).unproject(cam).sub(cam.position)
      const origin=temp.copy(cam.position).addScaledVector(ray,(.148-cam.position.y)/ray.y)
      const x=origin.x,z=origin.z,land=waiting?0:stepProgress
      at(foot.root,mix(x,move(lanes.indexOf(step.target)),land),.148+.236*pulse(land)+.094*land,
        mix(z,near,land),mix((step.walked%2?1:-1)*1.994,PI+.086*sway,land),dressed?1.04:1.126)
      foot.street.visible=!dressed;foot.mascot.visible=dressed
      foot.root.rotation.x=f.reduced?0:-.087-.246*pulse(land)
      point('foot',scene,x-.237,.082,z+.078,.146,[x,.148,z])
      dragTo(f,foot.root,.112)
    }
  }
  function march(f,t,hit){
    const {card,index,step}=f
    trail.walkway.visible=true
    const arriving=f.hit?.ok?smooth(hit):0
    if(step.paths){crossing(f,t,arriving);return}
    trail.stop.visible=false
    trail.sides.position.z=0
    trail.garden.visible=false
    const prev=index?laneX(card.road[index-1]):0
    const previous=index>1?laneX(card.road[index-2]):0
    const walk=f.reduced?1:ease(f.age,0,.246)
    const x=mix(mix(previous,prev,.717+.283*walk),laneX(step.target),arriving*.717)
    const y=.015+.101*pulse(arriving)
    const z=-.65+.548*arriving-.469*(1-walk)
    const wave=.612*arriving
    if(card.plain){
      at(jin.root,x,y,z,-.154*x)
      jin.animate(t,{smile:.733,walk:.26+wave,yaw:-.092,pitch:.156})
    }else{
      at(drum.root,x,y,z,-.208*x,.966)
      drum.animate(t,{wave:.35+.57*wave,walk:.388+.544*wave,tilt:.039*sin(3*t)})
    }
    for(const [i,cell] of trail.tracks.entries()){
      const active=step.target===lanes[i]
      cell.root.position.x=i-1;cell.root.scale.setScalar(1)
      cell.disk.scale.y=1;cell.rimLight.visible=false
      cell.aisle.visible=cell.rope.visible=cell.cone.visible=false
      cell.target.visible=active
      const ripple=f.reduced?.41:(t*1.34)%1
      cell.echo.scale.setScalar(1+.23*ripple)
      cell.echo.visible=ripple<.79&&!f.reduced
      cell.star.rotation.set(-.404,.446*sin(t*1.43)+arriving*PI,.124*cos(1.66*t))
      cell.star.position.y=.302+.077*sin(5*t)+.117*arriving
      cell.star.scale.setScalar(.219+.039*sin(arriving*PI))
      cell.root.position.z=.974+arriving*.222-(1-walk)*.207
      cell.root.position.y=active?.021*wave:0
      point(lanes[i],cell.root,-.245,.11,.066,.136,[0,.139,0])
    }
    players.promenade(t,f.low,true)
    // 발판은 하단에 유지하고, 뒤쪽 보행자의 머리까지 화면에 담는다.
    shot(f,[.066*x,2.62,4.84],[0,.771,.194],3.598,2.971)
  }
  function respond(f,t,hit){
    const {card,step}=f
    const event=step.scene==='path'
    const s=card.lane==='left'?-1:1
    const clearing=event&&f.index===1?smooth(hit):0
    const cue=step.target
    const {situation}=step
    const heat=situation==='heat',lostView=situation==='lost',broken=situation==='mallet'
    const ticket=situation==='ticket',exchange=situation==='handoff'||ticket
    const caring=heat||exchange
    const x=event?-s*(.536+.149*clearing):lostView?-.036:caring||broken?0:-.284
    const here=event?-.48:lostView?-1.126:-.012
    at(daon.root,x,0,here,event?s*.166:0)
    const exercise=card.id==='signals'&&!step.lesson
    const spinning=cue==='swap'&&!caring,forward=exercise&&cue==='go'
    const turn=t*4.428
    const pointAhead=f.reduced?1:.78-.22*cos(t*3.841)
    const gesture=spinning?[-.354+.162*sin(turn),1.323+.162*cos(turn),.404]:null
    const lift=.016*sin(3.4*t)
    const left=caring||broken?[-.271,1.203+lift,.374]:gesture
    const right=caring||broken?[.284,1.243-lift,.361]:forward?[.234+.334*pointAhead,1.13+.184*pointAhead,.35]:exercise?null:[.369,1.047+.028*cos(t*3),.256]
    daon.animate(t,{smile:broken?.17+.362*hit:caring?.603:lostView?.272:event?.573:.851,pitch:broken?.174*(1-hit):0,wave:cue==='stop'?.941:spinning?.633:0,
      yaw:forward?.389*pointAhead:spinning?-.146:0,talk:caring?.577:.229,point:forward?1:0,left,right,nod:.51*hit})
    if(exercise&&spinning)boards.trace(x-.354,1.323,here+.408,-turn)
    if(lostView){
      for(const [i,guest] of guests.entries()){
        const side=i?1:-1
        const clear=hit?ease(hit,0,.96):0
        at(guest.root,side*(.276+.81*clear)+.047*sin(t*1.74+i),.016,.424,side*.965)
        guest.animate(t+i*.437,{walk:.166+.609*clear,smile:.476})
      }
    }else if(ticket){
      players.waiting(t,card,hit)
      at(nums.obj,0,1.234,.369,0,.746)
      for(const {tray} of nums.trays)tray.visible=false
      at(nums.ticket,0,0,0)
      nums.line.set(card.ticket+'번 줄');nums.count.set('촬영 신청')
    }else if(caring||broken){
      // 다온 씨가 직접 물과 수건, 또는 점검할 북채를 건넨다.
      if(exchange)players.waiting(t,card,hit)
      daon.handL.getWorldPosition(temp)
      if(broken){
        at(fx.stick,temp.x,temp.y,temp.z+.039)
        fx.stick.rotation.z=-.466
      }else{
        at(fx.towel,temp.x,temp.y+.024,temp.z+.014,0,.893)
      }
      daon.handR.getWorldPosition(temp)
      if(broken)at(fx.tip,temp.x,temp.y+.055,temp.z+.021)
      else at(water,temp.x,temp.y-.101,temp.z+.059,0,.984)
    }else if(!exercise&&(!event||f.index===2||hit>0)){
      const diameter=.482+.051*pulse(hit)
      daon.handR.getWorldPosition(temp)
      boards.placard(cue,temp.x,temp.y+.592*diameter,temp.z+.016,diameter)
    }
    if(event&&f.index<2){
      const o=card.object==='bag'?lost.bag:lost.balloon
      const owner=guests[0]
      const ownerX=s*(1.018+.713*clearing)
      at(owner.root,ownerX,0,-.385,-s*.107)
      const y=.659+.247*clearing
      const reach=[-s*.253,y,.291]
      owner.animate(t,{smile:.583,pitch:.23,nod:.231,walk:.331*pulse(clearing),left:s>0?reach:null,right:s<0?reach:null})
      at(o,s*(.731+.731*clearing),.03+.327*clearing,-.048,-.183*s)
      if(card.object==='balloons')o.rotation.z=.113*sin(2.321*t)
    }
    // 신호는 다온 씨가 몸으로 보여 주는 손짓보다 낮고, 두 개일 때는 무릎 양옆에 둔다.
    const pair=f.actions.length===2
    const y=event?.54:lostView?.548:pair?.647:.572+.115*ease(f.aspect,.812,1.23)
    buttons(f,event?-.095*s:0,y,.71,pair?.932:.544,pair?.343:.317)
    if(event)shot(f,[0,1.884,3.862],[0,.922,0],2.884,2.487)
    else shot(f,[0,1.459,3.451],[0,lostView?.945:1.106,.147],exchange?2.935:lostView?2.752:2.452,lostView?2.371:1.964)
  }
  function dance(f,t,hit){
    const {step,card}=f
    const k=step.target
    const last=card.steps[f.index-1]?.target
    const phrase=step.phrase!=null,connected=!!card.refrain
    const p=f.hit?.ok?pulse(hit):0,prev=f.reduced?0:1-ease(f.age,0,.374)
    const held=f.held===k
    const press=held&&step.encore?.48+.5*f.meter:held?.625:0
    const gesture=connected&&f.hit?.ok&&k!=='bow'?ease(hit,0,.48)*(1-.327*ease(hit,.48,1)):p
    const motion=id=>Math.min(1,(last===id?(connected?.673:.54)*prev:0)+(k===id?(press||gesture):0))
    // 북채 고장 때는 한 번 누르는 대체 안무라 유지 시간이나 목표 칸이 없다.
    const sustain=k==='heart'&&step.type==='hold'
    const heart=sustain&&(held||f.hit?.id===k)?f.meter+(f.zoneCenter-f.meter)*p:motion('heart')
    const good=f.inZone||f.assisted,boop=f.reduced?0:p
    const swing=f.reduced?0:sin(t*3.79)
    const strike=k==='beat',accent=strike&&f.hit?.ok?p**2.285:0
    const crowdBeat=k==='wave'?motion(k):boop*.612
    if(connected)fx.lanterns(f,t)
    const sideSeats=f.aspect<2.043
    if(!sideSeats)players.cheer(t,crowdBeat,!f.low&&f.aspect>2.222?2:1,k)
    at(drum.root,.231,.043+.039*boop,0,-.102,1.036)
    drum.animate(t,{wave:motion('wave'),compact:true,striking:strike,heart,beat:strike?accent:motion('beat'),bow:motion('bow'),
      smile:.44+.493*p,tilt:.082*swing-.17*motion('wave')*cos(t*2.18),walk:.119*Math.abs(swing)})
    at(daon.root,connected?-.904:k==='heart'?-.839:-.973,.039,-.257,.099)
    const thanks=k==='bow'?(f.reduced?.91:.741+.242*cos(t*3.085)):0
    daon.root.rotation.x=.233*thanks
    daon.animate(t,{smile:.691+.189*p,nod:hit,pitch:.428*thanks,yaw:.099*boop,talk:.416*p,
      carry:thanks,wave:k==='wave'?.753:0,clap:k==='heart'?.559:0,
      right:strike?[.219,1.352-.308*f.meter,.289]:null})
    if(k==='heart'&&heart>0){
      at(fx.heart,.199,.965,.879,0,.081+.169*heart+.037*boop)
      fx.heart.rotation.z=.071*swing
      if(sustain?good:p>0)at(fx.sparks,.199,.965,.893,0,.854+.133*boop)
    }
    if(strike||phrase){
      at(fx.drum,-.316,.406-.021*accent,.583,.064,.786)
      at(fx.cradle,-.316,.406,.583,.064)
    }
    if(phrase&&!strike){
      at(fx.mallet,-.659,.546,.604)
      fx.mallet.rotation.z=.033
    }
    if(strike){
      fx.mallet.visible=true
      drum.hands[0].glove.getWorldPosition(fx.mallet.position)
      // 판정과 연출이 한 시계를 쓴다. 허용 구간에는 채 끝의 아랫면이 북면에 닿는다.
      const top=fx.drum.position.y+.461*fx.drum.scale.y
      const gap=Math.max(0,step.low-f.meter,f.meter-step.high)
      const offset=good?0:.027+.321*ease(gap,0,.351)
      const tip=top+.069+offset
      const angle=Math.acos(T.MathUtils.clamp((tip-fx.mallet.position.y)/.312,-.985,.985))
      fx.mallet.rotation.set(0,0,angle)
      if(good){
        at(fx.glow,-.316,top+.014,.583,0,1.074+.173*boop)
        fx.glow.rotation.x=-PI*.488
        if(boop>.01)at(fx.sparks,-.316,top+.071,.676,0,.593+.289*boop)
      }
    }
    buttons(f)
    const space=connected?ease(f.aspect,.891,1.197):0
    const shallow=1-ease(f.height??480,172,246)
    shot(f,[.021,1.481,3.818],[0,.903+.135*space-.075*shallow,.273],3.104,2.822+.159*space+.18*shallow)
    if(sideSeats)players.sideGuests(f,t,crowdBeat)
  }
  function frameSlips(f){
    // 짧은 세로 화면에서는 판단에 쓰는 신청표를 오답 안내 바로 아래에 둔다.
    const {camera,aspect}=f,width=f.width||960,height=f.height||550
    const room=width<780&&aspect<1.59&&f.step.scene!=='boundary'
    const reserve=room?Math.min(73,height*.186):Math.min(16,height*.048)
    const slip=consent.guests[0].slip.root
    const top=slip.localToWorld(temp.set(0,.403,.063)).project(camera)
    const offset=reserve/height-(1-top.y)*.5
    if(offset<=0)return 0
    const old=camera.view
    camera.setViewOffset(aspect*1000,1000,0,(old?.offsetY||0)-offset*1000,aspect*1000,1000)
    return offset
  }
  function presentTray(f,checking,hit){
    const {root,form,tickets}=consent.tray
    const {camera,step,aspect}=f
    const height=f.height||550,width=f.width||height*aspect
    const depth=.914,e=camera.projectionMatrix.elements
    const pixels=2*depth/e[5]/height
    const short=height<350&&aspect<1.59?1-ease(height,271,350):0
    const unit=Math.min(width/2.835,height*(.434-.078*short),183)
    const y=Math.min(height-8-unit*.373,height*(.847+.027*ease(aspect,.84,2)))
    root.visible=true
    root.scale.setScalar(pixels*unit)
    root.quaternion.copy(camera.quaternion)
    root.position.set(depth*e[8]/e[0],(height*.5-y)*pixels+depth*e[9]/e[5],-depth)
    root.position.applyQuaternion(camera.quaternion).add(camera.position)
    form.visible=checking
    for(const ticket of tickets.values())ticket.visible=!checking
    if(checking){
      const k=smooth(hit),s=step.target==='left'?-1:1
      at(form,0,.012,.037,0,1-.403*k)
      form.rotation.z=s*(.038+.128*k)
      // 포인터가 없는 입력도 담당자의 표를 받는 손에 닿는다. 시작 핀은 쟁반 옆에 남는다.
      if(k){
        const receiving=s<0?guests[0].handR:guests[1].handL
        receiving.getWorldPosition(temp).project(camera)
        form.position.x+=temp.x*width*.5/unit*k
        form.position.y+=((y-height*.5*(1-temp.y))/unit)*k+.132*pulse(k)
      }
      point('form',root,-Math.max(.81,.51+24/unit),0,.078,.21,[0,.01,.097])
      dragTo(f,form,.036)
    }else{
      for(const [i,a] of step.actions.entries()){
        const ticket=tickets.get(a.id)
        const tapped=f.hit?.id===a.id?pulse(f.hit.p):0
        const lift=f.held===a.id?.072:.026*tapped
        at(ticket,(i-1)*.794,.013+lift,.079+.132*tapped)
        ticket.rotation.z=(1-i)*.031
        // 번호는 이름이 찍힌 면에 걸리지 않게 윗부분의 모서리에 놓는다.
        point(a.id,ticket,-.269,Math.max(.184,22/unit+.011),.056,.176,[0,-.029,.041])
      }
    }
  }
  function photo(f,t,hit){
    const {step,card}=f
    const side=card.left?-1:1,together=card.heart
    const asking=step.scene==='invite',boundary=step.scene==='boundary',live=step.scene==='camera'||step.scene==='focusRing'
    const passes=asking&&!!card.tickets,unroll=boundary&&!!card.tickets
    const basic=asking&&!passes
    const portrait=1-ease(f.aspect,.639,1.193)
    const checking=step.scene==='consult'
    const speaking=checking||asking||boundary
    const acknowledged=!checking&&(!asking||!!f.hit?.ok)
    const joining=step.scene==='join',shutter=live&&step.type==='timing'
    const aligned=joining&&step.type==='swipe'
    const enter=asking?smooth(hit):f.reduced?1:ease(f.age,0,.418)
    const spin=shutter?hit:0
    const paper=shutter&&f.hit?.ok&&device.ready(f.hit)&&(f.reduced||spin>.188)
    // 촬영을 마치면 전신 구도에서 두 장갑이 든 사진으로 컷을 바꾼다.
    if(paper){
      const up=f.reduced?1:ease(spin,.19,.674)
      device.showPrint(side,up)
      shot(f,[.034,1.53,2.866],[0,1.097,1.135],1.084,1.037)
      point('snap',device.print,.244,-.169,.031,.171)
      return
    }
    const wide=ease(f.aspect,1.19,1.974)
    const active=!speaking&&together
    const remote=live?(together?1:-side):0
    const steady=shutter?1:live?Math.min(1,f.meter/(step.low||1)):0
    at(drum.root,together||speaking?0:-side*.316,.044,-.327,.046,.953+(live?.051*wide:0))
    drum.animate(t,{wave:active||speaking?0:.482+.234*steady+.153*sin(t*2.4),compact:true,
      remote,heart:active?.836:0,smile:live?.85:.395,walk:live?.1*(1-steady):0,
      wink:shutter&&f.hit?.ok?pulse(spin):0,tilt:.038*sin(t*2.1)+(speaking?0:side*.084)})
    consent.root.visible=speaking
    consent.pair.visible=basic&&step.actions.length===3
    consent.pair.position.y=.178
    for(const [i,guest] of guests.entries()){
      const s=i===0?-1:1,lower=s===side,yes=together||lower
      // 구경하는 손님은 카메라 모서리 바깥쪽에 서서 마지막까지 공연을 본다.
      if(!speaking&&!yes){
        at(guest.root,s*(1.768-.124*portrait),.031,-.867,-s*.856,.924)
        at(consent.gallery,s*(1.689-.113*portrait),.024,-.515,-s*.334)
        guest.animate(t,{smile:.778,clap:.758+.18*sin(t*3.42),nod:.202})
        continue
      }
      const progress=live?1:lower?(aligned?1:smooth(hit)):aligned?f.meter:0
      const near=together?.88-.097*progress+(live?.081*wide:0):.654+.094*wide
      const base=.966-(card.forms?.094*portrait:0)
      const face=speaking?s*(base+(checking?0:asking?(yes?near-base:.411)*enter:unroll?-.097*side*s:.128*hit)):s*near
      at(guest.root,face,.044,active?.284:.222,-(active?.283:.181)*s)
      if(live&&yes&&s>0&&!active)guest.root.scale.x=-1
      const now=f.reduced?.91:t+.463*i
      const swish=sin(now*2.52),breath=cos(now*3.24)
      guest.root.rotation.z=-s*(.024+.018*swish)*(1-.66*steady)
      if(speaking)guest.root.rotation.y+=.119*sin(now*2.033)-s*.101*breath
      const offset=(lower?-.146:.108)*(1-progress)
      let grip=null
      if(active){
        const piece=fx.pieces[i]
        const radius=live?.249:.273
        const seam=.058*radius
        const x=.407*(1-progress)+seam
        at(piece.half,s*x,.867+progress*.045+offset+.009*cos(t*2.6),mix(.613,.519,progress),0,radius)
        piece.half.rotation.z=-s*.189*(1-progress)
        piece.grip.getWorldPosition(temp)
        grip=guest.root.worldToLocal(temp).toArray()
        if(joining&&(!aligned||!lower)){
          point(s<0?'left':'right',piece.half,s*.51,-1.082,.144,.179,[s*.425,.087,.153])
        }
      }
      // 같은 포즈로 답을 미리 알려 주지 않는다. 손목을 먼저 내밀고 고개가 뒤따른다.
      const greet=live&&!active||speaking&&acknowledged&&yes
      const which=s<0?'left':'right'
      const offer=checking&&(f.hover===which||hit&&step.target===which)
      const reach=offer?hit?smooth(hit):.43:0
      const phase=now*2.47+.782*i,beat=sin(phase),turn=sin(phase-.41)
      const palmOpen=.5+.5*cos(phase*.641)
      const chat=speaking&&!acknowledged
      const rotate=chat?-.162*s+.126*turn:joining?-.284*s:.113*s
      const outer=[s*(.273+.055*turn),.804+.106*steady+.101*breath+.066*i,.126+.084*steady+.064*turn]
      const x=.112+.068*turn+.143*reach
      const arm=active?grip:[-s*x,.977+.081*beat+.119*palmOpen+.032*reach,.29+.024*turn+.149*reach]
      const joy=acknowledged?.864+.121*swish:.427+.233*turn+.237*reach
      const turns=joining?.235*(1-progress):speaking?.018+.074*turn+.177*reach:.051*breath-.063*steady
      const reply=chat?(.526+.31*cos(phase))*(1-reach):.151+.112*swish
      const receiving=boundary&&unroll&&!yes
      guest.animate(now,{smile:joy,wave:greet?.858+.099*beat+.041*steady:0,walk:speaking?.53*hit:0,
        nod:.127+.109*swish+.337*pulse(spin)+.173*reach,yaw:rotate,
        pitch:turns,talk:reply,surprise:chat?.202*palmOpen+.215*reach:.134*pulse(spin),
        gaze:chat?-.374*s+.204*turn+(f.held==='form'?-.218*s:0):joining?-.631*s*(1-progress):.062*turn,
        gazeY:checking?-.427-.31*reach:asking?.326*beat:receiving?-.44:active?-.487*(1-progress):0,
        clap:receiving?.489+.272*f.meter:0,
        left:greet||receiving?null:s<0?outer:arm,
        right:receiving?null:greet?[.204+.041*turn,.91+.121*breath,.219+.063*turn]:s>0?outer:arm})
      guest.head.rotation.z+=s*(.058+.069*breath)*(1-.19*steady)
      // 응대 중에는 안쪽 손가락을 펼치고, 하트를 쥐는 순간에는 손잡이에 밀착한다.
      if(chat){
        const palm=(s>0?guest.handL:guest.handR).children[0]
        palm.morphTargetInfluences[0]=.184+.263*palmOpen+.331*reach
        palm.morphTargetInfluences[1]=.328*(1-reach)
        palm.rotateY(s*(.14+.287*breath))
      }
      if(active){
        const palm=(s===1?guest.handL:guest.handR).children[0]
        palm.morphTargetInfluences[0]=0
        palm.morphTargetInfluences[1]=.962
      }
      if(speaking){
        const answer=consent.guests[i]
        answer.bubble.visible=!card.forms
        answer.slip.root.visible=!!card.forms
        if(card.forms){
          const q=answer.slip.root
          q.position.set(s*(.955-.199*portrait),2.272+.072*portrait,.319)
          q.scale.setScalar(1+.044*portrait)
          answer.slip.show(card.forms[i],checking,!!f.hit?.ok)
        }
        else{
          answer.bubble.position.y=2.028+.016*sin(t*3)
          answer.face.material=answer.tail.material=mat(acknowledged&&yes?'#b4f8d6':'#fff2d4',false)
          answer.caption.set((asking?step:card.steps[0]).replies[i])
        }
        if(basic||checking)point(s<0?'left':'right',scene,s*(1.253-.119*portrait),1.214,.351,.194,[s*base,1.21,.329])
      }
    }
    if(checking||asking&&card.forms){
      const height=3.231
      shot(f,[.014,1.405,3.92],[0,1.175+.104*portrait,.267],3.488-.438*portrait,height,.012*portrait)
      const move=frameSlips(f)
      if(basic){
        consent.pair.position.y+=move*2.595
        point('both',consent.pair,0,.181,.091,.161,[0,0,.041])
      }else presentTray(f,checking,hit)
    }else if(unroll){
      const {belt}=consent
      const p=f.hit?.ok?1:f.held==='belt'?f.meter:0
      at(belt.root,-side*(.829+.073*p),.033,.853+.075*portrait,-side*.136,.89-.118*portrait)
      belt.root.scale.x*=side
      belt.extend(p)
      point('belt',belt.handle,0,0,.111,.195)
      shot(f,[.014,1.829,4.046],[0,1.172,.328],3.487-.321*portrait,3.24)
      frameSlips(f)
    }else if(boundary){
      consent.marks.visible=true
      for(const [i,place] of consent.spots.entries()){
        const pressed=f.hover===step.actions[i].id
        place.position.y=.065+(pressed?.045:0)
        point(step.actions[i].id,place,0,.087,.044,.187,[0,.062,.042])
      }
      const settle=smooth(hit)
      at(consent.gallery,-side*1.16*settle,.046+.151*pulse(settle),.889-.316*settle,0,.945)
      point('rail',scene,0,.448,.922,.189,[0,.419,.896])
      shot(f,[0,1.43,3.999],[0,1.179,.25],3.545,3.16)
      if(card.forms)frameSlips(f)
      if(dragTo(f,consent.gallery,.076)&&f.dragSource)consent.gallery.position.y-=.292
    }else if(live){
      const press=f.hit?.ok?pulse(spin):0
      const camZ=1.262-.197*wide+.115*portrait,y=.475
      at(device.device,0,y,camZ,0,.862)
      device.focus(f,together,shutter,side,wide,press)
      const glove=drum.hands[remote<0?0:1].glove
      const tip=glove.localToWorld(focus.set(remote*.021,.063,.123))
      at(device.remote,tip.x,tip.y,tip.z,-remote*.139,.963)
      device.remote.rotation.z=remote*(.102+.091*press)
      const cueY=y+.004,cueZ=camZ+.157
      if(shutter){
        point('snap',device.remote,0,.028,.076,.206,[0,.014,.08])
        const icon=card.red?fx.heart:fx.target
        if(f.assisted)at(icon,-.042,cueY,cueZ+.056,0,.095)
        else fx.meter(f,-.042,cueY,cueZ,.754,icon)
        if(f.inZone||f.assisted){
          at(fx.glow,tip.x,tip.y+.026,tip.z+.091,0,.224+.038*press)
          if(press>0&&!f.reduced)at(fx.sparks,tip.x,tip.y+.026,tip.z+.077,0,.377+.128*press)
        }
        if(f.hit?.ok)device.expose(f.hit,f.low,[device.device,device.focusFrame,consent.gallery,
          fx.rail,fx.heart,fx.target,fx.glow,fx.sparks,together?null:guests[card.left?1:0].root])
      }else{
        point('focus',device.device,-.056,.012,.201,.222,[0,0,.181])
        if(step.scene!=='focusRing'){
          at(fx.glow,-.043,cueY,cueZ+.063,0,.481-.167*f.meter)
          fx.glow.rotation.z=f.meter*1.7
        }
      }
      shot(f,[0,2.018-.581*wide,4.307],[0,.735+.071*wide,.362],together?3.114-.172*portrait:3.592-.359*portrait,3.073-.546*wide)
    }else{
      shot(f,[.021,1.26,3.87],[0,asking?1.077:1.002,.263],asking?3.453:3.219,asking?2.644:2.446)
      if(consent.pair.visible)point('both',consent.pair,0,.181,.091,.161,[0,0,.041])
    }
  }
  function queue(f,t,hit){
    const {card,step}=f
    const useStamp=step.source?.id==='stamp'
    const count=step.type==='tap'||useStamp
    const side=step.actions.findIndex(a=>a.id===f.hover||a.id===f.hit?.id)
    const listen=side<0?0:side?1:-1
    const compact=1-ease(f.aspect,.72,1.31)
    players.waiting(t,card,hit,compact)
    at(daon.root,0,0,-.301,.066*listen)
    daon.animate(t,{smile:.681+.246*hit,carry:.578,talk:.074+.679*hit,nod:.376*hit,pitch:.109,yaw:.19*listen})
    at(counter,0,0,.038)
    at(nums.obj,0,0,0)
    nums.counts.visible=count
    const lineIndex=card.lines.indexOf(card.ticket)
    const {review}=step
    const {reply,lane,remaining,answer,tail}=nums.check
    reply.visible=!!review
    if(review){
      // 서 있는 줄의 반대쪽 빈 공간에서, 표와 다온 씨의 말을 함께 확인한다.
      const s=lineIndex?-1:1
      at(reply,s*(.793-.097*compact),1.648+.033*pulse(hit),.412,-s*.106,1-.034*compact)
      tail.position.x=-s*.39
      const confirmed=!!f.hit?.ok
      const line=confirmed?card.ticket:review.line,teams=confirmed?card.count:review.teams
      answer.material=mat(confirmed?'#bcf4db':'#fff0d4',false)
      lane.set(line+'번 줄에')
      remaining.set(teams+(confirmed?'팀 확인!':'팀 맞죠?'))
    }
    for(let i=0;i<2;i++){
      const {tray,words,slot}=nums.trays[i]
      const s=i?1:-1,action=step.actions[i]
      at(tray,s*.798,1.099,.413,-s*.118)
      const selected=count?i===lineIndex:side===i
      slot.material=mat(selected?'#ffde79':'#17404c',!selected)
      words.set(card.lines[i]+'번 줄')
      if(count){
        const {tile,teams}=nums.tiles[i]
        const press=f.hit?.id===action.id?pulse(f.hit.p):0
        at(tile,s*.492,.358,.787-.031*press)
        teams.label.scale.x=review?.618:.479
        teams.label.position.x=review?.048:0
        teams.set(action.label)
        point(action.id,tile,review?-.411:-.328,review?.116:.025,.068,.167,[0,0,.061])
      }else point(action.id,tray,s*.294,.111,.139,.194,[0,-.049,.139])
    }
    // 끼운 표와 다음 단계의 표는 같은 슬롯 좌표를 쓴다. 모서리만 꽂이 안으로 들어간다.
    const s=lineIndex?1:-1,slide=count?1:smooth(hit)
    at(nums.ticket,.798*s*slide,1.077+.342*slide+.298*pulse(slide),.79-.392*slide)
    nums.ticket.rotation.set(-.139*(1-slide),-.118*s*slide,-.042*(1-slide))
    nums.line.set(card.ticket+'번 줄')
    nums.count.set(card.id==='extra'?'추가 촬영':'남은 '+card.count+'팀')
    if(!count)point(step.source.id,nums.obj,-.415+.083*ease(f.height??500,149,227),.891,.859,.172,[0,1.052,.82])
    shot(f,[0,2.39,3.652],[0,1.148,.241],2.989-.327*compact,2.562,-.076*compact)
    if(!count)dragTo(f,nums.ticket,.101)
    if(useStamp){
      const k=f.reduced?Number(hit>0):smooth(hit)
      at(nums.stamp,listen*.492*k,mix(1.024,.461,k)+.224*pulse(k),.614+.348*k)
      nums.stamp.rotation.x=-1.1*k
      point('stamp',scene,-.132,1.002,.767,.166,[0,1.045,.738])
      dragTo(f,nums.stamp,.106)
    }
  }
  function breakTime(f,t,hit){
    backstage(t,0)
    const rest=f.reduced&&hit?1:hit
    const reach=ease(rest,.047,.539)
    const drink=ease(rest,.553,.882)
    const x=mix(.824,-.294,reach),z=mix(.412,.071,reach)
    const sitting=reach>.804
    at(jin.root,x,.014,z,mix(-.603,.276,reach))
    const right=sitting?[.214-.17*drink,.667+.359*drink,.297]:null
    jin.animate(t,{smile:.673+.216*reach,pitch:.129-.242*drink,walk:sitting?0:pulse(reach),sit:sitting,right})
    if(sitting){
      jin.handR.getWorldPosition(temp)
      flask.rotation.x=-1.187*drink
      flask.position.copy(temp).add(focus.set(0,-.113,0).applyQuaternion(flask.quaternion))
    }
    point('bench',room,-.422,.586,.251,.207)
    shot(f,[.068,1.431,3.445],[-.019-.129*reach,1.013,.014],3.159-.357*reach,2.25-.287*reach)
  }
  const games={suit,route:march,lens:change,badge:change,pin:change,dance,signals:respond,path:respond,consult:photo,invite:photo,boundary:photo,join:photo,camera:photo,focusRing:photo,queue,shade:breakTime}
  return function frame(f){
    if(f.step&&f.zoneCenter==null){
      const {low=.57,high=.88}=f.step
      f={...f,zoneCenter:(low+high)/2,inZone:f.meter>=low&&f.meter<=high}
    }
    // 움직임 줄이기는 눈을 감는 중간 프레임을 피해 인사 자세에 멈춘다.
    const t=f.reduced?.91:f.t
    const coverMode=f.mode==='title'||f.mode==='report'
    const sceneId=f.step?.scene
    const concert=f.mode==='work'&&['dance','consult','invite','boundary','join','camera','focusRing'].includes(sceneId)
    const work=f.mode==='work'&&f.step
    const p=f.hit?.ok?f.hit.p:0
    const portrait=f.aspect<=1.15
    const heat=f.step?.situation==='heat'?1:f.mode==='intro'||coverMode?0:[0,.058,.382,.92][f.shift]||0
    points.length=0
    players.reset()
    prize.hide()
    boards.reset()
    fx.reset()
    for(const o of breaks)o.visible=false
    bench.visible=flask.visible=true
    propeller.rotation.z=f.reduced||f.low?0:t*9.17
    at(flask,.198,.538,.09)
    const relay=f.mode==='rest'||f.shot==='second'
    propeller.parent.visible=f.shot!=='second'
    const signalView=sceneId==='signals'&&f.aspect>=1.48&&['signals','stick'].includes(f.card.id)
    const near=relay||work&&sceneId!=='route'&&!(sceneId==='path'&&f.aspect>=1.48)&&!signalView
    env.move(t,concert,heat,coverMode,f.shot==='promise',near)
    let narrow=false
    if(coverMode)cover(f,t,portrait)
    else if(work){
      games[sceneId](f,t,p)
      if(drum.root.visible&&!['lens','badge','pin'].includes(sceneId))patch(f.card.emblem)
      narrow=sceneId==='signals'||sceneId==='path'||(sceneId==='route'&&!!f.step.paths&&!f.card.plain)
    }else narrow=films(f,t,portrait)
    env.fitSigns(f.camera)
    playerHands(f,narrow,t,p)
    mask(f,narrow,heat)
    const celebrate=work&&concert&&f.hit?.ok&&f.index===f.card.steps.length-1
    burst(t,celebrate&&!f.reduced?p:-1,coverMode&&!f.reduced&&!f.low)
    return points
  }
}
