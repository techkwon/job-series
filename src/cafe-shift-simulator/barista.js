import * as T from './vendor/three.module.js'
import {makeMinjae,sculpt} from './minjae.js'
import {makeSora} from './sora.js'
import {decal,plane,words} from './kit.js'

const {cos,sin,PI}=Math,tau=2*PI
const espresso='#2c1b25',brown='#56332d',caramel='#a86744',red='#da4435'
const cream='#fff0ce',teal='#10525c',navy='#193b56',sun='#ffc450'
const display=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
const blend=(a,b,t)=>new T.Color(a).lerp(new T.Color(b),T.MathUtils.clamp(t,0,1))
const vec=(...p)=>new T.Vector3(...p)
const cache=new Map()
function shared(key,build){
  if(!cache.has(key))cache.set(key,build())
  return cache.get(key)
}
function tintGeometry(mesh,key,shade){
  mesh.geometry=shared(key,()=>{
    const g=mesh.geometry.clone(),{position,color}=g.attributes
    const c=new T.Color()
    for(let i=0;i<color.count;i++){
      c.fromBufferAttribute(color,i)
      shade(c,position.getX(i),position.getY(i),position.getZ(i))
      color.setXYZ(i,c.r,c.g,c.b)
    }
    return g
  })
}

function bun(){
  return sculpt('서윤의 쪽머리와 다홍 매듭',({grid,oval,sweep})=>{
    grid(88,30,(u,v)=>{
      const a=(u-.5)*tau
      const reach=1.19+.931*T.MathUtils.smoothstep(Math.abs(a),.502,1.829)+.36*T.MathUtils.smoothstep(Math.abs(a),1.96,2.856)
      const angle=v*reach,r=.161+.0024*cos(19*a+v*3)+.0011*sin(37*a)
      return [vec(r*sin(angle)*sin(a),.023+.17*cos(angle),-.017+(r+.009)*sin(angle)*cos(a)),blend(espresso,brown,.53+.25*cos(17*a)+.2*cos(angle))]
    })
    // 둥글게 틀어 올린 머리의 결이 정수리와 손질한 매듭을 이어 준다.
    oval(espresso,.011,.164,-.123,.106,.101,.098,.106,34,16)
    for(let i=0;i<9;i++){
      const a=i*tau/9
      const curve=[]
      for(let j=0;j<=10;j++){
        const t=j*.1,b=a+2.018*t
        const r=.081+.012*sin(t*PI)
        curve.push([.01+r*cos(b),.162+r*sin(b),-.095-.082*t])
      }
      sweep((t,b)=>blend(espresso,brown,.29+.45*cos(b)+.13*cos(6*t)),curve,.019,.02,
        [0,0,-1],true,18,8)
    }
    for(let i=0;i<4;i++){
      const y=.196+.004*i
      sweep(i===3?'#ffaf65':red,[[-.073,y,-.056],[-.035,y+.012,-.039],[.018,y+.01,-.033],[.083,y+.001,-.047]],.0037)
    }
    oval('#e75039',.078,.198,-.046,.026,.021,.025)
    for(const s of [-1,1]){
      sweep(s===1?'#e84331':'#bc3b32',[[.077,.207,-.042],[.079+s*.031,.221,-.042],[.078+s*.045,.207,-.044],[.079+s*.026,.195,-.041],[.078,.198,-.046]],.011,.008,[0,0,1],false,17,7)
    }
    for(const s of [-1,1]){
      const p=(x,y,z)=>[s*x,y,z]
      sweep(brown,[p(.028,.161,.042),p(.089,.123,.123),p(.139,.039,.076),p(.142,-.041,.049)],.039,.021,[s,.1,.58],true,22,10)
      for(let j=0;j<7;j++){
        const path=[p(.103,.097,.13),p(.143,.052,.076),p(.158,.039,-.008),p(.132,.064,-.103),p(.082,.131,-.137)]
        const locks=path.map(([x,y,z],n)=>[x+s*.002*cos(j+n)-s*.005,y+.009*(j-3)+.005*sin(n+j*.471),z+.009*(j-3)*sin(n)])
        sweep((t,a)=>blend(espresso,brown,.44+.39*cos(a)+.074*cos(t*8+j)),locks,.010,.007,[s,.1,.2],true,19,8)
        if(j%2===0)sweep('#8c5140',locks.map(([x,y,z])=>[x+.006*s,y,z]),.00094,.001,[s,0,0],true,19,5)
      }
      sweep(espresso,[p(.131,.05,.08),p(.141,.013,.064),p(.135,-.031,.057),p(.129,-.046,.053)],.009,.006,[s,0,.5],true,14,7)
    }
    for(let i=0;i<6;i++){
      const x=(i-2.51)*.032
      const path=[[-.051,.159,.056],[-.035+x*.42,.137,.109],[x,.086,.153-.021*Math.abs(x)/.081],[x+.042,.038+.016*cos(i),.158-.034*Math.abs(x)/.081]]
      sweep((t,a)=>blend(espresso,brown,.44+.33*cos(a)+.19*t).lerp(new T.Color(caramel),.17*bell((t-.63)/.106)),
        path,.036,.018,[0,.2,1],true,21,10)
      sweep('#985d48',path.map(([a,b,c],k)=>[a+.007,b+.002,c+(k===3?.003:.017)]),.00115,.001,[0,0,1],true,16,5)
    }
    for(const d of [0,.014]){
      sweep('#edaf5d',[[-.124,.062+d,.134],[-.107,.067+d,.151],[-.091,.071+d,.156]],.003,.003,[0,0,1],false,10,6)
    }
  })
}

