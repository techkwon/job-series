import * as T from './vendor/three.module.js'
import {makeBarista,makeGuest} from './barista.js'
import {makeMinjae,sculpt} from './minjae.js'
import {decal,plane,words} from './kit.js'

const {sin,cos}=Math,tau=2*Math.PI
const wine='#70324a',navy='#233855',cream='#fff1d9',brass='#e3b76d',ink='#302733'
const clothes=new Map()
const blend=(a,b,t)=>new T.Color(a).lerp(new T.Color(b),T.MathUtils.clamp(t,0,1))
const profiles={
  lead:[navy,'연회팀',cream],hero:[wine,'서윤',cream],kitchen:['#f4ede1','주방',cream],wash:['#2e706b','세척','#daecdf']
}

function tailor(role){
  const [fabric,label,sleeve]=profiles[role]
  const cook=role==='kitchen',wash=role==='wash'
  const seam=blend(ink,fabric,.47)
  const body=sculpt(label+' 근무복',({shell,oval,sweep,panel})=>{
    shell('#ebae89',[[.421,.069,.066],[.486,.053,.057],[.595,.058,.062,.004]])
    shell(sleeve,[[-.036,.166,.124],[.089,.156,.11],[.309,.167,.124],[.416,.171,.108],[.456,.087,.071],[.477,.065,.063]])
    const rows=[
      [-.071,.165,.118],[-.059,.181,.135],[.052,.169,.128],[.167,.161,.124],
      [.264,.179,.135],[.329,.193,.14],[.397,.208,.125],[.431,.183,.104],[.452,.088,.079]
    ]
    for(const [i,row] of rows.entries()){
      const edge=cook?0:i<5?.022:[.239,.423,.65,.957][i-5]
      row.push(0,0,edge)
    }
    shell((j,a)=>blend(seam,fabric,.84+.133*Math.sin(11*a+j*.36)),rows,46)
    for(const side of [-1,1]){
      const path=rows.map(([y,w,d,,,a])=>[side*w*Math.sin(a),y,d*Math.cos(a)])
      if(!cook)sweep(seam,path,.005,.005,[0,0,1],false,25)
      for(let i=0;i<4;i++){
        if(side<0&&!cook)continue
        oval(cook?ink:brass,side*(cook?.055:.004),.045+i*.069,[.128,.125,.129,.136][i],.009,.009,.005)
      }
      if(!cook&&!wash){
        panel(sleeve,[[side*.062,.465,.069],[side*.011,.416,.117],[side*.069,.366,.146],[side*.119,.409,.106]])
        sweep(brass,[[side*.041,.307,.14],[side*.084,.37,.126],[side*.12,.409,.11]],.0022)
        sweep(seam,[[side*.046,.086,.127],[side*.102,.089,.105],[side*.153,.092,.058]],.009,.006)
      }
    }
    if(cook){
      shell(cream,[[.423,.104,.089],[.478,.078,.076],[.485,.065,.067]])
      sweep(ink,[[.105,.379,.116],[.074,.25,.126],[.073,.004,.124]],.003)
    }else if(wash){
      shell(fabric,[[-.194,.193,.153],[.077,.187,.152],[.317,.183,.142,0,0,.062]])
      shell('#c5dcbb',[[.074,.191,.156],[.093,.191,.157]])
    }else if(role==='lead'){
      oval(wine,0,.416,.136,.029,.019,.022)
      for(const side of [-1,1])oval(wine,side*.036,.411,.133,.037,.024,.012,side*.207)
    }
  })
  const upper=sculpt('셔츠 소매',({shell,sweep})=>{
    shell((j,a)=>blend('#b7a89c',sleeve,.856+.127*Math.sin(4*a+j)),[
      [-.326,.051,.052],[-.308,.058,.059],[-.286,.061,.06],[-.266,.058,.057],
      [-.253,.064,.063],[-.225,.061,.064],[-.148,.067,.069],[-.074,.074,.076],
      [-.025,.072,.073],[.008,.064,.064],[.033,.044,.043],[.048,.002,.002]
    ])
    sweep('#d2bc9c',[[.01,.013,.059],[.011,-.055,.075],[.011,-.145,.069],[.011,-.245,.064]],
      .0014,.0017,[0,0,1],true,12,4)
  }).geometry
  const lower=sculpt('단추 달린 소맷단',({shell,oval})=>{
    oval(sleeve,0,-.002,0,.055,.053,.055)
    shell((i,a)=>blend('#ccbba9',sleeve,.819+.151*Math.sin(5*a+i)),[
      [-.245,.036,.038],[-.192,.046,.049],[-.181,.057,.059],[-.166,.052,.056],[-.146,.056,.057],
      [-.113,.055,.055],[-.056,.059,.06],[-.016,.057,.058],[.018,.051,.054]
    ])
    shell(sleeve,[[-.248,.039,.041],[-.244,.043,.045],[-.191,.05,.053],[-.186,.047,.051]])
    shell('#c8ae91',[[-.19,.05,.053],[-.187,.049,.052]])
    shell(brass,[[-.229,.045,.047],[-.226,.045,.047]])
    oval(brass,0,-.205,.048,.006,.006,.003)
    oval('#edb88f',0,-.242,0,.028,.027,.027)
  }).geometry
  const shoe=sculpt('검정 근무화',({shell,oval})=>{
    shell(ink,[[.004,.061,.115,.048],[.015,.071,.135,.052],[.049,.069,.131,.052],[.084,.064,.116,.04],[.113,.06,.08],[.133,.051,.062]])
    shell('#151d24',[[.006,.072,.137,.052],[.027,.073,.136,.052]])
    oval('#503d42',0,.087,.122,.05,.013,.032)
  }).geometry
  const tag=decal((g,w,h)=>{
    g.fillStyle=brass;g.fillRect(0,0,w,h)
    g.fillStyle='#fff7da';g.fillRect(5,5,w-10,h-10)
    words(g,label,w/2,h*.52,104,ink,w*.832)
  },334,144)
  return {body,upper,lower,shoe,tag}
}

