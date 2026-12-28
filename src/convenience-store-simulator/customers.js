import * as T from './vendor/three.module.js'
import {makeMinjae,sculpt} from './minjae.js'

const pi=Math.PI, {sin,cos,pow,abs}=Math, {clamp,lerp:mix,smoothstep}=T.MathUtils
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
const F=[0,0,1], B=[0,0,-1], U=[0,1,0]
const pearl='#fff4dc', brass='#ffb750', coal='#282232'
const glint=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
const swatches=new Map()
function shade(c){
  if(typeof c!=='string')return c
  if(!swatches.has(c))swatches.set(c,new T.Color(c))
  return swatches.get(c)
}
const blend=(a,b,f)=>shade(a).clone().lerp(shade(b),f)
const bell=x=>Math.exp(-x*x)
const arc=t=>Math.max(0,sin(pi*t))
const guests=[
  {name:'하늘',scale:.992,skin:'#ffbf94',hair:'#492b29',light:'#904b34',iris:'#b15b24',
    jacket:'#f67928',dark:'#b84520',pants:'#34547b',trim:'#fff3d3',eyes:1.16,slant:.004,brow:.007,jaw:1},
  {name:'준',scale:1.036,skin:'#f7bb92',hair:'#24202b',light:'#655868',iris:'#477e79',
    jacket:'#49bba9',dark:'#126f76',pants:'#244767',trim:'#d6ffde',eyes:.96,slant:.001,brow:.004,jaw:.96},
  {name:'유리',scale:.957,skin:'#ffcca6',hair:'#753e30',light:'#dd7942',iris:'#894879',
    jacket:'#af7ddc',dark:'#724caa',pants:'#e2c39b',trim:'#ffeddd',eyes:1.23,slant:.007,brow:.011,jaw:.955},
  {name:'세찬',scale:1.027,skin:'#d58d60',hair:'#302024',light:'#995c3f',iris:'#784b2d',
    jacket:'#ffbc25',dark:'#bb6419',pants:'#293d55',trim:'#fff9dc',eyes:.9,slant:.012,brow:.013,jaw:1.07},
  {name:'미소',scale:.953,skin:'#f9ba98',hair:'#817776',light:'#ebe0d3',iris:'#935438',
    jacket:'#dc5d72',dark:'#9c344f',pants:'#5a4556',trim:'#ffdc94',eyes:.76,slant:-.003,brow:.005,jaw:1.14},
  {name:'진우',scale:1.014,skin:'#edac7b',hair:'#30222a',light:'#876359',iris:'#536c99',
    jacket:'#437ac5',dark:'#1b4387',pants:'#414c61',trim:'#b8d8ff',eyes:.9,slant:.006,brow:.002,jaw:1.04}
]

// 손님은 여섯 명씩 순환한다. 오프닝의 점장님은 그 순번에 포함하지 않는다.
const OWNER=guests.length
const people=[...guests,{
  name:'점장님',scale:.985,skin:'#fbc79f',hair:'#503033',light:'#b77452',iris:'#92502c',
  jacket:'#fff6e8',dark:'#d8b689',pants:'#293b45',trim:brass,eyes:.99,slant:.005,brow:.009,jaw:1.044
}]

// 얼굴, 눈꺼풀, 홍채와 입술을 같은 곡면 위에 올려 옆에서도 윤곽이 이어진다.
function portrait(person){
  const {skin,jaw}=person
  function section(y){
    const h=clamp((y+.171)/.339,0,1)
    const skull=Math.sqrt(4*h*(1-h))
    const w=skull*(.154+.004*sin(pi*h)+.014*(h-.55))
    const jawline=1+(jaw-1)*bell((y+.093)/.057)-.14*bell((y+.155)/.043)
    return [w*jawline,skull*(.149+.01*h),.054*(1-h)**3-.014*h]
  }
  function features(x,y){
    const nose=.012*bell(x/.017)*bell((y+.043)/.051)+.019*bell(x/.021)*bell((y+.073)/.016)
    const cheek=.0055*bell((abs(x)-.078)/.038)*bell((y+.076)/.035)
    const socket=.0041*bell((abs(x)-.064)/.035)*bell((y+.032)/.021)
    return nose+cheek-socket+.004*bell(x/.034)*bell((y+.111)/.019)
  }
  function front(x,y,depth=0){
    const [w,r,z]=section(y)
    return z+r*Math.sqrt(Math.max(0,1-(x/w)**2))+features(x,y)+depth
  }
  function face({grid,oval,sweep}){
    // 얼굴 중앙의 코·눈가에 정점을 집중하고 머리카락 아래쪽은 성기게 그린다.
    grid(52,40,(u,v)=>{
      const y=mix(-.171,.168,v),[w,r,z]=section(y),q=2*u-1
      const a=pi*q*(.53+.47*q*q)
      const x=w*sin(a),c=Math.max(0,cos(a))
      const cheek=bell((abs(x)-.087)/.035)*bell((y+.071)/.024)
      const warmth=.58*cheek+.32*bell(x/.023)*bell((y+.074)/.018)
      const color=blend(skin,'#f17870',c*warmth)
      const brow=bell((abs(x)-.062)/.04)*bell((y+.014)/.021)
      const glow=bell(x/.025)*bell((y+.063)/.034)+cheek*.43
      color.lerp(shade('#873d39'),.24*bell((y+.162)/.025)+.23*bell((y-.069)/.049)+c*.21*brow)
      color.lerp(shade('#ffe4bc'),c*.27*glow)
      return [V(x,y,z+r*cos(a)+(c>0?features(x,y):0)),color]
    })
    const shadow=blend(skin,'#7b3028',.55)
    for(const s of [-1,1]){
      oval(skin,s*.15,-.041,-.016,.029,.043,.026,-s*.18,10,7)
      oval(shadow,s*.161,-.042,.002,.012,.024,.009,-s*.23,8,5)
      sweep(skin,[[.17*s,-.055,.008],[.17*s,-.028,.013],[.158*s,-.023,.012]],.0036,.003,F,true,7,5)
      const x=.011*s,y=-.084
      oval('#b4614e',x,y,front(x,y,.001),.0034,.0012,.0012,.17*s,7,4)
      if(person===people[4]){
        oval(pearl,s*.163,-.082,.001,.009,.011,.009,0,8,6)
        for(const j of [0,1]){
          const path=[.107,.118,.124].map((x,i)=>{
            const y=-.053-.006*j-.002*i
            return [s*x,y,front(x,y,.0013)]
          })
          sweep(shadow,path,.001,.001,F,true,5,4)
        }
      }
      if(person===people[0]){
        for(const [x,y] of [[.079,-.071],[.094,-.069],[.087,-.077]])
          oval('#d97954',x*s,y,front(x,y,.0011),.0015,.0015,.0015,0,6,4)
      }
    }
  }
  return {face,front}
}

function morphs(draw,targets){
  const mesh=draw()
  mesh.geometry.morphAttributes.position=targets.map(t=>draw(...t).geometry.attributes.position)
  mesh.updateMorphTargets()
  return mesh
}

