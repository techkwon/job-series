import * as T from './vendor/three.module.js'
import {makeMinjae,sculpt} from './minjae.js'
import {decal,plane,words,star} from './kit.js'
import {blueJacket} from './actor-jinwoo.js'

const styles={
  cinema:['#243d66','#122143','#ffc086','#fff6e2'],
  park:['#14847c','#0c4a51','#ffc05b','#fff4df'],
  festival:['#805ec5','#302348','#e2f896','#f0f0ff'],
  burger:['#cb3840','#832a32','#ffbd46','#ffedb9']
}
const {sin,cos,PI}=Math
const {lerp}=T.MathUtils
const clothes=new Map(),tags=new Map()
const F=[0,0,1],B=[0,0,-1]
const ink='#243047'
const seam=(a,b)=>{
  const dark=new T.Color(a),light=new T.Color(b)
  return (j,u)=>dark.clone().lerp(light,.804+.119*cos(11*u+j*.63)+.058*cos(5*u+j*.84))
}

// 몸판의 맞춤선을 공유해 앞치마·라펠·주머니가 곡면에서 뜨거나 몸 안으로 들어가지 않게 한다.
const outline=[[-.206,.188,.153],[-.106,.181,.143],[-.048,.175,.126],[.025,.174,.125],[.071,.168,.124],
  [.162,.168,.126],[.261,.178,.133],[.334,.189,.137],[.393,.207,.123],[.42,.198,.107],[.445,.144,.085],
  [.46,.092,.074],[.47,.061,.06]]
