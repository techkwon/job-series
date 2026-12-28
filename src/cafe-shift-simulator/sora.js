import * as T from './vendor/three.module.js'
import {makeMinjae,sculpt} from './minjae.js'

const {PI,sin,cos,abs}=Math
const {lerp,smoothstep,clamp}=T.MathUtils
const vec=(...p)=>new T.Vector3(...p)
const tint=(a,b,t)=>new T.Color(a).lerp(new T.Color(b),clamp(t,0,1))
const fall=x=>Math.exp(-x*x)
const coral='#ec806c',peach='#ffb598',rib='#c45450',cream='#fff1d9'
const chestnut='#68312d',shade='#351e29',honey='#d8936c'

// 표정마다 같은 변환을 적용해서 눈을 감거나 말할 때도 윤곽을 따라가게 한다.
function features(head){
  for(const name of ['face','brows','eyes','iris','smile']){
    const part=head.getObjectByName(name)
    const g=part.geometry=part.geometry.clone()
    const {position,color}=g.attributes
    for(const p of [position,...(g.morphAttributes.position||[])]){
      for(let i=0;i<p.count;i++){
        const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
        const nose=fall(x/.018)*fall((y+.065)/.031)*smoothstep(z,.1,.14)
        const eye=fall((y+.03)/.032)*smoothstep(z,.047,.095)
        const chin=smoothstep(-y,.063,.175)
        const brow=name==='brows'?(.014-y)*.3:0
        p.setXYZ(i,x*(.946-.045*chin),y+.009*chin+.23*(y+.03)*eye+brow,z-.004*nose+brow*.24)
        if(p!==position)continue
        const c=new T.Color().fromBufferAttribute(color,i)
        if(name==='face'){
          const rose=fall((abs(x)-.073)/.034)*fall((y+.066)/.021)*smoothstep(z,.06,.1)
          c.lerp(new T.Color('#ffdec5'),.19).lerp(new T.Color('#ff887c'),.49*rose)
        }else if(name==='brows')c.lerp(new T.Color(chestnut),.42)
        else if(name==='smile')c.lerp(new T.Color('#b63b4c'),.22)
        else if(name==='iris'&&c.g<.6)c.lerp(new T.Color('#8c4629'),.14)
        color.setXYZ(i,c.r,c.g,c.b)
      }
    }
    g.computeVertexNormals()
  }
}