function scarf(){
  return sculpt('다홍색 스카프',({shell,oval,sweep,grid})=>{
    shell((j,a)=>blend('#a62e2e',red,.66+.27*sin(3*a+j*.7)),[
      [.435,.091,.094],[.444,.097,.099],[.457,.096,.096],[.462,.089,.092],[.479,.085,.084],[.486,.072,.071]
    ],36)
    for(const s of [-1,1]){
      const path=[[s*.081,.476,.008],[s*.069,.47,.057],[s*.035,.461,.092],[-.017,.442,.126]]
      sweep('#ca392e',path,.018,.012,[s,.5,1])
      sweep('#f27f4a',path.map(([x,y,z])=>[x,y+.007,z+.009]),.0017)
      grid(5,19,(u,t)=>{
        const x=-.019+s*(.042*t+.011*sin(PI*t))+(u-.5)*(.044+.012*sin(PI*t))
        const y=.445-.079*t+(u-.5)*t*s*.022
        const z=.131+.041*t+.007*cos((u-.1)*5)+.01*sin(t*3.4)
        return [vec(x,y,z),blend('#c9322c','#ff7548',.39+.26*cos(u*5)+.14*sin(t*6))]
      })
      sweep('#fbc28a',[[-.014+s*.028,.389,.172],[-.02+s*.042,.383,.176],[-.026+s*.055,.377,.172]],.0015,.0015)
    }
    oval('#dc3f30',-.017,.439,.137,.026,.021,.016,.286)
    sweep('#f9764a',[[-.031,.454,.148],[-.019,.439,.153],[-.011,.423,.147]],.002)
  })
}
function embroidery(){
  return sculpt('아침 해와 커피잔 자수',({oval,sweep,panel})=>{
    oval(sun,0,.223,.165,.029,.029,.004)
    for(let j=0;j<7;j++){
      const a=PI*j/6
      sweep(sun,[[.037*cos(a),.223+.037*sin(a),.166],[.046*cos(a),.223+.046*sin(a),.166]],.002,.001,[0,0,1],false,2,5)
    }
    panel(cream,[[-.04,.216,.171],[-.027,.184,.171],[.027,.184,.171],[.04,.216,.171]])
    sweep(cream,[[.035,.212,.17],[.052,.209,.17],[.049,.196,.17],[.031,.195,.17]],.003)
    sweep(cream,[[-.039,.178,.17],[.039,.178,.17]],.003,.002,[0,0,1],false,2,6)
  },display)
}

