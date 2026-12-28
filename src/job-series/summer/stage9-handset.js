import {sculpt} from './minjae.js'
import {group,box,words,ease} from './kit.js'
import {batch} from './batch.js'
import {PI,cos,sin,iron,ink,ice,milk,gold,rose,lit,soft,disk,arc,live} from './stage9-craft.js'

// 무전기 양 끝을 감싸는 손이다. 몸체 뒤쪽으로 굽는 네 손가락과 앞면에 얹는 엄지를 나눈다.
const skin='#eaa777',warm='#edae80',light='#f4bb8c',shade='#d58b61',crease='#b96c50',nail='#ffdaaf'
function palm(pointing=false){
  return sculpt('무전기 손잡이를 감싼 손',({oval,sweep})=>{
    sweep((_t,a)=>cos(a)>.41?warm:skin,
      [[.961,-.422,.193],[.949,-.31,.17],[.938,-.206,.131],[.934,-.111,.098],[.903,.019,.066]],
      .105,.085,[0,0,1],t=>.818+.237*sin(PI*t)+.059*sin(3*PI*t),20,16)
    // 손목 주름 두 줄과 바깥쪽 줄기. 움직임의 두 끝에서 정점 수를 같게 둔다.
    for(let i=0;i<2;i++){
      const y=-.317+i*.022
      sweep('#df9870',[[.899,y+.012,.231],[.924,y+.005,.263],[.96,y,.262],[1.004,y-.008,.24]],.0024,.0019,[0,0,1],true,10,6)
    }
    sweep('#f1b284',[[1.011,-.247,.218],[1.003,-.158,.206],[.99,-.074,.148]],.008,.006,[0,0,1],true,13,6)
    oval(skin,.885,-.096,.082,.091,.162,.089,-.028,17,12)
    oval(warm,.923,-.168,.156,.09,.116,.066,-.15,19,11)
    for(let i=0;i<4;i++){
      const y=.142-i*.081,reach=[.054,.036,.024,.009][i],r=.036-i*.0014
      const knuckle=.058+.013*sin(i)
      const a=[.937,-.075-i*.036,.085]
      // 손잡이 뒤에서 감은 손을 풀면 검지를 내밀고 나머지는 손바닥 쪽으로 접는다.
      const b=pointing?[.899+.017*i,y-.012,.105]:[.904+.022*sin(i),y-.018,knuckle]
      const c=pointing?(i?[.916+.022*i,y+.047,.077]:[.833,.209,.11]):[.87,y+reach,.012]
      const d=pointing?(i?[.943+.019*i,y+.018,.038]:[.791,.232,.078]):[.81,y+reach*.8,-.056]
      const e=pointing?(i?[.95+.018*i,y-.032,.022]:[.759,.228,.016]):[.755+.021*i,y+reach*.4,-.087]
      sweep((t,a)=>t<.75?(cos(a)>.35?light:skin):shade,[a,b,c,d,e],r,r*.943,
        [0,0,1],t=>1.09-.32*t+.052*cos(t*6*PI),18,11)
      oval(warm,...b,r*.957,r*1.025,r*.948,.145,12,8)
      oval(skin,...c,r*.91,r*.95,r*.94,.034,12,8)
      oval(shade,...e,r*.84,r*.762,r*.752,0,12,7)
      if(!i)oval(nail,d[0],d[1]+.009,d[2]+.029,.022,.028,.004,-.712,14,9)
      for(const offset of [-.005,.005]){
        const [x,z]=[b[0]+offset,b[2]+r*.916]
        sweep(crease,[[x-.003,b[1]-.012,z],[x+.004,b[1],z+.002],[x+.006,b[1]+.011,z]],.00135,.0011,[0,0,1],true,5,5)
      }
    }
  })
}
function thumb(){
  return sculpt('엄지와 송신 스위치의 접점',({oval,sweep})=>{
    const path=[[.942,-.215,.141],[.925,-.134,.17],[.908,-.068,.214],[.864,-.009,.226],[.807,.018,.223]]
    sweep((t,a)=>cos(a)>.47?light:t<.7?warm:skin,path,.055,.044,[0,0,1],t=>(1.16-.47*t+.049*cos(4*PI*t))*(.26+.74*ease(t,0,.28)),22,16)
    oval(warm,.813,.016,.224,.041,.038,.031,-.41,17,11)
    oval('#d58a6a',.819,.018,.25,.028,.023,.006,-.485,16,9)
    oval(nail,.816,.02,.253,.026,.021,.006,-.485,16,8)
    sweep('#fff1d4',[[.803,.012,.258],[.799,.025,.257],[.806,.037,.257]],.0029,.0026,[0,0,1],true,7,5)
    for(const off of [0,.009])sweep(crease,[[.866+off,.011,.264],[.865+off,-.009,.264],[.851+off,-.029,.261]],.00143,.0013,[0,0,1],true,7,5)
  })
}
// 팔찌의 중심이 손목 기준점이다. 같은 작업복을 양쪽 팔과 필기 자세의 축에 맞춰 돌린다.
export function staffSleeve(parent,tint){
  const anchor=group(parent)
  const sleeve=sculpt('진행요원 손목과 작업복',({shell,sweep,oval})=>{
    // 손목뼈 아래에서는 가늘고, 아래팔의 바깥쪽으로 갈수록 근육이 두꺼워진다.
    const wrist=[
      [-.366,.124,.098,.007,.022],[-.297,.119,.094,.006,.017],
      [-.245,.108,.088,.004,.013],[-.222,.103,.086,.004,.012],
      [-.204,.101,.084,.003,.011],[-.167,.096,.08,.001,.011],
      [-.123,.082,.072,.001,.005],[-.094,.08,.069,0,.001],
      [-.071,.083,.071,.002,0],[-.055,.089,.077,.001,-.002],
      [-.034,.092,.08,.003,-.001],[.034,.087,.082,.002,0],
      [.064,.091,.084,.001,.001],[.095,.095,.086,.002,.002],
      [.128,.09,.078,.003,.001]
    ]
    const bone=['#cc8059','#cb7b52','#bf7052','#d48a60','#e7a276',skin,skin,skin,'#ecae80','#d68960','#b9714e','#c17c55','#de9c70',skin,skin]
    shell(j=>bone[j],wrist,23)
    for(const s of [-1,1]){
      sweep('#efad80',[[s*.04,-.062,.065],[s*.037,-.12,.067],[s*.04,-.176,.074],[s*.047,-.211,.079]],
        .006,.003,[0,0,1],true,8,6)
    }
    // 외부 광원과 무관하게 작은 소맷단에서도 팔찌와 안쪽 접촉부가 구분된다.
    shell('#322347',[[-.062,.092,.084],[-.057,.1,.092],[-.042,.102,.096],[.046,.102,.096],[.056,.099,.091],[.059,.093,.085]],24)
    shell(tint,[[-.04,.103,.097],[.041,.103,.097]],24)
    for(let k=-2;k<=2;k++){
      const x=.021*k,z=.0985*Math.sqrt(1-(x/.103)**2)
      sweep('#583756',[[x,-.024,z],[x,.024,z]],.0035,.00175,[0,0,1],false,2,5)
    }
    oval('#ffebc2',-.065,.001,.077,.012,.015,.01,0,10,6)
    // 타원형으로 접히는 입구 안쪽에서 아래팔을 감싸고, 팔꿈치 쪽은 바깥으로 휜다.
    const cloth=[
      [-2.98,.207,.174,.144,.33],[-1.81,.2,.171,.086,.193],[-1.14,.183,.162,.049,.087],
      [-.775,.168,.146,.039,.047],[-.571,.15,.134,.027,.028],[-.516,.154,.138,.022,.023],
      [-.478,.148,.134,.016,.019],[-.441,.149,.132,.019,.016],[-.415,.154,.138,.019,.011],
      [-.396,.148,.131,.016,.014],[-.379,.156,.139,.017,.013],[-.351,.16,.14,.019,.018],
      [-.328,.151,.132,.016,.013],[-.309,.145,.13,.014,.011],[-.299,.15,.134,.014,.012],
      [-.28,.148,.134,.011,.014],[-.271,.145,.13,.01,.012],[-.245,.143,.129,.01,.012],
      [-.229,.14,.126,.008,.012],[-.225,.136,.123,.007,.012],[-.224,.119,.105,.006,.012],
      [-.235,.111,.095,.006,.012],[-.261,.106,.09,.005,.012]
    ]
    shell((j,a)=>j>19?'#1b1b35':j>12?'#312950':
      (j===9||j===6||j===12)?'#30264b':cos(4*a+j*.15)>.55?'#473866':'#403266',cloth,26)
    shell(ice,[[-.274,.146,.135,.01,.012],[-.249,.145,.133,.01,.012]],26)
    for(let i=-5;i<=5;i++){
      const a=i*.257,x=.012+.148*sin(a),z=.011+.135*cos(a)
      sweep('#564876',[[x,-.298,z],[x,-.273,z-.002]],.0031,.0022,[0,0,1],false,2,5)
    }
    for(let i=0;i<8;i++){
      const y=-.364-.044*i
      sweep('#786798',[[.069,y,.152],[.07,y-.025,.155]],.002,.0016,[0,0,1],false,2,5)
    }
    oval('#2a2447',.062,-.366,.156,.028,.028,.008,0,12,7)
    oval('#cfab71',.062,-.366,.163,.018,.018,.005,0,10,6)
  })
  sleeve.userData.moving=true
  anchor.add(sleeve)
  return anchor
}
function strap(root,tint){
  const arm=staffSleeve(root,tint)
  arm.position.set(.958,-.396,.191)
  arm.rotation.set(-.29,0,.163,'ZXY')
}
export function gripRadio(root){
  const hand=palm(),point=palm(true),finger=thumb()
  for(const key of ['position','normal']){
    hand.geometry.morphAttributes[key]=[point.geometry.attributes[key]]
  }
  hand.updateMorphTargets()
  point.geometry.dispose()
  const other=hand.clone()
  hand.name='왼손 검지';other.name='오른손 검지'
  const left=group(root),right=group(root)
  left.scale.x=-1
  const press=finger.clone()
  left.add(hand,press)
  right.add(other,finger)
  strap(left,gold);strap(right,ice)
  finger.position.set(-.079,-.01,.022)
  return (f,amount,key,depth)=>{
    // 가운데 키는 오답 때 좌우로 떨려도 계속 같은 검지가 누른다.
    const onLeft=(key?.position.x??0)<-.1
    const force=key?(f.reduced?1:f.held?1:ease(f.hit?.p??0,0,.37)*(1-ease(f.hit?.p??0,.61,1))):0
    const reach=ease(force,.2,1)
    const lift=ease(force,0,.47)
    right.position.set(0,0,0)
    hand.morphTargetInfluences[0]=onLeft?lift:0
    other.morphTargetInfluences[0]=onLeft?0:lift
    // 엄지 끝과 스위치가 함께 안쪽으로 들어간다. 손목에는 작은 반동만 준다.
    // 엄지 안쪽은 앞판 가장자리에 걸고, 송신할 때만 바로 옆의 스위치로 옮긴다.
    press.position.set(-.056+.039*amount,.041*amount,.019-.033*amount)
    left.position.set(.001*amount,.012*amount,-.003*amount)
    if(key){
      // 옆면을 벗어난 뒤 키 위로 접근한다. 검지 끝은 글자 아래 모서리에 닿는다.
      const arm=onLeft?left:right,side=onLeft?-1:1
      const x=key.position.x+side*.142
      const z=key.position.z+.022+.006*depth+.027-.016
      arm.position.set((x-.759*side)*reach+.092*side*sin(PI*lift),
        (-.264-.091-.228)*reach,z*lift+.139*sin(PI*force))
    }
    const nod=f.reduced?0:.01*sin(2.16*f.t)
    const listen=f.step.kind==='readback'||f.step.kind==='message'
    root.rotation.set(.047+nod-.041*amount,(listen?-.026:.015)+nod*.45,(listen?.018:-.017)+.024*amount)
    root.position.set(0,.027,.122+.026*amount+nod)
    return reach
  }
}