function surface(x,y,lift=0){
  let i=1
  while(i<outline.length-1&&outline[i][0]<y)i++
  const [h,w,d]=outline[i-1],[top,max,depth]=outline[i],v=(y-h)/(top-h)
  const a=lerp(w,max,v),b=lerp(d,depth,v)
  return [x,y,lift+b*Math.sqrt(Math.max(0,1-(x/a)**2))]
}
function jacket(style){
  const [fabric,deep,trim,cream]=styles[style]
  const film=style==='cinema',park=style==='park',stage=style==='festival',burger=style==='burger'
  const shirt=film||burger?cream:stage?'#2d263d':fabric
  const shade=film?'#bc9075':burger?'#dd9252':stage?'#1b1731':deep
  return sculpt('근무복',({grid,shell,oval,panel,sweep})=>{
    const stitch=(c,pts,size=.0022,n=F)=>sweep(c,pts,size,size*.87,n,false,Math.max(6,pts.length*2),5)
    // 라펠이나 앞치마의 실제 재단 외곽을 따라 너비가 변하는 천 조각.
    const cloth=(c,rows,height=.01,segments=16)=>grid(segments,rows.length-1,(u,v,k)=>{
      const [y,min,max]=rows[k],x=lerp(min,max,u)
      return [new T.Vector3(...surface(x,y,height+.001*sin(u*6*PI+v*8))),typeof c==='function'?c(k,(u-.5)*1.48):c]
    })
    shell('#e7a57d',[[.403,.067,.064],[.48,.053,.054],[.611,.063,.061,.005]],22)
    const lining=outline.slice(2)
    lining.splice(3,0,[.099,.166,.121])
    shell(seam(shade,shirt),lining,36)
    shell(shade,[[-.052,.167,.124],[-.041,.18,.13],[-.022,.177,.13]],30)
    // 지퍼, 깃과 바깥 조끼가 몸판의 앞여밈을 따라간다.
    if(film||stage){
      const gap=stage?[.057,.054,.051,.044,.048,.052,.051,.068,.098,.111,.083,.068]:
        [.002,.002,.002,.002,.002,.002,.002,.037,.068,.089,.089,.069]
      const rows=outline.slice(1).map(([y,w,d],k)=>[y,w+.007,d+.009,0,0,Math.asin(Math.min(.96,gap[k]/(w+.007)))])
      shell(seam(deep,fabric),rows,42)
      for(const s of [-1,1]){
        const edge=rows.map(([y,w,d,,,a])=>[s*w*sin(a),y,d*cos(a)])
        stitch(deep,edge,.007)
        stitch(stage?trim:'#ffa56e',edge.map(([x,y,z])=>[x+s*.003,y,z+.006]),.002)
        for(const y of [0,.198]){
          const pocketY=stage?y+.013:y+.016
          const pocket=[[pocketY,s*.058,s*.132],[pocketY+.019,s*.057,s*.135]]
          if(y&&stage)continue
          if(y&&s>0)continue
          cloth(deep,pocket,.019,8)
          stitch(stage?trim:'#efb488',[surface(.061*s,pocketY+.015,.022),surface(.092*s,pocketY+.016,.023),surface(.131*s,pocketY+.016,.022)],.0025)
        }
        if(film){
          cloth('#375780',[[.269,.006*s,.016*s],[.375,.057*s,.125*s],[.391,.081*s,.108*s],[.421,.082*s,.138*s],[.449,.085*s,.104*s]],.016)
          stitch(trim,[[s*.013,.27,.153],surface(.073*s,.335,.019),surface(.127*s,.374,.018)],.0019)
          panel(cream,[[s*.061,.46,.077],[s*.09,.433,.083],[s*.047,.38,.139],[s*.016,.421,.131]])
          oval('#ce6544',s*.032,.424,.146,.03,.022,.013,s*.17,12,7)
          oval('#ff9656',s*.038,.427,.158,.016,.01,.005,s*.25,10,5)
          if(s<0)panel(cream,[surface(-.123,.229,.021),surface(-.111,.245,.023),surface(-.093,.229,.022)])
        }else{
          // 라임색 반사띠는 뒤쪽 관객석에서도 보이게 옆구리까지 이어진다.
          const strap=[[.128*s,.432,-.061],[.118*s,.449,.032],[.1*s,.414,.113],[.07*s,.33,.161],[.006*s,.22,.179]]
          stitch('#1a203a',strap,.012)
          stitch(trim,strap.slice(1).map(([x,y,z])=>[x+s*.0015,y,z+.01]),.0038)
          sweep('#ccacff',[[s*.179,.408,-.072],[s*.142,.43,-.056],[s*.1,.444,-.056]],.006,.003,B)
        }
      }
      if(film){
        oval('#462637',0,.421,.152,.014,.015,.013,0,10,6)
        for(let i=0;i<4;i++){
          const y=.247-i*.068
          oval(trim,...surface(.007,y,.016),.008,.008,.004,0,9,5)
        }
        for(let k=0;k<2;k++)shell(k?trim:deep,[[-.089+.014*k,.192,.154,0,0,.025],[-.077+.008*k,.191,.152,0,0,.025]],36)
      }else{
        shell(deep,[[.258,.186,.147,0,0,.287],[.318,.198,.152,0,0,.287]],36)
        shell(trim,[[.274,.191,.153,0,0,.283],[.303,.199,.156,0,0,.283]],36)
        for(let k=0;k<3;k++){
          const x=-.021+k*.021
          stitch('#f4e0bb',[[x,.448,.092],[x,.379,.136],[x,.316,.141]],.002)
        }
        shell(ink,[[.196,.008,.008,.177],[.219,.01,.01,.175],[.228,.007,.007,.175]],10)
        oval('#dab173',0,.213,.187,.004,.004,.003,0,8,5)
        // 출입증의 끈 부착부와 투명 슬리브
        panel('#322943',[[-.072,.1,.174],[.072,.1,.174],[.072,.202,.174],[-.072,.202,.174]])
        panel(trim,[[-.068,.105,.177],[.068,.105,.177],[.068,.198,.177],[-.068,.198,.177]])
        for(let k=0;k<6;k++){
          const x=.012+.008*k
          panel(ink,[[x,.11,.181],[x+.003,.11,.181],[x+.003,.125,.181],[x,.125,.181]])
        }
      }
    }
    if(park){
      // 같은 색 끈을 찾아 손짓을 읽는 공원 진행복.
      for(const s of [-1,1]){
        stitch(cream,[[s*.064,.453,.063],[s*.117,.446,.061],[s*.19,.415,.057]],.006)
        stitch(trim,[[s*.075,.453,-.053],[s*.152,.432,-.048],[s*.199,.395,-.032]],.009)
        stitch(trim,[[0,.445,-.088],[s*.101,.453,-.026],[s*.104,.441,.07],[s*.044,.408,.128],[.002,.398,.151]],.023)
        stitch('#ef8a42',[[s*.097,.431,.088],[s*.046,.394,.139],[0,.384,.145]],.005)
        sweep(trim,[[.001,.393,.156],[s*.021,.36,.159],[s*.048,.312-s*.016,.145]],.019,.005,F,t=>.29+Math.sin(PI*t)**.44,7,6)
        cloth('#126964',[[.108,.051*s,.142*s],[.12,.046*s,.151*s],[.228,.048*s,.148*s]],.006,8)
        stitch(cream,[surface(.048*s,.215,.011),surface(.099*s,.215,.012),surface(.15*s,.215,.011)],.0025)
      }
      oval('#f99044',0,.389,.156,.024,.022,.016,0,12,7)
      // 작은 북 문양
      oval(cream,...surface(-.099,.279,.012),.03,.03,.011,0,16,9)
      oval(trim,...surface(-.099,.279,.021),.022,.022,.009,0,14,7)
      for(const x of [-.105,-.092])oval(ink,...surface(x,.282,.031),.003,.004,.002,0,7,4)
      shell(deep,[[-.011,.18,.133],[.042,.182,.134]],32)
      shell(trim,[[.007,.182,.135],[.015,.183,.136]],32)
      for(let i=0;i<2;i++){
        const c=i?cream:deep
        panel(c,[[-.028,.004,.136+i*.001],[.028,.004,.136+i*.001],[.028,.034,.136+i*.001],[-.028,.034,.136+i*.001]])
      }
      panel(deep,[[-.021,.01,.139],[.021,.01,.139],[.021,.028,.139],[-.021,.028,.139]])
    }
    if(burger){
      // 버거 크루의 포켓 달린 앞치마와 등에서 교차하는 면 끈.
      const front=[[-.206,-.176,.176],[-.171,-.177,.177],[-.105,-.175,.175],[-.049,-.163,.163],[.024,-.154,.154],[.089,-.15,.15],[.099,-.142,.142],[.113,-.124,.124],[.19,-.111,.111],[.268,-.114,.114],[.341,-.114,.114]]
      cloth(seam(deep,fabric),front,.014,30)
      for(const s of [-1,1]){
        // 어깨에 걸쳐지는 끈
        const strap=[[s*.1,.307,.134],[s*.108,.394,.11],[s*.119,.448,.033],[s*.115,.442,-.054],[s*.084,.377,-.129],
          [0,.192,-.14-s*.004],[-s*.109,.041,-.121]]
        sweep(fabric,strap,.02,.009,F,false,24,7)
        stitch(deep,strap.slice(0,3).map(([x,y,z])=>[x+.016*s,y,z+.006]),.002)
        oval(trim,...surface(s*.096,.323,.02),.007,.007,.005,0,10,5)
        stitch(cream,front.slice(0,6).map(([y,_a,x])=>surface(s*(x-.013),y+.006,.018)),.0024)
        panel(fabric,[[s*.051,.474,.065],[s*.12,.443,.081],[s*.089,.382,.126],[0,.423,.118]])
      }
      shell(deep,[[.026,.183,.142],[.067,.179,.143]],30)
      cloth('#ac313c',[[-.114,-.105,.105],[-.02,-.108,.108],[.033,-.108,.108]],.026)
      for(const y of [-.189,.021,.329]){
        const w=y<-.14?.16:.106
        stitch(trim,Array.from({length:9},(_,k)=>surface(w*(k/4-1),y,y===.021?.031:.02)),.003)
      }
      stitch('#ff9b67',[[0,-.105,.173],[0,-.056,.16],[0,.024,.154]],.0024)
      for(let k=0;k<4;k++){
        const y=.212+k*.011
        const s=k===3?.019:.027
        stitch(k===1?cream:trim,[surface(-.064-s,y,.021),surface(-.064,y+(k===3?.008:0),.021),surface(-.064+s,y,.021)],.0042)
      }
      oval(deep,0,.393,.134,.007,.007,.004,0,8,6)
    }
    if(!film){
      // 옆과 뒤에서도 작업복 봉제선이 드러난다.
      for(const s of [-1,1])stitch(shade,[[s*.17,.072,-.033],[s*.171,.235,-.018],[s*.194,.341,-.033]],.003)
    }
  })
}