// 홍채 이동, 눈감기, 말하기는 각 캐릭터 인스턴스에 따로 적용된다.
function makeEyes(i,front,highlights){
  const {iris,eyes,slant,brow,hair}=people[i]
  const lashes=i===0||i===2||i===OWNER
  const draw=(gaze=0,blink=0,raise=0)=>sculpt(highlights?'sparkle':'eyes',({grid})=>{
    for(const s of [-1,1]){
      const xc=.062+gaze*s*.009, yc=-.031
      const cut=u=>yc+slant*(u-.5)
      const upper=u=>cut(u)+.019*eyes*pow(arc(u),.76)
      const lower=u=>cut(u)-.014*eyes*pow(arc(u),.7)
      function point(x,y,d,c){
        const u=(x-.023)/.081
        const yy=mix(y,cut(u)+.003*arc(u),blink)
        return [V(x*s,yy,front(x,yy,d)),c]
      }
      if(highlights){
        // 홍채 아래쪽의 반사광과 동공 둘레를 부드럽게 연결한다.
        grid(24,12,(u,v)=>{
          const a=(u-.5)*pi,x=xc+.0202*sin(a),q=(x-.023)/.081
          const top=Math.min(upper(q),yc+.022*cos(a))
          const bottom=Math.max(lower(q),yc-.022*cos(a))
          const y=mix(bottom,top,v)
          const radius=Math.hypot((x-xc)/.0202,(y-yc)/.022)
          const color=blend(iris,'#231423',Math.min(v*1.13,1))
          color.lerp(shade('#ffc98e'),.62*bell((radius-.695)/.154)*bell((v-.18)/.21))
          color.lerp(shade('#22141d'),smoothstep(radius,.79,.975))
          color.lerp(shade('#150d19'),1-smoothstep(radius,.49,.625))
          return point(x,y,.0035,color)
        })
        for(const [dx,dy,r] of [[-.005,.006,.0049],[.007,-.006,.002],[.010,-.003,.0011]]){
          grid(10,1,(u,v)=>point(xc+s*dx+r*v*cos(2*pi*u),yc+dy+r*v*sin(2*pi*u),.0053,'#fffef7'))
        }
        continue
      }
      grid(24,5,(u,v)=>point(.023+.081*u,mix(lower(u),upper(u),v),.0018,blend('#fff8e9','#ae857b',v**4*.44+.17*(u*2-1)**4)))
      grid(25,1,(u,v)=>{
        const x=.023+.081*u
        const y=mix(upper(u),cut(u)+.003*arc(u),blink)
          +(v-.4)*(.001+.0047*pow(u,.47))*(1-.31*blink)
        return [V(x*s,y,front(x,y,.0072)),'#271821']
      })
      grid(16,1,(u,v)=>{
        const q=.44+.56*u
        return point(.023+.081*q,lower(q)+.002*u*v,.0062,'#864939')
      })
      if(lashes)for(let j=0;j<2;j++)grid(8,1,(u,v)=>{
        const q=.85+.07*j
        const x=.023+q*.081+.016*u
        return point(x,upper(q)+(.008-j*.002)*u+.0038*v*(1-u),.0069,'#32191b')
      })
      grid(18,1,(u,v)=>{
        const x=.024+.075*u, y=upper(.05+u*.91)+.006+.0015*v*arc(u)
        return [V(x*s,y,front(x,y,.0013)),'#bf7154']
      })
      grid(22,2,(u,v)=>{
        const x=.025+.083*u,y=.006+brow*(1-u)+.013*arc(u)-.004*u
          +(v-.52)*(.004+.006*arc(u))*(1-u**4)+raise*(.004+.007*arc(u))
        return [V(x*s,y,front(x,y,.0022)),blend(hair,'#361f21',v*.4)]
      })
    }
  },highlights?glint:undefined)
  return morphs(draw,highlights?[[-1],[1],[0,1]]:[[0,1,0],[0,0,1]])
}

function makeMouth(i,front){
  const neutral=[.005,.002,.004,.008,.009,.002,.007][i]
  const draw=(smile=0,talk=0,oh=0)=>sculpt('mouth',({grid})=>{
    const half=.032+.01*smile-.017*oh-.003*talk
    const gap=.004+.018*talk+.004*smile+.014*oh
    const color=['#c5736b','#bc5c58','#9c3e49','#b94553','#702433','#532031','#632337','#6e292c','#963930']
    grid(26,8,(u,v,k)=>{
      const q=2*u-1,x=q*half
      const smileY=neutral+.009*smile-.003*oh
      const mid=-.111+smileY*q*q+.0014*(i===5?q:0)-talk*.002
      const y=mid+(v-.55)*gap*(.17+.83*pow(arc(u),.73))
      return [V(x,y,front(x,y,.002)),color[k]]
    })
  })
  return morphs(draw,[[1],[0,1],[1,1],[0,0,1]])
}

function glasses({grid,sweep},i){
  const elder=i===4,owner=i===OWNER
  const frame=owner?'#204440':elder?'#723638':'#2f2a38'
  const z=x=>.17-2.12*x*x
  for(const s of [-1,1]){
    const ring=a=>{
      if(owner){
        const round=t=>Math.sign(t)*abs(t)**.81
        const x=s*(.067+.054*round(cos(a)))
        return [x,-.031+.035*round(sin(a))+.007*cos(a),z(x)]
      }
      const x=s*(.066+.054*cos(a))
      const y=(elder?-.04:-.031)+(elder?.038:.047)*sin(a)+.003*cos(a)
      return [x,y,z(x)]
    }
    const pts=Array.from({length:25},(_,k)=>ring(k*pi/12))
    sweep(frame,pts,elder||owner ? .0036 : .0048,.004,F,false,28,6)
    sweep(brass,[ring(0),[s*.134,-.027,.122],[s*.146,-.024,.056],[s*.154,-.012,-.014]],.003,.004,[s,0,0],false,12,5)
    grid(12,1,(u,v)=>{
      const [x,y,d]=ring(mix(.7,1.27,u))
      return [V(x,y+.0015*v,d+.0042),'#ffdda9']
    })
  }
  sweep(frame,[[-.013,-.031,.17],[0,-.027,.173],[.013,-.031,.17]],.0032,.0031,F,false,7,6)
}