// 표정의 기본형과 각 모프를 같은 얼굴 윤곽에 맞춰 눈을 감거나 웃을 때도 이음새를 유지한다.
const portraits={
  reader:{skin:'#ecaa78',rosy:'#f08967',tone:.16,cheek:.017,jaw:.023,chin:-.003,eye:.023,tilt:-.002,brow:.12,nose:.006,iris:'#3c4637'},
  seoyun:{skin:'#ffd4ad',rosy:'#fc877d',tone:.064,cheek:.011,jaw:-.04,chin:-.006,eye:.095,tilt:.003,brow:.16,nose:.002,iris:'#834026'},
  driver:{skin:'#bc7752',rosy:'#da8060',tone:.29,cheek:.045,jaw:.119,chin:-.003,eye:-.167,tilt:-.006,brow:.41,nose:.008,iris:'#3c2223'},
  flowers:{skin:'#f4ba8c',rosy:'#f87e60',tone:.25,cheek:.054,jaw:.07,chin:.006,eye:-.112,tilt:-.003,brow:-.02,nose:.004,iris:'#784225'},
  studio:{skin:'#c4876d',rosy:'#d97876',tone:.26,cheek:.031,jaw:.093,chin:-.004,eye:-.17,tilt:-.004,brow:.19,nose:.006,iris:'#37242c'},
  office:{skin:'#ffdcca',rosy:'#fa9687',tone:.13,cheek:-.012,jaw:-.036,chin:.002,eye:-.045,tilt:.006,brow:.01,nose:.003,iris:'#383143'},
  cycling:{skin:'#b4653e',rosy:'#d68654',tone:.381,cheek:-.011,jaw:.051,chin:-.008,eye:-.072,tilt:.003,brow:.19,nose:.007,iris:'#4d2d1d'}
}
const bell=t=>Math.exp(-t*t)
function features(actor,role){
  const cfg=portraits[role]
  const tone=new T.Color(cfg.skin),pink=new T.Color(cfg.rosy),eyeColor=new T.Color(cfg.iris)
  const mature=role==='driver'||role==='studio'
  for(const name of ['face','eyes','iris','brows','smile']){
    const mesh=actor.head.getObjectByName(name)
    mesh.geometry=shared(role+name,()=>{
      const geo=mesh.geometry.clone(),{position,color}=geo.attributes,c=new T.Color()
      for(const p of [position,...(geo.morphAttributes.position||[])]){
        for(let i=0;i<p.count;i++){
          const x=p.getX(i),y=p.getY(i),z=p.getZ(i),u=Math.abs(x)
          const front=T.MathUtils.smoothstep(z,.038,.113),jaw=T.MathUtils.smoothstep(-y,.066,.162)
          const nose=front*bell(x/.021)*bell((y+.065)/.03)
          const cheek=bell((y+.073)/.046)
          const eye=bell((y+.029)/.032)*front
          const brow=name==='brows'?(y-.013)*cfg.brow+.003*sin(x*34):0
          const yEye=(y+.031)*cfg.eye+cfg.tilt*T.MathUtils.smoothstep(u,.029,.095)
          p.setXYZ(i,x*(1+cfg.cheek*cheek+cfg.jaw*jaw+cfg.nose*nose*14),
            y+cfg.chin*jaw+eye*yEye+brow,z+cfg.nose*nose+cfg.cheek*.042*front*cheek+brow*.12)
          if(p!==position)continue
          c.fromBufferAttribute(color,i)
          if(name==='face'){
            c.lerp(tone,cfg.tone).lerp(pink,.164*front*bell((u-.071)/.039)*cheek)
            if(mature)c.lerp(new T.Color('#725046'),.112*jaw*front)
          }else if(name==='iris'&&c.g<.58)c.lerp(eyeColor,.26)
          else if(name==='smile')c.lerp(new T.Color('#923d42'),.12)
          else if(name==='brows'&&mature)c.lerp(new T.Color('#696167'),.42)
          color.setXYZ(i,c.r,c.g,c.b)
        }
      }
      geo.computeVertexNormals()
      return geo
    })
  }
  // 피부가 드러난 팔과 손도 얼굴색에 맞춘다.
  for(const [j,hand] of [actor.handL,actor.handR].entries()){
    tintGeometry(hand.children[0],role+'손'+j,c=>c.lerp(tone,cfg.tone))
  }
  for(const part of actor.root.children)if(part.name==='forearm'){
    tintGeometry(part,role+'팔',c=>c.lerp(tone,cfg.tone))
  }
  if(mature)actor.head.add(shared(role+'웃음선',()=>smileLines(actor.head)).clone())
}

// 굽은 뺨 표면의 깊이를 찾아 미소선의 각 점에 적용한다.
function smileLines(head){
  const vertices=head.getObjectByName('face').geometry.attributes.position
  function surface(x,y){
    let min=Infinity,depth=0
    for(let k=0;k<52*77;k++){
      const z=vertices.getZ(k)
      if(z<.046)continue
      const d=(vertices.getX(k)-x)**2+(vertices.getY(k)-y)**2
      if(d<min){depth=z;min=d}
    }
    return [x,y,depth+.002]
  }
  return sculpt('따뜻한 눈웃음',({sweep})=>{
    for(const s of [-1,1]){
      for(const row of [[[.029,-.084],[.042,-.09],[.051,-.105],[.056,-.116]],[[.039,-.053],[.057,-.059],[.077,-.053],[.092,-.044]],[[.093,-.039],[.104,-.045],[.112,-.049]]]){
        sweep('#c27d5c',row.map(([x,y])=>surface(s*x,y)),.00102,.00091,[0,0,1],true,11,5)
      }
    }
  })
}

// 같은 표정 리그를 쓰되 두상에 맞춘 머리카락과 옷은 인물별로 한 번만 만든다.
function baseActor(outfit,woman){
  const a=makeMinjae(outfit)
  if(woman){
    const head=shared('여성 표정',()=>makeSora().head)
    for(const name of ['face','eyes','iris','brows','smile'])a.head.getObjectByName(name).geometry=head.getObjectByName(name).geometry
  }
  a.head.getObjectByName('tousled hair').removeFromParent()
  return a
}