function sleeves(style){
  const [fabric,deep,trim,cream]=styles[style]
  const film=style==='cinema',stage=style==='festival',burger=style==='burger'
  const cloth=film||burger?cream:stage?'#2f2940':fabric
  const shade=film||burger?'#d4a876':deep
  const upper=sculpt('소매',({shell})=>{
    shell(seam(shade,cloth),[[-.332,.051,.054],[-.323,.065,.065],[-.29,.074,.074],[-.268,.065,.073],[-.24,.074,.081],[-.19,.068,.076],[-.135,.081,.083],[-.047,.084,.087],[.003,.082,.085],[.036,.064,.07],[.052,.026,.045],[.054,0,0]],24)
    if(!film){
      shell(burger?fabric:deep,[[-.309,.069,.072],[-.293,.076,.077],[-.266,.076,.079]],20)
      shell(trim,[[-.292,.077,.077],[-.283,.077,.079]],20)
    }else{
      shell('#f6d6b4',[[-.301,.076,.083],[-.273,.075,.081]],22)
      shell(cream,[[-.292,.077,.084],[-.242,.078,.084]],22)
    }
    if(stage)shell(fabric,[[-.089,.086,.088],[-.054,.088,.089]],22)
    if(burger)for(const y of [-.091,-.116])shell(fabric,[[y,.085,.089],[y+.012,.086,.089]],22)
  }).geometry
  return upper
}

