import * as T from './vendor/three.module.js'
import {makeBarista,makeGuest} from './barista.js'
import {makeSora} from './sora.js'
import {makeMinjae,sculpt} from './minjae.js'
import {decal,plane,words} from './kit.js'

const {PI,sin,cos}=Math,tau=2*PI
const linen='#fff3cf',indigo='#223e57',red='#b94935',gold='#ffc463'
const embroidery=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
const cache=new Map()
function sample(id,build){
  if(!cache.has(id))cache.set(id,build())
  return cache.get(id)
}

function noodlePatch(){
  const patch=sculpt('보리 이삭과 국수 한 그릇 자수',({sweep,oval,panel})=>{
    const stitch=(c,a,b,r=.002)=>sweep(c,[a,b],r,.001,[0,0,1],false,2,5)
    for(let j=-1;j<=1;j++){
      const x=j*.017
      sweep(linen,[[x,.219,.17],[x-.004,.23,.17],[x+.004,.242,.17],[x,.253,.17]],.0019,.001,[0,0,1],false,12,6)
    }
    oval(gold,0,.211,.17,.043,.006,.002)
    for(let j=0;j<14;j++){
      const a=PI*j/14,b=PI*(j+1)/14
      panel(linen,[[0,.207,.169],[.05*cos(a),.207-.036*sin(a),.169],[.05*cos(b),.207-.036*sin(b),.169]])
    }
    stitch(linen,[-.026,.169,.17],[.026,.169,.17],.003)
    stitch(indigo,[-.045,.202,.171],[.045,.202,.171],.0016)
    for(const s of [-1,1])for(let i=0;i<4;i++)oval(gold,s*(.041+.006*i),.182+.01*i,.168,.003,.006,.002,-s*.81)
  })
  patch.material=embroidery
  return patch
}

function apron(a,color){
  const body=a.root.getObjectByName('body')
  const bib=body.getObjectByName('shirt')
  bib.geometry=sample('앞치마'+color,()=>{
    const geo=bib.geometry.clone(),vertices=geo.attributes.color
    const c=new T.Color()
    for(let i=0;i<vertices.count;i++){
      c.fromBufferAttribute(vertices,i)
      if(c.g>c.r*1.45&&c.b>c.r){
        const brightness=.51+3.71*c.g
        c.set(color).multiplyScalar(brightness)
        vertices.setXYZ(i,c.r,c.g,c.b)
      }
    }
    return geo
  })
  body.add(sample('국수',noodlePatch).clone())
  return body
}
export function makeServer(){
  const actor=makeBarista('cafe')
  const body=apron(actor,red)
  body.getObjectByName('아침 해와 커피잔 자수')?.removeFromParent()
  return actor
}

function bonnet(chef){
  return sculpt(chef?'흰 조리모':'은정의 앞머리와 머릿수건',({grid,shell,sweep,oval})=>{
    const dark=chef?'#302d35':'#4a2932',rust=chef?'#5b5351':'#894934'
    grid(74,27,(u,v)=>{
      const a=tau*u,theta=(1.45+.86*T.MathUtils.smoothstep(1-cos(a),.15,1.76))*v
      const r=(.167+.0021*cos(a*25+.82*v))*sin(theta)
      return [new T.Vector3(r*sin(a),.021+.171*cos(theta),-.014+r*cos(a)),new T.Color(dark).lerp(new T.Color(rust),.36+.176*cos(15*a))]
    })
    for(let i=-4;i<=4;i++){
      const x=.029*i,d=.159-.067*(x/.127)**2
      sweep(i%3?dark:rust,[[.079,.131,.041],[.042+.52*x,.133,.124],[x,.071,d],[x-.031,.036+.01*sin(i*7),d-.006]],
        .035,.021,[0,.06,1],true,19,8)
    }
    for(const s of [-1,1]){
      const p=(x,y,z)=>[s*x,y,z]
      sweep(dark,[p(.112,.103,.074),p(.153,.05,.04),p(.135,-.037,.04)],.029,.018,[s,.12,.31],true,14,8)
    }
    if(chef){
      shell(linen,[[.07,.19,.192,.008],[.14,.198,.196,.008],[.218,.183,.177,-.015],[.229,.145,.143,-.026],[.231,0,0]],48)
      shell(indigo,[[.081,.198,.198,.008],[.097,.198,.198,.008]])
      for(const s of [-1,1])sweep('#553634',[[s*.002,-.093,.153],[s*.025,-.098,.139],[s*.043,-.103,.119]],.006,.004,[0,0,1],true)
    }else{
      oval(dark,0,-.055,-.139,.089,.088,.094)
      const honey='#ec9941'
      grid(80,8,(u,v)=>{
        const a=u*tau,r=.169-.016*v-.006*cos(a)
        return [new T.Vector3(r*sin(a),.058+.077*v+.051*cos(a),-.02+(r+.012)*cos(a)),v>.819?linen:honey]
      })
      for(const s of [-1,1])sweep(honey,[[0,.066,-.179],[s*.041,.017,-.211],[s*.033,-.071,-.215]],.025,.012)
    }
  })
}
function colleague(chef){
  const a=makeMinjae('apron'),name=chef?'주방 동료':'은정'
  a.root.name=name
  a.head.getObjectByName('tousled hair').removeFromParent()
  if(!chef){
    const face=sample('동료 표정',()=>makeSora().head)
    for(const id of ['face','brows','iris','eyes','smile'])a.head.getObjectByName(id).geometry=face.getObjectByName(id).geometry
  }
  a.head.add(sample(name+' 머리',()=>bonnet(chef)).clone())
  const body=apron(a,chef?'#2b756b':indigo)
  body.getObjectByName('민재 명찰').removeFromParent()
  const card=sample(name+' 표찰',()=>decal((g,w,h)=>{
    g.fillStyle=linen;g.fillRect(0,0,w,h)
    words(g,chef?'주방':'은정',w/2,h*.515,99,indigo)
  },273,118))
  plane(body,card,.042,.306,.168,.11,.048).rotation.y=.15
  return a
}
export const makeSenior=()=>colleague(false)
export const makeCook=()=>colleague(true)