function hair({grid,sweep,oval,shell,panel},i){
  const {hair,light,jacket,dark}=people[i]
  const low=blend(hair,'#170f1a',.35)
  const short=i!==2
  const crown=i===0||i===5 ? .136 : .19
  const silk=(t,a)=>{
    const top=Math.max(0,cos(a))
    const belt=bell((t-.48-.052*sin(a))/.095)
    return blend(low,hair,.4+.58*top).lerp(shade(light),.27*belt*top)
  }
  function lock(points,width=.023,depth=.012,normal=F,tip=.72,material=silk){
    if(i===0||i===5)points=points.map(([x,y,z])=>{
      const tuck=smoothstep(y,.017,.067)
      return [x*(1-.11*tuck),y-.012*tuck,z*(1-.19*tuck)]
    })
    sweep(material,points,width,depth,normal,t=>.008+pow(arc(t),tip)*(1.14-.29*t),width<.015?10:14,7)
  }
  // 머리카락 바탕과 겉결이 같은 가르마와 귀 주변 모양을 따른다.
  const profile=(a,t,thickness=0)=>{
    const c=cos(a),f=smoothstep(c,-.06,.97)
    const side=bell((abs(a)-1.54)/.32)
    const edge=-.118+.166*f+.102*side+.004*sin(9*a)
    const start=Math.acos(clamp((edge-.008)/crown,-1,1))
    const tilt=mix(start,.006,t)
    const angle=a+.18*t*sin(a*2+i)+.056*sin(4*a+t*4)
    const volume=.166+thickness+.0038*cos(7*a+3*t)+.0022*sin(16*a-1.8*t)
    const length=(i===OWNER ? .078 : short ? 0 : .153)*(1-t)**3*(1-f*f)
    return V(volume*sin(tilt)*sin(angle),.008+crown*cos(tilt)-length,
      -.021+volume*sin(tilt)*cos(angle)-length*.19)
  }
  grid(50,15,(u,t)=>{
    const a=2*pi*(u-.5),p=profile(a,t)
    const belt=bell((p.y-.097+.017*sin(a*3+i))/.031)
    return [p,blend(low,hair,clamp(.23+t+.096*cos(a*12+t),0,1)).lerp(shade(light),.14*belt)]
  })
  for(let k=0;k<15;k++){
    const a=.87+(2*pi-1.74)*k/14
    const angle=a>pi?a-2*pi:a
    grid(6,10,(u,v)=>{
      const amp=arc(v)**.63
      const curve=angle+.126*sin(v*4.7+k)+.26*Math.sign(angle)*v
      const h=curve+(u-.5)*amp*(.437+.085*sin(k*4.7))
      const p=profile(h,.011+.77*v,-.002+.018*arc(u)*amp)
      const tint=blend(low,hair,.39+.57*arc(u))
      const belt=bell((p.y-.089-.019*sin(h*3+i))/.031)
      return [p,tint.lerp(shade(light),.19*arc(u)*belt)]
    })
  }
  if(i===0||i===4){
    const elderly=i===4
    for(const side of [-1,1]){
      const part=elderly?-.018:.044
      const base=elderly?.181:.112
      const tip=side*(elderly?.107:.115)
      for(let j=0;j<3;j++){
        const k=j*.009
        lock([[part,base,.05],[part+side*.026,base-.029,.117],
          [tip*.72,base*.53+k,.141-k],[tip+side*k,.027+k,.098-k],
          [side*.148,-.058+k*2,.063]],.035-k*.54,.016,[side*.29,0,1],.93)
      }
      if(elderly){
        lock([[part,.173,.072],[part+side*.045,.145,.126],[side*.059,.074,.155],[side*.118,.031,.108]],
          .023,.012,F,.89)
        lock([[part,.165,.089],[side*.051,.152,.132],[side*.113,.09,.111],[side*.123,.019,.096]],
          .007,.005,F,.91,()=>blend(hair,light,.47))
      }
    }
    if(i===0){
      lock([[.034,.11,.089],[.018,.085,.153],[-.021,.058,.159],[-.076,.009,.145]],.021,.012,F,.97)
      lock([[.025,.11,.11],[-.016,.075,.158],[-.062,.053,.153],[-.11,.027,.122]],.013,.009)
      lock([[.046,.103,.151],[.037,.071,.169],[.021,.053,.168],[-.019,.021,.163]],.011,.007)
      lock([[.032,.104,.134],[.061,.07,.154],[.095,.019,.13],[.12,-.044,.088]],.015,.009)
    }else{
      lock([[-.021,.151,.062],[-.002,.107,.127],[.046,.061,.15],[.089,.057,.139],[.134,.026,.105]],.028,.01,F,.91)
      lock([[-.013,.146,.075],[-.029,.095,.125],[-.067,.068,.145],[-.122,.039,.112]],.017,.01,F,.82)
      oval(hair,0,.134,-.13,.108,.085,.098,0,18,10)
      for(let n=0;n<5;n++){
        const x=(n-2)*.032
        lock([[x,.146,-.046],[x+.013,.196,-.094],[x+.03,.191,-.165],[x,.125,-.217],[x-.038,.074,-.175]],.024,.013,U,.67)
      }
      sweep('#a84045',[[-.105,.114,-.157],[-.061,.09,-.202],[.048,.083,-.214],[.102,.115,-.164]],.011,.01,B,false,14,6)
      oval(brass,.103,.122,-.138,.016,.016,.018,0,8,6)
    }
  }else if(i===1){
    lock([[-.027,.167,.052],[-.026,.137,.126],[.013,.088,.161],[.066,.045,.155],[.084,.007,.123]],.036,.019)
    lock([[-.036,.169,.058],[-.049,.114,.147],[-.037,.064,.173],[.012,.034,.17],[.026,-.007,.148]],.032,.017)
    lock([[-.047,.166,.068],[-.006,.145,.135],[.076,.121,.128],[.124,.046,.108],[.112,-.005,.085]],.031,.017)
    lock([[-.041,.14,.104],[-.028,.104,.15],[.003,.052,.165],[.011,.018,.176],[-.002,.002,.16]],.013,.007)
    lock([[-.044,.171,.049],[-.093,.14,.103],[-.111,.093,.112],[-.092,.04,.138],[-.068,.012,.143]],.035,.016)
    lock([[-.058,.159,.09],[-.092,.118,.139],[-.135,.057,.108],[-.144,-.029,.075]],.027,.014)
    for(const s of [-1,1]){
      lock([[-.04,.15,.064],[s*.054,.178,.068],[s*.116,.14,.093],[s*.164,.082,.079]],.018,.014,U)
      lock([[s*.026,.139,.119],[s*.071,.1,.143],[s*.069,.057,.155],[s*.033,.003,.157]],.012,.008)
    }
  }else if(i===2){
    for(let n=-3;n<=3;n++){
      const x=n*.035
      lock([[x*.37,.179,.051],[x*.83-.029,.13,.123],[x-.015,.073,.163-.0024*n*n],
        [x+.014,.025+.012*cos(n*3.1),.158-.0028*n*n]],.028+.004*sin(n*2),.014,F,.76)
    }
    lock([[.018,.144,.123],[-.005,.11,.155],[-.012,.059,.168],[.019,.002,.16]],.009,.008)
    lock([[-.041,.143,.118],[-.091,.089,.153],[-.079,.036,.149],[-.049,.006,.144]],.012,.007)
  }else if(i===3){
    for(let n=-2;n<=2;n++){
      const x=n*.047
      lock([[x,.033,.108],[x-.026,.096,.148-.003*n*n],
        [x+.017,.144,.128-.003*n*n],[x+.039,.164+.013*cos(n*3),.098],[x+.053,.149,.052]],
        .043,.027,[.14,.48,1],.84)
    }
    lock([[-.072,.184,.053],[-.093,.145,.123],[-.095,.09,.132],[-.055,.046,.149]],.024,.015)
    lock([[-.135,.062,.069],[-.093,.122,.119],[-.016,.146,.148],[.057,.115,.15],[.091,.061,.124]],.028,.017)
    lock([[-.06,.134,.112],[-.015,.12,.153],[.043,.088,.157],[.051,.029,.142]],.017,.009)
  }else if(i===OWNER){
    // 낮은 옆가르마와 귀 뒤로 넘긴 단발, 매장 색을 담은 금빛 머리핀.
    const part=[-.06,.161,.076]
    lock([part,[-.04,.103,.149],[.024,.069,.159],[.106,.048,.131],[.149,.012,.06]],.033,.015,F,.85)
    lock([part,[-.012,.145,.128],[.056,.104,.151],[.103,.073,.128],[.149,.028,.085]],.036,.018)
    lock([part,[.015,.173,.083],[.089,.132,.121],[.14,.064,.103],[.151,-.018,.043]],.029,.014)
    lock([part,[-.093,.111,.124],[-.129,.065,.098],[-.141,.008,.066]],.033,.014)
    lock([part,[-.069,.091,.154],[-.105,.046,.127],[-.148,.023,.071]],.018,.011)
    lock([[-.052,.14,.094],[-.057,.103,.148],[-.022,.055,.166],[.044,.041,.148]],.011,.007)
    for(const s of [-1,1]){
      lock([[s*.09,.122,-.064],[s*.145,.035,-.114],[s*.166,-.071,-.082],
        [s*.147,-.144,-.036],[s*.113,-.153,-.009]],.042,.023,[s,0,-.33])
      lock([[s*.144,.058,-.053],[s*.16,-.041,-.084],[s*.157,-.107,-.046],[s*.125,-.162,.003]],.029,.014,[s,0,.1])
      oval(brass,s*.16,-.079,.002,.007,.009,.008,0,8,5)
    }
    sweep(brass,[[.097,.096,.154],[.124,.085,.143],[.151,.078,.11]],.005,.004,[1,0,.7],false,9,6)
    oval(brass,.119,.088,.149,.015,.015,.011,0,10,7)
    oval('#168677',.122,.088,.155,.009,.009,.009,0,9,6)
  }else{
    for(const s of [-1,1]){
      lock([[s*.014,.133,.042],[s*.079,.094,.139],[s*.134,.034,.11],[s*.124,-.034,.079]],.027,.013)
      lock([[.037,.121,.112],[s*.068,.069,.153],[s*.088,.022,.138],[s*.061,.001,.147]],.019,.009)
    }
    lock([[.047,.097,.124],[.013,.084,.157],[-.025,.036,.17],[-.009,-.008,.149]],.018,.011)
    lock([[.036,.077,.137],[.032,.055,.168],[.049,.019,.153],[.074,.004,.143]],.014,.009)
  }
  for(const s of [-1,1]){
    if(i!==5){
      lock([[s*.086,.136,.076],[s*.146,.091,.093],[s*.162,.034,.069],[s*.135,-.034,.052]],.023,.013,[s,.1,.39])
    }
    if(i!==0&&i!==5){
      const paths=[
        [[s*.016,.162,.042],[s*.075,.173,.083],[s*.13,.126,.081],[s*.158,.056,.038]],
        [[s*.123,.094,.087],[s*.149,.061,.08],[s*.145,.018,.075],[s*.132,-.019,.062]]
      ]
      paths.forEach(path=>sweep(blend(hair,light,.16),path,.0032,.0032,[s,.13,.4],true,13,5))
    }
    lock([[s*.104,.124,.089],[s*.141,.068,.088],[s*.148,-.012,.059],[s*.122,i===2?-.19:-.085,.052]],.023,.011,[s,.18,.4])
    if(i===2){
      lock([[s*.115,.067,.097],[s*.15,-.035,.067],[s*.162,-.16,.051],[s*.135,-.24,.092],[s*.104,-.223,.113]],.032,.014,[s,0,.48])
      lock([[s*.14,.104,.069],[s*.166,.022,.083],[s*.149,-.088,.088],[s*.132,-.137,.067]],.013,.009)
    }
  }
  if(i===2){
    for(const n of [0,1]){
      const y=.064-n*.021
      sweep(n?'#ffe4a4':'#b979ff',[[.084,y-.018,.172],[.116,y,.157],[.144,y+.007,.121]],.006,.006,F,false,7,6)
    }
    for(let j=0;j<5;j++){
      const a=2*pi*j/5
      oval('#e3adff',.116+sin(a)*.013,.066+cos(a)*.013,.163,.008,.012,.008,-a,8,5)
    }
    oval(brass,.116,.066,.174,.008,.008,.008,0,8,5)
  }else if(i===0){
    // 야구 모자 챙은 머리 둘레를 감싸는 얇은 곡면이다.
    const cap=(a,b)=>V(.183*sin(a)*cos(b),.067+.142*sin(b),-.012+.187*cos(a)*cos(b))
    grid(40,12,(u,v)=>[cap(2*pi*u,pi*v/2),blend('#d7531b',jacket,.58+.42*v)])
    for(let j=0;j<6;j++){
      const a=(j+.5)*pi/3
      sweep('#ffc076',Array.from({length:7},(_,k)=>cap(a,pi*k/12).toArray()),.0013,.0012,[sin(a),0,cos(a)],false,10,5)
    }
    shell('#dd5d23',[[.061,.184,.189,-.012],[.074,.184,.189,-.012]],42)
    oval(jacket,0,.209,-.012,.018,.009,.018,0,9,6)
    const brim=(u,v)=>{
      const a=mix(-1.2,1.2,u),d=arc(u)**.53
      return V(.183*sin(a)+v*.01*sin(a),.077-.011*sin(a)**2-.013*d*v,-.012+.187*cos(a)+v*.106*d)
    }
    grid(30,5,(u,v)=>[brim(u,v),jacket])
    grid(30,1,(u,v)=>[brim(u,1).add(V(0,-.009*v,0)),dark])
    sweep('#ffe2aa',Array.from({length:18},(_,k)=>brim(k/17,.90).toArray()),.0016,.0014,U,false,22,4)
    for(let j=0;j<5;j++){
      const a=2*pi*j/5
      oval(pearl,sin(a)*.018,.132+.018*cos(a),.161-.014*cos(a),.01,.016,.006,-a,8,6)
    }
    oval('#f6ae21',0,.132,.169,.011,.011,.006,0,8,6)
    oval('#d53d37',0,.013,-.176,.048,.037,.046,0,10,7)
  }else if(i===3){
    const navy='#223855',ice='#5edbd3'
    sweep(navy,[[-.177,-.022,0],[-.175,.081,-.028],[-.122,.163,-.044],[0,.195,-.046],
      [.122,.163,-.044],[.175,.081,-.028],[.177,-.022,0]],.012,.027,F,false,24,7)
    for(const s of [-1,1]){
      oval(navy,.17*s,-.035,-.001,.037,.076,.066,0,12,8)
      oval('#35798b',.194*s,-.033,.003,.026,.059,.051,0,12,8)
      oval(ice,.208*s,-.034,.003,.016,.048,.042,0,12,8)
      for(let k=-1;k<=1;k++)sweep(navy,[[.224*s,-.048+.006*abs(k),.011*k],[.224*s,-.021-.006*abs(k),.011*k]],.0026,.0027,[s,0,0],false,2,5)
    }
  }else if(i===5){
    shell(jacket,[[.065,.163,.155,-.011],[.121,.177,.177,-.022],[.154,.168,.161,-.026],[.183,.143,.147,-.039],[.201,.107,.117,-.053],[.209,.077,.097,-.071],[.216,.003,.002,-.096]],36)
    shell(dark,[[.05,.181,.179,-.012],[.059,.19,.19,-.012],[.11,.19,.192,-.014],[.119,.174,.168,-.015]],44)
    for(let k=0;k<46;k++){
      const a=k*2*pi/46
      sweep('#4575bd',[[.187*sin(a),.057,.186*cos(a)-.012],[.191*sin(a),.08,.192*cos(a)-.013],
        [.19*sin(a),.112,.192*cos(a)-.014]],.0026,.0023,[sin(a),0,cos(a)],false,3,4)
    }
    oval('#ffce85',-.027,.223,-.081,.033,.034,.033,-.21,11,7)
    panel(pearl,[[.056,.107,.177],[.103,.107,.158],[.103,.069,.158],[.056,.069,.177]])
    sweep(dark,[[.061,.077,.178],[.077,.094,.174],[.086,.082,.17],[.095,.096,.165]],.0028,.0025,F,false,7,5)
  }
}