function coiffure(role){
  const florist=role==='flowers',studio=role==='studio',office=role==='office'
  const driver=role==='driver',cyclist=role==='cycling',short=driver||cyclist
  const [base,lit,gloss]={
    reader:['#5f3022','#b56739','#dd8d59'],
    flowers:['#60313b','#a54f36','#d28d59'],
    office:['#181927','#352839','#734751'],
    studio:['#292432','#554a54','#ada5a4'],
    driver:['#242633','#4e4d53','#a79886'],
    cycling:['#452729','#77402a','#d49155']
  }[role]
  return sculpt('정돈한 머리와 옆머리 결',({grid,sweep})=>{
    const length=role==='reader'?.121:short?.079:florist?.169:studio?.115:.262
    grid(72,27,(u,v)=>{
      const a=(u-.5)*tau,side=T.MathUtils.smoothstep(Math.abs(a),.67,1.411)
      const angle=Math.min(1,v/.64)*PI/2
      const drape=Math.max(0,(v-.64)/.36)
      const r=(.162+.011*side+.0027*cos(19*a+3*v)+side*length*.064*sin(PI*drape))*sin(angle)
      const y=.036+(.159+(short?-.029:.011))*cos(angle)-drape*(side*(length+.014*cos(8*a))+.002)
      const x=r*sin(a+.021*sin(9*a))
      const z=-.018+(r+.006)*cos(a)-.018*drape*side
      return [vec(x,y,z),blend(base,lit,.213+.63*cos(angle)+.129*cos(24*a-.6*v)+.37*bell((y-.121)/.027))]
    })
    function lock(pts,w,d,axis,n,grey=false){
      sweep((t,a)=>{
        const face=Math.max(0,cos(a))
        return blend(base,lit,.31+.49*face+.131*cos(3*a+t*5)).lerp(new T.Color(gloss),
          grey?.31:.25*face*bell((t-.45-.025*cos(n))/.093))
      },pts,w,d,axis,t=>.004+sin(t*PI)**.618*(1.21-.42*t),18,9)
    }
    for(const s of [-1,1]){
      if(!short)for(let j=0;j<6;j++){
        const a=1.034+j*.387
        const path=[[.06,.157,0],[.149,.091,-.006],[.169,.011,-.014],
          [.175,-length*.547,-.018],[florist?.189:.159,-length+.011*cos(j),-.018]]
        const curve=path.map(([r,y,z],k)=>[s*r*sin(a+.051*sin(k+j)),y,z+r*cos(a)])
        lock(curve,.047,.018,[s*sin(a),0,cos(a)],j,(studio||driver)&&j===1)
        if(!short)sweep(j===1&&studio?'#c1b9b6':gloss,curve.map(([x,y,z])=>[x+.014*sin(a)*s,y+.006,z+.016*cos(a)]),
          .0016,.0015,[s,0,.39],true,14,6)
      }
      if(florist||studio){
        for(let j=0;j<4;j++){
          const z=.056-.038*j
          lock([[s*.13,.058,z+.021],[s*.156,-.023,z+.017],[s*.164,-length+.059,z],[s*.183,-length+.028,z-.03],[s*.159,-length+.003,z-.054]],
            .022,.018,[s,.18,.52],j,studio&&j===2)
        }
      }
      if(short){
        for(let j=0;j<6;j++){
          const a=1.02+j*.26
          const x=s*.162*sin(a),z=.172*cos(a)-.014
          const path=[[x*.928,.105,z+.028],[x,.047,z+.008],[x*.974,.006,z],[x*.946,-.044-.012*cos(a),z-.034]]
          lock(path,.029,.013,[s,0,.32],j,driver&&j<=2)
          if(driver)sweep('#8b8081',path.map(([u,v,w])=>[u+.011*s,v,w]),.0014,.0011,[s,0,0],true,13,4)
        }
      }
    }
    for(let i=0;i<9;i++){
      const x=(i-4)*.03
      const y=office?.016:short?.041:.013+.043*bell((x+.022)/.047)
      const end=office?x+.003:studio?x-.029:x+.012
      const z=.161-.064*(x/.128)**2
      lock([[studio?.079:-.034,short?.091:.175,.026],[x*.54,.122,z*.82],[x,.07,z],[end,y+.008*cos(i),z-.013]],
        office?.024:.033,.014,[0,.17,1],i,studio&&(i===2||i===5))
    }

  })
}