// 다음 편의 첫 장면과 같은 짙은 조끼와 자주색 나비넥타이.
export function makeLead(){
  const a=makeGuest(4),body=a.root.getObjectByName('body')
  a.root.name='선영 선배'
  body.getObjectByName('외출복').removeFromParent()
  body.add(sample('연회복',()=>sculpt('연회복',({shell,sweep,oval,panel})=>{
    shell('#ebae89',[[.421,.069,.066],[.486,.053,.057],[.595,.058,.062,.004]])
    shell(linen,[[-.036,.166,.124],[.089,.156,.11],[.309,.167,.124],[.416,.171,.108],[.456,.087,.071],[.477,.065,.063]])
    const rows=[[-.071,.165,.118],[-.059,.181,.135],[.052,.169,.128],[.167,.161,.124],
      [.264,.179,.135],[.329,.193,.14],[.397,.208,.125],[.431,.183,.104],[.452,.088,.079]]
    for(const [i,row] of rows.entries())row.push(0,0,i<5?.022:[.239,.423,.65,.957][i-5])
    shell('#233855',rows,46)
    const wine='#70324a',brass='#e3b76d'
    for(let i=0;i<4;i++)oval(brass,.004,.045+i*.069,[.128,.125,.129,.136][i],.009,.009,.005)
    oval(wine,0,.416,.136,.029,.019,.022)
    for(const s of [-1,1]){
      const path=rows.map(([y,w,d,,,angle])=>[s*w*sin(angle),y,d*cos(angle)])
      sweep('#2c2c43',path,.005,.005,[0,0,1],false,25)
      panel(linen,[[s*.062,.465,.069],[s*.011,.416,.117],[s*.069,.366,.146],[s*.119,.409,.106]])
      sweep(brass,[[s*.041,.307,.14],[s*.084,.37,.126],[s*.12,.409,.11]],.0022)
      oval(wine,s*.036,.411,.133,.037,.024,.012,s*.207)
    }
  })).clone())
  const tag=sample('연회팀',()=>decal((g,w,h)=>{
    g.fillStyle='#e3b76d';g.fillRect(0,0,w,h)
    g.fillStyle=linen;g.fillRect(5,5,w-10,h-10)
    words(g,'연회팀',w/2,h*.52,104,indigo,w*.832)
  },334,144))
  plane(body,tag,.083,.279,.136,.116,.05).rotation.y=.386
  for(const part of a.root.children){
    if(!(part instanceof T.Mesh)||part.name!=='sleeve'&&part.name!=='forearm')continue
    part.geometry=sample('선영 '+part.name,()=>{
      const geo=part.geometry.clone(),colors=geo.attributes.color,cream=new T.Color(linen)
      for(let j=0;j<colors.count;j++){
        const r=colors.getX(j),b=colors.getZ(j)
        if(b>r)colors.setXYZ(j,cream.r,cream.g,cream.b)
      }
      return geo
    })
  }
  return a
}