function ponytail(){
  return sculpt('ponytail',({sweep})=>{
    const {hair,light}=people[0]
    for(let k=-2;k<=2;k++){
      const x=.024*k, wave=.028*sin(k*2.4)
      sweep((t,a)=>blend(hair,light,.33*bell((t-.49)/.17)*Math.max(0,cos(a))),
        [[0,0,0],[x*.66,.015,-.086],[-.061+x,-.095,-.134+wave*.5],
        [-.139+x,-.248,-.114+wave],[-.184+x,-.375+.01*k,-.028+wave],[-.193+x+wave,-.428+.014*k+wave,.029+wave]],
        .037,.035,B,t=>.007+.94*arc(t)**.72,14,7)
    }
  })
}

// 3D 의상과 조명의 방향이 바뀌어도 주름이 한 벌의 옷에 고정된다.
const clothFold=(j,a,v)=>1+(.026*sin(5*a+j*.61)+.018*cos(9*a-.71*j)+.021*sin(2*a+31*v))*sin(pi*v)
const cotton=(j,a,v)=>1+(.046*sin(3*a+j)+.027*cos(7*a-.37*j))*sin(pi*v)
function garment(i){
  const {jacket,dark,trim,skin,pants}=people[i]
  const open=i===0||i===4||i===5
  return sculpt('coat',({grid,shell,sweep,panel,oval})=>{
    const piping=(c,pts,w=.0024,n=F)=>sweep(c,pts,w,.002,n,false,8,5)
    const hem=i===4?-.135:-.09
    shell(pants,[[-.066,.113,.071],[-.042,.156,.086],[.044,.156,.092]],16)
    shell((_j,_a,v)=>blend('#a8583e',skin,.91-.71*v**2),[[.365,.073,.072],[.428,.064,.059],[.495,.057,.056],[.557,.065,.062,.013]],20)
    if(open){
      shell((j,a,v)=>blend('#cca885',pearl,.72+.17*cos(6*a-.32*j)+.08*sin(4*pi*v)),[[hem-.003,.163,.134,.007],[hem+.058,.157,.121,.011],[.124,.147,.096,.018],[.33,.156,.112,.017],[.409,.143,.087,.016],[.441,.064,.058,.002]],24,clothFold)
      piping(trim,[[-.073,.435,.055],[0,.398,.112],[.073,.435,.055]],.006)
    }
    if(i===0||i===3||i===5){
      shell(i===3?'#25476a':trim,[[.407,.112,.11],[.443,.085,.081],[.451,.061,.063]],22)
      shell(dark,[[.427,.099,.095],[.431,.096,.091]],22)
    }
    const gap=open?(i===0 ? .31 : .36):0
    // 어깨에서 가슴으로 이어지는 천의 주름과 지퍼 안쪽의 그늘을 같은 정점에 칠한다.
    shell((j,a,v)=>blend(dark,jacket,.71+.18*v+.12*cos(6*a+j*.73)
      +.09*sin(13*a-2*v)-.25*bell((Math.min(a,2*pi-a)-gap)/.165)),[
      [hem,.188,.145,0,0,gap],[hem+.016,.19,.143,0,0,gap],
      [hem+.084,.183,.13,0,0,gap*.9],[.06,.185,.134,0,0,gap*.76],
      [.101,.172,.124,0,0,gap*.72],[.198,.164,.12,.003,0,gap*.77],
      [.331,.187,.137,0,0,gap],[.382,.222,.126,-.005,0,gap*1.1],
      [.419,.202,.105,0,0,gap*1.25],[.44,.143,.092,0,0,gap*1.55],[.436,.064,.066,0,0,gap*1.65]
    ],32,clothFold)
    if(i!==3&&i!==4){
      shell(i===0?trim:dark,[[hem-.004,.179,.132,0,0,gap],[hem+.004,.193,.15,0,0,gap],[hem+.034,.192,.148,0,0,gap]],32)
      shell(i===0?jacket:trim,[[hem+.013,.194,.152,0,0,gap],[hem+.018,.194,.152,0,0,gap]],32)
    }
    for(const s of [-1,1]){
      piping(dark,[[s*.195,.392,-.074],[s*.1,.375,-.117],[0,.362,-.138]],.002,B)
      piping(trim,[[s*.092,.433,.077],[s*.146,.429,.069],[s*.195,.406,.048]],.0025)
      if(open){
        const edge=[[.064*s,.438,.084],[.086*s,.377,.119],[.062*s,.326,.137],[.048*s,.177,.122],
          [.045*s,.073,.133],[.056*s,hem+.03,.131]]
        sweep(i===4?dark:trim,edge,.009,.005,F,false,13,6)
        piping(dark,edge.map(([x,y,z])=>[x+.013*s,y,z-.003]),.002)
        for(let j=0;j<4;j++){
          if(s===1)continue
          const [x,y,z]=edge[j+2]
          oval(i===5?'#9ec9d8':brass,x-.002,y,z+.006,.007,.007,.003,0,7,5)
        }
      }
      if(i===0||i===4){
        piping(dark,[[s*.094,.121,.111],[s*.131,.058,.097],[s*.157,.023,.071]],.009)
        piping(trim,[[s*.096,.12,.114],[s*.135,.058,.098],[s*.16,.023,.074]],.0025)
      }
      if(i===1||i===2||i===5){
        // 후드를 등 뒤로 접고 어깨선 아래로 끈을 드리운다.
        const hood=i===5?'#dae9f6':jacket
        sweep(hood,[[0,.39,.105],[s*.078,.438,.068],[s*.126,.442,.022],[s*.144,.414,-.08],
          [s*.109,.324,-.144],[0,.26,-.154]],.054,.048,[s,0,.2],t=>.1+.87*arc(t*.79)**.61,14,8)
        if(i!==5){
          piping(trim,[[.054*s,.406,.121],[.048*s,.342,.138],[.053*s,.246,.125]],.0042)
          oval(brass,.053*s,.243,.126,.005,.012,.005,0,7,4)
        }
      }
    }
    if(i===0||i===2){
      for(let j=0;j<5;j++){
        const a=2*pi*j/5
        oval(trim,.119+.016*sin(a),.303+.016*cos(a),.116-.009*sin(a),.008,.014,.006,-a,8,5)
      }
      oval(brass,.119,.303,.121,.01,.01,.006,0,8,5)
    }
    if(i===1||i===2){
      grid(14,4,(u,v)=>{
        const a=(u-.5)*(2.04-.74*v)
        return [V(.19*sin(a),.016+.121*v,(.143-.01*v)*cos(a)),blend(dark,jacket,.55+.3*v)]
      })
      for(const s of [-1,1])piping(trim,[[s*.156,.031,.087],[s*.121,.067,.113],[s*.101,.135,.111]],.004)
    }
    if(i===1){
      const navy='#294056'
      shell(navy,[[.018,.121,.048,-.149],[.05,.162,.083,-.153],[.246,.168,.085,-.146],
        [.334,.128,.079,-.143],[.366,.047,.044,-.128]],20)
      for(const s of [-1,1]){
        const strap=[[s*.113,.333,-.172],[s*.139,.458,-.053],[s*.158,.423,.077],[s*.136,.3,.111],
          [s*.145,.156,.093],[s*.174,.097,.012],[s*.148,.093,-.139]]
        sweep(navy,strap,.023,.009,F,false,16,7)
        piping('#548498',strap.slice(2,5).map(([x,y,z])=>[x+s*.012,y,z+.008]))
        panel(brass,[[s*.117,.254,.121],[s*.161,.254,.098],[s*.16,.228,.097],[s*.116,.228,.12]])
      }
      piping('#accede',[[-.123,.24,-.193],[-.062,.251,-.224],[.069,.251,-.224],[.123,.24,-.193]],.004,B)
    }
    if(i===3||i===5){
      const bag=i===3?'#197873':'#bf5538'
      const top=[[-.142,.429,-.072],[-.134,.449,.018],[-.128,.404,.099],
        [-.056,.288,.145],[.048,.15,.137],[.139,.069,.099],[.174,.045,-.021]]
      sweep(coal,top,.018,.008,F,false,15,7)
      sweep(coal,[top[0],[-.085,.345,-.136],[-.04,.263,-.132],[.059,.134,-.145],[.157,.045,-.076],[.181,.042,-.032],[.171,.034,.073]],.018,.007,B,false,14,6)
      piping('#827283',top.slice(2,6).map(([x,y,z])=>[x-.009,y-.005,z+.009]))
      shell(bag,[[-.087,.076,.048,.102,.116],[-.065,.115,.069,.102,.116],[.031,.112,.067,.102,.116],
        [.066,.09,.053,.102,.116],[.077,.01,.008,.102,.116]],22)
      piping(pearl,[[.023,.022,.149],[.091,.027,.173],[.158,.027,.168],[.214,.024,.137]],.0035)
      oval(brass,.067,.012,.171,.006,.016,.006,-.45,8,6)
      if(i===3){
          piping(pearl,[[.018,.292,.139],[.058,.292,.132],[.034,.227,.129]],.008)
      }
    }
    if(i===4){
      shell(trim,[[.379,.086,.113],[.41,.128,.131],[.462,.115,.108],[.484,.069,.071]],28)
      sweep('#faaf52',[[-.12,.438,.039],[-.082,.401,.103],[.017,.402,.132],[.099,.439,.081]],.019,.01,F,false,12,6)
      sweep(trim,[[.062,.411,.113],[.093,.361,.134],[.127,.278,.111],[.151,.271,.091]],.034,.016,F,true,12,6)
      oval('#d58c3c',.067,.4,.12,.03,.028,.023,0,10,6)
      oval(pearl,.067,.409,.14,.013,.013,.009,0,8,5)
    }
  })
}