function badge(name,style){
  const id=style+name
  if(tags.has(id))return tags.get(id)
  const [fabric,deep,trim,cream]=styles[style]
  const sign=decal((g,w,h)=>{
    g.fillStyle=deep
    g.beginPath();g.roundRect(1,1,w-2,h-2,17);g.fill()
    g.fillStyle=trim;g.beginPath();g.roundRect(5,5,w-10,h-10,13);g.fill()
    g.fillStyle=cream;g.beginPath();g.roundRect(13,13,w-26,h-26,9);g.fill()
    if(style==='cinema')star(g,51,h/2,29,'#dd762b')
    else {
      g.fillStyle=fabric;g.beginPath();g.arc(51,h*.5,24,0,2*PI);g.fill()
      star(g,51,h*.5,17,cream)
    }
    words(g,name,198,h*.524,90,deep,193)
  },330,131)
  tags.set(id,sign)
  return sign
}
function earpiece(){
  return sculpt('무전 이어셋',({oval,sweep})=>{
    oval('#2d2c39',.175,-.039,-.012,.012,.031,.024,0,13,7)
    oval('#653e92',.184,-.037,-.009,.005,.018,.015,0,10,6)
    sweep('#24273a',[[.182,-.031,.001],[.174,-.078,.077],[.139,-.101,.124],[.076,-.118,.153]],.004,.004,[1,0,.35],false,12,5)
    oval('#222136',.068,-.119,.157,.017,.011,.011,0,12,7)
    oval('#cce973',.067,-.117,.168,.004,.003,.002,0,7,4)
  })
}
// 앉아 있을 때는 천이 무릎 위로 접히고 보행 시에는 앞으로 나가는 쪽 옷자락만 따라간다.
function folds(coat,apron){
  const geo=coat.geometry,p=geo.attributes.position
  const targets=[0,-1,1].map(s=>{
    const dest=p.clone()
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
      const hem=Math.max(0,.099-y)
      if(!hem)continue
      const front=T.MathUtils.smoothstep(z,-.016,.069)
      if(s===0){
        const rest=hem*front
        const drape=1-.21*T.MathUtils.smoothstep(Math.abs(x),.14,.191)
        dest.setXYZ(i,x*(1+.23*hem),Math.max(-.062,y+.83*rest*drape),z+rest*(apron?.73:.39))
      }else{
        const lead=T.MathUtils.smoothstep(s*x,-.075,.075)
        const weight=lead*front+(1-lead)*(1-front)
        dest.setXYZ(i,x*(1+.78*hem),y+.145*hem*weight,(1+.36*hem)*z+.72*hem*weight*(2*front-1))
      }
    }
    return dest
  })
  geo.morphAttributes.position=targets
  coat.updateMorphTargets()
}
// 사복에 긴 소매가 있는 동료에게도 같은 작업복을 입힌다. 손목의 색조는 손등에서 가져온다.
const forearms=new Map()
let model
function bareArm(hand){
  if(!model)model=makeMinjae('shirt')
  const key=hand.geometry.uuid
  if(!forearms.has(key)){
    const forearm=model.root.getObjectByName('forearm').geometry.clone()
    const color=forearm.attributes.color
    const old=new T.Color().fromBufferAttribute(model.handL.children[0].geometry.attributes.color,0)
    const tone=new T.Color().fromBufferAttribute(hand.geometry.attributes.color,0)
    for(let i=0;i<color.count;i++)color.setXYZ(i,color.getX(i)*tone.r/old.r,color.getY(i)*tone.g/old.g,color.getZ(i)*tone.b/old.b)
    forearms.set(key,forearm)
  }
  return forearms.get(key)
}