// 무전기 아래의 안내와 분리된 참조용 수첩. 회신은 원래 지시와 나란히 읽어야 한다.
export function clipboard(parent){
  const pad=group(parent,.145,1.05,.152),fixed=group(pad)
  pad.name='진행팀 연락 수첩'
  pad.rotation.z=.044
  soft(fixed,'#634337',.009,-.021,-.031,1.177,.555,.061,.022)
  soft(fixed,'#ecd4ac',.003,-.012,.004,1.133,.513,.022,.007)
  soft(fixed,'#fff4dc',0,0,.021,1.127,.509,.018,.005)
  for(const s of [-1,1]){
    soft(fixed,iron,s*.344,.256,.045,.142,.07,.041,.014)
    disk(fixed,lit('#bcb7d0'),s*.344,.257,.071,.014,.005)
  }
  batch(fixed)
  const note=live(pad,.018,-.004,.033,1.043,.431,760,316)
  const dial=group(pad,-.339,-.007,.047)
  disk(dial,ink,0,0,0,.193,.014,36)
  disk(dial,lit('#fff9ed'),0,0,.011,.176,.014,36)
  for(let i=0;i<12;i++){
    const a=PI*i/6
    box(dial,ink,.148*sin(a),.148*cos(a),.019,.009,i%3?.017:.038,.005).rotation.z=-a
  }
  disk(dial,lit(rose),0,0,.043,.022,.01,20)
  batch(dial)
  const short=group(dial),long=group(dial)
  soft(short,ink,0,.042,.026,.024,.117,.008,.004)
  soft(long,lit('#bf3936'),0,.058,.035,.015,.152,.009,.004)
  const receiver=group(pad,-.339,-.007,.057)
  disk(receiver,lit('#214359'),0,0,0,.168,.013,32)
  arc(receiver,lit('#1d6d68'),0,0,.007,.176,.009)
  for(let i=-3;i<=3;i++){
    const length=[.051,.127,.089,.205,.149,.093,.046][i+3]
    soft(receiver,lit(Math.abs(i)<2?gold:ice),i*.037,0,.013,.024,length,.011,.007)
  }
  batch(receiver)
  // 긴 책상에서는 수첩을 세로로 펴서 연필 왼쪽에 두고, 오른쪽에는 진행팀 목걸이를 놓는다.
  const desk=group(pad)
  soft(desk,'#53373d',0,0,-.012,.74,1.407,.075,.025)
  soft(desk,'#d8a36d',0,-.005,.025,.698,1.38,.018,.007)
  soft(desk,lit('#ffefcf'),0,.004,.042,.68,1.34,.019,.008)
  soft(desk,iron,0,.656,.064,.361,.099,.042,.014)
  for(const x of [-.124,.124])disk(desk,lit('#bdbbc8'),x,.657,.09,.019,.008,12)
  box(desk,gold,0,.659,.09,.121,.022,.009)
  batch(desk)
  const page=live(pad,0,-.257,.056,.627,.705,430,484)
  const pass=group(parent)
  pass.name='물결 축제 진행팀 출입증'
  for(const s of [-1,1]){
    const band=group(pass,s*.105,1.17,-.033)
    band.rotation.z=-s*.14
    soft(band,lit(s>0?'#447577':'#29525c'),0,0,0,.098,1.423,.017,.007)
    for(let n=0;n<9;n++)box(band,lit(ice),0,n*.15-.574,.009,.046,.012,.005).rotation.z=-.57
  }
  soft(pass,'#2d364d',0,0,-.02,.514,.798,.038,.014)
  soft(pass,milk,0,0,.002,.485,.763,.02,.009)
  soft(pass,iron,0,.422,.008,.107,.19,.025,.012)
  disk(pass,lit('#d6d2d8'),0,.414,.027,.027,.012,12)
  const badge=live(pass,0,-.015,.014,.45,.689,315,484)
  badge.draw('진우',(c,w,h)=>{
    c.fillStyle='#1b5960';c.fillRect(0,0,w,235)
    for(let j=0;j<3;j++){
      c.fillStyle=['#54bbb2','#ffd978','#ff9582'][j];c.beginPath()
      c.moveTo(0,107+32*j);c.bezierCurveTo(135,230+25*j,174,63+39*j,w,102+34*j)
      c.lineTo(w,238);c.lineTo(0,238);c.fill()
    }
    words(c,'물결 축제',w/2,63,67,milk,w-28)
    words(c,'진행팀',w/2,309,97,ink,w-20)
    words(c,'김진우',w/2,h-58,73,'#80513b',w-33)
  })
  batch(pass)
  return f=>{
    const {step,card,aspect}=f
    const side=aspect>=2.26,wing=aspect>=1.84&&!side
    pad.visible=step.board==='radio'&&step.kind!=='receipt'
    pass.visible=pad.visible&&side
    if(!pad.visible)return
    const compact=ease(aspect,.663,1.14)
    const size=side?Math.min(1.242,.69+.99*(aspect-2.26)):wing?.655+.52*(aspect-1.84):1-.374*compact
    if(side){
      const x=1.535+.385*size+Math.min(.462,Math.max(0,aspect-2.48)*.35)
      pad.position.set(-x,.167,.079)
      pass.position.set(x+.107,-.121,.079)
      pass.rotation.z=-.078;pass.scale.setScalar(size*1.068)
    }else if(wing)pad.position.set(-1.346-.536*(aspect-1.84),.809,.079)
    else pad.position.set(.145-.256*compact,1.116-.195*compact,.152-.055*compact)
    pad.scale.setScalar(size)
    pad.rotation.z=side?.027:wing?-.037:.044-.036*compact
    fixed.visible=note.face.visible=!side
    desk.visible=page.face.visible=side
    const kind=step.kind
    const delay=kind==='time'&&card.id==='shower'
    const noise=card.id==='noise'&&(kind==='time'||kind==='check')
    const partial=noise&&kind==='time'?step.partial:''
    const stamp=delay||noise?step.prior:step.confirmed
    const clock=!!stamp&&/^\d\d:\d\d$/.test(stamp)
    dial.visible=clock&&(side||!partial);receiver.visible=!clock
    for(const display of [dial,receiver]){
      if(side)display.position.set(0,.334,.073)
      else display.position.set(-.339,-.007,.047)
      display.scale.setScalar(side?1.177:1)
    }
    if(clock){
      const [h,m]=stamp.split(':').map(Number)
      short.rotation.z=-(h+m/60)*PI/6
      long.rotation.z=-m*PI/30
    }
    const caption=delay?'기존 시각':noise?'공연 시각':clock?'본부 확정':kind==='message'?'회신 기록':kind==='send'?'송신 준비':'무전 점검'
    const record=card.team||step.banner
    const data=clock?stamp:kind==='message'?record:kind==='send'?'진우 · 진행팀':'채널 확인'
    const key=caption+data+partial
    if(side)page.draw(key,(c,w)=>{
      c.fillStyle='#185e5b';c.fillRect(0,0,w,122)
      words(c,caption,w/2,63,91,milk,w-26)
      words(c,data,w/2,216,clock?149:108,ink,w-18)
      c.fillStyle='#c38c6b';c.fillRect(0,302,w,5)
      if(partial){
        words(c,'첫 수신',w/2,350,76,'#944631',w-20)
        words(c,partial,w/2,437,108,ink,w-22)
      }else{
        const line=delay?'연기 전':noise?'점검 요청':clock?'복창 확인':kind==='send'?'송신 뒤 듣기':kind==='message'?'일지 작성':'진행팀'
        words(c,line,w/2,387,92,'#864431',w-20)
      }
    })
    else note.draw(key,(ctx,w)=>{
      if(partial){
        for(const [j,value]of [stamp,partial].entries()){
          const x=j*374+182
          ctx.fillStyle=j?'#8c4937':'#176961';ctx.fillRect(x-177,17,354,106)
          words(ctx,j?'첫 수신':caption,x,73,82,milk,336)
          words(ctx,value,x,217,122,ink,351)
        }
        return
      }
      ctx.fillStyle='#176961';ctx.fillRect(255,19,w-255,102)
      words(ctx,caption,508,74,78,milk,462)
      words(ctx,data,508,209,clock?126:100,ink,475)
      ctx.fillStyle='#ce987a';ctx.fillRect(256,292,w-256,5)
    })
  }
}