function uniform(actor,role){
  if(!clothes.has(role))clothes.set(role,tailor(role))
  const suit=clothes.get(role),body=actor.root.getObjectByName('body')
  for(const obj of [...body.children]){
    if(obj===actor.head||obj.name==='trousers'||obj.name==='다홍색 스카프')continue
    obj.removeFromParent()
  }
  body.add(suit.body.clone())
  // 가슴의 앞단에서 시작해 조끼 봉제선까지만 쓴다. 오른팔이 올라가도 글자 끝은 소매 앞에 남는다.
  const z=role==='wash'?.163:.151
  const badge=plane(body,suit.tag,.071,.297,z,.113,.049)
  badge.name='근무 명찰'
  badge.rotation.y=.214
  for(const p of actor.root.children){
    if(p.name==='sleeve')p.geometry=suit.upper
    if(p.name==='forearm')p.geometry=suit.lower
    if(p.name==='sneaker')p.geometry=suit.shoe
  }
  return actor
}
export function makeUsher(){
  return uniform(makeBarista('cafe'),'hero')
}

export function makeColleague(role){
  const actor=role==='lead'?makeGuest(4):role==='wash'?makeMinjae():makeGuest(0)
  actor.root.name=profiles[role][1]
  if(role==='kitchen'){
    actor.head.getObjectByName('모자와 안경')?.removeFromParent()
    actor.head.add(sculpt('주방 위생모',({shell,oval})=>{
      shell(cream,[[.019,.19,.192],[.119,.193,.194],[.141,.176,.187]])
      oval(cream,0,.147,0,.213,.108,.213)
      shell('#d6c7b1',[[.043,.191,.194],[.048,.192,.195]])
    }))
  }
  return uniform(actor,role)
}

// 마감 직전 주방과 홀에 고맙다고 인사하러 온 어른.
export function makeElder(){
  if(!clothes.has('hero'))clothes.set('hero',tailor('hero'))
  const a=makeGuest(3),body=a.root.getObjectByName('body')
  a.root.name='감사를 전하는 어른'
  body.getObjectByName('외출복').removeFromParent()
  body.add(sculpt('겹깃과 자수 고름, 잔주름이 진 치마',({shell,sweep,panel,oval,grid})=>{
    shell('#f3b68e',[[.385,.066,.063],[.472,.052,.055],[.591,.061,.056]])
    const skirt=[[-.829,.394,.258],[-.806,.395,.26],[-.69,.37,.24],[-.435,.319,.218],
      [-.26,.257,.18],[.041,.205,.153],[.182,.18,.132],[.232,.179,.118]]
    grid(104,skirt.length-1,(u,q,j)=>{
      const [y,w,d]=skirt[j],theta=u*tau
      const pleat=.016*cos(24*theta)*(1-q*.67)
      return [new T.Vector3((w+pleat)*sin(theta),y,(d+pleat)*cos(theta)),blend('#65375b','#b35875',.63+.26*cos(24*theta)+.079*q)]
    })
    shell((_j,k)=>blend('#ae6961','#ffcfb8',.789+.144*cos(k*5)),[[.107,.213,.165],[.121,.214,.166],[.183,.19,.138],
      [.341,.194,.14],[.407,.215,.12],[.451,.158,.098],[.472,.074,.072]])
    shell('#c37e75',[[.107,.214,.166],[.117,.215,.167]])
    for(const s of [-1,1]){
      sweep('#c97d6d',[[.054*s,.479,.054],[.109*s,.44,.093],[.079*s,.398,.139],[-.065*s,.291,.147]],.03,.009)
      sweep(cream,[[.046*s,.481,.06],[.096*s,.443,.106],[.072*s,.403,.143],[-.061*s,.297,.156]],.019,.007)
      sweep(wine,[[.046,.302,.154],[.046+s*.089,.323,.164],[.046+s*.076,.29,.172],[.046,.302,.159]],.017,.007)
    }
    panel(wine,[[.025,.312,.171],[.067,.298,.181],[.112,.018,.186],[.073,.043,.188]])
    panel('#a44f62',[[.064,.316,.17],[.106,.29,.176],[.145,.068,.153],[.122,.092,.156]])
    oval(brass,.048,.303,.181,.014,.014,.008)
  }))
  const upper=sculpt('살구색 한복 소매',({shell})=>{
    shell('#f5b899',[[-.333,.076,.077],[-.282,.082,.087],[-.06,.081,.089],[.007,.068,.072],[.048,0,0]])
  }).geometry
  const lower=sculpt('끝동',({shell,oval})=>{
    oval('#f5b899',0,0,0,.078,.078,.082)
    shell('#f5b899',[[-.227,.066,.072],[-.184,.08,.085],[-.092,.076,.081],[.007,.076,.077]])
    shell(cream,[[-.243,.055,.06],[-.218,.07,.073]])
    oval('#ffc09b',0,-.244,0,.032,.035,.034)
  }).geometry
  for(const part of a.root.children){
    if(!(part instanceof T.Mesh))continue
    if(part.name==='sleeve')part.geometry=upper
    if(part.name==='forearm')part.geometry=lower
    if(part.name==='sneaker')part.geometry=clothes.get('hero').shoe
  }
  return a
}
