import * as T from './vendor/three.module.js'
import {at,group,box,mat,plane,decal,words,star} from './kit.js'
import {batch} from './batch.js'
import {rail,rod,orb,food,glows,red,milk,teal,butter,bunMark,logo,writing,printedClock} from './stage10-food.js'

const {sin,cos,PI}=Math
const cherry='#a12931', mocha='#4e2633',bronze='#d3884a'
const cream=mat('#ffe8c0',false),lit=mat('#ffdc83',false)
function repeat(m,w,h){
  m.map.wrapS=m.map.wrapT=T.RepeatWrapping
  m.map.repeat.set(w,h)
  return new T.MeshStandardMaterial({map:m.map,roughness:.71})
}
function checker(base,alt){
  return decal((g,w,h)=>{
    g.fillStyle=base;g.fillRect(0,0,w,h)
    g.fillStyle=alt;g.fillRect(0,0,w/2,h/2);g.fillRect(w/2,h/2,w/2,h/2)
  },96,96)
}
function oak(){
  const ink=decal((g,w,h)=>{
    const background=g.createLinearGradient(0,0,0,h)
    background.addColorStop(0,'#f1b174');background.addColorStop(.64,'#f4c88e');background.addColorStop(1,'#de955d')
    g.fillStyle=background;g.fillRect(0,0,w,h)
    for(let i=-5;i<90;i++){
      g.strokeStyle=i%6===0?'#7a391711':'#914c1407'
      g.lineWidth=.5+i%4
      g.beginPath()
      for(let j=0;j<=60;j++){
        const x=w*j/60
        const y=i*3.25+2*sin(.016*x+i*.38)+5*cos(.024*x+i*.5)
        if(!j)g.moveTo(x,y);else g.lineTo(x,y)
      }
      g.stroke()
    }
    g.fillStyle='#8138162e'
    for(let i=0;i<4;i++)g.fillRect(0,h*i/4,w,1.5)
  },1024,256)
  return repeat(ink,3,1)
}
function signboard(g,x,y,z,theme){
  const wall=group(g,x,y,z)
  const bg=theme===0?'#bf3639':theme===1?'#ffa645':'#218e86'
  box(wall,mocha,0,0,-.03,1.58,.86,.06)
  const poster=decal((ctx,W,H)=>{
    const round=(x,y,w,h,r,c)=>{
      ctx.fillStyle=c;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill()
    }
    ctx.fillStyle=bg;ctx.fillRect(0,0,W,H)
    for(let i=0;i<=12;i++){
      ctx.fillStyle='#ffffff0a'
      ctx.beginPath();ctx.moveTo(500,220)
      for(const a of [i*.52,i*.52+.24])ctx.lineTo(500+730*cos(a),220+730*sin(a))
      ctx.fill()
    }
    ctx.save();ctx.translate(W*.7,H*.5);ctx.rotate(-.19)
    if(theme===2){
      round(-100,-107,92,203,25,'#f7904e');round(-108,-113,108,19,11,milk)
      round(-54,-170,11,62,4,milk)
      round(8,-57,98,190,28,red);round(0,-63,114,18,7,milk)
      round(54,-108,13,51,4,milk)
      bunMark(ctx,-54,-14,42,milk);bunMark(ctx,53,39,42,milk)
    }else{
      round(-130,74,260,48,25,'#ffdb70');round(-139,42,278,47,30,'#6e3032')
      round(-142,14,284,40,20,'#a0ce41');round(-130,9,260,24,12,'#ee452a')
      round(-135,-21,270,39,18,'#753334')
      round(-138,-38,276,19,10,'#ffcd39')
      if(theme===1)round(-135,-55,270,25,11,'#703039')
      ctx.fillStyle=theme?'#f48a2c':'#ffb344';ctx.beginPath()
      ctx.ellipse(0,-38,137,80,0,PI,2*PI);ctx.fill()
      for(let i=0;i<12;i++)round(-86+(i%6)*32,-92+Math.floor(i/6)*21+sin(i*8)*7,12,5,4,milk)
    }
    ctx.restore()
    star(ctx,703,74,19,'#fff599');star(ctx,354,306,12,milk)
    ctx.textAlign='left'
    words(ctx,theme===2?'시원하게':theme?'두툼하게':'갓 만든',42,100,42,milk)
    words(ctx,['노을버거','치즈버거','음료 한 잔'][theme],39,178,77,milk,317)
    round(43,255,178,58,29,'#5b2539')
    words(ctx,['양상추','치즈 추가','세 가지 맛'][theme],68,284,34,milk,133)
    ctx.fillStyle=milk;ctx.fillRect(41,221,259,3)
  },768,408)
  plane(wall,poster,0,0,.005,1.51,.799)
  return wall
}
function pendant(g,x,y,z,r,tone){
  const p=group(g,x,y,z)
  rod(p,mocha,0,.84,0,.009,1.6)
  rod(p,bronze,0,r*.79,0,r*.18,r*.39)
  rod(p,tone,0,r*.43,0,r*.8,r*.59,r*.36,24)
  rod(p,tone,0,r*.07,0,r,r*.15,r*.84,24)
  rod(p,lit,0,-r*.03,0,r*.95,r*.083,r*.95,24)
  orb(p,cream,0,-r*.045,0,r*.29,r*.34,r*.29)
  glows(p,'#ffe6a5',0,-.043,.1,r*3.6)
}
function skyline(g){
  const sky=decal((ctx,W,H)=>{
    const fade=ctx.createLinearGradient(0,0,0,H)
    fade.addColorStop(0,'#243a77');fade.addColorStop(.39,'#8f6aad')
    fade.addColorStop(.68,'#ff9475');fade.addColorStop(.76,'#ffd489');fade.addColorStop(1,'#5f3964')
    ctx.fillStyle=fade;ctx.fillRect(0,0,W,H)
    ctx.fillStyle='#ffefac';ctx.beginPath();ctx.arc(544,732,83,0,PI*2);ctx.fill()
    for(let j=0;j<2;j++)for(let i=0;i<44;i++){
      const h=64+152*(.5+.5*cos(i*7.4+j))*((j+1)*.29+.41)
      const x=i*48-j*16,y=987-h+j*36
      ctx.fillStyle=j?'#494073':'#866499';ctx.fillRect(x,y,58,h+56)
      for(let n=0;n<12;n++){
        ctx.fillStyle=(n+i)%3===0?'#bfa4b5':'#ffce8a'
        ctx.fillRect(x+6+(n%3)*13,y+13+Math.floor(n/3)*16,6,8)
      }
    }
    for(let i=0;i<42;i++)star(ctx,i*47,490+112*sin(i*3.34),3+i%4,'#fffacd')
  },2048,1024)
  plane(g,sky,0,6,-12,39,18)
  for(let j=0;j<2;j++){
    const s=j===0?-1:1
    const b=group(g,3.5*s,.05,-6.22)
    b.rotation.y=-s*.26
    box(b,'#a05b59',0,1,0,4.6,2,.4)
    box(b,mat('#d6845c',false),0,1,.214,4.1,1.72,.04)
    for(let k=0;k<3;k++){
      const y=.437+k*.35
      box(b,'#5b3440',0,y,.264,4.16,.05,.04)
      for(let q=0;q<14;q++){
        box(b,[teal,'#ffcc65',red,milk][(q+2*k)%4],-1.88+.27*q,y+.113,.264,.152,.16+.06*cos(4*k+q),.045)
      }
    }
    for(let j=0;j<4;j++)box(b,cream,-1.56+j*.96,1.524,.251,.669,.049,.06)
    for(let x=-2;x<=2;x+=.66)box(b,'#6e434f',x,1,.312,.042,1.83,.062)
    box(b,j?teal:'#305371',0,2.17,.15,4.8,.58,.58)
    writing(b,j?'별빛 여름 축제':'우리동네 마트',0,2.16,.448,2.77,.49)
    for(let i=-5;i<6;i++){
      const val=j?'#8054a5':teal
      box(b,i%2?val:milk,i*.4,1.72,.32,.404,.077,.58).rotation.x=.37
    }
    for(let i=-3;i<4;i++)orb(b,lit,i*.6,2.499,.45,.041)
  }
  for(let i=-15;i<=15;i++){
    const x=i*.47,y=2.7+.44*sin(x*.72)
    orb(g,i%3===0?mat('#ffaf72',false):cream,x,y,-4.33,.05,.057,.05)
    const next=2.7+.44*sin((x+.47)*.72)
    box(g,mocha,x+.235,(y+next)/2+.084,-4.34,.502,.011,.009).rotation.z=Math.atan((next-y)/.47)
    if(i%3===0)glows(g,'#ffd285',x,y,-4.24,.4)
  }
  for(let i=-7;i<=7;i++){
    const x=i*1.48
    if(Math.abs(x)<5.8)continue
    rod(g,'#593d4e',x,.68,-5.13,.065,1.36)
    orb(g,'#315568',x,1.6,-5.13,.83,.99,.66)
    orb(g,'#366970',x-.41,1.72,-5.31,.64,.72,.68)
  }
  box(g,'#ca7e5c',0,-.1,-4,40,.17,16)
}
function chairs(g,x,z,rot){
  const seat=group(g,x,0,z)
  seat.rotation.y=rot
  rail(seat,mocha,0,.424,0,.47,.075,.447,.054)
  rail(seat,'#d34a41',0,.49,0,.479,.078,.45,.052)
  rod(seat,'#745145',0,.214,0,.054,.414)
  rod(seat,'#523336',0,.013,0,.178,.025)
  const back=group(seat,0,.678,-.209)
  back.rotation.x=-.12
  rail(back,red,0,.04,0,.451,.085,.338,.069).rotation.x=PI/2
  for(const side of [-1,1])rod(seat,'#a46237',side*.154,.57,-.187,.018,.28)
  return seat
}

