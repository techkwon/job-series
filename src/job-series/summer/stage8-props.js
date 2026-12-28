import * as T from './vendor/three.module.js'
import {group,mesh,box,plane,decal,words,star,mat} from './kit.js'
import {batch} from './batch.js'
import {ball,plate,tube,rod,arch,ring,ornament,label,ink,teal,red,gold,cream,dark,tau,glyph} from './stage8-paint.js'

const {PI,sin,cos}=Math

export function shelter(scene){
  const room=group(scene),shell=group(room)
  room.name='대기실'
  const wood='#b16545',sand='#efb16c'
  for(let i=0;i<18;i++)box(shell,i%2?'#eab678':'#f2bf89',0,-.034,2.16-i*.24,6,.092,.239)
  for(const s of [-1,1]){
    tube(shell,teal,2.1*s,1.53,-1.58,.138,3.04)
    tube(shell,cream,2.1*s,.214,-1.58,.165,.415)
    tube(shell,gold,2.1*s,.425,-1.58,.166,.05)
    box(shell,sand,s*2.51,1.35,-1.58,.812,2.704,.12)
  }
  for(let i=0;i<5;i++)box(shell,i%2?'#98d6b4':'#90cfb0',0,.062+i*.102,-1.56,4.32,.106,.12)
  box(shell,teal,0,.505,-1.55,4.2,.069,.242)
  box(shell,cream,0,2.658,-1.589,4.2,.654,.173)
  box(shell,teal,0,2.326,-1.538,4.21,.082,.238)
  for(let i=0;i<20;i++){
    const x=(i-9.5)*.217,col=i%2?red:cream
    box(shell,col,x,2.266,-1.407,.218,.146,.083)
    ball(shell,col,x,2.182,-1.407,.109,.089,.038)
  }
  // 시원한 천막과 신발 수납장, 동료를 볼 수 있게 트인 창.
  for(let i=-8;i<=8;i++){
    const x=i*.345
    box(shell,i%2?'#e5f6d0':'#8cdac2',x,2.949,-.369,.345,.105,3.242)
    ball(shell,i%2?cream:'#61c6a7',x,2.897,1.264,.173,.163,.041)
  }
  box(shell,teal,0,2.815,-.564,5.92,.085,.099)
  plate(shell,teal,-.09,2.584,-1.399,1.901,.377,.058,.154)
  label(shell,'공연 준비실',-.09,2.593,-1.363,1.274,.278,cream)
  for(const s of [-1,1])ornament(shell,gold,-.09+.775*s,2.59,-1.351,.098)
  box(shell,'#b0e5c9',-1.08,1.358,-1.517,1.986,1.877,.124)
  for(let i=0;i<3;i++){
    const x=-1.731+i*.615
    plate(shell,ink,x,1.232,-1.377,.606,1.953,.175)
    plate(shell,i===1?'#2faca1':'#2c948c',x,1.22,-1.281,.55,1.882,.042)
    for(let j=0;j<3;j++)plate(shell,ink,x,1.925-.067*j,-1.246,.268,.022,.012,.009)
    plate(shell,cream,x,1.604,-1.23,.196,.127,.016,.015)
    label(shell,'0'+(i+1),x,1.607,-1.218,.126,.097,ink)
    box(shell,ink,x+.178,1.242,-1.216,.024,.173,.104)
  }
  tube(shell,cream,-.119,1.391,-1.427,.038,1.89)
  const bench=group(shell,-.429,0,.01)
  for(const s of [-1,1]){
    const x=s*.821
    for(const d of [-1,1])tube(bench,teal,x,.227,d*.172,.045,.437)
    tube(bench,teal,x,.631,-.208,.045,.718)
    ball(bench,teal,x,1.003,-.208,.046)
  }
  for(let i=0;i<3;i++){
    box(bench,wood,0,.432,.164*(i-1),2.078,.083,.161)
    plate(bench,sand,0,.622+i*.146,-.172,2.08,.125,.046,.021)
  }
  plate(bench,'#2d816a',0,.476,.01,2.057,.485,.069).rotation.x=-PI/2
  plate(bench,'#98dbc2',0,.508,.01,2.051,.476,.037).rotation.x=-PI/2
  // 접은 수건과 동료가 놓고 간 음료.
  for(let i=0;i<3;i++)plate(bench,i===1?'#ffc85a':cream,-.69,.572+i*.061,.051,.448,.328,.051,.05).rotation.x=-PI/2
  const flask=group(bench,.627,.538,.08)
  tube(flask,teal,0,.134,0,.069,.269)
  tube(flask,cream,0,.245,0,.073,.044)
  tube(flask,ink,0,.282,0,.06,.049)
  tube(flask,gold,0,.222,0,.074,.018)
  ornament(flask,cream,0,.129,.072,.041)
  const rack=group(shell,1.42,0,-.975)
  tube(rack,cream,0,.335,0,.153,.658)
  tube(rack,teal,0,.63,0,.538,.118)
  tube(rack,sand,0,.686,0,.506,.053)
  // 휴식 장면의 선풍기. 큰 고리와 방사형 안전망 안쪽에서 날개만 움직인다.
  const fan=group(room,1.411,1.338,-.889)
  fan.rotation.y=-.464
  const propeller=group(fan),wire=group(fan)
  tube(wire,teal,0,-.56,-.076,.265,.089)
  tube(wire,ink,0,-.312,-.076,.046,.491)
  for(let i=0;i<4;i++){
    const a=tau*i/4
    ball(propeller,'#57c7d6',.138*cos(a),.138*sin(a),0,.165,.083,.025).rotation.z=a-.309
  }
  for(let i=0;i<12;i++){
    const a=tau*i/12
    rod(wire,cream,[0,0,.076],[.321*cos(a),.321*sin(a),.017],.007)
  }
  ring(wire,teal,0,0,.003,.331,.027)
  ring(wire,cream,0,0,.039,.216,.009)
  ball(wire,teal,0,0,.069,.071,.071,.037)
  ornament(wire,gold,0,0,.115,.047)
  batch(propeller);batch(wire)
  room.add(flask)
  batch(flask)
  batch(bench)
  const sign=group(room,1.395,1.757,-1.33)
  plate(sign,teal,0,0,0,1,.30,.035,.131)
  label(sign,'공연 준비실',0,.006,.023,.815,.23)
  for(const x of [-.317,.317])tube(sign,gold,x,.306,0,.015,.366)
  batch(sign)
  const backdrop=group(room)
  for(const child of [...shell.children])if(child!==bench)backdrop.add(child)
  batch(backdrop)
  const team=group(room,-.763,1.313,.381)
  const tag=group(team)
  plate(tag,ink,0,0,0,.485,.629,.044,.061)
  plate(tag,cream,0,-.082,.031,.423,.411,.024,.035)
  label(tag,'오늘 팀',0,.205,.034,.389,.145)
  for(const s of [-1,1])rod(tag,gold,[.139*s,.288,.011],[.014*s,.616,-.092],.012)
  ball(tag,teal,0,.61,-.09,.04)
  batch(tag)
  const badges=['star','leaf','sun'].map(id=>({id,icon:glyph(team,id,0,-.083,.051,.467)}))
  return {room,sign,bench,flask,propeller,team,badges}
}
// 의상실 바닥 위에 놓는 전용 작업대. 작업대 앞면과 상판 밑을 분리해
// 번호표를 고르는 동안 접수대의 글자나 지면이 비치지 않게 한다.
export function patchDesk(scene){
  const bench=group(scene,0,0,.858)
  bench.name='장식 작업대'
  const base=group(bench)
  for(const s of [-1,1])box(base,'#754b3d',s*.812,.168,-.064,.118,.281,.286)
  plate(base,'#9e553c',0,.256,-.035,2.24,.272,.461,.074)
  plate(base,'#ce774c',0,.239,.196,2.177,.236,.034,.066)
  plate(base,'#d69258',0,.384,0,2.336,.565,.092,.075).rotation.x=-PI/2
  plate(base,'#ffd797',0,.438,0,2.334,.564,.036,.079).rotation.x=-PI/2
  for(let i=0;i<3;i++){
    const x=(i-1)*.589
    plate(base,'#ba7346',x,.232,.224,.555,.185,.024,.042)
    plate(base,'#f5b16b',x,.24,.247,.524,.163,.041,.039)
    plate(base,ink,x,.239,.276,.182,.052,.038,.016)
    for(const s of [-1,1])ball(base,gold,x+.067*s,.239,.293,.012)
  }
  batch(base)
  const rests=group(bench)
  for(let i=-1;i<=1;i++){
    const x=i*.589
    tube(rests,teal,x,.466,0,.199,.026)
    tube(rests,cream,x,.482,0,.176,.014)
  }
  batch(rests)
  return {bench,rests}
}
export function frontDesk(scene){
  const counter=group(scene),parts=group(counter)
  plate(parts,teal,0,.402,.334,2.914,.731,.486,.13)
  plate(parts,cream,0,.302,.586,2.469,.394,.028,.19)
  plate(parts,'#bc6a46',0,.771,.328,3.024,.862,.117,.121).rotation.x=-PI/2
  plate(parts,'#ffc77d',0,.83,.328,3.016,.851,.037,.117).rotation.x=-PI/2
  for(const x of [-.915,.915])ornament(parts,gold,x,.329,.634,.102)
  label(parts,'촬영 접수',0,.327,.621,1.133,.293,teal)
  batch(parts)
  return counter
}
export function movingText(p,width,height,x,y,z,color=ink){
  const c=document.createElement('canvas')
  c.width=Math.round(width/height*152);c.height=152
  const g=c.getContext('2d')
  g.textAlign='center';g.textBaseline='middle'
  const map=new T.CanvasTexture(c)
  map.colorSpace=T.SRGBColorSpace
  map.anisotropy=4
  const label=plane(p,new T.MeshBasicMaterial({map,transparent:true,alphaTest:.112}),x,y,z,width,height)
  let next=''
  function set(s){
    if(next===s)return
    g.clearRect(0,0,c.width,c.height)
    words(g,s,c.width/2,78,121,color,c.width-8)
    next=s;map.needsUpdate=true
  }
  return {label,set}
}
export function queueItems(parent){
  const obj=group(parent),trays=[]
  obj.name='촬영 접수와 인계'
  const counts=group(obj),tiles=[]
  const reply=group(counts)
  reply.name='다온 씨의 인계 확인'
  const bubble=group(reply)
  plate(bubble,ink,0,0,-.026,.866,.489,.034,.114)
  const answer=plate(reply,'#fff0d4',0,0,.002,.84,.462,.026,.106)
  const tail=box(reply,ink,0,-.088,-.026,.115,.115,.016)
  tail.rotation.z=PI/4
  const lane=movingText(reply,.679,.192,0,.098,.033)
  const remaining=movingText(reply,.733,.206,0,-.094,.033)
  const check={reply,lane,remaining,answer,tail}
  // 줄을 가리키는 꽂이는 그대로 두고, 접수대 앞에만 팀 수를 고르는 확인판을 끼운다.
  const holder=group(counts)
  plate(holder,ink,0,.358,.702,2.08,.461,.087,.152)
  batch(holder)
  for(let i=0;i<2;i++){
    const tray=group(obj)
    const color=i===0?teal:'#da5641'
    plate(tray,ink,0,0,-.177,.739,.493,.17)
    plate(tray,'#fdf1cf',0,0,-.102,.719,.459,.103)
    plate(tray,color,0,-.049,.048,.749,.383,.157,.05)
    box(tray,dark,0,.14,.017,.63,.018,.107)
    plate(tray,cream,0,.132,.116,.707,.032,.039)
    const words=movingText(tray,.601,.224,0,-.048,.135,cream)
    const slot=box(tray,dark,0,.154,.054,.619,.035,.044)
    slot.userData.moving=true
    batch(tray)
    tray.name='대기표 꽂이 '+i
    trays.push({tray,words,slot})
    const tile=group(counts)
    plate(tile,'#ffd27a',0,0,0,.922,.356,.075,.116)
    plate(tile,'#fff1cc',0,0,.034,.89,.32,.039,.097)
    const teams=movingText(tile,.479,.248,0,.001,.062)
    batch(tile)
    tiles.push({tile,teams})
  }
  const stamp=group(obj)
  stamp.name='인계 도장'
  tube(stamp,ink,0,-.132,0,.148,.038)
  tube(stamp,'#d44437',0,-.104,0,.143,.032)
  tube(stamp,gold,0,-.075,0,.127,.032)
  tube(stamp,'#c54331',0,-.021,0,.065,.114)
  ball(stamp,'#d84237',0,.061,0,.109,.093,.102)
  ball(stamp,'#ff9a75',-.029,.103,.084,.029,.017,.013)
  ornament(stamp,cream,0,.041,.107,.044)
  batch(stamp)
  const ticket=group(obj)
  ticket.name='접수 대기표'
  plate(ticket,'#dfb875',0,-.008,-.014,.631,.443,.021)
  plate(ticket,'#fff6dc',0,0,0,.641,.45,.027)
  plate(ticket,'#db644f',-.23,0,.018,.131,.421,.021,.024)
  ornament(ticket,'#fff2c5',-.231,.057,.042,.056)
  for(let i=0;i<7;i++)box(ticket,teal,-.139,-.136+i*.046,.019,.006,.021,.006)
  const line=movingText(ticket,.383,.156,.084,.094,.021),count=movingText(ticket,.369,.151,.084,-.078,.022,teal)
  batch(ticket)
  return {obj,trays,ticket,line,count,counts,tiles,check,stamp}
}
export function ropeBag(scene){
  const bag=group(scene)
  plate(bag,'#743b44',0,.257,0,.565,.47,.249,.152)
  plate(bag,'#dc6949',0,.248,.036,.55,.478,.281,.149)
  plate(bag,'#ff9e45',0,.165,.19,.442,.199,.067,.056)
  plate(bag,cream,0,.195,.231,.144,.065,.011,.02)
  arch(bag,ink,[[-.127,.461,.00],[-.117,.551,.00],[.093,.551,.00],[.124,.455,0]],.021)
  arch(bag,ink,[[-.22,.46,-.074],[-.398,.237,-.145],[-.32,.029,-.16],[-.128,.09,-.11]],.025)
  arch(bag,ink,[[.22,.46,-.074],[.398,.237,-.145],[.32,.029,-.16],[.128,.09,-.11]],.025)
  box(bag,gold,.16,.226,.235,.047,.082,.012)
  batch(bag)
  const balloon=group(scene)
  for(let i=0;i<3;i++){
    const a=tau*i/3,x=cos(a)*.218,y=.39+sin(a)*.141,z=.153*cos(a*1.5)
    ball(balloon,[teal,red,gold][i],x,y,z,.208,.232,.197)
    ball(balloon,cream,x-.088,y+.114,z+.134,.042,.033,.024)
    rod(balloon,ink,[0,.031,.42],[x,y,z],.008)
  }
  batch(balloon)
  return {bag,balloon}
}
export function backdropMask(scene){
  const mask=decal((g,w,h)=>{
    const cx=w/2,cy=h/2
    const grad=g.createRadialGradient(cx,cy,w*.27,cx,cy,w*.632)
    grad.addColorStop(0,'rgba(41,18,8,0)');grad.addColorStop(.35,'rgba(41,18,8,.12)')
    grad.addColorStop(.62,'rgba(27,14,11,.81)');grad.addColorStop(.70,'rgba(178,81,39,.96)')
    grad.addColorStop(.735,'rgba(230,141,73,.99)');grad.addColorStop(.795,'rgba(91,46,38,.99)')
    grad.addColorStop(.83,'rgba(58,26,21,.997)');grad.addColorStop(1,'rgba(38,20,20,1)')
    g.fillStyle=grad;g.fillRect(0,0,w,h)
    // 시야 바깥쪽의 실밥만 그려 실제로 보아야 할 신호판은 가리지 않는다.
    g.strokeStyle='rgba(255,195,114,.56)';g.lineWidth=1.9;g.setLineDash([5,8])
    g.beginPath();g.arc(cx,cy,w*.571,0,tau);g.stroke()
    g.setLineDash([])
    for(const [x,y] of [[47,158],[58,147],[448,363],[463,345]]){
      g.fillStyle='rgba(255,237,192,.44)'
      g.beginPath();g.ellipse(x,y,2.5,4.5,-.23,0,tau);g.fill()
    }
  },512,512)
  mask.depthTest=false;mask.depthWrite=false;mask.alphaTest=0;mask.fog=false
  const rim=mesh(scene,new T.PlaneGeometry(),mask)
  rim.frustumCulled=false;rim.renderOrder=30
  const sunlit=new T.Color('#ffffff'),warm=new T.Color('#ffcaab')
  const mist=decal((g,w,h)=>{
    const haze=g.createRadialGradient(w/2,h/2,91,w/2,h/2,238)
    haze.addColorStop(0,'#ffdca900');haze.addColorStop(.72,'#ffd59664');haze.addColorStop(1,'#f88c3720')
    g.fillStyle=haze;g.fillRect(0,0,w,h)
    for(const [x,y,r] of [[87,217,11],[119,143,6],[397,121,8],[419,253,10],[97,295,6],[372,89,5]]){
      g.fillStyle='rgba(177,238,249,.52)'
      g.beginPath();g.moveTo(x,y-2*r)
      g.bezierCurveTo(x-r*.38,y-r,x-r*1.44,y+r,x,y+r)
      g.bezierCurveTo(x+r*1.44,y+r,x+r*.38,y-r,x,y-2*r)
      g.fill();g.fillStyle='#fff6dc';g.beginPath();g.ellipse(x-r*.28,y-r*.06,r*.184,r*.46,.122,0,tau);g.fill()
    }
  },512,512)
  mist.depthTest=mist.depthWrite=mist.fog=false;mist.alphaTest=0
  const drops=mesh(scene,rim.geometry,mist)
  drops.renderOrder=29;drops.frustumCulled=false
  function draw(f,visible,heat=0){
    rim.visible=visible&&!f.openView
    drops.visible=rim.visible&&f.step?.situation==='heat'
    if(!rim.visible)return
    const cam=f.camera
    const k=.079,projection=cam.projectionMatrix.elements
    const w=2*k/projection[0],h=2*k/projection[5]
    rim.position.set(projection[8]*w/2,projection[9]*h/2,-k).applyQuaternion(cam.quaternion).add(cam.position)
    const opening=f.step?.source?.id==='glove'?1.068:1.022
    const breathing=opening+(f.reduced?0:.006*sin(f.t*(2.083+.497*heat)))
    mask.color.copy(sunlit).lerp(warm,heat*.491)
    rim.quaternion.copy(cam.quaternion);rim.scale.set(w*breathing,h*breathing,1)
    if(drops.visible){
      drops.position.copy(rim.position);drops.quaternion.copy(rim.quaternion);drops.scale.copy(rim.scale)
    }
  }
  return draw
}
// 두 표의 종이와 잉크는 같다. 작성자 확인 뒤 본인이 마지막으로 표시한 칸만 유효하다.
function approvalSlip(parent){
  const root=group(parent),holder=group(root)
  plate(holder,ink,0,0,-.022,1.21,.783,.041,.082)
  plate(holder,cream,0,0,.002,1.168,.741,.034,.069)
  plate(holder,'#d6912d',0,.36,.024,.252,.069,.029,.016)
  plate(holder,gold,0,.374,.037,.234,.046,.02,.012)
  batch(holder)
  const identity=group(root)
  const owner=movingText(identity,1.037,.242,0,.15,.033)
  const signed=movingText(identity,1.037,.242,0,-.152,.033,'#106b63')
  box(identity,'#cfb68c',0,-.001,.021,.989,.012,.011)
  const options=group(root)
  const name=movingText(options,.601,.177,0,.243,.035)
  for(const side of [-1,1]){
    const icon=group(options,side*.29,.046,.028)
    if(side<0){
      plate(icon,ink,0,0,0,.269,.178,.022,.022)
      plate(icon,ink,.024,.088,-.002,.121,.053,.017,.01)
      tube(icon,cream,0,.002,.022,.062,.018).rotation.x=PI/2
      tube(icon,ink,0,.002,.039,.044,.021).rotation.x=PI/2
      ball(icon,cream,-.091,.042,.026,.014)
    }else{
      for(const s of [-1,1])arch(icon,ink,[[-.146,0,0],[0,.09*s,0],[.146,0,0]],.017,14)
      tube(icon,ink,0,0,.012,.054,.018).rotation.x=PI/2
      ball(icon,cream,-.012,.018,.021,.015)
    }
    plate(options,ink,.29*side,-.196,.028,.208,.196,.019,.027)
    plate(options,'#fffcf2',.29*side,-.196,.042,.173,.162,.016,.019)
  }
  box(options,'#cbb087',0,-.087,.03,.009,.421,.009)
  batch(options)
  const mark=group(root)
  mark.name='본인 체크'
  function stroke(color,z,r){
    const m=mat(color,false)
    rod(mark,m,[-.098,-.181,z],[-.025,-.254,z],r)
    rod(mark,m,[-.025,-.254,z],[.118,-.092,z],r)
    ball(mark,m,-.025,-.254,z,r)
  }
  stroke('#fffcec',.073,.047)
  stroke('#057d62',.089,.035)
  batch(mark)
  const crossed=group(root)
  crossed.name='촬영 취소'
  for(const s of [-1,1])rod(crossed,mat('#bd3b31',false),[-.405,-.197+s*.107,.089],[-.175,-.197-s*.107,.089],.027)
  batch(crossed)
  function show(form,verify,complete){
    root.visible=true
    identity.visible=verify
    options.visible=mark.visible=!verify
    crossed.visible=!verify&&form.revised
    if(verify){
      owner.set('이름  '+form.name)
      signed.set('서명  '+(complete?form.name:form.signature))
    }else{
      name.set(form.name)
      mark.position.x=form.camera?-.29:.29
    }
  }
  return {root,show}
}

