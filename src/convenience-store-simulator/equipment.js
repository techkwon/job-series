import * as T from './vendor/three.module.js'
import {SKUS,shelfPosition,counterPosition,shelfCount,LOW} from './market.js'
import {GOODS,dateLabel,tillInfo} from './game.js'
import {product,pressCarton,packingBag} from './models.js'
import {prop} from './surprises.js'
import {cashierGrip,fitGrip} from './minjae.js'
import {BAG_NAMES,tenderType} from './hands.js'

const boxGeometry=new T.BoxGeometry(),flat=new T.PlaneGeometry()
const paints=new Map(),labels=new Map()
const mint='#109777',cream='#fff8df',dark='#18433b'
/** @param {T.BufferGeometry} [geometry] */
function block(parent,color,x,y,z,w,h,d,geometry=boxGeometry){
  if(!paints.has(color))paints.set(color,new T.MeshStandardMaterial({color,roughness:.77}))
  const mesh=new T.Mesh(geometry,paints.get(color))
  mesh.position.set(x,y,z)
  mesh.scale.set(w,h,d)
  parent.add(mesh)
  return mesh
}

function panel(parent,material,x,y,z,w,h,rot=0){
  const mesh=new T.Mesh(flat,material)
  mesh.position.set(x,y,z)
  mesh.scale.set(w,h,1)
  mesh.rotation.y=rot
  parent.add(mesh)
  return mesh
}

function printed(width,height,draw){
  const c=document.createElement('canvas')
  c.width=width;c.height=height
  draw(c.getContext('2d'),width,height)
  const map=new T.CanvasTexture(c)
  map.colorSpace=T.SRGBColorSpace
  map.anisotropy=4
  return new T.MeshBasicMaterial({map,transparent:true,depthWrite:false})
}

function label(parent,text,x,y,z,w,h,bg=mint,fg=cream,rot=0){
  const key=[text,bg,fg,w/h].join('|')
  if(!labels.has(key))labels.set(key,printed(Math.round(100*w/h),100,(c,width)=>{
    c.fillStyle=bg;c.beginPath();c.roundRect(0,0,width,100,12);c.fill()
    c.font='900 69px Town,"Apple SD Gothic Neo",sans-serif';c.textAlign='center'
    c.fillStyle=fg;c.textBaseline='middle';c.fillText(text,width/2,53,width-18)
  }))
  return panel(parent,labels.get(key),x,y,z,w,h,rot)
}

function crate(){
  const root=new T.Group()
  block(root,'#a96938',0,0,0,1.1,.024,.35)
  block(root,'#744431',0,.012,0,1.045,.003,.32)
  for(let i=-3;i<=3;i++)block(root,'#ce9256',i*.148,.014,0,.142,.003,.308)
  for(const side of [-1,1]){
    block(root,'#e5a25b',.538*side,.108,0,.028,.235,.35)
    block(root,'#fac887',.538*side,.23,0,.034,.016,.36)
  }
  block(root,'#c48b4f',0,.097,-.17,1.1,.21,.025)
  block(root,'#e8a85d',0,.048,.166,1.1,.105,.023)
  block(root,'#fed397',0,.104,.166,1.1,.012,.028)
  block(root,'#ffce8f',0,.21,-.17,1.1,.011,.025)
  label(root,'운반 상자',0,.056,.181,.26,.072,cream,dark)
  for(const x of [-.45,.45]){
    block(root,'#276457',x,.055,.18,.068,.11,.008)
    for(const y of [.025,.083])block(root,'#f8d39a',x,y,.186,.017,.017,.005)
  }
  return root
}

function parcel(code){
  const root=new T.Group()
  block(root,'#dc9d5a',0,.1,0,.26,.2,.18)
  block(root,'#ffda97',0,.1,0,.057,.204,.184)
  label(root,code,0,.11,.094,.215,.096,'white',dark)
  return root
}

const shade=printed(100,100,c=>{
  const g=c.createRadialGradient(50,50,0,50,50,50)
  g.addColorStop(0,'#28171a8e');g.addColorStop(.57,'#41212246');g.addColorStop(1,'#381d1600')
  c.fillStyle=g;c.fillRect(0,0,100,100)
})

function shadow(parent,x,y,z,w,d){
  const mark=panel(parent,shade,x,y,z,w,d)
  mark.rotation.x=-Math.PI/2
  return mark
}

// product()가 돌려준 복제 메시만 바꾼다. 공유 재질과 지오메트리는 건드리지 않는다.
function grounded(root,cast=false){
  for(const mesh of root.children){
    mesh.castShadow=cast
    mesh.receiveShadow=true
  }
  return root
}

