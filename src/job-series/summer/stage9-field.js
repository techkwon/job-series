import * as T from './vendor/three.module.js'
import {box,group,view,ease,mix,decal,plane,dragTo} from './kit.js'
import {actor} from './actors.js'
import {sculpt} from './minjae.js'
import {batch} from './batch.js'
import {PI,sin,cos,ink,iron,milk,gold,rose,ice,lit,soft,rod,disk,ball,arc,bar,emblem,sign,live,spot,halo,walkie,prop} from './stage9-craft.js'

const badges=['대기실','본부','안내대']
const colors=['#bd5264','#7252a4','#227b7e']
// 우천 부스 안의 표를 가리지 않도록 처마 아래 바깥쪽에만 물방울이 떨어진다.
function rainPool(parent){
  const pool=group(parent)
  const reflection=decal((c,w,h)=>{
    const fade=c.createLinearGradient(0,0,0,h)
    fade.addColorStop(0,'#15193a00');fade.addColorStop(.38,'#171b43a6')
    fade.addColorStop(.67,'#31466f9e');fade.addColorStop(1,'#3f4b7800')
    c.fillStyle=fade;c.fillRect(0,0,w,h)
    for(let i=0;i<15;i++){
      for(let j=0;j<47;j++){
        const y=h*.23+7*j,x=w*.5+(i-7)*32+sin(j*2.44+i)*7
        c.fillStyle=i%2?'#e28099':'#ffd2a4'
        c.globalAlpha=(.1+.084*sin(i*17+j*32))*(1-j/47)
        c.fillRect(x-13,y,26+sin(7*j)*8,5)
      }
    }
  },768,512)
  reflection.alphaTest=.005;reflection.depthWrite=false
  plane(pool,reflection,0,.002,1.499,5.976,2.981).rotation.x=-PI*.5
  const drops=new T.InstancedMesh(new T.SphereGeometry(1,7,5),lit('#b1dcf9'),12)
  const rings=new T.InstancedMesh(new T.RingGeometry(.11,.12,20).rotateX(-PI*.5),lit('#788fbb'),12)
  pool.add(drops,rings)
  drops.frustumCulled=rings.frustumCulled=false
  const tmp=new T.Object3D()
  return f=>{
    pool.visible=!!f.card.wet
    if(!pool.visible)return
    for(let i=0;i<12;i++){
      const time=(f.t*(.99+.061*(i%4))+i*.4921)%1
      const x=(i%2?-1:1)*(1.197+.092*Math.floor(i/2))
      const z=1.214+.073*sin(i*27.1)
      tmp.position.set(x,2.069-2.08*(time/.703)**2,z)
      tmp.scale.set(.004,.013+time*.041,.004)
      tmp.updateMatrix();drops.setMatrixAt(i,tmp.matrix)
      const ripple=Math.max(0,(time-.703)/.297)
      tmp.position.set(x,.009,z)
      tmp.scale.setScalar(ripple)
      tmp.updateMatrix();rings.setMatrixAt(i,tmp.matrix)
    }
    drops.instanceMatrix.needsUpdate=rings.instanceMatrix.needsUpdate=true
  }
}
// 같은 천막 앞까지 갈 필요 없이 세 구역과 연결한다. 대기실은 커튼, 본부는
// 진행표, 안내대는 야외 등불이 보인다. 연결된 사람의 채널만 호흡에 맞춰 켜진다.
function links(parent){
  const rack=group(parent),fixed=group(rack)
  const channels=[]
  for(let i=0;i<3;i++){
    const x=(i-1)*.932,tone=[rose,gold,ice][i]
    const booth=group(fixed,x,1.432,-.63)
    soft(booth,iron,0,0,0,1.026,1.157,.091,.049)
    soft(booth,['#342242','#233454','#164057'][i],0,0,.082,.975,1.078,.061,.024)
    for(const side of [-1,1]){
      if(!i){
        for(let n=0;n<4;n++)rod(booth,n%2?'#633455':'#ae516b',side*(.414-n*.062),0,.168,.056,1.017)
        soft(booth,gold,side*.354,-.221,.201,.264,.071,.077)
      }else if(i===1){
        box(booth,'#8daea8',side*.329,.115,.128,.246,.58,.029)
        for(let k=-3;k<4;k++)box(booth,k===2?gold:iron,side*.329,.115+k*.066,.148,.181,.022,.013)
      }else{
        for(let k=0;k<3;k++){
          const a=side*(.38-k*.094)
          box(booth,ink,a,.431,.165,.009,.117+k*.03,.015)
          ball(booth,lit(k===1?gold:ice),a,.357-.041*k,.176,.041)
        }
        box(booth,'#516d70',side*.381,-.228,.128,.114,.583,.031)
        for(let n=0;n<4;n++)box(booth,lit('#ffca78'),side*.383,-.347+n*.096,.147,.062,.039,.017)
      }
    }
    const bars=[]
    for(const side of [-1,1])bars.push(soft(rack,lit(iron),x+side*.449,1.396,.08,.024,.968,.037,.011))
    const lamp=soft(rack,lit(tone),x,1.862,.089,.782,.036,.028,.009)
    channels.push({bars,lamp,tone})
  }
  batch(fixed)
  return (sender,t,visible,live)=>{
    rack.visible=visible
    if(visible)for(const [i,c]of channels.entries()){
      const speaking=i===live
      c.lamp.material=lit(i===sender?milk:speaking?ice:'#665568')
      for(const edge of c.bars)edge.material=lit(i===sender?c.tone:speaking?'#78bbb8':iron)
      c.lamp.scale.x=speaking?.88+.105*sin(t*5.2):.47
    }
  }
}
// 세 구역의 담당자는 제각각 다른 일을 하다가 교신에 응한다.
function assignPost(person,k){
  // 같은 팀의 반사 띠를 보존하면서 조끼의 원단 색을 구역별로 바꾼다.
  const fabric=person.root.getObjectByName('근무복')
  if(fabric&&k!==1){
    const geo=fabric.geometry.clone(),attr=geo.attributes.color
    const base=new T.Color(k===0?'#a73956':'#0b746f'),out=new T.Color()
    for(let i=0;i<attr.count;i++){
      out.fromBufferAttribute(attr,i)
      if(out.b>out.r*1.05&&out.b>out.g*1.1){
        const scale=Math.min(1.25,.58+out.b*.83)
        out.copy(base).multiplyScalar(scale)
        attr.setXYZ(i,out.r,out.g,out.b)
      }
    }
    fabric.geometry=geo
  }
  const item=group(person.handR)
  // 저마다 맡은 도구의 방향에 맞춰 머리와 손을 움직인다.
  const gear=group(person.head)
  if(k===0){
    const ring=prop(item,'ring')
    ring.position.set(0,.086,0);ring.scale.setScalar(.64)
    ring.rotation.y=-.39
    const ribbon=group(gear,-.151,.073,.098)
    for(const side of [-1,1]){
      ball(ribbon,'#7c3042',side*.034,.004,.006,.04,.024,.023).rotation.z=.37*side
      ball(ribbon,'#db5367',side*.039,.009,.012,.029,.02,.019).rotation.z=.34*side
    }
    ball(ribbon,lit(gold),0,0,.025,.015)
  }else if(k===1){
    soft(item,'#77444a',-.029,.041,.032,.166,.223,.031,.012)
    soft(item,milk,-.03,.04,.051,.146,.206,.011,.003)
    for(let n=0;n<4;n++)box(item,n===1?rose:iron,-.034,.09-.037*n,.059,.106,.01,.002)
    soft(item,gold,-.03,.145,.055,.065,.023,.014,.005)
    const headset=group(gear)
    for(const s of [-1,1]){
      ball(headset,'#282447',s*.167,.008,0,.038,.06,.061)
      ball(headset,lit('#ffcf66'),s*.194,.008,0,.009,.037,.034)
    }
    bar(headset,ink,[-.181,.047,-.011],[-.154,.137,-.018],.014,9)
    bar(headset,ink,[.181,.047,-.011],[.154,.137,-.018],.014,9)
  }else{
    const flag=group(item)
    rod(flag,milk,0,.108,0,.009,.309,11)
    for(let j=0;j<9;j++)box(flag,j===4?milk:ice,.01+.015*j,.192,.009*sin(j*.65),.017,.129-.012*j,.016)
    flag.rotation.z=-.172
    const visor=group(gear)
    ball(visor,'#12635e',0,.121,-.017,.182,.099,.186)
    rod(visor,'#147b70',0,.101,-.011,.179,.041,32,1.035)
    ball(visor,'#1d7164',0,.084,.128,.179,.014,.143)
    box(visor,lit('#ffde93'),0,.089,.267,.064,.009,.011)
    emblem(visor,lit(gold),0,.144,.167,.034)
    for(const side of [-1,1]){
      const ring=arc(visor,ink,side*.067,-.029,.158,.058,.0065,22)
      ring.rotation.y=side*.11
      bar(visor,ink,[side*.121,-.022,.145],[side*.166,-.012,.004],.0045,6)
    }
    bar(visor,ink,[-.012,-.025,.163],[.012,-.025,.163],.005,7)
  }
  batch(gear);batch(item)
  return item
}
export function makeField(parent){
  const root=group(parent,0,0,.597)
  const booth=group(root),rain=rainPool(root),connection=links(root)
  const workers=[]
  box(booth,iron,0,2.313,.097,3.62,.174,2.129)
  for(const side of [-1,1]){
    rod(booth,'#3d3554',side*1.601,1.097,.071,.04,2.25)
    rod(booth,'#9877ac',side*1.584,1.074,-.561,.044,2.231)
  }
  for(let k=-7;k<=7;k++){
    const c=k%2?'#eb8a73':'#ffdca7'
    soft(booth,c,k*.244,2.263,.126,.244,.154,2.11)
    ball(booth,c,k*.244,2.198,1.181,.127,.148,.037)
  }
  soft(booth,'#443450',0,.399,.031,3,.785,.474)
  soft(booth,'#bd795d',0,.808,.038,3.092,.091,.545)
  soft(booth,'#875d63',0,.541,.714,3.08,.148,1.104)
  soft(booth,'#d2a27a',0,.615,.718,3.103,.039,1.126)
  for(const s of [-1,1])rod(booth,iron,s*1.398,.233,1.121,.046,.548)
  // 카운터 전면을 감싼 현수막. 위쪽의 흰 결과 글자와 구분해 별과 강만 넣는다.
  soft(booth,'#372a5b',0,.295,1.167,2.682,.408,.038,.014)
  for(let k=-13;k<=13;k++){
    const tone=k%3===0?'#b790de':'#75599f'
    const y=.28+.091*sin(k*.62)
    box(booth,tone,k*.093,y,1.19,.049,.136-.066*sin(1.161*k),.012)
  }
  for(const s of [-1,1])emblem(booth,lit('#f8c276'),s*.96,.243,1.219,.088)
  for(let k=0;k<3;k++){
    const x=(k-1)*.932
    const badge=group(root,x,1.041,.352)
    const face=soft(badge,lit(colors[k]),0,0,0,.813,.301,.061,.028)
    const label=live(badge,0,.005,.035,.773,.211,496,134)
    soft(booth,iron,x,.965,.268,.06,.263,.073)
    const a=actor(['guest2','guest4','guest0'][k],'festival')
    root.add(a.root)
    const size=[1.17,1.246,1.108][k]
    a.root.scale.set(size*[.927,1.059,1][k],size,size)
    a.root.position.set(x,[-.176,-.282,-.084][k],-.104)
    a.root.rotation.y=[.224,0,-.232][k]
    const tool=assignPost(a,k)
    const token=emblem(root,lit(gold),x+.271,1.401,.032,.073)
    const glow=halo(root,ice,x+.272,1.412,.051,.415,.71)
    const strip=group(root,x,.845,.124)
    soft(strip,'#fff1cf',0,.012,0,.377,.014,.175)
    workers.push({x,a,label,badge,face,token,glow,strip,tool,
      origin:a.root.position.clone(),scale:a.root.scale.clone()})
  }
  // 두 연락의 발신처는 같은 크기로 병치한다. 정오 표시는 선택 이후에만 뜬다.
  const bulletins=group(root,0,1.514,.415)
  bulletins.scale.set(.906,.886,1)
  const signBody=group(bulletins)
  soft(signBody,iron,0,0,0,2.692,.744,.108,.038)
  soft(signBody,ink,0,0,.041,2.638,.686,.062,.032)
  const slips=['관객','운영 본부'].map((name,j)=>{
    const y=j?-.168:.168
    soft(signBody,lit(j?'#295760':'#633856'),-.876,y,.082,.793,.285,.023,.012)
    soft(signBody,lit('#ffefd2'),.417,y,.082,1.746,.285,.023,.01)
    sign(signBody,name,-.876,y,.099,.706,.183,milk)
    return live(bulletins,.417,y,.103,1.622,.217,924,154)
  })
  batch(signBody)
  // 비바람을 막는 차양 앞으로 표시판을 내어 글자와 천막의 투영이 겹치지 않게 한다.
  const lamp=group(root,0,2.054,1.255)
  soft(lamp,'#291f40',0,0,0,1.888,.319,.077)
  const screen=live(lamp,0,0,.046,1.689,.239,948,156)
  screen.face.name='회신 전광판'
  for(const side of [-1,1]){
    bar(lamp,iron,[side*.806,.093,-.042],[side*.806,.267,-.126],.018,10)
    disk(lamp,lit('#ffd498'),side*.882,0,.041,.015,.014,12)
  }
  const base=group(root,-.496,.641,.927)
  soft(base,ink,0,.021,0,.282,.054,.197,.015)
  soft(base,iron,0,.047,0,.203,.032,.148,.013)
  soft(base,lit(ice),0,.024,.101,.122,.008,.008,.003)
  batch(base)
  const radio=walkie(root);radio.name='수신대 무전기';batch(radio)
  const glow=halo(root,ice,-.253,.737,1.015,.214,.59)
  const notes=group(booth,.969,.646,.916)
  for(let i=0;i<3;i++)soft(notes,i%2?'#b8cbdd':milk,0,i*.008,0,.406,.009,.277,.004).rotation.y=.05*i
  for(let i=0;i<3;i++)box(notes,i?'#a795a6':rose,-.018,.023,-.029+.031*i,.262-.042*i,.003,.009)
  rod(notes,gold,.083,.037,.079,.013,.294,8).rotation.set(0,.18,1.542)
  notes.rotation.y=.176
  const handheld=walkie(root)
  for(const s of [-1,1])soft(handheld,lit('#9df6dc'),.043*s,.018,.014,.008,.139,.023,.004)
  soft(handheld,lit(gold),.012,-.044,.021,.046,.008,.016)
  batch(handheld)
  // 안테나 끝의 음파는 무전기를 쥔 손을 따라간다. 동작을 줄여도 두 선은 남는다.
  const signal=group(handheld,-.029,.185,.004)
  signal.name='회신 중인 무전기의 송신파'
  const ripples=[.033,.063].map(radius=>{
    const curve=new T.Mesh(new T.TorusGeometry(radius,.0058,7,21,PI*.61),lit(milk))
    curve.rotation.z=PI*.195
    signal.add(curve)
    return curve
  })
  disk(signal,lit(gold),0,.001,.014,.012,.007,15)
  const pulseBoard=group(root,0,.727,.986)
  soft(pulseBoard,iron,0,0,0,1.147,.218,.066)
  const replyTag=live(pulseBoard,.105,.003,.037,.817,.164,651,135)
  const bars=Array.from({length:7},()=>box(pulseBoard,lit(ice),0,0,.046,.018,.076,.018))
  const card=group(root)
  soft(card,milk,0,0,0,.724,.263,.031)
  soft(card,rose,-.334,0,.02,.054,.236,.016)
  const print=live(card,.041,0,.019,.614,.178,512,148)
  const trigger=group(root,0,.743,.958)
  soft(trigger,ink,0,0,0,.682,.224,.061)
  sign(trigger,'수신',0,0,.037,.562,.173,milk)
  const lampRing=disk(root,lit(ice),-.254,.743,1,.027,.011)
  const banner=group(root)
  for(let j=0;j<3;j++){
    const x=(j-1)*.932
    for(let k=0;k<4;k++)box(banner,lit(k%2?gold:ice),x-.103+k*.058,.679,.344,.027,.062,.036)
  }
  // 천막 양 끝에 고정한 줄이 무게를 받아 휘고, 바람에 흔들리는 깃발은 한 묶음으로 그린다.
  const chain=group(root,0,2.458,.764)
  for(const side of [-1,1])rod(booth,iron,1.618*side,2.691,.764,.023,.784,10)
  const silk=['#a44e71','#4c7398','#ffc164','#5da395','#965fb2']
  const cord=x=>.304+.117*x*x
  chain.add(sculpt('입구 안내소 깃발',({panel})=>{
    for(let k=-5;k<=5;k++){
      const x=k*.282,y=cord(x)
      const a=[x-.114,y-.026*x,.012],b=[x+.114,y+.026*x,.012]
      const tip=[x+.036,y-.194,.082]
      const shade=silk[(k+5)%silk.length]
      panel(shade,[a,[x,y,.008],tip])
      panel(shade,[[x,y,.008],b,tip])
      panel('#ffe8ab',[a,b,[x,y-.023,.023]])
    }
  }))
  for(let k=-6;k<6;k++){
    const start=k*.268,end=start+.268
    bar(chain,ink,[start,cord(start),0],[end,cord(end),0],.008,6)
    const x=start+.134,y=cord(x)
    bar(chain,iron,[x,y,.006],[x,y-.079,.02],.008,6)
    ball(chain,lit(k%2?'#fff4b4':'#ffe6d1'),x,y-.086,.027,.025)
  }
  batch(chain)
  const location=group(root,0,.244,1.201)
  soft(location,'#544579',0,0,0,1.157,.221,.021,.01)
  sign(location,'물결 여름축제',0,0,.015,1.073,.156,'#ffe2a3')
  for(const s of [-1,1])disk(location,gold,s*.551,0,.015,.018,.012,10)
  batch(location)
  batch(booth);batch(lamp);batch(trigger);batch(banner)
  return f=>{
    const {camera,aspect,step,actions,t,hit}=f
    const pos=hit?.ok?ease(hit.p,0,.84):0
    const pick=hit?.ok?actions.findIndex(o=>o.id===hit.id):-1
    const collect=step.kind==='check',send=step.kind==='route',reply=step.kind==='ack'
    const sender=reply?actions.findIndex(a=>!a.bad):-1
    connection(hit?.ok?sender:-1,f.reduced?0:t,reply||send,sender)
    const wet=f.card.wet
    const points=[]
    const drift=f.reduced?0:(reply?.036:send?.019:.012)*sin(t*1.327)
    rain(f)
    const portrait=1-ease(aspect,.76,1.222)
    const close=reply?portrait:0
    chain.rotation.x=f.reduced?0:.113*sin(1.77*t)+.046*sin(2.53*t)
    location.visible=aspect<.792
    chain.visible=aspect<.893
    pulseBoard.position.set(0,.727-.012*close,.986+.031*close)
    pulseBoard.scale.setScalar(1+.114*close)
    // 가까운 차양의 전광판과 아래쪽의 수신등이 모두 보이도록 좌우가 긴 화면에서 뒤로 물러난다.
    const wide=1-portrait
    view(camera,aspect,[drift,1.338+.117*portrait,4.46+.228*wide],
      [0,(reply?1.35:1.327)+.073*portrait+.094*wide,.661],32.8,3.058-.094*portrait,-.012)
    const judging=step.kind==='wait'
    bulletins.visible=judging
    if(judging){
      slips[0].put(step.rumor,ink)
      slips[1].put(step.official,ink)
    }
    screen.put(judging||collect||reply?step.screen:wet?'비상 안내소':'물결 여름축제',wet?ice:gold)
    trigger.visible=base.visible=radio.visible=lampRing.visible=glow.visible=collect
    pulseBoard.visible=handheld.visible=reply
    if(reply)replyTag.put(hit?.ok?step.banner:'음성 수신 중',hit?.ok?gold:ice)
    for(const [i,mark] of bars.entries()){
      mark.visible=reply
      if(!reply)continue
      mark.position.set(-.487+.024*i,0,.046)
      mark.scale.y=.03+.078*(1-Math.abs(3-i)*.192)*(.5+.5*sin(17*t+2.24*i))
    }
    card.visible=send
    banner.visible=!collect&&!send&&!reply
    if(collect){
      // 수신기는 충전대에서 뒤로 누인다. 안테나가 어느 구역의 명패도 가리지 않는다.
      radio.position.set(-.496,.729,.972)
      radio.rotation.set(-1.07,.081,.027)
      radio.scale.setScalar(1.648)
      const pressed=hit?.ok?sin(PI*hit.p):f.held==='listen'?1:0
      trigger.position.z=.944-.047*pressed
      lampRing.position.z=trigger.position.z+.05
      glow.material.opacity=.33+.21*sin(6*t)+.344*pressed
      lampRing.material=lit(hit?.ok?gold:ice)
      points.push(spot(trigger,'listen',.219,.007,.054))
    }
    if(send){
      const end=pick>=0?workers[pick].x:0
      card.position.set(mix(0,end,pos),.766+.549*pos+.181*sin(PI*pos),.917-.817*pos)
      card.rotation.set(-.069+.25*pos,.049*pos,.088*sin(PI*pos))
      card.scale.setScalar(1-pos*.431)
      print.put(step.address,ink)
      dragTo(f,card,.103)
      const source=spot(root,'ticket',-.385,.72,.938)
      points.push({...source,center:[0,.767,1.536],radius:.16})
    }
    for(const [i,b] of workers.entries()){
      const action=actions[i]
      b.a.root.visible=!judging
      b.a.root.scale.copy(b.scale).multiplyScalar(1+.172*close)
      b.a.root.position.copy(b.origin)
      b.a.root.position.y-=.274*close
      b.a.root.position.x=b.x*(1-.069*close)
      b.a.root.position.z+=.281*close
      b.badge.position.x=b.x*(1-.086*close)
      b.badge.position.z=.352+.322*close
      b.badge.scale.setScalar(1-.129*close)
      const got=send&&(action.id===step.sent||(pick===i&&pos>.47))
      b.token.visible=b.glow.visible=b.strip.visible=!!got
      b.token.rotation.z=sin(t*2.7)*.25
      b.glow.material.opacity=.49+.18*sin(t*3.7)
      const receiving=send&&pick===i?pos:0
      const carry=got&&receiving===0
      const grip=1.166+.019*sin(1.676*t)
      const listen=!collect&&!!action&&f.hover===action.id
      const calling=i===sender
      if(reply)b.glow.visible=calling&&!!hit?.ok
      b.glow.position.set(b.x+.272,1.412,.051)
      b.glow.scale.setScalar(.415)
      const turning=reply&&!calling?(sender-i)*.193:(1-i)*.163+.048*sin(t*1.36+i)
      const roleY=calling?1.011:i===0?1.167+.049*sin(t*2.6):i===1?1.225:1.241+.077*cos(t*2.28)
      const tracking=got||calling||listen||receiving>0
      const cueTurn=tracking?turning:i===0?-.338+.139*sin(1.774*t):i===1?.151+.088*sin(1.391*t):.106+.137*cos(t*1.611)
      const cuePitch=tracking?listen?.066:-.026:i===0?.039:i===1?.194+.042*cos(t*2.311):-.117
      const resting=i===0?[-.098,1.119+.048*sin(t*2.6),.29]:i===1?[-.175,1.469,.036]:[-.311,1.014,.145]
      b.tool.rotation.set(i===1?-.245:.077,.083*sin(1.8*t+i),i===0?.355*sin(3.17*t):i===1?-.131:.177*sin(2.54*t))
      b.a.animate(t+.581*i,{wave:carry?.85:0,nod:got?.65:calling?.297+.49*pos:listen?.4:.103,yaw:cueTurn,
        pitch:cuePitch,gaze:calling?-.128:reply?(sender-i)*.339:undefined,gazeY:calling?-.132:undefined,
        talk:calling?.817:got||collect&&i===1?.412:0,smile:got||calling&&pos?.881:wet?.21:i===0?.871:i===1?.366:.647,
        left:calling?[-.175+.014*close,1.262+.012*sin(t*3.02),.283+.008*close]:receiving?[-.187,grip+.099*receiving,.327+.07*receiving]:resting,
        right:[i===1?.147:i===0?.19:.279,roleY+.031*sin(2.29*t+i)+.072*receiving,.265+.058*receiving]})
      if(calling){
        b.a.handL.getWorldPosition(handheld.position)
        root.worldToLocal(handheld.position)
        handheld.position.z+=.032
        handheld.rotation.set(.099,.173,-.134+.047*sin(t*1.51))
        handheld.scale.setScalar(1.76+.12*close)
        for(let n=0;n<ripples.length;n++){
          const ripple=ripples[n]
          const phase=f.reduced?.5:.5+.5*sin(t*6.2-n*1.3)
          ripple.scale.setScalar(.946+.168*phase)
          ripple.material=lit(phase>.54?'#fff3bf':'#8ef8f8')
        }
        b.glow.position.set(handheld.position.x+.029,handheld.position.y+.089,handheld.position.z+.051)
        b.glow.scale.setScalar(.145)
      }
      b.label.put(collect?badges[i]:action.label,milk)
      const selected=!collect&&action&&hit&&action.id===hit.id
      b.face.material=lit(selected?(hit.ok?'#31755f':'#a93e3c'):listen?'#4d596d':colors[i])
      b.badge.position.y=(judging?.972:reply?.996-.063*close:1.071)-((!collect&&i===pick)?.059*pos:0)+(listen?.032:0)
      if(!collect){
        const top=spot(b.badge,action.id,-.316,judging?-.183:.177,.051)
        points.push({...top,center:[b.badge.position.x,b.badge.position.y,b.badge.position.z+.039+(.593*(1-close))],radius:.184})
      }
    }
    return points
  }
}