// 접수 담당자의 쟁반에 표를 올린다. 종이를 잡는 위치와 인쇄면을 따로 둔다.
function photoTray(scene){
  const root=group(scene),rim=group(root)
  root.name='초대권 쟁반'
  plate(rim,ink,0,-.038,-.052,2.553,.596,.093,.142)
  plate(rim,'#22746b',0,-.027,.002,2.488,.532,.041,.109)
  plate(rim,'#135453',0,-.009,.018,2.377,.448,.03,.092)
  for(const s of [-1,1])plate(rim,gold,s*1.234,-.04,.027,.04,.202,.017,.016)
  batch(rim)
  const form=group(root)
  form.name='서명 확인표'
  plate(form,'#b1743c',0,-.014,.007,1.318,.48,.047,.056)
  plate(form,cream,0,0,.039,1.286,.457,.023,.046)
  plate(form,gold,.03,.216,.051,.346,.083,.043,.029)
  for(const s of [-1,1])ball(form,'#a16232',s*.118+.03,.222,.077,.012)
  plate(form,'#196762',-.73,.001,.011,.361,.278,.041,.126)
  label(form,'본인 확인',.015,-.023,.063,1.005,.233,ink).name='본인 확인 문구'
  ornament(form,gold,-.781,0,.045,.071)
  plate(form,'#ac6f34',.701,-.061,.021,.241,.138,.041,.034)
  const pencil=group(form,.825,-.024,.041)
  tube(pencil,teal,0,-.041,0,.051,.092)
  tube(pencil,cream,0,-.072,0,.052,.012)
  pencil.rotation.z=-.35
  tube(pencil,gold,0,0,0,.042,.391)
  tube(pencil,cream,0,.158,0,.043,.034)
  tube(pencil,red,0,.199,0,.044,.055)
  mesh(pencil,new T.ConeGeometry(.041,.092,10),cream,0,-.234,0).rotation.z=PI
  ball(pencil,ink,0,-.275,0,.014)
  batch(form)
  const tickets=new Map()
  for(const [id,text] of [['seona','선아 씨'],['both','두 분'],['yurim','유림 씨']]){
    const pass=group(root)
    pass.name='초대권 · '+text
    plate(pass,'#e9a941',0,-.011,-.01,.735,.417,.041,.056)
    plate(pass,cream,0,0,.016,.724,.394,.037,.043)
    for(const s of [-1,1])for(let k=-1;k<=1;k++)box(pass,'#ad7b4e',s*.301,-.043+.07*k,.039,.012,.035,.008)
    const stamps=id==='both'?[-1,1]:[id==='seona'?-1:1]
    for(const side of stamps){
      const x=stamps.length===1?0:side*.063,c=side<0?'#365385':'#507b39'
      ball(pass,c,x,.116,.04,.038,.038,.011)
      ball(pass,c,x,.067,.04,.059,.031,.012)
    }
    label(pass,text,0,-.071,.047,.532,.172,ink).name='초대권 이름'
    tickets.set(id,batch(pass))
  }
  root.traverse(o=>{o.castShadow=false;o.receiveShadow=false})
  return {root,form,tickets}
}