// 권종과 장수는 직원이 선택한 금액과 같은 배열에서 읽는다.
function paymentProps(scene,grip){
  const fronts=new Map()
  const edge=new T.CylinderGeometry(.5,.5,1,28)
  function face(amount){
    if(fronts.has(amount))return fronts.get(amount)
    const coin=amount===100||amount===500
    const cover=printed(coin?192:448,192,(c,w,h)=>{
      const paper=amount===5000?'#ffe6ac':amount===1000?'#b8ebff':amount===10000?'#c2f5cc':'#146a63'
      const ink=amount===5000?'#9a4518':amount===1000?'#145279':'#1c674f'
      if(coin){
        c.fillStyle='#abbcca';c.beginPath();c.arc(96,96,95,0,Math.PI*2);c.fill()
        c.fillStyle='#f2f2e7';c.beginPath();c.arc(94,92,84,0,Math.PI*2);c.fill()
        c.fillStyle='#364c5a';c.font='900 69px Town,sans-serif';c.textAlign='center'
        c.fillText(String(amount),94,117,152)
        return
      }
      c.fillStyle=paper;c.beginPath();c.roundRect(0,0,w,h,amount?7:20);c.fill()
      c.strokeStyle=amount?ink:'#81cbbb';c.lineWidth=4
      c.beginPath();c.roundRect(12,12,w-24,h-24,10);c.stroke()
      if(!amount){
        c.fillStyle='#ffd893';c.beginPath();c.roundRect(40,38,84,67,11);c.fill()
        c.fillStyle='#fffce8';c.font='900 58px Town,sans-serif';c.fillText('카드',270,103)
        c.fillRect(41,141,172,9)
      }else{
        c.fillStyle=ink;c.font='900 92px Town,sans-serif';c.textAlign='center'
        c.fillText(amount.toLocaleString('ko-KR'),245,122,320)
        c.fillRect(34,22,19,h-44)
      }
    })
    fronts.set(amount,cover)
    return cover
  }
  const given=panel(scene,face(0),0,0,0,.219,.113)
  const change=new T.Group(),cash=new T.Group(),palm=grip.clone()
  // 현금과 동전을 함께 건넬 때 동전은 손가락 아래의 얕은 잔돈 받침에 놓인다.
  const dish=new T.Group()
  const plate=new T.Shape()
  plate.moveTo(-.13,-.048);plate.lineTo(.13,-.048)
  plate.quadraticCurveTo(.149,-.048,.149,-.029);plate.lineTo(.149,.029)
  plate.quadraticCurveTo(.149,.048,.13,.048);plate.lineTo(-.13,.048)
  plate.quadraticCurveTo(-.149,.048,-.149,.029);plate.lineTo(-.149,-.029)
  plate.quadraticCurveTo(-.149,-.048,-.13,-.048)
  const rim=new T.Mesh(new T.ExtrudeGeometry(plate,{depth:.008,bevelThickness:.002,bevelSize:.003,bevelSegments:2,curveSegments:5}),
    new T.MeshStandardMaterial({color:'#18584d',roughness:.67}))
  const liner=new T.Mesh(new T.ShapeGeometry(plate,5),new T.MeshStandardMaterial({color:'#70aa88',roughness:.85}))
  liner.scale.set(.95,.86,1);liner.position.z=.0105
  dish.add(rim,liner)
  change.add(cash,palm,dish);scene.add(change)
  given.visible=change.visible=false
  palm.position.set(.071,.018,.011)
  const start=new T.Vector3()
  let count=-1,kind=null,portraitBills=false
  function fill(coins,small){
    portraitBills=small
    cash.clear()
    // 긴 동전 더미는 앞의 여섯 개만 펼친다. 버튼의 수량 표시는 항상 전액이다.
    let i=0,j=0
    const n=Math.min(6,coins.filter(v=>v<=500).length)
    dish.visible=n>0
    dish.scale.y=n>3?1.86:1.09
    dish.position.set(0,n>3?-.101:-.065,.062)
    for(const value of coins){
      if(value>=1000&&i<4){
        const note=panel(cash,face(value),.005-(small?.031:.056)*i,.029+(small?.077:.082)*i,.071+i*.005,.236,.102)
        note.rotation.z=.053*i
        note.renderOrder=i+1
        i++
      }else if(value<=500&&j<6){
        const size=value===500?.087:.074
        const row=Math.floor(j/3),width=Math.min(3,n-row*3)
        const x=(j%3-(width-1)/2)*.091,y=-.065-.071*row,z=.087+.004*row
        const rim=block(cash,'#87909b',x,y,z-.007,size,.012,size,edge)
        rim.rotation.x=Math.PI/2
        const token=panel(cash,face(value),x,y,z,size,size)
        token.renderOrder=j+5
        j++
      }
    }
    count=coins.length
  }
  return (s,exchange,small,passing)=>{
    given.visible=false
    if(passing&&exchange?.passing){
      const t=T.MathUtils.smoothstep(exchange.progress,0,.84)
      change.position.lerpVectors(start,exchange.palm,t)
      // 손님이 왼쪽 끝을 받도록 건넨다. 직원의 엄지는 지폐 오른쪽 아래만 받친다.
      change.position.x+=t*(small?.124:.115)
      change.position.y+=.067*Math.sin(t*Math.PI)
      change.position.z+=.097*t
      change.scale.setScalar(small?1.05+.016*t:1.19-.164*t)
      const release=T.MathUtils.smoothstep(t,.53,1)
      palm.morphTargetInfluences[0]=release*.82
      palm.morphTargetInfluences[1]=.7+.3*t
      palm.position.set(.071+.045*release,.018-.074*release,.011+.088*release)
      change.rotation.z=T.MathUtils.lerp(small?-.028:-.096,.054,t)
      change.visible=count>0&&t<1
      return
    }
    const paying=s?.ready&&!s.request&&!s.bagging&&s.scanned.length&&s.read.size===s.order.items.length
    change.visible=!!paying&&!!s.coins.length
    if(!paying){count=-1;kind=null;return}
    const tender=tenderType(s)==='cash'?s.order.tender:0
    if(kind!==tender){kind=tender;given.material=face(kind)}
    if(exchange&&!exchange.passing){
      given.visible=true
      given.position.copy(exchange.palm)
      given.position.y+=.073;given.position.z+=.032
      given.position.x+=small?.023:-.04
      given.rotation.set(-.135,.12,.127)
    }
    if(count!==s.coins.length||small!==portraitBills)fill(s.coins,small)
    // 세로에서는 화면 오른쪽에서 잔돈을 들고 들어온다. 아래 결제창과 바구니를 가리지 않는다.
    start.set(small?.019:.109,small?1.548:1.484,small?3.444:3.526)
    change.position.copy(start)
    change.rotation.set(-.07,-.04,small?-.028:-.096)
    change.scale.setScalar(small?1.05:1.19)
    palm.position.set(.071,.018,.011)
    palm.morphTargetInfluences[0]=0
    palm.morphTargetInfluences[1]=.7
  }
}

