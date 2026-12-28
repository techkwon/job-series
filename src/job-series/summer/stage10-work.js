import {group,box,mat,view,ease,mix,dragTo,decal,plane,words} from './kit.js'
import {batch} from './batch.js'
import {food,liquid,shadow,footprint,rail,rod,orb,thickness,linen,placard,logo,writing,milk,red,butter,dark,teal,setMeal,ticketStand} from './stage10-food.js'
import {person} from './stage10-film.js'
import {machines} from './stage10-machines.js'
import {collection} from './stage10-group.js'
import {docketDesk} from './stage10-docket.js'
import {kitchenGrip,workHands} from './stage10-hands.js'

const {PI,sin,cos}=Math
const cherry='#a02d39',steel='#456071'
const workers={민재:'minjae',서윤:'seoyun',진우:'jinwoo'}
const roleNames={민재:'포장',서윤:'주방',진우:'접수'}
const compact=item=>({courierBag:.862,bag:.883,tray:.78,box:1.15,burger:1.233,double:1.154,fries:1.225,cola:1.098,lime:1.098,juice:1.098,ticket:1,tag:1}[item]||1.32)

// 같은 크기의 빈 컵도 과일 단면과 탄산 기포로 구별한다. 이름은 선택 단추에서 읽는다.
function drinkBadge(parent){
  const mount=group(parent,0,.055,.164)
  mount.rotation.x=-.61
  const circle=(ctx,x,y,r,ink)=>{
    ctx.fillStyle=ink;ctx.beginPath();ctx.arc(x,y,r,0,PI*2);ctx.fill()
  }
  const kinds=Object.keys(liquid).map(flavor=>{
    const badge=decal(g=>{
      const cola=flavor==='cola',lime=flavor==='lime'
      circle(g,96,96,95,'#fff7e2')
      circle(g,96,96,87,cola?'#792b28':lime?'#26925e':'#d05137')
      if(cola){
        for(const [x,y,r]of [[57,109,30],[113,56,21],[133,123,22],[68,48,8]]){
          circle(g,x,y,r,'#ffe5b0');circle(g,x,y,r*.74,'#ad3e25');circle(g,x-5,y-6,r*.22,milk)
        }
      }else{
        circle(g,96,96,73,lime?'#dfefb9':'#ffd4a0')
        const n=lime?7:9
        for(let k=0;k<n;k++){
          const a=PI*2*k/n
          g.fillStyle=lime?'#70ae3a':'#f16b56'
          g.beginPath();g.moveTo(96+11*cos(a+.28),96+11*sin(a+.28))
          g.arc(96,96,63,a+.05,a+PI*2/n-.05);g.fill()
        }
        for(let k=0;k<3;k++)circle(g,96+27*cos(k*2.13+.31),96+27*sin(k*2.13+.31),3,milk)
      }
    },192,192)
    return [flavor,plane(mount,badge,0,0,.017,.113,.113)]
  })
  return kind=>{
    mount.visible=!!kind
    if(kind)for(const [id,p]of kinds)p.visible=id===kind
  }
}
function cupStation(root){
  const bar=group(root,0,.91,-.438)
  const frame=group(bar)
  rail(frame,steel,0,.011,0,1.47,.025,.3,.032)
  rail(frame,'#243548',0,.026,0,1.43,.015,.281,.033)
  for(let j=-15;j<=15;j++)rail(frame,'#7e9792',j*.043,.036,0,.014,.009,.235,.006)
  for(const side of [-1,1]){
    for(let j=0;j<3;j++){
      const g=group(frame,side*(.187+.172*j),.039,-.033)
      rod(g,j===0?'#b76b27':j===1?'#853728':'#d88a38',0,.096,0,.058,.192,.054,20)
      rod(g,milk,0,.096,0,.058,.074,.058,20)
      rod(g,j===0?red:j===1?dark:teal,0,.097,0,.059,.034,.059,20)
      rod(g,steel,0,.194,0,.046,.024)
      rod(g,milk,0,.232,0,.014,.059)
      rail(g,milk,side*.026,.267,0,.083,.021,.032,.008)
      rod(g,milk,side*.061,.256,0,.011,.026)
      rod(g,'#fff2d9',0,.134,.059,.006,.053)
    }
    rail(frame,red,side*.689,.107,-.017,.032,.181,.243,.015)
  }
  rail(frame,'#b3c9c3',0,.078,-.129,1.38,.121,.021,.007)
  rail(frame,'#f3d190',0,.059,.107,1.379,.062,.038,.014)
  batch(frame)
  footprint(bar,0,-.006,0,1.56,.457)
  return bar
}
function slot(parent){
  const root=group(parent)
  const plinth=group(root)
  rail(plinth,'#be5543',0,.014,0,.371,.029,.312,.029)
  rail(plinth,milk,0,.031,0,.363,.023,.304,.028)
  rail(plinth,'#fad89f',0,.044,0,.333,.006,.268,.021)
  batch(plinth)
  const key=group(root)
  rail(key,'#152032',0,.022,0,.38,.04,.33,.035)
  rail(key,'#386879',0,.046,0,.361,.03,.316,.033)
  rail(key,'#4d7581',0,.062,0,.352,.01,.302,.027)
  batch(key)
  const ticket=ticketStand(root)
  const paper=ticket.paper
  const seat=group(root)
  const furniture=group(seat)
  rail(furniture,'#a0523f',0,.141,-.018,.456,.07,.378,.052)
  rail(furniture,'#f3cc83',0,.183,-.017,.467,.033,.381,.052)
  rail(furniture,red,0,.176,-.361,.354,.064,.303,.068).rotation.x=PI/2
  rail(furniture,cherry,0,.119,-.297,.369,.047,.255,.044)
  rod(furniture,steel,0,.052,-.316,.023,.108)
  rod(furniture,dark,0,.009,-.316,.103,.017)
  for(const x of [-.171,.171])for(const z of [-.143,.137])rod(furniture,steel,x,.067,z,.014,.135)
  batch(furniture)
  const sign=group(seat)
  rod(sign,dark,0,.266,.012,.01,.143)
  const saved=placard(sign,.25,.077)
  saved.position.set(0,.313,.033);saved.userData.show('사용 중',cherry)
  const bag=food(seat,'bag',0,.201,-.026,.736)
  const item=group(root),loaded=group(root)
  const digits=placard(key,.174,.057)
  digits.position.set(.021,.079,-.046);digits.rotation.x=-PI/2
  const label=placard(root,.356,.101),flavor=drinkBadge(root)
  const contact=shadow(root,0,.006,0,.415,.338)
  const artwork=new Map()
  function show(kind){
    item.clear()
    if(!artwork.has(kind))artwork.set(kind,food(item,kind))
    else item.add(artwork.get(kind))
  }
  return {root,plinth,key,paper,ticket,seat,bag,sign,item,label,contact,show,loaded,digits,flavor}
}