function arms(i){
  const {jacket,dark,skin,trim}=people[i]
  const short=i===3||i===2||i===OWNER
  const cloth=i===0?pearl:jacket
  const upper=sculpt('sleeve',({shell})=>{
    shell((j,a)=>blend(i===0?'#d19961':dark,cloth,.76+.16*cos(5*a+j*.64)),[
      [-.274,.055,.061],[-.259,.069,.072],[-.235,.073,.075],[-.202,.065,.073],[-.143,.08,.084],
      [-.076,.076,.09],[-.009,.073,.084],[.028,.056,.066],[.051,.016,.02],[.052,.001,.001]
    ],16,cotton)
    if(short){
      shell(trim,[[-.263,.075,.076],[-.226,.077,.079]],16)
      shell(dark,[[-.253,.076,.077],[-.248,.076,.077]],16)
    }else if(i===0||i===5){
      shell(dark,[[-.121,.081,.091],[-.103,.082,.094]],16)
      shell(jacket,[[-.095,.082,.094],[-.086,.082,.094]],16)
    }
  })
  const lower=sculpt('forearm',({shell})=>{
    shell((_j,a,v)=>blend(skin,'#8e4438',.035+.075*sin(a*2+v)+v**6*.44),
      [[-.241,.031,.041],[-.207,.035,.039],[-.188,.034,.036],[-.146,.039,.044],[-.07,.055,.055],
        [-.033,.057,.056],[.017,.052,.057],[.051,.038,.037],[.061,.002,.002]],14)
    if(short)return
    shell((j,a)=>blend(i===0?'#d6a173':dark,cloth,.73+.2*sin(3*a+j)),[
      [-.197,.046,.054],[-.184,.059,.06],[-.162,.067,.071],[-.139,.056,.06],
      [-.103,.065,.068],[-.042,.068,.072],[.013,.069,.072],[.041,.061,.063],[.063,.032,.038],[.066,.001,.002]
    ],16,cotton)
    shell(dark,[[-.204,.048,.051],[-.164,.065,.069]],16)
    shell(trim,[[-.192,.056,.058],[-.184,.059,.062]],16)
  })
  return {upper,lower}
}