export function wear(a,name,style){
  if(!clothes.has(style)){
    if(style==='street')clothes.set(style,blueJacket())
    else clothes.set(style,{coat:jacket(style),upper:sleeves(style),radio:style==='festival'?earpiece():null})
    folds(clothes.get(style).coat,style==='burger')
  }
  const suit=clothes.get(style),body=a.root.getObjectByName('body')
  for(const child of [...body.children]){
    if(child===a.head||child.name==='trousers')continue
    child.removeFromParent()
  }
  if(style!=='street')a.head.getObjectByName('모자와 안경')?.removeFromParent()
  const coat=suit.coat.clone()
  body.add(coat)
  const bag=suit.bag?.clone()
  if(bag)body.add(bag)
  if(suit.radio)a.head.add(suit.radio.clone())
  for(const part of a.root.children){
    if(part.name==='sleeve')part.geometry=suit.upper
    if(part.name==='forearm'){
      if(suit.lower)part.geometry=suit.lower
      else if(name==='동료')part.geometry=bareArm(a.handL.children[0])
    }
  }
  if(style!=='street'&&typeof document!=='undefined'){
    const tag=badge(name,style)
    if(style==='festival')plane(body,tag,0,.165,.182,.124,.05)
    else {
      const x=style==='burger'?.045:.089,y=style==='park'?.27:.285,w=style==='burger'?.112:.117
      const coords=surface(x,y,style==='park'?.013:.025)
      const plate=plane(body,tag,coords[0],y,coords[2],w,w*.396)
      plate.rotation.y=style==='burger'?.2:.39
    }
  }
  return {folds:coat.morphTargetInfluences,bag}
}

export function isUniform(outfit){return Object.hasOwn(styles,outfit)}