function countertop(g,actors){
  const board=group(g,0,.909,-.053)
  footprint(board,0,-.0035,0,1.62,.9)
  const panel=group(board)
  rail(panel,'#253545',0,.057,0,1.426,.112,.748,.058)
  rail(panel,'#111c30',0,.125,0,1.402,.051,.726,.048)
  rail(panel,'#284458',0,.161,0,1.345,.026,.662,.036)
  rail(panel,'#efbf68',0,.173,-.237,1.313,.01,.008,.003)
  for(let i=0;i<4;i++)rod(panel,mat(i===0?'#faba76':'#6fc7be',false),.432+.061*i,.183,-.282,.011,.012)
  const frame=group(board,0,.381,-.351)
  frame.rotation.x=-.38
  rail(frame,'#102033',0,0,0,1.242,.051,.365,.027).rotation.x=PI/2
  rail(frame,'#60747e',0,0,.022,1.202,.012,.337,.023).rotation.x=PI/2
  for(const side of [-1,1])rod(panel,'#304253',side*.446,.203,-.34,.034,.156)
  batch(panel);batch(frame)
  const screen=decal(()=>{},1180,310)
  const display=plane(board,screen,0,.395,-.317,1.18,.31)
  display.rotation.x=-.38
  const c=screen.map.image.getContext('2d')
  let prior
  function render(card,step,index){
    if(prior===step)return
    prior=step
    const order=card.id==='ticket'
    const selected=order?card.steps.slice(0,index).map(s=>s.actions.find(a=>!a.bad)?.label):[]
    slipLine.userData.show(order&&selected.length?selected.join(' · '):card.num+'번 주문',dark,'#fff7dc')
    frame.position.y=order?.369:.381
    frame.scale.y=order?.795:1
    display.position.y=frame.position.y+.014
    display.scale.y=order?.246:.31
    c.fillStyle='#172d3c';c.fillRect(0,0,1180,310)
    const compare=step.comparison
    const stripe=(y,key,info,background,foreground)=>{
      c.fillStyle=background;c.fillRect(0,y,308,151)
      words(c,key,154,y+80,77,milk,270)
      words(c,info,746,y+79,99,foreground,805)
    }
    if(compare){
      stripe(0,'주문표',compare.expected,'#812532','#ffdda1')
      stripe(159,compare.person+' 답신',compare.reply,'#21675f','#c7fff1')
    }else{
      stripe(0,card.num+'번',card.title,'#812532','#fff1ce')
      const summary=card.id==='ticket'?['세트 메뉴','주문 수량','음료 종류','수령 방법'][index]:null
      stripe(159,card.zone,step.register||summary||'진행 중인 주문','#176059','#b0f6de')
    }
    screen.map.needsUpdate=true
  }
  // 키를 직접 누를 때만 손끝이 다가간다. 남의 주문을 입력할 때 화면을 가리지 않는다.
  const press=workHands(board,actors)
  const dock=group(board,0,.066,.462)
  rail(dock,dark,0,0,0,.612,.085,.193,.032)
  rail(dock,'#243848',0,.044,0,.598,.033,.193,.017)
  rail(dock,'#0f202c',0,.065,-.039,.479,.01,.033,.005)
  for(let i=0;i<4;i++)rod(dock,i===3?'#5eddac':steel,.157+.031*i,.071,.037,.009,.009)
  const stub=group(dock,0,.073,.021)
  rail(stub,'#fff2ce',0,0,.039,.447,.009,.196,.004)
  for(let k=0;k<15;k++)box(stub,dark,-.142+k*.018,.0055,-.024,.008+(k%4)*.001,.002,.026)
  batch(stub)
  const slipLine=placard(stub,.424,.099)
  slipLine.rotation.x=-1.348
  slipLine.position.set(0,.019,.062)
  function tap(f,index,spacing){
    const reach=index>=0&&!f.reduced?(f.hit?sin(PI*ease(f.hit.p,0,.94)):f.held?.86:.12):0
    const target=(index-(f.actions.length-1)*.5)*spacing
    const side=index<0?1:target<0?-1:1
    const x=mix(side*.515,target+.038*side,reach)
    const pose=index>=0?[x,.208+.097*reach,.4-.276*reach,.286,.307,-.91,.19,.15]:[]
    press(f.role,side<0?pose:[],side>0?pose:[])
    stub.position.set(0,.073,.011+.034*(f.hit?.ok?ease(f.hit.p):0))
    stub.rotation.x=0
  }
  function slideBill(f,spacing){
    const chosen=f.actions.findIndex(a=>a.id===f.hit?.id)
    const p=f.hit?.ok?ease(f.hit.p):0
    // 원본 전표를 밀어 접수한다. 이전 입력 기록에는 이 이동 단계가 없다.
    stub.position.set((chosen-1)*spacing*p,.073+.236*p+.071*sin(p*PI),.011-.464*p)
    stub.rotation.x=-.24*p
    dragTo(f,stub,.063)
    return {id:'bill',x:-.257,y:1.048,z:.462,center:[0,1.048,.452],radius:.15}
  }
  return {board,render,tap,slideBill}
}