// 화면과 바구니는 같은 스캔 기록에서 갱신한다. 점포를 오갔을 때도 계산 중인 물건이 남는다.
function register(scene,fixtures,hand,reduced){
  const pos=fixtures.pos
  const money=paymentProps(scene,hand)
  const green='#146f61',peach='#ff9953',ink='#183b38',chalk='#fffcf3'
  const monitor=printed(1152,704,()=>{})
  const display=panel(pos,monitor,-1.36,1.258,3.345,.635,.384)
  display.rotation.x=-.176
  monitor.toneMapped=false
  // 휴대폰 계산대에서는 스캐너 위에 더 작은 보조 표시기를 세운다.
  const pole=new T.Group(),lcd=printed(512,328,()=>{})
  pole.name='스캐너 보조 표시기'
  pos.add(pole)
  pole.position.set(-.648,1.333,3.318)
  pole.scale.y=.79
  const housing=new T.InstancedMesh(pos.userData.bevel,new T.MeshStandardMaterial({roughness:.67}),4)
  const part=new T.Object3D()
  function mount(i,color,x,y,z,w,h,d){
    part.position.set(x,y,z);part.scale.set(w,h,d)
    part.rotation.x=i<2?0:-.127
    part.updateMatrix()
    housing.setMatrixAt(i,part.matrix)
    housing.setColorAt(i,new T.Color(color))
  }
  mount(0,'#20474b',-.019,-.249,-.061,.037,.466,.046)
  mount(1,'#efdfbc',-.019,-.482,-.061,.167,.036,.123)
  mount(2,'#25403e',0,0,-.011,.358,.232,.034)
  mount(3,'#fff6d8',0,.002,-.029,.371,.243,.06)
  pole.add(housing)
  panel(pole,lcd,0,0,.008,.335,.211).rotation.x=-.127
  lcd.toneMapped=false
  const face=lcd.map.image.getContext('2d')
  function updateSmall(s){
    pole.visible=innerWidth<innerHeight&&s.ready&&s.place==='pos'&&!s.request&&!s.bagging&&!s.closing
    if(!pole.visible)return
    const {count,units,amount,pending}=tillInfo(s)
    const total=amount.toLocaleString('ko-KR')+'원'
    face.fillStyle='#113c3d';face.fillRect(0,0,512,328)
    face.fillStyle=pending?'#ffd493':'#85f2c4';face.fillRect(0,0,512,116)
    face.fillStyle=ink;face.font='900 82px Town,sans-serif';face.textAlign='left'
    face.fillText(pending?'정가':'합계',25,87,169)
    face.textAlign='right';face.fillText(count+' / '+units,482,87,226)
    face.fillStyle=chalk;face.font='900 119px Town,sans-serif';face.fillText(total,483,251,461)
    for(let i=0;i<units;i++){
      face.fillStyle=i<count?'#85f2c4':'#497074'
      face.fillRect(25+i*462/units,291,454/units-5,14)
    }
    lcd.map.needsUpdate=true
  }
  const c=monitor.map.image.getContext('2d')
  c.textBaseline='middle'
  function text(str,x,y,size,color=ink,width=980,align='left'){
    c.font='900 '+size+'px Town,"Apple SD Gothic Neo","Noto Sans KR",sans-serif'
    c.textAlign=align;c.fillStyle=color;c.fillText(str,x,y+3,width)
  }
  function rect(x,y,w,h,r,color){
    c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()
  }
  function paintScreen(s,recent){
    const ids=s.scanned,qty=s.read.size
    const active=s.served<s.duty.orders,ready=active&&s.ready
    const {pending,amount:price}=tillInfo(s)
    c.clearRect(0,0,1152,704)
    c.save()
    c.beginPath();c.roundRect(0,0,1152,704,34);c.clip()
    rect(0,0,1152,704,0,'#f5f8f2')
    rect(0,0,1152,131,0,green)
    // 계산대에서만 보이는 입체 단말기 화면이다.
    rect(39,22,90,87,23,chalk)
    rect(55,51,58,40,8,green)
    for(const x of [66,81,96])rect(x,62,5,19,2,chalk)
    c.beginPath();c.arc(84,55,19,Math.PI,2*Math.PI)
    c.lineWidth=8;c.strokeStyle=peach;c.stroke()
    text('우리동네 마트',157,67,66,chalk,628)
    const duties=s.duty.missions.some(id=>!s.done.includes(id))||s.load.phase!=='idle'||s.pickup||s.spill||s.claim&&!s.claim.done
    const status=ready?qty+' / '+s.order.items.length:active?'쇼핑 중':duties?'정리 중':'마감'
    rect(846,20,266,92,42,'#d5f3e3')
    text(status,979,68,63,ink,221,'center')
    if(!qty){
      const title=ready?(s.request?'손님 요청':'바코드 스캔'):active?'상품 선택 중':s.closing?'마감 검품':duties?'남은 업무':'계산 완료'
      for(const [x,y,dx,dy] of [[104,236,1,1],[392,236,-1,1],[104,428,1,-1],[392,428,-1,-1]]){
        c.strokeStyle=green;c.lineWidth=13;c.lineCap='round'
        c.beginPath();c.moveTo(x+dx*37,y);c.lineTo(x,y);c.lineTo(x,y+dy*32);c.stroke()
      }
      for(let x=143,i=0;x<354;i++){
        const w=6+((i*7)%15)
        rect(x,271,w,123,1,ink);x+=w+9
      }
      rect(127,326,242,13,5,peach)
      text(title,468,294,90,ink,605)
      const hint=!active?(duties?'업무표를 확인해요':'오늘도 수고했어요'):!ready?'손님을 기다려요':s.request?'먼저 부탁을 들어요':'한 개씩 찍어 주세요'
      text(hint,471,391,60,'#50716d',594)
    }else{
      const rows=[...new Set(ids)]
      const space=rows.length>3?98:117
      for(const [i,id] of rows.entries()){
        const count=ids.filter(key=>key===id).length
        const product=GOODS[id],discount=!pending&&s.order.promo===id&&count>1
        const y=150+space*i
        if(recent&&id===ids.at(-1))rect(17,y-4,1118,space-5,20,'#d3f4de')
        else if(i)rect(40,y-7,1072,4,2,'#d0dfd8')
        const cy=y+space*.46
        rect(43,cy-28,22,56,9,product.color)
        text(product.name,90,cy,69,ink,475)
        if(discount){
          rect(577,cy-37,227,75,19,'#ffdfbb')
          text(s.order.gift==='later'?'보관':'1+1',690,cy,60,'#9b411e',197,'center')
        }else text('× '+count,674,cy,57,'#486b63',169,'center')
        text((product.price*(discount?Math.ceil(count/2):count)).toLocaleString('ko-KR'),1105,cy,68,ink,289,'right')
      }
    }
    rect(0,552,1152,152,0,'#133e3b')
    text(pending?'정가':'합계',46,630,76,chalk,227)
    text(price.toLocaleString('ko-KR')+'원',1102,628,99,'#ffd096',715,'right')
    c.restore()
    monitor.map.needsUpdate=true
  }

  // 카드 단말기의 실제 표면에 비접촉 결제 모양을 인쇄한다.
  const tap=printed(300,148,ctx=>{
    ctx.lineWidth=10;ctx.strokeStyle='#d9fff4';ctx.lineCap='round'
    for(const r of [20,42,64,86]){
      ctx.beginPath();ctx.arc(96,73,r,-.73,.73);ctx.stroke()
    }
    ctx.fillStyle='#ffbf7d';ctx.beginPath();ctx.arc(75,73,12,0,Math.PI*2);ctx.fill()
    ctx.fillStyle='#d9fff4';ctx.fillRect(213,42,53,57)
    ctx.fillStyle=green;ctx.fillRect(213,57,53,10)
  })
  panel(pos,tap,-.912,1.102,3.618,.146,.072).rotation.x=-1.02
  const paper=printed(300,360,()=>{})
  const slip=panel(pos,paper,-.891,1.101,3.241,.127,.125)
  slip.rotation.x=.068
  let served=0,paperAge=2
  function receipt(ticket){
    const pen=paper.map.image.getContext('2d')
    pen.fillStyle='#fffdf5';pen.fillRect(0,0,300,360)
    pen.textAlign='center';pen.fillStyle=ink
    pen.font='900 39px Town,"Apple SD Gothic Neo",sans-serif';pen.fillText('우리동네 마트',150,60,268)
    pen.fillRect(23,94,254,4)
    pen.font='700 34px Town,sans-serif';pen.fillText('합계 '+ticket.paid.toLocaleString('ko-KR')+'원',150,152,261)
    for(let x=25;x<266;x+=9)pen.fillRect(x,194,x%7+2,67)
    paper.map.needsUpdate=true
    paperAge=0
  }

  const basket=new T.Group(),goods=new T.Group()
  scene.add(basket);basket.add(goods)
  const contact=shadow(basket,0,-.005,0,.675,.513)
  const handle=new T.Group()
  basket.add(handle)
  handle.position.y=.153
  for(const z of [-.16,.16])block(handle,'#193e44',0,.073,z,.019,.16,.018)
  block(handle,'#193e44',0,.15,0,.022,.022,.338)
  handle.visible=false
  // 바구니 부품을 하나씩 그림자 패스에 넣지 않고 상자 하나로 대신한다.
  const blocker=new T.Mesh(boxGeometry,pos.userData.caster)
  blocker.position.set(0,.065,0)
  blocker.scale.set(.4,.16,.33)
  blocker.castShadow=true
  basket.add(blocker)
  function rim(color,x,y,z,w,h,d){
    return block(basket,color,x,y,z,w,h,d,pos.userData.bevel)
  }
  rim('#185c56',0,.011,0,.422,.024,.347)
  rim('#9cc6af',0,.023,0,.414,.008,.337)
  for(const i of [-1,1]){
    rim(green,i*.205,.078,0,.019,.134,.352)
    rim(green,0,.078,i*.166,.425,.134,.021)
    rim('#65b79c',0,.144,i*.172,.443,.024,.026)
    rim('#65b79c',i*.212,.144,0,.025,.024,.354)
    rim('#d3e7cd',i*.213,.159,0,.013,.008,.332)
    for(let j=0;j<4;j++)rim('#0b4c46',i*.215,.077,(j-1.5)*.052,.003,.05,.024)
    rim('#f6a969',i*.172,.144,.187,.038,.021,.011)
  }
  const registered=label(basket,'등록',-.043,.081,.179,.215,.083,cream,dark)
  const packedLabel=label(basket,'포장',-.043,.081,.179,.215,.083,cream,dark)
  const waiting=label(basket,'대기',-.043,.081,.179,.215,.083,cream,dark)
  for(let i=0;i<3;i++)rim('#0d4844',.089+i*.034,.081,.178,.015,.055,.005)

  const carry=hand.clone()
  const light=new T.Mesh(boxGeometry,new T.MeshBasicMaterial({color:'#ff3b30'}))
  light.scale.set(.141,.004,.003)
  const moving=new T.Group()
  moving.add(carry,light);basket.add(moving)
  moving.visible=false
  let incoming=-1,flight=null,current=null,small=false,passing=false
  const from=new T.Vector3()
  function arrange(s){
    small=innerWidth/innerHeight<1.2
    // 세로 화면에서는 미등록 물건 위를 막지 않도록 마지막 스캔 뒤에만 앞으로 옮긴다.
    updateSmall(s)
    const centered=small&&s.read.size===s.order.items.length
    basket.position.set(centered?-.198:.808,.944,centered?3.36:3.25)
    basket.scale.setScalar(small?.92:1)
  }
  function sync(s){
    if(s.market!==current?.market){served=0;passing=false;paperAge=2}
    current=s
    if(flight){
      const {item,to,angle}=flight
      item.position.copy(to)
      item.rotation.set(0,angle,0)
      item.scale.setScalar(1.05)
    }
    flight=null
    moving.visible=false
    if(s.served>served&&s.receipts?.length){
      receipt(s.receipts.at(-1))
      // 영수증이 확정된 뒤에만 상품을 손님에게 건넨다. 별도의 대기나 입력 잠금은 없다.
      passing=basket.visible
      from.copy(basket.position)
    }
    if(s.served<served)paperAge=2
    served=s.served
    paintScreen(s,incoming>=0&&!reduced.matches)
    if(passing&&!s.ready)return
    passing=false
    basket.rotation.y=0
    contact.visible=true;handle.visible=false

    goods.clear()
    const heldForRequest=!!s.request&&s.ready
    const sorted=s.sortedBag?.served===s.served?s.sortedBag:null
    packedLabel.visible=!!sorted
    waiting.visible=heldForRequest;registered.visible=!heldForRequest&&!sorted
    basket.visible=!s.bagging&&(!!s.scanned.length||heldForRequest)
    arrange(s)
    if(s.bagging){incoming=-1;return}
    if(sorted){
      // 계산판을 열어도 분리한 용기와 그 안의 상품은 끝까지 함께 보인다.
      for(const [index,dest]of sorted.targets.entries()){
        const x=index?.097:-.097
        const group=sorted.items.filter(item=>item.dest===dest)
        if(dest!=='now'){
          const bag=packingBag(dest)
          bag.scale.set(.568,1.04,.96)
          bag.position.set(x,.036,0)
          goods.add(bag)
        }
        for(const [i,entry]of group.entries()){
          const item=product(entry.sku)
          item.scale.setScalar(dest==='now'?1.03:.73)
          item.position.set(x,dest==='now'?.035:.09,(i-(group.length-1)/2)*.08)
          goods.add(item)
        }
      }
      return
    }
    const scanned=heldForRequest?[...s.order.items.keys()]:[...s.read]
    const gift=s.order.gift==='later'?s.order.promo:null
    let packed=0,seenGift=false
    for(const index of scanned){
      const sku=s.order.items[index]
      if(gift===sku){
        if(seenGift)continue
        seenGift=true
      }
      const item=product(sku)
      item.position.set((packed%2-.5)*.19,.028,packed<2?.075:-.075)
      item.scale.setScalar(1.05)
      item.rotation.y=packed%2?-.161:.131
      goods.add(item);packed++
      if(incoming===index&&!reduced.matches){
        const start=new T.Vector3(small?-.588:-.631,1.102,3.758)
        basket.worldToLocal(start)
        flight={item,start,to:item.position.clone(),angle:item.rotation.y,age:0}
        item.position.copy(start)
        fitGrip(carry,sku)
      }
    }
    incoming=-1
  }
  function tick(dt,holding,exchange){
    if(current&&(small!==(innerWidth/innerHeight<1.2)||pole.visible&&innerWidth>=innerHeight))arrange(current)
    money(current,exchange,small,passing)
    if(passing){
      if(exchange?.passing){
        const u=exchange.progress,t=T.MathUtils.smoothstep(u,0,1)
        handle.visible=true
        handle.rotation.z=-1.43*(1-t)
        contact.visible=u<.21
        registered.visible=packedLabel.visible=false
        basket.position.lerpVectors(from,exchange.base,t)
        basket.position.y+=.073*Math.sin(Math.PI*t)
        basket.rotation.y=exchange.tilt*t
        basket.scale.setScalar(T.MathUtils.lerp(small?.92:1,.85,t))
      }else{
        passing=false
        basket.visible=false
      }
    }
    if(paperAge<2){
      paperAge+=dt
      const h=.125*T.MathUtils.smoothstep(paperAge,0,.32)*(1-T.MathUtils.smoothstep(paperAge,1.55,1.99))
      slip.position.y=1.086+h*.5
      slip.scale.y=h
    }
    slip.visible=paperAge<2
    if(!flight)return
    const {item,start,to,angle}=flight
    const u=Math.min(1,(flight.age+=dt)/.426)
    const f=T.MathUtils.smoothstep(u,.22,1)
    item.position.lerpVectors(start,to,f)
    item.position.y+=Math.sin(Math.PI*f)*.213
    item.rotation.y=angle+Math.PI*(1-f)
    item.rotation.x=-.13*Math.sin(Math.PI*f)
    const scale=1.05+.25*(1-f),letGo=T.MathUtils.smoothstep(u,.48,.9)
    item.scale.setScalar(scale)
    moving.visible=!holding&&u<.91
    moving.scale.setScalar(scale)
    moving.position.copy(item.position)
    moving.position.y+=.098*scale
    carry.position.set(.37*letGo,-.45*letGo,.37*letGo)
    carry.morphTargetInfluences[0]=letGo
    carry.morphTargetInfluences[1]=.59+.37*f
    light.visible=u<.28
    light.position.set(0,-.035+.062*Math.min(1,u/.24),.079)
    if(u===1){flight=null;moving.visible=false;paintScreen(current,false)}
  }
  return {sync,fly(index){incoming=index},tick,updateSmall}
}