// 한쪽 기둥에서 반대편 걸쇠까지 줄을 직접 펼친다. 길이는 문지른 거리와 맞춘다.
function viewingBelt(scene){
  const root=group(scene),body=group(root)
  root.name='펼치는 관람선'
  for(const s of [-1,1]){
    const x=s*.452
    tube(body,ink,x,.061,0,.147,.099)
    tube(body,gold,x,.132,0,.087,.052)
    tube(body,teal,x,.401,0,.057,.51)
    tube(body,ink,x,.642,0,.089,.158)
    tube(body,gold,x,.731,0,.093,.032)
    ball(body,'#ffd976',x,.751,0,.084,.049,.084)
  }
  batch(body)
  const cord=group(root)
  box(cord,teal,.5,0,0,1,.104,.05)
  for(const s of [-1,1])box(cord,cream,.5,.041*s,.028,1,.009,.007)
  batch(cord)
  const handle=group(root)
  handle.name='관람선 고리'
  plate(handle,ink,0,0,0,.144,.259,.091,.04)
  ring(handle,gold,0,0,.052,.093,.017,20)
  ornament(handle,cream,0,0,.068,.063)
  batch(handle)
  function extend(p){
    const width=.11+.738*p
    cord.position.set(-.433,.64,.011);cord.scale.x=width
    handle.position.set(-.433+width,.64,.083)
  }
  return {root,handle,extend}
}