// 조립대 주문표는 말풍선이 사라져도 남는다. 같은 표에 변경 사항과 실제로 올린 재료 수를 표시한다.
function kitchenOrder(parent){
  const sign=group(parent,0,.376,-.52)
  const stand=group(sign)
  for(const side of [-1,1]){
    const x=side*.656
    rod(stand,'#576a71',x,-.17,-.059,.015,.242)
    rod(stand,'#acbbc0',x,-.218,-.059,.019,.033)
  }
  const bezel=rail(stand,'#203142',0,0,-.011,1.395,.043,.247,.035)
  bezel.rotation.x=PI/2
  const rim=rail(stand,'#81989d',0,0,.012,1.367,.009,.221,.024)
  rim.rotation.x=PI/2
  batch(stand)
  const panel=decal(()=>{},1344,288)
  const face=plane(sign,panel,0,0,.019,1.344,.206)
  face.name='주방 전광판 · 메뉴와 변경'
  const ctx=panel.map.image.getContext('2d')
  let previous=null,priorCount=-1
  return (f,finish)=>{
    const {card,step,hit}=f
    const total=step.recipe.filter(item=>item!==step.omit).length
    const n=step.built.length+(hit?.ok&&hit.p>(hit.cardEnd?.36:.8)?1:0)
    const complete=total===n
    sign.visible=!finish
    const portrait=f.aspect<1
    const crowded=f.aspect>2.85
    sign.position.y=portrait?(f.height<420?.438:.459):crowded?.358:.388
    sign.scale.y=portrait?(f.height<420?1.32:1.43):crowded?1.11:1.249
    sign.rotation.x=portrait?-.507:-.409
    if(card===previous&&n===priorCount)return
    previous=card;priorCount=n
    const round=(x,y,w,h,r,color)=>{
      ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fillStyle=color;ctx.fill()
    }
    ctx.clearRect(0,0,1344,288)
    round(0,0,1344,288,20,'#122131')
    round(11,12,304,264,18,complete?'#176759':'#9a3028')
    words(ctx,card.num+'번',162,146,125,'#fff5da',270)
    const name=step.menu||(card.meal==='double'?'치즈버거':'노을버거')
    face.userData.info=step.omit?name+' · '+step.omit+' 빼기':name
    if(step.omit){
      words(ctx,name,627,79,108,'#fff9df',527)
      round(340,144,578,132,17,'#55312d')
      ctx.strokeStyle='#ffbc80';ctx.lineWidth=11;ctx.lineCap='round'
      ctx.beginPath();ctx.arc(407,208,39,0,2*PI);ctx.moveTo(380,181);ctx.lineTo(434,235);ctx.stroke()
      words(ctx,step.omit+' 빼기',680,212,103,'#ffd192',435)
    }else words(ctx,name,624,145,124,'#fff6df',530)
    round(941,28,5,232,1,'#617180')
    words(ctx,complete?'완료':n+' / '+total,1142,107,107,complete?'#93f9c7':'#ffdb79',329)
    const span=332/total
    for(let j=0;j<total;j++)round(974+j*span,189,span-8,51,9,j<n?'#8bf4bf':j===n?'#ffcd69':'#475768')
    panel.map.needsUpdate=true
  }
}

const foodScale=2.12,buildZ=.292,boardY=.983
function assembly(g){
  const top=group(g,0,.908,0)
  footprint(top,0,-.0025,.055,1.8,1.32)
  const counter=group(top)
  rail(counter,'#334957',0,.012,.055,1.61,.03,1.14,.053)
  rail(counter,'#95a3a4',0,.027,.055,1.596,.016,1.127,.048)
  rail(counter,'#506977',0,.036,.047,1.562,.011,1.088,.04)
  rail(counter,'#924a31',0,.051,buildZ,.795,.032,.608,.054)
  rail(counter,'#e3ad68',0,.065,buildZ,.783,.017,.602,.049)
  linen(counter,0,.074,buildZ,.724,.557)
  for(const sign of [-1,1]){
    const x=sign*.559
    rail(counter,'#293b44',x,.045,.272,.249,.014,.43,.04)
    rail(counter,'#7d9394',x,.054,.272,.229,.013,.403,.033)
    for(let k=0;k<3;k++)rail(counter,'#526d75',x,.061,.167+.098*k,.189,.009,.012,.003)
  }
  rail(counter,'#273e4c',0,.066,-.456,1.524,.088,.063,.02)
  rail(counter,'#bac7ba',0,.113,-.456,1.516,.013,.065,.012)
  for(let i=-9;i<=9;i++)box(counter,'#526d75',i*.074,.119,-.451,.048,.009,.02)
  batch(counter)
  const ready=group(top,0,boardY-.908,buildZ)
  const built=group(ready),order=kitchenOrder(top)
  const contact=shadow(ready,0,.002,0,.621,.555)
  const target=group(ready,0,.004,0)
  for(const side of [-1,1])for(const end of [-1,1]){
    rail(target,mat('#3acda0',false),.267*side,.001,.241*end,.138,.007,.017,.006)
    rail(target,mat('#3acda0',false),.329*side,.001,.195*end,.016,.008,.103,.005)
  }
  batch(target)
  let depth=0
  return {
    top,order,
    load(step){
      built.clear()
      depth=0
      for(const kind of step.built){
        food(built,kind,0,depth,0,foodScale)
        depth+=foodScale*thickness[kind]
      }
      return depth
    },
    land(impact,occupied,drag){
      target.visible=!!drag
      target.scale.setScalar(drag?.inside?.88:1)
      built.scale.set(1+impact*.018,1-impact*.061,1+impact*.018)
      contact.visible=occupied
      return depth*built.scale.y
    }
  }
}