function headgear(role){
  return sculpt('모자와 안경',({shell,oval,sweep,panel,grid})=>{
    if(role==='driver'){
      shell(navy,[[.066,.168,.171,-.013],[.081,.185,.185,-.011],[.144,.181,.187,-.015],
        [.179,.153,.154,-.014],[.199,.086,.082,-.015],[.204,.008,.008]],42)
      shell(teal,[[.069,.187,.188,-.009],[.103,.187,.188,-.009]],42)
      shell('#e5bc79',[[.102,.187,.189,-.009],[.107,.187,.189,-.009]],42)
      oval('#182a42',0,.062,.147,.178,.012,.117,0,36,7)
      oval('#e5bc79',0,.135,.169,.039,.032,.01)
      oval(navy,0,.135,.177,.034,.027,.008)
      for(const s of [-1,1]){
        oval('#daa857',s*.155,.086,.094,.01,.009,.007)
        sweep(teal,[[s*.051,.186,.04],[s*.096,.167,.123],[s*.104,.115,.142]],.002)
      }
      panel(cream,[[-.018,.128,.187],[.018,.128,.187],[.018,.148,.187],[-.018,.148,.187]])
      for(const x of [-.008,.008])panel(navy,[[x-.005,.135,.188],[x+.005,.135,.188],[x+.005,.145,.188],[x-.005,.145,.188]])
      for(const s of [-1,1])oval(cream,s*.012,.124,.187,.004,.005,.001)
    }else if(role==='cycling'){
      // 헬멧 표면의 골과 통풍구를 하나의 단면으로 이어 반짝이는 틈을 없앤다.
      grid(144,32,(u,v)=>{
        const a=(u-.5)*PI,b=v*PI
        const channel=T.MathUtils.smoothstep(cos(a*20+PI),.353,.918)
        const vents=channel*T.MathUtils.smoothstep(sin(b),.112,.334)
        const layer=.003*cos(a*20)-.009*vents
        const p=vec((.196+layer)*sin(a),.067+(.178+layer)*cos(a)*sin(b),-.017+(.218+layer)*cos(a)*cos(b))
        const c=blend(Math.abs(a)<.131?'#ffd259':'#36c4ac','#213a48',vents)
        return [p,c]
      })
      shell('#172f39',[[.046,.18,.205,-.017],[.053,.193,.218,-.017],[.069,.201,.224,-.017],[.076,.201,.224,-.017],[.081,.186,.196,-.017]],64)
      oval('#14353b',0,.055,-.222,.081,.025,.015)
      oval('#ef5636',0,.06,-.233,.045,.009,.005)
      for(const s of [-1,1]){
        sweep(navy,[[s*.148,.071,.084],[s*.143,-.043,.053],[s*.111,-.118,.049],
          [s*.043,-.166,.053],[0,-.168,.065]],.009,.005,[s,0,0])
        sweep(navy,[[s*.161,.066,-.095],[s*.148,-.052,-.052],[s*.123,-.099,.047]],.009,.005,[s,0,0])
        oval('#f5a341',s*.126,-.092,.049,.012,.016,.011)
      }
    }else if(role==='studio'){
      for(const s of [-1,1]){
        const ring=[]
        for(let j=0;j<=28;j++)ring.push([s*(.059+.049*cos(tau*j/28)),-.031+.045*sin(tau*j/28),.155-.009*cos(tau*j/28)])
        sweep('#704438',ring,.004,.003,[0,0,1],false,38,7)
        sweep('#c2915f',[[s*.107,-.026,.15],[s*.139,-.019,.091],[s*.154,-.029,.006]],.0034)
        sweep('#ecd599',[[s*.037,.009,.158],[s*.065,.013,.155],[s*.095,.002,.148]],.002)
        oval('#f7d27e',s*.111,-.026,.149,.006,.004,.004)
      }
      sweep('#c7884e',[[-.012,-.024,.164],[0,-.019,.17],[.012,-.024,.164]],.003)
    }else if(role==='reader'){
      // 스물여덟 살 서점 직원. 구리빛 단발에 솔잎색 베레모와 황동 책갈피 핀.
      oval('#236152',-.017,.149,-.018,.202,.079,.197,.14,26,14)
      shell('#194c42',[[.093,.173,.171,-.016],[.108,.184,.178,-.016],[.134,.187,.184,-.016]],30)
      oval('#144a40',-.017,.225,-.014,.014,.019,.012)
      for(const side of [-1,1]){
        oval('#ffce7b',side*.132,.129,.118,.017,.018,.014)
        oval('#f9c274',side*.157,-.083,.013,.009,.016,.009)
      }
    }else if(role==='flowers'){
      for(let j=0;j<5;j++){
        const a=j*tau/5
        oval('#ffe1b2',-.146+.021*cos(a),.049+.023*sin(a),.116,.017,.011,.01,a)
      }
      oval('#df6c35',-.146,.049,.128,.011,.011,.009)
      oval('#69a351',-.126,.083,.126,.012,.025,.009,-.53)
      oval('#8cb75b',-.172,.046,.104,.022,.011,.008,.4)
    }
  })
}