// 손바닥의 원점은 바구니 손잡이에 맞춘다. 쥔 손과 편 손은 정점을 공유한다.
function hand(i,s){
  const {skin}=people[i]
  const draw=(open=0)=>sculpt('hand',({oval,sweep})=>{
    oval(skin,s*.008,.017,0,.03,.044,.047,0,10,7)
    for(let k=0;k<4;k++){
      const z=.0315-.021*k,length=[.074,.083,.075,.062][k]
      const tip=open?[s*.014,-length,z*1.63]:[-s*.015,-.023,z]
      const path=open?[[s*.017,.003,z],[s*.018,-.023,z*1.22],[s*.016,-length+.021,z*1.54],tip]
        :[[s*.018,.003,z],[s*.019,-.027,z],[s*.004,-.039,z],tip]
      sweep((t,a)=>blend('#a6533a',skin,.75+.17*cos(a)-.14*bell((t-.53)/.1)),path,.011,.011,F,false,7,6)
      oval(blend(skin,'#ffa779',.25),...tip,.0106,.0106,.0106,0,7,4)
    }
    const thumb=open?[-s*.009,-.019,.072]:[-s*.031,-.005,.017]
    sweep(skin,[[0,.042,.027],[-s*.017,.026,.039],[-s*.03,.009,.046],thumb],.016,.016,F,false,7,6)
    oval(skin,...thumb,.016,.016,.016,0,8,5)
    if(s<0){
      oval(coal,0,.061,0,.043,.017,.049,0,10,5)
      oval('#d4b28e',-.039,.062,0,.009,.024,.023,0,9,6)
      oval('#244057',-.045,.062,0,.006,.019,.019,0,9,5)
    }
  })
  return s<0?morphs(draw,[[1]]):draw()
}

