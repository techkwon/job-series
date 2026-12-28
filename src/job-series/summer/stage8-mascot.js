import * as T from './vendor/three.module.js'
import {sculpt} from './minjae.js'
import {at,group,mesh,decal,star,words} from './kit.js'
import {ovalShadow} from './stage8-paint.js'

const {sin,cos,PI}=Math
const ink='#183651',navy='#204a6d',orange='#f87337',gold='#ffbc40',cream='#fff1ca',jade='#078b7c'
const down=new T.Vector3(0,1,0),axis=new T.Vector3()
const smooth=T.MathUtils.smoothstep

// 둥글북은 가슴의 금색 밧줄이 북통을 감싸고, 윗면은 챙이 달린 북가죽과 이어진다.
function barrel(){
  return sculpt('둥글북 · 몸통과 얼굴',({shell,oval,sweep,grid})=>{
    const colors=[ink,navy,navy,cream,orange,orange,orange,orange,orange,orange,orange,orange,orange,orange,ink]
    shell(i=>colors[i],[
      [-.602,0,0],[-.596,.467,.406],[-.582,.501,.445],[-.544,.539,.481],
      [-.522,.552,.501],[-.485,.559,.506],[-.430,.564,.51],[-.312,.577,.523],[-.196,.585,.525],
      [.077,.594,.53],[.294,.592,.529],[.402,.579,.516],[.46,.557,.507],[.496,.51,.46],[.51,0,0]
    ],44)
    // 봉제선의 둥근 모서리를 유지하면서 배럴의 표면을 따라가는 크림색 얼굴.
    for(let j=0;j<2;j++){
      const facing=j?cream:'#ca542a'
      grid(36,20,(u,v)=>{
        const z=2*v-1
        const theta=(u*2-1)*(j?.985:1.018)*Math.pow(Math.max(0,1-Math.pow(z,4)),.25)
        return [new T.Vector3((.593+.016*j-.023*z*z)*sin(theta),.061+(j?.383:.398)*z,(.54+.015*j-.018*z*z)*cos(theta)+.011),facing]
      })
    }
    for(const s of [-1,1]){
      oval('#ff9276',s*.302,-.054,.488,.083,.046,.03,s*.10)
      for(let i=0;i<3;i++)oval('#ffe1b2',s*(.3+.016*i),-.051+.004*i,.518-.01*i,.004,.014,.005,s*-.49,7,5)
      oval('#e3764c',s*.365,-.056,.454,.006,.006,.005)
      oval('#fcb568',s*.26,-.10,.515,.009,.008,.005)
      oval('#fff2d4',s*.588,.268,.04,.027,.047,.045)
      sweep('#c9502a',[[s*.555,-.39,-.042],[s*.592,.104,-.043],[s*.554,.46,-.041]],.005)
      for(let i=0;i<8;i++)oval('#ffd890',s*.594,.14-i*.042,-.043,.004,.010,.007,0,6,4)
    }
    // 금색 로프를 통 표면에 밀착시켜 돌아가도 끊기지 않게 한다.
    for(let i=0;i<24;i++){
      const a=(i+.5)*PI/12,b=a+PI/12
      const y=i%2===0?-.505:-.342
      const rope=[]
      for(let j=0;j<=4;j++){
        const k=j*.25,angle=a+(b-a)*k,h=y+(-.847-y*2)*k
        rope.push([sin(angle)*(.562+.122*(h+.52)),h,cos(angle)*(.517+.078*(h+.52))])
      }
      sweep(cream,rope,.012,.012,[0,1,0],false,4,5)
      oval(gold,...rope[0],.023,.023,.023,0,8,5)
    }
    for(let i=0;i<8;i++){
      const a=i*PI/4
      oval('#e15a2c',sin(a)*.58,.143,cos(a)*.509,.027,.027,.027,0,8,5)
    }
  })
}
// 챙 밑, 북통 아래, 얼굴 봉제선의 가려진 빛을 정점 색에 한 번만 굽는다.
// 눈과 입은 별도 메시이므로 표정의 색과 대비는 바뀌지 않는다.
function shadeBarrel(part){
  part.traverse(o=>{
    const p=o.geometry?.attributes?.position,c=o.geometry?.attributes?.color
    if(!p||!c)return
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
      const brim=.30*smooth(y,.20,.415)
      const under=.34*(1-smooth(y,-.60,-.36))
      let seam=0
      if(z>0){
        const a=Math.atan2(x/.593,z/.54),h=(y-.061)/.391
        const q=a**4+h**4
        seam=q<1?.10*smooth(q,.62,1):.26*(1-smooth(q,1,1.75))
      }
      const shade=1-(1-brim)*(1-under)*(1-seam)
      c.setXYZ(i,c.getX(i)*(1-shade*.82),c.getY(i)*(1-shade),c.getZ(i)*(1-shade*.90))
    }
    c.needsUpdate=true
  })
  return part
}
function hat(){
  return sculpt('둥글북 · 북가죽 모자',({shell,oval,sweep})=>{
    const trims=[navy,navy,ink,gold,cream,navy,navy,gold,gold,'#ffcd6b','#ffe09e']
    shell(i=>trims[i],[
      [-.034,.42,.44],[-.03,.576,.533],[-.008,.607,.561],[.012,.626,.568],[.026,.631,.577],[.029,.64,.579],[.075,.644,.586],[.091,.634,.576],[.103,.588,.537],[.112,.561,.512],[.115,0,0]
    ],52)
    shell(j=>j<4?jade:'#137869',[[.11,.188,.17],[.149,.174,.165],[.187,.128,.135],[.206,.05,.066],[.21,0,0]])
    for(let i=-1;i<=1;i++)sweep('#32b094',[[i*.136,.122,.099],[i*.095,.165,.10],[i*.038,.205,.04]],.006)
    const teeth=38
    for(let i=0;i<teeth;i++){
      const a=(i+.5)*2*PI/teeth
      oval('#ffdf9c',.64*sin(a),.057,.583*cos(a),.009,.009,.009,0,7,5)
    }
  })
}
function pompom(){
  return sculpt('둥글북 · 모자 방울',({oval})=>{
    oval('#ee603b',0,.041,0,.078,.075,.078,0,22,14)
    oval('#ffa766',-.02,.076,.053,.024,.012,.012,.4)
  })
}
function mouth(laugh){
  return sculpt('둥글북 · 웃음',({grid,oval,sweep})=>{
    if(!laugh){
      sweep(ink,[[-.097,.003,.561],[-.061,-.04,.569],[0,-.061,.572],[.061,-.04,.569],[.097,.003,.561]],.014,.012,[0,0,1],false,18)
      for(const s of [-1,1])oval(ink,s*.097,.003,.561,.014,.014,.013,0,10,6)
      return
    }
    for(let j=0;j<2;j++){
      grid(20,8,(u,v)=>{
        const q=(u*2-1)*(j?.641:1),a=1-q*q
        const h=j?.038*(1-(2*u-1)**2):.116*Math.pow(a,.7)
        return [new T.Vector3(q*.109,.006-.018*a-.116*Math.pow(a,.7)+v*h+.012*j,.576-.011*q*q+.003*j),j?'#ff9379':ink]
      })
    }
    sweep(ink,[[-.109,.007,.564],[0,-.011,.575],[.109,.007,.564]],.012,.012)
    for(const s of [-1,1])oval(ink,s*.109,.007,.564,.012,.012,.012,0,8,5)
  })
}
function smilingEye(){
  return sculpt('둥글북 · 반달눈',({sweep,oval})=>{
    sweep(ink,[[-.054,-.015,0],[0,.024,.004],[.054,-.015,0]],.013)
    for(const s of [-1,1])oval(ink,s*.054,-.015,0,.013,.013,.013,0,10,5)
  })
}
function eyesMesh(){
  return sculpt('둥글북 · 눈',({oval})=>{
    oval(ink,0,0,0,.049,.077,.024,0,18,13)
    oval('#273f64',.003,-.019,.008,.041,.05,.020)
    oval('#fffcec',-.012,.024,.021,.015,.019,.006,0,12,8)
    oval('#7bb3bb',.017,-.028,.028,.007,.009,.003,0,9,6)
  })
}
export function glove(s){
  return sculpt('둥글북 · 장갑',({oval,shell,sweep})=>{
    shell((j)=>j<3?gold:cream,[[-.158,.055,.055],[-.153,.097,.097],[-.12,.097,.097],[-.108,.103,.103],[-.068,.106,.102],[-.059,.064,.064]])
    oval('#ff9445',0,.012,.014,.131,.145,.121,0,18,12)
    oval('#ffab54',-s*.094,-.005,.094,.066,.076,.06,s*-.41)
    oval('#ffeece',-s*.012,.037,.131,.042,.033,.010)
    // 엄지 뿌리의 눌린 솜을 따라 봉제선과 낮은 주름을 둔다.
    const seam=a=>{
      const u=.057*cos(a),v=.065*sin(a),r=-s*.41
      const x=-s*.094+u*cos(r)-v*sin(r),y=-.005+u*sin(r)+v*cos(r)
      const palm=.014+.121*Math.sqrt(Math.max(0,1-(x/.131)**2-((y-.012)/.145)**2))
      return [x,y,Math.max(.126,palm)+.001]
    }
    sweep('#dd712d',Array.from({length:25},(_,i)=>seam(PI*i/12)),.0032,.0025,[0,0,1],false,25,5)
    for(let i=0;i<12;i++){
      const [x,y,z]=seam(i*PI/6)
      oval('#ffe1a4',x,y,z+.002,.0024,.0064,.0021,i*PI/6-.41*s,6,4)
    }
    for(let i=0;i<2;i++){
      const y=-.048-.02*i
      sweep('#df6d28',[[-s*.032,y,.122-i*.01],[.003,y-.011,.118-i*.017],[s*.052,y-.017,.096-i*.021]],.003,.002,[0,0,1],true,7,5)
    }
  })
}
// 발판을 옮길 때 실제 신발과 같은 색, 끈, 앞코를 가진 작은 모형을 쓴다.
export function footMarker(parent,trainer){
  const root=group(parent),street=group(root),mascot=group(root)
  root.name='진로를 고르는 신발'
  const plain=trainer.clone()
  plain.position.set(0,-.128,0);plain.scale.setScalar(2.06);plain.rotation.set(0,0,0)
  street.add(plain)
  const boot=shoe(1,'#47d7e2')
  boot.name='행진화'
  boot.position.y=-.128
  mascot.add(boot)
  for(const group of [street,mascot]){
    const band=sculpt('발목 덧댐',({shell})=>{
      shell(group===mascot?navy:jade,[[.051,.102,.121,-.039],[.141,.114,.116,-.037],[.174,.111,.113,-.037],[.178,0,0,-.037]],18)
      shell(gold,[[.149,.115,.117,-.037],[.16,.115,.117,-.037]],18)
    })
    group.add(band)
  }
  return {root,street,mascot}
}