function clothes(role){
  const driver=role==='driver',studio=role==='studio',office=role==='office'
  const reader=role==='reader'
  const coat=reader?'#4c8366':driver?'#223c5a':studio?'#583c55':office?'#4c5a79':'#da6334'
  const trim=reader?'#adcc8b':driver?'#77bdc2':studio?'#b18ca5':office?'#8fa7bd':'#ffce62'
  const shirt=reader?'#ffedce':driver?'#9ed2e1':studio?'#dfb7a8':cream
  const skin=reader?'#f1b585':driver?'#dfa176':studio?'#edb392':office?'#fac7a2':'#e19466'
  const body=sculpt('외출복',({grid,shell,panel,sweep,oval})=>{
    shell(skin,[[.41,.069,.062],[.468,.057,.056],[.536,.055,.056],[.604,.064,.059,.009]])
    shell(shirt,[[-.082,.168,.126],[-.016,.169,.124],[.152,.147,.119],[.303,.181,.131],
      [.37,.18,.12],[.405,.181,.114],[.426,.164,.106],[.444,.126,.092],[.469,.073,.071],[.482,.061,.064]],36)
    const rows=[
      [-.087,.174,.134,.22],[-.072,.183,.138,.213],[.027,.186,.136,.173],
      [.17,.167,.129,.081],[.236,.187,.145,.19],[.319,.202,.148,.36],
      [.402,.215,.123,.56],[.445,.153,.086,.57],[.464,.087,.081,.5]
    ]
    const zip=role==='cycling'
    grid(52,rows.length-1,(u,_v,j)=>{
      const [y,w,d,open]=rows[j],a=zip?u*tau:open+(tau-2*open)*u
      const crease=(.0026*sin(11*a+j*.58)+.0015*cos(19*a-1.7*j))*(driver?.61:1)
      return [vec((w+crease)*sin(a),y,(d+crease)*cos(a)),blend(coat,trim,.056+.041*sin(9*a+j*.2))]
    })
    if(zip){
      shell(teal,[[.417,.119,.099],[.447,.092,.082],[.48,.081,.075]])
      for(const h of [.25,.29])shell(cream,[[h,.206,.151],[h+.021,.211,.151]])
      const path=rows.map(([y,,d])=>[0,y,d+.005])
      sweep(navy,path,.007,.003)
      oval(cream,0,.393,.129,.006,.018,.004)
      for(const s of [-1,1])sweep(teal,[[s*.079,.437,.071],[s*.137,.433,.081],[s*.168,.406,.087]],.014,.008,[0,1,.36],true)
      return
    }
    const neck=studio?'#ba7979':shirt
    shell(neck,[[.402,.14,.122],[.433,.127,.115],[.449,.119,.108],[.478,.085,.083],[.485,.069,.067]],32)
    // 양쪽 깃이 셔츠에서 살짝 들려 올라와 넥타이 뒤로 접힌다.
    shell(shirt,[[.21,.034,.134],[.25,.065,.143],[.335,.1,.148],[.402,.119,.143],[.432,.109,.129],[.458,.09,.103],[.479,.065,.077]],32)
    if(driver)shell('#86b2c2',[[.465,.078,.084],[.472,.078,.082],[.486,.069,.077],[.495,.063,.062]],28)
    for(const s of [-1,1]){
      const edge=rows.map(([y,w,d,a])=>[s*w*sin(a),y,d*cos(a)+.005])
      sweep(trim,edge,.005,.003)
      const collar=driver?'#d7f3f7':shirt
      grid(14,10,(u,v)=>{
        const turn=u*(1-u),fold=sin(v*PI)
        const x=(.014+.023*(1-v))*(1-u)+(.067+.039*v)*u
        const y=.486-.068*v-.032*u*v-.014*u+.005*fold
        const z=.08+.074*v-.055*u*v+.014*fold+.024*turn
        return [vec(s*x,y,z),blend(driver?'#5f93a5':'#a57255',collar,.73+.57*turn-.13*u-.12*v)]
      })
      if(driver){
        // 조끼 어깨선과 금속 단추
        sweep('#385973',[[s*.075,.459,.03],[s*.128,.449,.048],[s*.161,.439,.044],[s*.179,.426,.013]],.019,.009,[0,1,0],t=>.75+.25*sin(PI*t),13,12)
        oval('#e8bc6c',s*.111,.46,.043,.009,.005,.009)
      }
      if(office||studio){
        panel(trim,[[s*.077,.441,.091],[s*.131,.408,.124],[s*.093,.368,.145],[s*.122,.352,.134],[s*.017,.198,.143]])
        panel(coat,[[s*.086,.432,.094],[s*.12,.408,.125],[s*.082,.368,.148],[s*.109,.352,.137],[s*.016,.205,.147]])
      }
      sweep(trim,[[s*.078,.08,.13],[s*.107,.092,.11],[s*.149,.116,.074]],.005)
    }
    for(const y of [.052,.119,.182])oval('#d3a76a',0,y,.145,.008,.008,.006)
    if(driver){
      shell('#1d4a58',[[.382,.012,.004,.154],[.396,.019,.008,.155],[.423,.026,.006,.154],[.427,.02,.004,.149]],14)
      shell('#285e68',[[.246,.001,.002,.147],[.272,.022,.005,.15],[.374,.012,.005,.153],[.397,.01,.004,.155]],16)
      for(let i=0;i<3;i++)sweep('#d5ab67',[[-.013,.297+.025*i,.156],[.013,.309+.025*i,.156]],.0016,.001)
      panel(cream,[[.078,.272,.145],[.147,.272,.106],[.147,.311,.106],[.078,.311,.145]])
      for(const y of [.285,.295])sweep(teal,[[.09,y,.142],[.14,y,.117]],.002)
    }else if(office){
      for(const s of [-1,1])sweep('#347f89',[[s*.065,.467,.063],[s*.073,.401,.139],[s*.044,.316,.167],[0,.194,.161]],.007,.003)
      panel(cream,[[-.045,.091,.164],[.045,.091,.164],[.045,.193,.164],[-.045,.193,.164]])
      panel(teal,[[-.045,.169,.165],[.045,.169,.165],[.045,.193,.165],[-.045,.193,.165]])
      oval('#e0a482',-.011,.142,.166,.011,.014,.004)
      for(let i=0;i<2;i++)sweep(navy,[[-.021,.104+.011*i,.166],[.022,.104+.011*i,.166]],.0017)
    }else if(reader){
      sweep('#8b4d2e',[[-.152,.443,.06],[-.061,.299,.164],[.087,.142,.158],[.165,.053,.081]],.019,.008)
      for(let i=0;i<3;i++)oval('#ffdb96',.083,.338-.025*i,.146,.01,.01,.009)
      panel('#ffedd2',[[-.148,.16,.141],[-.049,.16,.168],[-.056,.228,.168],[-.147,.223,.141]])
      panel('#b75e35',[[-.129,.202,.154],[-.07,.202,.17],[-.075,.271,.168],[-.13,.267,.151]])
    }else{
      shell('#ba7979',[[.438,.106,.092],[.474,.09,.077],[.495,.073,.067]])
      oval('#d0a371',.12,.34,.121,.036,.036,.008)
      oval('#43344a',.12,.34,.131,.028,.028,.005)
      oval('#95c0b9',.12,.34,.138,.015,.015,.003)
      oval(cream,.114,.346,.14,.005,.005,.002)
    }
  })
  const sleeves=driver?'#a0cdda':coat
  const upper=sculpt('의복 소매',({shell,sweep})=>{
    shell((j,a)=>blend(sleeves,trim,.15+.1*cos(5*a+j*.68)),[
      [-.328,.061,.067],[-.308,.069,.073],[-.29,.073,.074],[-.279,.068,.071],
      [-.264,.073,.076],[-.239,.074,.074],[-.181,.07,.074],[-.096,.076,.083],
      [-.055,.08,.086],[-.017,.081,.086],[.012,.075,.079],[.031,.066,.071],
      [.045,.048,.055],[.056,.027,.031],[.06,.002,.002]
    ],28)
    if(driver){
      sweep('#6ba1b6',[[.003,.034,.07],[.009,.013,.079],[.016,-.039,.085],[.009,-.114,.082]],.0018,.002,[0,0,1],true,12,5)
      shell('#7aadbd',[[-.298,.072,.074],[-.295,.073,.075]])
    }
    if(role==='cycling')shell(cream,[[-.31,.071,.078],[-.289,.078,.082]])
  })
  const lower=sculpt('아랫소매와 단추',({shell,oval})=>{
    oval(sleeves,0,.005,0,.073,.067,.073,0,26,15)
    shell((j,a)=>blend(sleeves,trim,.136+.087*cos(5*a+j*.49)),[
      [-.236,.045,.047],[-.21,.049,.049],[-.2,.055,.054],[-.185,.053,.052],[-.15,.06,.06],
      [-.095,.068,.067],[-.058,.072,.068],[-.046,.069,.066],[-.033,.072,.072],[0,.073,.073]
    ])
    shell(driver?'#badde6':trim,[[-.247,.044,.046],[-.244,.05,.05],[-.219,.054,.054],[-.214,.052,.052]])
    if(driver)shell('#699baf',[[-.241,.051,.051],[-.238,.052,.052]])
    oval(skin,0,-.248,0,.035,.034,.034)
    oval(cream,.049,-.227,.003,.005,.006,.006)
  })
  if(driver){
    // 조끼와 같은 폭의 짧은 어깨선을 잡고, 소매 끝과 손목은 그대로 둔다.
    upper.geometry.scale(.806,1,.83)
    const arm=lower.geometry,vertices=arm.attributes.position
    for(let i=0;i<vertices.count;i++){
      const s=1-.154*T.MathUtils.smoothstep(vertices.getY(i),-.215,-.067)
      vertices.setX(i,vertices.getX(i)*s);vertices.setZ(i,vertices.getZ(i)*s)
    }
    arm.computeVertexNormals()
  }
  return {body,upper:upper.geometry,lower:lower.geometry}
}