function legs(i){
  const {pants,jacket,dark}=people[i]
  const shade=blend(pants,'#151832',.48)
  const thigh=sculpt('thigh',({shell})=>{
    shell((j,a)=>blend(shade,pants,.6+.29*cos(a*3+j*.18)),[
      [-.417,.048,.056],[-.389,.069,.072],[-.32,.069,.076],[-.197,.076,.084],
      [-.111,.076,.069],[-.063,.065,.05],[.015,.058,.043],[.042,.047,.036]
    ],16)
  })
  const shin=sculpt('shin',({shell})=>{
    shell((j,a)=>blend(shade,pants,.64+.28*cos(a*3+j*.19)),[
      [-.347,.048,.048],[-.321,.061,.064],[-.292,.059,.06],[-.219,.065,.07],
      [-.136,.069,.075],[-.038,.07,.067],[.009,.072,.071],[.042,.053,.055]
    ],16)
    shell(shade,[[-.342,.064,.068],[-.31,.065,.068]],16)
    shell(pearl,[[-.38,.043,.05],[-.326,.047,.05]],14)
  })
  const shoe=sculpt('sneaker',({shell,sweep})=>{
    shell(i===4?'#bc7856':pearl,[[0,.062,.128,.035],[.013,.071,.136,.038],
      [.043,.068,.135,.038],[.07,.063,.122,.038],[.097,.058,.099,.016],[.121,.057,.069,-.008],[.125,.045,.044,-.008]],20)
    shell('#bd906b',[[.004,.067,.135,.038],[.012,.072,.138,.038]],20)
    shell(dark,[[.028,.071,.137,.038],[.035,.071,.137,.038]],20)
    for(const s of [-1,1])sweep(jacket,[[.057*s,.05,-.024],[s*.063,.079,.012],[s*.058,.056,.103]],.008,.005,[s,0,0],false,6,5)
    for(let k=0;k<3;k++)sweep(i===4?'#eacc94':'#ead9bc',[[-.029,.105-k*.007,.045+.019*k],[0,.111-k*.007,.045+.019*k],[.029,.105-k*.007,.045+.019*k]],.003,.003,F,false,5,4)
  })
  return {thigh,shin,shoe}
}

function makeCarrier(i){
  const color=['#138e82','#ec7737','#7050ad'][i%3]
  return sculpt('carry-basket',({panel,grid,oval,sweep})=>{
    // 바닥은 basket.js의 네 상품 칸 바로 아래에 놓인다.
    panel(color,[[-.166,-.254,-.15],[.166,-.254,-.15],[.166,-.254,.15],[-.166,-.254,.15]])
    const ring=(w,d,y,c,h)=>{
      grid(40,1,(u,v)=>{
        const a=2*pi*u,curve=x=>Math.sign(x)*abs(x)**.24
        return [V(w*curve(sin(a)),y+v*h,d*curve(cos(a))),c]
      })
    }
    ring(.17,.158,-.264,color,.027)
    ring(.174,.16,-.173,color,.04)
    ring(.176,.162,-.145,pearl,.012)
    for(const s of [-1,1]){
      for(let j=-4;j<=4;j++){
        const x=.036*j
        const z=.033*j
        panel(color,[[x-.01,-.239,.156*s],[x+.01,-.239,.156*s],[x+.012,-.17,.158*s],[x-.012,-.17,.158*s]])
        panel(color,[[.17*s,-.239,z-.009],[.17*s,-.239,z+.009],[.173*s,-.17,z+.011],[.173*s,-.17,z-.011]])
      }
      sweep(coal,[[0,-.156,s*.164],[0,-.025,s*.161],[0,0,s*.135],[0,0,0]],.009,.009,[1,0,0],false,10,6)
      oval(brass,0,-.154,.165*s,.014,.014,.009,0,9,5)
    }
  })
}

// 민재와 같은 셔츠·앞치마 원본을 공유하고 점장 직책을 기하로 새긴다.
function ownerBadge(){
  const tag=sculpt('점장 명찰',({panel,oval,grid})=>{
    const ink='#0b4a3e'
    const bar=(color,x,y,w,h,z)=>panel(color,[[x,y,z],[x+w,y,z],[x+w,y+h,z],[x,y+h,z]])
    bar('#b77723',-.067,-.029,.134,.058,0)
    bar('#ffdc7a',-.066,-.027,.132,.055,.001)
    bar(pearl,-.062,-.024,.124,.048,.002)
    bar('#986332',-.014,.018,.028,.016,.003)
    bar(brass,-.011,.02,.022,.011,.004)
    oval('#e37929',-.043,0,.003,.012,.012,.002,0,9,6)
    oval(pearl,-.043,0,.005,.005,.005,.001,0,8,4)
    const line=(x,y,w,h)=>bar(ink,x,y,w,h,.004)
    for(const x of [-.023,.018]){
      line(x,.014,.021,.0037)
      line(x+.027,-.002,.0039,.02)
      for(const s of [-1,1]){
        const c=x+.0105
        panel(ink,[[c,.016,.004],[c+.002*s,.013,.004],[c+.012*s,.003,.004],
          [c+.009*s,.0004,.004],[c,.01,.004]])
      }
    }
    line(-.006,.006,.011,.004)
    line(.046,.006,.009,.004)
    for(const y of [-.017,-.006])line(-.019,y,.026,.0037)
    for(const x of [-.019,.0033])line(x,-.017,.0037,.014)
    grid(16,1,(u,v)=>[V(.033+(.009+.004*v)*cos(2*pi*u),-.01+(.004+.0036*v)*sin(2*pi*u),.004),ink])
  },glint)
  tag.position.set(.034,.28,.17)
  tag.rotation.y=.16
  return tag
}

const costumes=new Map()
function costume(index){
  if(costumes.has(index))return costumes.get(index)
  const {face,front}=portrait(people[index])
  const staff=index===OWNER
  const outfit={
    face:sculpt('face',ctx=>{
      face(ctx)
      hair(ctx,index)
      if(index===1||index===4||staff)glasses(ctx,index)
    }),
    pony:index===0?ponytail():null,
    eyes:makeEyes(index,front,false),sparkle:makeEyes(index,front,true),
    mouth:makeMouth(index,front),
    coat:staff?makeMinjae('apron').root.getObjectByName('shirt').clone():garment(index),
    badge:staff?ownerBadge():null,
    palms:[hand(index,-1),hand(index,1)],
    basket:makeCarrier(index),
    wallet:sculpt('wallet',({shell,oval,panel})=>{
      shell('#12504c',[[-.055,.064,.014],[-.05,.075,.015],[.038,.075,.015],[.05,.064,.014]],14)
      panel('#cadaab',[[-.05,.012,0],[.05,.021,0],[.05,.064,0],[-.05,.058,0]])
      shell('#217871',[[.003,.072,.019],[.039,.073,.018],[.046,.064,.017]],14)
      oval(brass,0,.012,.02,.01,.01,.004,0,8,5)
    }),
    ...arms(index),...legs(index)
  }
  costumes.set(index,outfit)
  return outfit
}

const down=V(0,-1,0)
const openPalm=new T.Quaternion().setFromRotationMatrix(
  new T.Matrix4().makeBasis(V(0,0,1),V(0,-1,0),V(1,0,0))
)
const axis=V(),pole=V(),elbow=V(),wrist=V(),shoulder=V(),delta=V()
function fit(mesh,start,end,len){
  delta.subVectors(end,start)
  mesh.position.copy(start)
  mesh.scale.y=delta.length()/len
  mesh.quaternion.setFromUnitVectors(down,delta.normalize())
}