function hair(){
  return sculpt('밤색 단발과 꽃 머리핀',({grid,sweep,oval})=>{
    // 정수리부터 양쪽 어깨 뒤까지 이어지는 층을 만들고 끝단을 안으로 말아 준다.
    grid(112,38,(u,v)=>{
      const a=2*PI*(u-.5),s=smoothstep(abs(a),.62,1.35)
      const arc=PI*.5*Math.min(1,v/.47),tail=Math.max(0,(v-.47)/.53)
      const flow=a+.031*sin(5*a+7*v)+.045*sin(10*v+.9)*s
      const ridge=.003*cos(19*a+4*v)+.002*sin(32*a-v*3)
      const curl=s*tail*(.026-.02*cos(tail*2*PI))
      const r=sin(arc)*(.162+ridge+curl)
      const y=.035+.166*cos(arc)-tail*(.31*s+.016*sin(8*a)*s+.003)
      const z=-.017+(r+.009*sin(arc))*cos(flow)-tail*s*.03
      const gloss=fall((y-.103-.014*cos(4*a))/.026)
      const tone=tint(shade,chestnut,.5+.46*cos(arc)+ridge*52-.32*tail)
      tone.lerp(new T.Color(honey),gloss*(.11+.045*sin(24*a)))
      return [vec(.014*cos(arc)+r*sin(flow),y,z),tone]
    })
    function lock(path,w,d,axis,n){
      sweep((t,a)=>{
        const top=Math.max(0,cos(a)),glint=fall((t-.43-.027*sin(a+n))/.09)
        return tint(shade,chestnut,.19+.75*top+.13*cos(3*a+t*6))
          .lerp(new T.Color(honey),top*(.25*glint+.04*(1+sin(4*a))))
      },path,w,d,axis,t=>.002+sin(PI*t)**.57*(1.18-.39*t),23,12)
    }
    for(const side of [-1,1]){
      const point=(x,y,z)=>[side*x,y,z]
      for(let j=0;j<6;j++){
        const a=1.02+j*.38
        const path=[[.095,.154,-.01],[.169,.078,-.019],[.17,-.032,-.022],
          [.19,-.15,-.037],[.193,-.227,-.052],[.157,-.28+.025*cos(j*2),-.08]]
        lock(path.map(([r,y,z])=>point(r*sin(a),y,z+r*cos(a))),.044,.014,[side*sin(a),0,cos(a)],j)
      }
      lock([point(.09,.136,.086),point(.131,.075,.103),point(.145,.002,.088),
        point(.14,-.087,.071),point(.155,-.174,.056),point(.124,-.228,.065)],.029,.015,[side,.05,.67],1)
      lock([point(.058,.167,.088),point(.11,.078,.127),point(.125,.008,.101),
        point(.117,-.062,.088),point(.126,-.117,.086)],.015,.009,[side,0,1],5)
      for(let j=0;j<8;j++){
        const a=.91+.278*j
        const path=[[.071,.173,-.01],[.166,.1,-.01],[.183,.019,-.017],
          [.177,-.061,-.031],[.204,-.179,-.053],[.187,-.244+.015*cos(j),-.058],[.16,-.25,-.067]]
        const curve=path.map(([r,y,z],i)=>{
          const angle=a+.066*sin(i+j*.75)
          return point(r*sin(angle),y,z+r*cos(angle))
        })
        sweep(t=>tint('#804034','#c07652',.64*fall((t-.28)/.083)),curve,
          j%2?.0015:.0021,.0014,[side*sin(a),0,cos(a)],true,19,5)
      }
      sweep('#8b4837',[point(.087,.14,.084),point(.126,.069,.119),point(.137,.001,.089),
        point(.131,-.051,.087),point(.115,-.097,.077)],.0021,.002,[0,0,1],true,14,6)
    }
    for(const [i,x] of [-.122,-.097,-.067,-.031,.014,.056,.095,.117].entries()){
      const side=Math.sign(x),depth=.169-.055*(x/.12)**2
      lock([[.023,.185,.018],[.017+.51*x,.157,.111-.027*abs(x)/.12],
        [x+.013,.104,depth-.003],[x,.048,depth],[x+.011*side,.005+.012*sin(i*1.8),depth-.014]],
        i===4?.022:.031,.012,[0,.17,1],i)
    }
    for(const x of [-.101,-.074,-.033,.016,.076]){
      const d=.184-.058*(x/.118)**2
      sweep(t=>tint('#6e302c','#bc7858',.72*fall((t-.58)/.12)),[[.015,.19,.043],
        [.018+.53*x,.147,.138-.027*abs(x)/.12],[x+.017,.095,d],[x,.048,d-.004],[x+.006,.016,d-.024]],
        .002,.001,[0,.21,1],true,18,5)
    }
    sweep('#f0b05d',[[.107,.037,.129],[.132,.044,.113],[.158,.054,.081]],.004)
    for(let i=0;i<6;i++){
      const a=PI*i/3
      oval(cream,.139+.018*cos(a),.052+.019*sin(a),.122-.009*cos(a),.015,.009,.009,a)
    }
    oval('#ffb124',.141,.052,.129,.011,.011,.01)
    oval('#fff5a8',.143,.056,.137,.004,.004,.003)
  })
}