// 인계할 물건의 바닥과 동료의 손을 같은 좌표로 움직인다. 봉투는 한 손으로 손잡이를 받는다.
const holds={
  tray:{y:1.075,z:.397,wide:.197,dy:-.01,size:.922},
  bag:{y:1.012,z:.394,wide:.018,dy:.243,size:.802},
  box:{y:1.084,z:.382,wide:.106,dy:.026,size:1.026},
  paper:{y:1.145,z:.392,wide:.086,dy:.012,size:1.284}
}
// 비를 피하러 들어온 포장 손님. 젖은 우산과 표지를 주문 대조대 바깥 받침에 둔다.
function wetStand(g){
  const root=group(g),floor=group(root)
  const stand=group(floor,0,.018,0)
  rail(stand,'#295464',0,0,0,.23,.032,.21,.03)
  for(const side of [-1,1])rod(stand,steel,.078*side,.077,0,.007,.137)
  rod(stand,'#3b4a55',0,.136,0,.098,.018,.098,22)
  const umbrella=group(floor,0,.024,0)
  umbrella.rotation.z=-.117
  rod(umbrella,'#293d49',0,.272,0,.012,.533)
  for(let i=0;i<10;i++){
    const angle=i*.2*PI
    const edge=group(umbrella)
    edge.rotation.y=angle
    rod(edge,i%2?'#296596':'#348caa',0,.252,.034,.019,.341,.037,10).rotation.x=.095
  }
  rod(umbrella,'#e4b441',0,.341,0,.074,.032,.074,20)
  for(let i=0;i<14;i++){
    const a=i*PI/13
    orb(umbrella,'#71432f',.046-.046*cos(a),.521+.046*sin(a),0,.015)
  }
  rod(umbrella,'#71432f',.092,.496,0,.015,.051)
  for(let j=0;j<7;j++)orb(floor,'#a7dfe8',.071*sin(j*3.82),.04,.078*cos(j*7),.021,.004,.014)
  batch(floor)
  const drops=[0,1,2].map(i=>orb(root,'#bde6fa',-.029+i*.05,0,.065,.006,.015,.006))
  return {root,arrange(f){
    root.visible=f.card.id==='shower'&&f.step.scene==='queue'
    if(!root.visible)return
    const narrow=f.aspect<1.65
    root.position.set(narrow?-.515:-.91,.906,narrow?-.426:-.109)
    root.scale.setScalar(narrow?.832:1.065)
    for(const [i,drop] of drops.entries())drop.position.y=.038+.185*(1-((f.reduced?.4:f.t*1.435)+i*.36)%1)
  }}
}