function shoe(s,color){
  return sculpt('둥글북 · 운동화',({shell,oval,sweep})=>{
    // 근접 촬영에서 앞코와 고무창의 반경이 계단처럼 꺾이지 않게 한다.
    shell(j=>j<4?ink:j<8?cream:j===8?'#7895ad':'#244f75',[
      [.007,0,0],[.008,.116,.231,.043],[.013,.154,.266,.051],[.019,.169,.275,.052],
      [.025,.176,.281,.053],[.039,.179,.285,.055],[.057,.18,.286,.056],[.063,.18,.286,.056],
      [.068,.179,.285,.056],[.075,.178,.284,.056],[.094,.176,.281,.054],[.113,.172,.278,.052],
      [.136,.165,.272,.048],[.154,.158,.26,.045],[.169,.152,.248,.04],[.183,.144,.228,.032],
      [.195,.134,.203,.014],[.207,.13,.17,-.019],[.219,.125,.151,-.038],[.257,.112,.138,-.05],[.261,0,0]
    ],56)
    for(let j=-6;j<=6;j++){
      const stripe=[-.042,.0,.042].map(offset=>{
        const a=j*.163+offset
        return [.176*sin(a),.104,.052+.283*cos(a)]
      })
      sweep('#8baac1',stripe,.0021,.0021,[0,1,0],false,3,4)
    }
    shell('#12385a',[[.216,.126,.156,-.044],[.219,.139,.164,-.044],[.261,.135,.155,-.05],[.271,.12,.14,-.04]])
    oval(color,s*.168,.115,.034,.014,.031,.031)
    for(let i=0;i<3;i++){
      const z=.078+i*.043,y=.239-i*.011
      for(const k of [-1,1])oval(ink,k*.094,y-.028,z,.019,.011,.018,0,12,7)
      sweep(color,[[-.097,y-.032,z],[0,y,z],[.097,y-.032,z]],.012,.012,[0,1,0],false,12,9)
    }
    for(const t of [-1,1])sweep(color,[[0,.245,.094],[t*.079,.291,.098],[t*.089,.283,.131],[0,.249,.107],[.08*t,.221,.188]],.012)
    oval(color,0,.249,.109,.029,.029,.029)
  })
}
const link=(part,a,b)=>{
  axis.subVectors(b,a)
  part.scale.y=axis.length()
  part.quaternion.setFromUnitVectors(down,axis.normalize())
  part.position.lerpVectors(a,b,.5)
}
const cylinder=new T.CylinderGeometry(1,1,1,14)
const ball=new T.SphereGeometry(1,14,9)
const parts=new Map()
function shape(id,create){
  if(!parts.has(id))parts.set(id,create())
  return parts.get(id).clone()
}
export function drummer(parent){
  const root=group(parent),body=group(root)
  root.name='둥글북'
  at(body,shape('barrel',()=>shadeBarrel(barrel())))
  const cap=at(body,shape('hat',hat),0,.43)
  const pom=at(cap,shape('pom',pompom),0,.201)
  const closed=at(body,shape('mouth',()=>mouth(false)))
  const laugh=at(body,shape('laugh',()=>mouth(true)))
  const hands=[],legs=[],eyes=[]
  for(const s of [-1,1]){
    const eye=at(body,shape('eye',eyesMesh),s*.19,.088,.539)
    eye.rotation.y=s*.318
    const lid=at(body,shape('smiling',smilingEye),s*.19,.086,.548)
    lid.rotation.y=eye.rotation.y
    eyes.push({s,eye,lid})
    const upper=mesh(root,cylinder,navy),lower=mesh(root,cylinder,navy),joint=mesh(root,ball,navy)
    upper.scale.set(.076,1,.076);lower.scale.set(.082,1,.082);joint.scale.setScalar(.082)
    const gloveObject=at(root,shape('glove'+s,()=>glove(s)))
    hands.push({s,shoulder:new T.Vector3(),elbow:joint.position,upper,lower,glove:gloveObject})
    const foot=group(root)
    for(const color of ['#47d7e2','#ffce39']){
      at(foot,shape('shoe'+s+color,()=>shoe(s,color)))
    }
    const calf=mesh(root,cylinder,navy)
    calf.scale.set(.094,1,.094)
    const print=ovalShadow(root,s*.219,.05,.52,.80)
    print.position.y=.023
    print.rotation.z=s*.15
    // 텍스처는 공유하고, 발마다 달라지는 투명도만 분리한다.
    print.material=print.material.clone()
    legs.push({s,foot,calf,print,ankle:new T.Vector3(),hip:new T.Vector3()})
  }
  function animate(t,{wave=0,heart=0,bow=0,beat=0,walk=0,smile=0,tilt=0,other=false,display=false,greet=false,wink=0,compact=false,striking=false,remote=0}={}){
    const sway=sin(t*2.5),tick=sin(t*8.7),raised=Math.max(wave,heart,beat)
    const nod=.014*sway-.055*beat+walk*.035*Math.abs(tick)+.012*heart
    const compress=.048*beat+.047*bow+.023*walk*Math.abs(tick)
    body.scale.set(1+.48*compress,1-compress,1+.22*compress)
    body.rotation.set(.016*sway+bow*.52+beat*.112,tilt,.032*sway-.052*wave+.032*tick*walk)
    body.position.set(sway*.012,1.118+nod-.155*bow,.142*bow)
    cap.rotation.z=.032*sin(t*3.1)+.018*walk*tick-.039*beat
    pom.rotation.z=.244*sin(t*3.1-.63)+.131*walk*tick+.253*beat
    const blink=display?0:1-smooth(Math.abs((t+.7)%3.6-1.3),.016,.15)
    const joy=Math.max(smile,heart*.84,wave*.72,beat*.95)
    laugh.visible=!display&&joy>.51
    laugh.scale.y=.36+.67*joy
    closed.visible=!laugh.visible
    for(const {s,eye,lid} of eyes){
      const shut=Math.max(blink,s<0?wink:0,bow*.91,beat*.84)
      eye.visible=shut<.67;lid.visible=!eye.visible
      eye.scale.y=(1-.87*shut)*(1-.08*joy)
      eye.position.y=.088+joy*.012
      lid.scale.y=.82+.34*joy
    }
    for(const {s,foot,calf,print,ankle,hip} of legs){
      foot.visible=calf.visible=print.visible=!display
      if(display)continue
      foot.children[0].visible=!other
      foot.children[1].visible=other
      foot.position.set(.219*s,.073*walk*Math.max(0,s*cos(t*8.7)),s*walk*tick*.218)
      foot.rotation.set(walk*.09*Math.max(0,-s*cos(t*8.7)),s*.15,0)

      // 발을 들면 접지 음영이 옅고 넓어지고, 디디면 다시 진하게 모인다.
      const lift=Math.min(1,foot.position.y/.073),spread=1+.22*lift
      print.position.x=foot.position.x+s*.0075
      print.position.z=foot.position.z+.05
      print.scale.set(.52*spread,.80*spread,1)
      print.material.opacity=.95*(1-.72*lift)

      ankle.copy(foot.position);ankle.y+=.154
      hip.set(.21*s,.697+nod,0)
      link(calf,ankle,hip)
    }
    for(const {s,shoulder,elbow,upper,lower,glove} of hands){
      upper.visible=lower.visible=glove.visible=!display
      if(display)continue
      shoulder.set(.486*s,.965+nod,0)
      const hi=wave*(s<0?.73:1),pulse=sin(t*7.6+s)
      const h=glove.position
      h.set(s*(.693+.020*sway+hi*(.16+.113*pulse)-.525*heart-.345*beat),
        .588+nod+hi*.872+.286*heart+.262*beat+.064*pulse*raised,
        .187+.21*hi+.592*heart+.623*beat-.20*walk*s*tick+.18*bow)
      // 손목을 먼저 접고 벙어리장갑과 방울이 한 박자 늦게 따라온다.
      const swing=sin(t*7.6+s-.52)
      if(remote===s){
        // 포즈가 완성된 상태에서도 리모컨을 카메라 쪽으로 기울여 든다.
        h.set(s*(heart?.503:.508),(heart?.721:.987)+nod+.017*pulse,(heart?.937:.629)+.028*pulse)
      }else if(greet){
        if(s<0)h.set(-.397,.788+.026*sway,.569)
        else h.set(.569+.062*pulse,1.319+.126*swing,.448)
      }else if(striking&&s<0){
        h.set(-.213-.025*beat,.921+.043*(1-beat)+.012*sway,.693+.051*beat)
      }else if(compact&&wave){
        // 두 손님이 가까이 있는 세로 무대에서는 뺨 옆에서 손을 흔든다.
        h.x=s*(.689+.015*sway+wave*(-.161+.038*pulse))
        h.z+=.158*wave
        if(s<0)h.y+=.168*wave
      }
      glove.scale.set(1+.076*beat,1-.092*beat,1+.073*beat)
      glove.rotation.set(.2+bow*.24,0,greet&&s<0?1.98:s*(-.17-.241*hi+.425*swing*hi+2.8*(1-raised)))
      if(striking&&s<0)glove.rotation.z=.71+.42*beat
      if(remote===s)glove.rotation.z=-(heart?.681:.39)*s
      elbow.lerpVectors(shoulder,h,.5)
      elbow.y-=.081+.115*raised
      elbow.x+=s*(greet?.04:.056+.196*raised-(compact?.055*wave:0))
      elbow.z+=.022
      link(upper,shoulder,elbow);link(lower,elbow,h)
    }
    for(const c of root.children)if(c.geometry===ball)c.visible=!display
  }
  animate(0)
  return {root,body,cap,hands,animate}
}