function jacket(){
  return sculpt('살구색 가디건과 꽃 목걸이',({shell,grid,oval,sweep})=>{
    shell('#f6b48a',[[.4,.061,.053],[.497,.05,.055],[.589,.058,.055,.008]])
    shell(cream,[[-.031,.152,.102],[.087,.147,.109],[.19,.143,.11],[.31,.165,.126],
      [.399,.147,.097],[.44,.087,.08],[.455,.061,.064]])
    shell('#ffddaf',[[.445,.083,.079],[.46,.062,.067]])
    const rows=[
      [-.051,.169,.13,.32],[-.048,.176,.136,.32],[-.009,.176,.136,.28],[.08,.16,.123,.29],
      [.155,.153,.122,.32],[.254,.174,.134,.38],[.323,.193,.143,.42],
      [.406,.224,.126,.48],[.439,.21,.102,.62],[.462,.137,.085,.69],[.473,.075,.076,.74]
    ]
    grid(64,rows.length-1,(u,v,j)=>{
      const [y,x,z,opening]=rows[j],a=lerp(opening,2*PI-opening,u)
      const fold=.62*sin(11*a+3*v)+.36*sin(20*a-3*v)
      const r=.004*fold
      return [vec((x+r)*sin(a),y,(z+r)*cos(a)),tint(rib,coral,.81+.15*fold-(j<3?.25:0))]
    })
    shell((_j,a)=>tint(rib,coral,.53+.19*cos(a*74)),[
      [-.052,.168,.133,0,0,.31],[-.049,.18,.14,0,0,.31],[-.011,.181,.141,0,0,.28],[-.006,.176,.136,0,0,.28]
    ],160)
    for(const s of [-1,1]){
      const edge=rows.map(([y,x,z,a])=>[s*x*sin(a),y,z*cos(a)])
      edge.push([s*.069,.478,.011],[s*.054,.479,-.048],[0,.477,-.07])
      sweep(rib,edge,.014,.007,[0,1,.78],false,38,10)
      sweep(peach,edge.map(([x,y,z])=>[x,y+.003,z+.004]),.011,.007,[0,1,.78],false,38,10)
      for(const j of [2,3,4,5,6]){
        const [x,y,z]=edge[j]
        if(s===1){
          oval('#bc6239',x,y,z+.011,.011,.011,.006)
          oval('#ffdb99',x,y,z+.014,.009,.009,.006)
        }else oval(rib,x,y,z+.012,.002,.006,.002)
      }
      sweep('#d29249',[[s*.062,.464,.047],[s*.044,.433,.085],[s*.026,.405,.101],[0,.382,.11]],.002)
    }
    for(let i=0;i<5;i++){
      const a=i*PI*.4
      oval('#ffd58a',.008*cos(a),.376+.008*sin(a),.113,.007,.004,.003,a)
    }
    oval('#da7249',0,.376,.117,.004,.004,.003)
  })
}

function sleeves(){
  const upper=sculpt('가디건 어깨',({shell})=>{
    shell((j,a)=>tint(rib,coral,.8+.11*sin(a*5+j*.9)),[
      [-.333,.047,.05],[-.311,.068,.066],[-.277,.071,.074],[-.249,.063,.065],[-.214,.071,.071],
      [-.172,.068,.071],[-.09,.072,.075],[-.041,.077,.081],[0,.068,.073],[.029,.052,.055],[.045,.001,.001]
    ])
  })
  const lower=sculpt('니트 소매',({shell,oval})=>{
    oval(coral,0,0,0,.066,.066,.066)
    shell((j,a)=>tint(rib,coral,.78+.13*cos(a*6+j)),[
      [-.23,.036,.037],[-.194,.047,.05],[-.178,.061,.062],[-.153,.063,.069],
      [-.096,.06,.065],[-.045,.066,.067],[.005,.061,.063]
    ])
    shell((_j,a)=>tint(coral,peach,.5+.32*cos(a*24)),[
      [-.239,.035,.036],[-.235,.044,.045],[-.199,.046,.048],[-.19,.048,.049]
    ],64)
    shell(cream,[[-.226,.045,.047],[-.222,.045,.047]])
    oval('#ffca9f',0,-.244,0,.033,.03,.034)
  })
  return {upper,lower}
}

export function makeSora(){
  const actor=makeMinjae()
  const {root,head}=actor
  root.name='소라'
  features(head)
  head.getObjectByName('tousled hair').removeFromParent()
  head.add(hair())
  const shirt=root.getObjectByName('shirt')
  shirt.visible=false
  shirt.parent.add(jacket())
  const {upper,lower}=sleeves()
  for(const child of root.children){
    if(!(child instanceof T.Mesh))continue
    if(child.name==='sleeve')child.geometry=upper.geometry
    if(child.name==='forearm')child.geometry=lower.geometry
  }
  return actor
}