function dressApron(actor,florist){
  const body=actor.root.getObjectByName('body')
  body.getObjectByName('민재 명찰').removeFromParent()
  tintGeometry(body.getObjectByName('shirt'),florist?'꽃집 앞치마':'서윤 앞치마',c=>{
    if(c.g>c.r*1.45&&c.b>c.r){
      const tone=.46+3.71*c.g
      c.set(florist?'#51794c':teal).multiplyScalar(tone)
    }
  })
  if(florist){
    for(const part of actor.root.children)if(part.name==='sleeve'){
      tintGeometry(part,'산호색 꽃집 소매',c=>c.lerp(new T.Color('#f09764'),.72))
    }
    body.add(shared('flowers pocket',()=>sculpt('꽃집의 앞주머니',({oval,sweep,panel})=>{
      for(let j=0;j<3;j++){
        const x=.043*(j-1),y=.222+.022*cos(j*3)
        sweep('#31522d',[[x,y,.162],[x*.45,.119,.164]],.003)
        for(let k=0;k<5;k++)oval(j===1?'#fff1d9':'#ef895e',x+.019*cos(k*tau/5),y+.019*sin(k*tau/5),.168,.014,.008,.005,k*tau/5)
        oval(sun,x,y,.171,.009,.009,.006)
      }
      panel('#729c68',[[-.079,.085,.174],[.079,.085,.174],[.081,.173,.174],[-.081,.173,.174]])
      sweep('#e9c889',[[-.085,.17,.176],[.085,.17,.176]],.004,.003)
    })).clone())
  }else{
    body.add(shared('cup',embroidery).clone())
    const tag=shared('서윤 명찰',()=>decal((g,w,h)=>{
      g.fillStyle='#ffc65f';g.fillRect(0,0,w,h)
      g.fillStyle='#fff2d1';g.fillRect(6,6,w-12,h-12)
      words(g,'서윤',w/2,h/2,99,teal,238)
    },288,133))
    plane(body,tag,.039,.305,.167,.107,.049).rotation.y=.15
  }
}