// 두 손님에게 따로 물어본다. 어깨와 손짓은 비워 두고 답은 머리 위에 놓는다.
export function invitation(scene){
  const root=group(scene)
  const guests=[-1,1].map(side=>{
    const bubble=group(root,side*.999,2.053,.318)
    bubble.name=side<0?'왼쪽 손님의 답변':'오른쪽 손님의 답변'
    const face=plate(bubble,cream,0,0,0,1.094,.32,.045,.119)
    const tail=box(bubble,cream,side*-.087,-.132,0,.142,.142,.027)
    tail.rotation.z=PI/4
    const caption=movingText(bubble,.914,.195,0,.007,.037,ink)
    const slip=approvalSlip(root)
    slip.root.name=side<0?'왼쪽 신청표':'오른쪽 신청표'
    slip.root.position.set(side*.961,2.074,.319)
    return {bubble,face,tail,caption,slip}
  })
  const tray=photoTray(scene),belt=viewingBelt(scene)
  const pair=group(root,0,.178,.773)
  plate(pair,ink,0,0,0,.618,.284,.07,.11)
  for(const s of [-1,1]){
    ball(pair,s<0?cream:'#9eead2',s*.104,.043,.047,.048)
    plate(pair,s<0?cream:'#9eead2',s*.104,-.055,.046,.163,.075,.042,.034)
  }
  batch(pair)
  const gallery=group(scene)
  for(const s of [-1,1]){
    tube(gallery,ink,s*.28,.046,.061,.081,.084)
    tube(gallery,teal,s*.28,.338,.061,.031,.586)
    ball(gallery,gold,s*.28,.633,.061,.055)
  }
  arch(gallery,teal,[[-.28,.563,.061],[0,.46,.088],[.28,.563,.061]],.036)
  ornament(gallery,gold,0,.454,.121,.077)
  batch(gallery)
  gallery.name='사진 밖 관람선'
  const marks=group(scene)
  marks.name='두 관람 자리'
  const spots=[-1,1].map(s=>{
    const base=group(marks,1.16*s,.065,.575)
    tube(base,ink,0,0,0,.292,.046)
    ring(base,gold,0,.034,0,.248,.018).rotation.x=PI/2
    tube(base,cream,0,.039,0,.171,.029)
    return batch(base)
  })
  return {root,guests,pair,gallery,marks,spots,tray,belt}
}
// 세 다리가 무대에 닿은 삼각대. 앞 렌즈는 손님을 향하고 관객 쪽에는
// 뷰파인더와 초점 다이얼, 셔터등이 보여 같은 위치에서 초점과 시점을 맞춘다.
export function cameraBar(scene){
  const device=group(scene),shell=group(device)
  device.name='바람숲 삼각대 카메라'
  const support=group(device)
  for(let i=0;i<3;i++){
    const a=tau*i/3+PI
    const x=.413*sin(a),z=-.329*cos(a)
    rod(support,ink,[0,-.167,0],[x,-.512,z],.026)
    rod(support,'#86bbb3',[x*.48,-.334,z*.48],[x,-.512,z],.016)
    ball(support,dark,x,-.524,z,.052,.029,.046)
    ball(support,gold,x*.47,-.331,z*.47,.03)
  }
  tube(support,teal,0,-.239,0,.061,.159)
  tube(support,gold,0,-.214,0,.087,.029)
  plate(support,dark,0,-.171,0,.403,.064,.194,.036)
  batch(support)
  plate(shell,dark,0,0,0,1.275,.367,.223,.078)
  plate(shell,teal,0,.006,.066,1.241,.322,.141,.05)
  plate(shell,'#142d40',-.049,0,.143,1.039,.229,.05,.046)
  plate(shell,cream,-.266,.192,-.005,.223,.051,.143,.021)
  plate(shell,ink,.072,.196,-.012,.24,.063,.177,.016)
  plate(shell,'#395769',.076,.216,.013,.138,.049,.16,.013)
  // 후면 조작부와 앞 렌즈를 분리한다.
  for(const [i,c] of [ink,teal,ink,'#385971'].entries()){
    tube(shell,c,0,.018,-.139-.075*i,.174-i*.014,.082).rotation.x=PI/2
  }
  const lens=group(device,-.056,.012,.191)
  for(const [i,c] of [teal,cream,ink].entries())tube(lens,c,0,0,i*.012,.096-.014*i,.017).rotation.x=PI/2
  ball(lens,'#337493',0,0,.029,.053,.053,.019)
  ball(lens,'#acf4ed',-.016,.012,.045,.015,.012,.006)
  for(let j=0;j<12;j++){
    const a=j*tau/12
    box(lens,j%3?teal:cream,.111*cos(a),.111*sin(a),.023,.03,.009,.007).rotation.z=a
  }
  const guides=[-1,1].map(s=>{
    const slide=group(device)
    ball(slide,gold,0,0,0,.019)
    box(slide,cream,-s*.063,0,0,.078,.013,.01)
    for(const k of [-1,1])box(slide,cream,-s*.111,k*.024,.009,.018,.072,.01).rotation.z=-s*k*.687
    return batch(slide)
  })
  for(let j=0;j<2;j++){
    const y=.064-j*.139
    tube(shell,ink,.534,y,.153,.052,.032).rotation.x=PI/2
    tube(shell,j===0?cream:gold,.534,y,.166,.033,.029).rotation.x=PI/2
  }
  const knob=tube(device,red,.464,.201,.026,.067,.061)
  tube(shell,gold,.464,.181,.026,.082,.022)
  const led=ball(device,red,-.536,.137,.147,.028)
  batch(shell);batch(lens)
  const remote=group(scene),housing=group(remote)
  remote.name='둥글북의 리모컨'
  plate(housing,ink,0,0,0,.134,.212,.058,.052)
  plate(housing,teal,0,0,.024,.114,.189,.038,.046)
  tube(housing,cream,0,.033,.046,.047,.018).rotation.x=PI/2
  const trigger=tube(remote,'#fa543e',0,.033,.062,.035,.022)
  trigger.rotation.x=PI/2
  for(let j=0;j<3;j++)box(housing,cream,(j-1)*.023,-.045,.046,.012,.014,.008)
  arch(housing,ink,[[-.027,-.09,0],[-.016,-.172,-.039],[.053,-.147,-.079],[.047,-.073,-.079]],.009)
  batch(housing)
  const focusFrame=group(scene),corners=[]
  focusFrame.name='사진 초점 틀'
  for(const x of [-1,1])for(const y of [-1,1]){
    const k=group(focusFrame)
    for(const s of [0,1]){
      const c=s?cream:ink,z=s?.014:0,b=s?.024:.041
      box(k,c,-x*.069,0,z,.162,b,.013)
      box(k,c,0,-y*.069,z,b,.162,.013)
    }
    corners.push({x,y,k:batch(k)})
  }
  const innerRing=ring(device,mat('#ffdda4',false),-.056,.012,.236,.096,.009,36)
  const reticle=ring(device,mat('#96ffe1',false),-.056,.012,.241,.096,.014,36)
  reticle.name='손으로 좁히는 초점 고리'
  function focus(f,together,shutter,side,wide,press){
    const manual=f.step.scene==='focusRing'
    const locked=f.inZone||f.assisted
    const lock=shutter?1:manual?locked?1:Math.min(1,f.meter/f.step.low):f.meter
    innerRing.visible=reticle.visible=manual
    if(manual){
      const gap=Math.max(0,f.step.low-f.meter,f.meter-f.step.high)
      reticle.scale.setScalar(locked?1:1.26+.83*gap)
      reticle.material=mat(locked?'#90ffcd':'#e0fff5',false)
    }
    focusFrame.visible=!f.hit?.ok
    focusFrame.position.set(together?0:.123*side,1.12-.081*wide,.486-.241*wide)
    for(const {k,x,y} of corners){
      k.position.set(x*((together?1.174:1.09)+.064*wide+.053*(1-lock)),y*(.887+.033*(1-lock)),0)
    }
    for(const [i,guide] of guides.entries()){
      guide.visible=!shutter
      guide.position.set(-.056+(i?1:-1)*(.417-.138*lock),.015,.195)
    }
    lens.visible=!shutter
    lens.rotation.z=f.meter*2.627
    trigger.position.z=.062-.019*press
    knob.position.y=.205-.026*press
    led.material=mat(locked||!manual&&!shutter&&f.meter>.86?'#adffaf':'#ff7756',false)
  }
  const print=group(scene)
  print.name='현장에서 받은 기념사진'
  plate(print,'#fffdf1',0,0,0,.623,.641,.028,.019)
  const snapshot=new T.MeshBasicMaterial({toneMapped:false})
  plane(print,snapshot,0,.045,.019,.568,.475)
  for(const s of [-1,1])ornament(print,gold,s*.23,-.257,.024,.022)
  label(print,'바람숲 동산',0,-.254,.023,.263,.063,teal)
  function showPrint(side,raise){
    print.visible=true
    print.position.set(0,.913+.224*raise,1.11+.059*raise)
    print.rotation.set(-.299+.064*raise,-.039*side,side*(.139-.072*raise))
  }
  const camera=new T.PerspectiveCamera(38,1.196,.055,120)
  camera.name='삼각대 인화 렌즈'
  camera.position.set(0,1.14,3.436)
  camera.lookAt(0,1.008,0)
  let pending=null,printed=null,target=null
  // 셔터를 맞춘 한 프레임만 별도 인화면에 그린다. 관람자, 경계선과 조작 표시를 빼고
  // 무대의 현재 옷·장식·손짓을 그대로 담는다. 사용자 기기 카메라 및 파일 권한은 쓰지 않는다.
  function expose(hit,low,omit){
    if(hit!==printed)pending={hit,low,omit}
  }
  scene.onAfterRender=renderer=>{
    if(!pending||renderer.getRenderTarget())return
    const {hit,low,omit}=pending
    pending=null
    const h=low?352:560,w=Math.round(h*camera.aspect)
    if(!target){
      target=new T.WebGLRenderTarget(w,h,{samples:low?0:2})
      target.texture.name='방금 찍은 사진'
      snapshot.map=target.texture
      snapshot.needsUpdate=true
    }else target.setSize(w,h)
    const hidden=omit.filter(o=>o?.visible)
    for(const o of hidden)o.visible=false
    try{
      renderer.setRenderTarget(target)
      renderer.render(scene,camera)
      printed=hit
    }finally{
      renderer.setRenderTarget(null)
      for(const o of hidden)o.visible=true
    }
  }
  return {device,remote,knob,focusFrame,focus,print,showPrint,expose,ready:hit=>hit===printed}
}
export function restingPrints(scene){
  const photos=group(scene)
  const desk=group(photos)
  for(let i=-3;i<=3;i++)box(desk,i%2?'#d58b58':'#e7a05e',0,-.042,i*.213,2.45,.082,.21)
  batch(desk)
  const prints=[]
  for(const s of [-1,1]){
    const frame=group(photos)
    plate(frame,'#fffbf1',0,0,0,.493,.62,.017,.012)
    const art=decal((g,w,h)=>{
      const grad=g.createLinearGradient(0,0,0,h)
      grad.addColorStop(0,'#4cb4c6');grad.addColorStop(.7,'#edd78e');grad.addColorStop(1,'#f6e7c5')
      g.fillStyle=grad;g.fillRect(0,0,w,h)
      const oval=(x,y,w,h,c)=>{g.beginPath();g.ellipse(x,y,w,h,0,0,tau);g.fillStyle=c;g.fill()}
      const line=(ax,ay,bx,by,c,d)=>{g.beginPath();g.moveTo(ax,ay);g.lineTo(bx,by);g.strokeStyle=c;g.lineWidth=d;g.stroke()}
      g.lineCap='round'
      for(const i of [-1,1]){
        oval(193+i*170,88,64,25,'#fdf3d6')
        for(let k=0;k<5;k++)oval(192+(k+2)*i*32,289,41,52,k%2?'#4c996f':'#64b279')
        line(192+i*43,282,192+i*52,358,ink,42)
        oval(192+i*57,364,44,21,cream)
        oval(192+i*57,356,43,25,ink)
        for(let n=0;n<2;n++)line(192+i*58-16,350+n*9,192+i*58+16,350+n*9,s<0?'#47d7e2':'#ffce39',7)
        line(192+i*87,207,192+i*148,189,ink,25)
        line(192+i*148,189,192+i*153,138,ink,25)
        oval(192+i*153,131,23,26,'#ff9a52')
      }
      g.beginPath();g.roundRect(86,75,212,231,51);g.fillStyle=red;g.fill()
      g.beginPath();g.roundRect(96,92,192,146,39);g.fillStyle='#fff2c7';g.fill()
      for(let i=0;i<6;i++)line(102+i*30,257+i%2*24,132+i*30,257+(i+1)%2*24,cream,5)
      for(const i of [-1,1]){
        oval(192+i*40,158,12,17,ink);oval(190+i*40,150,4,5,'white');oval(192+i*57,183,15,8,'#ff9470')
      }
      g.lineWidth=7;g.strokeStyle=ink;g.beginPath();g.arc(192,171,25,.18*PI,.82*PI);g.stroke()
      oval(192,84,116,35,ink);oval(192,77,109,32,gold)
      oval(192,50,38,21,teal);oval(192,33,14,14,red)
      star(g,47,70,20,cream);star(g,323,215,19,cream)
    },384,408)
    plane(frame,art,0,.046,.011,.445,.478)
    const sign=label(frame,s<0?'김진우':'윤다온',0,-.239,.013,.23,.083,s<0?'#21617d':'#a65a2e')
    sign.rotation.z=.068*s
    prints.push({frame,sign,s})
  }
  const pencil=group(photos,.672,.064,.063)
  tube(pencil,ink,0,0,0,.022,.635)
  tube(pencil,gold,0,-.197,0,.024,.037)
  tube(pencil,teal,0,.217,0,.025,.192)
  const tip=mesh(pencil,new T.ConeGeometry(.022,.058,12),ink,0,-.342,0)
  tip.rotation.z=PI
  pencil.rotation.set(-PI/2,.063,-.39)
  batch(pencil)
  const drumstick=group(photos,-.722,.041,-.051)
  tube(drumstick,cream,0,0,0,.017,.91)
  tube(drumstick,teal,0,.342,0,.018,.163)
  ball(drumstick,gold,0,-.46,0,.029,.046,.029)
  drumstick.rotation.set(-PI/2,.043,.23)
  batch(drumstick)
  return {photos,prints,pencil}
}
