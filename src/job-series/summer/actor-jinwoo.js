import * as T from './vendor/three.module.js'
import {sculpt} from './minjae.js'

const pi=Math.PI, {sin,cos,pow,abs}=Math, {clamp,lerp:mix,smoothstep}=T.MathUtils
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
const F=[0,0,1], B=[0,0,-1]
const pearl='#fff4dc', coal='#282232'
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
// 1편 단골손님 진우의 얼굴과 푸른 모자. 몸과 동작은 이번 주연 세 명의 공용 골격을 쓴다.
const jinwoo={skin:'#edac7b',hair:'#30222a',light:'#876359',iris:'#536c99',jacket:'#437ac5',
  dark:'#1b4387',trim:'#b8d8ff',eyes:.9,slant:.006,brow:.002,jaw:1.04}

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
      color.lerp(shade('#873d39'),.24*bell((y+.162)/.025)+.23*bell((y-.069)/.049))
      return [V(x,y,z+r*cos(a)+(c>0?features(x,y):0)),color]
    })
    const shadow=blend(skin,'#7b3028',.55)
    for(const s of [-1,1]){
      oval(skin,s*.15,-.041,-.016,.029,.043,.026,-s*.18,10,7)
      oval(shadow,s*.161,-.042,.002,.012,.024,.009,-s*.23,8,5)
      sweep(skin,[[.17*s,-.055,.008],[.17*s,-.028,.013],[.158*s,-.023,.012]],.0036,.003,F,true,7,5)
      const x=.011*s,y=-.084
      oval('#b4614e',x,y,front(x,y,.001),.0034,.0012,.0012,.17*s,7,4)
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
function makeEyes(front,highlights){
  const {iris,eyes,slant,brow,hair}=jinwoo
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

function makeMouth(front){
  const neutral=.002
  const draw=(smile=0,talk=0,oh=0)=>sculpt('mouth',({grid})=>{
    const half=.032+.01*smile-.017*oh-.003*talk
    const gap=.004+.018*talk+.004*smile+.014*oh
    const color=['#c5736b','#bc5c58','#9c3e49','#b94553','#702433','#532031','#632337','#6e292c','#963930']
    grid(26,8,(u,v,k)=>{
      const q=2*u-1,x=q*half
      const smileY=neutral+.009*smile-.003*oh
      const mid=-.111+smileY*q*q+.0014*q-talk*.002
      const y=mid+(v-.55)*gap*(.17+.83*pow(arc(u),.73))
      return [V(x,y,front(x,y,.002)),color[k]]
    })
  })
  return morphs(draw,[[1],[0,1],[1,1],[0,0,1]])
}

function hair({grid,sweep,oval,shell,panel}){
  const {hair,light,jacket,dark}=jinwoo
  const low=blend(hair,'#170f1a',.35)
  const crown=.136
  const silk=(t,a)=>{
    const top=Math.max(0,cos(a))
    const belt=bell((t-.48-.052*sin(a))/.095)
    return blend(low,hair,.4+.58*top).lerp(shade(light),.27*belt*top)
  }
  function lock(points,width=.023,depth=.012,normal=F,tip=.72,material=silk){
    points=points.map(([x,y,z])=>{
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
    const angle=a+.18*t*sin(a*2+5)+.056*sin(4*a+t*4)
    const volume=.166+thickness+.0038*cos(7*a+3*t)+.0022*sin(16*a-1.8*t)
    return V(volume*sin(tilt)*sin(angle),.008+crown*cos(tilt),
      -.021+volume*sin(tilt)*cos(angle))
  }
  grid(50,15,(u,t)=>{
    const a=2*pi*(u-.5),p=profile(a,t)
    const belt=bell((p.y-.097+.017*sin(a*3+5))/.031)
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
      const belt=bell((p.y-.089-.019*sin(h*3+5))/.031)
      return [p,tint.lerp(shade(light),.19*arc(u)*belt)]
    })
  }
  for(const s of [-1,1]){
    lock([[s*.014,.133,.042],[s*.079,.094,.139],[s*.134,.034,.11],[s*.124,-.034,.079]],.027,.013)
    lock([[.037,.121,.112],[s*.068,.069,.153],[s*.088,.022,.138],[s*.061,.001,.147]],.019,.009)
  }
  lock([[.047,.097,.124],[.013,.084,.157],[-.025,.036,.17],[-.009,-.008,.149]],.018,.011)
  lock([[.036,.077,.137],[.032,.055,.168],[.049,.019,.153],[.074,.004,.143]],.014,.009)
  for(const s of [-1,1]){
    lock([[s*.104,.124,.089],[s*.141,.068,.088],[s*.148,-.012,.059],[s*.122,-.085,.052]],.023,.011,[s,.18,.4])
  }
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

export function blueJacket(){
  const {jacket,dark,trim,skin}=jinwoo
  const coat=sculpt('푸른 후드와 가방',({shell,sweep,oval})=>{
    const piping=(c,pts,w=.0024,n=F)=>sweep(c,pts,w,.002,n,false,8,5)
    const hem=-.09,gap=.36
    shell((_j,_a,v)=>blend('#a8583e',skin,.91-.71*v**2),[[.365,.073,.072],[.428,.064,.059],[.495,.057,.056],[.585,.065,.062,.013]],20)
    shell(pearl,[[-.082,.139,.105,.014],[.026,.142,.1,.015],[.099,.145,.096,.016],[.124,.147,.096,.018],[.33,.156,.112,.017],[.409,.143,.087,.016],[.441,.064,.058,.002]],24)
    piping(trim,[[-.073,.435,.055],[0,.398,.112],[.073,.435,.055]],.006)
    shell(trim,[[.407,.112,.11],[.443,.085,.081],[.451,.061,.063]],22)
    shell(dark,[[.427,.099,.095],[.431,.096,.091]],22)
    shell((j,a,v)=>blend(dark,jacket,.7+.24*v+.075*cos(6*a+j*.73)),[
      [hem,.164,.108,0,0,gap],[hem+.014,.183,.129,0,0,gap],
      [hem+.084,.183,.13,0,0,gap*.9],[.06,.185,.134,0,0,gap*.76],
      [.101,.172,.124,0,0,gap*.72],[.198,.164,.12,.003,0,gap*.77],
      [.331,.187,.137,0,0,gap],[.382,.222,.126,-.005,0,gap*1.1],
      [.419,.202,.105,0,0,gap*1.25],[.44,.143,.092,0,0,gap*1.55],[.436,.064,.066,0,0,gap*1.65]
    ],32)
    shell(dark,[[hem,.182,.128,0,0,gap],[hem+.033,.187,.135,0,0,gap]],30)
    shell(trim,[[hem+.013,.188,.136,0,0,gap],[hem+.018,.188,.136,0,0,gap]],30)
    for(const s of [-1,1]){
      piping(dark,[[s*.195,.392,-.074],[s*.1,.375,-.117],[0,.362,-.138]],.002,B)
      piping(trim,[[s*.092,.433,.077],[s*.146,.429,.069],[s*.195,.406,.048]],.0025)
      const edge=[[.064*s,.438,.084],[.086*s,.377,.119],[.062*s,.326,.137],[.048*s,.177,.122],
        [.045*s,.073,.133],[.056*s,hem+.03,.131]]
      sweep(trim,edge,.009,.005,F,false,13,6)
      piping(dark,edge.map(([x,y,z])=>[x+.013*s,y,z-.003]),.002)
      for(let j=0;j<4;j++){
        if(s===1)continue
        const [x,y,z]=edge[j+2]
        oval('#9ec9d8',x-.002,y,z+.006,.007,.007,.003,0,7,5)
      }
      const hood='#dae9f6'
      sweep(hood,[[0,.39,.105],[s*.078,.438,.068],[s*.126,.442,.022],[s*.144,.414,-.08],
        [s*.109,.324,-.144],[0,.26,-.154]],.054,.048,[s,0,.2],t=>.1+.87*arc(t*.79)**.61,14,8)
    }
  })
  const bag=sculpt('진우의 가방',({shell,sweep,oval})=>{
    const piping=(c,pts,w=.0024,n=F)=>sweep(c,pts,w,.002,n,false,8,5)
    const leather='#bf5538'
    const top=[[-.142,.429,-.072],[-.134,.449,.018],[-.128,.404,.099],
      [-.056,.288,.145],[.048,.15,.137],[.139,.069,.099],[.174,.045,-.021]]
    sweep(coal,top,.018,.008,F,false,15,7)
    sweep(coal,[top[0],[-.085,.345,-.136],[-.04,.263,-.132],[.059,.134,-.145],[.157,.045,-.076],[.181,.042,-.032],[.171,.034,.073]],.018,.007,B,false,14,6)
    piping('#827283',top.slice(2,6).map(([x,y,z])=>[x-.009,y-.005,z+.009]))
    shell(leather,[[-.087,.076,.048,.102,.116],[-.065,.115,.069,.102,.116],[.031,.112,.067,.102,.116],
      [.066,.09,.053,.102,.116],[.077,.01,.008,.102,.116]],22)
    piping(pearl,[[.023,.022,.149],[.091,.027,.173],[.158,.027,.168],[.214,.024,.137]],.0035)
    oval('#ffb750',.067,.012,.171,.006,.016,.006,-.45,8,6)
  })
  const upper=sculpt('sleeve',({shell})=>{
    shell((j,a)=>blend(dark,jacket,.76+.16*cos(5*a+j*.64)),[
      [-.274,.055,.061],[-.259,.069,.072],[-.235,.073,.075],[-.202,.065,.073],[-.143,.08,.084],
      [-.076,.076,.09],[-.009,.073,.084],[.028,.056,.066],[.051,.016,.02],[.052,.001,.001]
    ],16)
    shell(dark,[[-.121,.081,.091],[-.103,.082,.094]],16)
    shell(jacket,[[-.095,.082,.094],[-.086,.082,.094]],16)
  })
  const lower=sculpt('forearm',({shell})=>{
    shell((_j,_a,v)=>blend(skin,'#8e4438',v**6*.4),
      [[-.241,.031,.041],[-.17,.036,.042],[-.07,.051,.053],[.017,.055,.057],[.051,.038,.037],[.061,.002,.002]],14)
    shell((j,a)=>blend(dark,jacket,.73+.2*sin(3*a+j)),[
      [-.197,.046,.054],[-.184,.059,.06],[-.162,.067,.071],[-.139,.056,.06],
      [-.103,.065,.068],[-.042,.068,.072],[.013,.069,.072],[.041,.061,.063],[.063,.032,.038],[.066,.001,.002]
    ],16)
    shell(dark,[[-.204,.048,.051],[-.164,.065,.069]],16)
    shell(trim,[[-.192,.056,.058],[-.184,.059,.062]],16)
  })
  upper.geometry.scale(1,1.14,1)
  return {coat,upper:upper.geometry,lower:lower.geometry,bag}
}

let template
export function jinwooHead(node){
  if(!template){
    const {face,front}=portrait(jinwoo)
    template=[
      sculpt('face',ctx=>{face(ctx);hair(ctx)}),
      makeEyes(front,false),makeEyes(front,true),makeMouth(front)
    ]
  }
  node.clear()
  const [face,eyes,iris,mouth]=template.map(mesh=>mesh.clone())
  node.add(face,eyes,iris,mouth)
  // 눈동자, 동공 반사, 입 모양은 각각의 얼굴에 독립적으로 적용한다.
  return (t,smile,talk,gaze,surprise)=>{
    const blink=1-smoothstep(abs((t+3.35)%4.25-1.22),.016,.12)
    eyes.morphTargetInfluences[0]=blink
    eyes.morphTargetInfluences[1]=Math.min(1,surprise+.31*smile+.13*talk)
    iris.morphTargetInfluences[0]=Math.max(-gaze,0)*(1-blink)
    iris.morphTargetInfluences[1]=Math.max(gaze,0)*(1-blink)
    iris.morphTargetInfluences[2]=blink
    iris.visible=blink<.58
    const voice=talk*clamp(.56+.26*sin(15.4*t)+.21*sin(20.1*t),0,1)
    mouth.morphTargetInfluences[0]=(1-surprise)*smile*(1-voice)
    mouth.morphTargetInfluences[1]=(1-surprise)*(1-smile)*voice
    mouth.morphTargetInfluences[2]=(1-surprise)*smile*voice
    mouth.morphTargetInfluences[3]=surprise
  }
}