export function diner(scene){
  scene.background=new T.Color('#845367')
  scene.fog=new T.Fog('#f69373',9,27)
  const key=at(scene,new T.DirectionalLight('#fff2dc',1.95),-3.5,6,4.6)
  key.castShadow=true
  Object.assign(key.shadow.camera,{left:-3.25,right:3.25,top:3,bottom:-3,near:.2,far:17})
  key.shadow.mapSize.set(1024,1024)
  key.shadow.bias=-.0004;key.shadow.normalBias=.003
  // 빛과 표적을 함께 옮겨 방향은 유지하고 그림자 해상도만 작업 영역에 모은다.
  scene.add(key.target)
  const sunOffset=key.position.clone()
  const shadowViews={
    wide:{at:[0,0,0],w:3.25,h:3,near:.2,far:17,bias:-.0004,normal:.003},
    bench:{at:[0,1,.1],w:1.15,h:1.15,near:5.6,far:11.2,bias:-.00045,normal:.0025},
    people:{at:[0,1.3,-.35],w:1.25,h:1.25,near:5.6,far:11.2,bias:-.00045,normal:.0025}
  }
  let shadowView='wide'
  function focusShadow(name){
    if(name===shadowView)return
    shadowView=name
    const s=shadowViews[name],c=key.shadow.camera
    key.target.position.fromArray(s.at)
    key.position.copy(key.target.position).add(sunOffset)
    c.left=-s.w;c.right=s.w;c.top=s.h;c.bottom=-s.h
    c.near=s.near;c.far=s.far
    c.updateProjectionMatrix()
    key.shadow.bias=s.bias;key.shadow.normalBias=s.normal
  }
  scene.add(new T.HemisphereLight('#fffce9','#d3a3b8',1.51))
  at(scene,new T.DirectionalLight('#ffc48b',2.47),1,2.9,-5)
  at(scene,new T.DirectionalLight('#c6e5ff',.52),3,2,2)
  const world=group(scene)
  world.name='노을버거 · 축제 건너편'
  skyline(world)
  const oakFloor=repeat(checker('#ead5b4','#b1795d'),14,12)
  const floor=plane(scene,oakFloor,0,0,.08,13,11)
  floor.rotation.x=-PI/2;floor.receiveShadow=true
  box(world,'#bbb2a4',0,4.45,.5,15,.18,11)
  box(world,'#c96450',0,1.822,5.12,13,4.76,.13)
  box(world,'#6f3439',0,.61,5.02,13,1.21,.128)
  for(let i=0;i<8;i++){
    const x=-4.17+i*1.16
    box(world,'#73323a',x,1.797,5.002,.839,1.098,.064)
    box(world,i%2?teal:butter,x,1.797,4.95,.754,1.002,.053)
    logo(world,x,1.79,4.903,.473,i%2?milk:red).rotation.y=PI
  }
  for(const s of [-1,1]){
    box(world,'#883d37',s*5.9,2,.06,.26,4.68,10)
    box(world,'#eabe88',s*5.81,2,.06,.1,3,10)
    box(world,'#672c32',s*5.64,.79,0,.56,1.58,10)
    for(let i=0;i<8;i++)pendant(world,s*4.8,2.55+sin(i+3)*.14,-3.51+i,.18,i%2===0?red:teal)
    // 유리창 옆 두 명씩 앉은 둥근 모서리 부스와 작은 간접 조명.
    box(world,bronze,s*5.34,1.58,0,.048,.075,10)
    box(world,lit,s*5.31,1.56,0,.023,.016,10)
    for(let j=-2;j<=3;j++){
      const z=.14+j*1.31,x=s*4.9
      rail(world,'#612d31',x,.234,z-.42,.996,.387,.406,.073)
      rail(world,red,x,.476,z-.42,1.007,.141,.436,.075)
      const roll=rail(world,cherry,x,.763,z-.639,1.02,.119,.712,.092)
      roll.rotation.x=PI/2
      for(let i=-2;i<=2;i++){
        box(world,'#cd4644',x+.183*i,.782,z-.572,.015,.505,.017)
      }
      rail(world,'#914534',x,.731,z+.133,1.092,.055,.666,.083)
      rail(world,'#f2d392',x,.769,z+.133,1.11,.04,.69,.092)
      rod(world,'#553443',x,.359,z+.133,.049,.722)
      box(world,teal,x,.865,z+.146,.153,.142,.111)
      box(world,milk,x,.945,z+.146,.125,.029,.043)
      const poster=group(world,s*5.657,2.037,z-.116)
      poster.rotation.y=-s*PI/2
      box(poster,mocha,0,0,0,.695,.823,.067)
      box(poster,j%2===0?'#398d87':'#cc4a42',0,0,.044,.626,.749,.035)
      logo(poster,0,.056,.067,.433,butter)
      box(poster,milk,0,-.233,.071,.341,.018,.02)
    }
  }
  const shop=group(scene)
  const counter=group(shop)
  const wood=oak()
  rail(counter,'#5f3542',0,.830,.12,7,.144,1.527,.055)
  box(counter,wood,0,.891,.12,6.99,.026,1.52)
  box(counter,teal,0,.417,.121,6.91,.79,1.34)
  for(let j=-24;j<=24;j++)box(counter,'#208177',j*.139,.39,.803,.08,.75,.05)
  box(counter,bronze,0,.767,.849,6.92,.042,.032)
  box(counter,lit,0,.792,.851,6.92,.01,.034)
  const back=group(shop)
  const tile=repeat(checker('#fcf0cc','#ebd0aa'),17,3)
  plane(back,tile,0,1.92,-3.12,12,1.056)
  box(back,'#bc6e56',0,1.05,-3.36,12,2.11,.35)
  box(back,'#90293c',0,3.55,-3.36,12,2.91,.38)
  box(back,lit,0,2.02,-3.11,12,.026,.039)
  box(back,'#ffd892',0,2.08,-3.12,12,.058,.073)
  rail(back,'#d3a987',0,1.05,-2.76,11.5,.12,.88)
  // 조리대 아래에는 깊이가 다른 식기 서랍과 여닫이문이 맞닿는다.
  box(back,'#18474a',0,.51,-2.76,11.13,.946,.791)
  box(back,'#6d5649',0,.958,-2.345,11.18,.062,.051)
  box(back,'#ffd6a0',0,.991,-2.314,11.38,.013,.027)
  for(let i=-3;i<=3;i++){
    const x=1.59*i
    box(back,'#23635d',x,.528,-2.369,1.58,.823,.082)
    for(const side of [-1,1]){
      const u=x+side*.395
      box(back,teal,u,.414,-2.322,.767,.563,.048)
      box(back,'#419082',u,.679,-2.295,.755,.013,.012)
      box(back,'#184f4b',u,.123,-2.323,.749,.022,.033)
      box(back,i%2?'#297970':'#28766e',u,.819,-2.322,.767,.207,.049)
      box(back,'#469589',u,.906,-2.295,.751,.013,.012)
      for(const y of [.82,.594]){
        const v=y>.7?u:u-side*.192
        box(back,'#225952',v,y-.027,-2.292,.264,.044,.014)
        for(const sign of [-1,1])box(back,'#bbc7bd',v+.101*sign,y,-2.268,.024,.034,.059)
        box(back,'#a8bfbb',v,y,-2.235,.258,.036,.027)
        box(back,'#f8ebca',v,y+.014,-2.219,.254,.01,.007)
      }
    }
  }
  for(let i=0;i<3;i++)signboard(back,(i-1)*1.7,2.63,-3.055,i)
  for(const s of [-1,1]){
    const x=s*2.01
    for(let i=-2;i<=2;i++){
      const c=i%2?red:butter
      rod(back,c,x+.204*i,1.245,-2.497,.064,.271,.062)
      rod(back,milk,x+.204*i,1.409,-2.497,.049,.075,.014)
    }
    box(back,mocha,x*1.6,1.78,-3.025,.25,.56,.18)
    for(let i=0;i<=2;i++)box(back,red,x*1.6,1.58+i*.174,-2.91,.144,.088,.07)
    pendant(back,s*2.542,2.79,-1.64,.256,s>0?teal:red)
    pendant(back,s*.93,3.124,-1.46,.198,s>0?red:teal)
    box(back,'#a33233',s*3.32,1.56,-2.28,.177,3.14,.21)
    for(let i=-2;i<=2;i++){
      const y=1.302+i*.136
      rail(back,'#f2bc75',s*2.32,y,-2.84,.44,.117,.28,.028)
      box(back,red,s*2.32,y,-2.689,.077,.12,.016)
    }
  }
  for(let j=-9;j<10;j++)orb(back,cream,j*.305,2.141,-2.96,.037)
  const rack=group(back,0,1.16,-2.8)
  // 배달 포장함, 접수한 상자, 여분 쟁반을 용도별로 나눠 놓는다.
  for(let i=-1;i<=1;i++){
    const x=i*.289
    box(rack,milk,x,0,.02,.27,.082,.443)
    food(rack,'box',x,.041,0,.8)
    box(rack,red,x,.077,.18,.169,.035,.037)
  }
  for(let i=0;i<5;i++)rail(rack,i%2?teal:milk,.819,.012+i*.041,.018,.571,.034,.366,.032)
  for(const x of [-1.06,-.735])food(rack,'bag',x,-.045,.052,.98)

  for(let j=-2;j<3;j++)rod(back,'#766374',j*.54,1.416,-2.78,.017,.512)
  rail(back,'#dcb18a',0,1.638,-2.806,2.773,.06,.57,.012)
  for(let i=0;i<7;i++)food(back,['cola','lime','juice'][i%3],(i-3)*.204,1.67,-2.71,1.05)
  for(let i=-1;i<=1;i++){
    const x=i*.317
    box(back,'#fdf0ca',x,1.488,-2.473,.214,.188,.028)
    box(back,cherry,x,1.541,-2.451,.16,.014,.018)
    for(let j=0;j<3;j++)box(back,mocha,x,1.488-j*.028,-2.449,.136-j*.02,.009,.014)
  }
  for(const s of [-1,1]){
    const x=s*1.8
    const tray=group(counter,x,.905,-.11)
    for(let i=0;i<4;i++)rail(tray,s>0?red:teal,0,.043*i,0,.42,.033,.33,.033)
    for(let i=-1;i<=1;i++)food(counter,s>0?'bag':'cola',x+s*.75+i*.32,.904,-.297,1.13)
  }
  const lobby=group(scene)
  const frame=group(lobby)
  for(let i=-4;i<5;i++){
    const x=i>0?.783+(i-1)*1.446:-.783+(i+1)*1.446
    if(i===0)continue
    box(frame,'#7c4140',x,1.571,-2.077,.079,3.18,.09)
    box(frame,'#f1b976',x,1.574,-2.018,.019,3.1,.01)
  }
  box(frame,'#602936',0,3.868,-2.081,12,1.655,.14)
  box(frame,'#bf592e',0,3.732,-1.967,12,.755,.065)
  box(frame,lit,0,3.387,-1.936,12,.03,.017)
  for(let i=-4;i<=4;i++)logo(frame,i*1.229,3.746,-1.908,.536,butter)
  for(let i=-13;i<14;i++){
    box(frame,i%2?red:milk,i*.443,2.95,-2.021,.445,.468,.112)
    rod(frame,i%2?red:milk,i*.443,2.704,-2.021,.216,.113,.216,18).rotation.x=PI/2
  }
  for(const s of [-1,1]){
    box(frame,'#8e4841',s*3.47,.286,-2.061,5.336,.57,.155)
    box(frame,bronze,s*3.47,.596,-2.061,5.336,.054,.185)
    pendant(frame,s*1.76,2.46,-1.46,.235,s>0?teal:red)
    pendant(frame,s*3.71,2.61,-1.46,.25,red)
  }
  const door=group(lobby,-.73,0,-2.04)
  const stat=group(door)
  for(let j=0;j<2;j++){
    box(stat,'#884032',j*1.465,1.333,0,.047,2.661,.057)
    box(stat,'#884032',.73,j*2.376+.145,0,1.495,.23,.067)
  }
  box(stat,'#ffcd7c',.731,1.08,0,1.47,.105,.055)
  rod(stat,'#d9a666',1.32,1.099,.064,.033,.45)
  const mark=group(stat,.73,1.81,0)
  writing(mark,'노을버거',0,-.244,0,.764,.193)
  logo(mark,0,.04,0,.471,milk)
  const dining=group(scene)
  const tables=group(dining)
  rail(tables,'#642437',0,.706,.132,4.75,.088,1.34,.106)
  box(tables,wood,0,.751,.132,4.639,.026,1.259)
  for(const x of [-1.88,-.72,.72,1.88])box(tables,mocha,x,.366,.17,.16,.723,.485)
  const seats=[]
  for(const side of [-1,1])for(let j=0;j<6;j++){
    const i=(side===-1?0:6)+j
    const x=(j-2.5)*.742, z=.125+side*1.007
    const yaw=side>0?PI:0
    const seat=chairs(i===8?dining:tables,x,z,yaw)
    const meal=group(tables,x,.766,.137+side*.327)
    meal.rotation.y=yaw
    if(i!==8){
      food(meal,'tray',0,0,0,.854)
      food(meal,'box',-.013,.024,-.017,.66)
      food(meal,i%3?'lime':'cola',.123,.024,.024,.77)
      food(meal,'fries',-.122,.025,.022,.68)
    }
    seats.push({x,z,yaw,seat})
  }
  printedClock(back,-2.923,2.634,-3.036,.619,.212)
  for(const [g,name] of [[world,'축제 거리'],[counter,'수령대'],[back,'조립대'],[frame,'버거점 입구'],[stat,'문'],[tables,'열두 자리']]){
    g.name=name
    g.traverse(o=>{if(o.isMesh)o.castShadow=false})
    batch(g)
  }
  return {world,shop,counter,lobby,dining,seats,door,wood,focusShadow}
}