function reachTo(side){
  const {s,grip,upper,lower,palm}=side
  const target=grip.position
  axis.subVectors(target,shoulder)
  const distance=axis.length()
  axis.normalize()
  pole.set(s*.7,-.89,-.76)
  pole.addScaledVector(axis,-axis.dot(pole)).normalize()
  const total=Math.max(.564,distance*1.008)
  const a=total*.477,b=total-a
  const length=distance<.005?0:(distance*distance+a*a-b*b)/(2*distance)
  elbow.copy(shoulder).addScaledVector(axis,length)
    .addScaledVector(pole,Math.sqrt(Math.max(0,a*a-length*length)))
  wrist.lerpVectors(target,elbow,.051/b)
  fit(upper,shoulder,elbow,.283)
  fit(lower,elbow,wrist,.234)
  palm.quaternion.copy(lower.quaternion)
}

function attach(parent,source,name=''){
  const node=source?source.clone():new T.Group()
  if(name)node.name=name
  parent.add(node)
  return node
}

export function customer(index=0){
  return character(index%guests.length)
}

export function makeOwner(){
  return character(OWNER)
}

function character(i){
  const {name,scale}=people[i],model=costume(i)
  const root=new T.Group()
  root.name=name
  root.scale.setScalar(scale)
  const body=attach(root,null,'body')
  attach(body,model.coat)
  if(model.badge)attach(body,model.badge)
  const head=attach(body,null,'head')
  attach(head,model.face)
  const eyes=attach(head,model.eyes),sparkle=attach(head,model.sparkle),mouth=attach(head,model.mouth)
  const pony=model.pony?attach(head,model.pony):null
  if(pony)pony.position.set(0,.014,-.167)
  const sides=[-1,1].map((s,k)=>{
    const grip=attach(root,null,s<0?'pickup-hand':'basket-hand')
    return {
      s,grip,palm:attach(grip,model.palms[k]),
      upper:attach(root,model.upper),lower:attach(root,model.lower),
      thigh:attach(root,model.thigh),shin:attach(root,model.shin),shoe:attach(root,model.shoe)
    }
  })
  const [left,right]=sides
  const wallet=attach(left.grip,model.wallet),basket=attach(right.grip,model.basket)
  wallet.position.set(0,.003,.017)
  wallet.rotation.z=.14
  const thigh=V(),knee=V(),ankle=V(),destination=V()

  function arm(side){
    shoulder.set(side.s*.19,.404,0).applyQuaternion(body.quaternion).add(body.position)
    reachTo(side)
  }
  root.userData.animate=(t,walking=false,pose={})=>{
    const {wave=0,nod=0,look=0,reach=0,watch=0,smile=0,talk=0,
      surprise=0,pay=0,carry=false,stride=t*8+i,pickY=.93}=pose
    const motion=pose.walkWeight??Number(walking),step=motion*sin(stride)
    const phase=t*2+i
    const target=(pickY+.09)/scale
    const crouch=clamp((1.09-target)*.55,0,.234)*reach
    const lift=clamp(target-1.34,0,.19)*reach
    const hip=.824+.003*sin(phase)+.013*motion*abs(cos(stride))+.012*surprise-crouch
    body.position.set(.01*step,hip,reach*.031-.28*crouch)
    body.rotation.set(.094*nod-.052*surprise+reach*.09+crouch*1.18,.081*step+.12*reach,.012*sin(.76*phase)+.041*wave+.24*lift,'YXZ')
    head.rotation.set(.012+.022*sin(phase)+.179*nod+.33*watch+(.98-target)*reach*.55-.106*surprise,
      .065*sin(.54*phase)+.21*look-.14*watch+.056*(pose.gaze??0),.033*cos(.77*phase)-.091*wave-.044*look,'YXZ')
    head.position.set(0,.125,0).applyQuaternion(head.quaternion)
    head.position.y+=.54
    if(pony)pony.rotation.set(.12*step-.38*head.rotation.x,0,.045*sin(phase)+.14*step)
    const blink=1-smoothstep(abs((t+i*.67)%(3.45+i*.16)-1.22),.016,.12)
    const gaze=clamp(pose.gaze??(look*.77-watch*.6),-1,1)
    eyes.morphTargetInfluences[0]=blink
    eyes.morphTargetInfluences[1]=Math.min(1,surprise+.31*smile+.13*talk)
    sparkle.morphTargetInfluences[0]=Math.max(-gaze,0)*(1-blink)
    sparkle.morphTargetInfluences[1]=Math.max(gaze,0)*(1-blink)
    sparkle.morphTargetInfluences[2]=blink
    sparkle.visible=blink<.58
    const grinning=clamp(smile+.17*wave,0,1),speaking=clamp(talk,0,1)
    mouth.morphTargetInfluences[0]=(1-surprise)*grinning*(1-speaking)
    mouth.morphTargetInfluences[1]=(1-surprise)*(1-grinning)*speaking
    mouth.morphTargetInfluences[2]=(1-surprise)*grinning*speaking
    mouth.morphTargetInfluences[3]=surprise
    for(const side of sides){
      const {s,grip,shoe}=side
      const offGround=motion*Math.max(0,s*cos(stride))
      thigh.set(s*.08+body.position.x,hip,body.position.z-.019)
      ankle.set(s*.099,.093+.087*offGround,.229*s*step)
      knee.set(s*.096,.51*hip+.047*offGround,.029+.106*s*step+.074*offGround+.93*crouch)
      fit(side.thigh,thigh,knee,.393)
      fit(side.shin,knee,ankle,.339)
      shoe.position.copy(ankle)
      shoe.position.y-=.093
      shoe.rotation.set(.14*offGround,.065*s,0)
      grip.position.set(s*.274,hip-.115+.037*abs(step),.089-.171*s*step)
    }
    const hand=left.grip.position
    hand.lerp(destination.set(-.23/scale,target,.502/scale),reach)
    hand.lerp(destination.set(-.396+.045*sin(phase*5),1.434,.213),wave)
    hand.lerp(destination.set(-.082,1.106,.298),watch)
    // 계산대 스캐너 위로 지갑이 보여야 작은 손님도 결제를 알아보기 쉽다.
    hand.lerp(destination.set(-.095,1.209/scale,.417),pay)
    if(carry)right.grip.position.set(.392,.728-.47*crouch+.02*abs(step),.111-step*.077)
    if(pose.offer)right.grip.position.lerp(destination.set(.33,1.21/scale,.454),pose.offer)
    if(pose.receive){
      hand.lerp(destination.set(-.138,1.214/scale,.457),pose.receive)
      right.grip.position.lerp(destination.set(.292,1.289/scale,.444),pose.receive)
    }
    arm(left);arm(right)
    left.palm.morphTargetInfluences[0]=wave
    if(wave){
      left.palm.quaternion.slerp(openPalm,wave)
      left.palm.rotateX(wave*(.28+.14*sin(phase*5)))
    }
    if(carry)right.palm.rotation.set(0,0,.1)
    basket.visible=carry&&!pose.passing
    basket.rotation.x=step*.084
    wallet.visible=pay>.21&&!pose.receive
  }
  root.userData.present=(lift,swing)=>{
    right.grip.position.set(.392-.096*lift,.728+.472*lift,.111+.333*lift)
    left.grip.position.set(-.274+lift*(.45-.125*swing),.71+lift*(.495+.078*swing),.089+.319*lift)
    arm(left);arm(right)
    right.palm.rotation.set(0,0,.1)
    left.palm.morphTargetInfluences[0]=0
    basket.rotation.x=0
    head.rotation.x=.064+.174*lift
  }
  root.userData.animate(0)
  return root
}