export function makeBarista(outfit='cafe'){
  const cafe=outfit==='cafe',a=baseActor(cafe?'apron':'street',true)
  a.root.name='한서윤'
  features(a,'seoyun')
  a.head.add(shared('hair',bun).clone())
  const body=a.root.getObjectByName('body')
  body.add(shared('scarf',scarf).clone())
  if(cafe)dressApron(a,false)
  else{
    for(const part of [body.getObjectByName('shirt'),...a.root.children.filter(o=>o.name==='sleeve')]){
      tintGeometry(part,'밀크티 재킷'+part.name,c=>{
        if(c.b>c.r*1.25){
          const fold=.53+.84*c.b
          c.set('#bc7141').multiplyScalar(fold)
        }
      })
    }
  }
  return a
}

const roles=['driver','flowers','minjae','studio','office','cycling','reader']
const names=['첫차 기사님','꽃집 사장님','민재','사진관 사장님','새내기 직장인','자전거 손님','서점 직원']
export function makeGuest(i){
  const role=roles[i]
  if(i===2){
    const actor=makeMinjae('street')
    actor.root.getObjectByName('body').add(shared('별빛 배지',()=>sculpt('야간조 기념 배지',({oval,panel})=>{
      oval(teal,.111,.279,.127,.031,.031,.007)
      for(let j=0;j<8;j++){
        const p=k=>{
          const a=k*PI*.25,r=k%2?.008:.026
          return [.111+cos(a)*r,.279+sin(a)*r,.137]
        }
        panel(sun,[[.111,.279,.137],p(j),p(j+1)])
      }
    })).clone())
    return actor
  }
  const actor=baseActor(i===1?'apron':'shirt',i===1||i===3||i===4||i===6)
  actor.root.name=names[i]
  features(actor,role)
  actor.head.add(shared(role+'hair',()=>coiffure(role)).clone())
  if(i!==4)actor.head.add(shared(role+'gear',()=>headgear(role)).clone())
  if(i===1)dressApron(actor,true)
  else{
    const kit=shared(role+'wear',()=>clothes(role))
    const body=actor.root.getObjectByName('body')
    body.getObjectByName('shirt').removeFromParent()
    body.add(kit.body.clone())
    for(const part of actor.root.children){
      if(!(part instanceof T.Mesh))continue
      if(role==='driver'&&['upper leg','lower leg'].includes(part.name)){
        part.scale.x=part.name==='upper leg'?1.105:1.137
        part.scale.z=1.066
      }
      if(part.name==='sleeve')part.geometry=kit.upper
      if(part.name==='forearm'&&i!==5)part.geometry=kit.lower
    }
  }
  return actor
}