export function workSurface(scene,room,actors){
  const root=group(scene)
  const board=countertop(root,actors),grill=assembly(root),rain=wetStand(root),bottles=cupStation(root)
  const options=[slot(root),slot(root),slot(root)]
  const tool=machines(root,actors)
  const desk=docketDesk(root,actors)
  const cooking=group(root,0,.908,0)
  const grip=kitchenGrip(cooking,actors)
  const landing=shadow(cooking,0,boardY-.908+.003,0,1,1)
  landing.material=landing.material.clone()
  landing.renderOrder=2;landing.visible=false
  const bulk=collection(root)
  const loose=group(root)
  const handover=group(root,0,.908,0)
  const giveMeal=workHands(handover,actors)
  const source=group(loose),note=placard(loose,.303,.092)
  const phone=group(actors.courier.handL,-.019,.073,-.024)
  const shell=group(phone)
  rail(shell,'#1e2433',0,0,0,.121,.018,.196,.018).rotation.x=PI/2
  rail(shell,'#e9fff2',0,0,.01,.11,.007,.171,.011).rotation.x=PI/2
  box(shell,'#0c233a',0,.077,.014,.026,.004,.003)
  logo(shell,0,.042,.018,.048,teal)
  writing(shell,'배달',0,-.061,.018,.054,.021,dark)
  batch(shell)
  const display=placard(phone,.108,.048)
  display.position.set(0,-.008,.017)
  phone.rotation.z=.073
  const tray=group(root,0,.924,.348)
  rail(tray,'#b06942',0,-.0055,0,.8,.029,.33,.049)
  rail(tray,'#ffc982',0,.012,0,.788,.014,.317,.046)
  for(const x of [-.36,.36])rod(tray,dark,x,.024,0,.009,.005)
  batch(tray)
  const trayContact=footprint(tray,0,-.0185,0,.98,.47)
  const tracker=group(root,0,.962,-.067)
  const base=group(tracker)
  rail(base,dark,0,-.037,.026,.649,.042,.161,.019)
  rail(base,steel,0,.05,.026,.637,.03,.205,.021).rotation.x=.935
  batch(base)
  const memo=placard(tracker,.601,.162)
  memo.position.set(0,.066,.048);memo.rotation.x=-.629
  const line=group(root,0,.91,-.084)
  rail(line,steel,0,.018,0,1.54,.036,.476,.045)
  rail(line,'#617d85',0,.047,0,1.496,.039,.436,.033)
  for(let i=-1;i<=1;i++)box(line,butter,i*.46,.067,-.17,.35,.008,.013)
  batch(line)
  const stand=group(root,0,.998,.457)
  rail(stand,'#6b3534',0,.01,0,.781,.127,.284,.017)
  batch(stand)
  const request=group(root,0,.962,.368)
  request.rotation.x=-1.08
  rail(request,'#cadfdf',0,0,0,.81,.017,.194,.02).rotation.x=PI/2
  const refLabel=placard(request,.77,.161)
  refLabel.position.z=.02
  const slip=group(root,0,.956,.369)
  const sheet=decal((ctx,w,h)=>{
    ctx.fillStyle='#fff7df';ctx.fillRect(0,0,w,h)
    ctx.fillStyle='#a5312c';ctx.fillRect(0,0,270,h)
    words(ctx,'21번',136,93,103,'#fff9da',242)
    words(ctx,'쟁반에 주세요',625,93,102,'#402431',631)
    ctx.fillStyle='#d4aa7b'
    for(let i=292;i<w-16;i+=29)ctx.fillRect(i,158,17,4)
  },982,188)
  rail(slip,'#6d4541',0,0,0,.984,.213,.027,.018)
  plane(slip,sheet,0,0,.025,.956,.182)
  for(const x of [-.392,.392])box(slip,'#556673',x,.097,.026,.093,.029,.016)
  slip.rotation.x=-1.045
  batch(slip)
  const workProps=[board.board,grill.top,loose,tray,line,stand,tracker,request,slip,bulk.pickup,bulk.slip]
  const shake=hit=>hit&&!hit.ok?sin(hit.p*26)*(1-hit.p)*.022:0
  let old=null,receiving=-1,handTime=0
  return function paint(f){
    const active=f.mode==='work'
    root.visible=active
    if(!active)return []
    room.lobby.visible=false;room.dining.visible=false
    room.shop.visible=true;room.counter.visible=true
    const {step,card,camera,aspect,hit,actions}=f
    const t=f.reduced?0:f.t
    cooking.visible=step.scene==='stack'
    handover.visible=false
    grip.park()
    landing.visible=false
    for(const q of workProps)q.visible=false
    for(const slot of options)slot.root.visible=false
    const which=step.scene
    rain.arrange(f)
    bottles.visible=which==='cups'
    const scale=which==='seat'?2.743:1
    const floor=which==='seat'?-.949:0
    root.scale.setScalar(scale)
    root.position.y=scale*floor
    const isNew=old!==step
    old=step
    desk(f)
    const controls=tool(f)
    if(controls)return controls
    const shakeX=f.reduced?0:shake(hit)
    const amount=hit?.ok?ease(hit.p):0
    const stack=which==='stack',people=which==='people'||which==='reply',seat=which==='seat',pos=which==='pos',queue=which==='queue'
    const sourceData=step.source
    const grouped=people&&sourceData?.sets>1
    const ordering=pos&&card.id==='ticket'
    const num=actions.length
    const spread=people?.834:seat?.554:num===2?.537:.439
    const stepZ=stack?-.268:people?-.79:seat?-.127:pos?-.055:sourceData?-.169:queue?-.084:-.027
    const stepY=stack?.947:seat?.949:pos?1.08:queue?.982:people?0:.919
    const pins=[]
    if(step.checkSlip){
      slip.visible=true
      slip.position.z=aspect<.857?.508:aspect<1?.469:.378
      slip.position.y=aspect<.857?1.016:.956
    }else if(step.request||which==='gear'){
      request.visible=true
      refLabel.userData.show(which==='gear'?'조립 직전 · 손 씻고 건조':'주문 · '+step.request,'#fff1cb','#3f2430')
    }
    if(which==='reply'){
      tracker.visible=true
      memo.userData.show(step.memo||'받았어요!',teal)
    }
    if(stack){
      grill.top.visible=true
      if(isNew)grill.load(step)
    }else if(queue)line.visible=true
    else if(seat){
      room.shop.visible=false;room.lobby.visible=true;room.door.rotation.y=0
      stand.visible=!!sourceData
    }
    else if(pos){
      if(ordering){
        const guest=f.shift===0?'neighbor':f.shift===1?'guest':'regular'
        const x=aspect>=2.1?-1.218:aspect>1.44?-.91:0
        const visitor=person(actors,guest,x,-.949,x?.257:0,t,{
          gaze:-.077,pitch:-.218,smile:.617,talk:hit?.ok?.145:.77,nod:hit?.ok?.62:.06,
          left:[-.204,1.14+.023*sin(t*1.74),.265],right:[.204,1.17+.07*sin(t*2.71),.283]
        })
        visitor.position.y=aspect>1.44?.041:.116
      }
      board.board.visible=true
      board.render(card,step,f.index)
    }
    const leap=stack&&hit?.ok?(f.reduced?1:ease(hit.p,0,hit.cardEnd?.36:.84)):0
    const impact=stack&&hit?.ok&&!f.reduced?sin(PI*ease(hit.p,hit.cardEnd?.36:.84,hit.cardEnd?.63:1)):0
    const stackHeight=stack?grill.land(impact,step.built.length||leap>.74,f.drag):0
    const focusBurger=stack&&hit?.cardEnd&&hit.p>.38
    if(stack)grill.order(f,focusBurger&&!f.reduced)
    const selected=actions.findIndex(a=>a.id===hit?.id)
    if(pos)board.tap(f,selected<0?actions.findIndex(a=>a.id===f.held||a.id===f.hover):selected,spread)
    const over=people&&f.dragSource?actions.findIndex(a=>a.id===f.hover):-1
    if(over!==receiving||isNew){receiving=over;handTime=0}
    if(over!==-1)handTime+=f.dt||0
    const offer=over<0?0:f.reduced?1:ease(handTime,0,.112)
    const give=grouped?holds.paper:holds[sourceData?.art]||holds.paper
    const reach=people&&hit?.ok?ease(hit.p,0,hit.cardEnd?.55:1):0
    let facing=0,faceOver=0
    for(let i=0;i<num;i++){
      const s=options[i],a=actions[i],chosen=selected===i,captured=!!f.held&&f.held===a.id
      const p=chosen?amount:0
      const x=(i-(num-1)/2)*spread
      const hover=!f.reduced&&f.hover===a.id&&!hit
      const height=!stack&&!people&&chosen&&hit?.ok?.021*sin(PI*amount):0
      s.root.visible=true;s.root.position.set(x+(chosen?shakeX:0),stepY+height,stepZ)
      s.plinth.visible=!pos&&!seat&&!queue&&!people
      s.key.visible=pos
      if(pos){
        const code=a.art==='ticket'&&a.label.match(/^(?:B-)?[0-9:]+/)?.[0]
        s.digits.visible=!!code&&!step.amounts
        if(s.digits.visible)s.digits.userData.show(code,'#d9efe6','#205668')
        s.key.position.y=-.011*sin(p*PI)
      }
      s.paper.visible=queue
      if(queue){
        const tall=aspect<1&&num===3
        s.paper.scale.set(tall?1.082:1,tall?1.332:1,tall?1.12:1)
      }
      s.seat.visible=seat
      s.sign.visible=seat&&a.art==='reserved'
      s.bag.visible=seat&&a.art==='occupied'
      s.item.visible=!seat&&!queue&&!people
      s.contact.visible=!people&&!seat
      s.loaded.visible=!!step.packed?.length&&!a.bad
      if(isNew){
        s.loaded.clear()
        if(s.item.visible)s.show(stack&&a.art==='cheese'?'cheeseSlice':which==='cups'&&a.art in liquid?a.art+'-empty':pos&&a.label==='배달'?'courierBag':a.art)
        if(s.loaded.visible){
          let n=0
          for(const item of step.packed){
            const k=n++
            if(a.art==='tray')food(s.loaded,item,[-.066,.043,.097][k],.076,[-.003,-.031,.048][k],.642)
            else food(s.loaded,item,[-.051,.041,.079][k],.147+.046*k,-.019,.649)
          }
        }
      }
      const beverage=which==='cups'&&a.art in liquid
      s.flavor(beverage?a.art:'')
      s.label.visible=!beverage&&!queue&&!focusBurger&&!(people&&(which==='reply'||reach>.16))
      const receivingItem=over===i?offer:0
      const cheese=stack&&a.art==='cheese'
      const labelZ=people?.429+.14*receivingItem:seat?.207:stack?.183:.176
      const labelY=people?1.157-.207*receivingItem:seat?.218:pos?.068:stack?.043:.052
      s.label.position.set(0,labelY,labelZ)
      s.label.rotation.x=people?-.183:-.632
      const duty=people&&roleNames[a.label]
      s.label.scale.set(duty?.561:stack?.382:.356,stack?.118:pos?.118:.107,1)
      if(queue)s.ticket.show(a.label,step.ticketKind)
      else if(s.label.visible)s.label.userData.show(duty?duty+' · '+a.label:a.claim||a.label,p?teal:chosen&&!hit.ok?cherry:pos?'#11283c':dark,milk)
      const settle=f.reduced?1:ease(f.age,i*.021,.18+i*.021)
      const tall=a.art==='bag'||a.art in liquid||a.art==='fries'
      const scale=compact(a.art)*(pos?(tall?.414:ordering?.578:.66):cheese?1.031:stack?1.168:1)*(1-.073*(1-settle))
      const y=pos?.072:.052
      const inPin={x,y:stepY+(pos?.226:stack?.204:which==='gear'?.243:.195),z:stepZ-(stack?.104:.057)}
      const center=[x,stepY+.105,stepZ+.022]
      if(people){
        const id=which==='reply'?workers[step.from]:a.art==='guest'&&card.id!=='last'?'neighbor':a.art
        const courier=id==='courier',reply=which==='reply'
        if(courier)display.userData.show(a.claim||a.label,dark)
        const turn=i===0?1:-1
        const yaw=reply?-.142:turn*(courier?.094:.16)+(id==='minjae'?.022:0)
        if(!a.bad)facing=yaw
        if(over===i)faceOver=yaw
        const take=chosen?hit?.ok&&hit.dragSource?1:ease(reach,.02,.96):receivingItem*.85
        const look=hover?.125:0
        const glance=chosen&&hit&&!hit.ok&&!f.reduced?-.165*sin(hit.p*PI*2):0
        const watch=reply?.017:take?.26*sin(take*PI):.111+.06*sin(t*1.64+i)
        const nod=take*(hit?.cardEnd?.66:.34)
        const wrong=chosen&&hit&&!hit.ok
        const thanks=ease(take,.72,1)
        const eyeX=reply||wrong?0:turn*mix(.6,-.2,thanks)
        const eyeY=reply||wrong?.1:mix(-.5,.12,thanks)
        const lift=reply?.95:!courier&&id==='seoyun'?.32*(1-take):0
        const hand=(side)=>{
          if(side<0&&courier)return [-.23,1.199+.018*sin(t*1.7)-take*.064,.364]
          if(side<0&&lift>.01)return [mix(-.327,-give.wide,take),mix(1.12+.31*lift,give.y+give.dy,take),mix(.214,give.z,take)]
          const free=side<0&&give===holds.bag
          const hold=free?0:take
          const startY=side>0&&id==='jinwoo'?1.193:1.014+.017*sin(2.2*t+side+i)
          return [mix(side*(side<0?.213:.18),give.wide*side,hold),
            mix(startY+look*.28,give.y+give.dy,hold),
            mix(.303+.055*side+look+(id==='minjae'?.036:0),give.z,hold)]
        }
        person(actors,id,x,stepZ,yaw,t,{
          nod,pitch:watch,yaw:glance+(reply?.196:turn*(.021+.11*(1-take))),
          gaze:eyeX+.05*sin(t*.9+i),gazeY:eyeY,surprise:wrong?.6:0,
          smile:chosen&&hit&&!hit.ok?.23:.57+take*.43+look,talk:reply?.83:take*.54,
          left:hand(-1),right:hand(1),wave:lift
        })
        inPin.y=1.263;inPin.z=stepZ+.36
        if(grouped&&f.height<305)inPin.x+=i===0?-.255:.255
        center[1]=1.436;center[2]=stepZ+.15
      }else if(seat){
        inPin.y=stepY+.364;inPin.z=stepZ-.075;center[1]=stepY+.231
      }else if(queue){
        s.paper.rotation.y=-.035*x
        s.paper.position.y=.034*sin(PI*p)+(hover?.012:0)
        s.paper.position.z=.025*p
        inPin.y=stepY+.051;inPin.z=stepZ+.149
        center[1]=stepY+.169
      }else{
        const y0=(captured?-.008:hover?.014:0)+.02*(1-settle)
        const toward=chosen?leap:0,arc=4*toward*(1-toward)
        const moved=stack&&(chosen?hit.drop:captured&&f.drag)
        const slide=(!stack&&!sourceData&&chosen)?.027*sin(p*PI):0
        if(moved&&(!chosen||hit.ok)){
          s.item.position.set(moved.x*(1-toward)-x,boardY+stackHeight-stepY+.126*(1-toward),mix(moved.z,buildZ,toward)-stepZ)
        }else{
          s.item.position.set(-x*toward,mix(y+y0,stackHeight+boardY-stepY,toward)+.168*arc+slide,(buildZ-stepZ)*toward)
        }
        if(cheese&&!moved)s.item.position.z-=.026*(1-toward)
        s.item.rotation.set(.126*arc,(-.047+slide*3)*(1-toward),-.378*x*arc)
        const k=mix(moved&&(!chosen||hit.ok)?1.73:scale,foodScale,toward)
        s.item.scale.set(k,k*(1-(chosen?.112*impact:0)),k)
        if((moved&&!chosen)||(stack&&chosen&&hit.ok&&toward<.93&&!f.reduced)){
          const pos={x:s.root.position.x+s.item.position.x,y:stepY+s.item.position.y-.908,z:stepZ+s.item.position.z}
          const air=1-toward,width=k*.26*(1+.3*air)
          landing.visible=true
          landing.position.x=pos.x;landing.position.z=pos.z
          landing.scale.set(width,width,1)
          landing.material.opacity=.92-.38*air
          grip.pick(f.role,pos,a.art,x<-.01?-1:1,k,ease(toward,.22,.94))
        }
        if(a.art==='bag'){inPin.y=stepY+.294;center[1]=stepY+.184}
        if(pos&&a.art==='ticket')s.item.visible=false
      }
      const placement=stack&&i===0?{x:0,y:boardY+stackHeight*.54,z:buildZ,dx:.386,dz:.314}:null
      pins.push({id:a.id,...inPin,radius:people||seat?.186:.176,center,placement})
    }
    if(sourceData&&!pos){
      loose.visible=true;tray.visible=!grouped
      trayContact.visible=!seat
      const obj=sourceData.art
      if(isNew){
        source.clear()
        if(grouped){
          bulk.update(sourceData.sets,card.num,card.flavor)
          source.add(bulk.slip)
        }else if(obj==='tray'&&people)setMeal(source,0,0,0,1,card.id==='last'?'last':card.meal,card.flavor)
        else food(source,obj)
        note.userData.show(sourceData.label,teal)
      }
      if(grouped)bulk.pickup.visible=bulk.slip.visible=true
      const meal=people&&obj==='tray'&&!grouped
      const initX=grouped?0:meal?-.157:-.098,initY=grouped?.998:seat?1.114:.947,initZ=grouped?.431:people?.155:seat?.476:queue&&aspect<.857?.558:.346
      tray.position.z=initZ-.017;tray.position.y=initY-.023
      const hold=f.held===sourceData.id
      const slide=hit?.ok&&hit.dragSource?1:people?reach:hit?.ok?amount:0
      const focus=actions.findIndex(a=>!a.bad)
      const x1=(focus-(num-1)/2)*spread+(people?give.z*sin(facing):0)
      const target=actions[focus].art
      const endY=people?give.y:seat?stepY+.206:queue?stepY+.163:stepY+(target==='bag'?.192:target==='box'?.175:.087)
      const endZ=people?stepZ+give.z*cos(facing):stepZ+(queue?.013:0)
      const x=mix(initX,x1,slide)+(hold?.027:0),z=mix(initZ,endZ,slide)
      const y=mix(initY,endY,slide)+sin(PI*slide)*.152+(hold?.042:0)
      source.position.set(x,y,z)
      source.rotation.set(grouped?mix(-.838,-.126,slide):(people&&give===holds.paper?.962:queue?.87:0)*slide,mix(grouped?0:-.119,people?facing:0,slide),0)
      source.scale.setScalar(grouped?mix(1,.424,slide):mix(obj==='tray'?.795:obj==='bag'?.711:obj==='ticket'?1.24:1.092,people?give.size:.71,slide))
      note.visible=!grouped&&!f.dragSource&&slide<.53
      note.position.set(meal?.208:.171,initY+.026,initZ+.039)
      note.rotation.x=-.721
      pins.push({id:sourceData.id,x:grouped?(f.height<305?-.559:-.338):initX-.136,y:initY+(grouped?.015:.102),z:initZ+(grouped?.012:.047),center:[initX,initY+.037,initZ],radius:.134})
    }
    if(people){
      const reply=which==='reply'
      const zoom=hit?.cardEnd&&!f.reduced?ease(hit.p,.14,.88):0
      const pan=zoom*(selected-(num-1)/2)*spread
      if(grouped)view(camera,aspect,[.009,2.326,1.926],[0,1.206,-.074],38.8,1.523)
      else view(camera,aspect,[pan*.37,1.645-.102*zoom,1.961-.232*zoom],[pan*.84,1.265+.095*zoom,-.299],
        (reply?26.4:31.5)-3.4*zoom,(reply?1.036:1.575)-.293*zoom)
    }else if(seat){
      view(camera,aspect,[.016*scale,(2.312+floor)*scale,1.687*scale],[0,(1.024+floor)*scale,-.071*scale],28.5,1.935*scale)
      for(const pin of pins){
        pin.x*=scale;pin.y=(pin.y+floor)*scale;pin.z*=scale
        pin.center[0]*=scale;pin.center[1]=(pin.center[1]+floor)*scale;pin.center[2]*=scale
      }
    }else if(stack){
      const finish=hit?.cardEnd&&!f.reduced?ease(hit.p,.18,.82):0
      const roomForNote=step.omit&&aspect>.8&&aspect<1.9?(1-finish):0
      view(camera,aspect,[.028+.26*finish,2.275-.66*finish,1.588-.18*finish],
        [0,1.127-.013*finish,.036+(buildZ-.036)*finish],32.2-9*finish+5*roomForNote,1.338-.546*finish,-.067*roomForNote)
    }else{
      const cameraHeight=pos?2.419:2.07
      const focus=pos?1.235:step.request||which==='gear'?1.046:queue&&!sourceData?1.136:1.024
      const spreadWidth=pos?1.564:num===3?1.475:queue?1.089:1.214
      const field=step.request||which==='gear'?31.1:queue&&!sourceData?23.2:pos?30.2:sourceData?28.8:25.5
      if(ordering)view(camera,aspect,[.018,2.061,1.702],[aspect>=2.1?-.232:aspect>1.44?-.158:0,1.258,-.187],38.2,1.615)
      else view(camera,aspect,[.012,cameraHeight,1.378],[0,focus,pos?-.05:.015],field,spreadWidth)
    }
    if(pos&&sourceData)pins.push(board.slideBill(f,spread))
    else if(sourceData){
      if(people&&hit?.ok&&hit.dragSource){
        // 이미 올바른 상대의 손에 댄 물건이 손가락의 원래 높이로 튀지 않게 한다.
        source.position.y+=f.reduced?0:.012*sin(PI*ease(hit.p,0,.47))
      }else if(dragTo(f,source,people?.078:.115)&&offer){
        const focusX=(over-(num-1)/2)*spread+give.z*sin(faceOver)
        source.position.x=mix(source.position.x,focusX,offer*.925)
        source.position.y=mix(source.position.y,give.y+.02,offer)
        source.position.z=mix(source.position.z,stepZ+give.z*cos(faceOver)+.062,offer)
        source.rotation.y=mix(source.rotation.y,faceOver,offer)
        if(grouped){source.rotation.x=mix(-.838,-.126,offer);source.scale.setScalar(mix(1,.424,offer))}
        else if(give===holds.paper)source.rotation.x=.895*offer
      }
    }
    if(which==='cups'&&actions[selected]?.art in liquid&&hit?.ok&&!f.reduced&&selected>=0){
      const pick=options[selected]
      const handX=pick.root.position.x,side=handX>0?1:-1,k=ease(hit.p,.03,.75)
      const raise=ease(hit.p,.55,1)
      pick.item.position.y+=.06*raise
      const grip=[handX+side*(.193-.092*k),.184+.06*raise,.028+.29*(1-k),.59,.154,.055,.274,.16+.56*k]
      handover.visible=true
      giveMeal(f.role,side<0?grip:[],side>0?grip:[])
    }
    // 쟁반의 가까운 모서리를 받쳐 주고, 두 손이 닿는 순간부터 천천히 뺀다.
    if(people&&!grouped&&sourceData?.art==='tray'&&!f.reduced&&(f.dragSource||hit?.ok&&reach<.965)){
      const release=f.dragSource?0:ease(reach,.66,.965)
      const w=.176*source.scale.x,near=.125*source.scale.x
      const turn=source.rotation.y,y=source.position.y-.916-.064*release
      handover.visible=true
      const hand=side=>[
        source.position.x+side*w*cos(turn)+near*sin(turn),
        y,source.position.z-side*w*sin(turn)+near*cos(turn)+.373*release,
        .313,.18,-.57,.045,.39
      ]
      giveMeal(f.role,hand(-1),hand(1))
    }
    return pins
  }
}