// 안내 동료 윤다온. 손에 신호판을 든 동안 무전은 머리에 고정한다.
function companion(){
  return sculpt('윤다온 · 묶은 머리와 무전기',({oval,grid,sweep})=>{
    const midnight=new T.Color('#2d1c28'),brown=new T.Color('#694337')
    const tone=(u,v)=>midnight.clone().lerp(brown,.48+.24*cos(22*u+3*v)+.17*sin(37*u-4*v))
    const smooth=T.MathUtils.smoothstep
    grid(72,21,(u,v)=>{
      const a=2*PI*(u-.5),s=smooth(Math.abs(a),.59,1.374)
      const b=(1.34+.96*s+.048*cos(7*a+s))*v
      const volume=.166+.0035*sin(20*a-2*v)
      return [new T.Vector3(volume*sin(b)*sin(a),.014+.186*cos(b),-.021+(volume+.011)*sin(b)*cos(a)),tone(a,v)]
    })
    // 이마 위 잔머리는 그늘막 아래에서 양쪽으로 젖힌다.
    for(const s of [-1,1]){
      for(let i=0;i<4;i++){
        const d=i*.021
        const strand=[[.019*s,.175,.012],[s*(.036+d),.128,.115-d*.31],[s*(.069+d),.061,.14-d*.667],
          [s*(.108+d*.61),.023,.116-d],[s*(.128+d*.29),-.037-i*.007,.089-d]]
        sweep((t,a)=>tone(.39+i*.59+a*.23,t),strand,.021,.012,[0,.04,1],t=>.078+.992*Math.pow(sin(t*PI),.69),16,9)
      }
      const end=[[s*.12,.049,.09],[s*.143,.004,.058],[s*.147,-.051,.066],[s*.132,-.124,.047]]
      sweep('#422837',end,.01,.008,[0,0,1],true,17,7)
      oval(cream,.135*s,-.078,.048,.009,.01,.009)
    }
    oval('#432932',0,.14,-.138,.119,.108,.115,0,24,14)
    for(let j=0;j<11;j++){
      const a=j*2*PI/11
      oval(j%2?'#4b2c31':'#583533',.032*cos(a),.141+.015*sin(a),-.14,.094,.103,.102,a,12,8)
    }
    sweep(orange,[[-.094,.122,-.109],[-.05,.157,-.089],[0,.171,-.083],[.094,.13,-.12]],.015)
    // 모자 챙, 휘어진 옆선, 금색 한 줄 스티치.
    grid(36,6,(u,v)=>{
      const a=(u-.5)*2*PI
      return [new T.Vector3(.188*sin(a),.054+.052*v+.012*cos(a),-.009+.19*cos(a)),v<.205?gold:jade]
    })
    const brim=(u,v)=>{
      const a=2*(u-.5),b=a*1.102,h=1-a*a
      return [.188*sin(b)*(1+.101*v),.065+.009*cos(b)-v*(.001+.019*h),-.009+.19*cos(b)+v*.105*h]
    }
    grid(42,9,(u,v)=>[new T.Vector3(...brim(u,v)),v>.86?gold:jade])
    sweep(gold,Array.from({length:21},(_,i)=>brim(i/20,1)),.003,.003,[0,1,0],false,32,5)
    oval(gold,0,.092,.184,.017,.017,.004)
    for(const s of [-1,1]){
      const a=.176*s
      oval(ink,a,-.024,-.007,.024,.054,.047)
      oval('#0d867e',a+.015*s,-.021,-.007,.021,.043,.036)
      oval(gold,a+.032*s,-.021,-.007,.006,.022,.02)
      sweep(ink,[[a,-.017,-.008],[.179*s,.049,-.008],[.158*s,.104,-.014]],.009)
    }
    sweep(ink,[[-.189,-.039,.013],[-.172,-.072,.093],[-.098,-.097,.143],[-.063,-.097,.163]],.005,.005,[0,1,.2],false,13,6)
    oval(ink,-.058,-.098,.166,.022,.012,.012)
    oval('#70e4bd',-.051,-.094,.177,.006,.004,.004)
  })
}
export function guideLook(person){
  const {root,head}=person
  root.name='윤다온'
  head.getObjectByName('밤색 단발과 꽃 머리핀')?.removeFromParent()
  head.add(shape('guide',companion))
  const badge=root.getObjectByName('body').children.find(o=>o.geometry?.type==='PlaneGeometry'&&o.material?.map)
  if(badge)badge.material=decal((g,w,h)=>{
    g.fillStyle=ink;g.beginPath();g.roundRect(0,0,w,h,21);g.fill()
    g.fillStyle=gold;g.beginPath();g.roundRect(4,4,w-8,h-8,16);g.fill()
    g.fillStyle=cream;g.beginPath();g.roundRect(13,13,w-26,h-26,9);g.fill()
    star(g,54,h*.5,28,orange);words(g,'다온',194,h*.53,89,ink,192)
  },330,132)
  return person
}