export function makeEquipment(scene,camera,fixtures){
  // 실제 선반과 계산대의 물건만 따로 갱신한다. 손에 든 물건은 같은 모델을 사용한다.
  const stock=new T.Group(), checkout=new T.Group(),cart=crate(), cargo=new T.Group()
  const rack=new T.Group(), chilled=new T.Group(), shelf=new T.Group()
  const delivery=new T.Group()
  scene.add(stock,checkout,rack,chilled,shelf)
  camera.add(cart,delivery);cart.add(cargo)
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  const hand=cashierGrip()
  const till=register(scene,fixtures,hand,reduced)
  const scanPoint=new T.Vector3(-.66,1.225,3.61)
  const beam=new T.Mesh(boxGeometry,new T.MeshBasicMaterial({color:'#ff3858'}))
  beam.position.copy(scanPoint);beam.scale.set(.172,.018,.012)
  scene.add(beam)
  const flash=new T.PointLight(0x54ffc1,0,.62)
  flash.position.copy(scanPoint);flash.position.z+=.08;scene.add(flash)
  const stripe=new T.Mesh(boxGeometry,new T.MeshBasicMaterial({color:0xff2241}))
  const hold=new T.Group(),wrist=new T.Group()
  camera.add(hold)
  hold.add(wrist,hand);hold.visible=false
  const focusRing=new T.Mesh(new T.RingGeometry(.907,1,54),new T.MeshBasicMaterial({
    color:'#ffd586',transparent:true,opacity:.96,depthWrite:false
  }))
  focusRing.rotation.x=-Math.PI/2
  // 네 개를 올리면 첫 포장 바닥과 매트 중심의 깊이가 거의 같다.
  // 카메라 각도와 무관하게 매트 무늬 위에 올리고 포장에 가려진 부분은 그대로 둔다.
  focusRing.renderOrder=1
  let choice=null,hovered=null
  function suggest(id=null){
    const prev=choice
    hovered=keys.find(e=>e.barcode&&e.id===id)
    choice=hovered??keys.find(e=>e.barcode)
    if(!choice||choice===prev)return false
    const item=choice.object
    focusRing.position.set(item.position.x,.941,item.position.z)
    const size=item.scale.x
    focusRing.scale.set(.116*size,.093*size,1)
    checkout.add(focusRing)
    return true
  }
  let entries=[],held=null,fade=0,started=0,aligned=false,lastX=0,lean=0
  let landing=null,placed=null,offered=null,offering=null
  let moves=[],flying=[]
  const signTop=new T.Vector3(-2.125,3.36,-5.11)
  const signEdge=new T.Vector3(-2.38,2.65,-1.265)
  // 연속 검품도 개별 포장이 선반에서 상자로, 상자에서 지정된 빈칸으로 움직인다.
  // 수량은 이미 확정했으므로 즉시 다른 조작을 해도 완료 콜백이 재고를 바꾸지 않는다.
  function bundle(load,steps){
    if(reduced.matches)return
    moves=steps.flatMap(({index,slot})=>{
      const source=keys.find(k=>k.id===(slot<0?'rack-'+load.sku:'pack-'+index))
      if(!source)return []
      const name=slot<0?'cargo-'+index:'shelf-'+load.sku+'-'+load.gaps[slot]
      return [{name,from:source.object.getWorldPosition(new T.Vector3())}]
    })
  }
  let keys=[],current
  const vec=new T.Vector3()
  function anchor(id,object,y,size,name,opts={}){
    entries.push({id,object,offset:new T.Vector3(0,y,0),size,name,...opts})
  }
  function token(parent,model,x,y,z,scale=1,rot=0){
    model.position.set(x,y,z)
    model.scale.setScalar(scale)
    model.rotation.y=rot
    parent.add(model)
    return model
  }
  function counter(s){
    till.sync(s)
    checkout.clear()
    offering=null
    choice=hovered=null
    if(s.bagging){
      const pack=s.bagging
      for(const [i,id]of pack.targets.entries()){
        const x=(i?1:-1)*.363-.012,g=token(checkout,new T.Group(),x,.94,3.326)
        const shape=fixtures.pos.userData.bevel
        const now=id==='now',cold=id==='coolbag'
        const light=cold?'#99e7e4':now?'#cae8bd':id==='smallbag'?'#f8c5cb':'#f8cb8f'
        const ink=cold?'#146479':now?'#166647':id==='smallbag'?'#a33f50':'#89552e'
        if(now){
          block(g,ink,0,.016,0,.318,.026,.316,shape)
          block(g,light,0,.033,0,.297,.011,.295,shape)
          for(const side of [-1,1]){
            block(g,ink,.149*side,.047,0,.017,.036,.299,shape)
            block(g,light,0,.047,.148*side,.309,.036,.019,shape)
            block(g,ink,0,.066,.148*side,.31,.012,.02,shape)
          }
        }else g.add(packingBag(id))
        block(g,ink,0,.162,-.145,.016,.282,.015,shape)
        const packed=pack.items.slice(0,pack.next).filter(row=>row.dest===id)
        for(const [j,part]of packed.entries()){
          const model=product(part.sku)
          token(g,model,(j%2-.5)*.137,.038,j<2?.034:-.075,.94,(j%2-.5)*.26)
          if(landing==='bag'&&part===pack.items[pack.next-1]){
            offering={item:model,from:model.worldToLocal(new T.Vector3(-.02,.94,3.55)),age:0,packed:true}
          }
        }
        label(g,BAG_NAMES[id],0,.315,-.12,.311,.098,cream,ink)
        label(g,now?'수령대':cold?'보냉':'두리',0,now?.029:.094,now?.167:cold?.143:.124,.129,now?.052:.071,ink,cream)
        shadow(g,0,-.003,0,.45,.39)
        anchor(id,g,.128,[.321,.32],BAG_NAMES[id],{station:'pos',target:true,marked:true,shortcut:String(i+1),
          description:(i?'오른쪽':'왼쪽')+' · '+packed.length+'개 담음'})
      }
      const {sku}=pack.items[pack.next]
      const model=grounded(token(checkout,product(sku),-.02,.94,3.55,1.6),true)
      const contact=shadow(checkout,-.02,.939,3.55,.335,.217)
      anchor('sort-'+pack.next,model,.1,[.19,.238],model.name,{station:'pos',source:true,grip:true,contact,description:pack.request})
      return
    }
    if(s.closing){
      const trays=/** @type {const} */ ([[-1,'front','앞줄 진열','#108265'],[1,'remove','판매 제외','#b3442a']])
      for(const [side,id,title,color] of trays){
        const x=side*.367-.012
        const tray=token(checkout,new T.Group(),x,.94,3.326)
        const edge=fixtures.pos.userData.bevel
        block(tray,color,0,.013,0,.316,.024,.31,edge)
        for(const i of [-1,1]){
          block(tray,color,i*.15,.073,0,.018,.135,.31,edge)
          block(tray,cream,i*.15,.143,0,.021,.008,.304,edge)
        }
        block(tray,color,0,.058,.15,.316,.107,.012,edge)
        block(tray,cream,0,.11,.15,.317,.009,.015,edge)
        block(tray,color,0,.17,-.14,.316,.334,.022,edge)
        label(tray,title,0,.268,-.121,.292,.096,cream,color)
        shadow(tray,0,0,0,.44,.405)
        const placed=s.food.slice(0,s.sorted).find(o=>(o.offset<0)===(id==='remove'))
        if(placed)grounded(token(tray,product(placed.sku),0,.025,0,1.12),true)
        anchor(id,tray,.115,[.32,.29],title,{target:true,station:'pos',marked:true})
      }
      const {sku,offset}=s.food[s.sorted]
      const item=grounded(token(checkout,product(sku),-.02,.939,3.54,1.63),true)
      const contact=shadow(checkout,-.02,.938,3.54,.31,.215)
      const sign=label(checkout,'소비기한 '+dateLabel(s,offset),-.02,1.393,3.53,.457,.093,cream,dark)
      anchor('food-'+s.sorted,item,.102,[.19,.24],item.name+' '+dateLabel(s,offset),{source:true,station:'pos',contact,sign,grip:true,description:'소비기한 '+dateLabel(s,offset)+' · 오늘 '+dateLabel(s)+' 기준으로 분류'})
      return
    }
    if(!s.ready)return
    if(s.request){
      const {event,order}=s.request
      order.forEach((j,i)=>{
        const x=-.08+i*.27
        const item=token(checkout,prop(event.id,j),x,.95,3.34,1.26)
        const contact=shadow(checkout,x,.94,3.34,.29,.23)
        anchor('prop-'+j,item,.11,[.18,.23],item.name,{source:true,station:'pos',contact})
      })
      const tray=new T.Group()
      block(tray,mint,0,.012,0,.31,.024,.32)
      for(const i of [-1,1])block(tray,mint,i*.15,.07,0,.02,.14,.32)
      block(tray,'#79c2a3',0,.04,.16,.32,.08,.02)
      label(tray,event.target,0,.05,.173,.31,.071,cream,dark)
      token(checkout,tray,-.397,.94,3.53)
      anchor('return',tray,.11,[.32,.24],event.target,{target:true,station:'pos'})
      return
    }
    const list=s.order.items
    for(let i=0;i<list.length;i++){
      if(s.read.has(i))continue
      const {x,y,z,scale}=counterPosition(i,list.length,innerWidth/innerHeight<1.2)
      // 긴 방향성 그림자는 조명이 맡고, 이 면은 바닥에 닿는 부분만 눌러 준다.
      const contact=shadow(checkout,x+.01,.938,z-.008,.2*scale,.158*scale)
      const item=grounded(token(checkout,product(list[i]),x,y,z,scale,i%2?-.093:.074),true)
      if(offered&&i===list.length-1){
        // 판정은 도착할 자리에 고정하고 포장 메시만 손님 바구니에서 들어 올려 옮긴다.
        offering={item,from:item.worldToLocal(offered),contact,age:0}
        offered=null
        contact.visible=false
      }
      const price=GOODS[list[i]].price.toLocaleString('ko-KR')+'원'
      anchor('item-'+i,item,.098,[.17,.225],item.name,{source:true,station:'pos',barcode:true,index:i,contact,price,description:'단가 '+price+' · 상품 '+(i+1)+'번'})
    }
    if(s.read.size<list.length)anchor('scanner',beam,0,[.34,.29],'스캐너',{target:true,station:'pos',worldSize:true})
  }

  function warehouse(s){
    rack.clear()
    const {load}=s
    const piles=load.rack.length?load.rack:['snack','bread','milk']
    for(const [i,sku] of piles.entries()){
      const x=-3.65+(i-1)*.49
      const count=s.market.stock[sku].back.length
      label(rack,GOODS[sku].name+' · '+count,x,1.056,-4.593,.431,.106,cream,dark)
      if(count<=0)continue
      for(let j=1;j<Math.min(count,3);j++){
        const side=j===1?-1:1
        token(rack,product(sku),x+side*.106,1.17,-4.986,1.24,-side*.17)
      }
      const contact=shadow(rack,x,1.171,-4.802,.344,.242)
      const model=token(rack,product(sku),x,1.17,-4.790,1.53)
      if(load.phase==='packing')anchor('rack-'+sku,model,.1,[.2,.24],GOODS[sku].name,{station:'warehouse',source:true,contact,grip:true,description:'창고에 '+count+'개'})
    }
    cargo.clear()
    load.packed.forEach((sku,i)=>{
      if(!sku)return
      const x=(i-(load.slots.length-1)/2)*.20
      const contact=shadow(cargo,x,.016,0,.213,.28)
      const item=token(cargo,product(sku),x,.017,0,1.19,i%2?-.043:.043)
      item.userData.motionId='cargo-'+i
      contact.userData.motionId=item.userData.motionId+'-shadow'
      if(landing==='cargo'&&i===load.packed.length-1)placed={item,y:item.position.y,age:0}
      if(load.phase==='shelving')anchor('pack-'+i,item,.116,[.16,.23],GOODS[sku].name,{source:true,station:'stock',contact,grip:true,description:'운반 상자 '+(i+1)+'번 자리'})
    })
    if(load.phase==='packing'||load.phase==='ready'){
      const ready=load.phase==='ready'
      anchor(ready?'lift':'cart',cart,.093,[1.08,.28],ready?'상자 들기':'운반 상자',{station:'warehouse',target:!ready})
    }
  }

  // 가장 최근의 진열 상태를 표시한다. 고객이 집을 때는 다른 조작 대상을 다시 만들지 않는다.
  function display(s){
    stock.clear()
    const load=s.load
    for(const sku of SKUS){
      const row=s.market.stock[sku],count=shelfCount(row)
      const center=shelfPosition(sku,2)
      const active=load.phase==='shelving'&&load.sku===sku
      for(let k=0;k<row.cells.length;k++){
        const {x,y,z}=shelfPosition(sku,k)
        const serial=row.cells[k]
        const slot=active?load.gaps.indexOf(k):-1
        if(serial!==null){
          // 위 선반과 냉장고 옆판의 그림자를 받는다. 상품 자체는 드리우지 않는다.
          const item=grounded(token(stock,product(sku),x,y,z))
          item.userData.unit=serial
          item.userData.motionId='shelf-'+sku+'-'+k
          if(landing===item.userData.motionId)placed={item,y,age:0}
          shadow(stock,x,y+.001,z,.215,.175).userData.motionId=item.userData.motionId+'-shadow'
        }else if(slot>=0&&!load.filled[slot]){
          label(stock,'+',x,y+.107,.236,.116,.118,'#147966','#f7ffe8')
          block(stock,'#94dfbe',x,y,.367,.168,.006,.232)
          for(const side of [-1,1])block(stock,'#25896d',x+side*.08,y+.006,.367,.007,.012,.232)
          const marker=token(stock,new T.Group(),x,y,.367)
          anchor('slot-'+slot,marker,.106,[.18,.24],GOODS[sku].name+' 빈칸',{station:'stock',target:true,sku,description:'왼쪽에서 '+(k+1)+'번째 칸'})
        }else{
          block(stock,count<=LOW?'#ffb567':'#d7cdb5',x,y,.37,.16,.004,.223)
        }
      }
      const bg=count===0?'#a43123':count<=LOW?'#ac4c0a':mint
      const distant=s.place==='pos'&&s.ready
      const price=GOODS[sku].price.toLocaleString('ko-KR')+'원'
      const h=distant?.096:.072
      label(stock,distant?price:GOODS[sku].name+'  '+price,center.x-.093,center.y-.026,.517,.65,h,mint)
      label(stock,count?count+'개':'품절',center.x+.341,center.y-.026,.518,.19,h,bg)
    }
  }

  function services(s){
    chilled.clear();shelf.clear();delivery.clear()
    const rot=-Math.PI/2
    const picking=!!s.pickup
    const coldTask=picking||!s.done.includes('cold')&&s.duty.missions.includes('cold')
    for(let i=0;i<3;i++){
      const z=-2.728+i*.208
      if(!picking&&s.done.includes('cold')&&s.dates[i]<0)continue
      const sku=picking?s.cooler[i]:'milk'
      const model=token(chilled,product(sku),4.24,.992,z,1.23,rot)
      const name=picking?GOODS[sku].name:dateLabel(s,s.dates[i])
      if(coldTask){
        label(chilled,name,4.086,1.016,z,.203,.072,cream,dark,rot)
        anchor('cold-'+i,model,.11,[.16,.21],name,{station:'cold',source:true})
      }
    }
    if(coldTask){
      const bin=token(chilled,new T.Group(),3.845,.73,-2.52,1,rot)
      block(bin,mint,0,.04,0,.52,.08,.28)
      block(bin,'#b5dcd3',0,.081,0,.46,.008,.225)
      const name=picking?'픽업 바구니':'판매 제외함'
      label(bin,name,0,.058,.16,.46,.102,mint)
      anchor('coolbox',bin,.093,[.52,.21],name,{station:'cold',target:true})
    }
    fixtures.boxes.visible=!s.collecting&&s.done.includes('parcel')
    fixtures.lockerRow.visible=!s.collecting
    if(s.collecting){
      s.claim.labels.forEach((code,i)=>{
        const model=token(shelf,parcel(code),4.455,1.132,1+(i-1)*.54,1.55,rot)
        anchor('claim-'+i,model,.1,[.288,.245],code,{station:'parcel',source:true})
      })
      block(delivery,mint,0,.048,0,.67,.076,.28)
      block(delivery,'#c9edd3',0,.09,0,.63,.02,.246)
      label(delivery,'수령 확인대',0,.059,.15,.51,.094,mint)
      anchor('verify',delivery,.124,[.66,.29],'수령 확인대',{station:'parcel',target:true})
    }else if(!fixtures.boxes.visible&&s.duty.missions.includes('parcel')){
      s.parcels.forEach((code,i)=>{
        const model=token(delivery,parcel(code),(i-1)*.346,0,0)
        anchor('parcel-'+i,model,.1,[.285,.24],code,{station:'parcel',source:true})
      })
      const slot=token(shelf,new T.Group(),4.28,1.13,1,1,rot)
      block(slot,'#96ffcf',0,0,0,.495,.02,.19)
      label(slot,'접수함',0,.121,-.23,.4,.15)
      anchor('locker',slot,.154,[.52,.4],'택배 접수함',{station:'parcel',target:true})
    }
    if(s.wet&&!s.sign){
      anchor('sign',fixtures.caution,.25,[.405,.51],'안전 표지',{station:'clean',source:true})
      const mark=token(shelf,new T.Group(),3.55,.015,-1.32)
      panel(mark,shade,0,.001,0,.4,.34).rotation.x=-Math.PI/2
      anchor('safe',mark,.122,[.4,.39],'표지 놓을 곳',{station:'clean',target:true})
    }
    fixtures.caution.visible=s.wet
    fixtures.caution.position.set(s.sign?3.55:2.43,0,s.sign?-1.32:-.66)
    fixtures.caution.rotation.y=s.sign?-.25:.33
  }

  function arrange(){
    if(current)till.updateSmall(current)
    const half=.96*Math.tan(T.MathUtils.degToRad(camera.fov/2))
    for(const root of [cart,delivery]){
      root.position.set(0,-.595*half,-.96)
      root.scale.setScalar(half*Math.min(1.12,1.34*camera.aspect))
      root.rotation.x=.24
    }
  }
  function sync(s){
    current=s
    keys=[];entries=[]
    counter(s);warehouse(s);display(s);services(s)
    landing=null
    keys=entries.filter(entry=>entry.station===s.place)
    suggest()
    arrange()
    flying=[]
    for(const {name,from} of moves){
      const group=name.startsWith('cargo-')?cargo:stock
      const item=group.children.find(o=>o.userData.motionId===name)
      if(!item)continue
      const contact=group.children.find(o=>o.userData.motionId===name+'-shadow')
      if(contact)contact.visible=false
      flying.push({item,contact,from:item.worldToLocal(from),age:-.075*flying.length})
    }
    moves=[]
  }
  function visible(focus){
    const {place,load}=current
    cart.visible=load.phase==='carrying'||(focus&&(
      place==='warehouse'&&['ready','packing'].includes(load.phase)||
      place==='stock'&&load.phase==='shelving'))
    delivery.visible=focus&&place==='parcel'
  }

  function project(point){
    vec.copy(point).project(camera)
    if(vec.z>1||vec.z< -1)return null
    return {x:(vec.x+1)*innerWidth*.5,y:(1-vec.y)*innerHeight*.5}
  }
  const center=new T.Vector3(),scale=new T.Vector3()
  function bounds(entry){
    center.copy(entry.offset)
    entry.object.localToWorld(center)
    const screen=project(center)
    if(!screen)return null
    if(entry.worldSize)scale.setScalar(1)
    else entry.object.getWorldScale(scale)
    const px=innerHeight/(2*Math.tan(T.MathUtils.degToRad(camera.fov/2))*Math.max(.1,-center.applyMatrix4(camera.matrixWorldInverse).z))
    screen.w=Math.max(43,px*entry.size[0]*scale.x)
    screen.h=Math.max(44,px*entry.size[1]*scale.y)
    // 왼쪽 22px는 휴대폰의 뒤로 가기 제스처를 위해 남긴다.
    if(entry.id==='scanner'&&screen.x-screen.w/2<22){
      screen.w=Math.max(44,screen.x+screen.w/2-22)
      screen.x=22+screen.w/2
    }
    return screen
  }

  function grab(key,x,y){
    const item=keys.find(k=>k.id===key)
    if(!item?.source)return
    held=item
    if(offering?.item===item.object){
      item.object.children[0].position.set(0,0,0)
      offering=null
    }
    const clone=item.object.clone()
    if(item.barcode||item.grip)pressCarton(clone)
    clone.visible=true
    clone.rotation.set(0,0,0)
    clone.scale.setScalar(key==='sign'?.55:1)
    clone.position.copy(item.offset).multiplyScalar(-clone.scale.x)
    // 손에 든 복제본은 카메라 좌표계에 있으므로 매장 그림자에서 뺀다.
    clone.traverse(o=>{o.castShadow=false;o.receiveShadow=false})
    item.object.visible=false
    if(item.contact)item.contact.visible=false
    if(item.sign)item.sign.visible=false
    hold.visible=true
    wrist.clear();wrist.add(clone)
    hand.visible=!!(item.barcode||item.grip)
    if(hand.visible)fitGrip(hand,item.object.userData.id)
    if(item.barcode){
      aligned=false
      stripe.position.set(0,-.013,-.082)
      stripe.scale.set(.13,.006,.003)
      wrist.add(stripe)
    }
    started=performance.now();lastX=x;lean=0
    move(x,y)
    return item
  }
  function move(x,y,overScanner=false){
    aligned=overScanner
    if(!reduced.matches&&held?.barcode)lean=T.MathUtils.clamp(lean+(x-lastX)*.0025,-.13,.13)
    lastX=x
    const hh=.64*Math.tan(T.MathUtils.degToRad(camera.fov/2))
    hold.position.set((x*2/innerWidth-1)*camera.aspect*hh,(1-y*2/innerHeight)*hh,-.64)
    const size=held?.barcode?Math.min(.31,camera.aspect*.39):Math.min(.195,camera.aspect*.34)
    hold.scale.setScalar(2*hh*size/.24)
  }
  function release(ok=false,target=''){
    if(!held)return
    held.object.visible=true
    if(held.contact)held.contact.visible=true
    if(held.sign)held.sign.visible=true
    if(ok&&held.barcode){
      fade=.38
      till.fly(Number(held.id.split('-')[1]))
    }else if(ok&&!reduced.matches){
      if(held.id.startsWith('sort-'))landing='bag'
      if(target==='cart')landing='cargo'
      if(target.startsWith('slot-')&&current.load.gaps){
        landing='shelf-'+current.load.sku+'-'+current.load.gaps[Number(target.slice(5))]
      }
    }
    held=null;aligned=false
    wrist.clear();hold.visible=false
  }
  function tick(t,dt,exchange){
    for(let i=flying.length-1;i>=0;i--){
      const part=flying[i],mesh=part.item.children[0]
      const u=T.MathUtils.clamp((part.age+=dt)/.29,0,1)
      mesh.position.copy(part.from).multiplyScalar(1-T.MathUtils.smoothstep(u,0,1))
      mesh.position.y+=.15*Math.sin(Math.PI*u)
      mesh.rotation.z=-.08*Math.sin(Math.PI*u)
      if(part.contact)part.contact.visible=u>.9
      if(u>=1||!part.item.parent)flying.splice(i,1)
    }
    if(offering){
      const u=Math.min(1,(offering.age+=dt)/(offering.packed?.235:.42))
      const {item,from,contact}=offering
      const mesh=item.children[0]
      mesh.position.copy(from).multiplyScalar(1-T.MathUtils.smoothstep(u,0,1))
      mesh.position.y+=(offering.packed?.226:.435)*Math.sin(Math.PI*u)
      if(contact)contact.visible=u>.78
      if(u===1)offering=null
    }
    focusRing.visible=!!choice&&!held
    if(!reduced.matches&&choice&&!held){
      for(const key of keys)if(key.barcode){
        const item=key.object
        item.position.y=T.MathUtils.damp(item.position.y,key===hovered?.966:.939,23,dt)
        item.rotation.z=T.MathUtils.damp(item.rotation.z,key===hovered?-.056:0,22,dt)
      }
    }
    if(placed){
      // 올려놓은 포장이 바닥에 닿은 직후 한 번만 작게 튀며 제자리를 잡는다.
      const u=Math.min(1,(placed.age+=dt)/.19)
      placed.item.position.y=placed.y+.052*Math.max(0,1-(u/.58)**2)+.008*Math.max(0,1-((u-.79)/.21)**2)
      placed.item.rotation.z=.075*(1-u)*Math.cos(7*u)
      if(u===1||!placed.item.parent)placed=null
    }
    if(held){
      const turn=reduced.matches?1:Math.min(1,(performance.now()-started)/170)
      wrist.rotation.y=held.barcode?Math.PI*(1-(1-turn)**3):Math.sin(t*3)*.12
      hold.rotation.x=held.barcode?.111*Math.sin(Math.PI*turn):-.09
      lean=T.MathUtils.damp(lean,0,13,dt)
      hold.rotation.z=held.barcode?.122*Math.sin(Math.PI*turn)-.035+lean:0
      hand.morphTargetInfluences[0]=1-turn
      stripe.position.y=-.013+.026*Math.sin(t*11)
      stripe.visible=aligned&&turn>.56
    }
    till.tick(dt,!!held,exchange)
    fade=Math.max(0,fade-dt)
    beam.material.color.set(fade?'#3effa8':'#ff3545')
    flash.color.set(aligned&&!fade?'#ff5338':'#54ffc1')
    flash.intensity=fade?fade*.39:aligned?.057:0
  }
  function refreshCounter(){
    entries=entries.filter(e=>e.station!=='pos')
    counter(current)
    keys=entries.filter(e=>e.station===current.place)
    suggest()
  }
  function refreshStock(){
    entries=entries.filter(e=>!e.id.startsWith('slot-'))
    display(current)
    keys=entries.filter(e=>e.station===current.place)
  }
  return {sync,visible,arrange,grab,move,release,tick,bounds,project,refreshCounter,refreshStock,stock,bundle,
    masthead(){return project(signTop)},
    aisleSign(){return project(signEdge)},
    offer(point){offered=reduced.matches?null:point},
    suggest,get choice(){return choice?.index},
    get keys(){return keys},get held(){return held}}
}

